import { json, fail, route, readJson, sha256Hex, unb64u } from '../../../_lib/http.js';
import { currentUser, putUser, publicUser } from '../../../_lib/session.js';
import { parseClientData, verifyRegistration } from '../../../_lib/webauthn.js';

export const onRequest = route(['POST'], async ({ request, env }) => {
  const user = await currentUser(request, env);
  if (!user) return fail(401, 'auth', 'Not signed in.');
  const url = new URL(request.url);
  const body = await readJson(request, 20000);
  try {
    const cd = JSON.parse(new TextDecoder().decode(unb64u(body.response.clientDataJSON)));
    const key = `chal:${await sha256Hex(cd.challenge)}`;
    const rec = await env.KV.get(key, 'json');
    if (!rec || rec.type !== 'create' || rec.uid !== user.id) return fail(400, 'challenge', 'This request expired. Please try again.');
    await env.KV.delete(key);                                   // single use
    const raw = parseClientData(body.response.clientDataJSON, 'webauthn.create', cd.challenge, url.origin);
    const reg = await verifyRegistration({ attestationObject: body.response.attestationObject, clientDataRaw: raw, rpId: url.hostname });
    if ((user.passkeys || []).some(p => p.id === reg.id)) return fail(409, 'exists', 'That passkey is already added.');
    if (await env.KV.get(`cred:${reg.id}`)) return fail(409, 'exists', 'That passkey belongs to another account.');
    user.passkeys = [...(user.passkeys || []), { id: reg.id, label: String(body.label || 'Passkey').slice(0, 40), alg: reg.alg, jwk: reg.jwk, counter: reg.counter, created: Date.now() }].slice(-10);
    await putUser(env, user);
    await env.KV.put(`cred:${reg.id}`, user.id);
    return json({ user: publicUser(user) });
  } catch (e) {
    return fail(400, 'passkey', 'Could not verify the passkey. Please try again.');
  }
});

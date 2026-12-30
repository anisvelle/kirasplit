import { json, fail, route, readJson, sha256Hex, unb64u, b64u } from '../../../_lib/http.js';
import { getUser, putUser, startSession, publicUser } from '../../../_lib/session.js';
import { parseClientData, verifyAssertion } from '../../../_lib/webauthn.js';

export const onRequest = route(['POST'], async ({ request, env }) => {
  const url = new URL(request.url);
  const body = await readJson(request, 20000);
  try {
    const clientRaw = unb64u(body.response.clientDataJSON);
    const cd = JSON.parse(new TextDecoder().decode(clientRaw));
    const key = `chal:${await sha256Hex(cd.challenge)}`;
    const rec = await env.KV.get(key, 'json');
    if (!rec || rec.type !== 'get') return fail(400, 'challenge', 'This request expired. Please try again.');
    await env.KV.delete(key);
    parseClientData(body.response.clientDataJSON, 'webauthn.get', cd.challenge, url.origin);

    const credId = b64u(unb64u(body.rawId));
    const uid = await env.KV.get(`cred:${credId}`);
    const user = await getUser(env, uid);
    const cred = user && (user.passkeys || []).find(p => p.id === credId);
    if (!cred) return fail(401, 'unknown', 'No passkey was found for this site.');

    const { counter } = await verifyAssertion({
      cred, authenticatorData: body.response.authenticatorData, clientDataRaw: clientRaw,
      signature: body.response.signature, rpId: url.hostname
    });
    cred.counter = counter;
    await putUser(env, user);
    return json({ user: publicUser(user) }, 200, [await startSession(request, env, user)]);
  } catch (e) {
    return fail(401, 'passkey', 'Passkey sign-in failed. Try the email link instead.');
  }
});

import { json, fail, route, randomToken, sha256Hex, utf8, b64u } from '../../../_lib/http.js';
import { currentUser } from '../../../_lib/session.js';

export const onRequest = route(['POST'], async ({ request, env }) => {
  const user = await currentUser(request, env);
  if (!user) return fail(401, 'auth', 'Sign in with an email link first, then add a passkey.');
  const url = new URL(request.url);
  const challenge = randomToken(32);
  await env.KV.put(`chal:${await sha256Hex(challenge)}`, JSON.stringify({ type: 'create', uid: user.id }), { expirationTtl: 300 });
  return json({
    challenge,
    rp: { id: url.hostname, name: 'Kira Split' },
    user: { id: b64u(utf8(user.id)), name: user.email, displayName: user.email },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    timeout: 60000,
    authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'preferred' },
    excludeCredentials: (user.passkeys || []).map(p => ({ id: p.id }))
  });
});

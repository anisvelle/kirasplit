import { json, route, randomToken, sha256Hex, allow, clientIp, fail } from '../../../_lib/http.js';

export const onRequest = route(['POST'], async ({ request, env }) => {
  if (!(await allow(env, `pk:ip:${clientIp(request)}`, 30, 600))) return fail(429, 'rate', 'Too many tries. Please wait.');
  const challenge = randomToken(32);
  await env.KV.put(`chal:${await sha256Hex(challenge)}`, JSON.stringify({ type: 'get' }), { expirationTtl: 300 });
  return json({ challenge, rpId: new URL(request.url).hostname, timeout: 60000 });
});

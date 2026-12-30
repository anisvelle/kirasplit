import { json, fail, route, readJson, sha256Hex } from '../../../_lib/http.js';
import { findOrCreateUserByEmail, startSession, publicUser } from '../../../_lib/session.js';

// The page POSTs the token, so mail scanners that merely open the link cannot use it up.
export const onRequest = route(['POST'], async ({ request, env }) => {
  const { token } = await readJson(request, 2000);
  if (typeof token !== 'string' || token.length > 100) return fail(400, 'bad_token', 'That sign-in link is not valid.');
  const key = `magic:${await sha256Hex(token)}`;
  const rec = await env.KV.get(key, 'json');
  if (!rec) return fail(400, 'expired', 'That sign-in link has expired or was already used. Request a new one.');
  await env.KV.delete(key);
  const user = await findOrCreateUserByEmail(env, rec.email);
  return json({ user: publicUser(user) }, 200, [await startSession(request, env, user)]);
});

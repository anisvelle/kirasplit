import { json, fail, route, readJson } from '../../../_lib/http.js';
import { currentUser, putUser, publicUser } from '../../../_lib/session.js';

export const onRequest = route(['POST'], async ({ request, env }) => {
  const user = await currentUser(request, env);
  if (!user) return fail(401, 'auth', 'Not signed in.');
  const { id } = await readJson(request, 2000);
  user.passkeys = (user.passkeys || []).filter(p => p.id !== id);
  await putUser(env, user);
  await env.KV.delete(`cred:${id}`);
  return json({ user: publicUser(user) });
});

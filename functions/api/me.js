import { json, fail, route } from '../_lib/http.js';
import { currentUser, publicUser } from '../_lib/session.js';
import { mailConfigured } from '../_lib/mail.js';

async function deleteAccount(env, user) {
  for (const p of user.passkeys || []) await env.KV.delete(`cred:${p.id}`);
  await env.KV.delete(`email:${user.email}`);
  await env.KV.delete(`profile:${user.id}`);
  const mine = (await env.KV.get(`vote:u:${user.id}`, 'json')) || [];
  if (mine.length) {
    const counts = (await env.KV.get('votes:counts', 'json')) || {};
    for (const id of mine) counts[id] = Math.max(0, (counts[id] || 1) - 1);
    await env.KV.put('votes:counts', JSON.stringify(counts));
  }
  await env.KV.delete(`vote:u:${user.id}`);
  await env.KV.delete(`user:${user.id}`);        // sessions stop working once the user is gone
}

export const onRequest = route(['GET', 'DELETE'], async ({ request, env }) => {
  const configured = { kv: !!env.KV, email: mailConfigured(env) };
  if (request.method === 'GET') {
    const user = await currentUser(request, env);
    return json({ configured, user: user ? publicUser(user) : null });
  }
  const user = await currentUser(request, env);
  if (!user) return fail(401, 'auth', 'Not signed in.');
  await deleteAccount(env, user);
  return json({ ok: true });
}, { needKV: false });

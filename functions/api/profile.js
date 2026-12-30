import { json, fail, route, readJson } from '../_lib/http.js';
import { currentUser } from '../_lib/session.js';

export const onRequest = route(['GET', 'PUT'], async ({ request, env }) => {
  const user = await currentUser(request, env);
  if (!user) return fail(401, 'auth', 'Not signed in.');
  const key = `profile:${user.id}`;
  if (request.method === 'GET') return json((await env.KV.get(key, 'json')) || {});

  const body = await readJson(request, 250 * 1024);
  const cur = (await env.KV.get(key, 'json')) || {};
  if (typeof body.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(body.accent)) cur.accent = body.accent;
  if (body.resume && typeof body.resume === 'object' && body.resume.bill && Array.isArray(body.resume.bill.items)) {
    const s = JSON.stringify(body.resume);
    if (s.length <= 200 * 1024) cur.resume = body.resume;
  }
  await env.KV.put(key, JSON.stringify(cur));
  return json({ ok: true });
});

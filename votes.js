// One vote per idea per person. Signed-in people are counted by account, everyone else by an anonymous cookie.
import { json, fail, route, readJson, cookies, cookieName, setCookie, randomToken, allow, clientIp } from '../_lib/http.js';
import { currentUser } from '../_lib/session.js';

async function knownIds(request, env) {
  try {
    const r = await env.ASSETS.fetch(new URL('/assets/data/updates.json', request.url));
    const d = await r.json();
    return new Set((d.ideas || []).map(i => i.id));
  } catch { return null; }
}

export const onRequest = route(['GET', 'POST'], async ({ request, env }) => {
  if (!env.KV) return json({ enabled: false, counts: {}, mine: [] });
  const user = await currentUser(request, env);
  const anon = cookies(request)[cookieName(request, 'ks_anon')];
  const voter = user ? `u:${user.id}` : anon && /^[\w-]{20,60}$/.test(anon) ? `a:${anon}` : null;
  const counts = (await env.KV.get('votes:counts', 'json')) || {};
  const mine = voter ? ((await env.KV.get(`vote:${voter}`, 'json')) || []) : [];

  if (request.method === 'GET') return json({ enabled: true, counts, mine });

  const { id } = await readJson(request, 2000);
  const ids = await knownIds(request, env);
  if (!ids || !ids.has(id)) return fail(400, 'unknown_idea', 'Unknown idea.');
  if (!(await allow(env, `vote:${clientIp(request)}`, 60, 3600))) return fail(429, 'rate', 'Too many votes. Try again later.');

  const headers = [];
  let who = voter;
  if (!who) { const t = randomToken(24); who = `a:${t}`; headers.push(setCookie(request, 'ks_anon', t, 365 * 86400)); }
  const set = new Set(mine);
  if (set.has(id)) { set.delete(id); counts[id] = Math.max(0, (counts[id] || 1) - 1); }
  else { set.add(id); counts[id] = (counts[id] || 0) + 1; }
  await env.KV.put(`vote:${who}`, JSON.stringify([...set]));
  await env.KV.put('votes:counts', JSON.stringify(counts));
  return json({ enabled: true, counts, mine: [...set] }, 200, headers);
}, { needKV: false });

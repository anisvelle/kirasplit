// Users and sessions, stored in Cloudflare KV.
import { cookies, cookieName, setCookie, randomToken, randomId, sha256Hex } from './http.js';

const SESSION_DAYS = 30;
const SESSION_SECS = SESSION_DAYS * 86400;

export const getUser = async (env, uid) => (uid ? env.KV.get(`user:${uid}`, 'json') : null);
export const putUser = (env, user) => env.KV.put(`user:${user.id}`, JSON.stringify(user));

export function publicUser(user) {
  return { id: user.id, email: user.email, passkeys: (user.passkeys || []).map(p => ({ id: p.id, label: p.label, created: p.created })) };
}

export async function findOrCreateUserByEmail(env, email) {
  const existing = await env.KV.get(`email:${email}`);
  if (existing) { const u = await getUser(env, existing); if (u) return u; }
  const user = { id: randomId(), email, created: Date.now(), passkeys: [] };
  await putUser(env, user);
  await env.KV.put(`email:${email}`, user.id);
  return user;
}

export async function startSession(request, env, user) {
  const token = randomToken(32);
  await env.KV.put(`sess:${await sha256Hex(token)}`, JSON.stringify({ uid: user.id, created: Date.now() }), { expirationTtl: SESSION_SECS });
  return setCookie(request, 'ks_session', token, SESSION_SECS);
}

export async function currentUser(request, env) {
  if (!env.KV) return null;
  const token = cookies(request)[cookieName(request, 'ks_session')];
  if (!token || token.length > 100) return null;
  const s = await env.KV.get(`sess:${await sha256Hex(token)}`, 'json');
  if (!s) return null;
  return getUser(env, s.uid);       // a deleted account makes its sessions useless
}

export async function endSession(request, env) {
  const token = cookies(request)[cookieName(request, 'ks_session')];
  if (token) await env.KV.delete(`sess:${await sha256Hex(token)}`);
  return setCookie(request, 'ks_session', '', 0);
}

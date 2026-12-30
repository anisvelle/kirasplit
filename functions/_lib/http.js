// Small shared helpers for every Pages Function.
export const SECURE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer'
};

export function json(data, status = 200, extraHeaders) {
  const h = new Headers(SECURE_HEADERS);
  if (extraHeaders) for (const [k, v] of extraHeaders) h.append(k, v);
  return new Response(JSON.stringify(data), { status, headers: h });
}
export const fail = (status, code, message, extraHeaders) => json({ error: { code, message } }, status, extraHeaders);

export const notConfigured = () =>
  fail(503, 'not_configured', 'Server storage is not connected yet. The site owner needs to bind a Cloudflare KV namespace named KV.');

// Reject cross-site writes (CSRF). Same-origin fetches always send Origin or Sec-Fetch-Site.
export function sameOriginOk(request) {
  const origin = request.headers.get('Origin');
  if (origin) return origin === new URL(request.url).origin;
  const site = request.headers.get('Sec-Fetch-Site');
  return !site || site === 'same-origin' || site === 'none';
}

export async function readJson(request, max = 300 * 1024) {
  const text = await request.text();
  if (text.length > max) throw Object.assign(new Error('Request too large.'), { status: 413 });
  try { return text ? JSON.parse(text) : {}; }
  catch { throw Object.assign(new Error('Invalid JSON.'), { status: 400 }); }
}

export function cookies(request) {
  const out = {};
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export const isHttps = request => new URL(request.url).protocol === 'https:';
export const cookieName = (request, base) => (isHttps(request) ? '__Host-' : '') + base;

export function setCookie(request, base, value, maxAge) {
  const parts = [`${cookieName(request, base)}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`];
  if (isHttps(request)) parts.push('Secure');
  return ['Set-Cookie', parts.join('; ')];
}

export const clientIp = request => request.headers.get('CF-Connecting-IP') || 'unknown';

/* ---------- crypto ---------- */
const te = new TextEncoder();
export const utf8 = s => te.encode(s);
export async function sha256(data) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? te.encode(data) : data));
}
export const toHex = u8 => Array.from(u8, b => b.toString(16).padStart(2, '0')).join('');
export const sha256Hex = async d => toHex(await sha256(d));

export function b64u(u8) {
  let s = ''; for (const b of u8) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64u(str) {
  const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(str).length + 3) % 4));
  const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a;
}
export const randomToken = (bytes = 32) => b64u(crypto.getRandomValues(new Uint8Array(bytes)));
export const randomId = () => toHex(crypto.getRandomValues(new Uint8Array(12)));

export const normEmail = e => String(e || '').trim().toLowerCase();
export const validEmail = e => e.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

/* ---------- rate limit (KV counters; approximate by design) ---------- */
export async function allow(env, key, limit, windowSec) {
  const k = `rl:${key}`;
  const n = parseInt((await env.KV.get(k)) || '0', 10);
  if (n >= limit) return false;
  await env.KV.put(k, String(n + 1), { expirationTtl: Math.max(60, windowSec) });
  return true;
}

// Wraps a handler: method allow-list, origin check on writes, KV presence, uniform errors.
export function route(methods, handler, { needKV = true } = {}) {
  return async context => {
    const { request, env } = context;
    try {
      if (!methods.includes(request.method)) return fail(405, 'method', 'Method not allowed.');
      if (request.method !== 'GET' && !sameOriginOk(request)) return fail(403, 'origin', 'Cross-site request blocked.');
      if (needKV && !env.KV) return notConfigured();
      return await handler(context);
    } catch (e) {
      if (e && e.status && e.status < 500) return fail(e.status, e.code || 'bad_request', e.message);
      console.error(e);
      return fail(500, 'server', 'Something went wrong on the server.');
    }
  };
}

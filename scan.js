// POST /api/scan  forwards a receipt photo to Gemini. The key lives only in the GEMINI_API_KEY secret.
// GET  /api/scan  tests that the key works.
import { json, fail, sameOriginOk, clientIp, allow } from '../_lib/http.js';

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
const API = 'https://generativelanguage.googleapis.com/v1beta/models/';
const MAX_BODY = 8 * 1024 * 1024;

export async function onRequest({ request, env }) {
  const key = (env.GEMINI_API_KEY || '').trim();
  if (!key) return fail(500, 'missing_key', 'The GEMINI_API_KEY secret is missing in the Cloudflare Pages settings.');

  if (request.method === 'GET') {
    const r = await fetch(API + MODELS[0], { headers: { 'x-goog-api-key': key } });
    if (r.ok) return json({ ok: true, message: 'Key works. Scanner is ready.' });
    const e = await r.json().catch(() => ({}));
    return fail(r.status, 'key_rejected', e.error?.message || 'Google rejected the key.');
  }
  if (request.method !== 'POST') return fail(405, 'method', 'Use POST.');
  if (!sameOriginOk(request)) return fail(403, 'origin', 'Cross-site request blocked.');

  // Keep strangers from draining the free quota: 40 scans per IP per 10 minutes (only when KV is bound).
  if (env.KV && !(await allow(env, `scan:${clientIp(request)}`, 40, 600))) {
    return fail(429, 'rate', 'Too many scans in a short time. Please wait a few minutes.');
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, 'too_large', 'Photo is too large.');
  let body;
  try {
    const { contents, generationConfig } = JSON.parse(raw);
    if (!Array.isArray(contents)) throw new Error();
    body = JSON.stringify({ contents, generationConfig });
  } catch { return fail(400, 'bad_request', 'Invalid request.'); }

  let status = 502, message = 'Could not reach Google.';
  for (const model of MODELS) {
    try {
      const r = await fetch(`${API}${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body, signal: AbortSignal.timeout(30000)
      });
      const data = await r.json();
      if (r.ok) return json(data);
      status = r.status; message = data.error?.message || message;
      if (![404, 429, 500, 503, 504].includes(status)) break;
    } catch { status = 504; message = 'Google took too long to answer.'; }
  }
  return fail(status, 'upstream', message);
}

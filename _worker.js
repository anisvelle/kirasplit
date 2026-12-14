// KiraSplit on Cloudflare Pages: serves the site and handles /api/scan.
// Add your key as a Secret named GEMINI_API_KEY. Never paste it into this file.

// Free-tier models, tried in this order. If one is busy or over quota, the next is used.
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
const API = 'https://generativelanguage.googleapis.com/v1beta/models/';
const MAX_BODY = 8 * 1024 * 1024; // 8 MB

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const reply = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
const fail = (status, message) => reply(status, { error: { code: status, message } });

const scanner = {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const key = (env.GEMINI_API_KEY || '').trim();
    if (!key) return fail(500, 'The GEMINI_API_KEY secret is missing in the Worker settings.');

    // Opening the Worker URL in a browser tests the key.
    if (request.method === 'GET') {
      const r = await fetch(API + MODELS[0], { headers: { 'x-goog-api-key': key } });
      if (r.ok) return reply(200, { ok: true, message: 'Key works. Scanner is ready.' });
      const e = await r.json().catch(() => ({}));
      return fail(r.status, e.error?.message || 'Google rejected the key.');
    }

    if (request.method !== 'POST') return fail(405, 'Use POST.');

    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail(413, 'Photo is too large.');

    let body;
    try {
      const { contents, generationConfig } = JSON.parse(raw);
      if (!Array.isArray(contents)) throw new Error();
      body = JSON.stringify({ contents, generationConfig });
    } catch {
      return fail(400, 'Invalid request.');
    }

    let status = 502;
    let message = 'Could not reach Google.';
    for (const model of MODELS) {
      try {
        const r = await fetch(`${API}${model}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body,
          signal: AbortSignal.timeout(30000),
        });
        const data = await r.json();
        if (r.ok) return reply(200, data);
        status = r.status;
        message = data.error?.message || message;
        // A bad key or bad request fails the same way on every model.
        if (![404, 429, 500, 503, 504].includes(status)) break;
      } catch {
        status = 504;
        message = 'Google took too long to answer.';
      }
    }
    return fail(status, message);
  },
};

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/scan') return scanner.fetch(request, env);
    return env.ASSETS.fetch(request); // everything else is your normal website
  },
};

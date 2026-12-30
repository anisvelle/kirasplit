import { json, fail, route, readJson, normEmail, validEmail, randomToken, sha256Hex, allow, clientIp } from '../../../_lib/http.js';
import { mailConfigured, sendSignInEmail } from '../../../_lib/mail.js';

export const onRequest = route(['POST'], async ({ request, env }) => {
  if (!mailConfigured(env)) return fail(503, 'not_configured', 'Email sign-in is not set up.');
  const { email: raw } = await readJson(request, 2000);
  const email = normEmail(raw);
  if (!validEmail(email)) return fail(400, 'bad_email', 'Enter a valid email address.');
  const ok = (await allow(env, `magic:ip:${clientIp(request)}`, 8, 900)) && (await allow(env, `magic:em:${await sha256Hex(email)}`, 4, 900));
  if (!ok) return fail(429, 'rate', 'Too many tries. Please wait a few minutes.');

  const token = randomToken(32);
  await env.KV.put(`magic:${await sha256Hex(token)}`, JSON.stringify({ email, created: Date.now() }), { expirationTtl: 600 });
  const link = `${new URL(request.url).origin}/?signin=${token}`;
  try { await sendSignInEmail(env, email, link); }
  catch (e) { console.error(e); return fail(502, 'mail_failed', 'The email could not be sent. Please try again soon.'); }
  return json({ ok: true });        // same answer whether or not the account exists
});

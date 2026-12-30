// Sends the sign-in email through Brevo or Resend, whichever key you have added as a secret.
export const mailConfigured = env => !!((env.BREVO_API_KEY || env.RESEND_API_KEY || env.MAIL_DEBUG === 'log') && env.MAIL_FROM);

function parseFrom(from) {
  const m = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(from);
  return m ? { name: m[1].replace(/^"|"$/g, '') || 'Kira Split', email: m[2] } : { name: 'Kira Split', email: from.trim() };
}

export async function sendSignInEmail(env, to, link) {
  const subject = 'Your Kira Split sign-in link';
  const text = `Tap this link to sign in to Kira Split:\n\n${link}\n\nIt works once and expires in 10 minutes. If you did not ask for it, you can ignore this email.`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1d1a16">
<h1 style="font-size:20px">Sign in to Kira Split</h1>
<p>Tap the button to sign in. The link works once and expires in 10 minutes.</p>
<p><a href="${link}" style="display:inline-block;background:#c4360f;color:#fff;padding:12px 20px;text-decoration:none;font-weight:bold">Sign in</a></p>
<p style="font-size:13px;color:#555">If the button does not work, paste this into your browser:<br>${link}</p>
<p style="font-size:13px;color:#555">If you did not ask for this, ignore this email.</p></div>`;

  if (env.MAIL_DEBUG === 'log') { console.log('MAGIC_LINK ' + link); return; }   // local testing only
  let r;
  if (env.BREVO_API_KEY) {
    r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: parseFrom(env.MAIL_FROM), to: [{ email: to }], subject, htmlContent: html, textContent: text })
    });
  } else {
    r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html, text })
    });
  }
  if (!r.ok) throw new Error(`Mail provider answered ${r.status}`);
}

# Kira Split

Photograph a receipt, let AI read it, and split the bill down to exactly 0.00.
Static site plus Cloudflare Pages Functions. No build step.

## Folder map
- `index.html`  the page
- `assets/css/`  styles (tokens, base, layout, components, dialogs, intro)
- `assets/js/`  ES modules (`main.js` starts everything)
- `assets/data/updates.json`  release notes and the ideas people vote on
- `functions/`  server code: `api/scan.js`, sign-in, passkeys, profile, votes
- `_headers`  Content Security Policy and other security headers
- `404.html`, `manifest.webmanifest`

## Deploy (GitHub to Cloudflare Pages)
1. Upload everything in this folder to the root of your GitHub repo.
2. Cloudflare dashboard, Workers and Pages, your project. If it says "disconnected from your Git account", reconnect GitHub under Settings, Builds.
3. Build settings: framework none, build command empty, output directory `/`.
4. Delete any old `_worker.js` in the repo. If it stays, Cloudflare ignores the `functions/` folder.

## Settings (Settings, Variables and Secrets, then redeploy)
| Name | Type | Needed for |
| --- | --- | --- |
| `GEMINI_API_KEY` | Secret | Receipt scanning. Never put this key in code or chat. |
| `KV` | KV namespace binding (Settings, Bindings, KV namespace) | Sign-in, saved settings, voting |
| `BREVO_API_KEY` or `RESEND_API_KEY` | Secret | Sending the sign-in email |
| `MAIL_FROM` | Text, e.g. `Kira Split <login@yourdomain.com>` | Sender of the email. Use an address your mail provider has verified. |

Without KV and a mail key the app still works. Sign-in and voting stay switched off and say why.
Free KV allows about 1000 writes a day, which is plenty for a small site.
Test the scanner by opening `/api/scan` in a browser. It should say the key works.

## Aalto Display font
Aalto Display is a commercial font (IFRAME Type Foundry) so it is not included. Buy a licence, then place the file at
`assets/fonts/AaltoDisplay.woff2` (or `AaltoDisplay.otf`). The CSS picks it up automatically.
Until then Bricolage Grotesque is used for headings.

## Sign-in
- Email link: single use, expires in 10 minutes, sets a 30-day secure cookie.
- Passkey (fingerprint, face, device PIN): add one after your first email sign-in. Passkeys need the real https domain.

## Content Security Policy
Scripts, styles, fonts and images load only from this site. The only outside connection allowed is Google's Gemini API (for people who use their own key). Keep it that way: no inline scripts or `style=""` attributes.

## Updating the "actively maintained" panel
Edit `assets/data/updates.json`: add a release at the top, change `version` and `updated`, add or remove ideas. Bump the `?v=2` on the files in `index.html` so browsers fetch the new CSS and JS.

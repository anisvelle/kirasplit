// Passwordless sign-in: one-tap email links and passkeys (fingerprint, face, device PIN).
import { $ } from './dom.js';
import { escapeHtml } from './format.js';
import { icon } from './icons.js';
import { hooks } from './hooks.js';
import { showToast, openDialog, closeDialog } from './ui.js';
import { applyAccent, getAccent } from './accent.js';
import { offerRemote, currentSnapshot } from './resume.js';

export const me = { configured: { kv: false, email: false }, user: null, available: false };

/* ---------- helpers ---------- */
const enc = buf => { let s = ''; new Uint8Array(buf).forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const dec = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method, credentials: 'same-origin',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* not JSON */ }
  if (!res.ok) {
    const err = new Error((data && data.error && data.error.message) || `Request failed (${res.status})`);
    err.status = res.status; err.code = data && data.error && data.error.code;
    throw err;
  }
  return data;
}
export { api };

function status(id, msg, kind) {
  const el = $(id);
  if (!msg) { el.hidden = true; return; }
  el.hidden = false; el.textContent = msg;
  el.className = 'authstatus' + (kind ? ` is-${kind}` : '');
}
const passkeysSupported = () => !!(window.PublicKeyCredential && navigator.credentials);

/* ---------- account UI ---------- */
export function renderAccount() {
  const btn = $('#accountBtn');
  const u = me.user;
  if (u) {
    btn.classList.add('is-in');
    btn.title = `Signed in as ${u.email}`;
    btn.innerHTML = `<span class="avatar avatar--sm">${escapeHtml(u.email[0] || '?')}</span><span class="tool__t">Account</span>`;
    btn.querySelector('.avatar').style.setProperty('--tone-bg', 'var(--accent)');
    btn.querySelector('.avatar').style.setProperty('--tone-fg', 'var(--accent-ink)');
  } else {
    btn.classList.remove('is-in');
    btn.title = 'Sign in';
    btn.innerHTML = `${icon('user')}<span class="tool__t">Sign in</span>`;
  }
  $('#authSignedOut').hidden = !!u;
  $('#authSignedIn').hidden = !u;
  $('#authFootIn').hidden = !u;
  $('#authTitle').textContent = u ? 'Your account' : 'Sign in';
  $('#passkeySignInBtn').hidden = !passkeysSupported();
  if (u) {
    $('#acctAvatar').textContent = (u.email[0] || '?').toUpperCase();
    $('#acctEmail').textContent = u.email;
    $('#acctMeta').textContent = 'Your accent colour and in-progress split sync across devices.';
    $('#addPasskeyBtn').hidden = !passkeysSupported();
    $('#passkeyList').innerHTML = (u.passkeys || []).map(p =>
      `<li>${icon('fingerprint')}<span class="passkeys__name">${escapeHtml(p.label || 'Passkey')}</span><button type="button" class="btn btn--text btn--small" data-action="remove-passkey" data-id="${escapeHtml(p.id)}">Remove</button></li>`).join('');
  }
  const note = $('#accentSyncNote');
  note.hidden = false;
  note.textContent = u ? 'Saved to your account, so it follows you to other devices.' : 'Saved on this device. Sign in to keep it on every device.';
}

export function openAuth() {
  status('#authStatus', '', ''); status('#authStatus2', '', '');
  if (!me.available) {
    status('#authStatus', 'Sign-in needs the site\'s server functions, which are not running here. Deploy to Cloudflare Pages to use it.', 'bad');
  } else if (!me.user && !me.configured.email) {
    status('#authStatus', 'Email sign-in has not been set up on this site yet. The site owner needs to add a mail key (see the README).', 'bad');
  }
  openDialog('authDialog');
}

/* ---------- load / profile ---------- */
export async function loadMe() {
  try {
    const d = await api('/api/me');
    me.available = true;
    me.configured = d.configured || me.configured;
    me.user = d.user || null;
  } catch (e) {
    me.available = false; me.user = null;
  }
  renderAccount();
  if (me.user) await pullProfile();
}

async function pullProfile() {
  try {
    const p = await api('/api/profile');
    if (p.accent) applyAccent(p.accent, { sync: false });
    else queuePush();
    if (p.resume) offerRemote(p.resume);
  } catch (e) { /* offline or not configured */ }
}

/* ---------- sync (debounced) ---------- */
let pushTimer = null, pendingResume = false;
function queuePush() {
  if (!me.user) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    try {
      const body = { accent: getAccent() };
      if (pendingResume) body.resume = currentSnapshot();
      pendingResume = false;
      await api('/api/profile', { method: 'PUT', body });
    } catch (e) { /* try again on next change */ }
  }, 2500);
}
export function queuePrefs() { queuePush(); }
export function queueResume() { if (!me.user) return; pendingResume = true; queuePush(); }

/* ---------- email link ---------- */
export async function sendMagicLink(email) {
  email = (email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status('#authStatus', 'Enter a valid email address.', 'bad'); return; }
  const btn = $('#magicBtn'); btn.disabled = true;
  status('#authStatus', 'Sending your link...', '');
  try {
    await api('/api/auth/magic/start', { method: 'POST', body: { email } });
    status('#authStatus', 'Check your inbox. The link works once and expires in 10 minutes.', 'ok');
  } catch (e) {
    const msg = e.code === 'not_configured' ? 'Email sign-in has not been set up on this site yet. The site owner needs to add a mail key (see the README).'
      : e.status === 429 ? 'Too many tries. Please wait a few minutes and try again.' : (e.message || 'Could not send the link.');
    status('#authStatus', msg, 'bad');
  } finally { btn.disabled = false; }
}

// Called on page load: the emailed link is  /?signin=TOKEN
export async function handleMagicReturn() {
  const url = new URL(location.href);
  const token = url.searchParams.get('signin');
  if (!token) return;
  url.searchParams.delete('signin');
  history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
  try {
    const d = await api('/api/auth/magic/verify', { method: 'POST', body: { token } });
    me.user = d.user; me.available = true;
    renderAccount();
    showToast(`Signed in as ${d.user.email}`);
    await pullProfile();
    if (passkeysSupported() && !(d.user.passkeys || []).length) {
      openDialog('authDialog');
      status('#authStatus2', 'Signed in. Add a passkey so next time it is one touch.', 'ok');
    }
  } catch (e) {
    openDialog('authDialog');
    status('#authStatus', e.message || 'That sign-in link did not work. Request a new one.', 'bad');
  }
}

/* ---------- passkeys ---------- */
export async function passkeySignIn() {
  if (!passkeysSupported()) { status('#authStatus', 'This browser does not support passkeys.', 'bad'); return; }
  status('#authStatus', 'Waiting for your fingerprint, face or device PIN...', '');
  try {
    const o = await api('/api/auth/passkey/login-options', { method: 'POST', body: {} });
    const cred = await navigator.credentials.get({ publicKey: {
      challenge: dec(o.challenge), rpId: o.rpId, timeout: o.timeout || 60000, userVerification: 'preferred', allowCredentials: []
    } });
    const r = cred.response;
    const d = await api('/api/auth/passkey/login-verify', { method: 'POST', body: {
      id: cred.id, rawId: enc(cred.rawId),
      response: { clientDataJSON: enc(r.clientDataJSON), authenticatorData: enc(r.authenticatorData), signature: enc(r.signature), userHandle: r.userHandle ? enc(r.userHandle) : null }
    } });
    me.user = d.user; renderAccount(); status('#authStatus', '', '');
    closeDialog($('#authDialog'));
    showToast(`Signed in as ${d.user.email}`);
    await pullProfile();
  } catch (e) {
    status('#authStatus', e.name === 'NotAllowedError' ? 'Cancelled, or no passkey was found for this site. Use the email link first, then add a passkey.' : (e.message || 'Passkey sign-in failed.'), 'bad');
  }
}

export async function addPasskey() {
  status('#authStatus2', 'Follow your device prompt to create a passkey...', '');
  try {
    const o = await api('/api/auth/passkey/register-options', { method: 'POST', body: {} });
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: dec(o.challenge), rp: o.rp, user: { id: dec(o.user.id), name: o.user.name, displayName: o.user.displayName },
      pubKeyCredParams: o.pubKeyCredParams, timeout: o.timeout || 60000, attestation: 'none',
      authenticatorSelection: o.authenticatorSelection, excludeCredentials: (o.excludeCredentials || []).map(c => ({ type: 'public-key', id: dec(c.id) }))
    } });
    const label = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? 'This Apple device' : /Android/.test(navigator.userAgent) ? 'This Android phone' : /Win/.test(navigator.platform || '') ? 'This Windows PC' : 'This device';
    const d = await api('/api/auth/passkey/register-verify', { method: 'POST', body: {
      id: cred.id, rawId: enc(cred.rawId), label,
      response: { clientDataJSON: enc(cred.response.clientDataJSON), attestationObject: enc(cred.response.attestationObject) }
    } });
    me.user = d.user; renderAccount();
    status('#authStatus2', 'Passkey added. Next time, sign in with one touch.', 'ok');
  } catch (e) {
    status('#authStatus2', e.name === 'InvalidStateError' ? 'This device already has a passkey for your account.' : e.name === 'NotAllowedError' ? 'Cancelled.' : (e.message || 'Could not add a passkey.'), 'bad');
  }
}

export async function removePasskey(id) {
  try { const d = await api('/api/auth/passkey/remove', { method: 'POST', body: { id } }); me.user = d.user; renderAccount(); }
  catch (e) { status('#authStatus2', e.message, 'bad'); }
}

export async function signOut() {
  try { await api('/api/auth/logout', { method: 'POST', body: {} }); } catch (e) { /* ignore */ }
  me.user = null; renderAccount(); closeDialog($('#authDialog')); showToast('Signed out');
}

let delArmed = false;
export async function deleteAccount(btn) {
  if (!delArmed) {
    delArmed = true; btn.lastChild.textContent = 'Tap again to delete everything';
    setTimeout(() => { delArmed = false; btn.lastChild.textContent = 'Delete account'; }, 5000);
    return;
  }
  delArmed = false;
  try { await api('/api/me', { method: 'DELETE', body: {} }); me.user = null; renderAccount(); closeDialog($('#authDialog')); showToast('Account and synced data deleted'); }
  catch (e) { status('#authStatus2', e.message, 'bad'); }
}

export function wireAuthHooks() {
  hooks.pushResume = queueResume;
}

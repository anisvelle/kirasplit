// Small UI helpers: toast, dialogs, dynamic sizing (CSP-safe), number tween.
import { $, $$ } from './dom.js';

let toastTimer = null;
export function showToast(msg) {
  const el = $('#toast');
  $('#toastText').textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2800);
}

export function openDialog(id) {
  const d = typeof id === 'string' ? document.getElementById(id) : id;
  if (d && !d.open) d.showModal();
  return d;
}
export function closeDialog(d) {
  if (d && d.open) d.close();
}

// Inline style attributes are blocked by the CSP, so sizes are applied through the CSSOM after rendering.
export function paint(root = document) {
  $$('[data-w]', root).forEach(el => { el.style.width = el.dataset.w + '%'; });
  $$('[data-grow]', root).forEach(el => { el.style.flexGrow = el.dataset.grow; el.style.flexBasis = '0'; });
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Animate a number from `from` to `to`, writing formatted text into each element.
export function tween(els, from, to, format, ms = 450) {
  const list = Array.from(els).filter(Boolean);
  if (!list.length) return;
  if (reduced() || from === to || !isFinite(from)) { list.forEach(e => { e.textContent = format(to); }); return; }
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / ms);
    const v = from + (to - from) * (1 - Math.pow(1 - p, 3));
    list.forEach(e => { e.textContent = format(p === 1 ? to : v); });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

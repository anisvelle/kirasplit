// Accent colour picker. Derives readable text colours from any colour the user picks.
import { $ } from './dom.js';
import { ACCENT_PRESETS, DEFAULT_ACCENT, KEYS } from './config.js';
import { showToast } from './ui.js';
import { hooks } from './hooks.js';

const PAPER = '#F2EEE5', INK = '#17171A';

const hexToRgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = rgb => '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lum = rgb => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };
export const contrast = (a, b) => { const [hi, lo] = [lum(hexToRgb(a)), lum(hexToRgb(b))].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2; let h = 0, s = 0;
  if (max !== min) {
    const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
  }
  return [h, s, l];
}
function hslToRgb([h, s, l]) {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

export function normalizeHex(v) {
  let s = String(v || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map(c => c + c).join('');
  return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toUpperCase() : null;
}

export function deriveAccent(hex) {
  const ink = contrast('#FFFFFF', hex) >= contrast(INK, hex) ? '#FFFFFF' : INK;
  let [h, s, l] = rgbToHsl(hexToRgb(hex)), text = hex;
  while (contrast(text, PAPER) < 4.5 && l > 0.04) { l -= 0.015; text = toHex(hslToRgb([h, s, l])); }
  return { accent: hex, ink, text };
}

let current = DEFAULT_ACCENT;
export const getAccent = () => current;

export function applyAccent(hexIn, { save = true, sync = true } = {}) {
  const hex = normalizeHex(hexIn);
  if (!hex) return false;
  current = hex;
  const v = deriveAccent(hex), s = document.documentElement.style;
  s.setProperty('--accent', v.accent); s.setProperty('--accent-ink', v.ink); s.setProperty('--accent-text', v.text);
  const pick = $('#accentPicker'), txt = $('#accentHex');
  if (pick) pick.value = hex.toLowerCase();
  if (txt && document.activeElement !== txt) txt.value = hex;
  markSwatches();
  if (save) {
    try { localStorage.setItem(KEYS.accent, hex); localStorage.setItem(KEYS.accentVars, JSON.stringify(v)); } catch (e) { /* ignore */ }
    if (sync) hooks.changed('prefs');
  }
  return true;
}

function markSwatches() {
  document.querySelectorAll('#accentSwatches .swatch').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hex.toLowerCase() === current.toLowerCase())));
}

export function initAccent() {
  const wrap = $('#accentSwatches');
  ACCENT_PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'swatch'; b.dataset.hex = p.hex; b.dataset.action = 'set-accent';
    b.title = p.name; b.setAttribute('aria-label', p.name); b.setAttribute('aria-pressed', 'false');
    b.style.setProperty('--sw', p.hex); b.style.setProperty('--swink', deriveAccent(p.hex).ink);
    wrap.appendChild(b);
  });
  let saved = null;
  try { saved = localStorage.getItem(KEYS.accent); } catch (e) { /* ignore */ }
  applyAccent(saved || DEFAULT_ACCENT, { save: false });
  $('#accentPicker').addEventListener('input', e => applyAccent(e.target.value));
  $('#accentHex').addEventListener('input', e => { const h = normalizeHex(e.target.value); if (h) applyAccent(h); });
  $('#accentHex').addEventListener('blur', e => { e.target.value = current; });
}

export function resetAccent() { applyAccent(DEFAULT_ACCENT); showToast('Accent colour reset'); }

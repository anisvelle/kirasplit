// "Continue where you left off": remembers the step, scroll position and bill between visits.
import { state, serializeBill, applyBill } from './state.js';
import { $ } from './dom.js';
import { KEYS } from './config.js';
import { formatMoney, timeAgo, escapeHtml } from './format.js';
import { computeTotals } from './compute.js';
import { hooks } from './hooks.js';
import { showToast } from './ui.js';

const STEP_NAMES = { 1: 'Scan', 2: 'Assign', 3: 'Summary' };
const MAX_AGE = 30 * 24 * 3600 * 1000;

let pending = null;            // a saved session is waiting for a decision: do not overwrite it
let timer = null;
const scrollByStep = { 1: 0, 2: 0, 3: 0 };

const hasContent = () => state.items.length > 0 || state.receipts.some(r => r.status === 'scanned');

function readLocal() {
  try {
    const raw = localStorage.getItem(KEYS.resume);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !s.bill || !Array.isArray(s.bill.items)) return null;
    if (Date.now() - s.savedAt > MAX_AGE) return null;
    return s;
  } catch (e) { return null; }
}

export function currentSnapshot() {
  return { v: 1, savedAt: Date.now(), step: state.currentStep, scroll: { ...scrollByStep }, bill: serializeBill() };
}

function save() {
  if (pending) return;
  try {
    if (!hasContent()) { localStorage.removeItem(KEYS.resume); return; }
    const snap = currentSnapshot();
    localStorage.setItem(KEYS.resume, JSON.stringify(snap));
    hooks.pushResume && hooks.pushResume(snap);
  } catch (e) { /* storage full or blocked: nothing to do */ }
}

export function schedulePersist() {
  if (pending) return;
  clearTimeout(timer);
  timer = setTimeout(save, 350);
}

export function clearSaved() {
  pending = null;
  clearTimeout(timer);
  try { localStorage.removeItem(KEYS.resume); } catch (e) { /* ignore */ }
}

function describe(snap) {
  const b = snap.bill;
  const prevCode = state.currencyCode;
  state.currencyCode = b.currencyCode || 'MYR';
  // total from saved items
  const sub = (b.items || []).reduce((s, i) => s + (i.isFoc ? 0 : Number(i.price) || 0), 0);
  const total = formatMoney(b.printedTotal || sub);
  state.currencyCode = prevCode;
  const name = b.merchantName ? escapeHtml(b.merchantName) : 'Your last split';
  return {
    line: `${name}, ${b.items.length} ${b.items.length === 1 ? 'item' : 'items'}, ${total}`,
    meta: `Step ${snap.step} of 3 (${STEP_NAMES[snap.step] || 'Scan'}) · saved ${timeAgo(snap.savedAt)}`
  };
}

function showBanner(snap) {
  const d = describe(snap);
  $('#resumeLine').innerHTML = d.line;
  $('#resumeMeta').textContent = d.meta;
  $('#resumeBanner').hidden = false;
}

export function initResume() {
  const snap = readLocal();
  if (snap && snap.bill.items.length) { pending = snap; showBanner(snap); }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; scrollByStep[state.currentStep] = Math.round(window.scrollY); schedulePersist(); });
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(timer); save(); } });
  window.addEventListener('pagehide', () => { clearTimeout(timer); save(); });
}

export function offerRemote(snap) {
  if (!snap || !snap.bill || !Array.isArray(snap.bill.items) || !snap.bill.items.length) return;
  if (hasContent()) return;                                   // the user has already started something here
  const local = pending;
  if (local && local.savedAt >= snap.savedAt) return;
  pending = snap;
  showBanner(snap);
}

export function continueSaved() {
  const snap = pending;
  if (!snap) return;
  pending = null;
  applyBill(snap.bill);
  Object.assign(scrollByStep, snap.scroll || {});
  hooks.syncInputs();
  hooks.renderReceipts();
  hooks.goToStep(snap.step || 1, { scroll: false });
  $('#resumeBanner').hidden = true;
  requestAnimationFrame(() => window.scrollTo({ top: scrollByStep[state.currentStep] || 0, behavior: 'instant' }));
  showToast('Welcome back. Picked up where you left off.');
}

export function startFresh() {
  clearSaved();
  $('#resumeBanner').hidden = true;
  hooks.changed('reset');
}

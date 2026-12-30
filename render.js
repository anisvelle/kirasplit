// Orchestrates rendering and step navigation.
import { state } from './state.js';
import { $, $$ } from './dom.js';
import { formatMoney } from './format.js';
import { icon } from './icons.js';
import { hooks } from './hooks.js';
import { computeTotals, unassignedPaidCount } from './compute.js';
import { renderItems } from './view-items.js';
import { renderAssign as renderAssignView } from './view-assign.js';
import { renderSummary, renderLedger } from './view-summary.js';
import { renderReceiptsQueue } from './receipts.js';
import { syncInputsFromState } from './bill.js';

function updateNavBadges() {
  const n = unassignedPaidCount();
  const b = $('#navUnassignedBadge');
  b.hidden = n === 0;
  b.textContent = n;
}

function renderVerification() {
  const banner = $('#verificationBanner');
  if (state.printedTotal === null || !state.items.length) { banner.hidden = true; return; }
  const { grandTotal } = computeTotals();
  const diff = Math.round((grandTotal - state.printedTotal) * 100) / 100;
  banner.hidden = false;
  const ok = Math.abs(diff) <= 0.01;
  banner.className = `notice ${ok ? 'notice--ok' : 'notice--warn'}`;
  $('#verificationIcon').innerHTML = icon(ok ? 'check' : 'alert');
  $('#verificationTitle').textContent = ok ? 'Receipt total verified' : 'Check the receipt difference';
  $('#verificationDetail').textContent = ok
    ? `The calculated total matches the printed receipt (${formatMoney(state.printedTotal)}).`
    : `Printed ${formatMoney(state.printedTotal)}, calculated ${formatMoney(grandTotal)} (${formatMoney(diff, true)}).`;
  const badge = $('#verificationBadge');
  badge.className = `tag mono ${ok ? 'tag--ok' : 'tag--warn'}`;
  badge.textContent = ok ? 'Exact match' : `Off by ${formatMoney(diff, true)}`;
}

export function renderTotals() {
  renderLedger();
  renderVerification();
  updateNavBadges();
  hooks.changed('bill');
}

export function renderAssign() {
  renderAssignView();
  renderLedger();
  updateNavBadges();
  if (state.currentStep === 3) renderSummary();
  hooks.changed('bill');
}

export function renderAll() {
  renderItems();
  renderAssignView();
  renderSummary();
  renderTotals();
}

export function goToStep(step, { scroll = true } = {}) {
  step = [1, 2, 3].includes(Number(step)) ? Number(step) : 1;
  state.currentStep = step;
  [1, 2, 3].forEach(n => {
    $(`#step${n}Section`).hidden = n !== step;
    const b = $(`#navStep${n}`);
    if (n === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  renderAll();
  if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  hooks.changed('step');
}

export function initRender() {
  hooks.renderAll = renderAll;
  hooks.renderTotals = renderTotals;
  hooks.renderAssign = renderAssign;
  hooks.renderSummary = renderSummary;
  hooks.renderReceipts = renderReceiptsQueue;
  hooks.syncInputs = syncInputsFromState;
  hooks.goToStep = goToStep;
}

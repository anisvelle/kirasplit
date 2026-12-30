// Editing the bill: items, charges, rounding, people and assignments.
import { state, resetBill } from './state.js';
import { $ } from './dom.js';
import { TONE_COUNT } from './config.js';
import { formatMoney, currencyMeta } from './format.js';
import { computeTotals, unassignedPaidCount } from './compute.js';
import { hooks } from './hooks.js';
import { showToast } from './ui.js';
import { touchRow } from './filter.js';
import { hideScanError } from './scanner.js';

const rid = () => Math.random().toString(36).slice(2, 5);

/* ---------- items ---------- */
export function addEmptyItem() {
  state.items.push({ id: 'item-' + Date.now() + '-' + rid(), receiptId: null, name: '', qty: 1, price: 0, originalPrice: 0, isFoc: false, isDiscounted: false, assignedTo: [] });
  hooks.renderAll();
  const inputs = document.querySelectorAll('#itemsListContainer .item input[data-field="name"]');
  const last = inputs[inputs.length - 1];
  if (last) last.focus();
}

export function updateItemField(id, field, raw) {
  const item = state.items.find(i => i.id === id);
  if (!item) return;
  if (field === 'name') item.name = raw;
  else if (field === 'qty') item.qty = Math.max(1, parseInt(raw, 10) || 1);
  else if (field === 'price') {
    const n = Math.max(0, parseFloat(raw) || 0);
    item.price = n;
    if (!item.isFoc) item.originalPrice = Math.max(n, item.isDiscounted ? item.originalPrice : n);
  }
  hooks.renderTotals();
}

export function toggleItemFoc(id) {
  const item = state.items.find(i => i.id === id);
  if (!item) return;
  if (item.isFoc) {
    item.isFoc = false;
    item.price = item.originalPrice > 0 ? item.originalPrice : item.price;
  } else {
    if (item.price > 0) item.originalPrice = Math.max(item.originalPrice || 0, item.price);
    item.isFoc = true; item.isDiscounted = false; item.price = 0;
  }
  hooks.renderAll();
}

export function removeItem(id) {
  state.items = state.items.filter(i => i.id !== id);
  hooks.renderAll();
}

export function splitItemQty(id) {
  const idx = state.items.findIndex(i => i.id === id);
  if (idx === -1) return;
  const item = state.items[idx];
  if (item.qty <= 1) return;
  const unit = 10 ** currencyMeta(state.currencyCode).decimals;
  const n = item.qty;
  const part = (total) => {
    const cents = Math.round((total || 0) * unit), base = Math.floor(cents / n), rem = cents - base * n;
    return k => (base + (k < rem ? 1 : 0)) / unit;
  };
  const price = part(item.price), orig = part(item.originalPrice || item.price);
  const rows = Array.from({ length: n }, (_, k) => ({
    id: `${item.id}-split-${k}-${Date.now()}`, receiptId: item.receiptId || null,
    name: `${item.name || 'Item'} (${k + 1}/${n})`, qty: 1,
    price: item.isFoc ? 0 : price(k), originalPrice: orig(k),
    isFoc: item.isFoc, isDiscounted: item.isDiscounted, assignedTo: []
  }));
  state.items.splice(idx, 1, ...rows);
  hooks.renderAll();
  showToast(`Split into ${n} separate items`);
}

/* ---------- charges ---------- */
export function toggleChargeMode(key) {
  state.charges[key].mode = state.charges[key].mode === 'percent' ? 'amount' : 'percent';
  syncInputsFromState();
  hooks.renderTotals();
}
export function setQuickCharge(key, mode, val) {
  if (key === 'tax' && state.taxInclusive) state.taxInclusive = false;
  state.charges[key] = { mode, value: Number(val) };
  syncInputsFromState();
  hooks.renderTotals();
}
export function updateChargeValue(key, raw) {
  state.charges[key].value = Math.max(0, parseFloat(raw) || 0);
  hooks.renderTotals();
}
export function toggleTaxInclusive(checked) {
  state.taxInclusive = checked;
  if (checked) state.charges.tax.value = 0;
  syncInputsFromState();
  hooks.renderTotals();
}
export function updateRounding(raw) {
  state.rounding = parseFloat(raw) || 0;
  hooks.renderTotals();
}
export function applyFiveSenRounding() {
  const { subtotal, discountAmt, serviceAmt, taxAmt, tipAmt } = computeTotals();
  const pre = Math.max(0, subtotal - discountAmt + serviceAmt + taxAmt + tipAmt);
  state.rounding = Math.round((Math.round(pre * 20) / 20 - pre) * 100) / 100;
  syncInputsFromState();
  hooks.renderTotals();
  showToast(`5-sen rounding: ${formatMoney(state.rounding, true)}`);
}

export function syncInputsFromState() {
  $('#merchantInput').value = state.merchantName || '';
  $('#dateInput').value = state.date || '';
  $('#currencySelect').value = state.currencyCode;
  $('#serviceChargeInput').value = state.charges.serviceCharge.value;
  $('#taxInput').value = state.charges.tax.value;
  $('#discountInput').value = state.charges.discount.value;
  $('#tipInput').value = state.charges.tip.value;
  $('#roundingInput').value = state.rounding;
  $('#taxInclusiveToggle').checked = state.taxInclusive;
  const label = m => (m === 'percent' ? '%' : currencyMeta(state.currencyCode).symbol.trim());
  $('#serviceChargeModeBtn').textContent = label(state.charges.serviceCharge.mode);
  $('#taxModeBtn').textContent = label(state.charges.tax.mode);
  $('#discountModeBtn').textContent = label(state.charges.discount.mode);
  $('#tipModeBtn').textContent = label(state.charges.tip.mode);
  const note = $('#taxInclusiveNote');
  $('#taxInput').disabled = state.taxInclusive;
  note.hidden = !state.taxInclusive;
  if (state.taxInclusive) {
    $('#taxInclusiveNoteText').textContent = state.includedTaxAmount > 0
      ? `Tax (${formatMoney(state.includedTaxAmount)}) is already inside the item prices and is not added on top.`
      : 'Prices already include tax (MwSt, VAT, GST). Nothing is added on top.';
  }
}

export function onCurrencyChange(val) {
  state.currencyCode = val;
  syncInputsFromState();
  hooks.renderReceipts();
  hooks.renderAll();
}

/* ---------- people ---------- */
export function addPerson(name) {
  name = (name || '').trim();
  if (!name) return false;
  const used = new Set(state.people.map(p => p.colorIdx % TONE_COUNT));
  let next = state.people.length % TONE_COUNT;
  for (let i = 0; i < TONE_COUNT; i++) if (!used.has(i)) { next = i; break; }
  state.people.push({ id: 'p-' + Date.now() + '-' + rid(), name, colorIdx: next });
  hooks.renderAll();
  showToast(`Added ${name}`);
  return true;
}

export function removePerson(id) {
  if (state.people.length <= 1) { showToast('Keep at least one person in the split.'); return; }
  state.people = state.people.filter(p => p.id !== id);
  state.items.forEach(it => { it.assignedTo = it.assignedTo.filter(x => x !== id); });
  if (state.payerId === id) state.payerId = state.people[0].id;
  hooks.renderAll();
}

export function cycleTone(id) {
  const p = state.people.find(x => x.id === id);
  if (!p) return;
  p.colorIdx = ((p.colorIdx || 0) + 1) % TONE_COUNT;
  hooks.renderAll();
}

export function toggleAssign(itemId, personId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;
  item.assignedTo = item.assignedTo.includes(personId) ? item.assignedTo.filter(x => x !== personId) : [...item.assignedTo, personId];
  touchRow(itemId);
  hooks.renderAssign();
}

export function assignAll(itemId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;
  const ids = state.people.map(p => p.id);
  item.assignedTo = ids.every(x => item.assignedTo.includes(x)) ? [] : [...ids];
  touchRow(itemId);
  hooks.renderAssign();
}

export function splitUnassignedEqually() {
  const ids = state.people.map(p => p.id);
  let n = 0;
  state.items.forEach(it => { if (!it.isFoc && it.price > 0 && it.assignedTo.length === 0) { it.assignedTo = [...ids]; n++; } });
  hooks.renderAll();
  if (n) showToast(`Split ${n} ${n === 1 ? 'item' : 'items'} equally. Nothing left.`);
}

/* ---------- reset ---------- */
export function confirmReset() {
  resetBill();
  const f = $('#receiptFileInput'); if (f) f.value = '';
  hideScanError();
  $('#detectedCurrencyBadge').hidden = true;
  syncInputsFromState();
  hooks.renderReceipts();
  hooks.renderAll();
  hooks.goToStep(1);
  hooks.changed('reset');
  showToast('Cleared. Ready for a new split.');
}

export { unassignedPaidCount };

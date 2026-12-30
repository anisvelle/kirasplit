// One place that wires every click, input, change and submit. Markup carries data-action /
// data-input / data-change / data-submit attributes, so there are no inline handlers (CSP).
import { state } from './state.js';
import { $ } from './dom.js';
import { KEYS } from './config.js';
import { hooks } from './hooks.js';
import { openDialog, closeDialog, showToast } from './ui.js';
import * as bill from './bill.js';
import * as rc from './receipts.js';
import * as sc from './scanner.js';
import { loadSampleReceipt } from './sample.js';
import { shareSummary } from './share.js';
import { goToStep } from './render.js';
import { applyAccent, resetAccent } from './accent.js';
import { continueSaved, startFresh } from './resume.js';
import * as auth from './auth.js';
import { openUpdates, vote } from './updates.js';

const actions = {
  'go-step': el => goToStep(el.dataset.step),
  'pick-file': () => $('#receiptFileInput').click(),
  'pick-camera': () => $('#cameraInput').click(),
  'load-sample': () => loadSampleReceipt(),
  'scan-all': () => sc.scanAllPendingReceipts(),
  'scan-one': el => sc.scanSingleReceipt(el.dataset.id),
  'remove-receipt': el => rc.removeReceipt(el.dataset.id),
  'hide-scan-error': () => sc.hideScanError(),
  'add-item': () => bill.addEmptyItem(),
  'split-qty': el => bill.splitItemQty(el.dataset.id),
  'toggle-foc': el => bill.toggleItemFoc(el.dataset.id),
  'remove-item': el => bill.removeItem(el.dataset.id),
  'quick-charge': el => bill.setQuickCharge(el.dataset.key, el.dataset.mode, el.dataset.value),
  'toggle-mode': el => bill.toggleChargeMode(el.dataset.key),
  'round-5sen': () => bill.applyFiveSenRounding(),
  'remove-person': el => bill.removePerson(el.dataset.id),
  'cycle-tone': el => bill.cycleTone(el.dataset.id),
  'toggle-assign': el => bill.toggleAssign(el.dataset.item, el.dataset.person),
  'assign-all': el => bill.assignAll(el.dataset.id),
  'split-unassigned': () => { closeDialog($('#ledgerDialog')); bill.splitUnassignedEqually(); },
  'set-extra-mode': el => { state.extraSplitMode = el.dataset.mode; hooks.renderAll(); },
  'share': () => shareSummary(),
  'open-reset': () => openDialog('resetModal'),
  'confirm-reset': () => { bill.confirmReset(); closeDialog($('#resetModal')); },
  'open-apikey': () => {
    $('#geminiApiKeyInput').value = sc.getGeminiApiKey();
    openDialog('apiKeyModal');
  },
  'save-apikey': () => {
    const v = $('#geminiApiKeyInput').value.trim();
    try { if (v) localStorage.setItem(KEYS.apiKey, v); else localStorage.removeItem(KEYS.apiKey); } catch (e) { /* ignore */ }
    closeDialog($('#apiKeyModal'));
    showToast(v ? 'Key saved on this device only' : 'Key cleared');
  },
  'clear-apikey': () => {
    try { localStorage.removeItem(KEYS.apiKey); } catch (e) { /* ignore */ }
    $('#geminiApiKeyInput').value = '';
    showToast('Key cleared');
  },
  'open-updates': () => openUpdates(),
  'open-accent': () => openDialog('accentDialog'),
  'open-auth': () => auth.openAuth(),
  'open-ledger': () => openDialog('ledgerDialog'),
  'close': el => closeDialog(el.closest('dialog')),
  'set-accent': el => applyAccent(el.dataset.hex),
  'reset-accent': () => resetAccent(),
  'resume-continue': () => continueSaved(),
  'resume-fresh': () => startFresh(),
  'vote': el => vote(el.dataset.id),
  'sign-out': () => auth.signOut(),
  'add-passkey': () => auth.addPasskey(),
  'passkey-signin': () => auth.passkeySignIn(),
  'delete-account': el => auth.deleteAccount(el),
  'remove-passkey': el => auth.removePasskey(el.dataset.id)
};

const inputs = {
  'item-field'(el) {
    bill.updateItemField(el.dataset.id, el.dataset.field, el.value);
    const row = el.closest('.item');
    if (row) {
      const name = row.querySelector('[data-field="name"]').value;
      const price = row.querySelector('[data-field="price"]').value;
      row.dataset.q = `${name} ${price}`.toLowerCase();
    }
  },
  charge: el => bill.updateChargeValue(el.dataset.key, el.value),
  rounding: el => bill.updateRounding(el.value),
  merchant: el => { state.merchantName = el.value; hooks.changed('bill'); },
  date: el => { state.date = el.value; hooks.changed('bill'); }
};

const changes = {
  file: el => rc.handleFileSelect(el),
  currency: el => bill.onCurrencyChange(el.value),
  payer: el => { state.payerId = el.value; hooks.renderAll(); },
  'tax-inclusive': el => bill.toggleTaxInclusive(el.checked)
};

const submits = {
  'add-person'(form) {
    const field = $('#newPersonName');
    if (bill.addPerson(field.value)) { field.value = ''; field.focus(); }
  },
  'email-link': () => auth.sendMagicLink($('#authEmail').value)
};

export function bindEvents() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (el && !el.disabled) {
      const fn = actions[el.dataset.action];
      if (fn) fn(el, e);
    }
  });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-input]');
    if (el && inputs[el.dataset.input]) inputs[el.dataset.input](el);
  });
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-change]');
    if (el && changes[el.dataset.change]) changes[el.dataset.change](el);
  });
  document.addEventListener('submit', e => {
    const form = e.target.closest('[data-submit]');
    if (!form) return;
    e.preventDefault();
    const fn = submits[form.dataset.submit];
    if (fn) fn(form);
  });

  // Clicking the dimmed area behind a dialog closes it.
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('click', e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) d.close();
    });
  });

  // Drag and drop photos onto the drop zone.
  const zone = $('#dropZone');
  ['dragenter', 'dragover'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.classList.remove('is-over'); }));
  zone.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files.length) rc.processImageFiles(Array.from(e.dataTransfer.files)); });

  // Hide the fixed bars while the on-screen keyboard is up.
  const typing = el => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|button|file|color)$/.test(el.type || '');
  document.addEventListener('focusin', e => { if (typing(e.target)) document.body.classList.add('kb'); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!typing(document.activeElement)) document.body.classList.remove('kb'); }, 50));
}

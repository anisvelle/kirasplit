// Receipt photos: pick, shrink on-device, list, remove.
import { state } from './state.js';
import { $ } from './dom.js';
import { escapeHtml, formatMoney } from './format.js';
import { icon } from './icons.js';
import { hooks } from './hooks.js';
import { showToast } from './ui.js';
import { scanning, showScanError, hideScanError, recalculateFromReceipts } from './scanner.js';

export function handleFileSelect(input) {
  const files = input && input.files ? Array.from(input.files) : [];
  if (!files.length) return;
  processImageFiles(files);
  input.value = '';
}

export function processImageFiles(files) {
  const images = files.filter(f => f.type && f.type.startsWith('image/'));
  if (!images.length) { showScanError('Please add image files (JPG, PNG or WEBP).'); return; }
  hideScanError();
  images.forEach(compressAndQueueReceipt);
}

function compressAndQueueReceipt(file) {
  const reader = new FileReader();
  reader.onerror = () => showScanError(`Could not read "${file.name}". Please try again.`);
  reader.onload = e => {
    const raw = e.target.result;
    const img = new Image();
    img.onerror = () => showScanError(`Could not open "${file.name}". Please try another photo.`);
    img.onload = () => {
      let previewUrl = raw, base64 = '', mime = file.type || 'image/jpeg';
      let kb = Math.max(1, Math.round((file.size || 1024) / 1024));
      try {
        const MAX = 1600;
        let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        if (w > MAX || h > MAX) {
          if (w >= h) { h = Math.round((h * MAX) / w); w = MAX; } else { w = Math.round((w * MAX) / h); h = MAX; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
        previewUrl = canvas.toDataURL('image/jpeg', 0.85);
        base64 = previewUrl.slice(previewUrl.indexOf(',') + 1);
        mime = 'image/jpeg';
        kb = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
      } catch (err) {
        base64 = raw.slice(raw.indexOf(',') + 1);
      }
      state.receipts.push({
        id: 'rcpt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        fileName: file.name || `Receipt ${state.receipts.length + 1}.jpg`,
        previewUrl, base64, mime, sizeKB: kb, status: 'pending', errorMessage: '',
        merchantName: '', date: '', currency: '', discount: 0, serviceCharge: 0, tax: 0,
        taxInclusive: false, includedTaxAmount: 0, tip: 0, rounding: 0,
        printedSubtotal: null, printedTotal: null, isSample: false
      });
      renderReceiptsQueue();
    };
    img.src = raw;
  };
  reader.readAsDataURL(file);
}

export function removeReceipt(id) {
  const r = state.receipts.find(x => x.id === id);
  if (!r) return;
  const label = r.merchantName || r.fileName || 'Receipt';
  state.receipts = state.receipts.filter(x => x.id !== id);
  state.items = state.items.filter(it => it.receiptId !== id);
  recalculateFromReceipts();
  hooks.syncInputs();
  renderReceiptsQueue();
  hooks.renderAll();
  showToast(`Removed ${label}`);
}

export function renderReceiptsQueue() {
  const box = $('#receiptsQueueContainer'), list = $('#receiptsList');
  if (!state.receipts.length) { box.hidden = true; list.innerHTML = ''; return; }
  box.hidden = false;
  $('#receiptsCountBadge').textContent = state.receipts.length;

  const pending = state.receipts.filter(r => r.status === 'pending' || r.status === 'error').length;
  const busy = state.receipts.filter(r => r.status === 'scanning').length;
  const btn = $('#scanAllBtn');
  if (pending || busy) {
    btn.hidden = false;
    btn.disabled = scanning.batch || busy > 0;
    const working = scanning.batch || busy > 0;
    $('#scanAllBtnIcon').style.display = working ? 'none' : '';
    $('#scanAllBtnSpinner').hidden = !working;
    $('#scanAllBtnText').textContent = working ? 'Scanning' : (pending === 1 ? 'Scan with AI' : `Scan all (${pending})`);
  } else {
    btn.hidden = true;
  }

  list.innerHTML = state.receipts.map((r, i) => {
    const its = state.items.filter(it => it.receiptId === r.id);
    const sub = its.reduce((s, it) => s + (it.isFoc ? 0 : (Number(it.price) || 0)), 0);
    const total = r.printedTotal !== null ? r.printedTotal
      : Math.max(0, sub - (r.discount || 0) + (r.serviceCharge || 0) + (r.taxInclusive ? 0 : (r.tax || 0)) + (r.tip || 0) + (r.rounding || 0));
    const pill = {
      scanning: '<span class="tag tag--accent"><span class="spinner"></span>Scanning</span>',
      scanned: `<span class="tag tag--ok">Scanned, ${its.length} ${its.length === 1 ? 'item' : 'items'}</span>`,
      error: '<span class="tag tag--bad">Scan failed</span>',
      pending: '<span class="tag tag--warn">Ready to scan</span>'
    }[r.status] || '';
    const thumb = r.previewUrl
      ? `<img class="receipt__thumb" src="${r.previewUrl}" alt="Photo of ${escapeHtml(r.fileName)}">`
      : `<span class="receipt__thumb">${icon('receipt')}</span>`;
    const meta = r.status === 'scanned'
      ? `${formatMoney(total)}${r.date ? ` on ${r.date}` : ''}`
      : (r.sizeKB ? `${r.sizeKB} KB` : 'Sample receipt');
    return `<li class="receipt">
      ${thumb}
      <div><p class="receipt__name"><span>${escapeHtml(r.merchantName || r.fileName || `Receipt ${i + 1}`)}</span>${pill}</p>
      <p class="receipt__meta mono">${escapeHtml(meta)}</p></div>
      <div class="receipt__actions">
        ${!r.isSample && r.status !== 'scanning' ? `<button type="button" class="btn btn--quiet btn--small" data-action="scan-one" data-id="${r.id}">${r.status === 'scanned' ? 'Rescan' : 'Scan'}</button>` : ''}
        <button type="button" class="btn btn--quiet btn--small btn--icon" data-action="remove-receipt" data-id="${r.id}" aria-label="Remove ${escapeHtml(r.merchantName || r.fileName)}">${icon('x')}</button>
      </div></li>`;
  }).join('');
}

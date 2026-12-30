// Plain-text summary for WhatsApp and friends (no emoji).
import { state } from './state.js';
import { formatMoney, longDate } from './format.js';
import { calculateSplitBreakdown } from './compute.js';
import { showToast } from './ui.js';

export function buildShareText() {
  const { totals, entries, remaining } = calculateSplitBreakdown();
  const payer = state.people.find(p => p.id === state.payerId) || state.people[0];
  const L = [];
  L.push(`*Kira Split: ${state.merchantName || 'Receipt split'}*`);
  if (state.date) L.push(longDate(state.date));
  if (state.receipts.length > 1) L.push(`Combined ${state.receipts.length} receipts`);
  L.push(`*Total bill: ${formatMoney(totals.grandTotal)}*`);
  if (payer) L.push(`Paid by: *${payer.name}*`);
  L.push('');
  entries.forEach(e => {
    const paid = payer && e.person.id === payer.id ? ' (paid)' : '';
    L.push(`*${e.person.name}${paid}: ${formatMoney(e.total)}*`);
    e.items.forEach(i => L.push(i.isFoc ? `  - ${i.name}: free of charge` : `  - ${i.name}${i.splitCount > 1 ? ` (shared by ${i.splitCount})` : ''}: ${formatMoney(i.share)}`));
    if (Math.abs(e.extrasShare) >= 0.005) L.push(`  - Tax, service and adjustments: ${formatMoney(e.extrasShare, true)}`);
    L.push('');
  });
  L.push(remaining > 0 ? `Left to split: ${formatMoney(remaining)}` : `Left to split: ${formatMoney(0)}`);
  L.push('');
  L.push('Split with Kira Split');
  return L.join('\n');
}

export async function shareSummary() {
  const text = buildShareText();
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied. Paste it into WhatsApp.');
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.className = 'sr-only'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (err) { /* ignore */ }
    document.body.removeChild(ta);
    showToast(ok ? 'Copied. Paste it into WhatsApp.' : 'Could not copy. Please try again.');
  }
}

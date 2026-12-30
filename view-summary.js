// Step 3 summary, the ledger (desktop rail, mobile sheet, step-1 totals) and the left-to-split meter.
import { state } from './state.js';
import { $, $$ } from './dom.js';
import { escapeHtml, formatMoney, longDate } from './format.js';
import { icon } from './icons.js';
import { avatarHtml } from './avatar.js';
import { calculateSplitBreakdown, unassignedPaidCount } from './compute.js';
import { paint, tween } from './ui.js';

let lastLeft = null;

export function renderSummary() {
  const b = calculateSplitBreakdown();
  const { totals, entries, remaining } = b;
  $('#summaryMerchantTitle').textContent = state.merchantName || 'Receipt split';
  $('#summaryDateText').textContent = longDate(state.date) || 'Today';
  $('#step3TotalBill').textContent = formatMoney(totals.grandTotal);
  const pill = $('#summaryReceiptsPill');
  pill.hidden = state.receipts.length < 2;
  pill.textContent = `${state.receipts.length} receipts`;

  $('#summaryAvatarStack').innerHTML = state.people.slice(0, 6).map(p => avatarHtml(p, 'md')).join('')
    + (state.people.length > 6 ? `<span class="avatar avatar--md">+${state.people.length - 6}</span>` : '');

  if (!state.people.some(p => p.id === state.payerId) && state.people.length) state.payerId = state.people[0].id;
  $('#payerSelect').innerHTML = state.people.map(p => `<option value="${p.id}"${p.id === state.payerId ? ' selected' : ''}>${escapeHtml(p.name)}</option>`).join('');
  $('#modePropBtn').setAttribute('aria-pressed', String(state.extraSplitMode === 'proportional'));
  $('#modeEqualBtn').setAttribute('aria-pressed', String(state.extraSplitMode === 'equal'));

  const payer = state.people.find(p => p.id === state.payerId);
  $('#personSummaryCards').innerHTML = entries.map(e => {
    const pct = totals.grandTotal > 0 ? Math.min(100, Math.round((e.total / totals.grandTotal) * 100)) : 0;
    const isPayer = payer && e.person.id === payer.id;
    const status = isPayer ? '<span class="pcard__status is-paid">Paid the bill</span>'
      : e.total > 0 && payer ? `<span class="pcard__status">Owes ${escapeHtml(payer.name)}</span>`
      : '<span class="pcard__status">Nothing assigned</span>';
    const rows = e.items.map(i => `<li><span>${escapeHtml(i.name)}${i.splitCount > 1 ? ` (shared by ${i.splitCount})` : ''}${i.isFoc ? ' <span class="tag tag--ok">Free</span>' : ''}</span><span class="mono">${formatMoney(i.share)}</span></li>`).join('')
      + (Math.abs(e.extrasShare) >= 0.005 ? `<li><span>Tax, service and adjustments</span><span class="mono">${formatMoney(e.extrasShare, true)}</span></li>` : '');
    return `<article class="pcard tone tone-${((e.person.colorIdx || 0) % 16 + 16) % 16}">
      <div class="pcard__main">
        <div class="pcard__head">
          <div class="pcard__who">${avatarHtml(e.person, 'lg')}<div class="pcard__text"><p class="pcard__name">${escapeHtml(e.person.name)}</p>${status}</div></div>
          <div class="pcard__amt"><p class="pcard__total">${formatMoney(e.total)}</p><p class="pcard__pct">${pct}% of bill</p></div>
        </div>
        ${rows ? `<ul class="pcard__items">${rows}</ul>` : ''}
      </div>
      <div class="pcard__bar"><i data-w="${pct}"></i></div>
    </article>`;
  }).join('');

  const amt = $('#remainingUnassignedText');
  amt.textContent = formatMoney(remaining);
  amt.classList.toggle('is-ok', remaining === 0 && state.items.length > 0);
  $('#stackedAllocationBar').innerHTML = entries.filter(e => e.total > 0).map(e =>
    `<i class="tone tone-${((e.person.colorIdx || 0) % 16 + 16) % 16}" data-grow="${e.total}" title="${escapeHtml(e.person.name)}: ${formatMoney(e.total)}"></i>`).join('');
  const un = unassignedPaidCount();
  $('#step3LeftAction').hidden = !(remaining > 0 && un > 0);
  if (remaining > 0 && un > 0) $('#step3LeftHint').textContent = `${un} ${un === 1 ? 'item is' : 'items are'} still unassigned.`;
  paint($('#step3Section'));
}

export function ledgerHtml(b) {
  const { totals: t, entries, remaining } = b;
  const un = unassignedPaidCount();
  const hasBill = state.items.length > 0;
  const row = (k, v, cls = '') => `<div class="row ${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
  let rows = row('Items', formatMoney(t.subtotal));
  if (t.discountAmt >= 0.005) rows += row('Discount', '-' + formatMoney(t.discountAmt));
  if (t.serviceAmt >= 0.005) rows += row('Service charge', formatMoney(t.serviceAmt));
  if (t.taxAmt >= 0.005) rows += row('Tax', formatMoney(t.taxAmt));
  if (t.tipAmt >= 0.005) rows += row('Tip', formatMoney(t.tipAmt));
  if (Math.abs(t.roundingAmt) >= 0.005) rows += row('Rounding', formatMoney(t.roundingAmt, true));
  rows += row('Total', formatMoney(t.grandTotal), 'row--total');

  let leftCls = 'left', hint = '', action = '';
  if (!hasBill) { leftCls += ' is-empty'; hint = 'Add a receipt to begin.'; }
  else if (remaining === 0) { leftCls += ' is-settled'; hint = 'Every cent is assigned.'; }
  else {
    hint = un ? `${un} ${un === 1 ? 'item' : 'items'} not assigned yet.` : 'Still to be assigned.';
    if (un) action = '<button type="button" class="btn btn--small" data-action="split-unassigned">Split the rest equally</button>';
  }
  const shares = entries.map(e => `<li>${avatarHtml(e.person, 'sm')}<span class="shares__name">${escapeHtml(e.person.name)}</span><span class="shares__amt">${formatMoney(e.total)}</span></li>`).join('');

  return `<div class="ledger-sec"><p class="eyebrow">Ledger</p><h2 class="ledger__merchant">${escapeHtml(state.merchantName || 'No bill yet')}</h2><dl class="rows">${rows}</dl></div>
    <div class="${leftCls}"><p class="left__label eyebrow"><span>Left to split</span>${hasBill && remaining === 0 ? icon('check') : ''}</p>
      <p class="left__amt" data-left>${formatMoney(remaining)}</p><p class="left__hint">${hint}</p>${action}</div>
    <div class="ledger-sec"><p class="eyebrow">Shares</p><ul class="shares">${shares}</ul></div>`;
}

export function renderLedger() {
  const b = calculateSplitBreakdown();
  const html = ledgerHtml(b);
  $$('[data-ledger-body]').forEach(el => { el.innerHTML = html; });
  const to = b.remaining;
  const els = [...$$('[data-left]'), $('#leftBarAmount')];
  const fmt = v => formatMoney(v);
  tween(els, lastLeft === null ? to : lastLeft, to, fmt);
  lastLeft = to;
  $('#leftBarTotal').textContent = `Total ${formatMoney(b.totals.grandTotal)}`;
  $('#leftBar').classList.toggle('is-settled', state.items.length > 0 && to === 0);
  return b;
}

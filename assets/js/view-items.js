// Step 1: the editable item list.
import { state } from './state.js';
import { $ } from './dom.js';
import { FILTER_MIN_ITEMS } from './config.js';
import { escapeHtml, formatMoney, currencyMeta } from './format.js';
import { icon } from './icons.js';
import { applyItemsFilter } from './filter.js';

export function renderItems() {
  const list = $('#itemsListContainer');
  $('#itemCountBadge').textContent = state.items.length;
  const none = state.items.length === 0;
  $('#emptyItemsState').hidden = !none;
  $('#itemsHeaderRow').hidden = none;
  $('#itemsFilterBar').hidden = state.items.length < FILTER_MIN_ITEMS;
  if (none) { list.innerHTML = ''; $('#itemsNoMatch').hidden = true; return; }

  const multi = state.receipts.length > 1;
  const names = {};
  state.receipts.forEach((r, i) => { names[r.id] = r.merchantName || `Receipt ${i + 1}`; });
  const dec = currencyMeta(state.currencyCode).decimals;

  list.innerHTML = state.items.map(item => {
    const was = (item.isFoc || item.isDiscounted) && item.originalPrice > item.price + 0.005
      ? `<span class="was">${formatMoney(item.originalPrice)}</span>` : '';
    const status = item.isFoc ? '<span class="tag tag--ok">Free of charge</span>'
      : item.isDiscounted ? '<span class="tag tag--warn">Discounted</span>' : '';
    const from = multi && item.receiptId && names[item.receiptId] ? `<span class="tag">${escapeHtml(names[item.receiptId])}</span>` : '';
    const split = item.qty > 1 ? `<button type="button" class="btn btn--quiet btn--small" data-action="split-qty" data-id="${item.id}">Split into ${item.qty} rows</button>` : '';
    const tags = (from || status || was || split) ? `<div class="item__tags">${from}${status}${was}${split}</div>` : '';
    return `<li class="item${item.isFoc ? ' is-foc' : ''}" data-id="${item.id}" data-q="${escapeHtml(`${item.name} ${Number(item.price).toFixed(dec)}`.toLowerCase())}">
      <div class="item__name">
        <label class="sr-only" for="n-${item.id}">Item name</label>
        <input id="n-${item.id}" type="text" class="input" value="${escapeHtml(item.name)}" placeholder="Item name" autocomplete="off" data-input="item-field" data-field="name" data-id="${item.id}">
        ${tags}
      </div>
      <div class="item__qty">
        <label class="sr-only" for="q-${item.id}">Quantity</label>
        <input id="q-${item.id}" type="number" inputmode="numeric" min="1" step="1" class="input input--num" value="${item.qty}" data-input="item-field" data-field="qty" data-id="${item.id}">
      </div>
      <div class="item__price">
        <label class="sr-only" for="p-${item.id}">Line total</label>
        <input id="p-${item.id}" type="number" inputmode="decimal" min="0" step="0.01" class="input input--num" value="${Number(item.price).toFixed(dec)}" ${item.isFoc ? 'disabled' : ''} data-input="item-field" data-field="price" data-id="${item.id}">
      </div>
      <div class="item__act">
        <button type="button" class="btn btn--small foc-btn" aria-pressed="${item.isFoc}" title="Mark as free of charge" data-action="toggle-foc" data-id="${item.id}">F.O.C</button>
        <button type="button" class="btn btn--small btn--icon btn--quiet" aria-label="Remove item" data-action="remove-item" data-id="${item.id}">${icon('x')}</button>
      </div>
    </li>`;
  }).join('');
  applyItemsFilter();
}

// Step 2: people and assigning items.
import { state } from './state.js';
import { $ } from './dom.js';
import { escapeHtml, formatMoney } from './format.js';
import { icon } from './icons.js';
import { avatarHtml } from './avatar.js';
import { unassignedPaidCount } from './compute.js';
import { applyAssignFilter } from './filter.js';

export function renderPeople() {
  $('#peopleCountBadge').textContent = `${state.people.length} ${state.people.length === 1 ? 'person' : 'people'}`;
  $('#peopleStrip').innerHTML = state.people.map(p => `
    <div class="person">
      <button type="button" class="person__btn" data-action="cycle-tone" data-id="${p.id}" title="Tap to change ${escapeHtml(p.name)}'s colour" aria-label="Change colour for ${escapeHtml(p.name)}">${avatarHtml(p, 'lg')}</button>
      ${state.people.length > 1 ? `<button type="button" class="person__x" data-action="remove-person" data-id="${p.id}" aria-label="Remove ${escapeHtml(p.name)}">${icon('x')}</button>` : ''}
      <span class="person__name">${escapeHtml(p.name)}</span>
    </div>`).join('');
}

export function renderAssign() {
  renderPeople();
  const n = unassignedPaidCount();
  const banner = $('#unassignedBanner');
  banner.hidden = n === 0;
  if (n) $('#unassignedBannerText').textContent = `${n} paid ${n === 1 ? 'item is' : 'items are'} not assigned yet`;

  const box = $('#assignItemsContainer');
  if (!state.items.length) {
    $('#assignFilterBar').hidden = true;
    box.innerHTML = `<div class="empty"><p class="empty__title">No items to assign yet</p><p class="muted">Add a receipt or some items first.</p><p><button type="button" class="btn btn--primary" data-action="go-step" data-step="1">Back to step 1</button></p></div>`;
    $('#assignNoMatch').hidden = true;
    return;
  }
  $('#assignFilterBar').hidden = false;

  const ids = state.people.map(p => p.id);
  const multi = state.receipts.length > 1;
  const names = {};
  state.receipts.forEach((r, i) => { names[r.id] = r.merchantName || `Receipt ${i + 1}`; });

  box.innerHTML = state.items.map(item => {
    const open = !item.isFoc && item.price > 0 && item.assignedTo.length === 0;
    const all = ids.length > 0 && ids.every(id => item.assignedTo.includes(id));
    const who = state.people.filter(p => item.assignedTo.includes(p.id)).map(p => p.name).join(' ');
    const picks = state.people.map(p => {
      const on = item.assignedTo.includes(p.id);
      return `<button type="button" class="pick tone tone-${((p.colorIdx || 0) % 16 + 16) % 16}" aria-pressed="${on}" data-action="toggle-assign" data-item="${item.id}" data-person="${p.id}">${avatarHtml(p, 'sm')}<span class="pick__name">${escapeHtml(p.name)}</span>${icon('check')}</button>`;
    }).join('');
    return `<article class="acard${open ? ' is-open' : ''}" data-id="${item.id}" data-open="${open ? 1 : 0}" data-q="${escapeHtml(`${item.name} ${who} ${open ? 'unassigned' : ''}`.toLowerCase())}">
      <div class="acard__head">
        <div class="acard__name"><span class="tag mono">${item.qty}x</span><h3 class="acard__title">${escapeHtml(item.name || 'Unnamed item')}</h3>
          ${multi && item.receiptId && names[item.receiptId] ? `<span class="tag">${escapeHtml(names[item.receiptId])}</span>` : ''}
          ${item.isFoc ? '<span class="tag tag--ok">Free of charge</span>' : ''}
          ${item.qty > 1 ? `<button type="button" class="btn btn--quiet btn--small" data-action="split-qty" data-id="${item.id}">Split quantity</button>` : ''}</div>
        <div class="acard__price"><p class="acard__amt">${formatMoney(item.isFoc ? 0 : item.price)}</p>
          ${!item.isFoc && item.assignedTo.length > 1 ? `<p class="acard__each">${formatMoney(item.price / item.assignedTo.length)} each</p>` : ''}</div>
      </div>
      <div class="picks" role="group" aria-label="Who had ${escapeHtml(item.name || 'this item')}">
        <button type="button" class="pick pick--all" aria-pressed="${all}" data-action="assign-all" data-id="${item.id}">Everyone</button>${picks}
      </div>
    </article>`;
  }).join('');
  applyAssignFilter();
}

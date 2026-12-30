// Instant filtering. No network, no debounce: every keystroke toggles `hidden` on rows
// whose precomputed lowercase `data-q` text matches. Rows are never re-rendered for a filter.
import { $, $$ } from './dom.js';

const touched = new Set();          // rows edited since the filter last changed stay visible
export const filters = { items: '', assign: '', votes: '' };
let unassignedOnly = false;

export function setUnassignedOnly(v) { unassignedOnly = !!v; touched.clear(); }
export function touchRow(id) { touched.add(id); }

const norm = s => String(s || '').toLowerCase().trim();

function run({ rowSel, container, query, countEl, noMatchEl, extra }) {
  const q = norm(query);
  const words = q ? q.split(/\s+/) : [];
  const rows = $$(rowSel, container);
  let shown = 0;
  for (const row of rows) {
    const hay = row.dataset.q || '';
    let ok = true;
    for (const w of words) { if (!hay.includes(w)) { ok = false; break; } }
    if (ok && extra) ok = extra(row);
    if (!ok && touched.has(row.dataset.id)) ok = true;
    if (row.hidden === ok) row.hidden = !ok;
    if (ok) shown++;
  }
  if (countEl) countEl.textContent = rows.length && (q || unassignedOnly) ? `${shown} of ${rows.length}` : '';
  if (noMatchEl) noMatchEl.hidden = !(rows.length && shown === 0);
}

export function applyItemsFilter() {
  run({ rowSel: '.item', container: $('#itemsListContainer'), query: filters.items,
        countEl: $('#itemsFilterCount'), noMatchEl: $('#itemsNoMatch') });
}
export function applyAssignFilter() {
  run({ rowSel: '.acard', container: $('#assignItemsContainer'), query: filters.assign,
        countEl: $('#assignFilterCount'), noMatchEl: $('#assignNoMatch'),
        extra: unassignedOnly ? row => row.dataset.open === '1' : null });
}
export function applyVotesFilter() {
  run({ rowSel: '.idea', container: $('#roadmap'), query: filters.votes, noMatchEl: $('#roadmapNoMatch') });
}

export function bindFilters() {
  $('#itemsFilter').addEventListener('input', e => { filters.items = e.target.value; applyItemsFilter(); });
  $('#assignFilter').addEventListener('input', e => { touched.clear(); filters.assign = e.target.value; applyAssignFilter(); });
  $('#unassignedOnly').addEventListener('change', e => { setUnassignedOnly(e.target.checked); applyAssignFilter(); });
  $('#votesFilter').addEventListener('input', e => { filters.votes = e.target.value; applyVotesFilter(); });
}

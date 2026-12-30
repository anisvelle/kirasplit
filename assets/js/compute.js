// Bill maths. allocateSplit is pure (no DOM, no state) so it can be tested on its own.
import { state } from './state.js';
import { minorUnit } from './format.js';

export function computeTotals() {
  const subtotal = state.items.reduce((s, it) => s + (it.isFoc ? 0 : (Number(it.price) || 0)), 0);
  const calc = (charge, base) => {
    const v = Number(charge.value) || 0;
    return charge.mode === 'percent' ? (base * v) / 100 : v;
  };
  const discountAmt = Math.min(subtotal, Math.max(0, calc(state.charges.discount, subtotal)));
  const afterDiscount = Math.max(0, subtotal - discountAmt);
  const serviceAmt = Math.max(0, calc(state.charges.serviceCharge, afterDiscount));
  const taxAmt = state.taxInclusive ? 0 : Math.max(0, calc(state.charges.tax, afterDiscount + serviceAmt));
  const tipAmt = Math.max(0, calc(state.charges.tip, afterDiscount));
  const roundingAmt = Number(state.rounding) || 0;
  const grandTotal = Math.max(0, afterDiscount + serviceAmt + taxAmt + tipAmt + roundingAmt);
  return { subtotal, discountAmt, serviceAmt, taxAmt, tipAmt, roundingAmt, grandTotal };
}

// Splits `total` (whole minor units, e.g. cents) across `weights` so the parts add up exactly.
export function distribute(total, weights) {
  const n = weights.length;
  if (!n) return [];
  const W = weights.reduce((a, b) => a + b, 0);
  if (W <= 0) return weights.map(() => 0);
  const exact = weights.map(w => (total * w) / W);
  const parts = exact.map(Math.floor);
  let rem = total - parts.reduce((a, b) => a + b, 0);
  const order = exact.map((e, i) => [e - parts[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; rem > 0 && k < order.length; k++, rem--) parts[order[k][1]]++;
  return parts;
}

/**
 * Cent-exact split. When every paid item is assigned, the people's totals add up to the
 * bill total exactly and `remaining` is 0.
 */
export function allocateSplit({ items, people, totals, mode, unit }) {
  const toMinor = v => Math.round((Number(v) || 0) * unit + 1e-9);
  const ids = new Set(people.map(p => p.id));
  const entries = people.map(p => ({ person: p, items: [], itemsMinor: 0, extrasMinor: 0, totalMinor: 0 }));
  const byId = new Map(entries.map(e => [e.person.id, e]));

  let subtotalMinor = 0, assignedMinor = 0, unassignedMinor = 0;

  items.forEach((item, idx) => {
    const who = (item.assignedTo || []).filter(id => ids.has(id));
    const name = item.name || 'Unnamed item';
    if (item.isFoc) {
      who.forEach(pid => byId.get(pid).items.push({ name, shareMinor: 0, isFoc: true, splitCount: who.length }));
      return;
    }
    const price = toMinor(item.price);
    subtotalMinor += price;
    if (!who.length) { unassignedMinor += price; return; }
    assignedMinor += price;
    const base = Math.floor(price / who.length);
    const rem = price - base * who.length;
    const offset = idx % who.length;                       // rotate who gets the odd cent
    who.forEach((pid, k) => {
      const share = base + (((k - offset + who.length) % who.length) < rem ? 1 : 0);
      const e = byId.get(pid);
      e.itemsMinor += share;
      e.items.push({ name, shareMinor: share, isFoc: false, splitCount: who.length });
    });
  });

  const grandMinor = toMinor(totals.grandTotal);
  const extrasMinor = grandMinor - subtotalMinor;          // tax, service, tip, rounding minus discount

  let extraParts;
  if (mode === 'equal') {
    let pool = entries.filter(e => e.items.length > 0);
    if (!pool.length) pool = entries;
    const split = distribute(extrasMinor, pool.map(() => 1));
    extraParts = new Map(pool.map((e, i) => [e.person.id, split[i]]));
  } else {
    const target = subtotalMinor > 0 ? Math.round((extrasMinor * assignedMinor) / subtotalMinor) : 0;
    const split = distribute(target, entries.map(e => e.itemsMinor));
    extraParts = new Map(entries.map((e, i) => [e.person.id, split[i]]));
  }

  entries.forEach(e => {
    e.extrasMinor = extraParts.get(e.person.id) || 0;
    e.totalMinor = Math.max(0, e.itemsMinor + e.extrasMinor);
  });

  const allocatedMinor = entries.reduce((s, e) => s + e.totalMinor, 0);
  const remainingMinor = Math.max(0, grandMinor - allocatedMinor);

  const u = x => x / unit;
  return {
    totals,
    entries: entries.map(e => ({
      person: e.person,
      items: e.items.map(i => ({ ...i, share: u(i.shareMinor) })),
      itemsSubtotal: u(e.itemsMinor),
      extrasShare: u(e.extrasMinor),
      total: u(e.totalMinor)
    })),
    assignedSubtotal: u(assignedMinor),
    unassignedSubtotal: u(unassignedMinor),
    remaining: u(remainingMinor),
    remainingMinor,
    grandMinor
  };
}

export function calculateSplitBreakdown() {
  return allocateSplit({
    items: state.items, people: state.people, totals: computeTotals(),
    mode: state.extraSplitMode, unit: minorUnit()
  });
}

export function unassignedPaidCount() {
  return state.items.filter(it => !it.isFoc && it.price > 0 && it.assignedTo.length === 0).length;
}

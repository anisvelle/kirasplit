// The single source of truth for the current bill.
import { TONE_COUNT } from './config.js';

export function freshCharges() {
  return {
    discount: { mode: 'amount', value: 0 },
    serviceCharge: { mode: 'percent', value: 0 },
    tax: { mode: 'percent', value: 0 },
    tip: { mode: 'amount', value: 0 }
  };
}

export const state = {
  currentStep: 1,
  currencyCode: 'MYR',
  detectedCurrencyCode: null,
  merchantName: '',
  date: new Date().toISOString().split('T')[0],
  receipts: [],
  items: [],
  printedSubtotal: null,
  printedTotal: null,
  taxInclusive: false,
  includedTaxAmount: 0,
  charges: freshCharges(),
  rounding: 0,
  people: [{ id: 'p-1', name: 'You', colorIdx: 0 }],
  payerId: 'p-1',
  extraSplitMode: 'proportional'
};

export function toneOf(person) {
  return Math.abs((person && person.colorIdx) || 0) % TONE_COUNT;
}

export function resetBill() {
  state.merchantName = '';
  state.date = new Date().toISOString().split('T')[0];
  state.receipts = [];
  state.items = [];
  state.printedSubtotal = null;
  state.printedTotal = null;
  state.taxInclusive = false;
  state.includedTaxAmount = 0;
  state.detectedCurrencyCode = null;
  state.charges = freshCharges();
  state.rounding = 0;
}

// What gets remembered between visits. Photos are left out (too large, and not needed once scanned).
export function serializeBill() {
  return JSON.parse(JSON.stringify({
    currencyCode: state.currencyCode,
    merchantName: state.merchantName,
    date: state.date,
    receipts: state.receipts
      .filter(r => r.status === 'scanned')
      .map(r => ({ ...r, previewUrl: '', base64: '', errorMessage: '' })),
    items: state.items,
    printedSubtotal: state.printedSubtotal,
    printedTotal: state.printedTotal,
    taxInclusive: state.taxInclusive,
    includedTaxAmount: state.includedTaxAmount,
    charges: state.charges,
    rounding: state.rounding,
    people: state.people,
    payerId: state.payerId,
    extraSplitMode: state.extraSplitMode
  }));
}

export function applyBill(bill) {
  if (!bill || typeof bill !== 'object') return false;
  const keep = (v, d) => (v === undefined || v === null ? d : v);
  state.currencyCode = keep(bill.currencyCode, 'MYR');
  state.merchantName = keep(bill.merchantName, '');
  state.date = keep(bill.date, state.date);
  state.receipts = Array.isArray(bill.receipts) ? bill.receipts : [];
  state.items = Array.isArray(bill.items) ? bill.items : [];
  state.printedSubtotal = keep(bill.printedSubtotal, null);
  state.printedTotal = keep(bill.printedTotal, null);
  state.taxInclusive = !!bill.taxInclusive;
  state.includedTaxAmount = keep(bill.includedTaxAmount, 0);
  state.charges = bill.charges && bill.charges.tax ? bill.charges : freshCharges();
  state.rounding = keep(bill.rounding, 0);
  state.people = Array.isArray(bill.people) && bill.people.length ? bill.people : [{ id: 'p-1', name: 'You', colorIdx: 0 }];
  state.payerId = keep(bill.payerId, state.people[0].id);
  state.extraSplitMode = bill.extraSplitMode === 'equal' ? 'equal' : 'proportional';
  return true;
}

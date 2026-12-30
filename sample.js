// Built-in sample bill so people can try the app without a receipt.
import { state } from './state.js';
import { hooks } from './hooks.js';
import { showToast } from './ui.js';
import { setCurrencyCode, hideScanError, recalculateFromReceipts } from './scanner.js';

export function loadSampleReceipt() {
  hideScanError();
  setCurrencyCode('MYR', true);
  const now = Date.now();
  const sampleReceiptId = `rcpt-sample-${now}`;
  const old = state.receipts.filter(r => r.isSample).map(r => r.id);
  if (old.length) {
    state.receipts = state.receipts.filter(r => !r.isSample);
    state.items = state.items.filter(it => !old.includes(it.receiptId));
  }
  state.receipts.push({
    id: sampleReceiptId, fileName: 'Taka Modern Izakaya (sample)', previewUrl: '', base64: '', mime: '', sizeKB: 0,
    status: 'scanned', errorMessage: '', merchantName: 'Taka Modern Izakaya', date: '2022-09-23', currency: 'MYR',
    discount: 0, serviceCharge: 67.50, tax: 0, taxInclusive: false, includedTaxAmount: 0, tip: 0, rounding: 0,
    printedSubtotal: 675.00, printedTotal: 742.50, isSample: true
  });
  const sampleItems = [
      { id: `s-${now}-1`, receiptId: sampleReceiptId, name: 'Ferrero Lava', qty: 1, price: 0.00, originalPrice: 25.00, isFoc: true, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-2`, receiptId: sampleReceiptId, name: 'Miyazaki A5 Wagyu', qty: 1, price: 98.00, originalPrice: 98.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-3`, receiptId: sampleReceiptId, name: 'Enoki Gyumaki', qty: 1, price: 15.00, originalPrice: 15.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-4`, receiptId: sampleReceiptId, name: 'Asparagus Gyumaki', qty: 1, price: 16.00, originalPrice: 16.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-5`, receiptId: sampleReceiptId, name: 'Salmon Yuzu', qty: 1, price: 15.00, originalPrice: 15.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-6`, receiptId: sampleReceiptId, name: 'Hokkaido Hotate', qty: 1, price: 26.00, originalPrice: 26.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-7`, receiptId: sampleReceiptId, name: 'Kuruma Ebi', qty: 1, price: 9.00, originalPrice: 9.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-8`, receiptId: sampleReceiptId, name: 'Homemade Gyoza', qty: 1, price: 26.00, originalPrice: 26.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-9`, receiptId: sampleReceiptId, name: 'Rustichella Truffle Salmon', qty: 1, price: 46.00, originalPrice: 46.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-10`, receiptId: sampleReceiptId, name: 'Caesar Salad', qty: 1, price: 18.00, originalPrice: 18.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-11`, receiptId: sampleReceiptId, name: 'Soft Shell Crab Makizushi', qty: 1, price: 48.00, originalPrice: 48.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-12`, receiptId: sampleReceiptId, name: 'Salmon Aburi Don', qty: 1, price: 38.00, originalPrice: 38.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-13`, receiptId: sampleReceiptId, name: 'Umenoyado Yuzu (100ML)', qty: 1, price: 30.00, originalPrice: 30.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-14`, receiptId: sampleReceiptId, name: 'Green Tea', qty: 1, price: 6.00, originalPrice: 6.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-15`, receiptId: sampleReceiptId, name: 'HOKKAIDO UNI 25GM', qty: 1, price: 148.00, originalPrice: 148.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-16`, receiptId: sampleReceiptId, name: 'Sapporo Promo (3 Mugs)', qty: 3, price: 60.00, originalPrice: 60.00, isFoc: false, isDiscounted: false, assignedTo: [] },
      { id: `s-${now}-17`, receiptId: sampleReceiptId, name: 'Sashimi Selection 3 Kinds', qty: 1, price: 76.00, originalPrice: 76.00, isFoc: false, isDiscounted: false, assignedTo: [] }
  ];
  state.items = state.items.concat(sampleItems);
  recalculateFromReceipts();
  hooks.syncInputs();
  hooks.renderReceipts();
  hooks.renderAll();
  showToast('Loaded the Taka Modern Izakaya sample bill');
}

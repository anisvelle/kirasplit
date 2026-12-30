// AI receipt scanning: builds the request, calls the server (or your own key), applies the result.
import { state, freshCharges } from './state.js';
import { KEYS, SCAN_URL } from './config.js';
import { normalizeCurrencyCode } from './format.js';
import { hooks } from './hooks.js';
import { showToast } from './ui.js';
import { $ } from './dom.js';

export const scanning = { batch: false };

export function getGeminiApiKey() {
  try { return (localStorage.getItem(KEYS.apiKey) || '').trim(); } catch (e) { return ''; }
}

export function showScanError(detail) {
  $('#scanErrorDetail').textContent = detail;
  $('#scanErrorBanner').hidden = false;
}
export function hideScanError() { $('#scanErrorBanner').hidden = true; }

export function setCurrencyCode(code, isAutoDetected = false) {
  const norm = normalizeCurrencyCode(code);
  if (!norm) return;
  state.currencyCode = norm;
  const select = $('#currencySelect');
  if (select) {
    if (!Array.from(select.options).some(o => o.value === norm)) {
      const opt = document.createElement('option');
      opt.value = norm; opt.textContent = norm;
      select.appendChild(opt);
    }
    select.value = norm;
  }
  const badge = $('#detectedCurrencyBadge');
  if (isAutoDetected && badge) {
    state.detectedCurrencyCode = norm;
    badge.textContent = `Detected ${norm}`;
    badge.hidden = false;
  }
}

function buildPayload(rcpt) {
  const prompt = `Analyze this receipt image and extract all billing details into structured JSON.
  CRITICAL PARSING RULES:
  1. PRIMARY CURRENCY DETECTION (DO NOT DEFAULT TO MYR):
     - Always extract the PRIMARY billing currency printed next to the line items and the main Total line (e.g. "CHF" on a Swiss receipt).
     - IGNORE secondary/reference currency conversions printed at the bottom (e.g. "Entspricht in Euro 36.33 EUR", "Approx. USD ...").
     - Inspect explicit currency symbols/codes (CHF, Fr., SFr, RM, S$, $, €, £, ¥, Rp, ฿, ₩, ₫, ₱, HK$, NT$, ₹, C$, NZ$, AED, SAR, kr), store address/city/country, phone codes, language, and tax labels (MwSt -> CHF/EUR, SST/Sdn Bhd -> MYR, GST/Pte Ltd -> SGD).
     - Never default to MYR unless RM/MYR or a Malaysian address is on the receipt.
     - Return the exact 3-letter ISO 4217 currency code in "currency" (e.g. "CHF", "EUR", "USD", "SGD", "MYR", "GBP", "JPY", "THB", etc.).
  2. TAX-INCLUSIVE VS TAX-EXCLUSIVE DETECTION (CRITICAL FOR EUROPE/UK/AU/MY):
     - Set "taxInclusive": true, "tax": 0, and put the informational tax amount in "includedTaxAmount" (e.g. 3.85) whenever:
       * The receipt says "Incl. 7.6% MwSt", "inkl. MwSt", "VAT Included", "GST Incl.", "SST Included", "TVA incluse", "IVA inclusa", or similar, OR
       * The sum of the line items ALREADY equals the printed Total.
     - ONLY put a non-zero number in "tax" when tax is ADDED ON TOP of the subtotal to reach the printed Total. NEVER double-count inclusive tax.
  3. EUROPEAN LINE-ITEM & DECIMAL SYNTAX:
     - Handle formats like "2xLatte Macchiato à 4.50 CHF 9.00" (no space after 2x, unit price after "à" or "@", line total at the end):
       * Extract qty: 2, name: "Latte Macchiato" (strip leading "2x"/"1x"), price: 9.00 (ALWAYS the line total, never the unit price).
     - Convert European decimal commas to dots (e.g. "18,50" -> 18.50).
  4. PRIMARY RECEIPT ONLY:
     - Focus strictly on the main centered foreground receipt. Completely ignore any partially visible background or adjacent receipts at the edges of the photo.
  5. FREE OF CHARGE / F.O.C & PARTIAL ITEM DISCOUNTS:
     - Detect "F.O.C", "FOC", "**<F.O.C>", "Free of Charge", "Complimentary", "COMP", "Percuma", "FREE", "100% Off", "On the house", "VOID", "Waived", or a negative sub-line that fully cancels the item above it.
     - Combine into ONE item with net "price": 0, "originalPrice": <original positive price>, "isFoc": true, "isDiscounted": false.
     - If a negative sub-line right under an item is a partial discount (smaller than the item's price), combine into ONE item with net "price", "originalPrice": <original>, "isFoc": false, "isDiscounted": true.
  6. CASH ROUNDING & TOTALS:
     - Extract any "Rounding", "Rounding Adj", or 5-sen cash rounding line into "rounding" preserving its exact sign (e.g. -0.02 or +0.01; 0 if none).
     - Extract whole-bill "discount", "serviceCharge", and "tip" as positive numbers (0 if none).
     - Extract "printedSubtotal" and "printedTotal" exactly as printed on the receipt (0 if not printed).
     - Extract "merchantName" and "date" (YYYY-MM-DD if visible, else "").
     - Do not include subtotal, service charge, tax, MwSt/VAT, rounding, or total inside the "items" array.`;

  const payload = {
      contents: [{
          role: "user",
          parts: [
              { text: prompt },
              {
                  inlineData: {
                      mimeType: rcpt.mime || "image/jpeg",
                      data: rcpt.base64
                  }
              }
          ]
      }],
      generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
              type: "OBJECT",
              properties: {
                  merchantName: { type: "STRING" },
                  date: { type: "STRING" },
                  currency: { type: "STRING" },
                  items: {
                      type: "ARRAY",
                      items: {
                          type: "OBJECT",
                          properties: {
                              name: { type: "STRING" },
                              qty: { type: "NUMBER" },
                              price: { type: "NUMBER" },
                              originalPrice: { type: "NUMBER" },
                              isFoc: { type: "BOOLEAN" },
                              isDiscounted: { type: "BOOLEAN" }
                          },
                          required: ["name", "qty", "price", "isFoc"]
                      }
                  },
                  printedSubtotal: { type: "NUMBER" },
                  discount: { type: "NUMBER" },
                  serviceCharge: { type: "NUMBER" },
                  tax: { type: "NUMBER" },
                  taxInclusive: { type: "BOOLEAN" },
                  includedTaxAmount: { type: "NUMBER" },
                  tip: { type: "NUMBER" },
                  rounding: { type: "NUMBER" },
                  printedTotal: { type: "NUMBER" }
              },
              required: ["merchantName", "currency", "items"]
          }
      }
  };
  return payload;
}

export async function scanAllPendingReceipts() {
  const pending = state.receipts.filter(r => (r.status === 'pending' || r.status === 'error') && !r.isSample);
  if (!pending.length) return;
  scanning.batch = true;
  hooks.renderReceipts();
  hideScanError();
  let ok = 0;
  for (const r of pending) if (await scanSingleReceipt(r.id, true)) ok++;
  scanning.batch = false;
  hooks.renderReceipts();
  if (ok > 0) showToast(ok === 1 ? `Scanned receipt (${state.currencyCode})` : `Scanned ${ok} receipts and combined them`);
}

export async function scanSingleReceipt(receiptId, isBatchCall = false) {
  const rcpt = state.receipts.find(r => r.id === receiptId);
  if (!rcpt || !rcpt.base64) return false;
  rcpt.status = 'scanning';
  rcpt.errorMessage = '';
  hooks.renderReceipts();
  if (!isBatchCall) hideScanError();
  try {
    const result = await requestScan(buildPayload(rcpt));
    applyExtractedReceipt(result, rcpt.id);
    if (!isBatchCall) showToast(`Scanned ${rcpt.merchantName || rcpt.fileName} (${state.currencyCode})`);
    return true;
  } catch (err) {
    console.error('Receipt scan error:', err);
    rcpt.status = 'error';
    rcpt.errorMessage = err.message || 'Scan failed';
    showScanError(err.message || 'Could not scan the image. You can retry or add items by hand below.');
    hooks.renderReceipts();
    return false;
  }
}

// Uses your own saved key if there is one, otherwise the site's server.
async function requestScan(payload) {
  const ownKey = getGeminiApiKey();
  const url = ownKey
    ? 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'
    : SCAN_URL;
  const headers = { 'Content-Type': 'application/json' };
  if (ownKey) headers['x-goog-api-key'] = ownKey;

  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 100000);
    let response, data;
    try {
      response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal: controller.signal });
      data = await response.json().catch(() => null);
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('The scan took too long. Please try again.');
      if (attempt < 2) { await new Promise(r => setTimeout(r, 1500)); continue; }
      throw new Error('Cannot reach the scanner. Check your internet connection.');
    } finally {
      clearTimeout(timer);
    }
    if (response.ok) {
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts.filter(p => !p.thought).map(p => p.text || '').join('');
      if (!text) throw new Error('The AI returned nothing. Try a clearer photo.');
      return JSON.parse(text);
    }
    const detail = data?.error?.message || 'Unknown error';
    if (response.status === 429) throw new Error('Free limit reached. Wait a minute and try again. (' + detail.slice(0, 100) + ')');
    if (response.status >= 500 && attempt < 1) { await new Promise(r => setTimeout(r, 2000)); continue; }
    throw new Error(`Scanner error ${response.status}: ${detail.slice(0, 160)}`);
  }
}

export function applyExtractedReceipt(data, receiptId) {
    const rcpt = state.receipts.find(r => r.id === receiptId);
    if (!rcpt) return;

    const normalizedCurrency = normalizeCurrencyCode(data.currency);
    const previouslyScannedCount = state.receipts.filter(r => r.status === 'scanned' && r.id !== receiptId).length;
    if (normalizedCurrency && previouslyScannedCount === 0) {
        setCurrencyCode(normalizedCurrency, true);
    } else if (normalizedCurrency && normalizedCurrency !== state.currencyCode) {
        showToast(`Note: ${data.merchantName || rcpt.fileName} is in ${normalizedCurrency} (current bill is ${state.currencyCode})`);
    }

    const newItems = (data.items || []).map((item, idx) => {
        const isFoc = Boolean(item.isFoc) || (Number(item.price) === 0 && Number(item.originalPrice) > 0);
        const netPrice = isFoc ? 0 : Math.max(0, Number(item.price) || 0);
        const origPrice = Number(item.originalPrice) > 0 ? Number(item.originalPrice) : netPrice;
        const isDiscounted = !isFoc && (Boolean(item.isDiscounted) || origPrice > netPrice + 0.005);
        return {
            id: 'item-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).slice(2, 5),
            receiptId: receiptId,
            name: item.name || 'Unnamed Item',
            qty: Number(item.qty) > 0 ? Math.round(Number(item.qty)) : 1,
            price: netPrice,
            originalPrice: origPrice,
            isFoc: isFoc,
            isDiscounted: isDiscounted,
            assignedTo: []
        };
    });

    state.items = state.items.filter(it => it.receiptId !== receiptId).concat(newItems);

    const printedSubtotal = Number(data.printedSubtotal) > 0 ? Number(data.printedSubtotal) : null;
    const printedTotal = Number(data.printedTotal) > 0 ? Number(data.printedTotal) : null;

    const discountVal = Math.abs(Number(data.discount) || 0);
    const serviceVal = Math.max(0, Number(data.serviceCharge) || 0);
    let taxVal = Math.max(0, Number(data.tax) || 0);
    let taxInclusive = Boolean(data.taxInclusive);
    let includedTaxAmount = Math.max(0, Number(data.includedTaxAmount) || 0);
    const tipVal = Math.max(0, Number(data.tip) || 0);
    const roundingVal = Number(data.rounding) || 0;

    const sumOfItems = newItems.reduce((sum, it) => sum + (it.isFoc ? 0 : it.price), 0);
    if (taxVal > 0 && !taxInclusive && printedTotal !== null) {
        const totalWithoutTax = sumOfItems - discountVal + serviceVal + tipVal + roundingVal;
        const totalWithTax = totalWithoutTax + taxVal;
        if (Math.abs(totalWithoutTax - printedTotal) <= 0.05 && Math.abs(totalWithTax - printedTotal) > 0.05) {
            taxInclusive = true;
            includedTaxAmount = taxVal;
            taxVal = 0;
        }
    }

    if (taxInclusive) {
        if (includedTaxAmount === 0 && taxVal > 0) includedTaxAmount = taxVal;
        taxVal = 0;
    }

    rcpt.status = 'scanned';
    rcpt.merchantName = data.merchantName || rcpt.fileName;
    rcpt.date = (data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)) ? data.date : '';
    rcpt.currency = normalizedCurrency || state.currencyCode;
    rcpt.discount = discountVal;
    rcpt.serviceCharge = serviceVal;
    rcpt.tax = taxVal;
    rcpt.taxInclusive = taxInclusive;
    rcpt.includedTaxAmount = includedTaxAmount;
    rcpt.tip = tipVal;
    rcpt.rounding = roundingVal;
    rcpt.printedSubtotal = printedSubtotal;
    rcpt.printedTotal = printedTotal;

    recalculateFromReceipts();
    hooks.syncInputs();
    hooks.renderReceipts();
    hooks.renderAll();
}

export function recalculateFromReceipts() {
    const scanned = state.receipts.filter(r => r.status === 'scanned');

    if (scanned.length === 0) {
        state.merchantName = '';
        state.printedSubtotal = null;
        state.printedTotal = null;
        state.taxInclusive = false;
        state.includedTaxAmount = 0;
        state.charges = freshCharges();
        state.rounding = 0;
        return;
    }

    const names = scanned.map(r => r.merchantName).filter(Boolean);
    if (names.length === 1) {
        state.merchantName = names[0];
    } else if (names.length === 2) {
        state.merchantName = `${names[0]} + ${names[1]}`;
    } else if (names.length > 2) {
        state.merchantName = `${names[0]} + ${names.length - 1} more`;
    }

    const firstDated = scanned.find(r => r.date);
    if (firstDated) state.date = firstDated.date;

    const totalDiscount = scanned.reduce((s, r) => s + (r.discount || 0), 0);
    const totalService = scanned.reduce((s, r) => s + (r.serviceCharge || 0), 0);
    const totalTax = scanned.reduce((s, r) => s + (r.taxInclusive ? 0 : (r.tax || 0)), 0);
    const totalTip = scanned.reduce((s, r) => s + (r.tip || 0), 0);
    const totalRounding = Math.round(scanned.reduce((s, r) => s + (r.rounding || 0), 0) * 100) / 100;
    const totalIncludedTax = scanned.reduce((s, r) => s + (r.taxInclusive ? (r.includedTaxAmount || 0) : 0), 0);
    const allTaxInclusive = scanned.every(r => r.taxInclusive);

    state.taxInclusive = allTaxInclusive;
    state.includedTaxAmount = totalIncludedTax;
    state.charges.discount = { mode: 'amount', value: Math.round(totalDiscount * 100) / 100 };
    state.charges.serviceCharge = { mode: 'amount', value: Math.round(totalService * 100) / 100 };
    state.charges.tax = { mode: 'amount', value: Math.round(totalTax * 100) / 100 };
    state.charges.tip = { mode: 'amount', value: Math.round(totalTip * 100) / 100 };
    state.rounding = totalRounding;

    const allHavePrintedTotal = scanned.every(r => r.printedTotal !== null);
    const allHavePrintedSubtotal = scanned.every(r => r.printedSubtotal !== null);
    state.printedTotal = allHavePrintedTotal
        ? Math.round(scanned.reduce((s, r) => s + r.printedTotal, 0) * 100) / 100
        : null;
    state.printedSubtotal = allHavePrintedSubtotal
        ? Math.round(scanned.reduce((s, r) => s + r.printedSubtotal, 0) * 100) / 100
        : null;
}

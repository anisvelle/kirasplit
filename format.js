import { state } from './state.js';
import { CURRENCY_META } from './config.js';

export function currencyMeta(code) {
  return CURRENCY_META[code] || { symbol: (code || 'MYR') + ' ', decimals: 2 };
}

export function minorUnit(code = state.currencyCode) {
  return 10 ** currencyMeta(code).decimals;
}

export function formatMoney(amount, signed = false) {
  const meta = currencyMeta(state.currencyCode);
  const num = Number(amount) || 0;
  const abs = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals
  });
  if (num < -0.0001) return `-${meta.symbol}${abs}`;
  if (signed && num > 0.0001) return `+${meta.symbol}${abs}`;
  return `${meta.symbol}${abs}`;
}

export function normalizeCurrencyCode(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().toUpperCase();
  const map = {
    'RM': 'MYR', 'MYR': 'MYR', 'RINGGIT': 'MYR', 'S$': 'SGD', 'SGD': 'SGD',
    'US$': 'USD', 'USD': 'USD', '$': 'USD', '€': 'EUR', 'EUR': 'EUR', 'EURO': 'EUR',
    'CHF': 'CHF', 'FR.': 'CHF', 'FR': 'CHF', 'SFR': 'CHF', 'SFR.': 'CHF',
    '£': 'GBP', 'GBP': 'GBP', 'A$': 'AUD', 'AUD': 'AUD', '¥': 'JPY', 'JPY': 'JPY', 'YEN': 'JPY',
    '₩': 'KRW', 'KRW': 'KRW', 'RP': 'IDR', 'IDR': 'IDR', '฿': 'THB', 'THB': 'THB',
    '₫': 'VND', 'VND': 'VND', '₱': 'PHP', 'PHP': 'PHP', 'HK$': 'HKD', 'HKD': 'HKD',
    'NT$': 'TWD', 'TWD': 'TWD', 'RMB': 'CNY', 'CNY': 'CNY', '₹': 'INR', 'INR': 'INR',
    'C$': 'CAD', 'CAD': 'CAD', 'NZ$': 'NZD', 'NZD': 'NZD', 'AED': 'AED', 'SAR': 'SAR',
    'SEK': 'SEK', 'NOK': 'NOK', 'DKK': 'DKK'
  };
  if (map[cleaned]) return map[cleaned];
  if (/^[A-Z]{3}$/.test(cleaned)) return cleaned;
  return null;
}

export function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function timeAgo(ts) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 45) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

export function longDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || '';
  const d = new Date(iso.slice(0, 10) + 'T12:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Constants shared across modules.

export const CURRENCY_META = {
  MYR: { symbol: 'RM ', decimals: 2 }, SGD: { symbol: 'S$', decimals: 2 }, USD: { symbol: '$', decimals: 2 },
  EUR: { symbol: '€', decimals: 2 }, CHF: { symbol: 'CHF ', decimals: 2 }, GBP: { symbol: '£', decimals: 2 },
  AUD: { symbol: 'A$', decimals: 2 }, JPY: { symbol: '¥', decimals: 0 }, KRW: { symbol: '₩', decimals: 0 },
  IDR: { symbol: 'Rp ', decimals: 0 }, THB: { symbol: '฿', decimals: 2 }, VND: { symbol: '₫', decimals: 0 },
  PHP: { symbol: '₱', decimals: 2 }, HKD: { symbol: 'HK$', decimals: 2 }, TWD: { symbol: 'NT$', decimals: 0 },
  CNY: { symbol: '¥', decimals: 2 }, INR: { symbol: '₹', decimals: 2 }, CAD: { symbol: 'C$', decimals: 2 },
  NZD: { symbol: 'NZ$', decimals: 2 }, AED: { symbol: 'AED ', decimals: 2 }, SAR: { symbol: 'SAR ', decimals: 2 },
  SEK: { symbol: 'kr ', decimals: 2 }, NOK: { symbol: 'kr ', decimals: 2 }, DKK: { symbol: 'kr ', decimals: 2 }
};

export const TONE_COUNT = 16;

export const DEFAULT_ACCENT = '#C4360F';
export const ACCENT_PRESETS = [
  { name: 'Vermilion', hex: '#C4360F' },
  { name: 'Lake', hex: '#1F5FA8' },
  { name: 'Forest', hex: '#2E6A3F' },
  { name: 'Plum', hex: '#7A3E8E' },
  { name: 'Ochre', hex: '#9A6A00' },
  { name: 'Teal', hex: '#1F7A7A' },
  { name: 'Rose', hex: '#B24477' },
  { name: 'Graphite', hex: '#2B2B33' }
];

export const KEYS = {
  accent: 'ks_accent',
  accentVars: 'ks_accent_vars',
  resume: 'ks_resume_v1',
  apiKey: 'kirasplit_gemini_api_key',
  introSeen: 'ks_intro_seen',
  updatesSeen: 'ks_updates_seen'
};

export const SCAN_URL = '/api/scan';
export const FILTER_MIN_ITEMS = 5;   // show the item filter once a bill is long enough to need it

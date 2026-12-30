// Intro: the bill total counts up, a line cuts the word in two, and the total runs down to 0.00.
import { $ } from './dom.js';
import { KEYS } from './config.js';
import { tween } from './ui.js';

const money = v => `RM ${v.toFixed(2)}`;

export function initIntro() {
  const el = $('#intro');
  if (!el) return;
  const root = document.documentElement;
  const end = () => {
    clearTimeouts();
    el.classList.add('is-leaving');
    document.body.classList.remove('is-intro');
    setTimeout(() => { el.hidden = true; }, 700);
  };
  const timers = [];
  const clearTimeouts = () => timers.forEach(clearTimeout);
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  if (root.classList.contains('skip-intro')) { el.hidden = true; document.body.classList.remove('is-intro'); return; }
  try { sessionStorage.setItem(KEYS.introSeen, '1'); } catch (e) { /* ignore */ }

  el.addEventListener('click', end);
  document.addEventListener('keydown', e => { if (!el.hidden && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) end(); });

  const amount = $('#introAmount'), label = $('#introLabel');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce) {
    el.classList.add('is-count', 'is-split');
    label.textContent = 'Left to split';
    amount.textContent = money(0);
    at(900, end);
    return;
  }

  el.classList.add('is-count');
  label.textContent = 'Bill total';
  tween([amount], 0, 120, money, 1000);
  at(1250, () => { el.classList.add('is-cut'); label.textContent = 'Splitting'; });
  at(1700, () => {
    el.classList.add('is-split');
    label.textContent = 'Left to split';
    tween([amount], 120, 0, money, 700);
  });
  at(3000, end);
}

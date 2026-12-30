import { toneOf } from './state.js';
import { escapeHtml } from './format.js';

export function initial(name) {
  const ch = Array.from((name || '?').trim())[0] || '?';
  return ch;
}

// Monogram avatar. Colour comes from a tone class, so there are no inline styles.
export function avatarHtml(person, size = 'md') {
  return `<span class="avatar avatar--${size} tone tone-${toneOf(person)}" aria-hidden="true">${escapeHtml(initial(person.name))}</span>`;
}

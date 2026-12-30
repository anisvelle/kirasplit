import { toneOf } from './state.js';
import { escapeHtml } from './format.js';
import { ANIMALS, ANIMAL_BG, ANIMAL_NAMES } from './animals.js';

export function initial(name) {
  const ch = Array.from((name || '?').trim())[0] || '?';
  return ch;
}

// Cute animal avatar. Animal and colour both follow the person's colorIdx, so tapping the avatar cycles through all 16.
export function avatarHtml(person, size = 'md') {
  const i = toneOf(person);
  return `<span class="avatar avatar--${size} tone tone-${i} avatar--animal" role="img" aria-label="${ANIMAL_NAMES[i]} avatar"><svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${ANIMAL_BG[i]}"/>${ANIMALS[i]}</svg></span>`;
}

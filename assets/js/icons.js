// Icon helpers. The sprite lives in index.html.
export function icon(name, cls = '') {
  return `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

// The Kira Split mark: a receipt cut in two, the right half stepped down.
export function markSvg(cls = 'mark') {
  return `<svg class="${cls}" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M5 4h10v21.5l-2.5-1.8-2.5 1.8-2.5-1.8L5 25.5z"/><path d="M8 10h4M8 14h4M8 18h3"/>
    <path class="b" d="M17 7h10v21.5l-2.5-1.8-2.5 1.8-2.5-1.8L17 28.5z"/><path class="b" d="M20 13h4M20 17h4M20 21h3"/></svg>`;
}

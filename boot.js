/* Runs before first paint: restores the saved accent colour and decides whether to skip the intro. */
(function () {
  try {
    var v = localStorage.getItem('ks_accent_vars');
    if (v) {
      var o = JSON.parse(v), s = document.documentElement.style;
      if (/^#[0-9a-f]{6}$/i.test(o.accent) && /^#[0-9a-f]{6}$/i.test(o.ink) && /^#[0-9a-f]{6}$/i.test(o.text)) {
        s.setProperty('--accent', o.accent);
        s.setProperty('--accent-ink', o.ink);
        s.setProperty('--accent-text', o.text);
      }
    }
  } catch (e) { /* storage unavailable: defaults apply */ }
  try {
    if (sessionStorage.getItem('ks_intro_seen')) document.documentElement.classList.add('skip-intro');
  } catch (e) { /* ignore */ }
})();

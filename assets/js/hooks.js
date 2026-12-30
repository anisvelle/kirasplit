// Late-bound callbacks so feature modules can trigger renders without circular imports.
// render.js fills these in at start-up.
export const hooks = {
  renderAll() {},
  renderTotals() {},
  renderAssign() {},
  renderSummary() {},
  renderReceipts() {},
  syncInputs() {},
  goToStep() {},
  changed() {}   // called after any change worth remembering (resume + sync)
};

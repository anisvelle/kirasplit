// Start-up. Order matters: render hooks first, then wiring, then the things that touch saved state.
import { state } from './state.js';
import { hooks } from './hooks.js';
import { initRender, goToStep } from './render.js';
import { initAccent } from './accent.js';
import { bindFilters } from './filter.js';
import { bindEvents } from './events.js';
import { initResume, schedulePersist } from './resume.js';
import { initIntro } from './intro.js';
import { initUpdates } from './updates.js';
import { syncInputsFromState } from './bill.js';
import { renderReceiptsQueue } from './receipts.js';
import { wireAuthHooks, queuePrefs, handleMagicReturn, loadMe, renderAccount } from './auth.js';

initRender();
hooks.changed = kind => {
  if (kind === 'prefs') queuePrefs();
  else schedulePersist();
};
wireAuthHooks();
initAccent();
bindFilters();
bindEvents();
syncInputsFromState();
renderReceiptsQueue();
goToStep(state.currentStep, { scroll: false });
renderAccount();
initResume();
initIntro();
initUpdates();
handleMagicReturn().finally(loadMe);

// "Actively maintained" panel: release notes plus a voting list for what to build next.
import { $ } from './dom.js';
import { KEYS } from './config.js';
import { escapeHtml, longDate } from './format.js';
import { icon } from './icons.js';
import { openDialog, showToast } from './ui.js';
import { applyVotesFilter } from './filter.js';
import { api } from './auth.js';

let data = null;
const votes = { enabled: false, counts: {}, mine: new Set() };

async function load() {
  if (data) return data;
  try {
    const r = await fetch('assets/data/updates.json', { credentials: 'same-origin' });
    data = await r.json();
  } catch (e) { data = { version: '2.0.0', updated: '2026-12-29', releases: [], ideas: [] }; }
  return data;
}

function seen() { try { return localStorage.getItem(KEYS.updatesSeen); } catch (e) { return null; } }

export async function initUpdates() {
  const d = await load();
  $('#footVersion').textContent = `Version ${d.version} \u00b7 Updated ${longDate(d.updated)}`;
  $('#updatesDot').hidden = seen() === d.version;
}

function renderChangelog(d) {
  $('#updatesVersion').textContent = `Version ${d.version}`;
  $('#updatesDate').textContent = `Last updated ${longDate(d.updated)}`;
  $('#changelog').innerHTML = (d.releases || []).map(r => `<li class="rel">
    <div class="rel__head"><span class="tag tag--ink mono">v${escapeHtml(r.version)}</span><time class="mono faint" datetime="${escapeHtml(r.date)}">${escapeHtml(longDate(r.date))}</time></div>
    <p class="rel__title">${escapeHtml(r.title)}</p>
    <ul>${(r.notes || []).map(n => `<li>${escapeHtml(n)}</li>`).join('')}</ul></li>`).join('');
}

function renderRoadmap(d) {
  const ideas = (d.ideas || []).map((i, idx) => ({ ...i, idx, n: votes.counts[i.id] || 0 }));
  ideas.sort((a, b) => b.n - a.n || a.idx - b.idx);
  $('#roadmap').innerHTML = ideas.map(i => {
    const on = votes.mine.has(i.id);
    return `<li class="idea" data-id="${escapeHtml(i.id)}" data-q="${escapeHtml(`${i.title} ${i.desc}`.toLowerCase())}">
      <button type="button" class="vote" aria-pressed="${on}" ${votes.enabled ? '' : 'disabled'} data-action="vote" data-id="${escapeHtml(i.id)}" aria-label="${on ? 'Remove your vote for' : 'Vote for'} ${escapeHtml(i.title)}">${icon('up')}<span>${votes.enabled ? i.n : '-'}</span></button>
      <div><p class="idea__title">${escapeHtml(i.title)}<span class="tag">${escapeHtml(i.status || 'Under consideration')}</span></p><p class="idea__desc">${escapeHtml(i.desc)}</p></div></li>`;
  }).join('');
  const note = $('#voteNote');
  note.hidden = votes.enabled;
  note.textContent = 'Voting switches on once the site\'s server storage is connected (see the README).';
  applyVotesFilter();
}

export async function openUpdates() {
  const d = await load();
  renderChangelog(d); renderRoadmap(d);
  try { localStorage.setItem(KEYS.updatesSeen, d.version); } catch (e) { /* ignore */ }
  $('#updatesDot').hidden = true;
  openDialog('updatesDialog');
  try {
    const v = await api('/api/votes');
    votes.enabled = !!v.enabled; votes.counts = v.counts || {}; votes.mine = new Set(v.mine || []);
  } catch (e) { votes.enabled = false; }
  renderRoadmap(d);
}

export async function vote(id) {
  if (!votes.enabled) return;
  const had = votes.mine.has(id);
  // optimistic update, then reconcile with the server
  if (had) { votes.mine.delete(id); votes.counts[id] = Math.max(0, (votes.counts[id] || 1) - 1); }
  else { votes.mine.add(id); votes.counts[id] = (votes.counts[id] || 0) + 1; }
  renderRoadmap(data);
  try {
    const r = await api('/api/votes', { method: 'POST', body: { id } });
    votes.counts = r.counts || votes.counts; votes.mine = new Set(r.mine || []);
    showToast(votes.mine.has(id) ? 'Vote recorded. Thank you.' : 'Vote removed.');
  } catch (e) {
    if (had) votes.mine.add(id); else votes.mine.delete(id);
    showToast(e.message || 'Could not record that vote.');
  }
  renderRoadmap(data);
}

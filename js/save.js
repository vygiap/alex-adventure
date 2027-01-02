// Progress lives only in this browser. If storage is blocked, the game still runs.
import { add } from './log.js';
const KEY = 'ember-trail-1';
export const fresh = () => ({ v: 3, hero: null, done: false, run: null, seen: [], blocks: 0, placed: [], read: [], log: {}, guess: null, sound: true, music: true, best: {}, gear: [], met: [], badges: [], stats: {}, daily: { best: 0, days: {} }, caves: false, fire: false, marsh: false, snow: false, sky: false, sea: false, desert: false, castle: false, train: false, escape: null, chests: [], trophies: [], skipped: [], learn: { v: 3, levels: {}, streaks: {}, again: [] } });
export let state = fresh();
export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.v === 3) state = { ...fresh(), ...s };
    // Earlier versions had a different story, so keep only the scout and the buildings.
    else if (s?.hero) state = { ...fresh(), hero: s.hero, blocks: s.blocks || 0, placed: s.placed || [], sound: s.sound !== false, music: s.music !== false };
    // Before `skipped` was kept: a chapter that is open, but whose last clue was never found, was skipped.
    if (s?.v === 3 && !s.skipped) { if (state.done && !state.seen.includes('chest')) skip(1); if (state.caves && !state.seen.includes('wren')) skip(2); }
    // The questions were rewritten, so old missed ones don't come back. Version 3 made the maths easier, so missed reading ones are kept.
    if (state.learn.v !== 3) Object.assign(state.learn, { again: state.learn.v === 2 ? state.learn.again.filter(q => q.topic === 'read') : [], bag: [], v: 3 });
  } catch {}
  return state;
}
// A grown-up can open the next chapter early. The skipped one keeps its story and its badge for later, but its gear is needed from now on.
export function skip(n) { if (!state.skipped.includes(n)) state.skipped.push(n); for (const g of ['torch', 'rope']) if (!state.gear.includes(g)) state.gear.push(g); }
// The island and Defend the Camp add building blocks. What is saved is read again first, so that nothing else in it changes. It says whether that worked.
export function earn(n) { try { const s = JSON.parse(localStorage.getItem(KEY)) || fresh(); s.blocks = (s.blocks || 0) + n; localStorage.setItem(KEY, JSON.stringify(s)); state.blocks = s.blocks; return true; } catch { return false; } }
// A page that was left open takes over blocks that were won on another page.
export function again() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 3) state.blocks = s.blocks || 0; } catch {} }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export function restart() { state = { ...fresh(), sound: state.sound, music: state.music }; save(); add('restart'); return state; }
// For the grown-ups page: right answers, mistakes and hints for each skill. `more` is what the play log keeps about this answer.
export function note(skill, what, more = {}) {
  const r = state.log[skill] ??= { right: 0, wrong: 0, hints: 0 };
  r[what === 'done' ? 'right' : what]++; save(); if (what !== 'hints') add('answer', { skill, ok: what !== 'wrong', ...more });
}

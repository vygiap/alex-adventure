// Progress lives only in this browser. If storage is blocked, the game still runs.
const KEY = 'ember-trail-1';
export const fresh = () => ({ v: 3, hero: null, done: false, run: null, seen: [], blocks: 0, placed: [], read: [], log: {}, guess: null, sound: true, music: true, best: {}, gear: [], met: [], badges: [], stats: {}, daily: { best: 0, days: {} }, caves: false, fire: false, learn: { v: 2, levels: {}, streaks: {}, again: [] } });
export let state = fresh();
export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.v === 3) state = { ...fresh(), ...s };
    // Earlier versions had a different story, so keep only the scout and the buildings.
    else if (s?.hero) state = { ...fresh(), hero: s.hero, blocks: s.blocks || 0, placed: s.placed || [], sound: s.sound !== false, music: s.music !== false };
    // The questions were rewritten, so old missed ones don't come back. Everything else is kept.
    if (state.learn.v !== 2) Object.assign(state.learn, { v: 2, again: [] });
  } catch {}
  return state;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export function restart() { state = { ...fresh(), sound: state.sound, music: state.music }; save(); return state; }
// For the grown-ups page: right answers, mistakes and hints for each skill.
export function note(skill, what) {
  const r = state.log[skill] ??= { right: 0, wrong: 0, hints: 0 };
  r[what === 'done' ? 'right' : what]++; save();
}

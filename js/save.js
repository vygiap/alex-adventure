// Progress lives only in this browser. If storage is blocked, the game still runs.
const KEY = 'ember-trail-1';
export const fresh = () => ({ hero: null, step: 0, blocks: 0, placed: [], read: [], log: {}, guess: null, sound: true });
export let state = fresh();
export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.hero) state = { ...fresh(), ...s }; } catch {}
  return state;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export function restart() { state = fresh(); save(); return state; }
// For the grown-ups page: mistakes and hints for each skill.
export function note(skill, what) {
  const r = state.log[skill] ??= { wrong: 0, hints: 0, done: false };
  if (what === 'done') r.done = true; else r[what]++;
  save();
}

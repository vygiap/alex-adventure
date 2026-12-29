// The play log: what happened in each play, kept only in this browser. A grown-up can share it by hand, or have it sent to their own Google Sheet (send.js).
// It never holds the scout's name, or anything else that was typed, except numbers.
const KEY = 'ember-trail-log-1', MAX = 4000, BREAK = 600; // A pause of ten minutes starts a new play.
let list = [], timer = 0, away = 0, hidden = 0;
try { const l = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(l)) list = l.filter(e => e?.e && e.t); } catch {}

// Seconds that the game has been on screen, so that an answer isn't slow because the iPad was asleep.
export const clock = () => (performance.now() - hidden) / 1000;
const secs = () => Math.round(Date.now() / 1000);
// The game says where the player is.
export const hooks = { where: () => ({}) };

// Written a moment later, so that a busy moment on the trail isn't slowed down. The log must never stop the game.
export function flush() { clearTimeout(timer); timer = 0; try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { list = list.slice(-Math.ceil(list.length / 2)); } }
export function add(what, more = {}) {
  const e = { t: secs(), e: what }; for (const [k, v] of Object.entries(more)) if (v !== undefined && v !== '' && v !== false) e[k] = typeof v === 'number' ? Math.round(v * 10) / 10 : v;
  list.push(e); if (list.length > MAX) list.splice(0, list.length - MAX); timer ||= setTimeout(flush, 2000); return e;
}
export const all = () => list;
export function clear() { list = []; flush(); }
// The plays, oldest first. Each one is a list of things that happened, with no long break between them.
export function plays() {
  const out = []; for (const e of list) { const last = out.at(-1)?.at(-1); if (!last || e.t - last.t > BREAK) out.push([]); out.at(-1).push(e); } return out;
}

// Was "Read to me" used since the panel opened?
let heard = false; export const listen = () => { heard = true; };
// Times a panel. Call what it returns when the panel is finished with.
export function watch(late = 0) { heard = false; const from = clock() + late; return () => ({ secs: Math.max(0, clock() - from), heard }); }
export const count = text => text.split(/\s+/).filter(Boolean).length;

// The date of the files says which version of the game this is.
add('open', { v: document.lastModified });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { away = performance.now(); add('away', hooks.where()); flush(); }
  else if (away) { const n = performance.now() - away; hidden += n; away = 0; add('back'); }
});
addEventListener('pagehide', flush);

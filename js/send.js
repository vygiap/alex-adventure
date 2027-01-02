// Sends new play notes to a grown-up's own private Google Sheet. It is off until a grown-up types in the address of their Sheet's script on this device.
// The address is kept only here. It must never be in the code, because the code is public.
import * as log from './log.js';
import { head, playText } from './report.js';

const KEY = 'ember-trail-send-1', EVERY = 300000, CELL = 40000, BATCH = 120000, SMALL = 55000; // A cell holds 50,000 letters. A page that is closing may send 64 KB.
let set = null, busy = false; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.url) set = s; } catch {}
const keep = () => { try { set ? localStorage.setItem(KEY, JSON.stringify(set)) : localStorage.removeItem(KEY); return true; } catch { return false; } };
const ADDRESS = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/;

export const status = () => set && { at: set.at, failed: !!set.failed };
export function stop() { set = null; keep(); }
// Returns what went wrong, or nothing when the Sheet has answered.
export async function start(url) {
  url = url.trim(); if (!ADDRESS.test(url)) return 'That is not the right address. It starts with https://script.google.com and ends with /exec.';
  if (busy) return 'Still sending the last notes. Try again in a moment.';
  const old = set; set = { url, id: 'd' + Math.random().toString(36).slice(2, 9).padEnd(7, '0'), upTo: 0, at: 0 };
  if (await send(true)) return keep() ? '' : (set = old, 'This browser can\'t remember the address, so sending stays off.');
  set = old; keep(); return navigator.onLine ? 'The Sheet did not answer. Check the address, and that "Who has access" is set to "Anyone".' : 'There is no internet. Try again when the iPad is online.';
}

// A long play is cut between lines, into parts that each fit in one cell. Every part starts with the line that names the play.
function parts(play) {
  const [title, ...lines] = playText(play).split('\n'), out = [title]; for (const l of lines) { if (out.at(-1).length + l.length + 1 > CELL) out.push(title); out[out.length - 1] += '\n' + l; }
  return out.map((text, part) => ({ play: String(play[0].t), part, text }));
}
async function post(rows, closing) {
  const body = JSON.stringify({ device: set.id, rows }), stopper = new AbortController(), timer = setTimeout(() => stopper.abort(), 30000);
  // Plain text, because Google's scripts can't answer the question a browser asks first about other kinds.
  try { const r = await fetch(set.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, credentials: 'omit', referrerPolicy: 'no-referrer', signal: stopper.signal, keepalive: closing && new Blob([body]).size < SMALL }); return (await r.json()).ok === true; }
  catch { return false; } finally { clearTimeout(timer); }
}
// Sends every play that has something new, oldest first. What didn't arrive is sent again next time. It must never stop the game.
export async function send(force = false, closing = false) {
  if (!set || busy) return false;
  const mine = set, fresh = log.plays().filter(p => p.at(-1).t > mine.upTo && p.some(e => !['open', 'away', 'back'].includes(e.e))); if (!fresh.length && !force) return true;
  busy = true; let ok = true;
  try {
    let rows = [{ play: 'summary', part: 0, text: head().slice(0, CELL) }], size = rows[0].text.length, upTo = mine.upTo;
    const go = async () => { ok = await post(rows, closing); if (ok) mine.upTo = upTo; rows = []; size = 0; return ok; };
    for (const p of fresh) { for (const r of parts(p)) { if (rows.length && (rows.length >= 40 || size + r.text.length > BATCH) && !await go()) break; rows.push(r); size += r.text.length; } if (!ok) break; upTo = p.at(-1).t; }
    if (ok && rows.length) await go();
  } catch { ok = false; }
  busy = false; if (ok) { mine.at = Date.now(); mine.failed = false; } else mine.failed = true;
  if (set === mine) keep(); return ok;
}

// When the game opens, every five minutes, when the internet is back, and when the game is left.
setTimeout(send, 8000); setInterval(() => { if (!document.hidden) send(); }, EVERY);
addEventListener('online', () => send()); document.addEventListener('visibilitychange', () => { if (document.hidden) send(false, true); });

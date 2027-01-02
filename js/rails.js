// The thinking on the Runaway Train: which line is open, how many sandbags a brake needs, and what Digby the mole has lost.
// At a junction the boards close lines without saying which ones. Everything is new after a mistake, so guessing doesn't help.
import { el, open, play, speak, storyText } from './ui.js';
import { RAILS } from './story.js';
import { pick, int, shuffle } from './chance.js';

const COLOURS = { red: '#d64933', blue: '#3f7fc4', green: '#3f8f5a', yellow: '#f0b92e' }, names = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0];
const say = l => `the ${names(l)} line${l.length > 1 ? 's' : ''}`;

// Junctions 1 and 2: places. Each board closes one line. On the hard trail there are four lines, and one board closes both lines with water.
function places(n, hard) {
  const P = RAILS.places, plain = n === 1 && !hard, water = ['lake', 'beach', 'bridge'], dry = Object.keys(P).filter(k => !water.includes(k)); let shut, free, boards;
  if (hard) { const wet = shuffle(water).slice(0, 2), [a, b] = shuffle(dry); shut = [...wet, a]; free = b; boards = [{ text: pick(RAILS.water), shut: wet }, { text: pick(P[a].hint), shut: [a] }]; }
  else { const set = shuffle([pick(water), ...shuffle(dry).slice(0, 2)]); free = set[2]; shut = set.slice(0, 2); boards = shut.map(k => ({ text: pick(plain ? P[k].plain : P[k].hint), shut: [k] })); }
  return { kind: 'places', lines: shuffle([...shut, free]), free, boards: shuffle(boards) };
}
// Junction 3: four colours next to each other. Two boards close three of them, and neither board is enough alone.
function colours() {
  const line = shuffle(Object.keys(COLOURS)), [a, b, c, d] = line, one = k => [{ text: `The ${k} line is not finished.`, shut: [k] }, { text: `There is a hole in the ${k} line.`, shut: [k] }];
  const two = [{ text: `Do not take the ${a} line or the line next to it.`, shut: [a, b] }, { text: `Do not take the ${d} line or the line next to it.`, shut: [c, d] }, { text: 'Rocks fell on both lines in the middle.', shut: [b, c] }, { text: 'The first line and the last line are closed.', shut: [a, d] }];
  const first = pick(two), left = line.filter(k => !first.shut.includes(k)), gone = pick(left), i = line.indexOf(gone);
  const next = [...one(gone), ...(i ? [{ text: `The line just to the right of the ${line[i - 1]} line is closed.`, shut: [gone] }] : []), ...(i < 3 ? [{ text: `The line just to the left of the ${line[i + 1]} line is closed.`, shut: [gone] }] : [])];
  return { kind: 'colours', lines: line, free: left.find(k => k !== gone), boards: shuffle([first, pick(next)]) };
}
export const junction = (n, hard) => n === 3 ? colours() : places(n, hard);
// Why the boards close these lines. For the page after a mistake.
export const why = q => q.boards.map(b => `"${b.text}" That closes ${say(b.shut)}.`);

export let current = null; // What is asked now. The play test reads this.
// The panel: the boards at the top, a picture for each line, and the lever. Gives back the line that was left open.
export function points(q, first) {
  current = q; return new Promise(done => {
    const lamps = new Set(), need = q.lines.length - 1, icon = k => q.kind === 'colours' ? `<svg viewBox="0 0 48 48"><path d="M17 46 21 4M31 46 27 4M14 38h20M16 27h16M18 16h12M20 7h8" stroke="currentColor" stroke-width="4"/></svg>` : `<svg viewBox="0 0 48 48">${RAILS.places[k].art}</svg>`;
    const lever = el('button', { className: 'main', onclick: () => { current = null; play('unlock'); done(q.lines.find(k => !lamps.has(k))); } }), show = () => { const n = need - lamps.size; lever.disabled = n !== 0; lever.textContent = n > 0 ? `Hang ${n} more red lamp${n > 1 ? 's' : ''}` : n < 0 ? 'One line must stay open' : 'Pull the lever'; rows.forEach((b, i) => { const on = lamps.has(q.lines[i]); b.classList.toggle('shut', on); b.setAttribute('aria-pressed', on); b.querySelector('small').textContent = on ? 'Closed' : 'Open'; }); };
    const rows = q.lines.map((k, i) => { const b = el('button', { className: 'line', innerHTML: `${icon(k)}<b>${k[0].toUpperCase() + k.slice(1)} line</b><small></small><i></i>`, onclick: () => { play('tap'); lamps.has(k) ? lamps.delete(k) : lamps.add(k); show(); } }); b.dataset.line = k; b.style.background = q.kind === 'colours' ? COLOURS[k] : RAILS.places[k].col; if (/yellow|beach/.test(k)) b.classList.add('pale'); if (q.kind === 'colours') b.append(el('em', { textContent: i + 1 })); return b; });
    const text = q.boards.map(b => b.text), p = open(el('h2', { textContent: 'Which line is open?' }), el('div', { className: 'slips' }, ...text.map(t => storyText({ text: [t] }))), el('p', { className: 'do', textContent: `${first ? 'The boards tell you which lines are closed. ' : ''}Tap each closed line to hang a red lamp on it.` }), el('div', { className: 'lines' + (rows.length === 4 ? ' four' : '') }, ...rows), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(text.join(' ')) }), lever)); p.classList.add('points'); show();
  });
}

// --- the brakes ----------------------------------------------------------------------------------
// 1: rows and bags in each row. 2: one row is full already. 3: one row more than the brake before. Every sum is a times table.
export function load(n, last, again) {
  if (n === 1) { const [rows, each] = again ? pick([[4, 6], [5, 6], [3, 7], [4, 7], [3, 8], [5, 7]]) : [4, 6]; return { rows, each, full: 0, all: rows, text: `The brake needs ${rows} rows of sandbags. Put ${each} bags in each row.` }; }
  if (n === 2) { const [rows, each] = again ? pick([[3, 6], [3, 7], [3, 8], [2, 8], [2, 9]]) : [3, 7]; return { rows, each, full: 1, all: rows + 1, text: `This brake needs ${rows + 1} rows. One row is full already.`, ask: 'How many rows do you still have to fill?', right: rows, tip: `Look at the tray. It needs ${rows + 1} rows, and 1 is full.`, then: `You fill ${rows} rows. Put ${each} bags in each row.` }; }
  const rows = last + 1, each = again ? pick([6, 7, 8]) : 8; return { rows, each, full: 0, all: rows, text: `Brake 2 had ${rows - 1} rows altogether. This brake needs 1 row more.`, ask: 'How many rows does this brake need?', right: rows, tip: `Brake 2 had ${rows - 1} rows altogether. Now add 1 more row.`, then: `You fill ${rows} rows. Put ${each} bags in each row.` };
}

// --- the lost things -------------------------------------------------------------------------------
// Two of the things are glasses, and only the label says which ones can belong to a giant mole.
export function things(said) {
  return new Promise(done => { const list = shuffle(RAILS.things), b = list.map(o => { const k = el('button', { className: 'line thing', innerHTML: `<svg viewBox="0 0 48 48">${o.art}</svg><b>${o.name}</b><small></small>`, onclick: () => { play('tap'); current = null; done(o); } }); k.querySelector('small').textContent = `"${o.tag}"`; k.dataset.line = o.id; return k; }); current = { kind: 'things', free: 'big' };
    const p = open(el('h2', { textContent: 'What did Digby lose?' }), el('div', { className: 'slips' }, storyText({ text: [said] })), el('p', { className: 'do', textContent: 'Read the labels. Then tap the thing that can help him.' }), el('div', { className: 'lines' }, ...b), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(`${said} ${list.map(o => `${o.name}. ${o.tag}`).join(' ')}`) }))); p.classList.add('points'); });
}

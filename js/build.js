// Building on the trail. The player works out how many blocks a broken bridge or a cliff needs, then builds it by hand.
import { el, open, close, play, speak, storyText, world } from './ui.js';
import { note, state } from './save.js';
import { PALETTE } from './world.js';
import { learned, hooks, quiz } from './puzzles.js';
import { blocks } from './badges.js';
import { pick, int, shuffle } from './chance.js';
import { watch } from './log.js';


// Year 3 sums for most jobs. Broken bridges, and every job on the hard trail, can stretch into Year 4.
const levelNow = (kind, hard) => { const at = state.learn.levels.maths || 2; return at < 3 ? at : kind === 'repair' ? at : hard ? 3 : 2; };

// Plans for each kind of building. `need` is the answer, and `why` shows how to work it out.
// A gap is never shorter than 5 blocks, so it can't be jumped.
export const PLANS = {
  bridge(level) {
    const [w, len] = [[int(3, 4), int(5, 6)], [int(4, 5), int(5, 7)], [int(4, 6), int(6, 7)], [6, int(6, 8)]][level - 1];
    return { kind: 'bridge', w, len, left: [], need: w * len, goal: 'Build a bridge', title: 'Build a bridge', text: `The gap is ${len} blocks long and ${w} blocks wide.`, ask: 'How many blocks fill the gap?', why: `${len} × ${w} = ${w * len}`, clue: `Each row across has ${w} blocks. Count in ${w}s.`, how: `There are ${len} rows with ${w} blocks in each. Work out ${len} × ${w}.` };
  },
  // Part of this bridge is still there.
  repair(level) {
    const w = [3, 4, 4, 6][level - 1], len = int(5, level > 2 ? 7 : 6), all = w * len, spots = Array.from({ length: all }, (_, i) => i);
    if (level < 3) { const n = level < 2 ? int(4, 6) : int(6, 9); return { kind: 'repair', w, len, left: shuffle(spots).slice(0, n), need: all - n, goal: 'Fix the broken bridge', title: 'Fix the broken bridge', text: `The bridge is ${len} blocks long and ${w} blocks wide. ${n} blocks are still there.`, ask: 'How many blocks are missing?', why: `${len} × ${w} = ${all}, then ${all} − ${n} = ${all - n}`, clue: `Count the whole bridge in ${w}s. Then take away the ${n} that are there.`, how: `First work out ${len} × ${w}. Then take away ${n}.` }; }
    // Whole lanes are missing, so the fraction can be seen.
    const [n, d] = pick(level < 4 ? [[1, 4], [3, 4], [1, 2]] : [[2, 3], [5, 6], [1, 3]]), gone = w / d * n;
    return { kind: 'repair', w, len, left: spots.filter(i => i % w >= gone), need: all / d * n, goal: 'Fix the broken bridge', title: 'Fix the broken bridge', text: `The whole bridge needs ${all} blocks. ${n}/${d} of them fell into the water.`, ask: 'How many blocks are missing?', why: `${all} ÷ ${d} = ${all / d}${n > 1 ? `, then ${all / d} × ${n} = ${all / d * n}` : ''}`, clue: `Share ${all} into ${d} equal parts. ${n === 1 ? 'One part is' : `${n} parts are`} missing.`, how: `First work out ${all} ÷ ${d}.${n > 1 ? ` Then times your answer by ${n}.` : ''}` };
  },
  steps(level) {
    const high = [3, 4, 4, 5][level - 1], w = level < 3 ? 1 : 2, l = Array.from({ length: high }, (_, i) => i + 1), one = l.reduce((a, b) => a + b), list = l.slice(0, -1).join(', ') + ' and ' + high;
    return { kind: 'steps', w, high, left: [], need: one * w, goal: 'Build steps up the cliff', title: 'Build steps up the cliff', text: `The steps are ${list} blocks high.${w > 1 ? ' Each step is 2 blocks wide.' : ''}`, ask: 'How many blocks do you need altogether?', why: l.join(' + ') + ` = ${one}${w > 1 ? `, then ${one} × 2 = ${one * w}` : ''}`, clue: 'Add the numbers on the steps.' + (w > 1 ? ' Then double it.' : ''), how: `Work out ${l.join(' + ')}.${w > 1 ? ' Then double it, because each step is 2 blocks wide.' : ''}` };
  }
};
// Added after the others: a wall that shades a light.
PLANS.wall = level => { const [w, high] = [[4, 3], [int(4, 5), 4], [6, 4], [int(6, 7), 5]][level - 1]; return { kind: 'wall', w, len: 5, high, left: [], need: w * high, goal: 'Build a shade', title: 'Build a shade', text: `The shade is ${w} blocks wide and ${high} blocks high.`, ask: 'How many blocks do you need altogether?', why: `${high} × ${w} = ${w * high}`, clue: `There are ${high} rows, with ${w} in each row.`, how: `Work out ${high} × ${w}.` }; };
export const plan = (kind, hard) => PLANS[kind](levelNow(kind, hard));

export let site = null; // The building work on screen. The play test reads this.
let colour = 0;

// A panel at the side, so the building stays in view.
function panel(...kids) {
  const p = open(...kids); p.classList.add('make');
  requestAnimationFrame(() => { if (p.hidden || !p.classList.contains('make')) return; const r = p.getBoundingClientRect(); world.inset = innerWidth > innerHeight ? [r.width, 0] : [0, r.height]; }); return p;
}
const top = (title, say) => el('div', { className: 'top' }, el('b', { textContent: title }), el('button', { textContent: 'Read to me', onclick: () => speak(say.replace(/(\d)\/(\d)/g, (_, a, b) => `${a} out of every ${b}`)) }));

// Ask for a number. There are no answers to pick from.
function count(title, text, ask, tip) {
  let early = !!tip; // After a mistake there is a moment to read the tip.
  return new Promise(done => {
    let n = ''; const out = el('output', { textContent: '?' }), take = el('button', { className: 'main', textContent: 'Take blocks', disabled: true, onclick: () => finish() });
    const show = () => { out.textContent = n || '?'; take.disabled = early || !+n; take.textContent = +n ? `Take ${+n} block${+n === 1 ? '' : 's'}` : 'Take blocks'; };
    const press = k => { play('tap'); n = k === '⌫' ? n.slice(0, -1) : (n + k).replace(/^0+/, '').slice(0, 2); show(); };
    const keys = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Enter' && +n && !early) { e.preventDefault(); finish(); } };
    const finish = () => { removeEventListener('keydown', keys); done(+n); }; addEventListener('keydown', keys);
    const pad = el('div', { className: 'keys' }, ...['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'].map(k => { const b = el('button', { textContent: k, onclick: () => press(k) }); if (k === '⌫') b.setAttribute('aria-label', 'Rub out'); return b; }));
    if (early) setTimeout(() => { early = false; show(); }, 2500);
    panel(top(title, `${tip} ${text} ${ask}`), tip ? el('p', { className: 'tip', textContent: tip }) : null, text ? storyText({ text: [text] }) : null, el('p', { className: 'ask', textContent: ask }), el('p', { className: 'do', textContent: 'Work it out. Then type the number.' }), el('div', { className: 'sum' }, out, take), pad);
  });
}

// Put the blocks in place: tap a space, or slide a finger over many. Ends when the blocks run out or nothing is empty.
function place(s, bag) {
  return new Promise(done => {
    const view = world.canvas, left = el('b'), help = el('button', { textContent: 'Moss, help me!', onclick: () => { stop(); let i = 0; help.disabled = true; timer = setInterval(() => { const q = s.empty()[0]; if (q && bag) put(q); else end(); if (++i > 99) end(); }, 45); } });
    const colours = el('div', { className: 'colours' }), paint = () => colours.replaceChildren(...blocks().map(([i, name, c]) => { const b = el('button', { className: i === colour ? 'on' : '', onclick: () => { colour = i; play('tap'); paint(); } }); b.style.background = '#' + c.toString(16).padStart(6, '0'); b.setAttribute('aria-label', name + ' block'); return b; }));
    let timer, at = null, over = false;
    const show = () => left.textContent = `${bag} block${bag === 1 ? '' : 's'} to place`;
    const put = q => { s.put(q, PALETTE[colour]); bag--; play('place'); show(); };
    const end = () => { if (over) return; over = true; stop(); for (const [t, f] of on) view.removeEventListener(t, f); setTimeout(() => done(bag), 450); };
    const stop = () => { clearInterval(timer); timer = null; at = null; };
    const step = () => { if (!at || over) return; const q = bag && s.find(...at); if (q) put(q); if (!bag || !s.empty().length) end(); };
    const on = [['pointerdown', e => { if (help.disabled) return; try { view.setPointerCapture(e.pointerId); } catch {} at = [e.clientX, e.clientY]; step(); clearInterval(timer); if (!over) timer = setInterval(step, 80); }], ['pointermove', e => { if (at) { at = [e.clientX, e.clientY]; step(); } }], ['pointerup', () => { if (!help.disabled) stop(); }], ['pointercancel', () => { if (!help.disabled) stop(); }]];
    for (const [t, f] of on) view.addEventListener(t, f);
    paint(); show(); panel(el('div', { className: 'top' }, left), el('p', { className: 'ask', textContent: s.plan.kind === 'steps' ? 'Tap the steps to stack your blocks.' : s.plan.kind === 'wall' ? 'Slide your finger over the shade to build.' : 'Slide your finger over the gap to build.' }), colours, el('div', { className: 'row' }, help));
  });
}

// The whole job. Nothing is built until the count is right, and each mistake gives more help. After three mistakes Moss shows
// how to work it out, and one more question checks it. Returns how many blocks went in, and whether the first count was right.
export async function construct(s) {
  const q = s.plan; let misses = 0, tip = ''; site = s; world.desk = s.desk;
  for (;;) {
    const seen = watch(tip ? 2.5 : 0), n = await count(q.title, q.text, q.ask, tip), ok = n === q.need; play(ok ? 'good' : 'no'); note('build', ok ? 'done' : 'wrong', { go: misses, clue: q.text, ask: q.ask, right: q.need, said: n, ...seen() });
    if (!misses) { learned({ topic: 'build', once: true, ask: q.ask }, ok, 0); s.praise = hooks.answered(ok); }
    if (ok) break; misses++; s.hint(misses); tip = `${n} is not right. ${misses < 2 ? q.clue : misses < 3 ? q.how : `${q.why}.`}`;
  }
  if (misses > 2) await quiz('Now you try one', ['table'], { end: 'Start building!' });
  while (s.empty().length) await place(s, s.empty().length);
  site = null; world.desk = null; close(); return { used: q.need, exact: !misses };
}

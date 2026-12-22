// Quick questions: one short question, three big answers, and a clear right or wrong. There is no way to skip them.
import { el, open, close, play, speak, storyText, world } from './ui.js';
import { note, save, state } from './save.js';
import { READING } from './story.js';

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// Two wrong numbers close to the right one, never the same and never below one.
const near = (right, list) => [...new Set(list.filter(n => n > 0 && n !== right))].slice(0, 2);
const bar = (n, d) => `<span class="bar" aria-hidden="true">${Array.from({ length: d }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;

// Each maker returns { ask, options: [right, wrong, wrong], why } for a level from 1 to 4. Clue and pics are optional.
const MAKE = {
  table(level) {
    const a = pick([[3, 4, 5], [4, 6, 8], [6, 7, 8], [7, 8, 9]][level - 1]), b = int(level < 2 ? 3 : 4, 9), n = a * b;
    if (level === 4 && Math.random() < .5) return { ask: `${a} × ? = ${n}`, options: [b, ...near(b, shuffle([b + 1, b - 1, b + 2]))], why: `${a} × ${b} = ${n}` };
    return { ask: `${a} × ${b} = ?`, options: [n, ...near(n, shuffle([n + a, n - a, n + 1, n - 2]))], why: `${a} × ${b} = ${n}` };
  },
  word(level) {
    const a = pick([[3, 4, 5], [4, 6], [3, 4, 5], [6, 7, 8]][level - 1]), b = int(3, 9), n = a * b, k = int(0, 2);
    if (level > 2) { // Two steps.
      const c = int(2, a - 1), more = Math.random() < .5, r = more ? n + c : n - c;
      return { clue: `Moss packs ${b} bags with ${a} apples in each. Then he ${more ? 'finds' : 'eats'} ${c}${more ? ' more' : ''}.`, ask: 'How many apples now?', options: [r, ...near(r, [n, more ? n - c : n + c, r + a])], why: `${b} × ${a} = ${n}, then ${n} ${more ? '+' : '−'} ${c} = ${r}` };
    }
    if (k === 0) return { clue: `There are ${b} tents. ${a} scouts sleep in each tent.`, ask: 'How many scouts?', options: [n, ...near(n, [a + b, n + a, n - a])], why: `${b} × ${a} = ${n}` };
    if (k === 1) return { clue: `${a} scouts share ${n} marshmallows equally.`, ask: 'How many does each scout get?', options: [b, ...near(b, [b + 1, b - 1, b + 2])], why: `${n} ÷ ${a} = ${b}` };
    const x = level > 1 ? int(120, 180) : int(41, 90), y = level > 1 ? int(35, 95) : int(12, 38), d = x - y;
    return { clue: `Moss has ${x} sticks. The fire burns ${y} of them.`, ask: 'How many sticks are left?', options: [d, ...near(d, [d + 10, d - 10, x + y])], why: `${x} − ${y} = ${d}` };
  },
  divide(level) {
    const a = pick([[3, 4, 5], [4, 6, 8], [6, 7, 8], [7, 8, 9]][level - 1]), b = int(3, 9), n = a * b;
    return { ask: `${n} ÷ ${a} = ?`, options: [b, ...near(b, shuffle([b + 1, b - 1, b + 2]))], why: `${a} × ${b} = ${n}, so ${n} ÷ ${a} = ${b}` };
  },
  // Rectangles: how many squares inside, or how far around.
  shape(level) {
    const a = int(3, level < 3 ? 5 : 8), b = a + int(1, 4), round = level > 1 && Math.random() < .5, r = round ? 2 * (a + b) : a * b, what = `A cave floor is ${b} metres long and ${a} metres wide.`;
    return round ? { clue: what, ask: 'How far is it all the way around?', options: [r, ...near(r, [a + b, a * b, r + 2, r - 2])], why: `${b} + ${a} + ${b} + ${a} = ${r}` } : { clue: `${what} One tile covers 1 square metre.`, ask: 'How many tiles cover the floor?', options: [r, ...near(r, [2 * (a + b), r + a, r - b, a + b])], why: `${b} × ${a} = ${r}` };
  },
  // Tenths and hundredths, as temperatures.
  decimal(level) {
    const a = int(2, 8), t = int(3, 8), hot = Math.random() < .5, kind = level < 2 ? 0 : level < 3 ? int(0, 1) : int(1, 2);
    if (kind === 0) { const [x, y, z] = shuffle([t, t - 1, t - 2]).map(n => `${a}.${n}`), l = [x, y, z].sort((p, q) => hot ? q - p : p - q); return { ask: `Which is the ${hot ? 'biggest' : 'smallest'} number?`, options: l, why: `All have ${a} ones, and ${l[0]} has the ${hot ? 'most' : 'fewest'} tenths` }; }
    if (kind === 1) { const h = int(1, 9), r = `${a}.${t}`; return { clue: `The rock is ${a} metres and ${t} tenths of a metre wide.`, ask: 'Which number is that?', options: [r, `${a}.0${t}`, `${a + 1}.${t === h ? h - 1 : h}`], why: `${t} tenths goes straight after the point, so it is ${r}` }; }
    const h = int(1, 9), r = `${a}.${t}`, w = `${a}.${t - 1}${h}`; return { ask: 'Which is the biggest number?', options: [r, w, `${a}.0${h}`], why: `${r} has the most tenths, even though ${w} is longer` };
  },
  fraction(level) {
    if (level === 3) { const n = int(1, 9); return { ask: `Which is the same as ${n}/10?`, bar: [n, 10], options: [`0.${n}`, `${n}.0`, `0.0${n}`], why: `${n}/10 is ${n} tenths, and we write that 0.${n}` }; }
    if (level === 4) { const n = int(3, 8), m = int(1, n - 1), h = int(n + 1, 9); return { ask: 'Which number is the biggest?', options: [`0.${n}`, `0.${m}`, `0.0${h}`], why: `0.${n} has the most tenths` }; }
    const [q, r, w] = pick([[[1, 2], [2, 4], [[1, 4], [3, 4]]], [[1, 2], [3, 6], [[2, 6], [4, 6]]], [[1, 2], [4, 8], [[2, 8], [6, 8]]], [[1, 4], [2, 8], [[4, 8], [1, 8]]], [[3, 4], [6, 8], [[3, 8], [4, 8]]], [[1, 3], [2, 6], [[1, 6], [3, 6]]]]), t = f => f.join('/');
    return { ask: `Which is the same as ${t(q)}?`, bar: q, options: [r, ...w].map(t), ...(level === 1 ? { pics: [r, ...w] } : {}), why: `${t(q)} and ${t(r)} fill the same space` };
  }
};
const used = new Set();
function reading(level) {
  const all = READING.filter(q => q.level === level); let left = all.filter(q => !used.has(q)); if (!left.length) { all.forEach(q => used.delete(q)); left = all; }
  const q = pick(left); used.add(q); return q;
}

// --- learning from the answers ----------------------------------------------------
// Maths and reading each have a level. Two right in a row moves it up, and two wrong in a row moves it down.
export const LEVELS = { maths: 4, read: 4 };
const learn = () => state.learn, track = topic => topic === 'read' ? 'read' : 'maths'; export const levelOf = (topic, hard) => Math.min(LEVELS[track(topic)], (learn().levels[track(topic)] || 1) + (hard ? 1 : 0));
const name = q => `${q.clue || ''}|${q.ask}`;
export const create = (topic, level) => ({ ...(topic === 'read' ? reading(level) : { skill: topic, ...MAKE[topic](level) }), topic });
// Missed questions wait in a list. One comes back at each later gate, until it is right the first time.
function next(topic, hard, skip) {
  const old = !skip.size && learn().again[0]; if (old) return { ...old, back: true };
  for (let i = 0; ; i++) { const q = create(topic, levelOf(topic, hard)); if (!skip.has(name(q)) || i > 20) return q; }
}
export function learned(q, ok, go) {
  if (!q.topic) return; const l = learn(), t = track(q.topic), at = l.again.findIndex(o => name(o) === name(q));
  if (ok && go === 0 && at >= 0) l.again.splice(at, 1);
  if (!ok && at < 0 && !q.once) { const { back, ...keep } = q; l.again.push(keep); if (l.again.length > 8) l.again.shift(); }
  if (go === 0 || !ok) { const s = l.streaks[t] || 0, n = ok ? Math.max(0, s) + 1 : Math.min(0, s) - 1; l.streaks[t] = n; if (Math.abs(n) === 2) { l.levels[t] = Math.max(1, Math.min(LEVELS[t], (l.levels[t] || 1) + Math.sign(n))); l.streaks[t] = 0; } }
  save();
}

export let current = null; // The question on screen. The play test reads this.

// The game can add a line to each result, such as how close the player is to winning a life.
export const hooks = { answered: () => '' };

// Ask every topic in the list. After a mistake a new question of the same kind follows, so guessing doesn't open the way.
// Story questions give a hint first and are then asked again.
export async function quiz(title, topics, { hard = false, end = 'Open the gate!' } = {}) {
  const seen = new Set();
  for (let i = 0; i < topics.length; i++) for (let go = 0; ; go++) {
    const q = typeof topics[i] === 'object' ? topics[i] : next(topics[i], hard, seen); seen.add(name(q));
    if (await one(title, q, i, topics.length, end, go)) break;
  }
  current = null; close();
}
function one(title, q, at, of, end, go) {
  return new Promise(done => {
    const order = shuffle([0, 1, 2]), result = el('div', { className: 'result', hidden: true }), row = el('div', { className: 'answers' }); result.setAttribute('role', 'status'); current = { ...q, right: String(q.options[0]) };
    const dots = el('div', { className: 'dots' }, ...Array.from({ length: of }, (_, i) => el('i', { className: i < at ? 'on' : '' })));
    const buttons = order.map(k => { const b = el('button', { onclick: () => choose(k) }); if (q.pics) b.innerHTML = bar(...q.pics[k]); b.append(el('span', { textContent: q.options[k] })); b.k = k; return b; }); row.append(...buttons);
    const choose = k => {
      const ok = k === 0, hint = !ok && q.hint && go === 0; note(q.skill, ok ? 'done' : 'wrong'); learned(q, ok, go); const extra = hooks.answered(ok && go === 0); play(ok ? 'good' : 'no'); row.inert = true;
      for (const b of buttons) b.classList.add(b.k === 0 && !hint ? 'right' : b.k === k ? 'wrong' : 'rest'); if (ok) dots.children[at].className = 'on';
      const more = el('button', { className: 'main', textContent: ok ? (at + 1 < of ? 'Next' : end) : (q.topic ? 'Try another one' : 'Try again'), disabled: !ok, onclick: () => { play('tap'); done(ok); } });
      result.className = 'result ' + (ok ? 'yes' : 'no'); result.replaceChildren(el('b', { textContent: ok ? 'Correct!' : 'Not this time.' }), el('span', { textContent: (hint ? q.hint : q.why).replace(/[^.!?]$/, '$&.') }), more, extra ? el('p', { textContent: extra }) : ''); result.hidden = false; result.scrollIntoView({ block: 'nearest' });
      // After a mistake there is a moment to look at the right answer.
      if (!ok) setTimeout(() => more.disabled = false, 1800);
    };
    const p = open(el('div', { className: 'top' }, el('b', { textContent: title }), dots, q.back ? el('em', { textContent: 'This one is back!' }) : '', el('button', { textContent: 'Read to me', onclick: () => speak([q.clue, q.ask.replace('×', 'times').replace('÷', 'divided by').replace('? =', 'what equals').replace('= ?', 'equals what?')].filter(Boolean).join(' ')) })),
      q.clue ? storyText({ text: [q.clue] }) : null, q.bar ? el('div', { className: 'pic', innerHTML: bar(...q.bar) }) : null, el('p', { className: 'ask', textContent: q.ask }), row, result);
    p.classList.add('quiz'); world.inset = [0, 0];
  });
}

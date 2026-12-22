// Quick questions: one short question, three big answers, and a clear right or wrong. There is no way to skip them.
import { el, open, close, play, speak, storyText, world } from './ui.js';
import { note } from './save.js';
import { READING } from './story.js';

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// Two wrong numbers close to the right one, never the same and never below one.
const near = (right, list) => [...new Set(list.filter(n => n > 0 && n !== right))].slice(0, 2);
const bar = (n, d) => `<span class="bar" aria-hidden="true">${Array.from({ length: d }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;

// Each maker returns { ask, options: [right, wrong, wrong], why }. Clue and pics are optional.
const MAKE = {
  table(hard) {
    const a = pick(hard ? [6, 7, 8, 9] : [3, 4, 5, 10]), b = int(3, 9), n = a * b;
    return { ask: `${a} × ${b} = ?`, options: [n, ...near(n, shuffle([n + a, n - a, n + 1, n - 2]))], why: `${a} × ${b} = ${n}` };
  },
  word(hard) {
    const a = pick(hard ? [6, 7, 8] : [3, 4, 5]), b = int(3, 9), n = a * b, k = int(0, 2);
    if (k === 0) return { clue: `There are ${b} tents. ${a} scouts sleep in each tent.`, ask: 'How many scouts?', options: [n, ...near(n, [a + b, n + a, n - a])], why: `${b} × ${a} = ${n}` };
    if (k === 1) return { clue: `${a} scouts share ${n} marshmallows equally.`, ask: 'How many does each scout get?', options: [b, ...near(b, [b + 1, b - 1, b + 2])], why: `${n} ÷ ${a} = ${b}` };
    const x = hard ? int(120, 180) : int(41, 90), y = hard ? int(35, 95) : int(12, 38), d = x - y;
    return { clue: `Moss has ${x} sticks. The fire burns ${y} of them.`, ask: 'How many sticks are left?', options: [d, ...near(d, [d + 10, d - 10, x + y])], why: `${x} − ${y} = ${d}` };
  },
  fraction(hard) {
    if (hard && Math.random() < .5) { const n = int(1, 9); return { ask: `Which is the same as ${n}/10?`, bar: [n, 10], options: [`0.${n}`, `${n}.0`, `0.0${n}`], why: `${n}/10 is ${n} tenths, and we write that 0.${n}` }; }
    const [q, r, w] = pick([[[1, 2], [2, 4], [[1, 4], [3, 4]]], [[1, 2], [3, 6], [[2, 6], [4, 6]]], [[1, 2], [4, 8], [[2, 8], [6, 8]]], [[1, 4], [2, 8], [[4, 8], [1, 8]]], [[3, 4], [6, 8], [[3, 8], [4, 8]]], [[1, 3], [2, 6], [[1, 6], [3, 6]]]]), t = f => f.join('/');
    return { ask: `Which is the same as ${t(q)}?`, bar: q, options: [r, ...w].map(t), pics: [r, ...w], why: `${t(q)} and ${t(r)} fill the same space` };
  }
};
const used = new Set();
function reading(level) {
  const all = READING.filter(q => q.level === level); let left = all.filter(q => !used.has(q)); if (!left.length) { all.forEach(q => used.delete(q)); left = all; }
  const q = pick(left); used.add(q); return q;
}
const make = (what, hard) => typeof what === 'object' ? what : what === 'read1' || what === 'read2' ? reading(+what[4]) : { skill: what, ...MAKE[what](hard) };

export let current = null; // The question on screen. The play test reads this.

// Ask every topic in the list. A wrong answer brings another question of the same kind, so guessing doesn't open the way.
// Returns how many were right the first time.
export async function quiz(title, topics, { hard = false, end = 'Open the gate!' } = {}) {
  let first = 0;
  for (let i = 0; i < topics.length; i++) for (let go = 0; ; go++) if (await one(title, make(topics[i], hard), i, topics.length, end)) { if (!go) first++; break; }
  current = null; close(); return first;
}
function one(title, q, at, of, end) {
  return new Promise(done => {
    const order = shuffle([0, 1, 2]), result = el('div', { className: 'result', hidden: true }), row = el('div', { className: 'answers' }); result.setAttribute('role', 'status'); current = { ...q, right: String(q.options[0]) };
    const dots = el('div', { className: 'dots' }, ...Array.from({ length: of }, (_, i) => el('i', { className: i < at ? 'on' : '' })));
    const buttons = order.map(k => { const b = el('button', { onclick: () => choose(k) }); if (q.pics) b.innerHTML = bar(...q.pics[k]); b.append(el('span', { textContent: q.options[k] })); b.k = k; return b; }); row.append(...buttons);
    const choose = k => {
      const ok = k === 0; note(q.skill, ok ? 'done' : 'wrong'); play(ok ? 'good' : 'no'); row.inert = true;
      for (const b of buttons) b.classList.add(b.k === 0 ? 'right' : b.k === k ? 'wrong' : 'rest'); if (ok) dots.children[at].className = 'on';
      const next = el('button', { className: 'main', textContent: ok ? (at + 1 < of ? 'Next' : end) : 'Try another one', disabled: !ok, onclick: () => { play('tap'); done(ok); } });
      result.className = 'result ' + (ok ? 'yes' : 'no'); result.replaceChildren(el('b', { textContent: ok ? 'Correct!' : 'Not this time.' }), el('span', { textContent: q.why.replace(/[^.!?]$/, '$&.') }), next); result.hidden = false; result.scrollIntoView({ block: 'nearest' });
      // After a mistake there is a moment to look at the right answer.
      if (!ok) setTimeout(() => next.disabled = false, 1800);
    };
    const p = open(el('div', { className: 'top' }, el('b', { textContent: title }), dots, el('button', { textContent: 'Read to me', onclick: () => speak([q.clue, q.ask.replace('×', 'times').replace('= ?', 'equals what?')].filter(Boolean).join(' ')) })),
      q.clue ? storyText({ text: [q.clue] }) : null, q.bar ? el('div', { className: 'pic', innerHTML: bar(...q.bar) }) : null, el('p', { className: 'ask', textContent: q.ask }), row, result);
    p.classList.add('quiz'); world.inset = [0, 0];
  });
}

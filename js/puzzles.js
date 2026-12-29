// Quick questions: one short question, three big answers, and a clear right or wrong. There is no way to skip them.
import { el, open, close, play, speak, storyText, words, world } from './ui.js';
import { note, save, state } from './save.js';
import { READING, SKILLS } from './story.js';
import { all as notes, watch } from './log.js';

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// Two wrong numbers, chosen so that the right one is as often the smallest, the middle or the biggest. If it always sat in one
// place, a player could guess it. The first numbers in the list on each side are used first, and none are below one.
const near = (right, list) => {
  const all = [...new Set(list.filter(n => n > 0 && n !== right))], low = all.filter(n => n < right), high = all.filter(n => n > right), k = pick([0, 1, 2].filter(k => k <= low.length && 2 - k <= high.length));
  return [...low.slice(0, k), ...high.slice(0, 2 - k)];
};

const WHO = ['Ana', 'Sam', 'Tilly', 'Wren'];
// Pictures that go with a question: a graph or a floor of tiles. Only numbers and names are kept with the question.
const PICS = {
  graph: ({ rows, each }) => `<div class="graph">${rows.map(([name, n]) => `<b>${name}</b><span aria-label="${n} squares">${'<i></i>'.repeat(n)}</span>`).join('')}</div><p class="key"><i></i> = ${each} shells</p>`,
  grid: ([wide, high]) => `<div class="grid" style="grid-template-columns:repeat(${wide},1fr);width:${wide * 26}px" role="img" aria-label="${high} rows with ${wide} tiles in each row">${'<i></i>'.repeat(wide * high)}</div>`
};

// Every maths question is a times table fact, or something close to one, small enough to do in his head. There is always a number
// from the 2, 3, 4, 5 or 10 times table in it, so 6 × 4 can come up but 7 × 8 can't.
function fact(level) {
  const a = pick([[2, 3, 5, 10], [3, 4, 5, 10], [6, 8], [6, 7, 8, 9]][level - 1]), b = level < 3 ? int(level + 1, 10) : pick([2, 3, 4, 5, 10]); return [a, b, a * b];
}
const around = b => shuffle([b + 1, b - 1, b + 2, b - 2]);
// Wrong answers to a × b: one group too many or too few, or a small slip in counting.
const slips = (a, n) => [...shuffle([n + a, n - a, ...(a % 5 ? [n + 2, n - 2] : [])]), n + 2 * a, n - 2 * a];

// Each maker returns { ask, options: [right, wrong, wrong], why } for a level from 1 to 4. Clue and pic are optional.
// Levels 1 and 2 use the tables he knows. Levels 3 and 4 turn them round, such as 6 × 4 and 8 × 5. Wrong answers are ones a real mistake would give.
const MAKE = {
  table(level) {
    const [a, b, n] = fact(level);
    if (level % 2 === 0 && Math.random() < .4) return { ask: `${a} × ? = ${n}`, options: [b, ...near(b, around(b))], why: `${a} × ${b} = ${n}` };
    return { ask: `${a} × ${b} = ?`, options: [n, ...near(n, slips(a, n))], why: `${a} × ${b} = ${n}` };
  },
  divide(level) {
    const [a, b, n] = fact(level);
    return { ask: `${n} ÷ ${a} = ?`, options: [b, ...near(b, around(b))], why: `${a} × ${b} = ${n}, so ${n} ÷ ${a} = ${b}` };
  },
  // One short story about equal groups.
  word(level) {
    const [a, b, n] = fact(level);
    if (Math.random() < .5) return { clue: `There are ${b} tents. ${a} scouts sleep in each tent.`, ask: 'How many scouts are there altogether?', options: [n, ...near(n, [a + b, ...slips(a, n)])], why: `${b} × ${a} = ${n}` };
    return { clue: `${a} scouts share ${n} marshmallows equally.`, ask: 'How many does each scout get?', options: [b, ...near(b, around(b))], why: `${n} ÷ ${a} = ${b}` };
  },
  double(level) {
    const half = level === 4 || level > 1 && Math.random() < .5, a = level < 2 ? int(3, 10) : level < 3 ? int(4, 12) : pick([15, 20, 25, 30, 40, 50]), n = 2 * a;
    if (half) return { ask: `What is half of ${n}?`, options: [a, ...near(a, level < 3 ? around(a) : [a + 5, a - 5, a + 10, a - 10])], why: `${a} + ${a} = ${n}, so half of ${n} is ${a}` };
    return { ask: `What is double ${a}?`, options: [n, ...near(n, level < 3 ? around(n) : [n + 5, n - 5, n + 10, n - 10])], why: `${a} + ${a} = ${n}` };
  },
  // Which pair makes this number?
  match(level) {
    const [a, b, n] = fact(level), l = [[a, b + 1], [a, b - 1], [a + 1, b], [a - 1, b], [a, b + 2]].filter(([x, y]) => x > 1 && y > 1);
    return { ask: `Which one makes ${n}?`, options: [`${a} × ${b}`, ...near(n, shuffle(l.map(([x, y]) => x * y))).map(v => l.find(([x, y]) => x * y === v).join(' × '))], why: `${a} × ${b} = ${n}` };
  },
  // Counting in one of the tables.
  pattern(level) {
    const s = pick([[2, 3, 5, 10], [3, 4, 5, 10], [6, 8], [6, 7, 8, 9]][level - 1]), back = level === 2 && Math.random() < .5, from = level < 3 ? int(1, 4) : 1, l = Array.from({ length: 5 }, (_, i) => (from + (back ? 4 - i : i)) * s), r = l[4];
    return { clue: `Count in ${s}s. What number comes next?`, ask: [...l.slice(0, 4), '?'].join(', '), options: [r, ...near(r, [...shuffle(s > 9 ? [r + 5, r - 5, r + 20] : [r + 1, r - 1, r + 2, r - 2]), r + 3].filter(n => !l.includes(n)))], why: `${l[3]} ${back ? '−' : '+'} ${s} = ${r}` };
  },
  // Rows of tiles.
  shape(level) {
    let a, b, n; do [a, b, n] = fact(level); while (Math.min(a, b) > 5); // Few enough rows to fit on the screen.
    const [high, wide] = [Math.min(a, b), Math.max(a, b)];
    return { pic: { grid: [wide, high] }, clue: `The cave floor has ${high} rows of tiles. Each row has ${wide} tiles.`, ask: 'How many tiles are there?', options: [n, ...near(n, [high + wide, ...shuffle([n + wide, n - wide, n + high, n - high]), n + 1])], why: `${high} rows of ${wide} is ${high} × ${wide} = ${n}` };
  },
  money(level) {
    const [x, n, all] = fact(level), who = pick(WHO);
    if (level > 1 && Math.random() < .5) return { clue: `${n} torches cost $${all}. They all cost the same.`, ask: 'How much does one torch cost?', options: [x, ...near(x, around(x))].map(v => `$${v}`), why: `$${all} ÷ ${n} = $${x}` };
    return { clue: `One torch costs $${x}. ${who} buys ${n} torches.`, ask: `How much does ${who} pay?`, options: [all, ...near(all, [n + x, ...slips(x, all)])].map(v => `$${v}`), why: `${n} × $${x} = $${all}` };
  },
  // Each square on the graph stands for a few shells, so reading it is a times table too.
  graph(level) {
    const names = shuffle(WHO).slice(0, 3), v = shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 3), each = [2, 5, 10, pick([3, 4])][level - 1], r = v[0] * each, rows = shuffle([0, 1, 2]).map(q => [names[q], v[q]]);
    return { pic: { graph: { rows, each } }, clue: `The graph shows shells. Each square means ${each} shells.`, ask: `How many shells did ${names[0]} find?`, options: [r, ...near(r, [v[0], ...shuffle([r + each, r - each]), r + 2 * each])], why: `${v[0]} squares × ${each} = ${r}` };
  }
};
// Every maths topic comes round before one repeats. Plain times tables come round more often.
const MATHS = [...Object.keys(MAKE), 'table', 'divide'];
// A topic that is hard for him comes round once more.
function topicFrom(bag) { if (!bag.length) bag.push(...shuffle([...MATHS, ...Object.keys(MAKE).filter(k => standing(k) === 'hard')])); return bag.pop(); }
const used = new Set();
function reading(level, focus) {
  // The harder questions are never about a skill that he finds hard.
  const all = READING.filter(q => q.level === level && (level < 3 || standing(q.skill) !== 'hard')); if (!all.length) return reading(level - 1, focus); let left = all.filter(q => !used.has(q)); if (!left.length) { all.forEach(q => used.delete(q)); left = all; }
  // When the questions about the weak skill run out, others come first before they repeat.
  const some = left.filter(q => q.skill === focus); if (some.length) left = some;
  const q = pick(left); used.add(q); return q;
}

// --- learning from the answers ----------------------------------------------------
// Maths and reading each have a level. Two right in a row moves it up, and two wrong in a row moves it down.
// 7 questions in every 10 are at his level (1 or 2) and 3 are a small stretch (3 or 4). A player who is finding it hard, at level 1, gets no stretch.
// Each skill also has its own last ten first answers. Nine right means 5 stretch questions in every 10 for that skill. Six in ten or fewer means none, and more practice.
export const LEVELS = { maths: 4, read: 4 };
export const STRETCH = [2, 5, 8], MORE = [1, 2, 4, 6, 8];
function recent() {
  const l = state.learn; if (l.recent) return l.recent; l.recent = {};
  for (const e of notes()) if (e.e === 'answer' && !e.go && !e.back && e.lv) remember(e.skill, e.ok); // The first time, it starts with the play notes.
  return l.recent;
}
// Reading is also kept as a whole, because the kind of reading question isn't always chosen first.
function remember(skill, ok) { for (const k of SKILLS[skill]?.[0] === 'Reading' ? [skill, 'read'] : [skill]) { const l = recent()[k] ??= []; l.push(ok ? 1 : 0); if (l.length > 10) l.shift(); } }
const share = l => l.reduce((a, b) => a + b, 0) / l.length;
export function standing(skill) { const l = recent()[skill] || []; return l.length >= 6 && share(l) <= .6 ? 'hard' : l.length === 10 && share(l) >= .9 ? 'strong' : 'fine'; }
export const standings = () => { const l = [...Object.keys(MAKE), ...new Set(READING.map(q => q.skill))]; return { hard: l.filter(k => standing(k) === 'hard'), strong: l.filter(k => standing(k) === 'strong') }; };
// Every third reading question practises the weakest reading skill. That is predicting, until the answers say something else.
function weakest() { const l = [...new Set(READING.map(q => q.skill))].filter(k => recent()[k]?.length >= 6).sort((a, b) => share(recent()[a]) - share(recent()[b])); return l.length && share(recent()[l[0]]) < .9 && share(recent()[l[0]]) < share(recent().predict || [1]) ? l[0] : 'predict'; }
const learn = () => state.learn, track = topic => topic === 'read' ? 'read' : 'maths', now = t => learn().levels[t] || 2;
export const levelOf = topic => Math.min(2, now(track(topic)));
export function draw(topic, skill = topic) {
  const t = track(topic), l = learn(), n = (l.turns ??= {})[t] = ((l.turns[t] ?? -1) + 1) % 10, at = now(t), how = standing(skill);
  if (at > 1 && how !== 'hard' && (how === 'strong' ? MORE : STRETCH).includes(n)) return at < 4 ? 3 : 4;
  return t === 'read' && at > 1 ? pick([1, 2]) : levelOf(topic);
}
const name = q => `${q.clue || ''}|${q.ask}`;
export const create = (topic, level, focus) => ({ ...(topic === 'read' ? reading(level, focus) : { skill: topic, level, ...MAKE[topic](level) }), topic });
// Missed questions wait in a list. One comes back at each later gate, until it is right the first time.
function next(topic, skip) {
  const old = !skip.size && learn().again.find(q => track(q.topic) === track(topic)); if (old) return { ...old, back: true };
  if (topic === 'maths') topic = topicFrom(learn().bag ??= []);
  let focus; if (topic === 'read') { const l = learn(); l.reads = ((l.reads || 0) + 1) % 3; if (!l.reads) focus = weakest(); }
  const level = draw(topic, focus); for (let i = 0; ; i++) { const q = create(topic, level, focus); if (!skip.has(name(q)) || i > 20) return q; }
}
export function learned(q, ok, go) {
  if (!q.topic) return; const l = learn(), t = track(q.topic), at = l.again.findIndex(o => name(o) === name(q));
  if (ok && go === 0 && at >= 0) l.again.splice(at, 1);
  if (!ok && at < 0 && !q.once) { const { back, ...keep } = q; l.again.push(keep); if (l.again.length > 8) l.again.shift(); }
  if (go === 0 && !q.back) remember(q.skill, ok);
  if (go === 0 || !ok) { const s = l.streaks[t] || 0, n = ok ? Math.max(0, s) + 1 : Math.min(0, s) - 1; l.streaks[t] = n; if (Math.abs(n) === 2) { l.levels[t] = Math.max(1, Math.min(LEVELS[t], now(t) + Math.sign(n))); l.streaks[t] = 0; } }
  save();
}

export let current = null; // The question on screen. The play test reads this.

// The game can add a line to each result, such as how close the player is to winning a life.
export const hooks = { answered: () => '' };

// Ask every topic in the list. One mistake means that two new questions of the same kind must be right, one after the other, so guessing doesn't open the way.
// Story questions give a hint and are asked again. Then one more question follows.
export async function quiz(title, topics, { end = 'Open the gate!' } = {}) {
  const seen = new Set(), list = [...topics]; let done = 0, of = list.length, missed = false;
  for (let i = 0; i < list.length; i++) {
    const story = typeof list[i] === 'object'; let topic = list[i], need = 1, got = 0;
    for (let go = 0; got < need; go++) {
      const q = story ? list[i] : next(topic, seen); if (!story) topic = q.topic; seen.add(name(q));
      const extra = story ? go === 0 : need === 1, ok = await one(title, q, { done, of, end, go, missed, extra, story });
      if (ok) { got++; done++; continue; }
      missed = true; if (story) { if (extra) { list.splice(i + 1, 0, track(q.skill === 'number' ? 'maths' : 'read')); of++; } }
      else { done -= got; got = 0; if (extra) { need = 2; of++; } }
    }
  }
  current = null; close();
}
// What to do, in one line, for each kind of question.
const DO = { infer: 'Read the clue. Work out what it tells you.', predict: 'Read every clue. Think about what will happen next.', main: 'Read it all. Choose the answer that fits every sentence.', words: 'Read the sentence. It helps you work out the word.', recall: 'Think back to the story.', clues: 'Put the clues together.', picture: 'Read it. Make a picture in your mind.' };
function one(title, q, { done: at, of, end, go, missed, extra, story }) {
  return new Promise(done => {
    const order = shuffle([0, 1, 2]), result = el('div', { className: 'result', hidden: true }), row = el('div', { className: 'answers' }); result.setAttribute('role', 'status'); current = { ...q, right: String(q.options[0]) };
    const dots = el('div', { className: 'dots' }, ...Array.from({ length: of }, (_, i) => el('i', { className: i < at ? 'on' : '' })));
    const buttons = order.map(k => { const b = el('button', { onclick: () => choose(k) }); b.append(el('span', { textContent: q.options[k] })); b.k = k; return b; }); row.append(...buttons);
    const choose = k => {
      const ok = k === 0, hint = !ok && q.hint && go === 0; note(q.skill, ok ? 'done' : 'wrong', { lv: q.level, go, back: !!q.back, clue: q.clue, ask: q.ask, right: q.options[0], said: q.options[k], ...seen() }); learned(q, ok, go); const praise = hooks.answered(ok && go === 0); play(ok ? 'good' : 'no'); row.inert = true;
      for (const b of buttons) b.classList.add(b.k === 0 && !hint ? 'right' : b.k === k ? 'wrong' : 'rest'); if (ok) dots.children[at].className = 'on';
      const more = el('button', { className: 'main', textContent: ok ? (at + 1 < of ? 'Next' : end) : story ? 'Try again' : 'Try another one', disabled: !ok, onclick: () => { play('tap'); done(ok); } });
      result.className = 'result ' + (ok ? 'yes' : 'no'); result.replaceChildren(el('b', { textContent: ok ? 'Correct!' : 'Not this time.' }), el('span', { textContent: (hint ? q.hint : q.why).replace(/[^.!?]$/, '$&.') }), more, praise || !ok ? el('p', { textContent: ok ? praise : story ? (extra ? 'Try it again. Then answer one more.' : 'Read it again slowly.') : 'Now get 2 right in a row.' }) : ''); result.hidden = false; result.scrollIntoView({ block: 'nearest' });
      // After a mistake there is a moment to look at the right answer.
      if (!ok) setTimeout(() => more.disabled = false, 2500);
    };
    // After a mistake, the answers wait until there has been time to read the next question.
    const pause = missed ? Math.min(5000, 1000 + 180 * name(q).split(' ').length) : 0, seen = watch(pause / 1000);
    if (missed) { row.inert = true; row.classList.add('wait'); setTimeout(() => { row.inert = false; row.classList.remove('wait'); }, pause); }
    const p = open(el('div', { className: 'top' }, el('b', { textContent: title }), dots, q.back ? el('em', { textContent: 'This one is back!' }) : '', el('button', { textContent: 'Read to me', onclick: () => speak([DO[q.skill], q.clue, q.ask.replace('×', 'times').replace('÷', 'divided by').replace('−', 'minus').replace('? =', 'what equals').replace('= ?', 'equals what?').replace(', ?', ', what number')].filter(Boolean).join(' ')) })),
      el('p', { className: 'do', textContent: DO[q.skill] || 'Work it out. Then tap the answer.' }), q.clue ? storyText({ text: [q.clue] }) : null, ...Object.entries(q.pic || {}).map(([k, v]) => el('div', { className: 'pic', innerHTML: PICS[k](v) })), el('p', { className: 'ask' }, ...(DO[q.skill] ? words(q.ask) : [q.ask])), row, result);
    p.classList.add('quiz'); world.inset = [0, 0];
  });
}

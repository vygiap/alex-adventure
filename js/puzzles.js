// Quick questions: one short question, three big answers, and a clear right or wrong. There is no way to skip them.
import { el, open, close, play, speak, storyText, words, world } from './ui.js';
import { note, save, state } from './save.js';
import { READING } from './story.js';
import { watch } from './log.js';

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// Two wrong numbers, chosen so that the right one is as often the smallest, the middle or the biggest. If it always sat in one
// place, a player could guess it. The first numbers in the list on each side are used first, and none are below one.
const near = (right, list) => {
  const all = [...new Set(list.filter(n => n > 0 && n !== right))], low = all.filter(n => n < right), high = all.filter(n => n > right), k = pick([0, 1, 2].filter(k => k <= low.length && 2 - k <= high.length));
  return [...low.slice(0, k), ...high.slice(0, 2 - k)];
};
// The same for decimals, which are kept as text.
const nearText = (right, list) => near(+right, list.map(Number)).map(n => list.find(t => +t === n));
const bar = (n, d) => `<span class="bar" aria-hidden="true">${Array.from({ length: d }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;

const money = c => c % 100 ? `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}` : `$${c / 100}`, clock = m => `${Math.floor(m / 60 + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')}`;
const WHO = ['Ana', 'Sam', 'Tilly', 'Wren'];
// Pictures that go with a question: a bar cut into parts, a clock, a graph or a floor of tiles. Only numbers and names are kept with the question.
const PICS = {
  bar: ([n, d]) => bar(n, d),
  clock: ([h, m]) => { const at = (deg, r) => `${60 + Math.sin(deg * Math.PI / 180) * r},${60 - Math.cos(deg * Math.PI / 180) * r}`, line = (deg, r, w, c) => `<path d="M60,60L${at(deg, r)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; return `<svg class="clock" viewBox="0 0 120 120" role="img" aria-label="A clock"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#17303a" stroke-width="5"/>${Array.from({ length: 60 }, (_, i) => `<path d="M${at(i * 6, i % 5 ? 51 : 49)}L${at(i * 6, 53)}" stroke="#17303a" stroke-width="${i % 5 ? .8 : 2}"/>`).join('')}${Array.from({ length: 12 }, (_, i) => { const [x, y] = at((i + 1) * 30, 41).split(','); return `<text x="${x}" y="${+y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#17303a">${i + 1}</text>`; }).join('')}${line(h % 12 * 30 + m / 2, 22, 6, '#d9480f')}${line(m * 6, 34, 4, '#17303a')}<circle cx="60" cy="60" r="4" fill="#17303a"/></svg>`; },
  graph: ({ rows, each }) => `<div class="graph">${rows.map(([name, n]) => `<b>${name}</b><span aria-label="${n} squares">${'<i></i>'.repeat(n)}</span>`).join('')}</div>${each > 1 ? `<p class="key"><i></i> = ${each} shells</p>` : ''}`,
  hundred: n => `<div class="grid hundred" role="img" aria-label="${n} of 100 parts are coloured">${Array.from({ length: 100 }, (_, i) => `<i${i < n ? '' : ' class="off"'}></i>`).join('')}</div>`,
  grid: ([wide, high]) => `<div class="grid" style="grid-template-columns:repeat(${wide},1fr);width:${wide * 26}px" role="img" aria-label="${high} rows with ${wide} tiles in each row">${'<i></i>'.repeat(wide * high)}</div>`
};

// Fractions of the same size: [the fraction in the question, the fractions that match it].
const SAME = [[[1, 2], [[2, 4], [3, 6], [4, 8], [5, 10]]], [[1, 4], [[2, 8]]], [[3, 4], [[6, 8]]], [[1, 3], [[2, 6]]], [[2, 3], [[4, 6]]], [[1, 5], [[2, 10]]], [[2, 5], [[4, 10]]]];
const COLOURS = ['red', 'blue', 'green', 'yellow'], cap = t => t[0].toUpperCase() + t.slice(1);

// Each maker returns { ask, options: [right, wrong, wrong], why } for a level from 1 to 4. Clue, pic and pics are optional.
// Levels 1 and 2 are Year 3 work. Levels 3 and 4 stretch into Year 4. Wrong answers are ones a real mistake would give.
const MAKE = {
  table(level) {
    const a = pick([[3, 4, 5], [3, 4, 5, 10], [6, 8], [7, 9]][level - 1]), b = int(level < 2 ? 2 : 3, 10), n = a * b;
    if (level % 2 === 0 && Math.random() < .4) return { ask: `${a} × ? = ${n}`, options: [b, ...near(b, shuffle([b + 1, b - 1, b + 2, b - 2]))], why: `${a} × ${b} = ${n}` };
    // Numbers that are not in the 5 or 10 times table would be too easy to rule out.
    return { ask: `${a} × ${b} = ?`, options: [n, ...near(n, [...shuffle([n + a, n - a, ...(a % 5 ? [n + 2, n - 2] : [])]), n + 2 * a, n - 2 * a])], why: `${a} × ${b} = ${n}` };
  },
  word(level) {
    const a = pick([[3, 4, 5], [3, 4, 5, 10], [3, 4, 5], [6, 7, 8]][level - 1]), b = pick([2, 3, 4, 5, 6, 7, 8, 9].filter(n => n !== a)), n = a * b;
    if (level > 2) { // Two steps.
      const c = int(2, a - 1), more = Math.random() < .5, r = more ? n + c : n - c;
      return { clue: `Moss packs ${b} bags. He puts ${a} apples in each bag. Then he ${more ? 'finds' : 'eats'} ${c}${more ? ' more' : ''} apples.`, ask: 'How many apples are there now?', options: [r, ...near(r, [n, more ? n - c : n + c, r + a, r - a, r + 1, r - 1])], why: `${b} × ${a} = ${n}, then ${n} ${more ? '+' : '−'} ${c} = ${r}` };
    }
    if (Math.random() < .5) return { clue: `There are ${b} tents. ${a} scouts sleep in each tent.`, ask: 'How many scouts are there altogether?', options: [n, ...near(n, [a + b, n + a, n - a, n + b])], why: `${b} × ${a} = ${n}` };
    return { clue: `${a} scouts share ${n} marshmallows equally.`, ask: 'How many does each scout get?', options: [b, ...near(b, [n - a, b + 1, b - 1, b + 2, b - 2])], why: `${n} ÷ ${a} = ${b}` };
  },
  divide(level) {
    const a = pick([[3, 4, 5], [3, 4, 5, 10], [6, 8], [7, 9]][level - 1]), b = int(level < 2 ? 2 : 3, 10), n = a * b;
    return { ask: `${n} ÷ ${a} = ?`, options: [b, ...near(b, shuffle([b + 1, b - 1, b + 2, b - 2]))], why: `${a} × ${b} = ${n}, so ${n} ÷ ${a} = ${b}` };
  },
  addsub(level) {
    const add = Math.random() < .5;
    if (level === 4) { const all = int(4, 9) * 100, x = int(11, all / 10 - 11) * 10, r = all - x; return { ask: `${x} + ? = ${all}`, options: [r, ...near(r, shuffle([r + 100, r - 100, r + 10, r - 10]))], why: `${x} + ${r} = ${all}` }; }
    const [x, y] = level < 2 ? [int(34, 69), int(12, 29)] : level < 3 ? [int(130, 480), int(25, 89)] : [int(420, 780), int(135, 215)], r = add ? x + y : x - y;
    return { ask: `${x} ${add ? '+' : '−'} ${y} = ?`, options: [r, ...near(r, shuffle([r + 10, r - 10, r + 1, r - 1, ...(level > 2 ? [r + 100, r - 100] : [])]))], why: `${x} ${add ? '+' : '−'} ${y} = ${r}` };
  },
  // Place value and rounding.
  number(level) {
    if (level === 1) { const [a, b, c] = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), l = [[a, b, c], [b, a, c], [c, b, a]].map(d => +d.join('')), big = Math.random() < .5; l.sort((p, q) => big ? q - p : p - q); return { ask: `Which number is the ${big ? 'biggest' : 'smallest'}?`, options: l, why: `Look at the hundreds first. ${l[0]} has the ${big ? 'most' : 'fewest'} hundreds` }; }
    if (level === 2) { const d = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), i = int(0, 2), v = d[i] * [1000, 100, 10][i]; return { ask: `In ${d.join('')}, what is the ${d[i]} worth?`, options: [v, ...shuffle([d[i] * 1000, d[i] * 100, d[i] * 10, d[i]].filter(n => n !== v)).slice(0, 2)], why: `The ${d[i]} is in the ${['thousands', 'hundreds', 'tens'][i]} place, so it is worth ${v}` }; }
    if (level === 3) { const h = int(2, 8), t = pick([1, 2, 3, 4, 6, 7, 8]), n = h * 100 + t * 10 + int(1, 9), down = t < 5, r = (down ? h : h + 1) * 100, s = down ? 100 : -100; return { ask: `Which hundred is ${n} closest to?`, options: [r, r + s, pick([r - s, r + 2 * s])], why: `${n} is ${Math.abs(n - r)} away from ${r}` }; }
    const n = int(12, 98), k = pick([10, 100]), r = n * k; return { ask: `${n} × ${k} = ?`, options: [r, ...near(r, [k === 10 ? n * 100 : n * 10, n + k, n * 1000, r + k])], why: `Times ${k} moves each digit ${k === 10 ? 'one place' : 'two places'} to the left, so ${n} becomes ${r}` };
  },
  // Number patterns: count on, count back, find the missing one, or double.
  pattern(level) {
    if (level === 4 && Math.random() < .5) { const a = pick([2, 3, 4, 5, 6, 10]), l = [a, a * 2, a * 4, a * 8], r = a * 16; return { ask: `${l.join(', ')}, ?`, clue: 'Find the rule. What number comes next?', options: [r, ...near(r, [a * 12, a * 14, r + a * 2, r + a * 8])], why: `Each number is double the one before, and double ${a * 8} is ${r}` }; }
    const s = pick([[3, 4, 5, 10], [3, 4, 5, 10, 20], [6, 7, 8, 9], [25, 50, 100]][level - 1]), back = level > 1 && Math.random() < .5, from = level < 2 ? s * int(1, 4) : level < 4 ? int(2, 20) : s * int(3, 9), l = Array.from({ length: 5 }, (_, i) => from + (back ? 4 - i : i) * s), i = level === 3 ? int(1, 3) : 4, r = l[i];
    return { clue: `Find the rule. ${level === 3 ? 'What number is missing?' : 'What number comes next?'}`, ask: l.map((n, j) => j === i ? '?' : n).join(', '), options: [r, ...near(r, [...shuffle(s > 9 ? [r + 5, r - 5, r + 10, r - 10] : []), ...shuffle([r + 1, r - 1, r + 2, r - 2])].filter(n => !l.includes(n)))], why: `The rule is ${back ? 'take away' : 'add'} ${s} each time, and ${l[i - 1]} ${back ? '−' : '+'} ${s} = ${r}` };
  },
  // What is likely? A bag of balls, and somebody takes one without looking.
  chance(level) {
    const [a, b, c] = shuffle(COLOURS), who = pick(WHO), balls = (n, t) => `${n} ${t} ball${n > 1 ? 's' : ''}`, bag = l => { const [x, y, z] = shuffle(l); return `A bag has ${balls(...x)}, ${balls(...y)} and ${balls(...z)}.`; }, take = ` ${who} takes one without looking.`;
    if (level < 3) { const [x, y, z] = [int(1, 2), int(3, 4), int(6, 8)], most = level === 1; return { clue: bag([[x, a], [y, b], [z, c]]) + take, ask: `Which colour is ${who} ${most ? 'most' : 'least'} likely to get?`, options: most ? [c, b, a] : [a, b, c], why: `There are ${most ? 'more' : 'fewer'} ${most ? c : a} balls than any other colour` }; }
    if (level === 3) { const n = int(2, 5), m = n + pick([-1, 1, 2]), two = (x, y) => cap(shuffle([x, y]).join(' and ')); return { clue: bag([[n, a], [n, b], [m, c]]) + take, ask: 'Which two colours have the same chance?', options: [two(a, b), two(a, c), two(b, c)], why: `There are ${n} ${a} balls and ${n} ${b} balls` }; }
    const x = int(5, 6), y = int(3, 4), z = int(1, 2), add = x - y + int(1, 3); return { clue: `${bag([[x, a], [y, b], [z, c]])} ${who} puts in ${add} more ${b} balls.`, ask: 'Which colour are you most likely to get now?', options: [b, a, c], why: `${y} + ${add} = ${y + add}, so now there are more ${b} balls than ${a} ones` };
  },
  // Rectangles: how many tiles inside, or how far around.
  shape(level) {
    const a = int(level < 3 ? 2 : 4, level < 3 ? 5 : 7), b = a + int(1, 4), round = level % 2 === 0, r = round ? 2 * (a + b) : a * b, pic = level < 3 ? { pic: { grid: [b, a] } } : {}, what = `A cave floor is ${b} metres long and ${a} metres wide.`;
    if (round) return { ...pic, clue: `${what}${level < 3 ? ' Each tile is 1 metre wide.' : ''}`, ask: 'How far is it all the way around the edge?', options: [r, ...near(r, [a + b, a * b, 2 * b + a, r + 2, r + 4])].map(n => `${n} metres`), why: `${b} + ${a} + ${b} + ${a} = ${r}` };
    return { ...pic, clue: level < 3 ? `The cave floor has ${a} rows of tiles. Each row has ${b} tiles.` : `${what} Each tile covers 1 square metre.`, ask: 'How many tiles cover the whole floor?', options: [r, ...near(r, [2 * (a + b), r + a, r - b, r + b, a + b])], why: `${a} rows of ${b} is ${a} × ${b} = ${r}` };
  },
  // Tenths and hundredths. The easy levels have a picture.
  decimal(level) {
    if (level === 1) { const t = int(2, 9), r = `0.${t}`; return { pic: { bar: [t, 10] }, clue: `The bar has 10 equal parts. ${t} parts are coloured.`, ask: 'Which number shows the coloured part?', options: [r, ...nearText(r, [`${t}.0`, `0.${t === 5 ? 4 : 10 - t}`, `0.0${t}`, `1.${t}`])], why: `${t} tenths is written 0.${t}` }; }
    const a = int(2, 8), t = int(3, 8), hot = Math.random() < .5, h = int(1, 9), r = `${a}.${t}`;
    if (level === 2) { const l = shuffle([t, t - 1, t - 2]).map(n => `${a}.${n}`).sort((p, q) => hot ? q - p : p - q); return { ask: `Which number is the ${hot ? 'biggest' : 'smallest'}?`, options: l, why: `They all have ${a} ones, and ${l[0]} has the ${hot ? 'most' : 'fewest'} tenths` }; }
    if (level === 3 && hot) return { clue: `A rock is ${a} metres and ${t} tenths of a metre wide.`, ask: 'How do we write that number?', options: [r, ...nearText(r, [`${a}.0${t}`, `${a}${t}.0`, ...(t === a ? [] : [`${t}.${a}`]), `${a}.${t - 1}`, `${a + 1}.${t}`])], why: `${t} tenths goes straight after the point, so it is ${r}` };
    // A square cut into 100 parts. Numbers below ten need a zero.
    if (level === 3) { const n = Math.random() < .5 ? h : int(1, 9) * 10 + int(1, 9), x = `0.${String(n).padStart(2, '0')}`; return { pic: { hundred: n }, clue: `The square has 100 equal parts. ${n} ${n > 1 ? 'parts are' : 'part is'} coloured.`, ask: 'Which number shows the coloured part?', options: [x, ...(n < 10 ? [`0.${n}`, `${n}.0`] : [`${n}.0`, `0.0${Math.floor(n / 10)}`])], why: `${n} hundredth${n > 1 ? 's' : ''} is written ${x}` }; }
    const w = `${a}.${t - 1}${h}`, z = `${a}.0${h}`; return { ask: `Which number is the ${hot ? 'biggest' : 'smallest'}?`, options: hot ? [r, w, z] : [z, w, r], why: hot ? `${r} has the most tenths, even though ${w} is longer` : `${z} has no tenths` };
  },
  fraction(level) {
    const kind = Math.random() < .5, t = f => f.join('/');
    if (level === 1) { const d = pick([3, 4, 5, 6, 8]), n = int(1, d - 1); return { pic: { bar: [n, d] }, ask: 'What fraction of the bar is coloured?', options: [`${n}/${d}`, `${n}/${d + 1}`, 2 * n === d ? `${n}/${d + 2}` : `${d - n}/${d}`], why: `The bar has ${d} equal parts, and ${n} ${n > 1 ? 'are' : 'is'} coloured` }; }
    if (level === 2 && kind) { const d = pick([2, 3, 4, 5]), r = int(2, 6), n = d * r; return { clue: `Moss has ${n} berries. He eats 1/${d} of them.`, ask: 'How many berries does he eat?', options: [r, ...near(r, [n - r, n - d, r - 1, r + 1, r - 2, r + 2])], why: `${n} shared into ${d} equal parts is ${r} in each part` }; }
    if (level === 4 && kind) { // Fractions and decimals.
      const n = int(1, 9), m = int(1, 9) * 10 + int(1, 9), [f, d, wrong, why] = pick([[`${n}/10`, `0.${n}`, [`${n}.10`, `0.0${n}`], `${n}/10 is ${n} tenths, and we write that 0.${n}`], [`${m}/100`, `0.${m}`, [`${m}.100`, `0.0${m}`], `${m}/100 is ${m} hundredths, and we write that 0.${m}`], ['1/2', '0.5', ['1.2', '0.2'], '1/2 is the same as 5/10, and we write that 0.5'], ['1/4', '0.25', ['1.4', '0.4'], '1/4 is the same as 25/100, and we write that 0.25'], ['3/4', '0.75', ['3.4', '0.34'], '3/4 is the same as 75/100, and we write that 0.75']]);
      return { ask: `Which is the same as ${f}?`, options: [d, ...wrong], why };
    }
    const [q, l] = pick(level < 3 ? SAME.slice(0, 4) : SAME), r = pick(l), [n, d] = r, others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => k < d && k !== n && Math.abs(k - n) < 3)).map(k => [k, d]), w = level < 4 ? others.slice(0, 2) : [[q[0] + 1, q[1] + 1], others[0]];
    return { ...(level < 4 ? { pic: { bar: q } } : {}), ...(level < 3 ? { pics: [r, ...w] } : {}), clue: level < 3 ? 'Look at how much of each bar is coloured.' : '', ask: `Which fraction is the same size as ${t(q)}?`, options: [r, ...w].map(t), why: level < 4 ? `${t(q)} and ${t(r)} fill the same space` : `${q[0]} × ${n / q[0]} = ${n} and ${q[1]} × ${n / q[0]} = ${d}` };
  },
  time(level) {
    if (level < 3) { const h = int(1, 12), m = level < 2 ? pick([0, 15, 30, 45]) : pick([5, 10, 20, 25, 35, 40, 50, 55]), at = h * 60 + m, swap = m / 5 === h || !m ? clock(at + 60) : `${m / 5}:${String(h % 12 * 5).padStart(2, '0')}`, other = pick([at + 30, at + 60, at - 60].map(clock).filter(c => c !== swap)); return { pic: { clock: [h, m] }, clue: 'The short hand shows the hour. The long hand shows the minutes.', ask: 'What time is it?', options: [clock(at), swap, other], why: m ? `The long hand shows ${m} minutes, so it is ${clock(at)}` : `The long hand points straight up, so it is ${h} o'clock` }; }
    const len = level < 4 ? pick([20, 25, 30, 35]) : pick([40, 45, 50, 75]), at = int(1, 9) * 60 + (level < 4 ? pick([5, 10, 15, 20]) : pick([30, 35, 40, 50])), end = at + len;
    if (level === 4 && Math.random() < .5) return { clue: `A walk starts at ${clock(at)}. It ends at ${clock(end)}.`, ask: 'How long is the walk?', options: [len, ...near(len, [len + 10, len - 10, len + 20, len - 20])].map(n => `${n} minutes`), why: `From ${clock(at)} to ${clock(end)} is ${len} minutes` };
    return { clue: `A walk starts at ${clock(at)}. It takes ${len} minutes.`, ask: 'What time does the walk end?', options: [end, ...near(end, [end + 10, end - 10, end + 20, end - 20])].map(clock), why: `${len} minutes after ${clock(at)} is ${clock(end)}` };
  },
  money(level) {
    if (level === 1) { const note = pick([10, 20]), x = note === 10 ? int(2, 8) : int(11, 17), r = note - x; return { clue: `A hat costs $${x}. Sam pays with a $${note} note.`, ask: 'How much change does Sam get?', options: [r, ...near(r, shuffle([r + 1, r - 1, r + 2, r - 2, note + x]))].map(n => `$${n}`), why: `$${note} − $${x} = $${r}` }; }
    if (level === 2) { const n = int(3, 5), x = int(3, 9), r = n * x; return { clue: `One torch costs $${x}. Ana buys ${n} torches.`, ask: 'How much does Ana pay?', options: [r, ...near(r, [n + x, r + x, r - x, r + n])].map(v => `$${v}`), why: `${n} × $${x} = $${r}` }; }
    if (level === 3) { const x = int(2, 5) * 100 + pick([10, 20, 30, 40]), y = int(1, 4) * 100 + pick([10, 20, 30, 50]), r = x + y; return { clue: `A pie costs ${money(x)}. A drink costs ${money(y)}.`, ask: 'How much do they cost together?', options: [r, ...near(r, shuffle([r + 100, r - 100, r + 10, r - 10]))].map(money), why: `${money(x)} + ${money(y)} = ${money(r)}` }; }
    const x = int(1, 4) * 100 + pick([20, 30, 40, 50]), r = 1000 - 2 * x; return { clue: `One map costs ${money(x)}. Tilly buys 2 maps and pays with a $10 note.`, ask: 'How much change does Tilly get?', options: [r, ...near(r, [1000 - x, 2 * x, r - 10, r + 100])].map(money), why: `Two maps cost ${money(2 * x)}, and $10 − ${money(2 * x)} = ${money(r)}` };
  },
  measure(level) {
    if (level === 1) { const n = int(2, 9), r = n * 100; return { clue: '1 metre is the same as 100 centimetres.', ask: `How many centimetres are in ${n} metres?`, options: [r, ...near(r, [n * 10, n + 100, n * 1000, r + 100])], why: `${n} × 100 = ${r}` }; }
    if (level === 2) { const x = int(6, 9) * 10 + 5, y = int(2, 4) * 10, r = x - y; return { clue: `A rope is ${x} centimetres long. Hazel cuts off ${y} centimetres.`, ask: 'How long is the rope now?', options: [r, ...near(r, [r + 10, r - 10, x + y, r - 5])].map(n => `${n} cm`), why: `${x} − ${y} = ${r}` }; }
    if (level === 3) { const n = int(1, 6), k = pick([['kilometre', 'metres'], ['kilogram', 'grams']]), r = n * 1000 + 500; return { clue: `1 ${k[0]} is the same as 1000 ${k[1]}.`, ask: `How many ${k[1]} are in ${n} and a half ${k[0]}s?`, options: [r, ...near(r, [n * 1000 + 50, n * 100 + 50, r + 1000, r + 500])], why: `${n} ${k[0]}${n > 1 ? 's' : ''} is ${n * 1000}, and half is 500 more` }; }
    const m = int(2, 7), c = int(2, 9), r = m * 100 + c; return { clue: `A log is ${m} metres and ${c} centimetres long.`, ask: 'How many centimetres is that?', options: [r, ...near(r, [m * 10 + c, m + c, m * 100 + c * 10, m * 1000 + c])], why: `${m} metres is ${m * 100} centimetres, and ${m * 100} + ${c} = ${r}` };
  },
  graph(level) {
    const names = shuffle(WHO).slice(0, 3), v = shuffle(level < 2 ? [3, 4, 5, 6, 7, 8] : [2, 3, 5, 6, 8, 9]).slice(0, 3), each = level < 3 ? 1 : level < 4 ? 2 : 5, i = v.indexOf(Math.max(...v)), j = v.indexOf(Math.min(...v)), k = int(0, 2);
    const pic = { graph: { rows: names.map((n, q) => [n, v[q]]), each } }, clue = each > 1 ? `The graph shows shells. Each square means ${each} shells.` : 'The graph shows shells. Each square means 1 shell.';
    if (level === 1 || level === 3) { const r = v[k] * each; return { pic, clue, ask: `How many shells did ${names[k]} find?`, options: [r, ...near(r, level < 2 ? shuffle([r + 1, r - 1, r + 2, r - 2]) : [v[k], r + each, r - each, r + 2 * each])], why: each > 1 ? `${v[k]} squares × ${each} = ${r}` : `There are ${r} squares next to ${names[k]}` }; }
    const r = (v[i] - v[j]) * each; return { pic, clue, ask: `How many more shells did ${names[i]} find than ${names[j]}?`, options: [r, ...near(r, [v[i] * each, (v[i] + v[j]) * each, r - each, v[j] * each, r - 2 * each])], why: `${v[i] * each} − ${v[j] * each} = ${r}` };
  }
};
// Every maths topic comes round before one repeats. Fractions and tenths come round more often.
const MATHS = [...Object.keys(MAKE), 'fraction', 'decimal'];
function topicFrom(bag) { if (!bag.length) bag.push(...shuffle(MATHS)); return bag.pop(); }
const used = new Set();
function reading(level) {
  const all = READING.filter(q => q.level === level); let left = all.filter(q => !used.has(q)); if (!left.length) { all.forEach(q => used.delete(q)); left = all; }
  const q = pick(left); used.add(q); return q;
}

// --- learning from the answers ----------------------------------------------------
// Maths and reading each have a level. Two right in a row moves it up, and two wrong in a row moves it down.
// Whatever the level, 7 questions in every 10 are Year 3 work (1 or 2) and 3 are a stretch (3 or 4). A player who is finding it hard, at level 1, gets no stretch.
export const LEVELS = { maths: 4, read: 4 };
export const STRETCH = [2, 5, 8];
const learn = () => state.learn, track = topic => topic === 'read' ? 'read' : 'maths', now = t => learn().levels[t] || 2;
export const levelOf = topic => Math.min(2, now(track(topic)));
export function draw(topic) {
  const t = track(topic), l = learn(), n = (l.turns ??= {})[t] = ((l.turns[t] ?? -1) + 1) % 10, at = now(t);
  if (at > 1 && STRETCH.includes(n)) return at < 4 ? 3 : 4;
  return t === 'read' && at > 1 ? pick([1, 2]) : levelOf(topic);
}
const name = q => `${q.clue || ''}|${q.ask}`;
export const create = (topic, level) => ({ ...(topic === 'read' ? reading(level) : { skill: topic, level, ...MAKE[topic](level) }), topic });
// Missed questions wait in a list. One comes back at each later gate, until it is right the first time.
function next(topic, skip) {
  const old = !skip.size && learn().again.find(q => track(q.topic) === track(topic)); if (old) return { ...old, back: true };
  if (topic === 'maths') topic = topicFrom(learn().bag ??= []);
  const level = draw(topic); for (let i = 0; ; i++) { const q = create(topic, level); if (!skip.has(name(q)) || i > 20) return q; }
}
export function learned(q, ok, go) {
  if (!q.topic) return; const l = learn(), t = track(q.topic), at = l.again.findIndex(o => name(o) === name(q));
  if (ok && go === 0 && at >= 0) l.again.splice(at, 1);
  if (!ok && at < 0 && !q.once) { const { back, ...keep } = q; l.again.push(keep); if (l.again.length > 8) l.again.shift(); }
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
      missed = true; if (story) { if (extra) { list.splice(i + 1, 0, track(q.skill === 'decimal' ? 'maths' : 'read')); of++; } }
      else { done -= got; got = 0; if (extra) { need = 2; of++; } }
    }
  }
  current = null; close();
}
// What to do, in one line, for each kind of question.
const DO = { infer: 'Read the clue. Work out what it tells you.', predict: 'Read it. Think about what comes next.', main: 'Read it all. Choose the answer that fits every sentence.', words: 'Read the sentence. It helps you work out the word.', recall: 'Think back to the story.', clues: 'Put the clues together.', picture: 'Read it. Make a picture in your mind.' };
function one(title, q, { done: at, of, end, go, missed, extra, story }) {
  return new Promise(done => {
    const order = shuffle([0, 1, 2]), result = el('div', { className: 'result', hidden: true }), row = el('div', { className: 'answers' }); result.setAttribute('role', 'status'); current = { ...q, right: String(q.options[0]) };
    const dots = el('div', { className: 'dots' }, ...Array.from({ length: of }, (_, i) => el('i', { className: i < at ? 'on' : '' })));
    const buttons = order.map(k => { const b = el('button', { onclick: () => choose(k) }); if (q.pics) b.innerHTML = bar(...q.pics[k]); b.append(el('span', { textContent: q.options[k] })); b.k = k; return b; }); row.append(...buttons);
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

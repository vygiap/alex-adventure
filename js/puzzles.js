// Every puzzle opens in the panel and resolves once it is solved.
import { el, open, sayBox, hintButton, play, storyText, page } from './ui.js';
import { note, state, save } from './save.js';
import { PAGES, HUT, ORDER, GUESS } from './story.js';

const dots = (groups, n) => Array.from({ length: groups }, () => `<span class="dots">${'<i></i>'.repeat(n)}</span>`).join('');
const main = (t, f) => el('button', { className: 'main', textContent: t, onclick: f });
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export let openNotes = () => {}; export const setNotes = f => { openNotes = f; };
const notesBtn = () => el('button', { textContent: 'Notebook', onclick: () => openNotes() });

function stepper(label, get, set) {
  const o = el('output', { textContent: get() });
  const b = (t, d, name) => { const x = el('button', { textContent: t, onclick: () => { set(d); o.textContent = get(); play('place'); } }); x.setAttribute('aria-label', name + ' ' + label); return x; };
  return el('div', { className: 'stepper' }, label, b('−', -1, 'Less'), o, b('+', 1, 'More'));
}
// Shared frame: title, question, the thing to build, feedback, hints and a check button.
function frame({ skill, title, ask, body, hints, check, action, extra }) {
  return new Promise(done => {
    const say = sayBox(), [hb, hbox] = hintButton(hints, () => note(skill, 'hints'));
    const go = main(action, () => {
      const [ok, msg] = check(); say.say(msg, ok);
      if (!ok) return note(skill, 'wrong');
      note(skill, 'done'); hb.disabled = true; body.inert = true; go.textContent = 'Carry on'; go.onclick = () => { play('tap'); done(); };
    });
    open(el('h2', { textContent: title }), el('p', { className: 'ask', textContent: ask }), body, say, hbox, el('div', { className: 'row' }, hb, extra, go));
  });
}

const TENT = '<svg viewBox="0 0 60 44"><path d="M30 2 58 42H2z" fill="#d9480f"/><path d="M30 14 40 42H20z" fill="#5c2a12"/></svg>';
export function pegs() {
  let n = 0, tried = false; const scene = el('div', { className: 'scene' });
  const draw = () => { scene.innerHTML = tried ? Array.from({ length: 7 }, (_, i) => { const got = Math.max(0, Math.min(4, n * 10 - i * 4)); return `<div class="tent ${got < 4 ? 'flop' : ''}">${TENT}${got} pegs</div>`; }).join('')
    : n ? `<div class="bundle">${'<i></i>'.repeat(10)}</div>`.repeat(n) : 'The cart is empty.'; };
  draw();
  return frame({ skill: 'pegs', title: 'Pegs for the tents', action: 'Hand out pegs',
    ask: 'You have 7 tents. Each tent needs 4 pegs. Pegs come in bundles of 10. How many bundles will you put on the cart? Take only as many as you need.',
    body: el('div', {}, scene, stepper('Bundles', () => n, d => { n = Math.max(0, Math.min(8, n + d)); tried = false; draw(); })),
    check: () => { tried = true; draw(); const p = n * 10;
      if (p < 28) return [false, `${p} pegs. Some of the tents flopped over! Look at how many pegs each one got.`];
      if (n > 3) return [false, 'All the tents are up, but you carried at least one whole bundle that nobody used. Could you take fewer?'];
      return [true, 'All 7 tents are standing! You used 28 pegs and have 2 spare. I may have sat on one of them.']; },
    hints: ['<p>Start with the pegs. How many do all 7 tents need together?</p>', `<p>Here are the pegs for 7 tents:</p>${dots(7, 4)}`,
      '<p>A different one: 6 tents with 3 pegs each need 6 × 3 = 18 pegs. One bundle is 10, which is not enough. Two bundles are 20, so take 2 and have 2 spare.</p>'] });
}

export function benches() {
  let n = 0; const scene = el('div', { className: 'scene' });
  const draw = () => { scene.innerHTML = n ? `<div class="bench">${'<i></i>'.repeat(5)}</div>`.repeat(n) : 'No benches yet.'; }; draw();
  return frame({ skill: 'benches', title: 'Benches by the fire', action: 'Call the scouts',
    ask: 'Seat all 40 scouts, with 5 on every bench. How many benches do you need?',
    body: el('div', {}, scene, stepper('Benches', () => n, d => { n = Math.max(0, Math.min(12, n + d)); draw(); })),
    check: () => n * 5 < 40 ? [false, `${n} benches hold ${n * 5} scouts. That leaves ${40 - n * 5} on the damp grass.`]
      : n > 8 ? [false, 'Everybody has a seat, but there are empty benches in the way. Can you roll some back?']
      : [true, 'Eight benches, five on each, and nobody has a soggy bottom.'],
    hints: ['<p>Count in 5s until you reach 40. How many 5s did you count?</p>', `<p>Two benches hold 10 scouts:</p>${dots(2, 5)}<p>How many lots of 10 are in 40?</p>`,
      '<p>A different one: 30 scouts sit 5 to a bench. 5 × 6 = 30, so they need 6 benches.</p>'] });
}

export function logs() {
  let r = 1, c = 1; const pile = el('div', { className: 'stack' }), scene = el('div', { className: 'scene' }, pile);
  const draw = () => { pile.style.gridTemplateColumns = `repeat(${c},auto)`; pile.innerHTML = '<i></i>'.repeat(r * c); }; draw();
  return frame({ skill: 'logs', title: 'Stack the firewood', action: 'Test the stack',
    ask: 'Use all 24 logs. Make every row the same length, and stack no more than 5 rows high. There is more than one way to do it.',
    body: el('div', {}, scene, stepper('Rows high', () => r, d => { r = Math.max(1, Math.min(8, r + d)); draw(); }), stepper('Logs in a row', () => c, d => { c = Math.max(1, Math.min(12, c + d)); draw(); })),
    check: () => { const n = r * c;
      if (n < 24) return [false, `${r} rows of ${c} uses ${n} logs. There are still ${24 - n} on the ground.`];
      if (n > 24) return [false, `${r} rows of ${c} needs ${n} logs. We only have 24.`];
      if (r > 5) return [false, `That does use 24 logs, but it is ${r} rows high. Wobble, wobble, CRASH! Try a lower stack.`];
      return [true, `${r} rows of ${c} makes 24. ${r === 1 ? 'That is a very long, very flat stack, but it counts!' : 'Neat and steady!'}`]; },
    hints: ['<p>You need two numbers that multiply to make 24. One of them must be 5 or less.</p>', `<p>Here are 3 rows. Each row needs to get longer:</p><div>${dots(1, 5)}</div><div>${dots(1, 5)}</div><div>${dots(1, 5)}</div>`,
      '<p>A different one: 18 logs could be 3 rows of 6, because 3 × 6 = 18. They could also be 2 rows of 9.</p>'] });
}

// Pick-one questions about a page that stays in view.
function choose(skill, title, q, pageId) {
  return new Promise(done => {
    const say = sayBox(), box = el('div', { className: 'choices' });
    q.options.forEach((t, i) => box.append(el('button', { textContent: t, onclick: e => {
      if (i !== q.answer) { note(skill, 'wrong'); e.target.disabled = true; return say.say(q.wrong); }
      note(skill, 'done'); play('good'); done(); } })));
    open(el('h2', { textContent: title }), storyText(PAGES[pageId]), el('p', { className: 'ask', textContent: q.ask }), box, say);
  });
}
function proof() {
  return new Promise(done => {
    const q = HUT.proof, say = sayBox(), next = main('Carry on', () => { play('tap'); done(); }); next.hidden = true; let found = 0;
    const find = (o, t) => Object.entries(o).find(([k]) => t.startsWith(k))?.[1];
    const text = storyText(PAGES.hut, s => {
      if (found >= 2 || s.classList.contains('yes')) return;
      const good = find(q.good, s.textContent);
      if (good) { s.classList.add('yes'); found++; say.say(good + (found < 2 ? ' Find one more.' : ' Case proved!'), true); if (found === 2) { note('proof', 'done'); next.hidden = false; next.scrollIntoView({ block: 'nearest' }); } }
      else { s.classList.add('no'); note('proof', 'wrong'); say.say(find(q.no, s.textContent) || 'That one does not tell us how many people there were.'); }
    });
    open(el('h2', { textContent: 'Prove it' }), el('p', { className: 'ask', textContent: q.ask }), text, say, el('div', { className: 'row' }, next));
  });
}
export async function hut() {
  await page('hut', PAGES, 'Look for clues');
  await choose('count', 'Clue hunt', HUT.count, 'hut');
  await proof();
  await choose('hook', 'One more clue', HUT.hook, 'hut');
}

// Stepping stones. A fact that is missed comes back later in the crossing.
export function creek() {
  return new Promise(done => {
    const queue = [...shuffle([3, 6, 7, 8, 9, 4]).slice(0, 4).map(k => [4, k]), ...shuffle([4, 6, 7, 8, 9]).slice(0, 4).map(k => [3, k])];
    const ask = el('p', { className: 'ask' }), past = el('div', { className: 'past' }), row = el('div', { className: 'stones' }), say = sayBox();
    const [hb, hbox] = hintButton(['<p>Count up in steps: 4, 8, 12, 16… or 3, 6, 9, 12… Which stone would you land on?</p>',
      `<p>If a number is in the table, it splits into equal groups with none left over. 12 makes 3 groups of 4:</p>${dots(3, 4)}`,
      '<p>Jump from a fact you know. 5 × 4 = 20, so 6 × 4 is one more 4, which is 24.</p>'], () => note('creek', 'hints'));
    const next = () => {
      if (!queue.length) { note('creek', 'done'); play('good'); row.replaceChildren(); ask.textContent = 'You made it across!'; hb.disabled = true;
        const b = main('Step onto the bank', () => { play('tap'); done(); }); row.after(b); b.scrollIntoView({ block: 'nearest' }); return; }
      const [t, k] = queue[0], right = t * k;
      const bad = shuffle([right - 2, right - 1, right + 1, right + 2, right + 5].filter(n => n > 0 && n % t)).slice(0, 2);
      ask.textContent = `Which stone is in the ${t} times table? ${queue.length} to go.`;
      row.replaceChildren(...shuffle([right, ...bad]).map(n => el('button', { textContent: n, onclick: e => {
        if (n === right) { play('place'); past.append(el('span', { textContent: `${k} × ${t} = ${n}` })); say.hidden = true; queue.shift(); next(); }
        else { note('creek', 'wrong'); e.target.classList.add('sunk'); e.target.disabled = true; const lo = Math.floor(n / t);
          say.say(`Splash! ${n} is not in the ${t}s. ${lo} × ${t} = ${lo * t} and ${lo + 1} × ${t} = ${(lo + 1) * t}.`);
          if (!queue.slice(1).some(q => q[0] === t && q[1] === k)) queue.splice(Math.min(3, queue.length), 0, [t, k]); }
      } })));
    };
    open(el('h2', { textContent: 'Cross the creek' }), ask, el('div', { className: 'creek' }, past, row), say, hbox, el('div', { className: 'row' }, hb));
    next();
  });
}

export function lock() {
  const v = [0, 0, 0], want = [4, 7, 2], box = el('div', { className: 'dials' });
  const cols = v.map((_, i) => { const o = el('output', { textContent: 0 }), turn = d => () => { v[i] = (v[i] + d + 10) % 10; o.textContent = v[i]; col.classList.remove('ok'); play('place'); };
    const b = (t, d, name) => { const x = el('button', { textContent: t, onclick: turn(d) }); x.setAttribute('aria-label', `${name} dial ${i + 1}`); return x; };
    const col = el('div', {}, b('▲', 1, 'Raise'), o, b('▼', -1, 'Lower')); box.append(col); return col; });
  return frame({ skill: 'lock', title: 'Open the chest', action: 'Try the lock', extra: notesBtn(),
    ask: 'First: the pegs that hold one tent. Second: the tents you put up today. Last: the mugs on the ranger\'s table.', body: box,
    check: () => { const ok = v.map((n, i) => n === want[i]); cols.forEach((c, i) => c.classList.toggle('ok', ok[i])); const k = ok.filter(Boolean).length;
      return k === 3 ? [true, 'Click, click, CLUNK! It is open!'] : [false, k ? `${k} of the dials clicked. The green ones are right. Check your notebook for the rest.` : 'Not a single click. All three answers are in your notebook.']; },
    hints: ['<p>You have already read or used every one of these numbers. Your notebook keeps every page.</p>', '<p>In the notebook, look at "Jobs I finished" for the tents and pegs, and "The ranger\'s hut" for the mugs.</p>',
      `<p>Look for this sentence in the hut page: "Two mugs sat on the table."</p>`] });
}

export function order() {
  let chosen = []; const items = shuffle(ORDER.map((t, i) => ({ t, i }))), box = el('div', { className: 'cards' });
  if (items.every((x, i) => x.i === i)) items.reverse();
  const draw = () => box.replaceChildren(...items.map(x => { const at = chosen.indexOf(x.i); return el('button', { className: at < 0 ? '' : 'on', onclick: () => { chosen = at < 0 ? [...chosen, x.i] : chosen.slice(0, at); play('tap'); draw(); } }, el('b', { textContent: at < 0 ? '' : at + 1 }), el('span', { textContent: x.t })); }));
  draw();
  return frame({ skill: 'order', title: 'Tell the story', ask: 'Tap what happened first, then next, until all four are in order.', action: 'Check my story', extra: notesBtn(), body: box,
    check: () => { if (chosen.length < 4) return [false, 'Tap all four parts of the story first.'];
      const bad = chosen.findIndex((x, i) => x !== i); if (bad < 0) return [true, 'That is just how it happened. You would make a fine storyteller.'];
      chosen = chosen.slice(0, bad); draw(); return [false, bad ? `The first ${bad === 1 ? 'one is' : bad + ' are'} right. What came after that?` : 'Something else happened before that one. What did you do first at camp?']; },
    hints: ['<p>Think back to when you got off the bus. Was it light or dark?</p>', '<p>Your notebook has the pages in the order you read them.</p>'] });
}
export function guess() {
  return new Promise(done => {
    const box = el('div', { className: 'choices' }, ...GUESS.options.map(t => el('button', { textContent: t, onclick: () => { state.guess = t; save(); play('tap'); done(t); } })));
    open(el('h2', { textContent: 'What do you think?' }), el('p', { className: 'ask', textContent: GUESS.ask }), box, el('div', { className: 'row' }, notesBtn()));
  });
}

// Every puzzle opens in the panel and resolves once it is solved.
import { el, open, sayBox, hintButton, play, storyText, page } from './ui.js';
import { note, state, save } from './save.js';
import { PAGES, HUT, ORDER, GUESS } from './story.js';

const main = (t, f) => el('button', { className: 'main', textContent: t, onclick: f });
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export let openNotes = () => {}; export const setNotes = f => { openNotes = f; };
const notesBtn = () => el('button', { textContent: 'Notebook', onclick: () => openNotes() });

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
  await proof();
  await choose('hook', 'One more clue', HUT.hook, 'hut');
}

export function lock() {
  const v = [0, 0, 0], want = [2, 6, 3], box = el('div', { className: 'dials' });
  const cols = v.map((_, i) => { const o = el('output', { textContent: 0 }), turn = d => () => { v[i] = (v[i] + d + 10) % 10; o.textContent = v[i]; col.classList.remove('ok'); play('place'); };
    const b = (t, d, name) => { const x = el('button', { textContent: t, onclick: turn(d) }); x.setAttribute('aria-label', `${name} dial ${i + 1}`); return x; };
    const col = el('div', {}, b('▲', 1, 'Raise'), o, b('▼', -1, 'Lower')); box.append(col); return col; });
  return frame({ skill: 'lock', title: 'Open the chest', action: 'Try the lock', extra: notesBtn(),
    ask: 'First: the mugs on the ranger\'s table. Second: the embers in the beacon. Last: the times the whistle blew.', body: box,
    check: () => { const ok = v.map((n, i) => n === want[i]); cols.forEach((c, i) => c.classList.toggle('ok', ok[i])); const k = ok.filter(Boolean).length;
      return k === 3 ? [true, 'Click, click, CLUNK! It is open!'] : [false, k ? `${k} of the dials clicked. The green ones are right. Check your notebook for the rest.` : 'Not a single click. All three answers are in your notebook.']; },
    hints: ['<p>You have already read every one of these numbers. Your notebook keeps the important pages.</p>', '<p>In the notebook, look at "The ranger\'s hut" for the mugs, and "What we know about the beacon" for the other two.</p>',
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
      chosen = chosen.slice(0, bad); draw(); return [false, bad ? `The first ${bad === 1 ? 'one is' : bad + ' are'} right. What came after that?` : 'Something else happened before that one. What did you do before supper?']; },
    hints: ['<p>Which of these happened while it was still light?</p>', '<p>Your notebook has the pages in the order you read them.</p>'] });
}
export function guess() {
  return new Promise(done => {
    const box = el('div', { className: 'choices' }, ...GUESS.options.map(t => el('button', { textContent: t, onclick: () => { state.guess = t; save(); play('tap'); done(t); } })));
    open(el('h2', { textContent: 'What do you think?' }), el('p', { className: 'ask', textContent: GUESS.ask }), box, el('div', { className: 'row' }, notesBtn()));
  });
}

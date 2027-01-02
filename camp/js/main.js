// Defend the Camp: what happens in each raid, the panels and the buttons.
import { Camp, WAY, MID, PILE, SCOUTS, DRUM, THROWER, ground } from './scene.js';
import { Giant, ROWS } from './giant.js';
import { PATHS, GANGS, TRICKS, MISSED, WHERE, FIRST, GIFTS, SECRETS, SORRY, SCARVES, highSum, wallSum, trickSum, nextRound, another, weakRow } from './raids.js';
import { ICONS } from './icons.js';
import { Player, Controls } from '../../js/player.js';
import { $, el, open as openPanel, close as closePanel, speak, play, toast, storyText, words, hideWord, hush, useWorld, music, wakeSound, setMusic } from '../../js/ui.js';
import { count } from '../../js/build.js';
import { shuffle } from '../../js/chance.js';
import * as Ember from '../../js/save.js';
import * as log from '../../js/log.js';
import '../../js/send.js';

const plain = p => { $('panel').classList.remove('predict', 'work', 'low'); return p; }, open = (...k) => plain(openPanel(...k)), close = () => plain(closePanel());
// --- what is saved. The Ember Trail's own save is read for the scout's clothes, and only the building blocks in it can grow. ---
const KEY = 'ember-camp-1', BASKETS = 12, CHARGE = 2.5;
const night0 = () => ({ phase: 'reports', heard: [], put: [null, null], open: null, built: null, trick: null, kit: null, wave: 1, food: BASKETS, rows: null, fresh: [0, 0] });
const fresh = () => ({ v: 1, met: false, no: 1, i: 0, round: 1, list: FIRST(), gifts: [], secrets: 0, won: 0, paid: 0, sound: true, music: true, ...night0() });
let S = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1 && Array.isArray(s.list) && s.list[s.i]) S = { ...S, ...s }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
Ember.load(); Ember.state.sound = S.sound; Ember.state.music = S.music;

const world = new Camp($('view')); useWorld(world);
const player = new Player(), HERO = { shirt: 0x3f7fc4, hat: 0x1c5a4e, skin: 0xe0ac7e, hair: 0x3a2a20 };
let mode = 'title', busy = false, near = null, spots = [], building = null, R = null, giant = null, tags = [], goal = '', charge = 0;
const game = window.game = { world, player, tick, fast: 1, render: () => world.render(), get state() { return S; }, get raid() { return raid(); }, get R() { return R; }, get giant() { return giant; }, get near() { return near; }, get spots() { return spots; }, get busy() { return busy; }, get building() { return building; }, get mode() { return mode; }, get charge() { return charge; }, get sum() { return game.asked; } };
const raid = () => S.list[S.i], boss = () => raid().gang === 'boss';
// Time goes by with the game's own clock, so that nothing moves on while the iPad sleeps.
let waits = []; const wait = ms => new Promise(r => waits.push({ left: ms / 1000, r }));
const note = say => log.add('raid', { say: `raid ${S.no}: ${say}` }); log.hooks.where = () => ({ ch: 'Defend the Camp', at: `raid ${S.no}, ${S.phase}` });
const fade = async f => { $('fade').classList.add('on'); await wait(380); await f(); world.cut = true; await wait(120); $('fade').classList.remove('on'); };
const icon = k => { const i = el('i', { className: 'ic' }); i.innerHTML = ICONS[k] || ''; return i; };
const listen = text => el('button', { textContent: 'Read to me', onclick: () => speak(text) });
const caption = (t, ...more) => { $('caption').replaceChildren(el('span', { textContent: t }), ...more); $('caption').hidden = false; }, quiet = () => { $('caption').hidden = true; };
const say = async (t, ms) => { caption(t); await wait(ms); };
const OVER = { at: [16.5, 0, 14.5], d: 31, pitch: .92, tall: 1.6 };

// Speech, one short thought at a time, with the face of who is speaking.
async function talk(lines) {
  const t = log.clock(); for (const [who, text] of lines) await new Promise(done => { const p = open(el('div', { className: 'who' }, icon(who.toLowerCase()), el('b', { textContent: who })), storyText({ text: [text] }), el('div', { className: 'row' }, listen(text), el('button', { className: 'main', textContent: 'Next', onclick: () => { play('tap'); hush(); done(); } }))); p.classList.add('talk'); world.inset = [0, 0]; });
  log.add('read', { what: `what ${lines[0][0]} said`, words: log.count(lines.map(l => l[1]).join(' ')), secs: log.clock() - t }); close();
}

// --- the top of the screen, and the lights to walk to -----------------------------------------
const WHO = { kip: 'Kip', wren: 'Wren', moss: 'Moss' }, REPORT = { kip: 0, wren: 1 };
const textOf = id => id === 'moss' ? GANGS[raid().gang].say(raid().gang === 'run' ? raid().sum.n : boss() ? 24 : 12, raid().reach) : raid().say[REPORT[id]];
function lay() {
  world.unmark(); spots = []; const put = (id, [x, z], verb, name, act, h = 2.3, r = 2) => { spots.push({ id, x, z, verb, name, act, r }); world.mark(id, x, h, z); };
  if (S.phase === 'reports' && mode === 'play') for (const id of Object.keys(WHO)) if (!S.heard.includes(id)) put(id, SCOUTS[id], 'Listen', WHO[id], () => hear(id), id === 'moss' ? 1.7 : 2.4);
  if (R?.drum) put('drum', DRUM, 'Bang!', 'The drum', bang, 2.6, 2.3); if (R?.load) put('thrower', THROWER, 'Load', 'The pumpkin thrower', () => R.load(), 3, 2.6);
}
function hud() {
  $('goaltext').textContent = goal || (S.phase === 'reports' ? `Listen to the scouts: ${S.heard.length}\u00a0of\u00a03` : 'Get ready for the raid'); $('day').textContent = boss() ? 'Big raid!' : `Raid ${S.no}`;
  const food = world.baskets.filter(b => b.visible).length; $('suns').innerHTML = ICONS.basket + `<b>${food}</b>`; $('suns').setAttribute('aria-label', `${food} baskets of food`);
  $('bsigns').hidden = !S.heard.length || mode === 'raid'; $('hud').hidden = $('pad').hidden = !/play|raid/.test(mode);
}
const aim = t => { goal = t; hud(); };

// --- the three reports ---------------------------------------------------------------------------
const reportCard = (id, props = {}) => el(props.onclick ? 'button' : 'div', { className: 'signcard', ...props }, icon(id), el('span', {}, el('b', { textContent: WHO[id] }), ...(props.onclick ? [textOf(id)] : words(textOf(id)))));
async function hear(id) {
  busy = true; const text = textOf(id), t = log.clock(); play('tap'); world.people[id].turn = Math.atan2(player.x - SCOUTS[id][0], player.z - SCOUTS[id][1]);
  await new Promise(done => { const p = open(el('div', { className: 'who' }, icon(id), el('b', { textContent: WHO[id] })), storyText({ text: [text] }), el('div', { className: 'row' }, listen(text), el('button', { className: 'main', textContent: 'Got it', onclick: done }))); p.classList.add('talk'); world.inset = [0, 0]; });
  log.add('read', { what: `the report from ${WHO[id]}`, words: log.count(text), secs: log.clock() - t }); close(); play('good'); if (!S.heard.includes(id)) S.heard.push(id); busy = false;
  if (S.heard.length === 3) { S.phase = 'plan'; save(); return prepare(); } save(); lay(); hud();
}
const notes = (...k) => $('notes').replaceChildren(...k.filter(Boolean)), shut = () => { $('notes').hidden = true; hideWord(); hush(); };
function reports() { play('tap'); hush(); $('notes').hidden = false; notes(el('h2', { textContent: 'The reports for tonight' }), el('div', { className: 'signs' }, ...Object.keys(WHO).filter(k => S.heard.includes(k)).map(k => reportCard(k))), el('div', { className: 'row' }, listen(S.heard.map(textOf).join(' ')), el('button', { className: 'main', textContent: 'Back', onclick: shut }))); }
function guide() {
  play('tap'); hush(); $('notes').hidden = false; const P = ['1. Two scouts say where the raccoons will NOT go. Close those two paths.', '2. Build a wall on the path that is still open. Make it higher than they can climb.', '3. Pick the trick that stops them.', '4. In the raid, run to the raccoons and tap Shoo!'];
  notes(el('h2', { textContent: 'The Raccoon Guide' }), el('div', { className: 'guide' }, el('div', {}, icon('wall'), el('div', {}, ...P.map(t => el('p', {}, ...words(t)))), listen(P.join(' '))), ...Object.entries(TRICKS).map(([k, t]) => el('div', {}, icon(k), el('div', {}, el('h3', { textContent: t.name }), el('p', {}, ...words(t.text))), listen(`${t.name}. ${t.text}`)))), el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Back', onclick: shut }))); $('notes').scrollTop = 0;
}

// --- buttons that float over the 3D camp: the three paths, and the rows of the giant ---------------
function pinTags(list) { tags = list; $('tags').replaceChildren(...list.map(t => t.e)); $('tags').hidden = !list.length; moveTags(); }
function moveTags() { const top = $('panel').hidden ? innerHeight : $('panel').getBoundingClientRect().top; // a path sign never slides under the panel
  for (const t of tags) { const [x, y] = world.screen(...t.at()), w = t.e.offsetWidth / 2, h = t.e.offsetHeight / 2, low = t.e.classList.contains('path') ? top : innerHeight; t.e.style.transform = `translate(${Math.round(Math.max(w + 10, Math.min(innerWidth - w - 10, x + (t.dx || 0))) - w)}px,${Math.round(Math.max(h + 10, Math.min(low - h - 10, y)) - h)}px)`; } }

// He puts each of the two reports on the path that it closes. His proof is his plan: nobody tells him if it is right, the raid does.
// fix: after a raid that went wrong, only the report that he misread moves.
function plan(fix = []) {
  const t = log.clock(), ids = ['kip', 'wren'], r = raid(); world.view = { ...OVER }; let on = fix.length ? fix.find(i => !S.put[i]) ?? -1 : S.put.indexOf(null), hint = ''; game.fix = fix; if (on < 0 && S.put[0] === S.put[1]) on = fix.length ? fix.at(-1) : 1;
  return new Promise(done => {
    const show = () => {
      const both = S.put.every(Boolean), same = both && S.put[0] === S.put[1], free = Object.keys(PATHS).filter(p => !S.put.includes(p)); world.cross([...new Set(S.put.filter(Boolean))]);
      const text = hint || (same ? `You closed ${PATHS[S.put[0]].by} two times. Each report is about a different path. Tap a report to change it.` : both && on < 0 ? `Only ${PATHS[free[0]].by} is still open. Build your wall there, or tap a report to change it.` : fix.length ? `Read ${WHO[ids[on]]}'s report again. Tap the path they will NOT use.` : `${WHO[ids[on]]} says where the raccoons will NOT go. Tap that path to close it.`); hint = '';
      const p = open(el('div', { className: 'signs two' }, ...ids.map((id, i) => { const c = reportCard(id, fix.length && !fix.includes(i) ? {} : { onclick: () => { play('tap'); on = i; show(); } }); c.classList.toggle('on', i === on); if (S.put[i]) c.append(el('em', { textContent: `Not ${PATHS[S.put[i]].by}` })); return c; })), el('p', { className: 'ask', textContent: text }),
        el('div', { className: 'row' }, listen(`${(on < 0 ? ids : [ids[on]]).map(id => `${WHO[id]} says: ${textOf(id)}`).join(' ')} ${text}`), el('button', { className: 'main', textContent: both && !same ? `Build at ${PATHS[free[0]].by}` : 'Close 2 paths first', disabled: !both || same, onclick: sure })));
      p.classList.add('quiz', 'low'); requestAnimationFrame(() => { if (p.classList.contains('low')) world.inset = [0, p.getBoundingClientRect().height]; });
      pinTags(Object.entries(PATHS).map(([k, v]) => { const shutBy = ids.filter((_, i) => S.put[i] === k), e = el('button', { className: 'path' + (shutBy.length ? ' shut' : both && !same ? ' free' : ''), onclick: () => pickPath(k) }, icon(k), el('b', { textContent: v.name }), el('small', { textContent: shutBy.length ? `Closed by ${shutBy.map(i => WHO[i]).join(' and ')}` : both && !same ? 'Open' : `${v.w} blocks wide` })); return { e, at: () => [WAY[k].out[0] - WAY[k].dir[0] * .5, .2, WAY[k].out[1] - WAY[k].dir[1] * (k === 'forest' ? -.5 : .5)] }; }));
    };
    const pickPath = k => { if ($('panel').inert) return;
      if (on < 0) { play('tap'); const i = S.put.indexOf(k); if (i < 0) hint = `${PATHS[k].name} is open. Tap the red button to build there.`; else if (!fix.length || fix.includes(i)) on = i; return show(); }
      play('place'); S.put[on] = k; save(); const n = S.put.indexOf(null); on = n >= 0 ? n : S.put[0] === S.put[1] ? on : -1; show(); };
    const sure = async () => {
      const ok = S.put.every((p, i) => p === r.closed[i]), free = Object.keys(PATHS).find(p => !S.put.includes(p)); play('check');
      log.add('answer', { skill: 'clues', ok, go: fix.length ? 1 : 0, clue: ids.map(textOf).join(' '), ask: 'Which path is still open?', right: PATHS[r.path].name, said: PATHS[free].name, secs: log.clock() - t, why: 'Defend the Camp' });
      if (fix.length && !ok) { // Still not right: a new report about the same path, so that he reads again and doesn't just try the next path.
        fix = S.fix = game.fix = [0, 1].filter(i => S.put[i] !== r.closed[i]); for (const i of fix) { r.say[i] = another(r.closed[i], r.say[i]); S.put[i] = null; } on = fix[0]; save(); show(); toast(`That was not right. ${fix.map(i => WHERE[r.closed[i]]).join(' ')} ${fix.length > 1 ? 'Here are new reports.' : 'Here is a new report.'}`, 8000, 'bad'); play('no'); return;
      }
      S.open = free; S.phase = 'build'; save(); note(`closed ${S.put.join(' and ')}, builds at ${free}`); pinTags([]); close(); done();
    };
    show();
  });
}

// --- the sums and the wall -------------------------------------------------------------------------
// A number to type. Each mistake gives more help, and after three there is one more times table before he can go on.
async function sum(q, miss = () => '') {
  game.asked = q; let tip = '', go = 0;
  for (;;) { const seen = log.watch(tip ? 2.5 : 0), n = await count(q.title, q.text, q.ask, tip, q.verb), ok = n === q.need; play(ok ? 'good' : 'no'); log.add('answer', { skill: q.skill, ok, go, clue: q.text, ask: q.ask, right: q.need, said: n, why: 'Defend the Camp', ...seen() }); if (ok) break; go++; tip = `${n} is not right. ${go < 2 ? miss(n) || q.tip : go < 3 ? q.how : q.why + '.'}`; if (go > 1) miss(n); }
  game.asked = null; if (go > 2 && !q.check && !q.small) { const [a, b] = shuffle([[3, 4], [5, 6], [4, 7], [3, 8], [5, 4], [3, 9]]).find(([a, b]) => a * b !== q.need); await sum({ skill: 'table', check: true, need: a * b, title: 'Now try this one', text: '', ask: `${a} × ${b} = ?`, verb: ['That is my answer', 'answer'], tip: `Count in ${a}s, ${b} times.`, how: `Work it out in two parts: ${a} × ${b - 2}, then ${a} × 2 more.`, why: `${a} × ${b} = ${a * b}` }); }
  return !go;
}
const WOOD = [0xa8713f, 0xb77b45, 0x9a6538];
async function build() {
  busy = true; const q = wallSum({ ...raid(), path: S.open }), { w, h } = q, W = WAY[S.open]; world.cross(S.put.filter(Boolean)); player.put(MID[0] - W.dir[0] * -1 + (S.open === 'forest' ? 3 : 0), .05, S.open === 'forest' ? 13 : 19.2); player.turn = Math.atan2(-W.dir[0], -W.dir[1]); world.gifts.visible = S.open !== 'forest'; world.put('moss', player.x + 1.2, player.z + .6);
  const look = world.view = { ...W.look }, rows = Array.from({ length: h - 1 }, (_, i) => (i + 1) * w).join(', '); q.tip = ''; q.how = `There are ${h} rows, with ${w} blocks in each row. Count in ${w}s: ${rows}, and one more ${w}.`; q.why = `${h} × ${w} = ${w * h}`;
  // He sees the wall that his number makes: the holes that are left, or the blocks that are too many.
  const miss = n => { world.made.forEach(g => g.removeFromParent()); world.made = []; const slots = world.slots(world.wallAt(S.open, w, h), WOOD, [1, 1, 1]); slots.slice(0, n).forEach(s => world.fill(s)); const d = q.need - n; if (d < 0) world.burst(W.wall[0], h, W.wall[1], WOOD, Math.min(20, -d)); return d > 0 ? `Look at your wall. ${d === 1 ? '1 space is' : `${d} spaces are`} still empty.` : `Look at your wall. ${-d === 1 ? '1 block is' : `${-d} blocks are`} left over.`; };
  // First the height. He sees a wall as high as his number, and whether they get over it.
  const up = highSum({ ...raid(), path: S.open }); if (up) await sum(up, n => { world.made.forEach(g => g.removeFromParent()); world.made = []; world.slots(world.wallAt(S.open, w, Math.min(n, 9)), WOOD, [1, 1, 1]).forEach(s => world.fill(s)); return n < up.need ? `They can still get over your wall! ${up.tip}` : `That is too high. ${up.tip}`; });
  world.made.forEach(g => g.removeFromParent()); world.made = []; world.slots(world.wallAt(S.open, w, h), WOOD, [1, 1, 1]); await sum(q, miss); close(); world.made.forEach(g => g.removeFromParent()); world.made = [];
  await raise(world.slots(world.wallAt(S.open, w, h), WOOD, [1, 1, 1]), w, W, look); S.built = { path: S.open, w, h }; world.guard(S.open, w, h); note(`wall done: ${w} wide and ${h} high at ${S.open}`);
  S.phase = boss() ? 'ready' : 'trick'; save(); world.view = null; world.gifts.visible = true; busy = false;
}
// Building by hand: a finger over the picture fills the empty places under it.
function raise(slots, under, W) {
  return new Promise(done => {
    let left = slots.length, down = null, over = false; building = slots; game.slots = slots; const view = $('view'), n = el('b'), show = () => { n.textContent = `${left} left`; };
    caption('Slide your finger over the empty spaces to build.', n, el('button', { textContent: 'Moss, help me!', onclick: () => { let i = 0; const h = setInterval(() => { put(slots.find(ready)); if (over || ++i > 99) clearInterval(h); }, 40); } })); show();
    const ready = s => { const i = slots.indexOf(s); return !s.full && (i < under || slots[i - under].full); };
    const put = s => { if (!s || over) return; world.fill(s); left--; play('place'); show(); if (!left) { over = true; for (const [t, f] of on) removeEventListener(t, f, true); quiet(); building = null; world.burst(W.wall[0], 3, W.wall[1], [0xffc247, 0xffffff], 18); play('good'); wait(700).then(done); } };
    const paint = () => { if (!down) return; let best = null, bd = 70; for (const s of slots) if (ready(s)) { const [x, y] = world.onScreen(s.m), d = Math.hypot(x - down[0], y - down[1]); if (d < bd) { bd = d; best = s; } } put(best); };
    const on = [['pointerdown', e => { if (e.target !== view && !e.target.closest?.('#pad')) return; down = [e.clientX, e.clientY]; paint(); }], ['pointermove', e => { if (!down) return; const [a, b] = down, k = Math.min(12, Math.ceil(Math.hypot(e.clientX - a, e.clientY - b) / 24)); for (let i = 1; i <= k; i++) { down = [a + (e.clientX - a) * i / k, b + (e.clientY - b) * i / k]; paint(); } }], ['pointerup', () => down = null], ['pointercancel', () => down = null]]; for (const [t, f] of on) addEventListener(t, f, true);
  });
}
// One trick for each gang. Moss's report says what they do, and the cards say what each trick is good for.
async function chooseTrick(again) {
  busy = true; const r = raid(), right = GANGS[r.gang].trick, t = log.clock(); world.view = { ...OVER, d: 26 };
  for (let go = again ? 1 : 0; ; go++) {
    const k = await new Promise(done => { const text = go ? 'That trick did not stop them. Read what Moss says. Which trick will work?' : 'Which trick will stop them?', list = Object.entries(TRICKS); for (let i = 0; i < S.no % 3; i++) list.push(list.shift());
      const p = open(reportCard('moss'), el('p', { className: 'ask', textContent: text }), el('div', { className: 'jobs' }, ...list.map(([k, v]) => el('button', { onclick: () => { play('tap'); done(k); } }, icon(k), el('b', { textContent: v.name }), el('span', { textContent: v.text })))), el('div', { className: 'row' }, listen(`${textOf('moss')} ${text} ${list.map(([, v]) => `${v.name}. ${v.text}`).join(' ')}`))); p.classList.add('quiz', 'predict'); });
    log.add('answer', { skill: 'infer', ok: k === right, go, clue: textOf('moss'), ask: 'Which trick will stop them?', right: TRICKS[right].name, said: TRICKS[k].name, secs: log.clock() - t, why: 'Defend the Camp' }); S.trick = k; if (!again || k === right) break; play('no');
  }
  note(`trick: ${S.trick}`); world.view = { ...WAY[S.open].look, d: 21, pitch: .95 }; if (S.trick !== 'drum') { const q = trickSum(r, S.trick); await sum(q); S.kit = q.need; } else S.kit = 1;
  close(); world.rigUp(S.trick, S.open, S.kit); play('badge'); if (S.trick === 'drum') world.view = { at: [DRUM[0], 1, DRUM[1]], d: 13, pitch: .6 }; await wait(1700); world.view = null; S.phase = 'ready'; save(); busy = false;
}

// --- the quiet time before a raid, one step after the other ------------------------------------------
async function prepare() {
  busy = true; world.unmark(); const fix = S.wave > 1;
  if (S.phase === 'plan') { aim(`Step 1 of ${boss() ? 2 : 3}: Close two paths`); await plan(fix ? S.fix || [] : []); }
  if (S.phase === 'build') { aim(`Step 2 of ${boss() ? 2 : 3}: Build a wall`); await build(); }
  if (S.phase === 'trick') { aim('Step 3 of 3: Choose a trick'); if (fix && S.trick === GANGS[raid().gang].trick) { world.rigUp(S.trick, S.open, S.kit); S.phase = 'ready'; save(); } else await chooseTrick(fix); }
  busy = true; aim('Get ready for the raid'); world.view = { ...OVER }; world.cross(S.put.filter(Boolean)); world.setNight(.35);
  await new Promise(done => { const t = boss() ? 'The big raid is coming!' : S.wave > 1 ? 'They are coming again!' : 'The sun is going down.', d = boss() ? 'Your wall is ready. Watch what the raccoons do!' : S.trick === 'drum' ? 'When they make a tower, run to the drum and tap Bang! Then run to the raccoons and tap Shoo!' : 'Some raccoons will get past your wall. Run to them and tap Shoo!'; const p = open(el('h2', { textContent: t }), el('p', { className: 'ask', textContent: d }), el('div', { className: 'row' }, listen(`${t} ${d}`), el('button', { textContent: 'Look at the reports', onclick: reports }), el('button', { className: 'main', textContent: 'Start the raid', onclick: () => { play('tap'); done(); } }))); p.classList.add('quiz', 'low'); world.inset = [0, 0]; });
  close(); S.phase = 'raid'; save(); await fight();
}

// --- the raid ------------------------------------------------------------------------------------------
const wallOk = () => S.open === raid().path, trickOk = () => boss() || S.trick === GANGS[raid().gang].trick;
// Where the water is, they get wet feet.
const feet = (x, z) => { const y = ground(x, z); return y < 0 ? -.3 : y; };
const along = (p, off) => WAY[p].along === 'z' ? [0, off] : [off, 0];
// A raccoon that wants food: in through a bush at the end of the wall, or straight down an open path, to the table, and back.
function sneakIn(sp, at, side) {
  const p = raid().path, w = WAY[p], off = (Math.random() - .5) * 4, gap = side === undefined ? [] : [w.ends[side]], start = w.from.map((v, i) => v + along(p, off)[i] * .6), pre = side === undefined ? w.out.map((v, i) => v + along(p, off)[i]) : w.ends[side].map((v, i) => v - w.dir[i] * 2), post = side === undefined ? w.mouth.map((v, i) => v + along(p, off)[i] * .8) : w.ends[side].map((v, i) => v + w.dir[i] * 2);
  const goalAt = [PILE[0] + (Math.random() - .5) * 2.4 - w.dir[0] * 1.9, PILE[1] + (Math.random() - .5) * 1.4 - w.dir[1] * 1.5]; R.queue.push({ at, sp, way: [start, pre, ...gap, post, goalAt], kind: 'thief' });
}
function helper(i, n) { const p = raid().path, w = WAY[p], wide = PATHS[p].w, col = i % 4, row = Math.floor(i / 4), off = (col - 1.5) * (wide - 1.6) / 3, d = 1.3 + row * .9, hold = w.wall.map((v, k) => v - w.dir[k] * d + along(p, off)[k]); return { at: .2 + i * .22, sp: 4, way: [w.from.map((v, k) => v + along(p, off)[k]), hold], kind: 'held', i }; }
const SCARF = { run: 0xe23b3b, stack: 0x3f7fe0, sneak: 0x8a5fc0, boss: 0xffd23f };
function ofKind(q) { const c = world.pack.add({ x: q.way[0][0], z: q.way[0][1], y: feet(...q.way[0]), sp: q.sp, way: q.way, home: q.way.slice(1, -1).reverse(), k: 1 + Math.random() * 5, leg: 1, kind: q.kind, i: q.i, mode: 'in', move: true, scarf: SCARF[raid().gang], seen: raid().gang === 'sneak' && !(wallOk() && trickOk()) ? .3 : raid().gang === 'sneak' && q.kind === 'held' ? .25 : 1 }); R.list.push(c); return c; }
function flee(c, sp = 6) {
  if (c.basket) { c.basket = false; const b = world.baskets.find(b => b === c.took); if (b) { b.visible = true; world.burst(b.position.x, 1, b.position.z, [0xffc247, 0xffffff], 8); } c.took = null; hud(); } world.unmark('c' + c.id);
  const w = WAY[raid().path], inside = (c.x - w.wall[0]) * w.dir[0] + (c.z - w.wall[1]) * w.dir[1] > 0; c.mode = 'flee'; c.hands = 1; c.sp = sp; c.move = true; c.tip = 0; c.seen = 1; c.size = 1; const gone = w.from; c.leg = 0; c.way = inside && c.kind === 'thief' ? [...c.home, gone] : [gone];
  // The way out starts at the first place that is further out than where it stands now.
  const out = p => (p[0] - c.x) * w.dir[0] + (p[1] - c.z) * w.dir[1] < .2; while (c.leg < c.way.length - 1 && !out(c.way[c.leg])) c.leg++;
}
function shoo() {
  const c = near?.coon; if (!c) return; if (charge > 0) return toast('Wait! Your light must fill up again.', 1500); charge = CHARGE; world.glowAt = { x: player.x, z: player.z, t: .5 }; play('zap'); world.burst(c.x, c.y + 1, c.z, [0xfff0a8, 0xffffff], 12); const had = c.basket; flee(c); R.shooed++; near = null; toast(had ? 'You saved that basket!' : 'Shoo! Away it goes!', 1800, 'good');
}
async function bang() { R.drum = false; world.beat = .6; world.shake = .6; play('boom'); lay(); player.turn = Math.atan2(DRUM[0] - player.x, DRUM[1] - player.z); await wait(350); play('boom'); world.beat = .6; world.shake = .8; await wait(450); R.wobble = .01; aim('Run to the raccoons and tap Shoo!'); toast(TRICKS.drum.good, 4000, 'good'); play('giggle'); R.queue.forEach(q => { if (q.kind === 'thief') q.at += R.t + 2; }); R.hold = false; }

async function fight() {
  busy = true; mode = 'raid'; world.view = null; $('toast').hidden = true; world.unmark(); const r = raid(), g = r.gang, good = wallOk() && trickOk();
  await fade(() => { rebuild(); world.cross([]); player.put(MID[0], .05, 20); player.turn = Math.PI; world.put('moss', 14.8, 20.4); world.put('kip', 19.8, 23); world.put('wren', 12, 12.8); world.setNight(.62, true); world.view = { ...WAY[r.path].look, d: 21, pitch: .88 }; });
  music.play(boss() ? 'giant' : 'nightrun'); if (boss() && S.rows) return bossFight(); R = { t: 0, list: [], queue: [], lost: 0, shooed: 0, hold: false, ids: 0, good }; charge = 0;
  const slips = trickOk() ? Math.min(6, 2 + S.no) : 10, total = Math.min(24, g === 'run' ? r.sum.n : boss() ? 16 : 12);
  if (wallOk()) { const held = boss() ? 16 : trickOk() ? total - slips : 4; for (let i = 0; i < held; i++) R.queue.push(helper(i, held)); if (!boss()) { for (let i = 0; i < slips; i++) sneakIn(trickOk() ? Math.min(3, 2.4 + S.no * .1) : 3.2, trickOk() ? 4 + i * 4.4 : 4 + i * 1.1, i % 2); } if (g === 'stack' && trickOk()) R.hold = true; }
  else for (let i = 0; i < 12; i++) sneakIn(3.6, .5 + i * .6);
  hud(); aim('Watch the path!'); await say(wallOk() ? boss() ? 'Here they come, all together!' : `Here they come, from ${PATHS[r.path].by}!` : `Oh no! They are coming from ${PATHS[r.path].by}!`, wallOk() ? 3400 : 1900); quiet();
  if (boss() && wallOk()) { await say('Your wall is too high for them!', 2800); R.list.forEach(c => { c.hands = 1; }); await say('But look! They climb up on each other…', 2600); quiet(); world.pack.clear(); R = null; return bossFight(); }
  if (R.hold) { await say('They are making a tower! Run to the drum and tap Bang!', 2800); quiet(); }
  world.view = null; busy = false; if (R.hold) { R.drum = true; aim('Run to the drum and tap Bang!'); } else aim('Run to the raccoons and tap Shoo!'); lay();
  await new Promise(done => R.done = done); mode = 'raid'; busy = true; near = null; world.unmark(); await wait(900); const lost = R.lost; S.food = world.baskets.filter(b => b.visible).length; if (shownMs > 5000) note(`speed ${Math.round(shown / shownMs * 1000)} frames a second`); shown = shownMs = 0;
  note(`wave ${S.wave}: the raccoons came by ${r.path}. Wall ${wallOk() ? 'right' : 'wrong'}, trick ${trickOk() ? 'right' : 'wrong'}, ${lost} baskets lost, ${R.shooed} raccoons shooed`); R = null; world.pack.clear(); S.phase = 'after'; save(); await after(good);
}
// Everything that the raccoons do, step by step.
function raidStep(dt) {
  R.t += dt; const g = raid().gang, good = R.good; charge = Math.max(0, charge - dt);
  R.queue = R.queue.filter(q => { if (q.at > R.t || R.hold && q.kind === 'thief') return true; const c = ofKind(q); c.id = ++R.ids; if (q.kind === 'thief') c.first = R.ids; return false; });
  for (const c of R.list) {
    const to = c.way[c.leg], y = feet(c.x, c.z);
    if (/in|out|flee/.test(c.mode) && to) { const dx = to[0] - c.x, dz = to[1] - c.z, d = Math.hypot(dx, dz), s = Math.min(d, c.sp * dt); if (d > .01) { c.x += dx / d * s; c.z += dz / d * s; c.turn = Math.atan2(dx, dz); } c.move = true; c.y += (y - c.y) * Math.min(1, dt * 12); if (d <= s + .05) { c.leg++; if (c.leg >= c.way.length) arrive(c); } }
    else if (c.mode === 'grab') { c.move = false; c.wait -= dt; if (c.wait <= 0) { const b = world.baskets.filter(b => b.visible).at(-1); if (b) { b.visible = false; c.took = b; c.basket = true; play('spark'); hud(); if (!R.red && S.no < 4) { R.red = true; toast('A red light! That one has your food. Run after it!', 4000, 'bad'); } } c.mode = 'out'; c.way = [...c.way].reverse(); c.leg = 1; c.move = true; world.mark('c' + c.id, c.x, 2, c.z, b ? 0xff3b1f : 0xffc247); } }
    else if (c.mode === 'held') {
      c.move = false; c.wait = (c.wait || 0) + dt; c.hands = Math.sin(R.t * 6 + c.k) > 0 ? 1 : 0;
      if (g === 'stack' && !(R.wobble > 0)) { const level = Math.floor(c.i / 4) % 3, w = WAY[raid().path], off = (c.i % 4 - 1.5) * (PATHS[raid().path].w - 1.6) / 3, [ax, az] = along(raid().path, off), k = Math.min(1, dt * 5); c.x += (w.wall[0] - w.dir[0] * 3.2 + ax - c.x) * k; c.z += (w.wall[1] - w.dir[1] * 3.2 + az - c.z) * k; c.y += (y + level * .88 - c.y) * k; }
      else if (g === 'stack' && R.wobble > 0) { c.tip = Math.sin(R.t * 20 + c.k) * .3; c.y += (y - c.y) * Math.min(1, dt * 4); if (R.wobble > .9) flee(c); }
      else if (g === 'run' && c.net) { c.tip = -.3; c.roll = Math.sin(R.t * 9 + c.k) * .2; } else if (g === 'sneak' && good) { c.seen = Math.min(1, c.seen + dt * 1.6); if (c.wait > 2.4) flee(c, 5); }
      else c.y = y + Math.max(0, Math.sin(R.t * 7 + c.k * 2)) * .5;
    }
    // A light over each raccoon that got in: yellow, and red when it has a basket.
    if (c.kind === 'thief' && c.mode === 'in' && !c.lit && c.leg >= 2 && (c.x - WAY[raid().path].wall[0]) * WAY[raid().path].dir[0] + (c.z - WAY[raid().path].wall[1]) * WAY[raid().path].dir[1] > -.5) { c.lit = true; world.mark('c' + c.id, c.x, 2, c.z); play('stomp'); }
    if (c.kind === 'thief' && c.mode !== 'flee') { const m = world.marks['c' + c.id]; if (m) { m.position.x = c.x; m.position.z = c.z; m.userData.y = c.y + 2; } }
    // Nets hang across the path, and lanterns light it up, before they reach the wall.
    if (good && c.kind === 'held' && c.mode === 'in') { const w = WAY[raid().path], left = (w.out[0] - c.x) * w.dir[0] + (w.out[1] - c.z) * w.dir[1]; if (g === 'run' && left < .3 && left > -1) { c.mode = 'held'; c.net = true; c.hands = 1; const n = world.nets[c.i % world.nets.length]; if (n) { n.userData.jolt = .5; c.x = n.position.x - w.dir[0] * (.3 + Math.random() * .4) + along(raid().path, (Math.random() - .5) * 1)[0]; c.z = n.position.z - w.dir[1] * (.3 + Math.random() * .4) + along(raid().path, (Math.random() - .5) * 1)[1]; c.y = ground(c.x, c.z) + .1 + Math.random() * .5; } play('bounce'); } if (g === 'sneak' && left < 2.5 + c.i % 3) { c.mode = 'held'; c.wait = 0; } }
  }
  if (R.wobble) R.wobble += dt;
  const thieves = R.list.some(c => c.kind === 'thief') || R.queue.length;
  if (!thieves && !R.over && !R.hold && R.t > 4) { R.over = true; for (const c of R.list) if (c.kind === 'held') flee(c); const d = R.done; if (d) { R.done = null; wait(700).then(d); } else R.over = false; }
  if (R.t > 1 && !R.told && R.list.some(c => c.kind === 'thief' && c.leg >= 3) && !R.hold) { R.told = true; if (S.no < 3 || !R.good) toast(R.good ? 'One got in! Run to it and tap Shoo.' : 'They got in! Run to them and tap Shoo.', 3500); }
}
function arrive(c) {
  if (c.mode === 'in' && c.kind === 'held') { c.mode = 'held'; c.wait = 0; c.turn = Math.atan2(WAY[raid().path].dir[0], WAY[raid().path].dir[1]); return; }
  if (c.mode === 'in') { c.mode = 'grab'; c.wait = .7; c.turn = Math.atan2(PILE[0] - c.x, PILE[1] - c.z); return; }
  if (c.mode === 'out' && c.basket) { R.lost++; play('no'); world.unmark('c' + c.id); } world.unmark('c' + c.id); R.list = R.list.filter(q => q !== c); world.pack.drop(c);
}

// --- the giant ----------------------------------------------------------------------------------------------
async function bossFight() {
  busy = true; const r = raid(), STAGE = [[3, 1.75, 1.9], [4, 1.6, 1.6], [5, 1.45, 1.35]]; S.rows ||= shuffle(ROWS); let rows = S.rows; save(); giant = new Giant(world, r.path, rows); R = { boss: true, list: [], queue: [], hurt: 0 }; lay(); aim('Look up!');
  world.view = { at: [WAY[r.path].out[0] + WAY[r.path].dir[0] * 3, 3.6, WAY[r.path].out[1] + WAY[r.path].dir[1] * 3], d: 23, pitch: .34, yaw: WAY[r.path].look.yaw * .6 }; play('rumble'); world.shake = 1.2; await say(rows.length === 6 ? 'They made ONE GIANT RACCOON!' : 'The giant is still standing!', 3000);
  world.blow(world.made.flatMap(g => [...g.children]), WAY[r.path].dir); world.made.forEach(g => g.removeFromParent()); world.made = []; world.free(); play('boom'); world.shake = 1; giant.enter(); await say('It pushes the wall over. Here it comes!', 3000); quiet();
  giant.onLand = p => { play('clank'); world.shake = .3; world.burst(p.x, .4, p.z, [0x9aa3a8, 0xe0c088], 10); if (Math.hypot(player.x - p.x, player.z - p.z) < 1.55) { player.knock(Math.sign(player.x - p.x) || 1); R.hurt++; R.more = Math.min(2, (R.more || 0) + 1); play('bump'); toast('Clang! Run out of the red circle.', 2600, 'bad'); } };
  let last = ''; while (rows.length > 3) {
    const [n, time, gap] = STAGE[6 - rows.length]; world.view = null; world.gifts.visible = true; busy = false; aim('Run out of the red circles!'); toast('It throws pots! Run out of the red circles.', 3500); await wait(900); R.more = 0;
    for (let i = 0; i < n + R.more; i++) { const lead = .35; giant.pot(clampX(player.x + player.vx * lead), clampZ(player.z + player.vz * lead), time); play('cry'); await wait((gap + .2) * 1000); } await wait(1300);
    for (let ok = false; !ok;) {
      toast('It has no more pots! Run to the pumpkin thrower and tap Load.', 5000, 'good'); aim('Run to the pumpkin thrower and tap Load'); await new Promise(done => { R.load = () => { R.load = null; lay(); done(); }; lay(); });
      busy = true; aim('Find the weak row'); let clue; do clue = weakRow(rows, rows.length === 5 && !R.miss ? 'above' : 'touch'); while (clue.clue === last); last = clue.clue; game.clue = clue; const color = await choose(rows, clue);
      ok = color === clue.right; log.add('answer', { skill: 'clues', ok, go: R.miss || 0, clue: clue.clue, ask: 'Which row is weak?', right: clue.right, said: color, secs: R.secs, why: 'Defend the Camp, the giant raccoon' }); R.miss = ok ? 0 : (R.miss || 0) + 1;
      play('whistle'); const at = await new Promise(d => giant.shoot(color, d)); world.burst(...at, [0xff8a2a, 0xf27a1a, 0xffc247], 24);
      if (ok) { giant.out(color); rows = S.rows = rows.filter(q => q !== color); save(); play('crack'); world.shake = .7; note(`the giant lost its ${color} row`); await say(['', '', '', 'The giant wobbles… and wobbles…', 'Another row is out! It is getting small.', 'You hit the weak row! It falls out.'][rows.length], 2800); quiet(); }
      else { play('giggle'); giant.jolt = .2; await say(`Not the ${color} row. ${clue.why(color)}`, 5200); quiet(); world.view = null; world.gifts.visible = true; busy = false; aim('Run out of the red circles!'); for (let i = 0; i < 2; i++) { giant.pot(clampX(player.x), clampZ(player.z), time); play('cry'); await wait(1500); } await wait(1200); }
    }
  }
  busy = true; aim('You did it!'); giant.fall(); play('boom'); play('giggle'); world.shake = 1.4; await wait(2600); play('badge'); note(`the giant fell. Hit by ${R.hurt} pots`); S.won++; await say('The giant fell down into a big, giggling heap!', 3400); quiet();
  if (shownMs > 5000) note(`speed ${Math.round(shown / shownMs * 1000)} frames a second`); shown = shownMs = 0; if (S.won === 1) await talk(SORRY); R = null; S.phase = 'feast'; save(); await feast();
}
const clampX = x => Math.max(9.6, Math.min(23.6, x)), clampZ = z => Math.max(10.6, Math.min(23.6, z));
// The clue stays on the screen, and every row has a button next to it.
function choose(rows, clue) {
  world.gifts.visible = false; // Nothing may stand between him and the rows.
  const t = log.clock(), W = WAY[raid().path]; world.view = { at: [giant.at[0] + W.dir[0], rows.length * .62 + .9, giant.at[1] + W.dir[1]], d: 21, pitch: .2, yaw: W.dir[0] * .6 };
  return new Promise(done => { const p = open(el('p', { className: 'do', textContent: 'Which row is weak? Read the clue, then tap that row.' }), el('div', { className: 'slips' }, storyText({ text: [clue.clue] })), el('div', { className: 'row' }, listen(clue.clue))); p.classList.add('quiz', 'low'); world.inset = [0, 0]; requestAnimationFrame(() => { world.inset = [0, p.getBoundingClientRect().height]; });
    pinTags(rows.map(c => { const e = el('button', { className: 'rowtag', onclick: () => { if (p.inert) return; R.secs = log.clock() - t; play('tap'); pinTags([]); close(); done(c); } }, el('i'), c[0].toUpperCase() + c.slice(1)); e.firstChild.style.background = '#' + SCARVES[c].toString(16).padStart(6, '0'); return { e, at: () => giant.spot(c), dx: Math.min(210, innerWidth * .24) }; })); });
}
async function feast() {
  await fade(() => { giant?.drop(); giant = null; rebuild(); world.cross([]); world.view = { at: [14, .8, 18.6], d: 15, pitch: .5 }; world.setNight(.55, true); player.put(12.6, .05, 17.6); player.turn = .3; world.put('moss', 14.6, 18); world.put('kip', 11, 19); world.put('wren', 11.3, 20.8); for (let i = 0; i < 12; i++) { const a = -.5 + i * .33, x = 13 + Math.cos(a) * (2.6 + i % 2), z = 19.5 + Math.sin(a) * (2.2 + i % 2 * .8); world.pack.add({ x, z, turn: Math.atan2(13 - x, 19.5 - z), hands: i % 2, scarf: Object.values(SCARVES)[i % 6], size: i % 3 ? .9 : .6 }); } world.mossTo = null; }); music.play('camp'); play('badge');
  const text = S.won === 1 ? 'Everybody eats soup together. The raccoons want to be scouts too!' : 'Everybody eats soup together again. What a game!', won = blocks(); for (const k of ['kip', 'wren', 'hero']) world.people[k].cheer = true;
  await new Promise(done => { const p = open(el('h2', { textContent: 'You saved the camp!' }), el('p', { className: 'ask', textContent: text }), el('p', { className: 'do', textContent: S.won === 1 ? 'The raccoons want to play again tomorrow. This time it is only a game, with new reports.' : 'There are new reports tomorrow.' }), won ? el('p', { className: 'won', textContent: won }) : null, el('div', { className: 'row' }, listen(`${text} ${won}`), el('button', { className: 'main', textContent: 'Play more raids', onclick: () => { play('tap'); done(); } }))); p.classList.add('quiz', 'low'); world.inset = [0, 0]; });
  close(); for (const k of ['kip', 'wren', 'hero']) world.people[k].cheer = false; world.pack.clear(); if (!S.gifts.includes('slide') || S.gifts.length < 4) S.gifts = Object.keys(GIFTS); await tomorrow();
}

// A raid that is won gives building blocks for the camp in The Ember Trail, once. A first plan that works gives more. Returns the words for it, or nothing when the blocks can't be saved.
function blocks() { const n = boss() ? 15 : S.wave > 1 ? 3 : 5; if (S.paid !== S.no) { if (!Ember.earn(n)) return ''; S.paid = S.no; save(); note(`won ${n} building blocks`); } return `You won ${n} blocks for your camp in The Ember Trail!`; }
// --- after the raid: footprints show which way they came, and a mistake can be put right at once ---------------
async function after(good) {
  const r = raid(), swapped = S.put.map((p, i) => p !== r.closed[i]), ids = ['kip', 'wren'], wrong = [0, 1].filter(i => swapped[i]); aim('See what happened'); await fade(() => { rebuild(); player.put(MID[0], .05, 21); world.view = { ...OVER }; world.cross(S.put.filter(Boolean)); world.steps(r.path, good); world.setNight(.3, true); }); music.play('camp'); play(good ? 'good' : 'no');
  const head = good ? 'Your camp is safe!' : 'They got in!', came = `They came from ${PATHS[r.path].by}.`, food = S.food === BASKETS ? `All ${BASKETS} baskets are safe!` : S.food ? `You still have ${S.food} of ${BASKETS} baskets.` : 'They took every basket!';
  const more = !good && S.food < 6; if (more) { S.food = 6; }
  const why = good ? wrong.length ? 'Your wall was in the right place. But you mixed up the two reports. Look!' : `${TRICKS[S.trick].good}` : !wallOk() ? wrong.length === 2 ? 'You closed the wrong path for both reports. Read them again.' : `You closed ${PATHS[S.put[wrong[0]]].by}. ${WHO[ids[wrong[0]]]}'s report is about a different path.` : `Your wall was in the right place! But the ${TRICKS[S.trick].name.toLowerCase().replace('a big ', '')} did not help. ${MISSED[r.gang]}`;
  const won = good ? blocks() : '';
  await new Promise(done => { const cards = wrong.length ? el('div', { className: 'signs two' }, ...ids.map((id, i) => { const c = reportCard(id); c.classList.add(swapped[i] ? 'on' : 'dim'); if (good) c.append(el('em', { textContent: `Not ${PATHS[r.closed[i]].by}` })); return c; })) : null;
    const p = open(el('h2', { textContent: head }), el('p', { className: 'ask', textContent: `${came} ${food}` }), el('p', { className: 'do', textContent: why }), cards, won ? el('p', { className: 'won', textContent: won }) : null, good ? null : el('p', { className: 'result no', textContent: `${more ? 'Moss hid some more food in the tent. ' : ''}They are coming back! Fix your plan.` }), el('div', { className: 'row' }, listen([head, came, food, why, won].join(' ')), el('button', { className: 'main', textContent: good ? 'Next' : 'Fix my plan', onclick: () => { play('tap'); done(); } }))); p.classList.add('quiz', 'low'); requestAnimationFrame(() => world.inset = [0, p.getBoundingClientRect().height]); });
  close(); world.steps(); world.cross([]);
  if (!good) { S.wave++; if (!wallOk()) { S.fix = wrong; for (const i of wrong) S.put[i] = null; world.tidy(); S.built = null; S.phase = 'plan'; } else S.phase = 'trick'; save(); return prepare(); }
  if (S.gifts.length < 3) await gift(); S.phase = 'grown'; save(); await secret();
}
async function secret() {
  const s = SECRETS[S.secrets]; if (s && S.round === 1) { world.view = { at: [16.5, .8, 19.5], d: 13, pitch: .5 }; S.secrets++; await talk(s); } await tomorrow();
}
async function gift() {
  const two = Object.keys(GIFTS).filter(k => !S.gifts.includes(k)).slice(0, 2);
  const k = await new Promise(done => { const p = open(el('h2', { textContent: 'Your camp grows!' }), el('p', { className: 'ask', textContent: 'Pick one thing to build for your camp.' }), el('div', { className: 'jobs gifts' }, ...two.map(k => el('button', { onclick: () => { play('tap'); done(k); } }, icon(k), el('b', { textContent: GIFTS[k] })))), el('div', { className: 'row' }, listen(`Pick one thing to build for your camp. ${two.map(k => GIFTS[k]).join(', or ')}.`))); p.classList.add('quiz', 'low'); });
  close(); S.gifts.push(k); save(); note(`built ${GIFTS[k].toLowerCase()}`); const at = { tower: [23, 2, 12], kitchen: [10.6, 1.4, 22.4], flags: [16.8, 2, 11], slide: [22.6, 1, 18.4] }[k]; world.view = { at, d: k === 'flags' ? 18 : 12, pitch: .45 }; await wait(700); world.show(S.gifts); world.burst(at[0], at[1] + 1, at[2], [0xffc247, 0xffffff, 0x8fd06a], 26); play('badge'); await wait(2000);
}
async function tomorrow() {
  const last = raid().path; S.no++; S.i++; if (S.i >= S.list.length) { S.i = 0; S.round++; S.list = nextRound(last); } Object.assign(S, night0()); delete S.fix; save();
  await fade(() => { rebuild(); morning(); }); mode = 'play'; busy = false; goal = ''; lay(); hud(); toast(boss() ? 'Something big is coming. Listen to the scouts!' : `Raid ${S.no}. Listen to the new reports!`, 5000);
}

// --- the start, and coming back to a saved game ------------------------------------------------------------------
// Puts back what was built for this raid, and the food that is left.
function rebuild() { world.tidy(); world.gifts.visible = true; world.show(S.gifts); world.baskets.forEach((b, i) => b.visible = i < S.food); if (S.built) { const { path, w, h } = S.built; world.slots(world.wallAt(path, w, h), WOOD, [1, 1, 1]).forEach(s => world.fill(s)); world.guard(path, w, h); if (S.trick && S.kit && S.phase !== 'trick') world.rigUp(S.trick, path, S.kit); } world.cross(S.put.filter(Boolean)); }
function morning() { world.pack.clear(); world.view = null; world.setNight(0, true); player.put(16.4, .05, 22.4); player.turn = Math.PI; for (const k of Object.keys(SCOUTS)) world.put(k, ...SCOUTS[k]); music.play('camp'); }
async function start() {
  document.activeElement?.blur(); $('title').hidden = true; mode = 'play'; note(S.met ? 'came back to Defend the Camp' : 'started Defend the Camp'); rebuild(); morning(); hud(); lay();
  if (!S.met) { busy = true; await talk([['Moss', 'Raccoons want our food! They come every night.'], ['Moss', 'There are three paths to our camp. Tonight they will use only one of them.'], ['Moss', 'Our scouts know where the raccoons will NOT go. Listen to them first!']]); S.met = true; save(); busy = false; $('sticktip').hidden = false; toast('Walk to a yellow light. Then tap Listen.', 6000); hud(); }
  if (S.phase === 'raid') return fight(); if (S.phase === 'feast') return feast(); if (S.phase === 'after') return after(wallOk() && trickOk()); if (S.phase === 'grown') { busy = true; return secret(); } if (S.phase !== 'reports') return prepare();
}
const HOME = location.pathname.includes('/camp/') ? '../' : null; // A preview has no other game to go back to.
function title() {
  world.view = { at: [16.5, 1, 15.5], d: 27, pitch: .62 }; world.cut = true; rebuild(); music.play('camp');
  $('titlebuttons').replaceChildren(el('button', { className: 'main', textContent: S.met ? `Keep playing: Raid ${S.no}` : 'Play', onclick: () => { play('tap'); start(); } }), HOME ? el('button', { textContent: 'Go to The Ember Trail', onclick: () => { location.href = HOME; } }) : '');
}
function menu() {
  play('tap'); hush(); $('notes').hidden = false; const sw = (name, key, f) => { const b = el('button', { onclick: () => { S[key] = !S[key]; f(S[key]); save(); b.textContent = `${name}: ${S[key] ? 'on' : 'off'}`; play('tap'); } }); b.textContent = `${name}: ${S[key] ? 'on' : 'off'}`; return b; };
  const again = el('button', { textContent: 'Start again from Raid 1', onclick: () => { again.replaceWith(el('span', { textContent: 'Start again? You will lose what you built.' }), el('button', { textContent: 'Yes, start again', onclick: () => { S = { ...fresh(), sound: S.sound, music: S.music }; save(); location.reload(); } })); } });
  notes(el('h2', { textContent: 'Menu' }), el('div', { className: 'row' }, sw('Music', 'music', setMusic), sw('Sounds', 'sound', v => Ember.state.sound = v)), el('div', { className: 'row' }, again), HOME ? el('div', { className: 'row' }, el('button', { textContent: 'Go to The Ember Trail', onclick: () => { save(); location.href = HOME; } })) : null, el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Keep playing', onclick: shut })));
}

// --- buttons and touch -----------------------------------------------------------------------------------------------
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wakeSound, true);
const stopped = () => !$('notes').hidden, frozen = () => !/play|raid/.test(mode) || busy || !$('panel').hidden || stopped();
const controls = new Controls({ zone: $('zone'), base: $('base'), knob: $('knob'), jump: $('jump'), view: $('view'), onLook: d => { if (!frozen()) world.yaw = Math.max(-.7, Math.min(.7, world.yaw - d * .005)); }, onTap: hideWord });
controls.playing = () => !frozen(); controls.onJump = () => { if (!frozen()) player.jump(); }; game.controls = controls;
const act = () => { if (frozen()) return; if (R && !R.boss && !near) return toast(R.list.some(c => c.lit && c.mode !== 'flee') ? 'Too far away. Run closer to a raccoon.' : 'No raccoon is near you. Watch the path!', 2200); if (!near) return; if (near.coon) return shoo(); controls.reset(); near.act(); };
$('act').addEventListener('pointerdown', e => { e.preventDefault(); act(); }); addEventListener('keydown', e => { if ((e.key === 'e' || e.key === 'Enter') && !frozen() && near && e.target === document.body) { e.preventDefault(); act(); } });
$('bsigns').onclick = () => { if (!busy) reports(); }; $('bguide').onclick = () => { if (!busy) guide(); }; $('bmenu').onclick = () => { if (!busy) menu(); }; $('goal').onclick = () => { if (!frozen()) toast($('goaltext').textContent, 3000); };
document.addEventListener('gesturestart', e => e.preventDefault());

// Arrows at the edge of the screen show where a raccoon is that he can't see.
const ARROWS = Array.from({ length: 5 }, () => { const a = el('i', { className: 'arrow', hidden: true }); $('arrows').append(a); return a; });
const point = (n, x, y, red) => { const m = 34, a = ARROWS[n], X = Math.max(m, Math.min(innerWidth - m, x)), Y = Math.max(m + 70, Math.min(innerHeight - m, y)); a.hidden = false; a.classList.toggle('red', !!red); a.style.transform = `translate(${X - 22}px,${Y - 22}px) rotate(${Math.atan2(y - Y, x - X)}rad)`; };
function arrows() {
  let n = 0; if (R && !R.boss && !frozen()) for (const c of R.list) { if (n > 4 || !c.lit || c.mode === 'flee') continue; const [x, y] = world.screen(c.x, 1, c.z); if (x > 0 && x < innerWidth && y > 0 && y < innerHeight) continue; point(n++, x, y, c.basket); }
  if (!frozen()) for (const s of spots) { const [x, y] = world.screen(s.x, 1, s.z); if (n > 4 || x > 0 && x < innerWidth && y > 0 && y < innerHeight) continue; point(n++, x, y); }
  for (; n < 5; n++) ARROWS[n].hidden = true;
}
// When he stands still and doesn't know what to do, the next step comes up again.
const NUDGE = { kip: 'Walk to a yellow light. Then tap Listen.', drum: 'Run to the drum next to the yellow light. Then tap Bang!', thrower: 'Run to the pumpkin thrower next to the yellow light. Then tap Load.' }; NUDGE.wren = NUDGE.moss = NUDGE.kip;
let idle = 0;
function nudge(dt) { if (frozen() || !spots.length || near && player.moving) { idle = 0; return; } idle += dt; if (idle > 12) { idle = 0; toast(near?.act ? `Tap the yellow button: ${near.verb}` : NUDGE[spots[0].id], 6000); } }
let last = performance.now(), walked = 0;
function tick(dt) {
  if (!stopped()) { const l = waits; waits = []; for (const w of l) { w.left -= dt * game.fast; if (w.left <= 0) w.r(); else waits.push(w); } if (R && !R.boss) raidStep(dt); }
  if (!frozen()) {
    if (player.step(dt, controls.read(), world.turn || 0, (x, z) => world.boxes(x, z))) play('jump'); if (player.y < -2) player.put(16.4, .1, 20.5); if (giant && !giant.down) { const dx = player.x - giant.at[0], dz = player.z - giant.at[1]; if (Math.hypot(dx, dz) < 1.9) { player.x += giant.way.dir[0] * dt * 7; player.z += giant.way.dir[1] * dt * 7; } }
    if (player.moving && (walked += dt) > 1.2) $('sticktip').hidden = true;
    const m = world.people.moss.g.position; world.mossTo = mode === 'raid' && Math.hypot(player.x - m.x, player.z - m.z) > 2.6 ? [player.x, player.z] : null;
    near = null; let bd = 9; for (const s of spots) { const d = Math.hypot(player.x - s.x, player.z - s.z); if (d < s.r && d < bd) { bd = d; near = s; } }
    if (R && !R.boss) { let b = 2.9; for (const c of R.list) if (c.kind === 'thief' && /in|out|grab/.test(c.mode)) { const d = Math.hypot(player.x - c.x, player.z - c.z) - (c.basket ? .3 : 0); if (d < b) { b = d; near = { id: 'shoo', coon: c, verb: 'Shoo!', name: '' }; } } }
  } else { near = null; world.mossTo = null; }
  nudge(stopped() ? 0 : dt);
  const a = $('act'), show = near || R && !R.boss && !frozen() && !R.hold; if (a.hidden === !!show) a.hidden = !show; if (show) { const v = near ? near.verb : 'Shoo!', n = near?.name || ''; if (a.lastChild.textContent !== v) a.lastChild.textContent = v; if (a.firstChild.textContent !== n) a.firstChild.textContent = n; const ready = near && (!near.coon || charge <= 0); a.classList.toggle('off', !ready); a.style.setProperty('--full', R && !R.boss ? 1 - charge / CHARGE : 1); }
  const h = world.people.hero; h.g.position.x = player.x; h.g.position.z = player.z; h.base = Math.max(0, player.y); h.turn = player.turn; h.move = !frozen() && player.moving; h.jumping = !player.ground && !frozen(); world.blob.visible = true; world.blob.position.set(player.x, .04, player.z);
  document.body.classList.toggle('raiding', !!R); document.querySelector('#hud nav').classList.toggle('still', busy); arrows(); $('pad').classList.toggle('still', !!building || busy); $('hud').classList.toggle('still', !!building); $('tally').classList.toggle('still', !!tags.length); world.step(stopped() ? 0 : dt); if (tags.length) moveTags();
}
let shown = 0, shownMs = 0;
function loop(now) { requestAnimationFrame(loop); const ms = now - last; last = now; if (game.paused) return; if (ms < 1000 && !frozen()) { world.tune(ms); shown++; shownMs += ms; } for (let left = Math.min(.05, ms / 1000); left > 0; left -= 1 / 60) tick(Math.min(left, 1 / 60)); world.render(); }
const look0 = Ember.state.hero || {}; world.hero({ ...HERO, shirt: look0.shirt ?? HERO.shirt, hat: look0.hat === undefined ? HERO.hat : look0.hat, skin: look0.skin ?? HERO.skin, hair: look0.hair ?? HERO.hair });
world.person('kip', SCOUTS.kip, { shirt: 0xd98a2a, scarf: 0x3fa08a, hair: 0x7a3a1c, skin: 0xe8b48a, hat: 0x6b4426, size: .9 }); world.person('wren', SCOUTS.wren, { shirt: 0x7a68b8, scarf: 0xffc247, hair: 0x1f1a17, skin: 0xb9805a, size: .82 });
player.put(16.4, .05, 22.4); for (const k of Object.keys(SCOUTS)) world.put(k, ...SCOUTS[k]); title(); requestAnimationFrame(loop);
if ('serviceWorker' in navigator && location.protocol === 'https:' && HOME) navigator.serviceWorker.register('../sw.js').catch(() => {});

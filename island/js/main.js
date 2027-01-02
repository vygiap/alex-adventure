// Survival Island: what happens each day, and what the buttons do.
import { Scene, FIRE, TENT, POLE, WOOD, MAT, BOXES, CRAB, ROCK, WALLS, POOL, TOP, high, zOf } from './scene.js';
import { NIGHTS, DAYS, PLACES, SIDES, JOBS, SUMS, POOLS, LETTERS, LOGBOOK, SMALL, SEE } from './days.js';
import { ICONS } from './icons.js';
import { Player, Controls } from '../../js/player.js';
import { $, el, open as openPanel, close as closePanel, talk, speak, play, toast, storyText, words, hideWord, hush, useWorld, music, wakeSound, setMusic } from '../../js/ui.js';
import { count } from '../../js/build.js';
import * as Ember from '../../js/save.js';
import * as log from '../../js/log.js';
import '../../js/send.js';

const plain = p => { $('panel').classList.remove('predict', 'work'); return p; }, open = (...k) => plain(openPanel(...k)), close = () => plain(closePanel());
// --- what is saved. The Ember Trail's own save is read for the scout's clothes, and only the building blocks in it can grow. ---
const KEY = 'ember-island-1', FIRST = ['wind', 'cold', 'tide'], SUNS = 4, LONGEST = 5;
const fresh = () => ({ v: 1, met: false, day: 1, queue: [...FIRST], i: 0, came: {}, phase: 'signs', read: [], say: null, clues: [], suns: SUNS, had: SUNS, done: [], side: null, sums: {}, flags: 0, letters: 0, paid: 0, nights: 0, rounds: 0, sound: true, music: true });
let S = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1 && Array.isArray(s.queue) && NIGHTS[s.queue[s.i]]) S = { ...S, ...s }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
Ember.load(); Ember.state.sound = S.sound; Ember.state.music = S.music;

const world = new Scene($('view')); useWorld(world);
const player = new Player(), HERO = { shirt: 0x3f7fc4, hat: 0x1c5a4e, skin: 0xe0ac7e, hair: 0x3a2a20 };
let mode = 'title', busy = false, job = null, near = null, spots = [], nuts = [], building = null;
const game = window.game = { world, player, get state() { return S; }, get job() { return job; }, get near() { return near; }, get spots() { return spots; }, get nuts() { return nuts; }, get busy() { return busy; }, get building() { return building; }, get mode() { return mode; }, get today() { return today(); }, get pool() { return poolNow(); }, get good() { return ready(); }, get sum() { return game.asked; }, tick, render: () => world.render(), paused: false, fast: 1 };
const wait = ms => new Promise(r => setTimeout(r, ms / game.fast)), kind = () => S.queue[S.i], times = () => S.came[kind()] || 0, today = () => DAYS[kind()][times() % DAYS[kind()].length];
const note = say => log.add('island', { say: `day ${S.day}: ${say}` }); log.hooks.where = () => ({ ch: 'Survival Island', at: `day ${S.day}, ${S.phase}` });
const fade = async f => { $('fade').classList.add('on'); await wait(380); await f(); world.cut = true; await wait(120); $('fade').classList.remove('on'); };
const icon = k => { const i = el('i', { className: 'ic' }); i.innerHTML = ICONS[k] || ''; return i; };
const listen = text => el('button', { textContent: 'Read to me', onclick: () => speak(text) });
const suns = n => { const s = el('span', { className: 'sunrow' }); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${n} sun${n === 1 ? '' : 's'}`); s.innerHTML = ICONS.sun.repeat(n); return s; };

// --- the top of the screen and the lights to walk to -----------------------------------------
const SPOT = { sky: [ROCK[0], ROCK[1]], flag: [POLE[0], POLE[1]] };
const beachAt = () => { const l = today().lines; return l ? [19.4, zOf(l[1])] : /step/.test(today().signs.beach[0]) ? [19.4, zOf(2)] : [CRAB[0], CRAB[1]]; };
function lay() {
  world.unmark(); spots = []; const put = (id, [x, z], verb, name, act, h = 2.3, r = 2) => { spots.push({ id, x, z, verb, name, act, r }); world.mark(id, x, high(Math.round(z)) + h, z); };
  if (S.phase === 'signs') for (const k of Object.keys(PLACES)) { if (!S.read.includes(k)) put(k, k === 'beach' ? beachAt() : SPOT[k], 'Read', PLACES[k], () => readSign(k), k === 'flag' ? 5.2 : 2.4); }
  if (S.phase === 'day' && job) {
    if (job === 'wall') for (const k of Object.keys(WALLS)) put(k, WALLS[k], 'Build', `Next to ${SIDES[k]}`, () => work('wall', k), 1.6, 2.4);
    if (job === 'wood') put('wood', WOOD, 'Stack', 'The woodpile', () => work('wood'), 1.8);
    if (job === 'blanket') put('blanket', MAT, 'Weave', 'The leaf mat', () => work('blanket'), 1.6);
    if (job === 'boxes') put('boxes', BOXES, 'Lift', 'The food boxes', () => work('boxes'), 2.6);
    if (job === 'pools') POOL.forEach((p, i) => put('pool' + i, p, 'Look', 'A rock pool', () => look(i), 1.7));
  }
  if (S.phase === 'day' && !job && !S.suns) put('tent', [TENT[0], TENT[1] + 1.9], 'Sleep', 'The tent', bed, 2.6, 1.9);
}
function hud() {
  const g = S.phase === 'signs' ? `Read the signs: ${S.read.length}\u00a0of\u00a03` : job === 'food' ? `Pick up the coconuts: ${5 - nuts.length} of 5` : job ? JOBS[job].where : S.suns ? 'Choose a job' : 'Go to the tent to sleep';
  $('goaltext').textContent = g; $('day').textContent = `Day ${S.day}`; $('suns').innerHTML = ICONS.sun.repeat(S.suns) + `<u>${ICONS.sun.repeat(Math.max(0, S.had - S.suns))}</u>`; $('suns').setAttribute('aria-label', `${S.suns} suns left`);
  $('bjobs').hidden = S.phase !== 'day'; $('bsigns').hidden = !S.read.length; $('bjobs').classList.toggle('main', S.phase === 'day' && !job && !!S.suns);
  $('hud').hidden = $('pad').hidden = mode !== 'play'; $('pins').hidden = job !== 'pools'; if (job === 'pools') $('pins').replaceChildren(el('p', { textContent: poolNow().clue }));
}
const poolNow = () => POOLS[(S.day + (S.shift || 0)) % POOLS.length];

// --- reading and predicting ----------------------------------------------------------------------
const signCard = (k, props = {}, extra) => el(props.onclick ? 'button' : 'div', { className: 'signcard', ...props }, icon(k), el('span', {}, el('b', { textContent: PLACES[k] }), props.onclick ? today().signs[k][0] : el('span', {}, ...words(today().signs[k][0]))), extra || null);
async function readSign(k) {
  busy = true; const text = today().signs[k][0], t = log.clock(); play('tap');
  await new Promise(done => { const p = open(el('div', { className: 'who' }, icon(k), el('b', { textContent: PLACES[k] })), storyText({ text: [text] }), el('div', { className: 'row' }, listen(text), el('button', { className: 'main', textContent: 'Got it', onclick: done }))); p.classList.add('talk'); world.inset = [0, 0]; world.view = k === 'sky' ? { at: [16, 9.5, 0], d: 25, pitch: .16 } : k === 'flag' ? { at: [18, 5.4, 4], d: 15, pitch: .42 } : null; });
  log.add('read', { what: `the sign "${PLACES[k]}"`, words: text.split(' ').length, secs: log.clock() - t }); close(); world.view = null; play('good'); if (!S.read.includes(k)) S.read.push(k); save(); busy = false;
  if (S.read.length === 3) await predict(); lay(); hud();
}
// He says what is coming, and which two signs prove it. The game doesn't tell him if he is right. The night does.
async function predict() {
  busy = true; const t = log.clock(); let say = null, clues = [];
  await new Promise(done => {
    const ask = () => { const all = Object.keys(PLACES), text = 'What will tonight bring?'; const p = open(el('h2', { textContent: text }), el('div', { className: 'signs' }, ...all.map(k => signCard(k))), el('div', { className: 'answers' }, ...Object.entries(NIGHTS).map(([k, n]) => el('button', { onclick: () => { say = k; play('tap'); prove(); } }, icon(k), el('span', { textContent: n.name })))), el('div', { className: 'row' }, el('button', { textContent: 'Look in the guide', onclick: () => guide() }), listen(all.map(k => today().signs[k][0]).join(' ') + ' ' + text))); p.classList.add('quiz', 'predict'); };
    const prove = () => {
      clues = []; const text = `You say: ${NIGHTS[say].name.toLowerCase()}.`, ok = el('button', { className: 'main', textContent: 'I am sure', disabled: true, onclick: done });
      const cards = Object.keys(PLACES).map(k => { const c = signCard(k, { onclick: () => { play('tap'); clues = clues.includes(k) ? clues.filter(q => q !== k) : clues.length < 2 ? [...clues, k] : clues; cards.forEach(([q, e]) => { e.classList.toggle('on', clues.includes(q)); e.setAttribute('aria-pressed', clues.includes(q)); }); ok.disabled = clues.length < 2; } }); return [k, c]; });
      const p = open(el('h2', { textContent: text }), el('p', { className: 'ask', textContent: 'Which two signs tell you that? Tap them.' }), el('div', { className: 'signs' }, ...cards.map(c => c[1])), el('div', { className: 'row' }, el('button', { textContent: 'Change my answer', onclick: ask }), ok)); p.classList.add('quiz', 'predict');
    };
    ask();
  });
  S.say = say; S.clues = clues; S.secs = Math.round((log.clock() - t) * 10) / 10; S.phase = 'day'; save(); note(`says ${say}, because of ${clues.join(' and ')}`); play('check'); close(); busy = false; lay(); hud(); await jobs();
}
function signs() {
  play('tap'); const open3 = Object.keys(PLACES).filter(k => S.read.includes(k)); hush(); $('notes').hidden = false;
  notes(el('h2', { textContent: 'The signs today' }), el('div', { className: 'signs' }, ...open3.map(k => signCard(k))), S.say ? el('p', { className: 'ask', textContent: `You say: ${NIGHTS[S.say].name.toLowerCase()}.` }) : null, el('div', { className: 'row' }, S.phase === 'day' && !S.done.length && !job ? el('button', { textContent: 'Change my mind', onclick: () => { shut(); predict(); } }) : null, el('button', { className: 'main', textContent: 'Back', onclick: shut })));
}
const notes = (...k) => $('notes').replaceChildren(...k.filter(Boolean));
const shut = () => { $('notes').hidden = true; hideWord(); hush(); };
function guide() {
  play('tap'); hush(); $('notes').hidden = false;
  notes(el('h2', { textContent: 'The Island Guide' }), el('div', { className: 'guide' }, ...Object.entries(NIGHTS).map(([k, n]) => el('div', {}, icon(k), el('div', {}, el('h3', { textContent: n.name }), ...n.guide.map(g => el('p', {}, ...words(g))), el('p', { className: 'prep' }, ...words(n.prep))), el('button', { textContent: 'Read to me', onclick: () => speak([n.name + '.', ...n.guide, n.prep].join(' ')) })))),
    S.letters ? el('h2', { textContent: 'Letters from the bottles' }) : null, ...LETTERS.slice(0, S.letters).map(t => el('div', { className: 'slips' }, storyText({ text: [t] }))), el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Back', onclick: shut }))); $('notes').scrollTop = 0;
}

// --- the jobs ------------------------------------------------------------------------------------------
function jobs() {
  if (S.phase !== 'day') return; busy = true;
  return new Promise(done => {
    const end = () => { close(); busy = false; lay(); hud(); done(); };
    const p = open(el('div', { className: 'top' }, el('h2', { textContent: S.suns ? 'What will you do today?' : 'The sun is going down' }), S.suns ? suns(S.suns) : null), el('p', { className: 'do', textContent: S.suns ? `You say: ${NIGHTS[S.say].name.toLowerCase()}. Each job uses up suns. A night uses up what you make.` : 'Your jobs are done. Go to the tent to sleep.' }),
      el('div', { className: 'jobs' }, ...Object.entries(JOBS).map(([k, j]) => { const was = S.done.includes(k), b = el('button', { className: was ? 'was' : job === k ? 'on' : '', disabled: was || j.suns > S.suns, onclick: () => { play('tap'); job = k; if (k === 'food') drop(); else nutsAway(); if (k === 'pools') world.poolLook(poolNow().pools); end(); toast(k === 'wall' ? 'Where does the wind come from? Build on that side.' : JOBS[k].where + '.', 5000); } }, icon(k), el('span', { textContent: j.name }), was ? el('em', { textContent: 'Done' }) : suns(j.suns)); return b; })),
      el('div', { className: 'row' }, S.suns ? el('button', { textContent: 'Finish the day now', onclick: async () => { play('tap'); if (S.done.length || await sure()) { job = null; nutsAway(); S.suns = 0; save(); note('finished the day early'); } end(); } }) : null, el('button', { className: 'main', textContent: 'Back', onclick: () => { play('tap'); end(); } })));
    p.classList.add('quiz', 'work');
  });
}
const sure = () => new Promise(r => { open(el('h2', { textContent: 'You have not done any jobs.' }), el('p', { className: 'ask', textContent: 'Is your camp ready for tonight?' }), el('div', { className: 'row' }, el('button', { textContent: 'Yes, go to sleep', onclick: () => r(true) }), el('button', { className: 'main', textContent: 'No, I will do a job', onclick: () => r(false) }))); });
function finish(k, extra = '') { S.suns -= JOBS[k].suns; S.done.push(k); job = null; save(); note(`job done: ${JOBS[k].name}${extra}`); play('badge'); lay(); hud(); toast(S.suns ? `Well done! You have ${S.suns} sun${S.suns === 1 ? '' : 's'} left.` : 'The sun is going down. Go to the tent.', 4500, 'good'); world.setNight([.38, .22, .1, 0][Math.min(3, S.suns)]); }

// A sum with a number to type. Each mistake gives more help.
async function sum(q) {
  game.asked = q; let tip = '', go = 0;
  for (;;) { const seen = log.watch(tip ? 2.5 : 0), n = await count(q.title, q.text, q.ask, tip, q.verb), ok = n === q.need; play(ok ? 'good' : 'no'); log.add('answer', { skill: q.skill, ok, go, clue: q.text, ask: q.ask, right: q.need, said: n, why: 'Survival Island', ...seen() }); if (ok) break; go++; tip = `${n} is not right. ${go < 2 ? q.tip : go < 3 ? q.how : q.why + '.'}`; }
  game.asked = null; return !go;
}
const LAYOUT = {
  wall: (q, side) => { const [x, z] = WALLS[side], long = side === 'sea', y = high(Math.round(z)); return { list: Array.from({ length: q.need }, (_, i) => { const a = i % q.w - (q.w - 1) / 2, r = Math.floor(i / q.w); return long ? [x + a, y + r, z] : [x, y + r, z + a]; }), under: q.w, c: [0xa8713f, 0xb77b45, 0x9a6538], size: [1, 1, 1], view: { at: [long ? x : x + (side === 'rocks' ? -1 : 1), y + 1, z], d: 13, yaw: long ? .3 : side === 'rocks' ? -.95 : .95, pitch: .42 } }; },
  wood: q => { const cols = q.need > 24 ? 8 : 6, w = .38; return { list: Array.from({ length: q.need }, (_, i) => [WOOD[0] + (i % cols - (cols - 1) / 2) * w, TOP + .3 + Math.floor(i / cols) * w, WOOD[1]]), under: cols, c: [0x9a6538, 0x8a5a33, 0xb77b45], size: [w * .94, w * .94, 1], view: { at: [WOOD[0], TOP + 1, WOOD[1]], d: 8, yaw: -.25, pitch: .36 } }; },
  blanket: q => ({ list: Array.from({ length: q.need }, (_, i) => [MAT[0] + (i % q.cols - (q.cols - 1) / 2) * .33, TOP + .05, MAT[1] + (Math.floor(i / q.cols) - (q.rows - 1) / 2) * .33]), under: 0, c: [0x4b9950, 0x5aae58, 0x3f8a4a, 0x7cc46a], size: [.31, .08, .31], view: { at: [MAT[0], TOP, MAT[1]], d: 7, pitch: 1.05 } })
};
async function work(k, side) {
  busy = true; play('tap'); world.unmark(); hud(); const q = SUMS[k](times(), k === 'boxes' ? today().lines : 0);
  if (k === 'boxes') { world.view = today().lines ? { at: [17, 1.6, 15], d: 17, pitch: .62 } : null; await sum(q); close(); world.view = null; await fade(() => { world.carry(); player.put(18.4, TOP, 4.6); }); if (today().lines) S.sums.climb = q.need; busy = false; finish('boxes'); return; }
  const at = LAYOUT[k](q, side), [hx, hz] = { wood: [13.4, 10], blanket: [15.8, 9.8], wall: { rocks: [18.6, 9.6], jungle: [11.4, 9.8], sea: [10.2, 9.8] }[side] }[k]; player.put(hx, TOP, hz); player.turn = Math.atan2(at.view.at[0] - hx, at.view.at[2] - hz); world.put('moss', hx + (hx > 15 && k === 'wall' ? -1.2 : k === 'wood' ? 1.3 : -1.2), hz + .5); world.view = at.view; await sum(q); close(); await raise(at, q); if (k === 'wall') { S.side = side; guard(side, q); S.sums.w = q.w; S.sums.h = q.h; } world.view = null; world.slotsDone(); busy = false; clear(); finish(k, k === 'wall' ? ` next to ${SIDES[side]}` : '');
}
// The player must not stand inside something that was just built.
function guard(side, { w, h }) { world.wallSite = world.made.at(-1); const [x, z] = WALLS[side], y = high(Math.round(z)); world.guard = side === 'sea' ? world.wall(x, z, w, 1, y + h) : world.wall(x, z, 1, w, y + h); }
function clear() { const p = player; for (const b of world.solids) if (p.x > b.x0 - .3 && p.x < b.x1 + .3 && p.z > b.z0 - .3 && p.z < b.z1 + .3 && p.y < b.y1 - .05) { p.put(16, TOP + .1, 8.6); return; } }
// Building by hand: a finger over the picture fills the empty places under it.
function raise(at, q) {
  return new Promise(done => {
    const slots = world.slots(at.list, at.c, at.size); let left = slots.length, down = null, over = false; building = slots; const view = $('view'), n = el('b'), cap = $('caption');
    const show = () => { n.textContent = `${left} left`; }; cap.replaceChildren(el('span', { textContent: q.do }), n, el('button', { textContent: 'Moss, help me!', onclick: () => { let i = 0; const h = setInterval(() => { put(slots.find(ready)); if (over || ++i > 99) clearInterval(h); }, 40); } })); cap.hidden = false; show();
    const ready = s => { const i = slots.indexOf(s); return !s.full && (!at.under || i < at.under || slots[i - at.under].full); };
    const put = s => { if (!s || over) return; world.fill(s); left--; play('place'); show(); if (!left) { over = true; for (const [t, f] of on) removeEventListener(t, f, true); cap.hidden = true; building = null; world.burst(at.view.at[0], at.view.at[1] + 1, at.view.at[2], [0xffc247, 0xffffff], 18); play('good'); wait(700).then(done); } };
    const paint = () => { if (!down) return; let best = null, bd = 70; for (const s of slots) if (ready(s)) { const [x, y] = world.onScreen(s.m), d = Math.hypot(x - down[0], y - down[1]); if (d < bd) { bd = d; best = s; } } put(best); };
    const on = [['pointerdown', e => { if (e.target !== view && !e.target.closest?.('#pad')) return; down = [e.clientX, e.clientY]; paint(); }], ['pointermove', e => { if (!down) return; const [a, b] = down, k = Math.min(12, Math.ceil(Math.hypot(e.clientX - a, e.clientY - b) / 24)); for (let i = 1; i <= k; i++) { down = [a + (e.clientX - a) * i / k, b + (e.clientY - b) * i / k]; paint(); } }], ['pointerup', () => down = null], ['pointercancel', () => down = null]]; for (const [t, f] of on) addEventListener(t, f, true); game.place = () => put(slots.find(ready));
  });
}
// Coconuts under the palms.
const NUTS = [[8.2, 10.4], [8.4, 13.2], [10.8, 3.6], [22.4, 12.4], [8, 17.6]];
function drop() { nutsAway(); nuts = NUTS.map(([x, z]) => ({ x, z, m: world.coconut(x, z) })); NUTS.forEach(([x, z], i) => world.mark('nut' + i, x, high(Math.round(z)) + 1.5, z)); }
function nutsAway() { nuts.forEach(n => n.m.removeFromParent()); nuts = []; }
function pickNuts() { for (const n of nuts) if (Math.hypot(player.x - n.x, player.z - n.z) < .95) { n.m.removeFromParent(); nuts = nuts.filter(q => q !== n); world.unmark('nut' + NUTS.findIndex(q => q[0] === n.x && q[1] === n.z)); world.burst(n.x, high(Math.round(n.z)) + .6, n.z, [0x6b4426, 0xffffff], 8); play('spark'); if (!nuts.length) finish('food'); else hud(); return; } }
// The rock pools: the clue stays on the screen. After a wrong pool, a new clue comes with new pools.
async function look(i) {
  busy = true; const q = poolNow(), ok = i === q.right; log.add('answer', { skill: 'clues', ok, go: S.shift || 0, clue: q.clue, why: 'Survival Island' }); world.burst(world.pools[i].x, world.pools[i].y + .4, world.pools[i].z, 0xbfe6f5, 16); play('water');
  if (!ok) { play('no'); toast(`Only water here. The clue said: "${q.clue}" Here is a new clue.`, 7000, 'bad'); S.shift = (S.shift || 0) + 1; await wait(1800); world.poolLook(poolNow().pools); busy = false; hud(); return; }
  S.shift = 0; const n = Math.min(S.letters, LETTERS.length - 1), text = LETTERS[n]; play('good'); await wait(500); await new Promise(done => { const p = open(el('h2', { textContent: 'A letter in a bottle!' }), el('div', { className: 'slips' }, storyText({ text: [text] })), el('p', { className: 'do', textContent: 'Hmm. What could that mean?' }), el('div', { className: 'row' }, listen(text), el('button', { className: 'main', textContent: 'Keep it', onclick: done }))); p.classList.add('talk'); world.inset = [0, 0]; }); close(); S.letters = Math.min(LETTERS.length, S.letters + 1); busy = false; finish('pools');
}

// --- night -----------------------------------------------------------------------------------------------
const ready = () => NIGHTS[kind()].need.every(k => S.done.includes(k)) && (kind() !== 'wind' || S.side === today().from);
async function bed() { S.phase = 'night'; save(); if (shownMs > 5000) note(`speed ${Math.round(shown / shownMs * 1000)} frames a second`); shown = shownMs = 0; await night(); }
async function night() {
  busy = true; mode = 'night'; job = null; $('toast').hidden = true; world.unmark(); hud(); const k = kind(), d = today(), good = ready(), cap = $('caption'), say = async (t, ms) => { cap.replaceChildren(el('span', { textContent: t })); cap.hidden = false; await wait(ms); };
  await fade(() => { rebuild(); player.put(14.6, TOP, 8); player.turn = .5; world.put('moss', 17.4, 8.2); world.mossTo = null; world.setNight(1, true); world.view = { at: [15.6, TOP + 1, 7.5], d: 24, pitch: .55 }; world.setFire(1); document.body.dataset.moon = k === 'tide' ? 'full' : 'thin'; });
  music.play('night'); const camp = world.view; world.view = { at: [16, 7.5, 0], d: 25, pitch: .2 }; world.cut = true; await say('Night comes…', 2600); world.view = camp;
  if (k === 'wind') { const dir = d.from === 'rocks' ? [-1, 0] : d.from === 'jungle' ? [1, 0] : [0, -1]; await say(`The wind blows hard from ${SIDES[d.from]}!`, 300); world.wind.to = dir.map(v => v * 1.35); play('gale'); world.shake = 1.4; await wait(2600); play('wind'); if (good) { world.wobble = 2.4; await wait(2600); } else { world.blow(world.roof, dir); if (S.side) world.blow(world.wallBlocks(), dir); play('crack'); world.shake = 1.6; await wait(3000); } world.wind.to = dir.map(v => v * .3); }
  if (k === 'cold') { const fire = S.done.includes('wood'), all = good; await say('It gets colder and colder. Frost is coming!', 300); world.warm = fire ? 5.2 : 0; world.coldTo = 1; play('hush'); await wait(3200); if (!fire) { world.setFire(0); play('sizzle'); } play('chime2'); await wait(3000); world.shiver = all ? 0 : 2; }
  if (k === 'tide') { const top = d.lines[2] * 2 - d.lines[1]; await say(`The big round moon pulls the sea up. Step ${top - 2}… step ${top - 1}… step ${top}!`, 300); world.view = { at: [16, 1.6, 12], d: 25, pitch: .6 }; world.float = !good; world.seaTo = top + .4; play('current'); await wait(4200); play('splash'); await wait(3000); }
  const b = SEE[k].bad, text = good ? SEE[k].good : k === 'wind' ? b[S.side ? 'side' : 'none'] : k === 'cold' ? b[!S.done.includes('wood') && !S.done.includes('blanket') ? 'both' : !S.done.includes('wood') ? 'wood' : 'blanket'] : b.none;
  play(good ? 'badge' : 'dark'); await say(text, 4200); cap.hidden = true;
  await fade(() => { world.float = false; world.seaTo = 0; world.coldTo = 0; world.wind.to = [.1, 0]; world.setNight(0, true); }); await morning(good, text);
}
// The morning: what happened, which signs told it, and the logbook.
async function morning(good, text) {
  const k = kind(), d = today(), right = S.say === k, proof = Object.keys(PLACES).filter(q => d.signs[q][1]), clued = proof.every(q => S.clues.includes(q)), food = S.done.includes('food'), flag = right && clued, stars = [flag, good, food].filter(Boolean).length; let won = '';
  log.add('answer', { skill: 'predict', ok: right, go: 0, clue: Object.values(d.signs).map(s => s[0]).join(' '), ask: 'What will tonight bring?', right: NIGHTS[k].name, said: NIGHTS[S.say].name, secs: S.secs, why: 'Survival Island' }); if (right) log.add('answer', { skill: 'clues', ok: clued, go: 0, ask: 'Which two signs prove it?', right: proof.join(' and '), said: S.clues.join(' and '), why: 'Survival Island' });
  note(`the night was ${k}. Camp ${good ? 'was ready' : 'was not ready'}, food ${food ? 'found' : 'not found'}, ${flag ? 'flag won' : 'no flag'}`);
  // Each star gives building blocks for the camp in The Ember Trail. The same night is never paid twice, also when the game was closed here.
  if (stars && (S.paid === S.day || Ember.earn(stars * 2))) { if (S.paid !== S.day) { S.paid = S.day; save(); note(`won ${stars * 2} building blocks`); } won = `${stars} star${stars > 1 ? 's' : ''}! You won ${stars * 2} blocks for your camp in The Ember Trail.`; }
  await new Promise(done => {
    const head = right ? 'You were right!' : 'Not what you thought', said = right ? `It was ${NIGHTS[k].name.toLowerCase()}.` : `You said ${NIGHTS[S.say].name.toLowerCase()}. It was ${NIGHTS[k].name.toLowerCase()}.`, tell = right && !clued ? 'Look at the two signs that prove it. You picked a different one.' : right ? 'These two signs told us.' : `These two signs told us. ${NIGHTS[k].why}`;
    const p = open(el('h2', { textContent: head }), el('p', { className: 'ask', textContent: `${said} ${text}` }), el('p', { className: 'do', textContent: tell }), el('div', { className: 'signs' }, ...Object.keys(PLACES).map(q => { const c = signCard(q, {}, S.clues.includes(q) ? el('em', { textContent: 'You picked this' }) : null); c.classList.add(d.signs[q][1] ? 'proof' : 'dim'); return c; })),
      el('ul', { className: 'three' }, ...[[flag, 'You read the signs', 'Read the signs'], [good, 'Your camp was ready', 'Get the camp ready'], [food, 'You found food', 'Find food']].map(([ok, a, b]) => { const l = el('li', { className: ok ? 'on' : '' }, el('span', { textContent: ok ? a : b })); l.prepend(icon('star')); return l; })), won ? el('p', { className: 'won', textContent: won }) : null,
      el('div', { className: 'row' }, listen(`${head} ${said} ${text} ${tell} ${proof.map(q => d.signs[q][0]).join(' ')} ${won}`), el('button', { className: 'main', textContent: 'Next', onclick: () => { play('tap'); done(); } }))); p.classList.add('quiz', 'predict'); play(right ? 'good' : 'no');
  });
  await logbook(k, good); if (flag) S.flags++; const full = food && good; S.nights++;
  // A night that surprised him comes back, with new signs, before the round is over.
  if (!flag && S.queue.length < LONGEST) S.queue.splice(Math.min(S.queue.length, S.i + 2), 0, k);
  S.came[k] = times() + 1; const over = S.i + 1 >= S.queue.length; S.i++; S.day++; if (over) { S.i = 0; S.rounds++; S.queue = shuffled(k); }
  Object.assign(S, { phase: 'signs', read: [], say: null, clues: [], done: [], side: null, sums: {}, had: full ? SUNS : SUNS - 1, suns: full ? SUNS : SUNS - 1 }); save(); close();
  await fade(() => dawn()); if (flag) { play('unlock'); toast('You won a signal flag! It is next to your camp.', 5000, 'good'); await wait(2600); }
  if (over) await ending(); mode = 'play'; busy = false; lay(); hud(); if (!over) toast(full ? `Day ${S.day}. A new day, with new signs!` : `Day ${S.day}. ${food ? 'You slept badly' : 'You are hungry'}, so you have only 3 suns today.`, 5500);
}
const shuffled = last => { const l = [...FIRST]; for (let i = 2; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (l[0] === last) l.push(l.shift()); return l; };
// One sentence that tells the whole day. A wrong one is put right, and he picks again.
function logbook(k, good) {
  const right = LOGBOOK[k][good ? 'good' : 'bad'], small = [...SMALL].sort((a, b) => (a.length * S.day) % 7 - (b.length * S.day) % 7).slice(0, 2), list = [right, ...small]; for (let i = 0; i < S.day % 3; i++) list.push(list.shift()); game.right = right; const t = log.clock(); let go = 0;
  return new Promise(done => { const text = 'Which sentence tells about the whole day?', out = el('div', { className: 'result', hidden: true }), row = el('div', { className: 'signs' }), next = el('button', { className: 'main', textContent: 'Write it down', hidden: true, onclick: () => { play('tap'); done(); } });
    row.append(...list.map(s => { const b = el('button', { className: 'signcard', onclick: () => { const ok = s === right; if (!go || ok) log.add('answer', { skill: 'main', ok, go, clue: 'The logbook', ask: text, right, said: s, secs: log.clock() - t, why: 'Survival Island' }); go++; play(ok ? 'good' : 'no'); out.hidden = false; out.className = 'result ' + (ok ? 'yes' : 'no'); out.replaceChildren(el('span', { textContent: ok ? 'Yes! That is the big thing that happened.' : 'That is true, but it is only a small part of the day.' })); if (ok) { b.classList.add('on'); row.inert = true; next.hidden = false; } else { b.disabled = true; } } }, el('span', { textContent: s })); return b; }));
    const p = open(el('h2', { textContent: 'Your logbook' }), el('p', { className: 'ask', textContent: text }), row, out, el('div', { className: 'row' }, listen(text + ' ' + list.join(' ')), next)); p.classList.add('quiz', 'predict'); });
}
async function ending() {
  world.shake = 2.4; play('quake'); await wait(1700);
  if (S.rounds === 1) { await talk([['Moss', 'Did you feel that? The ground is humming!'], ['Moss', 'Look at the sun. It came up in a new place today.'], ['Moss', 'I think our island is moving!']]); }
  await new Promise(done => { open(el('h2', { textContent: S.rounds === 1 ? 'You did it!' : 'Another round done!' }), el('p', { className: 'ask', textContent: `You have lived through ${S.nights} nights and won ${S.flags} signal flag${S.flags === 1 ? '' : 's'}.` }), el('p', { className: 'do', textContent: S.rounds === 1 ? 'What do you think this island really is? Tell a grown-up your best idea.' : 'The nights come in a new order now.' }), el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Stay for more nights', onclick: () => { play('tap'); close(); done(); } }))); });
}

// --- the start of a day, and coming back to a saved one -------------------------------------------------------
function rebuild() {
  world.resetDay(); const n = times(), again = (k, side) => { const q = SUMS[k](n), at = LAYOUT[k](q, side); world.slots(at.list, at.c, at.size).forEach(s => world.fill(s)); if (k === 'wall') { guard(side, q); } world.slotsDone(k); };
  for (const k of S.done) { if (k === 'boxes') world.carry(); else if (k === 'wall' && S.side) again(k, S.side); else if (LAYOUT[k] && k !== 'wall') again(k); }
}
function dawn() { rebuild(); world.view = null; world.day(kind(), today()); world.setNight(0, true); world.warm = 0; world.flags(S.flags); player.put(16, TOP, 9); player.turn = Math.PI; world.put('moss', 14.6, 9.6); delete document.body.dataset.moon; music.play('sea'); }
async function start() {
  document.activeElement?.blur(); $('title').hidden = true; mode = 'play'; note(S.met ? 'came back to the island' : 'started Survival Island'); dawn(); world.setNight([.38, .22, .1, 0, 0][S.phase === 'day' ? S.suns : 4]); hud(); lay();
  if (!S.met) { busy = true; await talk([['Moss', 'Our boat is gone, but we are safe!'], ['Moss', 'This is our camp now. Every night brings something new.'], ['Moss', 'Read the three signs. They tell us what is coming tonight.']]); S.met = true; save(); busy = false; $('sticktip').hidden = false; toast('Walk to a yellow light. Then tap Read.', 6000); }
  if (S.phase === 'night') return night(); if (S.phase === 'signs' && S.read.length === 3) return predict(); hud();
}
const HOME = location.pathname.includes('/island/') ? '../' : null; // The preview has no other game to go back to.
function title() {
  world.view = { at: [17, 3.4, 9], d: 27, pitch: .5 }; world.cut = true; world.day(kind(), today()); music.play('sea');
  $('titlebuttons').replaceChildren(el('button', { className: 'main', textContent: S.met ? `Keep playing: Day ${S.day}` : 'Play', onclick: () => { play('tap'); start(); } }), HOME ? el('button', { textContent: 'Go to The Ember Trail', onclick: () => { location.href = HOME; } }) : '');
}
function menu() {
  play('tap'); hush(); $('notes').hidden = false; const sw = (name, key, f) => { const b = el('button', { onclick: () => { S[key] = !S[key]; f(S[key]); save(); b.textContent = `${name}: ${S[key] ? 'on' : 'off'}`; play('tap'); } }); b.textContent = `${name}: ${S[key] ? 'on' : 'off'}`; return b; };
  const again = el('button', { textContent: 'Start again from Day 1', onclick: () => { again.replaceWith(el('span', { textContent: 'Start again? You will lose your flags and letters.' }), el('button', { textContent: 'Yes, start again', onclick: () => { S = { ...fresh(), sound: S.sound, music: S.music }; save(); location.reload(); } })); } });
  notes(el('h2', { textContent: 'Menu' }), el('div', { className: 'row' }, sw('Music', 'music', setMusic), sw('Sounds', 'sound', v => Ember.state.sound = v)), el('div', { className: 'row' }, again), HOME ? el('div', { className: 'row' }, el('button', { textContent: 'Go to The Ember Trail', onclick: () => { save(); location.href = HOME; } })) : null, el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Keep playing', onclick: shut })));
}

// --- buttons and touch -----------------------------------------------------------------------------------------
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wakeSound, true);
const frozen = () => mode !== 'play' || busy || !$('panel').hidden || !$('notes').hidden;
const controls = new Controls({ zone: $('zone'), base: $('base'), knob: $('knob'), jump: $('jump'), view: $('view'), onLook: d => { if (!frozen()) world.yaw = Math.max(-.7, Math.min(.7, world.yaw - d * .005)); }, onTap: hideWord });
controls.playing = () => !frozen(); controls.onJump = () => { if (!frozen()) player.jump(); }; game.controls = controls;
const act = () => { if (!frozen() && near) { controls.reset(); near.act(); } };
$('act').onclick = act; addEventListener('keydown', e => { if ((e.key === 'e' || e.key === 'Enter') && !frozen() && near && e.target === document.body) { e.preventDefault(); act(); } });
$('bjobs').onclick = () => { if (!frozen()) { play('tap'); jobs(); } }; $('bsigns').onclick = () => { if (!busy) signs(); }; $('bguide').onclick = () => { if (!busy) guide(); }; $('bmenu').onclick = () => { if (!busy) menu(); };
$('goal').onclick = () => { if (frozen()) return; if (S.phase === 'day' && !job && S.suns) jobs(); else toast($('goaltext').textContent, 3000); };
document.addEventListener('gesturestart', e => e.preventDefault());

let last = performance.now(), walked = 0;
function tick(dt) {
  if (!frozen()) {
    if (player.step(dt, controls.read(), world.turn || 0, (x, z) => world.boxes(x, z))) play('jump'); if (player.y < -.4) { play('splash'); player.put(16, high(22) + .3, 21); }
    if (player.moving && (walked += dt) > 1.2) $('sticktip').hidden = true;
    const m = world.people.moss.g.position; world.mossTo = Math.hypot(player.x - m.x, player.z - m.z) > 2.2 ? [player.x, player.z] : null;
    if (job === 'food') pickNuts(); near = null; let bd = 9; for (const s of spots) { const d = Math.hypot(player.x - s.x, player.z - s.z); if (d < s.r && d < bd) { bd = d; near = s; } }
  } else { near = null; if (mode !== 'play' || busy) world.mossTo = null; }
  const a = $('act'); if (a.hidden === !!near) a.hidden = !near; if (near && a.dataset.at !== near.id) { a.dataset.at = near.id; a.firstChild.textContent = near.name; a.lastChild.textContent = near.verb; }
  const h = world.people.hero; h.g.position.x = player.x; h.g.position.z = player.z; h.base = player.y; h.turn = player.turn; h.move = !frozen() && player.moving; h.jumping = !player.ground && !frozen(); let top = -9; for (const b of world.boxes(player.x, player.z)) if (player.x > b.x0 - .1 && player.x < b.x1 + .1 && player.z > b.z0 - .1 && player.z < b.z1 + .1 && b.y1 <= player.y + .1 && b.y1 > top) top = b.y1; world.blob.visible = top > -5; world.blob.position.set(player.x, top + .04, player.z);
  $('pad').classList.toggle('still', !!building); $('hud').classList.toggle('still', !!building); world.step(dt);
}
let shown = 0, shownMs = 0;
function loop(now) { requestAnimationFrame(loop); const ms = now - last; last = now; if (game.paused) return; if (ms < 1000 && !frozen()) { world.tune(ms); shown++; shownMs += ms; } for (let left = Math.min(.05, ms / 1000); left > 0; left -= 1 / 60) tick(Math.min(left, 1 / 60)); world.render(); }
const look0 = Ember.state.hero || {}; world.hero({ ...HERO, shirt: look0.shirt ?? HERO.shirt, hat: look0.hat === undefined ? HERO.hat : look0.hat, skin: look0.skin ?? HERO.skin, hair: look0.hair ?? HERO.hair });
player.put(16, TOP, 9); world.flags(S.flags); title(); requestAnimationFrame(loop);
if ('serviceWorker' in navigator && location.protocol === 'https:' && HOME) navigator.serviceWorker.register('../sw.js').catch(() => {});

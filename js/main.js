// The chapter: what happens, in what order, and what the buttons do.
import { World, PLOT, PALETTE } from './world.js';
import { PAGES, SKILLS } from './story.js';
import { $, el, open, close, page, play, toast, storyText, hideWord, useWorld, hush } from './ui.js';
import * as P from './puzzles.js';
import * as S from './save.js';

const REWARD = 15;
S.load();
const world = new World($('view')); useWorld(world);
const st = () => S.state;
let busy = false, mode = 'title', pickBlock = 0;

// Each step waits until the player reaches its place, then runs. `set` is what stays changed afterwards.
const STEPS = [
  { goal: 'Look around', now: true, run: async () => { world.look = [16, 5, 7]; await page('arrive1', PAGES); world.look = null; await page('arrive2', PAGES, 'Let\'s go'); } },
  { goal: 'Talk to Ranger Hazel', at: 'hazel', run: async () => { await page('hazel', PAGES); await page('site', PAGES, 'Find the spot'); toast('Three flags mark three spots. Your notebook has the ranger\'s note.', 7000); }, set: () => world.set('flags') },
  { goal: 'Walk to the best spot for the tents', flags: true, run: async () => { await P.pegs(); prize(); }, set: () => { world.set('flags', false); world.set('tents'); } },
  { goal: 'See what Tilly needs at the campfire', at: 'tilly', run: async () => { await page('tilly', PAGES, 'I can help'); await P.benches(); prize(); }, set: () => world.set('benches') },
  { goal: 'Help Sam with the firewood', at: 'sam', run: async () => { await page('sam', PAGES, 'I can help'); await P.logs(); prize(); }, set: () => { world.set('mess', false); world.set('logs'); } },
  { goal: 'Smell what\'s for supper', at: 'fire', run: async () => {
      close(); world.look = [17, 6, 6]; world.setNight(1); play('dark'); await wait(2600); world.beaconOff = true; await wait(1400); play('whistle');
      await page('dark1', PAGES); await page('dark2', PAGES, 'Run to the hut'); world.look = null; },
    set: () => { world.setNight(1); world.beaconOff = true; world.removePerson('hazel'); world.removePerson('wren'); } },
  { goal: 'Find Ranger Hazel at her hut', at: 'hut', run: async () => { await P.hut(); prize(); }, set: () => { world.set('dust'); world.set('chest'); } },
  { goal: 'Follow the silver dust', at: 'creek', run: async () => { await page('creek', PAGES, 'Start hopping'); await P.creek(); prize(); }, set: () => world.set('stones') },
  { goal: 'See where the dust goes', at: 'chest', run: async () => { await page('chest', PAGES, 'Try to open it'); await P.lock(); world.set('chest', false); world.set('chestopen'); await page('ember', PAGES, 'Take the ember'); prize(); },
    set: () => { world.set('chest', false); world.set('chestopen'); hazelBack(); } },
  { goal: 'Take the ember back to the campfire', at: 'fire', run: async () => { await page('back', PAGES); await P.order(); await P.guess(); prize(); await badge(); }, set: () => world.set('ember1') }
];
const wait = ms => new Promise(r => setTimeout(r, ms));
function prize() { st().blocks += REWARD; S.save(); hud(); toast(`You earned ${REWARD} building blocks!`); }
const hazelBack = () => { world.person('hazel', [21, 15], LOOK.hazel); world.face('hazel', [19, 17]); };
const LOOK = {
  hazel: { shirt: 0x5c7a45, scarf: 0xd9480f, legs: 0x5b4a36, hair: 0x9a5a2c, size: 1.18 },
  wren: { shirt: 0x7a68b8, scarf: 0xffc247, hair: 0x1f1a17, skin: 0xb9805a, size: .82, dust: true },
  tilly: { shirt: 0xd64933, scarf: 0x3fa08a, hair: 0xd9a441, skin: 0xf0c7a0 },
  sam: { shirt: 0x3fa08a, scarf: 0xd64933, hair: 0x15110f, skin: 0x8a5a3c }
};
const CHAT = {
  hazel: 'Ranger Hazel gives you a nod. "Eyes open, {hero}."', wren: 'Wren looks up at the beacon, then quickly down at her boots.',
  tilly: 'Tilly is practising her campfire song. It is very loud.', sam: 'Sam says, "I only dropped ONE thing. It just happened to be all the firewood."',
  moss: 'Moss says, "I\'m not lost. I\'m exploring in a circle."'
};

// Rebuild the camp exactly as it was at the saved step.
function restore() {
  for (const n of ['flags', 'tents', 'benches', 'logs', 'dust', 'stones', 'chest', 'chestopen', 'ember1']) world.set(n, false);
  world.blocked = new Set(baseBlocked); world.beaconOff = false; world.look = null; world.setNight(0, true); world.path = [];
  world.set('mess'); for (const [id, p] of [['hazel', [8, 11]], ['wren', [10, 11]], ['tilly', [20, 19]], ['sam', [12, 15]]]) world.person(id, p, LOOK[id]);
  world.face('tilly', [19, 17]); 
  STEPS.slice(0, st().step).forEach(s => s.set?.());
  if (world.nightTo) world.night = 1;
  world.drawPlot(st().placed);
}
const baseBlocked = new Set(world.blocked);

function hud() {
  const s = STEPS[st().step];
  $('goaltext').textContent = s ? s.goal : 'Chapter 1 finished! Build something for camp.';
  $('bbuild').hidden = !(st().blocks || st().placed.length); $('blockcount').textContent = st().blocks;
  $('bsound').textContent = st().sound ? 'Sound on' : 'Sound off';
  world.targetId = mode === 'play' && !busy ? s?.at ?? null : null;
}
async function runStep(s) {
  if (busy) return; busy = true; hud(); world.path = [];
  await s.run(); close(); s.set?.(); st().step++; S.save(); busy = false; hud();
  if (STEPS[st().step]?.now) runStep(STEPS[st().step]);
}
const near = { hazel: 1, tilly: 1, sam: 1, wren: 1 };
function goTo(id) {
  const [x, z] = world.where(id).map(Math.round), s = STEPS[st().step]; world.ping([x, z]);
  world.walk([x, z], { near: near[id] || 0, then: dist => {
    if (busy || mode !== 'play') return; world.face('hero', [x, z]); if (world.people[id]) world.face(id, world.cell('hero'));
    if (s?.flags && ['red', 'blue', 'yellow'].includes(id)) return campsite(id, s);
    if (s?.at === id && dist < 3.2) return runStep(s);
    if (CHAT[id]) toast(CHAT[id]);
  } });
}
// Choosing the campsite: the answer is only in the ranger's note.
function campsite(id, s) {
  if (id === 'yellow') { S.note('site', 'done'); play('good'); toast('Flat, dry, and you can already smell supper. Perfect!'); return runStep(s); }
  S.note('site', 'wrong'); play('no');
  toast(id === 'red' ? 'CRACK! A branch lands right beside you. Moss says, "What did the note say about that old tree?"' : 'Squelch. Your boot sinks into the mud. Moss says, "Read the note again. What did it say about the creek?"', 8000);
}

// --- badge, notebook and grown-ups page --------------------------------------
const BADGE = '<svg class="badge" viewBox="0 0 120 120" role="img" aria-label="Camp Builder badge"><circle cx="60" cy="60" r="56" fill="#1c5a4e"/><circle cx="60" cy="60" r="47" fill="none" stroke="#ffc247" stroke-width="4" stroke-dasharray="7 5"/><path d="M60 28 94 86H26z" fill="#d9480f"/><path d="M60 28 74 86H60z" fill="#a8350a"/><path d="M60 52 72 86H48z" fill="#3a1a0a"/><circle cx="86" cy="36" r="7" fill="#ffc247"/></svg>';
function badge() {
  return new Promise(done => { play('badge'); open(el('h2', { textContent: 'You earned the Camp Builder badge!' }), el('div', { innerHTML: BADGE }),
    el('p', { className: 'ask', textContent: 'Campfire challenge: tell a grown-up the whole story in three sentences. Start with "It was the first night of camp."' }),
    el('p', { textContent: 'One ember is home and five are still missing. Next time: The Broken Bridge.' }),
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Go and build', onclick: () => { done(); setTimeout(build, 50); } }))); });
}
const JOBS = [[3, 'I put up 7 tents. Each tent took 4 pegs.'], [4, 'I set out 8 benches for 40 scouts.'], [5, 'I stacked 24 logs for Sam.'], [8, 'I crossed the creek on the stepping stones.'], [9, 'I opened the chest and found an ember.']];
function notebook() {
  hush(); hideWord(); const n = $('notes'), jobs = JOBS.filter(([k]) => st().step >= k);
  n.replaceChildren(el('div', { className: 'row', style: 'margin:0 0 6px' }, el('h2', { textContent: 'Notebook' }), el('button', { className: 'main', textContent: 'Close', onclick: () => { n.hidden = true; hideWord(); } })),
    ...(jobs.length ? [el('h3', { textContent: 'Jobs I finished' }), el('div', { className: 'story' }, ...jobs.map(([, t]) => el('p', { textContent: t })))] : []),
    ...(st().guess ? [el('h3', { textContent: 'My guess about the note' }), el('p', { textContent: st().guess })] : []),
    ...st().read.flatMap(id => PAGES[id] ? [el('h3', { textContent: PAGES[id].title }), storyText(PAGES[id])] : []));
  n.hidden = false; n.scrollTop = 0;
}
function grownups() {
  const n = $('notes'), row = (...c) => el('tr', {}, ...c.map(t => el('td', { textContent: t }))), L = st().log;
  const rows = Object.entries(SKILLS).filter(([k]) => L[k]).map(([k, [area, name]]) => row(area, name, L[k].done ? 'Yes' : 'Not yet', L[k].wrong, L[k].hints));
  n.replaceChildren(el('div', { className: 'row', style: 'margin:0 0 6px' }, el('h2', { textContent: 'For grown-ups' }), el('button', { className: 'main', textContent: 'Close', onclick: () => n.hidden = true })),
    el('p', { textContent: rows.length ? 'This shows how each puzzle went. A few wrong tries are normal and part of learning.' : 'Nothing here yet. Results appear after the first puzzle.' }),
    rows.length ? el('table', {}, el('thead', {}, el('tr', {}, ...['Area', 'Skill', 'Solved', 'Wrong tries', 'Hints used'].map(t => el('th', { textContent: t })))), el('tbody', {}, ...rows)) : null,
    el('h3', { textContent: 'While they play' }), el('p', { textContent: 'Let them read each page alone first. They can tap any word to hear it. Words with dots underneath also have a meaning. "Read to me" reads the whole page.' }),
    el('p', { textContent: 'Progress is saved only in this browser on this device. Nothing is sent anywhere.' }));
  n.hidden = false; n.scrollTop = 0;
}

// --- free building ---------------------------------------------------------------
let removing = false;
function build() {
  if (busy || mode !== 'play') return; mode = 'build'; world.building = true; document.body.classList.add('building'); world.path = []; $('hud').hidden = true; $('buildbar').hidden = false; removing = false; paint();
  toast('Tap the sandy square to place blocks. Drag to look around.');
}
function paint() {
  $('palette').replaceChildren(...PALETTE.map(([name, c], i) => { const b = el('button', { className: !removing && i === pickBlock ? 'on' : '', onclick: () => { pickBlock = i; removing = false; play('tap'); paint(); } }); b.style.background = '#' + c.toString(16).padStart(6, '0'); b.setAttribute('aria-label', name + ' block'); return b; }));
  $('bremove').classList.toggle('on', removing); $('bdone').textContent = `Done (${st().blocks} left)`;
}
function buildTap(px, py) {
  const t = world.tapPlot(px, py), s = st(); if (!t) return;
  if (removing) { if (!t.hit) return; s.placed = s.placed.filter(b => b !== t.hit); s.blocks++; }
  else { const [x, y, z] = t.at; if (x < 0 || z < 0 || y < 0 || x >= PLOT.n || z >= PLOT.n || y >= PLOT.top) return;
    if (!s.blocks) return toast('You have used all your blocks. Take some away, or solve more puzzles to earn more.'); s.placed.push([x, y, z, pickBlock]); s.blocks--; }
  play('place'); S.save(); world.drawPlot(s.placed); paint();
}
$('bremove').onclick = () => { removing = !removing; play('tap'); paint(); };
$('bdone').onclick = () => { mode = 'play'; world.building = false; document.body.classList.remove('building'); $('buildbar').hidden = true; $('hud').hidden = false; $('toast').hidden = true; hud(); };

// --- title and hero maker -----------------------------------------------------------
const COL = { shirt: [0x3f7fc4, 0xd64933, 0x3f8a5a, 0xe08a2c, 0x7a68b8], hat: [0x1c5a4e, 0xd9480f, 0x27406b, 0xffc247, null], skin: [0xf3cfa8, 0xe0ac7e, 0xb9805a, 0x7d5034], hair: [0x1f1a17, 0x5a3a24, 0xb5792f, 0xb4482a] };
const css = c => c === null ? 'linear-gradient(135deg,#fff 46%,#d9480f 46% 54%,#fff 54%)' : '#' + c.toString(16).padStart(6, '0');
function title() {
  mode = 'title'; world.title = true; $('title').hidden = false; $('hud').hidden = true; $('title').querySelector('h1+p').hidden = false; hud();
  const has = !!st().hero, b = (t, f, m) => el('button', { className: m ? 'main' : '', textContent: t, onclick: () => { play('tap'); f(); } });
  $('titlebuttons').replaceChildren(...(has ? [b(st().step ? 'Keep playing' : 'Start', start, true), b('Change my scout', maker), b('Start again', sure), b('For grown-ups', grownups)] : [b('Make your scout', maker, true), b('For grown-ups', grownups)]));
}
function sure() {
  $('titlebuttons').replaceChildren(el('p', { textContent: 'This clears your story and your buildings. Are you sure?' }),
    el('button', { className: 'main', textContent: 'No, keep my game', onclick: title }), el('button', { textContent: 'Yes, start again', onclick: () => { S.restart(); restore(); title(); } }));
}
function maker() {
  const h = { name: '', shirt: COL.shirt[0], hat: COL.hat[0], skin: COL.skin[1], hair: COL.hair[0], ...st().hero };
  const show = () => { world.hero({ ...h, scarf: 0xffc247 }); world.title = false; world.look = null; };
  const name = el('input', { id: 'heroname', value: h.name, maxLength: 14, placeholder: 'Type a name', autocomplete: 'off', oninput: () => h.name = name.value });
  const sw = (label, key) => { const row = el('div', { className: 'swatches' }); const draw = () => row.replaceChildren(...COL[key].map((c, i) => { const x = el('button', { type: 'button', className: h[key] === c ? 'on' : '', onclick: () => { h[key] = c; play('tap'); draw(); show(); } }); x.style.background = css(c); x.setAttribute('aria-label', c === null ? 'No ' + key : `${label} ${i + 1}`); return x; })); draw(); return el('div', {}, el('label', { textContent: label }), row); };
  $('title').querySelector('h1+p').hidden = true;
  $('titlebuttons').replaceChildren(el('label', { htmlFor: 'heroname', textContent: 'Your scout\'s name' }), name, sw('Shirt', 'shirt'), sw('Cap', 'hat'), sw('Skin', 'skin'), sw('Hair', 'hair'),
    el('button', { className: 'main', textContent: 'Ready', onclick: () => { h.name = name.value.trim() || 'Scout'; st().hero = h; S.save(); start(); } }));
  show();
}
function start() {
  document.activeElement?.blur(); world.hero({ ...st().hero, scarf: 0xffc247 }); world.title = false; $('title').hidden = true; $('hud').hidden = false; mode = 'play'; hud();
  if (STEPS[st().step]?.now) runStep(STEPS[st().step]);
}

// --- buttons and touch ------------------------------------------------------------------
$('bnotes').onclick = () => { play('tap'); notebook(); }; P.setNotes(notebook);
$('bbuild').onclick = () => { play('tap'); build(); };
$('bsound').onclick = () => { st().sound = !st().sound; if (!st().sound) hush(); S.save(); hud(); play('tap'); };
$('bhome').onclick = () => { if (!busy) title(); };
$('goal').onclick = () => { const s = STEPS[st().step]; if (busy) return; if (s?.at) goTo(s.at); else if (s?.flags) { toast('Read the ranger\'s note, then walk to the flag you choose.'); notebook(); } };
let down = null;
const view = $('view');
view.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, last: e.clientX, id: e.pointerId, drag: false }; hideWord(); });
addEventListener('pointermove', e => { if (!down || e.pointerId !== down.id) return; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.drag = true; if (down.drag) world.yaw -= (e.clientX - down.last) * .006; down.last = e.clientX; });
addEventListener('pointercancel', () => down = null);
addEventListener('pointerup', e => {
  if (!down || e.pointerId !== down.id) return; const d = down; down = null; if (d.drag) return;
  if (mode === 'build') return buildTap(e.clientX, e.clientY);
  if (mode !== 'play' || busy) return;
  const s = STEPS[st().step], ids = [...Object.keys(world.people).filter(i => i !== 'hero'), ...(s?.at && !world.people[s.at] ? [s.at] : []), ...(s?.flags ? ['red', 'blue', 'yellow'] : [])];
  const id = world.tapSpot(e.clientX, e.clientY, ids); if (id === 'moss') return toast(CHAT.moss); if (id) return goTo(id);
  const c = world.tapCell(e.clientX, e.clientY); if (!c) return;
  world.ping(c); world.walk(c, { then: () => { const t = STEPS[st().step]; if (!t?.at || busy || mode !== 'play') return; const [a, b] = world.where(t.at), h = world.cell('hero'); if (Math.hypot(a - h[0], b - h[1]) < 1.8) goTo(t.at); } });
});
document.addEventListener('gesturestart', e => e.preventDefault());

// An arrow at the screen edge points to a goal that is out of view.
function arrow() {
  const a = $('arrow'); if (!world.targetId || mode !== 'play') { a.hidden = true; return; }
  const p = world.screen(world.targetId, 1.5); a.hidden = p.in; if (p.in) return;
  const cx = innerWidth / 2, cy = innerHeight / 2, dx = p.x - cx, dy = p.y - cy, k = Math.min((cx - 50) / Math.abs(dx || 1), (cy - 110) / Math.abs(dy || 1));
  a.style.left = cx + dx * k + 'px'; a.style.top = cy + dy * k + 'px'; a.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
}
let last = performance.now();
const game = window.game = { world, STEPS, paused: false, get state() { return st(); }, get busy() { return busy; }, tick(dt) { world.step(dt); arrow(); }, render: () => world.render() };
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!game.paused) { game.tick(dt); game.render(); } }
restore(); world.hero(st().hero ? { ...st().hero, scarf: 0xffc247 } : { shirt: COL.shirt[0], hat: COL.hat[0], scarf: 0xffc247 }); title(); requestAnimationFrame(loop);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

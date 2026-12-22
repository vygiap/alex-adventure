// The chapter: what happens, in what order, and what the buttons do.
import { World, PLOT, PALETTE } from './world.js';
import { Player, Controls } from './player.js';
import { Course } from './course.js';
import { PAGES, TALK, SKILLS } from './story.js';
import { $, el, open, close, page, talk, sign, play, toast, storyText, hideWord, useWorld, hush, music, wakeSound, setMusic } from './ui.js';
import * as P from './puzzles.js';
import * as S from './save.js';

S.load();
const world = new World($('view')); useWorld(world);
const player = new Player(), st = () => S.state, wait = ms => new Promise(r => setTimeout(r, ms));
let busy = false, mode = 'title', pickBlock = 0, course = null, fading = false, safe = [15, 19], path = null, lastChat = 0;

// Each step waits until the player reaches its place, then runs. `set` is what stays changed afterwards.
// A step that returns false was left early, and can be tried again.
const STEPS = [
  { goal: 'Run to Moss the wombat', at: 'moss', run: () => talk(TALK.practice), set: () => { world.set('crates'); showSpark(true); } },
  { goal: 'Jump up the crates and grab the spark', at: 'crate', high: 2, run: async () => { play('spark'); world.burst(11, 3, 21, 0xffc247); showSpark(false); prize(10); await talk(TALK.toGate); }, set: () => showSpark(false) },
  { goal: 'Follow the glowing trail to the scout course', at: 'gate', run: async () => { await talk(TALK.hazel); if (!await runCourse('day')) return false; gear('torch'); await talk(TALK.torch); } },
  { goal: 'Warm up by the campfire', at: 'fire', run: async () => {
      world.look = [17, 6, 6]; world.setNight(1); music.play('night'); play('dark'); await wait(2600); world.beaconOff = true; world.burst(17, 10, 4, 0xffa52e, 20); await wait(1300); play('whistle'); await wait(700);
      await talk(TALK.dark); world.look = null; if (!st().read.includes('beacon')) st().read.push('beacon'); },
    set: () => { world.setNight(1); world.beaconOff = true; world.removePerson('hazel'); world.removePerson('wren'); } },
  { goal: 'Find Ranger Hazel at her hut', at: 'hut', run: async () => { await P.hut(); prize(15); await talk(TALK.dust); }, set: () => world.set('dust') },
  { goal: 'Follow the silver dust', at: 'creek', run: async () => { await talk(TALK.creek); if (!await runCourse('night')) return false; gear('rope'); await talk(TALK.rope); } },
  { goal: 'Take the ember back to the campfire', at: 'fire', run: async () => { await page('back', PAGES); await P.order(); await P.guess(); prize(20); await badge(); }, set: () => world.set('ember1') }
];
const step = () => STEPS[st().step];
const LOOK = {
  hazel: { shirt: 0x5c7a45, scarf: 0xd9480f, legs: 0x5b4a36, hair: 0x9a5a2c, size: 1.18 },
  wren: { shirt: 0x7a68b8, scarf: 0xffc247, hair: 0x1f1a17, skin: 0xb9805a, size: .82, dust: true },
  tilly: { shirt: 0xd64933, scarf: 0x3fa08a, hair: 0xd9a441, skin: 0xf0c7a0 },
  sam: { shirt: 0x3fa08a, scarf: 0xd64933, hair: 0x15110f, skin: 0x8a5a3c }
};
const CHAT = { tilly: 'Tilly is practising her campfire song. It is very loud.', sam: 'Sam says, "Sorry about the blue tower. I was only trying to clean it!"' };

function prize(n) { st().blocks += n; S.save(); hud(); toast(`You earned ${n} building blocks!`); }
function gear(name) { if (!st().gear.includes(name)) st().gear.push(name); dress(); play('badge'); }
function dress(look = st().hero) { const g = st().gear; world.hero({ ...(look || { shirt: COL.shirt[0], hat: COL.hat[0] }), scarf: 0xffc247, torch: g.includes('torch'), rope: g.includes('rope') }); }
let sparkMesh; function showSpark(on) { world.scene.remove(sparkMesh || {}); sparkMesh = on ? world.blocks([[11, 2.9, 21, 0xffc247]], { size: .4, glow: true }) : null; }

// Rebuild the camp exactly as it was at the saved step.
function restore() {
  for (const n of ['crates', 'dust', 'stones', 'ember1']) world.set(n, false);
  world.beaconOff = false; world.look = null; world.setNight(0, true); showSpark(false);
  for (const n of ['tents', 'benches', 'logs', 'gate']) world.set(n);
  for (const [id, p] of [['hazel', [23, 17]], ['wren', [23, 21]], ['tilly', [20, 14]], ['sam', [13, 14]]]) world.person(id, p, LOOK[id]);
  world.face('hazel', [19, 19]); world.face('wren', [19, 19]); world.face('tilly', [19, 17]);
  STEPS.slice(0, st().step).forEach(s => s.set?.());
  if (st().step >= STEPS.length) { world.person('hazel', [21, 16], LOOK.hazel); world.face('hazel', [19, 17]); }
  if (world.nightTo) world.night = 1;
  world.drawPlot(st().placed); player.put(15, 0, 19); safe = [15, 19]; world.yaw = .62; world.cut = true;
  world.people.moss?.g.position.set(19, 0, 20);
}
const song = () => mode === 'course' ? (course.id === 'day' ? 'course' : 'nightrun') : world.nightTo ? 'night' : 'camp';

// --- what is on screen ----------------------------------------------------------------
let bigTimer, bigText = '';
function big(t, ms = 3000) { $('big').textContent = t; $('big').hidden = true; void $('big').offsetWidth; $('big').hidden = false; clearTimeout(bigTimer); bigTimer = setTimeout(() => $('big').hidden = true, ms); }
function hud() {
  const s = step(), g = mode === 'course' ? course.now.goal : s ? s.goal : 'Chapter 1 finished! Open the map to play a course again.';
  $('goaltext').textContent = g; $('tally').hidden = mode !== 'course'; $('bbuild').hidden = mode === 'course' || !(st().blocks || st().placed.length); $('bmap').hidden = mode === 'course'; $('blockcount').textContent = st().blocks;
  if (course) $('sparks').textContent = `★ ${course.got} of ${course.sparks.length}`;
  $('sticktip').hidden = mode !== 'play' || st().step !== 0; $('jump').classList.toggle('pulse', mode === 'play' && st().step === 1);
  world.targetId = mode === 'play' && !busy && s ? s.at : null; world.targetY = s?.high ? 4 : undefined;
  if (mode !== 'title' && (mode === 'course' || !busy) && g !== bigText) { bigText = g; big(g); }
  if (mode !== 'title') music.play(song()); else music.play('camp');
}
async function runStep(s) {
  if (busy) return; busy = true; controls.reset(); hud(); world.trail(null);
  const ok = await s.run(); close(); if (ok !== false) { s.set?.(); st().step++; S.save(); } else player.put(19, 0, 19);
  busy = false; bigText = ''; hud();
}

// --- courses ----------------------------------------------------------------------------
async function fade(change) { fading = true; $('fade').classList.add('on'); await wait(380); change(); await wait(80); $('fade').classList.remove('on'); fading = false; }
const bestKey = (id, hard) => id + (hard ? '-hard' : '');
async function runCourse(id, { hard = false, again = false } = {}) {
  controls.reset(); let done; const ended = new Promise(r => done = r);
  await fade(() => {
    world.trail(null); mode = 'course'; course = new Course(world, id, hard); world.course = course; course.quit = () => done('quit'); course.onEnd = () => done('end');
    world.setNight(id === 'night' ? 1 : 0, true); world.yaw = .2; world.cut = true; course.start(player); world.mossTo = null; $('clock').hidden = !(again && st().clockOn);
    course.onReach = (c, quiet) => { $('helpme').hidden = true; bigText = ''; controls.reset(); if (!quiet && c.sign) sign(c.sign).then(hud); else hud(); };
    course.onSpark = hud; course.onSplash = () => { $('helpme').hidden = course.tries < 4; };
    big(course.now.goal);
  });
  $('toast').hidden = true; course.reach(0);
  const how = await ended, c = course; controls.reset(); $('helpme').hidden = true;
  if (how === 'end') {
    play('badge'); world.burst(player.x, 2, player.z, [0xffc247, 0xd64933, 0x3f7fc4, 0xffffff], 36); await wait(1300);
    const stars = c.stars, n = stars.filter(Boolean).length, k = bestKey(id, hard), b = st().best[k] || { stars: 0, time: null }, first = !b.stars;
    const time = Math.round(c.time * 10) / 10, record = b.time && time < b.time, gain = first ? 10 + n * 5 : Math.max(0, n - b.stars) * 10;
    st().best[k] = { stars: Math.max(n, b.stars), time: Math.min(time, b.time ?? Infinity) }; st().blocks += gain; S.save();
    const retry = await results(c, stars, time, record && !$('clock').hidden, gain, again);
    if (retry) { drop(c); return runCourse(id, { hard, again }); }
    if (id === 'night' && !again) { await page('chest', PAGES, 'Try to open it'); await P.lock(); c.lid.position.z -= .5; c.lid.rotation.x = -.9; world.burst(player.x, 1.4, player.z - 1.4, 0xff9a2c, 24); await page('ember', PAGES, 'Take the ember'); }
  }
  close();
  await fade(() => { drop(c); mode = 'play'; world.course = null; course = null; world.mothAt = null; world.setNight(st().step > 3 ? 1 : 0, true); world.yaw = .62; world.cut = true; const [x, z] = id === 'day' ? [22, 19] : [25, 15]; player.put(x, 0, z); safe = [x, z]; world.people.moss.g.position.set(x - 1, 0, z + 1); });
  hud(); return how === 'end';
}
function drop(c) { c.remove(); }
const star = on => `<svg viewBox="0 0 50 48"><path d="M25 2l7 15 16 2-12 11 3 16-14-8-14 8 3-16L2 19l16-2z" fill="${on ? '#ffc247' : '#dfe8e3'}" stroke="${on ? '#d9480f' : '#b8c9c2'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function results(c, stars, time, record, gain, again) {
  return new Promise(done => {
    const li = (ok, t) => el('li', { className: ok ? 'done' : '', textContent: t });
    open(el('h2', { textContent: c.id === 'day' ? 'You finished the scout course!' : 'You finished the night course!' }), el('div', { className: 'stars', innerHTML: stars.map(star).join('') }),
      el('ul', { className: 'goals' }, li(1, 'Reach the end'), li(stars[1], `3 splashes or fewer. You had ${c.splashes}.`), li(stars[2], `Collect every spark. You found ${c.got} of ${c.sparks.length}.`)),
      el('p', { textContent: [again && st().clockOn ? `Your time was ${clock(time)}.${record ? ' That is your best yet!' : ''}` : '', gain ? `You earned ${gain} building blocks.` : ''].filter(Boolean).join(' ') }),
      el('div', { className: 'row' }, el('button', { textContent: 'Run it again', onclick: () => { close(); done(true); } }), el('button', { className: 'main', textContent: 'Carry on', onclick: () => { play('tap'); done(false); } })));
  });
}
$('helpme').onclick = () => { $('helpme').hidden = true; course?.help(player); toast('Moss carries you past the tricky part. "Hold on to my scarf!"'); };

// --- map, notebook, menu and grown-ups page ---------------------------------------------------
const BADGE = '<svg class="badge" viewBox="0 0 120 120" role="img" aria-label="Camp Builder badge"><circle cx="60" cy="60" r="56" fill="#1c5a4e"/><circle cx="60" cy="60" r="47" fill="none" stroke="#ffc247" stroke-width="4" stroke-dasharray="7 5"/><path d="M60 28 94 86H26z" fill="#d9480f"/><path d="M60 28 74 86H60z" fill="#a8350a"/><path d="M60 52 72 86H48z" fill="#3a1a0a"/><circle cx="86" cy="36" r="7" fill="#ffc247"/></svg>';
function badge() {
  return new Promise(done => { play('badge'); open(el('h2', { textContent: 'You earned the Camp Builder badge!' }), el('div', { innerHTML: BADGE }),
    el('p', { className: 'ask', textContent: 'Campfire challenge: tell a grown-up the whole story in three sentences. Start with "It was the first night of camp."' }),
    el('p', { textContent: 'One ember is home and five are still missing. Next time: The Broken Bridge. The hard routes are open on your map now!' }),
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Finish', onclick: () => done() }))); });
}
const shut = () => { $('notes').hidden = true; hideWord(); hush(); };
function sheet(title, ...kids) { controls.reset(); hush(); hideWord(); const n = $('notes'); n.replaceChildren(el('div', { className: 'row', style: 'margin:0 0 6px' }, el('h2', { textContent: title }), el('button', { className: 'main', textContent: 'Close', onclick: shut })), ...kids.filter(Boolean)); n.hidden = false; n.scrollTop = 0; }
function notebook() {
  sheet('Notebook', ...(st().guess ? [el('h3', { textContent: 'My guess about the note' }), el('p', { textContent: st().guess })] : []),
    ...(st().read.length ? st().read.flatMap(id => PAGES[id] ? [el('h3', { textContent: PAGES[id].title }), storyText(PAGES[id])] : []) : [el('p', { textContent: 'Clues you find will be kept here. You haven\'t found any yet.' })]));
}
const PARTS = [['Learn to run and jump', 2], ['Finish the scout course', 3], ['Find out why the light went out', 5], ['Run the night course and open the chest', 6], ['Bring the ember home', 7]];
function map() {
  const s = st(), now = PARTS.findIndex(p => s.step < p[1]);
  const route = (id, name, open) => el('div', { className: 'route' }, el('h3', { textContent: name }), ...[false, true].map(hard => { const b = s.best[bestKey(id, hard)], ok = open && (!hard || s.gear.includes('rope'));
    return el('div', { className: 'row' }, el('div', { className: 'stars small', innerHTML: [1, 2, 3].map(i => star((b?.stars || 0) >= i)).join('') }), el('span', { textContent: (hard ? 'Hard route' : 'Normal route') + (b?.time && s.clockOn ? `, best ${clock(b.time)}` : '') }),
      el('button', { className: ok ? 'main' : '', disabled: !ok, textContent: ok ? 'Play' : hard ? 'Needs a climbing rope' : 'Not found yet', onclick: async () => { if (busy || mode !== 'play') return; shut(); busy = true; await runCourse(id, { hard, again: true }); busy = false; hud(); } })); }));
  const tick = el('button', { textContent: '', onclick: () => { s.clockOn = !s.clockOn; S.save(); map(); } }); tick.textContent = s.clockOn ? 'Stopwatch: on' : 'Stopwatch: off';
  sheet('Camp map', el('ul', { className: 'goals' }, ...PARTS.map(([t], i) => el('li', { className: now < 0 || i < now ? 'done' : i === now ? 'now' : '', textContent: t }))),
    route('day', 'Scout course', s.step > 2), route('night', 'Night course', s.step > 5), s.step > 2 ? el('div', { className: 'row' }, el('span', { textContent: 'Race your own best time when you play a course again:' }), tick) : null);
}
function menu() {
  const b = (t, f) => el('button', { textContent: t, onclick: () => { f(); play('tap'); } });
  sheet('Menu', el('div', { className: 'choices' }, b(st().music ? 'Music: on' : 'Music: off', () => { setMusic(!st().music); S.save(); menu(); }), b(st().sound ? 'Sounds: on' : 'Sounds: off', () => { st().sound = !st().sound; if (!st().sound) hush(); S.save(); menu(); }),
    mode === 'course' ? b('Leave this course', () => { shut(); close(); course.quit(); }) : !busy ? b('Back to the title', () => { shut(); title(); }) : null, b('For grown-ups', grownups)),
    el('h3', { textContent: 'How to play' }), el('p', { textContent: 'Slide your left thumb to run. Tap Jump to jump. Drag anywhere else to look around. On a computer, use the arrow keys and the space bar.' }));
}
function grownups() {
  const row = (...c) => el('tr', {}, ...c.map(t => el('td', { textContent: t }))), L = st().log, rows = Object.entries(SKILLS).filter(([k]) => L[k]).map(([k, [area, name]]) => row(area, name, L[k].right, L[k].wrong, L[k].hints || 0));
  sheet('For grown-ups', el('p', { textContent: rows.length ? 'This shows how each skill is going. Wrong tries are normal and part of learning.' : 'Nothing here yet. Results appear after the first course.' }),
    rows.length ? el('table', {}, el('thead', {}, el('tr', {}, ...['Area', 'Skill', 'Right', 'Wrong tries', 'Hints used'].map(t => el('th', { textContent: t })))), el('tbody', {}, ...rows)) : null,
    el('h3', { textContent: 'While they play' }), el('p', { textContent: 'Let them read each sign alone first. They can tap any word to hear it, and words with dots underneath also have a meaning. After four splashes in one place, Moss offers to carry them past it.' }),
    el('p', { textContent: 'Progress is saved only in this browser on this device. Nothing is sent anywhere.' }));
}

// --- free building ---------------------------------------------------------------
let removing = false;
function build() {
  if (busy || mode !== 'play') return; mode = 'build'; world.building = true; world.trail(null); document.body.classList.add('building'); $('hud').hidden = $('pad').hidden = true; $('buildbar').hidden = false; removing = false; paint();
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
$('bdone').onclick = () => { mode = 'play'; world.building = false; document.body.classList.remove('building'); $('buildbar').hidden = true; $('hud').hidden = $('pad').hidden = false; $('toast').hidden = true; if (world.placed.some(([x, , z]) => x + PLOT.x === Math.round(player.x) && z + PLOT.z === Math.round(player.z))) player.put(20, 0, 14); hud(); };

// --- title and hero maker -----------------------------------------------------------
const COL = { shirt: [0x3f7fc4, 0xd64933, 0x3f8a5a, 0xe08a2c, 0x7a68b8], hat: [0x1c5a4e, 0xd9480f, 0x27406b, 0xffc247, null], skin: [0xf3cfa8, 0xe0ac7e, 0xb9805a, 0x7d5034], hair: [0x1f1a17, 0x5a3a24, 0xb5792f, 0xb4482a] };
const css = c => c === null ? 'linear-gradient(135deg,#fff 46%,#d9480f 46% 54%,#fff 54%)' : '#' + c.toString(16).padStart(6, '0');
function title() {
  mode = 'title'; world.title = true; world.trail(null); $('title').hidden = false; $('hud').hidden = $('pad').hidden = $('big').hidden = true; $('title').querySelector('h1+p').hidden = false; hud();
  const has = !!st().hero, b = (t, f, m) => el('button', { className: m ? 'main' : '', textContent: t, onclick: () => { play('tap'); f(); } });
  $('titlebuttons').replaceChildren(...(has ? [b(st().step ? 'Keep playing' : 'Start', start, true), b('Change my scout', maker), b('Start again', sure), b('For grown-ups', grownups)] : [b('Make your scout', maker, true), b('For grown-ups', grownups)]));
}
function sure() {
  $('titlebuttons').replaceChildren(el('p', { textContent: 'This clears your story and your buildings. Are you sure?' }),
    el('button', { className: 'main', textContent: 'No, keep my game', onclick: title }), el('button', { textContent: 'Yes, start again', onclick: () => { S.restart(); restore(); title(); } }));
}
function maker() {
  const h = { name: '', shirt: COL.shirt[0], hat: COL.hat[0], skin: COL.skin[1], hair: COL.hair[0], ...st().hero };
  const show = () => { dress(h); world.title = false; world.look = null; };
  const name = el('input', { id: 'heroname', value: h.name, maxLength: 14, placeholder: 'Type a name', autocomplete: 'off', oninput: () => h.name = name.value });
  const sw = (label, key) => { const row = el('div', { className: 'swatches' }); const draw = () => row.replaceChildren(...COL[key].map((c, i) => { const x = el('button', { type: 'button', className: h[key] === c ? 'on' : '', onclick: () => { h[key] = c; play('tap'); draw(); show(); } }); x.style.background = css(c); x.setAttribute('aria-label', c === null ? 'No ' + key : `${label} ${i + 1}`); return x; })); draw(); return el('div', {}, el('label', { textContent: label }), row); };
  $('title').querySelector('h1+p').hidden = true;
  $('titlebuttons').replaceChildren(el('label', { htmlFor: 'heroname', textContent: 'Your scout\'s name' }), name, sw('Shirt', 'shirt'), sw('Cap', 'hat'), sw('Skin', 'skin'), sw('Hair', 'hair'),
    el('button', { className: 'main', textContent: 'Ready', onclick: () => { h.name = name.value.trim() || 'Scout'; st().hero = h; S.save(); start(); } }));
  show();
}
function start() {
  document.activeElement?.blur(); dress(); world.title = false; $('title').hidden = true; $('hud').hidden = $('pad').hidden = false; mode = 'play'; bigText = ''; hud();
  if (!st().step) world.people.moss.g.position.set(19, 0, 20);
}

// --- buttons and touch ------------------------------------------------------------------
addEventListener('pointerdown', wakeSound, true); addEventListener('pointerup', wakeSound, true); addEventListener('keydown', wakeSound, true);
const controls = new Controls({ zone: $('zone'), base: $('base'), knob: $('knob'), jump: $('jump'), view: $('view'), onLook: d => { world.yaw -= d * .006; if (mode === 'course') world.yaw = Math.max(-.8, Math.min(1, world.yaw)); }, onTap: (x, y) => { hideWord(); if (mode === 'build') buildTap(x, y); } });
const frozen = () => fading || !$('panel').hidden || !$('notes').hidden || (mode === 'play' ? busy : mode !== 'course');
controls.playing = () => !frozen();
controls.onJump = () => { if (!frozen()) player.jump(); };
$('bnotes').onclick = () => { play('tap'); notebook(); }; P.setNotes(notebook);
$('bmap').onclick = () => { play('tap'); map(); }; $('bmenu').onclick = () => { play('tap'); menu(); }; $('bbuild').onclick = () => { play('tap'); build(); };
$('goal').onclick = () => { if (!$('panel').hidden) return; play('tap'); if (mode === 'course' && course.now.sign) sign(course.now.sign).then(hud); else big($('goaltext').textContent); };
document.addEventListener('gesturestart', e => e.preventDefault());

// An arrow at the screen edge points to a goal that is out of view.
function arrow() {
  const a = $('arrow'); if (!world.targetId || mode !== 'play') { a.hidden = true; return; }
  const p = world.screen(world.targetId, 1.5); a.hidden = p.in; if (p.in) return;
  const cx = innerWidth / 2, cy = innerHeight / 2, dx = p.x - cx, dy = p.y - cy, k = Math.min((cx - 50) / Math.abs(dx || 1), (cy - 110) / Math.abs(dy || 1));
  a.style.left = cx + dx * k + 'px'; a.style.top = cy + dy * k + 'px'; a.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
}
// Moss runs a little ahead along the trail, then waits.
let guideIn = 0;
function guide(dt) {
  const s = step(), m = world.people.moss; if (mode !== 'play' || busy || !m) { if (mode !== 'course') world.mossTo = null; return; }
  if (!s || s.at === 'moss') { path = null; world.trail(null); world.mossTo = s ? null : Math.hypot(player.x - m.g.position.x, player.z - m.g.position.z) > 2.2 ? [player.x, player.z] : null; if (s) world.face('moss', [player.x, player.z]); return; }
  if ((guideIn -= dt) <= 0) { guideIn = .25; const [x, z] = world.where(s.at).map(Math.round); path = [[player.x, player.z], ...world.route([x, z]).path]; }
  if (path) { world.trail(path); const c = path[Math.min(5, path.length - 1)]; world.mossTo = path.length > 3 ? [c[0] + .5, c[1] + .4] : null; }
}
function play1(dt) {
  if (player.step(dt, controls.read(), world.yaw, course ? () => course.boxes : (x, z) => world.boxes(x, z))) play('jump');
  if (course) { course.update(dt, player); if (!$('clock').hidden) $('clock').textContent = clock(course.time); return; }
  const cell = Math.round(player.x) + ',' + Math.round(player.z);
  if (player.ground && player.y === 0 && !world.blocked.has(cell)) safe = [Math.round(player.x), Math.round(player.z)];
  if (player.y < -.9) { play('splash'); world.burst(player.x, -.6, player.z, 0xbfe6f5); player.put(safe[0], 1, safe[1]); toast('Splash! That creek is cold.', 2000); }
  const s = step(); if (s) { const [x, z] = world.where(s.at), d = Math.hypot(player.x - x, player.z - z); if (s.high ? d < 1 && player.y > 1.6 : d < 1.9) return runStep(s); }
  if (world.time - lastChat > 8) for (const id of ['tilly', 'sam']) if (world.people[id] && Math.hypot(player.x - world.where(id)[0], player.z - world.where(id)[1]) < 1.5) { lastChat = world.time; world.face(id, [player.x, player.z]); toast(CHAT[id]); }
}
let last = performance.now();
function tick(dt) {
  if (!frozen()) play1(dt); else if (!player.ground && mode === 'play') player.step(dt, { x: 0, y: 0 }, 0, (x, z) => world.boxes(x, z));
  guide(dt);
  const h = world.people.hero; if (h) { h.g.position.x = player.x; h.g.position.z = player.z; h.base = player.y; h.turn = player.turn; h.move = !frozen() && player.moving; h.jumping = !player.ground && !frozen() && !course?.wet; h.ride = player.riding && !!course; h.g.scale.y += ((player.crouch && course ? .62 : 1) - h.g.scale.y) * .3; h.g.visible = !(course?.wet);
    let top = -9; for (const b of course ? course.boxes : world.boxes(player.x, player.z)) if (player.x > b.x0 - .1 && player.x < b.x1 + .1 && player.z > b.z0 - .1 && player.z < b.z1 + .1 && b.y1 <= player.y + .1 && b.y1 > top) top = b.y1;
    world.blob.visible = top > -1 && h.g.visible; world.blob.position.set(player.x, top + .04, player.z); }
  world.step(dt); arrow();
}
const game = window.game = { world, player, controls, STEPS, paused: false, get state() { return st(); }, get busy() { return busy; }, get course() { return course; }, get frozen() { return frozen(); }, get fading() { return fading; }, tick, render: () => world.render() };
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!game.paused) { for (let left = dt; left > 0; left -= 1 / 60) tick(Math.min(left, 1 / 60)); game.render(); } }
dress(); restore(); title(); requestAnimationFrame(loop);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

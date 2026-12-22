// The chapter: what happens, in what order, and what the buttons do.
import { World, PLOT, PALETTE } from './world.js';
import { Player, Controls } from './player.js';
import { Trail } from './trail.js';
import { PAGES, TALK, SKILLS, FORKS, ANIMALS, ASK } from './story.js';
import { $, el, open, close, page, talk, sign, play, toast, storyText, hideWord, useWorld, hush, music, wakeSound, setMusic } from './ui.js';
import * as P from './puzzles.js';
import * as B from './build.js';
import * as S from './save.js';

S.load();
const world = new World($('view')); useWorld(world);
const player = new Player(), st = () => S.state, wait = ms => new Promise(r => setTimeout(r, ms));
let busy = false, mode = 'title', pickBlock = 0, trail = null, fading = false, safe = [18, 19], lastChat = 0;

const REWARD = 5, LIVES = 3;
const LOOK = {
  hazel: { shirt: 0x5c7a45, scarf: 0xd9480f, legs: 0x5b4a36, hair: 0x9a5a2c, size: 1.18 },
  wren: { shirt: 0x7a68b8, scarf: 0xffc247, hair: 0x1f1a17, skin: 0xb9805a, size: .82, dust: true },
  tilly: { shirt: 0xd64933, scarf: 0x3fa08a, hair: 0xd9a441, skin: 0xf0c7a0 },
  sam: { shirt: 0x3fa08a, scarf: 0xd64933, hair: 0x15110f, skin: 0x8a5a3c }
};
const CHAT = { tilly: 'Tilly is practising her campfire song. It is very loud.', sam: 'Sam says, "I stacked all that firewood myself. Twice."', hazel: 'Ranger Hazel says, "The other routes are worth a look. Open your map!"' };

function prize(n) { st().blocks += n; S.save(); hud(); toast(`You earned ${n} building blocks!`); }
function gear(name) { if (!st().gear.includes(name)) st().gear.push(name); dress(); play('badge'); }
function dress(look = st().hero) { const g = st().gear; world.hero({ ...(look || { shirt: COL.shirt[0], hat: COL.hat[0] }), scarf: 0xffc247, torch: g.includes('torch'), rope: g.includes('rope') }); }

// The camp at the end of the trail.
function camp() {
  world.beaconOff = true; world.look = null; world.setNight(1, true);
  for (const n of ['tents', 'benches', 'logs']) world.set(n);
  world.set('ember1', st().done); world.set('crates', st().done);
  for (const [id, p] of [['hazel', [21, 16]], ['tilly', [20, 14]], ['sam', [13, 14]]]) { world.person(id, p, LOOK[id]); world.face(id, [19, 17]); }
  world.drawPlot(st().placed); player.put(18, 0, 19); player.turn = .5; safe = [18, 19]; world.yaw = .62; world.cut = true; world.mothAt = null; world.people.moss?.g.position.set(17, 0, 20);
}

// --- what is on screen ----------------------------------------------------------------
const AGAIN = { hut: 'Follow the silver dust past the hut', chest: 'The chest is open. Keep going!' };
let bigTimer, bigText = '';
function big(t, ms = 3000) { $('big').textContent = t; $('big').hidden = true; void $('big').offsetWidth; $('big').hidden = false; clearTimeout(bigTimer); bigTimer = setTimeout(() => $('big').hidden = true, ms); }
function hud() {
  const e = trail?.now.event, g = trail ? (st().seen.includes(e) && AGAIN[e]) || trail.now.goal : 'You made it to camp! Open the map to explore the other routes.';
  $('goaltext').textContent = g; $('tally').hidden = !trail; $('bbuild').hidden = !!trail; $('bmap').hidden = false; $('blockcount').textContent = st().blocks;
  if (trail) { const n = st().run?.lives ?? LIVES; $('lives').replaceChildren(...[1, 2, 3].map(i => el('i', { className: i > n ? 'gone' : '' }))); $('lives').setAttribute('aria-label', `${n} lives left`); const s = trail.sparks.filter(q => q.lane === trail.on), lv = trail.now.level; $('level').textContent = `Level ${lv}`; $('sparks').textContent = `★ ${s.filter(q => q.got).length} of ${s.length}`; $('sparks').hidden = !s.length; }
  $('sticktip').hidden = !trail || st().seen.includes('moved'); $('jump').classList.toggle('pulse', !!trail && trail.now.goal.startsWith('Jump over the fallen') && !st().done);
  if (mode !== 'title' && !busy && g !== bigText) { bigText = g; big(g); }
  music.play(!trail ? (mode === 'title' && !st().done ? 'camp' : 'night') : trail.now.chase || (trail.now.level === 1 && !st().seen.includes('dark')) ? 'course' : 'nightrun');
}

// --- the trail ----------------------------------------------------------------------------
async function fade(change) { fading = true; $('fade').classList.add('on'); await wait(380); change(); await wait(80); $('fade').classList.remove('on'); fading = false; }
const bestKey = (id, hard) => id + (hard ? '-hard' : ''), story = () => !st().done;
// Things that happen the first time a checkpoint is reached.
const EVENTS = {
  start: async () => { await talk(TALK.start.slice(0, 1)); world.vista = true; await talk(TALK.start.slice(1)); world.vista = false; },
  dark: async () => { music.play('night'); play('dark'); world.vista = true; world.setNight(1); await wait(2600); trail.fire.visible = false; await wait(1300); play('whistle'); await wait(900); world.vista = false; await talk(TALK.dark); if (!st().read.includes('beacon')) st().read.push('beacon'); },
  build: async () => talk(TALK.build),
  hut: async () => { await page('hut', PAGES, 'Look for clues'); await P.quiz('Hut clues', ASK.hut, { end: 'Good work!' }); gear('torch'); await talk(TALK.torch); },
  chest: async () => { await page('chest', PAGES, 'Open the chest!'); trail.lid.position.z -= .5; trail.lid.rotation.x = -.9; world.burst(player.x + 1, player.y + 1, player.z - 2, 0xff9a2c, 24); await page('ember', PAGES, 'Take the ember'); await P.quiz('The note', ASK.ember, { end: 'Keep going!' }); gear('rope'); await talk(TALK.rope); }
};
const nightAt = c => c.level === 1 ? (st().seen.includes('dark') || st().done ? .75 : .3) : 1;
// Build the trail and set the player down at a checkpoint.
// Every play has three lives. `run` is a play that is being continued after a break.
async function walk(id, hard = false, run = null) {
  st().run = run?.lives > 0 ? run : { id, hard, from: id, lives: LIVES };
  controls.reset(); mode = 'trail';
  await fade(() => {
    leave(); trail = new Trail(world, hard); world.course = trail; world.mossTo = null; world.yaw = .08; world.cut = true; document.body.classList.add('wild');
    const i = trail.index(id); trail.start(player, i); trail.fire.visible = !st().seen.includes('dark') || st().done; world.setNight(nightAt(trail.cps[i]), true);
    trail.onReach = reached; trail.onSpark = hud; trail.onSplash = splashed; trail.onAnimal = greet; trail.onGate = gate; trail.onSite = make; if (st().seen.includes('chest')) { trail.lid.position.z -= .5; trail.lid.rotation.x = -.9; } trail.onEnd = arrive;
  });
  hello.clear(); $('toast').hidden = true; reached(trail.now, false, null);
}
function leave() { world.desk = null; if (!trail) return; trail.remove(); trail = null; world.course = null; world.mothAt = null; document.body.classList.remove('wild'); $('helpme').hidden = true; }
async function reached(c, quiet, was) {
  $('helpme').hidden = true; if (quiet) return; bigText = '';
  st().run.id = c.id; S.save(); world.setNight(nightAt(c));
  if (c.merge) { finishRoute(was); return hud(); }
  const ev = c.event; if (ev && story() && !st().seen.includes(ev)) { busy = true; controls.reset(); hud(); await EVENTS[ev](); close(); st().seen.push(ev); S.save(); busy = false; if (!trail) return; }
  if (c.sign && !c.fork) { controls.reset(); await sign(c.sign); if (!trail) return; }
  hud();
}
// A gate asks its questions. After the chest has been opened, the key doors ask ordinary questions instead.
async function gate(g) {
  if (busy) return; busy = true; controls.reset(); const key = g.key && !st().seen.includes('chest');
  await P.quiz(key || !g.key ? g.title : 'Stone door', key || !g.key ? g.topics : [['table', 'word', 'fraction'][g.key - 1]], { hard: trail.hard, end: key ? 'Take the key!' : 'Open the gate!' });
  g.lift(); busy = false; if (key) { play('badge'); toast(`You found key ${g.key} of 3!`, 3000, 'good'); } S.save(); hud();
}
// Building uses the player's own blocks. An exact count gets them all back, and Moss lends any that are missing.
async function make(s) {
  if (busy) return; busy = true; controls.reset(); s.start(); const { used, exact } = await B.construct(s); s.finish(); const lent = Math.max(0, used - st().blocks);
  if (!exact) st().blocks = Math.max(0, st().blocks - used); play('badge'); S.save(); busy = false; hud();
  toast(exact ? `Exactly ${used}! You get all your blocks back. ${s.praise}` : `Built! You used ${used - lent} of your blocks.${lent ? ` Moss gave you ${lent}.` : ''}`, 4500, exact ? 'good' : '');
}
// Three right answers in a row, each on the first try, win a life back.
P.hooks.answered = ok => {
  const r = st().run; if (!r) return ''; if (!ok) { r.streak = 0; S.save(); return ''; }
  r.streak = (r.streak || 0) + 1; st().blocks += 1; let t = r.streak === 2 ? `2 in a row! One more ${r.lives < LIVES ? 'wins a life back' : 'wins 5 blocks'}.` : '';
  if (r.streak === 3) { r.streak = 0; if (r.lives < LIVES) { r.lives++; t = '3 in a row! You won a life back.'; } else { st().blocks += 5; t = '3 in a row! You won 5 blocks.'; } play('badge'); hud(); }
  S.save(); return t;
};
// A splash or a wild animal costs one life. With none left, the play starts again from its beginning.
async function splashed(a) {
  const r = st().run; r.lives--; S.save(); hud(); play('heart'); $('helpme').hidden = trail.tries < 2 || r.lives < 1;
  const left = r.lives === 1 ? 'This is your last life!' : `${r.lives} lives left.`;
  if (r.lives > 0) { if (a || $('toast').hidden) toast(`${a ? a.kind === 'moth' ? 'The moths caught you! Keep running.' : `Ouch! Don't touch the ${ANIMALS[a.kind].name.toLowerCase()}.` : 'Splash!'} ${left}`, 3500, a ? 'bad' : ''); return; }
  busy = true; controls.reset(); const { from, hard } = r, level = trail.now.level; await wait(1300); st().run = null; S.save();
  await new Promise(done => open(el('h2', { textContent: 'Out of lives!' }), storyText({ text: [`You made it to level ${level}. Good try! Now you know what is ahead.`, 'Tip: get 3 questions right in a row to win a life back.'] }),
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Start again', onclick: () => { play('tap'); done(); } }))));
  close(); busy = false; await walk(from, hard);
}
// Meet an animal. The first time, its fact goes in the notebook. Wild ones only need to be seen, not touched.
const NOISE = { cow: 'moo', chicken: 'cluck', kangaroo: 'thump', wombat: 'grunt', bat: 'screech' }, hello = new Set();
function greet(a) {
  const news = !st().met.some(id => id.startsWith(a.kind)); play(NOISE[a.kind]); if (hello.has(a.id)) return; hello.add(a.id); const [kind, i] = a.id.split('-'), fresh = !st().met.includes(a.id), g = a.g.position;
  if (fresh) { st().met.push(a.id); st().blocks += 1; S.save(); if (!a.wild) world.burst(g.x, g.y + 1.2, g.z, [0xff7a90, 0xffc247], 10); } if (!a.wild) toast(`${ANIMALS[kind].name}: ${ANIMALS[kind].facts[i]}`, 6500); else if (news) toast(ANIMALS[kind].tip, 5000, 'bad');
}
// Stars for the route that was just walked.
function finishRoute(id) {
  if (!id) return; const stars = trail.stars(id), n = stars.filter(Boolean).length, k = bestKey(id, trail.hard), old = st().best[k] || 0, gain = old ? Math.max(0, n - old) * REWARD : 5 + n * REWARD;
  st().best[k] = Math.max(n, old); st().blocks += gain; S.save(); play('badge'); world.burst(player.x, player.y + 2, player.z, [0xffc247, 0xd64933, 0x3f7fc4, 0xffffff], 30);
  const b = $('prize'); b.innerHTML = `<div class="stars">${stars.map(star).join('')}</div>`; b.append(el('b', { textContent: `${NAMES[id]} path finished!` }), el('span', { textContent: !stars[1] ? `You had ${trail.splashes} accidents. Only 1 or none earns another star.` : !stars[2] ? 'Find every spark for the last star.' : 'Every star on this path!' }), gain ? el('span', { textContent: `You earned ${gain} building blocks.` }) : '');
  b.hidden = false; clearTimeout(prizeTimer); prizeTimer = setTimeout(() => b.hidden = true, 5500);
}
let prizeTimer; const NAMES = Object.fromEntries(FORKS.flatMap(f => f[1]));
async function arrive() {
  if (busy) return; busy = true; controls.reset(); play('badge'); world.burst(player.x, 2, player.z, [0xffc247, 0xd64933, 0x3f7fc4, 0xffffff], 36); await wait(1400); const first = story();
  await fade(() => { leave(); mode = 'camp'; camp(); });
  if (first) { hud(); await page('back', PAGES); prize(20); st().done = true; st().run = null; S.save(); world.set('ember1'); world.set('crates'); await badge(); close(); }
  else { st().run = null; S.save(); }
  busy = false; bigText = ''; hud();
}
const star = on => `<svg viewBox="0 0 50 48"><path d="M25 2l7 15 16 2-12 11 3 16-14-8-14 8 3-16L2 19l16-2z" fill="${on ? '#ffc247' : '#dfe8e3'}" stroke="${on ? '#d9480f' : '#b8c9c2'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
$('helpme').onclick = () => { $('helpme').hidden = true; trail?.help(player); toast('Moss carries you past the tricky part. "Hold on to my scarf!"'); };

// --- map, notebook, menu and grown-ups page ---------------------------------------------------
const BADGE = '<svg class="badge" viewBox="0 0 120 120" role="img" aria-label="Trail Finder badge"><circle cx="60" cy="60" r="56" fill="#1c5a4e"/><circle cx="60" cy="60" r="47" fill="none" stroke="#ffc247" stroke-width="4" stroke-dasharray="7 5"/><path d="M60 28 94 86H26z" fill="#d9480f"/><path d="M60 28 74 86H60z" fill="#a8350a"/><path d="M60 52 72 86H48z" fill="#3a1a0a"/><circle cx="86" cy="36" r="7" fill="#ffc247"/></svg>';
function badge() {
  return new Promise(done => { play('badge'); open(el('h2', { textContent: 'You earned the Trail Finder badge!' }), el('div', { innerHTML: BADGE }),
    el('p', { className: 'ask', textContent: 'Campfire challenge: tell a grown-up the story in three sentences.' }),
    el('p', { textContent: 'One ember is home. Five are still missing! Your map now shows every route, and the hard trail is open.' }),
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Finish', onclick: () => done() }))); });
}
const shut = () => { $('notes').hidden = true; hideWord(); hush(); };
function sheet(title, ...kids) { controls.reset(); hush(); hideWord(); const n = $('notes'); n.replaceChildren(el('div', { className: 'row', style: 'margin:0 0 6px' }, el('h2', { textContent: title }), el('button', { className: 'main', textContent: 'Close', onclick: shut })), ...kids.filter(Boolean)); n.hidden = false; n.scrollTop = 0; }
function notebook() {
  sheet('Notebook', ...(st().read.length ? st().read.flatMap(id => PAGES[id] ? [el('h3', { textContent: PAGES[id].title }), storyText(PAGES[id])] : []) : [el('p', { textContent: 'Clues you find will be kept here. You haven\'t found any yet.' })]),
    el('h3', { textContent: `Animals I met: ${st().met.length} of ${Object.values(ANIMALS).flatMap(a => a.facts).length}` }), st().met.length ? el('div', { className: 'met' }, ...Object.entries(ANIMALS).flatMap(([k, a]) => a.facts.map((f, i) => st().met.includes(`${k}-${i}`) ? el('div', {}, el('b', { textContent: a.name }), storyText({ text: [f] })) : null).filter(Boolean))) : el('p', { textContent: 'Find animals on the trail to fill this page.' }));
}
// The map shows every fork. Once camp is found, any part of the trail can be walked again.
function map() {
  const s = st(), free = s.done, hard = map.hard && s.gear.includes('rope');
  const card = ([name, routes], i) => { const found = routes.filter(([id]) => s.best[bestKey(id, hard)]).length;
    return el('div', { className: 'route' }, el('h3', { textContent: `Level ${i + 1}: ${name}` }), el('div', { className: 'paths' }, ...routes.map(([id, n]) => { const b = s.best[bestKey(id, hard)] || 0, now = trail && trail.on === id;
      return el('div', { className: now ? 'now' : '' }, el('b', { textContent: b || now || free ? n : 'Not found yet' }), el('div', { className: 'stars small', innerHTML: [1, 2, 3].map(k => star(b >= k)).join('') })); })),
      free ? el('div', { className: 'row' }, el('span', { textContent: `${found} of ${routes.length} routes finished` }), el('button', { className: 'main', textContent: 'Start here', onclick: () => { if (busy) return; shut(); walk('fork' + (i + 1), hard); } })) : null); };
  sheet('Trail map', el('p', { textContent: free ? 'Pick a place to start. Can you finish every route?' : 'The trail forks three times on the way to camp. You can come back and try the other routes later.' }), ...FORKS.map(card),
    free ? el('div', { className: 'row' }, el('button', { textContent: hard ? 'Trail: hard' : 'Trail: normal', onclick: () => { map.hard = !hard; map(); } }), el('button', { textContent: 'Walk the whole trail', onclick: () => { if (busy) return; shut(); walk('main-0', hard); } }), trail ? el('button', { textContent: 'Go to camp', onclick: goCamp }) : null) : null);
}
const goCamp = async () => { if (busy) return; shut(); close(); st().run = null; S.save(); await fade(() => { leave(); mode = 'camp'; camp(); }); bigText = ''; hud(); };
function menu() {
  const b = (t, f) => el('button', { textContent: t, onclick: () => { f(); play('tap'); } });
  sheet('Menu', el('div', { className: 'choices' }, b(st().music ? 'Music: on' : 'Music: off', () => { setMusic(!st().music); S.save(); menu(); }), b(st().sound ? 'Sounds: on' : 'Sounds: off', () => { st().sound = !st().sound; if (!st().sound) hush(); S.save(); menu(); }),
    !busy && !fading ? b('Back to the title', () => { shut(); close(); title(); }) : null, b('For grown-ups', grownups)),
    el('h3', { textContent: 'How to play' }), el('p', { textContent: 'Slide your left thumb to run. Tap Jump to jump. Drag anywhere else to look around. On a computer, use the arrow keys and the space bar.' }));
}
function grownups() {
  const row = (...c) => el('tr', {}, ...c.map(t => el('td', { textContent: t }))), L = st().log, rows = Object.entries(SKILLS).filter(([k]) => L[k]).map(([k, [area, name]]) => row(area, name, L[k].right, L[k].wrong));
  sheet('For grown-ups', el('p', { textContent: rows.length ? 'This shows how each skill is going. Wrong tries are normal and part of learning.' : 'Nothing here yet. Results appear after the first puzzle.' }),
    rows.length ? el('table', {}, el('thead', {}, el('tr', {}, ...['Area', 'Skill', 'Right', 'Wrong tries'].map(t => el('th', { textContent: t })))), el('tbody', {}, ...rows)) : null,
    rows.length ? el('h3', { textContent: 'Level of the questions' }) : null, rows.length ? el('p', { textContent: Object.entries({ maths: 'Maths', read: 'Reading' }).map(([k, n]) => `${n}: ${st().learn.levels[k] || 1} of ${P.LEVELS[k]}`).join('. ') + '.' }) : null,
    st().learn.again.length ? el('h3', { textContent: 'Missed, and coming back soon' }) : null, ...st().learn.again.map(q => el('p', { textContent: `${q.clue ? q.clue + ' ' : ''}${q.ask} (${q.options[0]})` })),
    el('h3', { textContent: 'While they play' }), el('p', { textContent: 'Let them read each sign alone first. They can tap any word to hear it, and words with dots underneath also have a meaning. Each play has three lives, and a splash or a wild animal costs one. Gates only open when the questions are answered. A missed question comes back later, and the questions get harder or easier to suit your child. Three right in a row wins a life back. On the trail they also build bridges and steps, and must work out how many blocks to take. After two accidents in one place, Moss offers to carry them past it.' }),
    el('p', { textContent: 'Progress is saved only in this browser on this device. Nothing is sent anywhere.' }));
}

// --- free building ---------------------------------------------------------------
let removing = false;
function build() {
  if (busy || mode !== 'camp') return; mode = 'build'; world.building = true; document.body.classList.add('building'); $('hud').hidden = $('pad').hidden = true; $('buildbar').hidden = false; removing = false; paint();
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
$('bdone').onclick = () => { mode = 'camp'; world.building = false; document.body.classList.remove('building'); $('buildbar').hidden = true; $('hud').hidden = $('pad').hidden = false; $('toast').hidden = true; if (world.placed.some(([x, , z]) => x + PLOT.x === Math.round(player.x) && z + PLOT.z === Math.round(player.z))) player.put(20, 0, 14); hud(); };

// --- title and hero maker -----------------------------------------------------------
const COL = { shirt: [0x3f7fc4, 0xd64933, 0x3f8a5a, 0xe08a2c, 0x7a68b8], hat: [0x1c5a4e, 0xd9480f, 0x27406b, 0xffc247, null], skin: [0xf3cfa8, 0xe0ac7e, 0xb9805a, 0x7d5034], hair: [0x1f1a17, 0x5a3a24, 0xb5792f, 0xb4482a] };
const css = c => c === null ? 'linear-gradient(135deg,#fff 46%,#d9480f 46% 54%,#fff 54%)' : '#' + c.toString(16).padStart(6, '0');
function title() {
  mode = 'title'; world.title = true; world.vista = false; $('title').hidden = false; $('hud').hidden = $('pad').hidden = $('big').hidden = true; $('title').querySelector('h1+p').hidden = false; hud();
  const has = !!st().hero, b = (t, f, m) => el('button', { className: m ? 'main' : '', textContent: t, onclick: () => { play('tap'); f(); } });
  $('titlebuttons').replaceChildren(...(has ? [b(st().run || st().done ? 'Keep playing' : 'Start', start, true), b('Change my scout', maker), b('Start again', sure), b('For grown-ups', grownups)] : [b('Make your scout', maker, true), b('For grown-ups', grownups)]));
}
function sure() {
  $('titlebuttons').replaceChildren(el('p', { textContent: 'This clears your story and your buildings. Are you sure?' }),
    el('button', { className: 'main', textContent: 'No, keep my game', onclick: title }), el('button', { textContent: 'Yes, start again', onclick: () => { S.restart(); leave(); camp(); title(); } }));
}
function maker() {
  const h = { name: '', shirt: COL.shirt[0], hat: COL.hat[0], skin: COL.skin[1], hair: COL.hair[0], ...st().hero };
  const show = () => { dress(h); world.title = !!trail; world.look = null; };
  const name = el('input', { id: 'heroname', value: h.name, maxLength: 14, placeholder: 'Type a name', autocomplete: 'off', oninput: () => h.name = name.value });
  const sw = (label, key) => { const row = el('div', { className: 'swatches' }); const draw = () => row.replaceChildren(...COL[key].map((c, i) => { const x = el('button', { type: 'button', className: h[key] === c ? 'on' : '', onclick: () => { h[key] = c; play('tap'); draw(); show(); } }); x.style.background = css(c); x.setAttribute('aria-label', c === null ? 'No ' + key : `${label} ${i + 1}`); return x; })); draw(); return el('div', {}, el('label', { textContent: label }), row); };
  $('title').querySelector('h1+p').hidden = true;
  $('titlebuttons').replaceChildren(el('label', { htmlFor: 'heroname', textContent: 'Your scout\'s name' }), name, sw('Shirt', 'shirt'), sw('Cap', 'hat'), sw('Skin', 'skin'), sw('Hair', 'hair'),
    el('button', { className: 'main', textContent: 'Ready', onclick: () => { h.name = name.value.trim() || 'Scout'; st().hero = h; S.save(); start(); } }));
  show();
}
function start() {
  document.activeElement?.blur(); dress(); world.title = false; $('title').hidden = true; $('hud').hidden = $('pad').hidden = false; bigText = '';
  if (trail) { mode = 'trail'; return hud(); }
  if (st().done && !st().run) { mode = 'camp'; camp(); return hud(); }
  const r = st().run; if (r && !r.from) Object.assign(r, { from: 'main-0', lives: LIVES });
  walk((r?.lives > 0 ? r.id : r?.from) ?? 'main-0', r?.hard, r);
}

// --- buttons and touch ------------------------------------------------------------------
addEventListener('pointerdown', wakeSound, true); addEventListener('pointerup', wakeSound, true); addEventListener('keydown', wakeSound, true);
const controls = new Controls({ zone: $('zone'), base: $('base'), knob: $('knob'), jump: $('jump'), view: $('view'), onLook: d => { if (world.desk) return; world.yaw -= d * .006; if (trail) world.yaw = Math.max(-.9, Math.min(.9, world.yaw)); }, onTap: (x, y) => { hideWord(); if (mode === 'build') buildTap(x, y); } });
const frozen = () => fading || !$('panel').hidden || !$('notes').hidden || busy || !(mode === 'trail' || mode === 'camp');
controls.playing = () => !frozen();
controls.onJump = () => { if (!frozen()) player.jump(); };
$('bnotes').onclick = () => { play('tap'); notebook(); };
$('bmap').onclick = () => { play('tap'); map(); }; $('bmenu').onclick = () => { play('tap'); menu(); }; $('bbuild').onclick = () => { play('tap'); build(); };
$('goal').onclick = () => { if (!$('panel').hidden) return; play('tap'); if (trail?.now.sign) sign(trail.now.sign).then(hud); else big($('goaltext').textContent); };
document.addEventListener('gesturestart', e => e.preventDefault());

function move(dt) {
  if (player.step(dt, controls.read(), world.yaw, trail ? (x, z) => trail.near(z) : (x, z) => world.boxes(x, z))) play('jump');
  if (trail) { trail.update(dt, player); if (!st().seen.includes('moved') && player.moving && -player.z > 4) { st().seen.push('moved'); hud(); }
    // The camera drifts back behind the player.
    if (player.moving) world.yaw += (.08 - world.yaw) * dt * .5; return; }
  if (player.ground && player.y === 0 && !world.blocked.has(Math.round(player.x) + ',' + Math.round(player.z))) safe = [Math.round(player.x), Math.round(player.z)];
  if (player.y < -.9) { play('splash'); world.burst(player.x, -.6, player.z, 0xbfe6f5); player.put(safe[0], 1, safe[1]); toast('Splash! That creek is cold.', 2000); }
  const m = world.people.moss.g.position; world.mossTo = Math.hypot(player.x - m.x, player.z - m.z) > 2.2 ? [player.x, player.z] : null;
  if (world.time - lastChat > 8) for (const id of Object.keys(CHAT)) if (world.people[id] && Math.hypot(player.x - world.where(id)[0], player.z - world.where(id)[1]) < 1.5) { lastChat = world.time; world.face(id, [player.x, player.z]); toast(CHAT[id]); }
}
let last = performance.now();
let held = false;
function tick(dt) {
  // A short safe time after every panel, in case an animal wandered over while it was open.
  if (frozen()) held = true; else if (held) { held = false; if (trail) trail.calm = Math.max(trail.calm || 0, 1); }
  if (!frozen()) move(dt); else if (!trail) world.mossTo = null;
  trail?.live(dt, player);
  const h = world.people.hero; if (h) { h.g.position.x = player.x; h.g.position.z = player.z; h.base = player.y; h.turn = player.turn; h.move = !frozen() && player.moving; h.jumping = !player.ground && !frozen() && !trail?.wet; h.ride = player.riding && !!trail; h.g.scale.y += ((player.crouch && trail ? .62 : 1) - h.g.scale.y) * .3; h.g.visible = !(trail?.wet);
    let top = -9; for (const b of trail ? trail.near(player.z) : world.boxes(player.x, player.z)) if (player.x > b.x0 - .1 && player.x < b.x1 + .1 && player.z > b.z0 - .1 && player.z < b.z1 + .1 && b.y1 <= player.y + .1 && b.y1 > top) top = b.y1;
    world.blob.visible = top > player.y - 4 && h.g.visible; world.blob.position.set(player.x, top + .04, player.z); }
  world.step(dt);
}
const game = window.game = { world, player, controls, talkers: CHAT, paused: false, get state() { return st(); }, get busy() { return busy; }, get trail() { return trail; }, get frozen() { return frozen(); }, get fading() { return fading; }, tick, get quiz() { return P.current; }, get site() { return B.site; }, plans: B.PLANS, create: P.create, render: () => world.render() };
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!game.paused) { for (let left = dt; left > 0; left -= 1 / 60) tick(Math.min(left, 1 / 60)); game.render(); } }
dress(); camp(); title(); requestAnimationFrame(loop);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

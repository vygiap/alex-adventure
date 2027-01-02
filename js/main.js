// The chapter: what happens, in what order, and what the buttons do.
import { World, PLOT } from './world.js';
import { Player, Controls } from './player.js';
import { Trail } from './trail.js';
import { PAGES, TALK, SKILLS, FORKS, CAVES, FIRE, MARSH, SNOW, SKY, SEA, DESERT, TRAIN, RAILS, ANIMALS, ASK } from './story.js';
import { $, el, open, close, page, talk, sign, slips, speak, play, toast, storyText, hideWord, useWorld, hush, music, wakeSound, setMusic } from './ui.js';
import * as P from './puzzles.js';
import * as B from './build.js';
import { BADGES, CAPES, CHEST, HATS, FAST, won, earned, blocks } from './badges.js';
import { today, score } from './daily.js';
import { shine } from './sky.js';
import { PIPS } from './giant.js';
import { ARMS } from './octopus.js';
import { BUMPS } from './worm.js';
import { Castle, ROOMS, WHERE, FRESH, visit, step, todos, barrelOf } from './castle.js';
import { Duel } from './clank.js';
import { hideChest } from './ride.js';
import { PARCELS, PLACE } from './train.js';
import * as R from './rails.js';
import { LOOKS, NOPE, EMPTY, GOALS, HINTS, BOOKS, LONELY, HIDE, RUGS, RIDDLES, cook, diary, barrels, letters, moonNote, papers, STAND } from './story.js';
import * as S from './save.js';
import * as log from './log.js';
import { summary, report, progress as weekly, pc, skill as skillName, mins } from './report.js';
import * as sender from './send.js';

S.load();
const world = new World($('view')); useWorld(world);
const player = new Player(), st = () => S.state, wait = ms => new Promise(r => setTimeout(r, ms));
let busy = false, mode = 'title', pickBlock = 0, trail = null, castle = null, picked = null, fading = false, safe = [18, 19], lastChat = 0;

const REWARD = 5, LIVES = 3;
const LOOK = {
  hazel: { shirt: 0x5c7a45, scarf: 0xd9480f, legs: 0x5b4a36, hair: 0x9a5a2c, size: 1.18 },
  wren: { shirt: 0x7a68b8, scarf: 0xffc247, hair: 0x1f1a17, skin: 0xb9805a, size: .82, dust: true },
  tilly: { shirt: 0xd64933, scarf: 0x3fa08a, hair: 0xd9a441, skin: 0xf0c7a0 },
  sam: { shirt: 0x3fa08a, scarf: 0xd64933, hair: 0x15110f, skin: 0x8a5a3c },
  nell: { shirt: 0x3f7a9a, scarf: 0x9fd05a, hair: 0x7a3a1c, skin: 0xe8b48a, size: .9 }
};
const CHAT = { tilly: 'Tilly is practising her campfire song. It is very loud.', sam: 'Sam says, "I stacked all that firewood myself. Twice."', nell: 'Nell says, "I wrote down every clue. That is how you solve a mystery!"', hazel: 'Ranger Hazel says, "The other routes are worth a look. Open your map!"' };
const CLANK = [16, 14.6], KNIGHT = ['Sir Clank says, "This fire is much warmer than my castle."', 'Sir Clank says, "Twelve plates, and not enough for everybody. What a happy problem!"', 'Sir Clank says, "Did you find all the hidden chests? I forgot where I put them."'];

const hasBoots = () => st().trophies.includes('giant'), hasBubble = () => st().trophies.includes('octo'), hasBell = () => st().trophies.includes('worm'), hasKey = () => st().trophies.includes('castle'), hasTrack = () => st().trophies.includes('train');
function prize(n) { st().blocks += n; S.save(); hud(); }
function gear(name) { if (!st().gear.includes(name)) st().gear.push(name); dress(); play('badge'); }
function dress(look = st().hero) { const g = st().gear; world.hero({ ...(look || { shirt: COL.shirt[0], hat: COL.hat[0] }), scarf: 0xffc247, torch: g.includes('torch'), rope: g.includes('rope'), boots: hasBoots(), cape: won(look?.cape) ? CAPES[look.cape] : null, top: won(look?.top) ? HATS[look.top] : null }); }

// The camp at the end of the trail.
function camp() {
  world.beaconOff = !st().sky; world.look = null; world.setNight(1, true);
  for (const n of ['tents', 'benches', 'logs']) world.set(n);
  world.set('ember1', st().done); world.set('ember2', !!st().caves); world.set('ember3', !!st().fire); world.set('ember4', !!st().marsh); world.set('ember5', !!st().snow); world.set('snowman', !!st().snow); world.set('ember6', !!st().sky); world.set('giant', !!st().sky); if (world.won.length !== st().trophies.length) { world.set('trophies', false); world.won = [...st().trophies]; } world.set('trophies', st().trophies.length > 0); if (st().caves) { world.person('wren', [22, 18], LOOK.wren); world.face('wren', [19, 17]); } world.set('crates', st().done); world.set('clank', !!st().castle);
  world.removePerson('nell'); if (st().marsh) { world.person('nell', [15, 15], LOOK.nell); world.face('nell', [19, 17]); }
  for (const [id, p] of [['hazel', [21, 16]], ['tilly', [20, 14]], ['sam', [13, 14]]]) { world.person(id, p, LOOK[id]); world.face(id, [19, 17]); }
  world.drawPlot(st().placed); player.put(18, 0, 19); player.turn = .5; safe = [18, 19]; world.yaw = .62; world.cut = true; world.mothAt = null; world.people.moss?.g.position.set(17, 0, 20);
}

// --- what is on screen ----------------------------------------------------------------
const AGAIN = { dn1: 'Go on to the desert gate', dn2: 'Go on to the broken bridge', valley: 'Run when the wind is loud. Stop when it is quiet', rumble: 'Go to Rumble', bn1: 'Go on to the beach gate', bn2: 'Go on to the eels', tangle: 'Go to the whale', kn1: 'Go on to the shadow wall', kn2: 'Go on to the falling planks', giant: 'Go to the giant', snote1: 'Go on to the sled', snote2: 'Go on into the blizzard', yeti: 'Go past Tumble\'s house', mnote1: 'Go on into the reeds', mnote2: 'Go on into the thick mist', mnote3: 'Go on to the village', dot: 'Go past Dot\'s table', fnote1: 'Go on to the magma', fnote2: 'Go on to the magma river', nest: 'Go past the nest', note1: 'Follow the footprints', note2: 'Follow the glowing dust', wren: 'Ride the cart back to camp!', hut: 'Follow the silver dust past the hut', chest: 'The chest is open. Keep going!' };
let bigTimer, bigText = '';
function big(t, ms = 3000) { $('big').textContent = t; $('big').hidden = true; void $('big').offsetWidth; $('big').hidden = false; clearTimeout(bigTimer); bigTimer = setTimeout(() => $('big').hidden = true, ms); }
function hud() {
  if (castle) return castleHud(); $('bag').hidden = $('act').hidden = $('castletools').hidden = true;
  const e = trail?.now.event, g = trail ? (st().seen.includes(e) && AGAIN[e]) || trail.now.goal : st().done && !st().caves ? 'Footprints lead to a cave! Open the map for Chapter 2.' : st().caves && !st().fire ? 'Smoke is rising far away! Open the map for Chapter 3.' : st().fire && !st().marsh ? 'Mist is rising from the marsh! Open the map for Chapter 4.' : st().marsh && !st().snow ? 'Something shines on a snowy mountain! Open the map for Chapter 5.' : st().snow && !st().sky ? 'A light is moving above the clouds! Open the map for Chapter 6.' : st().sky && !st().sea ? 'A bottle floats in the creek! Open the map for Chapter 7.' : st().sea && !st().desert ? 'A camel stands at the gate! Open the map for Chapter 8.' : st().desert && !st().castle ? 'A crow dropped a letter! Open the map for Chapter 9.' : st().castle && !st().train ? 'A whistle! A train is coming. Open the map for Chapter 10.' : st().castle ? st().chests.length < 8 ? `Your castle key opens hidden chests. You found ${st().chests.length} of 8.` : 'You opened every hidden chest! Build your own castle at camp.' : 'You made it to camp! Open the map to explore the other routes.';
  $('goaltext').textContent = g; $('tally').hidden = !trail; $('bbuild').hidden = !!trail; $('bdaily').hidden = $('bbadges').hidden = !!trail || !st().done; $('bmap').hidden = false; $('blockcount').textContent = st().blocks;
  if (trail) { const n = st().run?.lives ?? LIVES; $('lives').hidden = trail.caves === 'castle'; $('lives').replaceChildren(...[1, 2, 3].map(i => el('i', { className: i > n ? 'gone' : '' }))); $('lives').setAttribute('aria-label', `${n} lives left`); const s = trail.sparks.filter(q => q.lane === trail.on), lv = trail.now.level; $('level').textContent = trail.day ? `Score ${score(st().run || {}).total}` : `Level ${lv}`; $('sparks').textContent = `★ ${s.filter(q => q.got).length} of ${s.length}`; $('sparks').hidden = !s.length; }
  const w = $('whistle'), n = st().run?.toots ?? 2; w.hidden = !trail?.flyers || trail.now.level < 2; $('toots').textContent = n || '?'; w.classList.toggle('empty', !n);
  const L = $('light'), left = st().run?.light ?? FULL, G = trail?.giant; L.hidden = !trail?.aims || !st().run || G?.done && trail.now.level === 4; $('lights').textContent = left || '?'; L.classList.toggle('empty', !left); L.classList.toggle('pulse', !!G && /stuck|pick/.test(G.mode));
  $('bubble').hidden = !trail || !hasBubble() || !!st().run?.bubble;
  const O = trail?.octo, R = trail?.worm, D = trail?.mole, B = G || O || R || D, all = O ? ARMS : R ? BUMPS : D ? 3 : PIPS, fight = !!trail?.now.boss && !!B && !B.done; $('boss').hidden = !fight; $('boss').classList.toggle('eight', !!O); $('boss').classList.toggle('six', !!R); if (fight) { $('boss').querySelector('b').textContent = O ? 'Tangle' : R ? 'Rumble' : D ? 'Digby' : 'Stone Giant'; $('boss').querySelector('span').replaceChildren(...Array.from({ length: all }, (_, i) => el('i', { className: i < all - B.hits ? '' : 'gone' }))); $('boss').setAttribute('aria-label', O ? `Tangle has ${all - B.hits} of ${all} arms left` : R ? `Rumble needs ${all - B.hits} of ${all} more bumps and songs` : D ? `${all - B.hits} of 3 steps left with Digby` : `The Stone Giant has ${all - B.hits} of ${all} stones left`); }
  const Q = trail?.train; $('duck').hidden = !Q || trail.at < 1; $('train').hidden = !Q; if (Q) dials(Q);
  const pins = trail?.pins ? trail.pins : trail?.now.all && trail.clue && !trail.clue.done && trail.clue.seen ? trail.clue.notes : []; $('pins').hidden = !pins.length; if (pins.length) $('big').hidden = true; $('pins').replaceChildren(...pins.map(n => el('p', { textContent: n })));
  $('clues').hidden = !trail?.clue; $('clues').classList.toggle('pulse', !!trail?.now.all && !trail.clue?.done);
  badges.push(...earned());
  $('sticktip').hidden = !trail || st().seen.includes('moved'); $('jump').classList.toggle('pulse', !!trail && trail.now.goal.startsWith('Jump over the fallen') && !st().done);
  if (mode !== 'title' && !busy && g !== bigText) { bigText = g; if (!pins.length) big(g); }
  music.play(trail?.caves === 'train' ? trail.now.boss && !trail.mole.done ? 'boss' : 'train' : trail?.caves === 'castle' ? 'boss' : !trail ? (mode === 'title' && !st().done ? 'camp' : 'night') : trail.caves === 'desert' ? (trail.now.boss && !trail.worm.done ? 'worm' : 'desert') : trail.caves === 'sea' ? (trail.now.boss && !trail.octo.done ? 'octo' : 'sea') : trail.caves === 'sky' ? (trail.now.boss && !trail.giant.done ? 'giant' : 'sky') : trail.caves === 'snow' ? (trail.now.chase || trail.now.boss && !trail.yeti.done || trail.carts.at(-1).u >= 0 ? 'boss' : 'snow') : trail.caves === 'marsh' ? (trail.now.chase ? 'boss' : 'marsh') : trail.caves === 'fire' ? (trail.now.chase || trail.now.goal.startsWith('She guards') ? 'boss' : 'fire') : trail.caves ? (trail.now.boss && !trail.moth.done ? 'boss' : 'caves') : trail.now.chase || (trail.now.level === 1 && !st().seen.includes('dark')) ? 'course' : 'nightrun');
}

// --- the play log -------------------------------------------------------------------------
// Each part of the trail, from one checkpoint to the next: how long it took, how many lives it cost and how smoothly it ran.
let part = null;
const spot = () => castle ? { ch: 'Chapter 9', hard: castle.run.hard, at: GOALS[step(castle.run)] } : trail ? { ch: trail.day ? 'Daily Trail' : `Chapter ${chapter(trail.caves)}`, hard: trail.hard, at: trail.now.goal } : {}; log.hooks.where = spot;
function endPart(how = 'finished') { if (!part) return; const { secs, lost, frames, ms, ...where } = part; part = null; if (how === 'left' && secs < 1 && !lost) return; log.add('part', { how, ...where, secs, lost, fps: ms > 2000 ? Math.round(frames / ms * 1000) : undefined, sharp: world.sharp < 1 ? Math.round(world.sharp * 100) : undefined }); }
function startPart(c) { if (part?.id === c.id) return; endPart(); part = { ...spot(), id: c.id, secs: 0, lost: 0, frames: 0, ms: 0 }; }

// --- the trail ----------------------------------------------------------------------------
async function fade(change) {
  fading = true; $('fade').classList.add('on'); await wait(380);
  // If a place can't be opened, go back to camp instead of leaving a blank screen.
  try { change(); } catch (e) { console.error(e); try { leave(); } catch { trail = null; world.course = null; } st().run = null; S.save(); mode = 'camp'; camp(); toast('Something went wrong, so Moss took you back to camp. Please try again.', 7000, 'bad'); }
  await wait(80); $('fade').classList.remove('on'); fading = false; }
const bestKey = (id, hard) => id + (hard ? '-hard' : ''), skipped = n => st().skipped.includes(n);
const chapter = caves => caves === 'train' ? 10 : caves === 'castle' ? 9 : caves === 'desert' ? 8 : caves === 'sea' ? 7 : caves === 'sky' ? 6 : caves === 'snow' ? 5 : caves === 'marsh' ? 4 : caves === 'fire' ? 3 : caves ? 2 : 1;
// How each chapter ends: its mark in the save, its last page and its prize.
const HOME = { 2: ['caves', 'home', 30], 3: ['fire', 'home3', 40], 4: ['marsh', 'home4', 50], 5: ['snow', 'home5', 60], 6: ['sky', 'home6', 100], 7: ['sea', 'home7', 100], 8: ['desert', 'home8', 100], 9: ['castle', 'home9', 100], 10: ['train', 'home10', 100] };
// Is this the walk that tells the story? A chapter that was skipped still tells it, when it is played from its start.
const story = () => trail?.caves ? !st()[HOME[chapter(trail.caves)][0]] || skipped(chapter(trail.caves)) : !st().done || (skipped(1) && st().run?.from === 'main-0');
// Things that happen the first time a checkpoint is reached.
const EVENTS = {
  start: async () => { await talk(TALK.start.slice(0, 1)); world.vista = true; await talk(TALK.start.slice(1)); world.vista = false; },
  dark: async () => { music.play('night'); play('dark'); world.vista = true; world.setNight(1); await wait(2600); trail.fire.visible = false; await wait(1300); play('whistle'); await wait(900); world.vista = false; await talk(TALK.dark); if (!st().read.includes('beacon')) st().read.push('beacon'); },
  build: async () => talk(TALK.build),
  hut: async () => { await page('hut', PAGES, 'Look for clues'); await P.quiz('Hut clues', ASK.hut, { end: 'Good work!' }); gear('torch'); await talk(TALK.torch); },
  sky: async () => { await talk(TALK.sky.slice(0, 1)); world.vista = true; await wait(2200); world.vista = false; await talk(TALK.sky.slice(1)); }, stone: () => talk(TALK.stone),
  kn1: async () => { await page('kn1', PAGES, 'Think about it'); await P.quiz('The keeper\'s book', ASK.kn1, { end: 'Keep going!' }); },
  kn2: async () => { await page('kn2', PAGES, 'Think about it'); await P.quiz('The keeper\'s book', ASK.kn2, { end: 'Keep going!' }); },
  giant: async () => { await page('giant', PAGES, 'Think about it'); await P.quiz('The giant', ASK.giant, { end: 'Talk to the giant' }); await talk(TALK.giant); play('badge'); world.burst(player.x, player.y + 1, player.z - 1, [0xffc247, 0xffffff], 24); },
  desert: async () => { await talk(TALK.desert.slice(0, 1)); await page('letter', PAGES); close(); world.vista = true; await wait(2200); world.vista = false; await talk(TALK.desert.slice(1)); }, valley: () => talk(TALK.valley), worm: () => talk(TALK.worm),
  dn1: async () => { await page('dn1', PAGES, 'Think about it'); await P.quiz('Zara\'s note', ASK.dn1, { end: 'Keep going!' }); },
  dn2: async () => { await page('dn2', PAGES, 'Think about it'); await P.quiz('Zara\'s note', ASK.dn2, { end: 'Keep going!' }); },
  rumble: async () => { await page('rumble', PAGES, 'Help him'); await P.quiz('Bells and beds', ASK.rumble, { end: 'Tell Rumble' }); play('badge'); world.burst(player.x, player.y + 3, player.z - 3, [0xffc247, 0xffffff], 24); await talk(TALK.rumble); },
  bay: async () => { await talk(TALK.bay.slice(0, 1)); world.vista = true; await wait(2200); world.vista = false; await talk(TALK.bay.slice(1)); }, dive: () => talk(TALK.dive), octo: () => talk(TALK.octo),
  bn1: async () => { await page('bn1', PAGES, 'Think about it'); await P.quiz('The message', ASK.bn1, { end: 'Keep going!' }); },
  bn2: async () => { await page('bn2', PAGES, 'Think about it'); await P.quiz('The message', ASK.bn2, { end: 'Keep going!' }); },
  tangle: async () => { await page('tangle', PAGES, 'Help him'); await P.quiz('A light for Tangle', ASK.tangle, { end: 'Show Tangle' }); trail.octo.glow(); play('badge'); world.burst(player.x, player.y + 3, player.z - 3, [0xf79ad0, 0xffffff], 24); await talk(TALK.tangle); },
  fire: () => talk(TALK.fire), birds: () => talk(TALK.birds),
  fnote1: async () => { await page('fnote1', PAGES, 'Think about it'); await P.quiz('The old notebook', ASK.fnote1, { end: 'Keep going!' }); },
  fnote2: async () => { await page('fnote2', PAGES, 'Think about it'); await P.quiz('The old notebook', ASK.fnote2, { end: 'Keep going!' }); },
  nest: async () => { await page('nest', PAGES, 'Help her'); await P.quiz('The egg', ASK.nest, { end: 'Swap it for the ember' }); trail.ember.material = trail.colMat(0x6b4a44); play('badge'); world.burst(player.x - 2, player.y + 1, player.z - 3, 0xffa52e, 24); await talk(TALK.nest); },
  marsh: () => talk(TALK.marsh),
  snow: () => talk(TALK.snow), fight: () => talk(TALK.fight),
  snote1: async () => { await page('snote1', PAGES, 'Think about it'); await P.quiz('Ida\'s diary', ASK.snote1, { end: 'Keep going!' }); },
  snote2: async () => { await page('snote2', PAGES, 'Think about it'); await P.quiz('Ida\'s diary', ASK.snote2, { end: 'Keep going!' }); },
  yeti: async () => { await page('yeti', PAGES, 'Think about it'); await P.quiz('Tumble', ASK.yeti, { end: 'Talk to Tumble' }); await talk(TALK.yeti); hideEmber(); play('badge'); world.burst(player.x, player.y + 1, player.z - 2, 0xffa52e, 24); },
  slide: async () => { world.shake = 2.5; play('rumble'); await talk(TALK.slide); },
  mnote1: async () => { await page('mnote1', PAGES, 'Think about it'); await P.quiz('Nell\'s notebook', ASK.mnote1, { end: 'Keep going!' }); },
  mnote2: async () => { await page('mnote2', PAGES, 'Think about it'); await P.quiz('Nell\'s notebook', ASK.mnote2, { end: 'Keep going!' }); },
  mnote3: async () => { await page('mnote3', PAGES, 'Solve the mystery'); await P.quiz('Who has the ember?', ASK.mnote3, { end: 'Find Dot!' }); },
  dot: async () => { await page('dot', PAGES, 'Think about it'); await P.quiz('Dot\'s home', ASK.dot, { end: 'Talk to Dot' }); await talk(TALK.dot); hideEmber(); play('badge'); world.burst(player.x, player.y + 1, player.z - 2, 0xffa52e, 24); },
  flood: async () => { world.shake = 2.5; play('rumble'); await talk(TALK.flood); },
  erupt: async () => { world.shake = 2.5; play('rumble'); await talk(TALK.erupt); },
  ...Object.fromEntries(['duck', 'cows', 'lost', 'high', 'glow', 'tank', 'engine'].map(k => [k, () => talk(TALK[k])])), rest: () => meet('post', TALK.rest), mole: () => meet('hold', TALK.mole), train: async () => { play('steam'); await talk(TALK.train); },
  cave: () => talk(TALK.cave), dark2: () => talk(TALK.dark2), moth: () => talk(TALK.moth),
  note1: async () => { await page('note1', PAGES, 'Think about it'); await P.quiz('Wren\'s note', ASK.note1, { end: 'Keep going!' }); },
  note2: async () => { await page('note2', PAGES, 'Think about it'); await P.quiz('Wren\'s note', ASK.note2, { end: 'Keep going!' }); },
  wren: async () => { await page('moth', PAGES); world.face('wren', [player.x, player.z]); await talk(TALK.wren); trail.moth.ember.visible = !(trail.moth.ember.userData.off = true); },
  chest: async () => { await page('chest', PAGES, 'Open the chest!'); trail.lid.position.z -= .5; trail.lid.rotation.x = -.9; world.burst(player.x + 1, player.y + 1, player.z - 2, 0xff9a2c, 24); await page('ember', PAGES, 'Take the ember'); await P.quiz('The note', ASK.ember, { end: 'Keep going!' }); gear('rope'); await talk(TALK.rope); }
};
const hideEmber = () => { trail.treasure.visible = !(trail.treasure.userData.off = true); };
const nightAt = c => trail.caves === 'train' ? (c.lane === 'glow' ? .7 : c.f > 199 ? .5 : c.f > 184 ? .3 : .04) : trail.caves === 'castle' ? .85 : trail.caves === 'desert' ? .04 : trail.caves === 'sea' ? .1 : trail.caves === 'sky' ? .8 : trail.caves === 'snow' ? .12 : trail.caves === 'marsh' ? .7 : c.level === 1 ? (st().seen.includes('dark') || st().done ? .75 : .3) : 1;
// Build the trail and set the player down at a checkpoint.
// Every play has three lives. `run` is a play that is being continued after a break.
async function walk(id, hard = false, run = null, caves = run?.caves) {
  endPart('left'); world.retune(); const on = run?.lives > 0;
  st().run = run?.lives > 0 ? run : { id, hard, from: id, lives: LIVES, whole: id === 'main-0' && !caves, secs: 0, caves };
  controls.reset(); mode = 'trail';
  await fade(() => {
    leave(); trail = new Trail(world, hard, st().run.day, caves, st().run.stage, st().run.train); trail.stick = () => controls.read(); document.body.classList.toggle('cave', !!caves && caves !== 'castle' && caves !== 'train'); document.body.classList.toggle('train', caves === 'train'); document.body.classList.toggle('fire', caves === 'fire'); document.body.classList.toggle('marsh', caves === 'marsh'); document.body.classList.toggle('snow', caves === 'snow'); document.body.classList.toggle('sky', caves === 'sky'); document.body.classList.toggle('sea', caves === 'sea'); document.body.classList.toggle('desert', caves === 'desert'); trail.bell = hasBell(); world.course = trail; world.mossTo = null; world.yaw = .08; world.cut = true; document.body.classList.add('wild');
    const i = trail.index(id); for (const k of st().run.got || []) if (trail.sparks[k]) Object.assign(trail.sparks[k], { got: true }).m.visible = !(trail.sparks[k].m.userData.off = true);
    for (const c of trail.cps) if (c.all && st().run.tried?.includes(c.id)) c.clue.missed = true;
    trail.start(player, i); trail.fire.visible = !st().seen.includes('dark') || st().done; world.setNight(nightAt(trail.cps[i]), true);
    if (!trail.now.route) trail.splashes = st().run.slips || 0;
    trail.onReach = reached; trail.onSpark = () => { keepRun(); S.save(); hud(); }; trail.onStones = () => { bump('stones'); hud(); }; trail.onRow = hud; trail.onSplash = splashed; trail.onAnimal = greet; trail.onGate = gate; trail.onSite = make; trail.onMoth = moth; trail.onAsk = q => toast(`Steer to the answer: ${q.ask}`, 9000, 'sum'); trail.onRide = c => { bump(c.star ? 'comet' : c.horse ? 'gallop' : c.worm ? 'dune' : c.whale ? 'whale' : c.giant ? 'carried' : c.sled ? 'sled' : c.boat ? 'boat' : 'cart'); hud(); }; trail.onWrong = wrongWay; trail.onSolved = solved; trail.onYeti = snowfight; trail.onGiant = giant; trail.onOcto = octo; trail.onWorm = worm; trail.hear = hear; trail.onFall = caught; trail.onShade = () => { bump('shade'); toast('You lit it up!', 1500, 'good'); hud(); }; trail.onSay = t => toast(t, 3000, 'bad'); trail.onMug = cocoa; for (const k of st().run.mugs || []) trail.mugs?.[k]?.take(); if (trail.treasure && st().seen.includes(caves === 'snow' ? 'yeti' : 'dot')) hideEmber(); trail.onSum = sum; trail.onZip = () => { bump('zip'); hud(); }; if (trail.wrenAt) { const [x, f, T] = trail.wrenAt; world.person('wren', [x, -f], LOOK.wren); world.people.wren.base = T; world.people.wren.turn = 0; } if (trail.ember && st().seen.includes('nest')) trail.ember.material = trail.colMat(0x6b4a44); if (trail.lid && st().seen.includes('chest')) { trail.lid.position.z -= .5; trail.lid.rotation.x = -.9; } trail.onTrain = railway; trail.onMole = mole; trail.onBell = on => $('duck').classList.toggle('ring', on); trail.onNudge = () => { if ($('toast').hidden) toast(trail.now.goal, 4000); }; trail.onParcel = () => { keepRun(); S.save(); hud(); }; trail.onEnd = arrive; { const n = chapter(caves); if (trail.train) trail.train.place(trail.cps[i], true); if (hasKey() && !st().run.day && n < 9 && !st().chests.includes(n)) hideChest(trail, o => riddle(o, n)); }
  });
  if (!trail) { busy = false; bigText = ''; return hud(); }
  if (trail.giant && st().run.stage) trail.cps.find(c => c.boss).goal = STAGE[st().run.stage] || 'You beat the Stone Giant!';
  if (trail.octo && st().run.stage) { trail.cps.find(c => c.boss).goal = KNOTS[st().run.stage] || 'You beat Tangle the octopus!'; if (st().run.stage === 1) trail.octo.clue(); }
  if (trail.octo && st().seen.includes('tangle')) trail.octo.glow();
  if (trail.worm && st().run.stage) { trail.cps.find(c => c.boss).goal = TUNES[st().run.stage] || 'Rumble is not angry any more!'; if (st().run.stage === 2) trail.worm.song(); }
  if (trail.mole) search();
  hello.clear(); $('toast').hidden = true; log.add('start', { ...spot(), at: '', id, lives: st().run.lives, on }); reached(trail.now, false, null);
}
function leave() { if (castle) { castle.remove(); castle = null; picked = null; document.body.classList.remove('castle'); } hear(null); world.desk = null; world.darkTo = 0; world.removePerson('wren'); document.body.classList.remove('cave', 'fire', 'marsh', 'snow', 'sky', 'sea', 'desert', 'under', 'train'); $('train').hidden = $('duck').hidden = true; duck(false); $('duck').classList.remove('ring'); world.mist = 0; world.shake = 0; player.riding = player.inCart = false; if (!trail) return; trail.remove(); trail = null; world.course = null; world.mothAt = null; document.body.classList.remove('wild'); $('helpme').hidden = true; }
// Kept with the play, so that closing the game half way along a route changes nothing.
function keepRun() { const r = st().run; if (r) { r.got = trail.sparks.flatMap((s, k) => s.got ? [k] : []); r.slips = trail.splashes; if (trail.train) r.train = trail.train.kept; } }
async function reached(c, quiet, was) {
  $('helpme').hidden = true; if (quiet || st().run?.lives < 1) return; bigText = ''; // With no lives left, the play is over, so nothing new opens.
  startPart(c);
  st().run.id = c.id; if (c.camp && st().run.from !== c.id) { st().run.from = c.id; if (!c.boss) toast('Rest camp! If you run out of lives, you start again from here.', 4500, 'good'); } keepRun(); S.save(); world.setNight(nightAt(c)); trail.train?.place(c); if (c.chase && typeof trail.caves === 'string') { world.shake = 2.5; play('rumble'); }
  if (trail.day) { st().run.far = Math.max(st().run.far || 0, Math.min(1, c.f / trail.end)); keepScore(); }
  if (trail.clue && c.clue !== trail.clue && c.f > trail.clue.f) trail.clue = null; // Moss carried the player past that puzzle.
  if (c.merge) { finishRoute(was); return hud(); }
  const ev = c.event; if (ev && story() && !st().seen.includes(ev)) { busy = true; controls.reset(); hud(); await EVENTS[ev](); close(); st().seen.push(ev); S.save(); busy = false; if (!trail) return; }
  // Dot gives back every lost life, once in each play, before the flood.
  { const r = st().run; if (c.rest && !r.rested) { r.rested = true; if (r.lives < LIVES) { r.lives = LIVES; play('badge'); toast('Dot shares her warm soup. You have 3 lives again!', 4500, 'good'); } S.save(); } }
  if (c.clue) { controls.reset(); await readNotes(c); if (!trail) return; }
  if (c.sign && !c.fork) { controls.reset(); await sign(c.sign); if (!trail) return; }
  hud();
}
// A gate asks its questions. After the chest has been opened, the key doors ask ordinary questions instead.
async function gate(g) {
  if (busy) return; busy = true; controls.reset(); const key = g.key && story() && !st().seen.includes('chest');
  await P.quiz(key || !g.key ? g.title : 'Stone door', key || !g.key ? g.topics : ['maths'], { end: key ? 'Take the key!' : 'Open the gate!' });
  g.lift(); busy = false; if (key) { play('badge'); toast(`You found key ${g.key} of 3!`, 3000, 'good'); } S.save(); hud();
}
// --- clue puzzles ---
// A note is shown at its rock. At the doors, any note that has not been read yet is shown too, such as after the game was closed.
const NOTE = { home: 'A note from Nell' };
async function readNotes(c) {
  const k = trail.clue = c.clue; if (k.done) return; const all = k.notes.length, upto = c.all ? all : c.n + 1; hud();
  while (k.read < upto) { const n = k.read++; await slips(`${NOTE[k.kind] || 'A wet note'}: ${n + 1} of ${all}`, k, n, n + 1, n + 1 < all ? 'This is only one part of the clue. Look for the next note.' : 'That is the last note. Now put them together!', 'Got it'); if (!trail) return; }
  // At the choice, all the notes are shown together once. After that they stay on the screen.
  if (c.all && !k.seen) { k.seen = true; await showNotes(); if (!trail) return; }
  hud();
}
const showNotes = () => slips('Your clues', trail.clue, 0, trail.clue.read, trail.clue.read < trail.clue.notes.length ? 'There are more notes to find.' : `${trail.clue.kind === 'order' ? 'Which order' : trail.clue.kind === 'boat' ? 'Which boat' : 'Which door'} fits every note?`, 'Got it');
$('clues').onclick = () => { if (!trail?.clue || busy || fading || frozen() || player.riding) return; play('tap'); controls.reset(); showNotes(); };
// After a mistake: why it was wrong, a reading question, and then new notes, because everything has changed.
async function wrongWay(k) {
  if (busy) return; busy = true; trail.clue = k; controls.reset(); const why = k.wrong, free = k.free, r = st().run, id = trail.now.id; P.hooks.answered(false); if (!r.tried?.includes(id)) { (r.tried ??= []).push(id); S.save(); }
  await new Promise(done => open(el('h2', { textContent: 'That was not the right one' }), storyText({ text: [why] }), el('p', { className: 'ask', textContent: `${free ? 'You keep your life this time. ' : ''}The mist is moving. Everything has changed, and there are new notes!` }), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(why) }), el('button', { className: 'main', textContent: 'Next', onclick: () => { play('tap'); done(); } }))));
  k.next(); await P.quiz('Read slowly', free ? ['read', 'read'] : ['read'], { end: 'Read the new notes' }); if (!trail) return; k.read = k.notes.length; k.seen = true; await showNotes(); busy = false; bigText = ''; hud();
}
function solved(k) { const more = P.hooks.answered(!k.missed); if (!k.missed) bump('clue'); play('good'); toast(`Yes! That fits every note. ${more}`, 3500, 'good'); S.save(); trail.clue = null; hud(); }
// The sums above the mine cart count like any other question.
function sum(q, ok) { S.note(q.skill, ok ? 'done' : 'wrong', { lv: q.level, ask: q.ask, right: q.options?.[0], why: 'on a ride' }); P.learned({ ...q, once: true }, ok, 0); const more = P.hooks.answered(ok); if (ok) { play('good'); toast(`${q.why}. ${more}`, 2200, 'good'); } hud(); }
// The giant moth: each round ends with something that calms her.
const CALM = ['Stay off the red strip!', 'Jump over the dust rings!', 'Dodge everything!'];
async function moth(what) {
  const b = trail.moth, c = trail.now; if (what === 'open') { c.goal = 'Stand on the glowing stone!'; return hud(); }
  if (busy) return; busy = true; controls.reset(); trail.safe = 2.5;
  if (b.round === 0) await P.quiz('Think fast!', ['maths', 'maths'], { end: 'Calm the moth!' });
  else if (b.round === 1) { b.shade.start(); await B.construct(b.shade).then(r => { b.shade.finish(); if (r.exact) countExact(); else st().blocks = Math.max(0, st().blocks - r.used); }); }
  else await P.quiz('What does she need?', ASK.calm, { end: 'Calm the moth!' });
  if (!trail) return; b.next(); player.put(player.x, trail.moth.T + .1, player.z); trail.safe = 2; c.goal = b.done ? 'The moth is calm. Go on!' : CALM[b.round]; if (b.done && !b.hits) bump('friend'); busy = false; S.save(); hud();
}
// The snowball fight: when Tumble has no snowballs left, a sum makes one to throw back.
async function snowfight(what) {
  const y = trail.yeti, c = trail.now; if (what === 'open') { c.goal = 'Your turn! Run to the yellow square'; return hud(); }
  if (what === 'done') { c.goal = 'You won! Go and talk to the yeti'; if (!y.hits) bump('splat'); return hud(); }
  if (busy) return; busy = true; controls.reset(); trail.safe = 2.5; await P.quiz('Make a snowball', ['maths'], { end: 'Throw it!' }); if (!trail) return;
  y.toss(player); trail.safe = 2; c.goal = y.round < 2 ? 'Splat! Here he comes again' : 'What a throw!'; busy = false; S.save(); hud();
}
// Hot chocolate gives a life back. Each mug can be taken once in a play.
function cocoa(k) {
  const r = st().run; if (!r) return; (r.mugs ??= []).push(k); play('badge'); const full = r.lives >= LIVES; if (full) st().blocks += 5; else r.lives++; const what = trail.caves === 'desert' ? 'Cool, fresh water!' : trail.caves === 'sea' ? 'A pink pearl!' : 'Yum, hot chocolate!'; toast(`${what} ${full ? 'You have all your lives, so you get 5 blocks.' : 'You got a life back.'}`, 3500, 'good'); S.save(); hud();
}
// --- the star lantern and the Stone Giant ---
// Each ball of light costs one. When the lantern is empty, a question fills it up again.
const FULL = 3;
async function light() {
  const r = st().run; if (!trail?.aims || $('light').hidden || player.riding || !r || busy || fading || frozen() || trail.wet) return; const n = r.light ?? FULL;
  if (n > 0) { if (!shine(trail, player)) return toast('There is nothing to light up here. Save your light!', 1800); r.light = n - 1; play('zap'); S.save(); return hud(); }
  busy = true; controls.reset(); await P.quiz('Fill up your lantern', ['maths'], { end: 'Lantern is full!' }); busy = false; if (!trail) return; r.light = FULL; trail.safe = 1.5; S.save(); hud();
}
$('light').onpointerdown = e => { e.preventDefault(); light(); }; $('light').onclick = e => { if (!e.detail) light(); }; addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && e.target.tagName !== 'INPUT') light(); });
const STAGE = ['Jump over the dust rings!', 'His hands! Run off the red side', 'Rocks! Run off the red marks'];
async function giant(what, why) {
  const g = trail.giant, c = trail.now, r = st().run; if (!r) return; const set = goal => { c.goal = goal; hud(); };
  if (what === 'hit') return hud(); if (what === 'free') return set('He is free! Jump over the dust rings');
  if (what === 'stuck') return set('His foot is stuck! Tap Throw 3 times'); if (what === 'clue') return set('Find the weak stone. Tap Throw'); if (what === 'kneel') return set('He is kneeling! Run to the Build sign');
  // Every stage that is won gives a lost life back. The next one starts with an empty lantern.
  if (what === 'stage' || what === 'done') {
    log.add('stage', { n: g.round, lives: r.lives }); r.stage = g.round; const more = r.lives < LIVES; if (more) r.lives++; if (what === 'done') { if (!r.hurt && !r.fell) bump('giant'); if (!hasBoots()) { st().trophies.push('giant'); dress(); } S.save(); return set('You beat the Stone Giant!'); }
    r.light = 0; S.save(); toast(`Stage ${g.round + 1}! ${more ? 'You won a life back. ' : ''}The wind blew out your lantern.`, 4000, more ? 'good' : ''); return set(STAGE[g.round]);
  }
  if (busy) return; busy = true; controls.reset(); trail.safe = 2.5; const ask = trail.pins?.[0];
  if (what === 'stone' && !why) { S.note('clues', 'done', { ask, go: r.missed ? 1 : 0 }); r.missed = false; const more = P.hooks.answered(true); play('good'); toast(`Yes! That was the weak stone. ${more}`, 2600, 'good'); set(STAGE[1]); g.smash(); }
  else if (what === 'stone') {
    // The first mistake is free. After that, each one costs a life. There is a reading question, and then a new clue.
    S.note('clues', 'wrong', { ask, why, go: r.missed ? 1 : 0 }); r.missed = true; P.hooks.answered(false); play('no'); const free = !r.slip && !trail.hard; r.slip = true; trail.pins = null; S.save(); if (!free) { trail.safe = 0; g.hit(player, why); if (r.lives < 1) return; trail.safe = 2.5; }
    await new Promise(done => open(el('h2', { textContent: 'That was not the weak one' }), storyText({ text: [why] }), el('p', { className: 'ask', textContent: `${free ? 'You keep your life this time. ' : ''}Read one more. Then you get a new clue.` }), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(why) }), el('button', { className: 'main', textContent: 'Next', onclick: () => { play('tap'); done(); } }))));
    await P.quiz('Read slowly', ['read'], { end: 'Read the new clue' }); if (!trail) return; g.clue();
  }
  else if (what === 'build') { const s = g.stairs(); s.start(); const { used, exact } = await B.construct(s); if (!trail) return; s.finish(); if (exact) countExact(); else st().blocks = Math.max(0, st().blocks - used); g.crack(2); set('Climb up to the ember!'); }
  else if (what === 'heart') { await P.quiz('Wake the giant', ['table', 'read'], { end: 'Wake him up!' }); if (!trail) return; player.put(player.x, trail.giant.T + .1, -(g.W - 2.5)); g.crack(2); g.crack(2); }
  busy = false; trail.safe = Math.max(trail.safe, 1.5); S.save(); hud();
}
// --- Tangle the octopus ---
const KNOTS = ['Run all the way around a post!', 'Run around the strong post!', 'Lead his two arms past each other!'];
async function octo(what, why) {
  const g = trail.octo, c = trail.now, r = st().run; if (!r) return; const set = goal => { c.goal = goal; hud(); };
  if (what === 'hit') { for (let i = 0; i < why; i++) bump('knot'); return hud(); } if (what === 'clue') { bigText = ''; return set(KNOTS[1]); }
  if (what === 'aim') { if (g.round === 2) set(KNOTS[2]); return; } if (what === 'chase') { if (g.round === 0 && !g.hits) toast('Run in a ring around a post!', 2600); return; }
  if (what === 'swap') return set('Quick! Run to the other side of that arm'); if (what === 'missed') return toast('The arms did not cross. Try the other side!', 2600); if (what === 'tired') return toast('The arm got tired. Run all the way around a post!', 2800);
  // Every stage that is won gives a lost life back.
  const won = what === 'stage' || what === 'done'; if (won) { log.add('stage', { n: g.round, lives: r.lives, who: 'Tangle' }); r.stage = g.round; }
  const more = won && r.lives < LIVES; if (more) r.lives++;
  if (what === 'done') { if (!r.hurt && !r.fell) bump('octo'); if (!hasBubble()) st().trophies.push('octo'); S.save(); return set('You beat Tangle the octopus!'); }
  if (what === 'stage') { S.save(); toast(`Stage ${g.round + 1}! ${more ? 'You won a life back. ' : ''}${g.round === 1 ? 'He squirts black ink. Read the clue!' : 'Here come two arms at once.'}`, 4000, more ? 'good' : ''); return set(KNOTS[g.round]); }
  if (busy) return; busy = true; controls.reset(); trail.safe = 2.5; const ask = trail.pins?.[0], here = trail;
  if (what === 'knot') { await P.quiz('Pull the knot tight!', g.round === 2 ? ['table', 'divide'] : [g.hits % 2 ? 'divide' : 'table'], { end: 'Pull it tight!' }); if (trail !== here) return; busy = false; g.tie(); }
  else if (what === 'post' && !why) { S.note('clues', 'done', { ask, go: r.missed ? 1 : 0 }); r.missed = false; const yes = P.hooks.answered(true); play('good'); toast(`Yes! That was the strong post. ${yes}`, 2600, 'good'); busy = false; g.tie(); }
  else if (what === 'post') {
    // The same rule as for the giant's stones: the first mistake is free, and then each one costs a life.
    S.note('clues', 'wrong', { ask, why, go: r.missed ? 1 : 0 }); r.missed = true; P.hooks.answered(false); play('no'); const free = !r.slip && !trail.hard; r.slip = true; trail.pins = null; S.save(); g.calm(3); if (!free) { trail.safe = 0; g.hit(player, why); if (r.lives < 1) return; trail.safe = 2.5; }
    await new Promise(done => open(el('h2', { textContent: 'That was not the strong one' }), storyText({ text: [why] }), el('p', { className: 'ask', textContent: `${free ? 'You keep your life this time. ' : ''}The arm slips off. Read one more. Then you get a new clue.` }), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(why) }), el('button', { className: 'main', textContent: 'Next', onclick: () => { play('tap'); done(); } }))));
    await P.quiz('Read slowly', ['read'], { end: 'Read the new clue' }); if (trail !== here) return; g.clue();
  }
  else if (what === 'read') { await page('book', PAGES, 'Think about it'); await P.quiz('Tangle\'s book', ASK.book, { end: 'Close the book' }); close(); if (trail !== here) return; g.finish(); }
  busy = false; trail.safe = Math.max(trail.safe, 1.5); S.save(); hud();
}
// --- Rumble the sand worm ---
// The ear at the top of the screen. The wind sounds, the colour of the sand and the ear all say the same thing, so it works with the sound off too.
let heard = null; const EARS = { loud: 'Run!', soon: 'Stop!', quiet: 'Shh! Stand still' };
function hear(state) { if (trail) trail.blow = state; if (state === heard) return; heard = state; const e = $('ear'); e.hidden = !state; music.fade(state === 'quiet' ? .12 : state === 'soon' ? .4 : 1); if (!state) return; e.className = state; e.querySelector('b').textContent = EARS[state]; }
const TUNES = ['Ring the bell. Then run!', 'Run when it is loud. Stop when it is quiet', 'Read the note. Ring the bells in order'];
async function worm(what, why) {
  const g = trail.worm, c = trail.now, r = st().run; if (!r) return; const set = goal => { c.goal = goal; hud(); };
  if (what === 'hit') { set(TUNES[g.round]); return hud(); } if (what === 'run') return set('Run! He is coming to the bell'); if (what === 'clue') { bigText = ''; return set(TUNES[2]); }
  if (what === 'note') return toast(why === 1 ? 'Ding! That one was right.' : 'Dong! One more bell.', 2200, 'good');
  if (what === 'sleepy') { S.note('clues', 'done', { ask: g.now.clue, go: r.missed ? 1 : 0 }); if (!r.missed) bump('song'); r.missed = false; const more = P.hooks.answered(true); play('good'); toast(`Yes! That is the lullaby. ${more}`, 2600, 'good'); S.save(); return set('Listen! He is getting sleepy'); }
  // Every stage that is won gives a lost life back.
  const won = what === 'stage' || what === 'done'; if (won) { log.add('stage', { n: g.round, lives: r.lives, who: 'Rumble' }); r.stage = g.round; }
  const more = won && r.lives < LIVES; if (more) r.lives++;
  if (what === 'done') { if (!r.hurt && !r.fell) bump('worm'); if (!hasBell()) st().trophies.push('worm'); trail.bell = true; S.save(); return set('Rumble is not angry any more!'); }
  if (what === 'stage') { S.save(); toast(`Stage ${g.round + 1}! ${more ? 'You won a life back. ' : ''}${g.round === 1 ? 'Now he listens very hard. Watch the ear!' : 'Play him a lullaby. Read the note!'}`, 4000, more ? 'good' : ''); return set(TUNES[g.round]); }
  if (busy) return; busy = true; controls.reset(); trail.safe = 2.5; const here = trail;
  if (what === 'bell') { await P.quiz('Ring the bell!', [g.hits % 2 ? 'divide' : 'table'], { end: 'Ring it!' }); if (trail !== here) return; busy = false; trail.safe = 0; g.ring(); }
  else if (what === 'wrong') {
    // The same rule as for the giant's stones: the first mistake is free, and then each one costs a life.
    S.note('clues', 'wrong', { ask: g.now.clue, why, go: r.missed ? 1 : 0 }); r.missed = true; P.hooks.answered(false); const free = !r.slip && !trail.hard; r.slip = true; trail.pins = null; S.save(); if (!free) { trail.safe = 0; g.hit(player, 'CLANG! That was the wrong bell.'); if (r.lives < 1) return; trail.safe = 2.5; }
    await new Promise(done => open(el('h2', { textContent: 'That was not the right order' }), storyText({ text: [why] }), el('p', { className: 'ask', textContent: `${free ? 'You keep your life this time. ' : ''}Read one more. Then you get a new note.` }), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(why) }), el('button', { className: 'main', textContent: 'Next', onclick: () => { play('tap'); done(); } }))));
    await P.quiz('Read slowly', ['read'], { end: 'Read the new note' }); if (trail !== here) return; g.song();
  }
  else if (what === 'read') { await page('rumble1', PAGES, 'Think about it'); await P.quiz('A tired worm', ASK.rumble1, { end: 'Talk to him' }); close(); if (trail !== here) return; g.finish(); }
  busy = false; if (what !== 'bell') trail.safe = Math.max(trail.safe, 1.5); S.save(); hud();
}
// --- the Runaway Train ---
// The three brake lights, the speed and the parcels stay on the screen for the whole ride.
function dials(Q) { const e = $('train'); [...e.querySelectorAll('.lamps i')].forEach((m, i) => m.className = i < Q.brakes ? 'on' : ''); e.querySelector('.post b').textContent = Q.parcels; speedo(); e.setAttribute('aria-label', `${Q.brakes} of 3 brakes work. ${Q.parcels} parcels are safe.`); }
function speedo() { const b = $('train').querySelector('.dial b'), n = String(trail.train.dial); if (b.textContent !== n) b.textContent = n; }
function duck(on) { if (trail) trail.duck = on; $('duck').classList.toggle('down', on); if (!on && !trail) $('duck').classList.remove('ring'); }
{ const b = $('duck'); b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} duck(true); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, () => duck(false)); addEventListener('blur', () => duck(false)); const key = e => /^(KeyC|ShiftLeft|ShiftRight)$/.test(e.code) && e.target.tagName !== 'INPUT'; addEventListener('keydown', e => { if (key(e) && trail?.train) duck(true); }); addEventListener('keyup', e => { if (key(e)) duck(false); }); }
// Says what went wrong, and then the next try is a new one.
const slipped = (title, lines, ask, end) => new Promise(done => open(el('h2', { textContent: title }), storyText({ text: lines }), el('p', { className: 'ask', textContent: ask }), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(lines.join(' ')) }), el('button', { className: 'main', textContent: end, onclick: () => { play('tap'); done(); } }))));
async function railway(what, s) {
  if (busy || !st().run) return; busy = true; controls.reset(); duck(false); const here = trail, Q = trail.train, over = () => trail !== here; Q.quiet = true; s.m.visible = false;
  const done = goal => { Q.finish(s); if (goal) trail.now.goal = goal; keepRun(); S.save(); close(); busy = false; Q.quiet = false; trail.safe = Math.max(trail.safe, 1.5); hud(); };
  if (what === 'points') {
    // The train waits at the junction. A wrong line costs parcels and never a life, and then there are new boards.
    for (let go = 0; ; go++) {
      const q = R.junction(s.n, trail.hard), ask = q.boards.map(b => b.text).join(' '), got = await R.points(q, !go && s.n === 1), ok = got === q.free; if (over()) return; S.note('clues', ok ? 'done' : 'wrong', { ask, right: `${q.free} line`, said: `${got} line`, go }); const more = P.hooks.answered(ok);
      if (ok) { Q.points = s.n; Q.side = PLACE[got] || null; if (s.n < 3) Q.land.to(Q.side); else if (!Q.wrong) bump('signal'); done(s.n < 3 ? `Run to the red light. Fix brake ${s.n}` : 'The line is open! Run on'); play('clank'); return toast(`Clunk! The train takes the ${got} line. ${more}`, 3600, 'good'); }
      close(); Q.wrong++; const n = Q.lose(2); keepRun(); S.save(); hud(); play('screech'); world.shake = 1.6; world.burst(player.x - 2, player.y + 1, player.z - 2, [0xbfe6f5, 0xffc247], 26); await wait(900); if (over()) return;
      await slipped('SCREECH! That line is closed', R.why(q), `${n ? `${n} parcels fell off. ` : ''}The train rolls back to the junction. There are new boards now.`, 'Read the new boards'); if (over()) return;
    }
  }
  if (what === 'line') {
    await new Promise(go => { const b = (id, t) => el('button', { className: 'line way ' + id, onclick: () => { play('tap'); Q.pick(id); go(); } }, el('span', { innerHTML: RAILS.ways[id] }), el('b', { textContent: NAMES[id] }), el('small', { textContent: t })); open(el('h2', { textContent: 'Both lines are open!' }), el('p', { className: 'ask', textContent: 'Choose the one you like.' }), el('div', { className: 'lines two' }, b('high', 'Strong wind and rolling barrels'), b('glow', 'Dark, with low rocks that glow'))).classList.add('points'); }); if (over()) return;
    Q.land.to(Q.line === 'high' ? 'high' : 'cave'); return done('Run on!');
  }
  if (what === 'brake') { await sandbags(s.n, over); if (over()) return; world.desk = null; Q.hold(s.n); done(s.n < 3 ? 'The brake works! Run on' : 'You did it!'); if (s.n === 3) return halt(over); return toast(`Brake ${s.n} works! ${3 - s.n} to go.`, 3600, 'good'); }
  if (what === 'lost') {
    for (let go = 0; ; go++) {
      const o = await R.things(RAILS.said); if (over()) return; S.note('clues', o.right ? 'done' : 'wrong', { ask: RAILS.said, right: 'glasses, found in a very big hole', said: `${o.name}, ${o.tag.toLowerCase()}`, go }); P.hooks.answered(!!o.right); if (o.right) break;
      play('no'); await slipped('That does not help him', [o.said], 'Answer one question. Then choose again.', 'Next'); await P.quiz('Read slowly', ['read'], { end: 'Look at the labels again' }); if (over()) return;
    }
    play('glint'); await talk(TALK.found); if (over()) return; done(); wonStep(2);
  }
}
// How many sandbags does the brake need? A wrong number is loaded too, so that the holes or the bags that are left over can be seen.
async function sandbags(n, over) {
  const Q = trail.train, k = R.load(n, Q.rows, !story()), t = Q.tray(n, k), title = `Brake ${n}`; world.desk = t.desk; if (n === 2) Q.rows = k.all; let tip = '';
  for (let go = 0; k.ask; go++) { const seen = log.watch(tip ? 2.5 : 0), got = await B.count(title, k.text, k.ask, tip, ['That many rows', 'row']), ok = got === k.right; if (over()) return; play(ok ? 'good' : 'no'); S.note('word', ok ? 'done' : 'wrong', { ask: `${k.text} ${k.ask}`, right: k.right, said: got, go, ...seen() }); if (!go) P.hooks.answered(ok); if (ok) break; tip = `${got} is not right. ${k.tip}`; }
  const text = k.then || k.text, need = k.rows * k.each, ask = 'How many sandbags do you need?'; tip = '';
  for (let go = 0; ; go++) {
    const seen = log.watch(tip ? 2.5 : 0), got = await B.count(title, text, ask, tip, ['Load the bags', 'bag']), ok = got === need; if (over()) return; S.note('build', ok ? 'done' : 'wrong', { go, clue: text, ask, right: need, said: got, ...seen() }); if (!go) { P.learned({ topic: 'build', skill: 'build', once: true, ask }, ok, 0); P.hooks.answered(ok); } if (ok) { play('good'); break; }
    close(); t.empty().slice(0, got).forEach(i => t.put(i)); if (got > need) t.spare(got - need); play('place'); await wait(500); if (over()) return; play('no'); world.shake = .3; const d = Math.abs(need - got); toast(got < need ? `${d} hole${d > 1 ? 's' : ''} in the tray! The brake slips.` : `The tray is full, and ${d} bag${d > 1 ? 's are' : ' is'} left over. The brake is stuck.`, 2600, 'bad'); await wait(2700); if (over()) return; t.clear(); if (go) t.count(k.rows);
    tip = `${got} is not right. ${go < 1 ? `Look at the tray. It is ${k.each} bags wide, and you fill ${k.rows} rows. Count in ${k.rows}s, ${k.each} times.` : go < 2 ? 'Look at the numbers next to the rows in the tray.' : `${k.rows} × ${k.each} = ${need}.`}`;
  }
  while (t.empty().length) { await B.place(t, t.empty().length); if (over()) return; } t.done(); close();
}
// --- Digby the mole ---
const FIND = ['Run off the red floor! His claws are coming', 'Run back to the wagon of lost things', 'Run to the front! Digby needs his glasses', 'Digby can see again! Run to the engine'];
// What is set up for the part of his story that the player has reached. It is also used when the game is opened again.
function search() { const m = trail.mole, s = trail.train.search, on = m.round === 1; trail.cps.find(c => c.boss).goal = FIND[m.round]; s.wait = !on; s.m.visible = on && !s.done; trail.train.look(on); }
// Every step that is won gives a lost life back, like with the other bosses.
function wonStep(n) { const r = st().run, more = r.lives < LIVES; log.add('stage', { n, lives: r.lives, who: 'Digby' }); r.stage = n; if (more) r.lives++; trail.mole.next(); keepRun(); S.save(); if (more) toast('You won a life back.', 3000, 'good'); bigText = ''; search(); hud(); }
async function meet(what, lines) { trail.mole.pose(what, -player.z); await talk(lines); world.desk = null; }
async function mole(what) {
  const here = trail, over = () => trail !== here; if (!st().run) return; if (what === 'up') { trail.now.goal = 'Jump onto Digby\'s nose!'; return hud(); } if (busy) return; busy = true; controls.reset(); duck(false); trail.safe = 3;
  if (what === 'stage') { wonStep(1); await wait(1500); if (over()) return; await talk(TALK.search); }
  if (what === 'nose') { trail.mole.wear(); trail.mole.pose('thanks'); await wait(900); if (over()) return; await meet('thanks', TALK.digby); if (over()) return; if (!st().run.hurt) bump('mole'); wonStep(3); player.put(400.8, 2.9, player.z); trail.mole.pop(false); }
  if (over()) return; busy = false; trail.safe = 2; hud();
}
// The last brake: the train rolls slowly, and Digby holds it.
async function halt(over) {
  busy = true; controls.reset(); const Q = trail.train; trail.mole.ahead(); play('steam'); toast('The train is getting slower...', 3000); Q.rolling = true; while (trail.mole.k < 1 || Q.v > .4) { await wait(60); if (over()) return; } Q.rolling = false; Q.stop = true; speedo();
  play('badge'); world.desk = { yaw: .5, pitch: .2, d: 12, at: [401, 4, -Q.eng.b - 2] }; await talk(TALK.stopped); if (over()) return; world.desk = null; if (Q.parcels === PARCELS) bump('parcel'); busy = false; arrive();
}
// The magic bubble from Tangle catches one fall on every walk. It never helps with a wrong answer.
function caught() {
  const r = st().run; if (!hasBubble() || !r || r.bubble || r.lives < 1) return false; r.bubble = true; S.save(); play('bounce'); world.burst(player.x, player.y + .8, player.z, [0xbff0ff, 0xffffff], 26); toast('Pop! Your magic bubble caught you. No life lost!', 3500, 'good'); log.add('bubble', spot()); hud(); return true;
}
const countExact = () => { const r = st().run; r.exact = (r.exact || 0) + 1; st().stats.exact = Math.max(st().stats.exact || 0, r.exact); };
// Building uses the player's own blocks. An exact count gets them all back, and Moss lends any that are missing.
async function make(s) {
  if (busy) return; busy = true; controls.reset(); s.start(); const { used, exact } = await B.construct(s); s.finish(); if (exact) countExact(); const lent = Math.max(0, used - st().blocks);
  if (!exact) st().blocks = Math.max(0, st().blocks - used); play('badge'); S.save(); busy = false; hud();
  toast(exact ? `Exactly ${used}! You get all your blocks back. ${s.praise}` : `Built! You used ${used - lent} of your blocks.${lent ? ` Moss gave you ${lent}.` : ''}`, 4500, exact ? 'good' : '');
}
// Three right answers in a row, each on the first try, win a life back.
P.hooks.answered = ok => {
  const r = st().run; st().stats.now = ok ? (st().stats.now || 0) + 1 : 0; st().stats.row = Math.max(st().stats.row || 0, st().stats.now); if (!r) return ''; if (ok) r.right = (r.right || 0) + 1; if (!ok) { r.streak = 0; S.save(); return ''; }
  r.streak = (r.streak || 0) + 1; st().blocks += 1; let t = r.streak === 2 ? `2 in a row! One more ${r.lives < LIVES ? 'wins a life back' : 'wins 5 blocks'}.` : '';
  if (r.streak === 3) { r.streak = 0; if (r.lives < LIVES) { r.lives++; t = '3 in a row! You won a life back.'; } else { st().blocks += 5; t = '3 in a row! You won 5 blocks.'; } play('badge'); hud(); }
  S.save(); return t;
};
// The scout whistle scares every flyer away for a while. When it is empty, a question fills it up again.
async function whistle() {
  const r = st().run; if (!trail?.flyers || $('whistle').hidden || player.riding || !r || busy || fading || frozen()) return; const n = r.toots ?? 2;
  if (n > 0) { r.toots = n - 1; play('whistle'); let hit = false; for (const b of trail.flyers) if (b.mode !== 'circle') hit = true; for (const b of trail.flyers) b.scare(); if (hit) bump('toot'); toast(hit ? 'It worked! The flyers are scared.' : 'The flyers stay away for a moment.', 2200, hit ? 'good' : ''); S.save(); return hud(); }
  busy = true; controls.reset(); await P.quiz('Fill up your whistle', ['maths'], { end: 'Whistle is full!' }); busy = false; if (!trail) return; r.toots = 2; trail.safe = 1.5; S.save(); hud();
}
$('whistle').onpointerdown = e => { e.preventDefault(); whistle(); }; $('whistle').onclick = e => { if (!e.detail) whistle(); }; addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && e.target.tagName !== 'INPUT') whistle(); });
// A splash or a wild animal costs one life. With none left, the play starts again from its beginning.
async function splashed(a) {
  const r = st().run; if (!r || r.lives < 1) return; if (trail.caves === 'castle') { toast(a?.say || 'Whoops!', 2600, 'bad'); play('heart'); return; } // On the way home nothing can be lost.
  if (trail.now.clue?.wrong && trail.now.clue.free) { trail.splashes--; toast(`${a?.say || 'Splash!'} No life lost this time.`, 3500); return; }
  if (trail.now.boss && (trail.giant || trail.octo || trail.worm || trail.mole)) r.hurt = true; r.lives--; if (part) part.lost++; log.add('life', { ...spot(), why: a ? a.say || (a.kind === 'moth' ? 'caught by the moths' : `touched a ${a.kind}`) : 'fell in', left: r.lives }); r.lost = (r.lost || 0) + 1; r.slips = trail.splashes; if (a?.kind === 'moth') r.caught = true; S.save(); hud(); play('heart'); $('helpme').hidden = trail.tries < 2 || (trail.now.boss && !trail.yeti) || !!trail.now.must || r.lives < 1;
  const left = r.lives === 1 ? 'This is your last life!' : `${r.lives} lives left.`;
  if (r.lives > 0) { if (a || $('toast').hidden) toast(`${a ? a.say ? a.say : a.kind === 'moth' ? 'The moths caught you! Keep running.' : `Ouch! Don't touch the ${ANIMALS[a.kind].name.toLowerCase()}.` : trail.caves === 'fire' ? 'Too hot!' : trail.caves === 'sea' && trail.under ? 'You sank into the deep!' : trail.caves === 'desert' ? 'The sand pulled you under!' : trail.caves === 'sky' ? 'You fell through the clouds!' : trail.train ? 'You fell off the train! Moss pulled you up again.' : 'Splash!'} ${left}`, 3500, a ? 'bad' : ''); return; }
  endPart('stopped at'); log.add('over'); busy = true; controls.reset(); r.fell = true; const { from, hard, caves } = r, again = from === 'main-0' ? null : { id: from, hard, from, lives: LIVES, whole: false, secs: 0, caves, stage: hard ? 0 : r.stage, fell: true, slip: r.slip, mugs: r.mugs, bubble: r.bubble, train: r.train, lanes: r.lanes }, level = trail.now.level; await wait(1300); if (!trail) return; if (r.day) return dayOver(false); st().run = null; S.save();
  await new Promise(done => open(el('h2', { textContent: 'Out of lives!' }), storyText({ text: [again?.stage ? `You made it past part of ${caves === 'desert' ? 'the sand worm fight' : caves === 'sea' ? 'the octopus fight' : caves === 'train' ? 'the part with Digby' : 'the Stone Giant'}. You start again from there!` : again && /sky|sea|desert|train/.test(caves) ? 'Good try! You start again from here, not from the beginning.' : `You made it to level ${level}. Good try! Now you know what is ahead.`, 'Tip: get 3 questions right in a row to win a life back.'] }),
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Start again', onclick: () => { play('tap'); done(); } }))));
  close(); busy = false; await walk(from, hard, /sky|sea|desert|train/.test(caves) ? again : null, caves);
}
// Meet an animal. The first time, its fact goes in the notebook. Wild ones only need to be seen, not touched.
const NOISE = { cow: 'moo', chicken: 'cluck', duck: 'quack', kangaroo: 'thump', wombat: 'grunt', bat: 'screech', hare: 'bounce', goat: 'bleat', penguin: 'quack', camel: 'grunt', devil: 'place' }, hello = new Set();
function greet(a) {
  const news = !st().met.some(id => id.startsWith(a.kind)); play(NOISE[a.kind]); if (hello.has(a.id)) return; hello.add(a.id); const [kind, i] = a.id.split('-'), fresh = !st().met.includes(a.id), g = a.g.position;
  if (fresh) { st().met.push(a.id); st().blocks += 1; S.save(); if (!a.wild) world.burst(g.x, g.y + 1.2, g.z, [0xff7a90, 0xffc247], 10); } if (!a.wild) toast(`${ANIMALS[kind].name}: ${ANIMALS[kind].facts[i]}`, 6500); else if (news) toast(ANIMALS[kind].tip, 5000, 'bad');
}
// Stars for the route that was just walked.
function finishRoute(id) {
  if (!id) return; const stars = trail.stars(id), n = stars.filter(Boolean).length, k = bestKey(id, trail.hard), old = st().best[k] || 0, gain = old ? Math.max(0, n - old) * REWARD : 5 + n * REWARD;
  (st().run.lanes ??= []).push(id); st().best[k] = Math.max(n, old); log.add('route', { id: k, stars: n }); st().blocks += gain; S.save(); play('badge'); world.burst(player.x, player.y + 2, player.z, [0xffc247, 0xd64933, 0x3f7fc4, 0xffffff], 30);
  const b = $('prize'); b.innerHTML = `<div class="stars">${stars.map(star).join('')}</div>`; b.append(el('b', { textContent: `${NAMES[id]} path finished!` }), el('span', { textContent: !stars[1] ? `You had ${trail.splashes} accidents. Only 1 or none earns another star.` : !stars[2] ? 'Find every spark for the last star.' : 'Every star on this path!' }), gain ? el('span', { textContent: `You earned ${gain} building blocks.` }) : '');
  b.hidden = false; clearTimeout(prizeTimer); prizeTimer = setTimeout(() => b.hidden = true, 5500);
}
let prizeTimer; const NAMES = Object.fromEntries([...FORKS, CAVES, FIRE, MARSH, SNOW, SKY, SEA, DESERT, TRAIN].flatMap(f => f[1]));
async function arrive() {
  if (busy) return; endPart(); log.add('home', spot()); busy = true; controls.reset(); play('badge'); world.burst(player.x, 2, player.z, [0xffc247, 0xd64933, 0x3f7fc4, 0xffffff], 36); await wait(1400); if (trail.day) return dayOver(true); const first = story(), caves = trail.caves, n = chapter(caves), saved = trail.train?.parcels || 0; if (first) st().skipped = st().skipped.filter(k => k !== n); if (!caves) goals();
  await fade(() => { leave(); mode = 'camp'; camp(); });
  if (n === 10) { if (!hasTrack()) st().trophies.push('train'); st().blocks += saved; camp(); } if (n === 9) { st().escape = null; if (!hasKey()) st().trophies.push('castle'); camp(); } if (first && n > 1) { const [flag, id, blocks] = HOME[n]; st()[flag] = true; st().run = null; S.save(); camp(); hud(); if (n === 6) await fireworks(); await page(id, PAGES); prize(blocks); await ending(n, blocks + saved); close(); }
  else if (first) { world.removePerson('wren'); hud(); await page('back', PAGES); prize(20); st().done = true; st().run = null; S.save(); world.set('ember1'); world.set('crates'); await badge(20); close(); }
  else { st().run = null; S.save(); if (saved) toast(`You saved ${saved} parcels, so you get ${saved} building blocks.`, 5000, 'good'); }
  busy = false; bigText = ''; hud();
}
// The night when the beacon shines again.
async function fireworks() { music.play('course'); for (let i = 0; i < 9; i++) { play(i % 3 ? 'spark' : 'badge'); world.burst(17 + (Math.random() - .5) * 9, 8 + Math.random() * 4, 6 + (Math.random() - .5) * 5, [[0xffc247, 0xfff3a0], [0xff7a90, 0xffffff], [0x9fe4ff, 0xc58bff]][i % 3], 26); await wait(420); } }
const star = on => `<svg viewBox="0 0 50 48"><path d="M25 2l7 15 16 2-12 11 3 16-14-8-14 8 3-16L2 19l16-2z" fill="${on ? '#ffc247' : '#dfe8e3'}" stroke="${on ? '#d9480f' : '#b8c9c2'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
// Moss carries the player past a jump for free. Past a sum or a sign, questions come first, so help is never a way around the thinking.
$('helpme').onclick = async () => {
  if (busy || fading || !trail) return; $('helpme').hidden = true; const work = trail.now.work;
  if (work) { busy = true; controls.reset(); await P.quiz('Help Moss first', work, { end: 'Ride on Moss!' }); busy = false; if (!trail) return; }
  log.add('help', spot()); trail.help(player); toast('Moss carries you past the tricky part. "Hold on to my scarf!"');
};

// --- map, notebook, menu and grown-ups page ---------------------------------------------------
const BADGE = '<svg class="badge" viewBox="0 0 120 120" role="img" aria-label="Trail Finder badge"><circle cx="60" cy="60" r="56" fill="#1c5a4e"/><circle cx="60" cy="60" r="47" fill="none" stroke="#ffc247" stroke-width="4" stroke-dasharray="7 5"/><path d="M60 28 94 86H26z" fill="#d9480f"/><path d="M60 28 74 86H60z" fill="#a8350a"/><path d="M60 52 72 86H48z" fill="#3a1a0a"/><circle cx="86" cy="36" r="7" fill="#ffc247"/></svg>';
const earnedBlocks = n => el('p', { className: 'ask', textContent: `You earned ${n} building blocks!` });
function badge(n) {
  return new Promise(done => { play('badge'); open(el('h2', { textContent: 'You earned the Trail Finder badge!' }), el('div', { innerHTML: BADGE }),
    el('p', { className: 'ask', textContent: 'Campfire challenge: tell a grown-up the story in three sentences.' }),
    el('p', { textContent: 'One ember is home. Five are still missing! Your map now shows every route, and the hard trail is open.' }), earnedBlocks(n),
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Finish', onclick: () => done() }))); });
}
// The last panel of a chapter.
const ENDINGS = {
  2: ['why Wren took the embers, and what the giant moth was looking for.', 'Two embers are home. Four are still missing! Try the other way through the caves, or ride them on the hard trail.'],
  3: ['why the flyers attacked, and how you solved it.', 'Three embers are home. Three are still missing! Try the other way through the Fire Fields, or the hard trail.'],
  4: ['who took the lanterns, and which clues told you.', 'Four embers are home. Two are still missing! Try the other way across the marsh. The notes and the doors change every time.'],
  5: ['who made the footprints, and why Tumble threw snowballs.', 'Five embers are home. Only one is still missing! Try the other way up the mountain, or the hard trail.'],
  6: ['why the giant fought you, and why he changed his mind.', 'All six embers are home, and the beacon shines again! Your new boots work on every trail. Can you win every star now?'],
  7: ['why Tangle took the lamp, and how you helped him read.', 'The lighthouse shines again! Your magic bubble works on every trail. Try the other way through the bay, or the hard trail.'],
  8: ['why Rumble took the bells, and how the town helped him sleep.', 'The desert is quiet at night! Your golden bell works on every trail. Try the other way across the desert, or the hard trail.'],
  9: ['why Sir Clank locked the door, and how you tricked him three times.', 'You have the castle key! Look for a hidden chest in every older chapter. Each chest has a new block, so that you can build your own castle.'],
  10: ['why Digby stopped the train, and which label helped you.', 'You have track blocks now! Lay them in a ring at camp, and a little engine will drive around. Then try the other line, or the hard trail.']
};
function ending(n, blocks) {
  return new Promise(done => { play('badge'); open(el('h2', { textContent: `You finished Chapter ${n}!` }), el('p', { className: 'ask', textContent: `Campfire challenge: tell a grown-up ${ENDINGS[n][0]}` }),
    el('p', { textContent: ENDINGS[n][1] }), earnedBlocks(blocks), el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Finish', onclick: () => done() }))); });
}
const shut = () => { $('notes').hidden = true; hideWord(); hush(); };
function sheet(title, ...kids) { controls.reset(); hush(); hideWord(); const n = $('notes'); n.replaceChildren(el('div', { className: 'row', style: 'margin:0 0 6px' }, el('h2', { textContent: title }), el('button', { className: 'main', textContent: 'Close', onclick: shut })), ...kids.filter(Boolean)); n.hidden = false; n.scrollTop = 0; }
function notebook() {
  sheet('Notebook', ...(st().read.length ? st().read.flatMap(id => PAGES[id] ? [el('h3', { textContent: PAGES[id].title }), storyText(PAGES[id])] : []) : [el('p', { textContent: 'Clues you find will be kept here. You haven\'t found any yet.' })]),
    el('h3', { textContent: `Animals I met: ${st().met.length} of ${Object.values(ANIMALS).flatMap(a => a.facts).length}` }), st().met.length ? el('div', { className: 'met' }, ...Object.entries(ANIMALS).flatMap(([k, a]) => a.facts.map((f, i) => st().met.includes(`${k}-${i}`) ? el('div', {}, el('b', { textContent: a.name }), storyText({ text: [f] })) : null).filter(Boolean))) : el('p', { textContent: 'Find animals on the trail to fill this page.' }));
}
// The map shows every fork. Once camp is found, any part of the trail can be walked again.
function map() {
  if (castle) return castleMap();
  const s = st(), free = s.done, hard = map.hard && s.gear.includes('rope');
  const extra = (n, [name, ways], done, tip, go, caves) => el('div', { className: 'route' }, el('h3', { textContent: `Chapter ${n}: ${name}` }), el('div', { className: 'paths' }, ...ways.map(([id, way]) => { const b = s.best[bestKey(id, hard)] || 0; return el('div', {}, el('b', { textContent: b || done ? way : 'Not found yet' }), el('div', { className: 'stars small', innerHTML: [1, 2, 3].map(k => star(b >= k)).join('') })); })),
    el('div', { className: 'row' }, el('span', { textContent: done ? 'Can you win every star?' : tip }), el('button', { className: 'main', textContent: go, onclick: () => { if (busy) return; shut(); walk('main-0', hard, null, caves); } })));
  const card = ([name, routes], i) => { const found = routes.filter(([id]) => s.best[bestKey(id, hard)]).length;
    return el('div', { className: 'route' }, el('h3', { textContent: `Level ${i + 1}: ${name}` }), el('div', { className: 'paths' }, ...routes.map(([id, n]) => { const b = s.best[bestKey(id, hard)] || 0, now = trail && trail.on === id;
      return el('div', { className: now ? 'now' : '' }, el('b', { textContent: b || now || free ? n : 'Not found yet' }), el('div', { className: 'stars small', innerHTML: [1, 2, 3].map(k => star(b >= k)).join('') })); })),
      free ? el('div', { className: 'row' }, el('span', { textContent: `${found} of ${routes.length} routes finished` }), el('button', { className: 'main', textContent: 'Start here', onclick: () => { if (busy) return; shut(); walk('fork' + (i + 1), hard); } })) : null); };
  sheet('Trail map', el('p', { textContent: free ? 'Pick a place to start. Can you finish every route?' : 'The trail forks three times on the way to camp. You can come back and try the other routes later.' }), el('div', { className: 'route' }, el('h3', { textContent: 'Defend the Camp' }), el('div', { className: 'row' }, el('span', { textContent: 'A new game. Read the reports and stop the raccoons.' }), el('button', { className: 'main', textContent: 'Go to the camp', onclick: () => { if (busy) return; play('tap'); raccoons(); } }))), el('div', { className: 'route' }, el('h3', { textContent: 'Survival Island' }), el('div', { className: 'row' }, el('span', { textContent: 'Read the signs and get ready for the night.' }), el('button', { className: 'main', textContent: 'Go to the island', onclick: () => { if (busy) return; play('tap'); island(); } }))), free && s.castle ? extra(10, TRAIN, s.train, 'Nobody is driving the train!', 'Catch the train', 'train') : null, s.desert ? castleCard() : null, free && s.sea ? extra(8, DESERT, s.desert, 'Help the desert town.', 'Go to the desert', 'desert') : null, free && s.sky ? extra(7, SEA, s.sea, 'Help the lighthouse.', 'Go to the bay', 'sea') : null, free && s.snow ? extra(6, SKY, s.sky, 'Find the last ember.', 'Go to the Sky Islands', 'sky') : null, free && s.marsh ? extra(5, SNOW, s.snow, 'Find the fifth ember.', 'Go to the mountain', 'snow') : null, free && s.fire ? extra(4, MARSH, s.marsh, 'Find the fourth ember.', 'Go to the marsh', 'marsh') : null, free && s.caves ? extra(3, FIRE, s.fire, 'Find the third ember.', 'Go to the Fire Fields', 'fire') : null, free ? extra(2, CAVES, s.caves, 'Follow Wren\'s footprints.', 'Go to the caves', true) : null, ...FORKS.map(card),
    free ? el('div', { className: 'row' }, el('button', { textContent: hard ? 'Trail: hard' : 'Trail: normal', onclick: () => { map.hard = !hard; map(); } }), el('button', { textContent: 'Walk the whole trail', onclick: () => { if (busy) return; shut(); walk('main-0', hard); } }), trail ? el('button', { textContent: 'Go to camp', onclick: goCamp }) : null) : null);
}
// Goals for a whole walk, checked at camp.
const bump = k => st().stats[k] = (st().stats[k] || 0) + 1;
function goals() {
  const r = st().run; if (!r) return; if (trail.hard && !r.caught) bump('dodge'); if (!r.whole) return;
  if (!r.lost && !r.bubble) bump('clean'); if (r.secs < FAST) bump('fast'); if (trail.sparks.every(s => s.got || (s.lane && !r.lanes?.includes(s.lane)))) bump('sparks');
}
// A badge pops up as soon as no panel is in the way.
const badges = [];
function popBadge() {
  const q = badges.shift(), b = $('prize'); play('badge'); world.burst(player.x, player.y + 2, player.z, [0xffc247, 0xd64933, 0x3f7fc4, 0xffffff], 30); S.save();
  b.replaceChildren(patch(q, true), el('b', { textContent: `Badge earned: ${q.name}!` }), el('span', { textContent: `You unlocked: ${q.prize}` })); b.hidden = false; clearTimeout(prizeTimer); prizeTimer = setTimeout(() => b.hidden = true, badges.length ? 2600 : 4500);
}
const hex = c => '#' + c.toString(16).padStart(6, '0');
const ART = { train: '<path d="M14 24h16v24H14zM30 32h28v16H30zM48 20h7v12h-7z"/><circle cx="23" cy="55" r="6"/><circle cx="39" cy="55" r="6"/><circle cx="54" cy="55" r="6"/>', signal: '<path d="M36 14h6v50h-6zM30 60h18v5H30z"/><path d="M42 18l24 6v7l-24-4z"/><circle cx="26" cy="22" r="7"/>', parcel: '<path d="M16 28h48v32H16z"/><path d="M36 28h8v32h-8z" fill="#1d2529"/><path d="M40 27c-14-2-14-14-6-13 4 1 6 7 6 13 0-6 2-12 6-13 8-1 8 11-6 13z"/>', mole: '<path d="M16 60c0-26 10-40 24-40s24 14 24 40z"/><circle cx="31" cy="38" r="7" fill="none" stroke="#1d2529" stroke-width="3"/><circle cx="49" cy="38" r="7" fill="none" stroke="#1d2529" stroke-width="3"/><path d="M38 38h4M35 50h10v6H35z" stroke="#1d2529" stroke-width="2"/>', castle: '<path d="M14 62V26h8v6h7v-6h8v6h6v-6h8v6h7v-6h8v36H48V50a8 8 0 0 0-16 0v12z"/>', trick: '<path d="M16 20l12 8h24l12-8-3 24-21 20-21-20z"/><path d="M30 40h6M44 40h6" stroke="#1d2529" stroke-width="5"/>', nohint: '<path d="M20 22h14a7 7 0 1 1 12 0h14v14a7 7 0 1 0 0 12v14H20z"/>', chests: '<path d="M14 38h52v24H14zM18 34a22 14 0 0 1 44 0z"/><path d="M36 36h8v10h-8z" fill="#1d2529"/>', desert: '<path d="M8 58c10-18 20-24 30-14 8-12 18-10 34 14z"/><circle cx="54" cy="22" r="8"/>', worm: '<path d="M24 62V36a16 16 0 0 1 32 0v26H44V38a4 4 0 0 0-8 0v24z"/><path d="M10 62h60" stroke="#fff" stroke-width="5"/>', dune: '<path d="M10 50c8-16 16-16 22-4s14 12 20 0 10-10 18-2" fill="none" stroke="#fff" stroke-width="9"/><circle cx="40" cy="22" r="7"/>', song: '<path d="M40 14c12 0 16 10 16 20 0 8 2 12 6 16H18c4-4 6-8 6-16 0-10 4-20 16-20zM34 54h12a6 6 0 0 1-12 0z"/>', sea: '<path d="M14 34q7-9 13 0t13 0 13 0 13 0v8q-7 9-13 0t-13 0-13 0-13 0zM14 50q7-9 13 0t13 0 13 0 13 0v7q-7 9-13 0t-13 0-13 0-13 0z"/><circle cx="52" cy="20" r="6"/>', octo: '<path d="M26 40V28a14 14 0 0 1 28 0v12l8 14-6 3-7-11-2 15h-5l-2-14-2 14h-5l-2-15-7 11-6-3z"/>', whale: '<path d="M12 44c0-12 12-18 26-18 12 0 18 7 20 13l6-8 5 3-3 6 3 6-7 1c-4 8-14 12-24 12-14 0-26-4-26-15z"/><path d="M34 21v-8M34 15l-6-3M34 15l6-3" stroke="#fff" stroke-width="3"/>', knot: '<path d="M16 48c14 10 32-8 24-18s-22 2-12 14 28 14 38 4" fill="none" stroke="#fff" stroke-width="7"/>', snow: '<path d="M10 60 32 24l10 15 7-9 21 30z"/><path d="M32 24l7 11-5 4-4-3-5 2z" fill="#9fd0ea"/>', splat: '<circle cx="40" cy="40" r="15"/><path d="M40 13v7M40 60v7M13 40h7M60 40h7M21 21l5 5M54 54l5 5M59 21l-5 5M26 54l-5 5" stroke="#fff" stroke-width="5"/>', sled: '<path d="M16 34h46v6H16zM24 40h5v10h-5zM49 40h5v10h-5z"/><path d="M14 53h48c6 0 8-5 6-10" fill="none" stroke="#fff" stroke-width="5"/>', marsh: '<path d="M16 30h34v6H16zM28 42h36v6H28zM18 54h32v6H18z"/><circle cx="54" cy="24" r="8"/>', clue: '<circle cx="36" cy="34" r="15" fill="none" stroke="#fff" stroke-width="6"/><path d="M46 48l5-5 15 15-5 5z"/>', boat: '<path d="M14 46h52l-9 14H23zM37 16h5v28h-5zM44 20l16 20H44z"/>', fire: '<path d="M40 12c4 12 18 18 18 34a18 18 0 0 1-36 0c0-8 5-12 8-18 3 3 4 5 5 8 4-6 6-14 5-24z"/>', zip: '<path d="M14 22l52 10v5L14 27zM37 34h6v10h-6zM30 44h20v18H30z"/>', toot: '<path d="M16 28h36v10h-6a14 14 0 1 1-26 6l-4-6z"/><path d="M58 20l8-6M60 30h9" stroke="#fff" stroke-width="4"/>', cave: '<path d="M30 60 24 36l8-16 8 16-6 24zM46 60l-4-18 8-12 8 12-6 18z"/>', friend: '<path d="M38 26h4v30h-4zM36 32 14 22v20l22 4zM44 32l22-10v20l-22 4z"/>', cart: '<path d="M18 28h44l-5 22H23z"/><circle cx="30" cy="57" r="5"/><circle cx="50" cy="57" r="5"/>', path: '<path d="M22 46 34 18l5 11 5-8 14 25z"/>', star: '<path d="M40 16l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"/>', hard: '<path d="M50 48A19 19 0 1 1 41 18a15 15 0 0 0 9 30z"/>', clean: '<path d="M40 58C24 46 18 38 18 30a11 11 0 0 1 22-3 11 11 0 0 1 22 3c0 8-6 16-22 28z"/>', spark: '<path d="M40 14l6 20 20 6-20 6-6 20-6-20-20-6 20-6z"/>', quick: '<path d="M40 14a17 17 0 0 0-9 31v7h18v-7a17 17 0 0 0-9-31zM32 56h16v6H32z"/>', build: '<path d="M18 42h20v16H18zM42 42h20v16H42zM30 22h20v16H30z"/>', stone: '<path d="M18 52h12v-8H18zM34 42h12v-8H34zM50 32h12v-8H50z"/>', animal: '<circle cx="40" cy="48" r="12"/><circle cx="23" cy="36" r="6"/><circle cx="34" cy="25" r="6"/><circle cx="47" cy="25" r="6"/><circle cx="58" cy="36" r="6"/>', moth: '<path d="M38 24h4v34h-4zM36 30 16 20v18l20 6zM44 30l20-10v18l-20 6zM36 46l-14 4 6 10 8-6zM44 46l14 4-6 10-8-6z"/>', fast: '<path d="M46 12 22 44h15l-5 24 26-34H43z"/>', sky: '<path d="M18 52a11 11 0 0 1 4-21 15 15 0 0 1 29-2 12 12 0 0 1 9 23z"/>', giant: '<path d="M30 16h20v14H30zM22 33h36v18H22zM25 54h12v10H25zM43 54h12v10H43zM12 35h7v16h-7zM61 35h7v16h-7z"/>', comet: '<path d="M48 18l5 11 12 1-9 8 3 12-11-6-10 6 3-12-9-8 12-1z"/><path d="M30 46 16 60M37 54l-9 9M25 39l-10 9" stroke="#fff" stroke-width="4"/>', shade: '<circle cx="40" cy="40" r="11"/><path d="M40 15v10M40 55v10M15 40h10M55 40h10M23 23l7 7M50 50l7 7M57 23l-7 7M30 50l-7 7" stroke="#fff" stroke-width="5"/>', daily: '<path d="M20 24h40v8H20zM20 36h40v24H20zM28 16h5v8h-5zM47 16h5v8h-5z"/>' };
const patch = (b, on) => el('div', { className: 'patch' + (on ? ' on' : ''), innerHTML: `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="${on ? hex(b.look) : '#cfdad5'}"/><circle cx="40" cy="40" r="33" fill="none" stroke="${on ? '#ffc247' : '#fff'}" stroke-width="2.5" stroke-dasharray="5 4"/><g fill="#fff">${ART[b.id]}</g></svg>` });
function badgeSheet() {
  const h = st().hero, wear = (label, key, list) => { const got = Object.keys(list).filter(won); if (!got.length) return null;
    return el('div', { className: 'row wear' }, el('b', { textContent: label }), ...[null, ...got].map(id => el('button', { className: (h[key] ?? null) === id ? 'main' : '', textContent: id ? BADGES.find(b => b.id === id).prize : 'None', onclick: () => { h[key] = id; S.save(); dress(); play('tap'); badgeSheet(); } }))); };
  sheet(`Badges: ${st().badges.length} of ${BADGES.length}`, wear('Back', 'cape', CAPES), wear('Hat', 'top', HATS),
    el('div', { className: 'badges' }, ...BADGES.map(b => { const n = Math.min(b.of, b.have()), on = won(b.id); return el('div', { className: on ? 'on' : '' }, patch(b, on), el('div', {}, el('b', { textContent: b.name }), el('p', { textContent: b.goal }), el('small', { textContent: on ? `Unlocked: ${b.prize}` : `${b.of > 1 ? `${n} of ${b.of}. ` : ''}Prize: ${b.prize}` }))); })));
}

// --- the Daily Trail -------------------------------------------------------------------------
// The first try of the day counts. After that it can be played again for practice.
function dailySheet() {
  const d = st().daily, now = today(), r = st().run, on = r?.day === now, top = bestDay(on && !r.practice ? now : null), t = d.days[now], days = Object.entries(d.days).sort().slice(-7), high = Math.max(1, ...days.map(([, v]) => v.score));
  sheet('Daily Trail', el('p', { textContent: 'Every day there is a new trail, with a new mix of challenges. Your first try is the one that counts!' }),
    el('p', { textContent: 'To score more: walk far, find sparks and get questions right first time. If you reach camp, you also win points for speed and for every life you have left.' }),
    t ? el('p', { className: 'ask', textContent: on && !r.practice ? `You are playing now. Score so far: ${t.score}` : `Today's score: ${t.score}` }) : null, el('p', { textContent: `Best score: ${top}` }),
    days.length ? el('div', { className: 'week' }, ...days.map(([k, v]) => { const bar = el('i'); bar.style.height = Math.round(v.score / high * 90) + 'px'; return el('div', {}, el('b', { textContent: v.score }), bar, el('span', { textContent: new Date(k + 'T12:00').toLocaleDateString('en-AU', { weekday: 'short' }) })); })) : null,
    r && !on ? el('p', { textContent: 'The walk you are on now will end.' }) : null,
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: on ? 'Keep going' : t ? 'Practise today\'s trail' : 'Start today\'s trail', onclick: () => { if (busy || fading) return; play('tap'); shut(); if (!$('title').hidden) enter(); if (on && trail) { mode = 'trail'; return hud(); } walk(on ? r.id : 'main-0', true, on ? r : newDay(now)); } })));
}
// The best score so far. A day that was left early counts too. `but` is a day that is still being played.
function bestDay(but) { const d = st().daily; return d.best = Math.max(d.best, ...Object.entries(d.days).filter(([k]) => k !== but).map(([, v]) => v.score)); }
function newDay(day) { const practice = !!st().daily.days[day]; if (!practice) st().daily.days[day] = { score: 0 }; return { id: 'main-0', hard: true, from: 'main-0', lives: LIVES, secs: 0, day, practice }; }
function keepScore(home) { const r = st().run, d = st().daily; if (r.practice) return; const t = score(r).total; d.days[r.day] = { score: t, home: !!home }; for (const k of Object.keys(d.days).sort().slice(0, -60)) delete d.days[k]; S.save(); }
async function dayOver(home) {
  const r = st().run, old = bestDay(r.practice ? null : r.day); r.home = home; if (home) r.far = 1; keepScore(home); const { list, total } = score(r), record = !r.practice && total > old; if (record) st().daily.best = total; const gain = r.practice ? 0 : Math.round(total / 20); st().blocks += gain; st().run = null; S.save();
  await fade(() => { leave(); mode = 'camp'; camp(); }); play(home ? 'badge' : 'good');
  await new Promise(done => open(el('h2', { textContent: home ? 'You finished the Daily Trail!' : 'Out of lives! Good try.' }), el('table', { className: 'points' }, ...list.map(([k, v]) => el('tr', {}, el('td', { textContent: k }), el('td', { textContent: v })))),
    el('p', { className: 'total', textContent: `${total} point${total === 1 ? '' : 's'}` }), el('p', { textContent: r.practice ? 'That was practice, so your score today stays the same.' : record ? (old ? `A new best score! The old one was ${old}.` : 'Your first score! Can you beat it tomorrow?') : `Your best score is ${old}.` }), gain ? el('p', { textContent: `You earned ${gain} building blocks.` }) : null,
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Back to camp', onclick: () => { play('tap'); done(); } }))));
  close(); busy = false; bigText = ''; hud();
}

const goCamp = async () => { if (busy) return; endPart('left'); log.add('camp'); shut(); close(); st().run = null; if (st().escape) st().escape.on = false; S.save(); await fade(() => { leave(); mode = 'camp'; camp(); }); bigText = ''; hud(); };
function menu() {
  const b = (t, f) => el('button', { textContent: t, onclick: () => { f(); play('tap'); } });
  sheet('Menu', el('div', { className: 'choices' }, b(st().music ? 'Music: on' : 'Music: off', () => { setMusic(!st().music); S.save(); menu(); }), b(st().sound ? 'Sounds: on' : 'Sounds: off', () => { st().sound = !st().sound; if (!st().sound) hush(); S.save(); menu(); }),
    st().hero && st().done ? b('Badges', badgeSheet) : null, !busy && !fading ? b('Back to the title', () => { shut(); close(); title(); }) : null, b('For grown-ups', grownups)),
    el('h3', { textContent: 'How to play' }), el('p', { textContent: 'Slide your left thumb to run. Tap Jump to jump. Drag anywhere else to look around. On a computer, use the arrow keys and the space bar. On the train, hold C or Shift to duck.' }));
}
const GRADE = { maths: ['the 2, 3, 5 and 10 times tables, to build up', ...Array(3).fill('times tables to do without pen and paper, and about 3 in 10 from the 6, 7, 8 and 9 times tables with a small number')],
  read: ['easier Year 3 questions, to build up', 'about 7 in 10 at Year 3 level, 3 in 10 early Year 4', 'about 7 in 10 at Year 3 level, 3 in 10 early Year 4', 'about 7 in 10 at Year 3 level, 3 in 10 harder Year 4'] };
function grownups() {
  const at = !st().done ? 1 : !st().caves ? 2 : !st().fire ? 3 : !st().marsh ? 4 : !st().snow ? 5 : !st().sky ? 6 : !st().sea ? 7 : !st().desert ? 8 : 9; // The chapter that can be skipped.
  const row = (...c) => el('tr', {}, ...c.map(t => el('td', { textContent: t }))), L = st().log, rows = Object.entries(SKILLS).filter(([k]) => L[k]).map(([k, [area, name]]) => row(area, name, L[k].right, L[k].wrong));
  sheet('For grown-ups', ...playNotes(), rows.length ? el('h3', { textContent: 'Every answer so far' }) : null, el('p', { textContent: rows.length ? 'This shows how each skill is going. Wrong tries are normal and part of learning.' : 'Nothing here yet. Results appear after the first puzzle.' }),
    rows.length ? el('table', {}, el('thead', {}, el('tr', {}, ...['Area', 'Skill', 'Right', 'Wrong tries'].map(t => el('th', { textContent: t })))), el('tbody', {}, ...rows)) : null,
    rows.length ? el('h3', { textContent: 'Level of the questions' }) : null, rows.length ? el('p', { textContent: Object.entries({ maths: 'Maths', read: 'Reading' }).map(([k, n]) => `${n}: ${GRADE[k][(st().learn.levels[k] || 2) - 1]}`).join('. ') + '.' }) : null,
    ...Object.entries(P.standings()).filter(([, l]) => l.length).map(([k, l]) => el('p', { textContent: `${k === 'strong' ? 'Going well, so more of the harder questions' : 'Still hard, so easier questions and more practice'}: ${l.map(skillName).join(', ')}.` })),
    st().learn.again.length ? el('h3', { textContent: 'Missed, and coming back soon' }) : null, ...st().learn.again.map(q => el('p', { textContent: `${q.clue ? q.clue + ' ' : ''}${q.ask} (${q.options[0]})` })),
    el('h3', { textContent: 'While they play' }), el('p', { textContent: 'Let them read each sign alone first. They can tap any word to hear it, and words with dots underneath also have a meaning. Each play has three lives, and a splash or a wild animal costs one. Gates only open when the questions are answered. After a mistake, two new questions must be right in a row, so guessing doesn\'t work. A missed question comes back later, and the questions get harder or easier to suit your child. Three right in a row wins a life back. On the trail they also build bridges and steps, and must work out exactly how many blocks to take. Each mistake gives a bigger hint. In the Fire Fields, a scout whistle scares the flyers, and a question fills it up again. In the caves, steer the mine cart by sliding left and right. In the Misty Marsh they find short notes and must put them together to choose the right door, boat or order. A wrong choice brings new notes, so guessing doesn\'t work there either. On the Snowy Mountain, a mug of hot chocolate gives a life back. On the Sky Islands, a star lantern throws light, and a question fills it up again. The Stone Giant is beaten in three stages, and a child who runs out of lives starts again at the stage they reached. His boots then allow a second jump in the air on every trail, but not at number stones, signs or doors. In the Deep Blue Bay, jumps under water are high and slow. Tangle the octopus is also beaten in three stages, and his bubble then catches one fall on every walk. In the Whispering Desert, soft sand pulls down anybody who stops. Later, a worm under the sand listens: run while the wind is loud and stand still when it is quiet. An ear at the top of the screen and the colour of the sand show the same thing, so the sound can be off. Rumble the worm is beaten in three stages with bells, times tables and a short note to read, and his golden bell then pulls sparks close to your child on every trail. Chapter 9 is a castle to escape from, with no lives. They look at things, carry them in a bag and work out what opens what. If they are stuck, Moss gives three hints, and hints never cost a star. When Sir Clank the knight comes, they hide, and being caught only costs a little time. After two accidents in one place, Moss offers to carry them past it. If it is a sum or a sign, they answer questions first. Chapter 10 is a ride on a runaway train. Hold Duck under the low bridges. Two boards close some of the lines, and a wrong line costs parcels, never a life. The three brakes are sums with rows of sandbags.' }),
    ...(st().castle ? [] : [el('h3', { textContent: 'Skip ahead' }), el('p', { textContent: `${['', 'The Crystal Caves open', 'The Fire Fields open', 'The Misty Marsh opens', 'The Snowy Mountain opens', 'The Sky Islands open', 'The Deep Blue Bay opens', 'The Whispering Desert opens', 'The castle opens', 'The runaway train comes'][at]} when Chapter ${at} is finished. You can skip ahead to try the next chapter now.` }),
      el('button', { className: 'soft', textContent: `Skip to Chapter ${at + 1}`, onclick: () => { if (busy) return; const to = [0, true, 'fire', 'marsh', 'snow', 'sky', 'sea', 'desert', 'castle', 'train'][at]; st()[['', 'done', 'caves', 'fire', 'marsh', 'snow', 'sky', 'sea', 'desert', 'castle'][at]] = true; st().hero ??= { name: 'Scout', ...DRESSED() }; S.skip(at); S.save(); log.add('skip', { to: at + 1 }); dress(); shut(); if (!$('title').hidden) enter(); if (at === 8) return enterCastle(false); walk('main-0', false, null, to); } })]),
    el('p', { textContent: 'Progress and the play notes are saved only in this browser on this device. Nothing is sent anywhere unless you share the play report yourself, or turn on sending above.' }),
    el('button', { className: 'soft', textContent: 'Clear the play notes', onclick: e => { if (e.target.sure) { log.clear(); grownups(); } else { e.target.sure = true; e.target.textContent = 'Tap again to clear the play notes'; } } }));
}
// What the play log shows, in a few lines, and a way to share all of it.
function playNotes() {
  const s = summary(), top = (l, f) => el('ul', {}, ...l.slice(0, 3).map(x => el('li', { textContent: f(x) }))), done = el('p', { className: 'ask', hidden: true }), box = el('textarea', { readOnly: true, hidden: true }), say = t => { done.textContent = t; done.hidden = false; };
  box.setAttribute('aria-label', 'Play report');
  // If this browser can't copy or share, the report is shown, so that it can be copied by hand.
  const byHand = t => { box.value = t; box.hidden = false; box.focus(); box.select(); say('Select all of the text below and copy it. Then paste it to Claude.'); };
  const copy = async () => { const t = report(); try { await navigator.clipboard.writeText(t); say('Copied! Now paste it to Claude.'); } catch { byHand(t); } };
  const share = async () => { const t = report(), file = new File([t], `ember-trail-report-${today()}.txt`, { type: 'text/plain' }); try { await navigator.share(navigator.canShare?.({ files: [file] }) ? { files: [file] } : { text: t }); } catch (e) { if (e.name !== 'AbortError') copy(); } };
  const percent = k => `${k.name}: ${k.right} of ${k.of} right first time`;
  return [el('h3', { style: 'margin-top:0', textContent: 'The last two weeks' }), el('p', { textContent: s.plays ? `${s.plays} play${s.plays === 1 ? '' : 's'}, ${mins(s.time)} in total.` : 'Play notes will appear here after the first play.' }),
    s.well.length ? el('b', { textContent: 'Going well' }) : null, s.well.length ? top(s.well, percent) : null, s.hard.length ? el('b', { textContent: 'Finding it hard' }) : null, s.hard.length ? top(s.hard, percent) : null,
    s.plays && !s.well.length && !s.hard.length ? el('p', { textContent: 'It takes about five answers in a skill to see how it is going.' }) : null, s.lost.length ? el('b', { textContent: 'Where most lives were lost' }) : null, s.lost.length ? top(s.lost, ([k, n]) => `${k} (${n})`) : null,
    ...weekTable(), el('p', { textContent: 'The play report has every answer, how long it took, where lives were lost and what was read. It has no name in it. Share it with Claude to shape the next version.' }),
    el('div', { className: 'row' }, navigator.share ? el('button', { className: 'main', textContent: 'Share play report', onclick: share }) : null, el('button', { className: navigator.share ? '' : 'main', textContent: 'Copy play report', onclick: copy })), done, box, sending()].filter(Boolean);
}
// How it goes from week to week: the share that was right first time. The newest week is at the top.
function weekTable() {
  const { weeks, better, worse } = weekly(), row = (tag, ...c) => el('tr', {}, ...c.map(t => el(tag, { textContent: t }))), cell = s => s[1] ? `${pc(s[0] / s[1])} of ${s[1]}` : '–', day = w => new Date(w + 'T12:00').toLocaleDateString([], { day: 'numeric', month: 'short' }), moved = l => l.slice(0, 4).map(m => `${m.name} (${pc(m.from)} to ${pc(m.to)})`).join(', ');
  if (!weeks.length) return [];
  return [el('h3', { textContent: 'Week by week' }), el('p', { textContent: 'How many questions were right first time.' }), el('table', { id: 'weeks' }, el('thead', {}, row('th', 'Week from', 'Maths', 'Reading')), el('tbody', {}, ...weeks.slice(-8).reverse().map(w => row('td', day(w.week), cell(w.maths), cell(w.read))))),
    better.length ? el('p', { textContent: `Getting better: ${moved(better)}.` }) : null, worse.length ? el('p', { textContent: `Slipping: ${moved(worse)}.` }) : null].filter(Boolean);
}
// Lets a grown-up have the play notes sent to their own private Google Sheet. The address is never shown again after it is typed in.
function sending() {
  const box = el('div', { id: 'sending' }), say = el('p', { className: 'ask', hidden: true, role: 'status' }), tell = t => { say.textContent = t; say.hidden = false; };
  const busyWith = async (b, f) => { b.disabled = true; tell('Sending...'); const t = await f(); b.disabled = false; return t; };
  const draw = () => {
    const s = sender.status(), url = el('input', { type: 'url', placeholder: 'https://script.google.com/...', autocomplete: 'off', spellcheck: false }); url.setAttribute('aria-label', 'Address of your Sheet'); say.hidden = true;
    box.replaceChildren(el('h3', { textContent: 'Send play reports by itself' }), ...(s ? [
      el('p', { textContent: `On. ${s.at ? `Last sent ${new Date(s.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}.` : ''}${s.failed ? ' The last try didn\'t arrive. The game keeps the notes and tries again by itself.' : ''}` }),
      el('div', { className: 'row' }, el('button', { textContent: 'Send now', onclick: async e => { const ok = await busyWith(e.target, () => sender.send(true)); draw(); tell(ok ? 'Sent!' : 'That didn\'t arrive. The game will try again by itself.'); } }), el('button', { textContent: 'Stop sending', onclick: () => { sender.stop(); draw(); } })), say
    ] : [
      el('p', { textContent: 'Off. If you have set up a private Google Sheet for the play reports, paste the address of its script here. New play notes then go there by themselves, with no name in them.' }), url,
      el('div', { className: 'row' }, el('button', { textContent: 'Turn on sending', onclick: async e => { const wrong = await busyWith(e.target, () => sender.start(url.value)); if (wrong) return tell(wrong); draw(); tell('It works! The play notes are in your Sheet.'); } })), say]));
  };
  draw(); return box;
}

// Small pictures on the buttons of the castle blocks.
const mini = d => `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="${d}" fill="#fff"/></svg>`, SHAPE = { wall: mini('M2 21V6h5v4h3V6h4v4h3V6h5v15z'), window: mini('M6 21V9a6 6 0 0 1 12 0v12z'), flag: mini('M5 2h2v20H5zM8 3h13l-4 4 4 4H8z'), door: mini('M6 22V8a6 6 0 0 1 12 0v14zM14 13v2h2v-2z'), roof: mini('M12 2l10 19H2z'), gate: mini('M4 3h2v18H4zM9 3h2v18H9zM14 3h2v18h-2zM19 3h2v18h-2zM3 7h19v2H3zM3 15h19v2H3z'), banner: mini('M5 2h14v19l-7-5-7 5z'), track: mini('M6 2h2v20H6zM16 2h2v20h-2zM3 4h18v2H3zM3 9h18v2H3zM3 14h18v2H3zM3 19h18v2H3z'), torch: mini('M10 11h4v11h-4zM12 1q6 6 0 9-6-3 0-9z') };
// --- the castle ------------------------------------------------------------------------------
// One small picture for each object in the bag.
const JUG = c => `<svg viewBox="0 0 48 48"><path d="M10 10h22v6l4 2v20a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5V16z" fill="#6fa8c9"/><path d="M36 20h4a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-4" fill="none" stroke="#5a90b0" stroke-width="4"/><path d="M12 ${c ? 18 : 37}h20v18a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2z" fill="${c || '#456f88'}"/>${c === '#ff9d6b' ? '<path d="M15 7q3-3 0-6M23 7q3-3 0-6" stroke="#ff9d6b" stroke-width="3" fill="none"/>' : ''}</svg>`;
const KEY = c => `<svg viewBox="0 0 48 48"><circle cx="15" cy="16" r="9" fill="none" stroke="${c}" stroke-width="6"/><path d="M21 23l18 18M33 35l6-6M27 29l5-5" stroke="${c}" stroke-width="6" stroke-linecap="round"/></svg>`;
const ITEMS = {
  jug: r => ({ name: { empty: 'the empty jug', warm: 'the warm water', cold: 'the cold water' }[r.jug], art: JUG({ warm: '#ff9d6b', cold: '#5fb4e8' }[r.jug]) }),
  bronze: () => ({ name: 'the bronze key', art: KEY('#b9682a') }), gold: () => ({ name: 'the gold key', art: KEY('#e0a21c') }),
  magnet: () => ({ name: 'the magnet', art: '<svg viewBox="0 0 48 48"><path d="M12 38V22a12 12 0 0 1 24 0v16" fill="none" stroke="#d64933" stroke-width="9"/><path d="M7 34h10v8H7zM31 34h10v8H31z" fill="#8a939e"/></svg>' }),
  string: () => ({ name: 'the string', art: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="#d9a441"/><path d="M11 19q14-9 26 0M10 26q14-9 28 0M13 33q11-8 22 0M36 34q7 2 7 9" fill="none" stroke="#8a5a2c" stroke-width="3"/></svg>' }),
  rod: () => ({ name: 'the magnet on a string', art: '<svg viewBox="0 0 48 48"><path d="M24 3q8 8 0 15" fill="none" stroke="#b9822a" stroke-width="4"/><path d="M15 42V29a9 9 0 0 1 18 0v13" fill="none" stroke="#d64933" stroke-width="7"/><path d="M11 38h8v7h-8zM29 38h8v7h-8z" fill="#8a939e"/></svg>' }),
  handle: () => ({ name: 'the iron handle', art: '<svg viewBox="0 0 48 48"><path d="M8 34h18V14h14" fill="none" stroke="#59606b" stroke-width="8" stroke-linejoin="round"/><path d="M4 28h9v12H4z" fill="#8a939e"/><path d="M33 8h11v12H33z" fill="#8a5a33"/></svg>' }),
  oil: () => ({ name: 'the oil', art: '<svg viewBox="0 0 48 48"><path d="M8 22h24v18a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="#4f8a7a"/><path d="M14 22l3-9h6l3 9z" fill="#3b6a5e"/><path d="M31 28 43 11" stroke="#3b6a5e" stroke-width="4"/><path d="M42 16q5 7 0 9-5-2 0-9z" fill="#ffc247"/></svg>' }),
  shield: () => ({ name: 'the shiny shield', art: '<svg viewBox="0 0 48 48"><path d="M24 4 41 10v13c0 11-8 17-17 21C15 40 7 34 7 23V10z" fill="#c9dce8" stroke="#6f8092" stroke-width="3"/><path d="M24 10v27c-6-3-11-7-11-14v-9z" fill="#fff"/></svg>' })
};
const item = id => ITEMS[id](castle.run), carry = id => { if (!castle.run.bag.includes(id)) castle.run.bag.push(id); play('badge'); }, spend = id => { castle.run.bag = castle.run.bag.filter(k => k !== id); if (picked === id) picked = null; };
// Things that are only read, taken or opened never need an object from the bag.
const plain = t => t.hiding || /^(note|diary|barrels|barrel-|book-|letters|clock|wheel-)/.test(t.id) || t.verb === 'Take';
const goalNow = r => { const k = step(r); return k === 'shine' && castle.duel?.mode === 'follow' ? RUGS[r.rug][1][r.rugSay] : GOALS[k]; };
function castleHud() {
  const r = castle.run, D = castle.duel, g = castle.visit ? castle.hidden ? 'Shh! Stay very quiet' : castle.visit.knight ? 'He is here!' : `Hide ${HIDE[castle.id]}!` : goalNow(r), n = castle.near, use = picked && n && !plain(n), rug = D && picked === 'shield' ? D.rug : -1;
  $('goaltext').textContent = g; for (const id of ['bbuild', 'bdaily', 'bbadges', 'whistle', 'light', 'bubble', 'clues', 'lives', 'level', 'sticktip', 'helpme']) $(id).hidden = true; $('jump').classList.remove('pulse');
  const pin = castle.id === 'tower' && r.tries.moon && step(r) === 'moon' && !castle.visit; $('pins').hidden = !pin; if (pin) $('pins').replaceChildren(el('p', { textContent: STAND[r.star][r.starSay] }));
  $('boss').hidden = !D || r.stage > 2; if (D) { $('boss').className = ''; $('boss').querySelector('b').textContent = 'Sir Clank'; $('boss').querySelector('span').replaceChildren(...[0, 1, 2].map(i => el('i', { className: i < 3 - r.stage ? '' : 'gone' }))); $('boss').setAttribute('aria-label', `${3 - r.stage} of 3 tricks left`); }
  $('tally').hidden = false; $('sparks').hidden = false; const all = castle.sparks.length + r.got.filter(k => k.startsWith(castle.id) && !castle.sparks.some(s => s.k === k)).length; $('sparks').textContent = `★ ${r.got.filter(k => k.startsWith(castle.id)).length} of ${all}`;
  $('bag').hidden = !r.bag.length; $('bag').replaceChildren(...r.bag.map(id => { const i = item(id), b = el('button', { className: picked === id ? 'on' : '', innerHTML: i.art, onclick: () => pickUp(id) }); b.setAttribute('aria-label', i.name); b.setAttribute('aria-pressed', picked === id); return b; }));
  const [verb, tip] = castle.hidden ? ['', ''] : rug >= 0 ? ['Stop here', `the ${RUGS[rug][0]} rug`] : D && r.stage === 0 && picked === 'shield' ? ['', ''] : use ? ['Use', `${item(picked).name} on ${n.name}`] : n ? [n.verb, n.name] : picked ? ['Use', `${item(picked).name}: walk up to something`] : ['', ''];
  $('act').hidden = !verb; $('act').disabled = rug < 0 && !n; $('act').classList.toggle('pulse', rug >= 0 || !!n?.hiding || n?.id === 'wheel-turn'); $('act').querySelector('b').textContent = verb; $('act').querySelector('small').textContent = tip;
  $('castletools').hidden = !!castle.visit; $('cnotes').hidden = !papers(r).length; $('chint').hidden = !HINTS[step(r)]; if (mode !== 'title' && !busy && g !== bigText) { bigText = g; big(g); } badges.push(...earned()); music.play('castle');
}
// Two objects that belong together become one. Pick the first, and then tap the second.
function pickUp(id) {
  if (busy || frozen() || castle.hidden) return; play('tap'); const r = castle.run;
  if (picked && picked !== id && [picked, id].sort().join() === 'magnet,string') { spend('magnet'); spend('string'); carry('rod'); picked = 'rod'; log.add('use', { item: 'the magnet', on: 'the string', ok: true }); toast('You tie the magnet to the string. Now it can reach far down!', 4500, 'good'); return progress(); }
  if (picked && picked !== id && r.bag.length > 1) toast(`Now you hold ${ITEMS[id](r).name}.`, 1800); picked = picked === id ? null : id; hud();
}
async function enterCastle(hard) {
  endPart('left'); world.retune(); const e = st().escape?.known ? st().escape : null, on = !!e; if (e?.done.free) return walk('main-0', e.hard, null, 'castle');
  const r = on ? e : visit(hard); r.on = true; st().escape = r; st().run = null; S.save(); controls.reset(); mode = 'castle'; const news = !r.seen.includes('intro');
  if (news) { busy = true; await page('crow', PAGES, 'Go to the castle'); close(); }
  await fade(() => { leave(); castle = new Castle(world, r); castle.bell = hasBell(); castle.onNear = hud; castle.onSpark = () => { S.save(); hud(); }; document.body.classList.add('castle'); world.setNight(.55, true); world.look = null; castle.enter(r.room, player); if (r.done.front) duel(); });
  if (!castle) { busy = false; bigText = ''; return hud(); }
  hello.clear(); $('toast').hidden = true; log.add('start', { ...spot(), at: '', id: r.room, lives: 0, on }); if (news) { play('slam'); world.shake = 1; await talk(TALK.castle); r.seen.push('intro'); busy = false; }
  part0(); S.save(); bigText = ''; hud();
}
const part0 = () => startPart({ id: step(castle.run) });
// Something changed for the better: a new step begins, and Moss waits again before he offers a hint. noisy: Sir Clank heard it.
function progress(noisy) { castle.idle = 0; $('chint').classList.remove('pulse'); part0(); if (noisy) castle.soon = 5; S.save(); hud(); }
function castleMove(dt) {
  const r = castle.run, V = castle.visit; if (part) part.secs += dt; if (castle.hidden) { player.moving = false; world.mossTo = null; } else { player.float = player.boots = false; if (player.step(dt, controls.read(), world.yaw, solids)) play('jump'); }
  if (!st().seen.includes('moved') && player.moving) st().seen.push('moved');
  const m = world.people.moss.g.position; if (!castle.hidden) world.mossTo = Math.hypot(player.x - m.x, player.z - m.z) > 2 ? [player.x, player.z] : null;
  const to = castle.update(dt, player); if (to && !castle.duel) return go(to);
  if (castle.duel) return duelMove(dt);
  if (V) { const was = V.update(dt, player); if (was) return knightSays(was); return; }
  // On the hard trail he also walks around when nothing made a noise.
  if (castle.soon > 0) { castle.soon -= dt; if (castle.soon <= 0) return visitor(); } else if (r.hard && r.done.passage && !r.done.moon) { castle.stroll = (castle.stroll ?? 75) - dt; if (castle.stroll < 0) { castle.stroll = 75; return visitor(); } }
  if (castle.idle > 90 && !$('chint').classList.contains('pulse')) { $('chint').classList.add('pulse'); toast('Moss has an idea. Tap Hint if you want some help.', 6000); }
}
async function visitor() {
  if (!castle.call(castle.run.hard ? 7 : 10)) return; picked = null; const here = castle; if (!castle.run.seen.includes('visit')) { castle.run.seen.push('visit'); S.save(); busy = true; controls.reset(); play('clank'); await talk(TALK.visit); busy = false; if (castle !== here) return; } bigText = ''; hud();
}
async function knightSays(what) {
  const r = castle.run; if (what === 'in') return hud(); if (what === 'talk') return toast(`Sir Clank: "${LONELY[castle.id]}"`, 5200);
  if (what === 'gone') { castle.dismiss(); bigText = ''; toast('He is gone. That was close!', 3000, 'good'); log.add('hide', { ok: true }); S.save(); return hud(); }
  busy = true; controls.reset(); r.found++; log.add('hide', { ok: false }); play('no'); await talk(TALK.caught); if (!castle) return; await fade(() => { castle.dismiss(); castle.enter('hall', player); player.put(castle.X - 1, 0, 3); }); busy = false; S.save(); toast('Your bag is safe. Use the map to go back.', 5000); bigText = ''; hud();
}
async function go(to) { if (busy || !castle) return; busy = true; const from = castle.id; controls.reset(); if (castle.visit) log.add('hide', { ok: true }); log.add('room', { to: ROOMS[to].name }); await fade(() => castle.enter(to, player, from)); busy = false; S.save(); hud(); }
// The pages in the castle change with every visit, so they are made when somebody reads them.
async function readPaper(id, p, ask, next) { const r = castle.run; busy = true; controls.reset(); PAGES['castle-' + id] = p; await page('castle-' + id, PAGES, r.done[id] ? 'Got it' : next); st().read = st().read.filter(k => k !== 'castle-' + id); const news = !r.done[id]; if (news && ask) await P.quiz(p.title, ask, { end: 'Keep searching!' }); close(); busy = false; if (!castle) return false; if (news) { r.done[id] = true; progress(); } return news; }
// The yellow button: look at the thing close by, take it, or use what was picked from the bag.
async function act(t = castle?.near) {
  if (!castle || busy || frozen() || castle.hidden) return; const r = castle.run, D = castle.duel; if (D && picked === 'shield' && D.rug >= 0) return onRug(D.rug); if (!t) return;
  castle.idle = Math.min(castle.idle, 60); if (picked && !plain(t)) return use(picked, t); play('tap'); if (!r.seen.includes(t.id)) r.seen.push(t.id); player.turn = Math.atan2(t.x - player.x, t.z - player.z); const id = t.id, [kind, n] = id.split('-');
  if (t.hiding) { castle.hidden = t; player.put(t.x, 0, t.z); player.turn = -1.2; world.people.moss.g.position.set(t.x + .9, 0, t.z + .5); controls.reset(); play('bump'); return hud(); }
  if (id === 'note') return readPaper('note', cook(r), ASK.cook, 'Think about it'); if (id === 'diary') return readPaper('diary', diary(r), ASK.diary, 'Think about it'); if (id === 'barrels') return readPaper('barrels', barrels(r), null, 'Got it'); if (id === 'letters') return readPaper('letters', letters(r), ASK.letters, 'Think about it');
  if (id === 'jug') { carry('jug'); for (const m of castle.jugAt) m.visible = false; castle.drop('jug'); toast('The jug is in your bag. To use something, tap it in the bag first.', 6000, 'good'); return progress(); }
  if (id === 'magnet') { carry('magnet'); r.done.magnet = true; for (const m of castle.magnetAt) m.visible = false; castle.drop('magnet'); toast('You take the magnet. Iron things stick to it.', 4500, 'good'); return progress(); }
  if (kind === 'book') return book(+n, t); if (kind === 'barrel' && n) return barrel(+n);
  if (id === 'pump' && !r.done.pump) return pump(); if (id === 'chest' && !r.done.chest) return chest(); if (id === 'clock') return clock(); if (id === 'wheel-turn') return turnWheel();
  const line = kind === 'ice' ? 'ice' : id === 'drain' ? r.done.fish ? 'drainempty' : r.done.pump ? 'drain' : 'drainwet' : id === 'cage' && r.done.moon ? 'cagelit' : id === 'pump' ? 'pumped' : id === 'chest' ? 'chestopen' : /^star|^pour/.test(id) ? kind : id; toast(LOOKS[line] || NOPE.other, 6500); S.save(); hud();
}
async function book(k, t) {
  const r = castle.run, [name, , why] = BOOKS[r.book].books[k]; if (!r.done.diary) return toast(`A book about ${name}. The shelf looks strange, but you don't know why yet.`, 5000);
  log.add('use', { item: `the book about ${name}`, on: 'the shelf', ok: !k }); if (k) { play('no'); toast(`Nothing happens. ${why}`, 6000, 'bad'); return miss('book', ASK.diary); }
  r.done.passage = true; busy = true; controls.reset(); play('unlock'); world.shake = 1.4; world.burst(castle.X + 4, 1, -4, [0x8a5a33, 0xffc247, 0xffffff], 26); await wait(900); if (!castle) return; await fade(() => castle.enter('library', player, 'cellar')); await talk(TALK.secret); busy = false; progress();
}
async function barrel(i) {
  const r = castle.run, ok = i === barrelOf(r); if (!r.done.barrels) return toast('Six barrels! Read the note on the wall first.', 4000); log.add('use', { item: `barrel ${i + 1}`, on: 'the note', ok });
  if (!ok) { play('no'); toast(i === r.barrel[0] ? 'Only old potatoes. This is where the note starts.' : 'Only old potatoes in this one. Read the note again and count slowly.', 5000, 'bad'); return miss('barrel', []); }
  r.done.string = true; carry('string'); for (let k = 0; k < 6; k++) castle.drop('barrel-' + k); toast('You found a long string!', 4000, 'good'); progress(true);
}
// A sum that is typed, so there is nothing to guess from. A mistake is explained, and then the numbers change.
async function typed(skill, make, again, verb) {
  busy = true; controls.reset(); let tip = ''; for (;;) {
    const q = make(), got = await B.count(q.title, q.text, q.ask, tip, [verb, 'number']), ok = got === q.right; S.note(skill, ok ? 'done' : 'wrong', { ask: q.sum, right: q.right, said: got, why: q.title }); if (ok) break; play('no'); tip = `${q.why} Now the numbers are new.`; again(); S.save();
  } play('good'); close(); busy = false; S.save(); return !!castle;
}
const fresh = (r, k) => { const old = JSON.stringify(r[k]); do r[k] = FRESH[k](r.hard); while (JSON.stringify(r[k]) === old); };
async function pump() {
  const r = castle.run; if (!await typed('divide', () => { const { each, n } = r.pump; return { title: 'The old pump', text: `There are ${each * n} buckets of water in the drain. Every push takes ${each} buckets away.`, ask: 'How many pushes do you need?', right: n, sum: `${each * n} ÷ ${each}`, why: `${each} × ${n} = ${each * n}, so it was ${n} pushes.` }; }, () => fresh(r, 'pump'), 'Push the pump')) return;
  r.done.pump = true; busy = true; for (let i = 0; i < 4; i++) { play('water'); castle.lever.rotation.z = i % 2 ? .35 : -.35; await wait(240); if (!castle) return; } castle.water.visible = false; castle.things.find(t => t.id === 'pump').verb = 'Look'; busy = false; toast('The water is gone! Something shiny is at the bottom of the drain.', 5000, 'good'); progress();
}
async function chest() {
  const r = castle.run; if (!await typed('table', () => { const { rows, wide, more } = r.shields; return { title: 'A lock with a number', text: `"My number is on the wall. There are ${rows} rows of shields, with ${wide} shields in every row.${more ? ` Then add ${more}.` : ''}"`, ask: 'What is the number?', right: rows * wide + more, sum: `${rows} × ${wide}${more ? ` + ${more}` : ''}`, why: `${rows} × ${wide} = ${rows * wide}${more ? `, and ${rows * wide} + ${more} = ${rows * wide + more}` : ''}.` }; }, () => { fresh(r, 'shields'); castle.wallShields(); }, 'Open the lock')) return;
  r.done.chest = true; play('unlock'); castle.lid.position.y += .5; castle.lid.position.z -= .5; castle.lid.rotation.x = -1.1; castle.things.find(t => t.id === 'chest').verb = 'Look'; carry('oil'); toast('Inside the chest is a can of oil. Oil makes stiff metal move again.', 6000, 'good'); progress(true);
}
async function clock() {
  const r = castle.run; if (!r.done.letters) return toast('The clock has stopped at 7. When does dinner start? Look around for a clue.', 5500); const more = r.hard ? 10 : 0;
  if (!await typed('pattern', () => { const at = (r.mins + more) / 5; return { title: 'The big clock', text: `Dinner starts at ${r.mins} minutes past 7.${more ? ' Set the clock to 10 minutes after that.' : ''}`, ask: 'Which number should the long hand point to?', right: at, sum: `${r.mins + more} ÷ 5`, why: `Count in 5s around the clock. ${at} × 5 = ${r.mins + more}, so the long hand points to ${at}.` }; }, () => { fresh(r, 'mins'); if (more) while (r.mins > 45) fresh(r, 'mins'); }, 'Set the clock')) return;
  r.done.clock = true; castle.drop('clock'); castle.setClock(r.mins + more); busy = true; controls.reset(); play('chimes'); world.shake = .5; await wait(1200); if (!castle) return; await fade(() => { const { x, z } = player; castle.enter('tower', player); player.put(x, 0, z); }); PAGES['castle-moon'] = moonNote(r); await page('castle-moon', PAGES, 'Got it'); st().read = st().read.filter(k => k !== 'castle-moon'); close(); busy = false; progress(true);
}
async function use(id, t) {
  const r = castle.run, thing = t.id.startsWith('ice') ? 'ice' : t.id.replace(/-\d$/, ''), key = `${id === 'jug' ? r.jug : id}>${thing}`; player.turn = Math.atan2(t.x - player.x, t.z - player.z); if (!r.seen.includes(t.id)) r.seen.push(t.id);
  const done = ok => log.add('use', { item: item(id).name, on: t.name, ok });
  if (thing === 'pour') { if (id === 'jug') return pour(+t.id.at(-1)); return toast('This will not help now. What makes a floor slippery?', 4000); }
  if (id === 'jug' && t.id === 'tap') { r.jug = 'cold'; play('water'); toast('The jug is full of cold water.', 3500); done(true); S.save(); return hud(); }
  if (id === 'jug' && t.id === 'pot') { if (r.jug === 'warm') return toast('The jug is already full of warm water.', 3500); if (!r.done.cups && !await cups()) return; r.jug = 'warm'; play('water'); toast('The jug is full of warm water!', 3500, 'good'); done(true); return progress(); }
  if (key === 'warm>ice') {
    const where = t.id.slice(4), right = where === r.bucket; castle.melt(where); r.done[t.id] = true; r.jug = 'empty'; play('sizzle'); done(right);
    if (!right) { toast(EMPTY[where], 6000, 'bad'); S.save(); hud(); return miss('ice', ASK.cook); }
    picked = null; carry('bronze'); toast('The ice melts, and there is the key! It is made of bronze.', 5000, 'good'); progress(); busy = true; await wait(1700); if (!castle) return; play('clank'); world.shake = 1; await wait(1500); await talk(TALK.clank); busy = false; return hud();
  }
  if (key === 'bronze>library') { done(true); spend('bronze'); r.done.library = true; play('unlock'); toast('Click! The library door opens.', 3500, 'good'); return rebuild('library'); }
  if (key === 'rod>drain') { if (!r.done.pump) return toast('The drain is full of water. You can\'t see what is down there.', 4500); done(true); spend('rod'); r.done.fish = true; if (castle.shine) castle.shine.visible = false; carry('handle'); toast('Clink! You pull up an iron handle. Its end is square.', 5000, 'good'); return progress(true); }
  if (key === 'oil>glove') { done(true); picked = null; r.done.shield = true; for (const m of castle.shieldAt) m.visible = false; castle.drop('glove'); play('unlock'); carry('shield'); toast('Squeak! The metal hand opens. You take the shiny shield.', 5000, 'good'); return progress(); }
  if (key === 'handle>gate') { done(true); picked = null; r.done.gate = true; play('unlock'); world.shake = .8; toast('You turn the wheel, and the gate goes up. You keep the handle.', 5000, 'good'); return rebuild('tower'); }
  if (key === 'shield>star') return moonlight(+t.id.at(-1), done);
  if (key === 'shield>cage' && r.done.clock && !r.done.moon) return toast('The light must come from one of the stars on the floor.', 4500);
  if (key === 'gold>front') { done(true); spend('gold'); play('unlock'); busy = true; await wait(900); if (!castle) return; play('clank'); world.shake = 1.4; await wait(900); if (!castle) return; r.done.front = true; r.stage = 0; await fade(() => { castle.enter('hall', player); player.put(castle.X, 0, -1.95); player.turn = Math.PI; duel(); }); await talk(TALK.duel); busy = false; toast('Tap the shiny shield in your bag to hold it up.', 7000); return progress(); }
  if (key === 'handle>wheel') return wheel(); if (key === 'oil>clank') return friend();
  done(false); play('no'); toast(NOPE[key] || NOPE[`${id}>${thing}`] || NOPE.other, 5000); hud();
}
// The room changes: the same room is built again, with the player in the same place.
async function rebuild() { busy = true; controls.reset(); S.save(); await wait(700); if (!castle) return; const { x, z, turn } = player; await fade(() => { castle.enter(castle.id, player); player.put(x, 0, z); player.turn = turn; }); busy = false; progress(); }
// After a wrong star the clue is shown again, and then it stays on the screen.
const showMoon = async () => { PAGES['castle-moon'] = moonNote(castle.run); await page('castle-moon', PAGES, 'Try again'); st().read = st().read.filter(k => k !== 'castle-moon'); close(); };
// The shield sends the moonlight across the room. Only one star sends it to the cage.
async function moonlight(i, done) {
  const r = castle.run, ok = i === r.star, a = castle.things.find(t => t.id === 'star-' + i); player.put(a.x, 0, a.z); const to = ok ? [castle.X + 4.7, -3.6] : [castle.X + [-6.5, 1, -1][i], [-4.8, -4.8, -4.8][i]]; player.turn = Math.atan2(to[0] - a.x, to[1] - a.z); const L = Math.hypot(to[0] - a.x, to[1] - a.z), ray = castle.box((a.x + to[0]) / 2 - castle.X, 1.15, (a.z + to[1]) / 2, .16, .12, L, 0xfff6c8, { glow: true }); ray.rotation.y = player.turn;
  done(ok); busy = true; controls.reset(); play('glint'); await wait(1300); if (!castle) return; castle.group.remove(ray); busy = false;
  if (!ok) { play('no'); toast('The light only hits the wall. This is the wrong star.', 5000, 'bad'); await miss('moon', []); if (!castle) return; busy = true; controls.reset(); await wait(1800); if (!castle) return; await showMoon(); busy = false; return hud(); }
  r.done.moon = true; for (let k = 0; k < 3; k++) castle.drop('star-' + k); for (const m of castle.keyAt) m.visible = false; castle.drop('cage'); picked = null; world.burst(to[0], 1.4, to[1], [0xffc247, 0xfff3a0, 0xffffff], 30); carry('gold'); toast('The cage opens, and you take the gold key!', 5000, 'good'); progress();
}
// Two wrong ideas in one place: a question about the clue comes first, so trying everything is not the quick way.
async function miss(k, ask) {
  const r = castle.run, n = r.tries[k] = (r.tries[k] || 0) + 1; S.save(); if (n % 2) return; busy = true; controls.reset(); await wait(2600); if (!castle) return; await P.quiz('Stop and think', [...ask, 'read', ...(ask.length ? [] : ['maths'])], { end: 'Try again' }); busy = false; hud();
}
// How much warm water does the ice need?
async function cups() {
  const r = castle.run; if (!await typed('double', () => ({ title: 'The cook\'s card', text: `A small bucket of ice needs ${r.cups} cups of warm water. A big bucket needs 2 times as many.`, ask: 'How many cups does your big bucket need?', right: r.cups * 2, sum: `2 × ${r.cups}`, why: `2 × ${r.cups} = ${r.cups * 2}.` }), () => { let next; do next = 3 + Math.floor(Math.random() * 7); while (next === r.cups); r.cups = next; }, 'Fill the jug')) return false; return r.done.cups = true;
}

// --- Sir Clank at the front door ----------------------------------------------------------------
function duel() { const r = castle.run; castle.duel = new Duel(castle, r.stage); if (r.stage === 2) lever(); if (r.stage === 3) knee(); if (!r.bag.includes('jug')) r.bag.push('jug'); }
const lever = () => castle.thing(castle.run.set ? 'wheel-turn' : 'wheel', 6.4, -4.4, 2.9, { name: 'the wheel', verb: castle.run.set ? 'Turn' : 'Look', r: 1.7 }), knee = () => castle.thing('clank', 1.6, -3, 3.6, { name: 'Sir Clank\'s knees', r: 2 });
// Something went wrong. The same trick is tried again, and nothing is lost.
async function slipUp(say) { const r = castle.run; r.slips++; play('no'); busy = true; controls.reset(); toast(say, 5200, 'bad'); await wait(1500); if (!castle) return false; await fade(() => { castle.duel.begin(r.stage); if (r.stage === 0) player.put(castle.X, 0, -1.95); }); busy = false; picked = null; S.save(); hud(); return true; }
async function nextTrick(lines) { const r = castle.run; r.stage++; picked = null; busy = true; controls.reset(); S.save(); log.add('stage', { n: r.stage, lives: 3, who: 'Sir Clank' }); await wait(500); if (!castle) return; await fade(() => { castle.duel.begin(r.stage); if (r.stage === 1) player.put(castle.X + .8, 0, 2.9); if (r.stage === 2) { player.put(castle.X + 5.2, 0, -3); lever(); } if (r.stage === 3) knee(); }); await talk(lines); busy = false; progress(); }
async function duelMove(dt) {
  const D = castle.duel, was = D.rug, what = D.update(dt, player, picked === 'shield'); if (D.rug !== was) hud(); if (!what) return;
  if (what === 'follow') { play('glint'); bigText = ''; return hud(); } if (what === 'far') return toast('You are too far away. He can\'t see the light. Go back to him!', 3500); if (what === 'lost') return toast('Hold up the shiny shield. Tap it in your bag.', 3500);
  if (what === 'caught') return D.stage ? slipUp('He reached the wheel first. Turn it when he is inside the yellow circle!') : slipUp('Bump! You walked into Sir Clank. Keep the light between you and him.');
  if (what === 'slid') { busy = true; await wait(1300); busy = false; if (castle) nextTrick(TALK.duel3); }
  if (what === 'lifted') { castle.drop('wheel-turn'); busy = true; await wait(600); if (!castle) return; await talk(TALK.caughtup.slice(0, 2)); await P.quiz('A lonely knight', ASK.lonely, { end: 'Let him down' }); close(); busy = false; if (castle) nextTrick(TALK.caughtup.slice(2)); }
}
async function onRug(i) {
  const r = castle.run, ok = i === r.rug; log.add('use', { item: 'the shiny shield', on: `the ${RUGS[i][0]} rug`, ok }); if (ok) { play('good'); toast('Yes! He stops to look at the shiny light, far away from the door.', 4000, 'good'); return nextTrick(TALK.duel2); }
  r.rugSay = 1 - r.rugSay; await slipUp(`This is the ${RUGS[i][0]} rug. That was the wrong one, so he walks back to the door.`); bigText = ''; hud();
}
async function pour(i) {
  const D = castle.duel, r = castle.run; log.add('use', { item: 'the jug', on: i ? 'a rug' : 'the stone floor', ok: !i }); play('water'); if (i) return slipUp(i === 1 ? 'The rug drinks up all the water. It is not slippery at all. Moss fills your jug again.' : 'This rug is far away from Sir Clank, and it drinks up the water. Moss fills your jug again.');
  for (let k = 0; k < 3; k++) castle.drop('pour-' + k); picked = null; r.jug = 'empty'; controls.reset(); D.slip(); player.put(castle.X + 1.2, 0, 2.9); toast('He is running! The floor is wet...', 2500); hud();
}
// The handle goes on the wheel. Then it is all about the right moment.
async function wheel() {
  const r = castle.run; if (!await typed('divide', () => { const { each, n } = r.turns; return { title: 'The magnet under the roof', text: `The magnet must come down ${each * n} steps. Every turn of the wheel lets it down ${each} steps.`, ask: 'How many turns do you need?', right: n, sum: `${each * n} ÷ ${each}`, why: `${each} × ${n} = ${each * n}, so it was ${n} turns.` }; }, () => { r.turns = { each: [2, 3, 4, 5][Math.floor(Math.random() * 4)], n: 3 + Math.floor(Math.random() * 6) }; }, 'Turn the wheel')) return;
  spend('handle'); r.set = true; castle.drop('wheel'); lever(); progress(); busy = true; await talk([['Moss', 'Wait here at the wheel. He hears us, so he will come. Tap Turn when he is inside the yellow circle!']]); busy = false; castle?.duel.hunt(); hud();
}
function turnWheel() { const D = castle.duel; if (D.mode === 'lost') { D.hunt(); return toast('CLANG! He heard the wheel. Here he comes!', 3000); } const ok = D.turn(); if (ok === null) return; play(ok ? 'unlock' : 'clank'); if (ok) { world.shake = 1; world.burst(player.x - 4, 2, -3, [0xffc247, 0xffffff], 24); toast('Clonk! The magnet lifts him up!', 3000, 'good'); } else toast('Only a spoon flies up. Wait until he is inside the yellow circle.', 2600); hud(); }
async function friend() {
  const r = castle.run; spend('oil'); castle.drop('clank'); play('water'); busy = true; controls.reset(); world.burst(castle.X + 1.6, 1, -3, [0xffc247, 0xff7a90], 20); await wait(600); if (!castle) return; await talk(TALK.oiled); await talk(TALK.horse); if (!castle) return;
  r.done.free = true; r.on = false; endPart(); if (!r.slips) bump('trick'); if (!Object.keys(r.hints).length) bump('nohint'); if (!r.found) bump('unseen');
  const n = 1 + (r.got.length >= 12) + (r.got.length >= 18), k = bestKey('castle', r.hard), old = st().best[k] || 0, gain = old ? Math.max(0, n - old) * REWARD : 5 + n * REWARD; st().best[k] = Math.max(n, old); st().blocks += gain; log.add('route', { id: k, stars: n }); S.save(); play('badge');
  await new Promise(go => open(el('h2', { textContent: 'You escaped the castle!' }), el('div', { className: 'stars', innerHTML: [1, 2, 3].map(i => star(n >= i)).join('') }), el('p', { textContent: `You found ${r.got.length} of 18 sparks. ${n > 2 ? 'That is every star!' : `Find ${n > 1 ? 18 : 12} sparks to win another star.`}` }), gain ? el('p', { textContent: `You earned ${gain} building blocks.` }) : null, el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Ride home', onclick: () => { play('tap'); go(); } }))));
  close(); busy = false; await walk('main-0', r.hard, null, 'castle');
}
// A hidden chest from the castle. Its riddle is asked until it is right.
async function riddle(o, n) {
  if (busy) return o.again(); busy = true; controls.reset(); trail.safe = 99; const here = trail; play('glint'); await P.quiz('A chest from the castle', [RIDDLES[n]], { end: 'Open the chest!' }); if (trail !== here) return; o.open(); if (!st().chests.includes(n)) st().chests.push(n); busy = false; trail.safe = 2; play('badge'); world.burst(o.x, o.top + 1, -o.f, [0xffc247, 0xfff3a0, 0xffffff], 30); log.add('chest', { n }); S.save(); toast(`You found a new block: ${CHEST[n - 1]}! Use it when you build at camp. Chests: ${st().chests.length} of 8.`, 6000, 'good'); hud();
}
$('act').onclick = () => act(); $('chint').onclick = hint; $('cnotes').onclick = () => { if (busy || frozen()) return; play('tap'); sheet('Notes from the castle', ...papers(castle.run).flatMap(p => [el('h3', { textContent: p.title }), storyText(p)])); };
// A tap on something in the room does the same as the yellow button, when the player is close enough.
function castleTap(x, y) { if (busy || frozen() || castle.hidden) return; const t = castle.tapped(x, y); if (!t) return; if (Math.hypot(player.x - t.x, player.z - t.z) < t.r) act(t); else toast('Walk closer to reach it.', 2000); }
// Each hint says a little more. On the hard trail there is only the first one.
async function hint() {
  if (busy || frozen()) return; play('tap'); const r = castle.run, k = step(r), l = HINTS[k]?.(r); if (!l) return; const n = Math.min(r.hard ? 1 : 3, (r.hints[k] || 0) + 1); r.hints[k] = n; castle.idle = 0; $('chint').classList.remove('pulse'); log.add('hint', { ...spot(), n }); S.save(); controls.reset();
  busy = true; await talk([['Moss', l[n - 1]]]); busy = false; hud();
}
// The map also takes the player to any room that was found before.
function castleMap() {
  const r = castle.run, todo = todos(r).map(k => WHERE[k]), stay = castle.visit || castle.duel;
  sheet('Castle map', el('p', { textContent: stay ? 'You can\'t leave this room now.' : 'These are the rooms you have found. Tap one to go there.' }), el('div', { className: 'rooms' }, ...Object.entries(ROOMS).map(([id, R]) => { const known = r.known.includes(id), here = id === castle.id; return el('button', { className: `${here ? 'now' : ''}${known ? '' : ' dim'}`, disabled: !known || here || !!stay, onclick: () => { if (busy) return; play('tap'); shut(); go(id); } }, el('b', { textContent: known ? R.name : '?' }), known ? el('span', { className: todo.includes(id) ? 'todo' : '', textContent: todo.includes(id) ? 'Something to do here' : here ? 'You are here' : 'Nothing new' }) : null); })),
    el('div', { className: 'row' }, el('span', { textContent: 'You can leave and come back. Your bag stays as it is.' }), el('button', { textContent: 'Go to camp', onclick: goCamp })));
}
const castleCard = () => { const hard = map.hard && st().gear.includes('rope'), e = st().escape, b = st().best[bestKey('castle', hard)] || 0; return el('div', { className: 'route' }, el('h3', { textContent: 'Chapter 9: Escape the Castle' }), el('div', { className: 'paths' }, el('div', {}, el('b', { textContent: b || st().castle ? 'Six rooms' : 'Not found yet' }), el('div', { className: 'stars small', innerHTML: [1, 2, 3].map(k => star(b >= k)).join('') }))), el('div', { className: 'row' }, el('span', { textContent: st().castle && !e ? 'The clues are different every time.' : 'A crow dropped an old letter at camp.' }), el('button', { className: 'main', textContent: e?.done.free ? 'Ride home' : e ? 'Back to the castle' : 'Go to the castle', onclick: () => { if (busy) return; shut(); enterCastle(hard); } }))); };

// --- free building ---------------------------------------------------------------
let removing = false;
function build() {
  if (busy || mode !== 'camp') return; mode = 'build'; world.building = true; document.body.classList.add('building'); $('hud').hidden = $('pad').hidden = true; $('buildbar').hidden = false; removing = false; if (!blocks().some(([i]) => i === pickBlock)) pickBlock = 0; paint(); world.inset = [0, $('buildbar').offsetHeight * .8];
  toast('Tap the sandy square to place blocks. Drag to look around.');
}
function paint() {
  $('palette').replaceChildren(...blocks().map(([i, name, c, , shape]) => { const b = el('button', { className: !removing && i === pickBlock ? 'on' : '', onclick: () => { pickBlock = i; removing = false; play('tap'); paint(); } }); b.style.background = '#' + c.toString(16).padStart(6, '0'); b.setAttribute('aria-label', name + ' block'); if (shape) b.innerHTML = SHAPE[shape]; return b; }));
  $('bremove').classList.toggle('on', removing); $('bdone').textContent = `Done (${st().blocks} left)`;
}
function buildTap(px, py) {
  const t = world.tapPlot(px, py), s = st(); if (!t) return;
  if (removing) { if (!t.hit) return; s.placed = s.placed.filter(b => b !== t.hit); s.blocks++; }
  else { const [x, y, z] = t.at; if (x < 0 || z < 0 || y < 0 || x >= PLOT.n || z >= PLOT.n || y >= PLOT.top) return;
    if (s.placed.some(b => b[0] === x && b[1] === y && b[2] === z)) return; // Something is there already, such as behind a thin flag.
    if (!s.blocks) return toast('You have used all your blocks. Take some away, or solve more puzzles to earn more.'); s.placed.push([x, y, z, pickBlock]); s.blocks--; }
  play('place'); S.save(); world.drawPlot(s.placed); paint();
}
$('bremove').onclick = () => { removing = !removing; play('tap'); paint(); };
$('bdone').onclick = () => { mode = 'camp'; world.building = false; world.inset = [0, 0]; document.body.classList.remove('building'); $('buildbar').hidden = true; $('hud').hidden = $('pad').hidden = false; $('toast').hidden = true; if (world.placed.some(([x, , z]) => Math.abs(x + PLOT.x - player.x) < .8 && Math.abs(z + PLOT.z - player.z) < .8)) player.put(20, 0, 14); hud(); };

// --- title and hero maker -----------------------------------------------------------
const COL = { shirt: [0x3f7fc4, 0xd64933, 0x3f8a5a, 0xe08a2c, 0x7a68b8], hat: [0x1c5a4e, 0xd9480f, 0x27406b, 0xffc247, null], skin: [0xf3cfa8, 0xe0ac7e, 0xb9805a, 0x7d5034], hair: [0x1f1a17, 0x5a3a24, 0xb5792f, 0xb4482a] };
const DRESSED = () => ({ shirt: COL.shirt[0], hat: COL.hat[0], skin: COL.skin[1], hair: COL.hair[0] }); // A new scout's clothes.
const css = c => c === null ? 'linear-gradient(135deg,#fff 46%,#d9480f 46% 54%,#fff 54%)' : '#' + c.toString(16).padStart(6, '0');
function title() {
  mode = 'title'; world.title = true; world.vista = false; $('title').hidden = false; $('hud').hidden = $('pad').hidden = $('big').hidden = true; $('title').querySelector('h1+p').hidden = false; $('title').querySelector('h1+p').textContent = st().castle ? 'Chapter 10: Runaway Train' : st().desert ? 'Chapter 9: Escape the Castle' : st().sea ? 'Chapter 8: The Whispering Desert' : st().sky ? 'Chapter 7: The Deep Blue Bay' : st().snow ? 'Chapter 6: The Sky Islands' : st().marsh ? 'Chapter 5: The Snowy Mountain' : st().fire ? 'Chapter 4: The Misty Marsh' : st().caves ? 'Chapter 3: The Fire Fields' : st().done ? 'Chapter 2: The Crystal Caves' : 'Chapter 1: The Dark Beacon'; hud();
  const has = !!st().hero, b = (t, f, m) => el('button', { className: m ? 'main' : '', textContent: t, onclick: () => { play('tap'); f(); } });
  $('titlebuttons').replaceChildren(...(has ? [b(st().run || st().done ? 'Keep playing' : 'Start', start, true), b('Defend the Camp: a new game', raccoons), b('Survival Island', island), st().done ? b('Daily Trail', dailySheet) : null, b('Change my scout', maker), b('Start again', sure), b('For grown-ups', grownups)].filter(Boolean) : [b('Make your scout', maker, true), b('For grown-ups', grownups)]));
}
// Survival Island is a game of its own, on its own page. This game is saved first, and stays as it is.
function island() { endPart('left'); S.save(); location.href = 'island/'; }
// Defend the Camp works the same way.
function raccoons() { endPart('left'); S.save(); location.href = 'camp/'; }
function sure() {
  $('titlebuttons').replaceChildren(el('p', { textContent: 'This clears your story and your buildings. Are you sure?' }),
    el('button', { className: 'main', textContent: 'No, keep my game', onclick: title }), el('button', { textContent: 'Yes, start again', onclick: () => { endPart('left'); S.restart(); badges.length = pickBlock = 0; map.hard = false; leave(); camp(); title(); } }));
}
function maker() {
  const h = { name: '', ...DRESSED(), ...st().hero };
  const show = () => { dress(h); world.title = !!trail; world.look = null; };
  const name = el('input', { id: 'heroname', value: h.name, maxLength: 14, placeholder: 'Type a name', autocomplete: 'off', oninput: () => h.name = name.value });
  const sw = (label, key) => { const row = el('div', { className: 'swatches' }); const draw = () => row.replaceChildren(...COL[key].map((c, i) => { const x = el('button', { type: 'button', className: h[key] === c ? 'on' : '', onclick: () => { h[key] = c; play('tap'); draw(); show(); } }); x.style.background = css(c); x.setAttribute('aria-label', c === null ? 'No ' + key : `${label} ${i + 1}`); return x; })); draw(); return el('div', {}, el('label', { textContent: label }), row); };
  $('title').querySelector('h1+p').hidden = true;
  $('titlebuttons').replaceChildren(el('label', { htmlFor: 'heroname', textContent: 'Your scout\'s name' }), name, sw('Shirt', 'shirt'), sw('Cap', 'hat'), sw('Skin', 'skin'), sw('Hair', 'hair'),
    el('button', { className: 'main', textContent: 'Ready', onclick: () => { h.name = name.value.trim() || 'Scout'; st().hero = h; S.save(); start(); } }));
  show();
}
function enter() { document.activeElement?.blur(); dress(); world.title = false; $('title').hidden = true; $('hud').hidden = $('pad').hidden = false; bigText = ''; }
function start() {
  enter();
  if (castle) { mode = 'castle'; return hud(); } if (trail) { mode = 'trail'; return hud(); }
  if (st().escape?.on) return enterCastle(st().escape.hard);
  if (st().done && !st().run) { mode = 'camp'; camp(); return hud(); }
  // The game was closed as the last life of a Daily Trail was lost, so that day is over.
  if (st().run?.day && st().run.lives < 1) { st().run = null; S.save(); mode = 'camp'; camp(); return hud(); }
  const r = st().run; if (r && !r.from) Object.assign(r, { from: 'main-0', lives: LIVES });
  walk((r?.lives > 0 ? r.id : r?.from) ?? 'main-0', r?.hard, r);
}

// --- buttons and touch ------------------------------------------------------------------
// Blocks won on the island or in Defend the Camp, while this page was still open.
const newBlocks = () => { S.again(); hud(); }; addEventListener('pageshow', e => { if (e.persisted) newBlocks(); }); addEventListener('storage', e => { if (e.key === 'ember-trail-1') newBlocks(); });
addEventListener('pointerdown', wakeSound, true); addEventListener('pointerup', wakeSound, true); addEventListener('keydown', wakeSound, true);
const controls = new Controls({ zone: $('zone'), base: $('base'), knob: $('knob'), jump: $('jump'), view: $('view'), onLook: d => { if (world.desk) return; world.yaw -= d * .006; if (castle) world.yaw = Math.max(-.6, Math.min(.6, world.yaw)); else if (trail) { const a = trail.facing || 0, m = trail.on === 'glow' ? .35 : .9; world.yaw = Math.max(a - m, Math.min(a + m, world.yaw)); } }, onTap: (x, y) => { hideWord(); if (castle) castleTap(x, y); else if (mode === 'build') buildTap(x, y); } });
const frozen = () => fading || !$('panel').hidden || !$('notes').hidden || busy || !(mode === 'trail' || mode === 'camp' || mode === 'castle');
controls.playing = () => !frozen();
controls.onJump = () => { if (!frozen()) player.jump(); };
$('bnotes').onclick = () => { play('tap'); notebook(); };
$('bmap').onclick = () => { play('tap'); map(); }; $('bmenu').onclick = () => { play('tap'); menu(); }; $('bdaily').onclick = () => { play('tap'); dailySheet(); }; $('bbadges').onclick = () => { play('tap'); badgeSheet(); }; $('bbuild').onclick = () => { play('tap'); build(); };
$('goal').onclick = () => { if (frozen()) return; play('tap'); if (trail?.now.sign) controls.reset(), sign(trail.now.sign).then(hud); else big($('goaltext').textContent); };
document.addEventListener('gesturestart', e => e.preventDefault());

// Everything solid near the player, wherever that is.
const solids = (x, z) => castle ? castle.boxes() : trail ? trail.near(z) : world.boxes(x, z);
function move(dt) {
  if (castle) return castleMove(dt);
  // The boots don't work where a question, a sign or a clue has to be answered, so nobody can jump over it.
  // They don't work under water either, where every jump is high and slow.
  const spot = trail?.now; player.float = !!trail?.floaty?.(player); player.boots = hasBoots() && !player.float && !(spot?.work || spot?.clue || spot?.sign && !spot.fork);
  if (player.step(dt, controls.read(), world.yaw, solids)) play('jump');
  if (trail) { if (part) part.secs += dt; if (st().run) st().run.secs = (st().run.secs || 0) + dt; trail.update(dt, player); if (!st().seen.includes('moved') && player.moving && -player.z > 4) { st().seen.push('moved'); hud(); }
    // The camera drifts back behind the player.
    const way = (trail.facing || 0) + .08; if (trail.train && Math.abs(way - world.yaw) > 1) world.yaw += (way - world.yaw) * (1 - Math.exp(-dt * 3.5)); else if (player.moving) world.yaw += (way - world.yaw) * dt * .5; if (trail.train) speedo(); return; }
  if (player.ground && player.y === 0 && !world.blocked.has(Math.round(player.x) + ',' + Math.round(player.z))) safe = [Math.round(player.x), Math.round(player.z)];
  if (player.y < -.9) { play('splash'); world.burst(player.x, -.6, player.z, 0xbfe6f5); player.put(safe[0], 1, safe[1]); toast('Splash! That creek is cold.', 2000); }
  const m = world.people.moss.g.position; world.mossTo = Math.hypot(player.x - m.x, player.z - m.z) > 2.2 ? [player.x, player.z] : null;
  if (st().castle && world.time - lastChat > 8 && Math.hypot(player.x - CLANK[0], player.z - CLANK[1]) < 1.7) { lastChat = world.time; toast(KNIGHT[Math.floor(Math.random() * KNIGHT.length)]); }
  if (world.time - lastChat > 8) for (const id of Object.keys(CHAT)) if (world.people[id] && Math.hypot(player.x - world.where(id)[0], player.z - world.where(id)[1]) < 1.5) { lastChat = world.time; world.face(id, [player.x, player.z]); toast(CHAT[id]); }
}
let last = performance.now();
let held = false;
function tick(dt) {
  // A short safe time after every panel, in case an animal wandered over while it was open.
  if (frozen()) held = true; else if (held) { held = false; if (trail) trail.calm = Math.max(trail.calm || 0, 1); }
  if (!frozen()) move(dt); else if (!trail) world.mossTo = null;
  trail?.live(dt, player, frozen()); castle?.live(dt); if (trail?.train?.rolling) { trail.train.move(dt, player); speedo(); } // The train stops by itself at the end.
  // The sum on a ride stays up until it is answered, even after a pause.
  const q = !frozen() && trail?.asking; if (q && ($('toast').hidden || $('toast').className !== 'sum')) trail.onAsk(q);
  const h = world.people.hero; if (h) { h.g.position.x = player.x; h.g.position.z = player.z; h.base = player.y; h.turn = player.turn; h.move = !frozen() && player.moving; h.jumping = !player.ground && !frozen() && !trail?.wet; h.ride = player.riding && !player.inCart && !!trail; h.g.scale.y += ((player.crouch && trail ? .62 : 1) - h.g.scale.y) * .3; h.g.visible = !(trail?.wet);
    let top = -9; for (const b of solids(player.x, player.z)) if (player.x > b.x0 - .1 && player.x < b.x1 + .1 && player.z > b.z0 - .1 && player.z < b.z1 + .1 && b.y1 <= player.y + .1 && b.y1 > top) top = b.y1;
    world.blob.visible = top > player.y - 4 && h.g.visible; world.blob.position.set(player.x, top + .04, player.z); }
  if (badges.length && !frozen() && $('prize').hidden && !trail?.wet) popBadge();
  world.step(dt);
}
const game = window.game = { world, player, controls, talkers: CHAT, paused: false, get state() { return st(); }, get busy() { return busy; }, get trail() { return trail; }, get castle() { return castle; }, enterCastle, get frozen() { return frozen(); }, get fading() { return fading; }, tick, get quiz() { return P.current; }, get site() { return B.site; }, plans: B.PLANS, caves: hard => walk('main-0', hard, null, true), fire: hard => walk('main-0', hard, null, 'fire'), marsh: hard => walk('main-0', hard, null, 'marsh'), snow: hard => walk('main-0', hard, null, 'snow'), sky: hard => walk('main-0', hard, null, 'sky'), sea: hard => walk('main-0', hard, null, 'sea'), desert: hard => walk('main-0', hard, null, 'desert'), train: hard => walk('main-0', hard, null, 'train'), get rails() { return R.current; }, walk, light, whistle, day: d => walk('main-0', true, newDay(d)), report, create: P.create, draw: P.draw, render: () => world.render() };
function loop(now) { requestAnimationFrame(loop); if (part && now - last < 1000) { part.frames++; part.ms += now - last; if (!game.paused && !frozen()) world.tune(now - last); } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!game.paused) { for (let left = dt; left > 0; left -= 1 / 60) tick(Math.min(left, 1 / 60)); game.render(); } }
dress(); camp(); title(); requestAnimationFrame(loop);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

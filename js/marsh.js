// Chapter 4: the Misty Marsh. Puzzles made of short notes, sleepy crocs, Dot's home, the flood and the boat ride.
import * as THREE from '../vendor/three.module.min.js';
import { CLUES, PICTURES, SIGNS } from './story.js';
import { note } from './save.js';
import { play } from './ui.js';
import { pick, shuffle } from './chance.js';
import { noteStones, sums } from './caves.js';
import { sinkers } from './fire.js';

const PAINT = { red: 0xd64933, blue: 0x3f7fc4, green: 0x4fae4a, yellow: 0xf5c62e }, LILY = [0x4f9a4c, 0x5bab52], WOOD = [0xa8713f, 0x9a6538], LANES = [-2, 0, 2];
const show = (m, on) => { m.visible = on; m.userData.off = !on; };

// --- pictures ------------------------------------------------------------------------------
// Each picture is drawn once, and then used on every door and lily pad.
const DRAW = {
  star: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#e09a00'; g.fill(); },
  moon: g => { g.fillStyle = '#3b4a9e'; g.beginPath(); g.arc(58, 64, 46, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(78, 54, 38, 0, 7); g.fill(); },
  leaf: g => { g.fillStyle = '#2f8f3d'; g.beginPath(); g.moveTo(64, 14); g.quadraticCurveTo(116, 58, 64, 104); g.quadraticCurveTo(12, 58, 64, 14); g.fill(); g.strokeStyle = '#14501f'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 34); g.lineTo(64, 120); for (const y of [54, 76]) { g.moveTo(44, y - 10); g.lineTo(64, y + 8); g.lineTo(84, y - 10); } g.stroke(); },
  fish: g => { g.fillStyle = '#d9480f'; g.beginPath(); g.ellipse(54, 64, 40, 26, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(84, 64); g.lineTo(118, 38); g.lineTo(118, 90); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(34, 57, 8, 0, 7); g.fill(); g.fillStyle = '#17303a'; g.beginPath(); g.arc(33, 57, 4, 0, 7); g.fill(); }
};
function picture(t, name) {
  return (t.pictures ??= {})[name] ??= (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(3, 3, 122, 122, 22); g.fill(); DRAW[name](g);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return new THREE.MeshBasicMaterial({ map, transparent: true });
  })();
}
function plate(t, x, f, y, size, flat) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), picture(t, 'star')); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(t.X + x, y, -f); return t.add(m, f); }

// --- notes that belong together ----------------------------------------------------------------
// A set of notes and the choice they lead to. After a mistake there are new notes and a new right answer, so nothing is learned by guessing.
class Clue {
  constructor(t, kind) { Object.assign(this, { t, kind, read: 0, seen: false, missed: false, free: false, done: false, wrong: '', bag: [], sinking: [] }); this.draw(); t.moving.push(this); }
  draw() {
    if (!this.bag.length) this.bag = shuffle(CLUES[this.kind]); const set = this.bag.pop();
    if (this.kind === 'order') { this.order = shuffle(PICTURES).slice(0, 3); this.notes = shuffle(set(...this.order)); } else { this.notes = set.notes; this.things = set.things; this.places = shuffle([0, 1, 2]); }
  }
  // The thing that stands at place i: left, middle or right.
  at(i) { return this.things[this.places[i]]; }
  get right() { return this.places.indexOf(0); }
  next() { this.wrong = ''; this.read = 0; this.draw(); this.dress(); }
  // The first mistake at each puzzle is free, except on the hard trail. It costs more reading instead of a life.
  miss(why) { if (this.wrong || this.done) return; this.wrong = why; this.free = !this.missed && !this.t.hard; this.missed = true; note('clues', 'wrong', { ask: this.kind, why }); }
  solve() { if (this.done || this.wrong) return; this.done = true; note('clues', 'done', { ask: this.kind, go: this.missed ? 1 : 0 }); this.t.onSolved?.(this); }
  // When the player is back on the path, and whatever sank is up again, the game talks about the mistake.
  move(dt, p) { if (!this.wrong) return; p.stun = Math.max(p.stun, .1); if (!this.t.wet && p.ground && !this.sinking.some(r => r.gone)) this.t.onWrong?.(this); }
}
const ASKS = { door: 'Which door fits both notes?', door3: 'Which door fits all 3 notes?', home: 'Which door is Dot\'s home?', boat: 'Which boat fits both notes?', order: 'Jump in the order that fits both notes' };
// One note on a rock beside the path. n: its place in the set.
function slip(t, clue, n) { t.cp('Read the note on the rock', { clue, n }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6, { quiet: true }); }
function choose(t, clue) { const c = t.cp(ASKS[clue.kind], { clue, all: true }); c.work = ['read', 'read']; clue.f = c.f; return c; }

// Three doors in a fence. Only the right one opens. Behind the others is deep mud.
function doors(t, clue) {
  choose(t, clue); t.path(8, { hw: 5, quiet: true }); t.ways.pop(); /* The way through is not always the middle. */ const f = t.f - 1.5, T = t.top, X = t.X, spots = [-3.2, 0, 3.2], sets = [];
  for (const [x, w] of [[-4.75, .9], [-1.6, 1], [1.6, 1], [4.75, .9]]) { t.solid(x, f, w, .6, T + 9, 9); t.mesh(x, f, w, 3.5, .55, T + 1.75, 0x6b4a34); }
  t.mesh(0, f, 10.4, .45, .7, T + 3.6, 0x5a3c2a);
  spots.forEach((x, i) => {
    const ref = {}, o = { ref, up: 0, slab: t.mesh(x, f, 2.2, 3.3, .3, T + 1.65, 0xffffff), pic: plate(t, x, f - .17, T + 1.75, 1.35), knob: t.mesh(x + .85, f - .2, .16, .16, .12, T + 1.2, 0x2b2a2c), lamp: [t.mesh(x, f - .45, .5, .55, .5, T + 3.05, 0xffe27a, true), t.mesh(x, f - .45, .62, .12, .62, T + 3.38, 0x2b2a2c), t.mesh(x, f - .45, .62, .1, .62, T + 2.75, 0x2b2a2c)] };
    t.solid(x, f, 2.2, .4, T + 9, 9, ref); sets.push(o);
    ref.touch = p => { if (clue.done || clue.wrong || t.wet || p.stun) return; const it = clue.at(i); if (!it.why) { t.drop(ref.box); play('check'); clue.solve(); o.up = .01; } else { clue.miss(it.why); t.splash(p, { say: 'Squelch! Deep mud.' }); } };
  });
  t.moving.push({ move: dt => { for (const o of sets) if (o.up && o.up < 1) { o.up += dt; for (const m of [o.slab, o.pic, o.knob, ...o.lamp]) { m.position.y += dt * 3.8; if (o.up >= 1) show(m, false); } } } });
  clue.dress = () => sets.forEach((o, i) => { const it = clue.at(i); o.slab.material = t.colMat(PAINT[it.c]); o.pic.material = picture(t, it.pic); for (const m of o.lamp) show(m, !!it.lamp); }); clue.dress();
  t.ways.push({ f: f - .95, top: T, lane: t.lane, get wx() { return X + spots[clue.right]; } }, { f: f + 1.2, top: T, lane: t.lane, get wx() { return X + spots[clue.right]; } }); t.path(4, { hw: 5, quiet: true });
}

// Three boats side by side. Only one gets to the other bank.
function boats(t, clue) {
  choose(t, clue); t.path(5, { hw: 5, quiet: true }); const f = t.gap(9), T = t.top, X = t.X, spots = [-3.2, 0, 3.2], sets = [];
  spots.forEach((x, i) => {
    const mid = f + 4.5, part = (dx, df, w, h, d, y, c, glow) => t.mesh(x + dx, mid + df, w, h, d, T + y, c, glow), hull = [part(0, 0, 2, .9, 8.8, -.5, 0xffffff), part(-.95, 0, .14, .3, 8.8, .1, 0xffffff), part(.95, 0, .14, .3, 8.8, .1, 0xffffff)], floor = part(0, 0, 1.7, .1, 8.7, -.05, 0xc98d4e), seats = [-2, 1.4].map(d => part(0, d, 1.7, .06, .5, .02, 0x8a5a33));
    const oars = [-1, 1].flatMap(s => { const rod = part(s * 1.05, -2.6, .1, .1, 2.6, .32, 0xf0d9a8), end = part(s * 1.05, -4, .34, .08, .8, .32, 0xf0d9a8); return [rod, end]; }), pole = () => part(.6, -3.9, .12, 1.7, .12, .85, 0x5a3c2a);
    const flag = [pole(), part(.18, -3.9, .8, .5, .06, 1.45, 0xff5a3c)], lamp = [pole(), part(.6, -3.9, .5, .55, .5, 1.85, 0xffe27a, true), part(.6, -3.9, .6, .12, .6, 2.16, 0x2b2a2c)], ref = { soft: true, parts: [...hull, floor, ...seats, ...oars, ...flag, ...lamp] };
    t.solid(x, mid, 2, 9, T, .5, ref); sets.push({ hull, oars, flag, lamp }); clue.sinking.push(ref);
    ref.land = p => { if (clue.done || clue.wrong || t.wet || ref.gone) return; const it = clue.at(i); if (!it.why) return clue.solve(); clue.miss(it.why); t.trip(p); t.sink(ref, .05, () => {}); };
  });
  clue.dress = () => sets.forEach((o, i) => { const it = clue.at(i); for (const m of o.hull) m.material = t.colMat(PAINT[it.c]); for (const k of ['oars', 'flag', 'lamp']) for (const m of o[k]) show(m, !!it[k]); }); clue.dress();
  for (const d of [1, 4.5, 8]) t.ways.push({ f: f + d, top: T, lane: t.lane, get wx() { return X + spots[clue.right]; } }); t.path(4, { hw: 5, quiet: true });
}

// Three rows of lily pads with pictures. The notes tell the order. Ropes at the end open after the last row.
function order(t, clue) {
  const cp = choose(t, clue); t.path(4, { quiet: true }); const f0 = t.gap(10), X = t.X, T = t.top, rows = [], spots = [-2.5, 0, 2.5], end = t.f + .3, wall = {};
  const ropes = [.5, 1, 1.5].map(y => t.mesh(0, end, 6, .12, .12, T + y, 0xe0c48c)); ropes.push(...[-3, 3].map(x => t.mesh(x, end, .3, 1.8, .3, T + .9, 0x7a5230))); t.solid(0, end, 14, .3, T + 9, 9, wall);
  for (let r = 0; r < 3; r++) {
    const ff = f0 + 1.8 + r * 2.8, row = { done: false, cells: [] }; rows.push(row);
    spots.forEach(x => {
      const ref = { thin: true }; t.step(x, ff, 1.9, 1.9, T, LILY, ref); ref.tag = plate(t, x, ff, T + .03, 1.45, true); row.cells.push(ref); clue.sinking.push(ref);
      ref.land = p => {
        if (clue.done || clue.wrong || t.wet || ref.gone || row.done) return; const early = rows.slice(0, r).some(o => !o.done);
        if (!early && ref.pic === clue.order[r]) { row.done = true; t.hold = { wx: X + x, f: ff, top: T }; if (r < 2) { play('place'); return; } t.drop(wall.box); for (const m of ropes) show(m, false); cp.goal = 'You did it! Go on'; clue.solve(); return; }
        clue.miss(early ? 'You jumped over a row. Every row needs one jump.' : `Jump ${r + 1} was not the ${ref.pic}. The order was ${clue.order.join(', then ')}.`); t.hold = null; t.trip(p); t.sink(ref, .05, () => {});
      };
    });
    t.ways.push({ row, f: ff, top: T, lane: t.lane, get wx() { return X + spots[row.cells.findIndex(c => c.pic === clue.order[r])]; } });
  }
  // The right pad is never more than one place away from the one before it, so every jump is possible.
  clue.dress = () => { let col = 1; rows.forEach((row, r) => { row.done = false; col = pick([0, 1, 2].filter(c => Math.abs(c - col) < 2)); const rest = shuffle(clue.order.filter(n => n !== clue.order[r])); row.cells.forEach((c, i) => { c.pic = i === col ? clue.order[r] : rest.pop(); c.tag.material = picture(t, c.pic); }); }); }; clue.dress();
}

// --- crocs -------------------------------------------------------------------------------------
// Sleepy crocs. Each one opens its eyes just before it dives, and then comes back up.
function crocs(t, spots, on = 3, off = 1.2) {
  if (t.hard) { on *= .82; off *= 1.15; } const f = t.gap(spots.length * 3 + 1), T = t.top;
  spots.forEach((x, i) => {
    const ff = f + 2 + i * 3, ref = { thin: true }, side = i % 2 ? -1 : 1, g = new THREE.Group(), box = (w, h, d, bx, y, z, c, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(bx * side, y, z); m.castShadow = !glow; g.add(m); return m; };
    box(2.5, .7, 1.9, 0, -.35, 0, 0x5d8a45); for (const z of [-.6, 0, .6]) for (const a of [-.8, 0, .8]) box(.34, .1, .3, a, .02, z, 0x47703a); box(1, .55, 1.1, 1.7, -.32, 0, 0x6a9a4e); box(.9, .3, .8, 2.5, -.42, 0, 0x6a9a4e); box(1.5, .4, .8, -1.9, -.4, 0, 0x5d8a45); for (const z of [-.3, 0, .3]) box(.12, .14, .1, 2.6, -.22, z, 0xffffff);
    const lids = [-.34, .34].map(z => box(.34, .3, .3, 1.7, .06, z, 0x47703a)), eyes = [-.34, .34].map(z => box(.36, .2, .32, 1.7, .1, z, 0xffe14a, true)); for (const m of lids) m.scale.y = .3; g.position.set(t.X + x, T, -ff); t.add(g, ff); t.solid(x, ff, 2.5, 1.9, T, .5, ref);
    // More than zero: seconds until it dives. Less than zero: seconds until it is back.
    ref.left = () => { const k = (((t.clock - i * .9) % (on + off)) + on + off) % (on + off); return k < on ? on - k : k - on - off; }; let up = true;
    ref.move = (dt, p) => { const l = ref.left(), now = l > 0, awake = l < .85; if (now !== up) { up = now; if (up) t.lift(ref.box); else { t.drop(ref.box); if (Math.abs(p.z + ff) < 9) play('splash'); } } for (const e of eyes) e.visible = awake; const y = now ? (awake ? Math.sin(t.clock * 30) * .05 : 0) : -1.3; g.position.y += (T + y - g.position.y) * (1 - Math.exp(-dt * 14)); };
    t.moving.push(ref); t.way(x, ff, T, { blink: ref }); if (i % 2) t.spark(x, ff, 1.1);
  });
}

// --- the boat home --------------------------------------------------------------------------------
// It works like the mine cart, but on open water. R: logs with one free lane. L: a log to jump. S: a sum with three banners.
function river(t, plan) {
  t.path(5, { quiet: true }); const X = t.X, T = t.top, f0 = t.f - .6, a = t.f, len = [...plan].reduce((n, k) => n + (k === 'S' ? 34 : 15), 16);
  // The water is higher here, so that the boat sits on it.
  t.top = T + 1.05; t.gap(len, { wide: true, fly: true }); t.top = T; const c = { f0, f1: t.f + .4, wx: X, T, x: 0, y: 0, vy: 0, v: 0, u: -1, f: f0, bars: [], bumps: 0, boat: true }, g = c.g = new THREE.Group();
  const part = (w, h, d, x, y, z, col, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(col) : t.colMat(col)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = !glow; g.add(m); };
  part(1.5, .3, 2.4, 0, .1, 0, PAINT.green); part(1, .3, .7, 0, .14, -1.4, PAINT.green); for (const s of [-1, 1]) part(.14, .4, 2.4, s * .75, .4, 0, PAINT.green); part(1.5, .4, .14, 0, .4, 1.2, PAINT.green); part(1.2, .08, .4, 0, .36, .7, 0x8a5a33); part(.1, 1, .1, 0, .8, -1.5, 0x5a3c2a); part(.34, .38, .34, 0, 1.4, -1.5, 0xffe27a, true); g.position.set(X, T, -f0); t.g.add(g);
  let f = a + 16; for (const k of plan) {
    if (k === 'S') { const ff = f + 26; t.mesh(0, ff + .4, 6.8, .25, .3, T + 3.9, 0x5a3c2a); for (const x of [-3.3, 3.3]) t.mesh(x, ff + .4, .3, 5, .3, T + 1.6, 0x5a3c2a); c.bars.push(sums(t, ff, ['table', 'divide'], (text, x) => t.label(text, x, ff + .2, T + 3, { flat: false, size: 1.3, wide: 1.4, bg: '#ffc247' }))); f += 34; }
    else if (k === 'L') { t.mesh(0, f, 7, .6, .6, T + .35, 0xd9480f); c.bars.push({ f, jump: true, lanes: [false, false, false] }); t.spark(0, f, 2); f += 15; }
    else { const free = pick([0, 1, 2]); LANES.forEach((x, i) => { if (i === free) return t.spark(x, f, 1.2); t.mesh(x, f, 1.6, .9, 1.1, T + .2, WOOD[i % 2]); t.mesh(x + .3, f, .35, 1, .35, T + .9, WOOD[1]); }); c.bars.push({ f, lanes: LANES.map((_, i) => i === free) }); f += 15; }
  }
  t.carts.push(c); t.way(0, f0, T, { cart: c }); t.path(4, { hw: 4, quiet: true });
}

// --- Dot's home --------------------------------------------------------------------------------
function platypus(t, x, f) {
  const g = new THREE.Group(), box = (w, h, d, bx, y, z, c) => { const m = new THREE.Mesh(t.world.cube, t.colMat(c)); m.scale.set(w, h, d); m.position.set(bx, y, z); m.castShadow = true; g.add(m); return m; };
  box(.7, .46, 1, 0, .34, 0, 0x6b4a34); box(.6, .14, .9, 0, .14, .02, 0x9a7455); box(.52, .42, .46, 0, .52, .62, 0x74523a); box(.5, .1, .5, 0, .44, 1.02, 0x3a4048); for (const s of [-1, 1]) { box(.09, .12, .03, s * .16, .62, .86, 0x15191b); for (const z of [-.3, .35]) box(.3, .08, .34, s * .36, .05, z, 0xd98a2c); } const tail = box(.56, .12, .8, 0, .28, -.85, 0x55392a);
  g.scale.setScalar(1.25); g.position.set(t.X + x, t.top, -f); g.rotation.y = .5; t.add(g, f); t.moving.push({ move: () => { tail.position.y = .28 + Math.max(0, Math.sin(t.clock * 5)) * .12; } });
}
function home(t) {
  const f = t.f + 5, T = t.top; platypus(t, -2.4, f); t.mesh(2.6, f + .6, 1.6, .12, 1, T + .8, 0x9a6538); for (const x of [2, 3.2]) t.mesh(x, f + .6, .14, .8, .8, T + .4, 0x7a5230); t.mesh(2.4, f + .4, .5, .03, .36, T + .88, 0xffffff);
  [[-4.4, 0], [-3.9, 2.4], [-1.6, 3.2], [1.4, 3.2], [4.3, 2.4], [4.4, -1]].forEach(([x, d]) => { t.mesh(x, f + d, .4, .5, .4, T + .35, 0xffe27a, true); t.mesh(x, f + d, .5, .1, .5, T + .65, 0x2b2a2c); t.mesh(x, f + d, .5, .1, .5, T + .06, 0x2b2a2c); });
  t.treasure = t.mesh(-.9, f + 2.2, .6, .6, .6, T + .6, 0xff8d24, true);
}

// --- the Misty Marsh, from start to finish ----------------------------------------------------------
export function wade(t) {
  const h = t.hard, story = (event, goal) => { t.cp(goal, { event }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6, { quiet: true }); };
  Object.assign(t, { land: 'marsh', level: 1 });
  // Level 1: the edge of the marsh.
  t.path(4); t.cp('Walk into the Misty Marsh', { event: 'marsh' }); t.path(9, { to: 3 }); t.cp('Keep hopping! The lily pads sink'); t.path(3); sinkers(t, [0, 1, -.4], LILY); t.path(4, { quiet: true });
  { const c = new Clue(t, h ? 'door3' : 'door'); slip(t, c, 0); t.cp('Jump over the old logs'); t.hurdles(2); slip(t, c, 1); if (h) slip(t, c, 2); doors(t, c); }
  t.gate('The marsh gate', ['maths']); t.path(8, { to: 0 }); story('mnote1', 'Read Nell\'s notebook');
  // Level 2: the crocs, then two ways across.
  t.level = 2; t.cp('Jump on the crocs while they sleep'); t.path(3); crocs(t, [0, 1, -.3, -1]); t.path(4, { quiet: true }); t.site('repair'); t.path(4);
  t.fork(SIGNS.marsh, [
    { id: 'reeds', tip: 'Crocs and pictures', short: 'Croc bend', col: 0x4f7a3a, goal: 'Walk to the croc bend', build: () => { const c = new Clue(t, 'order'); slip(t, c, 0); t.cp('Jump on the crocs while they sleep'); t.path(3); crocs(t, [0, 1.2, 0]); t.path(4, { quiet: true }); slip(t, c, 1); order(t, c); t.path(5); } },
    { id: 'boats', tip: 'Swinging bags and boats', short: 'Old boats', col: 0x7a5230, goal: 'Find the old boats', build: () => { const c = new Clue(t, 'boat'); slip(t, c, 0); t.cp('Walk the log. Dodge the bags!'); t.path(3); t.beam(10, h ? .8 : 1.2, [3.4, 7.2], 1.8); t.path(4, { quiet: true }); slip(t, c, 1); boats(t, c); t.path(5); } }
  ]);
  t.gate('The reed gate', ['maths', 'read']); story('mnote2', 'Read the next page');
  // Level 3: thick mist.
  t.level = 3; { const c = new Clue(t, 'door3'), from = t.cps.length; slip(t, c, 0); t.cp('Jump on the answers'); t.path(4); t.stones(h ? 8 : 5, shuffle([3, 4, 6, 7, 8, 9]).slice(0, 4), 1.7); t.path(4, { to: -2 }); slip(t, c, 1); t.cp('Ride the floating logs'); t.path(3); t.rafts(2, 1); t.path(4, { to: 0 }); slip(t, c, 2); doors(t, c); for (const q of t.cps.slice(from)) q.mist = true; }
  t.path(4, { quiet: true }); t.site('bridge'); t.path(4, { quiet: true });
  // Level 4: Dot's home, the flood and the boat.
  t.level = 4; t.gate('The village gate', ['maths', 'maths']); story('mnote3', 'Read the last page');
  { const c = new Clue(t, 'home'); slip(t, c, 0); t.cp('Jump over the old logs'); t.hurdles(1); slip(t, c, 1); t.cp('Hop across the pond'); t.path(3); t.hops([[0], [1, .2]]); t.path(3, { quiet: true }); slip(t, c, 2); doors(t, c); }
  t.cp('Go inside and say hello', { event: 'dot', rest: !h }); home(t); t.path(12, { hw: 5, quiet: true });
  t.cp('RUN! The dam is breaking!', { chase: true, event: 'flood' }); t.path(9, { to: 3, quiet: true }); t.hurdles(2); t.crumble([0, 1, 0], .7); t.path(8, { to: 0, quiet: true }); t.hops([[0], [1, .2], [-.4, .2]]); t.path(5, { quiet: true }); t.hurdles(1); t.path(3, { quiet: true });
  t.cp('Jump in Dot\'s boat!'); river(t, h ? 'RSLRSR' : 'RSLRS'); t.summit = t.f; t.cp('You are nearly home!'); t.path(6, { quiet: true }); t.end = t.f - 1; t.path(34, { hw: 6, quiet: true }); noteStones(t);
}

// Chapter 10, Runaway Train. The train is the trail: wagon after wagon, from the hay at the back to the engine at the front.
// The train stands still and the land slides past it (land.js), so running and jumping work as they do on every other trail.
// Low bridges come towards the player. The bell rings about three seconds before, and the Duck button (hold it) keeps him safe.
import * as THREE from '../vendor/three.module.min.js';
import { Animal } from './animals.js';
import { Land, boxes } from './land.js';
import { Mole } from './mole.js';
import { horse } from './ride.js';
import { play, toast } from './ui.js';

export const DECK = 2.2, PARCELS = 12, PLACE = { lake: 'lake', farm: 'farm', wood: 'wood', mountain: 'hill', town: 'town', beach: 'lake', bridge: 'wood', tunnel: 'hill' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), X = 400, HALF = 2, M = new THREE.Matrix4(), V = new THREE.Vector3(), rnd = (i, k = 0) => { const s = Math.sin(i * 91.7 + k * 217.3) * 43758.5453; return s - Math.floor(s); };
const PLANK = [0xb98250, 0xad7746], IRON = 0x59606b, GREEN = 0x3f8f5a, GOLD = 0xffc247, BAG = [0xd9b98a, 0xcfae7c], PAPER = [0xc98f58, 0xd9a468, 0xb97f4a];
// How fast the land goes past, in blocks a second, for each part of the ride.
const FAST = [15, 12.5, 9.5, 18];

// One wagon: a floor, wheels, and whatever stands on it. It can sway and it can move away from the next one, and the player goes with it.
class Wagon {
  constructor(t, a, len, { side = .5, col = PLANK, low = 0, name } = {}) {
    Object.assign(this, { t, a, b: a + len, len, name, g: new THREE.Group(), boxes: [], list: [], ref: { dx: 0, dz: 0 }, dx: 0, dz: 0, off: false }); t.g.add(this.g); this.g.position.x = X; const mid = a + len / 2, l = this.list;
    if (!low) { for (let i = 0; i < len; i += 2) l.push([0, DECK, a + i + 1, HALF * 2, .3, 2, col[i / 2 % 2]]); this.solid(0, mid, HALF * 2, len, DECK, 1); }
    l.push([0, DECK - .3, mid, 3, .5, len - .4, 0x4a4038]); for (const f of [a + 2, a + 3.6, a + len - 3.6, a + len - 2]) for (const s of [-1, 1]) l.push([s * 1.05, 1.24, f, .3, .9, 1.1, 0x2f3338], [s * 1.22, .96, f, .06, .34, .34, 0xb9c2c9]); l.push([0, 1.5, a - .9, .5, .26, 1.9, IRON]); // Wheels, and the hook to the wagon behind.
    if (side) for (const s of [-1, 1]) { l.push([s * 1.9, DECK + side, mid, .2, side, len, col[0]]); for (let i = 1; i < len; i += 3) l.push([s * 1.96, DECK + side + .04, a + i, .18, side + .1, .2, IRON]); this.solid(s * 1.9, mid, .2, len, DECK + side, side); }
  }
  solid(x, f, w, d, top, h, ref = this.ref) { const b = this.t.solid(x, f, w, d, top, h, ref); this.boxes.push(b); return b; }
  // Art that is not solid, and art that is.
  art(...l) { this.list.push(...l); return this; }
  block(x, f, w, d, top, h, col, ref) { this.list.push([x, top, f, w, h, d, col]); return this.solid(x, f, w, d, top, h, ref); }
  draw() { boxes(this.t, this.list, this.g); return this; }
  // Moves the whole wagon to this place, measured from where it was built.
  shift(dx, dz) { const mx = dx - this.dx, mz = dz - this.dz; this.ref.dx = mx; this.ref.dz = mz; this.dx = dx; this.dz = dz; if (!mx && !mz) return; for (const b of this.boxes) { b.x0 += mx; b.x1 += mx; b.z0 += mz; b.z1 += mz; } this.g.position.set(X + dx, 0, dz); }
  gone() { this.off = true; for (const b of this.boxes) this.t.drop(b); }
}

export class Train {
  constructor(t, kept = {}) {
    Object.assign(this, { t, land: new Land(t), brakes: 0, points: 0, parcels: PARCELS, line: null, wrong: 0, side: null, rows: 4, ...kept, v: 15, clock: 0, wagons: [], stations: [], zones: [], low: [], barrels: [], cows: [], still: 0, bell: 0, told: 0, wind: 0 });
    t.train = this; t.fire = {}; t.land = 'rail'; t.top = DECK; t.facing = 0; this.build(); this.restore();
  }
  // What has to be kept when the game is closed in the middle of the ride.
  get kept() { const { brakes, points, parcels, line, wrong, side, rows } = this; return { brakes, points, parcels, line, wrong, side, rows }; }

  // --- building it -------------------------------------------------------------------------
  cp(f, goal, more = {}) { const t = this.t, lane = more.lane || null, c = { id: `${lane || 'main'}-${t.cps.filter(c => c.lane === lane).length}`, f, wx: X, top: DECK, goal, lane, level: this.level, ...more }; t.cps.push(c); return c; }
  wagon(len, o = {}, gap = 2) { const w = new Wagon(this.t, this.f, len, o); this.wagons.push(w); this.f += len + gap; return w; }
  spark(x, f, y = 1, lane = null) { const t = this.t, keep = [t.top, t.lane]; t.top = DECK; t.lane = lane; t.spark(x, f, y); [t.top, t.lane] = keep; }
  zone(a, b, every, o = {}) { this.zones.push({ a, b, every, wait: 2, ...o }); }
  // A place where something has to be done. A gold light turns above it until then.
  station(w, what, n, f, x = 0) { const t = this.t, m = t.mesh(x, f, .36, .36, .36, DECK + 2.5, GOLD, true); m.userData.f = undefined; const s = { what, n, f, x, m, w, done: false }; this.stations.push(s); return s; }
  // A small gate at the front of a brake wagon. It opens when the brake works, so nobody can leave a brake behind.
  gate(w, f, say) {
    const t = this.t, arm = new THREE.Group(); arm.position.set(X - 1.8, DECK + .75, -f); t.g.add(arm); boxes(t, [0, 1, 2, 3, 4].map(i => [.36 + i * .72, .12, 0, .72, .24, .2, i % 2 ? 0xffffff : 0xd64933]), arm); w.art([-1.8, DECK + 1, f, .24, 1, .3, IRON], [1.8, DECK + 1, f, .24, 1, .3, IRON]);
    const ref = { touch: () => { if (t.time - (g.said || -9) > 3) { g.said = t.time; toast(say, 2600, 'bad'); } } }, g = { f, arm, open: 0, box: t.solid(0, f, 5, .3, DECK + 9, 9, ref), lift: now => { if (g.up) return; g.up = true; t.drop(g.box); if (now) g.open = 1; } }; return g;
  }
  // The brake: a tray for sandbags, with an empty place for every bag, and a big wheel.
  brake(w, n, f) { const t = this.t; w.art([0, DECK + .12, f, 3.9, .12, 4.2, 0x7a5230], [0, DECK + .34, f + 2.3, 3.9, .34, .3, IRON], [-1.5, DECK + 1.5, f + 2.9, .2, 1.5, .2, IRON], [-1.5, DECK + 1.7, f + 2.8, 1, .16, .16, 0xd64933], [-1.5, DECK + 2.1, f + 2.8, .16, 1, .16, 0xd64933]); const lamp = t.mesh(1.5, f + 2.8, .5, .5, .5, DECK + 1.5, 0xff4a3d, true), ok = t.mesh(1.5, f + 2.8, .54, .54, .54, DECK + 1.5, 0x6be37a, true); for (const m of [lamp, ok]) m.userData.f = undefined; ok.visible = false; w.art([1.5, DECK + 1.25, f + 2.8, .18, 1.25, .18, IRON]); return { n, f, lamp, ok }; }
  lever(w, f) { w.art([-1.3, DECK + .5, f, .8, .5, .8, IRON], [-1.3, DECK + 1.5, f, .14, 1.1, .14, 0xb9c2c9], [-1.3, DECK + 1.7, f, .3, .3, .3, 0xd64933]); }

  build() {
    const t = this.t, h = t.hard; this.f = 46; this.level = 1;
    // Level 1: catch the train, and the back wagons.
    this.cp(20, 'Ride up to the train. Steer with your thumb', { top: 0, wx: X + 6, event: 'train', far: 13 }); this.chase();
    const hay = this.hay = this.wagon(20, { side: .5 }); this.cp(48, 'Run forward! Hold Duck when the bell rings', { event: 'duck' }); const bale = (w, x, f, wide, top = .9) => { w.block(x, f, wide, 1.4, DECK + top, top, 0xe2bd55); w.art([x - wide * .28, DECK + top + .02, f, .12, top, 1.44, 0xb98a3a], [x + wide * .28, DECK + top + .02, f, .12, top, 1.44, 0xb98a3a]); };
    bale(hay, 0, 52.5, 3.6); bale(hay, -.9, 58, 1.8); bale(hay, .9, 58, 1.8); bale(hay, 0, 62.5, 3.6, .8); this.spark(0, 52.5, 1.9); this.spark(1.2, 60.5); this.zone(46, 67, h ? 5 : 6.5, { learn: true }); hay.draw();
    const cows = this.cowWagon = this.wagon(18, { side: 1.5, col: [0xa8503c, 0x9a4634] }); this.cp(69.5, 'Jump across. Then squeeze past the cows', { event: 'cows' }); cows.art(...[0, 1, 2, 3, 4, 5].map(i => [rnd(i) * 3 - 1.5, DECK + .05, cows.a + 2 + i * 2.7, 1, .05, .8, 0xe2bd55])); cows.draw(); for (const [i, f] of (h ? [73, 76, 79, 82] : [73.5, 77.5, 81.5]).entries()) this.cow(cows, f, i); this.spark(0, 75.5); this.spark(-1.2, 84);
    const one = this.one = this.wagon(18); this.zone(68, 87, h ? 6 : 8.5); this.cp(89.5, 'Jump across. Then pull the lever', { must: true, top: DECK }); this.lever(one, 93); this.station(one, 'points', 1, 93); this.trays = [this.brake(one, 1, 99.5)]; this.cp(95.5, 'Run to the red light. Fix brake 1', { must: true }); this.station(one, 'brake', 1, 97); this.gates = [this.gate(one, 104, 'First fix brake 1. Go to the red light.')]; one.draw();
    // Level 2: one of two lines, with the parcels on board.
    this.level = 2; const box = (w, lane, x, f, wide, top, d = 1) => { const b = w.solid(x, f, wide, d, DECK + top, top); (this.laned[lane].boxes ??= []).push(b); this.laned[lane].list.push([w, [x, DECK + top, f, wide, top, d, lane === 'high' ? 0xc98a4a : 0x8a7fb0], [x, DECK + top + .02, f, wide * .3, .1, d + .04, GOLD]]); }; this.laned = { high: { list: [] }, glow: { list: [] } };
    const p1 = this.wagon(16, { side: 0, col: [0x6f9fc4, 0x6593ba] }), p2 = this.wagon(16, { side: 0, col: [0x6f9fc4, 0x6593ba] }); this.mail = [p1, p2]; this.cp(109, 'Choose a line', { must: true }); this.station(p1, 'line', 0, 109.5);
    for (const w of this.mail) { for (let i = 0; i < 4; i++) w.art([-1.9, DECK + .9, w.a + .6 + i * 4.9, .12, .9, .12, IRON]); w.art([-1.9, DECK + .9, w.a + w.len / 2, .1, .1, w.len, IRON]); w.solid(-1.9, w.a + w.len / 2, .2, w.len, DECK + .9, .9); }
    for (const [lane, goal, more] of [['high', 'Hold on! The wind pushes you. Run against it', 'Jump across. Mind the rolling barrels'], ['glow', 'Hold Duck under the glowing rocks', 'Jump across. Watch for glowing rocks']]) { const T = t.lane; t.lane = lane; this.cp(111.5, goal, { lane, route: lane, dark: lane === 'glow' ? .55 : 0, event: lane }); this.cp(127.5, more, { lane, dark: lane === 'glow' ? .55 : 0 }); t.lane = T; for (const [x, f] of [[.6, 114], [1.2, 118.5], [0, 123], [.9, 131], [0, 136], [1.2, 138.5]]) this.spark(x, f, lane === 'high' && f === 123 ? 2.1 : 1, lane); }
    box(p1, 'high', .2, 116, 3.4, .8); box(p2, 'high', .2, 129.5, 3.4, .8); box(p1, 'glow', -.6, 116, 1.8, .9, 1.2); box(p1, 'glow', 1, 119.5, 1.8, .9, 1.2); box(p2, 'glow', 1, 129.5, 1.8, .9, 1.2); box(p2, 'glow', -.6, 133.5, 1.8, .9, 1.2); if (h) box(p2, 'glow', 1, 137, 1.8, .9, 1.2);
    for (const [f, i] of h ? [[113.5, 0], [119, 1], [132.5, 2], [136, 3]] : [[119, 0], [134, 1]]) this.barrel(f, i); this.zone(112, 141, h ? 3.6 : 5, { lane: 'glow', rock: true }); this.zone(124, 141, h ? 7 : 11, { lane: 'high' }); p1.draw(); p2.draw(); this.parcelArt();
    const lost = this.lost = this.wagon(18, { side: 1.5, col: [0x8a5f9f, 0x7d5492] }); this.cp(145.5, 'This is the wagon of lost things. Run on', { merge: true, event: 'lost' }); this.shelf(lost); lost.draw(); this.spark(-1, 150); this.spark(0, 158);
    const two = this.two = this.wagon(18); this.cp(165.5, 'Jump across. Then pull the lever', { must: true }); this.lever(two, 167); this.station(two, 'points', 2, 167); this.trays.push(this.brake(two, 2, 173.5)); this.cp(169.5, 'Run to the red light. Fix brake 2', { must: true }); this.station(two, 'brake', 2, 171); this.gates.push(this.gate(two, 179.6, 'First fix brake 2. Go to the red light.')); two.draw();
    // Level 3: the rest stop, and then down the mountain.
    this.level = 3; const van = this.van = this.wagon(14, { side: .7, col: [0xd9a05a, 0xcf9650] }); this.cp(185.5, 'Rest stop! Drink a hot chocolate', { camp: true, event: 'rest' }); van.block(-1.1, 189, 1.2, 1.6, DECK + .8, .8, 0x8a5a33); van.art([-1.1, DECK + .84, 189, 1.3, .1, 1.8, 0xfff4dc]); for (const s of [-1, 1]) for (const f of [186, 192]) van.art([s * 1.75, DECK + 1.9, f, .12, 1.9, .12, 0xfff4dc]); van.art([-1.75, DECK + 2, 189, .1, .1, 6, 0xffc247], [1.75, DECK + 2, 189, .1, .1, 6, 0xffc247]); van.draw(); this.cup(.9, 192);
    const tank = this.tank = this.wagon(18, { side: 0, low: 1 }), tank2 = this.tank2 = this.wagon(18, { side: 0, low: 1 }); this.roof(tank, [[208, 0]], h); this.roof(tank2, [[228, 1], ...(h ? [[233, 2]] : [])], h); this.cp(201.5, 'Careful, it is slippery! Low bridges come in pairs', { top: DECK + .55, view: .46, event: 'tank' }); this.cp(221.5, 'Jump when the wagons are close', { top: DECK + .55, view: .46 }); this.zone(200, 237, h ? 6 : 8, { pair: true }); this.spark(0, 205, 1.5); this.spark(.4, 213, 1.5); this.spark(-.4, 225, 1.5); this.spark(0, 235, 1.5);
    const flat = this.flat = this.wagon(20, { side: 0, col: [0xb9803f, 0xad7538] }, 1.4); this.cp(241.5, 'Pull the lever', { must: true }); this.lever(flat, 244.5); this.station(flat, 'points', 3, 244.5); flat.art([-1.9, DECK + .5, flat.a + 10, .16, .5, 20, IRON]); flat.solid(-1.9, flat.a + 10, .2, 20, DECK + .5, .5); flat.draw();
    // Level 4: Digby, the engine and the last brake.
    this.level = 4; this.cp(249, 'Something big is under the ground!', { must: true, boss: true, camp: true, event: 'mole', far: 13, view: .5 }); this.gates.push(this.gate(flat, 258.5, 'Digby is holding the engine! He can\'t see well. Help him first.'));
    const eng = this.eng = this.wagon(24, { side: .5, col: [GREEN, 0x388050] }, 0); this.cp(262.9, 'Fix brake 3. Stop the train!', { must: true, event: 'engine' }); this.trays.push(this.brake(eng, 3, 267.5)); this.station(eng, 'brake', 3, 265); this.engine(eng); eng.draw();
    t.summit = eng.b + 40; t.end = 1e4; for (let f = 0; f < eng.b + 8; f++) { const w = this.wagons.find(w => f >= w.a - .5 && f < w.b); t.rows.set(f, [{ f, cx: 0, hw: HALF, top: f < 46 ? 0 : DECK, land: 'rail', lane: null, gap: !w && f > 46 }]); }
    t.ways = []; this.mole = t.mole = new Mole(t, this, t.stage); this.gust(); t.moving.push({ move: (dt, p) => this.move(dt, p) });
  }
  // The engine is long and green, and low enough for every bridge.
  engine(w) { const a = w.a; w.block(0, a + 16, 3, 9, DECK + .9, .9, GREEN); w.art([0, DECK + .5, a + 16, 3.3, .5, 9.2, 0x347a4c]); for (const f of [12.5, 15.5, 18.5]) w.art([0, DECK + .96, a + f, 3.06, .9, .26, GOLD]); w.art([0, DECK + 1.35, a + 19, .7, .5, .7, 0x2f3338], [0, DECK + 1.5, a + 19, .96, .2, .96, GOLD], [0, DECK + 1.2, a + 15, .5, .34, .5, GOLD], [0, DECK + .6, a + 21, 3.2, 1.8, .6, 0x2f3338], [0, DECK + .2, a + 21.5, 1, .8, .5, 0xfff3a0], [0, .9, a + 23, 3.6, .7, 2, 0xd64933]); this.puffs = Array.from({ length: 5 }, () => { const m = this.t.mesh(0, a + 19, .5, .5, .5, DECK + 2, 0xffffff); m.castShadow = false; m.userData.f = undefined; return m; }); }
  // The roof of a water wagon: round, narrow on top, and slippery.
  roof(w, hatches, hard) {
    const ice = Object.defineProperties({ ice: true }, { dx: { get: () => w.ref.dx }, dz: { get: () => w.ref.dz } }), mid = w.a + w.len / 2; for (const [x, top, wd, c] of [[0, .5, 1.9, 0x7fa8c4], [0, .26, 3, 0x6f9ab8], [0, 0, 3.8, 0x5f8aa8]]) { w.list.push([x, DECK + top, mid, wd, .9, w.len - .1, c]); w.solid(x, mid, wd, w.len, DECK + top, .9, { ice: true, get dx() { return w.ref.dx; }, get dz() { return w.ref.dz; } }); }
    for (const f of [w.a + 1, w.b - 1]) w.list.push([0, DECK + .54, f, 1.96, .96, .3, 0xd8e4ec], [0, DECK + .3, f, 3.06, .96, .3, 0xd8e4ec]); for (const [f] of hatches) { w.list.push([0, DECK + 1.1, f, 1.5, .6, 1, 0xd64933], [0, DECK + 1.2, f, 1.1, .12, .7, 0xe8735a]); w.solid(0, f, 2.6, 1, DECK + 1.1, .7, ice); } w.draw();
  }
  shelf(w) {
    const l = [], f = 152.5; w.block(1.45, f, .8, 9, DECK + .5, .5, 0x6b4a34); l.push([1.75, DECK + 1.5, f, .16, 1, 9, 0x5a3e2c], [1.5, DECK + 1.1, f, .6, .1, 9, 0x6b4a34]);
    // Umbrellas, hats, a trumpet, a teddy bear, a globe and other things that people forget.
    for (const [x, y, z, a, h, d, c] of [[1.4, .9, -4, .2, .4, .2, 0xd64933], [1.4, .62, -4, .5, .12, .5, 0x3f7fc4], [1.4, .8, -3, .4, .3, .5, 0x8a5a33], [1.4, 1, -3, .3, .2, .3, 0x8a5a33], [1.4, .66, -1.9, .3, .16, .9, GOLD], [1.4, .76, -1.5, .4, .36, .2, GOLD], [1.5, 1.5, -3.6, .5, .4, .5, 0x1f2f4a], [1.5, 1.34, -2.4, .3, .24, .7, 0x4f9a4c], [1.5, 1.6, -1.2, .4, .5, .4, 0x4fa5cc], [1.4, .86, 3.6, .5, .36, .7, 0x7a68b8], [1.5, 1.5, 3.2, .36, .4, .36, 0xe87a8a]]) l.push([x, DECK + y, f + z, a, h, d, c]);
    l.push([1.35, DECK + .86, f + .2, .36, .36, .1, 0xbfe9ff], [1.35, DECK + .86, f + .9, .36, .36, .1, 0xbfe9ff], [1.35, DECK + .74, f + .55, .1, .1, .5, 0x1d2529], [1.5, DECK + 1.5, f + .4, .3, .4, .3, 0xfff3a0], [1.5, DECK + 1.2, f + 1.6, .1, .1, .9, 0xf4e8c8], [-1.4, DECK + .7, 147, .8, .7, 1, 0x8a5a33], [-1.4, DECK + 1.3, 147, .6, .6, .8, 0xb9803f]); w.solid(-1.4, 147, .8, 1, DECK + 1.3, 1.3); w.art(...l);
    this.search = this.station(w, 'lost', 0, 152.8, .2); this.search.wait = true; this.search.m.visible = false;
  }
  cup(x, f) { const t = this.t, g = new THREE.Group(), o = { mug: true, got: false, take() { o.got = true; g.visible = false; } }; boxes(t, [[0, .6, 0, .6, .6, .6, 0xd64933], [0, .64, 0, .48, .06, .48, 0x5a3422], [.4, .5, 0, .12, .36, .14, 0xd64933]], g); g.position.set(X + x, DECK + .6, -f); t.g.add(g); (t.mugs ??= []).push(o); t.moving.push({ move: (dt, p) => { if (o.got) return; g.rotation.y = t.clock * 1.4; g.position.y = DECK + .6 + Math.sin(t.clock * 2.5) * .1; if (!t.wet && Math.hypot(p.x - X - x, -p.z - f) < 1.1) { o.take(); t.onMug?.(t.mugs.indexOf(o)); } } }); }
  parcelArt() { const t = this.t, list = []; this.mail.forEach((w, j) => { for (let i = 0; i < 6; i++) { const f = w.a + 1.9 + i * 2.35, s = .56 + rnd(i, j) * .24; list.push([-1.5, DECK + s, f, .62, s, .9, PAPER[i % 3]], [-1.5, DECK + s + .02, f, .66, s, .14, [0xd64933, 0x3f7fc4, 0x4f9a4c][(i + j) % 3]]); w.solid(-1.5, f, .62, .9, DECK + s, s); } }); this.mail.forEach((w, j) => w.posts = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); boxes(t, list.slice((j * 6 + i) * 2, (j * 6 + i) * 2 + 2), g); w.g.add(g); return g; })); }
  lose(n, f) { const was = this.parcels; this.parcels = Math.max(0, was - n); this.showParcels(); for (let i = this.parcels; i < was; i++) this.t.world.burst(X - 2, DECK + 1, -(f ?? this.mail[0].a + i), PAPER, 10); return was - this.parcels; }
  showParcels() { this.mail.flatMap(w => w.posts).forEach((g, i) => g.visible = i < this.parcels); }
  cow(w, f, i) { const a = new Animal('cow', X, DECK, -f, { mark: false }); this.t.g.add(a.g); this.cows.push({ a, w, f, i, x: 0, d: i % 2 ? 1 : -1, moo: 0 }); }
  barrel(f, i) { const g = new THREE.Group(); boxes(this.t, [[0, .45, 0, .9, .9, 1.1, 0xa8713f], [0, .47, .3, .94, .94, .14, IRON], [0, .47, -.3, .94, .94, .14, IRON]], g); g.visible = false; this.t.g.add(g); this.barrels.push({ g, f, i, x: 0, cool: 0 }); }

  // --- where it all stands -------------------------------------------------------------------
  restore() {
    for (let i = 0; i < 3; i++) if (this.brakes > i) { this.lamp(i); this.gates[i < 2 ? i : 2]?.lift(true); } if (this.t.stage > 2) this.gates[2].lift(true);
    for (const s of this.stations) if (s.what === 'points' ? this.points >= s.n : s.what === 'brake' ? this.brakes >= s.n : s.what === 'line' ? this.line : false) this.finish(s);
    this.showParcels(); this.pick(this.line); this.v = this.speed; if (this.t.stage > 0) this.cut(true);
  }
  finish(s) { s.done = true; s.m.visible = false; }
  lamp(i) { const b = this.trays[i]; b.lamp.visible = false; b.ok.visible = true; }
  // The place outside. It follows from how far the player is.
  place(c, now) { this.land.to(c.lane === 'high' ? 'high' : c.lane ? 'cave' : c.f < 95 ? 'meadow' : c.f < 111 ? this.side || 'farm' : c.f < 167 ? 'wood' : c.f < 184 ? this.side || 'lake' : c.f < 200 ? 'town' : 'hill', now, c.f); }
  pick(line) { this.line = line || null; for (const k of ['high', 'glow']) { const L = this.laned[k], on = line === k; if (!L.meshes) L.meshes = L.list.map(([w, ...l]) => { const g = new THREE.Group(); boxes(this.t, l, g); w.g.add(g); return g; }); L.meshes.forEach(g => g.visible = on); for (const b of L.boxes) { this.t.drop(b); if (on) this.t.lift(b); } } for (const b of this.barrels) b.g.visible = line === 'high'; for (const s of this.t.sparks) if (s.lane) s.m.visible = !(s.m.userData.off = s.got || s.lane !== line); }
  get speed() { const f = this.at || 0; return this.brakes > 2 ? 3 : f > 199 ? FAST[3] : FAST[Math.min(2, this.brakes)]; }
  get dial() { return Math.round(this.v * 5); }

  // --- each moment ----------------------------------------------------------------------------
  move(dt, p) {
    const t = this.t, f = this.at = -p.z; this.clock += dt; const back = !!t.facing;
    this.v += ((this.stop ? 0 : this.speed) - this.v) * (1 - Math.exp(-dt * (this.stop ? 1.6 : .8))); this.land.move(this.v * dt, f, back);
    const high = this.line === 'high', out = t.on === 'high' && f > 105 && f < 142;
    this.mail.forEach((w, i) => w.shift(high ? Math.sin(this.clock * 1.15 + i * 2.4) * .42 : 0, 0));
    // The water wagons pull apart and bump together again.
    const open = t.hard ? 1.1 : .7; if (!this.mole.busyNow) { this.tank2.shift(0, -(Math.sin(this.clock * 1.5) + 1) / 2 * open); } else this.tank2.shift(0, 0);
    for (const c of this.cows) this.herd(c, dt, p);
    for (const b of this.barrels) { b.cool -= dt; if (!high) continue; b.x = .3 + Math.sin(this.clock * (t.hard ? 2 : 1.5) + b.i * 1.9) * 1.35; const w = this.mail.find(w => b.f < w.b); b.g.position.set(X + w.dx + b.x, DECK, -b.f); b.g.rotation.z = 0; if (b.cool < 0 && !t.wet && Math.abs(f - b.f) < .8 && Math.abs(p.x - X - w.dx - b.x) < .74 && p.y < DECK + .8) { b.cool = 1; play('bump'); p.knock(p.x - X - w.dx > b.x ? 1 : -1); toast('Bonk! Jump over the barrel, or wait for it to roll away.', 2600); } }
    this.blow(dt, p, out); this.bridges(dt, p, f);
    for (const s of this.stations) { if (s.done || s.wait) continue; s.m.rotation.y = t.time * 2; s.m.position.y = DECK + 2.5 + Math.sin(t.time * 3) * .15; if (p.ground && !t.wet && f > s.f - 1.2 && f < s.w.b && (s.what !== 'lost' || f < s.f + 1.6)) { t.onTrain?.(s.what, s); return; } }
    for (const g of this.gates) if (g.up && g.open < 1) { g.open = Math.min(1, g.open + dt * 1.6); } for (const g of this.gates) g.arm.rotation.z = g.open * 1.4;
    for (const [i, m] of this.puffs.entries()) { const u = (this.clock * .8 + i / 5) % 1; m.position.set(X + Math.sin(i * 2 + u * 3) * .2, DECK + 1.6 + u * 2.4, -(this.eng.a + 19) + u * this.v * .5); m.scale.setScalar((.3 + u * .7) * (this.v > 1 ? 1 : .01)); }
    if (this.loose) for (const w of this.loose) { w.run = (w.run || 0) + dt; const v = Math.min(this.v, w.run * 3); w.far = (w.far || 0) + v * dt; w.g.position.z = w.far; if (w.far > 90) w.g.visible = false; } if (this.loose) for (const c of this.cows) { c.a.g.position.z = -c.f + c.w.far; c.a.g.visible = c.w.g.visible; }
    this.mole.move(dt, p);
    // In Digby's part a fall brings the player back to the wagon where it happened, not to the lever.
    if (t.now.boss && p.ground && !t.wet) { const w = this.wagons.find(w => f > w.a && f < w.b && !w.off); if (w) t.hold = { wx: X + w.dx, f: clamp(f, w.a + 1.5, w.b - 1.5), top: DECK + .7 }; }
    // After a while of standing still, the next step is said again.
    this.still = p.moving || !p.ground ? 0 : this.still + dt; if (this.still > 12) { this.still = 0; t.onNudge?.(); }
  }
  // Cows walk from side to side. They push a little, and there is always room behind them.
  herd(c, dt, p) {
    if (c.w.off) return; const t = this.t, sp = t.hard ? .9 : .6; c.moo -= dt; c.x += c.d * sp * dt; if (Math.abs(c.x) > .95) { c.x = Math.sign(c.x) * .95; c.d = -c.d; } const g = c.a.g; g.position.set(X + c.x, DECK, -c.f); g.rotation.y = Math.PI / 2 * c.d; c.a.head.rotation.x = Math.sin(t.time * 2 + c.i) * .1;
    const dx = p.x - X - c.x, near = Math.abs(-p.z - c.f) < .78 && p.y < DECK + 1.5; if (near && Math.abs(dx) < 1.02) { const s = Math.abs(-p.z - c.f) > .55 ? 0 : Math.sign(dx) || 1; if (s) p.x = clamp(X + c.x + s * 1.03, X - 1.52, X + 1.52); else p.z = -(c.f + Math.sign(-p.z - c.f) * .79); if (Math.abs(p.x - X) > 1.5 && Math.sign(c.d) === Math.sign(dx)) c.d = -c.d; if (c.moo < 0) { c.moo = 2.5; play('moo'); } }
  }
  // Wind on the High Bridge: first white lines and a sound, and then it pushes.
  gust() { const n = 46, m = this.air = new THREE.InstancedMesh(this.t.world.cube, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 }), n); m.frustumCulled = false; m.visible = false; this.t.g.add(m); }
  blow(dt, p, out) {
    this.air.visible = false; if (!out) { this.wind = 0; this.gale = 0; return; } const hard = this.t.hard, calm = hard ? 3 : 4, warn = 1.1, push = hard ? 2.2 : 1.8, all = calm + warn + push; this.gale = (this.gale || 0) + dt; const u = this.gale % all, n = Math.floor(this.gale / all), dir = n % 2 ? -1 : 1, was = this.wind; this.wind = u < calm ? 0 : u < calm + warn ? 1 : 2;
    if (this.wind === 1 && !was) { play('gale'); if (n < 2) toast(`The wind comes from the ${dir > 0 ? 'left' : 'right'}! Run against it.`, 2400); }
    if (!this.wind) return; if (this.wind === 2 && !this.t.wet) { p.x += dir * dt * (p.crouch ? .5 : hard ? 1.7 : 1.35); }
    this.air.visible = true; for (let i = 0; i < 46; i++) { const k = (this.clock * (this.wind === 2 ? 1.6 : .7) + i * .618) % 1; this.air.setMatrixAt(i, M.makeScale(this.wind === 2 ? 2 : .9, .05, .05).setPosition(p.x + dir * (k * 18 - 9), DECK + .2 + (i * .37) % 3.4, p.z + 5 - (i * 1.7) % 20)); } this.air.instanceMatrix.needsUpdate = true;
  }
  // Low bridges, branches and rocks. Each one is checked once, at the moment when it passes the player.
  beam(kind) {
    const pool = (this.pool ??= {})[kind] ??= [], g = pool.pop(); if (g) { g.visible = true; return g; } const n = new THREE.Group(), y = DECK + 1.08, l = [], shine = [];
    if (kind === 'rock') { for (let i = 0; i < 9; i++) l.push([-8 + i * 2, y + 1.1 + rnd(i) * .5, 0, 2.05, 1.1 + rnd(i) * .5, 1.3 + rnd(i, 2) * .5, i % 2 ? 0x5f5b86 : 0x555178]); for (let i = 0; i < 24; i++) shine.push([-3.4 + i * .3, y + .1 + (i % 3) * .22, .86, .16, .16, .1, [0x8affd8, 0xc9ff8a][i % 2]]); }
    else if (kind === 'branch') { l.push([-5, 8, 0, 1, 8, 1, 0x6d4828], [0, y + .5, 0, 10, .42, .5, 0x7a5230], [-5, 10, 0, 5, 3.4, 5, 0x3f8a4a], [3.4, y + .62, 0, 2, .7, 1.6, 0x4b9950], [-1, y + .6, .1, 1.6, .5, 1.4, 0x4b9950]); }
    else { for (const s of [-1, 1]) l.push([s * 4.6, y + 1, 0, 1.4, y + 1, 1.8, 0xa8563f], [s * 4.6, y + 1.3, 0, 1.7, .3, 2.1, 0xc9b9a0]); for (let i = 0; i < 8; i++) l.push([-3.5 + i, y + .9, 0, 1, .9, 1.3, i % 2 ? 0xffffff : 0xd64933]); l.push([0, y + 1.2, 0, 9, .3, 1.7, 0xa8563f]); }
    boxes(this.t, l, n); if (shine.length) boxes(this.t, shine, n, { glow: true }); return n;
  }
  // The bridges that wait to be used again are not in the picture, so they have to be given back apart.
  drop() { for (const g of Object.values(this.pool || {}).flat()) this.t.world.drop(g); }
  send(kind, f) { const g = this.beam(kind), o = this.land.put(f, g); o.end = () => this.pool[kind].push(g); o.low = true; o.before = f; this.low.push(o); this.sent = (this.sent || 0) + 1; return o; }
  // A small step down with Duck held counts as ducking too.
  bridges(dt, p, f) {
    const t = this.t, lead = t.hard ? 2.3 : 3.1, z = this.low.length || this.quiet || t.facing || t.now.boss || this.stop ? null : this.zones.find(z => f > z.a && f < z.b && (!z.lane || z.lane === t.on));
    if (z) { z.wait -= dt; if (z.wait <= 0) { z.wait = z.every * (.8 + Math.random() * .4); const kind = z.rock ? 'rock' : Math.random() < .3 && this.land.kind !== 'high' ? 'branch' : 'bridge', d = Math.max(62, this.v * 4.4); this.send(kind, f + d); if (z.pair) this.send('bridge', f + d + this.v * (t.hard ? 1.1 : 1.5)); this.learn = z.learn; } }
    let next = 99; for (const o of this.low) { const gap = o.f - f, was = o.before; o.before = gap; if (gap > 0) { next = Math.min(next, gap / Math.max(4, this.v + Math.max(0, -p.vz))); continue; } if (was <= 0 || o.hit) continue; o.past = true; const low = p.crouch || t.duck && p.vy <= 0 && p.air < .3; if (low || t.wet || p.riding) { this.ducked = (this.ducked || 0) + (low ? 1 : 0); continue; } this.bonk(p); }
    this.low = this.low.filter(o => !o.past && !o.over); const was = this.bell; this.bell = next < lead ? next : 0; if (this.bell && !was) { play('bell'); if (this.told++ < 3) toast('Ding, ding! Hold Duck now.', 2200); t.onBell?.(true); } if (!this.bell && was) t.onBell?.(false);
  }
  bonk(p) {
    const t = this.t, say = this.line === 'glow' && t.on === 'glow' ? 'Bonk! Hold Duck when you see glowing rocks.' : 'Bonk! Hold Duck when the bell rings.'; if (t.safe > 0) return; if (this.learn && !this.freed) { this.freed = true; play('bump'); t.safe = 1.5; p.stun = .5; p.vz = 3; t.world.shake = .4; return toast('Bonk! That one was free. Hold Duck when the bell rings.', 3600, 'bad'); }
    if (!t.crash(p, say)) return; p.vz = 4; p.stun = .5; t.world.shake = .5; if (t.on && this.parcels && this.lose(1, -p.z)) t.onParcel?.(); 
  }

  // --- catching the train ---------------------------------------------------------------------
  chase() {
    const t = this.t, h = t.hard, g = horse(t), plan = h ? 'LRMJLXRJMLXJ' : 'LRMJRLJM', gap = h ? 1.5 : 1.9, c = this.ride = { g, u: -1, f0: 20, wx: X + 6, T: 0, x: 0, y: 0, vy: 0, bars: [], hay: 50, ride: (_, c, dt, p) => this.gallop(c, dt, p) }, all = plan.length * gap + 4.5; t.g.add(g); g.position.set(X + 6, .85, -20); t.carts.push(c);
    const LANE = { L: [-2.1], M: [0], R: [2.1], X: [-2.1, 2.1], J: [-2.1, 0, 2.1] }; c.all = all; c.plan = [...plan].map((k, i) => ({ at: 3 + i * gap, k, xs: LANE[k] }));
  }
  gallop(c, dt, p) {
    const t = this.t; if (c.done || t.at > 0) return false; const want = p.want > 0 || p.vy > 3;
    if (c.u < 0) { Object.assign(c, { u: 0, x: 0, y: 0, vy: 0, leap: 0, hits: 0 }); for (const q of c.plan) q.sent = false; for (const o of c.bars) { o.over = true; } c.bars = []; }
    const st = t.stick(), wait = c.u >= c.all, f = 20 + (c.hay - 20) * Math.min(1, c.u / c.all); c.u = Math.min(c.all, c.u + dt);
    if (c.leap) { c.leap = Math.min(1, c.leap + dt * 1.7); const k = c.leap; p.put(X + c.from * (1 - k), DECK * k + .9 * (1 - k) + Math.sin(k * Math.PI) * 1.9, -(f - 1 * k)); p.turn = -Math.PI / 2; p.riding = false; c.g.position.z += dt * 6; if (k === 1) { c.done = true; c.g.visible = false; play('place'); } return true; }
    c.x = clamp(c.x + st.x * dt * 7, -2.8, 2.8); if (want && !c.y && !wait) { c.vy = 8.6; play('jump'); } const up = c.y > 0; c.y = Math.max(0, c.y + c.vy * dt); c.vy = c.y ? c.vy - 24 * dt : 0; if (up && !c.y) play('stomp');
    for (const q of c.plan) if (!q.sent && c.u > q.at - 3) { q.sent = true; const n = new THREE.Group(), l = q.k === 'J' ? [[0, .62, 0, 6.6, .62, .8, 0x8a5a33], [-3, .5, .5, .4, .5, .5, 0x6d4828], [2, .74, 0, .5, .14, .8, 0x4b9950]] : q.xs.flatMap(x => q.at % 2 > 1 ? [[x, 1.3, 0, 1.6, 1.3, 1.4, 0x8a8f9a], [x + .2, 1.6, 0, 1, .4, .9, 0x9aa0aa]] : [[x, 1, 0, 1.7, 1, 1.4, 0x3f8a4a], [x, 1.35, 0, 1.1, .5, 1, 0x4b9950]]); for (const b of l) b[0] += 6; boxes(t, l, n); const o = this.land.put(f + this.v * 3, n); o.q = q; c.bars.push(o); if (q.k === 'J' && !this.saidJump) { this.saidJump = true; toast('A log! Tap Jump.', 1800); } }
    for (const o of c.bars) if (!o.past && o.f <= f) { o.past = true; if (o.q.xs.some(x => Math.abs(x - c.x) < 1.25) && c.y < .75) { c.hits++; if (t.crash({ x: X + 6 + c.x, y: 1, z: -f }, 'Bump! Steer around the rocks and bushes.')) c.u = Math.max(0, c.u - 1); } }
    const ready = c.u >= c.all; if (ready && !c.told) { c.told = true; t.now.goal = 'Tap Jump to leap onto the hay!'; t.onRow?.(); } if (ready) { c.x += (-2.2 - c.x) * (1 - Math.exp(-dt * 4)); if (want) { c.leap = .001; c.from = 6 + c.x; c.y = 0; play('jump'); } }
    p.put(X + 6 + c.x, 1.45 + c.y, -f); p.turn = Math.PI; p.riding = p.inCart = true; if (c.leap) p.inCart = false; c.g.visible = true; c.g.position.set(p.x, p.y - .6 + (c.y ? 0 : Math.abs(Math.sin(t.time * 15)) * .08), p.z); c.g.userData.run(t.time, c.y > 0); c.g.rotation.set(clamp(c.vy * .03, -.3, .35), 0, -st.x * .14); return true;
  }

  // --- the brakes -------------------------------------------------------------------------------
  // The tray as a set of empty places, in the way that build.js wants them. left: rows that are full already.
  tray(n, { rows, each, full = 0 }) {
    const t = this.t, b = this.trays[n - 1], g = new THREE.Group(), w = Math.min(.56, 3.5 / each), d = .66, at = i => [(i % each - (each - 1) / 2) * w, b.f - 1.75 + Math.floor(i / each) * d + d / 2], all = (rows + full) * each, got = new Set(), q = []; b.g && t.g.remove(b.g); b.g = g; g.position.set(X, 0, 0); t.g.add(g);
    boxes(t, Array.from({ length: all }, (_, i) => { const [x, f] = at(i); return [x, DECK + .15, f, w - .06, .06, d - .08, 0x4a3324]; }), g, { shadow: false }); const bags = new THREE.InstancedMesh(t.world.cube, t.world.mat, all + 40), c = new THREE.Color(); bags.castShadow = true; bags.frustumCulled = false; g.add(bags);
    const lay = (i, x, top, f, on = true) => { bags.setMatrixAt(i, on ? M.makeScale(w - .1, .3, d - .12).setPosition(x, top - .15, -f) : M.makeScale(0, 0, 0)); bags.setColorAt(i, c.set(BAG[i % 2])); bags.instanceMatrix.needsUpdate = true; if (bags.instanceColor) bags.instanceColor.needsUpdate = true; }; for (let i = 0; i < all + 40; i++) lay(i, 0, 0, 0, false);
    const s = { plan: { kind: 'bags' }, desk: { yaw: 0, pitch: 1.02, d: 8.4, at: [X, DECK, -b.f] }, all, each, rows, empty: () => q.filter(i => !got.has(i)).map(i => [i]), put([i]) { got.add(i); const [x, f] = at(i); lay(i, x, DECK + .44, f); }, clear() { for (const i of q) { got.delete(i); lay(i, 0, 0, 0, false); } for (let i = 0; i < 40; i++) lay(all + i, 0, 0, 0, false); }, spare(k) { for (let i = 0; i < Math.min(k, 40); i++) lay(all + i, -1.5 + (i % 7) * .5, DECK + .44 + Math.floor(i / 7) * .3, b.f - 2.5); },
      find(px, py) { const W = t.world; W.aim(px, py); if (!W.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -DECK - .2), V)) return; let best, bd = .62; for (const [i] of s.empty()) { const [x, f] = at(i), k = Math.hypot(V.x - X - x, -V.z - f); if (k < bd) { bd = k; best = i; } } return best === undefined ? undefined : [best]; },
      count: k => { s.signs?.forEach(m => g.remove(m)); s.signs = []; for (let r = full; r < full + k; r++) { const m = t.label(String((r - full + 1) * each), 2.35, b.f - 1.75 + r * d + d / 2, DECK + 1.05, { size: .6, bg: '#ffc247' }); t.g.remove(m); m.userData = {}; m.position.x -= X; g.add(m); s.signs.push(m); } }, done: () => { s.signs?.forEach(m => g.remove(m)); } };
    for (let i = 0; i < all; i++) if (i < full * each) { const [x, f] = at(i); lay(i, x, DECK + .44, f); } else q.push(i); return s;
  }
  // A brake works: its red light turns green, and the whole train slows down.
  hold(n) { this.brakes = n; this.lamp(n - 1); this.gates[n - 1]?.lift(); play('screech'); this.t.world.shake = 1; const b = this.trays[n - 1]; for (let i = 0; i < 4; i++) this.t.world.burst(X + (i % 2 ? 1.4 : -1.4), .6, -b.f + i, [GOLD, 0xff9a2c], 8); }

  // --- Digby's part -----------------------------------------------------------------------------
  // The last two wagons roll away gently. The cows find this very nice.
  cut(now) { this.hay.gone(); this.cowWagon.gone(); this.loose = [this.hay, this.cowWagon]; if (now) for (const w of this.loose) { w.far = 99; w.g.visible = false; } else play('clank'); }
  look(back) { this.t.facing = back ? Math.PI : 0; }
}
export function rails(t) { new Train(t, t.kept); }

// Chapter 9: the castle. Rooms to walk around in, things to look at, a bag of objects, and clues that tell where each object goes.
// This file knows the rooms and the rules of the puzzles. main.js shows the panels and the buttons.
import * as THREE from '../vendor/three.module.min.js';
import { pick, int } from './chance.js';
import { play } from './ui.js';
import { BOOKS } from './story.js';
import { Visit, RUG_AT, WHEEL, PILE } from './clank.js';

const X0 = 800, APART = 60, DOOR = 1.1; // The rooms stand far from camp and from each other. Only one is shown at a time.
const STONE = [0x8d8a99, 0x827f8f, 0x9794a3], FLOOR = [0x6f6474, 0x7a6e7e], WOOD = 0x8a5a33, DARK = 0x5f3d24, IRON = 0x59606b, GOLD = 0xffc247, BRONZE = 0xc27a3a, RED = 0xa8323a;
export const ROOMS = { hall: { name: 'Great Hall', w: 16, d: 11, at: 0 }, kitchen: { name: 'Kitchen', w: 14, d: 10, at: 1 }, library: { name: 'Library', w: 14, d: 10, at: 2 }, cellar: { name: 'Cellar', w: 16, d: 9, at: 3 }, armoury: { name: 'Armoury', w: 14, d: 10, at: 4 }, tower: { name: 'Clock Tower', w: 14, d: 10, at: 5 } };
// Where the bucket with the key can be. The cook's note names the place in the same words.
export const BUCKETS = { oven: [-4.4, -3.4], window: [3, -3.7], sink: [4.5, 3.6] };

const shields = hard => ({ rows: int(3, 4), wide: int(4, hard ? 8 : 6), more: hard ? int(2, 9) : 0 });
const buckets = () => { const each = pick([2, 3, 4, 5]), n = int(4, 9); return { each, n }; };
// A place in the row of barrels, some steps one way and then some steps back. The last barrel is always inside the row.
const steps = hard => { const on = int(2, 3 + hard) * pick([1, -1]), at = on > 0 ? int(0, 5 - on) : int(-on, 5); return [at, on, hard || on * on > 4 ? 1 : 0]; };
export const FRESH = { shields, pump: buckets, mins: () => 5 * pick([3, 4, 5, 7, 8, 9, 10]) };
// A new visit. The key, the books, the numbers and the places are different each time.
export const visit = hard => ({ on: true, room: 'hall', hard: !!hard, bag: [], jug: 'empty', done: {}, seen: [], got: [], tries: {}, hints: {}, known: ['hall', 'kitchen'], bucket: pick(Object.keys(BUCKETS)), cups: int(3, 9), book: int(0, BOOKS.length - 1), barrel: steps(+!!hard), pump: buckets(), shields: shields(!!hard), mins: FRESH.mins(), star: int(0, 2), starSay: int(0, 1), rug: int(0, 2), rugSay: int(0, 1), turns: { each: pick([2, 3, 4, 5]), n: int(3, 8) }, stage: 0, slips: 0, found: 0, secs: 0 });
export const barrelOf = r => r.barrel[0] + r.barrel[1] - Math.sign(r.barrel[1]) * r.barrel[2];
// Everything that can be done now. The cellar and the armoury can be solved in any order.
export function todos(r) {
  const d = r.done, has = k => r.bag.includes(k); if (d.free) return ['ride']; if (d.front) return [['shine', 'slip', 'wheel', 'oil'][r.stage]];
  if (!d.library) return [has('bronze') ? 'library' : !d.note ? 'note' : !has('jug') ? 'jug' : r.jug !== 'warm' ? 'warm' : 'ice']; if (!d.diary) return ['diary']; if (!d.passage) return ['book'];
  const l = []; if (!d.fish) l.push(...(!d.string ? ['string'] : []), ...(!d.pump ? ['pump'] : []), ...(!d.magnet ? ['magnet'] : [])); if (!d.fish && !l.length) l.push('fish'); if (!d.chest) l.push('chest'); else if (!d.shield) l.push('glove'); if (d.fish && !d.gate) l.push('gate');
  if (l.length && !(d.gate && d.shield)) return l; return [!d.letters ? 'letters' : !d.clock ? 'clock' : !d.moon ? 'moon' : 'front'];
}
export const WHERE = { note: 'hall', jug: 'hall', warm: 'kitchen', ice: 'kitchen', library: 'hall', diary: 'library', book: 'library', magnet: 'library', string: 'cellar', pump: 'cellar', fish: 'cellar', chest: 'armoury', glove: 'armoury', gate: 'hall', letters: 'tower', clock: 'tower', moon: 'tower', front: 'hall', shine: 'hall', slip: 'hall', wheel: 'hall', oil: 'hall', ride: 'hall' };
// What to do next. Something in this room comes first. The goal, the hints and the marks on the map all follow from this.
export const step = r => { const l = todos(r); return l.find(k => WHERE[k] === r.room) ?? l[0]; };
// The way that Sir Clank walks through each room.
const WALK = { library: [[-7.4, 0], [-.6, .2], [3.6, .8], [-.6, .2], [-7.6, 0]], cellar: [[-8.4, -1], [-2, -.8], [4.6, -.6], [-2, -.8], [-8.6, -1]], armoury: [[-7.4, 0], [-1, 0], [3.4, .6], [-1, 0], [-7.6, 0]], tower: [[-7.4, 3.6], [-2.4, 3.9], [2.6, 3.9], [-2.4, 3.9], [-7.6, 3.6]] };

export class Castle {
  constructor(world, run) { Object.assign(this, { world, run, group: null, things: [], solids: [], sparks: [], doors: [], motes: [], arrows: [], near: null, idle: 0, clock: 0, mats: new Map() }); this.gem = new THREE.OctahedronGeometry(.2); }

  mat(c, glow) { const k = c + (glow ? 'g' : ''); if (!this.mats.has(k)) this.mats.set(k, glow ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c, map: this.world.mat.map })); return this.mats.get(k); }
  // A soft round light on the floor or on a wall. It is only a picture.
  haze(x, y, z, size, c, flat) {
    if (!this.soft) { const e = document.createElement('canvas'); e.width = e.height = 64; const q = e.getContext('2d'), g = q.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); this.soft = new THREE.CanvasTexture(e); this.sheet = new THREE.PlaneGeometry(1, 1); }
    const k = 'h' + c; if (!this.mats.has(k)) this.mats.set(k, new THREE.MeshBasicMaterial({ color: c, map: this.soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); const m = new THREE.Mesh(this.sheet, this.mats.get(k)); m.scale.set(size, size, 1); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(this.X + x, y, z); this.group.add(m); return m;
  }
  // Light that falls through the air.
  shaft(x, y, z, w, h, tilt = 0) { const k = 'shaft'; if (!this.mats.has(k)) this.mats.set(k, new THREE.MeshBasicMaterial({ color: 0xdfeaff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending })); const m = new THREE.Mesh(this.world.cube, this.mats.get(k)); m.scale.set(w, h, w); m.position.set(this.X + x, y, z); m.rotation.z = tilt; this.group.add(m); return m; }
  label(text, x, y, z, w, h, { bg = '#fff4dc', fg = '#17303a' } = {}) {
    const c = document.createElement('canvas'); c.width = Math.round(128 * w / h); c.height = 128; const q = c.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, c.width, 128); q.fillStyle = fg; q.font = '800 84px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, c.width / 2, 68, c.width - 16);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.position.set(this.X + x, y, z); m.userData.own = true; this.group.add(m); return m;
  }
  rug(x, z, w, d, c, edge) { this.box(x, 0, z, w, .02, d, edge); this.box(x, .01, z, w - .4, .02, d - .4, c); this.box(x, .02, z, w - 1.1, .015, d - 1.1, edge); }
  banner(x, z, c) { this.box(x, 1.7, z, .9, 1.9, .06, c); this.box(x, 3.55, z, 1.1, .1, .12, WOOD); this.box(x, 2.3, z + .04, .4, .4, .04, GOLD); for (const s of [-.28, .28]) this.box(x + s, 1.45, z, .3, .3, .06, c); }
  // One block of any size. x and z are measured from the middle of the room, and y is the bottom. solid: the player bumps into it.
  box(x, y, z, w, h, d, c, { glow = false, solid = false } = {}) {
    const m = new THREE.Mesh(this.world.cube, this.mat(c, glow)); m.scale.set(w, h, d); m.position.set(this.X + x, y + h / 2, z); m.castShadow = !glow; m.receiveShadow = !glow; this.group.add(m);
    if (solid) this.wall(x, z, w, d, y + h, y); return m;
  }
  wall(x, z, w, d, top = 9, low = 0) { const b = { x0: this.X + x - w / 2, x1: this.X + x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: low, y1: top }; this.solids.push(b); return b; }
  // Something to look at, take or use. h: how high its light hangs. It can be reached from r steps away.
  thing(id, x, z, h, more = {}) { const m = new THREE.Mesh(this.gem, this.mat(GOLD, true)); m.position.set(this.X + x, h, z); this.group.add(m); const t = { id, x: this.X + x, z, h, r: 1.9, name: '', verb: 'Look', mark: m, ...more }; this.things.push(t); return t; }
  spark(k, x, y, z) { if (this.run.got.includes(k)) return; const m = new THREE.Mesh(this.gem, this.mat(0xfff3a0, true)); m.position.set(this.X + x, y, z); this.group.add(m); this.sparks.push({ k, m, x: this.X + x, y, z }); }
  // A torch on a wall. The light is only a picture, because real lights are slow on an iPad.
  torch(x, z, y = 2.5) { this.box(x, y, z, .16, .6, .16, DARK); this.flames.push(this.box(x, y + .6, z, .3, .42, .3, 0xff9a2c, { glow: true })); this.box(x, y + .66, z + .06, .16, .22, .22, 0xffe27a, { glow: true }); this.haze(x, y + .8, z + .24, 3.4, 0xff9a3c); this.haze(x, .03, z + 1.3, 4.6, 0xff8a3c, true); }

  // Floor and walls. The wall nearest to the camera is only a low step, so the room is always in view.
  shell(w, d, holes = {}) {
    const f = [], s = [], hw = w / 2, hd = d / 2, high = 4;
    for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) f.push([this.X - hw + .5 + x, -.5, -hd + .5 + z, FLOOR[(x + z) % 2]]);
    for (let x = -1; x <= w; x++) { const X = this.X - hw + .5 + x; for (let y = 0; y < high; y++) if (!(holes.north ?? []).some(q => Math.abs(X - this.X - q) < 1.1 && y < 3)) s.push([X, y + .5, -hd - .5, STONE[(x + y * 2 + 9) % 3]]); s.push([X, -.3, hd + .5, STONE[0]]); }
    for (let z = 0; z < d; z++) for (let y = 0; y < high; y++) for (const [side, X] of [['west', -hw - .5], ['east', hw + .5]]) { const Z = -hd + .5 + z; if (holes[side] !== undefined && Math.abs(Z - holes[side]) < 1.1 && y < 3) continue; s.push([this.X + X, y + .5, Z, STONE[(z + y * 2) % 3]]); }
    this.world.blocks(f, { parent: this.group, shadow: false }); this.world.blocks(s, { parent: this.group, shadow: false });
    { const q = holes.north?.[0]; if (q === undefined) this.wall(0, -hd - .5, w + 2, 1); else { const a = q - DOOR + hw + 1, b = hw + 1 - q - DOOR; this.wall(-hw - 1 + a / 2, -hd - .5, a, 1); this.wall(hw + 1 - b / 2, -hd - .5, b, 1); } } this.wall(0, hd + .5, w + 2, 1); this.wall(0, 0, w + 6, d + 6, 0, -3);
    for (const [side, k] of [['west', -1], ['east', 1]]) { const h = holes[side]; if (h === undefined) this.wall(k * (hw + .5), 0, 1, d); else { const a = h - DOOR + hd, b = hd - h - DOOR; this.wall(k * (hw + .5), -hd + a / 2, 1, a); this.wall(k * (hw + .5), hd - b / 2, 1, b); } }
  }

  // Show a room and stand the player in it. from: the room that the player came out of.
  enter(id, player, from) {
    this.clear(); const R = ROOMS[id]; this.id = this.run.room = id; this.X = X0 + R.at * APART; this.R = R; this.flames = []; this.visit = this.duel = this.hidden = null; this.extra = []; this.group = new THREE.Group(); this.world.scene.add(this.group);
    const [x, z, turn] = this[id](from); player.put(this.X + x, 0, z); player.turn = turn; this.world.people.moss?.g.position.set(this.X + x + (x > 0 ? -1.1 : 1.1), 0, z + .5); this.world.inside = { x: this.X, w: R.w, d: R.d }; this.world.cut = true; this.world.yaw = 0; this.near = null; if (!this.run.known.includes(id)) this.run.known.push(id);
    for (let i = 0; i < 16; i++) this.motes.push(this.box((i * 5.3 % R.w) - R.w / 2, 1 + i * .37 % 2.6, (i * 3.7 % R.d) - R.d / 2, .05, .05, .05, 0xffe9c0, { glow: true }));
  }
  hall(from) {
    const r = this.run; const open = r.done.library, gate = r.done.gate, own = r.done.front; this.shell(16, 11, { west: 1, ...(open ? { east: -2 } : {}), ...(gate ? { north: [4.8] } : {}) });
    // The front door, with its gold lock.
    this.box(0, 0, -5.42, 3.6, 3.5, .2, DARK); for (const s of [-1, 1]) this.box(s * .84, .05, -5.34, 1.6, 3.3, .2, WOOD); for (const y of [.7, 2.5]) this.box(0, y, -5.26, 3.4, .2, .14, IRON); this.box(0, 1.3, -5.2, .5, .6, .18, GOLD); this.box(0, 1.42, -5.12, .12, .26, .08, 0x15191b);
    if (!own) this.thing('front', 0, -4.6, 2.9, { name: 'the front door' });
    // The notice board, with the cook's note.
    this.box(-4.6, 1.2, -5.44, 1.9, 1.4, .14, WOOD); if (!r.done.note) this.box(-4.6, 1.5, -5.35, .7, .85, .06, 0xfff8e2); else this.box(-4.6, 1.5, -5.35, .7, .85, .06, 0xd9cfae); if (!own) this.thing('note', -4.6, -4.6, 3, { name: 'the note', verb: 'Read' });
    // The table is set for twelve.
    this.box(0, .72, .4, 8, .2, 2, WOOD); this.wall(0, .4, 8, 2, .92); for (const a of [-3.6, 3.6]) for (const b of [-.3, 1.1]) this.box(a, 0, b, .3, .72, .3, DARK);
    for (let i = 0; i < 6; i++) for (const b of [-.25, 1.05]) { this.box(-3.4 + i * 1.36, .92, b, .5, .05, .5, 0xd8d4c8); this.box(-3.4 + i * 1.36, .97, b, .26, .02, .26, 0xb9b3a4); } for (const x of [-2, 2]) { this.box(x, .92, .4, .16, .5, .16, 0xe8e2d0); this.flames.push(this.box(x, 1.42, .4, .12, .2, .12, 0xffb52e, { glow: true })); }
    for (let i = 0; i < 6; i++) for (const b of [-1.25, 2.05]) { const x = -3.4 + i * 1.36; this.box(x, 0, b, .6, .5, .5, DARK); this.wall(x, b, .6, .5, .5); }
    if (!own) this.thing('table', 0, 2.2, 2, { name: 'the long table', r: 1.5 });
    // A small table with the jug on it.
    this.box(5.9, 0, 3.7, 1.3, .8, 1.1, WOOD, { solid: true }); if (!r.bag.includes('jug')) { this.jugAt = [this.box(5.9, .8, 3.7, .42, .5, .42, 0x6fa8c9), this.box(5.9, 1.3, 3.7, .3, .12, .3, 0x5a90b0), this.box(6.2, .92, 3.7, .12, .3, .1, 0x5a90b0)]; this.thing('jug', 5.9, 3.7, 1.9, { name: 'the jug', verb: 'Take' }); }
    // An empty stand. Somebody very big stood here.
    this.box(-6.6, 0, 4.1, 1.8, .4, 1.5, 0x6b6878, { solid: true }); for (const s of [-.36, .36]) this.box(-6.6 + s, .4, 4.1, .46, .03, .9, 0xb9b3a4); if (!own) this.thing('stand', -6.6, 4.1, 1.7, { name: 'the empty stand', r: 1.8 });
    // The library door has a bronze lock. The gate to the tower has lost its handle.
    if (open) { this.sign(7.9, -2, 'east'); this.box(7.9, 0, -3.5, .2, 2.8, .9, 0x7a4a5a); this.doors.push({ to: 'library', hit: p => p.x > this.X + 8.25 && p.z < 0 }); }
    else { this.box(8.02, 0, -2, .2, 3, 2.3, DARK); this.box(7.92, .05, -2, .14, 2.8, 2, 0x7a4a5a); this.box(7.8, 1.2, -1.4, .16, .5, .42, BRONZE); this.thing('library', 7.2, -2, 2.5, { name: 'the library door' }); }
    if (gate) { this.arrow3(4.8, -4.9); this.doors.push({ to: 'tower', hit: p => p.z < -5.75 }); for (let i = -3; i < 4; i++) this.box(4.8 + i * .32, 2.6, -5.4, .1, .6, .12, IRON); }
    else { for (let i = -3; i < 4; i++) this.box(4.8 + i * .32, 0, -5.4, .1, 3, .12, IRON); for (const y of [.8, 2]) this.box(4.8, y, -5.4, 2.2, .12, .14, IRON); this.thing('gate', 5, -4.6, 2.7, { name: 'the iron gate', r: 1.7 }); }
    // The wheel with the square hole. It opens the gate, and it also lets the big magnet down.
    { const [x] = WHEEL; for (const a of [0, .79, 1.57, 2.36]) this.box(x, 1.35, -5.3, 1, .12, .1, IRON).rotation.z = a; this.box(x, 1.28, -5.24, .26, .26, .14, 0x15191b); this.box(x + .5, 2, -5.42, .08, 2.2, .08, IRON); if (gate) this.box(x, 1.2, -5.1, .16, .16, .5, 0x8a939e); }
    // Soft cushions, and three rugs.
    [[0, 0, 0xd64933], [.7, .1, 0x3f7fc4], [-.7, .12, 0xffc247], [.3, .55, 0x4f9a4c], [-.35, .5, 0xb4508a], [0, -.5, 0xf0932e]].forEach(([a, b, c], i) => { this.box(PILE[0] + a, i > 3 ? .3 : 0, PILE[1] + b, .8, .32, .7, c).rotation.y = i; }); if (!own) this.thing('cushions', PILE[0], PILE[1], 1.5, { name: 'the cushions', r: 1.3 });
    [[0x3f7fc4, 0x27568c], [0x4f9a4c, 0x2f6b35], [RED, 0x7a1f28]].forEach(([c, e], i) => this.rug(...RUG_AT[i], 2.5, 1.9, c, e));
    for (const x of [-3, 3]) this.banner(x > 0 ? 2.9 : -2.9, -5.42, x > 0 ? 0x27568c : RED);
    this.sign(-7.9, 1, 'west'); for (const [x, z] of [[-2.05, -5.3], [2.05, -5.3], [-6.4, -5.3]]) this.torch(x, z); for (const x of [-1, 1]) this.box(x * 7.1, 0, -4.9, .9, 4, .9, 0xa5a1b0, { solid: true });
    this.spark('hall-0', -4.3, .8, 4.8); this.spark('hall-1', 0, 1.7, .4); this.spark('hall-2', 7.2, .8, 1.2);
    this.doors.push({ to: 'kitchen', hit: p => p.x < this.X - 8.25 });
    return from === 'kitchen' ? [-6.7, 1, Math.PI / 2] : from === 'library' ? [6.7, -2, -Math.PI / 2] : from === 'tower' ? [4.8, -4.2, 0] : [0, -3.6, 0];
  }
  kitchen() {
    const r = this.run; this.shell(14, 10, { east: 0 });
    // The oven, with the warm pot on top.
    this.box(-1.6, 0, -4.3, 2.4, 1.05, 1.3, 0x4d4a55, { solid: true }); this.flames.push(this.box(-1.6, .2, -3.66, 1.1, .5, .06, 0xff8d24, { glow: true })); this.box(-1.6, 1.05, -4.3, 1.1, .75, .9, 0x31343c); this.box(-1.6, 1.72, -4.3, .9, .1, .72, 0x9fd8ea); this.thing('pot', -1.6, -3.9, 2.7, { name: 'the big pot' }); this.steam = [0, 1, 2].map(i => this.box(-1.8 + i * .2, 2, -4.3, .14, .14, .14, 0xe8f4f8, { glow: true }));
    // The sink, with cold water.
    this.box(6.3, 0, 3.4, 1.2, .95, 1.5, 0x8f9793, { solid: true }); this.box(6.2, .9, 3.4, .8, .08, 1, 0x6fc0e0); this.box(6.7, .95, 3.4, .14, .7, .14, IRON); this.box(6.5, 1.55, 3.4, .5, .12, .14, IRON); this.thing('tap', 6, 3.4, 2.3, { name: 'the cold tap' });
    // The window.
    this.box(3, 1.3, -4.98, 1.8, 1.5, .1, 0x1d2b52, { glow: true }); this.box(3.4, 2.1, -4.92, .4, .4, .06, 0xfff6d0, { glow: true }); this.box(3, 1.3, -4.9, .1, 1.5, .06, DARK); this.box(3, 2, -4.9, 1.8, .1, .06, DARK);
    // Shelves with empty jars.
    for (const y of [1.2, 2.1]) { this.box(-5.6, y, -4.75, 2, .12, .5, WOOD); for (let i = 0; i < 4; i++) this.box(-6.3 + i * .46, y + .12, -4.75, .28, .4, .28, [0xcfe3e0, 0xe0c9a0, 0xcfe3e0, 0xd9a08a][i]); } this.thing('jars', -5.9, -4, 3, { name: 'the jars', r: 1.5 });
    // A table in the middle, with the cook's card.
    this.box(-1, .72, 1.2, 3.4, .2, 1.6, WOOD); this.wall(-1, 1.2, 3.4, 1.6, .92); for (const a of [-2.4, .4]) this.box(a, 0, 1.2, .3, .72, 1.2, DARK); this.box(-1.7, .92, 1.3, .9, .12, .6, 0xc79a62); this.box(-.4, .92, 1.1, .5, .03, .7, 0xfff8e2);
    this.box(-6.2, 0, 3.6, 1.1, 1.1, 1.1, 0x9a6538, { solid: true }); this.box(-5, 0, 4.1, .9, .9, .9, 0xa8713f, { solid: true });
    // Three buckets of ice. Only one has the key in it.
    this.ice = {}; for (const [id, [x, z]] of Object.entries(BUCKETS)) { const open = r.done['ice-' + id]; this.box(x, 0, z, .95, .7, .95, 0x7a5a3a, { solid: true }); this.box(x, .5, z, 1.02, .1, 1.02, IRON); this.ice[id] = this.box(x, open ? .56 : .6, z, .8, open ? .08 : .5, .8, open ? 0x5fb4d8 : 0xc8ecfa); if (!open) this.thing('ice-' + id, x, z, 1.9, { name: 'the bucket of ice', r: 1.8 }); }
    this.sign(6.9, 0, 'east'); for (const [x, z] of [[.6, -4.8], [5.6, -4.8], [-3.6, -4.8]]) this.torch(x, z);
    this.spark('kitchen-0', -6.2, 1.9, 3.6); this.spark('kitchen-1', 3, .8, 3.6); this.spark('kitchen-2', -6, .8, -1);
    this.doors.push({ to: 'hall', hit: p => p.x > this.X + 7.25 }); return [5.6, 0, -Math.PI / 2];
  }
  library(from) {
    const r = this.run, back = r.done.passage, set = BOOKS[r.book].books; this.shell(14, 10, { west: 0, ...(back ? { north: [4] } : {}) });
    const COVER = [0xa8323a, 0x2f6b8a, 0x4f7a3f, 0xb9822a, 0x6a4a8a, 0x8a5a33], shelf = (x, z = -4.7) => { this.box(x, 0, z, 2.2, 3.4, .55, DARK); for (let y = 0; y < 4; y++) { this.box(x, .12 + y * .82, z + .06, 2, .7, .5, 0x2c1c12); for (let i = 0, a = -.9; a < .8; i++) { const w = .14 + (i * 7 + y * 3) % 4 * .04, h = .46 + (i * 5 + y) % 3 * .08; this.box(x + a + w / 2, .14 + y * .82, z + .2, w - .02, h, .3, COVER[(i * 3 + y * 5) % 6]); a += w; } } };
    for (const x of [-6, 6.1]) shelf(x); if (back) { this.box(4, -.99, -5.2, 2.2, 1, 1.6, 0x3a3444); shelf(1.75); this.arrow3(4, -4.4); this.doors.push({ to: 'cellar', hit: p => p.z < -5.25 }); this.wall(1.75, -4.7, 2.2, .55); } else { shelf(4); this.wall(4, -4.7, 2.2, .55); } this.wall(-6, -4.7, 2.2, .55); this.wall(6.1, -4.7, 1.9, .55);
    // Three special books on their own shelf. How thick they are matters, so they are easy to see.
    this.box(-2.2, 0, -4.4, 5, .9, .9, WOOD, { solid: true }); this.box(-2.2, .9, -4.75, 5, 2.1, .14, DARK); r.bookAt ??= [0, 1, 2].sort(() => pick([-1, 1]));
    r.bookAt.forEach((k, i) => { const [name, thick] = set[k], x = -3.9 + i * 1.7, w = [.26, .6, 1.05][thick - 1]; this.box(x, .9, -4.4, w, 1.25, .6, [0x3f7fc4, 0xd64933, 0x4f9a4c][i]); this.box(x, .95, -4.36, w - .1, 1.15, .56, 0xfff8e2); this.box(x, 1.02, -4.12, w, .1, .06, GOLD); this.label(name[0].toUpperCase() + name.slice(1), x, 2.5, -4.4, 1.3, .42); if (!back) this.thing('book-' + k, x, -3.6, 3.1, { name: `the book about ${name}`, verb: 'Pull', r: 1.25 }); });
    // The desk with the diary, and the lamp with the magnet.
    this.box(-3.4, 0, 2, 2.6, .9, 1.3, WOOD, { solid: true }); this.box(-3.4, .9, 2, .9, .08, .6, 0x7a3a2a); this.box(-3.4, .98, 2, .8, .03, .5, 0xfff8e2); this.box(-2.5, .9, 1.8, .12, .3, .12, 0xe8e2d0); this.flames.push(this.box(-2.5, 1.2, 1.8, .1, .18, .1, 0xffb52e, { glow: true })); this.haze(-2.5, 1.3, 2, 1.8, 0xffb052); this.box(-3.4, 0, 3.4, .7, .6, .6, DARK, { solid: true }); this.thing('diary', -3.4, 2, 2, { name: 'the open diary', verb: 'Read' });
    this.box(1.3, 0, 3.6, .5, .16, .5, IRON); this.box(1.3, .16, 3.6, .1, 1.9, .1, IRON); this.box(1.3, 2.05, 3.6, .7, .4, .7, 0xffe0a0, { glow: true }); this.wall(1.3, 3.6, .5, .5, 2.4); this.haze(1.3, .04, 3.6, 4, 0xffc070, true);
    if (!r.done.magnet) { this.magnetAt = [this.box(1.3, 1.2, 3.72, .42, .14, .16, 0xd64933), this.box(1.16, 1, 3.72, .14, .2, .16, 0xd64933), this.box(1.44, 1, 3.72, .14, .2, .16, 0xd64933), this.box(1.16, .9, 3.72, .14, .1, .16, 0xffffff), this.box(1.44, .9, 3.72, .14, .1, .16, 0xffffff)]; this.thing('magnet', 1.3, 3.6, 2.9, { name: 'the magnet', verb: 'Take' }); }
    this.box(4.6, 0, 2.4, .7, .5, .7, DARK, { solid: true }); this.box(4.6, .6, 2.4, .8, .8, .8, 0x3f8fb0).rotation.y = .6; this.box(4.6, .75, 2.4, .84, .3, .5, 0x5c9a4f).rotation.y = .4; this.thing('globe', 4.6, 2.4, 2.1, { name: 'the old globe', r: 1.5 });
    this.box(6.96, 1.1, -.6, .1, 1.7, 2, 0x1d2b52, { glow: true }); this.shaft(5.9, 1.4, -.6, 1.4, 3.6, -.7); this.haze(4.9, .03, -.6, 3.4, 0x9fb8ff, true); for (const z of [-2, .8]) this.box(6.7, 0, z, .3, 3.3, .8, 0x7a2f4a); this.hide(6.2, .9, 'behind the curtain');
    this.rug(1, 0, 4.4, 2.8, 0x6a3a5a, 0x4a2640); for (const x of [-.7, 2.7]) this.torch(x > 0 ? 2.68 : .72, -4.8, 2.7); this.sign(-6.9, 0, 'west'); this.doors.push({ to: 'hall', hit: p => p.x < this.X - 7.25 });
    this.spark('library-0', -6, .8, 4); this.spark('library-1', 5.8, .8, 4.2); this.spark('library-2', 1, .8, -.4); return from === 'cellar' ? [4, -3.6, 0] : [-5.6, 0, Math.PI / 2];
  }
  cellar(from) {
    const r = this.run; this.shell(16, 9, { west: -1, east: 0 }); for (let i = 0; i < 3; i++) this.box(-7.7 - i * .3, 0, -1, .32, .2 + i * .22, 2, 0x5a5262);
    this.box(-6.9, 1.2, -4.44, 1.2, 1.2, .12, WOOD); this.box(-6.9, 1.4, -4.36, .7, .8, .05, 0xfff8e2); this.thing('barrels', -6.9, -3.7, 2.9, { name: 'the note', verb: 'Read', r: 1.3 });
    for (let i = 0; i < 6; i++) { const x = -5 + i * 2, red = i === r.barrel[0]; this.barrel(x, -3.6, red ? 0xc23a3a : 0x9a6538, true); if (!r.done.string) this.thing('barrel-' + i, x, -3, 2.1, { name: red ? 'the red barrel' : 'a barrel', verb: 'Open', r: 1.15 }); }
    // The drain in the floor. The water goes when somebody uses the pump.
    this.box(-.6, -.99, 1.9, 2, 1.01, 2, 0x4a4454); this.water = this.box(-.6, .01, 1.9, 1.6, .03, 1.6, 0x4fb0dc, { glow: true }); this.water.visible = !r.done.pump; this.box(-.6, .015, 1.9, 1.6, .012, 1.6, 0x0c0a12, { glow: true }); for (let i = -2; i < 3; i++) this.box(-.6 + i * .36, .05, 1.9, .07, .06, 1.7, IRON); if (!r.done.fish) this.shine = this.box(-.5, .03, 2, .3, .02, .1, 0xcfd8e0, { glow: true }); this.thing('drain', -.6, 1.9, 1.3, { name: 'the drain', r: 1.6 });
    this.box(2.6, 0, 2, .8, .5, .8, IRON, { solid: true }); this.box(2.6, .5, 2, .36, 1.1, .36, 0x4f8a7a); this.lever = this.box(2.95, 1.5, 2, 1.2, .14, .14, 0xd64933); this.box(1.6, .1, 2, 1.7, .16, .16, 0x4f8a7a); this.thing('pump', 2.6, 2, 2.5, { name: 'the pump', verb: r.done.pump ? 'Look' : 'Push', r: 1.6 });
    for (const [x, z, h] of [[-6.6, 3.2, 1], [-5.6, 3.6, .8], [-6.4, 2.2, .7]]) this.box(x, 0, z, .95, h, .95, 0xa8713f, { solid: true }); for (let i = 0; i < 5; i++) this.box(-3.6 + i * .5, 3.2 - i % 2 * .1, -4.4, .34, .3, .3, 0xb9822a);
    this.barrel(6.2, 3, 0x6b4a30, false); this.hide(6.2, 3, 'in the empty barrel'); for (const x of [-4, 0, 4]) this.torch(x, -4.3, 2.4); for (const x of [-4.6, 4.6]) this.box(x, 0, -4.2, .8, 4, .6, 0x7a7488);
    this.sign(-7.9, -1, 'west'); this.sign(7.9, 0, 'east'); this.doors.push({ to: 'library', hit: p => p.x < this.X - 8.25 }, { to: 'armoury', hit: p => p.x > this.X + 8.25 });
    this.spark('cellar-0', -3.6, .8, 3.6); this.spark('cellar-1', 4.4, .8, 3.6); this.spark('cellar-2', 4.4, .8, -1); return from === 'armoury' ? [6.6, 0, -Math.PI / 2] : [-6.4, -1, Math.PI / 2];
  }
  barrel(x, z, c, lid) { this.box(x, 0, z, .9, 1.15, .9, c, { solid: true }); this.box(x, .12, z, 1, .9, .7, c); this.box(x, .12, z, .7, .9, 1, c); for (const y of [.2, .84]) this.box(x, y, z, 1.03, .1, 1.03, IRON); this.box(x, 1.12, z, .74, .06, .74, lid ? DARK : 0x120c08); }
  // The shields on the wall are the number of the lock.
  wallShields() { const q = this.run.shields; for (const m of this.extra) this.group.remove(m); this.extra = []; const C = [0xd64933, 0x3f7fc4, 0xffc247, 0x4f9a4c]; for (let y = 0; y < q.rows; y++) for (let i = 0; i < q.wide; i++) { const x = (i - (q.wide - 1) / 2) * .78, h = 3.3 - y * .66; this.extra.push(this.box(x, h, -4.9, .52, .5, .1, C[y]), this.box(x, h - .08, -4.9, .3, .1, .1, C[y]), this.box(x, h + .16, -4.83, .16, .16, .06, 0xffffff)); } }
  armoury() {
    const r = this.run; this.shell(14, 10, { west: 0 }); this.box(0, .95, -4.98, 6.8, 2.95, .06, 0x4a3a44); this.wallShields();
    this.box(0, 0, -3.9, 1.9, .75, 1, WOOD, { solid: true }); this.lid = this.box(0, .75, -3.9, 1.96, .3, 1.06, 0x9a6538); for (const x of [-.7, .7]) this.box(x, 0, -3.88, .16, .8, 1.06, IRON); this.box(0, .45, -3.36, .5, .4, .08, GOLD); if (r.done.chest) { this.lid.position.y += .5; this.lid.position.z -= .5; this.lid.rotation.x = -1.1; } this.thing('chest', 0, -3.4, 2, { name: 'the chest', verb: r.done.chest ? 'Look' : 'Open', r: 1.6 });
    // Suits of armour. Only one holds the shiny shield.
    [[-3.9, -4.2], [4.6, -3.6], [6, -.9]].forEach(([x, z], i) => { const c = i === 1 ? 0x9fb0c0 : 0x6f7a86; this.box(x, 0, z, 1.1, .2, 1, 0x5a5262, { solid: true }); for (const s of [-.2, .2]) this.box(x + s, .2, z, .26, .7, .34, c); this.box(x, .9, z, .8, .8, .5, c); this.box(x, 1.75, z, .5, .5, .48, c); this.box(x, 1.93, z + .23, .4, .1, .06, 0x15191b); this.box(x, 2.25, z, .08, .3, .4, i === 1 ? GOLD : 0x4a4454); for (const s of [-.52, .52]) this.box(x + s, .95, z + .1, .22, .7, .3, c); this.wall(x, z, 1, .8, 2.4); });
    if (!r.done.shield) { this.shieldAt = [this.box(4.6, .7, -3.1, .9, 1, .1, 0xeef6fa), this.box(4.6, .5, -3.1, .5, .3, .1, 0xeef6fa), this.box(4.6, 1.05, -3.03, .3, .3, .05, 0x9fe4ff, { glow: true }), this.haze(4.6, 1.2, -2.9, 2.2, 0xbfe4ff)]; this.thing('glove', 4.6, -3, 2.8, { name: 'the suit of armour', r: 1.7 }); }
    this.box(-5.6, 1.2, 3.4, 2, .14, .5, WOOD); for (const x of [-6.4, -4.8]) this.box(x, 0, 3.4, .16, 1.3, .4, DARK); for (let i = 0; i < 4; i++) { this.box(-6.2 + i * .42, .25, 3.5, .1, 1.2, .08, 0xe0c48c); this.box(-6.2 + i * .42, 1.36, 3.5, .3, .08, .1, 0xd9722e); } this.wall(-5.6, 3.4, 2, .5, 1.4); this.thing('swords', -5.6, 2.9, 2.3, { name: 'the wooden swords', r: 1.6 });
    this.box(3.6, 0, 3.5, 1.9, 1.8, .24, 0x27568c, { solid: true }); this.box(3.6, .5, 3.64, .8, .8, .1, GOLD); this.box(3.6, .7, 3.7, .4, .4, .08, 0x27568c); this.hide(3.6, 2.9, 'behind the big shield');
    this.rug(0, .4, 5, 3, 0x3a4a6a, 0x27344e); for (const x of [-5.6, 6.2]) this.torch(x, -4.8); this.banner(-6.4, -4.93, 0x2f6b35); this.sign(-6.9, 0, 'west'); this.doors.push({ to: 'cellar', hit: p => p.x < this.X - 7.25 });
    this.spark('armoury-0', -2.6, .8, 4); this.spark('armoury-1', 6, .8, 3.8); this.spark('armoury-2', 0, .8, .6); return [-5.6, 0, Math.PI / 2];
  }
  tower() {
    const r = this.run; this.shell(14, 10, { west: 3.4 });
    // The great clock. Its long hand shows the minutes.
    this.box(0, .2, -4.96, 4.4, 3.8, .08, 0x5a4a3a); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; this.box(Math.sin(a) * 1.62, 2.1 + Math.cos(a) * 1.62 - .12, -4.86, i % 3 ? .16 : .28, i % 3 ? .16 : .28, .06, i % 3 ? 0xe8d8b0 : GOLD); } for (const a of [0, .4, .8, 1.2]) this.box(0, .7, -4.92, 1.16, 2.8, .05, 0xf4e8cc).rotation.z = a * 1.96; this.hands = [this.box(0, 1.6, -4.8, .13, 1, .05, 0x2c1c12), this.box(0, 1.35, -4.76, .1, 1.5, .05, 0xa8323a)]; this.box(0, 1.98, -4.72, .24, .24, .06, GOLD); this.setClock(r.done.clock ? r.mins : 0); if (!r.done.clock) this.thing('clock', 0, -4, 3.6, { name: 'the big clock', verb: 'Set', r: 1.9 });
    this.box(-4.6, 0, -3.8, 2, .9, 1, WOOD, { solid: true }); this.box(-4.6, .4, -3.1, 1.2, .3, .6, DARK); for (let i = 0; i < 7; i++) this.box(-5.05 + i * .15, .6, -3.05, .1, .26, .4, i % 2 ? 0xfff8e2 : 0xf0dfc0); for (let i = 0; i < 4; i++) this.box(-5.2 + i * .4, .9, -3.9 + i % 2 * .2, .34, .05 + i * .03, .24, 0xfff8e2).rotation.y = i; this.thing('letters', -4.6, -3, 2.2, { name: 'the open drawer', verb: 'Read', r: 1.6 });
    // The bell, the ladder and the trunk stand in a row, with three stars on the floor.
    this.box(-4.6, .5, .6, 1.4, 1, 1.4, 0xe0a21c); this.box(-4.6, 1.4, .6, 1, .6, 1, 0xffc247); this.box(-4.6, .4, .6, 1.7, .2, 1.7, 0xc98a1c); this.box(-4.6, 2, .6, .2, 2.6, .2, WOOD); this.box(-4.6, 0, .6, .3, .4, .3, DARK); this.wall(-4.6, .6, 1.5, 1.5, 2); this.thing('bell', -4.6, 1.2, 2.5, { name: 'the giant bell', r: 1.35 });
    for (const s of [-.35, .35]) this.box(s, 0, .6, .12, 4.2, .14, WOOD); for (let i = 0; i < 7; i++) this.box(0, .35 + i * .58, .62, .7, .1, .12, 0xb67c4b); this.wall(0, .6, .9, .3, 4); this.thing('ladder', 0, .9, 1.7, { name: 'the ladder', r: 1.05 });
    this.box(4.6, 0, .6, 1.7, .8, 1.1, 0x7a4a5a, { solid: true }); this.box(4.6, .8, .6, 1.76, .24, 1.16, 0x935a6c); for (const s of [-.5, .5]) this.box(4.6 + s, 0, .6, .16, 1.06, 1.2, GOLD); this.thing('trunk', 4.6, 1, 1.9, { name: 'the trunk', r: 1.35 });
    [[-2.3, .7], [2.3, .7], [0, 2.7]].forEach(([x, z], i) => { for (const a of [0, .785]) this.box(x, .005, z, .9, .02, .9, r.done.clock ? 0xdfeaff : 0x8f8aa0, { glow: true }).rotation.y = a; if (r.done.clock) { this.shaft(x, 2.4, z, .9, 4.8); this.haze(x, .05, z, 2.8, 0x9fb8ff, true); } if (r.done.clock && !r.done.moon) this.thing('star-' + i, x, z, 1.6, { name: 'the star on the floor', r: 1 }); });
    // The cage with the gold key.
    this.box(4.7, 0, -3.8, 1.2, 1, 1, 0x6b6878, { solid: true }); for (const a of [-.4, -.13, .13, .4]) this.box(4.7 + a, 1, -3.4, .05, 1, .05, 0xdfe6ec); this.box(4.7, 2, -3.8, 1.1, .1, .9, 0xdfe6ec); for (const a of [-.4, .4]) this.box(4.7 + a, 1, -4.2, .05, 1, .05, 0xdfe6ec); if (!r.done.moon) this.keyAt = [this.box(4.7, 1.2, -3.8, .14, .5, .1, GOLD, { glow: true }), this.box(4.7, 1.6, -3.8, .36, .3, .1, GOLD, { glow: true })]; this.thing('cage', 4.7, -3.2, 2.9, { name: 'the silver cage', r: 1.7 });
    for (const x of [-6.3, 6.3]) { this.box(x, 1.4, -4.96, 1, 1.9, .08, 0x1d2b52, { glow: true }); this.box(x, 1.4, -4.9, .1, 1.9, .06, DARK); } this.box(6.1, 2.6, -4.9, .3, .3, .06, 0xfff6d0, { glow: true }); for (const x of [-2.6, 2.6]) this.torch(x, -4.8);
    this.box(5.4, 0, 3.9, 1.4, 1, 1.1, 0xa8713f, { solid: true }); this.box(5.4, .98, 3.9, 1.1, .05, .8, 0x120c08); this.hide(5.4, 3.9, 'in the empty box'); for (const [x, z] of [[-5.9, -1], [6, -1.4]]) { this.box(x, 0, z, .8, .8, .2, 0xc98a1c).rotation.y = .5; }
    this.sign(-6.9, 3.4, 'west'); this.doors.push({ to: 'hall', hit: p => p.x < this.X - 7.25 }); this.spark('tower-0', 2.6, .8, 4.2); this.spark('tower-1', 6.3, .8, 1.8); this.spark('tower-2', -2.4, .8, -2); return [-5.6, 3.4, Math.PI / 2];
  }
  // 7 o'clock and some minutes.
  setClock(mins) { this.hands.forEach((m, i) => { const a = i ? mins / 60 * Math.PI * 2 : (7 + mins / 60) / 12 * Math.PI * 2, l = i ? .72 : .46; m.position.set(this.X + Math.sin(a) * l, 2.1 + Math.cos(a) * l, m.position.z); m.rotation.z = -a; }); }
  // A place to hide. It can only be used while Sir Clank is near.
  hide(x, z, where) { this.thing('hide', x, z, 2.7, { name: where, verb: 'Hide', r: 2.3, hiding: true }); }
  // Sir Clank comes. Returns false in a room where he never walks.
  call(warn) { if (!WALK[this.id] || this.visit) return false; this.visit = new Visit(this, WALK[this.id], warn); return true; }
  dismiss() { if (this.visit?.knight) this.group.remove(this.visit.knight.g); this.visit = null; this.hidden = null; }
  // A strip of light on the floor shows an open doorway.
  sign(x, z, side) { const k = side === 'west' ? -1 : 1; this.box(x + k * .3, -.99, z, 2, 1, 2, FLOOR[0]); this.arrows.push([0, 1, 2].map(i => this.box(x - k * (.4 + i * .45), .01, z, .2, .03, .8 - i * .2, GOLD, { glow: true }))); }
  // The same for a doorway in the back wall.
  arrow3(x, z) { this.box(x, -.99, -this.R.d / 2 - .6, 2, 1, 1.6, FLOOR[0]); for (const i of [0, 1, 2]) this.box(x, .01, z + i * .42, .8 - i * .2, .03, .16, GOLD, { glow: true }); }

  boxes() { return this.solids; }
  // The player walks. Returns the room behind a doorway when one was reached.
  update(dt, p) {
    this.idle += dt; this.run.secs += dt;
    for (const s of this.sparks) if (!s.got && Math.hypot(p.x - s.x, p.z - s.z) < (this.bell ? 2.2 : .75) && Math.abs(p.y + .7 - s.y) < (this.bell ? 2 : 1)) { s.got = true; s.m.visible = false; this.run.got.push(s.k); play('spark'); this.world.burst(s.x, s.y, s.z, 0xfff3a0, 8); this.onSpark?.(); }
    let best = null, far = 9; for (const t of this.things) { const d = Math.hypot(p.x - t.x, p.z - t.z); if (d < t.r && d < far && !t.gone && !!t.hiding === !!this.visit) { far = d; best = t; } }
    if (best !== this.near) { this.near = best; this.onNear?.(); }
    return this.doors.find(d => d.hit(p))?.to;
  }
  // Moves on its own, also while a panel is open.
  live(dt) {
    this.clock += dt; const t = this.clock; this.flames.forEach((m, i) => { m.scale.y = (m.userData.h ??= m.scale.y) * (1 + Math.sin(t * 11 + i * 2) * .16); });
    for (const g of this.things) { const on = g === this.near, seen = this.run.seen.includes(g.id); g.mark.visible = !g.gone && !!g.hiding === !!this.visit; g.mark.material = this.mat(seen ? 0xd8e4ea : GOLD, true); g.mark.rotation.y = t * 2; g.mark.position.y = g.h + Math.sin(t * 3 + g.x) * .1; g.mark.scale.setScalar(on ? 1.7 : seen ? .7 : 1.15); }
    for (const s of this.sparks) { s.m.rotation.y = t * 3; s.m.position.y = s.y + Math.sin(t * 2.4 + s.x) * .1; }
    for (const l of this.arrows) l.forEach((m, i) => m.scale.x = .12 + .14 * Math.max(0, Math.sin(t * 4 - i))); this.motes.forEach((m, i) => { m.position.y = .5 + (t * .12 + i * .37) % 3; m.position.x += Math.sin(t * .6 + i) * dt * .12; }); this.steam?.forEach((m, i) => { const u = (t * .5 + i / 3) % 1; m.position.y = 2 + u * 1.1; m.scale.setScalar(.2 * (1 - u) + .02); });
  }
  drop(id) { const t = this.things.find(t => t.id === id); if (t) { t.gone = true; t.mark.visible = false; if (this.near === t) { this.near = null; this.onNear?.(); } } }
  // The thing that was tapped on the screen, if there is one.
  tapped(x, y) { const v = new THREE.Vector3(); let best = null, far = 80; for (const t of this.things) if (!t.gone && !!t.hiding === !!this.visit) for (const h of [t.h, t.h / 2]) { v.set(t.x, h, t.z).project(this.world.cam); const d = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y); if (d < far) { far = d; best = t; } } return best; }
  melt(id) { const m = this.ice[id]; m.material = this.mat(0x5fb4d8); m.scale.y = .08; m.position.y = .6; this.world.burst(m.position.x, 1, m.position.z, [0xc8ecfa, 0x5fb4d8, 0xffffff], 20); this.drop('ice-' + id); }
  clear() { if (this.group) { this.world.scene.remove(this.group); this.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.userData.own) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); } this.group = null; this.things = []; this.solids = []; this.sparks = []; this.doors = []; this.motes = []; this.arrows = []; this.steam = null; }
  remove() { this.clear(); for (const m of this.mats.values()) m.dispose(); this.gem.dispose(); this.soft?.dispose(); this.sheet?.dispose(); this.world.inside = null; }
}

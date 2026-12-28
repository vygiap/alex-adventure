// Chapter 9: the castle. Rooms to walk around in, things to look at, a bag of objects, and clues that tell where each object goes.
// This file knows the rooms and the rules of the puzzles. main.js shows the panels and the buttons.
import * as THREE from '../vendor/three.module.min.js';
import { pick, int } from './chance.js';
import { play } from './ui.js';

const X0 = 800, APART = 60, DOOR = 1.1; // The rooms stand far from camp and from each other. Only one is shown at a time.
const STONE = [0x8d8a99, 0x827f8f, 0x9794a3], FLOOR = [0x6f6474, 0x7a6e7e], WOOD = 0x8a5a33, DARK = 0x5f3d24, IRON = 0x59606b, GOLD = 0xffc247, BRONZE = 0xc27a3a, RED = 0xa8323a;
export const ROOMS = { hall: { name: 'Great Hall', w: 16, d: 11, at: 0 }, kitchen: { name: 'Kitchen', w: 14, d: 10, at: 1 }, library: { name: 'Library' }, cellar: { name: 'Cellar' }, armoury: { name: 'Armoury' }, tower: { name: 'Clock Tower' } };
// Where the bucket with the key can be. The cook's note names the place in the same words.
export const BUCKETS = { oven: [-4.4, -3.4], window: [3, -3.7], sink: [4.5, 3.6] };

// A new visit. The bucket is in another place each time.
export const visit = hard => ({ on: true, room: 'hall', hard: !!hard, bag: [], jug: 'empty', done: {}, seen: [], got: [], tries: {}, hints: {}, bucket: pick(Object.keys(BUCKETS)), cups: int(3, 9), secs: 0 });
// What to do next. The goal, the hints and the marks on the map all follow from this.
export const step = r => r.done.library ? 'end' : r.bag.includes('bronze') ? 'library' : !r.done.note ? 'note' : !r.bag.includes('jug') ? 'jug' : r.jug !== 'warm' ? 'warm' : 'ice';
export const WHERE = { note: 'hall', jug: 'hall', warm: 'kitchen', ice: 'kitchen', library: 'hall' };

export class Castle {
  constructor(world, run) { Object.assign(this, { world, run, group: null, things: [], solids: [], sparks: [], doors: [], near: null, idle: 0, clock: 0, mats: new Map() }); this.gem = new THREE.OctahedronGeometry(.2); }

  mat(c, glow) { const k = c + (glow ? 'g' : ''); if (!this.mats.has(k)) this.mats.set(k, glow ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c, map: this.world.mat.map })); return this.mats.get(k); }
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
  torch(x, z, y = 2.5) { this.box(x, y, z, .16, .6, .16, DARK); this.flames.push(this.box(x, y + .6, z, .3, .42, .3, 0xff9a2c, { glow: true })); this.box(x, y + .66, z + .06, .16, .22, .22, 0xffe27a, { glow: true }); }

  // Floor and walls. The wall nearest to the camera is only a low step, so the room is always in view.
  shell(w, d, holes = {}) {
    const f = [], s = [], hw = w / 2, hd = d / 2, high = 4;
    for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) f.push([this.X - hw + .5 + x, -.5, -hd + .5 + z, FLOOR[(x + z) % 2]]);
    for (let x = -1; x <= w; x++) { const X = this.X - hw + .5 + x; for (let y = 0; y < high; y++) if (!(holes.north ?? []).some(q => Math.abs(X - this.X - q) < 1 && y < 3)) s.push([X, y + .5, -hd - .5, STONE[(x + y * 2 + 9) % 3]]); s.push([X, -.3, hd + .5, STONE[0]]); }
    for (let z = 0; z < d; z++) for (let y = 0; y < high; y++) for (const [side, X] of [['west', -hw - .5], ['east', hw + .5]]) { const Z = -hd + .5 + z; if (holes[side] !== undefined && Math.abs(Z - holes[side]) < 1.1 && y < 3) continue; s.push([this.X + X, y + .5, Z, STONE[(z + y * 2) % 3]]); }
    this.world.blocks(f, { parent: this.group, shadow: false }); this.world.blocks(s, { parent: this.group, shadow: false });
    this.wall(0, -hd - .5, w + 2, 1); this.wall(0, hd + .5, w + 2, 1); this.wall(0, 0, w + 6, d + 2, 0, -3);
    for (const [side, k] of [['west', -1], ['east', 1]]) { const h = holes[side]; if (h === undefined) this.wall(k * (hw + .5), 0, 1, d); else { const a = h - DOOR + hd, b = hd - h - DOOR; this.wall(k * (hw + .5), -hd + a / 2, 1, a); this.wall(k * (hw + .5), hd - b / 2, 1, b); } }
  }

  // Show a room and stand the player in it. from: the room that the player came out of.
  enter(id, player, from) {
    this.clear(); const R = ROOMS[id]; this.id = this.run.room = id; this.X = X0 + R.at * APART; this.R = R; this.flames = []; this.group = new THREE.Group(); this.world.scene.add(this.group);
    const [x, z, turn] = this[id](from); player.put(this.X + x, 0, z); player.turn = turn; this.world.people.moss?.g.position.set(this.X + x + (x > 0 ? -1.1 : 1.1), 0, z + .5); this.world.inside = { x: this.X, w: R.w, d: R.d }; this.world.cut = true; this.world.yaw = 0; this.near = null;
  }
  hall(from) {
    const r = this.run; this.shell(16, 11, { west: 1 });
    // The front door, with its gold lock.
    this.box(0, 0, -5.42, 3.6, 3.5, .2, DARK); for (const s of [-1, 1]) this.box(s * .84, .05, -5.34, 1.6, 3.3, .2, WOOD); for (const y of [.7, 2.5]) this.box(0, y, -5.26, 3.4, .2, .14, IRON); this.box(0, 1.3, -5.2, .5, .6, .18, GOLD); this.box(0, 1.42, -5.12, .12, .26, .08, 0x15191b);
    this.thing('front', 0, -4.6, 2.7, { name: 'the front door' });
    // The notice board, with the cook's note.
    this.box(-4.6, 1.2, -5.44, 1.9, 1.4, .14, WOOD); if (!r.done.note) this.box(-4.6, 1.5, -5.35, .7, .85, .06, 0xfff8e2); else this.box(-4.6, 1.5, -5.35, .7, .85, .06, 0xd9cfae); this.thing('note', -4.6, -4.6, 3, { name: 'the note', verb: 'Read' });
    // The table is set for twelve.
    this.box(0, .72, .4, 8, .2, 2, WOOD); this.wall(0, .4, 8, 2, .92); for (const a of [-3.6, 3.6]) for (const b of [-.3, 1.1]) this.box(a, 0, b, .3, .72, .3, DARK);
    for (let i = 0; i < 6; i++) for (const b of [-.25, 1.05]) { this.box(-3.4 + i * 1.36, .92, b, .5, .05, .5, 0xd8d4c8); this.box(-3.4 + i * 1.36, .97, b, .26, .02, .26, 0xb9b3a4); } for (const x of [-2, 2]) { this.box(x, .92, .4, .16, .5, .16, 0xe8e2d0); this.flames.push(this.box(x, 1.42, .4, .12, .2, .12, 0xffb52e, { glow: true })); }
    for (let i = 0; i < 6; i++) for (const b of [-1.25, 2.05]) { const x = -3.4 + i * 1.36; this.box(x, 0, b, .6, .5, .5, DARK); this.wall(x, b, .6, .5, .5); }
    this.thing('table', 0, 2.2, 2, { name: 'the long table', r: 1.7 });
    // A small table with the jug on it.
    this.box(5.9, 0, 3.7, 1.3, .8, 1.1, WOOD, { solid: true }); if (!r.bag.includes('jug')) { this.jugAt = [this.box(5.9, .8, 3.7, .42, .5, .42, 0x6fa8c9), this.box(5.9, 1.3, 3.7, .3, .12, .3, 0x5a90b0), this.box(6.2, .92, 3.7, .12, .3, .1, 0x5a90b0)]; this.thing('jug', 5.9, 3.7, 1.9, { name: 'the jug', verb: 'Take' }); }
    // An empty stand. Somebody very big stood here.
    this.box(-6.6, 0, 4.1, 1.8, .4, 1.5, 0x6b6878, { solid: true }); for (const s of [-.36, .36]) this.box(-6.6 + s, .4, 4.1, .46, .03, .9, 0xb9b3a4); this.thing('stand', -6.6, 4.1, 1.7, { name: 'the empty stand', r: 2 });
    // The library door has a bronze lock. The gate to the tower has lost its handle.
    this.box(8.02, 0, -2, .2, 3, 2.3, DARK); this.box(7.92, .05, -2, .14, 2.8, 2, 0x7a4a5a); this.box(7.8, 1.2, -1.4, .16, .5, .42, BRONZE); this.thing('library', 7.2, -2, 2.5, { name: 'the library door' });
    for (let i = -3; i < 4; i++) this.box(4.8 + i * .32, 0, -5.4, .1, 3, .12, IRON); for (const y of [.8, 2]) this.box(4.8, y, -5.4, 2.2, .12, .14, IRON); this.box(6.3, 1.1, -5.36, .5, .5, .2, IRON); this.box(6.3, 1.26, -5.24, .18, .18, .06, 0x15191b); this.thing('gate', 5.2, -4.6, 2.7, { name: 'the iron gate' });
    this.sign(-7.9, 1, 'west'); for (const [x, z] of [[-2.6, -5.3], [2.6, -5.3], [7.2, -5.3], [-7.2, -5.3]]) this.torch(x, z); for (const x of [-1, 1]) this.box(x * 7.1, 0, -4.9, .9, 4, .9, 0xa5a1b0, { solid: true });
    this.box(0, 0, 3.6, 5, .03, 2.2, RED); this.box(0, .01, 3.6, 4.5, .03, 1.8, 0xbf4048);
    this.spark('hall-0', -4.5, .8, 4.6); this.spark('hall-1', 0, 1.7, .4); this.spark('hall-2', 7.2, .8, 1.2);
    this.doors.push({ to: 'kitchen', hit: p => p.x < this.X - 8.25 });
    return from === 'kitchen' ? [-6.7, 1, Math.PI / 2] : [0, -3.6, 0];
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
  // A strip of light on the floor shows an open doorway.
  sign(x, z, side) { const k = side === 'west' ? -1 : 1; this.box(x + k * .3, -.99, z, 2, 1, 2, FLOOR[0]); this.arrow = [0, 1, 2].map(i => this.box(x - k * (.4 + i * .45), .01, z, .2, .03, .8 - i * .2, GOLD, { glow: true })); }

  boxes() { return this.solids; }
  // The player walks. Returns the room behind a doorway when one was reached.
  update(dt, p) {
    this.idle += dt; this.run.secs += dt;
    for (const s of this.sparks) if (!s.got && Math.hypot(p.x - s.x, p.z - s.z) < (this.bell ? 2.2 : .75) && Math.abs(p.y + .7 - s.y) < (this.bell ? 2 : 1)) { s.got = true; s.m.visible = false; this.run.got.push(s.k); play('spark'); this.world.burst(s.x, s.y, s.z, 0xfff3a0, 8); this.onSpark?.(); }
    let best = null, far = 9; for (const t of this.things) { const d = Math.hypot(p.x - t.x, p.z - t.z); if (d < t.r && d < far && !t.gone) { far = d; best = t; } }
    if (best !== this.near) { this.near = best; this.onNear?.(); }
    return this.doors.find(d => d.hit(p))?.to;
  }
  // Moves on its own, also while a panel is open.
  live(dt) {
    this.clock += dt; const t = this.clock; this.flames.forEach((m, i) => { m.scale.y = (m.userData.h ??= m.scale.y) * (1 + Math.sin(t * 11 + i * 2) * .16); });
    for (const g of this.things) { const on = g === this.near, seen = this.run.seen.includes(g.id); g.mark.visible = !g.gone; g.mark.material = this.mat(seen ? 0xd8e4ea : GOLD, true); g.mark.rotation.y = t * 2; g.mark.position.y = g.h + Math.sin(t * 3 + g.x) * .1; g.mark.scale.setScalar(on ? 1.7 : seen ? .7 : 1.15); }
    for (const s of this.sparks) { s.m.rotation.y = t * 3; s.m.position.y = s.y + Math.sin(t * 2.4 + s.x) * .1; }
    this.arrow?.forEach((m, i) => m.scale.x = .12 + .14 * Math.max(0, Math.sin(t * 4 - i))); this.steam?.forEach((m, i) => { const u = (t * .5 + i / 3) % 1; m.position.y = 2 + u * 1.1; m.scale.setScalar(.2 * (1 - u) + .02); });
  }
  drop(id) { const t = this.things.find(t => t.id === id); if (t) { t.gone = true; t.mark.visible = false; if (this.near === t) { this.near = null; this.onNear?.(); } } }
  // The thing that was tapped on the screen, if there is one.
  tapped(x, y) { const v = new THREE.Vector3(); let best = null, far = 80; for (const t of this.things) if (!t.gone) for (const h of [t.h, t.h / 2]) { v.set(t.x, h, t.z).project(this.world.cam); const d = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y); if (d < far) { far = d; best = t; } } return best; }
  melt(id) { const m = this.ice[id]; m.material = this.mat(0x5fb4d8); m.scale.y = .08; m.position.y = .6; this.world.burst(m.position.x, 1, m.position.z, [0xc8ecfa, 0x5fb4d8, 0xffffff], 20); this.drop('ice-' + id); }
  clear() { if (this.group) { this.world.scene.remove(this.group); this.group.traverse(o => o.isInstancedMesh && o.dispose()); } this.group = null; this.things = []; this.solids = []; this.sparks = []; this.doors = []; this.arrow = this.steam = null; }
  remove() { this.clear(); for (const m of this.mats.values()) m.dispose(); this.gem.dispose(); this.world.inside = null; }
}

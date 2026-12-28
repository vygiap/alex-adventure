// Sir Clank, the lonely knight. He walks through the rooms at night, and at the end he guards the front door.
// This file moves him around. castle.js has the rooms, and main.js has the words and the buttons.
import * as THREE from '../vendor/three.module.min.js';
import { play } from './ui.js';

const STEEL = 0x9fb0c0, DEEP = 0x6f8092, TRIM = 0xffc247, PLUME = 0xc8323a, INK = 0x15191b;
const near = (a, b, x, z) => Math.hypot(a - x, b - z);
// Everything of the knight is made of blocks. The helmet and the arms turn on their own.
export class Knight {
  constructor(castle, x, z, turn = 0) {
    const g = this.g = new THREE.Group(), cube = castle.world.cube, box = (w, h, d, a, y, b, c, par = g, glow = false) => { const m = new THREE.Mesh(cube, castle.mat(c, glow)); m.scale.set(w, h, d); m.position.set(a, y, b); m.castShadow = !glow; par.add(m); return m; };
    const part = (a, y, b) => { const p = new THREE.Group(); p.position.set(a, y, b); g.add(p); return p; };
    this.legs = [-1, 1].map(s => { const l = part(s * .34, .95, 0); box(.46, .5, .5, 0, -.2, 0, DEEP, l); box(.4, .5, .44, 0, -.62, 0, STEEL, l); box(.5, .2, .56, 0, -.42, .03, TRIM, l); box(.52, .26, .8, 0, -.82, .1, DEEP, l); return l; });
    box(1.3, 1, .86, 0, 1.45, 0, STEEL); box(1, .72, .1, 0, 1.45, .44, 0xb8c6d2); box(.2, .72, .06, 0, 1.45, .5, TRIM); box(1.34, .2, .9, 0, 1, 0, TRIM); box(1.1, .3, .7, 0, .84, 0, DEEP); box(1.44, .18, .96, 0, 1.96, 0, DEEP);
    this.arms = [-1, 1].map(s => { const a = part(s * .84, 1.84, 0); box(.52, .42, .62, 0, 0, 0, DEEP, a); box(.56, .1, .66, 0, .2, 0, TRIM, a); box(.34, .6, .4, 0, -.42, 0, STEEL, a); box(.42, .4, .46, 0, -.86, 0, DEEP, a); return a; });
    const h = this.head = part(0, 2.08, 0); box(.86, .8, .84, 0, .42, 0, STEEL, h); box(.92, .12, .9, 0, .08, 0, TRIM, h); box(.7, .2, .06, 0, .5, .42, INK, h); for (const s of [-1, 1]) box(.12, .13, .04, s * .16, .5, .46, 0x9fe4ff, h, true); for (const a of [-.2, 0, .2]) box(.06, .2, .05, a, .22, .43, INK, h); box(.12, .5, .9, 0, .92, -.06, PLUME, h); box(.12, .5, .3, 0, .78, -.52, PLUME, h); box(.3, .16, .3, 0, .88, 0, TRIM, h);
    Object.assign(this, { x, z, y: 0, turn, t: 0, walking: false, reach: 0, spin: 0, beat: 0 }); castle.group.add(g); this.X = castle.X; this.pose(0);
  }
  // Walk towards a place in the room. Returns true when he is there.
  go(x, z, step) { const d = near(this.x, this.z, x, z); this.walking = d > .05; if (!this.walking) return true; const to = Math.atan2(x - this.x, z - this.z); this.turn += Math.atan2(Math.sin(to - this.turn), Math.cos(to - this.turn)) * Math.min(1, step * 3); const k = Math.min(1, step / d); this.x += (x - this.x) * k; this.z += (z - this.z) * k; return k === 1; }
  pose(dt) {
    if (this.walking) { this.t += dt; if (Math.floor(this.t * 2.6) !== this.beat) { this.beat = Math.floor(this.t * 2.6); play('stomp'); } } const s = this.walking ? Math.sin(this.t * 8.2) : 0;
    this.legs.forEach((l, i) => l.rotation.x = (i ? 1 : -1) * s * .5); this.arms.forEach((a, i) => { a.rotation.x += ((this.reach ? -1.45 : (i ? -1 : 1) * s * .4) - a.rotation.x) * Math.min(1, dt * 9 + .001); }); this.head.rotation.y += (this.spin - this.head.rotation.y) * Math.min(1, dt * 5);
    this.g.position.set(this.X + this.x, this.y + Math.abs(s) * .05, this.z); this.g.rotation.y = this.turn;
  }
}

// He comes through the door, walks along `path` and leaves again. A player who is not hidden is found.
export class Visit {
  constructor(castle, path, warn) { Object.assign(this, { castle, path, warn, at: 0, knight: null, inside: 0, bell: 0, said: false }); }
  // Returns 'in' when he comes in, 'seen' when he finds the player, and 'gone' when he has left.
  update(dt, p) {
    if (this.warn > 0) { this.warn -= dt; this.bell -= dt; if (this.bell <= 0) { this.bell = 1.7; play('clank'); this.castle.world.shake = Math.max(this.castle.world.shake || 0, .15); } if (this.warn > 0) return null; const [x, z] = this.path[0]; this.knight = new Knight(this.castle, x, z); return 'in'; }
    const k = this.knight; this.inside += dt; if (!this.castle.hidden && this.inside > .9) { k.turn = Math.atan2(p.x - k.X - k.x, p.z - k.z); k.walking = false; k.pose(dt); return 'seen'; }
    if (this.rest > 0) { this.rest -= dt; k.walking = false; k.pose(dt); if (!this.said) { this.said = true; return 'talk'; } return null; }
    if (k.go(...this.path[this.at], dt * 2.7)) { this.at++; if (this.at === Math.ceil(this.path.length / 2)) this.rest = 3.2; } k.pose(dt); return this.at >= this.path.length ? 'gone' : null;
  }
}

// The end of the chapter: three ideas, one after the other. Each one that goes wrong is tried again, and nothing is lost.
export const RUG_AT = [[-5.4, -2.7], [5.7, .7], [3.4, 3.8]], POUR = [[-3.9, 3.9], [3.4, 3.8], [-5.4, -2.7]], RING = [1.6, -3], WHEEL = [6.6, -4.4], PILE = [-1.2, 4];
export class Duel {
  constructor(castle, stage = 0) { Object.assign(this, { castle, k: new Knight(castle, 0, -4.2), stage: -1, mode: '', crumbs: [], cool: 0, far: 0 }); this.begin(stage); }
  begin(stage) {
    const c = this.castle, k = this.k; for (const m of this.extra || []) c.group.remove(m); for (const id of ['pour-0', 'pour-1', 'pour-2']) c.drop(id); c.things = c.things.filter(t => !t.gone); this.extra = []; this.stage = stage; this.crumbs = []; this.cool = 0; k.y = 0; k.g.rotation.z = 0; k.reach = 0;
    if (stage === 0) { Object.assign(k, { x: 0, z: -4.2, turn: 0, spin: 0 }); this.mode = 'guard'; this.spot = this.add(c.box(0, .02, 0, .9, .03, .9, 0xfff6c8, { glow: true })); this.beam = this.add(c.box(0, .05, 0, .5, .02, .5, 0xffffff, { glow: true })); }
    if (stage === 1) { Object.assign(k, { x: -6.6, z: 4.1, y: .4, turn: Math.PI / 2, spin: 0 }); this.mode = 'stand'; POUR.forEach(([x, z], i) => c.thing('pour-' + i, x, z, 1.5, { name: i ? `the ${i > 1 ? 'blue' : 'red'} rug` : 'the stone floor', r: 1.5 })); }
    if (stage === 2) { Object.assign(k, { x: PILE[0], z: 2.95, turn: Math.PI, spin: Math.PI }); this.mode = 'lost'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; this.add(c.box(RING[0] + Math.cos(a) * 1.25, .01, RING[1] + Math.sin(a) * 1.25, .3, .04, .3, 0xffc247, { glow: true })); } this.magnet = [this.add(c.box(RING[0], 5.1, RING[1], 1.5, .5, .8, 0xd64933)), this.add(c.box(RING[0] - .5, 4.6, RING[1], .5, .5, .8, 0xe8edf0)), this.add(c.box(RING[0] + .5, 4.6, RING[1], .5, .5, .8, 0xe8edf0))]; }
    if (stage === 3) { Object.assign(k, { x: RING[0], z: RING[1], turn: 0, spin: 0 }); this.mode = 'friend'; }
    k.walking = false; k.pose(0);
  }
  add(m) { this.extra.push(m); return m; }
  // The rug that he stands on now, or -1.
  get rug() { return this.stage || this.mode !== 'follow' ? -1 : RUG_AT.findIndex(([x, z]) => near(this.k.x, this.k.z, x, z) < 1.35); }
  // shield: the player holds it up. Returns what happened.
  update(dt, p, shield) {
    const c = this.castle, k = this.k, x = p.x - c.X, z = p.z, d = near(k.x, k.z, x, z); this.cool = Math.max(0, this.cool - dt); let out = null;
    if (this.mode === 'guard' || this.mode === 'follow') {
      if (!this.crumbs.length || near(...this.crumbs.at(-1), x, z) > .3) { this.crumbs.push([x, z]); if (this.crumbs.length > 90) this.crumbs.shift(); }
      this.spot.visible = this.beam.visible = shield; if (shield && d < 6 && this.mode === 'guard') { this.mode = 'follow'; this.crumbs = [[k.x, k.z], [x, z]]; out = 'follow'; }
      if (this.mode === 'follow') {
        // He follows the light along the same way that the player walked, so he never gets stuck behind the table.
        let left = 2.1, i = this.crumbs.length - 1, at = [x, z]; for (; i >= 0 && left > 0; i--) { const e = near(...at, ...this.crumbs[i]); if (e >= left) { const u = left / e; at = [at[0] + (this.crumbs[i][0] - at[0]) * u, at[1] + (this.crumbs[i][1] - at[1]) * u]; left = 0; break; } left -= e; at = this.crumbs[i]; }
        this.spot.position.set(c.X + at[0], .02, at[1]); this.beam.position.set(c.X + (at[0] + x) / 2, .06, (at[1] + z) / 2); this.spot.rotation.y += dt;
        if (!shield || d > 7.5) { this.far += dt; k.walking = false; if (this.far > 1.6) { this.far = 0; out = shield ? 'far' : 'lost'; } }
        else { this.far = 0; const first = this.next(at); k.go(...first, dt * (c.run.hard ? 3.2 : 2.6)); }
        if (d < .95 && !this.cool) { this.cool = 2; out = 'caught'; }
      }
    }
    if (this.mode === 'run') { const to = this.wet ? -4.6 : 1; if (k.y) k.y = Math.max(0, k.y - dt * 2); if (k.go(to, 3.9, dt * 7)) { this.mode = 'slide'; this.u = 0; play('zip'); } }
    else if (this.mode === 'slide') { this.u += dt; k.walking = false; k.x = Math.min(PILE[0], -4.6 + this.u * 5); k.g.rotation.z = Math.sin(this.u * 9) * .5; k.turn += dt * 9; k.spin = Math.PI; k.reach = 1; if (this.u > .95) { this.mode = 'pile'; play('thump'); c.world.shake = .7; c.world.burst(c.X + k.x, 1, k.z, [0xd64933, 0x3f7fc4, 0xffc247, 0xffffff], 40); out = 'slid'; } }
    else if (this.mode === 'lost' || this.mode === 'hunt') {
      k.reach = 1; if (this.mode === 'hunt') { const w = [[-4.9, 2.95], [-4.9, -3], RING, WHEEL][this.w]; if (k.go(...w, dt * (c.run.hard ? 2.5 : 2))) this.w++; if (this.w > 3 || d < 1) { this.mode = 'lost'; out = 'caught'; } } else k.turn += Math.sin(k.t += dt) * dt;
    }
    else if (this.mode === 'lift') { this.u += dt; k.walking = false; k.y = Math.min(2.1, this.u * this.u * 3); k.g.rotation.z = Math.sin(this.u * 7) * .12; k.legs.forEach((l, i) => l.rotation.x = Math.sin(this.u * 12 + i * 3) * .6); if (this.u > 1.6 && !this.told) { this.told = true; out = 'lifted'; } }
    else if (this.mode === 'friend') { k.turn = Math.atan2(x - k.x, z - k.z); k.y = Math.max(0, k.y - dt * 2); }
    if (this.mode === 'lift') { this.k.g.position.set(k.X + k.x, k.y, k.z); } else k.pose(dt); if (this.mode === 'slide') k.g.rotation.z = Math.sin(this.u * 9) * .5; return out;
  }
  // The next crumb on the way to the light.
  next(at) { const k = this.k; let best = this.crumbs.length - 1, far = 1e9; this.crumbs.forEach(([x, z], i) => { const e = near(k.x, k.z, x, z); if (e <= far) { far = e; best = i; } }); const n = this.crumbs[Math.min(best + 1, this.crumbs.length - 1)]; return near(k.x, k.z, ...at) < .7 ? at : n ?? at; }
  slip() { const c = this.castle, [x, z] = POUR[0]; this.add(c.box(x, .01, z, 2, .03, 1.5, 0x7fd4f0, { glow: true })); this.wet = true; this.mode = 'run'; }
  hunt() { this.w = 0; Object.assign(this.k, { x: PILE[0], z: 2.95 }); this.mode = 'hunt'; }
  // The wheel turns. It only works when he stands under the magnet.
  turn() { if (this.mode !== 'hunt' || this.cool) return null; const ok = near(this.k.x, this.k.z, ...RING) < 1.2; this.cool = 1.4; if (ok) { this.mode = 'lift'; this.u = 0; Object.assign(this.k, { x: RING[0], z: RING[1] }); } return ok; }
}

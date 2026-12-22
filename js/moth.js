// The giant moth at the bottom of the Crystal Caves. She is not angry, only frightened by the light.
// Three rounds: dodge her swoops and dust rings, then stand on the glowing stone and calm her with a sum, a shade and a clue.
import * as THREE from '../vendor/three.module.min.js';
import { play } from './ui.js';
import { plan } from './build.js';

const LONG = 24, ROUNDS = ['SSS', 'RSRR', 'SRSRS'];
export class Moth {
  constructor(t) {
    this.t = t; this.round = 0; this.i = 0; this.wait = 2; this.mode = 'rest'; this.done = false; const T = this.T = t.top, X = this.X = t.X, f0 = this.f0 = t.path(LONG, { hw: 6, quiet: true }); this.home = [X, T + 4.2, f0 + LONG - 3]; this.clearWays();
    // Her body and wings.
    const g = this.g = new THREE.Group(), box = (w, h, d, x, y, z, c, par = g) => { const m = new THREE.Mesh(t.world.cube, t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
    box(1, 1, 2.6, 0, 0, 0, 0xd9d3e8); box(1.1, 1, .8, 0, .1, 1.5, 0xf2eefb); box(.9, .8, 1.2, 0, -.1, -1.7, 0xb9b0d0); for (const s of [-1, 1]) { box(.32, .4, .1, s * .32, .25, 1.92, 0x1d2529); box(.1, .12, .04, s * .38, .34, 1.98, 0xffffff); box(.1, .9, .1, s * .4, .95, 1.7, 0x8a7fae).rotation.z = -s * .5; }
    this.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .5, .3, 0); g.add(w); box(3, .14, 2.4, s * 1.5, 0, .4, 0x8f7fd0, w); box(2, .14, 1.8, s * 1.1, -.02, -1.4, 0xb5a6e6, w); box(.9, .18, .9, s * 1.9, .02, .5, 0xffc247, w); box(.4, .2, .4, s * 1.9, .03, .5, 0x1d2529, w); return w; });
    const baby = this.baby = new THREE.Group(); baby.position.set(0, .75, .2); baby.visible = false; g.add(baby); box(.22, .22, .5, 0, 0, 0, 0xfff0b0, baby); for (const s of [-1, 1]) { box(.5, .05, .4, s * .34, .08, 0, 0xffc247, baby); box(.07, .08, .03, s * .07, .05, .26, 0x1d2529, baby); }
    t.g.add(g); this.place(...this.home);
    // The ember, its stone, and the shade that is built in front of it.
    const F = f0 + LONG - 2.5; t.mesh(0, F, 1.2, 1, 1.2, T + .5, 0x6f7a90); this.ember = t.mesh(0, F, .6, .6, .6, T + 1.4, 0xff8d24, true); this.shade = this.wall(F - 1.6);
    // The way out.
    this.ref = {}; t.solid(0, f0 + LONG - .4, 12, .6, T + 9, 9, this.ref); this.door = Array.from({ length: 12 }, (_, i) => t.mesh(i - 5.5, f0 + LONG - .4, .9, 2 + (i * 7 % 5) * .5, .7, T + 1.4, [0x5fe0ff, 0xc58bff][i % 2], true));
    // Warnings on the ground.
    this.red = t.mesh(0, f0 + LONG / 2, 2.4, .05, LONG, T + .04, 0xff4a3d, true); this.ring = new THREE.InstancedMesh(t.world.cube, t.glowMat(0xfff0b0), 44); this.ring.frustumCulled = false; t.g.add(this.ring);
    this.pad = t.mesh(0, f0 + 9, 2.2, .16, 2.2, T + .08, 0xffc247, true); this.sign = t.label('!', 0, f0 + 9.6, T + 2.4, { flat: false, size: 1.3, bg: '#ffc247' }); this.show(null); t.moving.push(this); t.way(0, f0 + 2, T); t.way(0, f0 + 9, T, { moth: this }); t.way(-4.8, f0 + LONG - 6); t.way(-4.8, f0 + LONG - 2); t.way(-3, f0 + LONG + 1);
  }
  clearWays() { const l = this.t.ways; while (l.length && l.at(-1).f > this.f0) l.pop(); }
  place(x, y, f) { this.at = [x, y, f]; this.g.position.set(x, y, -f); }
  show(what) { const set = (m, on) => { m.visible = on; m.userData.off = !on; }; set(this.red, what === 'red'); this.ring.visible = what === 'ring'; set(this.pad, what === 'pad'); set(this.sign, what === 'pad'); }
  // A wall of blocks in front of the ember, w wide and high tall.
  wall(f) {
    const t = this.t, q = plan('wall', t.hard), slots = [], T = this.T, s = { plan: q, slots, empty: () => slots.filter(o => !o.full), hint: () => {} }; t.ghost ??= new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .34, depthWrite: false });
    for (let y = 1; y <= q.high; y++) for (let i = 0; i < q.w; i++) { const o = { x: i - (q.w - 1) / 2, f, y: T + y - .5 }; o.m = t.mesh(o.x, f, .9, .9, .9, o.y, 0xffffff); Object.assign(o.m, { material: t.ghost, castShadow: false, receiveShadow: false, visible: false }); o.m.userData.off = true; o.m.userData.slot = o; slots.push(o); }
    s.start = () => { for (const o of slots) o.m.visible = !(o.m.userData.off = false); };
    s.desk = { at: [this.X, T + q.high / 2, -f], yaw: 0, pitch: .28, d: 7 + Math.max(q.w, q.high) }; s.put = t.putBlock(1); s.find = t.findSlot(slots);
    s.finish = () => t.solid(0, f, q.w, 1, T + q.high, q.high); return s;
  }
  move(dt, p) {
    const t = this.t, here = t.now.boss; for (const [i, w] of this.wings.entries()) w.rotation.z = (i ? 1 : -1) * (this.done ? 1.15 + Math.sin(t.clock * 1.5) * .1 : Math.sin(t.clock * 9) * .55); this.ember.rotation.y = t.clock;
    if (this.done || !here) { if (!this.done) this.place(this.home[0], this.home[1] + Math.sin(t.clock * 2) * .3, this.home[2]); return; }
    const f = -p.z, [hx, hy, hf] = this.home; this.wait -= dt; const quick = (t.hard ? 1.25 : 1) + this.round * .08;
    if (this.mode === 'rest') {
      this.place(hx + (this.at[0] - hx) * .9, hy + Math.sin(t.clock * 2) * .3, hf + (this.at[2] - hf) * .9);
      if (this.wait > 0) return; const k = ROUNDS[this.round][this.i++];
      if (!k) { this.mode = 'open'; this.show('pad'); play('check'); t.onMoth?.('open'); return; }
      this.lane = Math.max(this.X - 4.6, Math.min(this.X + 4.6, p.x)); this.mode = k === 'S' ? 'aim' : 'rise'; this.wait = (k === 'S' ? 1.15 : .8) / quick; if (k === 'S') { this.red.position.x = this.lane; this.show('red'); } play('flap');
    } else if (this.mode === 'aim') {
      // She lines up with the red strip, then dives along it.
      this.place(this.at[0] + (this.lane - this.at[0]) * Math.min(1, dt * 6), hy + .6, hf); if (this.wait <= 0) { this.mode = 'swoop'; this.go = 0; play('zip'); }
    } else if (this.mode === 'swoop') {
      this.go += dt * 1.15 * quick; const u = this.go, ff = hf - u * (LONG + 1); this.place(this.lane, this.T + 1.1 + Math.max(0, 1 - u * 5) * 3, ff); if (u > .85) this.show(null);
      if (Math.abs(p.x - this.lane) < 1.45 && Math.abs(f - ff) < 1.3 && p.y < this.T + 2.2) this.hit(p, 'The moth got you! Run off the red strip.');
      if (u >= 1) { this.place(this.lane, hy + 5, hf + 4); this.rest(); }
    } else if (this.mode === 'rise') {
      this.place(hx, hy + (this.wait > .25 ? 1.2 : -1.8), hf - 3); if (this.wait <= 0) { this.mode = 'ring'; this.go = 1; this.show('ring'); play('bump'); }
    } else if (this.mode === 'ring') {
      this.go += dt * 6.2 * quick; const r = this.go, cf = hf - 3, m = new THREE.Matrix4(); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, on = Math.abs(x) < 6 && z < 3 && cf + z > this.f0; m.makeRotationY(-a).scale(new THREE.Vector3(.3, on ? .34 : 0, Math.max(.4, r * .15))).setPosition(this.X + x, this.T + .18, -(cf + z)); this.ring.setMatrixAt(i, m); } this.ring.instanceMatrix.needsUpdate = true;
      const d = Math.hypot(p.x - this.X, f - cf); if (Math.abs(d - r) < .35 && p.y < this.T + .4) this.hit(p, 'The dust ring got you! Jump over it.');
      if (r > LONG) { this.show(null); this.rest(); }
    } else if (this.mode === 'open') {
      this.place(hx, hy + 1.5 + Math.sin(t.clock * 2) * .3, hf); this.pad.scale.y = .16 + Math.abs(Math.sin(t.clock * 4)) * .1; if (Math.abs(p.x - this.X) < 1.3 && Math.abs(f - this.f0 - 9) < 1.3 && p.ground) { this.mode = 'busy'; t.onMoth?.('pad'); }
    }
  }
  rest() { this.mode = 'rest'; this.wait = .55; }
  hit(p, say) { this.hits = (this.hits || 0) + (this.t.crash(p, say) ? 1 : 0); }
  next() {
    this.show(null); this.round++; this.i = 0; this.mode = 'rest'; this.wait = 1.6; if (this.round < ROUNDS.length) return;
    this.done = this.baby.visible = true; this.place(this.X + 7.6, this.T + 4, this.f0 + LONG - 1); this.g.rotation.y = -.7; // She rests on a ledge with her wings folded and her baby on her back.
    this.t.drop(this.ref.box); for (const m of this.door) m.visible = !(m.userData.off = true); play('badge'); this.t.world.burst(this.X, this.T + 3, -(this.f0 + LONG - 1), [0x5fe0ff, 0xc58bff, 0xffffff], 40);
  }
}

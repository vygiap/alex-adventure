// The giant raccoon: 24 raccoons who stand on each other's shoulders, four in each row, and hold up a big painted face.
import * as THREE from '../../vendor/three.module.min.js';
import { WAY, THROWER, ground } from './scene.js';
import { SCARVES } from './raids.js';

const SIZE = 1.3, UP = 1.14, WIDE = .78;
export const ROWS = Object.keys(SCARVES);
export class Giant {
  constructor(world, path, rows) {
    this.w = world; this.way = WAY[path]; this.rows = rows.map((color, i) => ({ color, y: i * UP, coons: Array.from({ length: 4 }, () => world.pack.add({ size: SIZE, scarf: SCARVES[color], hands: 1 })) }));
    this.face = Math.atan2(this.way.dir[0], this.way.dir[1] || .9); this.at = [this.way.out[0], this.way.out[1]]; this.to = [...this.at]; this.rise = 0; this.hop = 0; this.jolt = 0; this.pots = []; this.flying = null; this.loose = []; this.g = new THREE.Group(); world.scene.add(this.g); this.head();
    this.thrower(); world.boss = this;
  }
  head() {
    const h = this.mask = new THREE.Group(); this.g.add(h); const b = (x, y, z, w, hh, d, c, glow) => this.w.box(x, y, z, w, hh, d, c, { parent: h, glow });
    b(0, 0, 0, 3.3, 2.2, .3, 0x8b929c); b(0, .8, .17, 3.1, .74, .1, 0x23262d); b(0, 1.56, .17, 2.6, .24, .08, 0xe9e6df); for (const s of [-1, 1]) { b(s * .8, .95, .24, .6, .46, .08, 0xffffff, true); b(s * .7, 1.02, .3, .24, .3, .06, 0x15171b); b(s * 1.3, 2.1, 0, .85, .7, .3, 0x59606b); b(s * 1.3, 2.15, .12, .45, .42, .14, 0xe3a6b0); }
    b(0, .1, .3, 1.1, .7, .4, 0xe9e6df); b(0, .56, .5, .44, .3, .24, 0x15171b); b(0, .16, .52, .7, .1, .05, 0x15171b);
    // A pot for a hand on each side, and a long striped tail of blankets.
    this.arms = [-1, 1].map(s => { const a = new THREE.Group(); this.g.add(a); this.w.box(s * .8, -.06, 0, 1.6, .14, .14, 0x7a5230, { parent: a }); this.w.box(s * 1.9, -.45, 0, .9, .8, .9, 0x59606b, { parent: a }); this.w.box(s * 1.9, .3, 0, 1.06, .12, 1.06, 0x9aa3a8, { parent: a }); a.userData.s = s; return a; });
    this.tail = new THREE.Group(); this.g.add(this.tail); for (let i = 0; i < 6; i++) this.w.box(0, .5 + i * .42, -.9 - i * .42, .7, .6, .62, i % 2 ? 0x23262d : 0x8b929c, { parent: this.tail });
  }
  thrower() {
    const g = this.cat = new THREE.Group(), [x, z] = THROWER, b = (...a) => this.w.box(a[0], a[1], a[2], a[3], a[4], a[5], a[6], { parent: g }); g.position.set(x, 0, z); this.w.scene.add(g); for (const s of [-1, 1]) { b(s * .6, .1, 0, .18, .5, 2, 0x8a5a33); b(s * .6, .5, 0, .16, 1, .2, 0x8a5a33); for (const q of [-.7, .7]) b(s * .76, 0, q, .14, .5, .5, 0x4a3020); } b(0, 1.3, 0, 1.4, .16, .2, 0x8a5a33);
    this.beam = new THREE.Group(); this.beam.position.set(0, 1.4, 0); g.add(this.beam); this.w.box(0, 0, .3, .16, .14, 2.4, 0xb77b45, { parent: this.beam }); this.ammo = this.pumpkin(); this.ammo.position.set(0, .1, 1.4); this.beam.add(this.ammo); this.beam.rotation.x = .5; for (let i = 0; i < 4; i++) { const p = this.pumpkin(); p.position.set(-1.5 + (i % 2) * .6, 0, .6 - Math.floor(i / 2) * .7); g.add(p); } this.guard = this.w.wall(x, z, 1.7, 2, 1.6, 0);
  }
  pumpkin() { const g = new THREE.Group(); this.w.box(0, 0, 0, .6, .46, .6, 0xff8a2a, { parent: g }); this.w.box(0, .04, 0, .68, .36, .42, 0xf27a1a, { parent: g }); this.w.box(0, .46, 0, .12, .16, .12, 0x4b7a3a, { parent: g }); return g; }
  enter() { this.to = [...this.way.mouth]; }
  get height() { return this.rows.length * UP; }
  // Where a row is in the world, for the coloured buttons next to it.
  spot(color) { const r = this.rows.find(q => q.color === color); return [this.at[0], r.y + .6, this.at[1]]; }

  // A pot flies to where the player stands. He has time to run away from the red circle.
  pot(x, z, time) { const m = new THREE.Group(); this.w.box(0, 0, 0, 1.3, .9, 1.3, 0x59606b, { parent: m }); this.w.box(0, .9, 0, 1.5, .14, 1.5, 0x9aa3a8, { parent: m }); const mark = new THREE.Mesh(this.disc ??= new THREE.CircleGeometry(1.5, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: .45, depthWrite: false })); mark.position.set(x, .06, z); this.w.scene.add(m, mark); this.pots.push({ m, mark, x, z, u: 0, time, from: [this.at[0], this.height, this.at[1]] }); }
  gone(p) { p.m.removeFromParent(); p.mark.removeFromParent(); p.mark.material.dispose(); }
  shoot(color, done) { const from = [THROWER[0], 2.2, THROWER[1]], m = this.pumpkin(); m.scale.setScalar(1.5); this.w.scene.add(m); this.ammo.visible = false; this.swing = .5; this.flying = { m, u: 0, from, color, done }; }
  // The row falls out, its raccoons run away, and the rows above drop down.
  out(color) { const r = this.rows.find(q => q.color === color); this.rows = this.rows.filter(q => q !== r); r.coons.forEach((c, i) => { c.hands = 0; this.loose.push({ c, v: [(i - 1.5) * 2 + this.way.dir[0] * 3, 4 + i % 2 * 2, this.way.dir[1] * 3 + (Math.random() - .5) * 3], run: false }); }); this.jolt = 1; }
  fall() { for (const r of this.rows) r.coons.forEach((c, i) => { c.hands = 0; this.loose.push({ c, stay: true, v: [(Math.random() - .5) * 7 + this.way.dir[0] * 2, 3 + Math.random() * 4, (Math.random() - .5) * 7 + this.way.dir[1] * 2] }); }); this.rows = []; this.down = true; }
  drop() { this.g.removeFromParent(); this.cat.removeFromParent(); this.w.solids = this.w.solids.filter(b => b !== this.guard); for (const p of this.pots) this.gone(p); this.disc?.dispose(); this.flying?.m.removeFromParent(); this.w.boss = null; this.w.pack.clear(); }

  step(dt, t) {
    const e = k => 1 - Math.exp(-dt * k); this.rise += (1 - this.rise) * e(1.2); this.jolt = Math.max(0, this.jolt - dt); const far = Math.hypot(this.to[0] - this.at[0], this.to[1] - this.at[1]); if (far > .05) { const s = Math.min(far, dt * 1.7); this.at[0] += (this.to[0] - this.at[0]) / far * s; this.at[1] += (this.to[1] - this.at[1]) / far * s; }
    const walk = far > .05 ? Math.abs(Math.sin(t * 5)) * .2 : 0, side = [Math.cos(this.face), -Math.sin(this.face)], sway = y => Math.sin(t * 1.5) * .025 * y + Math.sin(t * 34) * this.jolt * .05 * y;
    this.rows.forEach((r, i) => { r.y += (i * UP - r.y) * e(7); r.coons.forEach((c, k) => { const o = (k - 1.5) * WIDE + sway(r.y); c.x = this.at[0] + side[0] * o; c.z = this.at[1] + side[1] * o; c.y = (r.y + walk) * Math.min(1, this.rise * 1.05) + Math.max(0, ground(c.x, c.z)); c.turn = this.face; c.move = !i && far > .05; }); });
    this.g.position.set(this.at[0], 0, this.at[1]); this.g.rotation.y = this.face; const top = this.height * Math.min(1, this.rise * 1.05) + walk;
    if (this.down) { this.mask.position.y += (.1 - this.mask.position.y) * e(4); this.mask.rotation.x += (-1.5 - this.mask.rotation.x) * e(3); this.mask.position.z += (2 - this.mask.position.z) * e(3); this.tail.scale.y += (.12 - this.tail.scale.y) * e(4); for (const a of this.arms) { a.position.y += (.5 - a.position.y) * e(4); } } else { this.mask.position.set(sway(top), top + .1, .1); for (const a of this.arms) { a.position.set(a.userData.s * 1.5 + sway(top * .6), top * .62, 0); a.rotation.z = a.userData.s * (Math.sin(t * 2.2 + a.userData.s) * .22 + (this.pots.length && this.pots.at(-1).u < .4 ? .9 : 0)); } }
    this.swing = Math.max(0, (this.swing || 0) - dt); this.beam.rotation.x = .5 - Math.sin(Math.min(1, this.swing * 2) * Math.PI) * 1.5;
    this.pots = this.pots.filter(p => { p.u += dt / p.time; const u = Math.min(1, p.u); p.m.position.set(p.from[0] + (p.x - p.from[0]) * u, p.from[1] * (1 - u) + Math.sin(u * Math.PI) * 3, p.from[2] + (p.z - p.from[2]) * u); p.m.rotation.set(Math.PI + u * 6, u * 3, 0); p.mark.material.opacity = .25 + u * .4; if (u < 1) return true; this.gone(p); this.onLand?.(p); return false; });
    if (this.flying) { const f = this.flying, to = this.rows.some(r => r.color === f.color) ? this.spot(f.color) : [this.at[0], 2, this.at[1]]; f.u += dt / .9; const u = Math.min(1, f.u); f.m.position.set(f.from[0] + (to[0] - f.from[0]) * u, f.from[1] + (to[1] - f.from[1]) * u + Math.sin(u * Math.PI) * 3.5, f.from[2] + (to[2] - f.from[2]) * u); f.m.rotation.x = u * 9; if (u >= 1) { f.m.removeFromParent(); this.flying = null; this.ammo.visible = true; f.done(to); } }
    this.loose = this.loose.filter(l => { const c = l.c; if (!l.run) { l.v[1] -= dt * 15; c.x += l.v[0] * dt; c.y += l.v[1] * dt; c.z += l.v[2] * dt; c.tip += dt * 9; const g = Math.max(0, ground(c.x, c.z)); if (c.y <= g && l.v[1] < 0) { c.y = g; c.tip = 0; l.run = true; c.size = 1; c.move = !l.stay; c.turn = this.face + Math.PI; if (l.stay) { c.turn = Math.atan2(16.5 - c.x, 20 - c.z); return false; } } return true; }
      const [x, z] = this.way.from, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); c.turn = Math.atan2(dx, dz); c.x += dx / d * dt * 6; c.z += dz / d * dt * 6; c.y += (Math.max(0, ground(c.x, c.z)) - c.y) * e(12); if (d > 2) return true; this.w.pack.drop(c); return false; });
  }
}

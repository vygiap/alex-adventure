// Digby, the giant mole. He lost his glasses, so he thinks that the train is a long green snake. He bumped the lever by mistake.
// One: his claws come down on the wagon, two seconds after the floor turns red. Two: find what he needs in the wagon of lost things. Three: jump onto his nose and put it on.
import * as THREE from '../vendor/three.module.min.js';
import { boxes } from './land.js';
import { play } from './ui.js';

const X = 400, DECK = 2.2, FUR = 0x6a5560, FUR2 = 0x7b6570, DARK = 0x54424c, PINK = 0xf09aa8, EARTH = [0x8a6244, 0x7a553a, 0x9a7050], HITS = 6, M = new THREE.Matrix4(), C = new THREE.Color();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (dt, k) => 1 - Math.exp(-dt * k);

export class Mole {
  constructor(t, train, stage = 0) {
    Object.assign(this, { t, train, round: stage, hits: stage, done: stage > 2, mode: 'rest', wait: 2.4, count: 0, y: -8, f: train.flat.a + 10, up: false, slam: 0, seen: 0 });
    const g = this.g = new THREE.Group(); t.g.add(g); g.position.set(X + 5.6, -8, 0); g.rotation.y = -Math.PI / 2;
    // He is made facing the player, and then turned to the train. z is the way he looks.
    boxes(t, [[0, 4.6, .6, 4.4, 6, 3.4, FUR], [0, 5.5, .5, 3.8, 1, 3, FUR2], [0, 4, -1.3, 3, 2.2, 1, FUR2], [0, 2.9, -1.75, 1.5, 1, 1.9, FUR2], [-1.6, 5.2, .4, .5, .6, .5, DARK], [1.6, 5.2, .4, .5, .6, .5, DARK], [0, 1.2, -1.2, 3.2, 1.4, .4, FUR2], [0, 2, -1.15, 1.5, .2, .3, DARK], [-.3, 1.95, -1.25, .3, .32, .16, 0xffffff], [.3, 1.95, -1.25, .3, .32, .16, 0xffffff],
      [0, 6.2, .5, 3, .9, 2.5, 0xffc247], [0, 5.5, .5, 3.9, .25, 3.3, 0xffc247], [0, 6.1, -.8, .7, .6, .3, 0xfff6c8]], g); // A yellow digger's hat with a lamp.
    boxes(t, [[0, 2.7, -3, 1.7, .9, 1.2, PINK], [-.4, 2.55, -3.62, .28, .24, .06, 0xa84a5c], [.4, 2.55, -3.62, .28, .24, .06, 0xa84a5c]], g);
    this.squint = new THREE.Group(); g.add(this.squint); boxes(t, [[-.9, 3.7, -1.84, .8, .14, .1, 0x1d1518], [.9, 3.7, -1.84, .8, .14, .1, 0x1d1518], [-.9, 4.1, -1.84, .9, .16, .1, DARK], [.9, 4.1, -1.84, .9, .16, .1, DARK]], this.squint);
    this.glasses = new THREE.Group(); g.add(this.glasses); this.glasses.visible = false; boxes(t, [[-.95, 4.4, -1.9, 1.5, 1.5, .1, 0x1d2529], [.95, 4.4, -1.9, 1.5, 1.5, .1, 0x1d2529], [0, 3.8, -1.9, .6, .2, .12, 0x1d2529], [-.95, 4.2, -1.97, 1.1, 1.1, .06, 0xffffff], [.95, 4.2, -1.97, 1.1, 1.1, .06, 0xffffff], [-.85, 3.95, -2.03, .5, .6, .06, 0x1d1518], [.85, 3.95, -2.03, .5, .6, .06, 0x1d1518], [-.75, 3.9, -2.07, .18, .18, .04, 0xffffff], [.95, 3.9, -2.07, .18, .18, .04, 0xffffff]], this.glasses);
    // Two big hands.
    this.hands = [-1, 1].map(s => { const h = new THREE.Group(); boxes(t, [[0, .4, 0, 1.3, .8, 1.2, PINK], ...[-.45, 0, .45].map(x => [x, .3, -.9, .28, .36, .8, 0xfff4e0])], h); h.position.set(s * 2.5, 2.3, 1.2); g.add(h); return h; });
    // The claw that comes down, the red floor before it, and the line of earth beside the train.
    this.paws = [0, 1].map(() => { const paw = new THREE.Group(); t.g.add(paw); paw.visible = false; boxes(t, [[2.4, 1.1, 0, 4.4, 1.2, 1.7, FUR], [.2, .9, 0, 1.6, .9, 2.4, PINK], ...[-.8, 0, .8].map(f => [-1.1, .6, f, 1.5, .5, .42, 0xfff4e0])], paw); return paw; });
    this.marks = [0, 1].map(() => { const m = new THREE.Mesh(t.world.cube, new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: .6, depthWrite: false })); m.scale.set(4, .05, 3.4); m.visible = false; t.g.add(m); return m; });
    this.soil = new THREE.InstancedMesh(t.world.cube, t.world.mat, 26); for (let i = 0; i < 26; i++) this.soil.setColorAt(i, C.set(EARTH[i % 3])); this.soil.frustumCulled = false; this.soil.castShadow = true; this.soil.visible = false; t.g.add(this.soil); this.line = train.flat.a;
    this.star = t.mesh(0, 0, .4, .4, .4, 0, 0xffc247, true); this.star.userData.f = undefined; this.star.visible = false;
    this.nose = { x0: X + 2.95, x1: X + 4.5, z0: 0, z1: 0, y0: DECK - .5, y1: DECK + .5, ref: { land: p => this.touched(p) } }; if (this.done) { this.glasses.visible = true; this.squint.visible = false; }
  }
  get busyNow() { return !!this.t.now.boss || this.t.at > this.t.cps.findIndex(c => c.boss); }
  // The roofs of the water wagons are higher than the other floors.
  floor(f) { const t = this.train; return DECK + (f > t.tank.a && f < t.tank2.b ? .5 : 0); }
  touched(p) { if (this.mode !== 'up' || this.round !== 2 || this.won) return; this.won = true; this.t.onMole?.('nose'); }
  // The nose is solid only while his head is out.
  pop(up, f) { const t = this.t; if (this.out) { t.drop(this.nose); this.out = false; } this.up = up; if (!up) return; this.f = f ?? this.f; this.nose.z0 = -this.f - .95; this.nose.z1 = -this.f + .95; t.lift(this.nose); this.out = true; play('quake'); t.world.shake = .5; t.world.burst(X + 4, .5, -this.f, EARTH, 16); }
  strike(f) { const tr = this.train, a = this.round ? tr.lost.a : tr.tank.a; this.aims = [clamp(f, a + 1, tr.flat.b - 3)]; if (this.count >= 3 && !this.round) { const s = this.aims[0] > tr.flat.b - 7 || Math.random() < .5 ? -1 : 1; this.aims.push(clamp(this.aims[0] + s * 4.2, a + 1, tr.flat.b - 2)); } this.mode = 'aim'; this.wait = this.t.hard ? 1.35 : 2; play('quake'); this.t.world.shake = Math.max(this.t.world.shake || 0, .5); }
  // What he does next, after the game has dealt with a stage that was won.
  next() { this.round++; this.hits = this.round; this.mode = 'rest'; this.wait = 4; this.count = 0; this.won = false; if (this.round === 1) this.train.cut(); if (this.round > 2) { this.done = true; this.train.gates[2].lift(); } }
  wear() { this.glasses.visible = true; this.squint.visible = false; play('glint'); this.t.world.burst(X + 3.4, DECK + 2, -this.f, [0xffc247, 0xffffff], 24); }
  // A moment of the story: he stands still, where the camera can see his face. what: post (he greets a signal post), hold (he holds the train), thanks (he can see again).
  pose(what, pf) {
    const t = this.t, g = this.g, W = t.world; if (what === 'post') {
      const f = pf + 12; if (!this.post) { const q = this.post = new THREE.Group(); t.g.add(q); boxes(t, [[0, 5, 0, .4, 5, .4, 0x5a5f66], [0, .4, 0, 1.4, .4, 1.4, 0x5a5f66], [.1, 4.9, .3, 1, 1.7, .3, 0x2f3338], [-.9, 3.1, 0, 1.9, .3, .3, 0xd64933], [-1.6, 3.1, 0, .4, .32, .32, 0xffffff]], q); boxes(t, [[.1, 4.7, .48, .5, .5, .1, 0xff4a3d]], q, { glow: true }); q.rotation.y = Math.PI; boxes(t, [[5, .5, 2.6, 15, .5, 4, 0xb9a88c], [5, .56, 4.5, 15, .1, .4, 0xffffff]], q); }
      this.post.position.set(X + 5.2, 0, -f); g.position.set(X + 9.2, 0, -f - .4); g.rotation.y = -Math.PI * .38; this.passing = true; W.desk = { yaw: -.15, pitch: .16, d: 13, at: [X + 6, 3.4, -f] };
    } else { const f = what === 'hold' ? pf + 9 : this.f; this.f = f; this.y = .5; g.position.set(X + 5.4, .5, -f); g.rotation.y = -Math.PI * .2; W.desk = { yaw: what === 'hold' ? .1 : .2, pitch: .2, d: what === 'hold' ? 13 : 12, at: [X + 3, 4, -f] }; }
  }
  // The last brake is on: he runs past the engine and holds the train with one claw.
  ahead() { this.pop(false); this.mode = 'ahead'; this.k = 0; const w = this.wall = new THREE.Group(), g = [0x7d8288, 0x6b7076, 0x8b9096]; this.t.g.add(w); boxes(this.t, Array.from({ length: 21 }, (_, i) => [(i % 7 - 3) * 3.6, 4 + Math.floor(i / 7) * 3.4 + (i * 7 % 5) * .3, Math.floor(i / 7) * .7 + (i * 3 % 4) * .4, 3.7, 4.6, 3.4, g[i % 3]]), w); w.position.set(X, 0, -400); }

  move(dt, p) {
    if (this.passing) { const z = this.train.v * dt; this.g.position.z += z; this.post.position.z += z; if (this.post.position.z > p.z + 26) { this.passing = false; this.post.visible = false; } return; }
    const t = this.t, tr = this.train, pf = -p.z, fight = t.now.boss && !this.done; for (const m of this.paws) m.visible = false; this.star.visible = false; for (const m of this.marks) m.visible = false;
    if (fight && !t.wet) {
      this.wait -= dt;
      if (this.round === 2 && pf > tr.flat.a + 1 || this.mode === 'up') {
        // His head comes up beside the train. The player jumps onto his nose.
        if (this.mode === 'aim' || this.mode === 'rest') { this.mode = 'up'; this.wait = t.hard ? 4 : 6; this.pop(true, tr.flat.a + [11, 7, 14][this.seen++ % 3]); t.onMole?.('up'); }
        else if (this.mode === 'up' && this.wait <= 0 && !this.won && p.ground !== this.nose) { this.mode = 'down'; this.wait = 1.8; this.pop(false); } else if (this.mode === 'down' && this.wait <= 0) this.mode = 'rest';
      } else if (this.mode === 'rest' && this.wait <= 0) this.strike(pf + (this.round ? -p.vz * .6 : 0));
      else if (this.mode === 'down') { this.mode = 'rest'; this.wait = 3; }
      else if (this.mode === 'aim') {
        this.aims.forEach((f, i) => { const m = this.marks[i]; m.visible = true; m.position.set(X, this.floor(f) + .06, -f); m.material.opacity = .35 + Math.abs(Math.sin(t.clock * 9)) * .4; });
        if (this.wait <= 0) { this.slam = .7; this.mode = 'rest'; this.wait = this.round ? 5 : t.hard ? 1.2 : 1.9; play('slam'); t.world.shake = .7; this.count++; if (this.aims.some(f => Math.abs(pf - f) < 1.95) && p.y < DECK + 2) { if (t.crash(p, 'Whack! Run off the red floor.')) { p.vz = pf > this.aims[0] ? -6 : 6; p.vy = 4; p.stun = .4; p.ground = null; } } if (!this.round && this.count >= HITS && !t.wet) { this.wait = 99; t.onMole?.('stage'); } }
      }
    }
    if (this.slam > 0) { this.slam -= dt; const k = this.slam > .55 ? (this.slam - .55) / .15 : this.slam < .3 ? (.3 - this.slam) / .3 : 0; this.aims.forEach((f, i) => { const m = this.paws[i]; m.visible = true; m.position.set(X + k * 3, this.floor(f) + .1 + k * 2.5, -f); m.rotation.z = k * .6; }); }
    if (this.mode === 'ahead') { this.k = Math.min(1, this.k + dt * .5); this.wall.position.z = -(tr.eng.b + 11 + (1 - this.k) ** 2 * 60); this.g.rotation.y = -Math.PI * (.5 - this.k * .5); this.g.position.set(X + 5.6 * (1 - this.k), -.6 - Math.sin(this.k * Math.PI) * 3, -(this.f + (tr.eng.b + 4.5 - this.f) * this.k)); if (this.k === 1) { tr.stop = true; for (const h of this.hands) h.position.set(Math.sign(h.position.x) * 1.1, 2.6, 2.9); } }
    else { const to = this.up || (this.done && this.glasses.visible && t.now.boss) ? 0 : -8; this.y += (to - this.y) * ease(dt, to ? 4 : 6); this.g.rotation.y = -Math.PI / 2; this.g.position.set(X + 5.6, this.y + (this.up ? Math.sin(t.clock * 3) * .06 : 0), -this.f); this.hands.forEach((h, i) => h.rotation.x = this.round === 2 && !this.won ? Math.sin(t.clock * 7 + i * 2) * .5 : 0); }
    if (this.mode === 'up' && !this.won) { this.star.visible = true; this.star.position.set(X + 3.6, DECK + 1.7 + Math.sin(t.time * 4) * .15, -this.f); this.star.rotation.y = t.time * 3; }
    // The line of earth runs along beside the train, and stops where he is going to strike.
    const s = this.soil; s.visible = fight && !this.up; if (s.visible) { const to = this.mode === 'aim' ? this.aims[0] : pf + 3; this.line += clamp(to - this.line, -dt * 14, dt * 14); for (let i = 0; i < 26; i++) { const k = (t.clock * 2.2 + i / 26 * 6) % 6, h = Math.max(.1, 1.5 * Math.sin(Math.min(1, (6 - k) / 6 + .1) * 2.4)) * (this.mode === 'aim' ? 1.5 : 1); s.setMatrixAt(i, M.makeScale(1.1, h, .9).setPosition(X + 4.4 + Math.sin(i * 7.3) * .7, h / 2, -(this.line - k * 1.6 + 1))); } s.instanceMatrix.needsUpdate = true; }
  }
}

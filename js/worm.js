// Rumble, the giant sand worm under the desert. He is not bad. He takes the bells because they ring all night above his bed, and he can't sleep.
// He can't see, but he hears everything, so sound is the way to win. There are three stages.
// One: ring a bell beside a rock and run clear, and he bumps his head. Two: he listens, so run only while the wind is loud. Three: a note says how to ring his lullaby.
import * as THREE from '../vendor/three.module.min.js';
import { LULLABY } from './story.js';
import { play } from './ui.js';
import { pick, shuffle } from './chance.js';

export const BUMPS = 6;
const LONG = 28, STAGES = [3, 5, 6], SEG = 15, SKIN = 0xd98a5a, BAND = 0xc47448, BELLY = 0xf0c08a, RINGS = { red: 0xd64933, blue: 0x3f7fc4, green: 0x4f9a4c, yellow: 0xf5c62e }, DUST = [0xe8c98a, 0xd9b472, 0xfff0c8], MOUND = [0xd2a868, 0xc79c5c];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), show = (m, on) => { m.visible = on; m.userData.off = !on; }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), COL = new THREE.Color();
const EAR = { loud: 0x5fbf6a, soon: 0xffb52e, quiet: 0xe8452e };

// The wind is loud, then it drops, and then it is quiet. In the quiet he hears every step and every jump.
export class Listen {
  constructor(loud, soon, quiet) { Object.assign(this, { loud, soon, quiet, all: loud + soon + quiet, k: 0, state: 'loud', heard: 0, told: false }); }
  // How many seconds are left to run in, or 0.
  get left() { return this.state === 'loud' ? this.loud - Math.max(0, this.k) % this.all + Math.max(0, -this.k) : 0; }
  // Returns true when he hears the player. It happens once at most in each quiet time.
  step(dt, p) {
    this.k += dt; const u = this.k < 0 ? 0 : this.k % this.all, was = this.state; this.state = u < this.loud ? 'loud' : u < this.loud + this.soon ? 'soon' : 'quiet';
    if (this.state !== was) { if (this.state === 'loud') play('gale'); if (this.state === 'soon') play('hush'); this.heard = 0; this.told = false; }
    if (this.state !== 'quiet' || this.told || p.stun) return false; if (Math.hypot(p.vx, p.vz) > .9 || !p.ground) this.heard += dt; return this.heard > .3 ? this.told = true : false;
  }
}
// The colour of the sand says the same as the ear at the top of the screen.
export function tint(t, f, w, len) { const m = t.mesh(0, f + len / 2, w, .03, len, t.top + .035, 0xffffff); m.castShadow = m.receiveShadow = false; m.material = new THREE.MeshBasicMaterial({ color: EAR.loud, transparent: true, opacity: .34, depthWrite: false }); m.userData.f = undefined; show(m, false); return state => { show(m, !!state); if (state) m.material.color.set(EAR[state]); }; }

export class Worm {
  constructor(t, stage = 0) {
    const T = this.T = t.top, X = this.X = t.X, f0 = this.f0 = t.path(LONG, { hw: 6, quiet: true }), W = this.W = t.f; const l = t.ways; while (l.length && l.at(-1).f > f0) l.pop(); const done = stage > 2;
    Object.assign(this, { t, round: Math.min(stage, 3), hits: [0, ...STAGES][Math.min(stage, 3)], done, mode: 'rest', wait: 3, up: 0, lean: 0, at: [X, f0 + 20], bx: X, bf: f0 + 20, by: T, used: new Set(), rung: [], hurt: 0, line: [], ear: new Listen(...(t.hard ? [1.5, .7, 1.9] : [1.9, .9, 1.8])) });
    const box = (w, h, d, x, y, z, c, par, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = !glow; par.add(m); return m; };
    // His head: a wide mouth, two sleepy eyes that never open, and a nightcap.
    const H = this.head = new THREE.Group(); t.g.add(H); box(2.6, 2.1, 2.5, 0, 0, 0, SKIN, H); box(2.3, .5, 2.2, 0, 1.2, -.05, BAND, H); box(2.1, 1, .5, 0, -.35, 1.35, BELLY, H); this.mouth = box(1.5, .3, .14, 0, -.45, 1.62, 0x5a2a1c, H); for (const x of [-.45, .45]) box(.28, .24, .16, x, -.3, 1.66, 0xffffff, H, true);
    for (const s of [-1, 1]) { box(.62, .12, .1, s * .68, .42, 1.3, 0x4a2a20, H); box(.12, .16, .1, s * .95, .52, 1.3, 0x4a2a20, H); box(.3, .5, .6, s * 1.4, .1, -.1, BAND, H); box(.12, .24, .3, s * 1.56, .1, -.1, 0x7a4430, H); }
    [[2, .34, 0xffffff], [1.7, .4, 0x4a6fb8], [1.3, .4, 0x5a80cc], [.9, .4, 0x4a6fb8], [.5, .4, 0x5a80cc]].forEach(([w, h, c], i) => box(w, h, w, i * i * .07, 1.5 + i * .37, -.2, c, H)); box(.5, .5, .5, 1.4, 3.05, -.2, 0xffffff, H);
    this.stars = [0, 1, 2].map(() => { const m = box(.3, .3, .3, 0, 0, 0, 0xffe14a, t.g, true); show(m, false); return m; });
    this.body = new THREE.InstancedMesh(t.world.cube, new THREE.MeshLambertMaterial({ map: t.world.mat.map }), SEG); this.body.frustumCulled = false; this.body.castShadow = true; for (let i = 0; i < SEG; i++) this.body.setColorAt(i, COL.set(i % 2 ? BAND : SKIN)); t.g.add(this.body);
    // The line of sand that moves above him, and the mark where he will come out.
    this.heap = Array.from({ length: 10 }, (_, i) => { const m = t.mesh(0, f0, 1.9 - i * .11, .7 - i * .045, 1.2, T, MOUND[i % 2]); m.userData.f = undefined; show(m, false); return m; });
    this.mark = [0, Math.PI / 4].map(a => { const m = t.mesh(0, f0, 1, .05, 1, T + .07, 0xff3b1f, true); m.userData.f = undefined; m.rotation.y = a; show(m, false); return m; }); this.tint = tint(t, f0, 12, LONG);
    // Four rocks with a bell beside each one, and three small bells for the lullaby.
    const rocks = [[-4.2, 6], [4.2, 12.5], [-4.2, 19], [4.2, 24]]; for (const [x, f] of rocks) { t.solid(x, f0 + f, 2, 1.8, T + 9, 9); for (const [w, h, d, y] of [[2.1, 1.3, 1.9, .65], [1.7, 1, 1.5, 1.7], [1.1, .7, 1, 2.5]]) t.mesh(x, f0 + f, w, h, d, T + y, pick([0xa8714a, 0xb57c52, 0x9c6844])).userData.f = undefined; }
    const bell = (x, f, c) => {
      const o = { x: X + x, f: f0 + f, on: 0, lock: false, swing: 0 }, g = o.g = new THREE.Group(); g.position.set(o.x, T, -o.f); t.g.add(g); const s = c === undefined ? 1 : .85; for (const a of [-1, 1]) box(.22, 3 * s, .22, a, 1.5 * s, 0, 0x7a5230, g); box(2.5, .24, .3, 0, 3 * s, 0, 0x8a5a33, g);
      const b = o.bell = new THREE.Group(); b.position.y = 2.9 * s; g.add(b); const k = c ?? 0xffc247; o.metal = [box(.3, .3, .3, 0, -.2, 0, k, b), box(.7, .4, .7, 0, -.5, 0, k, b), box(.95, .5, .95, 0, -.9, 0, k, b), box(1.2, .18, 1.2, 0, -1.2, 0, k, b)]; box(.24, .3, .24, 0, -1.38, 0, 0x5a4030, b);
      o.lamps = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return box(.26, .06, .26, Math.cos(a) * 1.35, .06, Math.sin(a) * 1.35, 0x8a6a48, g, true); }); g.visible = false; return o;
    };
    this.big = rocks.map(([x, f]) => Object.assign(bell(x - Math.sign(x) * 2.5, f), { side: Math.sign(x) })); this.small = [-3.2, 0, 3.2].map(x => bell(x, 15.7, 0xffffff));
    this.ref = {}; t.solid(0, W, 14, .5, T + 9, 9, this.ref); this.rocks = Array.from({ length: 12 }, (_, i) => t.mesh(i - 5.5, W, .95, .5 + (i * 7 % 4) * .16, .8, T + .26, pick([0xa8714a, 0xb57c52]))); if (done) this.open(); this.dress(); t.moving.push(this); t.way(0, f0 + 2, T); t.way(0, f0 + 14, T, { worm: this });
  }
  open() { this.t.drop(this.ref.box); for (const m of this.rocks) show(m, false); }
  hit(p, say) { if (this.t.crash(p, say)) this.hurt++; }
  // The bells that can be rung now.
  get bells() { return this.done || this.round > 2 ? [] : this.round === 2 ? this.small : [this.big[this.round ? [3, 0][this.hits - 3] : this.hits]].filter(Boolean); }
  dress() { const l = this.bells; for (const o of [...this.big, ...this.small]) { o.g.visible = l.includes(o); o.on = 0; } }

  // --- the lullaby ---
  // A new note, and three bells in new places.
  song() { if (this.used.size >= LULLABY.length) this.used.clear(); const s = this.now = pick(LULLABY.filter(s => !this.used.has(s))); this.used.add(s); this.rung = []; shuffle(s.order).forEach((c, i) => { const o = this.small[i]; o.c = c; o.lock = false; o.stay = true; o.on = 0; for (const m of o.metal) m.material = this.t.colMat(RINGS[c]); }); this.dress(); this.t.pins = [s.clue]; this.mode = 'rest'; this.wait = this.t.hard ? 5 : 8; this.t.onWorm?.('clue'); }
  chime(o) {
    o.swing = 1; o.lock = true; if (o.c !== this.now.order[this.rung.length]) { play('no'); this.calm(3); this.mode = 'busy'; return this.t.onWorm?.('wrong', `You rang the ${o.c} bell ${['first', 'second', 'last'][this.rung.length]}. ${this.now.why}`); }
    this.rung.push(o.c); play(['chime1', 'chime2', 'chime3'][this.rung.length - 1]); this.t.world.burst(o.x, this.T + 2.6, -o.f, [RINGS[o.c], 0xffffff], 14); if (this.rung.length < 3) return this.t.onWorm?.('note', this.rung.length);
    this.calm(9); this.hits++; this.t.pins = null; this.mode = 'sleepy'; this.wait = 2.6; this.rise(this.X, this.f0 + 19.5, 0); this.t.onWorm?.('sleepy');
  }

  // --- what he does ---
  // He goes back under the sand and waits.
  calm(wait = 2.5) { this.mode = 'rest'; this.wait = wait; this.aim(null); }
  aim(x, f, r) { for (const m of this.mark) { show(m, x !== null); if (x !== null) { m.position.set(x, this.T + .07, -f); m.scale.x = m.scale.z = r * 1.55; } } }
  rise(x, f, lean, y = this.T) { this.bx = x; this.bf = f; this.by = y; this.lean = lean; this.up = .01; this.out = true; this.at = [x, f]; play('thump'); this.t.world.shake = .7; this.t.world.burst(x, y + .4, -f, DUST, 34); }
  // The bell rings, and he comes.
  ring() { const o = this.bells[0]; o.swing = 1; play('bell'); this.mode = 'race'; this.from = [...this.at]; this.wait = this.all = this.t.hard ? 1.8 : 2.3; this.aim(o.x, o.f, 2.7); this.t.onWorm?.('run'); }
  next() { this.round++; this.dress(); this.t.onWorm?.('stage'); this.calm(3.4); this.ear.k = -3.4; this.ear.state = 'loud'; if (this.round === 2) this.song(); }
  // After he has told his story.
  finish() { this.done = true; this.round = 3; this.mode = 'done'; this.out = false; this.up = 0; this.t.pins = null; this.dress(); this.open(); play('badge'); this.t.world.burst(this.X, this.T + 3, -this.W, [0xffc247, 0xffffff, 0x5a80cc], 40); this.t.onWorm?.('done'); }
  // In the quiet valley he comes out beside a noisy player.
  visit(p, y) { this.mode = 'visit'; this.wait = 1.5; this.rise(p.x + (p.x > this.t.X ? -1 : 1) * .1, -p.z + 2.6, 0, y); }

  move(dt, p) {
    const t = this.t, k = t.clock, fight = !!t.now.boss && !this.done, near = Math.abs(-p.z - this.W) < 70 || this.mode === 'visit' || this.follow; this.wait -= dt;
    if (this.out) { const down = this.mode === 'rest' || this.mode === 'visit' && this.wait < .4; this.up = clamp(this.up + dt * (down ? -2.6 : 5), 0, 1); if (!this.up) { this.out = false; if (this.mode === 'visit') { this.mode = 'rest'; this.at = [this.bx, this.bf]; } } }
    if (fight) this.fight(dt, p); const ear = fight && this.round === 1 && /rest|daze0/.test(this.mode); this.tint(ear ? this.ear.state : null); if (fight || this.eared) { this.eared = ear; t.hear?.(ear ? this.ear.state : null); }
    for (const o of this.bells) { const n = Math.floor(o.on * 12), hot = !o.lock; o.lamps.forEach((m, i) => m.material = t.glowMat(i < n || o.lock ? 0xffffff : hot && (this.round < 2 ? Math.sin(k * 5) > -.3 : true) ? 0xffc247 : 0x8a6a48)); } for (const o of [...this.big, ...this.small]) { o.swing = Math.max(0, o.swing - dt * .5); o.bell.rotation.z = Math.sin(k * 11) * o.swing * .7; }
    this.heaps(near && !this.out && !this.done && (fight && this.mode !== 'busy' || this.follow)); this.head.visible = this.body.visible = near && (this.out || this.done); if (this.head.visible) this.done && !this.cart ? null : this.done ? this.lie(dt) : this.stand(p);
    const dizzy = this.mode === 'daze'; this.stars.forEach((m, i) => { show(m, dizzy); const a = k * 4 + i * 2.1; m.position.set(this.head.position.x + Math.cos(a) * 1.9, this.head.position.y + 1.9, this.head.position.z + Math.sin(a) * 1.9); });
  }
  fight(dt, p) {
    const t = this.t, H = t.hard, T = this.T, xf = [p.x, clamp(-p.z, this.f0 + .8, this.W - 1)], far = (x, f) => Math.hypot(p.x - x, -p.z - f), low = p.y < T + 2;
    // Standing next to a bell rings it. After a new note, the player has to step away from a bell before it can ring.
    if (/rest|hunt/.test(this.mode)) for (const o of this.bells) { const d = far(o.x, o.f); if (d > 1.35) o.stay = false; if (o.lock || o.stay || d > 1.35 || !p.ground) { o.on = 0; continue; } o.on += dt / (this.round === 2 ? .8 : .35); if (o.on < 1) continue; o.on = 0; if (this.round === 2) return this.chime(o); this.aim(null); this.mode = 'busy'; return t.onWorm?.('bell'); }
    if (this.mode === 'rest') {
      if (this.round === 1) { this.wander(dt, xf, 1.6); if (this.ear.step(dt, p)) { this.mode = 'daze0'; this.wait = 1.3; this.rise(p.x, -p.z + 2.2, 0); this.hit(p, 'He heard you! Stand still when it is quiet.'); } return; }
      this.wander(dt, xf, 7); if (this.wait < 0 && !this.out) { this.mode = 'hunt'; this.time = 0; play('grunt'); }
    } else if (this.mode === 'hunt') { this.time += dt; this.go(xf, dt * (H ? 4.7 : 4)); if (Math.hypot(this.at[0] - xf[0], this.at[1] - xf[1]) < 1.1) { this.mode = 'rumble'; this.wait = H ? .75 : 1; this.spot = xf; this.aim(...xf, 1.9); play('quake'); t.world.shake = .5; } else if (this.time > 7) this.calm(H ? 2 : 3); }
    else if (this.mode === 'rumble') { this.at = [...this.spot]; if (this.wait > 0) return; const [x, f] = this.spot; this.aim(null); this.rise(x, f, 0); this.mode = 'daze0'; this.wait = 1; if (far(x, f) < 1.9 && low) this.hit(p, 'Bump! Run off the red mark when the ground shakes.'); }
    else if (this.mode === 'daze0') { if (this.round === 1) this.ear.step(dt, p); if (this.wait < 0) this.calm(H ? 2.4 : this.round === 2 ? 5 : 3.6); }
    else if (this.mode === 'race') { const o = this.bells[0], u = clamp(1 - this.wait / this.all, 0, 1); this.trail(this.from[0] + (o.x - this.from[0]) * u, this.from[1] + (o.f - this.from[1]) * u); if (this.wait > 0) return; this.aim(null); this.rise(o.x, o.f, o.side); t.world.burst(o.x + o.side * 1.8, T + 3, -o.f, [0xffe14a, 0xffffff], 20); play('bump'); this.mode = 'daze'; this.wait = 2.4; if (far(o.x, o.f) < 2.7 && low) this.hit(p, 'Too close! Run away from the bell when it rings.'); o.g.visible = false; this.hits++; t.onWorm?.('hit'); }
    else if (this.mode === 'daze') { if (this.wait > 0) return; this.dress(); if (this.hits >= STAGES[this.round]) return this.next(); this.calm(H ? 2.4 : 3.4); this.ear.k = -1; this.ear.state = 'loud'; }
    else if (this.mode === 'sleepy') { if (this.wait > 0) return; this.mode = 'busy'; t.onWorm?.('read'); }
  }
  // The line of sand goes round and round, away from the player.
  wander(dt, [x, f], r) { const a = this.t.clock * .9; this.go([this.X + Math.cos(a) * 4.4, clamp(f + Math.sin(a) * 3 + (f > this.f0 + LONG / 2 ? -r : r), this.f0 + 1, this.W - 1.5)], dt * 5); }
  go([x, f], step) { const dx = x - this.at[0], df = f - this.at[1], l = Math.hypot(dx, df); if (l > .01) { const s = Math.min(1, step / l); this.trail(this.at[0] + dx * s, this.at[1] + df * s); } }
  trail(x, f) { this.at = [x, f]; const l = this.line[0]; if (!l || Math.hypot(l[0] - x, l[1] - f) > .75) { this.line.unshift([x, f]); this.line.length = Math.min(this.line.length, 10); } }
  heaps(on) { const y = this.follow ?? this.T, k = this.t.clock; this.heap.forEach((m, i) => { const q = i ? this.line[i - 1] : this.at; show(m, !!on && !!q); if (q) m.position.set(q[0], y + .1 + Math.sin(k * 9 - i) * .07, -q[1]); }); }

  // --- how he looks ---
  // points: from his neck to his tail, as [x, f, y].
  draw(points) { let a = points[0]; for (let i = 0; i < SEG; i++) { const b = points[i + 1] || a; D.set(b[0] - a[0], b[2] - a[2], a[1] - b[1]); const l = D.length() || .01, w = 2.3 - Math.max(0, i - 8) * .19; Q.setFromUnitVectors(UP, D.divideScalar(l)); V.set((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, -(a[1] + b[1]) / 2); S.set(w, l + .12, w * .96); this.body.setMatrixAt(i, points[i + 1] ? M.compose(V, Q, S) : M.makeScale(0, 0, 0)); a = b; } this.body.instanceMatrix.needsUpdate = true; }
  // Out of the sand like a tower. He leans over when he bumps his head.
  stand(p) {
    const k = this.t.clock, u = this.up, dizzy = this.mode === 'daze', sleepy = /sleepy|busy/.test(this.mode) && this.round === 2, high = (sleepy ? 3.6 : 4.6) * u, sway = Math.sin(k * (dizzy ? 6 : 1.4)) * (dizzy ? .3 : .25), at = i => { const h = high - 1 - i * 1.1, q = Math.max(0, h / 4.6); return [this.bx + (this.lean * 1.5 + sway) * q * q, this.bf - (sleepy ? .6 * q : 0), this.by + h]; };
    this.draw(Array.from({ length: 8 }, (_, i) => at(i))); const [x, f, y] = at(-.6), face = Math.atan2(p.x - x, p.z + f); this.head.position.set(x, y + .5, -f); this.head.rotation.set(sleepy ? .18 + Math.sin(k * 1.6) * .1 : 0, clamp(Math.atan2(Math.sin(face), Math.cos(face)), -1.2, 1.2), -this.lean * .3 * u); this.mouth.scale.y = sleepy ? .35 + Math.abs(Math.sin(k * 1.6)) * .5 : dizzy ? .5 : .3 + Math.abs(Math.sin(k * 8)) * .4;
  }
  // Flat on the sand, waiting for a rider, and on the way home.
  lie(dt) {
    const c = this.cart, k = this.t.clock, ride = c.u >= 0, over = c.done && !ride, f = over ? c.f1 - 7 : ride ? c.f : c.f0 + 4.6, X = over ? c.wx - 7.5 : c.wx, base = a => over ? c.ground(c.f1) - .1 : ride ? c.at(clamp(a, c.f0, c.f1)) - 1.15 : c.T - 1.15;
    const at = i => { const a = f + 6.4 - i * 1.3, far = Math.abs(a - f), x = ride ? this.side?.[Math.round(clamp(f - a, 0, 15))] ?? c.x : 0; return [X + x + (ride ? 0 : Math.sin(i * .9) * .25), a, base(a) + (ride ? Math.min(1.5, Math.max(0, far - 1.6) * .4) * Math.sin(a * .8) : Math.sin(k * 1.5 - i * .5) * .05)]; };
    this.draw(Array.from({ length: SEG + 1 }, (_, i) => at(i))); const [x, a, y] = at(-.7), back = !ride && !over; this.turn = (this.turn ?? 0) + ((back ? 0 : Math.PI) - (this.turn ?? 0)) * (1 - Math.exp(-dt * 6)); this.head.position.set(x, y + .35, -a); this.head.rotation.set(0, this.turn, 0); this.mouth.scale.y = .3;
  }
  carry(c, s, dt) { const n = Math.floor(c.f); if (n !== this.last) { this.last = n; (this.side ??= []).unshift(c.x); this.side.length = Math.min(this.side.length, 16); if (c.at(c.f) - c.ground(c.f) < 2.4 || n % 3 === 0) this.t.world.burst(c.wx + c.x, c.ground(c.f) + .5, -c.f - 6, DUST, 6); } if ((this.hum = (this.hum || 0) - dt) < 0) { this.hum = 1.1; play('grunt'); } }
}

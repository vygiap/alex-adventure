// The Stone Giant at the top of the Sky Islands. He is not bad. He was told to guard the fire, and nobody told him that he could stop.
// Three stages. Feet: jump his dust rings, then throw light at his foot when it is stuck. Hands: run from his hand, then read which of its stones is weak.
// Heart: dodge the falling rocks, build steps up to the ember, and wake him.
import * as THREE from '../vendor/three.module.min.js';
import { WEAK } from './story.js';
import { play } from './ui.js';
import { plan } from './build.js';
import { pick, shuffle, chance } from './chance.js';

// R: one ring. D: two rings. K: his foot is stuck. h: a hand comes down. H: a hand comes down and stays. F: rocks fall. N: he kneels.
const PLAN = ['RDRK', 'HhHRhH', 'FhFN'], HARD = ['RDRDK', 'hHRhHDhhH', 'FhRFhDFN'], LONG = 17, SIZE = 1.2, STONE = [0x9aa3ad, 0x8a939e, 0xa6aeb6], MOSS = 0x5c9a4f, DUST = [0x9aa3ad, 0xcfc6e8, 0x6f7786], PAINT = { red: 0xd64933, blue: 0x3f7fc4, green: 0x4f9a4c, yellow: 0xf5c62e };
export const SHOULDER = 8.3, PIPS = 9;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), show = (m, on) => { m.visible = on; m.userData.off = !on; }, ease = u => u * u * (3 - 2 * u);

export class Giant {
  constructor(t, stage = 0) {
    const T = this.T = t.top, X = this.X = t.X, f0 = this.f0 = t.path(LONG, { hw: 6, quiet: true }), W = this.W = t.f; const l = t.ways; while (l.length && l.at(-1).f > f0) l.pop();
    Object.assign(this, { t, round: Math.min(stage, 3), i: 0, wait: 2, mode: 'rest', hits: Math.min(stage, 3) * 3, flying: 0, struck: 0, foot: 1, hand: 1, home: W + 4.6, away: W + 12.4, at: [X, T, W + 4.6], bits: [], used: new Set(), done: stage > 2, kneel: 0, lean: 0 });
    // His body. The lighter plates on the front break off as he is beaten.
    const g = this.g = new THREE.Group(), box = (w, h, d, x, y, z, c, par = g, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = !glow; par.add(m); return m; }, S = 0x6f7786, D = 0x5d6473; g.scale.setScalar(SIZE); t.g.add(g);
    this.plates = [[], [], []]; const plate = (n, ...a) => { const m = box(...a); this.plates[n].push(m); return m; };
    this.legs = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 1.3, 0, 0); g.add(w); box(1.4, 3, 1.4, 0, 1.6, 0, S, w); box(1.8, .9, 2.4, 0, .45, .35, D, w); for (const [y, z] of [[1.4, .75], [2.4, .75]]) plate(0, 1.2, .9, .3, 0, y, z, pick(STONE), w); plate(0, 1.9, .6, .9, 0, .55, 1.25, pick(STONE), w); box(1.44, .3, 1.44, 0, 2.95, 0, MOSS, w); return w; });
    box(4.4, 3.9, 2.4, 0, 4.9, 0, S); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { const mid = y === 1 && (x === 1 || x === 2); plate(mid || y === 0 ? 2 : 1, 1.02, 1.18, .4, x * 1.06 - 1.59, 3.65 + y * 1.25, 1.3, pick(STONE)); }
    this.heart = box(1.2, 1.2, .5, 0, 4.95, 1.22, 0xffa52e, g, true); box(1.7, 1.7, .3, 0, 4.95, 1.1, 0x3a2c30); for (const s of [-1, 1]) { box(1.5, 1.3, 1.9, s * 2.7, 6.3, 0, STONE[0]); box(1.54, .3, 1.94, s * 2.7, 7, 0, MOSS); }
    const head = this.head = new THREE.Group(); head.position.set(0, 7, .2); g.add(head); box(2.1, 1.9, 1.9, 0, .95, 0, STONE[1], head); box(2.2, .35, 2, 0, 1.95, 0, MOSS, head); box(2.2, .35, .4, 0, 1.45, .9, D, head); box(1, .5, .5, 0, .75, 1.05, STONE[2], head); box(1.3, .18, .1, 0, .3, .96, 0x3a4048, head); this.eyes = [-1, 1].map(s => box(.42, .34, .12, s * .55, 1.1, .97, 0xff5a3a, head, true));
    // A little tree grows on his head, because he has stood still for so long.
    box(.24, .8, .24, .5, 2.4, -.2, 0x7a5230, head); box(1, .7, 1, .5, 2.95, -.2, 0xd68ad0, head); box(.6, .5, .6, .5, 3.5, -.2, 0xe6a3c8, head);
    // His hands float beside him. The light of the ember holds him together.
    this.hands = [-1, 1].map(s => { const w = new THREE.Group(); w.scale.setScalar(SIZE); t.g.add(w); box(2, 1.5, 2, 0, .75, 0, S, w); for (let i = 0; i < 4; i++) box(.44, .6, .8, i * .5 - .75, .3, 1.2, STONE[i % 3], w); box(.6, .7, .9, -s * 1.2, .5, .3, STONE[1], w); plate(1, 1.7, .3, 1.5, 0, 1.6, 0, pick(STONE), w); box(2.04, .3, .5, 0, 1.3, -.8, MOSS, w); w.at = [X + s * 4.6, T + 3.4, this.home - .6]; return w; });
    this.place(...this.at); for (const w of this.hands) this.put(w, ...w.at);
    // The wall of broken stones in front of him.
    this.ref = {}; t.solid(0, W, 14, .5, T + 9, 9, this.ref); this.stones = Array.from({ length: 12 }, (_, i) => t.mesh(i - 5.5, W, .95, .5 + (i * 7 % 4) * .16, .7, T + .3, pick(STONE))); this.ref.touch = () => { if (this.mode === 'kneel') { this.mode = 'busy'; t.onGiant?.('build'); } }; this.board = t.label('Build!', 0, W - .4, T + 1.5, { flat: false, size: 1.1, wide: 3, bg: '#ffc247' }); show(this.board, false);
    // Warnings on the ground.
    const mark = (w, d, c = 0xff3b1f) => { const m = t.mesh(0, f0, w, .05, d, T + .05, c, true); m.userData.f = undefined; show(m, false); return m; };
    this.half = mark(6, LONG); this.sole = mark(2.6, 3); this.rings = [0, 1].map(() => { const m = new THREE.InstancedMesh(t.world.cube, t.glowMat(0xfff0b0), 44); m.frustumCulled = m.visible = false; t.g.add(m); return { m, r: -1, x: 0 }; });
    this.rocks = Array.from({ length: t.hard ? 4 : 3 }, (_, i) => { const m = t.mesh(0, f0, 1.3, 1.3, 1.3, 0, STONE[i % 3]); m.userData.f = undefined; show(m, false); return { m, mark: mark(1, 1), live: false, wait: 0 }; });
    // Three stones on the hand that stays, and an arrow over the one that the light will hit.
    this.weak = [-1, 0, 1].map(i => { const w = new THREE.Group(); t.g.add(w); w.visible = false; const stone = box(1.35, 1.35, 1.2, 0, 0, 0, PAINT.red, w), moss = [box(1.42, .4, 1.28, 0, .6, 0, MOSS, w), box(.4, .5, .1, -.3, .3, .62, MOSS, w), box(.3, .3, .1, .35, .36, .62, MOSS, w)], crack = [[.1, .6, .12, .3, .3], [-.1, .1, .12, .46, -.4], [.12, -.35, .12, .4, .35]].map(([x, y, a, b, r]) => { const m = box(a, b, .1, x, y, .62, 0x15191b, w); m.rotation.z = r; return m; }), star = [box(.6, .6, .1, 0, 0, .62, 0xffffff, w, true), box(.6, .6, .1, 0, 0, .63, 0xffffff, w, true)]; star[1].rotation.z = Math.PI / 4; return { g: w, k: i, stone, moss, crack, star }; });
    this.arrow = new THREE.Group(); box(.5, .7, .3, 0, .6, 0, 0xffc247, this.arrow, true); const tip = box(.62, .62, .3, 0, 0, 0, 0xffc247, this.arrow, true); tip.rotation.z = Math.PI / 4; this.arrow.visible = false; t.g.add(this.arrow);
    for (let n = 0; n < this.round; n++) this.strip(n); if (this.done) this.open();
    t.aims.push(p => this.aim(p)); t.moving.push(this); t.way(0, f0 + 2, T); t.way(0, f0 + 7, T, { giant: this });
  }
  place(x, y, f) { this.at = [x, y, f]; this.g.position.set(x, y, -f); }
  put(w, x, y, f) { w.at = [x, y, f]; w.position.set(x, y, -f); }
  // Pieces of stone break off and fall. With `now` they are only gone, for a fight that is continued.
  strip(n, count = 99, fall) { let k = 0; for (const m of this.plates[n]) { if (!m.visible) continue; if (k++ >= count) break; if (fall) { const c = new THREE.Mesh(this.t.world.cube, m.material), q = new THREE.Vector3(); m.getWorldPosition(q); m.getWorldScale(c.scale); c.position.copy(q); this.t.g.add(c); this.bits.push({ m: c, v: [(chance() - .5) * 5, 3 + chance() * 3, 2 + chance() * 3], u: 0 }); } m.visible = false; } }

  // What light can hit now.
  aim(p) {
    const t = this.t; if (!t.now.boss || this.done) return null;
    if (this.mode === 'stuck' && this.struck + this.flying < 3) { const x = this.X + this.foot * 1.3 * SIZE, at = [x, this.T + .8, this.home - 1.8]; return { far: 1, aimed: () => this.flying++, at: () => at, hit: () => { this.flying--; this.struck++; this.crack(0); } }; }
    if (this.mode === 'pick' && !this.flying) { const o = this.near(p), at = o.g.position, spot = [at.x, at.y, -at.z]; return { far: 1, aimed: () => this.flying = 1, at: () => spot, hit: () => { this.flying = 0; this.mode = 'busy'; t.onGiant?.('stone', this.kind[o.k + 1].why); } }; }
    return null;
  }
  near(p) { return [...this.weak].sort((a, b) => Math.abs(a.g.position.x - p.x) - Math.abs(b.g.position.x - p.x))[0]; }
  crack(n) { this.hits++; this.jolt = .5; play('thump'); this.strip(n, Math.ceil(this.plates[n].length / 3), true); this.t.world.shake = .4; this.t.onGiant?.('hit'); if (this.hits % 3 === 0) this.next(); }
  next() {
    this.strip(this.round, 99, true); this.round++; Object.assign(this, { i: 0, mode: 'rest', wait: 2.6, struck: 0, flying: 0 }); this.clear(); play(this.round < 3 ? 'rumble' : 'badge'); if (this.round < 3) return this.t.onGiant?.('stage');
    this.done = true; this.open(); this.t.world.burst(this.X, this.T + 6, -this.home + 2, [0xffa52e, 0xffc247, 0xffffff], 40); this.t.onGiant?.('done');
  }
  open() { this.t.drop(this.ref.box); for (const m of this.stones) show(m, false); show(this.board, false); for (const r of this.steps || []) this.t.drop(r.box); for (const o of this.site?.slots || []) show(o.m, false); this.heart.material = this.t.glowMat(0xffd98a); this.heart.scale.set(.7, .7, .5); for (const e of this.eyes) e.material = this.t.glowMat(0x9fe4ff); }
  clear() { show(this.half, false); show(this.sole, false); for (const r of this.rings) { r.r = -1; r.m.visible = false; } for (const o of this.rocks) { o.live = false; show(o.m, false); show(o.mark, false); } for (const o of this.weak) o.g.visible = false; this.arrow.visible = false; this.t.pins = null; }
  hit(p, say) { if (this.t.crash(p, say)) this.hurt = (this.hurt || 0) + 1; }

  // --- the weak stone ---
  // A new clue, and three stones that fit it. Only the first one of each set is weak, and `why` says what is wrong with each of the others.
  clue() {
    if (this.used.size >= WEAK.length) this.used.clear(); const s = pick(WEAK.filter(s => !this.used.has(s))); this.used.add(s); this.kind = s.row ? (chance() < .5 ? [...s.stones] : [...s.stones].reverse()) : shuffle(s.stones);
    this.weak.forEach((o, i) => { const k = this.kind[i]; o.stone.material = this.t.colMat(PAINT[k.c]); for (const [name, list] of [['moss', o.moss], ['crack', o.crack], ['star', o.star]]) for (const m of list) m.visible = k.has === name; }); this.t.pins = [s.clue]; this.mode = 'pick'; this.t.onGiant?.('clue');
  }
  get right() { return this.weak.find(o => !this.kind[o.k + 1].why); }

  // --- the steps ---
  // Steps from the wall up to the ember, built with the player's blocks.
  stairs() {
    const t = this.t, q = { ...plan('steps', t.hard), goal: 'Build steps to the ember', title: 'Build steps to the ember' }, B = 1.4, w = q.w, X = this.X, T = this.T, slots = [], tags = [], s = this.site = { plan: q, slots, empty: () => slots.filter(o => !o.full) }; t.ghost ??= new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .34, depthWrite: false });
    for (let j = 0; j < q.high; j++) { for (let y = 1; y <= j + 1; y++) for (let i = 0; i < w; i++) { const o = { x: (i - (w - 1) / 2) * B, f: this.W + (j + .5) * B, y: T + y - .5 }; o.m = t.mesh(0, o.f, B * .9, .9, B * .9, o.y, 0xffffff); o.m.position.x = X + o.x; Object.assign(o.m, { material: t.ghost, castShadow: false, receiveShadow: false }); o.m.userData.slot = o; o.m.userData.f = undefined; slots.push(o); } const m = t.label(j + 1, 0, this.W + (j + .5) * B, T + .12, { size: .8, bg: '#ffc247' }); m.position.x = X + w / 2 * B + .6; show(m, false); tags.push(m); }
    const mid = this.W + q.high * B / 2; s.start = () => { for (const m of this.stones) show(m, false); show(this.board, false); }; s.hint = () => { for (const m of tags) show(m, true); }; s.put = t.putBlock(B); s.find = t.findSlot(slots); s.desk = { at: [X, T + q.high * .5, -mid], yaw: .8, pitch: .42, d: 8 + q.high * 1.2 };
    const solid = (x, f, w, d, top, h) => { const r = {}, b = { x0: x - w / 2, x1: x + w / 2, z0: -f - d / 2, z1: -f + d / 2, y0: top - h, y1: top }; r.box = b; t.lift(b); (this.steps ??= []).push(r); };
    s.finish = () => { for (const m of tags) show(m, false); t.drop(this.ref.box); const side = 7 - w * B / 2; for (const k of [-1, 1]) solid(X + k * (w * B / 2 + side / 2), mid, side, q.high * B + .5, T + 12, 12); solid(X, this.W + q.high * B + .4, 14, .6, T + 14, 14); for (let j = 0; j < q.high; j++) solid(X, this.W + (j + .5) * B, w * B, B, T + j + 1, j + 1); this.high = q.high; this.mode = 'climb'; }; return s;
  }

  move(dt, p) {
    const t = this.t, T = this.T, X = this.X, f = -p.z, k = t.clock; this.bits = this.bits.filter(b => { b.u += dt; b.v[1] -= dt * 14; b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; b.m.rotation.x += dt * 4; if (b.u < 2) return true; t.g.remove(b.m); return false; });
    this.jolt = Math.max(0, (this.jolt || 0) - dt); const glow = 1 + Math.sin(k * 5) * .08; if (!this.done) this.heart.scale.set(1.2 * glow, 1.2 * glow, .5); if (this.cart?.u >= 0) return;
    const go = (w, x, y, ff, sp) => { const e = 1 - Math.exp(-dt * sp), [a, b, c] = w.at; this.put(w, a + (x - a) * e, b + (y - b) * e, c + (ff - c) * e); }, idle = i => { const s = i ? 1 : -1; go(this.hands[i], this.at[0] + s * 4.6, this.at[1] + 3.2 + Math.sin(k * 1.6 + i * 2) * .3, this.at[2] - .8, 4); };
    if (this.done) { // He steps back and waits. After the ride he stands beside the path.
      const over = this.cart?.done, to = over ? [X - 11, this.cart.ground(this.cart.f1), this.cart.f1 + 5] : [X, T, this.away], e = 1 - Math.exp(-dt * 1.6); this.place(...this.at.map((v, i) => over || Math.abs(v - to[i]) > 40 ? to[i] : v + (to[i] - v) * e)); this.g.rotation.set(0, 0, 0); this.legs.forEach(w => { w.position.y = 0; w.rotation.x = 0; }); if (over) for (const w of this.hands) if (Math.abs(w.at[2] - to[2]) > 20) this.put(w, ...to); idle(0); if (over) go(this.hands[1], to[0] + 5, to[1] + 8 + Math.sin(k * 6) * .8, to[2] - 1, 5); else idle(1); return;
    }
    // The heart is lower when he kneels, so that the steps reach it.
    const low = /kneel|climb|heart|busy/.test(this.mode) && this.kneeling; this.kneel += ((low ? 1 : 0) - this.kneel) * (1 - Math.exp(-dt * 3)); const high = this.site?.plan.high ?? 4, near = this.W + high * 1.4 + 2.5; this.place(X + Math.sin(this.jolt * 60) * this.jolt * .3, T - this.kneel * (5 * SIZE - high - .7) + Math.sin(k * 1.5) * .06, this.home + (near - this.home) * this.kneel); this.g.rotation.x = this.kneel * .08; this.head.rotation.x = this.kneel * .3; this.head.rotation.y = clamp((p.x - X) * .07, -.4, .4);
    const foot = this.legs[this.foot > 0 ? 1 : 0]; this.legs.forEach((w, i) => { if (this.mode !== 'stuck') w.rotation.z = 0; if (w !== foot || !/lift|stuck/.test(this.mode)) w.position.y += (0 - w.position.y) * Math.min(1, dt * 10); }); this.hands.forEach((w, i) => { if (!(/^(aim|slam|pick|clue)$/.test(this.mode) && i === (this.hand > 0 ? 1 : 0)) && !(this.mode === 'busy' && this.holding && i === (this.hand > 0 ? 1 : 0))) idle(i); });
    if (!t.now.boss) return; const quick = t.hard ? 1.22 : 1; this.wait -= dt; this.waves(dt * quick, p); this.fall(dt * quick, p);
    if (this.mode === 'rest') {
      if (this.wait > 0 || this.rings.some(r => r.r >= 0) || this.rocks.some(r => r.live)) return; const c = (t.hard ? HARD : PLAN)[this.round][this.i++]; if (!c) { this.i = 0; return; }
      if (c === 'R' || c === 'D') { this.mode = 'lift'; this.foot = -this.foot; this.two = c === 'D'; this.wait = 1 / quick; this.warn(); }
      else if (c === 'K') { this.mode = 'lift'; this.foot = -this.foot; this.two = false; this.last = true; this.wait = 1 / quick; this.warn(); }
      else if (c === 'h' || c === 'H') { this.mode = 'aim'; this.hand = Math.abs(p.x - X) < .4 ? -this.hand : Math.sign(p.x - X); this.stay = c === 'H'; this.wait = t.hard ? 1.75 / quick : 2.5; this.half.position.set(X + this.hand * 3, T + .05, -(this.f0 + LONG / 2)); show(this.half, true); play('grunt'); }
      else if (c === 'F') { this.mode = 'rain'; this.wait = t.hard ? 7 : 5.5; this.rocks.forEach((o, i) => o.wait = .3 + i * .5); play('rumble'); t.world.shake = .8; }
      else { this.mode = 'kneel'; this.kneeling = true; show(this.board, true); play('check'); t.onGiant?.('kneel'); }
    } else if (this.mode === 'lift') {
      foot.position.y = this.wait > .16 ? Math.min(1.7, foot.position.y + dt * 4) : Math.max(0, foot.position.y - dt * 14); if (this.wait > 0) return; foot.position.y = 0; show(this.sole, false); this.boom(this.X + this.foot * 1.3 * SIZE);
      if (this.two) { this.two = false; this.wait = t.hard ? .85 : 1.05; foot.position.y = 0; this.warn(); return; } if (this.last) { this.last = false; this.mode = 'stuck'; this.wait = t.hard ? 9 : 13; foot.position.y = -.35; play('check'); t.onGiant?.('stuck'); return; } this.mode = 'rest'; this.wait = .5;
    } else if (this.mode === 'stuck') { foot.rotation.z = Math.sin(k * 16) * .06; if (this.wait > 0 || this.flying) return; foot.rotation.z = 0; this.mode = 'rest'; this.i = 0; this.wait = 1; t.onGiant?.('free'); } // Too slow: he pulls his foot out and starts again.
    else if (this.mode === 'aim') { const w = this.hands[this.hand > 0 ? 1 : 0]; if (this.wait > .22) go(w, X + this.hand * 3, T + 7.5, this.f0 + 10.5, 4); else { this.mode = 'slam'; this.wait = .22; } }
    else if (this.mode === 'slam') {
      const w = this.hands[this.hand > 0 ? 1 : 0], u = clamp(1 - this.wait / .22, 0, 1); this.put(w, X + this.hand * 3, T + 7.5 * (1 - u * u), w.at[2]); if (u < 1) return; show(this.half, false); play('boom'); t.world.shake = .7; for (const d of [3, 8, 13]) t.world.burst(X + this.hand * 3, T + .3, -(this.f0 + d), DUST, 8);
      if ((p.x - X) * this.hand > (t.hard ? -.15 : .15) && p.y < T + 2.2) this.hit(p, 'Smash! Run to the side that is not red.'); if (this.stay) { this.holding = true; this.stones3(); this.clue(); } else { this.mode = 'rest'; this.wait = t.hard ? .7 : 1.1; }
    } else if (this.mode === 'pick') { const o = this.near(p); this.arrow.visible = true; this.arrow.position.set(o.g.position.x, o.g.position.y + 1.5 + Math.sin(k * 6) * .15, o.g.position.z); }
    else if (this.mode === 'rain') { if (this.wait <= 0) { this.mode = 'rest'; this.wait = .6; } }
    else if (this.mode === 'climb' && p.ground && p.y > T + this.high - .2) { this.mode = 'busy'; t.onGiant?.('heart'); }
  }
  stones3() { const w = this.hands[this.hand > 0 ? 1 : 0]; for (const o of this.weak) { o.g.visible = true; o.g.position.set(this.X + this.hand * 3 + o.k * 1.75, this.T + 2.85, w.position.z); } }
  // The right stone breaks, and the hand goes back up.
  smash() { const o = this.right; this.t.world.burst(o.g.position.x, o.g.position.y, o.g.position.z, [PAINT[this.kind[o.k + 1].c], ...DUST], 24); this.holding = false; for (const q of this.weak) q.g.visible = false; this.arrow.visible = false; this.t.pins = null; this.mode = 'rest'; this.wait = 1.2; this.crack(1); }
  warn() { this.sole.position.set(this.X + this.foot * 1.3 * SIZE, this.T + .06, -(this.home - .6)); show(this.sole, true); play('grunt'); }
  boom(x) { const r = this.rings.find(r => r.r < 0) || this.rings[0]; r.r = 1; r.x = x; r.m.visible = true; play('boom'); this.t.world.shake = .5; }
  // Rings of dust that roll out from his foot.
  waves(dt, p) {
    const cf = this.home - 1.6, m = M; for (const o of this.rings) { if (o.r < 0) continue; o.r += dt * 6; const r = o.r; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, x = o.x + Math.cos(a) * r, d = cf + Math.sin(a) * r, on = Math.abs(x - this.X) < 6 && d < this.W - .3 && d > this.f0; m.makeRotationY(-a).scale(V.set(.3, on ? .34 : 0, Math.max(.4, r * .15))).setPosition(x, this.T + .18, -d); o.m.setMatrixAt(i, m); } o.m.instanceMatrix.needsUpdate = true;
      if (Math.abs(Math.hypot(p.x - o.x, -p.z - cf) - r) < .34 && p.y < this.T + .4) this.hit(p, 'The dust ring got you! Jump over it.'); if (r > LONG + 5) { o.r = -1; o.m.visible = false; } }
  }
  // Rocks that fall where the player is running to.
  fall(dt, p) {
    for (const o of this.rocks) {
      if (!o.live) { if (this.mode !== 'rain' || this.wait < 1 || (o.wait -= dt) > 0) continue; Object.assign(o, { live: true, u: 0, x: clamp(p.x + p.vx * .35 + (chance() - .5) * 1.6, this.X - 5.3, this.X + 5.3), f: clamp(-p.z - p.vz * .35 + (chance() - .5) * 1.6, this.f0 + .7, this.W - 1.2) }); o.mark.position.set(o.x, this.T + .05, -o.f); show(o.mark, true); show(o.m, true); }
      o.u += dt / 1.35; o.mark.scale.x = o.mark.scale.z = .8 + Math.min(1, o.u) * 1.8; o.m.position.set(o.x, this.T + .6 + Math.max(0, 1 - o.u) * 15, -o.f); o.m.rotation.x += dt * 4; if (o.u < 1) continue; o.live = false; o.wait = .35; show(o.m, false); show(o.mark, false); play('thump'); this.t.world.burst(o.x, this.T + .3, -o.f, DUST, 8); if (Math.hypot(p.x - o.x, -p.z - o.f) < 1.3 && p.y < this.T + 1.7) this.hit(p, 'Bonk! Keep running off the red marks.');
    }
  }
  // On the ride home the player sits on his shoulder.
  carry(c, s) {
    const x = c.wx + c.x - 2.7 * SIZE, y = c.ground(c.f), q = Math.sin(c.step * Math.PI), a = this.side ??= 1; if (c.step < this.was) this.side = -a; this.was = c.step; this.place(x, y + q * .2, c.f); this.g.rotation.set(0, Math.PI, 0); this.legs.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * this.side * q * .5; w.position.y = 0; }); this.head.rotation.set(0, 0, 0); this.hands.forEach((w, i) => { const k = i ? 1 : -1; this.put(w, x + k * 4.4, y + 3 + q * .3, c.f + k * this.side * q * 1.2); });
  }
}
const M = new THREE.Matrix4(), V = new THREE.Vector3();

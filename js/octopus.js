// Tangle, the giant octopus at the bottom of the bay. He is not bad. He took the lamp because it is too dark to read down there.
// His arms follow the scout and never look where they are going, so the way to win is to make him tie his own arms in knots. There are three stages.
// One: an arm follows, and a lap around any post wraps it up. Two: ink makes it dark, and a clue says which post is strong. Three: two arms at once, that must cross.
import * as THREE from '../vendor/three.module.min.js';
import { POSTS } from './story.js';
import { play } from './ui.js';
import { pick, shuffle, chance } from './chance.js';

export const ARMS = 8;
const LONG = 19, SEG = 56, LAP = 5.3, REACH = 3.5, SKIN = 0xb4508a, DARK = 0x96407a, SUCK = 0xffc4dc, PAINT = { red: 0xd64933, blue: 0x3f7fc4, green: 0x4f9a4c, yellow: 0xf5c62e }, INK = [0x2a1f4a, 0x3a2c60, 0x1d1638];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), show = (m, on) => { m.visible = on; m.userData.off = !on; }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), D = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), COL = new THREE.Color();
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0));
// Do two straight arms cross? Points are [x, f].
export function cross([a, b], [c, d]) { const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0; }

export class Octopus {
  constructor(t, stage = 0) {
    const T = this.T = t.top, X = this.X = t.X, f0 = this.f0 = t.path(LONG, { hw: 6, quiet: true }), W = this.W = t.f; const l = t.ways; while (l.length && l.at(-1).f > f0) l.pop(); const done = stage > 2;
    Object.assign(this, { t, round: Math.min(stage, 3), hits: [0, 3, 6, 8][Math.min(stage, 3)], done, mode: 'rest', wait: 2.4, wind: [0, 0, 0], out: [], used: new Set(), side: 1, home: W + 5, hx: X, aside: 0, bits: 0, hurt: 0 });
    const box = (w, h, d, x, y, z, c, par, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = !glow; par.add(m); return m; };
    // His body: a big round head, sleepy eyes, reading glasses and spots.
    const g = this.g = new THREE.Group(); t.g.add(g); box(4.6, 2.2, 4, 0, 1.4, 0, SKIN, g); this.head = new THREE.Group(); this.head.position.y = 2.2; g.add(this.head); const H = this.head; for (const [w, h, d, y] of [[5.2, 2.4, 4.6, 1.2], [4.6, 1.6, 4.2, 3.1], [3.4, 1, 3.2, 4.3], [1.8, .5, 1.8, 5]]) box(w, h, d, 0, y, -.2, SKIN, H); for (const [x, y, z, s] of [[-1.6, 3.4, 1.8, .5], [1.2, 3.8, 1.6, .7], [.2, 4.6, 1.2, .45], [-2.62, 1.6, .4, .8], [2.62, 2, -.4, .7]]) box(s, s, .2, x, y, z, DARK, H).rotation.y = Math.abs(x) > 2.6 ? Math.PI / 2 : 0;
    this.eyes = [-1, 1].map(s => { box(1.3, 1.3, .3, s * 1.15, 1.7, 2.15, 0xffffff, H, true); const e = box(.5, .75, .16, s * 1.15, 1.65, 2.36, 0x1d1638, H); for (const [w, h, x, y] of [[1.6, .16, 0, .75], [1.6, .16, 0, -.75], [.16, 1.6, .75, 0], [.16, 1.6, -.75, 0]]) box(w, h, .14, s * 1.15 + x, 1.7 + y, 2.42, 0xffc247, H); return e; }); box(.7, .16, .14, 0, 1.8, 2.42, 0xffc247, H); this.mouth = box(1, .3, .12, 0, .35, 2.16, 0x5a1f44, H);
    // The lighthouse lamp stands beside him, with a pile of books.
    const p = new THREE.Group(); p.position.set(X + 5.6, T, -W - 2.6); t.g.add(p); box(1.3, .3, 1.3, 0, .15, 0, 0x39444c, p); this.lamp = box(.9, 1.2, .9, 0, .95, 0, 0xfff3a0, p, true); box(1.3, .3, 1.3, 0, 1.7, 0, 0xc24a3a, p); const b = new THREE.Group(); b.position.set(X - 5.4, T, -W - 2.4); t.g.add(b); [0xd64933, 0x3f7fc4, 0x4f9a4c, 0xf5c62e, 0x7a68b8, 0xd64933].forEach((c, i) => { box(1.5, .3, 1.1, (i % 2) * .16, .17 + i * .32, 0, c, b); box(1.4, .2, .1, (i % 2) * .16, .17 + i * .32, .54, 0xfff6e0, b); });
    // Three posts of coral to run around. The small lights on the ground fill up during a lap.
    this.posts = [[-3.4, 8], [3.3, 9], [-.6, 14]].map(([x, f], i) => {
      const o = { x: X + x, f: f0 + f, i, on: 0 }, w = new THREE.Group(); w.position.set(o.x, T, -o.f); t.g.add(w); o.body = [0, 1, 2].map(k => box(1.1 - k * .08, 1, 1.1 - k * .08, 0, .5 + k, 0, [0xf07a8a, 0xffa552, 0xc77af0][i], w)); o.tips = [[.5, 2.6, .9], [-.5, 2, .7]].map(([a, y, h]) => box(.36, h, .36, a, y + .4, 0, [0xf07a8a, 0xffa552, 0xc77af0][i], w)); o.stripes = [.6, 1.4, 2.2].map(y => box(1.16, .3, 1.16, 0, y, 0, 0xffffff, w, true)); o.dots = [[-.2, .5], [.25, 1.2], [-.25, 1.8], [.15, 2.4]].map(([a, y]) => box(.32, .32, 1.16, a, y, 0, 0xffffff, w, true)); o.shell = [box(.8, .7, .2, 0, 1.5, .62, 0xffd0e0, w, true), box(.4, .3, .24, 0, 1.05, .62, 0xff8ac0, w, true)]; for (const m of [...o.stripes, ...o.dots, ...o.shell]) m.visible = false;
      o.g = w; t.solid(x, o.f, 1.05, 1.05, T + 9, 9); o.lap = Array.from({ length: 12 }, (_, k) => { const a = k / 12 * Math.PI * 2, m = t.mesh(x + Math.cos(a) * 1.5, o.f + Math.sin(a) * 1.5, .24, .06, .24, T + .05, 0x5f7f8a, true); m.userData.f = undefined; return m; }); return o;
    });
    (t.clear ??= []).push([X - 8.6, W + 10, 6]); // Nothing grows where he sits after the fight.
    // His arms. Each one is drawn as a row of blocks along a line. free: it waves beside him. tied: it is in a knot.
    this.arms = Array.from({ length: ARMS }, (_, i) => { const m = new THREE.InstancedMesh(t.world.cube, this.skin ??= new THREE.MeshLambertMaterial({ map: t.world.mat.map }), SEG); m.frustumCulled = false; m.castShadow = true; for (let k = 0; k < SEG; k++) m.setColorAt(k, COL.set(k % 4 === 1 ? SUCK : k % 2 ? DARK : SKIN)); t.g.add(m); return { i, m, a: (i + .5) / ARMS * Math.PI * 2, state: i < this.hits ? 'tied' : 'free' }; });
    // Warnings on the ground, and the wall of rocks in front of him.
    this.marks = [0, 1].map(() => { const m = t.mesh(0, f0, 1.3, .05, 1, T + .06, 0xff3b1f, true); m.userData.f = undefined; show(m, false); return m; }); this.ref = {}; t.solid(0, W, 14, .5, T + 9, 9, this.ref); this.rocks = Array.from({ length: 12 }, (_, i) => t.mesh(i - 5.5, W, .95, .4 + (i * 7 % 4) * .14, .7, T + .24, pick([0x5f7f8a, 0x54727e, 0x6a8a94]))); if (done) { this.open(); this.aside = 1; }
    g.position.set(X, T, -this.home); t.moving.push(this); t.way(0, f0 + 2, T); t.way(0, f0 + 9, T, { octo: this });
  }
  // A pink jellyfish floats over his book, now that the lamp has gone home.
  glow() { show(this.lamp.parent, false); if (this.jelly) return; const g = this.jelly = new THREE.Group(); for (const [w, h, d, y, c] of [[1.3, .6, 1.1, 0, 0xf0559a], [.8, .3, .7, .42, 0xff8ac0]]) { const m = new THREE.Mesh(this.t.world.cube, this.t.glowMat(c)); m.scale.set(w, h, d); m.position.y = y; g.add(m); } for (const a of [-.4, 0, .4]) { const m = new THREE.Mesh(this.t.world.cube, this.t.glowMat(0xffb3d9)); m.scale.set(.12, .9, .12); m.position.set(a, -.7, 0); g.add(m); } this.t.g.add(g); }
  open() { this.t.drop(this.ref.box); for (const m of this.rocks) show(m, false); }
  hit(p, say) { if (this.t.crash(p, say)) this.hurt++; }

  // --- his arms ---
  // An arm shoots out to where the player is standing. After that it follows the same way as the player goes.
  reach(p, side) { const arm = this.arms.find(a => a.state === 'free' && a.i % 2 === (side > 0 ? 1 : 0)) || this.arms.find(a => a.state === 'free'), from = [this.X + side * 3.6, this.W + 2.2], to = [p.x, clamp(-p.z, this.f0 + .6, this.W - 1)]; Object.assign(arm, { state: 'aim', pts: [from, to], len: 0, all: far(from, to), way: [to], line: [from, to] }); this.out.push(arm); return arm; }
  stripe(k, arm) { const m = this.marks[k], [a, b] = arm.line, l = far(a, b); m.scale.z = l; m.position.set((a[0] + b[0]) / 2, this.T + .06, -(a[1] + b[1]) / 2); m.rotation.y = Math.atan2(b[0] - a[0], -(b[1] - a[1])); show(m, true); }
  back(arm) { arm.state = 'back'; this.out = this.out.filter(a => a !== arm); }
  // Where the end of the arm is now.
  tip(arm) { return this.along(arm, arm.len); }
  along(arm, d) { const l = arm.pts; for (let i = 1; i < l.length; i++) { const s = far(l[i - 1], l[i]); if (d <= s || i === l.length - 1) { const u = s ? clamp(d / s, 0, 1) : 1; return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u, (l[i - 1][2] || 0) + ((l[i][2] || 0) - (l[i - 1][2] || 0)) * u]; } d -= s; } return l[0]; }
  // How far the player has gone around each post while the arm follows. Going back, or going away, undoes it.
  laps(p) { for (const o of this.posts) { const dx = p.x - o.x, df = -p.z - o.f, a = Math.atan2(df, dx), d = Math.hypot(dx, df); if (d > REACH) { o.on = 0; o.last = null; } else { if (o.last != null) o.on += Math.atan2(Math.sin(a - o.last), Math.cos(a - o.last)); o.last = a; } if (Math.abs(o.on) >= LAP) return o; } return null; }
  clear() { for (const o of this.posts) { o.on = 0; o.last = null; } for (const m of this.marks) show(m, false); }
  // Every arm that is out is tied. Each knot takes one off his bar.
  tie() { const n = this.out.length; for (const a of this.out) { a.state = 'tied'; this.hits++; } this.out = []; this.post = null; this.clear(); play('thump'); this.t.world.shake = .5; this.t.onOcto?.('hit', n); if (this.hits >= [3, 6, 8][this.round]) return this.next(); this.mode = 'rest'; this.wait = 1.5; if (this.round === 1) this.clue(); }
  next() { this.round++; this.mode = 'rest'; this.wait = 2.8; this.dress(); if (this.round < 3) { play('giggle'); this.t.onOcto?.('stage'); if (this.round === 1) this.clue(); return; } this.mode = 'laugh'; this.wait = 1.6; play('giggle'); }
  // After the last page has been read.
  finish() { this.done = true; this.mode = 'done'; this.open(); play('badge'); this.t.world.burst(this.X, this.T + 6, -this.home + 2, [0xffc247, 0xf79ad0, 0xffffff], 40); this.t.onOcto?.('done'); }
  // He pulls everything back and starts again, such as after a mistake.
  calm(wait = 2) { for (const a of [...this.out]) this.back(a); this.clear(); this.mode = 'rest'; this.wait = wait; this.post = null; }

  // --- the strong post ---
  // A new clue, and three posts that fit it. `why` says what is wrong with each of the others.
  clue() { if (this.used.size >= POSTS.length) this.used.clear(); const s = pick(POSTS.filter(s => !this.used.has(s))); this.used.add(s); this.kind = shuffle(s.posts); this.dress(); this.t.pins = [s.clue]; this.wait = this.t.hard ? 5 : 7; this.t.onOcto?.('clue'); }
  get right() { return this.kind ? this.posts.find(o => !this.kind[o.i].why) : null; }
  dress() { const on = this.round === 1; if (!on) this.t.pins = null; this.posts.forEach((o, i) => { const k = on && this.kind ? this.kind[i] : null, c = k ? PAINT[k.c] : [0xf07a8a, 0xffa552, 0xc77af0][i]; for (const m of [...o.body, ...o.tips]) m.material = k ? this.t.glowMat(c) : this.t.colMat(c); for (const [name, l] of [['stripes', o.stripes], ['dots', o.dots], ['shell', o.shell]]) for (const m of l) m.visible = k?.has === name; }); }

  move(dt, p) {
    const t = this.t, k = t.clock, T = this.T, near = Math.abs(-p.z - this.W) < 60; this.g.visible = near; for (const a of this.arms) a.m.visible = near; t.ink = !!t.now.boss && this.round === 1 && !this.done; if (!near) return;
    // When he is beaten, he moves off the path, so that it is free.
    if (this.done) { this.aside += (1 - this.aside) * (1 - Math.exp(-dt * 1.6)); this.hx = this.X - 8.6 * this.aside; this.home = this.W + 5 + 6 * this.aside; this.g.position.set(this.hx, T + .8 * this.aside, -this.home); this.g.rotation.y = .7 * this.aside; }
    // He looks at the player, and bobs up and down.
    const laugh = this.mode === 'laugh' || this.done; this.head.position.y = 2.2 + Math.sin(k * (laugh ? 12 : 1.8)) * (laugh ? .12 : .1); this.head.rotation.y = clamp((p.x - this.hx) * .06, -.35, .35); for (const e of this.eyes) e.scale.y = laugh && !this.done ? .18 : (k % 4.2 < .14 ? .08 : .75); this.mouth.scale.y = laugh ? .5 + Math.abs(Math.sin(k * 9)) * .4 * !this.done : .3;
    if (this.jelly) this.jelly.position.set(this.hx + 4.6, T + 3.4 + Math.sin(k * 1.6) * .25, -this.home + 3.2);
    if (t.now.boss && !this.done) this.fight(dt, p); this.posts.forEach(o => { const n = Math.floor(Math.abs(o.on) / LAP * 12); o.lap.forEach((m, i) => { m.material = t.glowMat(i < n ? 0xffc247 : 0x5f7f8a); m.scale.y = i < n ? .16 : .06; }); });
    for (const a of this.arms) this.draw(a, dt);
  }
  fight(dt, p) {
    const t = this.t, H = t.hard; this.wait -= dt; const xf = [p.x, -p.z], follow = a => { const end = a.way.at(-1); if (far(end, xf) > .25) a.way.push(xf); }; // An arm remembers every step since it took aim.
    if (this.round < 2 && /^(aim|strike)$/.test(this.mode)) { follow(this.out[0]); this.laps(p); }
   
    if (this.mode === 'rest') { if (this.wait > 0 || p.y > this.T + 2.5) return; const side = this.round === 2 ? (p.x > this.X ? -1 : 1) : (this.side = -this.side); const a = this.reach(p, side); this.clear(); this.stripe(0, a); this.mode = 'aim'; this.wait = H ? .95 : 1.25; play('grunt'); this.t.onOcto?.('aim'); }
    else if (this.mode === 'aim') { if (this.wait > 0) return; this.out[0].state = 'strike'; show(this.marks[0], false); this.mode = 'strike'; play('flap'); }
    else if (this.mode === 'strike') { const a = this.out[0]; a.len = Math.min(a.all, a.len + dt * 45); if (a.len < a.all) return; play('thump'); if (this.touch(a, p, 1)) return this.caught(p); if (this.round === 2) { this.mode = 'second'; this.wait = H ? 1.1 : 1.6; t.onOcto?.('swap'); return; } this.mode = 'chase'; this.time = 0; a.lag = .7; t.onOcto?.('chase'); }
    else if (this.mode === 'chase') {
      const a = this.out[0]; follow(a); while (a.pts.length < a.way.length + 1) { const q = a.way[a.pts.length - 1]; a.all += far(a.pts.at(-1), q); a.pts.push(q); } this.time += dt; a.lag -= dt; if (a.lag < 0) a.len = Math.min(a.all, a.len + dt * (H ? 4 : 3.3)); const o = this.laps(p); if (o) { this.wrap(a, o); return; }
      if (a.lag < 0 && this.touch(a, p, .85)) return this.caught(p); if (this.time > (H ? 11 : 14)) { this.calm(1.4); t.onOcto?.('tired'); }
    } else if (this.mode === 'wrap') { for (const a of this.out) a.len = Math.min(a.all, a.len + dt * 34); if (this.wait > 0) return; this.mode = 'busy'; t.onOcto?.(this.round === 1 ? 'post' : 'knot', this.round === 1 ? this.kind[this.post.i].why : ''); }
    // The last stage: the first arm stays where it is, and the second one comes from the other side. They must cross.
    else if (this.mode === 'second') { if (this.wait > 0) return; const a = this.reach(p, this.out[0].line[0][0] < this.X ? 1 : -1); this.stripe(1, a); this.mode = 'aim2'; this.wait = H ? .95 : 1.25; play('grunt'); }
    else if (this.mode === 'aim2') { if (this.wait > 0) return; this.out[1].state = 'strike'; show(this.marks[1], false); this.mode = 'strike2'; play('flap'); }
    else if (this.mode === 'strike2') { const [a, b] = this.out; b.len = Math.min(b.all, b.len + dt * 45); if (b.len < b.all) return; play('thump'); if (this.touch(b, p, 1)) return this.caught(p); if (cross(a.line, b.line)) { this.mode = 'wrap'; this.wait = .9; play('bounce'); t.world.burst((a.line[1][0] + b.line[1][0]) / 2, this.T + 1, -(a.line[1][1] + b.line[1][1]) / 2, [0xffc247, 0xffffff], 20); } else { this.calm(1.6); t.onOcto?.('missed'); } }
    else if (this.mode === 'laugh') { if (this.wait > 0) return; this.mode = 'busy'; t.onOcto?.('read'); }
  }
  touch(a, p, r) { const e = this.tip(a); return Math.hypot(p.x - e[0], -p.z - e[1]) < r && p.y < this.T + 1; }
  caught(p) { this.hit(p, 'Got you! Keep running from the arm.'); this.calm(2.2); }
  // The arm winds itself around the post, twice.
  wrap(a, o) { this.post = o; const s = Math.sign(o.on), from = Math.atan2(a.pts.at(-1)[1] - o.f, a.pts.at(-1)[0] - o.x); a.pts = [a.line[0]]; const b = Math.atan2(a.line[0][1] - o.f, a.line[0][0] - o.x); for (let i = 0; i <= 26; i++) { const q = b + s * i / 26 * Math.PI * 4.4; a.pts.push([o.x + Math.cos(q) * .85, o.f + Math.sin(q) * .85, .2 + i * .075]); } a.all = 0; for (let i = 1; i < a.pts.length; i++) a.all += far(a.pts[i - 1], a.pts[i]); a.len = Math.min(a.len, a.all * .4); this.mode = 'wrap'; this.wait = .8; play('bounce'); this.t.world.burst(o.x, this.T + 1.5, -o.f, [0xffc247, 0xffffff], 18); for (const m of this.marks) show(m, false); }

  // Blocks along the arm, thick beside his body and thin at the end.
  draw(a, dt) {
    const k = this.t.clock, T = this.T, hx = this.hx, hf = this.home; if (a.state === 'back') { a.len -= dt * 40; if (a.len <= .5) a.state = 'free'; }
    let n = SEG, at, L = 0; if (/aim|free|tied/.test(a.state)) {
      // free: a curl that waves. tied: a knot beside him. aim: pulled back, ready to jump out.
      const ca = Math.cos(a.a), sa = Math.sin(a.a), tied = a.state === 'tied', up = a.state === 'aim' ? 2.4 : 0; n = tied ? 40 : 26; at = u => tied ? (u < .35 ? [hx + ca * (2 + u * 6), hf + sa * (1.6 + u * 4), .5 - u] : (() => { const q = (u - .35) / .65 * Math.PI * 4; return [hx + ca * 4.6 + Math.sin(q) * .75, hf + sa * 3.4 + Math.sin(q * 1.5) * .6, .75 + Math.cos(q) * .5]; })()) : [hx + ca * (2 + u * 3.4) + Math.sin(k * 1.7 + u * 5 + a.i) * u * .8, hf + sa * (1.6 + u * 2.6) + Math.cos(k * 1.3 + u * 4 + a.i) * u * .5, .4 + Math.sin(u * 3) * .5 + u * u * (1.4 + Math.sin(k * 2 + a.i) * .5 + up)];
    } else { L = Math.max(.6, a.len); const w = a.state === 'wait' ? .1 : .16; at = u => { const [x, f, y = 0] = this.along(a, u * L); return [x + Math.sin(u * L * 1.4 - k * 7) * w, f, y + .34]; }; }
    let q = at(0); for (let i = 0; i < SEG; i++) { if (i >= n) { M.makeScale(0, 0, 0); a.m.setMatrixAt(i, M); continue; } const r = at((i + 1) / n), th = 1.05 - .62 * (i / n); D.set(r[0] - q[0], (r[2] || 0) - (q[2] || 0), -(r[1] - q[1])); const l = D.length() || .01; Q.setFromUnitVectors(Z, D.divideScalar(l)); V.set((q[0] + r[0]) / 2, T + ((q[2] || 0) + (r[2] || 0)) / 2 + .1, -(q[1] + r[1]) / 2); S.set(th, th * .8, l + .16); a.m.setMatrixAt(i, M.compose(V, Q, S)); q = r; }
    a.m.instanceMatrix.needsUpdate = true;
  }
}

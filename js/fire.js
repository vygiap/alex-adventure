// Chapter 3: the Fire Fields. Falling rocks, flames, flying reptiles, the magma river, the nest and the ride home.
import * as THREE from '../vendor/three.module.min.js';
import { ASK, SIGNS } from './story.js';
import { play } from './ui.js';
import { pick, shuffle } from './chance.js';
import { noteStones, sums, pace, back } from './caves.js';

const HOT = [0xff7a1c, 0xffb03a], ROCK = [0x6b5a5c, 0x5e4e50], LANES = [-2, 0, 2], MOTHER = 0x8a3a5a, wide = { magma: true, wide: true };
const show = (m, on) => { m.visible = on; m.userData.off = !on; };
const floor = (t, f) => t.rows.get(Math.floor(f))?.find(r => !r.lane || r.lane === t.on) || t.rows.get(Math.floor(f))?.[0];

// --- the ash field ------------------------------------------------------------------------
// Glowing rocks fall on this stretch. A red mark shows where each one lands, and grows until it does. In the ice cave, icicles fall instead.
export function bombs(t, f0, f1, n, { mark: red = 0xff3b1f, rock: col = 0xff8d24, tall = 1.3, dust = HOT, time = t.hard ? 1.05 : 1.35, say = 'Bonk! Keep away from the red marks.' } = {}) {
  for (let i = 0; i < n; i++) {
    const mark = t.mesh(0, f0, 1, .05, 1, 0, red, true), rock = t.mesh(0, f0, tall > 2 ? .6 : 1.3, tall, tall > 2 ? .6 : 1.3, 0, col, true), lane = t.lane, b = { bomb: true, wait: i * .7, u: 0, x: 0, f: f0, top: 0, live: false }; let hot = false;
    b.move = (dt, p) => {
      const f = -p.z, near = f > f0 - 5 && f < f1 && (!lane || t.on === lane); if (!near && !b.live) { if (hot) { hot = false; show(mark, false); show(rock, false); } return; }
      if (!b.live) {
        show(mark, false); show(rock, false); hot = false; if ((b.wait -= dt) > 0) return; const ff = Math.max(f0 + .5, f + 2.5 + Math.random() * 6), r = floor(t, ff); if (ff > f1 || !r) { b.wait = .4; return; }
        Object.assign(b, { live: true, u: 0, f: ff, x: 400 + r.cx + (Math.random() - .5) * 5, top: r.top }); hot = true; mark.position.set(b.x, b.top + .05, -ff); rock.position.set(b.x, b.top + 16, -ff); show(mark, true); show(rock, true);
      }
      b.u += dt / time; mark.scale.x = mark.scale.z = .6 + Math.min(1, b.u) * 2; rock.position.y = b.top + .6 + Math.max(0, 1 - b.u) * 16; if (tall < 2) rock.rotation.x += dt * 5;
      if (b.u < 1) return; b.live = false; b.wait = .25 + Math.random() * .5; t.world.burst(b.x, b.top + .3, -b.f, dust, 6); play('thump');
      if (Math.hypot(p.x - b.x, f - b.f) < 1.35 && p.y < b.top + 1.7) t.crash(p, say);
    };
    show(mark, false); show(rock, false); mark.userData.f = rock.userData.f = undefined; t.moving.push(b);
  }
}
// Cracks across the path. They glow first, then a wall of fire jumps out, and then they rest.
function flames(t, n) {
  const f0 = t.path(n * 6 + 3, { quiet: true }), T = t.top, X = t.X, lane = t.lane, on = 1, glow = .8, rest = t.hard ? 1.25 : 1.7, all = on + glow + rest;
  for (let i = 0; i < n; i++) {
    const f = f0 + 5 + i * 6, crack = t.mesh(0, f, 6, .06, 1, T + .03, 0x7a2a18, true), fire = [-2.4, -1.2, 0, 1.2, 2.4].map(x => t.mesh(x, f, .9, 2, .7, T + 1, pick(HOT), true)); crack.material = crack.material.clone();
    // left: seconds until the fire starts, or below zero while it burns.
    const o = { flame: true, f, lane, left: 9 }; o.move = (dt, p) => {
      const k = (t.clock + i * 1.3) % all; o.left = k < rest + glow ? rest + glow - k : k - all; const hot = o.left < 0; crack.material.color.setHex(hot ? 0xffd060 : o.left < glow && Math.sin(t.clock * 26) > -.3 ? 0xff7a1c : 0x7a2a18);
      fire.forEach((m, j) => { show(m, hot); if (hot) { const h = 1.6 + Math.sin(t.clock * 17 + j * 2) * .6; m.scale.y = h; m.position.y = T + h / 2; } });
      if (hot && Math.abs(-p.z - f) < .75 && Math.abs(p.x - X) < 3.4 && p.y < T + 2 && (!lane || t.on === lane)) t.crash(p, 'Hot! Wait until the fire stops.');
    }; t.moving.push(o); t.way(0, f - 1.7, T, { flame: o }); t.way(0, f + 1.5); if (i % 2 === 0) t.spark(0, f + 3, 1);
  }
}

// --- the magma river ------------------------------------------------------------------------
// Rocks that float, and sink slowly under anyone who stands on them.
export function sinkers(t, spots, cols = ROCK) {
  const f = t.gap(spots.length * 3 + 1), T = t.top, sp = t.hard ? .95 : .7;
  spots.forEach((x, i) => {
    const ref = { thin: true }, ff = f + 2 + i * 3, m = t.step(x, ff, 2.3, 2.1, T, cols, ref); let low = 0;
    ref.move = (dt, p) => { const on = p.ground === ref.box; low = Math.max(0, Math.min(1.6, low + (on ? sp : -1.4) * dt)); const y = T - low + (on || low ? 0 : Math.sin(t.clock * 2 + i) * .04); ref.box.y1 = y; ref.box.y0 = y - .5; m.position.y = y - .25; if (on) p.y = y; };
    t.moving.push(ref); t.way(x, ff, T, { sink: true }); if (i % 2) t.spark(x, ff, 1.1);
  });
}
// A slab that the magma, or a spring under the ice, pushes up and lets down again, like a lift.
export function lift(t, rise, cols = ROCK, glow = 0xff8d24) {
  const f = t.gap(4), T = t.top, ref = { thin: true, top: T, up: 0 }, m = t.step(0, f + 2, 2.8, 2.8, T, cols, ref), col = t.mesh(0, f + 2, 1.7, 1, 1.7, T, glow, true);
  ref.move = (dt, p) => { const k = t.clock % 7, u = k < 2 ? 0 : k < 3.6 ? (k - 2) / 1.6 : k < 5.4 ? 1 : 1 - (k - 5.4) / 1.6, y = T + rise * u * u * (3 - 2 * u), on = p.ground === ref.box; Object.assign(ref, { top: y, up: u, k }); ref.box.y1 = y; ref.box.y0 = y - .5; m.position.y = y - .25; col.scale.y = y - T + 1.2; col.position.y = (y + T - 1.4) / 2; if (on) p.y = y; };
  t.moving.push(ref); t.way(0, f + 2, T, { lift: ref, rise: T + rise }); t.top = T + rise; t.spark(0, f + 2, 1.2);
}

// --- the zip line and the flyer ------------------------------------------------------------------
// plan: one letter for each thing on the way. R: fire in two of the three lanes. S: a sum, with an answer in each lane.
function glide(t, plan, { flyer = false, drop = 5 } = {}) {
  t.path(5, { quiet: true }); const X = t.X, T = t.top, f0 = t.f - .8, len = [...plan].reduce((n, k) => n + (k === 'S' ? 36 : 17), 14), y1 = T - drop, a = t.f; t.top = y1; t.gap(len, { fly: true, ...wide }); const f1 = t.f + 1.2, at = f => T - drop * Math.max(0, Math.min(1, (f - f0) / (f1 - f0)));
  const c = { f0, f1, wx: X, T, at, x: 0, lane: 1, v: 0, u: -1, f: f0, bars: [], bumps: 0, flyer, ride: soar }, H = flyer ? 0 : 2.15;
  if (flyer) { c.g = beast(t, 1.5, MOTHER); c.g.position.set(X, T, -f0); t.g.add(c.g); }
  else {
    const L = Math.hypot(f1 - f0, drop); for (const x of LANES) { const m = t.mesh(x, (f0 + f1) / 2, .08, .08, L, (T + y1) / 2 + H, 0xf6f3ea); m.rotation.x = -Math.atan2(drop, f1 - f0); m.userData.f = undefined; }
    for (const [f, y] of [[f0 - .2, T], [f1 + 1.2, y1]]) { for (const s of [-3, 3]) t.mesh(s, f, .3, 3, .3, y + 1.2, 0x7a5230); t.mesh(0, f, 6.4, .25, .3, y + 2.5, 0x7a5230); } c.g = t.mesh(0, f0, .7, .14, .14, T + 1.75, 0xd9480f);
  }
  let f = a + 15; for (const k of plan) {
    const ff = k === 'S' ? f + 24 : f, y = at(ff);
    if (k === 'S') { c.bars.push(sums(t, ff, ['table', 'divide', 'addsub'], (text, x) => t.label(text, x, ff, y + H + .95, { flat: false, size: 1.3, wide: 1.4, bg: '#ffc247' }))); f += 36; }
    else {
      const free = pick([0, 1, 2]); t.cx = X - 400; const keep = t.top; t.top = y; t.spark(LANES[free], ff, 1); t.top = keep;
      LANES.forEach((x, i) => { if (i === free) return; const m = t.mesh(x, ff, 1.1, 9, 1.1, y - 2, 0xff8d24, true), n = t.mesh(x, ff, .6, 9, 1.3, y - 1.6, 0xffd060, true); t.moving.push({ move: () => { const s = Math.sin(t.clock * 7 + ff + i) * .7; m.position.y = y - 1.8 + s; n.position.y = y - 1.4 + s; } }); });
      c.bars.push({ f: ff, lanes: LANES.map((_, i) => i === free) }); f += 17;
    }
  }
  t.carts.push(c); t.way(0, f0, T, { cart: c }); t.path(4, { hw: 4, quiet: true });
}
// Riding a cable swings from one cable to the next. Riding the flyer steers freely.
function soar(t, c, dt, p) {
  if (c.u < 0) { if (c.done || Math.abs(-p.z - c.f0) > .8 || Math.abs(p.x - c.wx) > 3.2 || Math.abs(p.y - c.T) > 3) return false; Object.assign(c, { u: 0, x: 0, lane: 1, v: 1, f: c.f0, bumps: 0 }); c.bars.forEach(b => b.past = b.told = false); play('zip'); }
  pace(c, dt, (t.hard ? 9.5 : 8) + (c.flyer ? 1 : 0)); c.f += c.v * dt; const s = t.stick().x;
  if (c.flyer) c.x = Math.max(-2.6, Math.min(2.6, c.x + s * 7 * dt));
  else { const to = LANES[c.lane], d = to - c.x; c.x = Math.abs(d) < 8 * dt ? to : c.x + Math.sign(d) * 8 * dt; if (c.x === to && Math.abs(s) > .45) { const n = Math.max(0, Math.min(2, c.lane + Math.sign(s))); if (n !== c.lane) { c.lane = n; play('jump'); } } }
  for (const b of c.bars) {
    if (b.q && !b.told && c.f > b.f - 30) { b.told = true; t.onAsk?.(b.q); }
    if (b.past || c.f < b.f) continue; b.past = true; const ok = b.lanes[Math.max(0, Math.min(2, Math.round(c.x / 2) + 1))];
    if (b.q) t.onSum?.(b.q, ok); if (!ok) { c.bumps++; c.v = 4; t.crash(p, b.q ? `${b.q.why}. Here comes a new one.` : c.flyer ? 'Too hot! Steer around the fire.' : 'Too hot! Swing to another cable.'); if (b.q) { back(c, b); break; } }
  }
  const y = c.at(c.f); p.put(c.wx + c.x, y + (c.flyer ? 1.1 + Math.sin(t.clock * 2) * .15 : .2), -c.f); p.turn = Math.PI; p.riding = true; p.inCart = c.flyer; c.g.position.set(p.x, c.flyer ? p.y - .55 : p.y + 1.6, p.z);
  if (c.flyer) { flap(c.g, t.clock * 5, .45); c.g.rotation.z = -s * .25; }
  if (c.f >= c.f1) { c.u = -1; c.done = true; p.riding = p.inCart = false; p.put(c.wx + c.x, c.at(c.f1) + .4, -(c.f1 + 1.4)); p.vz = -3; c.g.rotation.z = 0; if (!c.bumps && !c.flyer) t.onZip?.(); } return true;
}

// --- the flyers ------------------------------------------------------------------------------
// A pterosaur made of boxes. It faces along the trail.
function beast(t, size, tint = 0xb5623a) {
  const g = new THREE.Group(), box = (w, h, d, x, y, z, c, par = g) => { const m = new THREE.Mesh(t.world.cube, t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  box(.6, .5, 1.5, 0, 0, 0, tint); box(.34, .34, .6, 0, .2, -.95, tint); box(.42, .42, .6, 0, .42, -1.4, 0xd98a4e); box(.16, .16, .95, 0, .36, -2.1, 0xf0c070); box(.12, .3, .8, 0, .76, -1, 0xd64933); for (const s of [-1, 1]) { box(.05, .12, .12, s * .22, .52, -1.5, 0x1d2529); box(.12, .12, .7, s * .2, -.2, .95, 0x7a4028); }
  g.userData.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .28, .12, -.1); g.add(w); box(1.5, .1, 1.15, s * .75, 0, 0, 0xd98a4e, w); const tip = new THREE.Group(); tip.position.set(s * 1.5, 0, 0); w.add(tip); box(1.5, .08, .75, s * .75, 0, -.12, tint, tip); w.userData.tip = tip; return w; });
  g.scale.setScalar(size); return g;
}
function flap(g, k, amp) { g.userData.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * Math.sin(k) * amp; w.userData.tip.rotation.z = s * Math.sin(k - .9) * amp; }); }
// It circles overhead, and its shadow follows the player. When the shadow turns red it dives at that spot.
class Flyer {
  constructor(t, f0, f1, big) {
    Object.assign(this, { t, f0, f1, big, lane: t.lane, mode: 'circle', wait: 1.6 + t.flyers.length % 2 * 1.2, x: t.X, f: f0, afraid: 0, k: t.flyers.length * 2 }); this.g = beast(t, big ? 1.5 : 1, big ? MOTHER : 0xb5623a); this.g.position.set(t.X, t.top + 9, -f0); t.g.add(this.g);
    this.spot = t.mesh(0, f0, 2.6, .05, 2.6, t.top, 0x120a0c, true); this.spot.userData.f = undefined; this.hot = t.glowMat(0xff3b1f); this.cold = this.spot.material; show(this.spot, false); t.flyers.push(this); t.moving.push(this);
  }
  get here() { return !this.lane || this.t.on === this.lane; }
  scare() { this.afraid = 7; this.mode = 'circle'; this.wait = 1.2; show(this.spot, false); }
  move(dt, p) {
    const t = this.t, f = -p.z, on = this.here && f > this.f0 && f < this.f1 && !p.riding, g = this.g, c = t.clock + this.k; flap(g, c * (this.mode === 'dive' ? 2 : 6), .55); this.afraid -= dt; this.wait -= dt; const quick = t.hard ? 1.2 : 1, top = t.floorAt(p.x, f);
    const fly = (x, y, ff, sp) => { const dx = x - g.position.x, dz = -ff - g.position.z, e = 1 - Math.exp(-dt * sp); g.position.x += dx * e; g.position.z += dz * e; g.position.y += (y - g.position.y) * e; if (Math.hypot(dx, dz) > .5) { let a = Math.atan2(-dx, -dz) - g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); g.rotation.y += a * Math.min(1, dt * 5); } };
    if (!on || this.afraid > 0) { if (this.mode !== 'circle') { this.mode = 'circle'; show(this.spot, false); } const far = this.afraid > 0; this.wait = Math.max(this.wait, .8); const m = Math.max(this.f0 + 6, Math.min(this.f1, f + (far ? 26 : 12))); return fly(t.X * 0 + p.x + Math.sin(c * .9) * (far ? 14 : 7), top + (far ? 14 : 7), m + Math.cos(c * .9) * 5, 1.6); }
    if (this.mode === 'circle') { fly(p.x + Math.sin(c) * 5, top + 4.6, f + 10 + Math.cos(c) * 3, 2.5); if (this.wait <= 0) { this.mode = 'stalk'; this.wait = 1.1 / quick; play('cry'); this.spot.material = this.cold; show(this.spot, true); } }
    else if (this.mode === 'stalk') {
      const ahead = p.vz * -.5; this.x = p.x + p.vx * .5; this.f = f + ahead; this.top = t.floorAt(this.x, this.f); this.spot.position.set(this.x, this.top + .06, -this.f); fly(this.x, top + 4.6, this.f + 7, 4);
      if (t.hidden(p)) { this.mode = 'circle'; this.wait = 1.6; show(this.spot, false); } else if (this.wait <= 0) { this.mode = 'lock'; this.wait = .62 / quick; this.spot.material = this.hot; }
    } else if (this.mode === 'lock') { fly(this.x, this.top + 5, this.f + 5, 6); if (this.wait <= 0) { this.mode = 'dive'; this.go = 0; this.from = g.position.clone(); play('flap'); } }
    else if (this.mode === 'dive') {
      this.go += dt * 2.6 * quick; const u = this.go; g.position.set(this.from.x + (this.x - this.from.x) * u, this.top + 1 + (1 - u) ** 2 * 4, this.from.z + (-this.f - this.from.z) * u); g.rotation.y += (Math.PI * Math.round(g.rotation.y / Math.PI) - g.rotation.y) * .2;
      if (!this.hit && Math.abs(u - 1) < .25 && Math.hypot(p.x - this.x, f - this.f) < 1.3 && p.y < this.top + 2.2 && !t.hidden(p)) { this.hit = true; t.crash(p, 'The flyer got you! Run off the red shadow, or hide.'); }
      if (u > 1.9) { this.hit = false; this.mode = 'circle'; this.wait = (this.big ? 1.1 : 1.7) / quick; show(this.spot, false); }
    }
  }
}
// A stone arch. Nothing can swoop at a player who stands under it.
function arch(t) { const f = t.f - 2, T = t.top, X = t.X, l = []; for (const s of [-1, 1]) l.push([X + s * 2.7, T + 3, f, 1, 3, 3.6, 0x6b5a5c]); l.push([X, T + 3.7, f, 6.8, .8, 4, 0x7a686a], [X, T + 4.1, f, 4.6, .5, 3, 0x6b5a5c]); t.boxes3(l, f, t.see); for (const s of [-1, 1]) t.solid(s * 2.7, f, 1, 3.6, T + 3, 3); t.shelters.push([f - 2, f + 2, X]); t.way(0, f); }
function valley(t, len, n, every = 11, big = false) { const f0 = t.f; for (let k = 0; k < len; k += every) { t.path(every, { hw: 4, quiet: true }); if (k + every < len) arch(t); t.spark(k % 2 ? 1.5 : -1.5, t.f - 5, 1); } for (let i = 0; i < n; i++) new Flyer(t, f0 + 2, t.f - 1, big); }

// --- the look of the place ----------------------------------------------------------------------
// Volcanoes stand on both sides, and the great one stays far ahead. They all throw up sparks.
export function volcanoes(t) {
  const X0 = 400, far = t.peak = new THREE.Group(), rock = new THREE.MeshLambertMaterial({ map: t.world.mat.map, fog: false }), lava = new THREE.MeshBasicMaterial({ color: 0xff8d24, fog: false }); t.farMat = rock; t.g.add(far); const tops = [];
  const cone = (x, f, n, s) => { const l = [], glow = []; for (let y = 0; y < n; y++) { const w = (n - y) * 2 + 1; l.push([x, (y + 1) * s * 1.2 - 6, f, w * s, s * 1.2, w * s, [0x4a363a, 0x54403f, 0x3f2f34][y % 3]]); const a = Math.floor((x + y) % 3) - 1; glow.push([x + a * s, (y + 1) * s * 1.2 - 6 + .1, f - w * s / 2 - .1, s * .7, s * 1.2, .4, 0xff8d24], [x - Math.sign(x - X0) * (w * s / 2 + .1), (y + 1) * s * 1.2 - 6 + .1, f + a * s, .4, s * 1.2, s * .7, 0xff8d24]); } glow.push([x, n * s * 1.2 - 5, f, 2.2 * s, 1.2, 2.2 * s, 0xffc247]); for (const [list, m] of [[l, rock], [glow, lava]]) { const q = t.boxes3(list, undefined, m, false); q.receiveShadow = false; far.attach(q); } tops.push([x, n * s * 1.2 - 5, f, s * .22]); };
  for (let f = 30; f < t.summit + 160; f += 58) for (const s of [-1, 1]) cone(X0 + s * (62 + (f * 7 + s * 13) % 30), f + (s > 0 ? 22 : 0), 5 + (f + s) % 3, 5);
  t.mark = new THREE.Group(); const near = (w, h, d, y, c, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? new THREE.MeshBasicMaterial({ color: c, fog: false }) : new THREE.MeshLambertMaterial({ color: c, fog: false })); m.scale.set(w, h, d); m.position.y = y; t.mark.add(m); return m; };
  for (let i = 0; i < 8; i++) { near(82 - i * 8.5, 6, 44 - i * 4.4, i * 6 - 6, [0x3f2f34, 0x4a363a][i % 2]); const m = near(5, 6, 2, i * 6 - 6, 0xff7a1c, true); m.position.set((i % 3 - 1) * 5, i * 6 - 6, (44 - i * 4.4) / 2 + .4); } t.fire = near(20, 4, 11, 41, 0xffb03a, true); t.mark.scale.setScalar(.85); t.g.add(t.mark);
  const n = 90, m = new THREE.InstancedMesh(t.world.cube, new THREE.MeshBasicMaterial({ color: 0xffb03a, fog: false }), n), M = new THREE.Matrix4(); m.frustumCulled = false; t.g.add(m);
  t.erupt = p => {
    const near = tops.filter(o => Math.abs(o[2] + p.z) < 130), big = t.now.chase ? 2.2 : 1;
    for (let i = 0; i < n; i++) {
      const u = (t.time * (.35 + i % 5 * .04) + i * .618) % 1, a = i * 2.4, great = i < 45 && t.mark.visible, o = great ? null : near[i % Math.max(1, near.length)]; if (!great && !o) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); continue; }
      const s = great ? 1.6 * big : o[3], up = (u * 34 - u * u * 30) * s, r = u * 11 * s * (.4 + i % 4 * .2), q = 1.4 * s * (1 - u * .5), [x, y, z] = great ? [t.mark.position.x, 37, t.mark.position.z] : [o[0], o[1], -o[2]]; M.makeScale(q, q, q).setPosition(x + Math.cos(a) * r, y + up, z + Math.sin(a) * r); m.setMatrixAt(i, M);
    } m.instanceMatrix.needsUpdate = true;
  };
}
// The nest at the top: sticks, one big egg and the third ember.
function nest(t) {
  const f = t.f + 5, T = t.top; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, m = t.mesh(-3.2 + Math.cos(a) * 1.7, f + Math.sin(a) * 1.7, 1.2, .45, .4, T + .25 + i % 3 * .16, pick([0x7a5230, 0x9a6538])); m.rotation.y = a + 1.4; } t.mesh(-3.2, f, 2.6, .2, 2.6, T + .1, 0x5a4030);
  t.mesh(-3.5, f + .3, .9, 1.2, .9, T + .8, 0xf3e6cc); t.mesh(-3.5, f + .3, .7, 1.5, .7, T + .85, 0xf3e6cc); for (const [a, b] of [[-.2, .3], [.25, 0], [0, .55]]) t.mesh(-3.5 + a, f - .17, .18, .18, .04, T + .6 + b, 0xc98d4e);
  t.ember = t.mesh(-2.4, f - .4, .55, .55, .55, T + .55, 0xffa52e, true); const m = t.mother = beast(t, 1.5, MOTHER); m.position.set(t.X - 5.6, T + 2.4, -(f + 2.6)); m.rotation.y = -2.2; t.g.add(m); t.moving.push({ move: () => flap(m, t.clock * 1.4, .12) });
}

// --- the Fire Fields, from start to finish ------------------------------------------------------------
export function burn(t) {
  const h = t.hard, table = (n, k) => { t.cp('Jump on the answers'); t.path(4); t.stones(n, shuffle([3, 4, 6, 7, 8, 9]).slice(0, k), 1.7); t.path(3); };
  const note = (event, goal) => { t.cp(goal, { event }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6, { quiet: true }); };
  Object.assign(t, { flyers: [], shelters: [], land: 'fire', gapStyle: { magma: true }, level: 1 }); t.hidden = p => t.shelters.some(([a, b, x]) => -p.z > a && -p.z < b && Math.abs(p.x - x) < 3);
  // Level 1: the ash field.
  t.path(4); t.cp('Walk into the Fire Fields', { event: 'fire' }); t.path(8, { to: 3, quiet: true }); t.cp('Rocks are falling! Keep off the red marks'); { const f = t.f + 4; t.path(26, { to: -2, hw: 4, quiet: true }); for (const k of [6, 13, 20]) { const end = t.cx; t.cx = t.rows.get(f + k)[0].cx; t.spark(0, f + k, 1); t.cx = end; } bombs(t, f, t.f - 2, h ? 4 : 3); }
  t.gate('The hot gate', ['maths']); t.path(4, { to: 0, quiet: true }); t.cp('Wait for the fire to stop, then run'); flames(t, 3); note('fnote1', 'Read the old note on the rock');
  t.cp('Keep hopping! The rocks sink'); t.path(3); sinkers(t, [0, 1, -.4]); t.path(4, { quiet: true }); t.site('repair'); t.path(4);
  // Level 2: the valley of the flyers, then two ways on.
  t.level = 2; t.cp('Flyers! Hide under the arches', { event: 'birds' }); valley(t, 44, h ? 2 : 1); t.path(4, { quiet: true });
  t.fork(SIGNS.fire, [
    { id: 'ridge', tip: 'Flyers and falling planks', short: 'High ridge', col: 0xb5623a, goal: 'Climb up to the ridge', build: () => { t.cp('Climb the rocks'); t.path(3); t.climb(3); t.path(3); t.cp('Cross the ridge. Watch the sky!'); valley(t, 22, 1); t.cp('Run! The planks fall'); t.path(3); t.crumble([0, 1.2, 0, -1.2], .65); t.path(4); } },
    { id: 'tube', tip: 'Numbers and flames', short: 'Lava tunnel', col: 0x7a3a2a, goal: 'Find the lava tunnel', build: () => { t.cp('Crawl through the lava tunnel'); t.path(2); t.tunnel(9, t.cx + 3); t.path(3); table(h ? 8 : 6, 4); t.cp('Wait for the fire to stop, then run'); flames(t, 2); t.path(3, { quiet: true }); } }
  ]);
  t.gate('The smoke gate', ['maths', 'read']); note('fnote2', 'Read the next old note'); t.path(3, { quiet: true });
  // Level 3: the magma river.
  t.level = 3; t.gapStyle = wide; t.cp('Cross the magma river! The rocks sink'); t.path(3); sinkers(t, h ? [0, 1.2, -.2, -1.3, 0] : [0, 1.1, 0, -1]); t.path(4, { quiet: true }); t.cp('Ride the drifting rocks'); t.path(3); t.rafts(2, 1); t.path(4, { quiet: true });
  t.cp('Ride the rising rock to the top'); t.path(3); lift(t, 5); t.path(5, { quiet: true }); t.cp('Zip line! Swing to the right cable'); glide(t, h ? 'RSRS' : 'RSR'); t.path(4, { quiet: true }); t.gapStyle = { magma: true }; t.site('bridge'); t.path(4, { quiet: true });
  // Level 4: the nest, the eruption and the ride home.
  t.level = 4; t.gate('The nest gate', ['maths', 'maths']); t.cp('Climb to the nest'); t.path(3); t.climb(3); t.path(3, { quiet: true }); t.cp('She guards her nest. Hide or whistle!'); valley(t, 22, 1, 11, true);
  t.cp('Look inside the nest', { event: 'nest' }); nest(t); t.path(12, { hw: 5, quiet: true });
  t.cp('RUN! The volcano is erupting!', { chase: true, event: 'erupt' }); t.path(9, { to: 3, quiet: true }); t.hurdles(2); t.crumble([0, 1, 0], .7); { const f = t.f; t.path(16, { to: -1, hw: 4, quiet: true }); bombs(t, f + 6, t.f - 2, 1); /* The rocks start after the planks, because nobody can wait on a falling plank. */ } t.hops([[0], [1, .2], [-.4, .2]]); t.path(6, { to: 0, quiet: true });
  t.cp('Jump on her back!'); glide(t, h ? 'RSRRSR' : 'RSRRS', { flyer: true, drop: 6 }); t.summit = t.f; t.cp('You are nearly home!'); t.path(6, { quiet: true }); t.end = t.f - 1; t.path(34, { hw: 6, quiet: true }); noteStones(t);
}

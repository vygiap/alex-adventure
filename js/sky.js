// Chapter 6: the Sky Islands. The star cannon, the star lantern, shadow moths, the star wheel, giant footsteps and the way up to the Stone Giant.
import * as THREE from '../vendor/three.module.min.js';
import { SIGNS } from './story.js';
import { play } from './ui.js';
import { pick, chance, partners } from './chance.js';
import { noteStones, sums, pace, back, bounce, blink } from './caves.js';
import { sinkers } from './fire.js';
import { mug } from './snow.js';
import { Giant, SHOULDER } from './giant.js';

const LANES = [-2, 0, 2], CLOUD = [0xf3f0ff, 0xe4dffa, 0xd3cdf2], PUFF = [0xffc98a, 0xffb8a0, 0xffd9a0], NIGHT = 0x2c2148, GOLD = 0xffc247, LIGHT = [0xfff3a0, 0xffc247, 0xffffff];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), show = (m, on) => { m.visible = on; m.userData.off = !on; }, here = (t, lane) => !lane || t.on === lane;
const maker = (t, g) => (w, h, d, x, y, z, c, glow, par = g) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = !glow; par.add(m); return m; };

// --- the star lantern -----------------------------------------------------------------------
// t.aims holds one function for everything that light can hit. Each returns where it is and what happens, or nothing when it can't be hit now.
// The light always finds its target, so a player only has to be near enough. Returns false when there is nothing to hit.
export function shine(t, p) {
  const o = t.aims.map(a => a(p)).filter(Boolean).sort((a, b) => a.far - b.far)[0]; if (!o) return false; o.aimed?.();
  const m = t.mesh(0, 0, .42, .42, .42, 0, LIGHT[0], true); m.userData.f = undefined; m.position.set(p.x, p.y + 1.3, p.z); const to = new THREE.Vector3(); let k = 0;
  const b = { light: true, move: dt => { const at = o.at(), end = () => { t.moving = t.moving.filter(q => q !== b); t.g.remove(m); }; if (!at) return end(); k += dt; to.set(at[0], at[1], -at[2]); const d = to.distanceTo(m.position), s = dt * (16 + k * 20); m.rotation.y = m.rotation.x = k * 9; if (d > s) return void m.position.lerp(to, s / d); end(); t.world.burst(...at.slice(0, 2), -at[2], LIGHT, 12); play('crack'); o.hit(); } };
  t.moving.push(b); return true;
}
// A small moth made of shadow. Its eyes turn red, a mark shows where it will dive, and then it comes. One light makes it vanish.
function shade(t, f0, f, f1) {
  const X = t.X, T = t.top, lane = t.lane, g = new THREE.Group(), box = maker(t, g), o = { shade: true, mode: 'wait', wait: .6, x: X, f, live: false }; box(.55, .5, 1.1, 0, 0, 0, NIGHT); box(.5, .46, .4, 0, .08, .66, 0x3b2d5e);
  const eyes = [-1, 1].map(s => box(.14, .16, .06, s * .15, .14, .88, 0xffe14a, true)), wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .25, .1, 0); g.add(w); box(1.1, .08, .9, s * .55, 0, 0, 0x4a3a78, false, w); box(.3, .1, .3, s * .7, .01, 0, 0x8a6fd0, true, w); return w; }), mark = t.mesh(0, f, 1.9, .05, 1.9, T + .05, 0xff3b1f, true); mark.userData.f = undefined; show(mark, false); g.position.set(X, T + 2, -f); t.add(g, f);
  const eye = red => { for (const e of eyes) e.material = t.glowMat(red ? 0xff3b1f : 0xffe14a); }, gone = () => { o.dead = true; o.live = false; show(g, false); show(mark, false); };
  let aimed = false; t.aims.push(p => { const far = Math.hypot(g.position.x - p.x, g.position.z - p.z); return o.dead || aimed || !here(t, lane) || far > 15 || g.position.z > p.z + 2 ? null : { far, aimed: () => aimed = true, at: () => o.dead ? null : [g.position.x, g.position.y, -g.position.z], hit: () => { gone(); t.onShade?.(); } }; });
  o.move = (dt, p) => {
    if (o.dead) return; const pf = -p.z, near = here(t, lane) && pf > f0 - 4 && pf < f1 + 3 && !t.wet; wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * Math.sin(t.clock * 13 + f) * .6); o.wait -= dt;
    const fly = (x, y, ff, sp) => { const e = 1 - Math.exp(-dt * sp); g.position.x += (x - g.position.x) * e; g.position.y += (y - g.position.y) * e; g.position.z += (-ff - g.position.z) * e; };
    if (o.mode === 'wait') { fly(X + Math.sin(t.clock * 1.3 + f) * 1.8, T + 2 + Math.sin(t.clock * 2 + f) * .3, clamp(Math.max(f, pf + 6), f0, f1), 3); if (near && Math.abs(-g.position.z - pf) < 9 && o.wait <= 0 && pf < f1 - 1) { Object.assign(o, { mode: 'aim', wait: t.hard ? .85 : 1.1, live: true, x: clamp(p.x + p.vx * .3, X - 9, X + 9), f: pf - p.vz * .3 }); eye(true); mark.position.set(o.x, t.floorAt(o.x, o.f) + .05, -o.f); show(mark, true); play('flap'); } }
    else if (o.mode === 'aim') { fly(o.x, T + 3.2, o.f + 5, 5); if (o.wait <= 0) { o.mode = 'dive'; o.go = 0; o.from = g.position.clone(); } }
    else if (o.mode === 'dive') { const u = o.go += dt * 1.9, y = t.floorAt(o.x, o.f) + .8; g.position.set(o.from.x + (o.x - o.from.x) * u, y + (1 - u) ** 2 * (o.from.y - y), o.from.z + (-o.f - o.from.z) * u); if (Math.abs(u - 1) < .22 && Math.hypot(p.x - o.x, pf - o.f) < 1.1 && p.y < y + 1.1) t.crash(p, 'The shadow moth got you! Tap Throw, or run off the red mark.'); if (u > 1.5) { Object.assign(o, { mode: 'wait', live: false, wait: t.hard ? 1.3 : 1.9 }); eye(false); show(mark, false); } }
  }; t.moving.push(o); return o;
}
// A stretch of path with shadow moths over it.
function shades(t, len, n, more = {}) { const f0 = t.path(len, { quiet: true, ...more }); for (let i = 0; i < n; i++) shade(t, f0, f0 + 9 + i * (len - 9) / n, t.f - 2); for (let k = 5; k < len; k += 8) { const cx = t.cx; t.cx = t.rows.get(f0 + k)[0].cx; t.spark(k % 2 ? 1.4 : -1.4, f0 + k, 1); t.cx = cx; } }
// A wall of shadow. Only light breaks it, three times.
function veil(t) {
  t.path(9, { quiet: true }); const f = t.f - 1, T = t.top, X = t.X, lane = t.lane, ref = {}, o = { veil: true, left: 3, aimed: 0 }, parts = Array.from({ length: 24 }, (_, i) => { const m = t.mesh(i % 6 - 2.5, f, 1.02, 1.02, .7, T + .5 + Math.floor(i / 6), pick([NIGHT, 0x382a5c, 0x241a3c])); m.userData.k = i; return m; });
  t.solid(0, f, 14, .7, T + 9, 9, ref); ref.touch = () => { if (o.left) t.onSay?.('The shadow wall is too thick. Tap Throw!'); }; o.move = () => parts.forEach((m, i) => { if (m.visible) m.scale.z = .7 + Math.sin(t.clock * 3 + i) * .25; }); t.moving.push(o);
  t.aims.push(p => { const far = f + p.z; return o.left - o.aimed < 1 || !here(t, lane) || far > 13 || far < 0 ? null : { far: far + 3, aimed: () => o.aimed++, at: () => [X + (o.left - 2) * 1.6, T + 1.9, f], hit: () => { o.left--; o.aimed--; for (const m of parts) if (m.userData.k % 3 === o.left) show(m, false); if (!o.left) { t.drop(ref.box); play('badge'); } } }; });
  t.way(0, f - 4, T, { veil: o }); t.path(3, { quiet: true });
}

// --- moving things ---------------------------------------------------------------------------------
// Four platforms that turn around a post. Step on at this side, ride half way round, and step off at the other.
function wheel(t) {
  const f0 = t.gap(11), T = t.top, X = t.X, c = f0 + 5.5, R = 3.4, sp = t.hard ? .85 : .62, o = { wheel: true, slabs: [], done: false }; t.step(0, c, 1.3, 1.3, T, [0x8a7fc0]); t.mesh(0, c, .5, 3, .5, T - 3, 0x5a5080); t.spark(0, c, 1.2);
  const arms = [0, 1].map(i => { const m = t.mesh(0, c, R * 2, .2, .3, T - .5, 0x5a5080); m.rotation.y = i * Math.PI / 2; return m; });
  for (let i = 0; i < 4; i++) { const ref = { thin: true, dx: 0, dz: 0, a: 0 }, m = t.step(0, c, 2.3, 2.3, T, [[GOLD], [0x8fb8f0], [0xf0a0c0], [0x9fe0b8]][i], ref); t.drop(ref.box); Object.assign(ref.box, { z0: -c - 5, z1: -c + 5 }); t.lift(ref.box); Object.assign(ref, { m, x: X, f: c }); o.slabs.push(ref); }
  // a: how far round, from 0 on this side to pi on the other.
  o.move = () => { arms.forEach((m, i) => m.rotation.y = i * Math.PI / 2 + t.clock * sp); o.slabs.forEach((s, i) => { const a = s.a = (t.clock * sp + i * Math.PI / 2) % (Math.PI * 2), x = X + Math.sin(a) * R, f = c - Math.cos(a) * R; s.dx = x - s.x; s.dz = s.f - f; s.x = x; s.f = f; s.m.position.set(x, T - .25, -f); Object.assign(s.box, { x0: x - 1.15, x1: x + 1.15, z0: -f - 1.15, z1: -f + 1.15 }); }); }; o.move(); for (const s of o.slabs) s.dx = s.dz = 0;
  t.moving.push(o); t.way(0, f0 - .6, T, { wheel: o }); t.way(0, t.f + .7);
}
// Far above, the Stone Giant is walking. A red mark shows where his foot comes down.
function footsteps(t, len) {
  const f0 = t.path(len, { quiet: true, hw: 3 }), f1 = t.f, g = new THREE.Group(), box = maker(t, g), o = { stomp: true, live: false, wait: 1, u: 0, x: 0, f: f0, top: 0 }; box(2.7, 1.1, 3.2, 0, .55, 0, 0x7c8591); box(2, 9, 2, 0, 5.4, -.4, 0x6f7786); box(2.74, .4, .8, 0, .5, 1.4, 0x5c9a4f); t.g.add(g); show(g, false); const mark = t.mesh(0, f0, 3, .05, 3.6, 0, 0xff3b1f, true); mark.userData.f = undefined; show(mark, false); let side = 1, hit = false;
  for (let k = 4; k < len - 2; k += 6) t.spark(k % 4 ? 1.5 : -1.5, f0 + k, 1);
  o.move = (dt, p) => {
    const f = -p.z; if (!o.live) { if (f < f0 - 1 || f > f1 - 5 || t.wet || (o.wait -= dt) > 0) return; side = -side; const ff = clamp(f + 3.4, f0 + 3, f1 - 2.5), r = t.rows.get(Math.floor(ff))[0]; Object.assign(o, { live: true, u: 0, x: 400 + r.cx + side * 1.5, f: ff, top: r.top }); hit = false; mark.position.set(o.x, o.top + .05, -ff); show(mark, true); show(g, true); }
    o.u += dt / (t.hard ? 1.15 : 1.5); const up = o.u < 1 ? (1 - o.u) ** .7 * 20 : o.u < 1.5 ? 0 : (o.u - 1.5) ** 2 * 40; g.position.set(o.x, o.top + up, -o.f); mark.scale.x = 1 + Math.min(1, o.u) * 2;
    if (o.u >= 1 && !hit) { hit = true; show(mark, false); play('thump'); t.world.shake = Math.max(t.world.shake || 0, .5); t.world.burst(o.x, o.top + .3, -o.f, [0xcfc6e8, 0x8a939e], 14); if (Math.abs(p.x - o.x) < 1.6 && Math.abs(f - o.f) < 1.95 && p.y < o.top + 2.2) t.crash(p, 'Stomp! Run off the red marks.'); }
    if (o.u > 2.2) { o.live = false; o.wait = .5; show(g, false); }
  }; t.moving.push(o);
}

// --- flying --------------------------------------------------------------------------------------------
// plan: one letter for each thing on the way. R: storm clouds with one free lane. C: a curve of sparks. S: a sum, with an answer in each of three rings.
// With a giant, the player sits on his shoulder. Without one, a cannon fires the player up on a star. A whale is carried like a giant: `lift` is how high it swims, `leap` how high it jumps out of the water at the end, and `wave` how far it goes up and down on the way.
export function flight(t, plan, { rise = 0, giant = null, whale = false, lift = SHOULDER, leap = 0, wave = 0, storm, say = 'Zap! Steer around the storm clouds.' } = {}) {
  t.path(5, { quiet: true }); const X = t.X, T = t.top, f0 = t.f - .8, len = [...plan].reduce((n, k) => n + (k === 'S' ? 36 : 16), leap ? 40 : 18), a = t.f; t.top = T + rise; t.gap(len, { fly: true, deep: true }); const y1 = t.top, f1 = t.f + 1.2, u = f => leap ? f < f1 - 24 ? clamp((f - f0) / (f1 - 24 - f0), 0, 1) * .7 : clamp(.7 + (f - f1 + 24) / 80, 0, 1) : clamp((f - f0) / (f1 - f0), 0, 1), arc = giant ? f => lift * Math.min(1, (f - f0) / 5, (f1 - f) / 7) + leap * Math.sin(clamp((f - f1 + 24) / 24, 0, 1) * Math.PI) + wave * Math.sin((f - f0) * .32) * Math.min(1, (f - f0) / 8, (f1 - f) / 8) : f => Math.sin(u(f) * Math.PI) * 6;
  const c = { f0, f1, wx: X, T, x: 0, v: 0, u: -1, f: f0, bars: [], bumps: 0, star: !giant, giant, whale, say, ride: glide, at: f => T + rise * u(f) + Math.max(0, arc(f)), ground: f => T + rise * u(f) }, g = c.g = new THREE.Group(), box = maker(t, g); g.position.set(X, T, -f0); t.g.add(g);
  if (!giant) {
    for (const r of [0, Math.PI / 4]) box(1.3, .3, 1.3, 0, 0, 0, GOLD, true).rotation.y = r; box(.7, .34, 2.1, 0, 0, 0, 0xfff3a0, true); box(2.1, .34, .7, 0, 0, 0, 0xfff3a0, true);
    const k = t.mesh(0, f0 + 1.2, 2.2, 2.2, 3.4, T + .7, 0x39444c); k.rotation.x = .5; for (const s of [-1, 1]) { t.mesh(s * 1.35, f0 + .7, .4, 1.7, 1.7, T + .6, 0x8a5a33); t.mesh(s * 1.35, f0 + .7, .44, .5, .5, T + .6, GOLD, true); } const rim = t.mesh(0, f0 + 2.7, 2.5, 2.5, .5, T + 1.5, GOLD); rim.rotation.x = .5; show(g, false);
  }
  let f = a + 16; for (const k of plan) {
    const ff = k === 'S' ? f + 24 : f, y = c.at(ff) + .9, top = t.top; t.top = y;
    if (k === 'S') { for (const x of LANES) for (let i = 0; i < 10; i++) { const q = i / 10 * Math.PI * 2; t.mesh(x + Math.cos(q) * .95, ff + .3, .26, .26, .26, y + .5 + Math.sin(q) * 1.05, GOLD, true); } c.bars.push(sums(t, ff, ['table', 'divide'], (text, x) => t.label(text, x, ff + .25, y + .55, { flat: false, size: 1.15, wide: 1.4, bg: '#fff3a0' }))); }
    else if (k === 'C') { const s = pick([-1, 1]); for (const d of [-4, -1.4, 1.2, 3.8]) { t.top = c.at(ff + d); t.spark(s * Math.sin((d + 4) / 7.8 * Math.PI) * 2, ff + d, 1); } }
    else { const free = pick([0, 1, 2]); LANES.forEach((x, i) => { if (i === free) { t.top = c.at(ff); return t.spark(x, ff, 1); } if (storm) return storm(t, x, ff, y); t.mesh(x, ff, 1.8, 1, 1.3, y, 0x4a4470); t.mesh(x - .3, ff, 1.1, .8, 1.1, y + .7, 0x5a5484); t.mesh(x + .2, ff - .1, .22, 1, .2, y - .9, 0xffe14a, true); }); c.bars.push({ f: ff, lanes: LANES.map((_, i) => i === free) }); }
    t.top = top; f += k === 'S' ? 36 : 16;
  }
  t.carts.push(c); t.way(0, f0, T, { cart: c }); t.path(4, { hw: 4, quiet: true }); return c;
}
function glide(t, c, dt, p) {
  if (c.u < 0) { if (c.done || Math.abs(-p.z - c.f0) > .8 || Math.abs(p.x - c.wx) > 5 || Math.abs(p.y - c.T) > 3) return false; Object.assign(c, { u: 0, x: 0, v: c.giant ? 1 : 0, f: c.f0, bumps: 0, wait: c.giant ? 0 : .8, step: 0 }); c.bars.forEach(b => b.past = b.told = false); play(c.giant ? 'grunt' : 'dark'); }
  const s = t.stick().x;
  // The cannon counts down for a moment before it fires.
  if (c.wait > 0) { c.wait -= dt; p.put(c.wx, c.T + .9, -c.f0 - .8); p.turn = Math.PI; p.riding = p.inCart = true; if (c.wait > 0) return true; play('boom'); t.world.shake = .8; t.world.burst(c.wx, c.T + 2, -c.f0 - 2, LIGHT, 40); c.v = 14; show(c.g, true); }
  pace(c, dt, t.hard ? 10.5 : 9); c.f += c.v * dt; c.x = clamp(c.x + s * 7 * dt, -2.6, 2.6);
  for (const b of c.bars) {
    if (b.q && !b.told && c.f > b.f - 30) { b.told = true; t.onAsk?.(b.q); }
    if (b.past || c.f < b.f) continue; b.past = true; const ok = b.lanes[clamp(Math.round(c.x / 2) + 1, 0, 2)]; if (b.q) t.onSum?.(b.q, ok);
    if (!ok) { c.bumps++; c.v = 3; t.crash(p, b.q ? `${b.q.why}. Here comes a new one.` : c.say); if (b.q) { back(c, b); break; } } else if (b.q) t.world.burst(p.x, p.y + 1, p.z, LIGHT, 16);
  }
  if (c.giant && !c.whale) { c.step += dt * c.v * .32; if (c.step > 1) { c.step = 0; play('bump'); t.world.shake = Math.max(t.world.shake || 0, .12); } }
  const y = c.at(c.f); p.put(c.wx + c.x, y + (c.giant && !c.whale ? Math.abs(Math.sin(c.step * Math.PI)) * .25 : .35), -c.f); p.turn = Math.PI; p.riding = p.inCart = true; c.g.position.set(p.x, p.y - .15, p.z); c.g.rotation.set(0, t.clock * 1.5, -s * .3); c.giant?.carry(c, s, dt);
  if (c.f >= c.f1) { c.u = -1; c.done = true; show(c.g, !!c.giant); p.riding = p.inCart = false; p.put(c.wx + c.x * .5, c.at(c.f1) + .5, -(c.f1 + 1.6)); p.vz = -3; if (!c.bumps) t.onRide?.(c); } return true;
}

// --- the look of the place ---------------------------------------------------------------------------------
const GRASS = [0x5fb0a0, 0x56a596, 0x6bbcab], TOP = [0xcfc6e8, 0xc3b9e0], WALL = [0x6a6490, 0x5f5984, 0x757099], rnd = (x, z, k = 0) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
// Islands that hang in the air above a floor of clouds. The ground under the path gets thinner towards its edges.
export function islands(t) {
  const X0 = 400, rock = [0x7a6f9c, 0x6d628f, 0x857aa8];
  for (let c = 0; c < t.from; c += 20) {
    const ground = [], plants = [], glow = [], clouds = []; for (let f = c; f < Math.min(c + 20, t.from); f++) {
      const rows = t.rows.get(f) || []; for (const r of rows) {
        if (r.gap) continue; const old = r.land === 'keep', end = !(t.rows.get(f - 2) || []).some(q => q.lane === r.lane && !q.gap) || !(t.rows.get(f + 2) || []).some(q => q.lane === r.lane && !q.gap);
        for (let i = -2; i < r.hw * 2 + 2; i++) { const x = r.cx - r.hw + .5 + i, d = Math.min(i + 2, r.hw * 2 + 1 - i), out = i < 0 || i >= r.hw * 2, deep = (end ? 1.2 : 2) + Math.min(d, 4) * (end ? .4 : .9) + rnd(x, f, 2) * 1.2, edge = out || (d < 3 && rnd(x, f, 5) > .55), k = Math.floor(rnd(x, f, 4) * (edge ? 3 : 2));
          ground.push([X0 + x, r.top, f + .5, 1, .9, 1, (old ? WALL : edge ? GRASS : TOP)[k]], [X0 + x, r.top - .9, f + .5, 1, deep, 1, rock[Math.floor(rnd(x, f, 6) * 3)]]); if (!out) continue; const q = rnd(x, f, 7), inner = i === -1 || i === r.hw * 2;
          if (old) { if (inner && f % 2 === 0) plants.push([X0 + x, r.top + 1, f + .5, .9, 1, .9, WALL[k]]); else if (!inner && f % 6 === 0) { plants.push([X0 + x, r.top + 2.6, f + .5, .9, 2.6, .9, WALL[k]]); glow.push([X0 + x, r.top + 3, f + .5, .5, .4, .5, GOLD]); } }
          else if (inner) { if (q > .35) plants.push([X0 + x, r.top + .45, f + .5, .9, .45, .9, GRASS[k]]); if (q > .9) glow.push([X0 + x, r.top + .8, f + .5, .24, .4, .24, pick([0xffc247, 0xf7a0d0, 0x9fe4ff])]); }
          else if (q > .86) { const h = 1.6 + rnd(x, f, 8) * 1.4; plants.push([X0 + x, r.top + h, f + .5, .5, h, .5, 0x6a5078]); for (const [w, y] of [[2.4, 1.2], [1.7, 2.2], [.9, 3]]) plants.push([X0 + x, r.top + h + y - .3, f + .5, w, 1, w, pick([0xd68ad0, 0xb97ae0, 0xe6a3c8])]); } }
      }
      const lo = Math.min(...rows.map(r => r.cx - r.hw)), hi = Math.max(...rows.map(r => r.cx + r.hw)), low = Math.min(...rows.map(r => r.top));
      // Clouds below, and small islands on both sides.
      if (f % 4 === 0) for (let x = lo - 30; x < hi + 30; x += 7) if (rnd(x, f, 21) > .3) { const y = low - 10 + rnd(x, f, 22) * 1.6, w = 5 + rnd(x, f, 23) * 5; clouds.push([X0 + x, y, f, w, 1.4, 5.5, CLOUD[Math.floor(rnd(x, f, 24) * 3)]], [X0 + x + 1, y + .9, f + 1, w * .55, 1, 3, CLOUD[0]]); }
      if (f % 9 === 4) for (const s of [-1, 1]) { if (rnd(f, s, 25) < .3) continue; const x = (s < 0 ? lo : hi) + s * (9 + rnd(f, s, 26) * 14), y = low - 4 + rnd(f, s, 27) * 8; [[5, .9, GRASS[0]], [4.2, 1.1, rock[0]], [2.8, 1.3, rock[1]], [1.4, 1.5, rock[2]]].reduce((top, [w, h, col]) => { ground.push([X0 + x, top, f, w, h, w, col]); return top - h; }, y); if (rnd(f, s, 28) > .45) { plants.push([X0 + x, y + 2.4, f, .6, 2.4, .6, 0x6a5078]); for (const [w, h] of [[3.2, 3.4], [2.2, 4.4], [1.1, 5.2]]) plants.push([X0 + x, y + h, f, w, 1.1, w, pick([0xd68ad0, 0xb97ae0])]); } else glow.push([X0 + x, y + 2, f, .6, 2, .6, 0x9fe4ff], [X0 + x + .8, y + 1.2, f + .3, .45, 1.2, .45, 0xc58bff]); }
    }
    t.boxes3(ground, c + 10, t.see); t.boxes3(plants, c + 10, t.see); t.boxes3(glow, c + 10, t.dustMat, false); t.boxes3(clouds, c + 10, t.dustMat, false);
  }
}
// The moon stays far ahead, with the shadow of a giant in front of it. Stars shine all around.
export function heavens(t) {
  t.mark = new THREE.Group(); const near = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(t.world.cube, new THREE.MeshBasicMaterial({ color: c, fog: false })); m.scale.set(w, h, d); m.position.set(x, y, z); return m; };
  const base = t.cps[0].top; for (let i = -4; i <= 4; i++) { const w = Math.sqrt(4.6 ** 2 - i * i) * 14; t.mark.add(near(w, 7.05, 2, 0, base + 42 + i * 7, 0, i % 2 ? 0xfff2cc : 0xfff6da)); } for (const [x, y, s] of [[-12, 52, 8], [10, 30, 10], [14, 56, 5], [-16, 32, 5]]) t.mark.add(near(s, s, .4, x, base + y, 1.1, 0xf0dfae));
  const dark = t.shape = new THREE.Group(); t.mark.add(dark); for (const [w, h, x, y] of [[34, 6, 0, 8], [22, 6, 0, 3], [5, 11, -5, 16], [5, 11, 5, 16], [17, 15, 0, 28], [8, 8, 0, 40], [6, 7, -13, 24], [6, 7, 13, 24]]) dark.add(near(w, h, 1, x, base + y, 4, 0x2a2350)); dark.add(near(2, 1.6, .4, -1.9, base + 40.5, 4.8, 0xff8d24), near(2, 1.6, .4, 1.9, base + 40.5, 4.8, 0xff8d24), near(3, 3, .4, 0, base + 29, 4.8, 0xffa52e)); t.fire = {}; t.g.add(t.mark);
  const n = 170, m = new THREE.InstancedMesh(t.world.cube, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), n), M = new THREE.Matrix4(); m.frustumCulled = false; t.g.add(m);
  t.weather = p => { dark.visible = t.now.level < 4; for (let i = 0; i < n; i++) { const a = rnd(i, 1) * Math.PI * 2, h = rnd(i, 2) ** 1.4 * 120 - 6, s = (.35 + rnd(i, 3) * .6) * (.75 + Math.sin(t.time * 2 + i * 1.9) * .25); M.makeScale(s, s, s).setPosition(p.x + Math.cos(a) * 190, p.y + h, p.z + Math.sin(a) * 190); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; };
}
// A tent and a fire. The player starts again from here.
export function camp(t) {
  t.cp('Rest camp! You start again from here', { camp: true }); const f = t.f + 4, T = t.top; for (let y = 0; y < 4; y++) t.mesh(-3.2, f + 1, 3 - y * .8, .6, 3, T + .3 + y * .6, y % 2 ? 0xfff4dc : 0xe8663c); for (const [x, d] of [[-.5, 0], [.5, 0], [0, .5], [0, -.5]]) t.mesh(3 + x, f + d, .4, .3, .4, T + .15, 0x8f9793); const fire = t.mesh(3, f, .5, .9, .5, T + .5, 0xff8d24, true), core = t.mesh(3, f, .28, .6, .28, T + .9, GOLD, true); t.solid(-3.2, f + 1, 3, 3, T + 2, 2); t.solid(3, f, 1.2, 1.2, T + .7, .7);
  t.moving.push({ move: () => { fire.scale.y = .9 + Math.sin(t.clock * 11) * .16; core.position.y = T + .95 + Math.sin(t.clock * 14) * .08; } }); t.path(11, { hw: 5, quiet: true });
}

// --- the Sky Islands, from start to finish -------------------------------------------------------------------
export function soar(t) {
  const h = t.hard, story = (event, goal) => { t.cp(goal, { event }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6, { quiet: true }); };
  Object.assign(t, { land: 'sky', level: 1, gapStyle: { deep: true }, aims: [], top: 14, raftCols: PUFF });
  // Level 1: up into the sky.
  t.path(4, { quiet: true }); t.cp('Walk to the star cannon', { event: 'sky' }); t.path(9, { to: 2, quiet: true }); t.cp('Jump into the star cannon!'); flight(t, h ? 'RCRS' : 'CRS', { rise: 5 }); t.path(5, { to: 0, quiet: true });
  t.cp('Bounce on the clouds'); t.path(3, { quiet: true }); bounce(t, h ? 3 : 2, 1.5, { stem: null, caps: [PUFF[0], PUFF[1]], dots: 0xfff4dc }); t.path(6, { quiet: true }); t.gate('The cloud gate', ['maths']); story('kn1', 'Read the old book on the rock');
  t.cp('Throw light at the shadow wall!'); veil(t); t.path(4, { quiet: true });
  // Level 2: two ways across.
  t.level = 2; t.cp('Shadow moths! Tap Throw'); shades(t, 24, h ? 3 : 2, { to: 2 }); t.site('repair'); t.path(4, { quiet: true, to: 0 });
  t.fork(SIGNS.sky, [
    { id: 'puffs', tip: 'Clouds and crystals', short: 'Sinking clouds', col: 0x6f8fd0, goal: 'Go out on the clouds', build: () => { t.cp('Keep hopping! The clouds sink'); t.path(3, { quiet: true }); sinkers(t, h ? [0, 1.2, -.2, -1.2, 0] : [0, 1, 0, -1], PUFF); t.path(4, { quiet: true }); t.cp('Jump on the crystals while they shine'); t.path(3, { quiet: true }); blink(t, h ? [[0], [1.1, .2], [-.3, .4], [1, .6], [0, .4]] : [[0], [1, .2], [-.4, .3], [.6, .2]]); t.path(4, { quiet: true }); } },
    { id: 'wheel', tip: 'Turning wheel and numbers', short: 'Star wheel', col: 0x8a5fc0, goal: 'Find the star wheel', build: () => { t.cp('Ride the wheel to the other side'); t.path(3, { quiet: true }); wheel(t); t.path(4, { quiet: true }); t.cp('Jump on the answers'); t.path(4, { quiet: true }); t.stones(h ? 7 : 4, partners(h ? 7 : 4, h ? 4 : 3), 1.8); t.path(4, { quiet: true }); if (h) { t.cp('Ride the wheel to the other side'); t.path(3, { quiet: true }); wheel(t); t.path(4, { quiet: true }); } } }
  ]);
  camp(t);
  // Level 3: the giant's bridge.
  t.level = 3; t.gate('The star gate', h ? ['read', 'maths'] : ['read']); t.cp('Giant feet! Run off the red marks'); footsteps(t, 26); t.path(4, { quiet: true }); story('kn2', 'Read the next page'); t.land = 'keep';
  t.cp('Run! The planks fall'); t.path(3, { quiet: true }); t.crumble(h ? [0, 1.2, 0, -1.2, 0] : [0, 1, 0, -1], .7); t.path(4, { quiet: true }); t.cp('Shadow moths! Tap Throw'); shades(t, 20, h ? 3 : 2); t.site('bridge'); t.path(4, { quiet: true }); if (h) { t.cp('Ride the wheel to the other side'); t.path(3, { quiet: true }); wheel(t); t.path(4, { quiet: true }); } mug(t);
  // Level 4: the Stone Giant, and the way home.
  t.level = 4; t.gate('The giant\'s gate', h ? ['maths', 'maths'] : ['maths']); t.path(3, { quiet: true }); t.cp('Jump over the dust rings!', { boss: true, camp: true, event: 'stone', view: .2, far: 16.5, up: 2.6 }); t.giant = new Giant(t, t.stage);
  t.cp('Talk to the giant', { event: 'giant' }); t.path(4, { hw: 6, quiet: true }); t.cp('Climb on his shoulder!', { far: 16 }); flight(t, h ? 'RSRRSRS' : 'RCSRS', { rise: -t.top, giant: t.giant }); t.giant.cart = t.carts.at(-1);
  t.summit = t.from = t.f - 4; for (let f = t.from; f < t.f; f++) t.rows.get(f)[0].land = 'edge'; t.land = 'edge'; t.gapStyle = null; t.cp('You are nearly home!'); t.path(6, { quiet: true }); t.end = t.f - 1; t.path(34, { hw: 6, quiet: true }); noteStones(t);
}

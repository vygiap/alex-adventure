// Chapter 5: the Snowy Mountain. Ice, giant snowballs, wind, icicles, a ski rope, Tumble the yeti and the sled ride home.
import * as THREE from '../vendor/three.module.min.js';
import { SIGNS } from './story.js';
import { play } from './ui.js';
import { pick, shuffle, chance, partners } from './chance.js';
import { noteStones, sums, pace, back } from './caves.js';
import { bombs, lift, sinkers } from './fire.js';

const ICE = [0xa9dcf2, 0x9ad2ec], SNOW = [0xffffff, 0xeef5f9, 0xe2edf4], FLOE = [0xe6f4fb, 0xd6ecf7], WOOD = [0xa8713f, 0x9a6538], LANES = [-2, 0, 2], PUFF = [0xffffff, 0xcfe9f6];
const show = (m, on) => { m.visible = on; m.userData.off = !on; }, here = (t, lane) => !lane || t.on === lane;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Three crossed boxes look like a round snowball.
const powder = t => t.snowMat ??= new THREE.MeshLambertMaterial({ color: 0xf2f8fc, emissive: 0x1c2832 });
function ball(t, size) { const g = new THREE.Group(); for (const s of [[1, .68, .68], [.68, 1, .68], [.68, .68, 1], [.86, .86, .5], [.5, .86, .86], [.86, .5, .86]]) { const m = new THREE.Mesh(t.world.cube, powder(t)); m.scale.set(...s).multiplyScalar(size); m.castShadow = true; g.add(m); } t.g.add(g); return g; }

// --- on the way up -----------------------------------------------------------------------
// A frozen lake. It is slippery, so turning and stopping take longer. Each row has one hole, and snow banks stop a slide off the side.
function ice(t, n) {
  const f0 = t.gap(n * 5 + 4), T = t.top, len = t.f - f0, X = t.X, slab = (x, f, w, d) => { t.step(x, f, w, d, T, [pick(ICE)], { thin: true, ice: true }); };
  for (const s of [-1, 1]) { t.solid(s * 3.5, f0 + len / 2, 1, len, T + 9, 9); for (let i = 0; i < len; i += 2) t.mesh(s * 3.6, f0 + i + 1, 1.2, 1.5 + (i % 4) * .15, 2, T + .1, pick(SNOW)); }
  let from = f0, was = 0; for (let i = 0; i < n; i++) {
    const f = f0 + 5 + i * 5, hole = pick([-2, 0, 2].filter(x => x !== was || !i)), free = hole ? 0 : pick([-2, 2]); was = hole; slab(0, (from + f - 1) / 2, 6, f - 1 - from); from = f + 1;
    for (const x of LANES) if (x !== hole) slab(x, f, 2, 2); t.way(free, f - 1.6); t.way(free, f + .8); t.spark(free, f, 1);
    for (const s of [-1.05, 1.05]) t.mesh(hole, f + s, 2.1, .06, .16, T + .03, 0xffffff);
  } slab(0, (from + t.f) / 2, 6, t.f - from); t.way(0, t.f - .6);
}
// Giant snowballs that roll down the hill. Step to one side, or jump if there is no time. They only knock the player back.
function snowballs(t, len, climb, n) {
  const f0 = t.path(len, { climb }), X = t.X, lane = t.lane, topAt = f => (t.rows.get(Math.floor(f)) || []).find(r => r.lane === lane)?.top ?? 0;
  for (let i = 0; i < n; i++) {
    const g = ball(t, 1.7), o = { ball: true, lane, x: X, f: f0 - 9 }, L = len - 1; let cool = 0, lap = -1; o.move = (dt, p) => {
      const go = t.clock * 4 * (t.hard ? 1.25 : 1) + i * L / n, k = Math.floor(go / L); if (k !== lap) { lap = k; o.x = X + pick([-1.8, 0, 1.8]); } o.f = f0 + len - .6 - go % L; const y = topAt(o.f); g.visible = Math.abs(o.f + p.z) < 60; g.position.set(o.x, y + .85, -o.f); g.rotation.x = t.clock * 5; cool -= dt;
      if (cool < 0 && here(t, lane) && Math.abs(-p.z - o.f) < 1 && Math.abs(p.x - o.x) < 1.1 && p.y < y + 1.15 && p.y > y - 1) { cool = 1; play('bump'); t.world.burst(p.x, p.y + 1, p.z, PUFF, 12); p.vz = 6; p.vy = 4; p.stun = .5; p.ground = null; t.onSay?.('Splat! Step out of the way of the snowballs.'); }
    }; t.moving.push(o);
  } t.spark(0, f0 + len / 2, 1.2 - climb / 2);
}
// A high, narrow ridge. The wind rests, whistles, and then blows hard to the right. Snow walls give shelter.
export function windy(t, n, { floor = SNOW, wall = [0xd3e6f1, 0xffffff], streak = 0xffffff, sound = 'wind' } = {}) {
  t.gapStyle = { deep: true }; const len = n * 8 + 3, f0 = t.gap(len); t.gapStyle = null; const T = t.top, X = t.X, lane = t.lane, calm = t.hard ? 2.2 : 2.8, warn = 1, blow = 1.5, all = calm + warn + blow, walls = [];
  for (let i = 0; i < len; i += 2) t.mesh(0, f0 + i + 1, 4.6, 1.2, 2, T - .6, pick(floor)); t.solid(0, f0 + len / 2, 4.6, len, T, 1.2);
  // left: seconds until it blows, or below zero while it does.
  const o = { gust: true, left: () => { const k = t.clock % all; return k < calm + warn ? calm + warn - k : k - all; } };
  for (let i = 0; i <= n; i++) { const f = f0 + 1.6 + i * 8; if (i === n) break; walls.push(f); t.mesh(-1.9, f, .8, 2.3, 2.8, T + 1.15, wall[0]); t.mesh(-1.9, f, 1, .3, 3, T + 2.35, wall[1]); t.solid(-1.9, f, .8, 2.8, T + 9, 9); t.mesh(-.1, f, 2.6, .04, 2.6, T + .03, 0xffe39a, true); t.way(-.6, f, T, { gust: o }); t.spark(.9, f + 4, 1); } t.way(-.3, t.f - .5);
  const streaks = new THREE.InstancedMesh(t.world.cube, t.glowMat(streak), 60), M = new THREE.Matrix4(); streaks.frustumCulled = false; t.g.add(streaks); let was = 9;
  o.move = (dt, p) => {
    const l = o.left(), f = -p.z, near = f > f0 - 3 && f < t.rows.size && f < f0 + len + 1 && here(t, lane), on = near && l < warn; streaks.visible = on; if (near && was > warn && l <= warn) play(sound); was = l < 0 ? 0 : l; if (!on) return; const hard = l < 0;
    for (let i = 0; i < 60; i++) { const u = (t.clock * (hard ? 1.5 : .6) + i * .618) % 1, w = hard ? 2.4 : .8; M.makeScale(w, .05, .05).setPosition(X - 12 + u * 24, T + .4 + (i * .37) % 3.4, p.z - 9 + (i * 1.73) % 15); streaks.setMatrixAt(i, M); } streaks.instanceMatrix.needsUpdate = true;
    if (hard && !t.wet && f > f0 && f < f0 + len && !walls.some(w => Math.abs(f - w) < 1.5 && p.x < X + 1.4)) p.vx += (t.hard ? 46 : 34) * (p.ground ? 1 : .5) * dt;
  }; t.moving.push(o);
}
const icicles = (t, len, n) => { const f = t.f + 3; t.path(len, { hw: 4, quiet: true }); for (let k = 5; k < len; k += 7) t.spark(k % 2 ? 1.4 : -1.4, f + k, 1); bombs(t, f, t.f - 2, n, { mark: 0x2f8fd0, rock: 0xd8f3ff, tall: 2.6, dust: PUFF, time: t.hard ? 1.15 : 1.5, say: 'Crash! Keep away from the blue marks.' }); };
// A rope that pulls the player up the mountain.
function rope(t, len, rise) {
  t.path(4, { quiet: true }); const f0 = t.f - .8, y0 = t.top, f1 = t.f + len + 1.5, y1 = y0 + rise, L = Math.hypot(f1 - f0, rise); t.gap(len, { fly: true });
  const m = t.mesh(0, (f0 + f1) / 2, .09, .09, L, (y0 + y1) / 2 + 2.15, 0x39444c); m.rotation.x = Math.atan2(rise, f1 - f0); m.userData.f = undefined;
  for (const [f, y] of [[f0 - .2, y0], [f1 + 1.2, y1]]) { for (const s of [-1, 1]) t.mesh(s * .9, f, .3, 3, .3, y + 1.2, 0xd64933); t.mesh(0, f, 2.1, .3, .5, y + 2.75, 0xffc247); }
  const z = { f0, y0, f1, y1, wx: t.X, u: -1, grip: t.mesh(0, f0, .7, .14, .14, y0 + 1.75, 0xd9480f), lane: t.lane }; t.foxes.push(z); t.way(0, f0, y0, { zip: z }); for (const u of [.25, .5, .75]) t.spark(0, f0 + (f1 - f0) * u, rise * u + .9); t.top = y1; t.path(5, { quiet: true });
}
// A mug of hot chocolate, a pink pearl under the sea, or a bottle of cool water in the desert. It gives one life back.
export function mug(t, x = 0, pearl = false) {
  const f = t.f - 2, T = t.top, X = t.X + x, g = new THREE.Group(), box = (w, h, d, a, y, z, c, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(a, y, z); g.add(m); return m; };
  if (pearl === 'water') { box(.56, .8, .56, 0, -.05, 0, 0x5fc4ea, true); box(.6, .16, .6, 0, 0, 0, 0xffffff); box(.3, .24, .3, 0, .46, 0, 0x5fc4ea, true); box(.38, .16, .38, 0, .62, 0, 0xd9722e); } else if (pearl) { box(1, .16, .8, 0, -.36, 0, 0xc58bff); box(1, .8, .16, 0, 0, -.4, 0xd6a4ff); for (const s of [[.52, .36, .36], [.36, .52, .36], [.36, .36, .52]]) { const m = box(...s, 0, 0, 0, 0xffb3d1, true); m.position.y = -.02; } } else { box(.6, .6, .6, 0, 0, 0, 0xd64933); box(.48, .06, .48, 0, .3, 0, 0x5a3422); box(.2, .1, .2, -.08, .36, .04, 0xffffff); box(.12, .36, .14, .4, 0, 0, 0xd64933); } const steam = [0, 1, 2].map(i => box(.12, .12, .12, 0, .6 + i * .3, 0, 0xffffff, true)), lane = t.lane, o = { mug: true, got: false, take() { o.got = true; g.visible = false; g.userData.off = true; } };
  g.position.set(X, T + .7, -f); t.add(g, f); (t.mugs ??= []).push(o);
  o.move = (dt, p) => { if (o.got) return; g.rotation.y = t.clock * 1.4; g.position.y = T + .75 + Math.sin(t.clock * 2.5) * .1; steam.forEach((s, i) => { const u = (t.clock * .6 + i / 3) % 1; s.position.set(Math.sin(u * 6 + i) * .12, .45 + u, 0); s.scale.setScalar(.16 * (1 - u) + .02); }); if (here(t, lane) && !t.wet && Math.hypot(p.x - X, -p.z - f) < 1.1 && Math.abs(p.y - T) < 1.8) { o.take(); t.onMug?.(t.mugs.indexOf(o)); } };
  t.moving.push(o);
}

// --- the sled -----------------------------------------------------------------------------
// plan: one letter for each thing on the slope. R: rocks with one free lane. L: a log to jump. J: a ramp. S: a sum with three flags.
// wave: an avalanche follows the sled. It is only there to look at.
export function sled(t, plan, { drop = 5, wave = false, horse = null } = {}) {
  t.path(5, { quiet: true }); const X = t.X, T = t.top, f0 = t.f - .6, a = t.f, len = [...plan].reduce((n, k) => n + (k === 'S' ? 34 : 15), 18); t.path(len, { quiet: true, hw: 4, climb: -drop });
  const f1 = t.f - 3, end = t.top, at = f => T - drop * clamp((f - a) / len, 0, 1), c = { f0, f1, wx: X, T, x: 0, y: 0, vy: 0, v: 0, u: -1, f: f0, bars: [], ramps: [], bumps: 0, sled: true, ride: slide, at, tilt: Math.atan2(drop, len) };
  // A smooth run of snow on top of the steps.
  if (!horse) { const run = t.mesh(0, a + len / 2, 5.6, .12, Math.hypot(len, drop), T - drop / 2 + .26, 0xf7fbfd); run.rotation.x = -c.tilt; run.userData.f = undefined; run.castShadow = false; for (const s of [-.45, .45]) { const m = t.mesh(s, a + len / 2, .16, .13, Math.hypot(len, drop), T - drop / 2 + .265, 0xc4dcea); m.rotation.x = -c.tilt; m.userData.f = undefined; m.castShadow = false; } }
  const g = c.g = horse || new THREE.Group(), part = (w, h, d, x, y, z, col) => { const m = new THREE.Mesh(t.world.cube, t.colMat(col)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  if (!horse) { for (const s of [-.5, .5]) { part(.12, .12, 2.1, s, .1, 0, 0xd64933); part(.12, .4, .12, s, .3, -1, 0xd64933); for (const z of [-.6, .6]) part(.1, .26, .1, s, .26, z, 0x7a5230); } for (const x of [-.4, 0, .4]) part(.34, .1, 1.7, x, .42, .05, 0xc98d4e); part(1.1, .12, .12, 0, .5, -1, 0xd64933); } c.horse = !!horse; g.position.set(X, T + (horse ? .84 : 0), -f0); t.g.add(g);
  const put = (f, make) => { t.top = at(f) + .3; make(t.top); t.top = end; }; let f = a + 16;
  for (const k of plan) {
    if (k === 'S') { const ff = f + 26; put(ff, y => { t.mesh(0, ff + .4, 6.8, .25, .3, y + 4, 0x7a5230); for (const x of [-3.3, 3.3]) t.mesh(x, ff + .4, .3, 4.4, .3, y + 1.9, 0x7a5230); c.bars.push(sums(t, ff, ['table', 'divide'], (text, x) => t.label(text, x, ff + .2, y + 3.1, { flat: false, size: 1.3, wide: 1.4, bg: '#ffc247' }))); }); f += 34; continue; }
    if (k === 'L') put(f, y => { t.mesh(0, f, 7, .6, .6, y + .3, 0xd9480f); c.bars.push({ f, jump: true, lanes: [false, false, false] }); t.spark(0, f, 2); });
    else if (k === 'J') { put(f, y => { const m = t.mesh(0, f - .7, 5.6, .16, 2.6, y + .42, horse ? 0x8a5a33 : 0x3f9fd8); m.rotation.x = .34; for (const x of [-1.6, 0, 1.6]) { const q = t.mesh(x, f - .75, .5, .18, 1.6, y + .46, 0xffc247, true); q.rotation.x = .34; } }); for (const d of [2.4, 4.4, 6.4]) put(f + d, () => t.spark(0, f + d, d === 4.4 ? 3.3 : 2.9)); c.ramps.push({ f }); }
    else put(f, y => { const free = pick([0, 1, 2]); LANES.forEach((x, i) => { if (i === free) return t.spark(x, f, 1.2); if (horse) { t.mesh(x, f, 1.5, .9, 1.2, y + .3, 0xd9b45a); t.mesh(x, f, 1.1, .6, 1, y + 1, 0xe6c46c); t.mesh(x, f, .14, .94, 1.24, y + .3, 0x9a6538); } else if (chance() > .5) { t.mesh(x, f, 1.5, 1.3, 1.2, y + .6, 0x7f8f9c); t.mesh(x, f, 1.6, .3, 1.3, y + 1.35, 0xffffff); } else { t.mesh(x, f, .4, 1, .4, y + .4, 0x5a4030); for (let q = 0; q < 3; q++) t.mesh(x, f, 1.7 - q * .5, .6, 1.5 - q * .45, y + 1.1 + q * .65, q === 2 ? 0xffffff : 0x2b6b5c); } }); c.bars.push({ f, lanes: LANES.map((_, i) => i === free) }); });
    f += 15;
  }
  if (wave) { c.wave = new THREE.InstancedMesh(t.world.cube, powder(t), 70); c.wave.frustumCulled = false; c.wave.visible = false; t.g.add(c.wave); }
  t.carts.push(c); t.way(0, f0, T, { cart: c }); t.path(4, { hw: 4, quiet: true });
}
const spot = new THREE.Matrix4();
function slide(t, c, dt, p) {
  if (c.wave) c.wave.visible = c.u >= 0;
  if (c.u < 0) { if (c.done || Math.abs(-p.z - c.f0) > .8 || Math.abs(p.x - c.wx) > 5 || Math.abs(p.y - c.T) > 3) return false; Object.assign(c, { u: 0, x: 0, y: 0, vy: 0, v: 1, f: c.f0, bumps: 0 }); for (const b of [...c.bars, ...c.ramps]) b.past = b.told = false; play('zip'); if (c.wave) { t.world.shake = 1.5; play('rumble'); } t.onRow?.(); }
  pace(c, dt, t.hard ? 10.5 : 9); c.f += c.v * dt; const s = t.stick().x; c.x = clamp(c.x + s * 7 * dt, -2.3, 2.3);
  p.want = Math.max(0, p.want - dt); if (p.want && !c.y) { p.want = 0; c.vy = 8.4; play('jump'); }
  for (const r of c.ramps) if (!r.past && c.f >= r.f) { r.past = true; c.vy = 12; c.y = Math.max(c.y, .3); play('bounce'); t.world.burst(p.x, p.y, p.z, PUFF, 8); }
  const up = c.y > 0; c.y = Math.max(0, c.y + c.vy * dt); c.vy = c.y ? c.vy - 25 * dt : 0; if (up && !c.y) { play('place'); t.world.burst(p.x, p.y, p.z, PUFF, 8); }
  for (const b of c.bars) {
    if (b.q && !b.told && c.f > b.f - 28) { b.told = true; t.onAsk?.(b.q); }
    if (b.past || c.f < b.f) continue; b.past = true; const ok = b.jump ? c.y > .45 : b.lanes[clamp(Math.round(c.x / 2) + 1, 0, 2)];
    if (b.q) t.onSum?.(b.q, ok); if (!ok) { c.bumps++; c.v = 3; t.crash(p, b.q ? `${b.q.why}. Here comes a new one.` : b.jump ? 'Bump! Jump over the logs.' : c.horse ? 'Bump! Steer around the hay.' : 'Bump! Steer around the rocks and trees.'); if (b.q) { back(c, b); break; } }
  }
  p.put(c.wx + c.x, c.at(c.f) + c.y + (c.horse ? 1.45 : .62), -c.f); p.turn = Math.PI; p.riding = p.inCart = true; c.g.position.set(p.x, p.y - (c.horse ? .6 : .34) + (c.horse && !c.y ? Math.abs(Math.sin(t.time * 15)) * .08 : 0), p.z); c.g.userData.run?.(t.time, c.y > 0); c.g.rotation.set(-c.tilt + clamp(c.vy * .03, -.3, .35), 0, -s * .14);
  if (c.wave) { for (let i = 0; i < 70; i++) { const side = i >= 27, h = 1 + Math.abs(Math.sin(t.time * 5 + i * 1.7)) * (side ? 1.7 : .8), f = side ? c.f - 7 + (i * .83 % 10) : c.f - 6.2 - Math.floor(i / 9), x = side ? (i % 2 ? 1 : -1) * (4.9 + i * .37 % 2.4) : i % 9 - 4; spot.makeScale(1.3, h, 1.3).setPosition(c.wx + x, c.at(f) + h / 2, -f); c.wave.setMatrixAt(i, spot); } c.wave.instanceMatrix.needsUpdate = true; }
  if (c.f >= c.f1) { c.u = -1; c.done = true; if (c.wave) c.wave.visible = false; p.riding = p.inCart = false; p.put(c.wx + c.x * .5, c.at(c.f1) + 1, -(c.f1 + 1.6)); p.vz = -3; if (!c.bumps) t.onRide?.(c); } return true;
}

// --- Tumble the yeti ----------------------------------------------------------------------------
// Three rounds of a snowball fight. T: one snowball. D: two at once. W: a giant one that rolls. Then he runs out, and it is the player's turn to throw.
const LONG = 20, ROUNDS = ['TTT', 'TWT', 'TDW'], HARD = ['TTW', 'DWT', 'DWDW'];
export class Yeti {
  constructor(t) {
    const T = this.T = t.top, X = this.X = t.X, f0 = this.f0 = t.path(LONG, { hw: 6, quiet: true }); Object.assign(this, { t, round: 0, i: 0, wait: 1.6, mode: 'rest', done: false, hits: 0, up: 0, home: [X, f0 + LONG - 3.2], at: [X, f0 + LONG - 3.2] }); const l = t.ways; while (l.length && l.at(-1).f > f0) l.pop();
    const g = this.g = new THREE.Group(), box = (w, h, d, x, y, z, c, par = g) => { const m = new THREE.Mesh(t.world.cube, t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; }, W = 0xf4f8fa, S = 0xdbe8ef, B = 0x6fa8c9;
    for (const s of [-1, 1]) { box(.8, .8, .9, s * .55, .4, 0, S); box(.86, .24, 1.2, s * .55, .12, .2, B); } box(2.1, 1.7, 1.4, 0, 1.6, 0, W); box(1.5, 1.1, .1, 0, 1.45, .72, S); box(1.5, 1.2, 1.2, 0, 3, .1, W); box(1.1, .8, .1, 0, 2.95, .72, B); for (const s of [-1, 1]) { box(.24, .28, .06, s * .26, 3.1, .79, 0xffffff); box(.13, .17, .05, s * .26, 3.07, .83, 0x15191b); box(.2, .5, .2, s * .6, 3.75, 0, 0xb9a88a); box(.16, .16, .05, s * .2, 2.68, .79, 0xffffff); } box(.62, .1, .05, 0, 2.78, .78, 0x2c4a5a); box(1.7, .3, 1.35, 0, 2.42, .06, 0xd64933); box(.34, .8, .14, .5, 2.05, .78, 0xd64933);
    this.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 1.2, 2.2, 0); g.add(a); box(.6, 1.5, .7, s * .1, -.65, 0, W, a); box(.64, .4, .74, s * .1, -1.5, 0, B, a); return a; }); g.position.set(X, T, -this.home[1]); t.g.add(g);
    this.shots = [0, 1].map(() => { const o = { mark: t.mesh(0, f0, 1, .05, 1, T + .05, 0x2f8fd0, true), ball: ball(t, .9), live: false }; o.mark.userData.f = o.ball.userData.f = undefined; show(o.mark, false); show(o.ball, false); return o; });
    this.strip = t.mesh(0, f0 + LONG / 2, 2.4, .05, LONG, T + .04, 0x2f8fd0, true); this.big = ball(t, 2.3); this.mine = ball(t, .7); for (const m of [this.strip, this.big, this.mine]) show(m, false);
    // The snow pile where the player makes a snowball.
    this.pile = [t.mesh(0, f0 + 6, 2.4, .14, 2.4, T + .07, 0xffc247, true), t.mesh(.9, f0 + 6.9, .8, .7, .8, T + .35, 0xffffff), t.mesh(-.8, f0 + 7, .9, .5, .7, T + .25, 0xffffff), t.label('!', 0, f0 + 6.8, T + 2.5, { flat: false, size: 1.3, bg: '#ffc247' })]; this.open(false);
    this.ref = {}; t.solid(0, f0 + LONG - .4, 12, .6, T + 9, 9, this.ref); this.door = Array.from({ length: 12 }, (_, i) => t.mesh(i - 5.5, f0 + LONG - .4, 1, 1.8 + (i * 7 % 5) * .3, .9, T + .9, SNOW[i % 3]));
    t.moving.push(this); t.way(0, f0 + 2, T); t.way(0, f0 + 6, T, { yeti: this }); t.way(-3, f0 + LONG - 5); t.way(-3, f0 + LONG - 1); t.way(-1.5, f0 + LONG + 1);
  }
  open(on) { for (const m of this.pile) show(m, on); }
  shoot(o, x, f) { Object.assign(o, { live: true, u: 0, x: clamp(x, this.X - 5.4, this.X + 5.4), f: clamp(f, this.f0 + .5, this.f0 + 13) }); o.mark.position.set(o.x, this.T + .05, -o.f); show(o.mark, true); show(o.ball, true); }
  hit(p, say) {
    const t = this.t; if (t.safe > 0 || t.wet) return; t.world.burst(p.x, p.y + 1, p.z, PUFF, 14);
    // The first round is only for practice, so it doesn't count against the badge.
    if (this.round) { this.hits++; return t.crash(p, say); } t.safe = 1.2; p.stun = .5; play('bump'); t.onSay?.(`Splat! ${say.split('! ')[1]} This round is only practice.`);
  }
  move(dt, p) {
    const t = this.t, T = this.T, f = -p.z, [hx, hf] = this.home, throwing = this.mode === 'throw' || this.mode === 'aim'; this.up = Math.max(0, this.up - dt); const jolly = this.done || this.up > 0;
    this.g.position.set(this.at[0], T + (jolly ? Math.abs(Math.sin(t.clock * 9)) * .35 : 0), -this.at[1]); this.g.rotation.y = this.done ? -.7 : clamp((p.x - this.at[0]) * .06, -.4, .4); this.arms.forEach((a, i) => { const to = jolly ? -2.8 + Math.sin(t.clock * 12) * .3 : throwing && i === this.i % 2 ? -2.6 : Math.sin(t.clock * 2 + i) * .1; a.rotation.x += (to - a.rotation.x) * (1 - Math.exp(-dt * 12)); a.rotation.z = (i ? 1 : -1) * (jolly ? .35 : .12); });
    if (this.done) return; if (f > this.f0 + LONG + .5) return this.finish(); // Moss carried the player past him.
    if (!t.now.boss) return; const quick = t.hard ? 1.2 : 1;
    for (const o of this.shots) if (o.live) {
      o.u += dt / 1.4 * quick; const u = Math.min(1, o.u); o.mark.scale.x = o.mark.scale.z = .7 + u * 1.7; o.ball.position.set(hx + (o.x - hx) * u, T + 3.4 * (1 - u) + Math.sin(u * Math.PI) * 4 + .3, -(hf - 1 + (o.f - hf + 1) * u)); o.ball.rotation.x += dt * 6;
      if (o.u >= 1) { o.live = false; show(o.mark, false); show(o.ball, false); t.world.burst(o.x, T + .3, -o.f, PUFF, 8); play('thump'); if (Math.hypot(p.x - o.x, f - o.f) < 1.25 && p.y < T + 1.6) this.hit(p, 'Splat! Run off the blue marks.'); }
    }
    this.wait -= dt;
    if (this.mode === 'rest' && this.wait <= 0 && !this.shots.some(o => o.live)) {
      const k = (t.hard ? HARD : ROUNDS)[this.round][this.i]; if (!k) { this.mode = 'open'; this.open(true); play('check'); t.onYeti?.('open'); return; } this.i++;
      if (k === 'W') { this.mode = 'aim'; this.wait = 1.2 / quick; this.lane = clamp(p.x, this.X - 4.6, this.X + 4.6); this.strip.position.x = this.lane; show(this.strip, true); play('grunt'); }
      else { this.mode = 'throw'; this.wait = .35; this.kind = k; }
    } else if (this.mode === 'throw' && this.wait <= 0) { const x = p.x + p.vx * .3, y = f - p.vz * .3; this.shoot(this.shots[0], x, y); if (this.kind === 'D') this.shoot(this.shots[1], x + (x > this.X ? -3.8 : 3.8), y); play('jump'); this.mode = 'rest'; this.wait = .5; }
    else if (this.mode === 'aim' && this.wait <= 0) { this.mode = 'roll'; this.go = hf - 1.5; show(this.big, true); play('zip'); }
    else if (this.mode === 'roll') { this.go -= dt * 10 * quick; this.big.position.set(this.lane, T + 1.1, -this.go); this.big.rotation.x += dt * 8; if (Math.abs(p.x - this.lane) < 1.4 && Math.abs(f - this.go) < 1.2) this.hit(p, 'Splat! Run off the blue strip.'); if (this.go < this.f0 + .5) { show(this.big, false); show(this.strip, false); t.world.burst(this.lane, T + .5, -this.go, PUFF, 12); this.mode = 'rest'; this.wait = .5; } }
    else if (this.mode === 'open') { this.pile[0].scale.y = .16 + Math.abs(Math.sin(t.clock * 4)) * .1; if (Math.abs(p.x - this.X) < 1.4 && Math.abs(f - this.f0 - 6) < 1.4 && p.ground) { this.mode = 'busy'; t.onYeti?.('pile'); } }
    else if (this.mode === 'mine') { this.go += dt * 1.3; const u = Math.min(1, this.go), [x, y] = this.from; this.mine.position.set(x + (hx - x) * u, T + 1.2 + u * 1.6 + Math.sin(u * Math.PI) * 2.6, -(y + (hf - y) * u)); if (u < 1) return; show(this.mine, false); t.world.burst(hx, T + 3, -hf + 1, PUFF, 26); play('thump'); play('giggle'); this.up = 1.4; this.round++; this.i = 0; this.mode = 'rest'; this.wait = 1.9; if (this.round >= 3) { this.finish(); t.onYeti?.('done'); } }
  }
  // The player throws one back.
  toss(p) { this.open(false); this.mode = 'mine'; this.go = 0; this.from = [p.x, -p.z]; show(this.mine, true); play('jump'); }
  finish() { this.done = true; this.open(false); for (const o of this.shots) { o.live = false; show(o.mark, false); show(o.ball, false); } for (const m of [this.strip, this.big, this.mine]) show(m, false); this.at = [this.X + 4.4, this.f0 + LONG - 2.6]; this.t.drop(this.ref.box); for (const m of this.door) show(m, false); play('badge'); this.t.world.burst(this.X, this.T + 1.5, -(this.f0 + LONG - .4), PUFF, 30); }
}
// His snow house, with a roof that drips, and the ember in a puddle.
function den(t) {
  const f = t.f + 5, T = t.top; for (let y = 0; y < 5; y++) { const r = 2.4 - y * .42; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (Math.sin(a) < -.7 && y < 2) continue; t.mesh(3.2 + Math.cos(a) * r, f + 2 + Math.sin(a) * r, 1.05, .62, 1.05, T + .3 + y * .58, [0xffffff, 0xb9d9ea][(i + y) % 2]); } } t.mesh(3.2, f - .25, 1.5, 1.3, .5, T + .65, 0x2c4a5a);
  t.mesh(-2.2, f + 1, 2.6, .05, 2, T + .03, 0x5fb4dc); t.treasure = t.mesh(-2.2, f + 1, .6, .6, .6, T + .5, 0xff8d24, true); const drips = [0, 1, 2].map(i => t.mesh(2.2 + i * .8, f - .2, .1, .18, .1, T + 2, 0x7fc8ea, true)); t.moving.push({ move: () => drips.forEach((m, i) => { m.position.y = T + 2 - ((t.clock * .9 + i * .37) % 1) ** 2 * 1.9; }) });
  for (const [x, d] of [[-5, -1], [-4.6, 3.4], [5.2, -2]]) { for (const [s, y] of [[1.1, .5], [.8, 1.35], [.55, 1.95]]) t.mesh(x, f + d, s, s, s, T + y, 0xffffff); t.mesh(x, f + d - .35, .12, .12, .3, T + 1.95, 0xf0932e); t.mesh(x, f + d, .75, .16, .75, T + 1.68, pick([0x3f7fc4, 0x4fae4a, 0xf5c62e])); }
}

// Snow falls all around the player. In the blizzard it flies sideways.
export function snowfall(t) {
  const n = 220, m = new THREE.InstancedMesh(t.world.cube, t.glowMat(0xffffff), n), M = new THREE.Matrix4(), wrap = (v, s) => ((v % s) + s) % s; m.frustumCulled = false; t.g.add(m); let k = 0, fall = 0, last = 0;
  t.weather = p => { const dt = Math.min(.1, t.time - last); last = t.time; k += ((t.now.mist ? 1 : 0) - k) * dt; fall += dt * (2 + k * 4); const drift = fall * .35 * (1 + k * 2); for (let i = 0; i < n; i++) { const s = .06 + i % 4 * .022, x = p.x - 14 + wrap(i * 7.31 + drift - p.x, 28), z = p.z - 24 + wrap(i * 11.7 - p.z, 32), y = p.y - 2 + wrap(i * 3.7 - fall * (.7 + i % 3 * .2), 13); M.makeScale(s * (1 + k * 3), s, s).setPosition(x, y, z); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; };
}

// --- the Snowy Mountain, from start to finish --------------------------------------------------------
export function trek(t) {
  const h = t.hard, story = (event, goal) => { t.cp(goal, { event }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6, { quiet: true }); };
  Object.assign(t, { land: 'snow', level: 1, raftCols: FLOE });
  // Level 1: the foot of the mountain.
  t.path(4); t.cp('Walk to the Snowy Mountain', { event: 'snow' }); t.path(9, { to: 3 }); t.cp('Slide on the ice! Steer around the holes'); t.path(3, { quiet: true }); ice(t, h ? 5 : 3); t.path(9, { to: 0 });
  t.cp('Giant snowballs! Step to one side'); t.path(3, { quiet: true }); snowballs(t, 22, 3, h ? 3 : 2); t.path(4, { quiet: true }); t.gate('The snow gate', ['maths']); story('snote1', 'Read Ida\'s diary');
  t.cp('Jump on the sled!'); sled(t, h ? 'JRLJS' : 'JRJS', { drop: 6 }); t.path(9, { to: -2 });
  // Level 2: two ways up.
  t.level = 2; t.site('repair'); t.path(4);
  t.fork(SIGNS.snow, [
    { id: 'windy', tip: 'Wind and falling planks', short: 'Windy ridge', col: 0x3f7fa8, goal: 'Climb up to the ridge', build: () => { t.cp('Climb the rocks'); t.path(3); t.climb(3); t.path(3, { quiet: true }); t.cp('Hide behind a wall when the wind blows'); t.path(3, { quiet: true }); windy(t, h ? 4 : 3); t.path(4, { quiet: true }); t.cp('Run! The planks fall'); t.path(3); t.crumble(h ? [0, 1.2, 0, -1.2] : [0, 1, 0], .75); t.path(4); } },
    { id: 'icicle', land: 'ice', tip: 'Icicles and numbers', short: 'Ice cave', col: 0x5a6fb8, goal: 'Go into the ice cave', build: () => { t.cp('Icicles are falling! Keep off the blue marks'); icicles(t, 24, h ? 3 : 2); t.path(4, { quiet: true }); t.cp('Jump on the answers'); t.path(4); t.stones(h ? 6 : 4, partners(h ? 6 : 4, h ? 4 : 3), 1.8); t.path(4, { quiet: true }); t.cp('Slide on the ice! Steer around the holes'); t.path(3, { quiet: true }); ice(t, h ? 4 : 2); t.path(4); } }
  ]);
  mug(t);
  // Level 3: the blizzard.
  t.level = 3; t.gate('The blizzard gate', h ? ['maths', 'read'] : ['read']); story('snote2', 'Read the next page');
  { const from = t.cps.length; t.cp('Follow the red flags through the blizzard'); for (const x of [4, -3, 2]) { const f = t.f; t.path(12, { to: x }); for (const [s, d] of [[-1, 3], [1, 9]]) { const cx = t.cx; t.cx = t.rows.get(f + d)[0].cx; t.mesh(s * 2.6, f + d, .14, 2.4, .14, t.top + 1.2, 0x5a3c2a); t.mesh(s * 2.6 - s * .5, f + d, .9, .6, .08, t.top + 2.1, 0xff3b2f, true); t.cx = cx; } }
    t.cp('Keep hopping! The ice sinks'); t.path(3, { quiet: true }); sinkers(t, h ? [0, 1.1, 0, -1] : [0, 1, 0], FLOE); t.path(4, { quiet: true }); t.cp('Ride the floating ice'); t.path(3, { quiet: true }); t.rafts(2, .95); t.path(4, { to: 0 }); for (const c of t.cps.slice(from)) c.mist = true; }
  t.site('bridge'); t.path(4, { quiet: true }); t.cp('Ride the rising ice'); t.path(3, { quiet: true }); lift(t, 5, [0xbfe6f5, 0xa9dcf2], 0x7fd0f0); t.path(5, { quiet: true }); t.cp('Hold on to the ski rope!'); rope(t, 30, 10); mug(t);
  // Level 4: Tumble, the avalanche and the sled ride home.
  t.level = 4; t.gate('The top gate', h ? ['maths', 'maths'] : ['maths']); t.path(3, { quiet: true }); t.cp('Snowball fight! Run off the blue marks', { boss: true, event: 'fight', work: ['maths', 'maths'] }); t.yeti = new Yeti(t); t.path(4, { hw: 5, quiet: true });
  t.cp('Go and talk to the yeti', { event: 'yeti' }); den(t); t.path(12, { hw: 6, quiet: true }); mug(t);
  t.cp('RUN! It is an avalanche!', { chase: true, event: 'slide' }); t.path(9, { to: 3, quiet: true }); t.hurdles(h ? 2 : 1); t.path(6, { to: 0, quiet: true }); t.hops([[0], [1, .2], [-.4, .2]]); t.path(5, { quiet: true }); if (h) { t.hurdles(1); t.path(3, { quiet: true }); }
  t.cp('Jump on the sled!'); sled(t, h ? 'JRSLJRSJ' : 'JRLSJRJ', { drop: 12, wave: true }); t.summit = t.f; t.cp('You are nearly home!'); t.path(6, { quiet: true }); t.end = t.f - 1; t.path(34, { hw: 6, quiet: true }); noteStones(t);
}

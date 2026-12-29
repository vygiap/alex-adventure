// Chapter 2: the Crystal Caves. New obstacles, the mine cart and the order of the caves.
import * as THREE from '../vendor/three.module.min.js';
import { ASK, SIGNS } from './story.js';
import { state } from './save.js';
import { play } from './ui.js';
import { pick, shuffle, partners } from './chance.js';
import { create, levelOf } from './puzzles.js';
import { Moth } from './moth.js';

const GLOW = [0x5fe0ff, 0xc58bff], WOOD = [0xa8713f, 0x9a6538], LANES = [-2, 0, 2];

// Crystals that shine, flicker and fade. They light up one after the other, like a wave.
export function blink(t, spots, on = 3, off = 1) {
  if (t.hard) { on = 2.13; off = 1.27; } const long = t.hard ? 2 : 2.3; const f = t.gap(spots.length * 3 + 1);
  spots.forEach(([x, y = 0], i) => {
    const ff = f + 2 + i * 3, ref = { thin: true }, col = GLOW[i % 2], m = t.step(x, ff, 2.1, long, t.top + y, [col], ref), core = t.mesh(x, ff, 1.5, .1, 1.4, t.top + y + .02, 0xffffff, true), left = () => { const k = (((t.clock - i * .9) % (on + off)) + on + off) % (on + off); return k < on ? on - k : k - on - off; };
    m.material = t.glowMat(col); m.castShadow = false; let was = true;
    // More than zero: seconds until it fades. Less than zero: seconds until it is back.
    ref.left = left; ref.move = () => { const l = left(), up = l > 0; if (up !== was) { was = up; up ? t.lift(ref.box) : t.drop(ref.box); for (const o of [m, core]) o.visible = !(o.userData.off = !up); } if (up) { core.visible = l > .75 || Math.sin(t.clock * 34) > 0; m.scale.x = l < .75 ? 2.1 - Math.abs(Math.sin(t.clock * 17)) * .25 : 2.1; } };
    t.moving.push(ref); t.way(x, ff, t.top + y, { blink: ref }); if (i % 2) t.spark(x, ff, y + 1.1);
  });
}
// Mushrooms that throw the player into the air, up to a higher part of the cave.
export function bounce(t, n, rise = 1.5, { stem = 0xf0e2cc, caps = [0xe0528a, 0xd64933], dots = 0xfff4dc, up = 13.5, legs = false } = {}) {
  // Big enough that a running jump, or a bounce at full speed, doesn't fly right over the next one.
  const far = t.hard ? 4.2 : 4.4, wide = t.hard ? 2.5 : 3.4, side = t.hard ? .9 : .5, f = t.gap(Math.ceil(n * far + (t.hard ? .6 : .2))), T = t.top;
  for (let i = 0; i < n; i++) {
    const x = i % 2 ? side : -side, ff = f + (t.hard ? 2 : 2.2) + i * far, y = T + i * rise, ref = {}; if (stem !== null) t.mesh(x, ff, .8, 2.4 + i * rise, .8, y - 1.6 - i * rise / 2, stem);
    const cap = t.mesh(x, ff, wide, .6, wide, y - .3, pick(caps)), spots = [[-.7, .6], [.6, .7], [.1, -.5], [-.6, -.8], [.9, -.4]].map(([a, b]) => t.mesh(x + a * wide / 2.5, ff + b * wide / 2.5, .4, .06, .4, y + .01, dots)); t.solid(x, ff, wide, wide, y, .6, ref); let k = 0;
    ref.land = p => { p.vy = up; p.ground = null; p.air = 1; k = 1; play('bounce'); }; if (legs) for (const a of [-.8, -.3, .3, .8]) t.mesh(x + a, ff + (a > 0 ? .4 : -.4), .16, 1.5, .16, y - 1.3, dots, true);
    t.moving.push({ move: dt => { if (k <= 0) return; k = Math.max(0, k - dt * 2.5); const d = Math.sin(k * 9) * k * .22; cap.position.y = y - .3 - Math.max(0, d); for (const s of spots) s.position.y = y + .01 - Math.max(0, d); } });
    t.way(x, ff, y, { bounce: true }); t.spark(x, ff, i * rise + 3);
  }
  t.top = T + Math.round((n - 1) * rise + 2);
}

// Sums on a ride. The ride slows down while there is one to work out. A wrong answer rolls it back to a new sum.
export function sums(t, f, topics, label) {
  const X = t.cx, b = { f, lanes: [] }; t.cps.at(-1).work = topics.slice(0, 2);
  b.set = () => { const keep = t.cx; t.cx = X; for (const m of b.tags || []) { t.g.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } const q = b.q = create(pick(topics), levelOf(topics[0])), o = shuffle([0, 1, 2]); b.tags = o.map((n, i) => label(q.options[n], LANES[i])); b.lanes = o.map(n => n === 0); t.cx = keep; };
  b.set(); return b;
}
// After a wrong sum the ride creeps along for a moment, so that there is time to read why.
export const pace = (c, dt, top) => { c.slow = Math.max(0, (c.slow || 0) - dt); const max = c.slow ? 1.5 : c.bars.some(b => b.q && b.told && !b.past) ? 4 : top; c.v = c.v > max ? Math.max(max, c.v - dt * 10) : Math.min(max, c.v + dt * 5); };
export function back(c, b) { c.f = b.f - 36; c.v = 1; c.slow = 3; b.past = b.told = false; b.set(); }

// --- the mine cart ----------------------------------------------------------------------
// plan: one letter for each thing on the track. R: rocks with one free lane. L: a log to jump. S: a sum with three arches.
function cart(t, plan) {
  t.path(5, { quiet: true }); const X = t.X, T = t.top, f0 = t.f - .6, len = [...plan].reduce((n, k) => n + (k === 'S' ? 34 : 15), 16), a = t.f; t.path(len, { quiet: true, hw: 4 }); const f1 = t.f - 3, rails = [], c = { f0, f1, wx: X, T, x: 0, y: 0, vy: 0, v: 0, u: -1, f: f0, bars: [], bumps: 0 };
  for (const s of [-.55, .55]) rails.push([X + s, T + .16, (f0 + f1) / 2, .12, .16, f1 - f0, 0xaeb9c2]); for (let f = f0; f < f1; f += 1.4) rails.push([X, T + .06, f, 1.9, .1, .35, WOOD[0]]);
  for (let i = 0; i < rails.length; i += 14) t.boxes3(rails.slice(i, i + 14), i ? rails[i][2] : undefined, t.world.mat, false);
  const g = c.g = new THREE.Group(), part = (w, h, d, x, y, z, col) => { const m = new THREE.Mesh(t.world.cube, t.colMat(col)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
  part(1.4, .12, 1.7, 0, .34, 0, 0x5a4030); for (const s of [-1, 1]) { part(.12, .62, 1.7, s * .7, .66, 0, 0x8a5a33); part(1.4, .62, .12, 0, .66, s * .85, 0x9a6538); for (const z of [-.5, .5]) part(.14, .4, .4, s * .62, .2, z, 0x39444c); } g.position.set(X, T, -f0); t.g.add(g);
  let f = a + 16; for (const k of plan) {
    if (k === 'S') {
      // The sum shows at the top of the screen, and the right answer is one of three arches.
      const ff = f + 26; t.mesh(0, ff + .4, 6.6, .25, .3, T + 4, 0x7a5230);
      for (const x of LANES) for (const s of [-.95, .95]) t.mesh(x + s, ff + .4, .16, 4, .2, T + 2, 0x7a5230); c.bars.push(sums(t, ff, ['table', 'divide'], (text, x) => t.label(text, x, ff + .2, T + 3.1, { flat: false, size: 1.25, wide: 1.3, bg: '#ffc247' }))); f += 34;
    } else if (k === 'L') { t.mesh(0, f, 7, .6, .6, T + .4, 0xd9480f); for (const s of [-3.4, 3.4]) t.mesh(s, f, .3, 1.2, .3, T + .6, 0x7a5230); c.bars.push({ f, jump: true, lanes: [false, false, false] }); t.spark(0, f, 2); f += 15; }
    else { const free = pick([0, 1, 2]); LANES.forEach((x, i) => { if (i === free) return t.spark(x, f, 1.2); t.mesh(x, f, 1.5, 1.4, 1.2, T + .7, 0x6f7a86); t.mesh(x + .3, f - .3, 1, .8, .9, T + 1.6, 0x818c98); }); c.bars.push({ f, lanes: LANES.map((_, i) => i === free) }); f += 15; }
  }
  t.carts.push(c); t.way(0, f0, T, { cart: c }); t.path(3);
}
// The sum that is waiting for an answer on this ride.
export const asking = c => c.u < 0 ? null : c.bars.find(b => b.q && b.told && !b.past)?.q;
export function ride(t, c, dt, p) {
  if (c.u < 0) { if (c.done || Math.abs(-p.z - c.f0) > .8 || Math.abs(p.x - c.wx) > 5 || Math.abs(p.y - c.T) > 3) return false; Object.assign(c, { u: 0, x: 0, y: 0, vy: 0, v: 1, f: c.f0, bumps: 0 }); c.bars.forEach(b => b.past = b.told = false); play('zip'); }
  pace(c, dt, t.hard ? 9.5 : 8); c.f += c.v * dt; c.x = Math.max(-2.3, Math.min(2.3, c.x + t.stick().x * 7 * dt));
  p.want = Math.max(0, p.want - dt); if (p.want && !c.y) { p.want = 0; c.vy = 8.4; play('jump'); } c.y = Math.max(0, c.y + c.vy * dt); c.vy = c.y ? c.vy - 25 * dt : 0;
  for (const b of c.bars) {
    if (b.q && !b.told && c.f > b.f - 28) { b.told = true; t.onAsk?.(b.q); }
    if (b.past || c.f < b.f) continue; b.past = true; const lane = Math.max(0, Math.min(2, Math.round(c.x / 2) + 1)), ok = b.jump ? c.y > .45 : b.lanes[lane];
    if (b.q) t.onSum?.(b.q, ok); if (!ok) { c.bumps++; c.v = 3; t.crash(p, b.q ? `${b.q.why}. Here comes a new one.` : b.jump ? 'Bump! Jump over the logs.' : `Bump! Steer around the ${c.boat ? 'logs' : 'rocks'}.`); if (b.q) { back(c, b); break; } }
  }
  p.put(c.wx + c.x, c.T + c.y + .42, -c.f); p.turn = Math.PI; p.riding = p.inCart = true; c.g.position.set(p.x, c.T + c.y, p.z); c.g.rotation.z = -t.stick().x * .12;
  if (c.f >= c.f1) { c.u = -1; c.done = true; p.riding = p.inCart = false; p.put(c.wx + c.x * .5, c.T + 1, -(c.f1 + 1.6)); p.vz = -3; if (!c.bumps) t.onRide?.(c); } return true;
}

// --- the caves, from start to finish ---------------------------------------------------------
export function dig(t) {
  const h = t.hard, table = (n, k, size) => { t.cp('Jump on the answers'); t.path(4); t.stones(n, partners(n, k), size); t.path(3); };
  const note = (event, goal) => { t.cp(goal, { event }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6); };
  t.land = 'cave'; t.level = 1; t.path(4); t.cp('Follow the footprints into the cave', { event: 'cave' }); t.path(8, { to: 3 });
  t.cp('Jump on the crystals while they shine'); t.path(3); blink(t, [[0], [1, .2], [-.4, .3]]); t.path(9, { to: 0 });
  t.gate('The crystal gate', ['maths']); t.path(4); t.cp('Bounce on the mushrooms'); t.path(3); bounce(t, 2); t.path(8, { to: -3 });
  note('note1', 'Read the note on the rock'); t.cp('Get in the mine cart!'); cart(t, 'RLRS'); t.path(9, { to: 0 });
  // Level 2: two ways down.
  t.level = 2; t.site('repair'); t.path(5);
  t.fork(SIGNS.cave, [
    { id: 'river', tip: 'Crystals and numbers', short: 'River', col: 0x2f7fa8, goal: 'Follow the glowing river', build: () => { t.cp('Jump on the crystals while they shine'); t.path(3); blink(t, [[0], [1.2, .2], [-.3, .5], [1, .7], [0, .5]]); t.path(5); table(h ? 8 : 5, 5, 1.7); t.path(8, { to: t.cx - 3 }); t.cp('Bounce up the waterfall'); t.path(3); bounce(t, 3); t.path(4); } },
    { id: 'mine', tip: 'Carts and rolling logs', short: 'Old mine', col: 0x7a5230, goal: 'Go into the old mine', build: () => { t.cp('Jump over the rolling logs'); t.path(3); t.rollers(18, 2, 2, 3.8); t.path(4); t.cp('Get in the mine cart!'); cart(t, h ? 'LRSL' : 'LRS'); t.cp('Run! The planks fall'); t.path(3); t.gapStyle = { deep: true }; t.crumble([0, 1.2, 0, -1.2], .6); t.gapStyle = null; t.path(4); } }
  ]);
  t.gate('The deep gate', ['maths', 'read']);
  // Level 3: the dark rooms. Only the head torch and a few glowing things give light.
  t.level = 3; t.path(6); t.cp('It is so dark! Stay on the log', { dark: true, event: 'dark2' }); t.path(3); t.gapStyle = { deep: true }; t.beam(12, h ? .8 : 1.1, [3.6, 7.6], 1.8); t.gapStyle = null; t.path(9, { to: 3 });
  t.cp('Cross the dark lake', { dark: true }); t.path(3); t.hops([[1], [-1, .3], [.8, .5], [-.6, .2]]); t.path(4); note('note2', 'Read Wren\'s second note'); t.cps.at(-1).dark = true;
  t.path(4); t.site('bridge'); t.path(5, { to: 0 }); t.gate('The last door', [ASK.notes[0], 'maths']);
  // Level 4: the giant moth.
  t.level = 4; t.path(3); t.cp('Watch out for the giant moth!', { boss: true, event: 'moth' }); t.moth = new Moth(t); t.path(4, { hw: 5, quiet: true });
  t.cp('Go to the little light', { event: 'wren' }); t.wrenAt = [t.X + 1.9, t.f + 4, t.top]; t.path(10, { hw: 4, quiet: true });
  t.cp('Ride the cart back to camp!'); cart(t, h ? 'RLSRLS' : 'RLSR'); t.summit = t.f; t.path(6); t.end = t.f - 1; t.path(34, { hw: 6 });
  noteStones(t);
}
// A rock with a note on it, beside the path.
export function noteStones(t) {
  for (const [x, f, T] of t.notes) { t.cx = x - 400; t.mesh(0, f, 1.1, 1, 1, T + .5, 0x8a93a8); const m = t.label('✉', 0, f - .1, T + 1.35, { flat: false, size: .8 }); m.rotation.x = -.3; t.solid(0, f, 1.1, 1, T + 1, 1); }
  t.cx = 0;
}

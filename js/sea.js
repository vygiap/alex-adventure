// Chapter 7: the Deep Blue Bay. Waves, floating under water, giant clams, the shipwreck, sea currents, eels, Tangle the octopus and the whale ride home.
import * as THREE from '../vendor/three.module.min.js';
import { SIGNS } from './story.js';
import { play } from './ui.js';
import { pick, partners } from './chance.js';
import { noteStones, bounce } from './caves.js';
import { windy, mug } from './snow.js';
import { camp, flight } from './sky.js';
import { Octopus } from './octopus.js';

const SAND = [0xe2d3a0, 0xd8c892, 0xcdbc84], JELLY = [0xf79ad0, 0xc99bff], FOAM = [0xffffff, 0xbfe6f5], SEA = -.6, WOOD = [0xa8713f, 0x9a6538];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), show = (m, on) => { m.visible = on; m.userData.off = !on; }, here = (t, lane) => !lane || t.on === lane;

// Waves that roll up the beach. Jump over them! They only wash the player back.
function waves(t, len, n) {
  const f0 = t.path(len, { quiet: true }), X = t.X, T = t.top, lane = t.lane, L = len - 1;
  for (let i = 0; i < n; i++) {
    const m = t.mesh(0, f0 + len, 7, .7, .9, T + .3, 0x4cb0d0), top = t.mesh(0, f0 + len, 7, .22, .6, T + .72, 0xffffff), o = { roll: true, lane, f: 0 }; let cool = 0; m.userData.f = top.userData.f = f0 + len / 2;
    o.move = (dt, p) => {
      o.f = f0 + len - .6 - ((t.clock * 4 * (t.hard ? 1.25 : 1) + i * L / n) % L); const u = clamp(Math.min(o.f - f0, f0 + len - .6 - o.f) / 1.5, .05, 1), y = T + .35 * u; m.scale.y = .7 * u; m.position.set(X, y, -o.f); top.position.set(X, T + .72 * u + Math.sin(t.clock * 9 + i) * .04, -o.f + .1); cool -= dt;
      if (cool < 0 && here(t, lane) && Math.abs(-p.z - o.f) < .6 && Math.abs(p.x - X) < 3.5 && p.y < T + .6) { cool = 1; play('splash'); t.world.burst(p.x, p.y + .6, p.z, FOAM, 12); p.vz = 7; p.vy = 4; p.stun = .5; p.ground = null; t.onSay?.('Splash! Jump over the waves.'); }
    }; t.moving.push(o);
  } t.spark(0, f0 + len / 2, 1.8);
}
// Giant clams. An open one is a good place to stand. It shakes before it shuts, and then it throws off anybody who is still there.
function clams(t, spots) {
  const on = t.hard ? 2.7 : 3.4, off = 1.3, f = t.gap(spots.length * 3.4 + 1 | 0);
  spots.forEach((x, i) => {
    const ff = f + 2.1 + i * 3.4, T = t.top, X = t.X + x, col = [0x8f7fd0, 0x5fb0c8][i % 2], ref = { thin: true }, lane = t.lane; t.step(x, ff, 2.4, 2.2, T, [col], ref); t.mesh(x, ff, 2, .06, 1.8, T + .02, 0xffd0e0); const pearl = t.mesh(x, ff + .75, .4, .4, .4, T + .25, 0xffffff, true);
    const lid = new THREE.Group(); lid.position.set(X, T, -ff - 1.1); for (const [w, d, y] of [[2.4, 2.2, .15], [1.9, 1.7, .4], [1.3, 1.1, .62]]) { const m = new THREE.Mesh(t.world.cube, t.colMat(col)); m.scale.set(w, .32, d); m.position.set(0, y, 1.1); m.castShadow = true; lid.add(m); } t.add(lid, ff);
    // left: seconds until it shuts, or below zero until it opens again. The clams open one after the other, like a wave.
    let was = true, up = 1; const left = () => { const n = on + off, k = (((t.clock - i * 1.1) % n) + n) % n; return k < on ? on - k : k - n; }; ref.left = left;
    ref.land = p => { if (left() < 0) { p.vy = 6; p.ground = null; p.air = 1; play('bounce'); } };
    ref.move = (dt, p) => {
      const l = left(), open = l > 0; up += ((open ? 1 : 0) - up) * (1 - Math.exp(-dt * (open ? 6 : 22))); lid.rotation.x = -1.75 * up + (open && l < .9 ? Math.sin(t.clock * 40) * .09 : 0); pearl.material = t.glowMat(open && l < .9 ? 0xff3b1f : 0xffffff); if (open === was) return; was = open;
      ref.box.y1 = open ? T : T + .8; if (open || !here(t, lane) || t.wet) return; if (Math.abs(-p.z - ff) < 25) play('place');
      if (Math.abs(p.x - X) < 1.45 && Math.abs(-p.z - ff) < 1.35 && p.y < T + .75 && p.y > T - .6) { if (t.crash(p, 'Snap! Move on when the clam starts to shake.')) t.world.burst(p.x, p.y + 1, p.z, FOAM, 12); p.y = T + .82; p.vy = 6.5; p.ground = null; p.air = 1; }
    };
    t.moving.push(ref); t.way(x, ff, T, { clam: ref }); if (i % 2) t.spark(x, ff, 1.3);
  });
}
// Crates that slide from side to side on the deck. Jump over them, or run past. They only knock.
function crates(t, len, n) {
  const f0 = t.path(len, { quiet: true, hw: 3 }), X = t.X, T = t.top, lane = t.lane;
  for (let i = 0; i < n; i++) {
    const f = f0 + 4 + i * (len - 6) / Math.max(1, n - 1), m = t.mesh(0, f, 1.3, .85, 1.1, T + .43, WOOD[i % 2]), band = t.mesh(0, f, 1.34, .16, 1.14, T + .43, 0x5a4030), o = { roll: true, crate: true, lane, f }; let cool = 0;
    o.move = (dt, p) => { const s = t.clock * (t.hard ? 1.5 : 1.15) + i * 1.9, x = X + Math.sin(s) * 2.2; m.position.x = band.position.x = x; cool -= dt; if (cool < 0 && here(t, lane) && !p.stun && Math.abs(p.x - x) < .93 && Math.abs(-p.z - f) < .8 && p.y < T + .8 && p.y > T - .5) { cool = 1; play('bump'); p.knock(Math.sign(p.x - x) || 1); p.vz = 5; t.onSay?.('Bonk! Jump over the sliding crates.'); } };
    t.moving.push(o);
  } t.spark(0, f0 + len / 2, 1.8);
}
// Eels in holes beside the path. A red stripe shows where one will jump out.
function eels(t, len, n) {
  const f0 = t.path(len, { quiet: true, hw: 3 }), X = t.X, T = t.top, lane = t.lane, calm = t.hard ? 1.5 : 2.1, warn = 1, bite = .9, all = calm + warn + bite;
  for (let i = 0; i < n; i++) {
    const f = f0 + 4 + i * (len - 7) / Math.max(1, n - 1), s = i % 2 ? 1 : -1, o = { eel: true, f, left: () => { const k = (t.clock + i * 1.3) % all; return k < calm + warn ? calm + warn - k : k - all; } };
    for (const [w, h, x, d] of [[1.8, 2.6, 4, 2.6], [1.2, 1.6, 4.6, 3.4]]) t.mesh(s * x, f, w, h, d, T + h / 2, 0x5f7f8a); t.mesh(s * 3.08, f, .1, 1.3, 1.3, T + .75, 0x15262e, true); const eyes = [-.22, .22].map(d => t.mesh(s * 3, f + d, .1, .18, .18, T + .95, 0xffe14a, true));
    const mark = t.mesh(0, f, 6, .05, 1.5, T + .05, 0xff3b1f, true); show(mark, false); const g = new THREE.Group(), part = (w, h, d, x, y, z, c, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); g.add(m); return m; };
    for (let k = 0; k < 7; k++) part(.95, .62 - (k % 2) * .06, .62, 1.6 + k * .85, 0, 0, k % 2 ? 0x8fae3a : 0x7a9a30); part(1.2, .8, .82, .7, .05, 0, 0x9cbc44); part(.9, .16, .6, .3, -.12, 0, 0xffffff); for (const d of [-.42, .42]) part(.2, .22, .06, .6, .25, d, 0xffe14a, true); g.rotation.y = s > 0 ? 0 : Math.PI; g.position.set(X + s * 9, T + .75, -f); t.add(g, f); let out = 0, was = 9;
    o.move = (dt, p) => {
      const l = o.left(), near = Math.abs(-p.z - f) < 26; if (near && was > warn && l <= warn && l > 0) play('grunt'); if (near && was > 0 && l <= 0) play('flap'); was = l; show(mark, l > 0 && l < warn); for (const e of eyes) e.scale.y = l > 0 && l < warn ? .3 : .16;
      out += ((l < 0 && l < -.25 ? 1 : 0) - out) * (1 - Math.exp(-dt * (l < 0 ? 16 : 7))); g.position.x = X + s * (4 - out * 6.4); g.visible = near && out > .02; g.position.y = T + .75 + Math.sin(t.clock * 12) * .05;
      if (out > .4 && here(t, lane) && Math.abs(-p.z - f) < .68 && Math.abs(p.x - X) < 3.1 && p.y < T + 1.1) t.crash(p, 'Chomp! Wait until the eel is back in its hole.');
    };
    t.moving.push(o); t.way(0, f - 1.9, T, { eel: o }); t.way(0, f + 1.6); t.spark(i % 2 ? -1.4 : 1.4, f + 2, 1);
  }
}

// --- the whale -------------------------------------------------------------------------------
// It waits beside the end of the path, with its back level with the ground.
class Whale {
  constructor(t) {
    const g = this.g = new THREE.Group(), box = (w, h, d, x, y, z, c, par = g, glow) => { const m = new THREE.Mesh(t.world.cube, glow ? t.glowMat(c) : t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = !glow; par.add(m); return m; }, B = 0x3a6f9a, D = 0x2f5f88, W = 0xdfeef4;
    box(4.4, 2.6, 7, 0, -1.3, -1, B); box(3.6, 2.2, 2, 0, -1.4, -5.2, B); box(3.8, .9, 7.6, 0, -2.6, -1.6, W); for (const x of [-1.2, -.4, .4, 1.2]) box(.2, .1, 6.6, x, -3.08, -1.8, 0xb9d3de); box(3.4, 1.9, 2.4, 0, -1.25, 3.4, D); box(2.2, 1.3, 2.2, 0, -1.1, 5.4, D); for (const s of [-1, 1]) { box(.12, .4, .4, s * 1.84, -1.4, -5.2, 0x15191b); box(.13, .14, .14, s * 1.86, -1.3, -5.3, 0xffffff, g, true); } box(1, .16, .5, 0, .04, -3.4, D);
    this.tail = new THREE.Group(); this.tail.position.set(0, -1, 6.4); g.add(this.tail); box(1.2, .7, 1.8, 0, 0, .6, D, this.tail); for (const s of [-1, 1]) box(2.4, .3, 1.5, s * 1.3, 0, 1.9, B, this.tail);
    this.fins = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 2.1, -1.9, -2.2); g.add(w); box(2.8, .3, 1.4, s * 1.4, 0, 0, D, w); return w; }); t.g.add(g); this.t = t; t.moving.push(this);
  }
  wait(x, y, f) { this.g.position.set(x, y, -f); this.y = y; }
  swim(k, sp) { this.tail.rotation.x = Math.sin(k * sp) * .35; this.fins.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * Math.sin(k * sp * .5) * .3); }
  move() { const t = this.t; if (this.cart?.u >= 0) return; this.swim(t.clock, 2); if (!this.cart.done) this.g.position.y = this.y + Math.sin(t.clock * 1.4) * .06; }
  carry(c, s) {
    const g = this.g, y = c.at(c.f), slope = Math.atan2(c.at(c.f + 1.5) - c.at(c.f - 1.5), 3); this.swim(this.t.clock, 5); g.position.set(c.wx + c.x, y, -c.f); g.rotation.set(slope, 0, -s * .14); const wet = y < SEA;
    if (this.wet !== undefined && wet !== this.wet) { play('splash'); this.t.world.shake = .8; for (const d of [-3, 0, 3]) this.t.world.burst(c.wx + c.x + d, Math.max(y, SEA) + .5, -c.f - 2, FOAM, 18); } this.wet = wet; if (c.f >= c.f1 - .2) this.wait(c.wx - 8, SEA + .2, c.f1 - 4);
  }
}
// Pink jellyfish that float in the way of the whale.
function jelly(t, x, f, y) { t.mesh(x, f, 1.7, .8, 1.4, y + .5, 0xf0559a, true); t.mesh(x, f, 1.1, .4, 1, y + 1.05, 0xff8ac0, true); for (const a of [-.6, -.2, .2, .6]) t.mesh(x + a, f, .16, 1.3, .16, y - .4, 0xffb3d9, true); }

// --- the look of the place ---------------------------------------------------------------------
// The top of the water, the lighthouse that has lost its lamp, a helmet of air, and bubbles.
export function deep(t) {
  t.fire = {}; const X0 = 400, mat = new THREE.MeshBasicMaterial({ color: 0x7fd0e8, transparent: true, opacity: .42, depthWrite: false }), end = t.end + 34, sheets = []; for (let f = t.shore; f < end; f += 24) { const l = []; for (let a = -5; a < 6; a++) for (let b = 0; b < 3; b++) { const r = t.rows.get(Math.min(f + b * 8, t.end))[0]; if (f + b * 8 > t.beach && Math.abs(a) < 2) continue; l.push([X0 + r.cx + a * 10, SEA, f + b * 8 + 4, 10, .12, 8, (a + b) % 2 ? 0x9fdcee : 0x7fc8e2]); } const m = t.boxes3(l, f + 12, mat, false); if (m) sheets.push(m); }
  t.mark = new THREE.Group(); const near = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(t.world.cube, new THREE.MeshBasicMaterial({ color: c, fog: false })); m.scale.set(w, h, d); m.position.set(x, y, z); t.mark.add(m); return m; };
  for (const [w, h, y, c] of [[64, 8, 0, 0x4a5a6a], [44, 8, 6, 0x566878], [26, 6, 12, 0x64788a]]) near(w, h, 14, 0, y, 0, c); for (let i = 0; i < 6; i++) near(13 - i, 7, 9, 0, 18 + i * 7, 0, i % 2 ? 0xc24a3a : 0xe8eef0); near(12, 2, 10, 0, 57.5, 0, 0x39444c); near(7, 7, 7, 0, 62, 0, 0x202a30); near(10, 2.4, 9, 0, 66.6, 0, 0xc24a3a); t.g.add(t.mark); const parts = [...t.mark.children];
  const helmet = new THREE.Mesh(t.world.cube, new THREE.MeshBasicMaterial({ color: 0xcdf3ff, transparent: true, opacity: .26, depthWrite: false })); helmet.scale.set(.98, .9, .94); t.g.add(helmet); const shine = new THREE.Mesh(t.world.cube, t.glowMat(0xffffff)); shine.scale.set(.1, .3, .04); t.g.add(shine);
  const n = 70, bub = new THREE.InstancedMesh(t.world.cube, new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: .6 }), n), M = new THREE.Matrix4(); bub.frustumCulled = false; t.g.add(bub); let was;
  t.weather = p => {
    const wet = t.floaty(p), under = p.y < SEA - .4; if (was !== undefined && was !== under && !t.wet) { play('splash'); t.world.burst(p.x, SEA + .3, p.z, FOAM, 22); } was = under; t.under = under; document.body.classList.toggle('under', under); for (const m of parts) m.visible = !under;
    // A camera above the water looks straight down at a diver, as if the water was clear.
    mat.visible = !under || t.world.cam.position.y < SEA - .3;
    helmet.visible = shine.visible = wet && !t.wet; const c = p.crouch ? 1 : 1.42; helmet.position.set(p.x, p.y + c, p.z); shine.position.set(p.x + .3, p.y + c + .15, p.z + .48);
    bub.visible = under; if (under) { for (let i = 0; i < n; i++) { const own = i < 8, u = (t.time * (own ? .5 : .12 + i % 5 * .02) + i * .618) % 1, s = own ? .09 * (1 - u) + .03 : .08 + i % 4 * .04, y = own ? p.y + 1.8 + u * 3 : p.y - 3 + u * 13; M.makeScale(s, s, s).setPosition(p.x + (own ? .3 + Math.sin(u * 9 + i) * .15 : (i * 7.3 % 30) - 15 + Math.sin(t.time + i) * .4), Math.min(y, SEA - .2), p.z + (own ? 0 : 6 - i * 3.7 % 34)); bub.setMatrixAt(i, M); } bub.instanceMatrix.needsUpdate = true; }
  };
}

// --- the bay, from start to finish ----------------------------------------------------------------
export function dive(t) {
  const h = t.hard, q = { quiet: true }, story = (event, goal) => { t.cp(goal, { event }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6, q); };
  // In the sea every jump is slow and high, except in a pocket of air.
  t.air = []; t.floaty = p => p.y < SEA - 1.2 && !t.air.some(([a, b, l]) => -p.z > a && -p.z < b && here(t, l));
  // Level 1: along the beach and down into the water. A float goes 5 blocks far, so the platforms are long: small ones are easy to fly over.
  Object.assign(t, { land: 'beach', level: 1, top: 1 }); t.path(4, q); t.cp('Walk along the beach', { event: 'bay' }); t.path(14, { to: 2 }); t.cp('Hop over the rock pools'); t.path(3, q); t.hops(h ? [[0], [1, .2], [-.8, .3], [.6, .2]] : [[0], [1, .2], [-.4, .2]]); t.path(13, { to: 0 });
  t.cp('Jump over the waves'); t.path(3, q); waves(t, h ? 26 : 20, h ? 3 : 2); t.path(3, q); story('bn1', 'Read the message in the bottle'); t.gate('The beach gate', ['maths']); t.shore = t.f + 1; t.cp('Walk down into the sea', { event: 'dive' }); t.path(4, q); t.land = 'sea'; t.path(28, { climb: -14, quiet: true });
  t.gapStyle = { deep: true }; t.path(4, q); t.cp('Float over the deep holes'); t.path(3, q); { const f = t.gap(h ? 13 : 11); (h ? [1, -1, .6] : [.6, -.6]).forEach((x, i) => { const ff = f + (h ? 2.2 + i * 4.2 : 2.9 + i * 4.8); t.step(x, ff, h ? 2.6 : 3.2, h ? 2.3 : 3.8, t.top, SAND); t.way(x, ff); t.spark(x, ff, 1.2); }); } t.path(4, q);
  // Level 2: two ways across.
  t.level = 2; t.site('repair'); t.path(4, q);
  t.fork(SIGNS.sea, [
    { id: 'coral', tip: 'Jellyfish and giant clams', short: 'Coral garden', col: 0xd9527a, goal: 'Go into the coral garden', build: () => { t.cp('Bounce on the jellyfish'); t.path(3, q); bounce(t, h ? 3 : 2, 1, { stem: null, caps: JELLY, dots: 0xffd0ea, up: 10, legs: true }); t.path(6, q); t.cp('Cross while the clams are open'); t.path(3, q); clams(t, h ? [0, 1, -.4, .8, 0] : [0, 1, -.3]); t.path(4, q); } },
    { id: 'wreck', tip: 'Dark rooms and numbers', short: 'Shipwreck', col: 0x7a5230, goal: 'Find the way into the ship', build: () => {
      const f = t.f - 1, land = t.land; t.land = 'ship'; t.gapStyle = null; t.path(4, q); t.cp('It is dark! Jump over the crates', { dark: true }); t.path(3, q); crates(t, h ? 19 : 14, h ? 4 : 3); t.path(3, q); t.cp('Jump on the answers'); t.path(4, q); t.stones(h ? 8 : 4, partners(h ? 8 : 4, h ? 4 : 3), 1.8); t.path(4, q);
      if (h) { t.cp('It is dark! Jump over the crates', { dark: true }); t.path(2, q); crates(t, 14, 3); t.path(3, q); } t.air.push([f, t.f + .5, 'wreck']); t.land = land; t.gapStyle = { deep: true }; t.path(3, q); } }
  ]);
  // A big bubble of air, with a tent and a fire inside.
  { const f = t.f, T = t.top; camp(t); t.air.push([f - .5, t.f]); const m = new THREE.Mesh(new THREE.SphereGeometry(8.5, 12, 8), new THREE.MeshBasicMaterial({ color: 0xcdf3ff, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide })); m.position.set(t.X, T, -f - 5.5); t.add(m, f + 5); }
  // Level 3: the seaweed forest.
  t.level = 3; t.land = 'kelp'; t.gate('The seaweed gate', h ? ['read', 'maths'] : ['read']); t.cp('Hide from the current behind the rocks'); t.path(3, q); windy(t, h ? 3 : 2, { floor: SAND, wall: [0x5f7f8a, 0x7aa06a], streak: 0x9fe8ff, sound: 'current' }); t.gapStyle = { deep: true }; t.path(4, q); story('bn2', 'Read the next message');
  t.cp('Eels! Keep off the red stripes'); eels(t, h ? 22 : 16, h ? 4 : 3); t.path(4, q); t.site('bridge'); t.path(5, q); mug(t, 0, true);
  // Level 4: Tangle the octopus, and the way home.
  t.level = 4; t.land = 'sea'; t.gate('The octopus gate', h ? ['maths', 'maths'] : ['maths']); t.path(3, q); t.cp('Run around a post!', { boss: true, camp: true, event: 'octo', view: .5, far: 17, up: .6 }); t.octo = new Octopus(t, t.stage);
  t.cp('Talk to Tangle', { event: 'tangle' }); t.path(5, { hw: 6, quiet: true }); t.cp('Climb on the whale!', { far: 15 }); const w = new Whale(t), up = t.top, from = t.f; flight(t, h ? 'RSRCSRS' : 'CRSRS', { rise: -up, giant: w, whale: true, lift: 2.4, leap: 6, storm: jelly, say: 'Bump! Steer around the jellyfish.' }); const c = w.cart = t.carts.at(-1); w.wait(c.wx, up, c.f0 + 6.6);
  // The bottom of the sea rises up to the beach, below the whale.
  for (const [f, rows] of t.rows) if (f > from + 4 && rows[0].fly) rows[0].top = Math.round(Math.min(0, c.ground(f) + 1) * 2) / 2; t.beach = c.f1 - 1;
  t.land = 'edge'; t.gapStyle = null; t.summit = t.f; t.cp('You are nearly home!'); t.path(6, q); t.end = t.f - 1; t.path(34, { hw: 6, quiet: true }); noteStones(t);
}

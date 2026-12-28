// Chapter 8: the Whispering Desert. Sand hills, thorn bushes, quicksand, a buried temple, a valley where something listens, Rumble the sand worm and the ride home.
import * as THREE from '../vendor/three.module.min.js';
import { SIGNS } from './story.js';
import { play } from './ui.js';
import { pick, partners } from './chance.js';
import { noteStones, bounce } from './caves.js';
import { mug } from './snow.js';
import { camp, flight } from './sky.js';
import { Worm, Listen, tint } from './worm.js';

const ROCK = [0xa8714a, 0xb57c52, 0x9c6844], WET = [0xc2965a, 0xb98c50, 0xcaa066], DUST = [0xe8c98a, 0xd9b472, 0xfff0c8], BRICK = [0xc9a26a, 0xbd955e];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), show = (m, on) => { m.visible = on; m.userData.off = !on; }, here = (t, lane) => !lane || t.on === lane;

// A steep hill of sand. The player slides down, and steers around the rocks. They only knock.
function slide(t, len, drop, rocks) {
  t.land = 'slide'; const f0 = t.path(len, { climb: -drop, quiet: true }), X = t.X, lane = t.lane, topAt = f => t.rows.get(clamp(Math.floor(f), f0, f0 + len - 1)).find(r => r.lane === lane).top, list = []; t.land = 'dune'; let cool = 0, dust = 0;
  t.ways = t.ways.filter(w => w.f < f0 || w.f > f0 + len || w.lane !== lane);
  rocks.forEach((x, i) => { const f = f0 + 6 + i * (len - 9) / Math.max(1, rocks.length - 1), T = topAt(f); for (const [w, h, d, y] of [[1.7, .9, 1.5, .35], [1.1, .7, 1, 1]]) t.mesh(x, f, w, h, d, T + y, pick(ROCK)); list.push([X + x, f, T]); const s = x > .3 ? -1.7 : x < -.3 ? 1.7 : i % 2 ? 2 : -2; t.way(s, f, T); const keep = t.top; t.top = T; t.spark(s, f, 1); t.top = keep; });
  t.moving.push({ move: (dt, p) => {
    const f = -p.z; cool -= dt; if (t.wet || !here(t, lane) || f < f0 + .5 || f > f0 + len - .5 || p.y > topAt(f) + 2.5) return; if (!p.stun) { p.z -= 4.2 * dt; if ((dust -= dt) < 0 && p.ground) { dust = .09; t.world.burst(p.x, p.y + .1, p.z + .4, DUST, 2); } }
    if (cool < 0 && list.some(([x, q, T]) => Math.abs(p.x - x) < 1.1 && Math.abs(f - q) < .9 && p.y < T + 1.1)) { cool = 1; play('bump'); const [x] = list.find(([, q]) => Math.abs(f - q) < .9); p.knock(Math.sign(p.x - x) || 1); t.onSay?.('Bonk! Steer around the rocks.'); }
  } });
}
// Rows of thorn bushes that bounce along in the wind. Jump over them!
function bushes(t, f0, len, n, w = 3) {
  const X = t.X, T = t.top, lane = t.lane, L = len - 1, xs = w > 3 ? [-4.4, -2.2, 0, 2.2, 4.4] : [-2, 0, 2];
  for (let i = 0; i < n; i++) {
    const row = xs.map((x, k) => { const g = new THREE.Group(); for (const [a, b, c] of [[1.15, .5, .5], [.5, 1.15, .5], [.5, .5, 1.15], [.82, .82, .82]]) { const m = new THREE.Mesh(t.world.cube, t.colMat(k % 2 ? 0x8f7a3f : 0x7d6a34)); m.scale.set(a, b, c); m.castShadow = true; g.add(m); } for (const [a, b, c] of [[.6, .3, .1], [-.6, -.2, .2], [.1, .6, -.3], [-.2, -.6, .1], [.2, .1, .6]]) { const m = new THREE.Mesh(t.world.cube, t.colMat(0xc9b06a)); m.scale.setScalar(.2); m.position.set(a, b, c); g.add(m); } t.add(g, f0 + len / 2); return { g, x, k }; }), o = { roll: true, lane, f: 0 }; let cool = 0;
    o.move = (dt, p) => {
      o.f = f0 + len - .6 - ((t.clock * 3.8 * (t.hard ? 1.25 : 1) + i * L / n) % L); const u = clamp(Math.min(o.f - f0, f0 + len - .6 - o.f) / 1.2, .05, 1); for (const { g, x, k } of row) { g.scale.setScalar(u); g.position.set(X + x, T + .55 * u + Math.abs(Math.sin(t.clock * 5 + k)) * .16, -o.f); g.rotation.x = t.clock * 6 + k; } cool -= dt;
      if (cool < 0 && here(t, lane) && !t.wet && Math.abs(-p.z - o.f) < .62 && Math.abs(p.x - X) < w && p.y < T + .75 && p.y > T - 1.2) { cool = 1; play('bump'); p.vz = 6; p.vy = 4; p.stun = .5; p.ground = null; t.onSay?.('Ouch! Jump over the thorn bushes.'); }
    }; t.moving.push(o);
  }
}
// Soft sand. ref.sunk: how deep the player is. It pulls down anybody who stops, and lets go of anybody who keeps moving.
function soft(t, ref, rate) {
  const lane = t.lane, ring = t.mesh(0, 0, 1.5, .04, 1.5, 0, 0x8a6434, true); ring.userData.f = undefined; show(ring, false); Object.assign(ref, { sunk: 0, soft: true }); let told = 0, on0 = false;
  ref.pull = (dt, p, top) => {
    const on = !t.wet && (p.ground?.ref === ref || on0 && !p.ground && p.vy <= 0 && p.y < ref.box.y1 + .1); on0 = on; // The sand can sink a little faster than he falls, for one moment.
    told -= dt; if (t.wet) ref.sunk = 0; else ref.sunk = clamp(ref.sunk + (on && Math.hypot(p.vx, p.vz) < 2.2 ? rate : -.55) * dt, 0, 2); ref.box.y1 = top - ref.sunk; show(ring, on && ref.sunk > .06); if (ring.visible) { ring.position.set(p.x, top + .03, p.z); ring.scale.x = ring.scale.z = 1.1 + ref.sunk; ring.rotation.y = t.clock; }
    if (!on || !here(t, lane)) return; if (ref.sunk > .3 && told < 0) { told = 5; play('hush'); t.onSay?.('Keep moving! The sand is pulling you down.'); }
    if (ref.sunk > 1.15) { ref.sunk = 0; if (t.onFall?.()) t.wet = 1.1; else t.splash(p); }
  };
}
function quicksand(t, len, { n = 0, rocks = [] } = {}) {
  const f0 = t.gap(len, { sand: 'pit' }), T = t.top, ref = {}, l = []; for (let i = 0; i < len; i++) for (let x = -6; x < 7; x++) l.push([t.X + x, T + Math.sin(i * .9 + x * .7) * .03, f0 + i + .5, 1.02, 3, 1.02, pick(WET)]); for (let i = 0; i < l.length; i += 130) t.boxes3(l.slice(i, i + 130), l[i][2] + 4);
  t.solid(0, f0 + len / 2, 13, len, T, 3, ref); for (const s of [-1, 1]) t.solid(s * 7, f0 + len / 2, 1, len, T + 8, 11); soft(t, ref, t.hard ? .62 : .46); ref.move = (dt, p) => { if (Math.abs(-p.z - f0 - len / 2) < len) ref.pull(dt, p, T); }; t.moving.push(ref);
  // Flat rocks are a safe place to stand.
  for (const [x, f] of rocks) { t.step(x, f0 + f, 1.9, 1.7, T + .3, ROCK); t.spark(x, f0 + f, 1.3); } for (let f = 2.5; f < len; f += 3) t.way(0, f0 + f, T); if (n) bushes(t, f0, len, n, 6);
}
// A room in the temple. Sand pours in and lifts the player up to a high door, but only somebody who keeps moving stays on top.
function fill(t, high = 3) {
  const len = 8, f0 = t.gap(len, { hw: 3, sand: 'pit' }), T = t.top, X = t.X, lane = t.lane, ref = { level: 0 }, block = t.mesh(0, f0 + len / 2, 6, 6, len, T - 3, WET[0]), run = [[-2.5, 1], [2.5, 1], [-2.5, 7], [2.5, 7]].map(([x, f]) => t.mesh(x, f0 + f, .5, 7, .5, T + 5, 0xe8c98a)); t.solid(0, f0 + len / 2, 6, len, T, 6, ref); for (const s of [-1, 1]) t.solid(s * 3.5, f0 + len / 2, 1, len, T + 12, 14);
  for (let i = 1; i <= high; i++) t.label(i === high ? '▲' : '•', 0, f0 + len - .06, T + i - .5, { flat: false, size: .7, bg: '#ffc247' }); soft(t, ref, .42); let said = false;
  ref.move = (dt, p) => {
    const f = -p.z, near = Math.abs(f - f0 - 4) < 40, inside = here(t, lane) && f > f0 + .3 && f < f0 + len && !t.wet; if (!near) return; if (t.wet || f < f0 - .2 && here(t, lane)) ref.level = Math.max(0, ref.level - dt * 3); else if (inside && ref.level < high) { if (!ref.level && !said) { said = true; play('pour'); } ref.level = Math.min(high, ref.level + dt * (t.hard ? .5 : .42)); if (Math.floor(t.clock * 2) !== ref.beat) { ref.beat = Math.floor(t.clock * 2); if (!(ref.beat % 5)) play('pour'); } } if (!ref.level) said = false;
    const top = T + ref.level; block.position.y = top - 3; ref.pull(dt, p, top); const on = ref.level > 0 && ref.level < high; run.forEach((m, i) => { show(m, on); m.position.y = top + 3.4 + Math.sin(t.clock * 20 + i) * .06; m.scale.x = m.scale.z = .42 + Math.sin(t.clock * 14 + i * 2) * .1; });
  };
  t.moving.push(ref); t.way(0, f0 + 4, T, { fill: ref, high }); t.top = T + high; for (const x of [-1.6, 1.6]) t.spark(x, f0 + 5, 1);
}
// Stone walls that slam shut. They shake before they close.
function shutters(t, len, n) {
  const f0 = t.path(len, { quiet: true, hw: 3 }), X = t.X, T = t.top, lane = t.lane, open = t.hard ? 2 : 2.7, warn = .8, shut = .9, all = open + warn + shut;
  for (let i = 0; i < n; i++) {
    const f = f0 + 4 + i * (len - 7) / Math.max(1, n - 1), o = { f, left: () => { const k = (t.clock + i * 1.4) % all; return k < open + warn ? open + warn - k : k - all; } }, parts = [-1, 1].map(s => { const g = new THREE.Group(); for (const [w, h, d, x, y, c] of [[3, 3, 1.5, 0, 1.5, BRICK[0]], [.3, 3.1, 1.6, -s * 1.4, 1.5, 0x9c7a48], [3.06, .4, 1.56, 0, 2.1, 0x2f8a9a], [.5, .5, 1.6, -s * .6, 1.1, 0xd64933]]) { const m = new THREE.Mesh(t.world.cube, t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, 0); m.castShadow = true; g.add(m); } g.position.set(X + s * 4.6, T, -f); t.add(g, f); return g; }), mark = t.mesh(0, f, 6, .05, 1.5, T + .05, 0xff3b1f, true); show(mark, false); let k = 0, was = 1;
    o.move = (dt, p) => { const l = o.left(), near = Math.abs(-p.z - f) < 24; show(mark, l < warn); k += ((l < 0 ? 1 : 0) - k) * (1 - Math.exp(-dt * (l < 0 ? 26 : 5))); parts.forEach((g, j) => { g.position.x = X + (j ? 1 : -1) * (4.6 - k * 3.1) + (l > 0 && l < warn ? Math.sin(t.clock * 45) * .05 : 0); }); if (near && was > 0 && l <= 0) { play('thump'); t.world.shake = Math.max(t.world.shake || 0, .25); } was = l; if (l < 0 && l > -shut + .05 && here(t, lane) && Math.abs(-p.z - f) < 1 && p.y < T + 3) { if (t.crash(p, 'Squash! Wait until the walls open.')) { p.vz = 6; p.vy = 4; p.stun = .5; p.ground = null; } } };
    t.moving.push(o); t.way(0, f - 2.1, T, { eel: o }); t.way(0, f + 1.9); t.spark(i % 2 ? -1.2 : 1.2, f + 2, 1);
  }
}
// The quiet valley. Run while the wind is loud, and stand still when it drops, because something is listening.
function valley(t, len) {
  const f0 = t.path(len, { quiet: true, hw: 3 }), X = t.X, T = t.top, ear = new Listen(...(t.hard ? [2.4, .8, 2.2] : [3, 1.1, 2])), paint = tint(t, f0, 6, len); let on = false; t.ways = t.ways.filter(w => w.f < f0 || w.f > f0 + len);
  for (let i = 0, f = f0 + 5; f < f0 + len - 3; i++, f += 6) { const s = i % 2 ? 1 : -1; for (const [w, h, d, y] of [[2.6, 1.5, 1.8, .75], [2, 1, 1.3, 2]]) t.mesh(s * 1.7, f, w, h, d, T + y, pick(ROCK)); t.solid(s * 1.7, f, 2.6, 1.8, T + 9, 9); t.way(-s * 1.6, f, T); t.way(-s * 1.4, f + 2.4, T); t.spark(-s * 1.6, f + 3, 1); }
  t.moving.push({ move: (dt, p) => {
    const f = -p.z, was = on, w = t.worm; on = f > f0 + .5 && f < f0 + len - .3 && !t.wet; if (on !== was) { t.ears = on ? ear : null; ear.k = -.6; ear.state = 'loud'; if (on) play('gale'); else { paint(null); t.hear?.(null); w.follow = null; } } if (!on) return;
    const heard = ear.step(dt, p); paint(ear.state); t.hear?.(ear.state); w.follow = T; if (!w.out) w.go([X + Math.sin(t.clock * 1.3) * 2.2, Math.max(f0, f - 3.4 + Math.sin(t.clock) * .8)], dt * 6); if (heard && t.crash(p, 'It heard you! Stand still when it is quiet.')) w.visit(p, T);
  } });
}

// --- the look of the place ---------------------------------------------------------------------
// The town with the bell tower, far away, big sand hills on both sides, and sand in the wind.
export function dunes(t) {
  t.fire = {}; t.mark = new THREE.Group(); const near = (w, h, d, x, y, z, c, glow) => { const m = new THREE.Mesh(t.world.cube, new THREE.MeshBasicMaterial({ color: c, fog: false })); m.scale.set(w, h, d); m.position.set(x, y, z); t.mark.add(m); };
  for (const [w, h, y, c] of [[120, 60, -29, 0xd9a860], [84, 7, 3, 0xe0b26c], [50, 5, 8, 0xe6bb78]]) near(w, h, 14, 0, y, 0, c); for (const [x, w, h, c] of [[-20, 9, 9, 0xc98f58], [-9, 8, 13, 0xd29c64], [17, 10, 10, 0xc98f58], [26, 7, 7, 0xd29c64]]) { near(w, h, 8, x, 10 + h / 2, 2, c); near(1.6, 2.6, .5, x, 12, 6.2, 0x7a4a34); } near(8, 34, 8, 4, 27, 0, 0xd8a56c); near(10, 2, 10, 4, 38, 0, 0xb87c4c); for (const x of [-3.4, 3.4]) near(1.8, 9, 8, 4 + x, 48, 0, 0xd8a56c); near(4, 4.6, 4, 4, 47, 0, 0xffc247); near(5, 1.2, 5, 4, 44.4, 0, 0xffc247); near(11, 2.4, 10, 4, 53, 0, 0xb87c4c); near(7, 4, 7, 4, 56, 0, 0x2f8a9a); near(3.4, 3, 3.4, 4, 59, 0, 0x2f8a9a); near(22, 22, 1, -52, 74, -10, 0xfff3c0); near(14, 28, 1, -52, 74, -10.2, 0xfff3c0); near(28, 14, 1, -52, 74, -10.2, 0xfff3c0); t.g.add(t.mark);
  const mat = new THREE.MeshLambertMaterial({ map: t.world.mat.map }); for (let f = 20; f < t.summit + 130; f += 38) for (const s of [-1, 1]) { const rs = [-20, 0, 20].flatMap(a => t.rows.get(clamp(f + a, 0, t.end))), r = rs[0], n = 5 + f % 3, l = [], x = t.X - t.cx + (s < 0 ? Math.min(...rs.map(r => r.cx)) : Math.max(...rs.map(r => r.cx))) + s * (52 + f % 11); for (let y = 0; y < n; y++) { const w = (n - y) * 9; l.push([x, r.top - 3 + (y + 1) * 3, f, w, 3.2, w * .9, [0xdcb06a, 0xe3b874, 0xd4a660][y % 3]]); } const m = t.boxes3(l, f, mat, false); m.receiveShadow = false; }
  const n = 70, grit = new THREE.InstancedMesh(t.world.cube, new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: .6 }), n), M = new THREE.Matrix4(); grit.frustumCulled = false; t.g.add(grit); let force = .5, go = 0, last = 0;
  t.weather = p => { const dt = Math.min(.05, Math.max(0, t.time - last)), ear = t.blow; last = t.time; force += ((ear === 'quiet' ? 0 : ear === 'soon' ? .25 : ear === 'loud' ? 1 : .4) - force) * (1 - Math.exp(-dt * 5)); go += dt * force; for (let i = 0; i < n; i++) { const u = (go * (.5 + i % 4 * .12) + i * .618) % 1, w = .12 + force * 1.1; if (force < .06) M.makeScale(0, 0, 0); else M.makeScale(w, .05, .05).setPosition(p.x - 13 + u * 26, p.y + .3 + (i * .37) % 4.2 + Math.sin(u * 9 + i) * .2, p.z + 5 - (i * 1.73) % 22); grit.setMatrixAt(i, M); } grit.instanceMatrix.needsUpdate = true; };
}

// --- the desert, from start to finish ----------------------------------------------------------------
export function sands(t) {
  const h = t.hard, q = { quiet: true }, dry = { deep: true, sand: 'dry' }, story = (event, goal) => { t.cp(goal, { event }); t.notes.push([t.X + 1.7, t.f + 3, t.top]); t.path(6, q); };
  // Level 1: over the sand hills.
  Object.assign(t, { land: 'dune', level: 1, top: 2, gapStyle: dry }); t.path(4, q); t.cp('Walk into the desert', { event: 'desert' }); t.path(13, { to: 2 }); t.path(10, { climb: 5, quiet: true }); t.cp('Slide down! Steer around the rocks'); t.path(3, q); slide(t, h ? 30 : 24, 6, h ? [0, 1.4, -1.2, .4, -1.4] : [0, 1.4, -1.4]); t.path(4, q);
  t.path(13, { to: 0 }); t.cp('Jump over the thorn bushes'); t.path(3, q); { const n = h ? 26 : 20, f = t.path(n, q); bushes(t, f, n, h ? 3 : 2); t.spark(0, f + n / 2, 1.8); } t.path(3, q); story('dn1', 'Read Zara\'s first note'); t.gate('The desert gate', ['maths']); t.path(14, { to: -2 }); t.path(8, { climb: 4, quiet: true }); t.cp('Slide down! Steer around the rocks'); t.path(3, q); slide(t, h ? 26 : 20, 5, h ? [-1.2, 1, -.4, 1.5] : [-1, 1.2]); t.path(4, q);
  // Level 2: two ways across.
  t.level = 2; t.site('repair'); t.path(4, q);
  t.fork(SIGNS.desert, [
    { id: 'quick', tip: 'Soft sand and big drums', short: 'Quicksand flats', col: 0xc9803a, goal: 'Go out on the flats', build: () => { t.cp('Keep moving! The sand sinks'); t.path(3, q); quicksand(t, h ? 20 : 15, { rocks: [[2.5, 7.5]], n: h ? 1 : 0 }); t.path(4, q); t.cp('Bounce on the big drums'); t.path(3, q); bounce(t, h ? 3 : 2, 1.2, { stem: 0x7a5230, caps: [0xd64933, 0x2f8a9a], dots: 0xfff4dc }); t.path(6, q); t.cp('Keep moving! Jump over the bushes'); t.path(3, q); quicksand(t, h ? 24 : 18, { rocks: [[-3, 9]], n: h ? 3 : 2 }); t.path(4, q); } },
    { id: 'temple', tip: 'Moving walls and numbers', short: 'Buried temple', col: 0x2f8a9a, goal: 'Find the way into the temple', build: () => {
      const land = t.land; t.land = 'tomb'; t.path(4, q); t.cp('Wait until the walls open'); t.path(3, q); shutters(t, h ? 22 : 15, h ? 4 : 3); t.path(3, q); t.cp('Jump on the answers'); t.path(4, q); t.stones(h ? 4 : 3, partners(h ? 4 : 3, h ? 4 : 3), 1.8); t.path(4, q); t.cp('Keep moving! The sand will lift you up'); t.path(3, q); fill(t); t.path(4, q); if (h) { t.cp('Wait until the walls open'); t.path(2, q); shutters(t, 14, 3); t.path(3, q); } t.land = land; t.path(3, q); } }
  ]);
  t.land = 'oasis'; { const f = t.f; camp(t); const T = t.top; t.mesh(2.9, f + 9, 3.4, .1, 3, T + .04, 0x4cb8d8, true); for (const [x, z, w, d] of [[2.9, 7.3, 4.2, .5], [2.9, 10.7, 4.2, .5], [1, 9, .5, 3.6], [4.8, 9, .5, 3.6]]) t.mesh(x, f + z, w, .24, d, T + .1, 0xc3a27a); }
  // Level 3: the quiet valley.
  t.level = 3; t.land = 'dune'; t.gate('The quiet gate', h ? ['read', 'maths'] : ['read']); t.path(12, { to: 2 }); t.cp('Run when the wind is loud. Stop when it is quiet', { event: 'valley' }); t.path(3, q); valley(t, h ? 46 : 36); t.path(4, q); story('dn2', 'Read Zara\'s next note'); t.site('bridge'); t.path(5, { to: 0, quiet: true }); t.path(4, q); mug(t, 0, 'water');
  // Level 4: Rumble the sand worm, and the way home.
  t.level = 4; t.gate('The worm\'s gate', h ? ['maths', 'maths'] : ['maths']); t.path(3, q); t.cp('Ring the bell. Then run!', { boss: true, camp: true, event: 'worm', view: .5, far: 17, up: .6 }); t.worm = new Worm(t, t.stage);
  t.cp('Talk to Rumble', { event: 'rumble', far: 14 }); t.path(5, { hw: 6, quiet: true }); t.cp('Climb on Rumble\'s back!', { far: 15 }); const up = t.top, from = t.f; flight(t, h ? 'RSRCSRS' : 'CRSRS', { rise: -up, giant: t.worm, whale: true, lift: 1.7, leap: 4, wave: 1.1, storm: pillar, say: 'Bump! Steer around the rocks.' }); const c = t.worm.cart = t.carts.at(-1); c.worm = true;
  for (const [f, rows] of t.rows) if (f > from + 4 && rows[0].fly) Object.assign(rows[0], { sand: 'fly', top: Math.round((c.ground(f) - .7) * 2) / 2 });
  t.land = 'edge'; t.gapStyle = null; t.summit = t.f; t.cp('You are nearly home!'); t.path(6, q); t.end = t.f - 1; t.path(34, { hw: 6, quiet: true }); noteStones(t);
}
// Tall rocks that stand in the way of the ride.
function pillar(t, x, f, y) { t.mesh(x, f, 1.7, 7, 1.4, y - 2.2, ROCK[0]); t.mesh(x, f, 1.9, .5, 1.6, y + .3, ROCK[1]); t.mesh(x + .1, f, 1.2, .9, 1.1, y + 1.7, ROCK[2]); }

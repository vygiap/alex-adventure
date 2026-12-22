// The obstacle courses. Distances: x is left/right, f is how far along the course.
import * as THREE from '../vendor/three.module.min.js';
import { SIGNS } from './story.js';
import { note } from './save.js';
import { play, toast } from './ui.js';

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const GRASS = [0x86bd5f, 0x7db65a, 0x8fc466], WOOD = [0xa8713f, 0x9a6538], STONE = [0xc3cbc6, 0xb4beb8];

export class Course {
  constructor(world, id, hard) {
    Object.assign(this, { world, id, hard, X: 200, boxes: [], moving: [], sparks: [], cps: [], zones: [], route: [], at: 0, splashes: 0, tries: 0, got: 0, time: 0, over: false, wet: 0 });
    this.g = new THREE.Group(); world.scene.add(this.g);
    this.water(); id === 'day' ? this.day() : this.night(); this.trees(); this.reach(0, true);
  }
  remove() { this.world.scene.remove(this.g); this.g.traverse(o => { o.geometry && o.geometry !== this.world.cube && o.geometry.dispose(); o.material?.map && o.material.map !== this.world.mat.map && o.material.map.dispose(); }); }
  pos(x, f) { return [this.X + x, -f]; }

  // --- building pieces -----------------------------------------------------
  solid(x, f, w, d, top, h, ref) { const [cx, cz] = this.pos(x, f), b = { x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y0: top - h, y1: top, ref }; this.boxes.push(b); if (ref) ref.box = b; return b; }
  drop(b) { this.boxes = this.boxes.filter(o => o !== b); }
  mesh(x, f, w, h, d, y, col, glow) { const [cx, cz] = this.pos(x, f), m = new THREE.Mesh(this.world.cube, glow ? new THREE.MeshBasicMaterial({ color: col }) : new THREE.MeshLambertMaterial({ color: col, map: this.world.mat.map })); m.scale.set(w, h, d); m.position.set(cx, y, cz); m.castShadow = !glow; m.receiveShadow = !glow; this.g.add(m); return m; }
  // A grassy island: whole blocks on top, earth below.
  island(f0, d, { w = 7, top = 0, cols = GRASS } = {}) {
    const l = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const [x, z] = this.pos(i - (w - 1) / 2, f0 + j + .5); l.push([x, top - .5, z, pick(cols)], [x, top - 1.5, z, 0x9b6b43]); for (let y = top - 2.5; top > 1 && y > -2; y--) if (!i || !j || i === w - 1 || j === d - 1) l.push([x, y, z, 0x8f9a92]); }
    this.world.blocks(l, { parent: this.g }); this.solid(0, f0 + d / 2, w, d, top, 2);
  }
  step(x, f, w, d, top, cols = WOOD, ref) { const h = ref?.thin ? .5 : top + 1.6, m = this.mesh(x, f, w, h, d, top - h / 2, pick(cols)); if (ref) ref.mesh = m; this.solid(x, f, w, d, top, h, ref); return m; }
  label(text, x, f, y, { size = 1.4, flat = true, bg = '#ffffff', fg = '#17303a', wide = 1 } = {}) {
    const c = document.createElement('canvas'); c.width = 128 * wide; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, c.width - 12, 116, 26); g.fill(); g.fillStyle = fg; g.font = '800 78px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, 69, c.width - 24);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size * wide, size), new THREE.MeshBasicMaterial({ map: t, transparent: true })); if (flat) m.rotation.x = -Math.PI / 2;
    const [cx, cz] = this.pos(x, f); m.position.set(cx, y, cz); this.g.add(m); return m;
  }
  arch(f, col, top = 0) { for (const s of [-1, 1]) for (let y = 0; y < 3; y++) this.mesh(s * 2.8, f, .5, 1, .5, top + y + .5, y % 2 ? 0xfff4dc : col); for (let i = -3; i < 4; i++) this.mesh(i * .9, f, .9, .5, .5, top + 3.2, i % 2 ? 0xfff4dc : col); }
  board(x, f, top = 0) { this.mesh(x, f, .18, 1.2, .18, top + .6, 0x7a5230); this.mesh(x, f, 1.5, .9, .14, top + 1.4, 0xe0b36c); for (const y of [1.6, 1.4, 1.2]) this.mesh(x, f - .09, 1.05, .07, .05, top + y, 0x7a5230); }
  spark(x, f, y) { const [cx, cz] = this.pos(x, f), m = this.mesh(x, f, .34, .34, .34, y, 0xffc247, true); this.sparks.push({ m, x: cx, y, z: cz }); }
  cp(f, x, top, goal, sign, more = {}) { this.cps.push({ f, x, top, goal, sign, ...more }); if (sign) this.board(x + 2.4, f + 1.4, top); }
  way(x, f, top = 0, o = {}) { this.route.push({ x, f, top, ...o }); }
  water() {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(130, 270).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3f9fc2 })); w.position.set(this.X, -1.35, -65); w.receiveShadow = true; this.g.add(w);
    const l = []; for (let i = 0; i < 220; i++) l.push([this.X + Math.random() * 44 - 22, -1.42, 12 - Math.random() * 165, pick([0x63b9d6, 0x55aecd, 0x7ac6dd])]); this.waves = this.world.blocks(l, { parent: this.g, size: .5, shadow: false });
  }
  trees() {
    const l = []; for (let f = 0; f < 140; f += 8) for (const s of [-1, 1]) {
      const [x, z] = this.pos(s * (10 + Math.random() * 5), f + Math.random() * 5), g = pick([0x3f8a4a, 0x4b9950, 0x347a48]);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) l.push([x + a, -.9, z + b, pick(GRASS)]);
      if (Math.random() > .25) { for (let y = 0; y < 2; y++) l.push([x, y + .1, z, 0x7a5230]); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) l.push([x + a, 2.1, z + b, g]); l.push([x, 3.1, z, g]); } else l.push([x, .1, z, 0x95a099]);
    } this.world.blocks(l, { parent: this.g });
  }

  // --- obstacles -------------------------------------------------------------
  // Rows of three stones. Only the number in the times table holds.
  stones(f, table, ks) {
    ks.forEach((k, r) => {
      const row = { k, miss: 0, cells: [] }, ff = f + r * 2.7;
      [-2.5, 0, 2.5].forEach((x, i) => { const ref = { thin: true }; row.cells.push(ref); ref.x = x; this.step(x, ff, 1.8, 1.8, 0, STONE, ref);
        ref.land = () => { if (ref.gone || this.wet) return; if (ref.n % table === 0) { if (row.done) return; row.done = true; play('place'); note('stones', 'right'); toast(`Yes! ${row.k} × ${table} = ${ref.n}`, 1500); this.hold = { x, f: ff, top: 0 }; }
          else { row.miss++; note('stones', 'wrong'); const lo = Math.floor(ref.n / table); toast(`${ref.n} is not in the ${table}s. ${lo} × ${table} = ${lo * table} and ${lo + 1} × ${table} = ${(lo + 1) * table}.`, 5000); this.sink(ref, .3, () => fill()); } }; });
      const fill = () => { const right = row.k * table, bad = shuffle([right - 2, right - 1, right + 1, right + 2, right + 3, right + 5].filter(n => n > 0 && n % table)), ns = shuffle([right, ...bad.slice(0, 2)]);
        row.cells.forEach((c, i) => { c.n = ns[i]; if (c.tag) this.g.remove(c.tag); c.tag = this.label(ns[i], c.x, ff, .03, { bg: row.miss > 2 && c.n === right ? '#ffc247' : '#ffffff' }); }); };
      fill(); this.route.push({ row, table, f: ff, top: 0, get x() { return row.cells.find(c => c.n % table === 0).x; } });
    });
  }
  // Old planks that drop soon after they are stepped on. Keep moving!
  crumble(f, xs, top = 0) { xs.forEach((x, i) => { const ref = { thin: true, soft: true }, ff = f + i * 2.6; this.step(x, ff, 1.8, 1.7, top, [0xc98d4e, 0xb97f44], ref); ref.land = () => { if (!ref.gone) this.sink(ref, this.hard ? .4 : .65, () => {}); }; if (i % 2) this.spark(x, ff, top + 1); this.way(x, ff, top); }); }
  // The piece wobbles, drops into the water, and may float up again later.
  sink(ref, wait, back) { if (ref.gone) return; ref.gone = true; ref.fall = { t: -wait, back }; this.moving.push(ref); ref.move = dt => {
      const s = ref.fall; if (!s) return; s.t += dt; const parts = ref.parts || [ref.mesh]; if (ref.tag && !parts.includes(ref.tag)) parts.push(ref.tag);
      if (!s.y) s.y = parts.map(p => p.position.y);
      if (s.t < 0) parts.forEach((p, i) => p.position.y = s.y[i] - .04 + Math.sin(s.t * 60) * .04); else { if (!s.down) { s.down = true; this.drop(ref.box); play(ref.soft ? 'bump' : 'no'); } parts.forEach((p, i) => p.position.y = s.y[i] - s.t * s.t * 9); }
      if (s.t > 1.5) { parts.forEach((p, i) => p.position.y = s.y[i]); ref.fall = null; this.moving = this.moving.filter(m => m !== ref); if (back) { this.boxes.push(ref.box); ref.gone = false; back(); } else parts.forEach(p => p.visible = false); } }; }
  // A swinging bag of leaves. Wait for the gap!
  bag(f, phase, top = 0) {
    const len = 3.3, h = top + 4.3, rope = this.mesh(0, f, .08, len, .08, h, 0xe0c48c), b = this.mesh(0, f, .95, 1, .95, 1, 0xb5792f), band = this.mesh(0, f, .99, .2, .99, 1, 0xd9480f), sp = this.hard ? 2.7 : 2; let cool = 0;
    this.mesh(-3.4, f, .3, h + 1.5, .3, h / 2 - .7, 0x7a5230); this.mesh(3.4, f, .3, h + 1.5, .3, h / 2 - .7, 0x7a5230); this.mesh(0, f, 7, .3, .3, h + .1, 0x7a5230);
    const o = { bag: true, f, x: 0, move: (dt, p) => { const a = .85 * Math.sin(this.clock * sp + phase); o.v = Math.cos(this.clock * sp + phase); o.x = Math.sin(a) * len; const y = h - Math.cos(a) * len;
      b.position.set(this.X + o.x, y, -f); band.position.copy(b.position); rope.position.set(this.X + o.x / 2, (h + y) / 2, -f); rope.rotation.z = b.rotation.z = band.rotation.z = a; cool -= dt;
      if (cool < 0 && !p.stun && Math.hypot(p.x - b.position.x, p.z - b.position.z) < .72 && p.y + 1.4 > y - .5 && p.y < y + .5) { cool = 1; play('bump'); p.knock(Math.sign(o.v) || 1); toast('Whoops! Wait until the bag has swung past.', 2200); } } };
    this.moving.push(o); return o;
  }
  raft(f, phase) {
    const ref = { thin: true, dx: 0, raft: true, f }, m = this.step(0, f, 2.3, 2, 0, WOOD, ref), amp = 2.3, sp = this.hard ? 1.5 : 1.05;
    ref.move = () => { const x = this.X + Math.sin(this.clock * sp + phase) * amp; ref.dx = x - m.position.x; m.position.x = x; ref.box.x0 += ref.dx; ref.box.x1 += ref.dx; ref.x = x - this.X; }; this.moving.push(ref);
    this.route.push({ f, top: 0, raft: ref, get x() { return ref.x; } });
  }
  // Three ways across. The sign says which one is safe.
  choice(kinds, build) { const order = shuffle(kinds); order.forEach((k, i) => build(k, [-3.2, 0, 3.2][i], k.safe)); }
  loose(ref, why) { ref.land = () => { if (ref.gone) return; note('signs', 'wrong'); toast(why, 6000); this.sink(ref, .25); }; }
  towers(f, kinds) {
    this.choice(kinds, (k, x) => {
      [1, 2, 3].forEach(n => { const ref = {}; this.step(x, f + (n - 1) * 2, 1.7, 1.7, n, k.cols, ref); if (n === 3) { if (k.safe) ref.land = () => { note('signs', 'done'); }; else this.loose(ref, k.why); } });
      if (k.flag) { this.mesh(x + .7, f, .1, 1.6, .1, 1.8, 0x7a5230); this.mesh(x + .35, f, .7, .45, .06, 2.4, 0xd64933); }
      if (k.safe) this.way(x, f, 1), this.way(x, f + 2, 2), this.way(x, f + 4, 3);
    });
  }
  bridges(f, kinds) {
    this.choice(kinds, (k, x) => {
      const gap = k.gap ? 1.5 : 0, half = (n, f0, len, ref) => { const parts = []; for (let i = 0; i < len / .75; i++) parts.push(this.mesh(x, f0 + .375 + i * .75, 1.7, .22, .66, -.11, pick(WOOD))); if (ref) ref.parts = parts; this.solid(x, f0 + len / 2, 1.7, len, 0, .3, ref); };
      half(1, f + gap, 4.5 - gap); const ref = {}; half(2, f + 4.5, 4.5, ref); if (k.safe) ref.land = () => note('signs', 'done'); else this.loose(ref, k.why);
      for (const s of [-.95, .95]) for (let i = 0; i < 4; i++) { this.mesh(x + s, f + .4 + i * 2.7, .16, .9, .16, .4, 0x7a5230); if (k.lamps) this.mesh(x + s, f + .4 + i * 2.7, .3, .3, .3, 1, 0xffc247, true); if (k.flowers) this.mesh(x + s, f + .4 + i * 2.7, .32, .22, .32, .95, pick([0xf08a7a, 0xffffff, 0xf7b0d0])); }
      if (k.safe) this.way(x, f + gap + .6), this.way(x, f + 8.4);
    });
  }
  // Doors with numbers. Run into the one with the answer.
  gates(f, top, q) {
    const ns = shuffle([q.answer, ...q.wrong]); let cool = 0; this.moving.push({ move: dt => { cool -= dt; } });
    for (const x of [-4.1, -1.35, 1.35, 4.1]) { const w = Math.abs(x) > 2 ? 1 : 1; this.mesh(x, f, w, 2.8, .6, top + 1.4, 0x95a099); this.solid(x, f, w, .6, top + 2.8, 2.8); }
    this.mesh(0, f, 9.2, .5, .7, top + 3, 0x8a9690); this.solid(0, f, 9.2, .7, top + 3.3, .55);
    [-2.7, 0, 2.7].forEach((x, i) => { const ref = {}, m = this.mesh(x, f, 1.75, 2.8, .4, top + 1.4, 0x8a5a33), tag = this.label(ns[i], x, f - .22, top + 1.7, { flat: false, size: 1.3 }); this.solid(x, f, 1.75, .4, top + 2.8, 2.8, ref);
      ref.touch = () => { if (cool > 0 || ref.open) return; if (ns[i] === q.answer) { ref.open = true; note('gates', 'done'); play('good'); toast(q.yes, 3500); this.drop(ref.box); let t = 0; const o = { move: dt => { t += dt; m.position.y -= dt * 4; tag.position.y -= dt * 4; if (t > 1) { m.visible = tag.visible = false; this.moving = this.moving.filter(z => z !== o); } } }; this.moving.push(o); }
        else { cool = 1.2; note('gates', 'wrong'); play('no'); toast(q.no(ns[i]), 6000); } };
      if (ns[i] === q.answer) this.way(x, f - 1.1, top), this.way(x, f + 1.1, top); });
  }
  tunnel(f, len) { for (let i = 0; i <= len; i += 1) { for (const s of [-1, 1]) this.mesh(s * 1.15, f + i, .3, 1.25, .45, .62, 0x7f8a86); this.mesh(0, f + i, 2.6, .28, .45, 1.35, 0x95a099); }
    for (const s of [-1, 1]) { this.solid(s * 2.6, f + len / 2, 2.6, len + .4, 1.6, 1.6); for (let i = 0; i <= len; i++) for (const o of [1.9, 2.9, 3.7]) this.mesh(s * o, f + i, 1, 1.2 + (i * 7 + o * 10) % 5 * .1, 1, .6, pick([0x95a099, 0xa3aba4, 0x7f8a86])); }
    this.zones.push([f - .5, f + len + .5]); this.way(0, f - .8); this.way(0, f + len + .9); }
  zip(f0, y0, f1, y1) {
    this.fox = { f0, y0, f1, y1, u: -1 }; const L = Math.hypot(f1 - f0, y0 - y1), m = this.mesh(0, (f0 + f1) / 2, .07, .07, L, (y0 + y1) / 2 + 2.15, 0xf6f3ea); m.rotation.x = -Math.atan2(y0 - y1, f1 - f0);
    for (const [f, y] of [[f0 - .2, y0], [f1 + 1.2, y1]]) for (const s of [-1, 1]) this.mesh(s * .8, f, .3, 3, .3, y + 1.2, 0x7a5230);
    this.grip = this.mesh(0, f0, .7, .14, .14, y0 + 1.75, 0xd9480f); this.way(0, f0, y0, { zip: true });
  }

  // --- the two courses ------------------------------------------------------------
  day() {
    const h = this.hard, t = h ? pick([6, 7, 8]) : 4, S = SIGNS.day;
    this.island(-3, 7); this.arch(1.5, 0xd9480f); this.cp(-1, 0, 0, 'Run and jump across the gaps', null);
    for (const [f, x, y] of [[6.2, 0, 0], [9.2, 1, .5], [12.2, 0, .9]]) { this.step(x, f, 2.4, 2, y); this.spark(x, f, y + 1.1); this.way(x, f, y); }
    this.island(14.4, 5); this.cp(15.4, 0, 0, `Jump only on the ${t} times table`, { title: S.stones.title, text: S.stones.text.map(s => s.replaceAll('{t}', t)) }); this.way(0, 16.5); this.way(0, 18.8);
    this.stones(21.3, t, shuffle(h ? [4, 6, 7, 8, 9] : [3, 4, 6, 7, 8]).slice(0, 5)); this.spark(-2.6, 17.6, 1); this.spark(2.8, 36, 1);
    this.island(33.7, 4); this.cp(34.7, 0, 0, 'Cross the log. Watch the swinging bags!', null); this.way(0, 35.5);
    this.step(0, 42.7, h ? .75 : 1.1, 10.2, 0, WOOD, { thin: true }); this.way(0, 38.6); this.way(0, 39.5, 0, { bag: this.bag(41, 0) }); this.way(0, 43.2, 0, { bag: this.bag(44.7, 1.6) }); this.spark(0, 42.8, 1); this.way(0, 47);
    this.island(47.8, 11, { w: 9 }); this.cp(48.8, 0, 0, 'Crawl through the tunnel', null); this.tunnel(50.5, 3); this.spark(0, 52, .7);
    this.cp(55.4, 0, 0, 'Climb the safe tower', S.towers); this.way(0, 57);
    this.towers(60, [{ cols: [0xa8713f], flag: true, why: 'CRACK! The top crate was loose. What did the sign say about the flag?' }, { cols: [0x3f7fc4], why: 'Wheee, splash! Soapy crates are slippery. Read the sign again.' }, { cols: [0x8f8a80, 0x857f74], safe: true }]);
    this.island(65.2, 10, { w: 9, top: 3, cols: [0xe0c48c, 0xd8ba80] }); const q = h ? S.foxHard : S.fox; this.cp(66.2, 0, 3, q.goal, q); this.way(0, 67, 3); this.gates(70.5, 3, q);
    this.cp(72, 0, 3, 'Grab the flying fox!', null); this.zip(74.3, 3, 98, 0); for (const u of [.25, .5, .75]) this.spark(0, 74.3 + 23.7 * u, 3 - 3 * u + .9);
    this.island(97, 6); this.cp(98.5, 0, 0, 'Quick! These planks fall when you step on them', null); this.way(0, 101.6);
    this.crumble(104.4, [0, 1.2, 0, -1.2, 0, 1]); this.island(119, 4); this.cp(120, 0, 0, 'One last log. Time your run!', null); this.way(0, 121.8);
    this.step(0, 128, h ? .75 : 1.1, 10.2, 0, WOOD, { thin: true }); this.way(0, 123.9); this.way(0, 124.6, 0, { bag: this.bag(126.1, .7) }); this.way(0, 128.2, 0, { bag: this.bag(129.7, 2.6) }); this.way(0, 132);
    this.island(133.1, 9); this.arch(137, 0xffc247); this.end = 137; this.way(0, 138);
  }
  night() {
    const h = this.hard, t = h ? pick([7, 8, 9]) : 3, S = SIGNS.night, q = h ? S.gatesHard : S.gates;
    this.island(-3, 7); this.cp(-1, 0, 0, `Jump only on the ${t} times table`, { title: S.stones.title, text: S.stones.text.map(s => s.replaceAll('{t}', t)) }); this.way(0, 3.2);
    this.stones(5.9, t, shuffle([4, 6, 7, 8, 9]).slice(0, 5)); this.spark(-2.7, 1.5, 1); this.spark(2.8, 20.6, 1);
    this.island(18.3, 4); this.cp(19.3, 0, 0, 'Hop across the moving rafts', null); this.way(0, 21.5);
    [24.3, 27.5, 30.7].forEach((f, i) => { this.raft(f, i * 1.4); this.spark(i % 2 ? 1 : -1, f, 1); });
    this.island(33.2, 5, { w: 9 }); this.cp(34.2, 0, 0, 'Choose the safe bridge', S.bridges); this.way(0, 36);
    this.bridges(38.2, [{ lamps: true, why: 'SNAP! Rotten boards. The sign warned you about the lanterns.' }, { flowers: true, why: 'Down it goes! What had the wombats been doing there?' }, { gap: true, safe: true }]);
    this.island(47.2, 9, { w: 9 }); this.cp(48.2, 0, 0, q.goal, q); this.way(0, 49); this.gates(52.5, 0, q);
    this.cp(54, 0, 0, 'Climb up, but mind the bags', null); this.way(0, 55.3);
    [[57.6, 1], [60, 1.9], [62.4, 2.8]].forEach(([f, y], i) => { this.step(i % 2 ? .8 : -.4, f, 2.2, 1.8, y, STONE); this.way(i % 2 ? .8 : -.4, f, y); this.spark(i % 2 ? .8 : -.4, f, y + 1); });
    this.step(0, 68.5, 2, 9.6, 2.8, STONE); this.way(0, 64.6, 2.8); this.way(0, 65.2, 2.8, { bag: this.bag(66.7, .5, 2.8) }); this.way(0, 69.2, 2.8, { bag: this.bag(70.7, 2.2, 2.8) }); this.spark(0, 68.7, 3.8); this.way(0, 72.6, 2.8);
    this.island(74.2, 5); this.cp(75.4, 0, 0, 'Quick! These planks fall when you step on them', null); this.way(0, 78);
    this.crumble(80.8, [0, -1.2, 0, 1.2, 0, -1]); const t2 = h ? 6 : 4; this.island(95.4, 4); this.cp(96.4, 0, 0, `Now jump on the ${t2} times table`, { title: S.stones.title, text: ['These stones follow a different rule.', `Jump on the ${t2} times table.`] }); this.way(0, 98.2);
    this.stones(101, t2, shuffle([3, 6, 7, 8, 9]).slice(0, 4)); this.island(110.7, 11, { w: 9 }); this.spark(0, 112, 1); this.end = 115; this.way(0, 116);
    // The locked chest waits at the end, among the glow-moths.
    this.mesh(0, 118, 1.3, .7, .8, .35, 0x8a5a33); this.lid = this.mesh(0, 118, 1.35, .3, .85, .85, 0xa8713f); this.mesh(0, 117.55, .25, .3, .1, .65, 0xffc247); this.solid(0, 118, 1.3, .8, 1, 1); this.world.mothAt = this.pos(0, 117);
  }

  // --- playing -------------------------------------------------------------------------
  get now() { return this.cps[this.at]; }
  start(p) { const c = this.now; p.put(this.X + c.x, c.top + .4, -c.f); }
  reach(i, quiet) { this.at = i; this.tries = 0; this.hold = null; const n = this.cps[i + 1] ?? { x: 0, f: (this.end ?? 0) + 2, top: 0 }; const m = this.world.people.moss; if (m) { const [x, z] = this.pos(n.x - 1.9, n.f + .6); m.g.position.set(x, n.top, z); m.base = n.top; m.turn = 0; } this.onReach?.(this.now, quiet); }
  splash(p) { if (this.wet) return; this.wet = .75; this.splashes++; this.tries++; play('splash'); this.world.burst(p.x, -1, p.z, 0xbfe6f5); this.onSplash?.(); }
  update(dt, p) {
    this.clock = (this.clock || 0) + dt; if (!this.over && !this.hush) this.time += dt;
    for (const m of [...this.moving]) m.move(dt, p);
    const f = -p.z; p.crouch = this.zones.some(([a, b]) => f > a && f < b) && p.y < 1;
    this.sparks.forEach((s, i) => { if (s.got) return; s.m.rotation.y = this.clock * 2 + i; s.m.position.y = s.y + Math.sin(this.clock * 3 + i) * .1; if (Math.hypot(p.x - s.x, p.z - s.z) < .95 && Math.abs(p.y + .8 - s.y) < 1.15) { s.got = true; s.m.visible = false; this.got++; play('spark'); this.world.burst(s.x, s.y, s.z, 0xffc247, 7); this.onSpark?.(); } });
    if (this.wet) { this.wet -= dt; if (this.wet <= 0) { this.wet = 0; const h = this.hold || this.now; p.put(this.X + h.x, h.top + 1.2, -h.f); } return; }
    // The flying fox carries the player along its rope.
    const z = this.fox; if (z) { if (z.u < 0 && Math.abs(f - z.f0) < .8 && Math.abs(p.x - this.X) < 1.1 && p.y > z.y0 - .3) { z.u = 0; z.v = .1; play('zip'); }
      if (z.u >= 0 && z.u < 1) { z.v = Math.min(.42, z.v + dt * .16); z.u = Math.min(1, z.u + z.v * dt); const ff = z.f0 + (z.f1 - z.f0) * z.u; p.put(this.X, z.y0 + (z.y1 - z.y0) * z.u + .2, -ff); p.turn = Math.PI; p.riding = z.u < 1; this.grip.position.set(p.x, p.y + 1.6, p.z); if (z.u === 1) { p.vz = -4; } return; } }
    p.riding = false;
    if (p.y < -1.1) return this.splash(p);
    const next = this.cps[this.at + 1]; if (p.ground && next && f >= next.f - .6 && Math.abs(p.y - next.top) < .5) { play('check'); this.reach(this.at + 1); }
    if (!this.over && p.ground && f >= this.end) { this.over = true; this.onEnd?.(); }
  }
  help(p) { if (this.at + 1 < this.cps.length) { this.reach(this.at + 1); this.start(p); } else if (this.fox) { p.put(this.X, this.fox.y0, -this.fox.f0); } else p.put(this.X, .5, -(this.end - 1)); }
  get stars() { return [true, this.splashes <= 3, this.got === this.sparks.length]; }
}

// The forest trail to camp. Everything is laid out along f, the distance walked, and x, left or right of the path.
import * as THREE from '../vendor/three.module.min.js';
import { SIGNS, ANIMALS, ASK } from './story.js';
import { Animal } from './animals.js';
import { note } from './save.js';
import { play, toast } from './ui.js';
import { plan } from './build.js';
import { lay } from './daily.js';
import { dig, ride, asking } from './caves.js';
import { gallop } from './ride.js';
import { burn, volcanoes } from './fire.js';
import { wade } from './marsh.js';
import { trek, snowfall } from './snow.js';
import { soar, islands, heavens } from './sky.js';
import { dive, deep } from './sea.js';
import { sands, dunes } from './desert.js';
import { rails } from './train.js';
import { shade, ripple, Shine, clock } from './shine.js';
import { pick, shuffle, seeded, partners } from './chance.js';

const rnd = (x, z, k = 0) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const WOOD = [0xa8713f, 0x9a6538], STONE = [0xc3cbc6, 0xb4beb8], X0 = 400, VIEW = 88, MURK = [0x3f7f78, 0x458880, 0x3a766f], LILY = [0x4f9a4c, 0x5bab52];
const LAND = {
  edge: { path: [0xc9a674, 0xbf9a68], side: [0x6fa556, 0x659b50, 0x7bb05f], leaf: [0x3f8a4a, 0x4b9950, 0x347a48], trunk: [0x7a5230, 0x6d4828], trees: .3 },
  deep: { path: [0xa98a62, 0x9d7e58], side: [0x3f7a52, 0x386f4b, 0x47855a], leaf: [0x1f5e4a, 0x276b50, 0x1a5145], trunk: [0x5a4030, 0x4d3628], trees: .4 },
  mount: { path: [0xb5b0a2, 0xa8a396], side: [0x7f8f86, 0x8a9a90, 0x74857c], leaf: [0x2b6b5c, 0x347865, 0x225a4e], trunk: [0x5a4030, 0x4d3628], trees: .16 },
  cave: { path: [0x8a86a8, 0x7f7b9e], side: [0x4a4a6c, 0x424263, 0x525276], leaf: [0x5fe0ff, 0xc58bff, 0x7af0c0], trunk: [0x5a5a7c, 0x4d4d70], trees: .3 },
  fire: { path: [0x6e5c5c, 0x645253], side: [0x3f2f34, 0x382a2f, 0x483639], leaf: [0xff7a1c, 0xffb03a, 0xff5a1c], trunk: [0x3a2c30, 0x443438], trees: .3 },
  marsh: { path: [0xa08a62, 0x957f58], side: [0x4a6b4a, 0x426244, 0x527552], leaf: [0x6f9a52, 0x86ab5c, 0x5d8a4a], trunk: [0xd8d2c0, 0xc4bca8], trees: .3 },
  snow: { path: [0xdbe6ee, 0xd0dee8], side: [0xf4f8fa, 0xe9f0f5, 0xffffff], leaf: [0x2b6b5c, 0x347865, 0x225a4e], trunk: [0x5a4030, 0x4d3628], trees: .15 },
  sky: { path: [0xcfc6e8, 0xc3b9e0], side: [0x5fb0a0], leaf: [0xd68ad0], trunk: [0x6a5078], trees: 0 },
  keep: { path: [0x8d87b0, 0x827ca6], side: [0x6a6490], leaf: [0x6a6490], trunk: [0x5f5984], trees: 0 },
  beach: { path: [0xf0dcaa, 0xe8d29c], side: [0xe6cf98, 0xdec58c, 0xeed9a8], leaf: [0x4f9a4c, 0x5bab52, 0x3f8a4a], trunk: [0x9a7448, 0x8a6640], trees: .08 },
  sea: { path: [0xe2d3a0, 0xd8c892], side: [0x8fb0a0, 0x84a696, 0x9abaa8], leaf: [0xf07a8a, 0xffa552, 0xc77af0, 0xffd45a], trunk: [0x5f7f8a, 0x54727e], trees: .3 },
  kelp: { path: [0xc9c490, 0xbdb884], side: [0x5a8a72, 0x528069, 0x64957c], leaf: [0x2f7a4c, 0x3f8f55, 0x5a9a3c], trunk: [0x4a6a62, 0x415e57], trees: .3 },
  ship: { path: [0xa8713f, 0x9a6538], side: [0x7a5230, 0x6d4828, 0x865a36], leaf: [0xc9a05a], trunk: [0x5a4030], trees: 0 },
  dune: { path: [0xf0d49a, 0xe8c98a], side: [0xe0b870, 0xd8ae64, 0xe6c07c], leaf: [0x5a9a4c, 0x4f8a44, 0x6aa858], trunk: [0xb57c52, 0xa8714a], trees: .1 },
  slide: { path: [0xf8e2b0, 0xf2d8a0], side: [0xe6c07c, 0xe0b870, 0xeccb8c], leaf: [0x5a9a4c], trunk: [0xb57c52], trees: 0 },
  oasis: { path: [0xf0d49a, 0xe8c98a], side: [0x8fb85a, 0x84ac50, 0x9ac266], leaf: [0x4f9a4c, 0x5bab52, 0x3f8a4a], trunk: [0x9a7448, 0x8a6640], trees: .3 },
  tomb: { path: [0xd2b078, 0xc8a56c], side: [0xb48e5a, 0xa88350, 0xbe9864], leaf: [0xc9a26a], trunk: [0x9c7a48], trees: 0 },
  ice: { path: [0xb4d3e4, 0xa6c8dc], side: [0x6f9fc4, 0x6593ba, 0x7cabcd], leaf: [0xd8f6ff, 0x9fe4ff, 0xb9c8ff], trunk: [0x86b4d4, 0x78a7ca], trees: .3 }
};

const skin = ({ r, d }) => LAND[r.land === 'ship' && d > 1.6 ? 'sea' : r.land === 'tomb' && d > 2.6 ? 'dune' : r.land];
// Things that grow on the bottom of the sea. In the seaweed forest most of it is seaweed.
function reef(list, glow, X, top, f, k, d, kelp, q) {
  const c = LAND.sea.leaf[Math.floor(q(1) * 4)], g = LAND.kelp.leaf[Math.floor(q(2) * 3)];
  if (k < (kelp ? .42 : .1)) for (let i = 0; i < (kelp ? 3 : 2); i++) { const h = (kelp ? 5 : 2.5) + q(3, i) * 5, a = X + (q(4, i) - .5) * 1.7, b = f + (q(5, i) - .5) * 1.7; for (let y = 0; y < h; y += 1.2) list.push([a + Math.sin(y * .9 + i) * .28, top + y + 1.2, b, .3, 1.25, .3, g], [a + Math.sin(y * .9 + i) * .28 + (i % 2 ? .35 : -.35), top + y + .8, b, .5, .2, .24, g]); }
  else if (k < .5) for (let i = 0; i < 3; i++) { const h = .7 + q(6, i) * 1.6, a = X + (i - 1) * .55; list.push([a, top + h, f + q(7, i) - .5, .34, h, .34, c]); if (i % 2) list.push([a, top + h, f + q(7, i) - .5, 1.3, .3, .3, c], [a - .5, top + h + .5, f + q(7, i) - .5, .3, .6, .3, c], [a + .5, top + h + .7, f + q(7, i) - .5, .3, .8, .3, c]); }
  else if (k < .62) list.push([X, top + .9, f, .7, 1, .7, c], [X, top + 1.3, f, 1.7, .4, 1.7, c]);
  else if (k < .74 && d > 2) { const h = 1.5 + q(8) * 4; list.push([X, top + h, f, 1.8, h, 1.8, LAND.sea.trunk[0]], [X + .3, top + h + .8, f, 1, .8, 1, LAND.sea.trunk[1]]); }
  else if (k > .92) glow.push([X, top + 1.6 + q(9) * 2, f, .5, .4, .5, 0xff9ad0], [X, top + 1.2 + q(9) * 2, f, .1, .5, .1, 0xffd0ea]);
}

export class Trail {
  // day: the date of a Daily Trail, or nothing for the story trail. caves: true for chapter 2, 'fire' for chapter 3, 'marsh' for chapter 4, 'snow' for chapter 5, 'sky' for chapter 6, 'sea' for chapter 7, 'desert' for chapter 8, 'castle' for the ride home in chapter 9, 'train' for chapter 10. kept: what was already done on the train. stage: how much of the Stone Giant, the octopus or the sand worm is already beaten.
  constructor(world, hard, day, caves, stage = 0, kept) {
    Object.assign(this, { world, hard, day, caves, stage, kept, from: 0, carts: [], notes: [], safe: 0, stick: () => ({ x: 0, y: 0 }), rows: new Map(), buckets: new Map(), moving: [], sparks: [], cps: [], zones: [], ways: [], foxes: [], eyes: [], drops: [], animals: [], spots: [], at: -1, lane: null, on: null, splashes: 0, tries: 0, wet: 0, clock: 0, time: 0, f: 0, cx: 0, top: 0, land: 'edge', pitch: .36, over: false });
    this.g = new THREE.Group(); world.scene.add(this.g); this.leafMat();
    if (caves === 'train') { rails(this); this.cull(0); return; } // The train brings its own land.
    caves ? this.buildCaves() : day ? seeded(day, () => this.buildDay()) : this.build(); this.fence(); this.herd(); if (caves === 'sky') islands(this); this.forest(); if (caves === 'sky') heavens(this); else if (caves === 'sea') deep(this); else if (caves === 'desert') dunes(this); else if (caves === 'fire') volcanoes(this); else if (!caves || caves === 'snow' || caves === 'castle') this.mountains(); else this.fire = {}; if (caves === 'snow') snowfall(this); this.cull(0);
  }
  remove() { this.shine?.drop(); this.train?.drop(); this.world.drop(this.g); this.see.dispose(); this.firm.dispose(); }

  // --- pieces ------------------------------------------------------------------
  get X() { return X0 + this.cx; }
  add(m, f) { m.userData.f = f; this.g.add(m); return m; }
  mesh(x, f, w, h, d, y, col, glow) { const m = new THREE.Mesh(this.world.cube, glow ? this.glowMat(col) : this.colMat(col)); m.scale.set(w, h, d); m.position.set(this.X + x, y, -f); m.castShadow = !glow; m.receiveShadow = !glow; return this.add(m, f); }
  colMat(c) { return (this.mats ??= {})[c] ??= new THREE.MeshLambertMaterial({ color: c, map: this.world.mat.map }); }
  glowMat(c) { return (this.glows ??= {})[c] ??= new THREE.MeshBasicMaterial({ color: c }); }
  // Trees between the camera and the player turn see-through.
  leafMat() {
    this.hole = { value: new THREE.Vector4(0, 0, 0, 1) }; this.feet = { value: 0 }; // Ground below the player's feet never hides them, so it stays solid.
    this.firm = shade(new THREE.MeshLambertMaterial({ map: this.world.mat.map })); // Looks the same, but never see-through. It is much faster to draw, so everything ahead of the player uses it.
    this.see = new THREE.MeshLambertMaterial({ map: this.world.mat.map });
    this.see.onBeforeCompile = s => { s.uniforms.uHole = this.hole; s.uniforms.uFeet = this.feet; s.vertexShader = 'varying float vHigh;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 hp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nhp = instanceMatrix * hp;\n#endif\nvHigh = (modelMatrix * hp).y;'); s.fragmentShader = 'uniform vec4 uHole; uniform float uFeet; varying float vHigh;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `
      float vd = vViewPosition.z, r = distance(gl_FragCoord.xy, uHole.xy) / uHole.w;
      if (vd < 4.5 || (vd < uHole.z - 1.4 && vHigh > uFeet + .2 && (r < .75 || (r < 1. && mod(floor(gl_FragCoord.x * .5) + floor(gl_FragCoord.y * .5), 2.) < 1.)))) discard;`); }; shade(this.see);
  }
  // list: [x, top, f, width, height, depth, colour], drawn together.
  boxes3(list, f, mat = this.world.mat, shadow = true) {
    if (!list.length) return; const m = new THREE.InstancedMesh(this.world.cube, mat, list.length), t = new THREE.Matrix4(), c = new THREE.Color();
    list.forEach(([x, top, ff, w, h, d, col], i) => { t.makeScale(w, h, d).setPosition(x, top - h / 2, -ff); m.setMatrixAt(i, t); c.set(col).multiplyScalar(.93 + rnd(x, ff, top) * .12); m.setColorAt(i, c); });
    m.castShadow = shadow; m.receiveShadow = true; if (mat === this.see) m.userData.near = Math.min(...list.map(b => b[2] - b[5] / 2)); return this.add(m, f);
  }
  solid(x, f, w, d, top, h, ref) {
    const b = { x0: this.X + x - w / 2, x1: this.X + x + w / 2, z0: -f - d / 2, z1: -f + d / 2, y0: top - h, y1: top, ref }; if (ref) ref.box = b;
    this.lift(b); return b;
  }
  lift(b) { for (let k = Math.floor(-b.z1 / 8); k <= Math.floor(-b.z0 / 8); k++) { if (!this.buckets.has(k)) this.buckets.set(k, new Set()); this.buckets.get(k).add(b); } }
  drop(b) { for (let k = Math.floor(-b.z1 / 8); k <= Math.floor(-b.z0 / 8); k++) this.buckets.get(k)?.delete(b); }
  near(z) { const k = Math.floor(-z / 8), out = []; for (let i = k - 1; i <= k + 1; i++) for (const b of this.buckets.get(i) || []) if (b.z1 > z - 4 && b.z0 < z + 4) out.push(b); return out; }
  step(x, f, w, d, top, cols = WOOD, ref) { const h = ref?.thin ? .5 : 2.6, m = this.mesh(x, f, w, h, d, top - h / 2, pick(cols)); if (ref) ref.mesh = m; this.solid(x, f, w, d, top, h, ref); return m; }
  label(text, x, f, y, { size = 1.4, flat = true, bg = '#ffffff', fg = '#17303a', wide = 1 } = {}) {
    const c = document.createElement('canvas'); c.width = 128 * wide; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, c.width - 12, 116, 26); g.fill(); g.fillStyle = fg; g.font = '800 78px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, 69, c.width - 24);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size * wide, size), new THREE.MeshBasicMaterial({ map: t, transparent: true })); if (flat) m.rotation.x = -Math.PI / 2;
    m.position.set(this.X + x, y, -f); return this.add(m, f);
  }
  spark(x, f, y = 1) { this.sparks.push({ m: this.mesh(x, f, .34, .34, .34, this.top + y, 0xffc247, true), x: this.X + x, y: this.top + y, z: -f, lane: this.lane }); }
  way(x, f, top = this.top, o = {}) { this.ways.push(Object.assign(o, { wx: this.X + x, f, top, lane: this.lane })); return o; }
  // A checkpoint. After a splash the player comes back here.
  cp(goal, more = {}) {
    const c = { id: `${this.lane || 'main'}-${this.cps.filter(c => c.lane === this.lane).length}`, f: this.f + 1.2, wx: this.X, top: this.top, goal, lane: this.lane, level: this.level, ...more }; this.cps.push(c);
    if (c.sign && !c.fork) c.work = ['read']; if (c.sign) { this.mesh(2.2, c.f + 1.2, .18, 1.2, .18, this.top + .6, 0x7a5230); this.mesh(2.2, c.f + 1.2, 1.5, .9, .14, this.top + 1.4, 0xe0b36c); for (const y of [1.6, 1.4, 1.2]) this.mesh(2.2, c.f + 1.11, 1.05, .07, .05, this.top + y, 0x7a5230); }
    else for (const s of [-1, 1]) { this.mesh(s * 2.3, c.f, .16, 1, .16, this.top + .5, 0x7a5230); this.mesh(s * 2.3, c.f, .34, .34, .34, this.top + 1.15, 0xffc247, true); }
    return c;
  }

  // --- the ground ------------------------------------------------------------------
  row(o) { const k = this.f, r = { f: k, cx: this.cx, hw: 3, top: this.top, land: this.land, lane: this.lane, ...o }; if (!this.rows.has(k)) this.rows.set(k, []); this.rows.get(k).push(r); this.f++; return r; }
  // Forest path. `to` bends it sideways, `climb` changes its height.
  path(len, { hw = 3, to = this.cx, climb = 0, cliff = 0, quiet = false } = {}) {
    const from = this.cx, t0 = this.top, f0 = this.f; len = Math.max(len, Math.ceil(Math.abs(to - from) * 1.35));
    for (let i = 0; i < len; i++) {
      const u = (i + 1) / len, e = u * u * (3 - 2 * u); this.cx = Math.round(from + (to - from) * e); this.top = t0 + Math.round(climb * u * 2) / 2;
      this.row({ hw, cliff }); this.f--; const f = this.f + .5; this.solid(0, f, hw * 2, 1, this.top, 3); for (const s of [-1, 1]) this.solid(s * (hw + .5), f, 1, 1, this.top + 7, 9); this.f++;
      if (i % 3 === 1) this.way(0, f);
    }
    if (hw >= 3 && hw < 5 && !climb && !cliff && !quiet) for (let i = 4; i <= len - 3; i += 9) this.spots.push({ f: f0 + i, lane: this.lane, land: this.land });
    return f0;
  }
  // Water or a deep drop, crossed by whatever the obstacle builds.
  gap(len, o = {}) { const f0 = this.f; for (let i = 0; i < len; i++) this.row({ hw: 6, gap: true, ...this.gapStyle, ...o }); return f0; }
  floorAt(x, f) { const l = this.rows.get(Math.floor(f)); if (!l) return this.lastFloor || 0; let b = l[0], bd = 1e9; for (const r of l) { const d = Math.abs(x - X0 - r.cx) - r.hw; if (d < bd) { bd = d; b = r; } } this.row0 = b; return this.lastFloor = b.top; }

  // Where a wide path gets narrow, or splits in two, its floor ends next to a bank that looks solid. This closes those ends,
  // so that nobody falls into a hole that can't be seen. The ends at real water and real drops stay open.
  fence() {
    for (const [f, rows] of this.rows) for (const n of [f - 1, f + 1]) {
      const next = this.rows.get(n); if (!next) continue;
      for (const r of rows) if (!r.gap && !r.sand) for (let i = 0; i < r.hw * 2; i++) { const x = r.cx - r.hw + .5 + i; if (!next.some(q => Math.abs(x - q.cx) < (q.gap || q.sand ? 7 : q.hw))) this.lift({ x0: X0 + x - .5, x1: X0 + x + .5, z0: -n - 1, z1: -n, y0: r.top - 2, y1: r.top + 7 }); }
    }
  }

  // --- obstacles ----------------------------------------------------------------------
  hops(spots) { const f = this.gap(spots.length * 3 + 1); spots.forEach(([x, y = 0], i) => { this.step(x, f + 2 + i * 3, 2.3, 2, this.top + y, STONE); this.way(x, f + 2 + i * 3, this.top + y); if (i % 2) this.spark(x, f + 2 + i * 3, y + 1.1); }); }
  hurdles(n) { const f = this.path(n * 5 + 3, { quiet: true }); for (let i = 0; i < n; i++) { const ff = f + 4 + i * 5; for (let k = -3; k < 3; k++) this.mesh(k + .5, ff, 1, .8, .8, this.top + .4, WOOD[k & 1]); this.solid(0, ff, 6, .8, this.top + .8, .8); if (i % 2 === 0) this.spark(0, ff, 1.8); } }
  // Rows of three stones. Each row has a sum, and only its answer holds. No row can be skipped, and ropes at the end open after the last one.
  stones(table, ks, size = 1.8) {
    const cp = this.cps.at(-1), f0 = this.gap(Math.ceil(ks.length * 2.7 + 1)), X = this.X, T = this.top, rows = [], ask = k => `${table} × ${k} = ?`;
    const end = this.f + .3, ropes = [.5, 1, 1.5].map(y => this.mesh(0, end, 6, .12, .12, T + y, 0xe0c48c)), wall = {}; ropes.push(...[-3, 3].map(x => this.mesh(x, end, .3, 1.8, .3, T + .9, 0x7a5230))); this.solid(0, end, 14, .3, T + 9, 9, wall);
    const show = () => { const k = rows.findIndex(o => !o.done); rows.forEach((o, i) => { o.sign.visible = i === k; o.sign.userData.off = i !== k; }); if (k < 0) { this.drop(wall.box); for (const m of ropes) m.visible = !(m.userData.off = true); } cp.goal = k < 0 ? 'All correct! Go on' : `${ask(rows[k].k)} Jump on the answer`; };
    cp.work = ['table', 'table'];
    ks.forEach((k, r) => {
      const row = { k, miss: 0, cells: [], right: k * table }, ff = f0 + 1.7 + r * 2.7; row.sign = this.label(ask(k), 0, ff + 1.1, T + 2.5, { flat: false, size: .85, wide: 3.4, bg: '#ffc247' });
      [-2.5, 0, 2.5].forEach(x => { const ref = { thin: true, x }; row.cells.push(ref); this.step(x, ff, size, size, T, STONE, ref);
        ref.land = p => { if (ref.gone || this.wet) return; const early = rows.slice(0, r).some(o => !o.done);
          if (ref.n === row.right && !early) { if (row.done) return; row.done = true; play('place'); row.clean = !row.miss; if (rows.every(o => o.clean)) this.onStones?.(); note('stones', 'right', { ask: ask(k), go: row.miss }); toast(`${table} × ${k} = ${ref.n}`, 1500, 'good'); this.hold = { wx: X + x, f: ff, top: T }; show(); this.onRow?.(); }
          else { if (!early) { note('stones', 'wrong', { ask: ask(k), right: row.right, said: ref.n, go: row.miss }); row.miss++; } toast(early ? 'Don\'t skip a row!' : `${table} × ${k} is not ${ref.n}.`, 4000, 'bad'); this.trip(p); this.sink(ref, .05, () => { if (!early) fill(); }); } }; });
      const fill = () => { const keep = [this.cx, this.top]; this.cx = X - X0; this.top = T; const right = row.right, ns = shuffle([pick([right - table, right + table].filter(n => n > 0)), pick([right - 2, right - 1, right + 1, right + 2])]);
        // The right stone is never more than one column away from the ones before and after it, so every jump is possible.
        const cols = [0, 1, 2].filter(c => [rows[r - 1], rows[r + 1]].every(o => !o || Math.abs(o.col - c) < 2)); row.col = pick(cols); ns.splice(row.col, 0, right);
        row.cells.forEach((c, i) => { c.n = ns[i]; if (c.tag) { this.g.remove(c.tag); c.tag.geometry.dispose(); c.tag.material.map.dispose(); c.tag.material.dispose(); } c.tag = this.label(ns[i], c.x, ff, T + .03, { size: size * .78 }); }); [this.cx, this.top] = keep; };
      fill(); rows.push(row); this.ways.push({ row, table, f: ff, top: T, lane: this.lane, get wx() { return X + row.cells.find(c => c.n === row.right).x; } });
    }); show();
  }
  // A wrong choice stops the player, so there is no time to jump off before it sinks.
  trip(p) { this.fault = true; p.vx = p.vz = p.want = 0; p.stun = .9; }
  sink(ref, wait, back) { if (ref.gone) return; ref.gone = true; const s = { t: -wait }, parts = ref.parts || [ref.mesh, ...(ref.tag ? [ref.tag] : [])], ys = parts.map(p => p.position.y);
    const o = { move: dt => { s.t += dt; if (s.t < 0) return parts.forEach((p, i) => p.position.y = ys[i] - .04 + Math.sin(s.t * 60) * .04); if (!s.down) { s.down = true; this.drop(ref.box); play(ref.soft ? 'bump' : 'no'); } parts.forEach((p, i) => p.position.y = ys[i] - s.t * s.t * 9);
      if (s.t > (ref.tag ? 1 : 1.6)) { parts.forEach((p, i) => p.position.y = ys[i]); this.moving = this.moving.filter(m => m !== o); if (back) { this.lift(ref.box); ref.gone = false; back(); } else parts.forEach(p => p.userData.off = !(p.visible = false)); } } }; this.moving.push(o); }
  // A narrow log with swinging bags of leaves. at: how far along each bag hangs.
  beam(len, w, at, speed = 2) {
    const f0 = this.gap(len), T = this.top; for (let i = 0; i < len; i += 2) this.mesh(0, f0 + i + 1, w, .55, 2, T - .275, WOOD[(i / 2) % 2]); this.solid(0, f0 + len / 2, w, len, T, .55); this.way(0, f0 + .8);
    at.forEach((a, i) => { const b = this.bag(f0 + a, i * 1.6, speed); this.way(0, f0 + a - 1.5, T, { bag: b }); }); this.spark(0, f0 + len / 2, 1); this.way(0, f0 + len - .6);
  }
  bag(f, phase, sp) {
    const X = this.X, T = this.top, len = 3.3, h = T + 4.3, rope = this.mesh(0, f, .08, len, .08, h, 0xe0c48c), b = this.mesh(0, f, .95, 1, .95, 1, 0xb5792f), band = this.mesh(0, f, .99, .2, .99, 1, 0xd9480f); let cool = 0; if (this.hard) sp *= 1.25;
    for (const s of [-3.4, 3.4]) this.mesh(s, f, .4, 6.5, .4, T + 1.2, 0x5a4030); this.mesh(0, f, 7.2, .35, .35, h + .1, 0x5a4030);
    const o = { f, wx: X, x: 0, v: 0, move: (dt, p) => { const a = .85 * Math.sin(this.clock * sp + phase); o.v = Math.cos(this.clock * sp + phase); o.x = Math.sin(a) * len; const y = h - Math.cos(a) * len;
      b.position.set(X + o.x, y, -f); band.position.copy(b.position); rope.position.set(X + o.x / 2, (h + y) / 2, -f); rope.rotation.z = b.rotation.z = band.rotation.z = a; cool -= dt;
      if (cool < 0 && !p.stun && Math.hypot(p.x - b.position.x, p.z - b.position.z) < .72 && p.y + 1.4 > y - .5 && p.y < y + .5) { cool = 1; play('bump'); p.knock(Math.sign(o.v) || 1); toast('Whoops! Wait until the bag has swung past.', 2200); } } };
    this.moving.push(o); return o;
  }
  rafts(n, speed = 1.05) { const f = this.gap(n * 3 + 1 + (n > 2 ? 1 : 0)); for (let i = 0; i < n; i++) { this.raft(f + 2 + i * 3.2, i * 1.4, speed * (this.hard ? 1.3 : 1)); this.spark(i % 2 ? 1.2 : -1.2, f + 2 + i * 3.2, 1); } }
  raft(f, phase, sp) { const X = this.X, ref = { thin: true, dx: 0, f }, m = this.step(0, f, 2.3, 2, this.top, this.raftCols || WOOD, ref); ref.wx = X; ref.move = () => { const x = X + Math.sin(this.clock * sp + phase) * 2.3; ref.dx = x - m.position.x; m.position.x = x; ref.box.x0 += ref.dx; ref.box.x1 += ref.dx; ref.wx = x; }; this.moving.push(ref); this.ways.push({ f, top: this.top, raft: ref, lane: this.lane, get wx() { return ref.wx; } }); }
  // Old planks that drop soon after they are stepped on.
  crumble(xs, wait = .65) { const f = this.gap(Math.ceil(xs.length * 2.6 + 1)); xs.forEach((x, i) => { const ref = { thin: true, soft: true }, ff = f + 1.6 + i * 2.6; this.step(x, ff, 1.8, 1.7, this.top, [0xc98d4e, 0xb97f44], ref); ref.land = () => { if (!ref.gone) this.sink(ref, this.hard ? wait * .7 : wait, () => {}); }; if (i % 2) this.spark(x, ff, 1); this.way(x, ff); }); }
  // Rocks that lead up to a higher part of the trail.
  climb(n, rise = .95) { const f = this.gap(Math.ceil(n * 2.5 + 1)), T = this.top; for (let i = 0; i < n; i++) { const x = i % 2 ? 1 : -1, y = T + rise * (i + 1); this.step(x, f + 1.6 + i * 2.5, 2.2, 1.9, y, STONE); this.way(x, f + 1.6 + i * 2.5, y); if (i % 2) this.spark(x, f + 1.6 + i * 2.5, rise * (i + 1) + 1); } this.top = Math.round((T + rise * n) * 2) / 2; }
  // Logs that roll down the hill. Jump over them!
  rollers(len, climb, n, sp = 4) {
    const f0 = this.path(len, { climb }), X = this.X, lane = this.lane; const topAt = f => (this.rows.get(Math.floor(f)) || []).find(r => r.lane === lane)?.top ?? 0;
    for (let i = 0; i < n; i++) { const m = this.mesh(0, f0 + len, 5.6, .8, .8, topAt(f0 + len - 1) + .4, 0x8a5a33), L = len - 1; let cool = 0; const o = { roll: true, lane, f: 0, move: (dt, p) => { const f = f0 + len - .6 - ((this.clock * sp * (this.hard ? 1.3 : 1) + i * L / n) % L); o.f = f; const y = topAt(f); m.position.set(X, y + .4, -f); m.rotation.x = -this.clock * 7; cool -= dt;
      if (cool < 0 && Math.abs(-p.z - f) < .62 && Math.abs(p.x - X) < 3.2 && p.y < y + .7 && p.y > y - 1) { cool = 1; play('bump'); p.vz = 7; p.vy = 4.5; p.stun = .5; p.ground = null; toast('Bonk! Jump over the rolling logs.', 2200); } } }; this.moving.push(o); }
    this.spark(0, f0 + len / 2, climb / 2 * 0 + 1.8 - climb / 2);
  }
  choice(kinds, build) { shuffle(kinds).forEach((k, i) => build(k, [-3.2, 0, 3.2][i])); }
  // A wrong tower or bridge comes back after it breaks, so the sign has to be read.
  loose(ref, why) { ref.land = p => { if (ref.gone) return; note('signs', 'wrong', { why }); toast(why, 6000, 'bad'); this.trip(p); this.sink(ref, .05, () => {}); }; }
  towers(kinds) {
    const f = this.gap(7), T = this.top;
    this.choice(kinds, (k, x) => { [1, 2, 3].forEach(n => { const ref = {}; this.step(x, f + 1.2 + (n - 1) * 2, 1.7, 1.7, T + n, k.cols, ref); if (k.safe) { if (n === 3) ref.land = () => note('signs', 'done'); } else if (n > 1) this.loose(ref, k.why); if (k.safe) this.way(x, f + 1.2 + (n - 1) * 2, T + n); });
      if (k.flag) { this.mesh(x + .7, f + 1.2, .1, 1.6, .1, T + 1.8, 0x7a5230); this.mesh(x + .35, f + 1.2, .7, .45, .06, T + 2.4, 0xd64933); } });
    this.top = T + 3;
  }
  bridges(kinds) {
    const f = this.gap(9), T = this.top;
    this.choice(kinds, (k, x) => {
      const g = k.gap ? 1.5 : 0, half = (f0, len, ref) => { const parts = []; for (let i = 0; i < len / .75; i++) parts.push(this.mesh(x, f0 + .375 + i * .75, 1.7, .22, .66, T - .11, pick(WOOD))); if (ref) ref.parts = parts; this.solid(x, f0 + len / 2, 1.7, len, T, .3, ref); };
      half(f + g, 4.5 - g); const ref = {}; half(f + 4.5, 4.5, ref); if (k.safe) ref.land = () => note('signs', 'done'); else this.loose(ref, k.why);
      for (const s of [-.95, .95]) for (let i = 0; i < 4; i++) { const ff = f + .4 + i * 2.7; this.mesh(x + s, ff, .16, .9, .16, T + .4, 0x7a5230); if (k.lamps) this.mesh(x + s, ff, .3, .3, .3, T + 1, 0xffc247, true); if (k.flowers) this.mesh(x + s, ff, .32, .22, .32, T + .95, pick([0xf08a7a, 0xffffff, 0xf7b0d0])); }
      if (k.safe) this.way(x, f + g + .6), this.way(x, f + 8.4);
    });
  }
  // A stone gate across the path. It only opens when its questions are answered.
  // A key door asks about the story and hides one of the three keys for the chest.
  gate(title, topics, key = 0) {
    this.cp(key ? `Open the key door: key ${key} of 3` : topics.length > 1 ? 'Answer the questions to open the gate' : 'Answer the question to open the gate'); const f = this.path(5) + 4, T = this.top, ref = {}, g = { title, topics, key, parts: [] };
    for (const x of [-2.4, 2.4]) this.solid(x, f, 1.7, .9, T + 9, 9);
    this.boxes3([[this.X - 2.4, T + 3.4, f, 1.7, 3.4, .9, 0x95a099], [this.X + 2.4, T + 3.4, f, 1.7, 3.4, .9, 0x95a099], [this.X, T + 3.85, f, 6.6, .7, 1, 0x8a9690]], f, this.see);
    g.parts = [this.mesh(0, f, 3.2, 3.2, .4, T + 1.6, 0x8a5a33), this.mesh(0, f - .22, 3.2, .25, .06, T + .6, 0x6b4426), this.mesh(0, f - .22, 3.2, .25, .06, T + 2.8, 0x6b4426), this.label(key ? `Key ${key}` : '?', 0, f - .26, T + 1.7, { flat: false, size: key ? 1.1 : 1.7, wide: key ? 2 : 1, bg: key ? '#bfe9f7' : '#ffc247' })]; this.solid(0, f, 3.2, .4, T + 9, 9, ref);
    ref.touch = () => { if (!g.open && !g.asked) this.onGate?.(g); };
    g.lift = () => { g.open = true; this.drop(ref.box); play('check'); let t = 0; const o = { move: dt => { t += dt; for (const m of g.parts) m.position.y += dt * 3.6; if (t > 1) { for (const m of g.parts) m.visible = !(m.userData.off = true); this.moving = this.moving.filter(z => z !== o); } } }; this.moving.push(o); };
    this.path(4);
  }
  // A place to build. The way stays shut until every space is filled.
  site(kind, event) {
    const q = plan(kind, this.hard), w = q.w, steps = kind === 'steps', c = this.cp(q.goal, { event }); const f0 = this.path(5, { quiet: true }) + 5, T = this.top, X = this.X, ref = {}, slots = [], tags = [];
    const s = { plan: q, slots, empty: () => slots.filter(o => !o.full) }, board = [this.mesh(-2.2, f0 - .3, .2, 1.5, .2, T + .75, 0x7a5230), this.mesh(2.2, f0 - .3, .2, 1.5, .2, T + .75, 0x7a5230), this.mesh(0, f0 - .3, 4.8, .3, .12, T + .4, 0xd9480f), this.label('Build!', 0, f0 - .4, T + 1.15, { flat: false, size: .9, wide: 3, bg: '#ffc247' })];
    this.solid(0, f0 - .3, 6, .3, T + 9, 9, ref); ref.touch = () => { if (!s.done && !s.busy) this.onSite?.(s); };
    this.ghost ??= new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .34, depthWrite: false });
    // Steps have wider blocks, so there is room to land on each one.
    const B = steps ? 1.4 : 1, slot = (i, j, y) => { const o = { x: (i - (w - 1) / 2) * B, f: f0 + (j + .5) * B, y: T + y - .5 }; o.m = this.mesh(o.x, o.f, B * .9, steps ? .9 : .12, B * .9, steps ? o.y : T - .06, 0xffffff); o.m.material = this.ghost; o.m.castShadow = o.m.receiveShadow = false; o.m.userData.slot = o; slots.push(o); };
    if (steps) {
      const n = this.ways.length; this.path(q.high * B + .5 | 0, { quiet: true }); this.ways.length = n; for (let j = 0; j < q.high; j++) for (let y = 1; y <= j + 1; y++) for (let i = 0; i < w; i++) slot(i, j, y);
      this.solid(0, this.f + .5, 6, 1, T + q.high, q.high + 1); this.top = T + q.high;
    } else { this.gap(q.len); for (let j = 0; j < q.len; j++) for (let i = 0; i < w; i++) slot(i, j, 0); }
    const n = steps ? q.high : q.len, side = (steps ? 1 : -1) * (w / 2 * B + .6), mid = f0 + n * B / 2; (this.clear ??= []).push([X, mid, steps ? 13 : 9]);
    for (let j = 0; j < n; j++) { const t = this.label(steps ? j + 1 : (j + 1) * (q.each || w), side, f0 + (j + .5) * B, T + .12, { size: .8, bg: '#ffc247' }); t.visible = false; t.userData.off = true; tags.push(t); this.way(0, f0 + (j + .5) * B, steps ? T + j + 1 : T); }
    // The numbers beside the work. The last one is the answer to a bridge, so it only shows after the third mistake.
    s.hint = n => tags.slice(0, steps || n > 2 ? tags.length : n > 1 ? -1 : 2).forEach(t => { t.visible = true; t.userData.off = false; });
    // Where the camera sits while building.
    s.desk = steps ? { at: [X, T + q.high * .45, -mid], yaw: .95, pitch: .5, d: 7.5 + q.high * 1.1 } : { at: [X, T, -mid], yaw: 0, pitch: 1.02, d: 6 + q.len };
    s.put = this.putBlock(B);
    s.find = this.findSlot(slots);
    s.start = () => { s.busy = true; for (const m of board) m.visible = !(m.userData.off = true); };
    s.finish = () => { s.done = true; c.goal = steps ? 'Jump up your steps' : 'Cross your bridge'; this.drop(ref.box); for (const t of tags) t.visible = !(t.userData.off = true); this.world.burst(X, T + 1, -mid, [0xffc247, 0xffffff, 0x3f7fc4], 24); if (steps) for (let j = 0; j < n; j++) this.box(X, f0 + (j + .5) * B, w * B, B, T + j + 1, j + 1); else this.box(X, mid, w, n, T, 1); };
    for (const i of q.left) s.put(slots[i], ['wood', pick(WOOD)]); this.path(4, { quiet: true }); return s;
  }
  putBlock(B) { return (o, [, c, glow]) => { o.full = true; o.m.material = glow ? this.glowMat(c) : this.colMat(c); o.m.castShadow = o.m.receiveShadow = true; o.m.scale.set(B, 1, B); o.m.position.y = o.y + 1.6; this.drops.push(o); }; }
  // The lowest empty space under a finger.
  findSlot(slots) { return (px, py) => { this.world.aim(px, py); const hit = this.world.ray.intersectObjects(slots.map(o => o.m))[0]?.object.userData.slot; return hit && slots.find(o => !o.full && o.x === hit.x && o.f === hit.f); }; }
  box(x, f, w, d, top, h) { this.lift({ x0: x - w / 2, x1: x + w / 2, z0: -f - d / 2, z1: -f + d / 2, y0: top - h, y1: top }); }
  tunnel(len, to = this.cx) { const f = this.path(len, { hw: 1, cliff: 4, to }); const l = []; for (let i = 0; i < this.f - f; i += 2) { const r = this.rows.get(f + i).at(-1), x = X0 + r.cx; l.push([x - .85, r.top + 1.3, f + i + .5, .3, 1.3, .5, 0x7f8a86], [x + .85, r.top + 1.3, f + i + .5, .3, 1.3, .5, 0x7f8a86], [x, r.top + 1.6, f + i + .5, 2.3, .3, .5, 0x95a099]); if (i % 4 === 0) { this.cx = r.cx; this.mesh(.8, f + i + 1.4, .2, .3, .2, r.top + .15, 0x9ff5d8, true); this.mesh(.8, f + i + 1.4, .42, .14, .42, r.top + .36, 0x5fd6c4, true); } } this.cx = to; this.boxes3(l, f + len / 2); this.zones.push([f - .3, this.f + .3, this.lane]); this.spark(0, f + Math.floor(len / 2) + .5, .7); }
  zip(len, drop, more = {}) {
    const f0 = this.f - .8, y0 = this.top, f1 = this.f + len + 1.5, y1 = y0 - drop, L = Math.hypot(f1 - f0, drop), T = this.top; this.top = y1; this.gap(len, { fly: true }); this.top = T;
    const m = this.mesh(0, (f0 + f1) / 2, .07, .07, L, (y0 + y1) / 2 + 2.15, 0xf6f3ea); m.rotation.x = -Math.atan2(drop, f1 - f0); m.userData.f = undefined;
    for (const [f, y] of [[f0 - .2, y0], [f1 + 1.2, y1]]) for (const s of [-1, 1]) this.mesh(s * .9, f, .3, 3, .3, y + 1.2, 0x7a5230);
    const fox = { f0, y0, f1, y1, wx: this.X, u: -1, grip: this.mesh(0, f0, .7, .14, .14, y0 + 1.75, 0xd9480f), lane: this.lane, ...more }; this.foxes.push(fox); this.way(0, f0, y0, { zip: fox });
    for (const u of [.25, .5, .75]) this.spark(0, f0 + (f1 - f0) * u, -drop * u + .9); this.top = y1;
  }
  // --- forks ---------------------------------------------------------------------------
  // Each route runs beside the others through the trees, and they all meet again.
  fork(sign, routes, { event } = {}) {
    const three = routes.length > 2, s0 = three ? [-8, 0, 8] : [-5, 5], away = three ? [-23, 0, 23] : [-16, 16], hw = three ? 11 : 8;
    this.path(3, { hw: 5 }); const c = this.cp('Choose a path', { sign, event, fork: true }); this.path(8, { hw });
    const f0 = this.f, cx = this.cx, T = this.top, land = this.land, ends = [];
    routes.forEach((r, i) => {
      this.f = f0; this.cx = cx + s0[i]; this.top = T; this.lane = r.id; this.land = r.land || land; this.way(0, f0 - .45);
      this.mesh(-2.4, f0 + .6, .2, 2, .2, T + 1, 0x7a5230); this.mesh(-1.4, f0 + .4, 3.3, 1.35, .16, T + 2.1, r.col); this.label(r.short, -1.4, f0 + .3, T + 2.4, { flat: false, size: .72, wide: 4, bg: '#0000', fg: '#ffffff' }); this.label(r.tip, -1.4, f0 + .3, T + 1.8, { flat: false, size: .46, wide: 7, bg: '#0000', fg: '#ffe7a8' });
      this.path(14, { to: cx + away[i] }); this.cp(r.goal, { route: r.id }); this.path(3); r.build(); ends.push({ f: this.f, cx: this.cx, top: this.top });
    });
    const back = ends.map((e, i) => Math.ceil(Math.abs(e.cx - cx - s0[i]) * 1.35)), topEnd = Math.max(...ends.map(e => e.top)), join = Math.max(...ends.map((e, i) => e.f + Math.abs(topEnd - e.top) * 3 + back[i]));
    routes.forEach((r, i) => { Object.assign(this, ends[i]); this.lane = r.id; this.land = r.land || land; this.path(join - this.f - back[i], { climb: topEnd - this.top }); this.path(join - this.f, { to: cx + s0[i] }); });
    this.lane = null; this.land = land; this.f = join; this.cx = cx; this.top = topEnd; this.cp('Keep going!', { merge: true, quiet: true }); this.path(7, { hw });
    return c;
  }

  // --- the whole trail ------------------------------------------------------------------
  build() {
    const h = this.hard, S = SIGNS, [a, b, c] = h ? [6, 4, 8] : [4, 3, 6];
    const key = n => this.gate('Key door', [ASK.keys[n - 1]], n);
    const table = (t, n, size) => { this.cp('Jump on the answers'); this.path(4); this.stones(t, partners(t, n), size); this.path(3); };
    // Level 1: the edge of the forest.
    this.level = 1; this.path(4); this.cp('Follow the trail into the forest', { event: 'start' }); this.path(7, { to: -3 }); this.path(8, { to: 2 }); this.cp('Jump over the fallen logs'); this.hurdles(2); this.cp('Hop across the stream'); this.path(3); this.hops([[0], [1, .2], [-.5, .3]]); this.path(3, { quiet: true }); this.gate('The first gate', ['maths']); this.path(6, { to: -2 });
    this.fork(S.fork1, [
      { id: 'stream', tip: 'Numbers and rafts', short: 'Stream', col: 0x2f7fa8, goal: 'Follow the stream', build: () => { table(a, 4); this.path(6, { to: this.cx - 3 }); this.cp('Ride the moving rafts'); this.path(3); this.rafts(2, .85); this.path(4); } },
      { id: 'giants', tip: 'Logs and a big bag', short: 'Giants', col: 0x7a5230, goal: 'Jump over the giant logs', build: () => { this.hurdles(2); this.cp('Walk the log. Dodge the bag!'); this.path(3); this.beam(10, h ? .8 : 1.3, [5], 1.6); this.path(6, { to: this.cx + 3 }); this.cp('Run! The planks fall'); this.path(3); this.crumble([0, 1, 0], .85); this.path(4); } }
    ], { event: 'dark' });
    this.gate('The forest gate', ['read']);
    // Level 2: the deep forest.
    this.level = 2; this.land = 'deep'; this.path(10, { to: 4 }); this.cp('Look inside the hut', { event: 'hut' }); this.hutAt = [this.X - 8, this.f + 5]; this.path(12, { hw: 4 }); this.path(8, { to: 0 }); this.site('bridge', 'build');
    this.fork(S.fork2, [
      { id: 'falls', tip: 'Rafts and numbers', short: 'Waterfall', col: 0x2f7fa8, goal: 'Walk to the waterfall', build: () => { this.cp('Ride the rafts past the waterfall'); this.path(3); this.gapStyle = { falls: true, cliff: 9 }; const f = this.f; this.rafts(4, 1.1); this.fallsAt = [this.X + 6.6, f, this.f, this.top]; this.gapStyle = null; key(1); this.path(6, { to: this.cx - 3 }); table(b, 5, 1.7); } },
      { id: 'tunnels', tip: 'Crawl in the dark', short: 'Tunnels', col: 0x6b5a4a, goal: 'Find the tunnel', build: () => { this.cp('Crawl through the wombat tunnel'); this.path(2); this.tunnel(9, this.cx + 3); this.path(3); key(1); this.path(2); this.tunnel(9, this.cx - 3); this.path(3); this.cp('Hop over the underground pool'); this.path(3); this.hops([[1], [-1, .4], [1, .6], [0, .3]]); this.path(3); } },
      { id: 'trees', tip: 'Climb and zip line', short: 'Treetops', col: 0x2f8a55, goal: 'Find the towers', build: () => { this.cp(S.towers.goal, { sign: S.towers }); this.path(4, { hw: 5 }); this.towers(S.towers.kinds); this.path(5); this.cp('Walk the log. Dodge the bags!'); this.gapStyle = { deep: true }; this.path(2); this.beam(10, h ? .75 : 1.1, [3.4, 7.2], 1.9); this.gapStyle = null; this.path(3); key(1); this.cp('Ride the zip line!'); this.path(3); this.zip(24, 3); this.path(6); } }
    ]);
    this.gate('The mountain gate', ['read']);
    // Level 3: the mountain.
    this.level = 3; this.land = 'mount'; this.path(12, { climb: 2, to: -3 }); this.gapStyle = { deep: true }; this.site('repair'); this.gapStyle = null; this.path(6, { to: 0 });
    this.fork(S.fork3, [
      { id: 'cliff', tip: 'Rolling logs', short: 'Cliff', col: 0x8a5a33, goal: 'Climb the cliff path', build: () => { this.cp('Jump over the rolling logs'); this.path(3); this.rollers(20, 3, 2, 4); this.path(3); key(2); this.gapStyle = { deep: true }; this.cp('Walk the log. Dodge the bags!'); this.path(3); this.beam(14, h ? .7 : 1, [3.5, 7, 10.8], 2.4); this.path(3); this.gapStyle = null; key(3); this.gapStyle = { deep: true }; this.cp('Run! The planks fall fast'); this.path(3); this.crumble([0, 1.3, 0, -1.3, 0], .5); this.gapStyle = null; this.path(3); } },
      { id: 'ravine', tip: 'Tricky bridge', short: 'Ravine', col: 0x4a5a78, goal: 'Go down to the bridges', build: () => { this.gapStyle = { deep: true }; this.cp(S.bridges.goal, { sign: S.bridges }); this.path(4, { hw: 5 }); this.bridges(S.bridges.kinds); this.gapStyle = null; this.path(3); key(2); table(c, 5, 1.6); key(3); this.cp('Climb out of the ravine'); this.path(3); this.climb(4); this.path(3); } }
    ]);
    // The summit, the chest and the last zip line down to camp.
    this.gate('The summit gate', ['maths']); this.level = 4; this.path(6, { climb: 1 }); this.site('steps'); this.cp('Open the locked chest', { event: 'chest' }); this.chestAt = [this.X + 1.8, this.f + 4, this.top]; this.path(9, { hw: 5 });
    // The moths chase the ember down to the zip line.
    this.cp('Run! The moths want the ember!', { chase: true }); this.path(7, { quiet: true, to: 3 }); this.hurdles(3); this.hops([[1], [-.8, .2], [.8, .4], [0, .2]]); this.path(6, { quiet: true, to: 0 }); this.hurdles(1); this.path(3); this.cp('Ride the last zip line to camp!'); this.path(4); this.summit = this.f; this.zip(62, this.top); this.path(4); this.end = this.f - 1; this.path(34, { hw: 6 }); this.props();
  }
  buildCaves() { this.caves === 'castle' ? gallop(this) : this.caves === 'desert' ? sands(this) : this.caves === 'sea' ? dive(this) : this.caves === 'sky' ? soar(this) : this.caves === 'snow' ? trek(this) : this.caves === 'marsh' ? wade(this) : this.caves === 'fire' ? burn(this) : dig(this); this.props(); }
  buildDay() { lay(this); this.summit = this.f; this.zip(62, this.top); this.path(4); this.end = this.f - 1; this.path(34, { hw: 6 }); this.props(); }
  props() {
    const at = (x, f) => { this.cx = x - X0; return f; };
    // The ranger's hut beside the trail.
    if (this.hutAt) { const [x, f] = this.hutAt, T = this.floorAt(x, f), l = []; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (Math.abs(a) === 2 || Math.abs(b) === 2) for (let y = 0; y < 3; y++) if (!(a === 2 && b === 0 && y < 2)) l.push([x + a, T + y + 1, f + b, 1, 1, 1, y % 2 ? 0xa86f42 : 0xb67c4b]); for (let i = 0; i < 4; i++) l.push([x, T + 3.9 + i * .8, f, 7 - i * 2, .8, 7, i % 2 ? 0x9c3f33 : 0xb14a3b]); l.push([x, T + .1, f, 5, 2, 5, 0x8a5a33]); this.boxes3(l, f); at(x, f); for (const b of [-1.05, 1.05]) this.mesh(2.52, f + b, .06, .8, .8, T + 1.6, 0xffd98a, true); (this.clear ??= []).push([x, f, 5]); }
    if (this.chestAt) { const [x, f, T] = this.chestAt; at(x, f); this.mesh(0, f, 1.3, .7, .8, T + .35, 0x8a5a33); this.lid = this.mesh(0, f, 1.35, .3, .85, T + .85, 0xa8713f); this.mesh(0, f - .45, .25, .3, .1, T + .65, 0xffc247); this.solid(0, f, 1.3, .8, T + 1, 1); this.world.mothAt = [x, -f, T]; }
    // Water sliding down the cliff.
    if (this.fallsAt) { const [x, f0, f1, T] = this.fallsAt, n = 90, m = new THREE.InstancedMesh(this.world.cube, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 }), n), t = new THREE.Matrix4(), col = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, col.set(pick([0xbfe9f7, 0x8fd0ea, 0xe8f8ff]))); m.frustumCulled = false; this.add(m, (f0 + f1) / 2); const mid = (f0 + f1) / 2, span = f1 - f0 - 3;
      this.moving.push({ move: () => { for (let i = 0; i < n; i++) { const u = (this.clock * .55 + rnd(i, 1)) % 1; t.makeScale(.3, 1.6, .8).setPosition(x - .2 - u * u * 1.1 - rnd(i, 3) * .3, T + 9.5 - u * 11, -(mid + (rnd(i, 2) - .5) * span)); m.setMatrixAt(i, t); } m.instanceMatrix.needsUpdate = true; } }); at(x, f0); this.mesh(-.6, mid, 1.8, .3, span + .6, T - 1.15, 0xe8f8ff, true); }
    // Camp lights at the very end.
    at(X0, 0); this.cx = this.rows.get(this.end)[0].cx; for (const [x, c] of [[-4.5, 0xe8663c], [4.5, 0x3f8fc4]]) for (let y = 0; y < 3; y++) this.mesh(x, this.end + 4.5, 2.6 - y * .85, .55, 3, .28 + y * .55, c); this.mesh(0, this.end + 5.5, .7, .7, .7, .35, 0xff9a2c, true);
    // Silver dust, a clue that runs beside the path. In the marsh there are wet footprints instead, and in the snow there are huge ones.
    const wet = this.caves === 'marsh', huge = this.caves === 'snow';
    const d = []; for (const [f, rs] of this.rows) for (const r of rs) if (huge) { if (!r.gap && r.hw >= 3 && f > 60 && f < this.yeti.f0 && f % 3 === 0) d.push([X0 + r.cx + (f % 2 ? .75 : -.75), r.top + .03, f + .5, .55, .04, 1, 0xa9c4d6]); } else if (this.caves !== 'desert' && !r.gap && f > 60 && f < this.summit && rnd(f, r.cx) > .72) d.push([X0 + r.cx + (rnd(f, 2) - .5) * r.hw * 1.4, r.top + (wet ? .03 : .1), f + rnd(f, 3), ...(wet ? [.26, .04, .34, 0x2f4a4a] : [.13, .13, .13, 0xe8f2ff])]);
    for (let i = 0; i < d.length; i += 20) this.boxes3(d.slice(i, i + 20), d[i][2], this.dustMat ??= new THREE.MeshBasicMaterial(), false);
  }

  // Animals live on the open parts of the path. Each one has its own fact to find.
  herd() {
    if (this.caves === 'fire' || this.caves === 'sky') return; // The flyers and the shadow moths live here instead.
    const who = { edge: ['cow', 'chicken', 'kangaroo'], deep: ['wombat', 'chicken', 'bat', 'cow', 'kangaroo'], mount: ['kangaroo', 'bat', 'wombat', 'cow'], cave: ['bat', 'wombat'], marsh: ['duck', 'wombat', 'duck', 'bat', 'duck'], snow: ['hare', 'goat', 'hare'], ice: ['hare'], beach: ['penguin'], dune: ['camel', 'devil'] }, rate = { edge: 1.1, deep: 1.35, mount: 1.6, cave: 1.5, marsh: 1.45, snow: 1.15, ice: 1.15, beach: 1, dune: 1 }, n = {}, turn = {}, last = {};
    for (const s of this.spots.filter(s => who[s.land] && s.f < this.end && (!s.lane || s.f > this.cps.find(c => c.route === s.lane).f) && !this.cps.some(c => c.lane === s.lane && Math.abs(c.f - s.f) < 2.5))) {
      if (s.f - (last[s.lane] ?? -99) < 9) continue; last[s.lane] = s.f; const r = this.rows.get(s.f).find(r => r.lane === s.lane), list = who[s.land]; turn[s.land] = (turn[s.land] ?? -1) + 1; const kind = list[turn[s.land] % list.length], i = n[kind] = (n[kind] ?? -1) + 1;
      for (let k = 0; k < (/chicken|duck|penguin/.test(kind) ? 3 : 1); k++) { const a = new Animal(kind, X0 + r.cx, r.top, -(s.f + .5) - (k ? (k - 1.5) * 1.6 : 0), { id: `${kind}-${i % ANIMALS[kind].facts.length}`, size: k ? .8 : 1, mark: !k, wild: !!ANIMALS[kind].wild, rate: rate[s.land] * (this.hard ? 1.2 : 1) }); a.lane = s.lane; a.f = s.f + .5; if (!a.wild) a.g.position.x += (rnd(s.f, k) - .5) * 3.4; this.add(a.g, s.f); this.animals.push(a); }
    }
  }
  // Trees, banks and water, filled in around whatever trail was built.
  forest() {
    const max = Math.max(...this.rows.keys());
    for (let c = this.from; c <= max; c += 20) {
      const ground = [], trees = [], water = [], glow = [];
      for (let f = c; f < Math.min(c + 20, max + 1); f++) for (const r of this.rows.get(f) || []) {
        const L = LAND[r.land]; if (r.magma) { glow.push([X0 + r.cx, r.top - 1.35 + rnd(f, 9) * .08, f + .5, 13, .5, 1.02, pick([0xff7a1c, 0xff8d24, 0xf56a14, 0xffa52e])]); continue; } if (r.sand) { if (r.sand !== 'pit') { const fly = r.sand === 'fly'; for (let a = -6; a < 7; a++) ground.push([X0 + r.cx + a, r.top - (fly ? 0 : 6) + Math.round(rnd(Math.floor(a / 2), Math.floor(f / 3), 9) * 2) * .25, f + .5, 1, 3, 1, pick(LAND.dune.side)]); } continue; } if (r.gap) { water.push([X0 + r.cx, r.top - (r.deep ? 6 : 1.35) + rnd(f, 9) * .05, f + .5, 13, .5, 1.02, pick(r.land === 'marsh' ? MURK : [0x3f9fc2, 0x49a8ca, 0x3a97ba])]); ground.push([X0 + r.cx, r.top - (r.deep ? 7 : 2.4), f + .5, 13, 1, 1, 0x4a5a50]); continue; }
        for (let i = 0; i < r.hw * 2; i++) { const x = r.cx - r.hw + .5 + i, edge = Math.abs(x - r.cx) > Math.min(r.hw, 3) - 1.2 + rnd(x, f) * .9; ground.push([X0 + x, r.top, f + .5, 1, 9, 1, (edge ? L.side : L.path)[Math.floor(rnd(x, f, 4) * (edge ? 3 : 2))]]); if (edge && r.hw > 1 && rnd(x, f, 7) > .8) trees.push([X0 + x, r.top + .3, f + .5, .3, .3, .3, pick(r.land === 'fire' ? L.trunk : r.land === 'snow' || r.land === 'ice' ? L.side : [L.leaf[1], 0xffe08a, 0xf08a7a])]); }
      }
      for (let f = c; f < Math.min(c + 20, max + 1); f += 2) {
        const near = this.rows.get(f) || [], nx = this.rows.get(f + 1) || near, lo = Math.floor(Math.min(...near.map(r => r.cx)) / 2) * 2 - 24, hi = Math.max(...near.map(r => r.cx)) + 24;
        for (let x = lo; x < hi; x += 2) {
          const d2 = this.away(near, x + 1), dn = this.away(nx, x + 1);
          if (d2.r.wide && d2.r.land === 'marsh' && d2.d < 15) { water.push([X0 + x + 1, d2.r.top - 1.35, f + 1, 2, .5, 2, pick(MURK)]); ground.push([X0 + x + 1, d2.r.top - 2.4, f + 1, 2, 1, 2, 0x34504a]); const q = rnd(x, f, 16); if (q > .9) trees.push([X0 + x + 1, d2.r.top - 1.28, f + 1, 1.5, .1, 1.4, pick(LILY)]); else if (q < .12 && d2.d > 3) this.reeds(trees, X0 + x + 1, d2.r.top - 1.4, f + 1); continue; }
          if (d2.r.wide && d2.d < 15 && d2.d > 0) { glow.push([X0 + x + 1, d2.r.top - 1.4, f + 1, 2, .5, 2, pick([0xff7a1c, 0xff8d24, 0xf56a14])]); if (rnd(x, f, 16) > .86) trees.push([X0 + x + 1, d2.r.top - .9, f + 1, 1.5, .6, 1.4, 0x483639]); continue; }
          if (Math.min(d2.d, dn.d) > 3) { const top = this.side(d2, x + 1, f + 1), L = skin(d2); ground.push([X0 + x + 1, top, f + 1, 2, 11, 2, d2.r.land === 'mount' && d2.d > 6 ? pick([0x9aa5a0, 0x8a958f]) : L.side[Math.floor(rnd(x, f) * 3)]]); this.tree(trees, glow, x + 1, f + 1, top, d2, L); }
          else for (const ff of [f, f + 1]) for (const xx of [x + .5, x + 1.5]) { const q = this.away(ff === f ? near : nx, xx); if (q.d <= 0) continue; const top = this.side(q, xx, ff), L = skin(q); ground.push([X0 + xx, top, ff + .5, 1, 11, 1, q.r.cliff ? pick([0x7f8a86, 0x95a099, 0x6f7a76]) : L.side[Math.floor(rnd(xx, ff) * 3)]]); if (!q.r.cliff && q.d < 2 && rnd(xx, ff, 5) > .72) trees.push([X0 + xx, top + .7, ff + .5, .9, .7, .9, pick(q.r.land === 'fire' ? L.trunk : q.r.land === 'snow' ? L.side : L.leaf)]); }
        }
      }
      this.boxes3(ground, c + 10, this.see); this.boxes3(trees, c + 10, this.see); this.boxes3(glow, c + 10, this.caves === 'fire' ? this.hotMat ??= ripple(new THREE.MeshBasicMaterial(), true) : this.dustMat, false); this.boxes3(water, c + 10, this.waterMat ??= ripple(new THREE.MeshLambertMaterial({ transparent: true, opacity: .86 })), false);
    }
  }
  away(rows, x) { let d = 1e9, r = rows[0]; for (const q of rows) { const e = Math.abs(x - q.cx) - q.hw; if (e < d) { d = e; r = q; } } return { d, r, right: x > r.cx }; }
  side({ d, r, right }, x, f) { const base = r.top; if ((this.clear || []).some(([a, b, q]) => Math.hypot(a - X0 - x, b - f) < q - 1)) return base; const bump = Math.floor(rnd(Math.floor(x / 3), Math.floor(f / 3)) * 3) * .5; if (r.fly) return base - .5 + bump; if (r.land === 'tomb') return base + (d < 2.6 ? 3.5 : 1 + bump); if (/dune|slide|oasis/.test(r.land)) return base + .3 + Math.min(r.land === 'oasis' ? 2 : 4.5, Math.max(0, d - 1) * .3) + bump * (d > 2 ? .7 : 0); if (r.land === 'fire' && !r.cliff) return base + .3 + Math.min(4, Math.max(0, d - 1) * .3) + bump * .8; if (r.land === 'ship') return base + (d < 1.6 ? 3 : .4 + bump); if (/sea|kelp/.test(r.land)) return base + .4 + Math.min(4, Math.max(0, d - 2) * .3) + bump * (d > 2 ? 1.2 : 0); if (r.land === 'beach') return base + .3 + Math.min(1.5, Math.max(0, d - 2) * .12) + bump * .4; if (r.land === 'marsh' && !r.cliff) return base + .15 + Math.min(1.5, Math.max(0, d - 2) * .12) + bump * .35; if ((r.land === 'cave' || r.land === 'ice') && !r.falls) return base + .5 + Math.min(7, Math.max(0, d - 1) * .8) + bump * 1.5; if (r.cliff) return base + (r.falls && !right ? .5 : r.cliff) + bump * .5; return base + .5 + Math.min(r.land === 'mount' || r.land === 'snow' ? 7 : 3.5, Math.max(0, d - 1) * (r.land === 'mount' || r.land === 'snow' ? .55 : .28)) + bump * (d > 2 ? 1 : 0); }
  tree(list, glow, x, f, top, { d, r }, L) {
    if ((this.clear || []).some(([a, b, q]) => Math.hypot(a - X0 - x, b - f) < q)) return;
    if (r.fly && d < 3) return; const k = rnd(x, f, 11);
    // In the Fire Fields there are dark rocks, glowing cracks and small volcanoes.
    if (r.land === 'fire') { const X = X0 + x, q = pick(L.trunk); if (k < .14) { const h = 1.5 + rnd(x, f, 12) * 4; list.push([X, top + h, f, 1.7, h, 1.7, q], [X, top + h + 1.2, f, .9, 1.2, .9, q]); } else if (k < .2 && d > 2) { for (let i = 0; i < 4; i++) list.push([X, top + .9 + i * .9, f, 4.4 - i, .95, 4.4 - i, pick(L.trunk)]); glow.push([X, top + 3.8, f, 1, .3, 1, 0xffc247], [X + .3, top + 2.8, f - 1.24, .4, 1.9, .2, 0xff7a1c]); } else if (k < .34) glow.push([X, top + .06, f, 1.9, .1, .35, pick(L.leaf)], [X + .5, top + .06, f + .4, .3, .1, 1.1, pick(L.leaf)]); return; }
    // In the marsh there are reeds, pale trees with long hanging leaves, and fireflies.
    if (r.land === 'marsh') {
      const X = X0 + x; if (k < .1 && d > 1.5) { const h = 5 + rnd(x, f, 12) * 4, g = pick(L.leaf); list.push([X, top + h, f, .8, h + 1, .8, pick(L.trunk)], [X, top + h + 1.6, f, 4.4, 1.8, 4.4, g], [X, top + h + 2.8, f, 2.6, 1.3, 2.6, g]); for (const [a, b] of [[-1.9, 0], [1.9, .8], [.4, -1.9], [-.8, 1.9], [1.5, -1.5]]) list.push([X + a, top + h, f + b, .5, 1.4 + rnd(a, b, x) * 2, .5, pick(L.leaf)]); }
      else if (k < .5) this.reeds(list, X, top, f); else if (k > .93) glow.push([X, top + 1 + rnd(x, f, 14) * 2.4, f, .14, .14, .14, 0xf6ff9a], [X + .9, top + .8 + rnd(f, x, 14) * 2, f + .6, .11, .11, .11, 0xf6ff9a]); return;
    }
    // Under the sea there are corals, tall seaweed and dark rocks. On the beach there are palm trees and shells.
    if (/sea|kelp|ship/.test(r.land)) return reef(list, glow, X0 + x, top, f, k, d, r.land === 'kelp', (a, b) => rnd(x, f, 20 + a * 3 + (b || 0)));
    // In the desert there are cactuses, red rocks and dry bushes. Palm trees grow around the pool.
    if (/dune|slide|tomb/.test(r.land)) { if (r.land === 'tomb' && d < 4) return; const X = X0 + x, g = pick(LAND.dune.leaf); if (k < .05 && d > 1.5) { const h = 2 + rnd(x, f, 12) * 2.4; list.push([X, top + h, f, .8, h + .3, .8, g], [X + .8, top + h * .7, f, .9, .5, .5, g], [X + 1.1, top + h * .7 + .9, f, .5, 1.3, .5, g], [X - .8, top + h * .5, f, .9, .5, .5, g], [X - 1.1, top + h * .5 + .8, f, .5, 1.2, .5, g], [X, top + h + .2, f, .4, .2, .4, 0xf08ab0]); } else if (k < .09 && d > 2) { const h = 1.4 + rnd(x, f, 12) * 3; list.push([X, top + h, f, 1.9, h, 1.9, LAND.dune.trunk[0]], [X + .2, top + h + .8, f, 1.2, .8, 1.2, LAND.dune.trunk[1]]); } else if (k > .95) list.push([X, top + .7, f, .9, .7, .9, 0x9a8648], [X, top + 1, f, .4, .5, .4, 0xb09a58]); return; }
    if (/beach|oasis/.test(r.land)) { const X = X0 + x; if (k < (r.land === 'oasis' ? .16 : .09) && d > 2) { const h = 4 + rnd(x, f, 12) * 3, g = pick(L.leaf); for (let i = 0; i < 4; i++) list.push([X + i * .25, top + h * (i + 1) / 4, f, .7, h / 4 + .1, .7, pick(L.trunk)]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) list.push([X + .75 + a * 1.2, top + h + .3, f + b * 1.2, a ? 2.4 : .8, .3, b ? 2.4 : .8, g], [X + .75 + a * 2.5, top + h - .1, f + b * 2.5, a ? 1 : .7, .3, b ? 1 : .7, g]); } else if (k > .9) list.push([X, top + .25, f, .5, .25, .4, pick([0xffb3d1, 0xffffff, 0xf7a86a])]); return; }
    // In the caves, pillars of rock and glowing crystals stand where trees would be.
    if (r.land === 'cave' || r.land === 'ice') { const X = X0 + x, c = pick(L.leaf); if (k < .22) { const h = 2 + rnd(x, f, 12) * 5; list.push([X, top + h, f, 1.8, h, 1.8, pick(L.trunk)], [X, top + h + 1.4, f, 1, 1.4, 1, pick(L.trunk)]); } else if (k < .42) for (let i = 0; i < 3; i++) { const h = .8 + rnd(x, f, i) * 1.8; glow.push([X + (i - 1) * .55, top + h, f + (rnd(f, x, i) - .5), .42, h, .42, c]); } return; }
    if (k > L.trees * (d < 6 ? 1.1 : .8)) { if (this.level && r.land === 'deep' && rnd(x, f, 13) > .965 && d < 9) { this.eye(x, f, top); } else if (r.land !== 'edge' && r.land !== 'snow' && rnd(x, f, 14) > .93) { glow.push([X0 + x, top + .45, f, .2, .5, .2, 0xd8f7ec], [X0 + x, top + .62, f, .7, .24, .7, pick([0x5fd6c4, 0x7ab8ff, 0xc79bff])]); } return; }
    const h = 6 + Math.floor(rnd(x, f, 12) * 5), X = X0 + x, tr = pick(L.trunk), g = pick(L.leaf);
    // On the Snowy Mountain every branch carries snow.
    if (r.land === 'snow') { list.push([X, top + h * .5, f, 1, h * .5 + 1, 1, tr]); for (let i = 0; i < 4; i++) { const w = 4.6 - i * 1.15, y = top + h * .32 + 1.7 + i * 1.6; list.push([X, y, f, w, 1.2, w, g], [X, y + .35, f, w * .86, .4, w * .86, 0xf6fafc]); } return; }
    if (r.land === 'mount' || rnd(x, f, 15) > .6) { list.push([X, top + h * .5, f, 1, h * .5 + 1, 1, tr]); for (let i = 0; i < 4; i++) { const w = 4.6 - i * 1.15; list.push([X, top + h * .32 + 1.7 + i * 1.6, f, w, 1.5, w, i === 3 && r.land === 'mount' ? 0xeef5f3 : g]); } return; }
    list.push([X, top + h, f, 1.7, h + 1, 1.7, tr], [X + .9, top + .8, f, 1.2, 1.2, .8, tr], [X, top + 1, f - .9, .8, 1.2, 1.2, tr]);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let y = 0; y < 2; y++) if ((y || a || b) && rnd(x + a, f + b, y + 20) > (a && b ? .45 : .12)) list.push([X + a * 2, top + h + 1.6 + y * 1.9, f + b * 2, 2, 2, 2, rnd(a, b, x) > .5 ? g : pick(L.leaf)]); list.push([X, top + h + 5, f, 2.4, 1.8, 2.4, g]);
  }
  reeds(list, X, top, f) { for (let i = 0; i < 4; i++) { const h = 1.2 + rnd(X, f, i) * 1.5, a = X + (rnd(X, f, i + 5) - .5) * 1.6, b = f + (rnd(X, f, i + 9) - .5) * 1.6; list.push([a, top + h, b, .13, h, .13, pick(LAND.marsh.leaf)]); if (i % 2) list.push([a, top + h + .4, b, .22, .5, .22, 0x6b4426]); } }
  eye(x, f, top) { const keep = this.cx; this.cx = x; const e = [-.2, .2].map(s => this.mesh(s, f - .5, .16, .2, .05, top + .8, 0xfff3a0, true)); this.cx = keep; this.eyes.push({ e, k: rnd(x, f) * 9 }); }
  mountains() {
    const far = this.peak = new THREE.Group(); this.farMat = new THREE.MeshLambertMaterial({ map: this.world.mat.map, fog: false }); this.g.add(far); 
    const cone = (x, f, n, s) => { const l = []; for (let y = 0; y < n; y++) { const w = (n - y) * 2 - 1; l.push([X0 + x, (y + 1) * s * 1.25 - 6, f, w * s, s * 1.25, w * s, y > n * .62 ? 0xe6eef0 : [0x5f7a86, 0x6a8692, 0x55707c][y % 3]]); for (let k = 0; k < 4; k++) l.push([X0 + x + (rnd(y, k, x) - .5) * w * s, (y + 1) * s * 1.25 - 6 + s * .6, f + (rnd(k, y, f) - .5) * w * s, s, s * .6, s, y > n * .62 ? 0xf6fafa : 0x647f8b]); } const m = this.boxes3(l, undefined, this.farMat, false); m.receiveShadow = false; far.attach(m); };
    for (let f = 40; f < this.summit + 160; f += 62) for (const s of [-1, 1]) cone(s * (92 + rnd(f, s) * 26), f + rnd(s, f) * 30, 6 + Math.floor(rnd(f, s, 3) * 3), 6);
    // The beacon mountain always stays far ahead.
    this.mark = new THREE.Group(); const near = (w, h, d, y, c, glow) => { const m = new THREE.Mesh(this.world.cube, glow ? new THREE.MeshBasicMaterial({ color: c, fog: false }) : new THREE.MeshLambertMaterial({ color: c, fog: false })); m.scale.set(w, h, d); m.position.y = y; this.mark.add(m); return m; };
    for (let i = 0; i < 8; i++) near(74 - i * 9, 6, 40 - i * 4.6, i * 6 - 6, i > 5 ? 0xe6eef0 : [0x55707c, 0x5f7a86][i % 2]); near(5, 8, 5, 43, 0xb7bfb9); this.fire = near(9, 8, 9, 51, 0xffb03a, true); this.g.add(this.mark);
    this.mark.scale.setScalar(.7);
  }
  cull(f) {
    this.wide = this.looking; for (const m of this.g.children) if (m.userData.f !== undefined && !m.userData.off) m.visible = m.userData.f > f - 34 && m.userData.f < f + VIEW + 12;
    for (const m of this.g.children) if (m.userData.near !== undefined) { const firm = !this.wide && m.userData.near > f + 9; m.material = firm ? this.firm : this.see; m.renderOrder = firm ? 0 : 1; }
  }
  // Is the camera away from its place behind the player?
  get looking() { return !!(this.world.desk || this.world.vista || this.world.rise > .002); }

  // --- playing -------------------------------------------------------------------------
  get now() { return this.cps[Math.max(0, this.at)]; }
  index(id) { const n = /^fork(\d)$/.exec(id); return n ? this.cps.indexOf(this.cps.filter(c => c.fork)[n[1] - 1]) : Math.max(0, this.cps.findIndex(c => c.id === id)); }
  start(p, i = 0) { const c = this.cps[i]; this.moths = null; p.riding = p.inCart = false; this.safe = 2; for (const k of this.carts) { k.u = -1; if (k.f0 > c.f) k.done = false; } for (const z of this.foxes) if (z.u < 1) z.u = -1; this.on = c.route || c.lane; this.reach(i, true); p.put(c.wx, c.top + .3, -c.f); this.cull(c.f); }
  next(i = this.at) { return this.cps.findIndex((c, k) => k > i && (!c.lane || c.lane === this.on)); }
  reach(i, quiet) {
    this.at = i; this.tries = 0; this.hold = null; const c = this.cps[i]; if (c.route) { this.on = c.route; this.splashes = 0; this.sparks.forEach(s => { if (s.lane === c.route) if (s.home) [s.x, s.y, s.z] = s.home, s.m.position.set(...s.home); if (s.lane === c.route) s.got = false, s.m.visible = true, s.m.userData.off = false; }); }
    const was = this.on; if (c.merge) this.on = null;
    const n = this.cps[c.fork ? i : this.next()] ?? { wx: c.wx, f: this.end + 2, top: 0 }, m = this.world.people.moss; if (m) { m.g.position.set(n.wx - 1.5, n.top, -(n.f + (c.fork ? 3 : .8))); m.base = n.top; m.turn = c.fork ? Math.PI : 0; }
    this.onReach?.(c, quiet, was);
  }
  // A knock that costs a life but doesn't send the player back. There is a short safe time after it.
  crash(p, say) { if (this.safe > 0 || this.wet) return false; this.safe = 1.6; this.calm = Math.max(this.calm || 0, 1.6); this.splashes++; this.tries++; play('bump'); this.world.burst(p.x, p.y + .8, p.z, [0xff5a5f, 0xffc247]); this.onSplash?.({ say }); return true; }
  stars(lane) { const s = this.sparks.filter(s => s.lane === lane); return [true, this.splashes <= 1, s.every(q => q.got)]; }
  // Lose a life, by falling in or by touching a wild animal.
  splash(p, animal) { this.wet = .75; this.splashes++; this.tries++; const hot = this.caves === 'fire'; play(animal ? 'bump' : hot ? 'sizzle' : this.caves === 'sky' ? 'bounce' : this.caves === 'desert' ? 'hush' : 'splash'); this.world.burst(p.x, p.y + (animal ? .8 : 0), p.z, animal || hot ? [0xff5a5f, 0xffc247] : this.caves === 'sky' ? 0xf3f0ff : this.caves === 'desert' ? 0xe8c98a : 0xbfe6f5); this.onSplash?.(animal); }
  update(dt, p) {
    const f = -p.z; for (const m of [...this.moving]) m.move(dt, p);
    p.crouch = this.zones.some(([a, b, l]) => f > a && f < b && l === this.on) || !!this.train && this.duck && !!p.ground;
    // Rumble's golden bell: sparks close by fly to the player. Sparks on another path stay where they are.
    if (this.bell && !this.wet) for (const s of this.sparks) if (!s.got && Math.abs(p.z - s.z) < 3.4 && (!s.lane || s.lane === this.on)) { const dx = p.x - s.x, dy = p.y + .8 - s.y, dz = p.z - s.z, d = Math.hypot(dx, dy, dz); if (d > 3.4 || d < .1) continue; const k = Math.min(1, dt * 9 / d); s.home ??= [s.x, s.y, s.z]; s.x += dx * k; s.y += dy * k; s.z += dz * k; s.m.position.set(s.x, s.y, s.z); }
    for (const s of this.sparks) if (!s.got && !s.m.userData.off && Math.abs(p.z - s.z) < 1 && Math.hypot(p.x - s.x, p.z - s.z) < .95 && Math.abs(p.y + .8 - s.y) < 1.2) { s.got = true; s.m.visible = false; s.m.userData.off = true; play('spark'); this.world.burst(s.x, s.y, s.z, 0xffc247, 7); this.onSpark?.(); }
    if (this.wet) { this.wet -= dt; if (this.wet <= 0) { this.wet = 0; this.fault = false; const h = this.hold || this.now; p.put(h.wx, h.top + 1, -h.f); this.calm = this.safe = 1.5; this.moths = null; } return; }
    // A touch from a wild animal costs a life. There is a short safe time after coming back.
    this.safe -= dt; for (const c of this.carts) if ((c.ride || ride)(this, c, dt, p)) return;
    this.calm = Math.max(0, (this.calm || 0) - dt); if (!this.calm && !p.riding) { const a = this.animals.find(a => a.wild && a.hits(p)); if (a) return this.splash(p, a); }
    for (const z of this.foxes) {
      if (z.u < 0 && !z.done && Math.abs(f - z.f0) < .8 && Math.abs(p.x - z.wx) < 3.2 && Math.abs(p.y - z.y0) < 2) { z.u = 0; z.v = .05; play('zip'); }
      if (z.u >= 0 && z.u < 1) { const L = z.f1 - z.f0; z.v = Math.min(11 / L, z.v + dt * 4 / L); z.u = Math.min(1, z.u + z.v * dt); p.put(z.wx, z.y0 + (z.y1 - z.y0) * z.u + .2, -(z.f0 + L * z.u)); p.turn = Math.PI; p.riding = z.u < 1; z.grip.position.set(p.x, p.y + 1.6, p.z); if (z.u === 1) { p.vz = -4; z.done = true; } return; }
    }
    this.hunt(dt, p); if (this.wet) return;
    p.riding = false; if (p.y < this.floorAt(p.x, f) - (this.row0?.deep ? 3.6 : 1.1)) {
      // A long jump can go over a checkpoint without touching the ground. It still counts, so nothing has to be done twice.
      const c = this.cps.findLast((c, i) => i > this.at && c.f <= f + .6 && Math.abs(p.x - c.wx) < 7 && (!c.lane || c.lane === this.on)); if (c && c.f > (this.hold?.f ?? 0)) this.hold = { wx: c.wx, f: c.f - .3, top: c.top };
      if (!this.fault && !this.now.clue?.wrong && this.onFall?.()) { this.wet = 1.1; return; } return this.splash(p); }
    // Take any checkpoint further along that belongs to the path the player is on.
    if (p.ground && this.on && !this.train) { const i = this.cps.findIndex(c => c.route && c.route !== this.on && Math.abs(c.f - f) < 1.5 && Math.abs(p.x - c.wx) < 4); if (i >= 0) { this.reach(i); return; } }
    if (p.ground) for (let i = this.at + 1; i < this.cps.length; i++) { const c = this.cps[i]; if (c.f > f + .6) { if (!c.lane) break; continue; } if (f < c.f + 7 && Math.abs(p.x - c.wx) < (c.merge || c.fork ? 12 : 5) && Math.abs(p.y - c.top) < .7 && (!c.lane || (this.train ? c.lane === this.train.line : c.route || c.lane === this.on))) { play('check'); this.reach(i); break; } }
    if (!this.over && p.ground && f >= this.end) { this.over = true; this.onEnd?.(); }
  }
  // The moths fly slower than a running scout, but they never stop, and they never fall far behind.
  hunt(dt, p) {
    const c = this.now; if (!c.chase) { this.moths = null; return; } const f = -p.z; if (this.moths == null || this.moths < c.f - 6) this.moths = c.f - 6;
    this.moths = Math.max(this.moths + dt * (this.hard ? 3.8 : 3.2), f - 6.5); if (this.moths > f - .5) { this.moths = null; this.splash(p, this.caves === 'fire' ? { say: 'The magma caught you! Keep running.' } : this.caves === 'marsh' ? { say: 'The flood caught you! Keep running.' } : this.caves === 'snow' ? { say: 'The avalanche caught you! Keep running.' } : { kind: 'moth' }); }
  }
  swarm() {
    const n = 46; if (!this.flock) { this.flock = new THREE.InstancedMesh(this.world.cube, this.caves === 'snow' ? this.snowMat : new THREE.MeshBasicMaterial({ color: this.caves === 'fire' ? 0xff8d24 : this.caves === 'marsh' ? 0x7fc4c8 : 0xe8f2ff }), n); this.flock.frustumCulled = false; this.g.add(this.flock); this.spot = new THREE.Matrix4(); }
    this.flock.visible = this.moths != null; if (!this.flock.visible) return; const t = this.time, r = this.rows.get(Math.floor(this.moths))?.[0], x = X0 + (r?.cx ?? 0), y = r?.top ?? this.now.top;
    // In the Fire Fields a wave of magma runs behind the player instead, in the marsh a wave of water, and on the mountain a wall of snow.
    if (typeof this.caves === 'string') { for (let i = 0; i < n; i++) { const row = Math.floor(i / 9), h = 1.5 + Math.sin(t * 5 + i * 1.7) * .4 - row * .12; this.spot.makeScale(1.05, h, 1.1).setPosition(x + i % 9 - 4, y + h / 2 - .2, -(this.moths - .6 - row)); this.flock.setMatrixAt(i, this.spot); } this.flock.instanceMatrix.needsUpdate = true; return; }
    for (let i = 0; i < n; i++) { const a = t * (1.5 + rnd(i, 1) * 2) + i, w = .06 + Math.abs(Math.sin(t * 16 + i)) * .3; this.spot.makeScale(w, .05, .2).setPosition(x + Math.sin(a) * (.6 + rnd(i, 2) * 2.4), y + 1.3 + Math.sin(a * 1.3) * .8 + rnd(i, 3) * .7, -(this.moths - .3 - rnd(i, 4) * 3 + Math.cos(a) * .5)); this.flock.setMatrixAt(i, this.spot); } this.flock.instanceMatrix.needsUpdate = true;
  }
  // Things that move even while a sign is open. The obstacles go by `clock`, which stops, so nothing changes under the player meanwhile.
  live(dt, p, still) {
    this.feet.value = p.y; this.swarm(); this.erupt?.(p); this.weather?.(p); clock.value = this.time; (this.shine ??= new Shine(this)).move(p);
    this.drops = this.drops.filter(o => { const y = o.m.position.y = Math.max(o.y, o.m.position.y - dt * 9); return y > o.y; });
    this.time += dt; if (!still) this.clock += dt; const f = -p.z; if (Math.abs(f - (this.culled ?? -99)) > 3 || this.wide !== this.looking) { this.culled = f; this.cull(f); }
    this.sparks.forEach((s, i) => { if (!s.got && s.m.visible) { s.m.rotation.y = this.time * 2 + i; s.m.position.y = s.y + Math.sin(this.time * 3 + i) * .1; } });
    for (const a of this.animals) if (a.g.visible && Math.abs(a.g.position.z - p.z) < 45) { const d = a.move(dt, p); if (d < (a.wild ? 6.5 : 1.9) && (a.wild ? !a.seen : a.cool <= 0) && !this.wet && Math.abs(p.y - a.y) < 1.5) { a.cool = 9; a.seen = true; if (!a.wild) a.hop(); this.onAnimal?.(a); } }
    for (const { e, k } of this.eyes) { const s = Math.sin(this.time * .9 + k) > -.75 && (this.time + k) % 4 > .16 ? .2 : .01; e[0].scale.y = e[1].scale.y = s; }
    for (const z of this.foxes) if (z.done && Math.abs(f - z.f1) > 6 && f < z.f0) { z.done = false; z.u = -1; z.grip.position.set(z.wx, z.y0 + 1.75, -z.f0); }
    if (this.mark) { this.mark.visible = f < this.summit - 6; this.mark.position.set(X0 + 8 + (p.x - X0) * .8, 0, p.z - 205); }
    for (const c of this.carts) if (c.done && f < c.f0 - 1) { c.done = false; c.f = c.f0; c.g.position.set(c.wx, c.T, -c.f0); }
    this.world.darkTo = this.ink ? .8 : +(this.now.dark || 0);
    let over = false; for (let i = -1; i < 7; i++) if (this.rows.get(Math.floor(f) + i)?.some(r => r.gap && !r.fly && Math.abs(p.x - X0 - r.cx) < 7)) over = true;
    // In the low tunnels the camera looks down from above.
    this.pitch += ((this.world.desk ? this.world.desk.pitch : p.crouch && !this.train ? 1.05 : p.riding ? .3 : over ? .56 : this.now.view ?? .34) - this.pitch) * (1 - Math.exp(-dt * (this.world.desk ? 5 : 2.2)));
  }
  get asking() { for (const c of this.carts) if (asking(c)) return asking(c); return null; }
  // Moss carries the player to the next checkpoint, or to the end after the last one. A route finished this way still counts.
  help(p) {
    const i = this.next(), was = this.on; if (i >= 0) { this.start(p, i); return this.onReach?.(this.cps[i], false, was); }
    this.start(p, this.at); const r = this.rows.get(this.end)[0]; p.put(X0 + r.cx, r.top + .3, -this.end + 1);
  }
}

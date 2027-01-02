// The 3D block world: ground, buildings, people, walking and the camera.
import * as THREE from '../vendor/three.module.min.js';
import { laid, Toys } from './tracks.js';
import { ripple, clock, Dots } from './shine.js';

const W = 40, H = 34;
const pick = (a, r) => a[Math.floor(r * a.length)];
// A repeatable random number for each cell, so the world always looks the same.
const rnd = (x, z, k = 0) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const creekX = z => 28 + Math.round(Math.sin(z / 5));

export const FIRE = [19, 17];
export const PLOT = { x: 22, z: 6, n: 6, top: 7 };
export const SPOTS = {
  hazel: [8, 11], wren: [10, 11], tilly: [20, 19], sam: [12, 15], hut: [7, 10], creek: [27, 15], chest: [35, 13], fire: [18, 18],
  gate: [25, 19], crate: [11, 21], practice: [19, 20]
};
export const PALETTE = [
  ['wood', 0xa8713f], ['stone', 0x9aa5a3], ['leaf', 0x4f9a4c], ['red', 0xd64933], ['blue', 0x3f7fc4],
  ['sand', 0xf0d28c], ['white', 0xf6f3ea], ['lamp', 0xffc247, true],
  // These come with badges.
  ['gold', 0xe0a21c], ['purple', 0x7a4fc0], ['night', 0x232a3d], ['crystal', 0x7fe3ff, true],
  // These come out of the hidden chests, for building a castle. The last word is the shape.
  ['castle wall', 0x9794a3, false, 'wall'], ['window', 0x9794a3, false, 'window'], ['flag', 0xd64933, false, 'flag'], ['door', 0x8a5a33, false, 'door'], ['tower roof', 0x3f6fb0, false, 'roof'], ['iron gate', 0x59606b, false, 'gate'], ['banner', 0x7a2f8a, false, 'banner'], ['torch', 0xff9a2c, false, 'torch'],
  // This one is the prize for Chapter 10. Its shape depends on the tracks around it: see tracks.js.
  ['track', 0x8a7a5a, false, 'track']
];

// Each shape is a few boxes inside one block: [x, y, z, width, height, depth, colour, glow], measured from the middle of the block.
export const SHAPES = {
  wall: c => [[0, -.15, 0, 1, .7, 1, c], [-.33, .35, 0, .34, .3, 1, c], [.33, .35, 0, .34, .3, 1, c]],
  window: c => [[0, 0, 0, 1, 1, .96, c], [0, 0, 0, .46, .62, 1.02, 0xffd98a, true], [0, 0, 0, 1.02, .62, .46, 0xffd98a, true], [0, -.36, 0, .6, .08, 1.1, 0xb8b4c4]],
  flag: c => [[-.3, 0, 0, .1, 1, .1, 0x7a5230], [.08, .26, 0, .7, .42, .06, c], [-.3, .52, 0, .16, .1, .16, 0xffc247]],
  door: c => [[0, 0, 0, 1, 1, .7, 0x827f8f], [0, -.06, 0, .7, .88, .78, c], [.2, -.05, 0, .1, .1, .86, 0xffc247], [0, .22, 0, .72, .08, .82, 0x59606b], [0, -.32, 0, .72, .08, .82, 0x59606b]],
  roof: c => [[0, -.375, 0, 1.1, .25, 1.1, c], [0, -.125, 0, .82, .25, .82, c], [0, .125, 0, .54, .25, .54, c], [0, .375, 0, .26, .25, .26, c]],
  gate: c => [...[-.4, -.13, .13, .4].map(x => [x, 0, 0, .1, 1, .12, c]), [0, .3, 0, 1, .1, .16, c], [0, -.3, 0, 1, .1, .16, c]],
  banner: c => [[0, 0, 0, 1, 1, .8, 0x9794a3], [0, .04, 0, .6, .8, .9, c], [0, .1, 0, .24, .24, .94, 0xffc247]],
  torch: c => [[0, -.1, 0, .16, .8, .16, 0x7a5230], [0, .3, 0, .36, .1, .36, 0x59606b], [0, .44, 0, .28, .3, .28, c, true]]
};
const SHARP = [1, .85, .7, .6]; // How sharp the picture is, from best to fastest.
const crsDark = w => w.course ? w.darkTo || 0 : 0;

export class World {
  constructor(canvas) { this.won = [];
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(38, 1, 0.5, 120);
    this.yaw = 0.62; this.focus = new THREE.Vector3(18, 0, 18); this.inset = [0, 0]; this.insetNow = [0, 0];
    this.time = 0; this.night = 0; this.nightTo = 0; this.people = {}; this.groups = {}; this.targetId = null;
    this.blocked = new Set(); this.height = {};
    this.cube = new THREE.BoxGeometry(1, 1, 1);
    this.mat = new THREE.MeshLambertMaterial({ map: this.blockTexture() });
    this.glow = new THREE.MeshBasicMaterial();
    this.ray = new THREE.Raycaster();
    this.lights(); this.ground(); this.scenery(); this.marker(); this.moths(); this.resize();
    addEventListener('resize', () => this.resize());
  }

  // One soft bevelled tile, tinted a different colour for every block.
  blockTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#f8f8f8' : '#ebebeb'; g.fillRect(rnd(i, 1) * 56, rnd(i, 2) * 56, 5 + rnd(i, 3) * 7, 5); }
    // Light along the top and left edge, and shade that gathers along the other two.
    const edge = (x0, y0, x1, y1, c) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, c); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); };
    edge(0, 64, 0, 46, 'rgba(30,20,60,.2)'); edge(64, 0, 50, 0, 'rgba(30,20,60,.12)');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 3); g.fillRect(0, 0, 3, 64);
    g.fillStyle = '#c4c0cc'; g.fillRect(0, 61, 64, 3); g.fillRect(61, 0, 3, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  lights() {
    this.hemi = new THREE.HemisphereLight(0xfff3dc, 0x7f9a78, 1.7);
    this.sun = new THREE.DirectionalLight(0xffdfae, 2.4);
    this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(2048, 2048);
    Object.assign(s.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); s.camera.updateProjectionMatrix(); s.bias = -0.0006; s.normalBias = 0.03;
    this.fireLight = new THREE.PointLight(0xff8a3c, 0, 17, 1.4); this.fireLight.position.set(FIRE[0], 2, FIRE[1]);
    this.beaconLight = new THREE.PointLight(0xff9a3c, 40, 26, 1.3); this.beaconLight.position.set(17, 11, 4);
    this.lampLight = new THREE.PointLight(0xffd08a, 0, 9, 1.2);
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fireLight, this.beaconLight, this.lampLight);
  }

  // list: [x, y, z, colour] with y the block's centre; size shrinks blocks for finer models.
  blocks(list, { size = 1, glow = false, parent = this.scene, shadow = !glow } = {}) {
    const m = new THREE.InstancedMesh(this.cube, glow ? this.glow : this.mat, list.length);
    const mt = new THREE.Matrix4(), c = new THREE.Color();
    list.forEach(([x, y, z, col], i) => {
      mt.makeScale(size, size, size).setPosition(x, y, z); m.setMatrixAt(i, mt);
      c.set(col); if (!glow) c.multiplyScalar(0.93 + rnd(x, z, y) * 0.12); m.setColorAt(i, c);
    });
    m.castShadow = shadow; m.receiveShadow = !glow; parent.add(m);
    return m;
  }

  // h is how tall the thing is, so low things can be jumped on.
  block(x, z, h = 5) { const k = x + ',' + z; if (!this.blocked.has(k)) this.laying?.push(k); this.blocked.add(k); this.height[k] = h; }
  // Takes a group away for good and frees its memory. What other things still use is kept.
  drop(g) { this.scene.remove(g); g.traverse(o => { if (o.isInstancedMesh) o.dispose(); const G = o.geometry, m = o.material; if (G && G !== this.cube && !G.userData.shared) G.dispose(); if (m && m !== this.mat && m !== this.glow && !m.userData.shared) { if (m.map !== this.mat.map) m.map?.dispose(); m.dispose(); } }); }
  free(x, z) { return x >= 0 && z >= 0 && x < W && z < H && !this.blocked.has(x + ',' + z); }

  ground() {
    const list = [], grass = [0x86bd5f, 0x7db65a, 0x8fc466], path = [0xe0c48c, 0xd8ba80];
    const onPath = (x, z) =>
      (z >= 11 && z <= 17 && Math.abs(x - (7 + (z - 11) * 1.6)) < 1.3) || (z >= 15 && z <= 16 && x > 17 && x < 28) ||
      Math.hypot(x - FIRE[0], z - FIRE[1]) < 2.3 || (z >= 13 && z <= 15 && x > 29 && x < 35 && Math.abs(z - (15 - (x - 30) * 0.4)) < 1);
    for (let x = 0; x < W; x++) for (let z = 0; z < H; z++) {
      const cx = creekX(z), water = x === cx || x === cx + 1, d = Math.hypot(x - 17, z - 4), h = Math.max(0, 5 - Math.floor(d));
      if (water) { list.push([x, -1.5, z, 0xcdb27c]); this.block(x, z, -1.2); }
      else {
        list.push([x, h - 0.5, z, onPath(x, z) ? pick(path, rnd(x, z)) : h > 2 ? pick([0xa3aba4, 0x95a099], rnd(x, z)) : pick(grass, rnd(x, z))]);
        for (let y = h - 1; y > 0; y--) list.push([x, y - 0.5, z, 0x8f9a92]);
        if (h > 0) this.block(x, z, h);
        if ([cx - 1, cx + 2].includes(x)) list.push([x, -1.5, z, 0x9b6b43]);
      }
      if (x === 0 || z === 0 || x === W - 1 || z === H - 1) {
        list.push([x, -1.5, z, 0x9b6b43], [x, -2.5, z, 0x87807a]);
        if (rnd(x, z, 5) > 0.45) list.push([x, -3.5, z, 0x776f6a]);
      }
    }
    this.blocks(list);
    this.water = new THREE.Group();
    const wm = ripple(new THREE.MeshLambertMaterial({ color: 0x4cb0d0, transparent: true, opacity: 0.8 }));
    const w = new THREE.InstancedMesh(this.cube, wm, H * 2), m = new THREE.Matrix4();
    for (let z = 0; z < H; z++) for (let i = 0; i < 2; i++) { m.makeScale(1, 0.6, 1).setPosition(creekX(z) + i, -0.65, z); w.setMatrixAt(z * 2 + i, m); }
    w.receiveShadow = true; this.water.add(w); this.scene.add(this.water);
  }

  tree(list, x, z, k) {
    const h = 2 + Math.floor(rnd(x, z, 9) * 2), g = pick([0x3f8a4a, 0x4b9950, 0x347a48], rnd(x, z, k));
    this.block(x, z);
    for (let y = 0; y < h; y++) list.push([x, y + 0.5, z, 0x7a5230]);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let y = 0; y < 2; y++)
      if (y === 0 || rnd(x + a, z + b, y) > 0.2) list.push([x + a, h + y + 0.5, z + b, g]);
    list.push([x, h + 2.5, z, g]);
  }

  scenery() {
    const L = [], glow = [];
    // Woods along the far edges and around the glade.
    for (const [x, z] of [[1, 2], [4, 1], [8, 2], [11, 1], [1, 6], [2, 10], [1, 14], [22, 1], [25, 2], [1, 26], [2, 30], [6, 31],
      [32, 2], [36, 1], [38, 4], [33, 6], [37, 8], [32, 9], [38, 10], [32, 27], [37, 28], [33, 31], [24, 31]]) this.tree(L, x, z, 1);
    // The old gum tree.
    for (let y = 0; y < 6; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { L.push([4 + a, y + 0.5, 18 + b, rnd(a, b, y) > 0.5 ? 0xe9e0d0 : 0xd3c6b2]); this.block(4 + a, 18 + b); }
    for (let a = -3; a < 5; a++) for (let b = -3; b < 5; b++) for (let y = 0; y < 2; y++)
      if (Math.hypot(a - .5, b - .5) < 4.2 - y && rnd(a, b, y + 3) > 0.28) L.push([4 + a, 6.5 + y, 18 + b, pick([0x7da06a, 0x8aab72, 0x6f9460], rnd(a, b))]);
    L.push([6, 0.5, 23, 0xd3c6b2], [7, 0.5, 23, 0xd3c6b2]); this.block(6, 23, 1); this.block(7, 23, 1);
    // The ranger's hut.
    for (let x = 5; x < 10; x++) for (let z = 5; z < 10; z++) {
      this.block(x, z);
      if (x === 5 || x === 9 || z === 5 || z === 9) for (let y = 0; y < 3; y++)
        if (!(x === 7 && z === 9 && y < 2)) (y === 1 && z === 9 && (x === 6 || x === 8)) ? glow.push([x, 1.5, z, 0xffd98a]) : L.push([x, y + 0.5, z, y % 2 ? 0xa86f42 : 0xb67c4b]);
    }
    for (let i = 0; i < 4; i++) for (let x = 4 + i; x < 11 - i; x++) for (let z = 4; z < 11; z++) if (i === 3 || x < 6 + i || x > 8 - i) L.push([x, 3.5 + i, z, i % 2 ? 0x9c3f33 : 0xb14a3b]);
    // Beacon tower.
    for (let y = 0; y < 4; y++) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (Math.abs(a) + Math.abs(b) < 2 || y === 0 || y === 3) L.push([17 + a, 5.5 + y, 4 + b, pick([0xc9cfc8, 0xb7bfb9], rnd(a, b, y))]);
    this.embers = this.blocks([[16.5, 9.4, 4, 0xff7a1f], [17.5, 9.4, 4, 0xffa52e], [17, 9.4, 4.6, 0xff8d24], [17, 9.4, 3.4, 0xff7a1f], [16.8, 10.2, 4.1, 0xffc247], [17.3, 10.2, 3.9, 0xffb03a]], { size: 0.85, glow: true });
    // Campfire.
    this.block(...FIRE, 0.7);
    this.blocks([[-.6, 0], [.6, 0], [0, .6], [0, -.6], [.45, .45], [-.45, -.45], [.45, -.45], [-.45, .45]].map(([a, b]) => [FIRE[0] + a, 0.15, FIRE[1] + b, 0x8f9793]), { size: 0.36 });
    this.flames = this.blocks([[-.15, .3, .1, 0xff7a1f], [.18, .32, -.08, 0xff9a2c], [0, .65, 0, 0xffc247]].map(([a, y, b, c]) => [a, y, b, c]), { size: 0.38, glow: true });
    this.flames.position.set(FIRE[0], 0, FIRE[1]);
    // Messy logs, bushes and flowers.
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(rnd(i, 1) * W), z = Math.floor(rnd(i, 2) * H);
      if (this.free(x, z) && Math.hypot(x - FIRE[0], z - FIRE[1]) > 5 && !(x >= PLOT.x - 1 && x <= PLOT.x + PLOT.n && z >= PLOT.z - 1 && z <= PLOT.z + PLOT.n)) (this.flowers ??= []).push([x + rnd(i, 3) * .5 - .25, 0.12, z + rnd(i, 4) * .5 - .25, pick([0xffe08a, 0xffffff, 0xf08a7a, 0x5c9c4a], rnd(i, 5))]);
    }
    this.blocks(this.flowers, { size: 0.24 });
    this.blocks(L); this.blocks(glow, { glow: true });
    // Free-build plot, marked with corner posts.
    const { x, z, n } = PLOT, p = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) p.push([x + a, 0.02, z + b, (a + b) % 2 ? 0xd9bd84 : 0xe5cc97]);
    this.blocks(p.map(([a, y, b, c]) => [a, -0.47, b, c]), {});
    this.plotGroup = new THREE.Group(); this.scene.add(this.plotGroup);
    this.blocks([[x - .6, z - .6], [x + n - .4, z - .6], [x - .6, z + n - .4], [x + n - .4, z + n - .4]].flatMap(([a, b]) => [[a, .2, b, 0x8a5a33], [a, .6, b, 0xd64933]]), { size: 0.4 });
  }

  // Turn parts of the camp on or off as the story moves along.
  set(name, on = true) {
    if (!!this.groups[name] === on) return;
    if (!on) { const g = this.groups[name]; for (const k of g.userData.cells) this.blocked.delete(k); this.drop(g); delete this.groups[name]; return; }
    const g = this.groups[name] = new THREE.Group(); this.scene.add(g); g.userData.cells = this.laying = []; // The cells that it makes solid.
    const part = (list, o = {}) => this.blocks(list, { ...o, parent: g });
    if (name === 'tents') {
      const cols = [0xe8663c, 0x3f8fc4, 0xf0b83a, 0x4fa06a, 0xc9527a, 0x7a68b8, 0x42a8a0];
      [[9, 25], [13, 25], [17, 25], [21, 25], [11, 29], [15, 29], [19, 29]].forEach(([x, z], i) => {
        const t = [];
        for (let y = 0; y < 3; y++) for (let a = -(2 - y); a <= 2 - y; a++) for (let b = -2; b <= 2; b++)
          if (!(b === 2 && a === 0 && y < 2)) t.push([x + a * .5, .25 + y * .5, z + b * .5, (b + 2) % 2 && y < 2 ? 0xfff4dc : cols[i]]);
        part(t, { size: 0.5 });
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) this.block(x + a, z + b, 1.5);
      });
    }
    if (name === 'benches') [[23, 17], [22, 20], [19, 21], [16, 20], [15, 17], [16, 14], [19, 13], [22, 14]].forEach(([x, z]) => {
      const a = Math.atan2(z - FIRE[1], x - FIRE[0]) + Math.PI / 2, l = [];
      for (let i = -2; i < 3; i++) l.push([x + Math.cos(a) * i * .42, .3, z + Math.sin(a) * i * .42, i % 2 ? 0x9a6538 : 0x8a5a33]);
      part(l, { size: 0.46 }); this.block(x, z, .53);
    });
    if (name === 'crates') { for (const [x, z, h] of [[12, 21, 1], [11, 21, 2]]) { part(Array.from({ length: h }, (_, y) => [x, y + .5, z, y % 2 ? 0x9a6538 : 0xb77b45])); this.block(x, z, h); } }
    if (name === 'gate') { const [x, z] = [25, 19]; for (const b of [-1.6, 1.6]) for (let y = 0; y < 3; y++) part([[x, y + .5, z + b, y % 2 ? 0xfff4dc : 0xd9480f]], { size: .8 }); part([-2, -1, 0, 1, 2].map(i => [x, 3.1, z + i * .78, i % 2 ? 0xfff4dc : 0xd9480f]), { size: .8 }); }
    if (name === 'mess') part(Array.from({ length: 24 }, (_, i) => [10.2 + rnd(i, 1) * 2.4, .16 + rnd(i, 2) * .4, 11.6 + rnd(i, 3) * 2, i % 2 ? 0x9a6538 : 0xb77b45]), { size: 0.34 });
    if (name === 'logs') part(Array.from({ length: 24 }, (_, i) => [[i % 6, Math.floor(i / 6)]].flatMap(([a, y]) => [0, 1, 2].map(d => [10 + a * .42, .2 + y * .42, 12 + d * .42, d === 2 ? 0xf0cf9a : 0x9a6538]))).flat(), { size: 0.4 });
    if (name === 'dust') {
      const pts = [[7, 11], [11, 13], [16, 15], [21, 15], [27, 15], [30, 15], [34, 13.4]], l = [];
      for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < 1; t += .13) l.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t + rnd(i, t * 9) * .7 - .35, .08, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t + rnd(t * 9, i) * .7 - .35, 0xdfeaff]);
      part(l, { size: 0.13, glow: true });
    }
    if (name === 'stones') {
      part([0, 1].map(i => [28 + i, -.32, 15, 0xc3cbc6]), { size: 0.8 });

    }
    if (name === 'chest' || name === 'chestopen') {
      const [x, z] = SPOTS.chest, l = [];
      for (let a = -1; a < 2; a++) for (let b = 0; b < 2; b++) l.push([x + a * .4, .2, z + b * .4 - .2, 0x8a5a33], name === 'chest' ? [x + a * .4, .6, z + b * .4 - .2, 0xa8713f] : [x + a * .4, .6 + b * -.0, z - .6, 0xa8713f]);
      l.push([x, .45, z + .35, 0xffc247]); part(l, { size: 0.4 }); this.block(x, z);
    }
    if (name === 'ember6') part([[16.2, 10.6, 4, 0xffc247], [17.8, 10.6, 4, 0xffa52e], [17, 11.6, 4, 0xfff3a0]], { size: 0.8, glow: true });
    // The trophy place: a stand for the boss of each chapter. So far there are the giant's boots, the octopus's bubble, the worm's golden bell and the castle key.
    if (name === 'trophies') { const l = [], a = []; for (let i = 0; i < 9; i++) { l.push([12.4 + i, .35, 12, i % 2 ? 0x8f9793 : 0x9aa3ad]); this.block(Math.round(12.4 + i), 12); } if (this.won.includes('giant')) for (const x of [0, .46]) a.push([17.17 + x, .86, 12, 0x8a939e], [17.17 + x, .86, 12.2, 0x8a939e], [17.17 + x, 1.1, 12, 0xffc247]); part(l, { size: .84 }); part(a, { size: .32 }); if (this.won.includes('octo')) { part([[18.4, 1.18, 12, 0x8fe4ff]], { size: .56, glow: true }); part([[18.24, 1.36, 12.32, 0xffffff]], { size: .12, glow: true }); } if (this.won.includes('worm')) { part([[19.4, .84, 12, 0xe0a21c]], { size: .5 }); part([[19.4, 1.12, 12, 0xffc247]], { size: .4 }); part([[19.4, 1.36, 12, 0xffc247], [19.4, .54, 12.2, 0x7a5230]], { size: .2 }); }  if (this.won.includes('train')) { part([...[16.1, 16.3, 16.5, 16.7].flatMap(x => [[x, .96, 12.1, 0x3f8f5a], [x, 1.14, 12.1, 0x3f8f5a], [x, .96, 11.9, 0x3f8f5a], [x, 1.14, 11.9, 0x3f8f5a]]), [16.1, 1.34, 12.1, 0x347a4c], [16.1, 1.34, 11.9, 0x347a4c], [16.1, 1.52, 12, 0xffc247], [16.6, 1.36, 12, 0x2f3338], [16.6, 1.52, 12, 0xffc247], [16.86, 1, 12, 0xfff3a0], ...[16.1, 16.4, 16.7].flatMap(x => [[x, .8, 12.24, 0xd64933], [x, .8, 11.76, 0xd64933]])], { size: .2 }); } if (this.won.includes('castle')) { part([[20.4, 1.3, 12, 0xffc247], [20.26, 1.3, 12, 0xffc247], [20.54, 1.3, 12, 0xffc247], [20.26, 1.44, 12, 0xffc247], [20.54, 1.44, 12, 0xffc247], [20.4, 1.52, 12, 0xffc247], [20.4, 1.16, 12, 0xffc247], [20.4, 1.02, 12, 0xffc247], [20.4, .88, 12, 0xffc247], [20.54, .88, 12, 0xffc247], [20.54, 1.02, 12, 0xffc247]], { size: .15 }); } }
    // The Stone Giant sits beside the beacon and guards it with everybody else.
    if (name === 'giant') { const S = [0x9aa3ad, 0x8a939e, 0x7c8591], l = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) l.push([11 + x, 1.5 + y, 5 + z, S[(x + y + z) % 3]]); for (const x of [10, 14]) l.push([x, 3.5, 6, S[0]], [x, 2.5, 6.4, S[1]], [x, 1.5, 7, S[2]]); for (const x of [11, 13]) l.push([x, .5, 7, S[1]], [x, .5, 8, S[0]], [x, .5, 6, S[2]]); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let z = 0; z < 2; z++) l.push([11.5 + a, 5 + b, 5.2 + z, S[(a + b + z) % 3]]); part(l.map(([x, y, z, c]) => [x + 12, y, z - 3, c])); part([[23.6, 6.3, 2.2, 0x5c9a4f], [24.4, 6.3, 2.8, 0x5c9a4f], [24.6, 7, 2.4, 0xd68ad0], [24.6, 7.6, 2.4, 0xe6a3c8]], { size: .9 }); part([[23.65, 5.3, 3.62, 0x9fe4ff], [24.35, 5.3, 3.62, 0x9fe4ff]], { size: .3, glow: true }); part([[24, 2.9, 3.4, 0xffd98a]], { size: .6, glow: true }); for (let x = 22; x < 27; x++) for (let z = 2; z < 6; z++) this.block(x, z); }
    // Sir Clank sits by the fire on most evenings.
    if (name === 'clank') { const g3 = [[0, .3, .3, .8, .6, 1, 0x6f8092], [0, 1, 0, 1, .8, .7, 0x9fb0c0], [0, 1, .37, .2, .6, .06, 0xffc247], [0, .62, 0, 1.04, .14, .74, 0xffc247], [-.62, 1.05, .1, .3, .7, .4, 0x6f8092], [.62, 1.05, .1, .3, .7, .4, 0x6f8092], [0, 1.72, 0, .66, .62, .64, 0x9fb0c0], [0, 1.78, .32, .52, .16, .04, 0x15191b], [0, 2.1, -.05, .1, .4, .66, 0xc8323a], [0, 1.45, 0, .7, .1, .68, 0xffc247]], k = new THREE.Group(); for (const [x, y, z, w, h, d, c] of g3) { const m = new THREE.Mesh(this.cube, new THREE.MeshLambertMaterial({ color: c })); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; k.add(m); } for (const x of [-.12, .12]) { const m = new THREE.Mesh(this.cube, new THREE.MeshBasicMaterial({ color: 0x9fe4ff })); m.scale.set(.09, .1, .04); m.position.set(x, 1.78, .35); k.add(m); } k.position.set(16, 0, 14.6); k.rotation.y = .7; g.add(k); this.block(16, 15); this.block(16, 14); }
    if (name === 'ember5') part([[17, 8.7, 4.4, 0xff8d24], [17, 10.9, 4, 0xffc247]], { size: 0.7, glow: true });
    // Somebody left a snowman by the campfire.
    if (name === 'snowman') { part([[14, .42, 20, 0xf6fafc]], { size: 1.05 }); part([[14, 1.25, 20, 0xffffff]], { size: 0.8 }); part([[14, 1.88, 20, 0xffffff]], { size: 0.6 }); part([[13.86, 1.98, 20.28, 0x15191b], [14.18, 1.98, 20.28, 0x15191b], [14, 1.84, 20.34, 0xf0932e], [14.1, 1.62, 20.38, 0xd64933], [14.1, 1.45, 20.38, 0xd64933], [13.9, 1.62, 20.38, 0xd64933]], { size: 0.13 }); this.block(14, 20); }
    if (name === 'ember4') part([[15.9, 8.7, 4.6, 0xffa52e], [18.1, 8.7, 4.6, 0xffc247]], { size: 0.7, glow: true });
    if (name === 'ember3') part([[16.6, 8.6, 4.4, 0xffa52e], [17.4, 8.6, 4.4, 0xffc247]], { size: 0.7, glow: true });
    if (name === 'ember2') part([[16.3, 9.4, 4, 0xffa52e], [17.7, 9.4, 4, 0xffc247], [17, 9.8, 5.1, 0x5a4a8a], [17, 9, 5.1, 0x5a4a8a]], { size: 0.7, glow: true });
    if (name === 'ember1') part([[17, 9.4, 4, 0xff8d24]], { size: 0.85, glow: true });
    this.laying = null;
  }

  marker() {
    this.mark = new THREE.Mesh(new THREE.OctahedronGeometry(.42), new THREE.MeshBasicMaterial({ color: 0xff6a1f }));
    this.mark.visible = false; this.scene.add(this.mark);
    this.tapRing = new THREE.Mesh(new THREE.RingGeometry(.3, .42, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
    this.tapRing.visible = false; this.scene.add(this.tapRing);
    // A round shadow straight below the player, to judge jumps by.
    this.blob = new THREE.Mesh(new THREE.CircleGeometry(.34, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x10202a, transparent: true, opacity: .42, depthWrite: false })); this.scene.add(this.blob);
  }

  moths() {
    const n = 26, m = this.mothMesh = new THREE.InstancedMesh(this.cube, new THREE.MeshBasicMaterial({ color: 0xe6f2ff }), n);
    m.visible = false; m.frustumCulled = false; this.scene.add(m);
  }

  // People and Moss are small groups of boxes with swinging legs.
  person(id, [x, z], { skin = 0xe0ac7e, hair = 0x3a2a20, shirt = 0x3f7fc4, scarf = 0xffc247, hat = null, legs = 0x37474f, size = 1, dust = false, torch = false, rope = false, boots = false, cape = null, top = null }) {
    this.removePerson(id);
    const g = new THREE.Group(), box = (w, h, d, c, px, py, pz, par = g) => {
      const m = new THREE.Mesh(this.cube, new THREE.MeshLambertMaterial({ color: c })); m.scale.set(w, h, d); m.position.set(px, py, pz); m.castShadow = true; par.add(m); return m;
    };
    const limb = (c, px, py, w, h, end) => { const p = new THREE.Group(); p.position.set(px, py, 0); g.add(p); box(w, h, w, c, 0, -h / 2, 0, p); box(w * 1.02, .14, w * 1.1, end, 0, -h + .05, .01, p); return p; };
    const L = [limb(legs, -.15, .5, .22, .5, 0x4a3020), limb(legs, .15, .5, .22, .5, 0x4a3020)];
    box(.58, .56, .36, shirt, 0, .78, 0); box(.62, .13, .42, scarf, 0, 1.04, 0); box(.16, .22, .08, scarf, 0, .92, .2);
    const A = [limb(shirt, -.4, 1.03, .18, .5, dust ? 0xdfeaff : skin), limb(shirt, .4, 1.03, .18, .5, dust ? 0xdfeaff : skin)];
    box(.56, .5, .5, skin, 0, 1.36, 0); box(.6, .16, .54, hair, 0, 1.6, -.01); box(.6, .4, .12, hair, 0, 1.44, -.24);
    box(.08, .1, .02, 0x1d2529, -.13, 1.38, .26); box(.08, .1, .02, 0x1d2529, .13, 1.38, .26); box(.16, .04, .02, 0xa8503c, 0, 1.23, .26);
    if (hat !== null) { box(.64, .16, .6, hat, 0, 1.7, 0); box(.5, .06, .18, hat, 0, 1.66, .34); }
    if (id === 'hazel') box(.95, .06, .95, 0x7a5230, 0, 1.64, 0), box(.5, .26, .5, 0x7a5230, 0, 1.78, 0);
    if (boots) for (const l of L) { box(.3, .2, .38, 0x8a939e, 0, -.4, .04, l); box(.32, .08, .4, 0xffc247, 0, -.3, .04, l); }
    if (torch) { box(.62, .07, .58, 0x1d2529, 0, 1.58, 0); box(.2, .18, .12, 0xfff1a8, 0, 1.6, .32).material.emissive.set(0xffd76a); }
    if (rope) for (let i = -2; i < 3; i++) box(.14, .14, .46, 0xf0d28c, i * .12, .78 + i * .1, 0);
    if (cape) { const [c, kind] = cape; if (kind === 'wings') for (const s of [-1, 1]) { box(.5, .62, .05, c, s * .38, .98, -.26).rotation.z = s * -.35; box(.34, .36, .05, 0xbfd3ee, s * .32, .58, -.26).rotation.z = s * .3; box(.12, .12, .06, 0x5a6f9a, s * .42, 1.02, -.29); } else { box(.62, .82, .07, c, 0, .68, -.27).rotation.x = .12; box(.66, .1, .2, c, 0, 1.08, -.18); if (kind) for (const [a, b] of [[-.18, .9], [.14, .8], [-.06, .62], [.2, .5], [-.2, .42]]) box(.07, .07, .03, 0xffe27a, a, b, -.29 - (.9 - b) * .12).material.emissive.set(0xffc247); } }
    if (top === 'crown') { box(.6, .12, .56, 0xffc247, 0, 1.84, 0); for (const [a, b] of [[-.24, .22], [0, .22], [.24, .22], [-.24, -.22], [0, -.22], [.24, -.22]]) box(.11, .18, .11, 0xffc247, a, 1.96, b); box(.1, .1, .04, 0xd64933, 0, 1.84, .29); }
    if (top === 'wizard') { box(.92, .07, .92, 0x5a3fa8, 0, 1.8, 0); [.56, .42, .28, .14].forEach((w, i) => box(w, .2, w, 0x6a4cc0, 0, 1.92 + i * .19, -i * .03)); box(.58, .08, .58, 0xffc247, 0, 1.88, 0); }
    if (top === 'feather') { box(.66, .16, .64, 0x7a3a2a, 0, 1.72, 0); box(.12, .6, .06, 0xffb03a, .2, 2.02, -.2); box(.12, .5, .06, 0xd64933, .02, 1.98, -.26); }
    if (top === 'frog') { box(.66, .24, .62, 0x5bab52, 0, 1.76, 0); for (const s of [-1, 1]) { box(.22, .22, .22, 0x5bab52, s * .2, 1.96, .14); box(.12, .12, .04, 0xffffff, s * .2, 1.98, .26); box(.06, .06, .03, 0x15191b, s * .2, 1.98, .29); } box(.4, .04, .03, 0x2f6b35, 0, 1.72, .32); }
    if (top === 'yeti') { box(.68, .3, .64, 0xf4f8fa, 0, 1.78, -.02); for (const s of [-1, 1]) { box(.1, .24, .1, 0xb9a88a, s * .24, 2.02, 0); box(.1, .5, .5, 0xf4f8fa, s * .34, 1.5, -.04); } }
    if (top === 'stone') { box(.7, .34, .66, 0x8a939e, 0, 1.76, 0); box(.72, .1, .68, 0x5c9a4f, 0, 1.95, 0); box(.08, .24, .08, 0x7a5230, .16, 2.1, 0); box(.32, .24, .32, 0xd68ad0, .16, 2.3, 0); }
    if (top === 'star') { box(.66, .14, .62, 0x4a3a78, 0, 1.72, 0); for (const r of [0, Math.PI / 4]) box(.44, .44, .1, 0xffc247, 0, 2.02, .1).rotation.z = r; }
    if (top === 'bobble') { box(.66, .24, .62, 0x3f7fc4, 0, 1.78, 0); box(.68, .1, .64, 0xffffff, 0, 1.68, 0); box(.24, .24, .24, 0xffffff, 0, 2.0, 0); }
    if (top === 'detective') { box(.66, .22, .62, 0x8a6a45, 0, 1.76, 0); box(.5, .1, .5, 0x9a7a52, 0, 1.92, 0); for (const z of [-.42, .42]) box(.5, .06, .24, 0x7a5a38, 0, 1.68, z); for (const x of [-.2, 0, .2]) box(.05, .23, .63, 0x5a4230, x, 1.765, 0); box(.2, .1, .1, 0xd64933, 0, 2.01, 0); }
    if (top === 'octopus') { box(.66, .26, .62, 0xb4508a, 0, 1.76, 0); box(.5, .24, .48, 0xb4508a, 0, 2, 0); for (const s of [-1, 1]) { box(.13, .15, .04, 0xffffff, s * .13, 1.98, .25); box(.06, .08, .03, 0x15191b, s * .13, 1.97, .28); } for (const [a, b] of [[-.36, .24], [.36, .24], [-.38, 0], [.38, 0], [-.36, -.24], [.36, -.24], [-.14, -.36], [.14, -.36]]) box(.12, .34, .12, 0x96407a, a, 1.55, b); }
    if (top === 'whale') { box(.64, .28, .74, 0x3a6f9a, 0, 1.78, 0); box(.5, .1, .6, 0xdfeef4, 0, 1.66, .1); box(.44, .1, .2, 0x2f5f88, 0, 1.92, -.44); for (const s of [-1, 1]) box(.03, .08, .08, 0x15191b, s * .33, 1.78, .24); box(.07, .2, .07, 0xbfe6f5, 0, 2.02, .1); box(.26, .07, .07, 0xbfe6f5, 0, 2.14, .1); }
    if (top === 'captain') { box(.66, .12, .62, 0x1f2f4a, 0, 1.69, 0); box(.76, .16, .72, 0xffffff, 0, 1.83, 0); box(.5, .05, .2, 0x15191b, 0, 1.65, .38); box(.14, .14, .04, 0xffc247, 0, 1.74, .32); }
    if (top === 'nightcap') { [[.72, .16, 0xffffff, 0], [.6, .2, 0x4a6fb8, 0], [.46, .2, 0x5a80cc, .05], [.32, .2, 0x4a6fb8, .13], [.2, .18, 0x5a80cc, .24]].forEach(([w, h, c, x], i) => box(w, h, w * .94, c, x, 1.7 + i * .17, 0)); box(.2, .2, .2, 0xffffff, .38, 2.4, 0); }
    if (top === 'turban') { box(.7, .2, .66, 0xf4f1e8, 0, 1.72, 0); box(.6, .2, .58, 0xd9722e, 0, 1.88, -.02); box(.42, .14, .42, 0xf4f1e8, 0, 2.02, -.02); box(.24, .6, .06, 0xf4f1e8, -.2, 1.4, -.34); box(.12, .12, .05, 0x2f8a9a, 0, 1.78, .34); }
    if (top === 'bell') { box(.78, .12, .74, 0xe0a21c, 0, 1.7, 0); box(.62, .24, .58, 0xffc247, 0, 1.86, 0); box(.42, .16, .4, 0xffc247, 0, 2.04, 0); box(.14, .14, .14, 0x7a5230, 0, 2.18, 0); }
    if (top === 'goggles') { box(.68, .14, .66, 0x3a2c30, 0, 1.62, 0); for (const s of [-.16, .16]) box(.24, .2, .08, 0x5fe0ff, s, 1.64, .35); }
    if (top === 'helmet') { box(.68, .22, .66, 0xffc247, 0, 1.76, 0); box(.5, .12, .48, 0xffc247, 0, 1.92, 0); box(.24, .2, .12, 0xfff6c8, 0, 1.8, .36).material.emissive.set(0xffe27a); }
    if (top === 'mushroom') { box(1, .3, 1, 0xd64933, 0, 1.86, 0); box(.64, .18, .64, 0xd64933, 0, 2.08, 0); for (const [a, b] of [[-.3, .3], [.34, .1], [0, -.36], [.1, .42]]) box(.2, .04, .2, 0xfff4dc, a, 2.02, b); box(.2, .14, .04, 0xfff4dc, -.2, 1.86, .51); }
    if (top === 'knight') { box(.68, .34, .64, 0x9fb0c0, 0, 1.76, 0); for (const s of [-1, 1]) box(.08, .5, .5, 0x9fb0c0, s * .33, 1.42, 0); box(.7, .08, .66, 0xffc247, 0, 1.62, 0); box(.1, .36, .7, 0xc8323a, 0, 2.06, -.06); }
    if (top === 'jester') { box(.66, .18, .62, 0x7a2f8a, 0, 1.72, 0); for (const [s, c] of [[-1, 0xd64933], [1, 0x3f8f7a]]) { box(.36, .3, .5, c, s * .2, 1.92, 0).rotation.z = s * -.3; box(.24, .2, .3, c, s * .46, 1.92, 0); box(.14, .14, .14, 0xffc247, s * .58, 1.78, 0); } }
    if (top === 'driver') { box(.68, .14, .64, 0x27406b, 0, 1.7, 0); box(.72, .24, .68, 0x3a5f94, 0, 1.88, -.02); for (const x of [-.22, 0, .22]) box(.06, .25, .69, 0xe8eef4, x, 1.88, -.02); box(.52, .05, .22, 0x15191b, 0, 1.65, .38); box(.2, .14, .05, 0xffc247, 0, 1.74, .33); }
    if (top === 'mole') { box(.68, .28, .64, 0x6a5560, 0, 1.78, -.02); box(.24, .16, .2, 0xf09aa8, 0, 1.76, .38); for (const s of [-1, 1]) { box(.22, .22, .05, 0x1d2529, s * .17, 1.92, .31); box(.14, .14, .03, 0xffffff, s * .17, 1.92, .34); box(.06, .07, .02, 0x15191b, s * .17, 1.91, .36); box(.14, .18, .12, 0x54424c, s * .36, 1.86, -.06); } }
    if (top === 'ears') for (const s of [-1, 1]) { box(.2, .22, .12, 0x6d5140, s * .22, 1.86, 0); box(.1, .12, .04, 0xc99a86, s * .22, 1.86, .06); }
    g.scale.setScalar(size); g.position.set(x, 0, z); this.scene.add(g);
    return this.people[id] = { g, L, A, torch, bob: rnd(x, z) * 6 };
  }
  removePerson(id) { if (this.people[id]) { this.drop(this.people[id].g); delete this.people[id]; } }

  hero(look) { const old = this.people.hero?.g.position; this.person('hero', old ? [old.x, old.z] : [15, 19], look); if (old) this.people.hero.g.position.y = old.y; if (!this.people.moss) this.wombat(); }
  wombat() {
    const g = new THREE.Group(), box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(this.cube, new THREE.MeshLambertMaterial({ color: c })); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    box(.62, .5, .9, 0x8a6a52, 0, .42, -.05); box(.52, .44, .4, 0x97765c, 0, .5, .5); box(.2, .14, .08, 0x3a2a26, 0, .5, .72);
    box(.14, .14, .08, 0x6d5140, -.2, .77, .44); box(.14, .14, .08, 0x6d5140, .2, .77, .44); box(.07, .09, .02, 0x15191b, -.16, .6, .71); box(.07, .09, .02, 0x15191b, .16, .6, .71);
    box(.58, .12, .16, 0x3fa08a, 0, .34, .3);
    const L = [[-.2, .3], [.2, .3], [-.2, -.35], [.2, -.35]].map(([x, z]) => box(.18, .22, .2, 0x6d5140, x, .11, z));
    g.position.set(14, 0, 20); this.scene.add(g); this.people.moss = { g, legs: L, moss: true, bob: 0 };
  }

  setNight(v, now) { this.nightTo = v; if (now) this.night = v; document.body.classList.toggle('night', v > .4); }

  // --- walking -------------------------------------------------------------
  cell(id) { const g = this.people[id].g.position; return [Math.round(g.x), Math.round(g.z)]; }
  // Shortest walk to a cell, or to the closest reachable cell beside it.
  route(to, near = 0) {
    const from = this.cell('hero'), q = [from], key = c => c[0] + ',' + c[1], prev = new Map([[key(from), null]]);
    let best = from, bd = Infinity;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], d = Math.hypot(c[0] - to[0], c[1] - to[1]);
      if (d < bd - 1e-6 && d >= near) { bd = d; best = c; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const n = [c[0] + a, c[1] + b];
        if (prev.has(key(n)) || !this.free(...n) || (a && b && (!this.free(c[0] + a, c[1]) || !this.free(c[0], c[1] + b)))) continue;
        prev.set(key(n), c); q.push(n);
      }
    }
    const path = []; for (let c = best; c && key(c) !== key(from); c = prev.get(key(c))) path.unshift(c);
    return { path, dist: bd };
  }
  // Everything solid near a spot in camp: ground, buildings and the player's own blocks.
  boxes(x, z) {
    const out = [], cx = Math.round(x), cz = Math.round(z);
    for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) {
      if (a < 0 || b < 0 || a >= W || b >= H) continue;
      out.push({ x0: a - .5, x1: a + .5, z0: b - .5, z1: b + .5, y0: -3, y1: this.blocked.has(a + ',' + b) ? this.height[a + ',' + b] : 0 });
      for (const [px, py, pz, c] of this.placed || []) if (px + PLOT.x === a && pz + PLOT.z === b) out.push({ x0: a - .5, x1: a + .5, z0: b - .5, z1: b + .5, y0: py, y1: py + (PALETTE[c]?.[3] === 'track' ? .24 : 1) }); // Tracks are flat, so people walk over them.
    }
    return out;
  }
  // A line of glowing dots from the player to the next goal.
  trail(path) {
    if (!this.dots) { this.dots = new THREE.InstancedMesh(this.cube, new THREE.MeshBasicMaterial({ color: 0xffd34d }), 40); this.dots.frustumCulled = false; this.scene.add(this.dots); }
    this.dots.visible = !!path; if (!path) return; const m = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) { const c = path[i + 1], s = c && i < path.length - 2 ? .16 + .12 * Math.max(0, Math.sin(this.time * 6 - i * .8)) : 0; m.makeScale(s, .06, s).setPosition(c?.[0] ?? 0, .05, c?.[1] ?? 0); this.dots.setMatrixAt(i, m); }
    this.dots.instanceMatrix.needsUpdate = true;
  }
  // Little cubes that fly out for splashes, sparks and prizes.
  burst(x, y, z, col, n = 14) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.cube, new THREE.MeshBasicMaterial({ color: Array.isArray(col) ? col[i % col.length] : col })); m.scale.setScalar(.1 + Math.random() * .13); m.position.set(x, y, z); this.scene.add(m); (this.bits ??= []).push({ m, v: [(Math.random() - .5) * 6, 4 + Math.random() * 4, (Math.random() - .5) * 6], t: 0 }); } }
  face(id, [x, z]) { const p = this.people[id]; if (p) p.turn = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
  put(id, [x, z]) { this.people[id].g.position.set(x, 0, z); }

  // --- input helpers -------------------------------------------------------
  aim(px, py) { this.ray.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.cam); }
  tapCell(px, py) {
    this.aim(px, py); const v = new THREE.Vector3();
    return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v) ? [Math.round(v.x), Math.round(v.z)] : null;
  }
  where(id) { const p = this.people[id]?.g.position; return p ? [p.x, p.z] : SPOTS[id]; }
  screen(id, y = 1) {
    const [x, z] = this.where(id), v = new THREE.Vector3(x, y, z).project(this.cam);
    const s = { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
    s.in = v.z < 1 && s.x > 0 && s.y > 0 && s.x < innerWidth && s.y < innerHeight; return s;
  }

  // --- free building -------------------------------------------------------
  drawPlot(placed) {
    this.placed = placed;
    for (const m of this.plotGroup.children) m.dispose(); this.plotGroup.clear();
    const rail = placed.filter(b => PALETTE[b[3]][3] === 'track'), rails = laid(rail), made = placed.filter(b => PALETTE[b[3]][3] && PALETTE[b[3]][3] !== 'track'),  norm = placed.filter(b => !PALETTE[b[3]][2] && !PALETTE[b[3]][3]), lamp = placed.filter(b => PALETTE[b[3]][2]), f = l => l.map(([x, y, z, c]) => [PLOT.x + x, y + .5, PLOT.z + z, PALETTE[c][1]]);
    if (norm.length) this.blocks(f(norm), { parent: this.plotGroup }).userData.list = norm;
    if (lamp.length) this.blocks(f(lamp), { parent: this.plotGroup, glow: true }).userData.list = lamp;
    for (const glow of [false, true]) { const l = made.flatMap(b => SHAPES[PALETTE[b[3]][3]](PALETTE[b[3]][1]).filter(p => !!p[7] === glow).map(p => [b, p])); if (!glow) l.push(...rails); if (!l.length) continue; const m = new THREE.InstancedMesh(this.cube, glow ? this.glow : this.mat, l.length), t = new THREE.Matrix4(), c = new THREE.Color(); l.forEach(([b, p], i) => { m.setMatrixAt(i, t.makeScale(p[3], p[4], p[5]).setPosition(PLOT.x + b[0] + p[0], b[1] + .5 + p[1], PLOT.z + b[2] + p[2])); m.setColorAt(i, c.set(p[6])); }); m.castShadow = !glow; m.receiveShadow = !glow; m.userData.list = l.map(([b]) => b); this.plotGroup.add(m); }
    // The engine starts again only when the tracks themselves change.
    const now = JSON.stringify(rail); if (rail.length || this.toys) { this.toys ??= new Toys(this); if (now !== this.toys.now) { this.toys.now = now; this.toys.lay(rail, PLOT); } }
  }
  // Returns the block that was hit and the empty space next to it.
  tapPlot(px, py) {
    this.aim(px, py);
    const hit = this.ray.intersectObjects(this.plotGroup.children)[0];
    if (hit) { const b = hit.object.userData.list[hit.instanceId], n = hit.face.normal; return { hit: b, at: [b[0] + n.x, b[1] + n.y, b[2] + n.z] }; }
    const c = this.tapCell(px, py); return c ? { at: [c[0] - PLOT.x, 0, c[1] - PLOT.z] } : null;
  }

  // --- each frame ----------------------------------------------------------
  resize() {
    this.renderer.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.updateProjectionMatrix();
  }
  step(dt) {
    this.time += dt; if (!this.course) this.toys?.move(dt); const t = this.time, hero = this.people.hero, ease = 1 - Math.exp(-dt * 5);
    // Moss trots to wherever the game sends him.
    const m = this.people.moss, to = this.mossTo;
    if (m && to) { const g = m.g.position, dx = to[0] - g.x, dz = to[1] - g.z, d = Math.hypot(dx, dz); m.move = d > .25; m.base = 0; if (m.move) { m.turn = Math.atan2(dx, dz); const s = Math.min(d, dt * 6.4); g.x += dx / d * s; g.z += dz / d * s; } } else if (m) m.move = false;
    this.bits = (this.bits || []).filter(b => { b.t += dt; b.v[1] -= dt * 16; b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; if (b.t > 1.1) { this.scene.remove(b.m); b.m.material.dispose(); return false; } return true; });
    for (const p of Object.values(this.people)) {
      const sw = p.move ? Math.sin(t * 13) * .7 : 0;
      if (p.L) { p.L[0].rotation.x = sw; p.L[1].rotation.x = -sw; p.A[0].rotation.x = -sw; p.A[1].rotation.x = sw; }
      if (p.legs) p.legs.forEach((l, i) => l.position.y = .11 + (p.move ? Math.max(0, Math.sin(t * 16 + i * 1.6)) * .1 : 0));
      if (p.ride) { p.A[0].rotation.x = p.A[1].rotation.x = Math.PI; p.L[0].rotation.x = p.L[1].rotation.x = -.5; }
      else if (p.jumping) { p.A[0].rotation.x = p.A[1].rotation.x = 2.6; p.L[0].rotation.x = .6; p.L[1].rotation.x = -.6; }
      p.g.position.y = (p.base || 0) + (p.move ? Math.abs(Math.sin(t * 13)) * .06 : Math.sin(t * 2 + p.bob) * .012 + .012);
      if (p.turn !== undefined) { let d = p.turn - p.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.g.rotation.y += d * (1 - Math.exp(-dt * 12)); }
    }
    // Day fades to night.
    this.night += (this.nightTo - this.night) * (1 - Math.exp(-dt * 1.2)); const n = this.night;
    this.dark = (this.dark || 0) + ((crsDark(this) - (this.dark || 0)) * (1 - Math.exp(-dt * 2.5))); const lit = 1 - this.dark * .9; this.hemi.intensity = (1.7 - n * .75) * lit; this.hemi.color.setRGB(1 - n * .45, .95 - n * .3, .86 + n * .14); if (this.course?.caves === 'fire') { this.hemi.color.setRGB(1, .74, .62); this.hemi.intensity = 1.5; } if (this.course?.caves === 'marsh') { this.hemi.color.setRGB(.78, 1, .96); this.hemi.intensity = 1.45; } if (this.course?.caves === 'snow') { this.hemi.color.setRGB(.86, .94, 1); this.hemi.intensity = 2.7; } if (this.course?.caves === 'sky') { this.hemi.color.setRGB(.84, .8, 1); this.hemi.intensity = 2.3; } if (this.course?.caves === 'desert') { this.hemi.color.setRGB(1, .93, .8); this.hemi.intensity = 2.3 * (1 - this.dark * .5); } if (this.course?.caves === 'sea') { this.wet = (this.wet ?? 0) + ((this.course.under ? 1 : 0) - (this.wet ?? 0)) * (1 - Math.exp(-dt * 3)); this.hemi.color.setRGB(1 - this.wet * .4, 1, 1); this.hemi.intensity = (2.4 - this.wet * .3) * (1 - this.dark * .75); }
    if (this.inside) { this.hemi.color.setRGB(1, .9, .82); this.hemi.intensity = 2.1; }
    this.sun.intensity = (2.4 - n * 1.6) * lit; this.sun.color.setRGB(1 - n * .4, .84 - n * .1, .66 + n * .34);
    this.fireLight.intensity = (10 + n * 45) * (.9 + Math.sin(t * 11) * .06 + Math.sin(t * 17) * .05); this.lampLight.intensity = n * (hero?.torch ? 26 : 13);
    this.fireLight.visible = this.beaconLight.visible = !this.course && !this.inside; // The lights at camp are too far away to reach a trail, but they would still slow down every pixel.
    this.flames.scale.set(1, 1 + Math.sin(t * 12) * .14, 1); this.water.position.y = Math.sin(t * 1.3) * .04;
    this.embers.visible = !this.beaconOff; this.beaconLight.intensity = this.beaconOff ? (this.groups.ember1 ? 14 : 0) : 40;
    this.mothMesh.visible = n > .5;
    // Camp glows: the fire, the beacon, a few sparks going up and fireflies after dark.
    if (!this.course) clock.value = t;
    if (!this.dots) { this.dots = new Dots(42); this.scene.add(this.dots.m); }
    this.dots.m.visible = !this.course && !this.inside;
    if (this.dots.m.visible) {
      const d = this.dots, k = .12 + n * .13; d.put(0, FIRE[0], 1, FIRE[1], 4 + Math.sin(t * 9) * .25, 0xff8a3c, k); d.put(1, 17, 11, 4, this.beaconOff ? 0 : 7 + Math.sin(t * 7) * .3, 0xff9a3c, .7);
      for (let i = 2; i < 16; i++) { const u = (t * (.22 + rnd(i, 1) * .16) + rnd(i, 2)) % 1; d.put(i, FIRE[0] + Math.sin(t + i * 2) * .3 * (1 + u * 2), .8 + u * 3.6, FIRE[1] + Math.cos(t * .8 + i) * .3 * (1 + u * 2), .22, 0xffa23c, (1 - u) * Math.min(1, u * 8)); }
      for (let i = 16; i < 42; i++) d.put(i, 4 + rnd(i, 1) * 32 + Math.sin(t * .4 + i) * 1.5, .7 + rnd(i, 3) * 2 + Math.sin(t * .7 + i * 2) * .3, 4 + rnd(i, 2) * 26 + Math.cos(t * .33 + i) * 1.5, .34, 0xe4ff8a, n * Math.max(0, Math.sin(t * (1 + rnd(i, 4)) + i)));
      d.send(42);
    }
    if (n > .5) { const m = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { const a = t * (.4 + rnd(i, 1) * .5) + i, r = 1 + rnd(i, 2) * 3.4, s = .1 + Math.abs(Math.sin(t * 9 + i)) * .1; m.makeScale(s, .05, .11).setPosition((this.mothAt?.[0] ?? 35) + Math.cos(a) * r, 1.2 + (this.mothAt?.[2] ?? 0) + rnd(i, 3) * 2.4 + Math.sin(t + i) * .3, (this.mothAt?.[1] ?? 13) + Math.sin(a) * r); this.mothMesh.setMatrixAt(i, m); } this.mothMesh.instanceMatrix.needsUpdate = true; }
    // Marker over the current goal.
    this.mark.visible = !!this.targetId && !this.building;
    if (this.targetId) { const [x, z] = this.where(this.targetId); this.mark.position.set(x, (this.targetY ?? 2.7) + Math.sin(t * 3) * .15, z); this.mark.rotation.y = t * 2; }
    if (this.tapRing.visible) { this.tapRing.material.opacity -= dt * 1.6; this.tapRing.scale.addScalar(dt); if (this.tapRing.material.opacity <= 0) this.tapRing.visible = false; }
    // Camera follows the hero, shifted so panels never cover them.
    const hp = hero?.g.position, crs = this.course;
    const inn = this.inside, desk = crs && this.desk, near = 1 - Math.exp(-dt * 5); if (desk) this.turnBack = 1.5; else this.turnBack = Math.max(0, (this.turnBack || 0) - dt); if (this.turnBack) this.yaw += ((desk ? desk.yaw : .08) - this.yaw) * near; const back = desk ? desk.d : crs?.now.far ?? 11.5; this.dist = (this.dist ?? 11.5) + (back - (this.dist ?? 11.5)) * near;
    const f = desk ? desk.at : this.building ? [PLOT.x + 2.5, 1.5, PLOT.z + 2.5] : inn && hp ? [inn.x + (hp.x - inn.x) * (this.cam.aspect < 1 ? .85 : .6), .9 + hp.y * .3, hp.z * .45 + .2] : this.look ?? (this.title && !crs ? [15, 3, 11] : hp ? (crs ? [hp.x, hp.y * .9 + (crs.floorY = (crs.floorY ?? hp.y) + (hp.y - (crs.floorY ?? hp.y)) * .1) * .1 + 1.5, hp.z - (crs.facing ? -3 : 3)] : [hp.x, .8 + hp.y * .6, hp.z]) : [18, 1, 15]);
    const goal = new THREE.Vector3(...f); if (this.cut || goal.distanceTo(this.focus) > 60) { this.focus.copy(goal); this.cut = false; } else this.focus.lerp(goal, crs ? 1 - Math.exp(-dt * 7) : ease * .7);
    const d = (this.building ? 14 : inn ? 16 : this.title && !crs ? 25 : crs ? this.dist : 17) * (this.cam.aspect < 1 ? 1.2 : 1), a = crs ? crs.pitch : inn ? .84 : .785, up = crs || inn ? Math.sin(a) : .72, out = crs || inn ? Math.cos(a) : .72, fov = crs ? 54 : inn ? 40 : 38;
    if (this.cam.fov !== fov) { this.cam.fov = fov; this.cam.far = crs ? 340 : 120; }
    this.cam.position.set(this.focus.x + Math.sin(this.yaw) * d * out, this.focus.y + d * up, this.focus.z + Math.cos(this.yaw) * d * out);
    // Rise above the trees to look at the beacon on its mountain.
    this.rise = crs ? (this.rise || 0) + ((this.vista && crs.mark ? 1 : 0) - (this.rise || 0)) * (1 - Math.exp(-dt * 1.8)) : 0; const peak = crs?.mark?.position; if (!peak) this.rise = 0; const high = this.rise;
    if (high > .002) { this.cam.position.lerp(new THREE.Vector3(peak.x - 14, peak.y + 30, this.focus.z - 4), high); this.cam.lookAt(this.focus.clone().lerp(new THREE.Vector3(peak.x, peak.y + 20, peak.z), high)); } else { this.lookUp = (this.lookUp || 0) + ((desk ? 0 : crs?.now.up || 0) - (this.lookUp || 0)) * near; this.cam.lookAt(this.focus.x, this.focus.y + this.lookUp, this.focus.z); }
    this.insetNow = this.insetNow.map((v, i) => v + (this.inset[i] - v) * ease);
    this.cam.setViewOffset(innerWidth, innerHeight, this.insetNow[0] / 2, this.insetNow[1] / 2, innerWidth, innerHeight);
    this.sun.position.set(this.focus.x - 14, 26, this.focus.z + 10); this.sun.target.position.copy(this.focus);
    this.lampLight.position.set((hp?.x ?? 0) + .3, (hp?.y ?? 0) + 2.1, (hp?.z ?? 0) - (crs ? .8 : -.5));
    if (this.shake > 0) { this.shake -= dt; const s = Math.min(.22, this.shake * .16); this.cam.position.x += Math.sin(t * 71) * s; this.cam.position.y += Math.sin(t * 57) * s; }
    this.cam.updateMatrixWorld();
    // Fog closes in as night falls, and the trees in front of the player fade.
    if (crs && hp) { this.fog ??= new THREE.Fog(0, 1, 2); this.scene.fog = this.fog; this.fog.color.setRGB(.52 - n * .44, .50 - n * .33, .50 - n * .2); if (crs.caves === 'train') { const k = 1 - (this.dark || 0) * .85; this.fog.color.setRGB((.78 - n * .62) * k, (.87 - n * .84) * k, (.9 - n * .5) * k); } else if (crs.caves === 'fire') this.fog.color.setRGB(.2, .085, .075); else if (crs.caves === 'marsh') this.fog.color.setRGB(.24, .36, .37); else if (crs.caves === 'snow') this.fog.color.setRGB(.58, .72, .82); else if (crs.caves === 'sky') this.fog.color.setRGB(.2, .16, .38); else if (crs.caves === 'desert') this.fog.color.setRGB(.86, .68, .45); else if (crs.caves === 'sea') { const w = this.wet || 0, k = 1 - this.dark * .7; this.fog.color.setRGB((.6 - w * .55) * k, (.79 - w * .44) * k, (.86 - w * .34) * k); } else if (crs.caves) this.fog.color.setRGB(.075 - this.dark * .05, .065 - this.dark * .045, .15 - this.dark * .1); this.fog.near = 34 - n * 12; this.fog.far = 92 - n * 14; if (crs.caves === 'sky') { this.fog.near = 40; this.fog.far = 104; } if (crs.caves === 'sea') { const w = this.wet || 0; this.fog.near = 40 - w * 24; this.fog.far = 130 - w * 66; } if (crs.caves === 'marsh' || crs.caves === 'snow') { this.mist = (this.mist ?? 0) + ((crs.now.mist ? 1 : 0) - (this.mist ?? 0)) * (1 - Math.exp(-dt * .8)); this.fog.near = 17 - this.mist * 4; this.fog.far = 62 - this.mist * 28; if (crs.caves === 'snow') { this.fog.near = 34 - this.mist * 21; this.fog.far = 92 - this.mist * 56; } }
      const v = new THREE.Vector3(hp.x, hp.y + .9, hp.z), depth = -v.clone().applyMatrix4(this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert()).z; v.project(this.cam); const b = this.renderer.getDrawingBufferSize(new THREE.Vector2()); crs.hole.value.set((v.x + 1) / 2 * b.x, (v.y + 1) / 2 * b.y, depth, b.y * .2); } else this.scene.fog = null;
  }
  render() { this.renderer.render(this.scene, this.cam); }
  // Keeps the game smooth. When frames take too long, the picture gets a little less sharp, one step at a time.
  // An iPad in Low Power Mode never shows more than 30 frames a second. A step that gains nothing is undone, so the picture stays sharp then.
  tune(ms) {
    const q = this.quality ??= { k: 0, n: 0, sum: 0, skip: 1 }; if (ms > 250) return; q.sum += ms; if (++q.n < 45) return; const avg = q.sum / q.n; q.n = q.sum = 0; if (q.skip) { q.skip--; return; }
    const was = q.was; q.was = 0; if (was && avg > was * .97) { q.limit = avg; return this.sharpen(q.k - 1); }
    if (avg > 19.5 && q.k < SHARP.length - 1 && !(q.limit && avg < q.limit * 1.08)) { q.was = avg; this.sharpen(q.k + 1); }
  }
  sharpen(k) { const q = this.quality; q.k = k; q.skip = 1; this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * SHARP[k]); }
  // A new place may be easier to draw, so a sharper picture gets another try.
  retune() { const q = this.quality; if (!q) return; Object.assign(q, { n: 0, sum: 0, skip: 1, was: 0, limit: 0 }); if (q.k) this.sharpen(q.k - 1); }
  get sharp() { return SHARP[this.quality?.k || 0]; }
  ping([x, z]) { this.tapRing.position.set(x, .06, z); this.tapRing.scale.setScalar(1); this.tapRing.material.opacity = 1; this.tapRing.visible = true; }
}

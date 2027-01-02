// The island in 3D: the beach with its steps, the camp, the signs, and the three kinds of night.
import * as THREE from '../../vendor/three.module.min.js';
import { World } from '../../js/world.js';
import { ripple, clock, Dots } from '../../js/shine.js';

const rnd = (x, z, k = 0) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const pick = (a, r) => a[Math.floor(r * a.length)];
export const W = 32, D = 26, RISE = .2, TOP = 14 * RISE;
// The beach goes up in 14 steps. Step 1 is next to the sea.
export const zOf = step => 24 - step, high = z => z >= 24 ? -1.2 : z <= 10 ? TOP : (24 - z) * RISE;
export const FIRE = [16, 7], TENT = [12.5, 4.5], POLE = [19, 3], WOOD = [10.9, 9], MAT = [18, 9], BOXES = [19, 14], CRAB = [9, 16], ROCK = [16, 2.6], SAFE = [16, 4.4];
export const WALLS = { rocks: [21.6, 6], jungle: [8.4, 6], sea: [15, 11] }, POOL = [[25, 18], [27.4, 15], [25, 13]];
export const PALMS = [[6, 11], [7, 14], [5, 7], [11.4, 1.6], [23, 3], [22, 10.6], [6.4, 18]];

export class Scene {
  constructor(canvas) {
    this.canvas = canvas; const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(38, 1, .5, 160); this.cube = new THREE.BoxGeometry(1, 1, 1);
    this.mat = new THREE.MeshLambertMaterial({ map: this.blockTexture() }); this.glow = new THREE.MeshBasicMaterial(); this.ray = new THREE.Raycaster();
    this.people = {}; this.time = 0; this.night = this.nightTo = 0; this.yaw = 0; this.inset = [0, 0]; this.insetNow = [0, 0]; this.focus = new THREE.Vector3(16, 3, 9); this.dist = 20;
    this.solids = []; this.loose = []; this.marks = {}; this.stuff = {}; this.wind = { x: 0, z: 0, to: [0, 0] }; this.sea = this.seaTo = 0; this.cold = this.coldTo = 0; this.fireOn = 1; this.fire = 1; this.shake = 0; this.seconds = [];
    this.lights(); this.land(); this.camp(); this.weather(); this.resize(); addEventListener('resize', () => this.resize());
    this.blob = new THREE.Mesh(new THREE.CircleGeometry(.34, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x10202a, transparent: true, opacity: .35, depthWrite: false })); this.scene.add(this.blob);
  }
  lights() {
    this.hemi = new THREE.HemisphereLight(0xfff6e2, 0x9fb08a, 1.8); this.sun = new THREE.DirectionalLight(0xffe6b8, 2.4); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(2048, 2048);
    Object.assign(s.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); s.camera.updateProjectionMatrix(); s.bias = -.0006; s.normalBias = .03;
    this.sun.position.set(4, 28, 22); this.sun.target.position.set(16, 0, 11); this.lamp = new THREE.PointLight(0xff8a3c, 0, 16, 1.3); this.lamp.position.set(FIRE[0], TOP + 1.6, FIRE[1]); this.scene.add(this.hemi, this.sun, this.sun.target, this.lamp);
  }
  // One box of any size. y is its bottom.
  box(x, y, z, w, h, d, c, { glow = false, solid = false, parent = this.scene } = {}) {
    this.paints ??= new Map(); const k = c + (glow ? 'g' : ''); if (!this.paints.has(k)) this.paints.set(k, glow ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c, map: this.mat.map }));
    const m = new THREE.Mesh(this.cube, this.paints.get(k)); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = !glow; m.receiveShadow = !glow; parent.add(m); if (solid) this.wall(x, z, w, d, y + h, y); return m;
  }
  // Many still boxes in one group become one thing to draw, which is much lighter for an iPad.
  bake(g) {
    const l = []; g.updateMatrixWorld(true); const back = g.matrixWorld.clone().invert(); g.traverse(m => m.isMesh && m.geometry === this.cube && !m.isInstancedMesh && !m.material.isMeshBasicMaterial && l.push(m));
    const all = new THREE.InstancedMesh(this.cube, this.mat, l.length); l.forEach((m, i) => { all.setMatrixAt(i, back.clone().multiply(m.matrixWorld)); all.setColorAt(i, m.material.color); m.removeFromParent(); }); all.castShadow = all.receiveShadow = true; all.frustumCulled = false; g.add(all); return g;
  }
  wall(x, z, w, d, top, low = -3) { const b = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: low, y1: top }; this.solids.push(b); return b; }
  label(text, x, y, z, size = .7) {
    const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'); q.fillStyle = '#fff4dc'; q.fillRect(0, 0, 96, 96); q.fillStyle = '#17303a'; q.font = '800 66px ui-rounded, system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, 48, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); m.rotation.x = -.5; this.scene.add(m); return m;
  }
  land() {
    const L = [], sand = [0xf0d79a, 0xecd08e, 0xf4dda6], wet = [0xd3ad6b, 0xcaa362, 0xdab674], grass = [0x86bd5f, 0x7db65a, 0x93c86a], wide = x => 3 + Math.round(Math.sin(x * .7) * .8);
    for (let x = 0; x < W; x++) for (let z = 0; z < D + 2; z++) {
      const y = high(z), green = z < 10 && (x < 7 || x > 24 || z < wide(x)); L.push([x, y - .5, z, z < 24 ? green ? pick(grass, rnd(x, z)) : z > 20 ? pick(wet, rnd(x, z)) : z > 18 && rnd(x, z, 9) > .5 ? 0xe2c07c : pick(sand, rnd(x, z)) : 0xb99a62]);
      if (z > 9 && z < 24) L.push([x, y - 1.45, z, 0xd9b878]);
    }
    // The hill at the back, the jungle on the left and the rocks on the right close the island in.
    for (let x = 0; x < W; x++) for (let z = -5; z < 1; z++) { const h = Math.round(2 + 3.2 * Math.exp(-(((x - 17) / 7) ** 2)) - z * .5 + rnd(x, z, 3)); for (let y = 0; y < h; y++) L.push([x, TOP + y + .5, z, y > h - 2 ? pick(grass, rnd(x, z, y)) : 0x8f9a92]); }
    const stone = [0x8f979c, 0x7f888e, 0x9aa3a8]; for (let x = 29; x < 34; x++) for (let z = -4; z < 23; z++) { const h = Math.round(1 + (x - 29) * .9 + rnd(x, z, 2) * 2.2), b = high(z); for (let y = 0; y < h; y++) L.push([x, b + y + .5, z, pick(stone, rnd(x, z, y))]); }
    for (const [x, z, h] of [[24, 1, 2], [25, 1, 3], [26, 2, 2], [27, 7, 2], [28, 9, 1], [28, 20, 1], [23, 20, 1]]) for (let y = 0; y < h; y++) L.push([x, high(z) + y + .5, z, pick(stone, rnd(x, z, y))]);
    for (const [x, z, h] of [[24, 1, 2], [25, 1, 3], [26, 2, 2], [27, 7, 2], [28, 9, 1], [28, 20, 1], [23, 20, 1]]) this.wall(x, z, 1, 1, high(z) + h);
    const leaf = [0x3f8a4a, 0x4b9950, 0x347a48]; for (let z = -4; z < 21; z += 2) for (const x of [-1, 1, 3]) { const a = x + rnd(x, z) * 1.2, b = z + rnd(z, x) * 1.2, y = high(Math.round(b)), h = 2 + Math.floor(rnd(x, z, 5) * 3); for (let i = 0; i < h; i++) L.push([a, y + i + .5, b, 0x7a5230]); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = 0; k < 2; k++) if (rnd(a + i, b + j, k) > .18) L.push([a + i, y + h + k + .5, b + j, pick(leaf, rnd(a, b + j, k))]); }
    this.blocks(L); this.details();
    this.wall(1.6, 10, 5, 40, 20); this.wall(31, 10, 5, 40, 20); this.wall(16, -1.4, 40, 4, 20); this.wall(16, 26, 40, 5, 20);
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(150, 110, 1, 1).rotateX(-Math.PI / 2), ripple(new THREE.MeshLambertMaterial({ color: 0x3fb2d0, transparent: true, opacity: .82 }))); this.water.position.set(16, .1, 40); this.scene.add(this.water);
    this.foam = []; for (let x = -2; x < 32; x += .8) { const m = this.box(x, 0, 23.4, .75, .06, .3, 0xffffff, { glow: true }); this.foam.push(m); }
    const deep = new THREE.Mesh(new THREE.PlaneGeometry(150, 90).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2c8fb0 })); deep.position.set(16, -1.3, 72); this.scene.add(deep);
    // Posts beside the beach steps, so a step can be found by its number.
    for (const n of [2, 4, 6, 8, 10, 12]) { const z = zOf(n); this.box(21.3, high(z), z, .16, .7, .16, 0x7a5230); this.label(n, 21.3, high(z) + .95, z + .12, .62); }
  }
  // Small things that make the island feel alive. None of them is solid, so nobody gets stuck.
  details() {
    const L = [], put = (x, y, z, w, h, d, c) => L.push([x, y + h / 2, z, w, h, d, c]), clear = (x, z) => ![FIRE, TENT, POLE, WOOD, MAT, BOXES, CRAB, ROCK, ...POOL].some(([a, b]) => Math.hypot(a - x, b - z) < 1.8);
    for (let i = 0; i < 190; i++) { // Grass, flowers and little bushes.
      const x = 4.5 + rnd(i, 1) * 24, z = 1 + rnd(i, 2) * 8.4; if (!(x < 6.6 || x > 24.4 || z < 2.6) || !clear(x, z)) continue; const k = rnd(i, 3);
      if (k < .62) for (let j = 0; j < 4; j++) put(x + rnd(i, j, 4) * .4 - .2, TOP, z + rnd(j, i, 5) * .4 - .2, .07, .2 + rnd(i, j, 6) * .26, .07, pick([0x5f9f45, 0x78b554, 0xa3cf6c], rnd(i, j)));
      else if (k < .9) { put(x, TOP, z, .06, .3, .06, 0x5f9f45); put(x, TOP + .3, z, .24, .1, .24, pick([0xff7a9c, 0xffd23f, 0xffffff, 0xff9447], rnd(i, 7))); put(x, TOP + .4, z, .1, .05, .1, 0xffb52e); }
      else { put(x, TOP, z, .7, .4, .6, 0x4b9950); put(x + .1, TOP + .4, z, .42, .22, .4, 0x62ad58); }
    }
    for (let i = 0; i < 70; i++) { // Shells, pebbles and sticks on the sand.
      const x = 6 + rnd(i, 11) * 22, z = 10.5 + rnd(i, 12) * 12.6, y = high(Math.round(z)), k = rnd(i, 13); if (!clear(x, z)) continue;
      if (k < .4) { const c = pick([0xffc9b5, 0xffffff, 0xf3a6b8], rnd(i, 14)); put(x, y, z, .2, .08, .16, c); put(x, y + .08, z - .02, .11, .05, .08, c); } else if (k < .8) put(x, y, z, .16 + rnd(i, 15) * .16, .1, .18, pick([0x9aa3a8, 0xb9b1a0, 0x8f979c], k * 9 % 1)); else put(x, y, z, .6 + rnd(i, 16) * .4, .08, .1, 0xa88457);
    }
    // Ferns at the edge of the jungle, and leaves that hang from the hill.
    for (let i = 0; i < 26; i++) { const z = -1 + i * .9, x = 4.3 + rnd(i, 21) * .8, y = high(Math.round(z)); for (let j = 0; j < 5; j++) { const a = j * 1.257 + i, c = j % 2 ? 0x3f8f4a : 0x59a955; put(x + Math.cos(a) * .2, y + .12, z + Math.sin(a) * .2, .26, .1, .26, c); put(x + Math.cos(a) * .42, y + .05, z + Math.sin(a) * .42, .2, .08, .2, c); } }
    for (let i = 0; i < 34; i++) { const x = 5 + rnd(i, 31) * 22, long = 1 + Math.floor(rnd(i, 32) * 5); if (x > 7 && x < 10.4) continue; for (let j = 0; j < long; j++) put(x + Math.sin(j) * .05, TOP + 2.9 - j * .32, .54, .16, .3, .08, j % 2 ? 0x4b9950 : 0x67b35c); }
    // The cave in the hill. What lives in there?
    put(8.7, TOP, .5, 2.2, 1.9, .06, 0x1c2430); put(8.7, TOP + 1.9, .5, 1.4, .4, .06, 0x1c2430); for (const [x, y, w, h] of [[7.4, 0, .5, 1.2], [7.3, 1.2, .5, .9], [10, 0, .5, 1], [10.1, 1, .5, 1.1], [7.9, 2, .6, .5], [9.5, 2, .6, .5], [8.7, 2.3, 1.2, .4]]) put(x, TOP + y, .62, w, h, .4, pick([0x7f888e, 0x9aa3a8, 0x8f979c], rnd(x, y)));
    // The broken boat that brought them here.
    const bx = 11.4, bz = 20.6, by = high(21); put(bx, by, bz, 3.4, .12, 1, 0x8a5a33); for (const s of [-1, 1]) { put(bx - .2, by + .1, bz + s * .56, 3.2, .3, .12, 0x3f7fc4); put(bx - .5, by + .4, bz + s * .62, 2.6, .2, .12, 0xfff4dc); } put(bx - 1.8, by + .1, bz, .14, .62, 1.1, 0x3f7fc4); put(bx - .8, by + .36, bz, .3, .08, 1.1, 0xb77b45); put(bx + .5, by + .36, bz, .3, .08, 1.1, 0xb77b45); put(bx + 2.1, by - .02, bz + .5, .9, .1, .16, 0x8a5a33); put(bx + 2.3, by - .02, bz - .3, .7, .1, .16, 0x3f7fc4); this.boat = this.wall(bx, bz, 3.4, 1.2, by + .6);
    const mesh = new THREE.InstancedMesh(this.cube, this.mat, L.length), m = new THREE.Matrix4(), c = new THREE.Color(); L.forEach(([x, y, z, w, h, d, k], i) => { mesh.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z)); mesh.setColorAt(i, c.set(k)); }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; this.scene.add(mesh);
  }
  // Seaweed left by the sea: a dark line right along each step.
  lines(l = []) { this.weed?.children.forEach(m => { if (m.geometry !== this.cube) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } }); this.weed?.removeFromParent(); this.weed = new THREE.Group(); this.scene.add(this.weed); for (const n of l) { const z = zOf(n); for (let x = 6; x < 24; x += .55) this.box(x + rnd(x, n) * .3, high(z), z + rnd(n, x) * .5 - .25, .42, .07, .2, pick([0x2f6b4f, 0x3d7a4a, 0x285a48], rnd(x, n, 1)), { parent: this.weed }); if (n % 2) { this.box(21.3, high(z), z, .16, .7, .16, 0x7a5230, { parent: this.weed }); const t = this.label(n, 21.3, high(z) + .95, z + .12, .62); this.weed.add(t); } } }
  palm(x, z) {
    const g = new THREE.Group(), top = new THREE.Group(); g.position.set(x, high(Math.round(z)), z); for (let i = 0; i < 6; i++) this.box(Math.sin(i * .5) * .14, i * .55, 0, .36, .58, .36, i % 2 ? 0x9a6f42 : 0x8a6238, { parent: g }); this.bake(g); top.position.set(.1, 3.3, 0);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, f = new THREE.Group(); f.rotation.y = a; top.add(f); for (let k = 0; k < 4; k++) { const m = this.box(0, 0, 0, .46 - k * .07, .1, .62, [0x3f8f4a, 0x4fa453, 0x66b95a, 0x8acb63][k], { parent: f }); m.position.set(0, .16 - k * k * .11, .35 + k * .52); m.rotation.x = .16 + k * .2; } }
    for (const [a, b] of [[.24, .1], [-.2, .16], [0, -.24]]) this.box(a, -.35, b, .26, .28, .26, 0x6b4426, { parent: top }); this.bake(top); g.add(top); this.scene.add(g); this.wall(x, z, .5, .5, high(Math.round(z)) + 3); return { g, top, k: rnd(x, z) * 6 };
  }
  camp() {
    this.lanterns = []; this.palms = PALMS.map(p => this.palm(...p));
    // The tent: two sloping sides made of boards, so the wind can take them one by one.
    this.tent = new THREE.Group(); this.scene.add(this.tent); this.wall(TENT[0], TENT[1], 3.2, 3, TOP + 1.6);
    // Fire.
    for (let i = 0; i < 8; i++) this.box(FIRE[0] + Math.cos(i * .785) * .62, TOP, FIRE[1] + Math.sin(i * .785) * .62, .34, .22, .34, 0x8f9793); this.wall(...FIRE, 1.1, 1.1, TOP + .7);
    this.flames = new THREE.Group(); this.flames.position.set(FIRE[0], TOP, FIRE[1]); this.scene.add(this.flames); for (const [x, y, z, s, c] of [[-.15, .1, .1, .4, 0xff7a1f], [.18, .12, -.08, .38, 0xff9a2c], [0, .42, 0, .34, 0xffc247]]) this.box(x, y, z, s, s, s, c, { glow: true, parent: this.flames });
    for (const [x, z] of [[14.2, 7], [17.8, 7.4]]) this.box(x, TOP, z, .5, .42, 1.7, 0x8a5a33, { solid: true });
    for (const [x, z] of [[14.4, 5.9], [20.4, 9.6], [6.9, 8.2]]) { this.box(x, TOP, z, .12, 1.5, .12, 0x7a5230); this.box(x + .16, TOP + 1.44, z, .44, .08, .1, 0x7a5230); this.lanterns.push(this.box(x + .3, TOP + 1.04, z, .24, .3, .24, 0xffd98a, { glow: true })); this.box(x + .3, TOP + 1.34, z, .3, .07, .3, 0x4a3524); this.box(x + .3, TOP + .99, z, .3, .06, .3, 0x4a3524); }
    // Flag pole.
    this.box(POLE[0], TOP, POLE[1], .16, 4.4, .16, 0x9a6f42, { solid: true }); this.flag = new THREE.Group(); this.flag.position.set(POLE[0], TOP + 3.9, POLE[1]); this.scene.add(this.flag); this.cloth = []; for (let i = 0; i < 5; i++) this.cloth.push(this.box(.24 + i * .3, -.4, 0, .31, .8, .07, i % 2 ? 0xfff4dc : 0xd64933, { parent: this.flag }));
    // Lookout stone, crab rock, woodpile, mat and boxes.
    this.box(ROCK[0], TOP, ROCK[1], 1.2, .4, 1, 0x9aa3a8, { solid: true });
    const cy = high(CRAB[1]); this.box(CRAB[0], cy, CRAB[1], 1.3, .5, 1, 0x8f979c, { solid: true }); this.crab = this.beast(CRAB[0], cy + .5, CRAB[1]);
    for (const [x, z] of [[WOOD[0] - .5, WOOD[1] + .1], [WOOD[0] + .5, WOOD[1] + .1]]) this.box(x, TOP, z, .14, .3, .8, 0x6b4426);
    this.box(MAT[0], TOP, MAT[1], 2.5, .05, 1.8, 0xd9bd84); this.crates = new THREE.Group(); this.scene.add(this.crates); this.resetDay();
    // Rock pools.
    this.pools = POOL.map(([x, z]) => { const g = new THREE.Group(), y = high(Math.round(z) - 1) - .02; g.position.set(x, y, z); this.scene.add(g); this.box(0, -.4, 0, 2.2, .42, 1.9, 0x7f888e, { parent: g }); for (let i = 0; i < 10; i++) { const a = i * .628; this.box(Math.cos(a) * .95, 0, Math.sin(a) * .8, .5, .26 + rnd(i, x) * .16, .46, pick([0x8f979c, 0x7f888e, 0x9aa3a8], rnd(i, z)), { parent: g }); } this.box(0, 0, 0, 1.6, .1, 1.3, 0x4cc4dc, { parent: g }); this.bake(g); const pets = new THREE.Group(); g.add(pets); return { g, pets, x, z, y }; });
    this.flagpoles = new THREE.Group(); this.scene.add(this.flagpoles);
  }
  beast(x, y, z, parent = this.scene) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const c = 0xe0593a; this.box(0, .1, 0, .5, .24, .36, c, { parent: g }); for (const s of [-1, 1]) { this.box(s * .38, .14, .18, .2, .2, .2, c, { parent: g }); this.box(s * .12, .34, .12, .07, .14, .07, 0xffffff, { parent: g }); this.box(s * .12, .4, .16, .05, .05, .04, 0x15191b, { parent: g }); for (const q of [-.1, .08]) this.box(s * .32, 0, q, .16, .1, .07, 0xb8432a, { parent: g }); } return g; }
  poolLook(list) { list.forEach((things, i) => { const p = this.pools[i].pets; p.clear(); things.forEach((t, k) => { const x = k ? .36 : -.36; if (t === 'star') for (let a = 0; a < 5; a++) { const m = this.box(x + Math.sin(a * 1.257) * .16, .1, Math.cos(a * 1.257) * .16, .15, .1, .26, 0xe23b3b, { parent: p }); m.rotation.y = a * 1.257; } else if (t === 'shell') { this.box(x, .1, 0, .4, .16, .34, 0x3f6fd0, { parent: p }); this.box(x, .24, -.04, .26, .12, .22, 0x6f9af0, { parent: p }); } else { const b = this.beast(x, .08, 0, p); b.scale.setScalar(.8); } }); }); }
  // Everything that a night can break or use up is new again in the morning.
  resetDay() {
    this.loose.forEach(b => b.m.removeFromParent()); this.loose = []; this.tent.clear(); this.crates.clear(); this.crates.position.set(0, 0, 0); this.site?.removeFromParent(); this.site = null; this.roof = [];
    if (this.guard) { this.solids = this.solids.filter(b => b !== this.guard); this.guard = null; } this.wallSite = null; this.made?.forEach(g => g.removeFromParent()); this.made = [];
    const [x, z] = TENT; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const m = this.box(x + s * (1.35 - k * .4), TOP + k * .48, z - 1.2 + i * .48, .5, .52, .46, i % 2 ? 0xfff4dc : 0xe8663c, { parent: this.tent }); this.roof.push(m); }
    this.box(x, TOP, z - 1.35, 2.2, 1.2, .1, 0xc9a56a, { parent: this.tent }); this.box(x, TOP, z + .1, 1.5, .2, 2, 0x5a7fb0, { parent: this.tent });
    if (this.boxWall) this.solids = this.solids.filter(b => b !== this.boxWall); this.boxWall = this.wall(BOXES[0], BOXES[1], 2, 1.2, high(BOXES[1]) + 1.2);
    for (const [a, b, h] of [[-.55, 0, 0], [.35, .1, 0], [-.1, -.05, .8]]) { const g = new THREE.Group(); g.position.set(BOXES[0] + a, high(BOXES[1]) + h, BOXES[1] + b); this.crates.add(g); this.box(0, 0, 0, .8, .78, .8, 0xb77b45, { parent: g }); this.box(0, .3, 0, .84, .14, .84, 0x8a5a33, { parent: g }); }
    this.setFire(1); this.coldTo = this.cold = 0; this.seaTo = this.sea = 0;
  }
  setFire(v) { this.fireOn = v; }
  carry() { this.crates.children.forEach(g => { g.position.x += SAFE[0] - BOXES[0]; g.position.z += SAFE[1] - BOXES[1]; g.position.y += TOP - high(BOXES[1]); }); this.solids = this.solids.filter(b => b !== this.boxWall); this.boxWall = this.wall(SAFE[0], SAFE[1], 2, 1.2, TOP + 1.2); }
  flags(n) { this.flagpoles.clear(); for (let i = 0; i < Math.min(n, 8); i++) { const x = 22.6 + (i % 4) * .8, z = 5 + Math.floor(i / 4); this.box(x, TOP, z, .08, 1.3, .08, 0x9a6f42, { parent: this.flagpoles }); this.box(x + .24, TOP + .9, z, .42, .34, .05, [0xffc247, 0x3f7fc4, 0xd64933, 0x4fa06a][i % 4], { parent: this.flagpoles }); } }

  // --- building by hand: slots that fill as the finger passes ---
  slots(list, c, size) {
    const g = new THREE.Group(); this.scene.add(g); this.site = g; this.made.push(g); const ghost = this.ghost ??= new THREE.MeshBasicMaterial({ color: 0xfff3b8, transparent: true, opacity: .42, depthWrite: false });
    return list.map(([x, y, z], i) => { const m = new THREE.Mesh(this.cube, ghost); m.scale.set(...size.map(s => s * .9)); m.position.set(x, y + size[1] / 2, z); g.add(m); return { m, c: pick(c, rnd(i, x + z)), size, full: false }; });
  }
  slotsDone(k) { this.kept = this.made.at(-1); }
  wallBlocks() { const g = this.wallSite; return g ? [...g.children] : []; }
  coconut(x, z) { const g = new THREE.Group(); g.position.set(x, high(Math.round(z)), z); this.scene.add(g); for (const [a, b] of [[0, 0], [.34, .16]]) { this.box(a, 0, b, .36, .34, .36, 0x6b4426, { parent: g }); this.box(a, .3, b, .2, .06, .2, 0x8a6238, { parent: g }); } return g; }
  put(id, x, z) { const p = this.people[id]; p.g.position.set(x, high(Math.round(z)), z); p.base = high(Math.round(z)); }
  fill(s) { this.paints.has(s.c + '') || this.box(0, -50, 0, 1, 1, 1, s.c).removeFromParent(); s.full = true; s.m.material = this.paints.get(s.c + ''); s.m.scale.set(...s.size); s.m.castShadow = s.m.receiveShadow = true; }
  onScreen(o) { const v = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).project(this.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }

  // --- lights over things to walk to ---
  mark(id, x, y, z, c = 0xffc247) { this.unmark(id); const m = new THREE.Mesh(this.gem ??= new THREE.OctahedronGeometry(.34), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); m.userData.y = y; this.scene.add(m); this.marks[id] = m; }
  unmark(id) { for (const k of id ? [id] : Object.keys(this.marks)) if (this.marks[k]) { this.marks[k].removeFromParent(); this.marks[k].material.dispose(); delete this.marks[k]; } }

  weather() {
    this.clouds = new THREE.Group(); this.scene.add(this.clouds); for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(i * 9 - 14, 14 + rnd(i, 1) * 2, -9 - rnd(i, 2) * 6); this.clouds.add(g); for (let k = 0; k < 5; k++) { const m = this.box((k - 2) * 1.1, rnd(i, k) * .5, rnd(k, i) * .8, 1.6, .9 + rnd(k, i, 3) * .7, 1.5, 0xffffff, { parent: g }); m.material = this.fluff ??= new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8fa9b8 }); m.castShadow = m.receiveShadow = false; } }
    this.birds = new THREE.Group(); this.scene.add(this.birds); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); for (const s of [-1, 1]) this.box(s * .24, 0, 0, .46, .05, .18, 0xffffff, { parent: g }); this.box(0, -.06, 0, .16, .14, .44, 0xffffff, { parent: g }); this.box(0, -.02, .26, .06, .06, .12, 0xffa23c, { parent: g }); g.userData.i = i; this.birds.add(g); }
    this.streaks = new THREE.InstancedMesh(this.cube, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 }), 60); this.streaks.frustumCulled = false; this.scene.add(this.streaks);
    // Frost: one thin white tile for each cell of the camp.
    const cells = []; for (let x = 4; x < 28; x++) for (let z = 1; z < 16; z++) cells.push([x, high(z) + .02, z, Math.hypot(x - FIRE[0], z - FIRE[1])]); this.frostCells = cells; this.frost = new THREE.InstancedMesh(this.cube, new THREE.MeshLambertMaterial({ color: 0xffffff, map: this.mat.map, emissive: 0x3f6f96, transparent: true, opacity: .86 }), cells.length); cells.forEach((c, i) => this.frost.setColorAt(i, new THREE.Color(pick([0xdff2ff, 0xc9e6fb, 0xeefaff], rnd(c[0], c[2]))))); this.frost.frustumCulled = false; this.frost.visible = false; this.scene.add(this.frost);
    this.dots = new Dots(83); this.scene.add(this.dots.m); this.look = {};
  }
  // How the day looks, so that the pictures tell the same story as the signs.
  day(kind, d) {
    const way = { rocks: [-1, 0], jungle: [1, 0], sea: [0, -1] }; this.kind = kind; this.wind.to = kind === 'wind' ? way[d.from].map(v => v * .5) : kind === 'cold' ? [0, 0] : [-.1, 0];
    this.clouds.visible = kind !== 'cold'; this.clouds.position.y = -2; this.fast = kind === 'wind' ? 5 * way[d.from][0] : .4; this.birds.visible = kind !== 'wind'; this.lines(d.lines || [2]); this.setNight(0);
  }
  setNight(v, now) { this.nightTo = v; if (now) this.night = v; document.body.classList.toggle('night', v > .4); }
  blow(list, dir) { for (const m of list) { const p = new THREE.Vector3(); m.updateWorldMatrix(true, false); m.getWorldPosition(p); m.removeFromParent(); m.position.copy(p); this.scene.add(m); this.loose.push({ m, v: [dir[0] * (6 + Math.random() * 5) + Math.random() - .5, 3 + Math.random() * 4, dir[1] * (6 + Math.random() * 5) + Math.random() - .5], s: Math.random() * 8 }); } }

  resize() { this.renderer.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.updateProjectionMatrix(); }
  // Everything solid near a spot.
  boxes(x, z) {
    const out = [], cx = Math.round(x), cz = Math.round(z); for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) out.push({ x0: a - .5, x1: a + .5, z0: b - .5, z1: b + .5, y0: -4, y1: high(b) });
    for (const b of this.solids) if (x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1) out.push(b); return out;
  }
  step(dt) {
    this.time += dt; const t = clock.value = this.time, near = k => 1 - Math.exp(-dt * k);
    const m = this.people.moss, to = this.mossTo; if (m && to) { const g = m.g.position, dx = to[0] - g.x, dz = to[1] - g.z, d = Math.hypot(dx, dz); m.move = d > .25; if (m.move) { m.turn = Math.atan2(dx, dz); const s = Math.min(d, dt * 6); g.x += dx / d * s; g.z += dz / d * s; } } else if (m) m.move = false; if (m) m.base = high(Math.round(m.g.position.z));
    this.bits = (this.bits || []).filter(b => { b.t += dt; b.v[1] -= dt * 16; b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; if (b.t > 1.1) { b.m.removeFromParent(); b.m.material.dispose(); return false; } return true; });
    for (const p of Object.values(this.people)) {
      const sw = p.move ? Math.sin(t * 13) * .7 : 0; if (p.L) { p.L[0].rotation.x = sw; p.L[1].rotation.x = -sw; p.A[0].rotation.x = -sw; p.A[1].rotation.x = sw; if (p.jumping) { p.A[0].rotation.x = p.A[1].rotation.x = 2.6; } }
      if (p.legs) p.legs.forEach((l, i) => l.position.y = .11 + (p.move ? Math.max(0, Math.sin(t * 16 + i * 1.6)) * .1 : 0)); p.g.position.y = (p.base || 0) + (p.move ? Math.abs(Math.sin(t * 13)) * .06 : Math.sin(t * 2 + (p.bob || 0)) * .012 + .012);
      if (p.turn !== undefined) { let d = p.turn - p.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.g.rotation.y += d * near(12); }
    }
    // Wind bends the palms and lifts the flag. With no wind the flag hangs down.
    const w = this.wind; w.x += (w.to[0] - w.x) * near(1.6); w.z += (w.to[1] - w.z) * near(1.6); const force = Math.min(1.4, Math.hypot(w.x, w.z)), gust = 1 + Math.sin(t * 2.3) * .16 + Math.sin(t * 5.1) * .08;
    for (const p of this.palms) { p.g.rotation.z = -w.x * .2 * gust; p.g.rotation.x = w.z * .2 * gust; p.top.rotation.z = -w.x * .34 * gust + Math.sin(t * 1.4 + p.k) * .02; p.top.rotation.x = w.z * .34 * gust; }
    const lift = Math.min(1, force * 2.6); this.flag.rotation.y = force > .02 ? Math.atan2(-w.z, w.x) : 0; this.flag.rotation.z = -(1 - lift) * 1.45; this.cloth.forEach((c, i) => c.position.z = Math.sin(t * (4 + force * 8) - i * .9) * .05 * i * lift);
    for (const c of this.clouds.children) { c.position.x += this.fast * dt; if (c.position.x > 52) c.position.x = -20; if (c.position.x < -20) c.position.x = 52; }
    for (const b of this.birds.children) { const a = t * .3 + b.userData.i * .5; b.position.set(16 + Math.cos(a) * 13, 11.5 + Math.sin(t + b.userData.i) * .5, -5 + Math.sin(a) * 4); b.rotation.y = -a; b.children.slice(0, 2).forEach((s, i) => s.rotation.z = Math.sin(t * 7 + b.userData.i) * (i ? .5 : -.5)); }
    this.crab.rotation.y = this.kind === 'wind' ? 0 : Math.sin(t * .8) * .5;
    const blow = Math.max(0, force - .7); this.streaks.visible = blow > .05; if (this.streaks.visible) { const mt = new THREE.Matrix4(), side = Math.abs(w.x) > Math.abs(w.z); for (let i = 0; i < 60; i++) { const u = (t * (.5 + rnd(i, 1) * .5) + rnd(i, 2)) % 1, far = 34 * u - 17, x = side ? 16 + far * Math.sign(w.x) : 4 + rnd(i, 3) * 24, z = side ? rnd(i, 3) * 16 : 8 + far * Math.sign(w.z); mt.makeScale(side ? 1.6 : .05, .05, side ? .05 : 1.6).setPosition(x, TOP + .3 + rnd(i, 4) * 4, z); this.streaks.setMatrixAt(i, mt); } this.streaks.instanceMatrix.needsUpdate = true; }
    this.loose = this.loose.filter(b => { b.v[1] -= dt * 9; const p = b.m.position; p.x += b.v[0] * dt; p.y += b.v[1] * dt; p.z += b.v[2] * dt; b.m.rotation.x += dt * b.s; b.m.rotation.z += dt * b.s * .7; if (p.y < -6 || Math.abs(p.x - 16) > 40) { b.m.removeFromParent(); return false; } return true; });
    // The sea climbs by its height, so it finds the steps by itself.
    this.sea += (this.seaTo - this.sea) * near(.55); const level = .1 + this.sea * RISE + Math.sin(t * 1.1) * .05; this.water.position.y = level; const edge = 23.5 - Math.min(14, Math.floor(level / RISE)); this.foam.forEach((f, i) => { const s = Math.sin(t * 1.5 + i * .7), b = i % 2 ? 1.1 : 0; f.position.set(f.position.x, level + (b ? .015 : .03), edge + .2 + b * (.7 + s * .3)); f.scale.set(b ? .4 + s * .2 : .8, .04, b ? .12 : .3 + s * .12); });
    if (this.float) this.crates.children.forEach((g, i) => { const y = high(BOXES[1]) + (i === 2 ? .8 : 0); if (level > high(BOXES[1]) + .1) { g.position.y = Math.max(y, level - .3); g.position.z += dt * 1.5; g.rotation.y += dt * .4 * (i - 1); g.rotation.z = Math.sin(t * 2 + i) * .16; } });
    // Frost comes in from the edges and stops at the ring of the fire.
    this.cold += (this.coldTo - this.cold) * near(.5); this.frost.visible = this.cold > .02; if (this.frost.visible) { const mt = new THREE.Matrix4(), r = 16 * (1 - this.cold); this.frostCells.forEach(([x, y, z, d], i) => { const s = Math.max(0, Math.min(1, d - r)) * (d < (this.warm ?? 0) ? 0 : 1); mt.makeScale(s * .98, .04, s * .98).setPosition(x, y + rnd(x, z) * .02, z); this.frost.setMatrixAt(i, mt); }); this.frost.instanceMatrix.needsUpdate = true; }
    this.fire += (this.fireOn - this.fire) * near(1.4); this.flames.visible = this.fire > .05; this.flames.scale.set(this.fire, this.fire * (1 + Math.sin(t * 12) * .14), this.fire);
    this.night += (this.nightTo - this.night) * near(1.1); const n = this.night; this.hemi.intensity = 1.8 - n * .9; this.hemi.color.setRGB(1 - n * .66, .96 - n * .42, .88 + n * .12); this.fluff.emissiveIntensity = 1 - n * .85; this.sun.intensity = 2.4 - n * 1.5; this.sun.color.setRGB(1 - n * .55, .9 - n * .22, .72 + n * .28); this.lamp.intensity = (5 + n * 27) * this.fire * (.9 + Math.sin(t * 11) * .07);
    for (const k in this.marks) { const q = this.marks[k]; q.position.y = q.userData.y + Math.sin(t * 3) * .15; q.rotation.y = t * 2; }
    const d = this.dots; this.lanterns.forEach((l, i) => d.put(40 + i, l.position.x, l.position.y, l.position.z, 2.6, 0xffb14a, .08 + n * .5)); const ice = this.cold; for (let i = 0; i < 40; i++) { const u = (t * (.08 + rnd(i, 1) * .08) + rnd(i, 2)) % 1; d.put(43 + i, 4 + rnd(i, 3) * 24 + Math.sin(t + i) * .4, TOP + 6 * (1 - u), rnd(i, 4) * 15, .2, 0xffffff, ice * .9); } d.put(0, FIRE[0], TOP + 1, FIRE[1], 4.4 * this.fire, 0xff8a3c, .1 + n * .16); for (let i = 1; i < 14; i++) { const u = (t * (.22 + rnd(i, 1) * .16) + rnd(i, 2)) % 1; d.put(i, FIRE[0] + Math.sin(t + i * 2) * .3 * (1 + u * 2) + w.x * u * 2, TOP + .8 + u * 3, FIRE[1] + Math.cos(t * .8 + i) * .3, .22, 0xffa23c, (1 - u) * this.fire); } for (let i = 14; i < 40; i++) d.put(i, 6 + rnd(i, 1) * 20 + Math.sin(t * .4 + i), TOP + .8 + rnd(i, 3) * 2, 2 + rnd(i, 2) * 10, .32, 0xe4ff8a, force > .7 ? 0 : n * (1 - this.cold) * Math.max(0, Math.sin(t * (1 + rnd(i, 4)) + i))); d.send(83);
    // Camera.
    const hp = this.people.hero?.g.position, v = this.view, f = v ? v.at : hp ? [hp.x * .8 + 3.2, hp.y + .6, hp.z - .6] : [16, 3, 9], tall = this.cam.aspect < 1, D0 = (v ? v.d : 19) * (tall ? 1.35 : 1); this.focus.lerp(new THREE.Vector3(...f), this.cut ? 1 : near(3.6)); this.dist += (D0 - this.dist) * (this.cut ? 1 : near(3)); this.cut = false;
    const yaw = this.yaw + (v?.yaw || 0), pitch = v?.pitch ?? .74; this.turn = (this.turn ?? 0) + (yaw - (this.turn ?? 0)) * near(6); this.tilt = (this.tilt ?? .74) + (pitch - (this.tilt ?? .74)) * near(4); this.cam.position.set(this.focus.x + Math.sin(this.turn) * this.dist * Math.cos(this.tilt), this.focus.y + this.dist * Math.sin(this.tilt), this.focus.z + Math.cos(this.turn) * this.dist * Math.cos(this.tilt)); this.cam.lookAt(this.focus);
    this.insetNow = this.insetNow.map((q, i) => q + (this.inset[i] - q) * near(5)); this.cam.setViewOffset(innerWidth, innerHeight, this.insetNow[0] / 2, this.insetNow[1] / 2, innerWidth, innerHeight);
    if (this.shake > 0) { this.shake -= dt; const s = Math.min(.22, this.shake * .16); this.cam.position.x += Math.sin(t * 71) * s; this.cam.position.y += Math.sin(t * 57) * s; } this.cam.updateMatrixWorld();
  }
  render() { this.renderer.render(this.scene, this.cam); }
}
// The look of the blocks and the people is the same as in The Ember Trail.
for (const k of ['blockTexture', 'blocks', 'person', 'removePerson', 'drop', 'hero', 'wombat', 'burst', 'tune', 'sharpen']) Scene.prototype[k] = World.prototype[k];

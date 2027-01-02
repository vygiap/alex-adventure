// The camp in 3D: a clearing with the food in the middle, and three paths that lead to it.
import * as THREE from '../../vendor/three.module.min.js';
import { Scene } from '../../island/js/scene.js';
import { ripple, clock, Dots } from '../../js/shine.js';
import { Pack } from './pack.js';

const rnd = (x, z, k = 0) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.floor(r * a.length)];
const X0 = -10, X1 = 43, Z0 = -10, Z1 = 31;
export const MID = [16.5, 17], PILE = [16.5, 16], FIRE = [13, 19.5], DRUM = [20.5, 12.6], THROWER = [13.2, 22];
// wall: the cell line of the wall. from: where the raccoons start. mouth: just inside the camp. ends: the two bushes that they squeeze through.
export const WAY = {
  river: { wall: [8, 17], along: 'z', from: [-6, 17], out: [5.5, 17], mouth: [10.5, 17], ends: [[8, 13], [8, 21]], dir: [1, 0], look: { at: [8, 1.5, 17], d: 16, yaw: .8, pitch: .5 } },
  forest: { wall: [16.5, 9], along: 'x', from: [16.5, -5], out: [16.5, 6.5], mouth: [16.5, 11.5], ends: [[13, 9], [20, 9]], dir: [0, 1], look: { at: [16.5, 1.5, 9], d: 15, yaw: .2, pitch: .42 } },
  hill: { wall: [25, 16.5], along: 'z', from: [37, 16.5], out: [27.5, 16.5], mouth: [22.5, 16.5], ends: [[25, 12], [25, 21]], dir: [-1, 0], look: { at: [25, 1.5, 16.5], d: 16, yaw: -.8, pitch: .5 } }
};
export const SCOUTS = { kip: [19.8, 20.6], wren: [12.2, 13.4], moss: [16.4, 20.4] };
const inRiver = (x, z) => x < 9 && z >= 14 && z <= 20, inForest = (x, z) => z < 10 && x >= 14 && x <= 19, inHill = (x, z) => x > 24 && z >= 13 && z <= 20, clear = (x, z) => x >= 9 && x <= 24 && z >= 10 && z <= 24;
const water = x => x >= 1 && x <= 4, bush = (x, z) => Object.values(WAY).some(w => w.ends.some(([a, b]) => Math.abs(a - x) < (w.along === 'z' ? 2 : 1) && Math.abs(b - z) < (w.along === 'z' ? 1 : 2)));
const stoneAt = (x, z) => water(x) && (z === 15 || z === 17 || z === 19);
// How high the ground is in each cell.
export function ground(x, z) {
  x = Math.round(x); z = Math.round(z); if (clear(x, z)) return 0; if (inRiver(x, z)) return water(x) ? stoneAt(x, z) ? 0 : -.55 : 0; if (inForest(x, z)) return 0; if (inHill(x, z)) return Math.max(0, Math.min(5, Math.ceil((x - 27) / 2) * .5)); if (bush(x, z)) return 1;
  if (x > 24) return Math.round(1.5 + (x - 24) * .42 + rnd(x, z, 2) * 1.6 + (z < 10 ? 1 : 0)); if (z < 10) return x < 9 && water(x) ? -.55 : x >= 11 && x <= 22 ? 1 : 0; if (x < 9) return water(x) ? -.55 : x > 4 ? 1 : 0; return 0;
}

export class Camp extends Scene {
  lights() { super.lights(); this.sun.position.set(6, 30, 30); this.sun.target.position.set(16.5, 0, 15); this.lamp.position.set(FIRE[0], 1.6, FIRE[1]); }
  land() {
    const L = [], grass = [0x86bd5f, 0x7db65a, 0x93c86a], dark = [0x5b9a4c, 0x64a352, 0x559248], path = [0xe0c088, 0xd9b77c, 0xe6c892], rock = [0x9aa3a8, 0x8f979c, 0xa9b0b2], bed = [0xb99a62, 0xa98b56];
    for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
      const h = ground(x, z), way = inRiver(x, z) || inForest(x, z) || inHill(x, z), worn = clear(x, z) && (Math.hypot(x - MID[0], z - 16.5) < 3.4 + rnd(x, z) || (z >= 15 && z <= 19 && (x < 14 || x > 19)) || (x >= 15 && x <= 18 && z < 15)), bushy = !way && !clear(x, z) && bush(x, z);
      const top = h < 0 ? pick(bed, rnd(x, z)) : inHill(x, z) && h ? pick(rock, rnd(x, z)) : way || worn ? pick(path, rnd(x, z)) : x > 24 && !clear(x, z) && !bushy ? rnd(x, z, 5) > .42 ? pick(grass, rnd(x, z)) : pick(rock, rnd(x, z, 1)) : bushy ? pick([0x3f8a4a, 0x4b9950], rnd(x, z)) : z < 10 || x < 9 ? pick(dark, rnd(x, z)) : pick(grass, rnd(x, z));
      L.push([x, h - .5, z, top]); for (let y = h - 1; y > -1; y--) L.push([x, y - .5, z, x > 24 ? pick(rock, rnd(x, z, y)) : pick([0x7a9a4e, 0x6f8f48], rnd(x, z, y))]);
    }
    // Trees: thick on both sides of the forest path, and a few more around the camp.
    const leaf = [0x3f8a4a, 0x4b9950, 0x347a48, 0x59a955], tree = (a, b, h, wide = 1) => { const y = Math.max(0, ground(a, b)); for (let i = 0; i < h; i++) L.push([a, y + i + .5, b, 0x7a5230]); for (let i = -wide; i <= wide; i++) for (let j = -wide; j <= wide; j++) for (let k = 0; k < 3; k++) if (Math.abs(i) + Math.abs(j) + k < wide * 2 + 1.4 && rnd(a + i, b + j, k) > .1) L.push([a + i, y + h + k + .5, b + j, pick(leaf, rnd(a + i, b + j, k + 4))]); };
    for (let x = -9; x < 27; x += 3) for (let z = -9; z < 8; z += 3) { const a = Math.round(x + rnd(x, z) * 1.4), b = Math.round(z + rnd(z, x) * 1.4); if (a > 11.5 && a < 21.5 && a > 12 || water(a) || water(a - 1) || water(a + 1)) continue; tree(a, b, 3 + Math.floor(rnd(x, z, 5) * 3)); }
    for (let z = -9; z < 8; z += 3) for (const a of [11.5, 21.5]) tree(Math.round(a + (a < 16 ? -.4 : .4)), z + 1, 4 + Math.floor(rnd(a, z) * 2));
    for (const [a, b] of [[6, 10], [7, 24], [-3, 11], [-2, 24], [-7, 15], [-7, 21], [6, 28], [27, 26], [33, 25], [38, 11]]) tree(a, b, 2 + Math.floor(rnd(a, b) * 2));
    this.blocks(L); const D = [], put = (x, y, z, w, h, d, c) => D.push([x, y + h / 2, z, w, h, d, c]);
    for (let i = 0; i < 260; i++) { // Grass, flowers and mushrooms. None of them is solid.
      const x = 5 + rnd(i, 1) * 23, z = 10 + rnd(i, 2) * 18, k = rnd(i, 3), y = ground(x, z); if (Math.hypot(x - 16.5, z - 17) < 6 || y < 0 || (z > 13 && z < 21)) continue;
      if (k < .6) for (let j = 0; j < 4; j++) put(x + rnd(i, j, 4) * .4 - .2, y, z + rnd(j, i, 5) * .4 - .2, .07, .2 + rnd(i, j, 6) * .26, .07, pick([0x5f9f45, 0x78b554, 0xa3cf6c], rnd(i, j)));
      else if (k < .92) { put(x, y, z, .06, .3, .06, 0x5f9f45); put(x, y + .3, z, .24, .1, .24, pick([0xff7a9c, 0xffd23f, 0xffffff, 0xff9447], rnd(i, 7))); put(x, y + .4, z, .1, .05, .1, 0xffb52e); } else { put(x, y, z, .12, .22, .12, 0xfff4dc); put(x, y + .22, z, .36, .16, .36, 0xd64933); }
    }
    // Stepping stones, and posts with a flag at both sides of each path, so that its width is easy to see.
    for (const z of [15, 17, 19]) for (let x = 1; x < 5; x++) put(x, -.02, z, .86, .1, .86, 0xb9c0c2);
    for (const w of Object.values(WAY)) for (const [x, z] of w.ends) { const [a, b] = w.along === 'z' ? [x + w.dir[0], z] : [x, z + 1]; put(a, 0, b, .22, 1.5, .22, 0x7a5230); put(a, 1.5, b, .34, .12, .34, 0xffc247); }
    const mesh = new THREE.InstancedMesh(this.cube, this.mat, D.length), m = new THREE.Matrix4(), c = new THREE.Color(); D.forEach(([x, y, z, w, h, d, k], i) => { mesh.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z)); mesh.setColorAt(i, c.set(k)); }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; this.scene.add(mesh);
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(4, Z1 - Z0 + 1).rotateX(-Math.PI / 2), ripple(new THREE.MeshLambertMaterial({ color: 0x3fa4d0, transparent: true, opacity: .84 }))); this.water.position.set(2.5, -.14, (Z0 + Z1) / 2); this.scene.add(this.water);
  }
  camp() {
    this.lanterns = []; this.made = []; this.solidNow = []; this.gifts = new THREE.Group(); this.kit = new THREE.Group(); this.crosses = new THREE.Group(); this.prints = new THREE.Group(); this.scene.add(this.gifts, this.kit, this.crosses, this.prints);
    const tent = (x, z, a, b) => { const g = new THREE.Group(); g.position.set(x, 0, z); this.scene.add(g); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) this.box(s * (1.2 - k * .36), k * .44, -1.1 + i * .44, .46, .48, .43, i % 2 ? 0xfff4dc : a, { parent: g }); this.box(0, 0, -1.2, 1.9, 1.1, .1, 0xc9a56a, { parent: g }); this.box(0, 0, .2, 1.3, .18, 1.8, b, { parent: g }); this.bake(g); this.wall(x, z, 2.8, 2.7, 1.5); };
    tent(11, 11.6, 0xe8663c, 0x5a7fb0); tent(22.4, 22.6, 0x3f7fc4, 0xd98a5a);
    for (let i = 0; i < 8; i++) this.box(FIRE[0] + Math.cos(i * .785) * .62, 0, FIRE[1] + Math.sin(i * .785) * .62, .34, .22, .34, 0x8f9793); this.wall(...FIRE, 1.1, 1.1, .7);
    this.flames = new THREE.Group(); this.flames.position.set(FIRE[0], 0, FIRE[1]); this.scene.add(this.flames); for (const [x, y, z, s, c] of [[-.15, .1, .1, .4, 0xff7a1f], [.18, .12, -.08, .38, 0xff9a2c], [0, .42, 0, .34, 0xffc247]]) this.box(x, y, z, s, s, s, c, { glow: true, parent: this.flames });
    for (const [x, z] of [[14.2, 11.2], [18.9, 23.4], [10, 21.6], [23.4, 11.4]]) this.lamppost(x, z);
    // The food: twelve baskets on a low wooden table.
    this.box(PILE[0], 0, PILE[1], 3.4, .26, 2.3, 0x9a6538, { solid: true }); this.baskets = Array.from({ length: 12 }, (_, i) => { const g = new THREE.Group(); g.position.set(PILE[0] - 1.2 + (i % 4) * .8, .26 + 0, PILE[1] - .72 + Math.floor(i / 4) * .72); this.scene.add(g); this.box(0, 0, 0, .56, .34, .46, 0xb77b45, { parent: g }); this.box(0, .3, 0, .6, .07, .5, 0x8a5a33, { parent: g }); const c = [0xff8a2a, 0xe23b3b, 0x8fc24a, 0xffd23f][i % 4]; this.box(-.1, .34, .03, .22, .18, .22, c, { parent: g }); this.box(.13, .34, -.05, .2, .15, .2, c, { parent: g }); return g; });
    this.pack = new Pack(this.scene, this.cube, this.mat); this.ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0, depthWrite: false })); this.scene.add(this.ring);
  }
  lamppost(x, z, parent = this.scene) { this.box(x, 0, z, .12, 1.5, .12, 0x7a5230, { parent }); this.box(x + .16, 1.44, z, .44, .08, .1, 0x7a5230, { parent }); const l = this.box(x + .3, 1.04, z, .24, .3, .24, 0xffd98a, { glow: true, parent }); this.box(x + .3, 1.34, z, .3, .07, .3, 0x4a3524, { parent }); this.lanterns.push(l); return l; }
  weather() {
    this.clouds = new THREE.Group(); this.scene.add(this.clouds); this.fluff = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8fa9b8 }); for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(i * 10 - 12, 13 + rnd(i, 1) * 2, -16 - rnd(i, 2) * 6); this.clouds.add(g); for (let k = 0; k < 5; k++) { const m = this.box((k - 2) * 1.1, rnd(i, k) * .5, rnd(k, i) * .8, 1.6, .9 + rnd(k, i, 3) * .7, 1.5, 0xffffff, { parent: g }); m.material = this.fluff; m.castShadow = m.receiveShadow = false; } }
    this.dots = new Dots(70); this.scene.add(this.dots.m);
  }

  // --- what the player puts up ---------------------------------------------------------------
  // A big red cross that stands on a path, one for each report.
  cross(list) { this.crosses.clear(); for (const p of list) { const w = WAY[p], g = new THREE.Group(); g.position.set(w.out[0] + w.dir[0] * 1.5, 1.9, w.out[1] + w.dir[1] * 1.5); for (const s of [-1, 1]) { const m = this.box(0, 0, 0, .55, 3.6, .4, 0xe23b3b, { parent: g, glow: true }); m.position.y = 0; m.rotation.z = s * .785; } this.crosses.add(g); } }
  empty(g) { g.children.forEach(m => m.isInstancedMesh && m.dispose()); g.clear(); }
  // The footprints stop at the wall when it kept them out.
  steps(path, kept) { this.empty(this.prints); if (!path) return; const w = WAY[path], [x0, z0] = kept ? w.out.map((v, i) => v - w.dir[i] * 4) : w.out, [x1, z1] = kept ? w.wall.map((v, i) => v - w.dir[i]) : [w.mouth[0] + w.dir[0] * 3, w.mouth[1] + w.dir[1] * 3]; for (let i = 0; i < 12; i++) for (const s of [-1, 0, 1]) { const u = i / 11, off = s * 1.4 + (i % 2 ? .2 : -.2), x = x0 + (x1 - x0) * u + (w.along === 'x' ? off : 0), z = z0 + (z1 - z0) * u + (w.along === 'z' ? off : 0); const y = ground(x, z) + .01; if (y < 0) continue; this.box(x, y, z, .26, .05, .26, 0x3a2c30, { parent: this.prints }); this.box(x + w.dir[0] * .2, y, z + w.dir[1] * .2, .14, .05, .14, 0x3a2c30, { parent: this.prints }); } this.bake(this.prints); }
  wallAt(path, w, h) { const W = WAY[path], [x, z] = W.wall; return Array.from({ length: w * h }, (_, i) => { const a = i % w - (w - 1) / 2, r = Math.floor(i / w); return W.along === 'x' ? [x + a, r, z] : [x, r, z + a]; }); }
  guard(path, w, h) { this.free(); const W = WAY[path]; this.solidNow.push(W.along === 'x' ? this.wall(W.wall[0], W.wall[1], w, 1, h, 0) : this.wall(W.wall[0], W.wall[1], 1, w, h, 0)); }
  free() { this.solids = this.solids.filter(b => !this.solidNow.includes(b)); this.solidNow = []; }
  // The wall, the nets and the lanterns go away again.
  tidy() { this.made.forEach(g => g.removeFromParent()); this.made = []; this.site = null; this.free(); this.kit.clear(); this.solids = this.solids.filter(b => !b.kit); this.nets = []; this.lanterns = this.lanterns.filter(l => !l.userData.kit); this.drum = null; this.cross([]); this.steps(); }
  rigUp(trick, path, n) {
    this.kit.clear(); this.solids = this.solids.filter(b => !b.kit); this.nets = []; this.lanterns = this.lanterns.filter(l => !l.userData.kit); this.drum = null; const w = WAY[path], dz = w.along === 'z';
    if (trick === 'nets') for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * Math.min(1.9, 6.4 / n), g = new THREE.Group(); g.position.set(w.out[0] + (dz ? 0 : a), ground(w.out[0], w.out[1]), w.out[1] + (dz ? a : 0)); g.rotation.y = dz ? Math.PI / 2 : 0; this.kit.add(g); const s = Math.min(1.7, 6 / n); for (const q of [-1, 1]) this.box(q * s / 2, 0, 0, .1, 1.7, .1, 0x7a5230, { parent: g }); for (let k = 0; k < 5; k++) { this.box(0, .15 + k * .36, 0, s, .05, .05, 0xfff4dc, { parent: g }); this.box((k - 2) * s / 5, .1, 0, .05, 1.5, .05, 0xfff4dc, { parent: g }); } this.nets.push(g); }
    if (trick === 'lanterns') for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = w.from[0] + (w.out[0] - w.from[0]) * (.3 + u * .7), z = w.from[1] + (w.out[1] - w.from[1]) * (.3 + u * .7), s = (i % 2 ? 1 : -1) * 2.6, g = new THREE.Group(), a = x + (dz ? 0 : s), b = z + (dz ? s : 0); g.position.y = Math.max(0, ground(a, b)); this.kit.add(g); const l = this.lamppost(a, b, g); l.userData.kit = true; l.userData.y = g.position.y; }
    if (trick === 'drum') { this.wall(DRUM[0], DRUM[1], 1.3, 1.3, 1.2).kit = true; const g = this.drum = new THREE.Group(); g.position.set(DRUM[0], 0, DRUM[1]); this.kit.add(g); for (let i = 0; i < 8; i++) this.box(Math.cos(i * .785) * .62, .2, Math.sin(i * .785) * .62, .5, .9, .5, i % 2 ? 0xd64933 : 0xffc247, { parent: g }); this.box(0, 1.05, 0, 1.25, .12, 1.25, 0xfff4dc, { parent: g }); for (const q of [-1, 1]) this.box(q * .5, 0, 0, .2, .3, .9, 0x7a5230, { parent: g }); }
  }
  // What the camp has won so far.
  show(list) {
    this.empty(this.gifts); this.solids = this.solids.filter(b => !b.gift); this.lanterns = this.lanterns.filter(l => !l.userData.gift); const g = this.gifts, box = (...a) => this.box(a[0], a[1], a[2], a[3], a[4], a[5], a[6], { parent: g, glow: a[7] }), solid = (...a) => { this.wall(...a).gift = true; };
    if (list.includes('tower')) { const [x, z] = [23, 13.8 - 2.2]; for (const a of [-.9, .9]) for (const b of [-.9, .9]) box(x + a, 0, z + b, .22, 3.4, .22, 0x7a5230); box(x, 3.3, z, 2.5, .2, 2.5, 0xb77b45); for (const s of [-1, 1]) { box(x + s * 1.2, 3.5, z, .12, .6, 2.5, 0x8a5a33); box(x, 3.5, z + s * 1.2, 2.5, .6, .12, 0x8a5a33); } for (let i = 0; i < 9; i++) box(x - .5, .3 + i * .36, z + 1.1, .7, .08, .1, 0xfff4dc); for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + a, 4, z + b, .12, 1, .12, 0x7a5230); box(x, 5, z, 2.9, .2, 2.9, 0xd64933); box(x, 5.2, z, 1.8, .3, 1.8, 0xe8663c); box(x, 5.5, z, .8, .3, .8, 0xffc247); solid(x, z, 2.2, 2.2, 6); }
    if (list.includes('kitchen')) { const [x, z] = [10.4, 23.2]; box(x, 0, z, 2.4, .9, 1, 0x9aa3a8); box(x, .9, z, 2.6, .12, 1.2, 0xb77b45); box(x - .6, 1.02, z, .7, .5, .6, 0x3a4048); box(x - .6, 1.5, z, .8, .08, .7, 0x59606b); box(x + .5, 1.02, z + .1, .5, .25, .4, 0xff8a2a); for (const s of [-1, 1]) box(x + s * 1.3, 0, z - .5, .14, 2.6, .14, 0x7a5230); box(x, 2.6, z - .1, 3.2, .16, 1.9, 0x3fa655); box(x, 2.76, z - .1, 2.2, .16, 1.3, 0x5aae58); box(x + .9, 1, z - .4, .34, 2.3, .34, 0xb3563a); solid(x, z, 2.5, 1.2, 2); }
    if (list.includes('flags')) { const P = [[10, 10.4], [14.2, 11.2], [18.9, 10.6], [23.6, 10.4]]; for (const [x, z] of P) box(x, 0, z, .12, 3, .12, 0x7a5230); for (let i = 0; i < 3; i++) for (let k = 1; k < 9; k++) { const u = k / 9, a = P[i], b = P[i + 1], x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = 2.9 - Math.sin(u * Math.PI) * .6; k % 2 ? box(x, y - .34, z, .34, .36, .05, [0xffc247, 0x3f7fc4, 0xd64933, 0x4fa06a][(i + k) % 4]) : box(x, y - .16, z, .16, .16, .16, 0xfff0a0, true); } }
    if (list.includes('slide')) { const [x, z] = [22.9, 19.3 - .2]; for (let i = 0; i < 5; i++) { box(x + .9 - i * .0, i * .4, z - 1, .8, .12, .3, 0xfff4dc); } box(x + .9, 0, z - .6, .16, 2.1, .16, 0x7a5230); box(x + .5, 2, z - .6, 1.1, .14, .9, 0xffc247); for (let i = 0; i < 7; i++) { const m = this.box(x - .2 - i * .34, 1.8 - i * .28, z - .6, .44, .12, .8, 0xe23b3b, { parent: g }); m.rotation.z = .69; } solid(x - .4, z - .6, 2.6, .9, 1.6); }
    if (g.children.length) this.bake(g);
  }

  put(id, x, z) { const p = this.people[id]; p.g.position.set(x, 0, z); p.base = 0; }
  // Everything solid near a spot. The player stays in the camp and at the start of the paths.
  boxes(x, z) {
    const out = [], cx = Math.round(x), cz = Math.round(z); for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) { const ok = clear(a, b) || inRiver(a, b) && a > 5 || inForest(a, b) && b > 5 || inHill(a, b) && a < 28; out.push({ x0: a - .5, x1: a + .5, z0: b - .5, z1: b + .5, y0: -4, y1: ok ? 0 : 9 }); }
    for (const b of this.solids) if (x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1) out.push(b); return out;
  }
  screen(x, y, z) { const v = (this.vec ??= new THREE.Vector3()).set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }

  step(dt) {
    this.time += dt; const t = clock.value = this.time, near = k => 1 - Math.exp(-dt * k);
    const m = this.people.moss, to = this.mossTo; if (m && to) { const g = m.g.position, dx = to[0] - g.x, dz = to[1] - g.z, d = Math.hypot(dx, dz); m.move = d > .25; if (m.move) { m.turn = Math.atan2(dx, dz); const s = Math.min(d, dt * 6); g.x += dx / d * s; g.z += dz / d * s; } } else if (m) m.move = false;
    this.bits = (this.bits || []).filter(b => { b.t += dt; b.v[1] -= dt * 16; b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; if (b.t > 1.1) { b.m.removeFromParent(); b.m.material.dispose(); return false; } return true; });
    for (const p of Object.values(this.people)) {
      const sw = p.move ? Math.sin(t * 13) * .7 : 0; if (p.L) { p.L[0].rotation.x = sw; p.L[1].rotation.x = -sw; p.A[0].rotation.x = -sw; p.A[1].rotation.x = sw; if (p.jumping || p.cheer) p.A[0].rotation.x = p.A[1].rotation.x = 2.6; }
      if (p.legs) p.legs.forEach((l, i) => l.position.y = .11 + (p.move ? Math.max(0, Math.sin(t * 16 + i * 1.6)) * .1 : 0)); p.g.position.y = (p.base || 0) + (p.move ? Math.abs(Math.sin(t * 13)) * .06 : p.cheer ? Math.abs(Math.sin(t * 7)) * .3 : Math.sin(t * 2 + (p.bob || 0)) * .012 + .012);
      if (p.turn !== undefined) { let d = p.turn - p.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.g.rotation.y += d * near(12); }
    }
    for (const c of this.clouds.children) { c.position.x += .4 * dt; if (c.position.x > 56) c.position.x = -22; }
    this.loose = this.loose.filter(b => { b.v[1] -= dt * 14; const p = b.m.position; p.x += b.v[0] * dt; p.y += b.v[1] * dt; p.z += b.v[2] * dt; b.m.rotation.x += dt * b.s; b.m.rotation.z += dt * b.s * .7; if (p.y < -3) { b.m.removeFromParent(); return false; } return true; });
    this.flames.scale.set(1, 1 + Math.sin(t * 12) * .14, 1); for (const n of this.nets || []) n.rotation.z = Math.sin(t * 2 + n.position.z) * .02 + (n.userData.jolt = Math.max(0, (n.userData.jolt || 0) - dt)) * Math.sin(t * 40) * .2; if (this.drum) { this.beat = Math.max(0, (this.beat || 0) - dt); this.drum.scale.y = 1 - Math.sin(Math.min(1, this.beat * 4) * Math.PI) * .2; }
    this.night += (this.nightTo - this.night) * near(1.1); const n = this.night; this.hemi.intensity = 1.8 - n * .75; this.hemi.color.setRGB(1 - n * .58, .96 - n * .36, .88 + n * .12); this.fluff.emissiveIntensity = 1 - n * .85; this.sun.intensity = 2.4 - n * 1.4; this.sun.color.setRGB(1 - n * .5, .9 - n * .18, .72 + n * .28); this.lamp.intensity = (4 + n * 24) * (.9 + Math.sin(t * 11) * .07);
    for (const k in this.marks) { const q = this.marks[k]; q.position.y = q.userData.y + Math.sin(t * 3) * .15; q.rotation.y = t * 2; } this.crosses.children.forEach(g => { g.rotation.y = this.turn; const s = 1 + Math.sin(t * 4) * .03; g.scale.setScalar(s); });
    const d = this.dots; let i = 0; d.put(i++, FIRE[0], 1, FIRE[1], 4.4, 0xff8a3c, .1 + n * .16); for (const l of this.lanterns.slice(0, 20)) d.put(i++, l.position.x, l.position.y + (l.userData.y || 0), l.position.z, l.userData.kit ? 4.2 : 2.6, 0xffb14a, .08 + n * (l.userData.kit ? .7 : .5));
    for (let k = 1; k < 12; k++) { const u = (t * (.22 + rnd(k, 1) * .16) + rnd(k, 2)) % 1; d.put(i++, FIRE[0] + Math.sin(t + k * 2) * .3 * (1 + u * 2), .8 + u * 3, FIRE[1] + Math.cos(t * .8 + k) * .3, .22, 0xffa23c, 1 - u); } for (let k = 0; k < 26; k++) d.put(i++, 9 + rnd(k, 1) * 16 + Math.sin(t * .4 + k), .8 + rnd(k, 3) * 2, 10 + rnd(k, 2) * 14, .3, 0xe4ff8a, n * Math.max(0, Math.sin(t * (1 + rnd(k, 4)) + k)));
    if (this.glowAt) { this.glowAt.t -= dt; const g = this.glowAt, u = 1 - Math.max(0, g.t) / .5; this.ring.position.set(g.x, .08, g.z); this.ring.scale.setScalar(.3 + u * .9); this.ring.material.opacity = (1 - u) * .9; d.put(i++, g.x, 1.2, g.z, 7, 0xffe7a0, (1 - u) * .8); if (g.t <= 0) this.glowAt = null; } else this.ring.material.opacity = 0; d.send(i);
    this.boss?.step(dt, t); this.pack.send(t);
    // Camera. It shows most of the camp while he plays, because raccoons can come from any side.
    const hp = this.people.hero?.g.position, v = this.view, free = this.boss ? 27 : 23, f = v ? v.at : hp ? [hp.x * .5 + 8.25 - (this.boss ? this.boss.way.dir[0] * 2.5 : 0), .6, hp.z * .5 + 7.6] : [16.5, 0, 15], tall = this.cam.aspect < 1, D0 = (v ? v.d : free) * (tall ? v?.tall || 1.45 : 1); this.focus.lerp((this.vec2 ??= new THREE.Vector3()).set(...f), this.cut ? 1 : near(3.6)); this.dist += (D0 - this.dist) * (this.cut ? 1 : near(3));
    const yaw = this.yaw + (v?.yaw || 0), pitch = v?.pitch ?? .86; this.turn = this.cut ? yaw : (this.turn ?? 0) + (yaw - (this.turn ?? 0)) * near(6); this.tilt = this.cut ? pitch : (this.tilt ?? .86) + (pitch - (this.tilt ?? .86)) * near(4); this.cut = false; this.cam.position.set(this.focus.x + Math.sin(this.turn) * this.dist * Math.cos(this.tilt), this.focus.y + this.dist * Math.sin(this.tilt), this.focus.z + Math.cos(this.turn) * this.dist * Math.cos(this.tilt)); this.cam.lookAt(this.focus);
    this.insetNow = this.insetNow.map((q, k) => q + (this.inset[k] - q) * near(5)); this.cam.setViewOffset(innerWidth, innerHeight, this.insetNow[0] / 2, this.insetNow[1] / 2, innerWidth, innerHeight);
    if (this.shake > 0) { this.shake -= dt; const s = Math.min(.22, this.shake * .16); this.cam.position.x += Math.sin(t * 71) * s; this.cam.position.y += Math.sin(t * 57) * s; } this.cam.updateMatrixWorld();
  }
}

// The land that slides past the Runaway Train. The train stands still, and everything here moves, so the player can run and jump on it like on any other trail.
// The land is made of tiles. A tile that is far behind goes to the front again, and then it can show another kind of place.
import * as THREE from '../vendor/three.module.min.js';

const LONG = 24, TILES = 7, rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const M = new THREE.Matrix4(), C = new THREE.Color();
// Boxes that are drawn together: [x, top, f, width, height, depth, colour]. They are measured from the group they are in.
export function boxes(t, list, par, { glow = false, shadow = !glow, flat = false } = {}) {
  const mat = glow ? t.world.glow : flat ? (t.flatMat ??= new THREE.MeshLambertMaterial()) : t.world.mat, m = new THREE.InstancedMesh(t.world.cube, mat, list.length);
  list.forEach(([x, top, f, w, h, d, col], i) => { m.setMatrixAt(i, M.makeScale(w, h, d).setPosition(x, top - h / 2, -f)); m.setColorAt(i, C.set(col)); });
  m.castShadow = shadow; m.receiveShadow = !glow; m.frustumCulled = false; par.add(m); return m;
}

const tree = (l, x, f, h, leaf) => l.push([x, h * .5, f, .5, h * .5, .5, 0x6d4828], [x, h * .86, f, 2.4, h * .46, 2.4, leaf[0]], [x, h * 1.05, f, 1.5, h * .3, 1.5, leaf[1]]);
const fir = (l, x, f, h, c) => { l.push([x, h * .3, f, .44, h * .3, .44, 0x5a4030]); for (let i = 0; i < 3; i++) l.push([x, h * (.48 + i * .24), f, 2.6 - i * .75, h * .26, 2.6 - i * .75, c[i % 2]]); };
const side = (i, near, far) => { const r = rnd(i, 7), s = i % 2 ? 1 : -1; return s * ((s > 0 ? Math.max(near, 10) : near) + r * (far - near)); }; // The right side stays free, for the horse and for Digby.
// Each place: the colours of its ground, and what stands on it.
const PLACES = {
  meadow: { ground: [0x7fb45c, 0x77ab55], build(l, k) { for (let i = 0; i < 9; i++) { const x = side(i, 7, 34), f = rnd(i + k * 20) * LONG; i % 3 ? tree(l, x, f, 4 + rnd(i, k) * 2.5, [0x4b9950, 0x5dab5c]) : l.push([x, .8, f, 1.8, .8, 1.5, 0x5f9f4c], [x + .4, 1.2, f, 1, .5, .9, 0x6fb258]); } for (let i = 0; i < 9; i++) l.push([side(i + 5, 5, 16), .34, rnd(i, k + 3) * LONG, .3, .34, .3, [0xffd45a, 0xf4f1e8, 0xe87a8a][i % 3]]); for (let i = 0; i < 4; i++) l.push([-5, .9, i * 6 + 1, .2, .9, .2, 0xa8713f]); l.push([-5, .8, 12, .1, .14, LONG, 0xbf8a55], [-5, .5, 12, .1, .14, LONG, 0xbf8a55]); } },
  farm: { ground: [0xa9b85a, 0xc9b25a], build(l, k) { for (let i = 0; i < 6; i++) { l.push([-9 - i * 3, .5, 12, 1.4, .5, LONG, i % 2 ? 0xd9b84a : 0x9fae4a]); l.push([11 + i * 3, .5, 12, 1.4, .5, LONG, i % 2 ? 0x8fb04a : 0xd9b84a]); } if (k % 2) l.push([-15, 5, 10, 7, 5, 8, 0xb8403a], [-15, 6.2, 10, 5.4, 1.2, 8.4, 0x7a3a34], [-15, 7.2, 10, 3, 1, 8.6, 0x7a3a34], [-11.45, 3, 10, .1, 3, 2.6, 0xf4ead8]); else for (let i = 0; i < 3; i++) l.push([13 + i * 4, 1.8, 5 + i * 6, 2.2, 1.6, 1.8, 0xe2bd55]); for (let i = 0; i < 4; i++) { const x = side(i * 2, 7, 9), f = 3 + i * 5; l.push([x, 1, f, .7, .6, 1, 0xf4f1e8], [x, 1.15, f + .6, .4, .4, .36, 0x2b2a2c], [x, .4, f, .5, .4, .7, 0x2b2a2c]); } } },
  wood: { ground: [0x4f8a52, 0x487f4b], build(l, k) { for (let i = 0; i < 18; i++) fir(l, side(i, 5.6, 26), (i + rnd(i, k)) / 18 * LONG, 6 + rnd(i + 3, k) * 4, [0x2b6b4c, 0x347a56]); } },
  lake: { ground: [0x7fb45c, 0x77ab55], build(l, k) { for (const s of [-1, 1]) l.push([s * 27, .1, 12, 32, .1, LONG + .1, 0x4fa5cc]); for (let i = 0; i < 10; i++) { const x = side(i, 9, 12), f = rnd(i, k) * LONG; l.push([x, 1.5, f, .12, 1.5, .12, 0x4f8a44], [x, 1.7, f, .2, .5, .2, 0x7a4a2c]); } for (let i = 0; i < 5; i++) l.push([side(i, 13, 34), .16, rnd(i, k + 9) * LONG, 1.4, .06, 1, 0x5bab52]); if (k % 2) l.push([-20, .8, 9, 1.8, .7, 4, 0xa8713f], [-20, 4, 9, .16, 3.4, .16, 0x7a5230], [-20, 3.8, 10, .08, 2.4, 1.8, 0xfff4dc]); } },
  hill: { ground: [0x93a08c, 0x89967f], build(l, k) { for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, x = s * (s > 0 ? 13 + rnd(i, k) * 4 : 9 + rnd(i, k) * 5), h = 3 + rnd(i, k + 1) * 9, f = i * 3 + 1; l.push([x, h, f, 5, h, 4.6, [0x8a8f9a, 0x7c828e][i % 4 >> 1]], [x + s * 2, h + 2.4, f, 3.4, h + 2, 4, 0x767b88], [x + s * 2, h + 2.8, f, 3.2, .5, 3.8, 0xf4f8fa]); } for (let i = 0; i < 5; i++) fir(l, side(i, 5.6, 8), rnd(i, k + 5) * LONG, 4, [0x2b6b5c, 0x347865]); } },
  town: { ground: [0xb9ad98, 0xafa38e], build(l, k) { for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, x = s * (s > 0 ? 14 : 10), f = (i >> 1) * 8 + 4, h = 4 + Math.floor(rnd(i, k) * 3), c = [0xf0d9a8, 0xe8a48a, 0xa8c8d8, 0xd8c4e0][(i + k) % 4]; l.push([x, h, f, 5, h, 6, c], [x, h + .9, f, 4.4, .9, 6.3, 0xa8523c], [x, h + 1.7, f, 2.4, .8, 6.4, 0xa8523c]); for (const a of [-1.6, 1.6]) l.push([x - s * 2.52, 2.9, f + a, .1, 1.3, 1, 0xffe9a0]); l.push([x - s * 2.52, 1.7, f, .1, 1.7, 1, 0x7a4a34]); } } },
  high: { deep: 26, ground: [0x6fa556, 0x659b50], build(l, k) { l.push([0, -25.8, 12, 30, .2, LONG + .1, 0x4fa5cc]); for (const f of [4, 16]) { for (const s of [-2.2, 2.2]) l.push([s, 0, f, .7, 26, .7, 0xa8452c]); for (const y of [-4, -11, -18]) l.push([0, y, f, 5.4, .5, .5, 0x8f3823]); } for (const s of [-2.6, 2.6]) l.push([s, -.1, 12, .3, 1, LONG + .05, 0xa8452c]); for (let i = 0; i < 6; i++) fir(l, side(i, 20, 40), rnd(i, k) * LONG, 5, [0x2b6b4c, 0x347a56]); for (const b of l.slice(-24)) b[1] -= 26; } },
  cave: { ground: [0x3f3d58, 0x383650], glow: [0x8affd8, 0x7fe3ff, 0xc9ff8a], build(l, k, g) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) l.push([s * (10.4 + rnd(i + k, s) * 1.2), 10 + rnd(i, k) * 2, i * 6 + 3, 4, 12, 6.1, i % 2 ? 0x4a4866 : 0x43415e], [s * 7.9, 1 + rnd(i, k) * 2, i * 6 + 2, 1.4, 3, 1.8, 0x55527a]); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; g.push([s * 8.1, 1 + rnd(i, k) * 7, rnd(i, k + 4) * LONG, .16, .16, .16, PLACES.cave.glow[i % 3]]); } } }
};
function tile(t, kind, k) {
  const P = PLACES[kind], l = [], flat = [], glow = [], g = new THREE.Group(), y = -(P.deep || 0); P.build(l, k, glow);
  for (let i = 0; i < 2; i++) flat.push([0, y, i * 12 + 6, 110, 1, 12.02, P.ground[i]]); flat.push([0, P.deep ? -.1 : .06, 12, P.deep ? 3.6 : 4.4, P.deep ? .2 : .5, LONG + .02, P.deep ? 0x8a6a48 : kind === 'cave' ? 0x5a5670 : 0xb3a68c]);
  for (let i = 0; i < 16; i++) l.push([0, .16, i * 1.5 + .7, 3.2, .16, .5, 0x6d4a30]); for (const s of [-.95, .95]) flat.push([s, .34, 12, .16, .2, LONG + .02, 0x9aa5b0]);
  boxes(t, flat, g, { flat: true, shadow: false }); boxes(t, l, g, { shadow: false }); if (glow.length) boxes(t, glow, g, { glow: true }); g.visible = false; t.g.add(g); return g;
}

export class Land {
  constructor(t) { this.t = t; this.gone = 0; this.kind = 'meadow'; this.sets = {}; this.slots = Array.from({ length: TILES }, () => ({ n: null })); this.things = []; this.move(0, 0); }
  // Something that stands on the land, such as a low bridge. `f` is where it is now.
  put(f, g) { const o = { s: f + this.gone, g, get f() { return this.s - this.land.gone; }, land: this }; g.position.set(this.t.X, 0, -f); this.t.g.add(g); this.things.push(o); return o; }
  // The place changes far ahead, so it rolls in from there. now: change everything at once, such as at the start of a play.
  to(kind, now, f) { this.kind = kind; if (now) { for (const q of this.slots) q.n = null; this.move(0, f); } }
  move(d, f, back) {
    this.gone += d; const from = Math.floor((f - (back ? 118 : 50) + this.gone) / LONG);
    for (let n = from; n < from + TILES; n++) {
      const i = ((n % TILES) + TILES) % TILES, q = this.slots[i]; if (q.n !== n) { if (q.g) q.g.visible = false; q.n = n; q.kind = this.kind; q.g = (this.sets[q.kind] ??= [])[i] ??= tile(this.t, q.kind, i); q.g.visible = true; }
      q.g.position.set(this.t.X, 0, -(n * LONG - this.gone));
    }
    for (const o of this.things) { o.g.position.z = -o.f; if (o.f < f - 60 || (back && o.f < f - 110)) o.over = true; } this.things = this.things.filter(o => { if (o.over) { this.t.g.remove(o.g); o.end ? o.end() : this.t.world.drop(o.g); } return !o.over; });
  }
}

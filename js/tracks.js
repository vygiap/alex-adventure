// The little railway at camp. Track blocks join their neighbours by themselves, and a small engine drives along them.
import * as THREE from '../vendor/three.module.min.js';

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], WOOD = 0x7a5230, RAIL = 0xc3cbd2, key = (x, y, z) => `${x},${y},${z}`;
// Where a track goes from here: its neighbours on the same height.
const ways = (b, set) => DIRS.filter(([x, z]) => set.has(key(b[0] + x, b[1], b[2] + z)));

// The boxes of every track block: two rails to each neighbour. A track alone, or at the end of a line, runs straight on.
export function laid(list) {
  const set = new Set(list.map(b => key(b[0], b[1], b[2]))); return list.flatMap(b => {
    let to = ways(b, set); if (!to.length) to = [DIRS[0], DIRS[2]]; else if (to.length === 1) to = [to[0], to[0].map(v => -v)];
    const out = [[0, -.46, 0, .96, .08, .96, 0x9a8f7c]]; for (const [x, z] of to) {
      for (const k of [.18, .4]) out.push([x * k, -.39, z * k, x ? .12 : .84, .08, x ? .84 : .12, WOOD]);
      const other = to.some(([a, c]) => a * x + c * z === 0); for (const s of [-.25, .25]) { const from = other ? -.28 : 0, l = .5 - from; out.push([x ? x * (.5 - l / 2) : s, -.31, z ? z * (.5 - l / 2) : s, x ? l : .07, .09, x ? .07 : l, RAIL]); }
    }
    return out.map(p => [b, p]);
  });
}

// One small engine for every line with 3 tracks or more. On a ring it pulls a wagon with parcels. At the end of a line it drives back.
export class Toys {
  constructor(world) { this.world = world; this.g = new THREE.Group(); world.scene.add(this.g); this.list = []; }
  lay(list, at) {
    for (const o of this.list) for (const m of [o.engine, o.wagon]) m.traverse(k => k.material?.dispose()); this.g.clear(); this.list = []; this.at = at; const set = this.set = new Set(list.map(b => key(b[0], b[1], b[2]))), seen = new Set();
    for (const b of list) { if (seen.has(key(...b))) continue; const line = [], q = [b]; seen.add(key(b[0], b[1], b[2])); while (q.length) { const c = q.pop(); line.push(c); for (const [x, z] of ways(c, set)) { const n = [c[0] + x, c[1], c[2] + z], k = key(...n); if (!seen.has(k)) { seen.add(k); q.push(n); } } }
      if (line.length < 3 || this.list.length > 2) continue; const ring = line.every(c => ways(c, set).length > 1), from = line.find(c => ways(c, set).length === 1) || line[0], [x, z] = ways(from, set)[0], to = [from[0] + x, from[1], from[2] + z];
      const o = { ring, path: [from, from, to], s: 0, engine: this.engine(), wagon: this.wagon(), turn: 0 }; o.wagon.visible = ring; this.g.add(o.engine, o.wagon); this.list.push(o); this.place(o); }
  }
  box(g, l) { for (const [x, y, z, w, h, d, c] of l) { const m = new THREE.Mesh(this.world.cube, new THREE.MeshLambertMaterial({ color: c })); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; g.add(m); } return g; }
  engine() { return this.box(new THREE.Group(), [[0, .16, 0, .46, .12, .78, 0x2f3338], [0, .36, .1, .36, .3, .5, 0x3f8f5a], [0, .46, -.24, .44, .5, .28, 0x347a4c], [0, .74, -.24, .5, .07, .36, 0xffc247], [0, .6, .22, .12, .24, .12, 0x2f3338], [0, .74, .22, .18, .06, .18, 0xffc247], [0, .36, .36, .2, .2, .05, 0xfff3a0], [0, .12, .42, .46, .1, .1, 0xd64933], ...[-.24, 0, .24].flatMap(z => [-.22, .22].map(x => [x, .1, z, .07, .2, .18, 0xd64933]))]); }
  wagon() { return this.box(new THREE.Group(), [[0, .18, 0, .46, .12, .66, 0x8a5a33], [-.21, .3, 0, .05, .16, .66, 0xa8713f], [.21, .3, 0, .05, .16, .66, 0xa8713f], [-.06, .34, -.12, .24, .22, .24, 0xd6a468], [.06, .32, .16, .22, .18, .2, 0xc98f52], [-.06, .46, -.12, .06, .02, .25, 0xd64933], ...[-.2, .2].flatMap(z => [-.22, .22].map(x => [x, .1, z, .07, .2, .16, 0x2f3338]))]); }
  // A point on the way, s blocks after the second track of the path. Corners are cut a little.
  point(o, s) { const P = o.path, i = Math.floor(s) + 1, a = P[Math.max(0, i)], b = P[Math.min(P.length - 1, i + 1)], k = s - Math.floor(s); return [a[0] + (b[0] - a[0]) * k, a[1], a[2] + (b[2] - a[2]) * k]; }
  put(o, m, s, back) { const a = this.point(o, s + .28), b = this.point(o, s - .28), { x, z } = this.at; m.position.set(x + (a[0] + b[0]) / 2, a[1] + .22, z + (a[2] + b[2]) / 2); if (a[0] !== b[0] || a[2] !== b[2]) m.rotation.y = Math.atan2(a[0] - b[0], a[2] - b[2]) + (back ? Math.PI : 0); }
  place(o) { this.put(o, o.engine, o.s, o.back); if (o.ring) this.put(o, o.wagon, o.s - .84); }
  move(dt) {
    for (const o of this.list) { if (o.wait > 0) { o.wait -= dt; continue; } o.s += dt * 1.5; const P = o.path;
      // The path always reaches one track further than the engine.
      if (o.s + .3 >= P.length - 2) { const c = P.at(-1), last = P.at(-2), all = ways(c, this.set).map(([x, z]) => [c[0] + x, c[1], c[2] + z]), on = all.filter(n => n[0] !== last[0] || n[2] !== last[2]);
        if (on.length) { P.push(on[Math.floor(Math.random() * on.length)]); while (P.length > 6) { P.shift(); o.s--; } } else if (o.s >= P.length - 2) { o.path = [c, c, last]; o.s = 0; o.back = !o.back; o.wait = .8; } }
      this.place(o); }
  }
}

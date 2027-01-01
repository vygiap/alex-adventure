// The raccoons. Up to 24 of them are drawn as one thing, so that a whole gang is light for an iPad.
import * as THREE from '../../vendor/three.module.min.js';

const GREY = 0x8b929c, DARK = 0x59606b, PALE = 0xe9e6df, MASK = 0x23262d, BLACK = 0x15171b;
// Every part: where it is, its size and its colour. She looks along +z, and stands .9 of a block high.
const PARTS = [
  ['footL', -.13, .06, .04, .17, .12, .26, MASK], ['footR', .13, .06, .04, .17, .12, .26, MASK], ['body', 0, .29, 0, .46, .36, .36, GREY], ['belly', 0, .28, .17, .3, .28, .06, PALE], ['scarf', 0, .45, .01, .52, .17, .44, 0xd64933],
  ['head', 0, .67, .02, .54, .34, .4, GREY], ['cheeks', 0, .6, .2, .44, .16, .08, PALE], ['mask', 0, .71, .215, .5, .13, .04, MASK], ['brow', 0, .8, .215, .4, .05, .04, PALE], ['snout', 0, .59, .28, .18, .13, .14, PALE], ['nose', 0, .64, .36, .09, .07, .05, BLACK],
  ['eyeL', -.13, .71, .24, .09, .09, .03, 0xffffff], ['eyeR', .13, .71, .24, .09, .09, .03, 0xffffff], ['dotL', -.12, .705, .258, .045, .055, .02, BLACK], ['dotR', .12, .705, .258, .045, .055, .02, BLACK], ['earL', -.19, .88, 0, .15, .13, .1, DARK], ['earR', .19, .88, 0, .15, .13, .1, DARK],
  ['tail0', 0, .24, -.27, .17, .17, .2, GREY], ['tail1', 0, .31, -.43, .2, .2, .16, MASK], ['tail2', 0, .4, -.56, .2, .2, .16, GREY], ['tail3', 0, .51, -.65, .17, .18, .14, MASK],
  ['armL', -.28, .34, .06, .12, .26, .14, DARK], ['armR', .28, .34, .06, .12, .26, .14, DARK], ['basket', 0, 1.06, 0, .5, .26, .4, 0xb77b45], ['food', -.08, 1.24, .02, .2, .16, .2, 0xff8a2a], ['food2', .13, 1.23, -.02, .16, .14, .16, 0xe23b3b]
], N = PARTS.length;
const at = k => PARTS.findIndex(p => p[0] === k), SCARF = at('scarf');

export class Pack {
  constructor(scene, cube, mat, cap = 24) {
    this.cap = cap; this.m = new THREE.InstancedMesh(cube, mat, cap * N); this.m.castShadow = true; this.m.frustumCulled = false; this.m.count = 0; scene.add(this.m); this.list = [];
    this.q = { root: new THREE.Matrix4(), part: new THREE.Matrix4(), out: new THREE.Matrix4(), e: new THREE.Euler(0, 0, 0, 'YXZ'), r: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color() };
  }
  add(o) { const c = { x: 0, y: 0, z: 0, turn: 0, tip: 0, roll: 0, size: 1, move: false, basket: false, hands: 0, scarf: 0xd64933, k: Math.random() * 6, seen: 1, ...o }; this.list.push(c); this.paint = true; return c; }
  drop(c) { this.list = this.list.filter(q => q !== c); this.paint = true; }
  clear() { this.list = []; this.paint = true; }
  // hands: 0 down, 1 up in the air. seen: how much of a hiding raccoon shows.
  send(t) {
    const { root, part, out, e, r, p, s, c } = this.q; this.m.count = Math.min(this.cap, this.list.length) * N;
    this.list.slice(0, this.cap).forEach((a, i) => {
      const run = a.move ? Math.sin(t * 17 + a.k) : 0, hop = a.move ? Math.abs(run) * .09 : Math.sin(t * 2.4 + a.k) * .012 + .012; e.set(a.tip, a.turn, a.roll); root.compose(p.set(a.x, a.y + hop * a.size, a.z), r.setFromEuler(e), s.setScalar(a.size));
      PARTS.forEach(([name, x, y, z, w, h, d, col], j) => {
        let sx = w, sy = h, sz = d, px = x, py = y, pz = z;
        if (name === 'footL') pz += run * .13; else if (name === 'footR') pz -= run * .13; else if (name.startsWith('tail')) px += Math.sin(t * 3 + a.k) * .05 * (j - at('tail0') + 1); else if (name.startsWith('arm')) { const up = a.basket ? 1 : a.hands; py += up * .42; pz -= up * .02; } else if ((name === 'basket' || name.startsWith('food')) && !a.basket) sx = sy = sz = 0;
        part.makeScale(sx, sy, sz).setPosition(px, py, pz); out.multiplyMatrices(root, part); this.m.setMatrixAt(i * N + j, out);
        if (this.paint || a.seen !== a.was) { c.set(j === SCARF ? a.scarf : col).multiplyScalar(name.startsWith('eye') ? 1 : .18 + a.seen * .82); this.m.setColorAt(i * N + j, c); }
      }); a.was = a.seen;
    });
    this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; this.paint = false;
  }
}

// Animals that live beside the trail. Each kind is drawn as one body and one head, so a whole mob stays quick to draw.
import * as THREE from '../vendor/three.module.min.js';

// Boxes: [width, height, depth, colour, x, y, z]. Every animal faces +z. The head turns around `neck`.
const EYE = 0x15191b, W = 0xf4f1e8, B = 0x2b2a2c, ROO = 0xb5774a, ROO2 = 0xd9b08a, WOM = 0x7b6656, WOM2 = 0x8b7565;
const KINDS = {
  cow: { neck: [0, 1.15, .75], speed: .7, shy: 1.1, body: [[.95, .8, 1.6, W, 0, .95, 0], [.97, .5, .5, B, 0, 1.12, -.3], [.5, .82, .4, B, .24, .96, .45], [.4, .2, .4, 0xe9a5a0, 0, .5, -.35], [.1, .7, .1, W, 0, .95, -.85], [.14, .2, .14, B, 0, .58, -.85], ...[[-.3, .55], [.3, .55], [-.3, -.55], [.3, -.55]].flatMap(([x, z]) => [[.24, .5, .24, W, x, .35, z], [.26, .14, .26, B, x, .07, z]])],
    head: [[.52, .52, .5, W, 0, .1, .25], [.2, .3, .52, B, -.17, .16, .25], [.46, .24, .2, 0xe9a5a0, 0, -.08, .56], [.08, .08, .02, 0x8a4f4c, -.1, -.06, .67], [.08, .08, .02, 0x8a4f4c, .1, -.06, .67], [.24, .13, .1, B, -.38, .25, .12], [.24, .13, .1, B, .38, .25, .12], [.09, .2, .09, 0xd8c79c, -.18, .44, .15], [.09, .2, .09, 0xd8c79c, .18, .44, .15], [.08, .1, .02, EYE, .16, .2, .51], [.08, .1, .02, 0xffffff, -.16, .2, .52]] },
  wombat: { neck: [0, .5, .4], speed: .9, shy: 1, body: [[.72, .58, 1, WOM, 0, .47, -.08], [.6, .1, .8, WOM2, 0, .78, -.08], ...[[-.22, .28], [.22, .28], [-.22, -.4], [.22, -.4]].map(([x, z]) => [.2, .24, .24, 0x5f4d41, x, .12, z])],
    head: [[.56, .48, .42, WOM2, 0, 0, .16], [.24, .16, .08, B, 0, -.02, .4], [.16, .16, .08, 0x5f4d41, -.21, .29, .1], [.16, .16, .08, 0x5f4d41, .21, .29, .1], [.07, .09, .02, EYE, -.17, .1, .38], [.07, .09, .02, EYE, .17, .1, .38]] },
  kangaroo: { neck: [0, 1.42, .18], speed: 2.6, shy: 1.7, hop: .55, body: [[.56, .7, .56, ROO, 0, .62, -.1], [.44, .56, .4, ROO, 0, 1.1, .04], [.3, .62, .08, ROO2, 0, .78, .2], [.22, .22, .5, ROO, 0, .36, -.55], [.17, .16, .6, ROO, 0, .2, -1], ...[-.27, .27].flatMap(x => [[.18, .46, .42, 0xa3683f, x, .42, -.06], [.17, .12, .72, 0x6b4630, x, .06, .14]]), ...[-.22, .22].flatMap(x => [[.11, .4, .12, ROO, x, 1, .26], [.11, .12, .12, 0x6b4630, x, .8, .3]])],
    head: [[.32, .34, .36, ROO, 0, .08, .06], [.22, .2, .24, ROO2, 0, .02, .32], [.12, .08, .04, B, 0, .08, .45], [.12, .36, .08, ROO, -.12, .4, 0], [.12, .36, .08, ROO, .12, .4, 0], [.05, .24, .02, 0xe3b9a0, -.12, .4, .05], [.05, .24, .02, 0xe3b9a0, .12, .4, .05], [.06, .08, .02, EYE, -.12, .13, .25], [.06, .08, .02, EYE, .12, .13, .25]] },
  // The bat's wings are its second part, so they can flap.
  bat: { neck: [0, .04, 0], body: [[.3, .3, .62, 0x4a3428, 0, 0, 0], [.34, .32, .2, 0xc9793a, 0, .02, .3], [.26, .24, .26, 0x4a3428, 0, .06, .5], [.14, .12, .12, 0x2a2226, 0, .02, .68], [.08, .14, .06, 0x2a2226, -.1, .23, .46], [.08, .14, .06, 0x2a2226, .1, .23, .46], [.05, .06, .02, 0xffd76a, -.08, .1, .64], [.05, .06, .02, 0xffd76a, .08, .1, .64]],
    head: [-1, 1].flatMap(s => [[.4, .05, .56, 0x35282a, s * .33, .08, 0], [.4, .05, .5, 0x2a2226, s * .7, .26, -.04], [.34, .05, .36, 0x35282a, s * 1.03, .46, -.1]]) },
  duck: { neck: [0, .42, .2], speed: 1.5, shy: 1.8, body: [[.38, .28, .56, 0x8a6a45, 0, .3, 0], [.1, .18, .4, 0x6b4f33, -.21, .32, -.04], [.1, .18, .4, 0x6b4f33, .21, .32, -.04], [.2, .12, .2, 0x5a4230, 0, .4, -.34], [.08, .16, .06, 0xf0932e, -.09, .1, .02], [.08, .16, .06, 0xf0932e, .09, .1, .02], [.16, .04, .2, 0xf0932e, -.09, .02, .07], [.16, .04, .2, 0xf0932e, .09, .02, .07]],
    head: [[.18, .2, .16, 0xf4f1e8, 0, .02, .02], [.24, .24, .26, 0x2f7a4c, 0, .2, .05], [.18, .06, .2, 0xf0b52e, 0, .16, .26], [.02, .05, .05, EYE, -.125, .24, .1], [.02, .05, .05, EYE, .125, .24, .1]] },
  penguin: { neck: [0, .62, 0], speed: 1.1, shy: 1.5, body: [[.38, .52, .34, 0x3a5f8a, 0, .36, 0], [.28, .44, .06, W, 0, .34, .17], [.07, .36, .2, 0x2f4f78, -.22, .38, 0], [.07, .36, .2, 0x2f4f78, .22, .38, 0], [.13, .06, .2, 0xf0a12e, -.1, .05, .1], [.13, .06, .2, 0xf0a12e, .1, .05, .1]],
    head: [[.32, .28, .3, 0x3a5f8a, 0, .1, 0], [.24, .16, .04, W, 0, .04, .15], [.1, .07, .14, 0x2b2a2c, 0, .08, .22], [.02, .06, .06, EYE, -.165, .13, .08], [.02, .06, .06, EYE, .165, .13, .08]] },
  camel: { neck: [0, 1.75, .85], speed: .8, shy: 1.2, body: [[.8, .75, 1.7, 0xc9995c, 0, 1.4, 0], [.6, .55, .7, 0xb98a50, 0, 1.95, -.1], [.4, .3, .42, 0xa97c46, 0, 2.3, -.1], [.36, .7, .4, 0xc9995c, 0, 1.6, .85], [.86, .1, .9, 0xd64933, 0, 1.8, -.1], [.88, .3, .2, 0xffc247, 0, 1.6, .28], [.88, .3, .2, 0x2f8a9a, 0, 1.6, -.48], [.1, .6, .1, 0xa97c46, 0, 1.3, -.9], ...[[-.26, .6], [.26, .6], [-.26, -.6], [.26, -.6]].flatMap(([x, z]) => [[.2, 1.05, .2, 0xb98a50, x, .55, z], [.28, .12, .32, 0x8a6434, x, .06, z + .03]])],
    head: [[.3, .75, .32, 0xc9995c, 0, .2, .1], [.36, .36, .5, 0xc9995c, 0, .66, .25], [.3, .24, .3, 0xb98a50, 0, .58, .55], [.1, .16, .06, 0xa97c46, -.16, .9, .08], [.1, .16, .06, 0xa97c46, .16, .9, .08], [.24, .03, .02, B, 0, .54, .71], [.03, .06, .14, EYE, -.19, .72, .34], [.03, .06, .14, EYE, .19, .72, .34]] },
  devil: { neck: [0, .26, .38], speed: .8, shy: 1.4, body: [[.5, .22, .72, 0xd9a24a, 0, .24, 0], [.3, .14, .5, 0xb5642e, 0, .32, 0], [.2, .14, .5, 0xd9a24a, 0, .2, -.55], [.12, .1, .34, 0xb5642e, 0, .18, -.92], ...[-.24, 0, .24].flatMap(z => [-.2, .2].map(x => [.09, .18, .09, 0xf4e2b0, x, .42, z])), [.09, .16, .09, 0xf4e2b0, 0, .34, -.5], ...[[-.32, .26], [.32, .26], [-.32, -.26], [.32, -.26]].map(([x, z]) => [.2, .16, .12, 0xb5642e, x, .1, z])],
    head: [[.32, .2, .3, 0xd9a24a, 0, 0, .1], [.09, .18, .09, 0xf4e2b0, -.1, .16, .04], [.09, .18, .09, 0xf4e2b0, .1, .16, .04], [.02, .06, .06, EYE, -.165, .04, .16], [.02, .06, .06, EYE, .165, .04, .16]] },
  hare: { neck: [0, .46, .2], speed: 2.8, shy: 2.2, hop: .4, body: [[.34, .32, .52, W, 0, .3, 0], [.36, .26, .24, 0xe6e2d8, 0, .28, -.18], [.14, .14, .12, 0xffffff, 0, .4, -.32], ...[-.13, .13].flatMap(x => [[.12, .08, .36, 0xffffff, x, .05, -.08], [.08, .2, .1, W, x, .12, .2]])],
    head: [[.24, .24, .26, W, 0, .06, .06], [.07, .34, .05, W, -.07, .34, 0], [.07, .34, .05, W, .07, .34, 0], [.07, .08, .055, B, -.07, .5, 0], [.07, .08, .055, B, .07, .5, 0], [.06, .05, .03, 0xe9a5a0, 0, .05, .2], [.02, .06, .06, EYE, -.125, .11, .1], [.02, .06, .06, EYE, .125, .11, .1]] },
  goat: { neck: [0, 1, .5], body: [[.6, .6, 1.1, 0xf6f3ea, 0, .82, 0], [.4, .2, .8, 0xe6dfcd, 0, .5, 0], [.16, .18, .14, 0xf6f3ea, 0, 1, -.6], ...[[-.2, .38], [.2, .38], [-.2, -.38], [.2, -.38]].flatMap(([x, z]) => [[.17, .4, .18, 0xe6dfcd, x, .32, z], [.17, .13, .19, B, x, .065, z]])],
    head: [[.34, .4, .42, 0xf6f3ea, 0, .18, .12], [.22, .2, .2, 0xe6dfcd, 0, .08, .38], [.14, .26, .1, 0xd8cfb8, 0, -.14, .28], [.08, .32, .08, B, -.1, .5, 0], [.08, .32, .08, B, .1, .5, 0], [.02, .07, .07, 0xffd76a, -.175, .24, .2], [.02, .07, .07, 0xffd76a, .175, .24, .2]] },
  chicken: { neck: [0, .5, .16], speed: 2.4, shy: 2.1, body: [[.36, .32, .46, W, 0, .36, 0], [.08, .2, .34, 0xe3dccb, -.2, .38, -.02], [.08, .2, .34, 0xe3dccb, .2, .38, -.02], [.2, .28, .12, W, 0, .56, -.24], [.05, .2, .05, 0xf0a12e, -.09, .1, .02], [.05, .2, .05, 0xf0a12e, .09, .1, .02], [.1, .03, .16, 0xf0a12e, -.09, .02, .06], [.1, .03, .16, 0xf0a12e, .09, .02, .06]],
    head: [[.22, .32, .22, W, 0, .1, .04], [.1, .08, .12, 0xf0a12e, 0, .12, .2], [.06, .12, .2, 0xd6382f, 0, .3, .04], [.08, .1, .05, 0xd6382f, 0, .02, .17], [.02, .05, .05, EYE, -.115, .17, .08], [.02, .05, .05, EYE, .115, .17, .08]] }
};
// Join coloured boxes into one shape.
function shape(boxes) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [w, h, d, hex, x, y, z] of boxes) {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal; c.set(hex);
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.userData.shared = true; return g; // Kept for the next trail.
}
// A pink heart floats over friendly animals and a red ! over wild ones.
const MARK = { heart: [[.16, .12, .1, 0xff7a90, -.11, .2, 0], [.16, .12, .1, 0xff7a90, .11, .2, 0], [.42, .12, .1, 0xff7a90, 0, .1, 0], [.26, .1, .1, 0xff7a90, 0, 0, 0], [.1, .1, .1, 0xff7a90, 0, -.1, 0]], danger: [[.2, .44, .2, 0xff3b30, 0, .3, 0], [.2, .17, .2, 0xff3b30, 0, -.1, 0]] };
const TALL = { cow: 2.2, kangaroo: 2.75, wombat: 1.45, chicken: 1.3, duck: 1.2, penguin: 1.35, hare: 1.35, camel: 3.2, devil: 1.05, goat: 2.1, bat: .9 }, glow = () => made.glow ??= Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true }), { userData: { shared: true } });
const made = {}, skin = () => made.skin ??= Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true }), { userData: { shared: true } });

export class Animal {
  // home: the middle of the patch it wanders in. room: how far it may go sideways.
  constructor(kind, x, y, z, { size = 1, room = 1.9, id = null, wild = false, rate = 1.2, mark = true } = {}) {
    const k = this.k = KINDS[kind]; made[kind] ??= [shape(k.body), shape(k.head)]; Object.assign(this, { kind, id, home: [x, z], room, y, size, to: null, wait: Math.random() * 2, run: 0, up: 0, vy: 0, step: Math.random() * 6, cool: 0 });
    this.g = new THREE.Group(); this.body = new THREE.Mesh(made[kind][0], skin()); this.head = new THREE.Mesh(made[kind][1], skin()); this.head.position.set(...k.neck); this.body.castShadow = this.head.castShadow = true;
    this.g.add(this.body, this.head); Object.assign(this, { wild, rate, t: Math.random() * 6 });
    if (mark) { const m = wild ? 'danger' : 'heart'; this.sign = new THREE.Mesh(made[m] ??= shape(MARK[m]), glow()); this.sign.position.y = TALL[kind]; this.g.add(this.sign); } this.g.scale.setScalar(size); this.g.position.set(x, y, z); this.g.rotation.y = this.turn = Math.random() * 6;
  }
  hop(v = 4) { if (this.up <= 0) { this.vy = v; this.up = .001; } }
  // Wild animals go back and forth across the path at a steady pace, so there is always a good moment to pass.
  patrol(dt, p) {
    const g = this.g.position, s = Math.sin(this.t * this.rate), v = Math.cos(this.t * this.rate); this.t += dt; this.x = s * 2.35; this.v = v; g.x = this.home[0] + this.x;
    const up = this.kind === 'kangaroo' ? Math.abs(Math.sin(this.t * 5.5)) * .55 : this.kind === 'bat' ? 1.15 + Math.sin(this.t * 2.3) * .15 : Math.abs(Math.sin(this.t * 9)) * .06; g.y = this.y + up;
    if (this.kind === 'bat') this.head.scale.y = Math.sin(this.t * 15) * 1.3;
    const want = v > 0 ? Math.PI / 2 : -Math.PI / 2; let a = want - this.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); this.g.rotation.y += a * (1 - Math.exp(-dt * 9)); this.float();
    return Math.hypot(g.x - p.x, g.z - p.z);
  }
  // Is the player touching it? A wombat is low enough to jump over.
  hits(p) { const g = this.g.position, tall = { kangaroo: 1.7, wombat: .7, goat: 1, bat: .3 }[this.kind]; return Math.hypot(g.x - p.x, g.z - p.z) < .7 && p.y < g.y + tall && p.y + 1.4 > g.y - .1; }
  float() { if (this.sign) { this.sign.rotation.y = -this.g.rotation.y; this.sign.position.y = TALL[this.kind] + Math.sin(this.t * 3) * .07; } }
  move(dt, p) {
    if (this.wild) return this.patrol(dt, p); this.t += dt; this.float();
    const g = this.g.position, k = this.k, dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz) || 1; this.cool -= dt;
    // Step out of the way instead of blocking the path.
    if (d < k.shy && Math.abs(p.y - this.y) < 1.5) { const side = dx >= 0 ? 1 : -1; this.to = [this.home[0] + side * this.room, g.z + dz / d * .8]; this.run = 1; this.wait = 0; }
    this.run = Math.max(0, this.run - dt); let going = false;
    if (this.to) {
      const tx = this.to[0] - g.x, tz = Math.max(this.home[1] - 2.2, Math.min(this.home[1] + 2.2, this.to[1])) - g.z, l = Math.hypot(tx, tz);
      if (l < .15) { this.to = null; this.wait = 1.5 + Math.random() * 3.5; } else { going = true; const s = Math.min(l, dt * k.speed * (this.run ? 2.2 : 1)); g.x += tx / l * s; g.z += tz / l * s; this.turn = Math.atan2(tx, tz); if (k.hop && this.up <= 0) this.hop(3.6); }
    } else if ((this.wait -= dt) < 0) this.to = [this.home[0] + (Math.random() * 2 - 1) * this.room, this.home[1] + (Math.random() * 2 - 1) * 2];
    if (!going && d < 5) this.turn = Math.atan2(-dx, -dz);
    if (this.up > 0) { this.vy -= dt * 14; this.up += this.vy * dt; if (this.up <= 0) this.up = 0; }
    this.step += dt * (going ? 13 : 1.6); g.y = this.y + this.up + (going && !k.hop ? Math.abs(Math.sin(this.step)) * .07 * this.size : 0);
    let a = this.turn - this.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); this.g.rotation.y += a * (1 - Math.exp(-dt * 8));
    this.g.rotation.x = this.up > 0 && k.hop ? -this.vy * .05 : 0;
    // Heads go down to eat or peck, and up when a scout comes near.
    const eat = !going && d > 5 && Math.sin(this.step * .5) > 0; this.head.rotation.x += ((eat ? (this.kind === 'chicken' ? 1 + Math.sin(this.step * 9) * .5 : .75) : 0) - this.head.rotation.x) * (1 - Math.exp(-dt * 7));
    return d;
  }
}

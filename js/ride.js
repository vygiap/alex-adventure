// The way home from the castle on Sir Clank's clockwork horse, and the hidden chests that the castle key opens in the older chapters.
import * as THREE from '../vendor/three.module.min.js';
import { sled } from './snow.js';
import { noteStones } from './caves.js';

// The horse is made of brass and wood. Its legs move while it runs, and the key in its side turns.
export function horse(t) {
  const g = new THREE.Group(), box = (w, h, d, x, y, z, c, par = g) => { const m = new THREE.Mesh(t.world.cube, t.colMat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; }, B = 0xc98a3c, D = 0x8a5a33, G = 0xffc247;
  box(.8, .7, 1.7, 0, .1, 0, B); box(.84, .16, .5, 0, .42, .1, 0xa8323a); box(.5, .8, .5, 0, .55, -.9, B); box(.46, .42, .8, 0, .98, -1.15, B); box(.48, .2, .3, 0, .86, -1.5, D); box(.14, .7, .5, 0, .85, -.72, D); for (const s of [-1, 1]) { box(.1, .2, .1, s * .14, 1.26, -.92, D); box(.06, .1, .1, s * .24, 1.06, -1.25, 0x15191b); box(.06, .4, .4, s * .42, .1, .5, G); } box(.16, .6, .16, 0, .1, .95, D);
  const key = new THREE.Group(); key.position.set(.62, .16, 0); g.add(key); box(.4, .1, .1, 0, 0, 0, G, key); box(.08, .3, .5, .2, 0, 0, G, key);
  const legs = [[-.28, -.62], [.28, -.62], [-.28, .62], [.28, .62]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, -.2, z); g.add(l); box(.2, .6, .22, 0, -.28, 0, D, l); box(.24, .14, .28, 0, -.55, 0, G, l); return l; });
  g.userData.run = (clock, up) => { legs.forEach((l, i) => l.rotation.x = up ? (i < 2 ? .9 : -.9) : Math.sin(clock * 15 + (i % 3 ? 0 : Math.PI)) * .7); key.rotation.x = clock * 5; }; return g;
}
export function gallop(t) {
  const h = t.hard, q = { quiet: true }; Object.assign(t, { land: 'mount', level: 1, top: 9 }); t.path(4, q); t.cp('Ride the clockwork horse home!'); 
  // The castle stands behind the player, with light in every window.
  const box = (...a) => t.mesh(...a); for (const [x, w, hh] of [[-7, 4, 12], [7, 4, 12], [0, 10, 8]]) { box(x, -5, w, hh, 4, t.top + hh / 2 - .5, 0x8d8a99); for (let i = 0; i < w; i += 2) box(x - w / 2 + .5 + i, -5, 1, 1, 4, t.top + hh, 0x827f8f); for (let y = 3; y < hh - 1; y += 3) box(x + (w > 5 ? 3 : 0), -2.96, .8, 1.3, .1, t.top + y, 0xffd98a, true); } box(0, -2.95, 2.6, 3.4, .1, t.top + 1.7, 0x5f3d24);
  t.path(4, q); sled(t, h ? 'RSLJSRSLJSR' : 'RSLJSRSJ', { drop: 7, horse: horse(t) }); t.land = 'edge'; t.summit = t.f; t.cp('You are nearly home!'); t.path(6, q); t.end = t.f - 1; t.path(34, { hw: 6, quiet: true }); noteStones(t);
}

// One chest beside the path, on a flat and safe part of the trail. It is not in the way of anything.
export function hideChest(t, onOpen) {
  const busyAt = f => { const c = t.cps.filter(c => !c.lane && c.f <= f).at(-1); return !c || c.chase || c.boss || c.clue || c.work || c.route || /^(Giant|Run|Dodge|Watch)/.test(c.goal); }, spots = [];
  for (const wide of [2, 1]) { if (spots.length) break;
  for (const [f] of t.rows) if (f > 24 && f < t.summit - 10 && !busyAt(f)) { if (t.cps.some(k => Math.abs(k.f - f) < wide * 2)) continue; const l = (wide > 1 ? [-2, -1, 0, 1, 2] : [-1, 0, 1]).map(k => (t.rows.get(f + k) || []).filter(r => !r.lane)), a = l[wide][0]; if (!a || !l.every(r => r.length === 1 && r[0].hw >= 3 && r[0].hw < 4 && !r[0].gap && !r[0].fly && !r[0].sand && r[0].top === a.top && r[0].cx === a.cx)) continue; const x = t.X - t.cx + a.cx; if ([-1.5, 0, 1.5].some(k => t.near(-(f + k)).some(b => b.y1 > a.top + .1 && b.y0 < a.top + 2 && b.x0 < x + 3 && b.x1 > x - 3))) continue; if (t.sparks.some(s => Math.abs(-s.z - f) < wide)) continue; spots.push([a, f]); } }
  if (!spots.length) return null; const [row, f] = spots[Math.floor(spots.length * .45)], keep = t.cx; t.cx = row.cx; const T = row.top, x = 2.2, ff = f + .5, parts = [t.mesh(x, ff, 1, .5, .7, T + .25, 0x6b6878), t.mesh(x, ff, .2, .56, .74, T + .28, 0xffc247), t.mesh(x, ff - .36, .24, .24, .06, T + .42, 0xffc247)], lid = t.mesh(x, ff, 1.04, .22, .74, T + .6, 0x8d8a99), mark = t.mesh(x, ff, .3, .3, .3, T + 1.7, 0xffe27a, true), X = t.X + x; t.cx = keep; let open = false;
  const o = { f: ff, x: X, top: T, parts, move: (dt, p) => { if (open) return; mark.rotation.y = t.clock * 2; mark.position.y = T + 1.6 + Math.sin(t.clock * 3) * .1; if (!t.wet && Math.hypot(p.x - X, -p.z - ff) < 1.15 && Math.abs(p.y - T) < 1.5) { open = true; onOpen(o); } }, open() { open = true; lid.position.z -= .3; lid.position.y += .3; lid.rotation.x = -1; mark.visible = !(mark.userData.off = true); }, again() { setTimeout(() => open = false, 3000); } };
  t.moving.push(o); return t.hidden = o;
}

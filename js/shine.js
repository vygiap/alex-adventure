// Looks only: soft shade on the blocks, moving water, a glow around small lights, and life in the air.
// Everything here is one or two cheap draws, because real lights are slow on an iPad.
import * as THREE from '../vendor/three.module.min.js';

const rnd = (x, z, k = 0) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
export const clock = { value: 0 };
// The key is made before the change, so that two materials with different changes never share one program.
const chain = (mat, key, more) => { const old = mat.onBeforeCompile, was = mat.customProgramCacheKey(); mat.onBeforeCompile = (s, r) => { old.call(mat, s, r); more(s); }; mat.customProgramCacheKey = () => was + key; return mat; };

// The sides of a tall block get darker further down, so steps and gaps are easy to see.
export const shade = mat => chain(mat, 'shade', s => {
  s.vertexShader = 'varying float vDown;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float tall = length(modelMatrix[1].xyz);
    #ifdef USE_INSTANCING
    tall *= length(instanceMatrix[1].xyz);
    #endif
    vDown = (.5 - position.y) * tall;`);
  s.fragmentShader = 'varying float vDown;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= 1. - .34 * smoothstep(0., 2.6, vDown);');
});

// Slow bands of light that run over water, and over magma when hot.
export const ripple = (mat, hot) => chain(mat, 'ripple' + !!hot, s => {
  s.uniforms.uClock = clock;
  s.vertexShader = 'varying vec3 vSpot;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vec4 spot = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
    spot = instanceMatrix * spot;
    #endif
    vSpot = (modelMatrix * spot).xyz;`);
  s.fragmentShader = 'uniform float uClock; varying vec3 vSpot;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    vec2 q = floor(vSpot.xz * 4.) / 4.;
    float wave = sin(q.x * 1.7 + uClock * 1.1 + sin(q.y * .9 + uClock * .6) * 1.6) * sin(q.y * 1.3 - uClock * .8 + sin(q.x * .7) * 1.4);
    ${hot ? 'diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.86, .66, .55), diffuseColor.rgb * vec3(1.1, 1.35, 1.5), smoothstep(-.7, .8, wave));' : 'diffuseColor.rgb += vec3(.2, .24, .24) * smoothstep(.3, .6, wave) - .05 * smoothstep(.1, -.7, wave);'}`);
});

let soft;
const puff = () => { if (soft) return soft; const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(.6, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return soft = new THREE.CanvasTexture(c); };

// Round spots of light, all drawn together. put(i, x, y, z, size, colour, strength); size is in blocks.
export class Dots {
  constructor(n, solid) {
    this.n = n; const g = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3); this.big = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); g.setAttribute('big', new THREE.BufferAttribute(this.big, 1));
    const m = new THREE.PointsMaterial({ map: puff(), vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: solid ? THREE.NormalBlending : THREE.AdditiveBlending });
    m.onBeforeCompile = s => { s.vertexShader = 'attribute float big;\n' + s.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = big * size * projectionMatrix[1][1];'); };
    this.m = new THREE.Points(g, m); this.m.frustumCulled = false; this.tint = new THREE.Color();
  }
  put(i, x, y, z, size, c, a = 1) { const k = i * 3, t = this.tint.set(c); this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z; this.col[k] = t.r * a; this.col[k + 1] = t.g * a; this.col[k + 2] = t.b * a; this.big[i] = size; }
  send(n) { const g = this.m.geometry; g.setDrawRange(0, n); for (const k in g.attributes) g.attributes[k].needsUpdate = true; }
  drop() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.map = null; this.m.material.dispose(); }
}

// What floats in the air of each chapter: [how many, colours, size, how fast it rises, does it blink].
const AIR = { false: [34, [0xffe9a0, 0xd8f0a0], .16, .05, true], true: [40, [0x7fe3ff, 0xc58bff, 0x8af0c8], .2, .08, true], fire: [60, [0xff8d24, 0xffc247, 0xff5a1c], .2, 1.1, false], marsh: [44, [0xd8ff8a, 0xfff0a0], .26, .06, true], desert: [30, [0xfff0c8], .12, .1, false], castle: [34, [0xffe9a0, 0xc8d8ff], .16, .05, true] };
const LIGHTS = 70;
export class Shine {
  constructor(t) { this.t = t; this.air = AIR[t.caves || false]; this.dots = new Dots(LIGHTS + (this.air?.[0] ?? 0)); t.g.add(this.dots.m); this.near = []; this.at = -99; }
  // Small bright boxes are torches, lamps and sparks.
  find(z) { this.at = z; this.near = this.t.g.children.filter(m => m.isMesh && !m.isInstancedMesh && m.geometry === this.t.world.cube && m.material.isMeshBasicMaterial && !m.material.transparent && m.scale.y < .62 && m.scale.y > .15 && m.scale.x < .62 && m.scale.x > .15 && Math.abs(m.position.z - z + 18) < 44).slice(0, 200); }
  move(p) {
    const t = this.t, T = t.time; if (Math.abs(p.z - this.at) > 6) this.find(p.z); let n = 0; const bright = t.caves === 'snow' ? .4 : t.caves === 'desert' ? .5 : .62;
    for (const m of this.near) { if (n >= LIGHTS) break; if (!m.visible || !m.parent) continue; const q = m.position; this.dots.put(n++, q.x, q.y, q.z, 2.4 + Math.sin(T * 5 + q.x * 3 + q.z) * .16, m.material.color, bright); }
    if (this.air) { const [k, cols, size, up, blink] = this.air; for (let i = 0; i < k; i++) { const wide = 26, deep = 40, x = ((rnd(i, 1) * wide + Math.sin(T * .3 + i) * 1.4 - p.x) % wide + wide) % wide - wide / 2, z = ((rnd(i, 2) * deep + Math.cos(T * .23 + i * 2) * 1.4 - p.z) % deep + deep) % deep - deep + 6, u = (rnd(i, 3) + T * up * .12) % 1; this.dots.put(n++, p.x + x, p.y + .3 + u * 6, p.z + z, size * (.7 + rnd(i, 4) * .9), cols[i % cols.length], (blink ? .35 + .65 * Math.max(0, Math.sin(T * (1 + rnd(i, 5)) + i)) : 1) * Math.min(1, u * 5, (1 - u) * 5)); } }
    this.dots.send(n);
  }
  drop() { this.dots.drop(); }
}

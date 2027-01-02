// Running, jumping and bumping into things. Works the same in camp and on the trail.
const R = 0.28, TALL = 1.5, GRAVITY = 25, JUMP = 9.2, STEP_UP = 0.52;
export const SPEED = 5;

export class Player {
  constructor() { this.x = 15; this.y = 0; this.z = 19; this.vx = this.vy = this.vz = 0; this.ground = null; this.air = 0; this.want = 0; this.stun = 0; this.crouch = false; this.boots = this.twice = this.float = false; this.turn = 0.6; this.moving = false; }
  put(x, y, z) { Object.assign(this, { x, y, z, vx: 0, vy: 0, vz: 0, ground: null, stun: 0, want: 0 }); }
  jump() { this.want = 0.14; }
  knock(dir) { this.vx = dir * 6.5; this.vy = 4.5; this.stun = 0.45; this.ground = null; }

  // stick: x right, y up the screen. boxes(x, z): the solid things nearby.
  step(dt, stick, yaw, boxes) {
    const list = boxes(this.x, this.z), g = this.ground, up = this.float ? 7.6 : JUMP; // Under water every jump is higher and slower.
    if (g?.ref?.dx) this.x += g.ref.dx; if (g?.ref?.dz) this.z += g.ref.dz;
    this.stun = Math.max(0, this.stun - dt); this.want = Math.max(0, this.want - dt);
    const len = Math.min(1, Math.hypot(stick.x, stick.y)), k = len > .12 ? len / Math.hypot(stick.x, stick.y) : 0, sx = stick.x * k, sy = stick.y * k;
    if (!this.stun) {
      const sp = SPEED * (this.crouch ? .62 : 1), f = 1 - Math.exp(-dt * (g ? g.ref?.ice ? 2.6 : 16 : 8)); // Ice is slippery.
      const wx = (Math.cos(yaw) * sx - Math.sin(yaw) * sy) * sp, wz = (-Math.sin(yaw) * sx - Math.cos(yaw) * sy) * sp;
      this.vx += (wx - this.vx) * f; this.vz += (wz - this.vz) * f;
      if (k) this.turn = Math.atan2(wx, wz);
    }
    this.moving = !!g && Math.hypot(this.vx, this.vz) > .6;
    // A jump still counts just after leaving an edge, or just before landing.
    this.air = g ? 0 : this.air + dt; let jumped = false;
    if (this.want && this.air < .13 && !this.stun && !this.crouch) { this.vy = up; this.want = 0; this.air = 1; this.ground = null; jumped = true; }
    // The giant's boots: one more jump in the air.
    else if (this.want && this.boots && !g && !this.twice && !this.stun && !this.crouch) { this.vy = JUMP * .92; this.want = 0; this.twice = jumped = true; }
    this.slide('x', this.vx * dt, list); this.slide('z', this.vz * dt, list);
    const before = this.y; this.vy = Math.max(this.float ? -7 : -18, this.vy - (this.float ? 14 : GRAVITY) * dt); this.y += this.vy * dt;
    const was = this.ground; this.ground = null;
    for (const b of list) {
      if (this.x + R <= b.x0 || this.x - R >= b.x1 || this.z + R <= b.z0 || this.z - R >= b.z1) continue;
      if (this.vy <= 0 && before >= b.y1 - .02 && this.y <= b.y1 && (!this.ground || b.y1 > this.ground.y1)) this.ground = b;
      else if (this.vy > 0 && before + TALL <= b.y0 && this.y + TALL > b.y0) { this.y = b.y0 - TALL; this.vy = 0; }
    }
    if (this.ground) { this.y = this.ground.y1; this.vy = 0; this.twice = false; if (this.ground !== was) this.ground.ref?.land?.(this); }
    return jumped;
  }
  slide(ax, d, list) {
    if (!d) return; this[ax] += d; const lo = ax + '0', hi = ax + '1', o = ax === 'x' ? 'z' : 'x';
    for (const b of list) {
      if (this[ax] + R <= b[lo] || this[ax] - R >= b[hi] || this[o] + R <= b[o + '0'] || this[o] - R >= b[o + '1']) continue;
      if (this.y >= b.y1 - .02 || this.y + TALL <= b.y0) continue;
      if (this.ground && b.y1 - this.y <= STEP_UP) { this.y = b.y1; continue; }
      this[ax] = d > 0 ? b[lo] - R - .001 : b[hi] + R + .001; this['v' + ax] = 0; b.ref?.touch?.(this);
    }
  }
}

// Touch: slide a thumb on the lower left to run, tap the round button to jump, drag elsewhere to look around.
// Keyboard: arrow keys or WASD to run, space to jump.
export class Controls {
  constructor({ zone, knob, base, jump, view, onLook, onTap }) {
    this.stick = { x: 0, y: 0 }; this.keys = new Set(); this.onJump = () => {}; let id = null, ox = 0, oy = 0, look = null;
    const reset = () => { id = null; this.stick.x = this.stick.y = 0; knob.style.transform = ''; base.style.translate = ''; base.classList.remove('on'); };
    this.reset = () => { reset(); this.keys.clear(); look = null; };
    zone.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; const r = base.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; base.style.translate = `${ox - r.left - r.width / 2}px ${oy - r.top - r.height / 2}px`; base.classList.add('on'); });
    addEventListener('pointermove', e => {
      if (e.pointerId === id) { let dx = e.clientX - ox, dy = e.clientY - oy; const l = Math.hypot(dx, dy), m = 52; if (l > m) { dx *= m / l; dy *= m / l; } this.stick.x = dx / m; this.stick.y = -dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; }
      if (look && e.pointerId === look.id) { if (Math.hypot(e.clientX - look.x, e.clientY - look.y) > 12) look.drag = true; if (look.drag) onLook(e.clientX - look.last); look.last = e.clientX; }
    });
    const up = e => { if (e.pointerId === id) reset(); if (look?.id === e.pointerId) { if (!look.drag && e.type === 'pointerup') onTap(e.clientX, e.clientY); look = null; } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', () => this.reset());
    view.addEventListener('pointerdown', e => { if (look) return; look = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, drag: false }; });
    jump.addEventListener('pointerdown', e => { e.preventDefault(); this.onJump(); });
    const map = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }, typing = e => /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
    addEventListener('keydown', e => { if (typing(e)) return; if (map[e.code]) { this.keys.add(map[e.code]); if (this.playing?.()) e.preventDefault(); } if (e.code === 'Space' && this.playing?.()) { document.activeElement?.blur(); e.preventDefault(); if (!e.repeat) this.onJump(); } });
    addEventListener('keyup', e => this.keys.delete(map[e.code]));
  }
  read() {
    const k = this.keys; if (!k.size) return this.stick;
    const x = k.has('r') - k.has('l'), y = k.has('u') - k.has('d'), l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l };
  }
}

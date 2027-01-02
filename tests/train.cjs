// Plays Chapter 10, Runaway Train, in a browser at iPad size: node tests/train.cjs [high|glow] [hard] [wrong] [portrait] [resume] [random [seconds]] [rules] [from N] [to N] [shots folder/]
// rules: quick checks of small things, such as the sparks of the other line, the second claw and the tracks at camp.
// from and to: only the part between two checkpoints, so the parts can run side by side.
// Plain: a robot rides, runs, jumps and ducks through the whole train with the real controls, and gets every puzzle right the first time.
// wrong: a mistake at each puzzle first. resume: the game is closed and opened again at every checkpoint. random: taps and runs at random, and opens the game again and again; it must never get stuck or stop with an error.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), has = k => args.includes(k), line = has('glow') ? 'glow' : 'high', hard = has('hard'), wrong = has('wrong'), portrait = has('portrait'), resume = has('resume'), from = has('from') ? +args[args.indexOf('from') + 1] : 0, upto = has('to') ? +args[args.indexOf('to') + 1] : 99, random = has('random') ? +args[args.indexOf('random') + 1] || 240 : 0, shots = args.find(a => a.includes('/'));
const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
// Chapter 1 is really finished here: its story is in `seen`, as in a real save.
const SAVE = { v: 3, hero: { name: 'Ziggy', shirt: 0x3f7fc4, hat: 0x1c5a4e, skin: 0xe0ac7e, hair: 0x1f1a17 }, done: true, caves: true, fire: true, marsh: true, snow: true, sky: true, sea: true, desert: true, castle: true, blocks: 200, seen: ['moved', 'start', 'dark', 'build', 'hut', 'chest'], gear: ['torch', 'rope'], trophies: has('boots') ? ['giant', 'octo', 'worm', 'castle'] : ['castle'], badges: ['trail', 'cave', 'fire', 'marsh', 'snow', 'sky', 'sea', 'desert', 'castle'], met: [] };
let p;
(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), errors = global.errs = [];
  p = await b.newPage({ viewport: portrait ? { width: 820, height: 1180 } : { width: 1180, height: 820 }, hasTouch: true }); p.setDefaultTimeout(9000);
  p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.addInitScript(s => { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => f.name === 'loop' ? 0 : raf(f); if (!localStorage.getItem('ember-trail-1')) localStorage.setItem('ember-trail-1', s); }, JSON.stringify(SAVE));
  const open = async () => { await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction(() => window.game); await p.evaluate(() => { game.paused = true; }); await p.click('text=Keep playing'); await p.waitForTimeout(600); };
  const shot = async n => { if (!shots) return; await p.evaluate(() => { game.tick(1 / 60); game.render(); }); await p.screenshot({ path: `${shots}${n}.png` }); };
  // The robot, inside the page. It looks at the train and uses the thumb stick, Jump and Duck, like a player.
  await open();
  const brain = () => { window.robot = (n, line) => {
    const c = game.controls.stick, hurt = []; for (let i = 0; i < n; i++) {
      const t = game.trail, Q = t?.train, q = game.player; if (!Q || game.frozen) break; const f = -q.z, m = Q.mole, X = 400, now = t.now; let x = 0, y = 1, jump = false;
      const lives = game.state.run?.lives; t.duck = false;
      if (q.riding && t.at === 0) { const r = Q.ride, next = r.bars.filter(o => !o.past).sort((a, b) => a.f - b.f)[0], sec = next ? (next.f - f) / Q.v : 9; let to = 0; if (next && next.q.k !== 'J') to = [-2.1, 0, 2.1].find(k => next.q.xs.every(x => Math.abs(x - k) > 1.3)) ?? 0; x = Math.max(-1, Math.min(1, (to - r.x) * 2)); y = 0; if (next?.q.k === 'J' && sec < .28) jump = true; if (r.u >= r.all && !r.leap && Math.random() < .05) jump = true; }
      else {
        const gate = Q.gates.some(g => !g.up && g.f > f && g.f - f < .8), w = Q.wagons.find(w => f >= w.a - .1 && f <= w.b), back = t.facing ? -1 : 1; let to = .3;
        if (Q.bell && Q.bell < .75 && q.ground) t.duck = true; const beam = Q.low.some(o => o.f > f && (o.f - f) / Q.v < 1.5);
        // What is in the way: bales, boxes and hatches are jumped over, cows and narrow boxes are walked around.
        const box = t.near(q.z).filter(b => b.y1 > q.y + .55 && b.y0 < q.y + 1.4 && (back > 0 ? -b.z1 > f - .1 && -b.z1 - f < 1.1 : -b.z0 < f + .1 && f + b.z0 < 1.1) && b.x1 - b.x0 > .5 && q.x + .35 > b.x0 && q.x - .35 < b.x1)[0];
        if (box && box.y1 - q.y < 1.5 && !t.duck) jump = true;
        const cow = Q.cows.find(c => !c.w.off && c.f - f > -.9 && c.f - f < 2.4); if (cow) { to = cow.x > 0 ? -1.4 : 1.4; if (cow.f - f < 1.2 && Math.abs(q.x - X - cow.x) < 1.1) y = 0; }
        const bar = Q.line === 'high' && Q.barrels.find(b => b.f - f > -.5 && b.f - f < 1.5); if (bar && bar.f - f > 0 && bar.f - f < 1.2) jump = true;
        if (Q.wind) to -= 0; if (w?.name) to = 0; if (f > 199 && f < 239) to = 0; if (f > 272) to = 0;
        const edge = w ? (back > 0 ? w.b - Math.max(0, w.dz) - f : f - w.a) : 9; if (edge < .35 && w && !(back > 0 && w === Q.eng)) { if (beam && back > 0) y = 0; else jump = true; } if (beam && back > 0 && edge < 1.2 && edge > .35) y = 0;
        if (gate) y = 0;
        if (now.boss && !m.done) {
          const red = m.mode === 'aim' && m.aims.find(a => Math.abs(a - f) < 2.5); if (m.round === 0) { y = 0; if (red) { const free = []; for (let k = Q.flat.a + .7; k < Q.flat.b - 2; k += .3) if (m.aims.every(a => Math.abs(a - k) > 2.3)) free.push(k); free.sort((a, b) => Math.abs(a - f) - Math.abs(b - f)); const d = free[0] - f; y = Math.abs(d) < .15 ? 0 : Math.sign(d); } else y = f > Q.flat.a + 9 ? -1 : f < Q.flat.a + 7 ? 1 : 0; jump = false; }
          else if (m.round === 1) { const s = Q.search; if (Math.abs(f - s.f) < 2) { to = .3; } if (red) y = y; }
          else if (f > Q.flat.a + 1.5) { jump = false; if (m.mode === 'up') { const d = m.f - f; if (q.x > X + 2.4) { y = 0; to = 3.6; } else if (Math.abs(d) < .35) { y = 0; to = 4; if (q.x > X + 1.75) jump = true; } else { y = Math.max(-1, Math.min(1, d * 2)); to = 1.4; } } else { y = 0; to = 0; } }
        }
        const mid = X + (w ? w.dx : 0) + to; x = Math.max(-1, Math.min(1, (mid - q.x) * 2.2)); if (back < 0) { x = -x; }
        // The stick works from the camera, so it is turned here.
        const yaw = game.world.yaw, wx = (back < 0 ? -x : x), wz = now.boss && !m.done && m.round !== 1 ? -y : -y * back, sx = Math.cos(yaw) * wx - Math.sin(yaw) * wz, sy = -Math.sin(yaw) * wx - Math.cos(yaw) * wz; x = sx; y = sy;
      }
      c.x = x; c.y = y; if (jump && (q.ground || q.riding)) q.jump(); game.tick(1 / 60); c.x = c.y = 0; const L = game.state.run?.lives; if (L < lives) hurt.push(`${now.goal} at ${f.toFixed(1)} (${document.querySelector('#toast').textContent})`);
    }
    return hurt; }; };
  // Sets the train as it is when everything before this checkpoint is done.
  const skips = () => { window.skip = (i, line) => { const t = game.trail, Q = t.train, c = t.cps[i]; if (c.lane && c.lane !== line) return false; for (const s of Q.stations) if (s.f < c.f && s.what !== 'lost' && !s.done) { if (s.what === 'line') Q.pick(line); if (s.what === 'points') Q.points = s.n; if (s.what === 'brake') { Q.hold(s.n); Q.rows = [4, 4, 5][s.n - 1]; } Q.finish(s); } Q.place(c, true); t.start(game.player, i); t.onReach(c, false, null); return true; }; };
  await p.evaluate(brain); await p.evaluate(skips);
  const start = () => p.evaluate(h => { game.train(h); }, hard); await start(); await p.waitForFunction(() => game.trail?.train && !game.fading);
  const t0 = Date.now(), log = m => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${m}`);
  const info = () => p.evaluate(() => { const t = game.trail; return t ? { f: -game.player.z, x: game.player.x - 400, y: game.player.y, at: t.at, id: t.now.id, goal: t.now.goal, busy: game.busy, lives: game.state.run?.lives, brakes: t.train.brakes, parcels: t.train.parcels, round: t.mole.round, mode: t.mole.mode, toast: document.querySelector('#toast').hidden ? '' : document.querySelector('#toast').textContent } : { home: !!game.state.train, goal: document.querySelector('#goaltext').textContent }; });
  const seen = {}, lost = [], tried = new Set();
  const type = async n => { await p.evaluate(n => { for (const d of String(n)) dispatchEvent(new KeyboardEvent('keydown', { key: d })); document.querySelector('.sum .main').click(); }, n); };
  // Does what the panel asks. Gives back true when something was there.
  const panel = async () => {
    const s = await p.evaluate(() => { const q = document.querySelector('#panel'); if (q.hidden) return null; const tx = q.innerText; return { tx, sum: !!q.querySelector('.sum'), points: q.classList.contains('points'), quiz: !!q.querySelector('.answers'), make: /to load/.test(tx), rails: game.rails }; }); if (!s) return false;
    const key = s.tx.slice(0, 60); if (shots && !seen[key]) { seen[key] = 1; await p.waitForTimeout(500); await p.evaluate(() => { for (let i = 0; i < 60; i++) game.tick(1 / 60); }); await shot('panel-' + Object.keys(seen).length); }
    if (s.make) { await p.evaluate(() => [...document.querySelectorAll('#panel button')].find(b => /Moss/.test(b.textContent))?.click()); await p.waitForTimeout(300); return true; }
    if (s.sum) { const T = s.tx, rows = +T.match(/(\d+) rows/)?.[1], each = +T.match(/Put (\d+) bags/)?.[1]; let n = /still have to fill/.test(T) ? rows - 1 : /How many rows does/.test(T) ? rows + 1 : rows * each; const k = T.match(/still have|rows does/)?.[0] || 'bags' + rows * each, W = wrong && !tried.has(k) ? 1 : wrong && !tried.has(k + 2) ? 2 : 0; if (W === 1) { tried.add(k); n += 3; } else if (W) { tried.add(k + 2); n -= 2; } await p.waitForTimeout(/not right/.test(T) ? 2700 : 120); await type(n); await p.waitForTimeout(W ? 700 : 150); if (W && shots) await shot('wrong-' + n); return true; }
    if (s.points && s.rails) { const k = s.rails.kind + s.rails.free, bad = wrong && !tried.has(s.rails.kind + lineNo); if (bad) tried.add(s.rails.kind + lineNo); await p.evaluate(bad => { const R = game.rails, b = [...document.querySelectorAll('.lines button')]; if (R.kind === 'things') return b.find(x => bad ? x.dataset.line === 'lamp' : x.dataset.line === 'big').click(); const open = bad ? R.lines.find(k => k !== R.free) : R.free; b.filter(x => x.dataset.line !== open).forEach(x => x.click()); document.querySelector('#panel .main').click(); }, bad); await p.waitForTimeout(bad ? 1100 : 100); return true; }
    if (s.points) { await p.click(`.lines .${line}`); return true; }
    if (s.quiz) { await p.evaluate(() => { const q = document.querySelector('.answers'); if (!q.inert) [...q.children].find(b => b.textContent === game.quiz?.right)?.click(); [...document.querySelectorAll('#panel button.main')].find(b => !b.disabled)?.click(); }); await p.waitForTimeout(110); return true; }
    await p.evaluate(() => [...document.querySelectorAll('#panel button.main')].find(b => !b.disabled)?.click()); await p.waitForTimeout(100); return true;
  };
  let lineNo = 0, was = '', still = 0, last = '';
  if (has('rules')) await rules(); else if (random) { await wild(); } else {
    if (from) { for (let i = 0; i < 300 && await p.evaluate(() => game.busy || game.fading); i++) { await panel(); await p.evaluate(() => game.tick(1 / 60)); await p.waitForTimeout(50); } assert(await p.evaluate(([i, l]) => skip(i, l), [from, line]), 'a checkpoint of this line'); }
    for (let i = 0; i < 4000; i++) {
      if (await panel()) { if (!await p.evaluate(() => game.trail)) break; continue; }
      const s = await info(); if (!('f' in s)) { if (s.home) break; await p.waitForTimeout(150); continue; } if (s.busy) { await p.evaluate(() => game.tick(1 / 60)); await p.waitForTimeout(60); continue; }
      if (s.at >= upto) { assert(!errors.length, [...new Set(errors)].join('\n')); log(`Passed the part up to ${upto}. Lives lost by the robot: ${lost.length}`); await b.close(); process.exit(0); }
      if (s.id !== was) { was = s.id; lineNo++; log(`${s.at} ${s.id} f ${s.f.toFixed(1)} lives ${s.lives} brakes ${s.brakes} parcels ${s.parcels}: ${s.goal}`); await p.evaluate(() => { for (let i = 0; i < 20; i++) game.tick(1 / 60); }); await shot('at-' + String(lineNo).padStart(2, '0') + '-' + s.id);
        if (resume && s.at > 0) { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); await open(); await p.evaluate(brain); await p.evaluate(skips); const q = await info(); assert(q.id === s.id && q.brakes === s.brakes && q.parcels === s.parcels && q.round === s.round, `back at ${s.id}: ${JSON.stringify(q)}`); continue; } }
      const h = await p.evaluate(line => robot(12, line), line); for (const k of h) { lost.push(k); log('  life lost: ' + k); }
      if (shots && i % 25 === 0) await shot('run-' + String(i).padStart(4, '0'));
      const k = `${s.id} ${Math.round(s.f / 2)} ${s.round}`; still = k === last ? still + 1 : 0; last = k; if (still > 160 || lost.length > (hard ? 24 : 14)) { await shot('stuck'); throw new Error('stuck: ' + JSON.stringify(s) + await p.evaluate(() => JSON.stringify({ frozen: game.frozen, wet: game.trail.wet, paused: game.paused, hidden: document.hidden, ground: !!game.player.ground, vy: game.player.vy, stun: game.player.stun, duck: game.trail.duck, bell: game.trail.train.bell, land: game.trail.train.land.gone, d2: game.trail.train.tank2.dz }))); }
    }
    for (let i = 0; i < 60; i++) { if (!await panel()) { if (!await p.evaluate(() => game.busy || game.fading)) break; await p.evaluate(() => game.tick(1 / 60)); await p.waitForTimeout(100); } }
    const end = await p.evaluate(() => ({ train: game.state.train, trail: !!game.trail, won: game.state.trophies, badges: game.state.badges, best: game.state.best, blocks: game.state.blocks })); await shot('camp'); console.log(JSON.stringify(end)); assert(end.train && !end.trail && end.won.includes('train'), 'the chapter ends at camp'); assert(wrong || from || end.badges.includes('signal'), 'the badge for the junctions'); assert(!wrong || !end.badges.includes('signal'), 'no junction badge after a mistake');
  }
  async function rules() {
    const quiet = async () => { for (let i = 0; i < 200 && await p.evaluate(() => game.busy || game.fading || game.frozen); i++) { await panel(); await p.evaluate(() => game.tick(1 / 60)); await p.waitForTimeout(40); } };
    await quiet(); const r = await p.evaluate(() => { const t = game.trail, Q = t.train, shown = l => t.sparks.filter(s => s.lane === l && !s.m.userData.off).length, out = { none: shown('high') + shown('glow') }; skip(6, 'high'); out.high = [shown('high'), shown('glow')]; const s = t.sparks.find(s => s.lane === 'glow'); game.player.put(s.x, s.y - .8, s.z); t.update(1 / 60, game.player); out.other = s.got; return out; });
    assert(r.none === 0 && r.high[0] === 6 && r.high[1] === 0 && !r.other, 'only the sparks of the chosen line: ' + JSON.stringify(r)); await quiet();
    const d = await p.evaluate(() => { const t = game.trail, Q = t.train, q = game.player, hit = (duck, air, vy) => { const o = Q.send('bridge', -q.z - .01); o.before = .1; t.duck = duck; q.crouch = false; q.air = air; q.vy = vy; t.safe = 0; Q.learn = false; const was = t.splashes; Q.bridges(.001, q, -q.z); return t.splashes - was; }; return [hit(true, .1, -2), hit(true, 1, 4), hit(false, .1, -2)]; }); assert(d.join() === '0,1,1', 'Duck counts on a small step down, and not in a jump: ' + d);
    const c = await p.evaluate(() => { const Q = game.trail.train, m = Q.mole; Q.t.at = Q.t.cps.findIndex(c => c.boss); m.round = 0; m.aims = [210, 250]; m.slam = .5; m.move(.01, game.player); return m.paws.map(k => [k.visible, +k.position.y.toFixed(1), -k.position.z]); }).catch(e => e.message); assert(JSON.stringify(c) === '[[true,2.8,210],[true,2.3,250]]', 'two claws on the floor: ' + JSON.stringify(c));
    const pool = await p.evaluate(() => { const Q = game.trail.train, w = game.world, gone = []; Q.land.move(500, 300); const all = Object.values(Q.pool).flat(), old = w.drop; w.drop = function (g) { gone.push(g); return old.call(this, g); }; game.trail.remove(); w.drop = old; return [all.length, all.filter(g => gone.includes(g)).length]; }); assert(pool[0] > 0 && pool[0] === pool[1], 'the bridges give their memory back: ' + pool);
    const flat = await p.evaluate(() => { const w = game.world, was = w.placed; w.placed = [[2, 0, 2, 20], [3, 0, 2, 0]]; const P = w.boxes.toString() && [0, 1].map(i => { for (let x = 0; x < 60; x++) for (let z = 0; z < 60; z++) { const b = w.boxes(x, z).filter(b => b.y0 === 0); if (b.length === 2) return b[i].y1; } }); w.placed = was; return P; }); assert(flat[0] < .5 && flat[1] === 1, 'tracks are flat: ' + flat);
  }
  // Plays without any plan.
  async function wild() {
    const until = Date.now() + random * 1000; let steps = 0, opens = 0; while (Date.now() < until) { steps++;
      if (Math.random() < .004 || steps % 600 === 0) { opens++; await p.evaluate(() => dispatchEvent(new Event('pagehide'))); await open(); await p.evaluate(skips); continue; }
      const q = await p.evaluate(() => { const q = document.querySelector('#panel'), R = Math.random; if (!q.hidden) { const l = [...q.querySelectorAll('button')].filter(b => !b.disabled); l[Math.floor(R() * l.length)]?.click(); return 1; } if (!game.trail) { if (!game.busy && !game.fading) { const at = Math.floor(R() * 22); game.train(R() < .4); window.jumpTo = at; } return 2; } const t = game.trail; if (window.jumpTo && !game.fading && !game.busy && t.train) { const i = Math.min(window.jumpTo, t.cps.length - 1); window.jumpTo = 0; skip(i, R() < .5 ? 'high' : 'glow'); }
        const k = game.controls.stick, a = R() * 6.3; if (R() < .6) { k.x = Math.cos(a); k.y = R() < .6 ? 1 : Math.sin(a); } t.duck = R() < .25; for (let i = 0; i < 20; i++) { if (R() < .08) game.player.jump(); game.tick(1 / 60); } return 0; }); await p.waitForTimeout(q ? 40 : 1);
      assert(await p.evaluate(() => Number.isFinite(game.player.x + game.player.y + game.player.z)), 'the player is somewhere'); if (errors.length) break;
    }
    // After all that the game must still go on: nothing may be busy for good.
    for (let i = 0; i < 400; i++) { if (!await panel()) { if (!await p.evaluate(() => game.busy || game.fading)) break; await p.evaluate(() => game.tick(1 / 60)); await p.waitForTimeout(100); } } assert(!await p.evaluate(() => game.busy), 'the game is stuck after random play: ' + JSON.stringify(await info())); console.log(`random play: ${steps} steps, opened again ${opens} times`);
  }
  assert(!errors.length, [...new Set(errors)].join('\n')); console.log(`Passed train ${args.join(' ')}. Lives lost by the robot: ${lost.length}`); await b.close(); server.close();
})().catch(async e => { console.error('FAILED', e.message, global.errs?.join('\n') || ''); try { if (shots) await p.screenshot({ path: shots + 'failed.png' }); } catch {} process.exit(1); });

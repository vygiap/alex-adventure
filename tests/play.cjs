// Plays the whole chapter in a browser at iPad size: node tests/play.cjs [portrait] [day|night] [shots folder]
// A small robot runs and jumps with the same controls a player has. "night" starts at the night course.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), portrait = args.includes('portrait'), part = args.find(a => a === 'day' || a === 'night'), shots = args.find(a => a.includes('/'));
const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

// Runs inside the page: steer to each point on the route and jump when the ground ends or rises.
const robot = () => {
  const T = 1 / 60, p = game.player, c = game.controls;
  window.steer = (x, z) => { const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz) || 1, y = game.world.yaw, k = Math.min(1, l * 2.5) / l; c.stick.x = (dx * Math.cos(y) - dz * Math.sin(y)) * k; c.stick.y = (-dx * Math.sin(y) - dz * Math.cos(y)) * k; return l; };
  const under = (x, z) => game.course.boxes.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 <= p.y + .1 && b.y1 > p.y - .6);
  // Plays until a panel opens, the course ends or time runs out. Returns what stopped it.
  window.botCourse = (limit = 90) => {
    const C = game.course; for (let t = 0; t < limit; t += T) {
      if (game.frozen || !game.course || C.over) { c.reset(); for (let i = 0; i < 30; i++) game.tick(T); return C.over ? 'over' : 'panel'; }
      const f = -p.z, r = C.route.find((w, i) => i >= (C.bot || 0)); if (!r) return 'end of route';
      const [x, z] = C.pos(r.x, r.f), d = Math.hypot(x - p.x, z - p.z);
      if (C.wet) { c.reset(); C.bot = C.route.findIndex(w => w.f > -(C.hold ? -C.hold.f : -C.now.f) - .5 + 0); C.bot = C.route.findIndex(w => w.f > (C.hold || C.now).f + .3); game.tick(T); continue; }
      if (d < .3 && p.ground || (r.zip && C.fox.u >= 1)) { C.bot = (C.bot || 0) + 1; continue; }
      if (r.bag && Math.abs(r.f - f) < .4) { const b = r.bag; if (!(Math.abs(b.x) > 1.1 && Math.sign(b.x) === Math.sign(b.v))) { c.reset(); game.tick(T); continue; } }
      if (r.bag) { C.bot++; continue; }
      steer(x, z); const ux = (x - p.x) / d, uz = (z - p.z) / d;
      if (p.ground && !p.crouch) { const gap = !under(p.x + ux * .3, p.z + uz * .3); if (r.raft && gap && Math.abs(x - p.x) > .8) { c.reset(); game.tick(T); continue; } if (gap || (r.top > p.y + .4 && d < 2.3)) c.onJump(); }
      game.tick(T);
    } return 'time ran out at ' + (-p.z).toFixed(1) + ' x ' + (p.x - C.X).toFixed(1) + ' y ' + p.y.toFixed(1) + ' cp ' + C.at + ' bot ' + C.bot;
  };
  window.botCamp = (limit = 40) => { for (let t = 0; t < limit; t += T) { if (game.busy || game.frozen) { c.reset(); return 'reached'; } const s = game.STEPS[game.state.step]; let [x, z] = game.world.where(s.at);
      if (s.high) { if (p.y < .5 && p.x < 13.2) { x = 14; z = 21; } else { x = p.y < .5 ? 12 : 11; z = 21; if (p.ground && Math.hypot(x - p.x, z - p.z) < 1.75) c.onJump(); } } else { const r = game.world.route([Math.round(x), Math.round(z)]).path; if (r.length) [x, z] = r[0]; }
      steer(x, z); game.tick(T); } return 'lost at ' + p.x.toFixed(1) + ',' + p.z.toFixed(1); };
};
(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: portrait ? { width: 820, height: 1180 } : { width: 1180, height: 820 }, hasTouch: true });
  const errors = []; p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.setDefaultTimeout(8000);
  const url = `http://localhost:${server.address().port}/`;
  // Drawing is paused so the test runs fast without a graphics card; time is stepped by hand.
  const boot = async () => { await p.goto(url); await p.waitForFunction(() => window.game); await p.evaluate(() => { game.paused = true; }); await p.evaluate(robot); };
  const shot = async name => { if (!shots) return; await p.evaluate(() => { for (let i = 0; i < 40; i++) game.world.step(.03); game.render(); }); await p.screenshot({ path: `${shots}/${name}.png` }); };
  const click = t => p.locator('button:visible', { hasText: t }).first().click();
  const seen = t => p.locator('#panel', { hasText: t }).waitFor();
  const camp = async () => { await p.waitForFunction(() => !game.busy && !game.fading); const r = await p.evaluate(() => botCamp()); assert(r === 'reached', r); };
  const next = async n => { for (let i = 0; i < n; i++) { await seen('Next'); await click('Next'); } };
  const ready = () => p.waitForFunction(() => game.course && !game.fading);
  const more = async (label, n) => { for (let i = 0; i < n; i++) await p.click(`[aria-label="${label}"]`); };
  // Run a course, reading each sign, until the results appear.
  const course = async name => { await ready(); for (let i = 0; i < 16; i++) { if (shots && i === 0) await p.waitForTimeout(400); const r = await p.evaluate(() => botCourse()); if (r === 'over') break; assert(r === 'panel', name + ': ' + r); await shot(`${name}-sign-${i}`); await click('Got it'); await shot(`${name}-${i}`); }
    await p.locator('#panel .stars').waitFor(); const s = await p.evaluate(() => ({ splashes: game.course.splashes, got: game.course.got, all: game.course.sparks.length, time: Math.round(game.course.time) })); console.log(name, JSON.stringify(s)); assert(s.splashes <= 3, name + ' too many splashes'); await shot(name + '-stars'); };

  await boot(); await shot('01-title');
  if (part !== 'night') {
    await click('Make your scout'); await p.fill('#heroname', 'Ziggy'); await click('Ready'); await shot('02-start');
    // The real stick and keyboard both move the scout.
    const x0 = await p.evaluate(() => [game.player.x, game.player.z]); await p.mouse.move(130, (portrait ? 1180 : 820) - 130); await p.mouse.down(); await p.mouse.move(180, (portrait ? 1180 : 820) - 130); await p.evaluate(() => { for (let i = 0; i < 20; i++) game.tick(1 / 60); }); await shot('03-stick'); await p.mouse.up();
    assert(await p.evaluate(([x, z]) => Math.hypot(game.player.x - x, game.player.z - z) > .5, x0), 'stick moves the scout'); assert(await p.evaluate(() => game.controls.stick.x === 0), 'stick lets go');
    await p.keyboard.press('Space'); await p.evaluate(() => { for (let i = 0; i < 12; i++) game.tick(1 / 60); }); assert(await p.evaluate(() => game.player.y > .8), 'space jumps');
    await camp(); await shot('04-moss'); await next(1); await camp(); await next(1); await p.waitForFunction(() => !game.busy); await shot('05-trail');
    await camp(); await next(3); await ready(); await p.waitForTimeout(500); await shot('06-course');
    // A wrong stone sinks, costs a splash and puts the scout back.
    const wrong = await p.evaluate(() => { const C = game.course, q = game.player, r = C.route.find(w => w.row).row; C.reach(1, true); const bad = r.cells.find(c => c.n % 4); C.start(q); for (let i = 0; i < 30; i++) game.tick(1 / 60); q.put(C.X + bad.x, .3, bad.box.z0 + .9); for (let i = 0; i < 150; i++) game.tick(1 / 60); return { s: C.splashes, z: -q.z, back: !bad.gone || r.cells.some(c => !c.gone) }; });
    assert(wrong.s === 1 && wrong.z < 19 && wrong.back, 'wrong stone: ' + JSON.stringify(wrong)); await p.evaluate(() => { const C = game.course; C.reach(0, true); C.start(game.player); C.bot = 0; for (let i = 0; i < 120; i++) game.tick(1 / 60); });
    // Four splashes bring out the help button, which moves the scout on.
    await p.evaluate(() => { for (let k = 0; k < 4; k++) { game.player.put(game.course.X, -1.5, -5); for (let i = 0; i < 60; i++) game.tick(1 / 60); } }); await p.click('#helpme'); assert(await p.evaluate(() => game.course.at) === 1, 'help moves on'); if (!await p.locator('#panel').isHidden()) await click('Got it');
    await p.evaluate(() => { const C = game.course; C.splashes = 0; C.reach(0, true); C.start(game.player); C.bot = 0; });
    await course('day'); await click('Carry on'); await next(1); await p.waitForFunction(() => !game.busy); assert(await p.evaluate(() => game.state.gear.includes('torch')), 'torch');
    await camp(); await p.waitForTimeout(4700); await shot('07-dark'); await next(2); await camp(); await seen('kettle was still warm'); await shot('08-hut'); await click('Look for clues');
    await p.locator('.s', { hasText: 'One was full' }).click(); await p.locator('.s', { hasText: 'Two mugs' }).click(); await p.locator('.s', { hasText: 'Beside it' }).click(); await seen('Case proved'); await click('Carry on'); await click('It was a warm'); await click('Somebody small'); await next(1); await p.waitForFunction(() => !game.busy);
  } else { await p.evaluate(() => { localStorage.setItem('ember-trail-1', JSON.stringify({ v: 2, hero: { name: 'Ziggy', shirt: 0x3f7fc4, hat: 0x1c5a4e, skin: 0xe0ac7e, hair: 0x1f1a17 }, step: 5, gear: ['torch'], read: ['beacon', 'hut'], blocks: 40, best: { day: { stars: 2, time: 90 } } })); }); }
  if (part !== 'day') {
    await boot(); await click('Keep playing'); assert(await p.evaluate(() => game.state.step) === 5, 'progress saved'); await shot('09-dust');
    await camp(); await next(1); await course('night'); await click('Carry on'); await seen('wooden chest'); await shot('10-chest'); await click('Try to open it'); await more('Raise dial 1', 2); await more('Lower dial 2', 4); await more('Raise dial 3', 2); await click('Try the lock'); await seen('2 of the dials');
    await p.locator('#panel button', { hasText: 'Notebook' }).click(); assert((await p.textContent('#notes')).includes('three times'), 'notebook'); await click('Close');
    await more('Raise dial 3', 1); await click('Try the lock'); await click('Carry on'); await seen('wobbly writing'); await click('Take the ember'); await next(1); await camp(); await seen('Has anybody seen Wren'); await click('Next');
    for (const t of ['scout course', 'beacon went dark', 'Two mugs', 'An ember']) await p.locator('.cards button', { hasText: t }).click();
    await click('Check my story'); await seen('fine storyteller'); await click('Carry on'); await click("Somebody we haven't met"); await seen('Camp Builder'); await click('Finish'); await p.waitForFunction(() => !game.busy);
    // The hard routes, played again from the map.
    await p.click('#bmap'); await click('Stopwatch'); await shot('11-map');
    for (const [i, id] of [[0, 'day'], [1, 'night']]) { await p.locator('.route').nth(i).locator('button').nth(1).click(); await course(id + '-hard'); await click('Carry on'); await p.waitForFunction(() => !game.busy); if (!i) await p.click('#bmap'); }
    await p.click('#bbuild'); await p.evaluate(() => { for (let i = 0; i < 200; i++) game.tick(1 / 30); }); const at = await p.evaluate(() => { const w = game.world, v = w.focus.clone().set(24, 0, 8).project(w.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; });
    await p.mouse.click(at.x, at.y); await p.mouse.click(at.x, at.y - 20); assert(await p.evaluate(() => game.state.placed.length) === 2, 'blocks placed'); await click('Done');
    await p.click('#bmenu'); await click('Music: on'); assert(await p.evaluate(() => !game.state.music), 'music off'); await click('For grown-ups'); await shot('12-grownups');
  }
  assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'no sideways scroll'); assert(!errors.length, errors.join('\n'));
  console.log('Passed', portrait ? '(portrait)' : '(landscape)', part || 'whole chapter'); await b.close(); server.close();
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });

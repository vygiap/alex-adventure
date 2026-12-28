// Plays Chapter 9 in a browser at iPad size: node tests/castle.cjs [hard] [wrong] [portrait] [chests] [shots folder/]
// Plain: every puzzle right at once. wrong: a mistake at each puzzle first, and being caught by Sir Clank. chests: opens the hidden chest in the eight older chapters instead.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), has = k => args.includes(k), hard = has('hard'), wrong = has('wrong'), portrait = has('portrait'), shots = args.find(a => a.includes('/'));
const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
const SAVE = { v: 3, hero: { name: 'Ziggy', shirt: 0x3f7fc4, hat: 0x1c5a4e, skin: 0xe0ac7e, hair: 0x1f1a17 }, done: true, caves: true, fire: true, marsh: true, snow: true, sky: true, sea: true, desert: true, blocks: 200, gear: ['torch', 'rope'], trophies: ['giant', 'octo', 'worm'] };
let p;
(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), errors = [];
  p = await b.newPage({ viewport: portrait ? { width: 820, height: 1180 } : { width: 1180, height: 820 }, hasTouch: true }); p.setDefaultTimeout(9000);
  p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  // The drawing loop is held back, and time is stepped by hand.
  await p.addInitScript(s => { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => f.name === 'loop' ? 0 : raf(f); if (!localStorage.getItem('ember-trail-1')) localStorage.setItem('ember-trail-1', s); }, JSON.stringify(has('chests') ? { ...SAVE, castle: true, trophies: [...SAVE.trophies, 'castle'], badges: ['cave', 'fire', 'marsh', 'snow', 'sky', 'sea', 'desert', 'castle'] } : SAVE));
  const open = async () => { await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction(() => window.game); await p.evaluate(() => { game.paused = true; }); await p.click('text=Keep playing'); await p.waitForTimeout(300); };
  const run = n => p.evaluate(n => { for (let i = 0; i < n; i++) game.tick(1 / 60); }, n);
  const shot = async n => { if (!shots) return; await p.evaluate(() => game.render()); await p.screenshot({ path: `${shots}castle-${n}.png` }); };
  // Clicks through every panel, with the right answers, until the game goes on or a number has to be typed.
  const settle = async () => {
    for (let i = 0; i < 150; i++) {
      const s = await p.evaluate(() => {
        const panel = document.querySelector('#panel'), quiz = document.querySelector('.answers'); if (panel.hidden && !game.busy && !game.fading) return 'free'; if (!panel.hidden && document.querySelector('.sum')) return 'sum';
        if (quiz && !quiz.inert) [...quiz.children].find(b => b.textContent === game.quiz.right)?.click(); else if (!quiz || !quiz.inert) [...panel.querySelectorAll('button.main')].find(b => !b.disabled)?.click(); else [...panel.querySelectorAll('button.main')].find(b => !b.disabled)?.click(); return '';
      });
      if (s) return; await p.waitForTimeout(110); await run(2);
    } throw new Error('a panel that never closes: ' + await p.evaluate(() => document.querySelector('#panel').innerText));
  };
  const visit = () => p.evaluate(() => game.castle.run), goal = () => p.evaluate(() => document.querySelector('#goaltext').textContent);
  const at = async (id, dx = 0, dz = .5) => { await p.evaluate(([id, dx, dz]) => { const t = game.castle.things.find(t => t.id === id && !t.gone); if (!t) throw new Error('nothing here called ' + id); game.player.put(t.x + dx, 0, t.z + dz); }, [id, dx, dz]); await run(6); const n = await p.evaluate(() => game.castle.near?.id); assert(n === id, `near ${n}, not ${id}`); };
  const act = async () => { await p.evaluate(() => document.querySelector('#act').click()); await p.waitForTimeout(60); };
  const pick = name => p.click(`#bag button[aria-label="${name}"]`), held = () => p.evaluate(() => !!document.querySelector('#bag .on')), hold = async name => { if (!await held()) await pick(name); };
  const type = async n => { await p.waitForTimeout(100); for (const d of String(n)) await p.keyboard.press(d); await p.click('.sum .main'); await p.waitForTimeout(80); };
  const slip = async n => { if (!wrong) return; await type(n); await p.waitForTimeout(3300); };
  const travel = async room => { await settle(); await p.click('#bmap'); await p.waitForTimeout(80); await p.click(`.rooms button:has-text("${room}")`); const to = { 'Great Hall': 'hall' }[room] || room.toLowerCase(); await p.waitForFunction(to => game.castle.id === to && !game.fading, to); await settle(); await run(10); };
  const through = async (x, z) => { const from = await p.evaluate(([x, z]) => { game.player.put(game.castle.X + x, 0, z); return game.castle.id; }, [x, z]); for (let i = 0; i < 40 && await p.evaluate(f => game.castle.id === f, from); i++) { await run(2); await p.waitForTimeout(60); } await settle(); await run(20); };
  const room = async id => assert(await p.evaluate(() => game.castle.id) === id, 'should be in the ' + id);
  // Sir Clank walks in. Hide until he is gone.
  const hide = async () => { const was = (await visit()).found; await run(330); assert(await p.evaluate(() => !!game.castle.visit), 'Sir Clank comes'); await settle(); await at('hide'); await act(); await run(1920); assert(await p.evaluate(was => !game.castle.visit && game.castle.run.found === was, was), 'hiding works'); };

  const chests = async () => {
    const all = [null, 'caves', 'fire', 'marsh', 'snow', 'sky', 'sea', 'desert'];
    for (const [n, k] of all.entries()) {
      if (k) await p.evaluate(k => { game[k](false); }, k); else { await p.click('#bmap'); await p.click('text=Walk the whole trail'); }
      await p.waitForFunction(k => game.trail && !game.fading && (game.trail.caves === k || !k || k === 'caves'), k); await p.waitForTimeout(100); await settle();
      const spot = await p.evaluate(() => { const t = game.trail, h = t.hidden; if (!h) return null; let i = 0; t.cps.forEach((c, k) => { if (!c.lane && c.f < h.f) i = k; }); t.start(game.player, i); game.player.put(h.x - 2, h.top + .1, -h.f + 2.4); for (let i = 0; i < 20; i++) game.tick(1 / 60); return h.f; });
      assert(spot, `a chest in chapter ${n + 1}`); await shot('chest' + (n + 1)); await p.evaluate(() => { const h = game.trail.hidden; game.player.put(h.x - .9, h.top + .05, -h.f); game.tick(1 / 60); }); await p.waitForTimeout(200);
      for (let i = 0; i < 40 && await p.evaluate(() => game.busy); i++) { await p.evaluate(() => { const q = document.querySelector('.answers'); if (q && !q.inert) [...q.children].find(b => b.textContent === game.quiz.right)?.click(); else [...document.querySelectorAll('#panel button.main')].find(b => !b.disabled)?.click(); }); await p.waitForTimeout(110); }
      const got = await p.evaluate(() => game.state.chests.length); assert(got === n + 1, `chests after chapter ${n + 1}: ${got}`);
    }
    assert(await p.evaluate(() => game.state.badges.includes('chests')), 'the badge for all eight chests');
  };

  // Walks around Sir Clank with real steps, and he follows his own shine.
  const lead = async i => {
    await p.evaluate(() => game.player.put(game.castle.X, 0, -1.95)); await run(2); await hold('the shiny shield'); await run(20);
    const way = [[[-1, -1.95], [-2, -2.4], [-5.4, -2.5], [-6.9, -1.2]], [[4, -2.6], [5.6, -.6], [5.7, 1], [5.6, 2.4]], [[4, -2.6], [5.6, -.6], [5.7, 2], [4, 3.6], [2, 3.6]]][i];
    await p.evaluate(way => { const c = game.castle, q = game.player; for (const [x, z] of way) for (let i = 0; i < 900; i++) { const dx = c.X + x - q.x, dz = z - q.z, d = Math.hypot(dx, dz); if (d < .15) break; const far = Math.hypot(c.duel.k.x + c.X - q.x, c.duel.k.z - q.z) > 4.4; if (!far) q.put(q.x + dx / d * .04, 0, q.z + dz / d * .04); game.tick(1 / 60); if (!c.duel) return; } }, way); await run(120);
    assert(await p.evaluate(() => game.castle.duel.rug) === i, 'he follows the shield to rug ' + i);
  };

  const castle = async () => {
    await p.evaluate(h => { game.enterCastle(h); }, hard); await settle(); await run(30); await shot('hall');
    await at('note'); await act(); await settle(); await at('jug', -1.3, -.2); await act();
    await travel('Kitchen'); await shot('kitchen'); await at('pot', 0, 1.1); await pick('the empty jug'); await act(); await slip(1); await type((await visit()).cups * 2); await settle();
    if (wrong) for (const k of ['oven', 'window', 'sink']) { if (k === (await visit()).bucket) continue; await at('ice-' + k, 0, 1.1); await act(); await p.waitForTimeout(100); await settle(); await at('pot', 0, 1.1); if (!await held()) await p.click('#bag button'); await act(); await settle(); }
    await at('ice-' + (await visit()).bucket, 0, 1.1); await act(); await p.waitForTimeout(3300); await settle();
    await travel('Great Hall'); await at('library', -.5, 0); await pick('the bronze key'); await act(); await p.waitForTimeout(800); await settle(); await through(8.4, -2); await room('library'); await shot('library');
    await at('diary', 0, 1); await act(); await p.waitForTimeout(100); await settle(); if (wrong) for (const k of [1, 2]) { await at('book-' + k, 0, .3); await act(); await p.waitForTimeout(100); await settle(); }
    await at('book-0', 0, .3); await act(); await p.waitForTimeout(1000); await settle(); await run(30); await at('magnet', 0, .8); await act(); await through(4, -5.4); await room('cellar'); await shot('cellar');
    await at('barrels'); await act(); await p.waitForTimeout(100); await settle(); const n = await p.evaluate(() => { const [a, o, b] = game.castle.run.barrel; return a + o - Math.sign(o) * b; });
    if (wrong) for (const k of [0, 1, 2, 3].filter(k => k !== n).slice(0, 2)) { await at('barrel-' + k, 0, .3); await act(); await p.waitForTimeout(100); await settle(); }
    await at('barrel-' + n, 0, .3); await act(); await hide(); await at('pump', 0, .9); await act(); await slip(99); await type((await visit()).pump.n); await p.waitForTimeout(1100); await settle();
    await pick('the magnet'); await pick('the string'); await at('drain', 0, 1.2); await act(); await run(5); await settle(); await hide(); await through(8.4, 0); await room('armoury'); await shot('armoury');
    await at('chest', 0, .5); await act(); await slip(3); { const q = (await visit()).shields; await type(q.rows * q.wide + q.more); } await settle();
    // Standing still in the open: he finds the player, and nothing is lost.
    if (wrong) { const had = (await visit()).got.length; await run(330); await settle(); await run(900); await p.waitForTimeout(300); await settle(); const v = await visit(); assert(v.found > 0 && v.got.length >= had, 'caught, and nothing lost'); await travel('Armoury'); } else await hide();
    await at('glove', 0, .6); await pick('the oil'); await act(); await travel('Great Hall'); await at('gate', 0, .4); await pick('the iron handle'); await act(); await p.waitForTimeout(800); await settle(); await through(4.8, -5.9); await room('tower'); await shot('tower');
    await at('letters'); await act(); await settle(); await at('clock', 0, .3); await act(); await slip(99); await type(((await visit()).mins + (hard ? 10 : 0)) / 5); await p.waitForTimeout(1500); await settle(); await run(10); await hide();
    const star = (await visit()).star; for (const k of wrong ? [...[0, 1, 2].filter(k => k !== star), star] : [star]) { await at('star-' + k, 0, .2); await hold('the shiny shield'); await run(3); await act(); await p.waitForTimeout(1500); await settle(); }
    await travel('Great Hall'); await at('front'); await pick('the gold key'); await act(); await p.waitForTimeout(2100); await settle(); await run(5); await shot('duel');
    // Closing the game in the middle keeps everything, and he stands at the front door again.
    const was = await visit(); await open(); await p.waitForFunction(() => game.castle && !game.fading); await settle(); await run(5); assert(JSON.stringify((await visit()).bag) === JSON.stringify(was.bag) && await p.evaluate(() => !!game.castle.duel), 'the bag and the duel are kept');
    if (wrong) { await lead(((await visit()).rug + 1) % 3); await act(); await p.waitForTimeout(3300); await settle(); await run(5); }
    await lead((await visit()).rug); await act(); await p.waitForTimeout(900); await settle(); await run(5); await shot('slip');
    if (wrong) { await at('pour-1', 0, -.9); if (!await held()) await p.click('#bag button'); await act(); await p.waitForTimeout(3300); await settle(); }
    await at('pour-0', 0, -1); if (!await held()) await p.click('#bag button'); await act(); await run(250); await p.waitForTimeout(1800); await settle(); await run(5);
    await at('wheel'); await pick('the iron handle'); await act(); await type((await visit()).turns.n); await settle(); await run(200); await shot('ring');
    if (wrong) { await act(); await run(1200); await p.waitForTimeout(3300); await settle(); await at('wheel-turn'); await act(); }
    for (let i = 0; i < 900; i++) if (await p.evaluate(() => { for (let i = 0; i < 6; i++) game.tick(1 / 60); const k = game.castle.duel.k; return Math.hypot(k.x - 1.6, k.z + 3); }) < 1) break;
    await act(); await run(140); await p.waitForTimeout(900); await settle(); await p.waitForTimeout(800); await settle(); await run(5); await at('clank', 0, 1.4); await pick('the oil'); await act(); await p.waitForTimeout(700);
    for (let i = 0; i < 60 && !await p.evaluate(() => document.querySelector('#panel').textContent.includes('You escaped')); i++) { await p.evaluate(() => document.querySelector('#panel button.main')?.click()); await p.waitForTimeout(150); }
    await shot('escaped'); await p.click('text=Ride home'); await p.waitForTimeout(800); await settle(); await run(20);
    // Reopen on the ride too.
    await open(); await p.waitForFunction(() => game.trail?.caves === 'castle' && !game.fading); await settle();
    await p.evaluate(() => { const t = game.trail, c = t.carts[0]; game.player.put(c.wx, c.T, -c.f0); });
    const over = await p.evaluate(() => { const t = game.trail, c = t.carts[0]; for (let i = 0; i < 20000 && !c.done; i++) { const b = c.u < 0 ? null : c.bars.find(b => !b.past); if (b?.jump) { if (b.f - c.f < 3.2 && !c.y) game.player.jump(); } else if (b) { const d = (b.lanes.indexOf(true) - 1) * 2 - c.x; t.stick = () => ({ x: Math.sign(d) * Math.min(1, Math.abs(d) * 2), y: 0 }); } game.tick(1 / 60); } return c.done; });
    assert(over, 'the ride ends'); await shot('ride'); await p.evaluate(() => { const t = game.trail; game.player.put(t.X, t.top + .5, -t.end - 1.5); }); await run(60); await p.waitForTimeout(3300); await settle(); await run(20); await shot('camp');
    const s = await p.evaluate(() => game.state); assert(s.castle && !s.escape && s.trophies.includes('castle') && s.badges.includes('castle'), 'home with the castle key and the badge');
  };

  await open(); await (has('chests') ? chests() : castle()); assert(!errors.length, errors.join('\n')); console.log('Passed castle', args.filter(a => !a.includes('/')).join(' ')); await b.close(); server.close();
})().catch(async e => { console.error(e.stack.slice(0, 900)); if (shots) await p?.screenshot({ path: `${shots}castle-fail.png` }).catch(() => 0); process.exit(1); });

// Plays the whole chapter in a browser at iPad size: node tests/play.cjs [portrait] [shots folder]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), portrait = process.argv.includes('portrait'), shots = process.argv.slice(2).find(a => a !== 'portrait');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: portrait ? { width: 820, height: 1180 } : { width: 1180, height: 820 }, hasTouch: true });
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  p.setDefaultTimeout(8000);
  const url = `http://localhost:${server.address().port}/`;
  // Drawing is paused so the test runs fast without a graphics card; time is stepped by hand.
  const boot = async () => { await p.goto(url); await p.waitForFunction(() => window.game); await p.evaluate(() => { game.paused = true; }); };
  const tick = (n = 100) => p.evaluate(n => { for (let i = 0; i < n; i++) game.tick(.05); }, n);
  const shot = async name => { if (!shots) return; await p.waitForTimeout(60); await tick(60); await p.evaluate(() => game.render()); await p.screenshot({ path: `${shots}/${name}.png` }); };
  const click = t => p.locator('button:visible', { hasText: t }).first().click();
  const seen = t => p.locator('#panel', { hasText: t }).waitFor();
  const step = () => p.evaluate(() => game.state.step);
  const go = async () => { await p.click('#goal'); await tick(240); };
  const more = async (label, n) => { for (let i = 0; i < n; i++) await p.click(`[aria-label="${label}"]`); };

  await boot(); await shot('01-title');
  await click('Make your scout'); await p.fill('#heroname', 'Ziggy'); await click('Ready');
  await seen('Ziggy could see'); await shot('02-arrive'); await p.click('.w.def'); assert(await p.isVisible('#word'), 'word help');
  await click('Next'); await seen('wombat'); await click("Let's go");
  await go(); await seen('Wren'); await click('Next'); await seen('gum tree'); await click('Find the spot'); await p.waitForFunction(() => !game.busy); await shot('03-flags');
  // Wrong flag first, then the right one, by tapping the 3D view.
  const flag = async id => { await tick(80); const s = await p.evaluate(i => game.world.screen(i), id); if (s.in) await p.mouse.click(s.x, s.y); else await p.evaluate(i => game.world.walk(game.world.where(i)), id); await tick(260); if (!s.in) { await tick(60); const t = await p.evaluate(i => game.world.screen(i), id); await p.mouse.click(t.x, t.y); await tick(200); } };
  await flag('red'); assert(await step() === 2 && !(await p.evaluate(() => game.busy)), 'red flag must not work');
  await flag('yellow'); await seen('Pegs for the tents');
  await more('More Bundles', 2); await click('Hand out pegs'); await seen('flopped'); await shot('04-pegs-wrong');
  for (const h of ['Hint', 'Another hint', 'Another hint']) await click(h);
  await more('More Bundles', 1); await click('Hand out pegs'); await seen('All 7 tents are standing'); await click('Carry on'); await p.waitForFunction(() => !game.busy);
  await go(); await seen('Forty scouts'); await click('I can help'); await more('More Benches', 8); await click('Call the scouts'); await seen('Eight benches'); await shot('05-benches'); await click('Carry on'); await p.waitForFunction(() => !game.busy);
  await go(); await seen('Twenty-four logs'); await click('I can help'); await more('More Rows high', 3); await more('More Logs in a row', 5); await click('Test the stack'); await seen('makes 24'); await shot('06-logs'); await click('Carry on'); await p.waitForFunction(() => !game.busy);
  await shot('07-camp');
  await go(); await seen('light went out'); await shot('08-dark'); await click('Next'); await click('Run to the hut'); await p.waitForFunction(() => !game.busy);
  // Reload in the middle: progress must come back.
  await boot(); await click('Keep playing'); assert(await step() === 6, 'progress saved');
  await go(); await seen('kettle was still warm'); await shot('09-hut'); await click('Look for clues'); await p.click('.choices button:nth-child(3)'); await p.click('.choices button:nth-child(2)');
  await seen('Prove it'); await p.locator('.s', { hasText: 'One was full' }).click(); await p.locator('.s', { hasText: 'Two mugs' }).click(); await p.locator('.s', { hasText: 'Beside it' }).click(); await seen('Case proved'); await shot('10-proof');
  await click('Carry on'); await click('Somebody small'); await p.waitForFunction(() => !game.busy); await shot('11-dust');
  await go(); await seen('stepping stones'); await click('Start hopping');
  let miss = true, n = 0;
  while (!(await p.locator('button', { hasText: 'Step onto the bank' }).count())) {
    assert(n++ < 20, 'creek ends'); const t = +(await p.textContent('.ask')).match(/the (\d) times/)[1], st = p.locator('.stones button');
    const nums = (await st.allTextContents()).map(Number); assert(nums.filter(x => x % t === 0).length === 1, 'one right stone');
    if (miss) { miss = false; await st.nth(nums.findIndex(x => x % t)).click(); await seen('Splash'); await shot('12-creek'); }
    await st.nth(nums.findIndex(x => x % t === 0)).click();
  }
  assert(n === 9, 'a missed fact comes back'); await click('Step onto the bank'); await p.waitForFunction(() => !game.busy);
  await go(); await shot('13-glade'); await seen('wooden chest'); await click('Try to open it'); await more('Raise dial 1', 4); await more('Lower dial 2', 3); await more('Raise dial 3', 1); await click('Try the lock'); await seen('2 of the dials'); await shot('14-lock');
  await p.locator('#panel button', { hasText: 'Notebook' }).click(); assert((await p.textContent('#notes')).includes('Two mugs'), 'notebook'); await shot('15-notebook'); await click('Close');
  await more('Raise dial 3', 1); await click('Try the lock'); await click('Carry on'); await seen('wobbly writing'); await click('Take the ember'); await p.waitForFunction(() => !game.busy);
  await go(); await seen('Has anybody seen Wren'); await click('Next');
  for (const t of ['Seven tents', 'beacon went dark', 'Two mugs', 'An ember']) await p.locator('.cards button', { hasText: t }).click();
  await click('Check my story'); await seen('fine storyteller'); await click('Carry on'); await click("Somebody we haven't met"); await seen('Camp Builder'); await shot('16-badge');
  await click('Go and build'); await p.waitForSelector('#buildbar:not([hidden])'); await tick(120);
  const at = await p.evaluate(() => { game.world.SP = 1; const w = game.world, v = w.focus.clone().set(24, 0, 8).project(w.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; });
  for (let i = 0; i < 4; i++) { await p.click(`#palette button:nth-child(${[1, 4, 7, 8][i]})`); await p.mouse.click(at.x, at.y - i * 34); }
  assert(await p.evaluate(() => game.state.placed.length) === 4, 'blocks placed'); await shot('17-build');
  await click('Take away'); await p.mouse.click(at.x, at.y); assert(await p.evaluate(() => game.state.placed.length) === 3, 'block removed');
  await click('Done'); await p.click('#bhome'); await click('For grown-ups'); await shot('18-grownups');
  assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'no sideways scroll'); assert(!errors.length, errors.join('\n'));
  console.log('Chapter 1 played from start to finish', portrait ? '(portrait)' : '(landscape)'); await b.close(); server.close();
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });

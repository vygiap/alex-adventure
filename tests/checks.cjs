// Checks things that the two robots can miss: node tests/checks.cjs [shots folder/]
// holes: nobody can walk off a path where it looks solid. clue: after a wrong star the clue comes back, also in a play that was saved before. sharp: the picture gets less sharp only when that makes the game faster.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }, shots = process.argv.slice(2).find(a => a.includes('/'));
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

// A play in the castle, with only the cage left, after two wrong stars and three hints.
const ESCAPE = { on: true, room: 'tower', hard: true, bag: ['shield'], jug: 'empty', done: { note: true, library: true, diary: true, passage: true, string: true, pump: true, magnet: true, fish: true, chest: true, shield: true, gate: true, letters: true, clock: true }, seen: ['intro', 'hall', 'kitchen', 'library', 'cellar', 'armoury', 'tower', 'castle-moon', 'moon'], got: [], tries: { moon: 2 }, hints: { moon: 3 }, known: ['hall', 'kitchen', 'library', 'cellar', 'armoury', 'tower'], bucket: 'small', cups: 5, book: 0, barrel: [3, 4, 2], pump: { n: 4 }, shields: { rows: 4, wide: 5, more: 2 }, mins: 25, turns: { each: 3, n: 4 }, rug: 0, rugSay: 0, star: 1, starSay: 0, stage: 0, slips: 0, found: 0, secs: 900 };
const SAVE = { v: 3, hero: { name: 'Ziggy', shirt: 0x3f7fc4, hat: 0x1c5a4e, skin: 0xe0ac7e, hair: 0x1f1a17 }, done: true, caves: true, fire: true, marsh: true, snow: true, sky: true, sea: true, desert: true, blocks: 200, gear: ['torch', 'rope'], trophies: ['giant', 'octo', 'worm'] };

const holes = p => p.evaluate(async () => {
  const { Trail } = await import('./js/trail.js'), bad = [];
  for (const [day, caves] of [[], [null, true], [null, 'fire'], [null, 'marsh'], [null, 'snow'], [null, 'sky'], [null, 'sea'], [null, 'desert'], [null, 'castle'], ['2027-01-01'], ['2027-01-02'], ['2027-01-03']]) for (const hard of [false, true]) {
    const T = new Trail(game.world, hard, day, caves), under = (x, f) => T.near(-f).filter(b => x + .28 > b.x0 && x - .28 < b.x1 && -f + .05 > b.z0 && -f - .05 < b.z1);
    // From solid floor, one step on or back must be floor, a wall, or a drop that is there on purpose.
    for (const [f, rows] of T.rows) for (const r of rows) if (!r.gap && !r.sand) for (const n of [f - 1, f + 1]) {
      const next = T.rows.get(n); if (!next) continue;
      for (let x = r.cx - r.hw + .3; x <= r.cx + r.hw - .3; x += .1) if (!next.some(q => (q.gap || q.sand) && Math.abs(x - q.cx) < 7) && !under(400 + x, f + .5).some(b => b.y1 > r.top + .6 && b.y0 < r.top + 1.5) && !under(400 + x, n + .5).length) { bad.push(`${day || caves || 'main'}${hard ? ' hard' : ''} ${r.lane || ''} ${f} to ${n}`); break; }
    }
    T.remove();
  }
  return bad;
});

// A pretend iPad: the time that a frame takes depends on how sharp the picture is.
const sharp = p => p.evaluate(() => {
  const w = game.world, play = (cost, n = 3000) => { for (let i = 0; i < n; i++) w.tune(cost(w.sharp)); return w.sharp; }, fresh = () => { w.quality = undefined; w.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); }, out = {};
  out.fast = play(() => 16.7); fresh();
  out.cap = play(() => 33.4); fresh();
  out.slow = play(s => Math.max(16.7, 30 * s * s)); w.retune(); out.again = play(s => Math.max(16.7, 30 * s * s)); fresh();
  out.verySlow = play(s => 60 * s * s); for (let i = 0; i < 6; i++) { w.retune(); play(() => 16.7, 60); } out.better = w.sharp; fresh();
  return out;
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), errors = [];
  const open = async (save, size) => {
    const p = await b.newPage({ viewport: size, hasTouch: true, deviceScaleFactor: shots ? 2 : 1 }); p.setDefaultTimeout(9000); p.on('pageerror', e => errors.push(e.stack));
    await p.addInitScript(s => { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => f.name === 'loop' ? 0 : raf(f); if (!localStorage.getItem('ember-trail-1')) localStorage.setItem('ember-trail-1', s); }, JSON.stringify(save));
    await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction(() => window.game); await p.evaluate(() => { game.paused = true; }); return p;
  };
  const clue = async (name, size) => {
    const p = await open({ ...SAVE, escape: ESCAPE }, size), run = n => p.evaluate(n => { for (let i = 0; i < n; i++) game.tick(1 / 60); }, n), pin = () => p.evaluate(() => document.querySelector('#pins').hidden ? '' : document.querySelector('#pins').textContent);
    const shot = async n => { if (!shots) return; await p.evaluate(() => game.render()); await p.screenshot({ path: `${shots}${n}-${name}.png` }); };
    await p.click('text=Keep playing'); await p.waitForTimeout(300); await p.evaluate(() => { if (!game.castle) game.enterCastle(true); }); await p.waitForFunction(() => game.castle?.id === 'tower' && !game.fading && !game.busy); await run(20);
    const text = await pin(); assert(text.length > 20, 'the clue is on the screen in a saved play'); await shot('clue');
    const free = async when => { const over = await p.evaluate(() => { const a = document.querySelector('#pins').getBoundingClientRect(); return [...document.querySelectorAll('#bag, #act, #jump, #goal, #tally, #castletools button, #hud nav button, #act small, #toast, #big, #base, #jump')].filter(e => { const c = e.getBoundingClientRect(); return c.width && getComputedStyle(e).visibility !== 'hidden' && c.left < a.right && c.right > a.left && c.top < a.bottom && c.bottom > a.top; }).map(e => e.id || e.tagName); }); assert(!over.length, `${when}: the clue covers ${over}`); }; await free('at first');
    const star = async i => { await p.evaluate(i => { const t = game.castle.things.find(t => t.id === 'star-' + i); game.player.put(t.x, 0, t.z + .2); }, i); await run(6); if (!await p.evaluate(() => document.querySelector('#bag .on'))) await p.click('#bag button'); await run(3); await free('at a star'); await p.evaluate(() => document.querySelector('#act').click()); };
    await star(0); await p.waitForFunction(() => /Try again/.test(document.querySelector('#panel').innerText) && !document.querySelector('#panel').hidden); assert((await p.innerText('#panel')).includes(text), 'the note says the same as the clue'); await shot('note');
    await p.click('#panel button.main'); await p.waitForTimeout(200); assert(await pin() === text && !await p.evaluate(() => game.busy), 'the clue stays after the note');
    await star(1); await p.waitForFunction(() => game.castle.run.done.moon && !game.busy); await run(5); assert(!await pin(), 'the clue goes when the cage is open'); await p.close();
  };
  const plain = open(SAVE, { width: 600, height: 400 }), look = plain.then(async p => {
    const h = await holes(p); assert(!h.length, `holes in the path: ${h.slice(0, 8).join(', ')}`);
    const s = await sharp(p); assert(s.fast === 1 && s.cap === 1 && s.slow < 1 && s.slow === s.again && s.verySlow === .6 && s.better === 1, 'sharpness ' + JSON.stringify(s));
  });
  await Promise.all([look, clue('landscape', { width: 1180, height: 820 }), clue('portrait', { width: 820, height: 1180 })]);
  assert(!errors.length, errors.join('\n')); console.log('Passed holes, clue, sharp'); await b.close(); server.close();
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });

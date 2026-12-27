// Plays the whole chapter in a browser at iPad size: node tests/play.cjs [a|b|c|d|e|f|g|h|i|j|k|l|m|n|log] [portrait] [shots folder/]
// A small robot runs and jumps with the same controls a player has. Between them, a, b and c walk all seven routes. d plays a week of Daily Trails, e and f go through the Crystal Caves, g and h through the Fire Fields, k and l through the Misty Marsh, m and n up the Snowy Mountain. i tries to get past sums and signs by guessing. j does awkward things: pausing on a ride, turning back, skipping chapters and closing the game half way. A number picks which week.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), portrait = args.includes('portrait'), shots = args.find(a => a.includes('/')), plan = args.find(a => /^([a-n]|log)$/.test(a)) || 'a';
const ROUTES = { a: ['stream', 'falls', 'cliff'], b: ['giants', 'tunnels', 'ravine'], c: ['giants', 'trees', 'cliff'], d: [], e: ['river'], f: ['mine'], g: ['ridge'], h: ['tube'], k: ['reeds'], l: ['boats'], m: ['windy'], n: ['icicle'], i: ['stream'], j: [], log: [] }[plan], week = +args.find(a => /^\d+$/.test(a)) || 0;
const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

// Runs inside the page: steer to each point on the route and jump when the ground ends or rises.
const robot = routes => {
  const T = 1 / 60, p = game.player, c = game.controls;
  const steer = (x, z) => { const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz) || 1, y = game.world.yaw, k = Math.min(1, l * 2.5) / l; c.stick.x = (dx * Math.cos(y) - dz * Math.sin(y)) * k; c.stick.y = (-dx * Math.sin(y) - dz * Math.cos(y)) * k; };
  const at = (x, z, lo, hi) => game.trail.near(z).some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 <= p.y + hi && b.y1 > p.y + lo);
  // Plays until a panel opens, the trail ends or time runs out. Returns what stopped it.
  window.bot = (limit = 25) => {
    const C = game.trail; if (!C) return 'over';
    C.list ??= C.ways.filter(w => !w.lane || routes.includes(w.lane)).sort((a, b) => a.f - b.f);
    // Knocks that cost a life are listed too, to see where the robot gets into trouble.
    if (!C.told) { C.told = true; const crash = C.crash; C.crash = (q, say) => { const hit = crash.call(C, q, say); if (hit) (window.falls ??= []).push(`${say} (${(-q.z).toFixed(0)})`); return hit; }; }
    const behind = () => { const h = C.hold || C.now; C.bot = C.list.findIndex(w => w.f > h.f + .3); C.stuck = 0; };
    if (C.bot === undefined) behind();
    for (let t = 0; t < limit; t += T) {
      if (game.frozen || C.over) { c.reset(); return C.over ? 'over' : 'panel'; }
      const w = C.list[C.bot]; if (!w) return 'no way on'; const x = w.wx, z = -w.f, d = Math.hypot(x - p.x, z - p.z);
      if (C.wet) { c.reset(); (window.falls ??= []).push(`${C.now.id} at ${(-p.z).toFixed(1)}`); while (C.wet && !game.frozen) game.tick(T); behind(); continue; }
      // In the mine cart: steer to the free lane and jump over logs.
      const k = C.carts.find(k => k.u >= 0); if (k) { const b = k.bars.find(b => !b.past), lane = b ? b.lanes.indexOf(true) : -1; c.stick.y = 0; c.stick.x = lane < 0 || Math.abs((lane - 1) * 2 - k.x) < .15 ? 0 : Math.sign((lane - 1) * 2 - k.x); if (b?.jump && b.f - k.f < k.v * .3) c.onJump(); game.tick(T); continue; }
      if (p.riding) { game.tick(T); continue; }
      // The Fire Fields. Plan h blows the whistle at the flyers, and plan g only dodges and hides.
      const fly = C.flyers?.find(o => o.here && -p.z > o.f0 && -p.z < o.f1 && /stalk|lock/.test(o.mode)); if (fly && routes.includes('tube')) { c.reset(); game.whistle(); continue; }
      const hot = [...C.moving.filter(m => m.bomb && m.live), ...(fly?.mode === 'lock' ? [fly] : [])].map(m => ({ dx: m.x - p.x, df: m.f + p.z })).find(m => Math.abs(m.dx) < 1.9 && m.df > -1.7 && m.df < 3.4);
      if (hot && p.ground) { const cx = C.rows.get(Math.floor(-p.z))[0]; if (hot.df < 1.8) steer(p.x - (hot.dx || .1) / Math.abs(hot.dx || .1) * (w.lane ? 1 : Math.abs(p.x - 400 - cx.cx) > 2.6 ? -1 : 1), p.z - (hot.df < 0 ? 2 : 0)); else if (C.now.chase) steer(p.x - (hot.dx || .1) / Math.abs(hot.dx || .1), p.z - 1.5); else c.reset(); game.tick(T); continue; }
      // The Snowy Mountain: step aside for giant snowballs, wait behind a wall for the wind, and dodge the yeti before standing on the yellow square.
      const big = C.moving.find(m => m.ball && (!m.lane || routes.includes(m.lane)) && m.f + p.z > -.5 && m.f + p.z < 7 && Math.abs(m.x - p.x) < 1.6); if (big && p.ground) { C.stuck = 0; const s = (big.x - C.rows.get(Math.floor(big.f))[0].cx - 400) > .5 ? -1 : 1; steer(big.x + s * 2.1, p.z - .4); game.tick(T); continue; }
      if (w.gust && d < .5 && p.ground && !(w.gust.left() > 2.3)) { C.stuck = 0; c.reset(); game.tick(T); continue; }
      if (w.yeti?.done) { C.bot++; C.stuck = 0; continue; }
      if (w.yeti && d < 12) { const y = w.yeti, live = y.shots.filter(o => o.live), roll = /aim|roll/.test(y.mode), room = (a, f) => Math.min(...live.map(o => Math.hypot(o.x - a, o.f - f)), roll ? Math.abs(a - y.lane) : 9); C.stuck = 0;
        if (room(p.x, -p.z) < 2) { const [a, f] = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, f]) => [p.x + a, f - p.z]).filter(([a, f]) => Math.abs(a - y.X) < 5.5 && f > y.f0 + .5 && f < y.f0 + 13).sort((a, b) => room(...b) - room(...a))[0]; steer(a, -f); } else if (d < .4 || /aim|roll/.test(y.mode)) c.reset(); else steer(x, z); game.tick(T); continue; }
      if (w.flame && d < .5 && w.flame.left < 1.1 || w.lift && d > 1.6 && p.ground && !(w.lift.k < .9) || w.lift && d < .7 && p.ground && w.lift.up < .98) { C.stuck = 0; c.reset(); game.tick(T); continue; }
      if (w.lift && d < .7 && w.lift.up >= .98) { C.bot++; C.stuck = 0; continue; }
      if (w.cart?.done || w.moth?.done || w.bounce && d < 1.5 && p.vy > 9) { C.bot++; C.stuck = 0; continue; }
      // The giant moth: step off the red strip, jump the rings, then stand on the glowing stone.
      if (w.moth && d < 12) { const m = w.moth, dive = m.mode === 'aim' || m.mode === 'swoop', side = m.lane > m.X ? -1 : 1, away = Math.hypot(p.x - m.X, -p.z - m.home[2] + 3) - m.go; C.stuck = 0; if (dive && Math.abs(p.x - m.lane) > 2.4) c.reset(); else steer(dive ? m.lane + side * 3 : x, z); if (m.mode === 'ring' && away > 0 && away < 1.6 && p.ground) c.onJump(); game.tick(T); continue; }
      // Fading crystals: wait for the next one to shine.
      if (w.blink && p.ground && d > 1.3 && !(w.blink.left() > (C.list[C.bot - 1]?.blink ? .8 : 1.7))) { c.reset(); game.tick(T); continue; }
      if (w.zip ? w.zip.u >= 1 : w.bag ? Math.abs(w.f + p.z) < .4 : d < .45 && p.ground && Math.abs(p.y - w.top) < .9) { if (w.bag) { const b = w.bag; if (!(Math.abs(b.x) > 1.1 && Math.sign(b.x) === Math.sign(b.v))) { c.reset(); game.tick(T); continue; } } C.bot++; C.stuck = 0; continue; }
      if (!w.raft && !w.row && -p.z > w.f + .8 && p.ground) { C.bot++; continue; }
      if ((C.stuck = (C.stuck || 0) + T) > 12) return `stuck at ${(-p.z).toFixed(1)}, ${(p.x - 400).toFixed(1)}, ${p.y.toFixed(1)} aiming ${w.f.toFixed(1)}, ${(x - 400).toFixed(1)}, ${w.top} after ${C.now.id}`;
      // Wait for wild animals to move aside.
const clash = a => { const df = a.f + p.z; if (df < .95 || df > 3) return false; for (let s = 0; s < .9; s += .05) { const px = p.x + (x - p.x) * Math.min(1, s * 5 / d); if (Math.abs(df - 5 * s) < .95 && Math.abs(a.home[0] + Math.sin((a.t + s) * a.rate) * 2.35 - px) < 1) return true; } return false; };
      if (p.ground && !w.row && C.animals.some(a => a.wild && (!a.lane || routes.includes(a.lane)) && clash(a))) { c.reset(); game.tick(T); continue; }
      steer(x, z); const ux = (x - p.x) / d, uz = (z - p.z) / d;
      if (p.ground && !p.crouch && !w.zip) {
        const gap = !at(p.x + ux * .3, p.z + uz * .3, -1.2, .6), wall = at(p.x + ux * .8, p.z + uz * .8, .55, 1.5) && !at(p.x + ux * .8, p.z + uz * .8, 1.8, 9), roll = C.moving.some(m => m.roll && routes.includes(m.lane) && m.f + p.z > .5 && m.f + p.z < 2.1);
        if (w.raft && gap && Math.abs(x - p.x) > .8) { c.reset(); game.tick(T); continue; }
        if (gap || wall || roll) c.onJump();
      }
      game.tick(T);
    } return 'time';
  };
};
let page;
(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: portrait ? { width: 820, height: 1180 } : { width: 1180, height: 820 }, hasTouch: true });
  page = p; const errors = []; p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.setDefaultTimeout(8000);
  const url = `http://localhost:${server.address().port}/`;
  // Drawing is paused so the test runs fast without a graphics card; time is stepped by hand.
  const boot = async () => { await p.goto(url); await p.waitForFunction(() => window.game, null, { timeout: 30000 }); await p.evaluate(() => { game.paused = true; }); await p.evaluate(robot, ROUTES); };
  const shot = async name => { if (!shots) return; await p.evaluate(() => { for (let i = 0; i < 30; i++) game.world.step(.03); game.render(); }); await p.screenshot({ path: `${shots}${plan}-${name}.png` }); };
  const click = t => p.locator('button:visible', { hasText: t }).first().click();
  const more = async (label, n) => { for (let i = 0; i < n; i++) await p.click(`[aria-label="${label}"]`); };
  const text = () => p.evaluate(() => document.querySelector('#panel').hidden ? '' : document.querySelector('#panel').innerText);
  const wrongs = new Set(), asked = new Set(), built = [];
  // Answer whatever is on the panel, making one mistake at each kind of puzzle first.
  const answer = async () => {
    const t = await text();
    if (t.includes('Out of lives')) throw new Error('the robot ran out of lives: ' + await p.evaluate(() => JSON.stringify(window.falls)));
    // Building: count too many, then too few, then build by hand. Later sites are counted exactly.
    if (await p.evaluate(() => document.querySelector('#panel').classList.contains('make'))) {
      const take = async n => { for (const c of String(n)) await p.locator('.keys button', { hasText: c }).click(); await p.locator('.sum .main').click(); }, empty = () => p.evaluate(() => game.site.empty().length), help = async () => { await p.locator('#panel button', { hasText: 'Moss' }).click(); };
      const need = await empty(), had = await p.evaluate(() => game.state.blocks), kind = await p.evaluate(() => game.site.plan.kind); assert(need === await p.evaluate(() => game.site.plan.need), 'the plan matches the empty spaces'); assert((await p.evaluate(() => -game.player.z)) < await p.evaluate(() => game.site.slots[0].f), 'waits at the edge');
      await p.evaluate(() => { for (let i = 0; i < 60; i++) game.tick(1 / 30); }); await shot(`build-${kind}`);
      if (!built.length) {
        await take(need + 1); await p.locator('.tip').waitFor(); assert(await empty() === need, 'too many is refused'); assert(await p.locator('.sum .main').isDisabled(), 'time to read the tip'); await take(need - 2); await p.locator('.tip', { hasText: `${need - 2} is` }).waitFor(); assert(await empty() === need, 'too few is refused'); await shot(`build-${kind}-tip`); await take(need); await p.locator('.colours').waitFor(); await p.evaluate(() => { for (let i = 0; i < 60; i++) game.tick(1 / 30); game.render(); });
        const at = await p.evaluate(() => game.site.empty().slice(0, 3).map(o => { const v = o.m.position.clone().project(game.world.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })); await p.mouse.move(...at[0]); await p.mouse.down(); await p.mouse.move(...at[1], { steps: 3 }); await p.mouse.move(...at[2], { steps: 3 }); const left = await empty(); assert(left <= need - 3, 'a finger places blocks'); await p.mouse.move(...(portrait ? [400, 1100] : [1000, 700])); await p.mouse.up(); await p.mouse.move(...at[2]); await p.waitForTimeout(200); assert(await empty() === left, 'letting go over the panel stops building');
      } else await take(need);
      await p.locator('.colours').waitFor(); await help(); await p.waitForFunction(() => !game.busy); const now = await p.evaluate(() => game.state.blocks);
      assert(built.length ? now > had : now === Math.max(0, had - need), `blocks after building: had ${had}, used ${need}, now ${now}`); built.push(kind); await shot(`built-${kind}`); return;
    }
    if (await p.evaluate(() => document.querySelector('#panel').classList.contains('quiz'))) {
      await p.evaluate(() => { if (game.quiz.back) window.sawBack = true; });
      const right = await p.evaluate(() => game.quiz.right), kind = t.split('\n')[0], b = p.locator('.answers button'), n = await b.evaluateAll((l, r) => l.findIndex(x => x.textContent === r), right); assert(n >= 0, 'right answer is on a button: ' + t);
      if (!wrongs.has(kind) && wrongs.size < 3) { wrongs.add(kind); await b.nth((n + 1) % 3).click(); await p.locator('.result.no').waitFor(); assert(await p.locator('.answers .right').count() === (/^Hut|^Wren|^What does she|^The old notebook|^The egg|^Nell|^Who has|^Dot|^Ida|^Tumble/.test(kind) ? 0 : 1), 'a gate shows the right answer, the story gives a hint'); assert(await p.locator('.result .main').isDisabled(), 'time to look'); await shot('wrong-' + wrongs.size); return p.locator('.result .main').click(); }
      if (await p.evaluate(() => document.querySelector('.answers').inert)) { await p.waitForFunction(() => !document.querySelector('.answers').inert); }
      if (!asked.has(kind)) { asked.add(kind); await shot('ask-' + kind.replace(/\W/g, '')); }
      await b.nth(n).click(); await p.locator('.result.yes').waitFor(); return p.locator('.result .main').click();
    }
    if (t.includes('Trail Finder')) { await shot('badge'); return click('Finish'); }
    if (/tower|bridge/i.test(t.split('\n')[0])) await shot('sign-' + t.split('\n')[0].replace(/\W/g, ''));
    const was = await p.evaluate(() => document.querySelector('#panel').innerText); await p.locator('#panel .main').last().click(); await p.waitForFunction(w => document.querySelector('#panel').hidden || document.querySelector('#panel').innerText !== w, was);
  };
  const walk = async limit => { for (let i = 0; i < 400; i++) { if (await text()) { await answer(); continue; } const s = await p.evaluate(() => ({ mode: !!game.trail, busy: game.busy, fading: game.fading, done: game.state.done && !game.state.run }));
      if (s.done && !s.mode && !s.busy) return; if (s.busy || s.fading) { await p.waitForTimeout(120); await p.evaluate(() => { for (let i = 0; i < 8; i++) game.tick(1 / 60); }); continue; }
      assert(!errors.length, errors[0]); const r = await p.evaluate(() => bot(4)); assert(['time', 'panel', 'over'].includes(r), r); const f = await p.evaluate(() => Math.round(-game.player.z)); if (shots && r === 'time') await shot(String(i).padStart(3, '0') + '-f' + f); if (limit && f > limit) return; } throw new Error('never got to camp'); };

  await boot();
  // Every kind of question, at every level, has three different answers.
  const odd = await p.evaluate(() => { for (const [t, n] of Object.entries({ table: 4, word: 4, divide: 4, double: 4, match: 4, shape: 4, money: 4, graph: 4, pattern: 4, read: 4 })) for (let l = 1; l <= n; l++) for (let i = 0; i < 400; i++) { const q = game.create(t, l); if (new Set(q.options.map(String)).size !== 3 || !q.ask || !q.why || /undefined|NaN|-\d/.test(JSON.stringify(q))) return `${t} ${l}: ${JSON.stringify(q)}`; } }); assert(!odd, 'question ' + odd);
  // Maths stays in his head: no answer over 100, and every times or divide has a 2, 3, 4, 5 or 10 in it. The same goes for the stones and the building.
  const big = await p.evaluate(async () => { const easy = n => n < 6 || n === 10, { partners } = await import('./js/chance.js');
    const hard = why => [...why.matchAll(/(\d+)(?: squares)? × \$?(\d+)/g)].some(([, a, b]) => !easy(+a) && !easy(+b)) || [...why.matchAll(/(\d+) ÷ (\d+) = \$?(\d+)/g)].some(([, , a, b]) => !easy(+a) && !easy(+b)) || why.match(/\d+/g).some(n => +n > 100);
    for (const t of ['table', 'word', 'divide', 'double', 'match', 'shape', 'money', 'graph', 'pattern']) for (let l = 1; l < 5; l++) for (let i = 0; i < 400; i++) { const q = game.create(t, l); if (hard(q.why)) return `${t} ${l}: ${JSON.stringify(q)}`; }
    for (const k in game.plans) for (let l = 1; l < 5; l++) for (let i = 0; i < 200; i++) { const q = game.plans[k](l); if (hard(q.why)) return `${k} ${l}: ${q.why}`; }
    for (let t = 2; t < 11; t++) for (let i = 0; i < 100; i++) { const l = partners(t, 5); if (l.length !== 5 || l.some(k => !k || !easy(t) && !easy(k))) return `stones ${t}: ${l}`; } }); assert(!big, 'too hard ' + big);
  // Every building plan needs the blocks that are missing from it, and can't be jumped over or answered with three digits.
  const bad = await p.evaluate(() => { for (const k in game.plans) for (let l = 1; l <= 4; l++) for (let i = 0; i < 300; i++) { const q = game.plans[k](l), all = k === 'steps' ? q.high * (q.high + 1) / 2 * q.w : k === 'wall' ? q.w * q.high : q.w * q.len; if (q.need !== all - q.left.length || q.need < 1 || q.need > 99 || q.w > (k === 'wall' ? 7 : 6) || q.len < 5 || !q.why.endsWith(`= ${q.need}`)) return `${k} ${l}: ${JSON.stringify(q)}`; } }); assert(!bad, 'plan ' + bad);
  // Plan i: a player who guesses, or jumps on before a wrong stone sinks, must not get any further.
  if (plan === 'i') {
    // A save from before the maths got easier: the old maths questions don't come back, and the missed reading ones do.
    await p.evaluate(() => localStorage.setItem('ember-trail-1', JSON.stringify({ v: 3, hero: { name: 'Ziggy' }, done: true, seen: ['chest'], skipped: [], learn: { v: 2, levels: { maths: 3 }, streaks: {}, bag: ['fraction', 'time'], again: [{ topic: 'time', ask: 'old', options: ['a', 'b', 'c'], why: 'x' }, { topic: 'read', ask: 'kept', options: ['a', 'b', 'c'], why: 'x' }] } }))); await boot();
    const kept = await p.evaluate(() => { const l = game.state.learn; return [l.v, l.levels.maths, l.bag.length, l.again.map(q => q.ask).join()].join(); }); assert(kept === '3,3,0,kept', 'old save ' + kept); await p.evaluate(() => localStorage.clear()); await boot();
    // The right number must not always be the smallest, the middle or the biggest, or he could guess it from its place.
    const tell = await p.evaluate(() => { for (const t of ['table', 'word', 'divide', 'double', 'shape', 'money', 'graph', 'pattern']) for (let l = 1; l < 5; l++) { const at = [0, 0, 0]; for (let i = 0; i < 900; i++) { const v = game.create(t, l).options.map(o => +String(o).replace(/:/, '.').replace(/[^\d.]/g, '')); at[v.filter(n => n < v[0]).length]++; } if (Math.max(...at) > 600) return `${t} ${l}: ${at}`; } }); assert(!tell, 'the place gives the answer away ' + tell);
    // A price can be tapped to hear it, like any other word.
    const said = await p.evaluate(async () => { const { words } = await import('./js/ui.js'), l = words('It costs $5.20.'); document.body.append(l[4]); l[4].click(); const t = document.querySelector('#word b').textContent; l[4].remove(); document.querySelector('#word').hidden = true; return t; }); assert(said === '$5.20', 'a price is read out: ' + said);
    const mix = await p.evaluate(() => { const l = {}; for (const at of [1, 2, 3, 4]) { game.state.learn.levels.maths = at; game.state.learn.turns = {}; l[at] = Array.from({ length: 100 }, () => game.draw('maths')).filter(n => n > 2).length; } game.state.learn.levels = {}; return l; }); assert(mix[1] === 0 && mix[2] === 30 && mix[3] === 30 && mix[4] === 30, 'three in ten stretch ' + JSON.stringify(mix));
    await p.evaluate(() => localStorage.setItem('ember-trail-1', JSON.stringify({ v: 3, hero: { name: 'Ziggy' }, done: true, blocks: 50, read: ['beacon'], seen: ['moved', 'start', 'dark', 'build', 'hut', 'chest'] }))); await boot(); await click('Keep playing'); await p.evaluate(() => game.day('2027-01-01')); await p.waitForFunction(() => game.trail && !game.fading);
    // One mistake at a gate means two more right answers, and the first of them doesn't open it.
    const open = () => p.evaluate(() => { const C = game.trail, i = C.cps.findIndex(c => c.goal.startsWith('Answer the q')); C.start(game.player, i); for (let n = 0; n < 200 && !game.frozen; n++) { game.controls.stick.y = 1; game.tick(1 / 60); } game.controls.reset(); });
    const tap = async ok => { const was = await p.evaluate(() => game.quiz.right), b = p.locator('.answers button'); await p.waitForFunction(() => !document.querySelector('.answers').inert); const n = await b.evaluateAll((l, r) => l.findIndex(x => x.textContent === r), was); await b.nth(ok ? n : (n + 1) % 3).click(); await p.locator(ok ? '.result.yes' : '.result.no').waitFor(); const label = await p.locator('.result .main').innerText(); await p.locator('.result .main').click(); return label; };
    await open(); assert(await tap(false) === 'Try another one', 'a mistake'); assert(await tap(true) === 'Next', 'one right answer is not enough'); assert(await tap(false) === 'Try another one', 'a second mistake'); assert(await tap(true) === 'Next', 'starts again'); assert(await tap(true) === 'Open the gate!', 'two in a row open the gate'); await p.waitForFunction(() => !game.busy);
    let tried = 0; for (const day of ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']) {
      await p.evaluate(d => game.day(d), day); await p.waitForFunction(d => game.trail?.day === d && !game.fading && !game.busy, day); if (await text()) await answer();
      const bad = await p.evaluate(() => {
        const C = game.trail, q = game.player, out = [], life = () => { game.state.run.lives = 3; C.safe = 0; C.wet = 0; C.hold = null; q.stun = 0; }, f0 = C.ways.filter(w => w.row);
        const run = n => { for (let i = 0; i < n; i++) { game.controls.stick.y = 1; if (q.ground) game.controls.onJump(); game.tick(1 / 60); if (C.wet) break; } game.controls.reset(); return C.wet > 0; };
        // Land on a wrong stone and keep jumping forward at once.
        if (f0.length) { const at = i => { const w = f0[i], c = C.cps.findLastIndex(c => c.f < f0[0].f); C.at = c; return w; };
          let w = at(0), c = w.row.cells.find(c => c.n !== w.row.right); life(); q.put((c.box.x0 + c.box.x1) / 2, w.top + .3, -w.f); if (!run(60) || w.row.done) out.push('jumped off a wrong stone'); for (let i = 0; i < 180; i++) game.tick(1 / 60);
          // Skip the first row and land on the right stone of the second.
          w = at(1); life(); q.put(w.wx, w.top + .3, -w.f); if (!run(60) || w.row.done) out.push('skipped a row'); for (let i = 0; i < 180; i++) game.tick(1 / 60);
          // The ropes stop a jump from the last row to the bank.
          life(); w = f0.at(-1); q.put(w.wx, w.top + 1.5, -w.f - 1); q.vz = -5; run(90); if (-q.z > w.f + 3.5) out.push('went past the ropes'); for (let i = 0; i < 180; i++) game.tick(1 / 60); }
        return { out, stones: f0.length > 0 };
      }); assert(!bad.out.length, day + ' ' + bad.out); tried += bad.stones; if (await text()) { await boot(); await click('Keep playing'); }
    }
    assert(tried > 1, 'number stones were tried'); // A wrong arch rolls the cart back to a new sum, however often it happens. Nobody can walk past the cart.
    for (const land of ['caves', 'fire', 'snow']) {
      await p.evaluate(f => { game.state.caves = true; game.state.seen.push('fire', 'birds', 'cave', 'note1', 'fnote1', 'fnote2', 'nest', 'erupt', 'snow', 'snote1'); game[f](false); }, land); await p.waitForFunction(f => game.trail?.caves === (f === 'caves' || f) && !game.fading, land);
      const r = await p.evaluate(() => { const C = game.trail, q = game.player, k = C.carts[0], out = []; C.at = C.cps.findLastIndex(c => c.f < k.f0); game.state.run.lives = 3; q.put(k.wx + (C.caves === 'fire' ? 0 : 2.4), k.T + .3, -k.f0 + .5); for (let i = 0; i < 60 && k.u < 0; i++) { game.controls.stick.y = 1; game.tick(1 / 60); } if (k.u < 0) return ['the ride did not start'];
        const b = k.bars.find(b => b.q); let sums = 0, slow = 0; for (let i = 0; i < 6000 && sums < 3; i++) { game.state.run.lives = 3; const n = k.bars.find(b => !b.past), lane = n === b ? b.lanes.indexOf(false) : n.lanes.indexOf(true); if (n.jump && n.f - k.f < k.v * .3) game.controls.onJump(); const d = lane < 0 ? 0 : (lane - 1) * 2 - k.x; game.controls.stick.x = Math.abs(d) < .15 ? 0 : Math.sign(d); const was = b.q; if (b.told && !b.past) slow += 1 / 60; game.tick(1 / 60); if (b.q !== was) { sums++; if (k.f > b.f - 30) out.push('did not roll back'); } if (k.f > b.f + 1) { out.push('got past a wrong answer'); break; } }
        game.controls.reset(); if (sums < 3) out.push('sums ' + sums); if (slow / 3 < 6) out.push('only ' + slow / 3 + ' seconds'); return out; }); assert(!r.length, `${land} ride: ${r}`);
    }
    // The clue puzzles: every set of notes fits one choice only, and a wrong choice never lets the player through. It brings new notes instead.
    const text4 = await p.evaluate(async () => { const { CLUES } = await import('./js/story.js'), out = []; for (const [k, l] of Object.entries(CLUES)) l.forEach((s, i) => { if (k === 'order') return; if (s.things.length !== 3 || s.things[0].why || !s.things[1].why || !s.things[2].why || new Set(s.things.map(({ why, ...o }) => JSON.stringify(o))).size !== 3) out.push(k + i); });
      // Every order puzzle fits exactly one of the six orders.
      const fits = { straight: (o, a, b) => o.indexOf(b) === o.indexOf(a) + 1, before: (o, a, b) => o.indexOf(a) < o.indexOf(b), finished: (o, a) => o[2] === a, middle: (o, a) => o[1] === a, start: (o, a) => o[0] === a }, all = [['x', 'y', 'z'], ['x', 'z', 'y'], ['y', 'x', 'z'], ['y', 'z', 'x'], ['z', 'x', 'y'], ['z', 'y', 'x']];
      const test = (n, o) => { let m; if (m = /on the (\w) straight after the (\w)/.exec(n)) return fits.straight(o, m[2], m[1]); if (m = /on the (\w) before the (\w)/.exec(n)) return fits.before(o, m[1], m[2]); if (m = /finished on the (\w)/.exec(n)) return fits.finished(o, m[1]); if (m = /The (\w) was in the middle/.exec(n)) return fits.middle(o, m[1]); if (m = /started on the (\w)/.exec(n)) return fits.start(o, m[1]); throw new Error(n); };
      CLUES.order.forEach((f, i) => { const notes = f('x', 'y', 'z'), left = all.filter(o => notes.every(n => test(n, o))); if (left.length !== 1 || left[0].join('') !== 'xyz' || notes.some(n => all.filter(o => test(n, o)).length < 2)) out.push('order' + i); }); return out; }); assert(!text4.length, 'clue sets ' + text4);
    await p.evaluate(() => { game.state.fire = true; game.state.seen.push('marsh', 'mnote1', 'mnote2', 'mnote3', 'dot', 'flood'); game.marsh(false); }); await p.waitForFunction(() => game.trail?.caves === 'marsh' && !game.fading);
    for (const kind of ['door', 'order', 'boat', 'door3', 'home']) for (let go = 0; go < 2; go++) {
      const cell = await p.evaluate(([kind, go]) => {
        const C = game.trail, q = game.player, i = C.cps.findIndex(c => c.all && c.clue.kind === kind), c = C.cps[i], k = c.clue; game.state.run.lives = 3; C.safe = 0; C.start(q, i); k.read = k.notes.length; C.wet = 0; for (let n = 0; n < 200; n++) game.tick(1 / 60);
        const w = C.ways.find(w => w.f > c.f && w.lane === c.lane && (w.row || w.f > c.f + 5)), X = c.wx, wrong = [0, 1, 2].filter(n => k.kind === 'order' ? w.row.cells[n].pic !== k.order[0] : n !== k.right)[go], x = X + (k.kind === 'order' ? [-2.5, 0, 2.5] : [-3.2, 0, 3.2])[wrong];
        window.was = { notes: k.notes, kind, i, end: C.cps.find((n, j) => j > i && (!n.lane || n.lane === c.lane)).f }; let far = 0; const start = k.kind === 'order' ? w.f : k.kind === 'boat' ? C.ways.find(w => w.f > c.f + 5 && w.lane === c.lane).f - 2 : w.f - 1; q.put(x, c.top + (k.kind === 'order' ? .3 : .1), -start);
        for (let n = 0; n < 240 && !game.frozen; n++) { game.controls.stick.y = 1; if (q.ground) game.controls.onJump(); game.tick(1 / 60); far = Math.max(far, -q.z); } game.controls.reset(); for (let n = 0; n < 300 && !game.frozen; n++) game.tick(1 / 60);
        return { done: k.done, far, end: window.was.end, frozen: game.frozen, lives: game.state.run.lives, back: Math.abs(-q.z - c.f) < 1.5 }; }, [kind, go]);
      assert(!cell.done && cell.far < cell.end - 3 && cell.frozen && cell.lives === (go ? 2 : 3) && cell.back, `guessing at ${kind} ${JSON.stringify(cell)}`); assert(/not the right one/.test(await text()), 'says why'); if (!go) await shot('miss-' + kind); await p.waitForTimeout(500); await click('Next'); await p.locator('.quiz').waitFor(); assert(await p.locator('.dots i').count() === (go ? 1 : 2), 'the free mistake costs two reading questions'); while (await p.locator('.quiz').count()) await answer(); await p.locator('.slips').waitFor(); const n = await p.locator('.slips .story').count(), fresh = await p.evaluate(() => JSON.stringify(window.was.notes) !== JSON.stringify(game.trail.clue.notes)); assert(n === (/door3|home/.test(kind) ? 3 : 2) && fresh, 'new notes after a miss at ' + kind); await p.waitForTimeout(500); await click('Got it'); await p.waitForFunction(() => !game.frozen); assert(await p.locator('#pins p').count() === n, 'the notes stay on the screen at ' + kind);
    }
    assert(!errors.length, errors.join('\n')); console.log('Passed i, guessing', portrait ? '(portrait)' : '(landscape)'); await b.close(); server.close(); return;
  }
  // Plan j: things a player can do that the robot never does by itself. Every one is tried, and then all the problems are listed.
  if (plan === 'j') {
    const wrong = [], check = (ok, msg) => { if (!ok) wrong.push(msg); }, SEEN = ['moved', 'start', 'dark', 'build', 'hut', 'chest', 'cave', 'note1', 'dark2', 'note2', 'moth', 'wren', 'fire', 'birds', 'fnote1', 'fnote2', 'nest', 'erupt', 'snow', 'snote1', 'snote2', 'fight', 'yeti', 'slide'];
    const load = async (more = {}) => { await p.evaluate(s => localStorage.setItem('ember-trail-1', JSON.stringify(s)), { v: 3, hero: { name: 'Ziggy' }, done: true, caves: true, fire: true, blocks: 50, read: ['beacon'], seen: SEEN, gear: ['torch', 'rope'], ...more }); await boot(); await click(/Keep playing|Start$/); await p.waitForFunction(() => !game.fading && !game.busy); };
    const go = async (f, arg) => { await p.evaluate(f, arg); await p.waitForFunction(() => game.trail && !game.fading && !game.busy); if (await text()) await answer(); };
    await load();
    // Every ride can be reached from the whole width of the path, on foot or in the air, and is there again after a fall.
    for (const land of ['caves', 'fire', 'snow']) {
      const fire = land === 'fire'; await go(f => game[f](false), land);
      const r = await p.evaluate(() => { const C = game.trail, q = game.player, out = [], reset = k => { game.state.run.lives = 3; C.start(q, C.cps.findLastIndex(c => c.f < k.f0)); C.wet = 0; };
        for (const [i, k] of C.carts.entries()) {
          for (const x of [-2.7, 2.7]) { reset(k); k.done = false; q.put(k.wx + x, k.T + .1, -k.f0 + 2.2); for (let n = 0; n < 90 && k.u < 0 && !C.wet; n++) { game.controls.stick.y = 1; game.tick(1 / 60); } if (k.u < 0) out.push(`ride ${i} missed from the side`); }
          for (const back of [1.2, 1.5, 1.8, 2.1]) { reset(k); k.done = false; q.put(k.wx, k.T + .01, -k.f0 + back); game.tick(1 / 60); game.controls.stick.y = 1; q.vz = -5; game.controls.onJump(); for (let n = 0; n < 90 && k.u < 0 && !C.wet; n++) game.tick(1 / 60); if (k.u < 0) out.push(`ride ${i} missed with a jump`); }
          game.controls.reset(); reset(k); k.done = true; for (let n = 0; n < 30; n++) game.tick(1 / 60); if (k.done) out.push(`ride ${i} is gone after a fall`);
        } return [...new Set(out)]; });
      check(!r.length, `${land}: ${r}`);
      // A pause on a ride doesn't lose the sum.
      await p.evaluate(() => { const C = game.trail, q = game.player, k = C.carts.find(k => k.bars.some(b => b.q)); C.start(q, C.cps.findLastIndex(c => c.f < k.f0)); k.done = false; q.put(k.wx, k.T + .1, -k.f0); for (let n = 0; n < 3000; n++) { game.state.run.lives = 3; C.safe = 9; const b = k.bars.find(b => !b.past); if (b?.q && b.told) break; game.tick(1 / 60); } });
      const sum = () => p.evaluate(() => { game.tick(1 / 60); const t = document.querySelector('#toast'); return !t.hidden && t.textContent.includes('Steer to the answer'); });
      check(await sum(), 'the sum shows'); await p.click('#bmap'); await p.waitForTimeout(9300); await click('Close'); check(await sum(), land + ': the sum is gone after a pause'); if (fire) { await p.evaluate(() => game.whistle()); check(await sum(), 'the whistle hides the sum'); }
      if (await text()) await answer();
    }
    // In the eruption, no rock lands on the bank just after the falling planks, where nobody can wait.
    check(await p.evaluate(() => { const C = game.trail, q = game.player, i = C.cps.findIndex(c => c.chase), gaps = [...C.rows.keys()].filter(f => f > C.cps[i].f && C.rows.get(f)[0].gap), bank = gaps.find(f => !C.rows.get(f + 1)[0].gap) + 1; C.start(q, i); let hit = false; for (let n = 0; n < 1200; n++) { q.put(C.cps[i].wx, C.cps[i].top + .3, -bank + 1.5); for (const m of C.moving) if (m.bomb) { m.move(1 / 60, q); if (m.live && m.f > bank && m.f < bank + 4) hit = true; } } return !hit; }), 'a rock lands where the planks end');
    // A zip line can be caught from the whole width of the path.
    await go(() => game.day('2027-01-01')); check(await p.evaluate(() => { const C = game.trail, q = game.player, z = C.foxes.at(-1); C.start(q, C.cps.findLastIndex(c => c.f < z.f0)); q.put(z.wx + 2.5, z.y0 + .1, -z.f0 + 2); for (let n = 0; n < 90 && z.u < 0 && !C.wet; n++) { game.controls.stick.y = 1; game.tick(1 / 60); } game.controls.reset(); return z.u >= 0; }), 'the zip line is missed from the side');
    // Time stands still on the trail while the map is open, so crystals and fire don't change under the player.
    await go(() => game.caves(false)); { const t = () => p.evaluate(() => game.trail.clock), was = await t(); await p.click('#bmap'); await p.evaluate(() => { for (let i = 0; i < 120; i++) game.tick(1 / 60); }); check(await t() === was, 'the trail moves on while the map is open'); await click('Close'); }
    // Moss can carry the player past the last ride, and out of a route, and the route still counts.
    await p.evaluate(() => { const C = game.trail; C.start(game.player, C.cps.length - 1); C.help(game.player); for (let i = 0; i < 60; i++) game.tick(1 / 60); }); check(await p.evaluate(() => -game.player.z > game.trail.carts.at(-1).f1 || game.trail.over), 'Moss does not carry past the last ride');
    await load({ best: {} }); await p.evaluate(() => { document.querySelector('#bmap').click(); }); await p.locator('.route', { hasText: 'Level 1' }).locator('button').click(); await p.waitForFunction(() => game.trail && !game.fading && !game.busy); if (await text()) await answer();
    await p.evaluate(() => { const C = game.trail, i = C.cps.findLastIndex(c => c.lane === 'stream'); C.start(game.player, i); C.help(game.player); }); check(await p.evaluate(() => game.state.best.stream >= 1), 'a route finished with Moss does not count');
    // Closing the game half way along a route keeps its sparks and its accidents.
    await p.evaluate(() => { const C = game.trail, q = game.player, i = C.cps.findIndex(c => c.route === 'cliff'); game.state.run.lives = 3; C.start(q, i); C.onReach(C.cps[i], false); const s = C.sparks.find(s => s.lane === 'cliff'); q.put(s.x, s.y - .8, s.z); game.tick(1 / 60); C.safe = 0; C.crash(q, 'x'); C.safe = 0; C.crash(q, 'x'); const n = C.cps.findIndex(c => c.lane === 'cliff' && c.f > -s.z); C.reach(n); });
    { const now = () => p.evaluate(() => [game.trail.splashes, game.trail.sparks.filter(s => s.got && s.lane === 'cliff').length].join()), was = await now(); await boot(); await click('Keep playing'); await p.waitForFunction(() => game.trail && !game.fading && !game.busy); check(was === '2,1' && await now() === was, `after closing the game: ${was} became ${await now()}`); }
    // "Keep going" on the title screen goes back to today's trail.
    await go(() => { const d = new Date(), two = n => String(n).padStart(2, '0'); game.day(`${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`); }); await p.click('#bmenu'); await click('Back to the title'); await click('Daily Trail'); await click('Keep going'); check(await p.evaluate(() => document.querySelector('#title').hidden && !game.frozen), 'Keep going does nothing on the title screen'); if (await p.locator('#title').isVisible()) await click('Keep playing');
    // A day that was left early still counts for the best score.
    await p.evaluate(() => { for (const s of game.trail.sparks) s.got = true; game.trail.onSpark(); game.trail.onReach(game.trail.cps[9], false); }); if (await text()) await answer(); await p.click('#bmenu'); await click('Back to the title'); await click('Daily Trail'); await click('Close'); await click('Keep playing'); await p.evaluate(() => document.querySelector('#bmap').click()); await click('Go to camp'); await p.waitForFunction(() => !game.trail && !game.fading); await p.click('#bdaily'); { const t = await p.innerText('#notes'), a = +/Today's score: (\d+)/.exec(t)?.[1], z = +/Best score: (\d+)/.exec(t)?.[1]; check(a > 0 && z >= a, `today ${a}, best ${z}`); }
    // Skipping a chapter opens the next one, and keeps the story, the gear and the badge of the skipped one for later.
    await load({ done: false, caves: false, fire: false, seen: ['moved', 'start'], gear: [] }); while (await text()) await answer(); await p.click('#bmenu'); await click('For grown-ups'); await click('Skip to Chapter 2'); await p.waitForFunction(() => game.trail?.caves && !game.fading); while (await text()) await answer();
    check(await p.evaluate(() => game.state.gear.length === 2), 'no torch or rope after skipping'); await p.click('#bmap'); await click('Trail: normal'); check(await p.locator('#notes button', { hasText: 'Trail: hard' }).count() === 1, 'the hard trail can\'t be chosen after skipping'); await click('Trail: hard').catch(() => {}); await click('Close');
    await p.click('#bmenu'); await click('For grown-ups'); await click('Skip to Chapter 3'); await p.waitForFunction(() => game.trail?.caves === 'fire' && !game.fading); while (await text()) await answer(); check(!await p.evaluate(() => game.state.badges.includes('cave')), 'a badge for a chapter that was skipped');
    await p.evaluate(() => { game.caves(false); }); await p.waitForFunction(() => game.trail?.caves === true && !game.fading); await p.evaluate(() => { const C = game.trail; C.reach(C.cps.findIndex(c => c.event === 'note1')); }); await p.waitForTimeout(100); check(/first note/.test(await text()), 'the story of a skipped chapter is lost');
    // The marsh: closing the game at the doors shows every note again, the notes can be read again, and a pause doesn't change the puzzle.
    await load(); await go(() => { game.state.seen.push('marsh'); game.marsh(false); }); await p.evaluate(() => { const C = game.trail; C.start(game.player, C.cps.findIndex(c => c.all)); C.onReach(C.now, false); }); await p.locator('.slips').waitFor(); await boot(); await click('Keep playing'); await p.waitForFunction(() => game.trail && !game.fading); await p.locator('.slips').waitFor();
    { let n = 0; for (; n < 5 && await text(); n++) { await p.waitForTimeout(500); await click('Got it'); await p.waitForTimeout(60); } check(n === 3, `${n} panels of notes after closing the game at the doors`); await p.evaluate(() => document.querySelector('#clues').click()); check(await p.locator('.slips .story').count() === 2, 'the Clues button does not show both notes'); await p.waitForTimeout(500); await click('Got it'); }
    // Moss asks questions first at the doors, and then the puzzle is behind the player.
    await p.evaluate(() => { game.trail.tries = 2; document.querySelector('#helpme').hidden = false; document.querySelector('#helpme').click(); }); check(await p.locator('.quiz').count() === 1, 'Moss helps past the doors without a question'); while (await text()) await answer(); check(await p.evaluate(() => !game.trail.now.all && document.querySelector('#clues').hidden), 'the Clues button stays after Moss helps');
    // The boat can be caught from the whole width of the path, and a fall in the flood costs one life.
    { const r = await p.evaluate(() => { const C = game.trail, q = game.player, k = C.carts[0], out = []; for (const x of [-2.7, 0, 2.7]) { C.start(q, C.cps.findLastIndex(c => c.f < k.f0)); C.wet = 0; k.done = false; q.put(k.wx + x, k.T + .1, -k.f0 + 2.2); for (let n = 0; n < 90 && k.u < 0 && !C.wet; n++) { game.controls.stick.y = 1; game.tick(1 / 60); } if (k.u < 0) out.push('boat missed at ' + x); } game.controls.reset();
      C.start(q, C.cps.findIndex(c => c.chase)); k.u = -1; game.state.run.lives = 3; let s = 0; for (; s < 8 && game.state.run.lives === 3; s += 1 / 60) game.tick(1 / 60); for (let n = 0; n < 60; n++) game.tick(1 / 60); if (game.state.run.lives !== 2 || s < 1) out.push(`flood: ${game.state.run.lives} lives after ${s}`); return out; }); check(!r.length, 'marsh: ' + r); }
    // Dot gives the lost lives back, but only once in each play.
    { const rest = () => p.evaluate(() => { const C = game.trail; game.state.run.lives = 1; C.start(game.player, C.cps.findIndex(c => c.rest)); C.onReach(C.now, false, null); return game.state.run.lives; }); await p.evaluate(() => { game.state.seen.push('dot', 'flood'); }); check(await rest() === 3, 'Dot does not give the lives back'); check(await rest() === 1, 'Dot gives the lives back twice'); }
    // The free mistake at a clue puzzle is not given again after the game is closed.
    { const miss = () => p.evaluate(() => { const C = game.trail, i = C.cps.findIndex(c => c.all), k = C.cps[i].clue; game.state.run.lives = 3; C.start(game.player, i); C.safe = C.wet = 0; k.miss('No.'); C.splash(game.player); for (let n = 0; n < 200 && !game.frozen; n++) game.tick(1 / 60); return game.state.run.lives; });
      check(await miss() === 3, 'the first mistake costs a life'); await p.evaluate(() => { const C = game.trail; game.state.run.id = C.cps.find(c => c.all).id; }); await boot(); await click('Keep playing'); await p.waitForFunction(() => game.trail && !game.fading); while (await text()) { await p.waitForTimeout(500); await click('Got it'); await p.waitForTimeout(60); } check(await miss() === 2, 'closing the game gives another free mistake'); }
    // The mountain: snow banks stop a slide off the ice, the wind can't reach behind a wall, and it blows a scout off the ridge anywhere else.
    await load(); await go(() => game.snow(false)); { const r = await p.evaluate(() => { const C = game.trail, q = game.player, out = [], start = i => { game.state.run.lives = 3; C.start(q, i); C.wet = 0; q.stun = 0; }, tick = n => { for (let i = 0; i < n; i++) game.tick(1 / 60); };
        const lake = C.cps.findIndex(c => c.goal.startsWith('Slide on')); for (const s of [-1, 1]) { start(lake); q.put(C.cps[lake].wx, C.now.top + .2, -C.now.f - 5); for (let n = 0; n < 60; n++) { game.controls.stick.x = s; if (q.ground) game.controls.onJump(); game.tick(1 / 60); } game.controls.reset(); if (C.wet || game.state.run.lives < 3) out.push('slid off the ice'); }
        const gust = C.ways.filter(w => w.gust), wind = gust[0].gust, i = C.cps.findIndex(c => c.goal.startsWith('Hide')); for (const [open, w] of [[false, gust[0]], [true, gust[0]]]) { start(i); C.on = 'windy'; q.put(w.wx, w.top + .1, -w.f - (open ? 4 : 0)); for (let n = 0; n < 60 * 7; n++) { game.tick(1 / 60); if (C.wet) break; } if (!!C.wet !== open) out.push(open ? 'the wind does nothing' : 'the wind blows behind a wall'); while (C.wet) game.tick(1 / 60); }
        // Hot chocolate gives one life back, once.
        const k = C.mugs[0], n = C.cps.findIndex(c => c.merge), life = () => game.state.run.lives; start(n); game.state.run.lives = 1; let g; C.g.traverse(o => { if (o.type === 'Group' && o.userData.f > C.cps[n].f && o.userData.f < C.cps[n].f + 9 && o.children.length === 7) g = o; }); q.put(g.position.x, C.now.top + .1, g.position.z); tick(5); if (life() !== 2 || !k.got) out.push('the mug gives ' + life()); tick(60); if (life() !== 2) out.push('the mug can be taken twice');
        // The avalanche catches a scout who stands still, and costs one life. Moss can carry the player past Tumble.
        start(C.cps.findIndex(c => c.chase)); let s = 0; for (; s < 8 && life() === 3; s += 1 / 60) game.tick(1 / 60); tick(60); if (life() !== 2 || s < 1) out.push(`avalanche: ${life()} lives after ${s}`);
        start(C.cps.findIndex(c => c.boss)); game.controls.reset(); C.help(q); tick(30); if (!C.yeti.done) out.push('Tumble is still throwing after Moss helped'); return out; }); check(!r.length, 'mountain: ' + r); }
    // The mug stays empty after the game is closed.
    { await p.waitForTimeout(100); if (await text()) await answer(); await boot(); await click('Keep playing'); await p.waitForFunction(() => game.trail && !game.fading); check(await p.evaluate(() => game.trail.mugs[0].got && !game.trail.mugs[1].got), 'the mug is full again after closing the game'); }
    // Skipping Chapter 4 opens the mountain, without the badge of the marsh.
    await load(); await p.click('#bmenu'); await click('For grown-ups'); await click('Skip to Chapter 5'); await p.waitForFunction(() => game.trail?.caves === 'snow' && !game.fading); check(await p.evaluate(() => game.state.skipped.includes(4) && !game.state.badges.includes('marsh')), 'skipping to the mountain');
    // A save that had already skipped is mended.
    await load({ caves: false, fire: false, seen: ['moved', 'start'], gear: [] }); check(await p.evaluate(() => game.state.gear.length === 2), 'an old save that skipped has no gear');
    assert(!errors.length, errors.join('\n')); assert(!wrong.length, wrong.length + ' problems:\n- ' + wrong.join('\n- ')); console.log('Passed j, awkward things', portrait ? '(portrait)' : '(landscape)'); await b.close(); server.close(); return;
  }
  // The play notes: what is kept, that no name is in them, the summary, and the report that a grown-up can share or copy.
  if (plan === 'log') {
    const notes = async () => p.evaluate(async () => { const l = await import('/js/log.js'); l.flush(); return JSON.parse(localStorage.getItem('ember-trail-log-1')); }), of = async e => (await notes()).filter(x => x.e === e), ready = () => p.waitForFunction(() => game.trail && !game.fading && !game.busy);
    const save = { v: 3, hero: { name: 'Zebedee' }, done: true, caves: true, blocks: 50, read: ['beacon'], seen: ['moved', 'start', 'dark', 'build', 'hut', 'chest', 'cave', 'note1', 'dark2', 'note2', 'moth', 'wren'], gear: ['torch', 'rope'], log: { table: { right: 9, wrong: 4, hints: 0 } } };
    await p.evaluate(s => localStorage.setItem('ember-trail-1', JSON.stringify(s)), save); await boot();
    // Before the first play there is nothing to show, and the old totals are still in the report.
    await click('For grown-ups'); assert(/will appear here/.test(await p.innerText('#notes')), 'an empty summary'); assert(/Times tables: 9 right, 4 wrong/.test(await p.evaluate(() => game.report())), 'the old totals'); await click('Close'); await click('Start$').catch(() => click('Keep playing')); await p.waitForFunction(() => !game.fading);
    // One wrong answer, then right ones, at a gate.
    await p.evaluate(() => game.caves(false)); await ready(); while (await text()) await answer();
    await p.evaluate(() => { game.trail.onGate({ title: 'Test gate', topics: ['table', 'read'], lift() {} }); }); await p.locator('.quiz').waitFor(); await p.waitForTimeout(500); await click('Read to me'); while (await text()) await answer();
    let l = await of('answer'); assert(!l[0].ok && !l[0].go && l[0].skill === 'table' && l[0].lv && l[0].ask && l[0].said !== l[0].right && l[0].heard && l[0].secs > 0, 'a wrong answer ' + JSON.stringify(l[0])); assert(l[1].ok && l[1].go === 1 && !l[1].heard, 'the next answer ' + JSON.stringify(l[1])); assert(l.some(e => e.clue && e.lv && e.skill !== 'table'), 'a reading answer');
    // A lost life says where and why. A part of the trail is written down when the next one starts.
    await p.evaluate(() => { const C = game.trail; for (let i = 0; i < 90; i++) game.tick(1 / 60); C.safe = 0; C.crash(game.player, 'Test bump'); C.reach(C.at + 1); }); while (await text()) await answer(); const [life] = await of('life'), [bit] = await of('part'); assert(life.ch === 'Chapter 2' && life.at && life.why === 'Test bump' && life.left === 2, 'a lost life ' + JSON.stringify(life)); assert(bit.lost === 1 && bit.secs > 0 && bit.id === 'main-0' && bit.how === 'finished', 'a part ' + JSON.stringify(bit));
    // Running out of lives, and starting again.
    await p.evaluate(() => { game.state.run = null; game.caves(false); }); await ready(); if (await text()) await answer(); await p.evaluate(() => { const C = game.trail; for (let i = 0; i < 3; i++) { C.safe = 0; C.crash(game.player, 'Test bump'); } }); await p.locator('#panel', { hasText: 'Out of lives' }).waitFor(); await p.waitForTimeout(500); await click('Start again'); await ready(); assert((await of('over')).length === 1 && (await of('life')).length === 4 && (await of('part')).some(e => e.how === 'stopped at' && e.lost === 3), 'out of lives');
    // A tapped word, and leaving the game.
    await p.evaluate(() => { game.trail.now.sign = { title: 'Test sign', text: ['Mind the river.'] }; document.querySelector('#goal').click(); }); await p.waitForTimeout(500); await p.locator('#panel .w', { hasText: 'river' }).click(); await click('Got it'); assert((await of('word'))[0].w === 'river', 'a tapped word'); assert((await of('read')).some(e => /Test sign/.test(e.what) && e.words === 3 && e.heard === undefined && e.secs > .3), 'a tapped word is not Read to me');
    const c0 = await p.evaluate(async () => { const l = await import('/js/log.js'), hide = on => { Object.defineProperty(document, 'hidden', { value: on, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, a = l.clock(); hide(true); await new Promise(r => setTimeout(r, 700)); hide(false); return l.clock() - a; }); assert(c0 < .3, 'time away is counted ' + c0); assert((await of('away')).at(-1).ch === 'Chapter 2', 'where the game was left');
    // Enough answers to say what goes well and what is hard. The notes last after the game is closed.
    await p.evaluate(async () => { const { note } = await import('/js/save.js'); for (let i = 0; i < 6; i++) { note('divide', 'done', { ask: '12 ÷ 3 = ?', right: 4, secs: 5 }); note('fraction', i < 4 ? 'wrong' : 'done', { ask: 'Which is the same as 1/2?', right: '2/4', said: '1/4', secs: 1 }); } }); const n = (await notes()).length; await boot(); assert((await notes()).length === n + 1, 'the notes are kept');
    const rep = await p.evaluate(() => game.report()); assert(!/Zebedee|undefined|NaN|\[object/.test(rep + JSON.stringify(await notes())), 'a name or a mistake in the report:\n' + rep); for (const t of ['WRONG table level', 'Test bump, 2 left', 'Division: 6 of 6 right', 'OUT OF LIVES', 'tapped the word "river"', 'left the game at Chapter 2']) assert(rep.includes(t), t + ' is not in the report:\n' + rep); assert(/may be guessing: [45] of/.test(rep), 'quick wrong answers'); if (shots) fs.writeFileSync(shots + 'report.txt', rep);
    // The page for grown-ups: copy, share, and the text itself when neither works.
    await click('For grown-ups'); const page2 = await p.innerText('#notes'); assert(/Going well\s+Division: 6 of 6/.test(page2) && /Finding it hard\s+[^\n]*2 of 6/.test(page2) && /Where most lives were lost\s+Chapter 2: /.test(page2), page2); if (shots) await p.screenshot({ path: shots + 'log-page.png' });
    await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.copied = t; } }, configurable: true })); await click('Copy play report'); await p.locator('#notes', { hasText: 'Copied!' }).waitFor(); assert(await p.evaluate(() => window.copied.startsWith('THE EMBER TRAIL')), 'copied');
    await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); }); await click('Copy play report'); await p.locator('#notes textarea').waitFor(); assert((await p.inputValue('#notes textarea')).startsWith('THE EMBER TRAIL'), 'the text to copy by hand'); await click('Close');
    await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async d => { window.shared = d; }; }); await click('For grown-ups'); if (shots) await p.screenshot({ path: shots + 'log-share.png' }); await click('Share play report'); assert(await p.evaluate(async () => (await window.shared.files[0].text()).startsWith('THE EMBER TRAIL')), 'shared');
    // Starting the game again keeps the notes. Clearing them takes two taps.
    await click('Close'); await click('Start again'); await click('Yes, start again'); assert((await notes()).length > n, 'starting again loses the notes'); await click('For grown-ups'); await click('Clear the play notes'); assert((await notes()).length > n, 'cleared after one tap'); await click('Tap again'); assert(!(await notes()).length, 'the notes are cleared');
    // A long log is trimmed, a broken one is ignored, and a full browser doesn't stop the game.
    await p.evaluate(async () => { const l = await import('/js/log.js'); for (let i = 0; i < 4500; i++) l.add('word', { w: 'tree' }); }); assert((await notes()).length === 4000, 'a long log is trimmed'); assert(await p.evaluate(() => game.report().length) < 300000, 'the report is short enough');
    await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await p.evaluate(async () => { const l = await import('/js/log.js'); l.add('word', { w: 'tree' }); l.flush(); }); await boot(); await p.evaluate(() => { addEventListener('pagehide', () => localStorage.setItem('ember-trail-log-1', '{broken')); }); await boot(); await click('For grown-ups');
    assert(!errors.length, errors.join('\n')); console.log('Passed log', portrait ? '(portrait)' : '(landscape)'); await b.close(); server.close(); return;
  }
  if (plan === 'd') {
    await p.evaluate(() => localStorage.setItem('ember-trail-1', JSON.stringify({ v: 3, hero: { name: 'Ziggy' }, done: true, blocks: 50, read: ['beacon', 'hut', 'chest', 'ember', 'back'], seen: ['moved', 'dark', 'build', 'hut', 'chest'], gear: ['torch', 'rope'], best: { stream: 3, giants: 3, falls: 3, tunnels: 3, trees: 3, cliff: 3, ravine: 3 } })));
    await boot(); await click('Keep playing'); const kinds = new Set();
    for (let i = 0; i < 7; i++) {
      const day = new Date(Date.UTC(2027, 0, 1 + week * 7 + i)).toISOString().slice(0, 10); await p.evaluate(d => { window.falls = []; game.day(d); }, day); await p.waitForFunction(d => game.trail?.day === d && !game.fading, day);
      const mix = await p.evaluate(() => game.trail.cps.map(c => c.goal)); mix.forEach(g => kinds.add(g.replace(/\d.*/, ''))); if (!i) { const again = await p.evaluate(d => { game.day(d); return new Promise(r => setTimeout(() => r(game.trail.cps.map(c => c.f + c.goal).join()), 900)); }, day); assert(again === await p.evaluate(() => game.trail.cps.map(c => c.f + c.goal).join()) && again.includes(mix[2]), 'the same day gives the same trail'); await p.evaluate(d => { game.state.daily.days = {}; game.day(d); }, day); await p.waitForTimeout(900); }
      // A reload carries on from the same place, with the same score and sparks.
      if (i === 1) { await walk(180); while (await text()) await answer(); const now = () => p.evaluate(() => JSON.stringify([game.trail.day, game.state.run.id, game.state.run.got, game.trail.sparks.filter(s => s.got).length, game.state.daily.days[game.trail.day].score])), was = JSON.parse(await now()); await boot(); await click('Keep playing'); await p.waitForFunction(() => game.trail && !game.fading); const then = JSON.parse(await now()), a = was.pop(), z = then.pop(); assert(String(then) === String(was) && z >= a, `reload ${was} ${a} ${then} ${z}`); // The score is saved at checkpoints, so points from the last question can be added on the way back.
        await p.evaluate(() => { window.falls = []; }); }
      const len = await p.evaluate(() => game.trail.end); await walk().catch(e => { throw new Error(`${day}: ${e.message}`); }); const s = await p.evaluate(d => ({ ...game.state.daily.days[d], best: game.state.daily.best }), day); assert(s.home && s.score > 100 && s.best >= s.score, `${day} score ${JSON.stringify(s)}`); console.log(day, len + ' m', 'score', s.score, 'falls', await p.evaluate(() => window.falls.join())); 
      if (i === 2) assert(await p.evaluate(() => game.state.badges.includes('daily') && game.state.badges.includes('path') && game.state.badges.includes('star')), 'badges');
    }
    // A second try on the same day is only practice.
    const was = await p.evaluate(() => JSON.stringify(game.state.daily)); await p.evaluate(() => game.day(Object.keys(game.state.daily.days).pop())); await p.waitForFunction(() => game.trail && !game.fading); await p.evaluate(() => { for (let n = 0; n < 3; n++) { game.player.put(game.player.x, -9, game.player.z); for (let i = 0; i < 90 && !game.frozen; i++) game.tick(1 / 60); } }); await p.locator('#panel', { hasText: 'practice' }).waitFor(); assert(await p.evaluate(() => JSON.stringify(game.state.daily)) === was, 'practice does not change the score'); await click('Back to camp');
    await p.click('#bdaily'); await shot('daily'); await p.locator('#notes button', { hasText: 'Close' }).click(); await p.click('#bbadges'); assert(await p.locator('.badges .on').count() >= 3, 'badge page'); await p.locator('#notes button', { hasText: 'Star cape' }).click(); assert(await p.evaluate(() => game.state.hero.cape === 'daily'), 'wears the cape'); await shot('badges');
    assert(!errors.length, errors.join('\n')); console.log('Passed d week', week, portrait ? '(portrait)' : '(landscape)', [...kinds].length, 'kinds'); await b.close(); server.close(); return;
  }
  // Chapter 2, on the normal trail and then the hard one.
  const snow = plan === 'm' || plan === 'n', marsh = plan === 'k' || plan === 'l', fire = plan === 'g' || plan === 'h'; if (plan === 'e' || plan === 'f' || fire || marsh || snow) {
    const go = snow ? 'snow' : marsh ? 'marsh' : fire ? 'fire' : 'caves';
    await p.evaluate(([f, m, s]) => localStorage.setItem('ember-trail-1', JSON.stringify({ v: 3, hero: { name: 'Ziggy' }, done: true, caves: f, fire: m, marsh: s, blocks: 50, read: ['beacon', 'hut', 'chest', 'ember', 'back'], seen: ['moved', 'dark', 'build', 'hut', 'chest'], gear: ['torch', 'rope'] })), [fire || marsh || snow, marsh || snow, snow]); await boot(); await click('Keep playing');
    await p.click('#bmap'); await shot('map'); await click(snow ? 'Go to the mountain' : marsh ? 'Go to the marsh' : fire ? 'Go to the Fire Fields' : 'Go to the caves'); await p.waitForFunction(() => game.trail?.caves && !game.fading);
    for (const hard of [false, true]) {
      if (hard) { await p.evaluate(f => { window.falls = []; game[f](true); }, go); await p.waitForFunction(() => game.trail?.hard && !game.fading); }
      const len = await p.evaluate(() => game.trail.end);
      for (let i = 0; i < 400; i++) {
        if (await text()) { await answer(); continue; } const q = await p.evaluate(() => ({ mode: !!game.trail, wait: game.busy || game.fading, lives: game.state.run?.lives })); if (!q.mode && !q.wait) break;
        if (q.wait) { await p.waitForTimeout(100); await p.evaluate(() => { for (let i = 0; i < 8; i++) game.tick(1 / 60); }); continue; }
        assert(!errors.length, errors[0]); const r = await p.evaluate(() => bot(2.5)); assert(['time', 'panel', 'over'].includes(r), r); if (shots && !hard && r === 'time') await shot(String(i).padStart(3, '0') + '-f' + await p.evaluate(() => Math.round(-game.player.z)));
      }
      const s = await p.evaluate(go => ({ best: game.state.best, caves: game.state[go], badges: game.state.badges, falls: window.falls, stats: game.state.stats }), go); console.log(plan, hard ? 'hard' : 'normal', len + ' m', JSON.stringify(s), 'built', built.join()); assert(s.caves && s.best[ROUTES[0] + (hard ? '-hard' : '')] >= 1 && s.badges.includes(snow ? 'snow' : marsh ? 'marsh' : fire ? 'fire' : 'cave'), 'finished the chapter');
    }
    await shot('camp'); assert(built.includes(fire || marsh || snow ? 'bridge' : 'wall') && !errors.length, errors.join('\n')); console.log('Passed', plan, ROUTES[0], portrait ? '(portrait)' : '(landscape)'); await b.close(); server.close(); return;
  }
  await shot('000-title'); await click('Make your scout'); await p.fill('#heroname', 'Ziggy'); await click('Ready'); await p.waitForFunction(() => game.trail && !game.fading);
  await walk(20); // The first talk, then the real stick, keyboard and falling in.
  const z0 = await p.evaluate(() => game.player.z), h = portrait ? 1180 : 820; await p.mouse.move(130, h - 130); await p.mouse.down(); await p.mouse.move(130, h - 180); await p.evaluate(() => { for (let i = 0; i < 12; i++) game.tick(1 / 60); }); await p.mouse.up(); assert(await p.evaluate(z => game.player.z < z - .3, z0), 'stick runs forward');
  await p.keyboard.press('Space'); await p.evaluate(() => { for (let i = 0; i < 12; i++) game.tick(1 / 60); }); assert(await p.evaluate(() => game.player.y > .8), 'space jumps');
  await walk(28); await p.evaluate(() => { game.controls.reset(); game.player.put(game.player.x, -5, game.player.z); for (let i = 0; i < 90; i++) game.tick(1 / 60); }); assert(await p.evaluate(() => game.trail.splashes >= 1 && game.player.y > -.5), 'splash and back');
  assert(await p.evaluate(() => game.state.run.lives === 2 && document.querySelectorAll('#lives .gone').length === 1), 'a splash costs a life'); await p.evaluate(() => { delete game.trail.bot; });
  // Two more accidents end the play, which starts again from the first step.
  if (plan === 'b') {
    await walk(100); while (await text()) await answer(); await p.evaluate(() => { for (let n = 0; n < 2; n++) { game.player.put(game.player.x, -9, game.player.z); for (let i = 0; i < 90 && !game.frozen; i++) game.tick(1 / 60); } });
    await p.locator('#panel', { hasText: 'Out of lives' }).waitFor(); await shot('lives'); await p.reload(); await p.waitForFunction(() => window.game); await boot(); await click('Start'); await p.waitForFunction(() => game.trail && !game.fading);
    assert(await p.evaluate(() => game.trail.now.id === 'main-0' && game.state.run.lives === 3), 'starts again after a reload');
    await p.evaluate(() => { for (let n = 0; n < 3; n++) { game.player.put(game.player.x, -9, game.player.z); for (let i = 0; i < 90 && !game.frozen; i++) game.tick(1 / 60); } });
    await p.locator('#panel', { hasText: 'Out of lives' }).waitFor(); await p.waitForTimeout(500); await click('Start again'); await p.waitForFunction(() => game.trail && !game.fading && !game.busy); assert(await p.evaluate(() => game.trail.now.id === 'main-0' && game.state.run.lives === 3), 'starts again from the beginning');
  }
  // A wrong stone sinks and comes back with new numbers.
  if (plan === 'a') { await walk(94); while (await text()) await answer(); const r = await p.evaluate(() => { const C = game.trail, q = game.player, w = C.list.find(w => w.row && w.lane === 'stream'), bad = w.row.cells.find(c => c.n !== w.row.right), n = C.splashes; game.controls.reset(); q.put(w.wx - w.row.cells.find(c => c.n === w.row.right).x + bad.x, .3, -w.f); for (let i = 0; i < 260; i++) game.tick(1 / 60); delete C.bot; return { more: C.splashes - n, back: w.row.cells.every(c => !c.gone), one: w.row.cells.filter(c => c.n === w.row.right).length }; }); assert(r.more === 1 && r.back && r.one === 1, 'wrong stone ' + JSON.stringify(r)); await p.evaluate(() => { game.state.run.lives = 3; }); }
  await walk(200); const at = await p.evaluate(() => game.state.run.id); await boot(); await click('Keep playing'); await p.waitForFunction(() => game.trail && !game.fading); assert(await p.evaluate(() => game.state.run.id) === at, 'comes back to the same place');
  await walk(); await shot('900-camp');
  const s = await p.evaluate(() => ({ best: game.state.best, log: game.state.log, gear: game.state.gear, blocks: game.state.blocks, learn: game.state.learn, back: window.sawBack })); console.log(plan, JSON.stringify(s), 'animals', await p.evaluate(() => game.state.met.length)); assert(await p.evaluate(() => game.state.met.length) > 3, 'animals'); for (const r of ROUTES) assert(s.best[r] >= 1, 'finished ' + r); assert(s.gear.length === 2, 'gear'); assert(['bridge', 'repair', 'steps'].every(k => built.includes(k)) && s.log.build.wrong && s.log.build.right, 'built ' + built); assert(['table', 'word', 'divide', 'double', 'match', 'shape', 'money', 'graph', 'pattern'].some(k => s.log[k]) && s.log.infer && s.log.recall && s.back, 'questions asked'); 
  await p.click('#bmap'); await shot('901-map');
  // The hard trail, from the first fork.
  await click('Trail: normal'); await p.locator('.route', { hasText: 'Level 1' }).locator('button').click(); await p.waitForFunction(() => game.trail?.hard && !game.fading);
  { const r = await p.evaluate(() => { const C = game.trail, a = C.animals.find(a => a.wild && a.lane === null && a.f > C.now.f), q = game.player, n = game.state.run.lives; document.querySelector('#panel').hidden = true; for (let i = 0; i < 100; i++) { if (game.state.run.lives < n) break; if (!C.wet) q.put(a.g.position.x, a.y + .2, a.g.position.z); game.tick(1 / 60); } for (let i = 0; i < 80; i++) game.tick(1 / 60); return { kind: a.kind, lost: n - game.state.run.lives, back: Math.abs(-q.z - C.now.f) < 2 }; }); assert(r.lost === 1 && r.back, 'wild animal ' + JSON.stringify(r)); }
  // A fall in the chase costs one life, not two.
  if (plan === 'c') { const lost = await p.evaluate(() => { const C = game.trail, q = game.player, at = C.at, n = game.state.run.lives; C.start(q, C.cps.findIndex(c => c.chase)); const c = C.now; for (let i = 0; i < 10; i++) game.tick(1 / 60); q.put(c.wx, -3, -(c.f + 30)); for (let i = 0; i < 90; i++) game.tick(1 / 60); const lost = n - game.state.run.lives; game.state.run.lives = 3; C.start(q, at); delete C.bot; return lost; }); assert(lost === 1, 'a fall in the chase cost ' + lost); }
  // Standing still in the chase lets the moths catch up, and costs one life.
  if (plan === 'c') { const r = await p.evaluate(() => { const C = game.trail, i = C.cps.findIndex(c => c.chase), at = C.at, lives = game.state.run.lives; game.controls.reset(); C.start(game.player, i); let t = 0; for (; t < 6 && game.state.run.lives === lives; t += 1 / 60) game.tick(1 / 60); for (let k = 0; k < 60; k++) game.tick(1 / 60); const lost = lives - game.state.run.lives; game.state.run.lives = 3; C.start(game.player, at); delete C.bot; return { t, lost }; }); assert(r.lost === 1 && r.t > 1, 'chase ' + JSON.stringify(r)); }
  await walk();
  const hard = await p.evaluate(() => game.state.best); console.log(plan, 'hard', ROUTES.map(r => hard[r + '-hard']).join(' ')); for (const r of ROUTES) assert(hard[r + '-hard'] >= 1, 'hard ' + r);
  await click('Build'); await p.evaluate(() => { for (let i = 0; i < 200; i++) game.tick(1 / 30); }); const q = await p.evaluate(() => { const w = game.world, v = w.focus.clone().set(24, 0, 8).project(w.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; });
  await p.mouse.click(q.x, q.y); await p.mouse.click(q.x, q.y - 20); assert(await p.evaluate(() => game.state.placed.length) === 2, 'blocks placed'); await click('Done');
  // A save from the previous version keeps the scout and the buildings.
  await p.evaluate(() => localStorage.setItem('ember-trail-1', JSON.stringify({ v: 2, hero: { name: 'Old', shirt: 0x3f7fc4, hat: 0x1c5a4e, skin: 0xe0ac7e, hair: 0x1f1a17 }, step: 5, blocks: 12, placed: [], music: false })));
  await boot(); assert(await p.evaluate(() => game.state.v === 3 && game.state.hero.name === 'Old' && game.state.blocks === 12 && !game.state.music && !game.state.done), 'old save');
  assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'no sideways scroll'); assert(!errors.length, errors.join('\n'));
  console.log('Passed', plan, ROUTES.join(', '), portrait ? '(portrait)' : '(landscape)'); await b.close(); server.close();
})().catch(async e => { console.error('FAILED', plan, e.message, (e.stack.match(/play.cjs:\d+:\d+/g) || []).join(' '), '\nOn the panel:', await page?.innerText('#panel').catch(() => '')); process.exit(1); });

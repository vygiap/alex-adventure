// Checks that play notes reach a grown-up's Sheet: node tests/send.cjs [shots folder/]
// The real script from tools/ runs here with a pretend Sheet, and the game in a browser sends to it. Nothing leaves this computer.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), shots = process.argv[2], types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

// A Sheet that turns text of digits into numbers, as the real one does.
let cells = null, max = 5; const cell = v => typeof v === 'string' && /^\d+$/.test(v) ? +v : v;
const tab = { appendRow: r => cells.push(r), setFrozenRows() {}, getLastRow: () => cells.length, getMaxRows: () => max, insertRowsAfter: (_, n) => { max += n; },
  getRange: (r, c, h, w) => ({ getValues: () => cells.slice(r - 1, r - 1 + h).map(x => x.slice(c - 1, c - 1 + w)), setValues: v => { assert(r + h - 1 <= max, 'a row outside the Sheet'); v.forEach((x, i) => { assert(x.every(y => String(y).length < 50000), 'a cell that is too full'); cells[r - 1 + i] = x.map(cell); }); } }) };
const inbox = vm.createContext({ LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, SpreadsheetApp: { flush() {}, getActiveSpreadsheet: () => ({ getSheetByName: () => cells && tab, insertSheet: () => { cells = []; return tab; } }) }, ContentService: { MimeType: { JSON: 1 }, createTextOutput: t => ({ setMimeType: () => t }) } });
vm.runInContext(fs.readFileSync(path.join(root, 'tools/report-inbox.gs'), 'utf8'), inbox);
const doPost = contents => JSON.parse(inbox.doPost({ postData: { contents } })).ok, row = (o = {}) => JSON.stringify({ device: 'dabc1234', rows: [{ play: '1767000000', part: 0, text: 'PLAY one', ...o }] });

(async () => {
  // The script alone: it takes a report, replaces a play that went on, and refuses anything else.
  assert(doPost(row()) && doPost(row({ text: 'PLAY one, longer' })) && cells.length === 2 && cells[1][4] === 'PLAY one, longer', 'a play that goes on replaces its row');
  for (const bad of ['', '{', '{}', 'null', row({ text: '=IMPORTXML("x")' }), row({ text: 'PLAY ' + 'x'.repeat(45000) }), row({ play: '=1' }), row({ part: -1 }), row({ part: '0' }), JSON.stringify({ device: '=A1', rows: [] })]) assert(!doPost(bad) && cells.length === 2, 'should be refused: ' + bad.slice(0, 80));
  cells = null; max = 5;

  await new Promise(r => server.listen(0, r)); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(), errors = [], out = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(e.stack));
  const ADDRESS = 'https://script.google.com/macros/s/TEST_only-1/exec'; let mode = 'up';
  await c.route(u => u.hostname !== 'localhost', async r => { const q = r.request(); out.push(q.url()); if (mode === 'down') return r.abort(); assert(q.method() === 'POST' && /^text\/plain/.test(q.headers()['content-type']) && !q.headers().referer, 'a plain request'); const ok = mode === 'refuse' ? false : doPost(q.postData()); return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }, body: JSON.stringify({ ok }) }); });
  const boot = async () => { await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction(() => window.game, null, { timeout: 30000 }); await p.evaluate(() => { game.paused = true; }); }, click = t => p.locator('button:visible', { hasText: t }).first().click();
  const box = p.locator('#sending'), send = () => p.evaluate(async () => (await import('/js/send.js')).send()), hide = () => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: false }); document.dispatchEvent(new Event('visibilitychange')); });
  const play = (ago, n) => p.evaluate(async ([ago, n]) => { const l = await import('/js/log.js'), t = Math.round(Date.now() / 1000) - ago; for (let i = 0; i < n; i++) l.add('answer', { skill: 'table', ok: true, ask: `${i} × 3 = ?`, right: i * 3, secs: 4 }).t = t + Math.floor(i / 10); l.all().sort((a, b) => a.t - b.t); l.flush(); }, [ago, n]);
  const texts = () => cells.slice(1).map(r => r[4]);

  // Off at first: nothing is sent, also when the game is left.
  await boot(); await p.evaluate(() => localStorage.setItem('ember-trail-1', JSON.stringify({ v: 3, hero: { name: 'Zebedee' }, done: true }))); await boot(); await play(90000, 5); await play(50000, 2500); await hide(); assert(await send() === false && !out.length, 'something was sent before a grown-up turned it on');
  // Turning it on: a wrong address, no internet, a Sheet that says no, and then the right one.
  await click('For grown-ups'); await box.locator('input').fill('https://example.com/exec'); await click('Turn on sending'); await box.getByText('not the right address').waitFor(); assert(!out.length, 'sent to a wrong address');
  await box.locator('input').fill(` ${ADDRESS} `); for (mode of ['down', 'refuse']) { await click('Turn on sending'); await box.getByText('did not answer').waitFor(); } assert(!await p.evaluate(() => localStorage.getItem('ember-trail-send-1')), 'a failed address is kept');
  if (shots) { await box.scrollIntoViewIfNeeded(); await p.screenshot({ path: shots + 'send-off.png' }); } mode = 'up'; await click('Turn on sending'); await box.getByText('It works!').waitFor(); if (shots) await p.screenshot({ path: shots + 'send-on.png' });
  assert(!(await p.innerHTML('#notes')).includes('TEST_only'), 'the address is shown'); const sent = texts(); assert(sent.filter(t => t.startsWith('THE EMBER TRAIL')).length === 1 && sent.filter(t => t.startsWith('PLAY')).length >= 4, 'the summary and both plays, the long one in parts: ' + sent.map(t => t.slice(0, 40))); const all = sent.join('\n'); assert((all.match(/ × 3 = \?/g) || []).length === 2505, 'every answer once'); assert(!/Zebedee|undefined|NaN/.test(all), 'a name or a mistake');
  // The address is remembered. Only plays with something new are sent, and nothing at all when nothing is new.
  await boot(); let n = out.length; assert(await send() && out.length === n, 'sent without anything new'); const rows = cells.length; await play(0, 3); assert(await send() && cells.length === rows + 1, 'one new play'); await p.waitForTimeout(1100); await play(-2, 2); await hide(); await p.waitForTimeout(500); assert(cells.length === rows + 1 && /5 × 3|1 × 3[^]*1 × 3/.test(texts().at(-1)), 'leaving the game updates the same play');
  // No internet: the notes wait, the game goes on, and they are sent when it is back.
  mode = 'down'; await p.evaluate(async () => { const l = await import('/js/log.js'); l.add('word', { w: 'river' }).t += 5; }); assert(!await send(), 'no internet'); assert(await p.evaluate(async () => (await import('/js/send.js')).status().failed), 'it says that it failed'); await click('For grown-ups'); await box.getByText('tries again by itself').waitFor(); mode = 'up'; await p.evaluate(() => dispatchEvent(new Event('online'))); await p.waitForTimeout(500); assert(texts().at(-1).includes('"river"'), 'sent when the internet is back');
  // A long time without internet: 95 plays wait, which is more than one delivery holds. Every one arrives, once.
  mode = 'down'; const had = cells.length; await p.evaluate(async () => { const l = await import('/js/log.js'), t = Math.round(Date.now() / 1000) + 5000; for (let i = 0; i < 95; i++) l.add('word', { w: 'lake' + i }).t = t + i * 700; }); assert(!await send(), 'still no internet'); mode = 'up'; n = out.length; assert(await send() && out.length - n === 3, `95 plays in 3 deliveries, not ${out.length - n}`);
  { const late = texts().slice(had - 1); assert(cells.length === had + 95 && Array.from({ length: 95 }, (_, i) => late.filter(t => t.includes(`"lake${i}"`)).length === 1).every(Boolean), `95 more plays, not ${cells.length - had}`); } n = out.length; assert(await send() && out.length === n, 'sent twice');
  // Stopping forgets the address.
  await click('Stop sending'); await box.locator('input').waitFor(); n = out.length; await play(0, 2); await hide(); assert(out.length === n && !await p.evaluate(() => localStorage.getItem('ember-trail-send-1')), 'still sending');
  assert(out.every(u => u === ADDRESS), 'sent somewhere else: ' + out); assert(!errors.length, errors.join('\n')); console.log('Passed send'); await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });

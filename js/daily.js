// The Daily Trail: a new mix of obstacles every day, on the hard setting, with a score to beat.
import { pick, int, shuffle } from './chance.js';

const two = n => String(n).padStart(2, '0');
export const today = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

// --- signs -----------------------------------------------------------------------
// The clues change every day. Each wrong choice breaks one of the two clues, so both must be read.
const COLOURS = { red: [0xc24a3a, 0xb14034], blue: [0x3f7fc4, 0x3872b2], green: [0x4f9a4c, 0x478a44], yellow: [0xe0b13c, 0xd0a232], grey: [0x9aa5a3, 0x8d9896] };
function towers() {
  const [safe, a, b] = shuffle(Object.keys(COLOURS)), flag = pick([true, false]), clue = `The safe tower has ${flag ? 'a' : 'no'} flag.`;
  return { title: 'Only one tower is safe', text: [`${clue} It is not ${b}.`], goal: `Safe tower: ${flag ? 'a flag' : 'no flag'}, not ${b}`,
    kinds: [{ cols: COLOURS[safe], flag, safe: true }, { cols: COLOURS[a], flag: !flag, why: `CRACK! ${clue}` }, { cols: COLOURS[b], flag, why: `CRACK! The safe tower is not ${b}.` }] };
}
function bridges() {
  const lamps = pick([true, false]), flowers = pick([true, false]), has = (on, w) => on ? w : `no ${w}`, say = lamps === flowers ? (lamps ? 'lanterns and flowers' : 'no lanterns and no flowers') : `${has(lamps, 'lanterns')} but ${has(flowers, 'flowers')}`;
  return { title: 'Only one bridge is safe', text: [`The safe bridge has ${say}.`], goal: `Safe bridge: ${has(lamps, 'lanterns')}, ${has(flowers, 'flowers')}`,
    kinds: [{ lamps, flowers, safe: true }, { lamps: !lamps, flowers, why: `SNAP! The safe bridge has ${has(lamps, 'lanterns')}.` }, { lamps, flowers: !flowers, why: `SNAP! The safe bridge has ${has(flowers, 'flowers')}.` }] };
}

// --- obstacles ---------------------------------------------------------------------
// Each one takes the trail and how far along the day is, from 1 to 3.
const deep = (t, make) => { t.gapStyle = { deep: t.land === 'mount' }; make(); t.gapStyle = null; };
const zigzag = (n, w) => { let s = pick([-1, 1]); return Array.from({ length: n }, () => (s = -s) * w * (int(5, 10) / 10)); };
const KINDS = {
  hurdles: (t, d) => { t.cp('Jump over the logs'); t.hurdles(d + 1); },
  hops: (t, d) => { t.cp('Hop from rock to rock'); t.path(3); deep(t, () => t.hops(zigzag(d + 3, 1.1).map((x, i) => [x, (i % 3) * .3]))); },
  stones: (t, d) => { const n = pick([[3, 4, 6], [6, 7, 8], [7, 8, 9]][d - 1]); t.cp(`Jump on the ${n}s: ${n}, ${n * 2}, ${n * 3}, ${n * 4}...`); t.path(4); t.stones(n, shuffle([3, 4, 6, 7, 8, 9]).slice(0, d + 2), 1.7); },
  beam: (t, d) => { const n = d; t.cp(n > 1 ? 'Walk the log. Dodge the bags!' : 'Walk the log. Dodge the bag!'); t.path(3); deep(t, () => t.beam(4 + n * 4, [1, .85, .75][d - 1], Array.from({ length: n }, (_, i) => 3.6 + i * 3.6), 1.6 + d * .2)); },
  rafts: (t, d) => { t.cp('Ride the moving rafts'); t.path(3); t.rafts(d + 1, .85 + d * .08); },
  crumble: (t, d) => { t.cp('Run! The planks fall'); t.path(3); deep(t, () => t.crumble(zigzag(d + 2, 1.2), .85 - d * .1)); },
  climb: (t, d) => { t.cp('Climb the rocks'); t.path(3); t.climb(d + 1); },
  rollers: (t, d) => { t.cp('Jump over the rolling logs'); t.path(3); t.rollers(20, 3, 2, 3.4 + d * .2); },
  tunnel: t => { t.cp('Crawl through the wombat tunnel'); t.path(2); t.tunnel(int(8, 12), t.cx + pick([-3, 3])); },
  towers: t => { const s = towers(); t.cp(s.goal, { sign: s }); t.path(4, { hw: 5 }); t.towers(s.kinds); },
  bridges: t => { const s = bridges(); t.cp(s.goal, { sign: s }); t.path(4, { hw: 5 }); t.bridges(s.kinds); },
  zip: t => { if (t.top < 3) { t.cp('Climb the rocks'); t.path(3); t.climb(3); t.path(3); } t.cp('Ride the zip line!'); t.path(3); t.zip(24, 3); }
};
export function lay(t) {
  // Everything is chosen first, so the mix never depends on the player's level.
  const jobs = shuffle(Object.keys(KINDS)), lands = shuffle(['edge', 'deep', 'mount']), topics = shuffle([pick(['table', 'word']), 'read', pick(['word', 'fraction'])]), sites = shuffle(['bridge', 'repair', 'steps']), bends = Array.from({ length: 12 }, () => int(-4, 4));
  t.path(4); t.level = 1; t.land = lands[0]; t.cp('Daily Trail: go!'); t.path(8, { to: 2, quiet: true });
  for (let part = 0; part < 3; part++) {
    t.level = part + 1; t.land = lands[part];
    for (let i = 0; i < 3; i++) { KINDS[jobs[part * 3 + i]](t, part + 1); t.path(9, { to: bends[part * 4 + i] }); }
    if (part) { t.site(sites[part]); t.path(6); }
    t.gate(['The first gate', 'The second gate', 'The last gate'][part], [topics[part]]); t.path(9, { to: bends[part * 4 + 3], climb: part ? 1 : 0 });
  }
  t.level = 4; t.cp('Run! The moths are coming!', { chase: true }); t.path(6, { quiet: true }); t.hurdles(2); t.hops(zigzag(4, .9).map(x => [x, .2])); t.path(5, { quiet: true, to: 0 }); t.hurdles(2); t.path(3);
  t.cp('Ride the last zip line to camp!'); t.path(4);
}

// --- the score ----------------------------------------------------------------------
// r is the play: how far it got, sparks, first-try answers, lives and seconds.
export function score(r) {
  const list = [['Trail walked', Math.round((r.far || 0) * 100)], ['Sparks', (r.got?.length || 0) * 5], ['Right first time', (r.right || 0) * 10]];
  if (r.home) list.push(['Lives left', r.lives * 25], ['Speed', Math.max(0, Math.round((300 - r.secs) / 2))]);
  return { list, total: list.reduce((n, [, v]) => n + v, 0) };
}

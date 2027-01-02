// The words and sums of Defend the Camp: the paths, the reports, the gangs, their tricks and the giant. Sentences stay short, and every report is useful tonight.
import { pick, int, shuffle, chance } from '../../js/chance.js';

// w: how many blocks wide the path is.
export const PATHS = { river: { name: 'The river', by: 'the river', w: 7 }, forest: { name: 'The forest', by: 'the forest', w: 6 }, hill: { name: 'The hill', by: 'the hill', w: 8 } };
// Each report rules out one path. The first two of each are plain, and the others have to be worked out.
export const REPORTS = {
  river: ['They will not cross the river. They do not want wet feet.', 'I watched the stepping stones all day. The raccoons will not go that way.', 'The water is very deep tonight. They will not go in deep water.', 'They cannot swim, and they are afraid of the water.'],
  forest: ['They will not come through the forest. There are too many thorns.', 'I looked between the trees. The raccoons will not go that way.', 'An owl sits in the tall trees. Raccoons do not go near an owl.', 'They want to stay under the open sky. They do not like tall trees.'],
  hill: ['They will not climb the hill. Their legs are tired.', 'I watched the rocky steps all day. The raccoons will not go that way.', 'They want to stay down low tonight. They do not like high places.', 'They have a heavy pot. They cannot carry it over the steps.']
};
// Why a report rules its path out, for a player who put it in the wrong place.
export const WHERE = { river: 'The water and the stepping stones are on the river path.', forest: 'The trees and the thorns are on the forest path.', hill: 'The steps and the high place are on the hill path.' };
export const GANGS = {
  run: { name: 'The runners', trick: 'nets', say: (n, h) => `${n} raccoons will run at us very fast. They can jump ${h} blocks high.` },
  stack: { name: 'The stackers', trick: 'drum', say: (n, h) => `They stand on each other's shoulders. They can reach ${h} blocks high.` },
  sneak: { name: 'The sneakers', trick: 'lanterns', say: (n, h) => `They hide in the dark and make no sound. They can climb ${h} blocks high.` },
  boss: { name: 'All the gangs', trick: null, say: (n, h) => `All ${n} raccoons are coming together! They can climb ${h} blocks high.` }
};
export const TRICKS = {
  nets: { name: 'Nets', text: 'If you run too fast to stop, you get caught in a net.', good: 'They ran too fast to stop. The nets caught them!' },
  drum: { name: 'A big drum', text: 'A loud noise makes a tower of raccoons wobble.', good: 'Boom! The tower wobbled and fell down!' },
  lanterns: { name: 'Lanterns', text: 'Nobody can hide next to a bright light.', good: 'The lanterns lit up the path. They had nowhere to hide!' }
};
// What went wrong with the wrong trick.
export const MISSED = { run: 'They ran so fast that nothing stopped them.', stack: 'Their tower did not fall, so they climbed over your wall.', sneak: 'It was still dark, so nobody saw them.' };

// The sums. Every one has a number from the 2, 3, 4, 5 or 10 times table, and can be done in his head.
export const wallSum = r => { const w = PATHS[r.path].w, h = r.reach + 1; return { skill: 'build', w, h, need: w * h, title: 'Build a wall', text: `${PATHS[r.path].name} path is ${w} blocks wide. Your wall must be ${h} blocks high.`, ask: 'How many blocks do you need for the whole wall?' }; };
// Before the blocks he works out the height, when the report only says how high they can climb. In one sum, that 1 more is easy to forget.
export const highSum = r => { const does = r.gang === 'run' ? 'jump' : r.gang === 'stack' ? 'reach' : 'climb'; return r.plain ? null : { skill: 'word', small: true, need: r.reach + 1, title: 'How high?', text: `The raccoons can ${does} ${r.reach} blocks high. Your wall must be 1 block higher than that.`, ask: 'How many blocks high must your wall be?', verb: ['Make it this high', 'high'], tip: `They can ${does} ${r.reach} blocks high. Add 1 more.`, how: `Work out ${r.reach} + 1.`, why: `${r.reach} + 1 = ${r.reach + 1}` }; };
// The sum goes with the trick that he picked, also when it is the wrong one for tonight.
export const trickSum = (r, trick) => {
  const nets = trick === 'nets', { n, each } = r.sum && GANGS[r.gang].trick === trick ? r.sum : nets ? { n: 12, each: 4 } : { n: 30, each: 5 }, need = n / each, help = { tip: `Count in ${each}s until you get to ${n}.`, how: `Work out ${n} ÷ ${each}.`, why: `${n} ÷ ${each} = ${need}`, skill: 'divide', need };
  return nets ? { ...help, title: 'Hang up the nets', text: `${n} raccoons are coming. Each net can hold ${each} raccoons.`, ask: 'How many nets do you need?', verb: ['Hang up the nets', 'net'] } : { ...help, title: 'Put up the lanterns', text: `The path is ${n} steps long. Each lantern lights up ${each} steps.`, ask: 'How many lanterns do you need?', verb: ['Put up the lanterns', 'lantern'] };
};
const NETS = [[12, 4], [15, 3], [16, 4], [20, 4], [20, 5], [18, 3], [12, 3]], LAMPS = [[30, 5], [40, 5], [24, 4], [28, 4], [35, 5], [24, 3]];

const others = path => Object.keys(PATHS).filter(p => p !== path);
// One raid. hard: how many of the two reports have to be worked out.
export function makeRaid(gang, path, reach, hard, sum, avoid = []) {
  const closed = shuffle(others(path)), think = shuffle([hard > 0, hard > 1]);
  const text = (p, t) => { const l = t ? REPORTS[p].slice(2) : REPORTS[p].slice(0, 2), free = l.filter(s => !avoid.includes(s)); return pick(free.length ? free : l); };
  return { gang, path, reach, sum: sum && { n: sum[0], each: sum[1] }, closed, say: closed.map((p, i) => text(p, think[i])) };
}
// The first three raids and the giant are always the same kind, so that each trick is met once. Only the words of the reports change.
export const FIRST = () => [{ ...makeRaid('run', 'river', 2, 0, [12, 4]), plain: true }, makeRaid('stack', 'forest', 3, 1, null), makeRaid('sneak', 'river', 4, 1, [30, 5]), makeRaid('boss', 'hill', 2, 2, null)];
// After that, three raids in a new order and the giant again.
export function nextRound(last) {
  const gangs = shuffle(['run', 'stack', 'sneak']), out = [];
  for (const g of [...gangs, 'boss']) { const was = out.at(-1)?.path || last, path = pick(Object.keys(PATHS).filter(p => p !== was)); out.push(makeRaid(g, path, g === 'boss' ? 2 : int(2, 4), g === 'boss' ? 2 : int(1, 2), g === 'run' ? pick(NETS) : g === 'sneak' ? pick(LAMPS) : null)); }
  return out;
}
// Another report about the same path, for a second try.
export const another = (path, not) => pick(REPORTS[path].filter(s => s !== not));

// --- the giant -----------------------------------------------------------------------------
export const SCARVES = { red: 0xe23b3b, blue: 0x3f7fe0, yellow: 0xffd23f, green: 0x3fa655, white: 0xffffff, orange: 0xff8a2a };
// A clue for the rows that are left, from the bottom up. Only one row fits it. `why` tells what is wrong with each of the others.
export function weakRow(rows, kind) {
  const n = rows.length, top = n - 1;
  if (kind === 'above') { const k = n - 3, right = n - 2; return { clue: `The weak row is above the ${rows[k]} row. It is not the top row.`, right: rows[right], why: c => { const i = rows.indexOf(c); return i === top ? 'That is the top row.' : i === k ? `The weak row is above the ${c} row. So it can't be the ${c} row.` : `That row is under the ${rows[k]} row.`; } }; }
  const k = int(1, n - 2), up = chance() < .5, right = k + (up ? 1 : -1), no = k - (up ? 1 : -1), place = no === 0 ? 'the bottom row' : no === top ? 'the top row' : `the ${rows[no]} row`;
  return { clue: `The weak row touches the ${rows[k]} row. It is not ${place}.`, right: rows[right], why: c => { const i = rows.indexOf(c); return i === no ? `The clue says that it is not ${place}.` : i === k ? `The weak row touches the ${c} row. So it can't be the ${c} row.` : `That row does not touch the ${rows[k]} row.`; } };
}

// --- what the camp can get, and the secret ----------------------------------------------------
export const GIFTS = { tower: 'A lookout tower', kitchen: 'A camp kitchen', flags: 'Flags and lights', slide: 'A big slide' };
export const SECRETS = [[['Moss', 'They ran past our sleeping bags. They only want food and pots. Why?']], [['Moss', 'Look! There is smoke behind the hill. Something smells like soup.']], [['Moss', 'A tiny raccoon waved at me! She looked hungry.']]];
export const SORRY = [['Tiny', 'Please stop! We are sorry. The river came into our kitchen and washed it all away.'], ['Tiny', 'We have so many little ones to feed. So we took your food and your pots.'], ['Moss', 'You only had to ask! We have soup for everybody.']];

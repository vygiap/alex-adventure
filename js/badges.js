// Scout badges: what each one asks for, how close the player is, and what it unlocks.
import { state } from './save.js';
import { ANIMALS, FORKS } from './story.js';
import { PALETTE } from './world.js';

const routes = FORKS.flatMap(f => f[1].map(r => r[0])), tame = Object.values(ANIMALS).filter(a => !a.extra), facts = tame.flatMap(a => a.facts).length;
const count = f => routes.filter(f).length, best = (id, hard) => state.best[id + (hard ? '-hard' : '')] || 0, stat = k => state.stats[k] || 0;
export const FAST = 240; // Seconds of running for a whole walk.
// look: the colour of the badge. have() is compared with of.
export const BADGES = [
  { id: 'path', name: 'Pathfinder', goal: 'Finish all 7 routes.', of: 7, have: () => count(r => best(r) || best(r, true)), look: 0x3f8a5a, prize: 'Red cape' },
  { id: 'star', name: 'Star Scout', goal: 'Win 3 stars on all 7 routes.', of: 21, have: () => routes.reduce((n, r) => n + Math.max(best(r), best(r, true)), 0), look: 0xe0a21c, prize: 'Gold cape' },
  { id: 'hard', name: 'Night Hawk', goal: 'Finish all 7 routes on the hard trail.', of: 7, have: () => count(r => best(r, true)), look: 0x27406b, prize: 'Crown' },
  { id: 'clean', name: 'Not a Scratch', goal: 'Walk from the start to camp and never lose a life.', of: 1, have: () => stat('clean'), look: 0x3f7fc4, prize: 'Blue cape' },
  { id: 'spark', name: 'Spark Collector', goal: 'Find every spark on your way in one whole walk.', of: 1, have: () => stat('sparks'), look: 0xd9480f, prize: 'Crystal block' },
  { id: 'quick', name: 'Quick Thinker', goal: 'Get 10 questions right in a row, first time.', of: 10, have: () => stat('row'), look: 0x7a68b8, prize: 'Wizard hat' },
  { id: 'build', name: 'Master Builder', goal: 'Count the blocks exactly right 3 times in one walk.', of: 3, have: () => stat('exact'), look: 0x9a6538, prize: 'Purple block' },
  { id: 'stone', name: 'Stone Hopper', goal: 'Cross number stones 5 times with no wrong jumps.', of: 5, have: () => stat('stones'), look: 0x5f7a86, prize: 'Night block' },
  { id: 'animal', name: 'Animal Friend', goal: `Find all ${facts} animal facts.`, of: facts, have: () => state.met.filter(id => !ANIMALS[id.split('-')[0]]?.extra).length, look: 0xb9805a, prize: 'Wombat ears' },
  { id: 'moth', name: 'Moth Dodger', goal: 'Escape the moths on the hard trail. Don\'t get caught!', of: 1, have: () => stat('dodge'), look: 0x5a6f9a, prize: 'Moth wings' },
  { id: 'fast', name: 'Lightning Legs', goal: `Run a whole walk in under ${FAST / 60} minutes. The clock stops while you read.`, of: 1, have: () => stat('fast'), look: 0xc9527a, prize: 'Gold block' },
  { id: 'daily', name: 'Daily Hero', goal: 'Finish 3 Daily Trails on 3 different days.', of: 3, have: () => Object.values(state.daily.days).filter(d => d.home).length, look: 0x1c5a4e, prize: 'Star cape' },
  { id: 'cave', name: 'Cave Explorer', goal: 'Finish Chapter 2: The Crystal Caves.', of: 1, have: () => +(!!state.caves && !state.skipped.includes(2)), look: 0x5a4a8a, prize: 'Miner\'s helmet' },
  { id: 'friend', name: 'Moth Friend', goal: 'Calm the giant moth without getting hit.', of: 1, have: () => stat('friend'), look: 0x8f7fd0, prize: 'Crystal cape' },
  { id: 'cart', name: 'Cart Champion', goal: 'Finish 5 cart rides without a bump.', of: 5, have: () => stat('cart'), look: 0x7a5230, prize: 'Mushroom hat' },
  { id: 'fire', name: 'Fire Walker', goal: 'Finish Chapter 3: The Fire Fields.', of: 1, have: () => +(!!state.fire && !state.skipped.includes(3)), look: 0xa8350a, prize: 'Flyer wings' },
  { id: 'zip', name: 'Cable Swinger', goal: 'Finish 3 cable rides without touching the fire.', of: 3, have: () => stat('zip'), look: 0xd9722e, prize: 'Goggles' },
  { id: 'toot', name: 'Whistle Master', goal: 'Scare the flyers away 10 times.', of: 10, have: () => stat('toot'), look: 0x5a6f3a, prize: 'Feather hat' },
  { id: 'marsh', name: 'Mist Walker', goal: 'Finish Chapter 4: The Misty Marsh.', of: 1, have: () => +(!!state.marsh && !state.skipped.includes(4)), look: 0x3f7a72, prize: 'Frog hat' },
  { id: 'clue', name: 'Detective', goal: 'Get 6 clue puzzles in the marsh right the first time.', of: 6, have: () => stat('clue'), look: 0x4a4f7a, prize: 'Detective hat' },
  { id: 'boat', name: 'River Racer', goal: 'Finish 3 boat rides without a bump.', of: 3, have: () => stat('boat'), look: 0x2f7fa8, prize: 'Lily cape' },
  { id: 'snow', name: 'Mountain Climber', goal: 'Finish Chapter 5: The Snowy Mountain.', of: 1, have: () => +(!!state.snow && !state.skipped.includes(5)), look: 0x3f7fa8, prize: 'Yeti hood' },
  { id: 'splat', name: 'Snowball Champion', goal: 'Win the snowball fight without getting hit.', of: 1, have: () => stat('splat'), look: 0x5a8fc0, prize: 'Bobble hat' },
  { id: 'sled', name: 'Sled Star', goal: 'Finish 3 sled rides without a bump.', of: 3, have: () => stat('sled'), look: 0xc9527a, prize: 'Snow cape' },
  { id: 'sky', name: 'Sky Walker', goal: 'Finish Chapter 6: The Sky Islands.', of: 1, have: () => +(!!state.sky && !state.skipped.includes(6)), look: 0x6f5fc0, prize: 'Cloud cape' },
  { id: 'giant', name: 'Giant Tamer', goal: 'Beat the Stone Giant without getting hit.', of: 1, have: () => stat('giant'), look: 0x6f7786, prize: 'Stone helmet' },
  { id: 'comet', name: 'Star Rider', goal: 'Finish 3 star rides without a bump.', of: 3, have: () => stat('comet'), look: 0xd9a21c, prize: 'Star hat' },
  { id: 'shade', name: 'Light Thrower', goal: 'Light up 15 shadow moths.', of: 15, have: () => stat('shade'), look: 0x3b2d5e, prize: 'Shadow wings' },
  { id: 'sea', name: 'Deep Diver', goal: 'Finish Chapter 7: The Deep Blue Bay.', of: 1, have: () => +(!!state.sea && !state.skipped.includes(7)), look: 0x2f7fa8, prize: 'Wave cape' },
  { id: 'octo', name: 'Octopus Friend', goal: 'Beat Tangle the octopus without getting hit.', of: 1, have: () => stat('octo'), look: 0xb4508a, prize: 'Octopus hat' },
  { id: 'whale', name: 'Whale Rider', goal: 'Finish 3 whale rides without a bump.', of: 3, have: () => stat('whale'), look: 0x3a6f9a, prize: 'Whale hat' },
  { id: 'knot', name: 'Knot Master', goal: 'Tie 15 octopus arms in knots.', of: 15, have: () => stat('knot'), look: 0x1c5a4e, prize: 'Captain\'s hat' },
  { id: 'desert', name: 'Desert Explorer', goal: 'Finish Chapter 8: The Whispering Desert.', of: 1, have: () => +(!!state.desert && !state.skipped.includes(8)), look: 0xc9803a, prize: 'Sand cape' },
  { id: 'worm', name: 'Worm Whisperer', goal: 'Calm Rumble the sand worm without getting hit.', of: 1, have: () => stat('worm'), look: 0xd98a5a, prize: 'Nightcap' },
  { id: 'dune', name: 'Dune Rider', goal: 'Finish 3 rides on Rumble without a bump.', of: 3, have: () => stat('dune'), look: 0xe0a83c, prize: 'Desert scarf' },
  { id: 'song', name: 'Bell Ringer', goal: 'Get 5 lullabies right the first time.', of: 5, have: () => stat('song'), look: 0x4a6fb8, prize: 'Golden bell hat' },
  { id: 'castle', name: 'Castle Escaper', goal: 'Finish Chapter 9: Escape the Castle.', of: 1, have: () => +(!!state.castle && !state.skipped.includes(9)), look: 0x6b6878, prize: 'Royal cape' },
  { id: 'trick', name: 'Clever Fox', goal: 'Trick Sir Clank without one mistake.', of: 1, have: () => stat('trick'), look: 0xd9722e, prize: 'Knight\'s helmet' },
  { id: 'nohint', name: 'Puzzle Master', goal: 'Escape the castle without asking for a hint.', of: 1, have: () => stat('nohint'), look: 0x4a4f7a, prize: 'Jester hat' },
  { id: 'chests', name: 'Treasure Hunter', goal: 'Open the hidden chest in all 8 older chapters.', of: 8, have: () => state.chests.length, look: 0xb9822a, prize: 'Treasure cape' },
  { id: 'train', name: 'Train Stopper', goal: 'Finish Chapter 10: Runaway Train.', of: 1, have: () => +(!!state.train && !state.skipped.includes(10)), look: 0x3f8f5a, prize: 'Green cape' },
  { id: 'signal', name: 'Signal Reader', goal: 'Get all three junctions right the first time, in one ride.', of: 1, have: () => stat('signal'), look: 0xd64933, prize: 'Driver\'s cap' },
  { id: 'parcel', name: 'Parcel Hero', goal: 'Stop the train with all 12 parcels still on it.', of: 1, have: () => stat('parcel'), look: 0xb9823f, prize: 'Parcel cape' },
  { id: 'mole', name: 'Mole\'s Friend', goal: 'Give Digby his glasses without getting hit.', of: 1, have: () => stat('mole'), look: 0x6a5560, prize: 'Mole hat' }
];
export const won = id => state.badges.includes(id);
// Badges that were just earned.
export function earned() { const l = BADGES.filter(b => !won(b.id) && b.have() >= b.of); state.badges.push(...l.map(b => b.id)); return l; }

// --- things to wear and build with ------------------------------------------------------
export const CAPES = { path: [0xd64933], clean: [0x3f7fc4], star: [0xffc247], daily: [0x27306b, 'stars'], moth: [0xe8f2ff, 'wings'], friend: [0x5fd0f0, 'stars'], fire: [0xd9722e, 'wings'], boat: [0x4f9a4c, 'stars'], sled: [0xf4f8fa, 'stars'], sky: [0xb9a8f0, 'stars'], shade: [0x3b2d5e, 'wings'], sea: [0x2f8fb8, 'stars'], desert: [0xe8b65a, 'stars'], castle: [0x7a2f8a, 'stars'], chests: [0xe0a21c, 'stars'], train: [0x3f8f5a, 'stars'], parcel: [0xc98f52, 'stars'] };
export const HATS = { hard: 'crown', quick: 'wizard', animal: 'ears', cave: 'helmet', cart: 'mushroom', zip: 'goggles', toot: 'feather', marsh: 'frog', clue: 'detective', snow: 'yeti', splat: 'bobble', giant: 'stone', comet: 'star', octo: 'octopus', whale: 'whale', knot: 'captain', worm: 'nightcap', dune: 'turban', song: 'bell', trick: 'knight', nohint: 'jester', signal: 'driver', mole: 'mole' };
const BLOCKS = { gold: 'fast', purple: 'build', night: 'stone', crystal: 'spark' };
// The castle blocks are in the hidden chests of Chapters 1 to 8.
export const CHEST = ['castle wall', 'window', 'flag', 'door', 'tower roof', 'iron gate', 'banner', 'torch'];
export const blocks = () => PALETTE.map((b, i) => [i, ...b]).filter(([, name]) => name === 'track' ? state.trophies.includes('train') : CHEST.includes(name) ? state.chests.includes(CHEST.indexOf(name) + 1) : !BLOCKS[name] || won(BLOCKS[name]));

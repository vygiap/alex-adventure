// The words of Survival Island: the nights, their signs, the guide and the letters. Sentences stay short, and every one is useful tonight.
export const NIGHTS = {
  wind: { name: 'A windy night', short: 'windy', why: 'Fast clouds and hiding birds mean a strong wind. The flag moves with the wind.', need: ['wall'], guide: ['Fast clouds mean that a strong wind is near.', 'A flag shows which way the wind blows. Birds hide from a strong wind.'], prep: 'Build a wall on the side that the wind comes from.' },
  cold: { name: 'A cold night', short: 'cold', why: 'With no clouds and no wind, the night gets cold.', need: ['wood', 'blanket'], guide: ['Clouds keep the island warm, like a blanket.', 'With no clouds and no wind, the night is cold.'], prep: 'You need firewood and a blanket.' },
  tide: { name: 'A very high sea', short: 'high sea', why: 'A full moon pulls the sea up. The wet lines climb higher each night.', need: ['boxes'], guide: ['A full moon pulls the sea high up the beach.', 'Wet lines on the sand show where the sea stopped.'], prep: 'Move the food boxes higher than the sea will climb.' }
};
// Each day has three signs. Two of them prove what is coming, and one does not. from: where the wind comes from. lines: the wet lines on the beach.
export const DAYS = {
  wind: [
    { from: 'rocks', flag: 'jungle', signs: { sky: ['Clouds race across the sky. They do not stop.', 1], flag: ['The flag points to the jungle. The palm trees bend that way too.', 1], beach: ['A crab sleeps on a warm rock.', 0] } },
    { from: 'jungle', flag: 'rocks', signs: { sky: ['No birds are flying today. They hide behind the rocks.', 1], flag: ['The flag does not hang down. It points to the rocks.', 1], beach: ['The sea stopped at step 2 last night. It is not high.', 0] } },
    { from: 'rocks', flag: 'jungle', signs: { sky: ['The clouds rush past. The birds hide in the trees.', 1], flag: ['The flag points to the jungle, and it shakes.', 1], beach: ['There are pink shells on the sand.', 0] } }],
  cold: [
    { signs: { sky: ['The sky is clear. There is not one cloud.', 1], flag: ['The flag hangs down. There is no wind.', 1], beach: ['A crab sits on a rock. It is eating seaweed.', 0] } },
    { signs: { sky: ['I looked for clouds all morning. I did not find any.', 1], flag: ['The palm leaves do not move. The flag is still.', 1], beach: ['The sea stopped at step 2 last night. It is not high.', 0] } },
    { signs: { sky: ['The sky is blue all over. I cannot see any clouds.', 1], flag: ['The flag hangs down. The palm trees do not bend.', 1], beach: ['There are pink shells on the sand.', 0] } }],
  tide: [
    { lines: [3, 6, 9], signs: { sky: ['The moon was almost full last night. Tonight it will be full.', 1], flag: ['The flag moves a little. The wind is soft.', 0], beach: ['The sea stopped at step 3, then step 6, then step 9.', 1] } },
    { lines: [4, 6, 8], signs: { sky: ['The moon is not thin now. Tonight it will be big and round.', 1], flag: ['The flag moves a little. The wind is not strong.', 0], beach: ['The sea stopped at step 4, then step 6, then step 8.', 1] } },
    { lines: [2, 5, 8], signs: { sky: ['The moon gets bigger each night. Tonight it will be full.', 1], flag: ['There is a soft wind. The flag moves a little.', 0], beach: ['The sea stopped at step 2, then step 5, then step 8.', 1] } }]
};
export const PLACES = { sky: 'The sky', flag: 'The flag', beach: 'The beach' };
export const SIDES = { rocks: 'the rocks', jungle: 'the jungle', sea: 'the sea' };
// The jobs. suns: how much daylight each one uses.
export const JOBS = {
  wood: { name: 'Stack firewood', suns: 1, where: 'Go to the woodpile' },
  blanket: { name: 'Weave a leaf blanket', suns: 2, where: 'Go to the leaf mat' },
  wall: { name: 'Build a wind wall', suns: 2, where: 'Choose a side for the wall' },
  boxes: { name: 'Move the food boxes', suns: 1, where: 'Go to the food boxes' },
  food: { name: 'Find food', suns: 1, where: 'Pick up 5 coconuts' },
  pools: { name: 'Explore the rock pools', suns: 2, where: 'Go to the rock pools' }
};
// Each sum: what is told, what is asked, the answer, and two steps of help. n is how often this kind of night has come.
const pickOf = (l, n) => l[n % l.length];
export const SUMS = {
  wall: n => { const [w, h] = pickOf([[6, 3], [7, 3], [8, 3]], n); return { skill: 'build', w, h, title: 'Build a wind wall', text: `The wall is ${w} blocks wide and ${h} blocks high.`, ask: 'How many blocks do you need?', need: w * h, tip: `There are ${h} rows with ${w} blocks in each. Count in ${h}s.`, how: `Work out ${h} × ${w}.`, why: `${h} × ${w} = ${w * h}`, verb: ['Take blocks', 'block'], do: 'Slide your finger to build the wall.' }; },
  wood: n => { const [a, b] = pickOf([[4, 6], [5, 8], [4, 7], [3, 8], [5, 6]], n); return { skill: 'table', title: 'Stack firewood', text: `The fire burns ${a} logs an hour. The night is ${b} hours long.`, ask: 'How many logs do you need?', need: a * b, tip: `Each hour needs ${a} logs. Count in ${a}s.`, how: `Work out ${b} × ${a}.`, why: `${b} × ${a} = ${a * b}`, verb: ['Take the logs', 'log'], do: 'Slide your finger to stack the logs.' }; },
  blanket: n => { const [r, c] = pickOf([[5, 7], [3, 6], [4, 6], [5, 6]], n); return { skill: 'shape', rows: r, cols: c, title: 'Weave a leaf blanket', text: `The blanket has ${r} rows. Each row has ${c} leaves.`, ask: 'How many leaves do you need?', need: r * c, tip: `Count in ${r}s, or count in ${c}s.`, how: `Work out ${r} × ${c}.`, why: `${r} × ${c} = ${r * c}`, verb: ['Take the leaves', 'leaf'], do: 'Slide your finger to weave the leaves.' }; },
  boxes: (n, lines) => lines ? { skill: 'pattern', title: 'How high will the sea climb?', text: `The sea stopped at step ${lines[0]}, then step ${lines[1]}, then step ${lines[2]}.`, ask: 'Which step will the sea reach tonight?', need: lines[2] * 2 - lines[1], tip: 'How many steps does the sea climb each night?', how: `It climbs ${lines[1] - lines[0]} more steps each night. Work out ${lines[2]} + ${lines[1] - lines[0]}.`, why: `${lines[2]} + ${lines[1] - lines[0]} = ${lines[2] * 2 - lines[1]}`, verb: ['That is my answer', 'step'] }
    : { skill: 'table', title: 'Move the food boxes', text: 'There are 6 boxes. Each box holds 3 coconuts.', ask: 'How many coconuts will you carry?', need: 18, tip: 'Count in 3s, six times.', how: 'Work out 6 × 3.', why: '6 × 3 = 18', verb: ['That is my answer', 'coconut'] }
};
// Rock pools. Each pool has two things in it. The bottle's pool is found by joining two facts.
export const POOLS = [
  { clue: 'The bottle is next to a red starfish. It is not in the pool with the crab.', pools: [['star', 'crab'], ['star', 'shell'], ['shell', 'crab']], right: 1 },
  { clue: 'The bottle is in a pool with a blue shell. There is no starfish in it.', pools: [['shell', 'crab'], ['star', 'shell'], ['star', 'crab']], right: 0 },
  { clue: 'The bottle is not with the shell. It is next to a crab.', pools: [['star', 'shell'], ['shell', 'crab'], ['star', 'crab']], right: 2 }
];
export const LETTERS = ['I drew a map of this island. Today the beach is in a new place!', 'The ground is warm here. In the morning it hums.', 'Warm air comes out of the cave. It stops. Then it comes out again.'];
// The logbook in the evening of his story: which sentence tells what the whole day was about?
export const LOGBOOK = {
  wind: { good: 'I saw that wind was coming and built a wall.', bad: 'I was not ready for the strong wind.' },
  cold: { good: 'I saw that it would be cold and kept the camp warm.', bad: 'I was not ready for the cold night.' },
  tide: { good: 'I saw that the sea would climb and saved the food.', bad: 'I was not ready when the sea came up.' }
};
export const SMALL = ['I saw a crab on the beach.', 'Moss sat next to the fire.', 'There are palm trees on the island.', 'The sand is yellow.'];
export const SEE = {
  wind: { good: 'The wind hit your wall. The tent is safe!', bad: { none: 'There was no wall. The wind took the roof of the tent.', side: 'The wall was on the wrong side. The wind took the roof of the tent.' } },
  cold: { good: 'The fire burned all night. You and Moss were warm!', bad: { wood: 'The fire went out. Frost came into the camp.', blanket: 'The fire burned, but you had no blanket. It was a cold sleep.', both: 'There was no fire and no blanket. Frost came into the camp.' } },
  tide: { good: 'The sea climbed high, but the food boxes were higher!', bad: { none: 'The sea took the food boxes.' } }
};

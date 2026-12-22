// All the words and numbers for chapter 1. {hero} becomes the player's scout name.
// Change the story here without touching the game code.

// Short speech, shown one bubble at a time: [who, words].
export const TALK = {
  start: [['Moss', 'There you are, {hero}! I\'m Moss. I dig first and think later. The bus has gone, and camp is on the far side of this forest.'],
    ['Moss', 'See the beacon on that mountain? Six embers burn inside it. As long as it glows, nobody gets lost. Come on!']],
  dark: [['Moss', 'Wait. The beacon! One by one, the embers are vanishing!'], ['Moss', 'Three whistles, far away. Somebody is lost out there, just like us. We must find our own way now.']],
  torch: [['Moss', 'Look, a head torch with a label. "For any scout who is lost in the dark." That\'s us! And that silver dust goes deeper into the forest.']],
  rope: [['Moss', 'Somebody left a climbing rope here too. Take it! Now, one last ride. I can see the campfire from up here!']]
};

// Longer reading. These pages go in the notebook.
export const PAGES = {
  hut: { title: 'The ranger\'s hut', text: [
    'The ranger\'s hut was empty, but the kettle was still warm. Two mugs sat on the table. One was full. The other had been knocked over, and tea dripped slowly onto the floor.',
    '"Somebody left in a hurry," said Moss, sniffing the puddle.',
    'By the door hung one large raincoat. Beside it was a small, empty hook. A trail of silver dust led out into the dark.'] },
  beacon: { title: 'What we know about the beacon', text: [
    'Six embers burn inside the beacon. Without them, nobody can find camp in the dark.',
    'Tonight the embers vanished, and then a whistle blew three times.'] },
  chest: { title: 'The locked chest', text: [
    'Pale moths circled in the clearing, and their wings gave off a soft silver light. Beside the path sat a wooden chest. It had three dials and a message carved into the lid.',
    '"My first number is the mugs on the ranger\'s table. My second is the embers that burn in the beacon. My last is the times the whistle blew."'] },
  ember: { title: 'One ember, one note', text: [
    'Click! Warm orange light spilled out. There lay one of the six embers, wrapped carefully in moss so it wouldn\'t scratch.',
    'Under it was a note in small, wobbly writing. "Too bright! Round and round they fly, and they never get home. I am sorry. The others are somewhere safe."'] },
  back: { title: 'Back at the campfire', text: [
    '"You made it!" Ranger Hazel was at the campfire, puffing hard. "I left my hut the moment the beacon went dark," she said. "I even spilled my tea!"',
    'She held the ember up to the light. Then she looked around the circle of faces, and her smile faded. "Has anybody seen Wren?"',
    'Nobody had.'] }
};

// Animals on the trail. Running up to one shows its fact, and the notebook keeps it.
export const ANIMALS = {
  cow: { name: 'Cow', facts: ['No two spotted cows have the same pattern.', 'A cow has one big stomach with four parts.', 'Cows feel calmer when a friend is close by.', 'A cow chews its food, swallows it, then brings it back up to chew again!'] },
  chicken: { name: 'Chicken', facts: ['Chickens roll in dust to keep their feathers clean.', 'Chickens are distant relatives of Tyrannosaurus rex.', 'A hen clucks to her chicks while they are still inside their eggs.', 'Chickens have one alarm for danger in the sky and another for danger on the ground.'] },
  kangaroo: { name: 'Kangaroo', facts: ['A group of kangaroos is called a mob.', 'A newborn joey is about as big as a jellybean.', 'A kangaroo uses its tail like an extra leg when it walks slowly.', 'Kangaroos are very good swimmers.'] },
  wombat: { name: 'Wombat', facts: ['Wombats do poos shaped like cubes!', 'A mother wombat\'s pouch faces backwards, so dirt stays out when she digs.', 'A wombat can run faster than most people.', 'A wombat\'s front teeth never stop growing.'] }
};

// Signs on the trail. The way forward is in the words.
export const SIGNS = {
  stones: { title: 'Stepping stones', text: ['The old scouts left numbers here.', 'Jump on the {t} times table. The others sink!'] },
  fork1: { title: 'Two paths', text: ['Welcome, scouts! Both paths lead to my hut. Choose the one that suits you. From Ranger Hazel and Wren, my helper.',
    'The Stream path is for scouts who know their times tables. It ends with a ride on the rafts.',
    'The Giants path climbs over fallen trees. It is for scouts with good balance and quick feet.'] },
  fork2: { title: 'Three paths', text: ['The Waterfall path is wet and loud. Rafts slide past the falls, then numbered stones cross the pool.',
    'The Tunnels were dug by wombats. They are low and dark, and a stone door asks every visitor a question.',
    'The Treetops path is the highest. Read the sign at the towers with care. If you are not afraid of heights, a flying fox waits at the end.'] },
  fork3: { title: 'The mountain', text: ['These are the hardest paths in Blockwood. Take your time.',
    'On the Cliff path, logs roll down the hill and old planks fall away behind you. It needs quick feet.',
    'The Ravine path is slower, but it is full of tricks. Only a scout who reads well and knows the 6 times table should go that way.'],
    hard: ['These are the hardest paths in Blockwood. Take your time.', 'On the Cliff path, logs roll down the hill and old planks fall away behind you. It needs quick feet.',
    'The Ravine path is slower, but it is full of tricks. Only a scout who reads well and knows the 8 times table should go that way.'] },
  towers: { title: 'Three towers', text: ['The tower with the flag looks grand, but its top crate is loose.', 'Somebody spilled soapy water all over the blue tower this morning.', 'The last tower is old and plain. Scouts have climbed it safely for fifty years.'],
    kinds: [{ cols: [0xa8713f], flag: true, why: 'CRACK! The top crate was loose. What did the sign say about the flag?' }, { cols: [0x3f7fc4], why: 'Wheee, splash! Soapy crates are slippery. Read the sign again.' }, { cols: [0x8f8a80, 0x857f74], safe: true }] },
  bridges: { title: 'Three bridges', text: ['The bridge with lanterns was built for a party. Nobody has changed its boards since, and they are rotten.',
    'Wombats have been digging under the bridge with flowers.', 'The first boards of the last bridge are missing, so you must jump to reach it. After that, it has never let anyone down.'],
    kinds: [{ lamps: true, why: 'SNAP! Rotten boards. The sign warned you about the lanterns.' }, { flowers: true, why: 'Down it goes! What had the wombats been doing there?' }, { gap: true, safe: true }] },
  gates: { title: 'The stone door', goal: 'Run into the door with the right number', text: ['Nine lanterns light the tunnels, and every lantern needs 3 candles.', 'How many candles is that altogether? Run into that door.'],
    answer: 27, wrong: [12, 24], yes: '9 lanterns with 3 candles each is 27 candles.', no: n => n === 12 ? '12 is 9 + 3. Every one of the 9 lanterns needs 3 candles.' : '24 candles is enough for 8 lanterns. There are 9.' },
  gatesHard: { title: 'The stone door', goal: 'Run into the door with the right number', text: ['Eight lanterns light the tunnels. Each one needs 6 candles, but 5 candles are already here.', 'How many more candles do we need? Run into that door.'],
    answer: 43, wrong: [48, 53], yes: '8 × 6 = 48, and 48 − 5 = 43.', no: n => n === 48 ? '48 is all the candles. Did you notice that some are already here?' : 'Some candles are already here. Will you need more or fewer?' },
  fox: { title: 'The last flying fox', goal: 'Run into the door with the right number', text: ['This flying fox needs 40 metres of rope.', 'Rope comes in coils of 5 metres. How many coils is that? Run into that door.'],
    answer: 8, wrong: [6, 9], yes: '8 coils of 5 metres make 40 metres. Hold on tight!', no: n => `${n} coils make ${n * 5} metres. We need exactly 40.` },
  foxHard: { title: 'The last flying fox', goal: 'Run into the door with the right number', text: ['This flying fox needs 56 metres of rope.', 'Rope comes in coils of 8 metres. How many coils is that? Run into that door.'],
    answer: 7, wrong: [6, 8], yes: '7 coils of 8 metres make 56 metres. Hold on tight!', no: n => `${n} coils make ${n * 8} metres. We need exactly 56.` }
};
// The seven routes, in the order the forks appear.
export const FORKS = [['The edge of the forest', [['stream', 'Stream'], ['giants', 'Giants']]], ['The deep forest', [['falls', 'Waterfall'], ['tunnels', 'Tunnels'], ['trees', 'Treetops']]], ['The mountain', [['cliff', 'Cliff'], ['ravine', 'Ravine']]]];

export const WORDS = {
  beacon: 'A bright light on a high place that helps people find their way.',
  embers: 'Small glowing pieces left from a fire.', ember: 'A small glowing piece left from a fire.',
  grand: 'Big and fancy.', loose: 'Not fixed firmly in place.', plain: 'Simple, with nothing fancy.', soapy: 'Covered in soap, so it is slippery.',
  rotten: 'So old and damp that it breaks easily.', coils: 'Loops of rope wound into a circle.', altogether: 'In total, when you count everything.',
  vanished: 'Disappeared suddenly.', vanishing: 'Disappearing.', sparkles: 'Shines with tiny flashes of light.',
  hurry: 'A rush to do something quickly.', dripped: 'Fell in small drops.', sniffing: 'Breathing in through the nose to smell something.',
  circled: 'Moved around and around.', clearing: 'An open space in the middle of trees.', fern: 'A green plant with feathery leaves.',
  carved: 'Cut into wood or stone.', dials: 'Round parts that you turn to choose a number.', wobbly: 'Shaky and not straight.',
  spilled: 'Let something pour out by accident.', faded: 'Slowly went away.', puffing: 'Breathing fast after hard work.'
};

// Sentences in the hut page, matched by how they start.
export const HUT = {
  proof: { ask: 'How many people were here? Tap 2 sentences that prove there were two.',
    good: { 'Two mugs': 'Two mugs means two people were having a drink.',
            'By the door': 'One large raincoat belongs to somebody big.',
            'Beside it': 'A small hook must be for somebody small, so there is a second person.' },
    no: { 'The ranger': 'That tells us they left a short time ago, but not how many people there were.',
          'One was': 'That is about the mugs. Which sentence tells you how many mugs?',
          'The other': 'That tells us somebody rushed. Which sentence tells you how many mugs?',
          '"Somebody left': 'I was guessing why. We need proof of how many.',
          'A trail': 'That tells us where to go next. We need proof of how many.' } },
  hook: { ask: 'Think about the small, empty hook. What does it tell you?',
    options: ['The ranger lost her raincoat.', 'Somebody small took a coat and went out.', 'It was a warm, dry night.'], answer: 1,
    wrong: 'Read the last part again. The large coat is still there. What is missing, and who would it fit?' }
};

export const ORDER = [
  'The beacon went dark and a whistle blew.',
  'Two mugs and an empty hook were found in the hut.',
  'An ember was hidden in a chest on the mountain.',
  'The last flying fox flew all the way down to camp.'
];

export const GUESS = { ask: 'Who do you think wrote the wobbly note? There is no wrong answer yet. Choose what the clues tell you.',
  options: ['Wren, the ranger\'s helper', 'Ranger Hazel', 'Somebody we haven\'t met'] };

export const SKILLS = {
  stones: ['Maths', 'Times tables on the stepping stones'],
  gates: ['Maths', 'Solving a word problem to pick a door'],
  signs: ['Reading', 'Using a sign to choose the safe way'],
  proof: ['Reading', 'Finding proof in the text'],
  hook: ['Reading', 'Working out what a clue means'],
  lock: ['Reading', 'Remembering and looking back for details'],
  order: ['Reading', 'Putting the story in order']
};

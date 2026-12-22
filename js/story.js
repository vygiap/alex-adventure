// All the words and numbers for chapter 1. {hero} becomes the player's scout name.
// Change the story here without touching the game code.

// Short speech, shown one bubble at a time: [who, words].
export const TALK = {
  start: [['Moss', 'Hi {hero}! I\'m Moss. Camp is on the other side of this forest.'],
    ['Moss', 'See the beacon on that mountain? Six embers burn inside it. It helps us find our way.'],
    ['Moss', 'Cows and chickens are friendly. But if you see a red mark over an animal, don\'t touch it!']],
  dark: [['Moss', 'Oh no! The beacon went dark. The embers are gone!'], ['Moss', 'Did you hear that? Three whistles. Somebody is lost out there.']],
  torch: [['Moss', 'Look, a head torch! Now we can see in the dark. Three doors ahead hide three keys. Let\'s find them.']],
  build: [['Moss', 'The bridge is gone! Let\'s use your blocks to build a new one.'], ['Moss', 'Work out how many blocks we need. If you get it exactly right, I will give them all back!']],
  rope: [['Moss', 'I can see the campfire! But look behind you. The moths want the ember. RUN!']]
};

// Short pages. They also go in the notebook.
export const PAGES = {
  beacon: { title: 'The beacon', text: ['Six embers burned inside the beacon. Tonight they vanished. Then a whistle blew three times.'] },
  hut: { title: 'The ranger\'s hut', text: ['The hut is empty, but the kettle is still warm.', 'Two mugs sit on the table. One big coat hangs by the door. Next to it is a small, empty hook.'] },
  chest: { title: 'The locked chest', text: ['A wooden chest! Silver moths fly around it.', 'It has three locks, and you have three keys. Click, click, click!'] },
  ember: { title: 'One ember, one note', text: ['Inside is a warm, glowing ember. Under it is a note in small, wobbly writing.', '"Too bright! They fly round and round and never get home. I am sorry."'] },
  back: { title: 'Back at the campfire', text: ['"You made it!" says Ranger Hazel. She looks around the campfire, and her smile fades.', '"Has anybody seen Wren?" Nobody has.'] }
};

// Questions about the story: the first option is always the right one. The hint comes after a first mistake.
const Q = (skill, clue, ask, options, why, level) => ({ skill, clue, ask, options, why, level }), H = (hint, q) => ({ ...q, hint });
export const ASK = {
  hut: [H('A kettle goes cold after a while', Q('infer', 'The kettle is still warm.', 'When did they leave?', ['A few minutes ago', 'Last week', 'Last year'], 'A kettle goes cold quickly, so they just left')),
    H('The big coat is still here. Which coat is gone?', Q('infer', 'One big coat is here. The small hook is empty.', 'Who put on a coat and left?', ['Somebody small', 'Somebody big', 'Nobody'], 'The small coat is gone, so somebody small took it'))],
  // One question for each key door.
  keys: [H('Think of the table in the hut. Two people had a drink', Q('recall', '', 'How many mugs were in the hut?', ['2', '4', '1'], 'Two mugs sat on the table')),
    H('Remember the whistle: peep, peep, peep', Q('recall', '', 'How many times did the whistle blow?', ['3', '1', '6'], 'The whistle blew three times')),
    H('It is more than five', Q('recall', '', 'How many embers burned in the beacon?', ['6', '3', '10'], 'Moss told you: six embers burned in the beacon'))],
  ember: [H('What was flying around the chest?', Q('infer', '"Too bright! They fly round and round and never get home."', 'Who is the note talking about?', ['The moths', 'The cows', 'The scouts'], 'Moths fly round and round a bright light'))]
};
// Short reading questions for the gates, from level 1 (easiest) to level 3.
export const READING = [
  Q('infer', 'Tilly puts on her boots and takes an umbrella.', 'What is the weather like?', ['Rainy', 'Hot and sunny', 'Snowy'], 'Boots and an umbrella keep you dry in the rain', 1),
  Q('infer', 'Sam yawns and climbs into his sleeping bag.', 'How does Sam feel?', ['Tired', 'Hungry', 'Angry'], 'People yawn when they are tired', 1),
  Q('predict', 'The marshmallow is too close to the fire.', 'What will happen next?', ['It will burn', 'It will freeze', 'It will grow'], 'Fire is very hot, so the marshmallow will burn', 1),
  Q('infer', 'Moss\'s tummy rumbles. He looks at the sandwiches.', 'What does Moss want?', ['Some food', 'A nap', 'A bath'], 'A rumbling tummy means he is hungry', 1),
  Q('words', 'The path was slippery after the rain.', 'What does "slippery" mean?', ['Easy to slide on', 'Very long', 'Full of trees'], 'Wet paths make your feet slide', 1),
  Q('infer', 'Wombats do poos shaped like cubes.', 'Which one looks like a wombat poo?', ['A dice', 'A ball', 'A banana'], 'A dice is a cube', 1),
  Q('predict', 'Dark clouds are coming. The tent is still in its bag.', 'What should the scouts do now?', ['Put up the tent', 'Go for a swim', 'Water the plants'], 'The tent will keep them dry when it rains', 1),
  Q('words', 'The tiny chick was fragile.', 'What does "fragile" mean?', ['Easily hurt', 'Very loud', 'Very fast'], 'Something fragile can be hurt or broken easily', 1),
  Q('infer', 'Ana\'s hands shook. She held the rope very tightly and did not look down.', 'How does Ana feel?', ['Scared', 'Bored', 'Sleepy'], 'Shaking hands and holding tight show that she is scared', 2),
  Q('infer', 'Everyone clapped. Sam\'s cheeks went red and he looked at his shoes.', 'How does Sam feel?', ['Shy', 'Angry', 'Hungry'], 'Red cheeks and looking down show that he is shy', 2),
  Q('predict', 'Tilly left the food box open. A possum is watching from a tree.', 'What will probably happen?', ['The possum will take food', 'The possum will cook dinner', 'The box will close itself'], 'Possums love an easy snack', 2),
  Q('words', 'Moss was reluctant to jump into the icy creek.', 'What does "reluctant" mean?', ['Not wanting to', 'Very excited', 'Too late'], 'Icy water is not nice, so Moss did not want to jump', 2),
  Q('main', 'Ants carry food. Ants dig tunnels. Ants look after their eggs.', 'What is this mostly about?', ['Ants work hard', 'Ants are tiny', 'Ants can bite'], 'Every sentence tells you about a job that ants do', 2),
  Q('infer', 'A mother wombat\'s pouch faces backwards.', 'Why does that help when she digs?', ['Dirt stays out', 'She runs faster', 'She can see better'], 'She kicks dirt back, and it does not fall into the pouch', 2),
  Q('main', 'Pack water. Wear a hat. Tell an adult where you are going.', 'What is this mostly about?', ['Staying safe on a walk', 'Cooking dinner', 'Buying a new hat'], 'All three steps keep you safe on a walk', 2),
  Q('infer', 'The campfire is only grey ash. The ash is cold.', 'What do we know?', ['The fire went out long ago', 'The fire is just starting', 'The fire is very hot'], 'Ash stays warm for hours, so cold ash means a long time', 2),
  Q('main', 'Cows give milk. Hens lay eggs. Sheep give wool.', 'What is this mostly about?', ['Animals give us useful things', 'Hens are noisy', 'Milk is white'], 'Every sentence tells you what an animal gives us', 1),
  Q('predict', 'Sam ties one end of the rope. He forgets to tie the other end.', 'What will happen to the rope bridge?', ['It will fall', 'It will get longer', 'It will turn blue'], 'A bridge needs both ends tied', 1),
  Q('main', 'First Tilly found dry sticks. Next she made a small pile. Then Hazel lit the fire.', 'What is this mostly about?', ['Making a campfire', 'Finding a lost stick', 'Going to bed'], 'Each step helps to make the campfire', 3),
  Q('main', 'Owls have big eyes that see well at night. Their feathers make no sound. They can hear a mouse under leaves.', 'What is this mostly about?', ['Why owls are good at hunting', 'Why mice hide', 'What feathers are made of'], 'Big eyes, quiet wings and good ears all help an owl hunt', 3),
  Q('main', 'Ana got lost, but she did not run. She sat down and blew her whistle. Soon her leader found her.', 'What is the best title?', ['Ana stays safe', 'The loud whistle shop', 'Ana runs home'], 'Ana did the safe thing, and it worked', 3),
  Q('predict', 'The creek was low this morning. It has rained hard all day. The scouts want to walk back across.', 'What will they probably find?', ['The water is deeper', 'The creek is dry', 'The creek is frozen'], 'A lot of rain makes a creek deeper', 3),
  Q('predict', 'Moss dug under the fence last night, and the night before. Tonight there is a carrot on the other side.', 'What will Moss probably do?', ['Dig under the fence', 'Jump over the moon', 'Paint the fence'], 'He has done it twice, and now there is a carrot too', 3),
  Q('infer', 'Sam looked at the last sandwich. He looked at Tilly, who had dropped hers. He slid the plate across to her.', 'What is Sam like?', ['Kind', 'Greedy', 'Angry'], 'He gave away the last sandwich', 3),
  Q('infer', '"I am not scared," said Tilly. Her torch shook in her hand, and she moved closer to Hazel.', 'How does Tilly really feel?', ['Scared', 'Brave', 'Bored'], 'Her words say one thing, but her shaking hand shows another', 3),
  Q('words', 'The tent was enormous. All twenty scouts fitted inside, and there was still room for their bags.', 'What does "enormous" mean?', ['Very big', 'Very old', 'Very wet'], 'Twenty scouts and their bags only fit in a very big tent', 3)
];

// Animals on the trail. The notebook keeps their facts. A touch from a wild one costs a life, and `tip` says how to get past it.
export const ANIMALS = {
  cow: { name: 'Cow', facts: ['No two spotted cows have the same pattern.', 'A cow has one big stomach with four parts.', 'Cows feel calmer when a friend is close by.', 'A cow chews its food, swallows it, then brings it back up to chew again!'] },
  chicken: { name: 'Chicken', facts: ['Chickens roll in dust to keep their feathers clean.', 'Chickens are distant relatives of Tyrannosaurus rex.', 'A hen clucks to her chicks while they are still inside their eggs.', 'Chickens have one alarm for danger in the sky and another for danger on the ground.'] },
  kangaroo: { name: 'Kangaroo', wild: true, tip: 'Wait for the kangaroo to hop away, then run past.', facts: ['A group of kangaroos is called a mob.', 'A newborn joey is about as big as a jellybean.', 'A kangaroo uses its tail like an extra leg when it walks slowly.', 'Kangaroos are very good swimmers.'] },
  wombat: { name: 'Wombat', wild: true, tip: 'Wild wombats are grumpy! Jump over it, or run around it.', facts: ['Wombats do poos shaped like cubes!', 'A mother wombat\'s pouch faces backwards, so dirt stays out when she digs.', 'A wombat can run faster than most people.', 'A wombat\'s front teeth never stop growing.'] },
  bat: { name: 'Flying fox', wild: true, tip: 'A flying fox is a big bat. Wait until it flies past.', facts: ['Flying foxes sleep upside down in trees.', 'Flying foxes eat fruit, flowers and nectar.', 'Flying foxes spread seeds that grow into new trees.'] }
};

// Signs on the trail. Tap the goal to read one again.
export const SIGNS = {
  fork1: { title: 'Choose a path', text: ['Stream: jump on numbers and ride rafts.', 'Giants: jump over logs and dodge a swinging bag.'] },
  fork2: { title: 'Choose a path', text: ['Waterfall: ride rafts and jump on numbers.', 'Tunnels: crawl in the dark and answer a question.', 'Treetops: climb high and ride a zip line.'] },
  fork3: { title: 'Choose a path', text: ['Cliff: rolling logs and falling planks.', 'Ravine: a tricky bridge and jumping on numbers.'] },
  towers: { title: 'Only one tower is safe', text: ['The safe tower has no flag. It is not blue.'], goal: 'Safe tower: no flag, not blue',
    kinds: [{ cols: [0xa8713f], flag: true, why: 'CRACK! The safe tower has no flag.' }, { cols: [0x3f7fc4], why: 'Splash! The safe tower is not blue.' }, { cols: [0x8f8a80, 0x857f74], safe: true }] },
  bridges: { title: 'Only one bridge is safe', text: ['The safe bridge has no lanterns and no flowers.'], goal: 'Safe bridge: no lanterns, no flowers',
    kinds: [{ lamps: true, why: 'SNAP! The safe bridge has no lanterns.' }, { flowers: true, why: 'SNAP! The safe bridge has no flowers.' }, { gap: true, safe: true }] }
};
// The seven routes, in the order the forks appear.
export const FORKS = [['The edge of the forest', [['stream', 'Stream'], ['giants', 'Giants']]], ['The deep forest', [['falls', 'Waterfall'], ['tunnels', 'Tunnels'], ['trees', 'Treetops']]], ['The mountain', [['cliff', 'Cliff'], ['ravine', 'Ravine']]]];

export const WORDS = {
  beacon: 'A bright light on a high place that helps people find their way.',
  embers: 'Small glowing pieces left from a fire.', ember: 'A small glowing piece left from a fire.',
  vanished: 'Disappeared suddenly.', moths: 'Insects like butterflies that fly at night.', wobbly: 'Shaky and not straight.', fades: 'Slowly goes away.',
  equally: 'So that everyone gets the same amount.', rumbles: 'Makes a low, rolling sound.', ash: 'The grey powder left after a fire.', pouch: 'A pocket on an animal\'s tummy where a baby grows.',
  lanterns: 'Lamps that you can carry or hang up.', kettle: 'A pot for boiling water.', icy: 'Very, very cold.', possum: 'A furry animal that climbs trees and comes out at night.'
};

export const SKILLS = {
  stones: ['Maths', 'Times tables on the stepping stones'],
  build: ['Maths', 'Working out how many blocks to build with'],
  table: ['Maths', 'Times tables'],
  word: ['Maths', 'Word problems'],
  fraction: ['Maths', 'Fractions that are equal, and tenths'],
  infer: ['Reading', 'Working out what a clue means'],
  predict: ['Reading', 'Saying what will happen next'],
  main: ['Reading', 'Finding the main idea'],
  words: ['Reading', 'Working out what a word means'],
  recall: ['Reading', 'Remembering the story'],
  signs: ['Reading', 'Using a sign to choose the safe way']
};

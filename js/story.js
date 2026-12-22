// All the words and numbers for chapter 1. {hero} becomes the player's scout name.
// Change the story here without touching the game code.

export const PAGES = {
  arrive1: { title: 'Welcome to Blockwood', text: [
    'The bus rattled away and left a cloud of dust. When it cleared, {hero} could see the whole camp at Blockwood.',
    'A creek ran down one side. On the hill stood a tall stone beacon, and it glowed like a second sunset.'] },
  arrive2: { title: 'A gruff voice', text: [
    '"Scouts out on the trail steer by that light," said a gruff voice near {hero}\'s boots. It was a wombat in a very small scarf.',
    '"Six embers burn inside the beacon. Without them, nobody could find camp in the dark. I\'m Moss. I dig first and think later. Come on, the ranger is waiting!"'] },
  hazel: { title: 'Ranger Hazel', text: [
    '"Welcome, {hero}!" said Ranger Hazel. "This is Wren, my helper."',
    'Wren gave a quick wave, then hid both hands behind her back. Silver dust sparkled on her sleeves.',
    '"Three packs arrive tonight," the ranger went on, "and we have no tents up. This note will tell you where they go."'] },
  site: { title: 'The ranger\'s note', text: [
    'Never pitch a tent under the old gum tree. It drops branches without any warning.',
    'Keep away from the creek as well. The ground there looks soft and comfy, but by morning you will be sleeping in a puddle.',
    'The best spot is flat and dry, and close enough to the campfire to smell supper cooking.'] },
  tilly: { title: 'Tilly at the campfire', text: [
    '"Forty scouts are coming to the campfire tonight," said Tilly, "and I have nowhere for them to sit!"',
    'She rolled a log bench into place and flopped down on it. "Five of us can squeeze onto each one. Nobody likes to sit on damp grass."'] },
  sam: { title: 'Sam and the firewood', text: [
    'Sam had dropped the firewood. All of it. Twenty-four logs lay in a messy heap.',
    '"Ranger Hazel wants a neat stack," he groaned. "Every row has to be the same length, with no logs left over. And if it is more than 5 logs high, it will topple."'] },
  dark1: { title: 'The light goes out', text: [
    'Supper was nearly ready when the light went out. It wasn\'t the campfire. It was the beacon.',
    'One by one the embers vanished, until the hill was only a black shape against the stars.'] },
  dark2: { title: 'Three whistles', text: [
    'Far away on the trail, a whistle blew three times. {hero} knew what that meant. Somebody was lost.',
    '"They can\'t see the way to camp," whispered Moss. His nose was trembling. "Quick! We must tell Ranger Hazel."'] },
  hut: { title: 'The ranger\'s hut', text: [
    'The ranger\'s hut was empty, but the kettle was still warm. Two mugs sat on the table. One was full. The other had been knocked over, and tea dripped slowly onto the floor.',
    '"Somebody left in a hurry," said Moss, sniffing the puddle.',
    'By the door hung one large raincoat. Beside it was a small, empty hook. A trail of silver dust led out into the dark.'] },
  creek: { title: 'The creek crossing', text: [
    'The silver trail stopped at the water. Rain had washed the bridge away, and only stepping stones were left.',
    'Moss pointed at the numbers scratched into them. "The old scouts did that. The first stones that hold are in the 4 times table. After the middle, use the 3 times table. The rest just wobble and sink!"'] },
  chest: { title: 'The locked chest', text: [
    'Pale moths circled in the clearing, and their wings gave off a soft silver light. Under a fern, Moss dug up a wooden chest. It had three dials and a message carved into the lid.',
    '"My first number is the pegs that hold one tent. My second is the tents you put up today. My last is the mugs on the ranger\'s table."'] },
  ember: { title: 'One ember, one note', text: [
    'Click! Warm orange light spilled out. There lay one of the six embers, wrapped carefully in moss so it wouldn\'t scratch.',
    'Under it was a note in small, wobbly writing. "Too bright! Round and round they fly, and they never get home. I am sorry. The others are somewhere safe."'] },
  back: { title: 'Back at the campfire', text: [
    'Ranger Hazel was at the campfire, puffing hard. "I ran for the beacon the moment it went dark," she said. "I even spilled my tea! Then I saw your lantern across the creek."',
    'She held the ember up to the light. Then she looked around the circle of faces, and her smile faded. "Has anybody seen Wren?"',
    'Nobody had.'] }
};

export const WORDS = {
  beacon: 'A bright light on a high place that helps people find their way.',
  embers: 'Small glowing pieces left from a fire.', ember: 'A small glowing piece left from a fire.',
  rattled: 'Moved along while making lots of knocking sounds.',
  gruff: 'Low and rough, but not always unfriendly.',
  steer: 'To guide yourself in the right direction.',
  sparkled: 'Shone with tiny flashes of light.',
  packs: 'Groups of scouts who camp together.',
  pitch: 'To put up a tent.', pegs: 'Pins pushed into the ground to hold a tent.',
  flopped: 'Sat or fell down heavily.', damp: 'A little bit wet.',
  groaned: 'Made a long, low, unhappy sound.', topple: 'To tip over and fall.',
  vanished: 'Disappeared suddenly.', trembling: 'Shaking a little, often from fear or cold.',
  hurry: 'A rush to do something quickly.', dripped: 'Fell in small drops.',
  sniffing: 'Breathing in through the nose to smell something.',
  scratched: 'Marked with something sharp.', wobble: 'To rock from side to side.',
  circled: 'Moved around and around.', clearing: 'An open space in the middle of trees.',
  fern: 'A green plant with feathery leaves.', carved: 'Cut into wood or stone.',
  dials: 'Round parts that you turn to choose a number.',
  spilled: 'Let something pour out by accident.', faded: 'Slowly went away.',
  puffing: 'Breathing fast after hard work.', lantern: 'A light that you can carry.'
};

// Sentences in the hut page, matched by how they start.
export const HUT = {
  count: { ask: 'How many people were in the hut before you arrived?', options: ['1', '2', '3'], answer: 1,
    wrong: 'Hmm. Look for things that come in a number, and think about who would use them.' },
  proof: { ask: 'Yes, two! Now prove it. Tap 2 sentences that show there were two people.',
    good: { 'Two mugs': 'Two mugs means two people were having a drink.',
            'By the door': 'One large raincoat belongs to somebody big.',
            'Beside it': 'A small hook must be for somebody small, so there is a second person.' },
    no: { 'The ranger': 'That tells us they left a short time ago, but not how many people there were.',
          'One was': 'That is about the mugs. Which sentence tells you how many mugs?',
          'The other': 'That tells us somebody rushed. Which sentence tells you how many mugs?',
          '"Somebody left': 'Moss is guessing why. We need proof of how many.',
          'A trail': 'That tells us where to go next. We need proof of how many.' } },
  hook: { ask: 'Think about the small, empty hook. What does it tell you?',
    options: ['The ranger lost her raincoat.', 'Somebody small took a coat and went out.', 'It was a warm, dry night.'], answer: 1,
    wrong: 'Read the last part again. The large coat is still there. What is missing, and who would it fit?' }
};

export const ORDER = [
  'Seven tents went up near the campfire.',
  'The beacon went dark and a whistle blew.',
  'Two mugs and an empty hook were found in the hut.',
  'An ember was hidden in a chest across the creek.'
];

export const GUESS = { ask: 'Who do you think wrote the wobbly note? There is no wrong answer yet. Choose what the clues tell you.',
  options: ['Wren, the ranger\'s helper', 'Ranger Hazel', 'Somebody we haven\'t met'] };

export const SKILLS = {
  site: ['Reading', 'Choosing the campsite from a description'],
  pegs: ['Maths', '7 × 4, then bundles of 10'],
  benches: ['Maths', 'How many 5s make 40'],
  logs: ['Maths', 'Making 24 as equal rows'],
  count: ['Reading', 'Working out how many people were there'],
  proof: ['Reading', 'Finding proof in the text'],
  hook: ['Reading', 'Working out what a clue means'],
  creek: ['Maths', '3 and 4 times tables'],
  lock: ['Reading', 'Remembering and looking back for details'],
  order: ['Reading', 'Putting the story in order']
};

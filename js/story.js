// All the words and numbers for the story. {hero} becomes the player's scout name.
// Change the story here without touching the game code.

// Short speech, shown one bubble at a time: [who, words].
export const TALK = {
  start: [['Moss', 'Hi {hero}! I\'m Moss. Camp is on the other side of this forest.'],
    ['Moss', 'See the beacon on that mountain? Six embers burn inside it. It helps us find our way.'],
    ['Moss', 'Cows and chickens are friendly. But if you see a red mark over an animal, don\'t touch it!']],
  dark: [['Moss', 'Oh no! The beacon went dark. The embers are gone!'], ['Moss', 'Did you hear that? Three whistles. Somebody is lost out there.']],
  torch: [['Moss', 'Look, a head torch! Now we can see in the dark. Three doors ahead hide three keys. Let\'s find them.']],
  build: [['Moss', 'The bridge is gone! Let\'s use your blocks to build a new one.'], ['Moss', 'Work out how many blocks we need. Then type the number. Get it right first time, and I will give them all back!']],
  // Chapter 3.
  fire: [['Moss', 'It is so hot here! Wren\'s map says a moth dropped an ember near the great volcano.'], ['Moss', 'When you see a red mark on the ground, move! A rock is about to land there.']],
  birds: [['Moss', 'Look up! Those are pterosaurs. They flew here in the time of the dinosaurs.'], ['Moss', 'When a shadow follows you, hide under an arch. Or blow your scout whistle to scare them off!'], ['Moss', 'The whistle works 2 times. After that, answer a question to fill it up again.']],
  nest: [['Moss', 'She is not attacking now. She only wanted to keep her egg safe and warm.'], ['Moss', 'The hot rock is working. You can take the ember!']],
  erupt: [['Moss', 'The ground is shaking! The volcano is erupting. RUN, and don\'t look back!']],
  // Chapter 4.
  marsh: [['Moss', 'This is the Misty Marsh. Wren saw a moth drop an ember here. An ember from the beacon never goes out, not even in the rain!'], ['Moss', 'The mist hides the way, but somebody has left notes for us. One note is never enough. Put them together!'], ['Moss', 'Tap Clues to read your notes again. If we get it wrong, the mist moves and everything changes. The first mistake is free. The next one costs a life.']],
  dot: [['Moss', 'If the beacon shines again, the ducklings can see it from here.'], ['Dot', 'Then take the ember! I will give the lanterns back too.']],
  flood: [['Dot', 'Listen! The old dam is full of rain, and it is breaking. RUN to my boat!']],
  // Chapter 5.
  snow: [['Moss', 'Brrr! A moth dropped the fifth ember on top of this mountain. Look at those footprints. They are bigger than my whole body!'], ['Moss', 'Ice is slippery, so start to turn early. And if you find a mug of hot chocolate, take it! It gives you a life back.']],
  fight: [['Tumble', 'Hee hee! Can you catch THIS?'], ['Moss', 'A yeti! Run off the blue marks. When he has no snowballs left, run to the yellow square and make your own!']],
  yeti: [['Tumble', 'Please take that hot thing away! But will you come back and play?'], ['Moss', 'Every winter. That is a scout promise!']],
  slide: [['Tumble', 'HOORAY! I HAVE FRIENDS!'], ['Moss', 'Uh-oh. That shout shook the whole mountain. The snow is sliding down. RUN!']],
  // Chapter 6.
  sky: [['Moss', 'Look up, {hero}! There are islands in the clouds. The last ember is shining up there!'], ['Moss', 'Take this star lantern. Tap Throw, and it throws a ball of light. When it is empty, answer a question to fill it up.']],
  stone: [['Giant', 'STOP, THIEF! NOBODY TAKES THE FIRE!'], ['Moss', 'He is as big as a house! Jump over the dust rings. When his foot gets stuck, throw your light at it.']],
  giant: [['Giant', 'Take the ember down to the beacon, little scout. That is where it belongs.'], ['Moss', 'But it was your heart! Won\'t you turn cold?'], ['Giant', 'No. You came all this way, and you were kind. That keeps me warm.'], ['Giant', 'The keeper made boots for me, but they were much too small. They will fit you! Tap Jump, and then tap it again in the air.'], ['Giant', 'Now climb up. I want to see the beacon shine!']],
  // Chapter 7.
  bay: [['Moss', 'The beacon shines again, {hero}! But look far out in the bay. The lighthouse over there has no light.'], ['Moss', 'A bottle floated up our creek this morning, so somebody needs help. Let\'s look for more on the beach!']],
  dive: [['Moss', 'Put on this bubble helmet. Now you can breathe under water, and so can I!'], ['Moss', 'You are light down here. You jump high and come down slowly.']],
  octo: [['Tangle', 'WHO IS THERE? GO AWAY! THIS IS MY LAMP!'], ['Moss', 'Eight arms! Run when one chases you. Go all the way around a post, and the arm will wrap itself up!']],
  tangle: [['Tangle', 'It works! I can see every word. Take the lamp back to Marlo, and tell him that I am sorry.'], ['Tangle', 'Here is a magic bubble. If you fall, it will catch you and take you back. It works once on every walk.'], ['Tangle', 'My friend the whale will carry you home. Hold on tight!']],
  // Chapter 8.
  castle: [['Moss', 'The door shut all by itself! And now it is locked.'], ['Moss', 'Let\'s search the castle. Walk up to anything with a gold light above it. Then tap the yellow button.']],
  clank: [['Moss', 'Did you hear that? CLANK! CLANK! Something heavy is walking around upstairs.']],
  secret: [['Moss', 'The bookcase is moving! There are stairs behind it.'], ['Moss', 'The map can take us to any room we know. Tap Map, and then tap a room.']],
  visit: [['Moss', 'Listen! Clank, clank, clank. Somebody is coming. Quick, let\'s hide!']],
  caught: [['Sir Clank', 'Oh! Excuse me. Guests must wait in the Great Hall. Please follow me.']],
  duel: [['Sir Clank', 'Stop! You can\'t leave yet. Dinner is not ready!'], ['Moss', 'He won\'t move away from the door. But look at his eyes. He can\'t walk past anything shiny!']],
  duel2: [['Sir Clank', 'Hey! You tricked me. Now I will come and get you!'], ['Moss', 'He is going to run straight at us. I filled your jug with water. Let\'s make the floor slippery!']],
  duel3: [['Sir Clank', 'Who turned the lights off?'], ['Moss', 'His helmet is on backwards! He can\'t see, but he can still hear us.'], ['Moss', 'There is a giant magnet under the roof. Put your iron handle on the wheel!']],
  caughtup: [['Sir Clank', 'Oh no. Now you will leave too. Everybody leaves.'], ['Sir Clank', 'I only wanted somebody to stay for dinner.'], ['Moss', 'He is not angry. He is lonely. Let\'s bring him down, {hero}. His poor knees squeak!']],
  oiled: [['Sir Clank', 'No more squeaks! Thank you. Nobody has helped me for a hundred years.']],
  horse: [['Sir Clank', 'The front door is open for everybody now. Take my clockwork horse. It is the fastest way home!'], ['Moss', 'Come to our camp, Sir Clank! There is always a place at our fire.']],
  desert: [['Moss', 'Look who walked into camp, {hero}! A tired camel, with a letter on its saddle.'],
    ['Moss', 'So much sand! Slide down the hills, and steer around the rocks. I can see the bell tower, far away.']],
  valley: [['Moss', 'Shh! Something long is moving under the sand. It is listening to us!'], ['Moss', 'Watch the ear at the top. Run while the wind is loud. When it goes quiet, stand very still.']],
  // Chapter 10.
  train: [['Moss', 'Listen, {hero}! A train! But... there is no driver. Nobody can stop it!'], ['Moss', 'It has three brakes, and they are all off. We must fix them, one by one.'], ['Moss', 'Sir Clank lent us his clockwork horse. Hold on tight!']],
  duck: [['Moss', 'You did it! The engine is far away at the front, so we have to walk over the whole train.'], ['Moss', 'Some bridges are very low. When the bell rings, hold the Duck button until the bridge has gone over you.']],
  cows: [['Moss', 'Cows on a train! They don\'t bite. Wait until they step aside, and then squeeze past.']],
  lost: [['Moss', 'Hats, umbrellas, even a trumpet! People leave all these things on trains. Let\'s remember this wagon.']],
  high: [['Moss', 'The High Bridge! Don\'t look down. When you see white lines in the air, the wind is coming.']],
  glow: [['Moss', 'It is dark in here! Glow-worms live on the low rocks. When you see their light coming, hold Duck.']],
  rest: [['Moss', 'Two brakes work, so the train is slower now. Time for hot chocolate!'], ['Moss', 'Look at that station! A giant mole is shaking hands with a signal post.'], ['Digby', 'Good evening, madam! What a long, thin arm you have!'], ['Moss', 'How strange. Can\'t he see that it is a post?']],
  tank: [['Moss', 'Oh no, now we go down the mountain! The train is faster than ever. The water wagons are slippery, and the bridges come in pairs.']],
  mole: [['Digby', 'STOP, YOU LONG GREEN SNAKE!'], ['Moss', 'It is the giant mole! He is holding our train, and he thinks it is a snake.'], ['Moss', 'When the floor turns red, his claws are coming. Run off the red part!']],
  search: [['Digby', 'Aha! I have the tail of the snake!'], ['Moss', 'He pulled off the last two wagons! The cows are fine. They have found some nice grass.'], ['Moss', 'First he talked to a post, and now he sees a snake. Did he lose something? Run back to the wagon of lost things!']],
  found: [['Moss', 'Yes! These are as big as a door. They must be his. Run back to the front, and put them on his nose!']],
  digby: [['Digby', 'Oh! You are not a snake. You are a train! And you are a scout! How do you do?'], ['Digby', 'I lost my glasses, so I reached into the engine to feel for them. I think I bumped a lever. Was that bad?'], ['Moss', 'A little bit! But now you can see, and you can help us. Quick, {hero}! Fix the last brake!']],
  engine: [['Moss', 'This is the engine! The last brake is the biggest one.']],
  stopped: [['Digby', 'I have got you, train! Stand still.'], ['Moss', 'We stopped! And look, there is a wall of rock right in front of us. That was very close!'], ['Digby', 'A wall? That is no problem for a mole. I will dig a tunnel, all the way to your camp.']],
  worm: [['Rumble', 'WHO IS MAKING ALL THAT NOISE?'], ['Moss', 'A giant sand worm! He can\'t see us, but he hears everything. Ring the bell next to a rock, and then run!']],
  rumble: [['Rumble', 'Quiet nights? Really? Then take the bells back to the town. I hid them all under my bed.'], ['Rumble', 'Keep this little golden bell. Its song is so soft that sparks fly to it. It works on every trail!'], ['Rumble', 'Now climb on my back. I know the fastest way home!']],
  // Chapter 2.
  cave: [['Moss', 'Look! Small footprints, shiny with silver dust. They go into the Crystal Caves.'], ['Moss', 'These crystals fade in and out. Jump when they shine!']],
  dark2: [['Moss', 'It is so dark in here. Your torch is all we have. Go slowly.']],
  moth: [['Moss', 'That is the biggest moth I have ever seen! Stay off the red strip, and jump over the dust rings.'], ['Moss', 'When a stone glows, stand on it. We will find a way to calm her.']],
  wren: [['Wren', 'You followed my notes! I am Wren. I only wanted to help the moths.'], ['Moss', 'But without the beacon, nobody can find the way at night.'], ['Wren', 'Then the beacon needs a shade, like the one you built! Bright for scouts, and dark for moths.'], ['Wren', 'Four embers are still missing. The moths carried them far away. Let\'s ride home and make a plan!']],
  rope: [['Moss', 'I can see the campfire! But look behind you. The moths want the ember. RUN!']]
};

// Short pages. They also go in the notebook.
export const PAGES = {
  crow: { title: 'The crow\'s letter', text: ['A crow lands on the camp fence and drops an old letter.', '"Dear guest, please come to dinner at eight. Don\'t worry about the door."'] },
  letter: { title: 'The letter on the saddle', text: ['"Dear scouts, our town has nine bells. They ring all day and all night, so that nobody gets lost in the desert."', '"But when a bell rings, the ground shakes. The next morning, that bell is gone! Only three are left. Please help! From Zara."'] },
  dn1: { title: 'Zara\'s first note', text: ['"I looked for footprints near the empty bell posts. There were none. I only found a long bump in the sand."', '"Last night I dropped a metal pot. CLANG! A minute later, the ground shook under MY house."'] },
  dn2: { title: 'Zara\'s second note', text: ['"One bell was broken, so it made no sound. The thief went right past it! I don\'t think that he can see."', '"The old bells stand next to big, hard rocks. He always comes up very fast, and he never looks first."'] },
  rumble1: { title: 'A very tired worm', text: ['Rumble gives a huge yawn. "What a soft song," he whispers. "Nobody ever played me a soft one."', '"My bed is under the town. CLANG! CLANG! All night long! I have not slept for a hundred days."'] },
  rumble: { title: 'Bells and beds', text: ['"I am sorry that I took the bells," says Rumble. "But I can\'t sleep when they ring."', 'Moss thinks hard. "People walk across the desert in the day. At night, they are all asleep in bed."'] },
  home8: { title: 'A quiet night', text: ['The nine bells hang in the town again. They ring from sunrise to sunset, and nobody gets lost.', 'When the stars come out, Zara plays one soft song. Far below, somebody starts to snore. The whole town giggles.'] },
  home10: { title: 'The little railway', text: ['Digby dug all night. In the morning a green train came out of the ground, right next to your tents. Every parcel on it went to the right house.', 'Digby wears his glasses every day now. He found an old box of toy tracks in his tunnel, and he gave it to you. Build a railway at camp, and a little engine will drive on it!'] },
  home9: { title: 'Dinner for everybody', text: ['Moss and the scouts took one hundred letters to the post. The next night, the castle was full of guests, and nobody wanted to go home.', 'Now Sir Clank often sits at your campfire. He gave you the castle key. It opens a hidden chest in every older chapter!'] },
  kn1: { title: 'The keeper\'s book: page 1', text: ['"The fire of the beacon must never go out. So I built a giant from old stones to guard it."', '"I gave him an ember for a heart. Then I told him: never let anybody take the fire."'] },
  kn2: { title: 'The keeper\'s book: the last page', text: ['"I am old now, and I am going home. Oh dear! I forgot to tell the giant that his work is done."', '"His ember went out, so he is asleep. A new ember would wake him up! If you meet him, look for the weak stones. And please be kind."'] },
  giant: { title: 'The giant wakes up', text: ['The giant blinks. He looks at the ember in your hands. Then he looks at the dark forest, far below.', '"It is so dark down there," he says slowly. "I kept the fire safe. But nobody could see it."'] },
  bn1: { title: 'A message in a bottle', text: ['"We can see your light! But ours is gone. Last night, somebody took the lamp from our lighthouse. Now the ships can\'t find their way."', '"Books are missing from the old shipwreck too. There were eight wet rings on the deck. Please help! From Marlo."'] },
  bn2: { title: 'The second bottle', text: ['"I saw him! A giant octopus sat next to my lamp. He was holding a book very close to it."', '"His long arms follow you wherever you go. But he never looks where they are going! From Marlo."'] },
  book: { title: 'The last page', text: ['Tangle laughs so much that he can\'t fight any more. "I tied MYSELF up!" he says. "Will you read me the last page of my book? I can\'t turn it now."', '"The little snail looked behind every rock for a home. Then it started to rain. She curled up inside her shell, warm and dry. "Oh!" she laughed. "I had one all along.""'] },
  tangle: { title: 'Too dark to read', text: ['"I love books," Tangle says quietly. "But it is so dark at the bottom of the sea. I could not see the words."', 'Moss points up. A pink jellyfish floats past, and it glows like a little moon.'] },
  home7: { title: 'Two lights', text: ['The whale carries the lamp across the bay. Soon a light blinks far away. One flash. Two flashes. The ships can find their way again.', 'Every Friday night, Marlo reads a story by the sea. Tangle turns the pages, and he never drops a book.'] },
  home6: { title: 'Six embers home', text: ['Ranger Hazel puts the last ember in the beacon. Light shines over the forest, the caves, the fire, the marsh and the snow.', 'The giant sits down next to the beacon. "I will still guard it," he says. "But not alone."'] },
  snote1: { title: 'Ida\'s diary: Monday', text: ['"Somebody threw a snowball at my window last night. I heard a giggle, but nobody was there."', '"In the snow I found a footprint. It was longer than my sled!"'] },
  snote2: { title: 'Ida\'s diary: Thursday', text: ['"Now there are five snowmen on the hill. Each one has a scarf, a smile and a snowball in its hand."', '"At night I hear somebody singing up there. It is always one voice, all alone."'] },
  yeti: { title: 'Tumble the yeti', text: ['The yeti falls over in the snow and laughs. "Again! Again! Nobody ever throws one back," he says.', 'Behind him the fifth ember glows in a puddle. Water drips from the roof of his snow house.'] },
  home5: { title: 'Five embers home', text: ['Ranger Hazel puts the fifth ember in the beacon. "Only one more to find," she says.', 'In the morning, a snowman is standing by the campfire. It has a scarf and a big smile. Nobody saw who made it.'] },
  mnote1: { title: 'Nell\'s notebook: Monday', text: ['"I hung a lantern outside my hut last night. This morning it was gone. A fresh fish was lying in its place."', '"That is the third lantern this week. Each time, I found a fish."'] },
  mnote2: { title: 'Nell\'s notebook: Wednesday', text: ['"I stayed awake to watch. A light moved across the marsh. Then it went under the water, and it was still shining!"', '"In the mud I found webbed footprints. A wide, flat line ran behind them."'] },
  mnote3: { title: 'Nell\'s notebook: Who was it?', text: ['"Pip is a pelican. She has webbed feet and a short tail. She sleeps all night."', '"Bo is a possum. He has a long, furry tail. He is awake all night, but he hates getting wet."', '"Dot is a platypus. She has webbed feet and a wide, flat tail. She looks for food in the dark."'] },
  dot: { title: 'Dot\'s home', text: ['The room is full of lanterns, and the fourth ember glows in the middle. Wet paper and a pencil lie on the table.', '"When the beacon went dark, the ducklings could not find their nest," says Dot. "Now there are lights to follow, all the way home."'] },
  home4: { title: 'Four embers home', text: ['Ranger Hazel puts the fourth ember in the beacon. Its light reaches all the way to the marsh.', 'In the morning, Nell finds all her lanterns outside her hut. Next to them is the biggest fish she has ever seen.'] },
  fnote1: { title: 'Ranger Hazel\'s old notebook', text: ['"I came here when I was a young scout. The flyers let me walk past every day. Then, in winter, they suddenly started to swoop at me."', '"They only do it near the top of the great volcano. If I turn back, they stop at once and fly up to the same rock."'] },
  fnote2: { title: 'A page from this week', text: ['"The great volcano has gone quiet, and the top is cold at night. The biggest flyer is worried. She will not leave her rock to eat."', '"Last night a moth flew over and dropped something bright. She carried it up to her rock, and now she looks calm again."'] },
  nest: { title: 'The nest', text: ['The biggest flyer spreads her wings over a nest of sticks. Under them lies one huge egg.', 'The third ember glows beside it. The rocks around the nest are cold, but the air near the egg is warm.'] },
  home3: { title: 'Three embers home', text: ['The great flyer lands softly by the campfire. The scouts stare. Nobody says a word for a whole minute.', 'Then Ranger Hazel laughs and puts the third ember in the beacon. The flyer calls once, and turns back to her nest.'] },
  beacon: { title: 'The beacon', text: ['Six embers burned inside the beacon. Tonight they vanished. Then a whistle blew three times.'] },
  hut: { title: 'The ranger\'s hut', text: ['The hut is empty, but the kettle is still warm.', 'Two mugs sit on the table. One big coat hangs by the door. Next to it is a small, empty hook.'] },
  chest: { title: 'The locked chest', text: ['A wooden chest! Silver moths fly around it.', 'It has three locks, and you have three keys. Click, click, click!'] },
  ember: { title: 'One ember, one note', text: ['Inside is a warm, glowing ember. Under it is a note in small, wobbly writing.', '"Too bright! They fly round and round and never get home. I am sorry."'] },
  note1: { title: 'Wren\'s first note', text: ['"The beacon is so bright that the moths fly around it all night. They forget to eat. By morning they are too tired to fly home."', '"So I took the embers out, one by one. The sky went dark, and the moths flew away to feed. It worked!"'] },
  note2: { title: 'Wren\'s second note', text: ['"I hid one ember deep in this cave, where no moth would ever find it. I was wrong. Something enormous found it first."', '"She circles the ember all night and will not leave. She does not look angry to me. I think she has lost something small."'] },
  moth: { title: 'Under her wing', text: ['The giant moth folds her wings and grows quiet. Now that the light is shaded, she can see.', 'Behind the stone, something moves. A tiny moth, no bigger than your hand, crawls out and climbs onto her back.'] },
  home: { title: 'Two embers home', text: ['Ranger Hazel hugs Wren for a long time. Then she puts the second ember in the beacon, behind a new shade.', 'The path glows softly. High above, two moths fly past the light, one big and one small. They do not stop.'] },
  back: { title: 'Back at the campfire', text: ['"You made it!" says Ranger Hazel. She looks around the campfire, and her smile fades.', '"Has anybody seen Wren?" Nobody has.'] }
};

// Questions about the story: the first option is always the right one. The hint comes after a first mistake.
const Q = (skill, clue, ask, options, why, level) => ({ skill, clue, ask, options, why, level }), H = (hint, q) => ({ ...q, hint });
export const ASK = {
  diary: [H('What does he write about his letters?', Q('infer', '"Nobody came to dinner again. Why does nobody answer my letters?"', 'How does the writer of the diary feel?', ['Lonely', 'Angry with the cook', 'Too full to eat'], 'He waits for guests, but nobody comes, so he is lonely'))],
  letters: [H('Did anybody get a letter?', Q('infer', 'There are one hundred letters in the drawer. Nobody ever took them to the post.', 'Why did nobody come to dinner?', ['They never got a letter', 'They did not like soup', 'They came on the wrong day'], 'The letters are still in the drawer, so nobody knew about the dinner'))],
  lonely: [H('Think about the letters and the empty plates.', Q('infer', 'Sir Clank locked the door when somebody came in. He said, "I only wanted somebody to stay for dinner."', 'Why did Sir Clank lock the front door?', ['He did not want to be alone', 'He wanted to keep the gold key', 'He was afraid of the crow'], 'He was lonely, and he hoped that a guest would stay')), H('Which one tells the whole story?', Q('main', 'Sir Clank wrote a hundred letters, but he forgot to post them. He waited and waited. Then he locked the door so that a guest could not leave.', 'What is this mostly about?', ['A lonely knight who wants guests', 'A knight who loves to write', 'A door that is hard to open'], 'All of the sentences are about a knight who waits for guests'))],
  cook: [H('What happens to water on a very cold night?', Q('infer', '"I dropped the library key in a bucket of water. That night was the coldest of the year."', 'Where is the key now?', ['Stuck inside ice', 'Under the front door', 'In the cook\'s pocket'], 'The water froze on that cold night, with the key still in it'))],
  dn1: [H('What happened just before the ground shook?', Q('infer', '"I dropped a metal pot. CLANG! Then the ground shook under MY house."', 'What does the thief follow?', ['Loud sounds', 'Bright lights', 'The smell of food'], 'The bells are loud, and the falling pot was loud too')),
    H('He leaves a long bump in the sand', Q('infer', '"There were no footprints. I only found a long bump in the sand."', 'How does the thief move?', ['Under the ground', 'On a camel', 'High in the air'], 'Something that moves under the sand pushes it up into a long bump'))],
  dn2: [H('What was different about that bell?', Q('infer', '"One bell was broken, so it made no sound. The thief went right past it!"', 'Why did he go past that bell?', ['He could not hear it', 'It was too heavy', 'He did not like its colour'], 'He finds the bells by their sound, and that one was silent')),
    H('What stands next to the old bells?', Q('predict', '"The old bells stand next to big, hard rocks. He comes up very fast."', 'What will happen if one of those bells rings?', ['He will bump his head', 'He will ring it again', 'He will fall asleep'], 'He can\'t see the rock next to the bell, so he will hit it'))],
  rumble1: [H('What does he hear all night long?', Q('infer', '"CLANG! CLANG! All night long! I have not slept for a hundred days."', 'Why did Rumble take the bells?', ['He wanted to sleep', 'He wanted to sell them', 'He wanted to play music'], 'The bells ring all night above his bed and keep him awake'))],
  rumble: [H('When are the people out in the desert?', Q('predict', 'People walk across the desert in the day. Rumble sleeps at night.', 'How can the town help Rumble and still keep people safe?', ['Ring the bells only in the day', 'Ring the bells only at night', 'Give all the bells to Rumble'], 'In the day the bells help people, and at night Rumble can sleep'))],
  bn1: [H('Count the wet rings', Q('infer', '"There were eight wet rings on the deck."', 'Who took the books from the ship?', ['Somebody with eight arms', 'Somebody with two big boots', 'Somebody with sharp teeth'], 'Eight wet arms leave eight wet rings'))],
  bn2: [H('What was he holding close to the lamp?', Q('infer', '"He was holding a book very close to it."', 'Why did he take the lamp?', ['He needs light to read', 'He wants to stop the ships', 'He is cold in the water'], 'It is dark in the deep sea, and nobody can read in the dark')),
    H('He never looks where his arms are going', Q('predict', '"His long arms follow you wherever you go."', 'What will happen if you run around a post?', ['The arm will wrap around it', 'The arm will get longer', 'The arm will go back to him'], 'The arm goes the same way as you, so it goes around the post too'))],
  book: [H('Where did she go when it rained?', Q('infer', '"She curled up inside her shell, warm and dry."', 'What did the snail find out?', ['Her shell was her home', 'She lived behind a rock', 'She did not like rain'], 'She had been carrying her home on her back'))],
  tangle: [H('What is floating past?', Q('predict', 'A pink jellyfish floats past, and it glows like a little moon.', 'How could Tangle read without the lamp?', ['By the light of the jellyfish', 'By the light of the moon', 'By swimming to the beach'], 'The jellyfish glows, so it can light up his page'))],
  kn1: [H('What did the keeper tell him to do?', Q('predict', '"I told him: never let anybody take the fire."', 'What will the giant do when he sees you?', ['Try to stop you', 'Give you the ember', 'Hide from you'], 'He was told to guard the fire, so he will think that you are a thief'))],
  kn2: [H('What did the keeper forget?', Q('infer', '"I forgot to tell the giant that his work is done."', 'Why is the giant still guarding the fire?', ['Nobody told him to stop', 'He wants it for himself', 'He is waiting for a prize'], 'He is still doing his job, because the keeper forgot to tell him'))],
  giant: [H('What is a beacon for?', Q('infer', '"I kept the fire safe. But nobody could see it."', 'What does the giant understand now?', ['The fire should help people see', 'The fire is too hot to hold', 'The fire should stay in the sky'], 'A beacon helps people find their way, so its fire must be seen')),
    H('Think about what the keeper told him to do', Q('infer', '"STOP, THIEF!" the giant shouted when he first saw you.', 'Why did he fight you?', ['He was doing his job', 'He was hungry', 'He wanted to play a game'], 'The keeper told him never to let anybody take the fire'))],
  snote1: [H('When do people giggle?', Q('infer', '"Somebody threw a snowball at my window. I heard a giggle."', 'Why did somebody throw the snowball?', ['For fun', 'To break the window', 'To scare Ida away'], 'People giggle when they are having fun'))],
  snote2: [H('Think about the singing. How many voices are there?', Q('infer', '"There are five snowmen with smiles. I always hear one voice, all alone."', 'Why did somebody build the snowmen?', ['To have some friends', 'To guard the hill', 'To win a prize'], 'Somebody who is all alone made friends out of snow'))],
  yeti: [H('What did he say when you threw one back?', Q('infer', '"Again! Again! Nobody ever throws one back."', 'Why did Tumble throw snowballs at you?', ['He wanted to play', 'He wanted you to go home', 'He wanted to keep the ember'], 'He laughed and asked for more, so it was a game')),
    H('An ember is hot. What does heat do to snow?', Q('infer', 'The ember glows in a puddle. Water drips from the roof of the snow house.', 'Why is the ember a problem for Tumble?', ['It is melting his house', 'It keeps him awake', 'It is too heavy to move'], 'The hot ember turns the snow into water'))],
  mnote1: [H('The fish is always in the same place as the lantern was', Q('infer', '"It was gone. A fresh fish was lying in its place."', 'Why did somebody leave a fish?', ['To pay for the lantern', 'To feed Nell\'s cat', 'To play a trick on Nell'], 'They took something, so they left something back')),
    H('What happened every time?', Q('predict', '"That is the third lantern this week. Each time, I found a fish."', 'Nell hangs up a new lantern tonight. What will she find tomorrow?', ['A fish, but no lantern', 'A lantern, but no fish', 'A lantern and a fish'], 'It has happened the same way three times'))],
  mnote2: [H('Moss told you something about embers. What does water do to a lantern?', Q('infer', '"It went under the water, and it was still shining!"', 'What was the light?', ['The ember', 'A lantern', 'The moon'], 'Water puts a lantern out, but an ember from the beacon never goes out')),
    H('The line was behind the feet. What could drag along there?', Q('infer', '"A wide, flat line ran behind the footprints."', 'What made the line?', ['A flat tail', 'A long beak', 'A furry paw'], 'A tail drags in the mud behind an animal\'s feet'))],
  mnote3: [H('Check each animal. Does it fit the footprints and the line in the mud?', Q('clues', 'The light went under the water at night. There were webbed footprints and a wide, flat line in the mud.', 'Who has the ember?', ['Dot the platypus', 'Pip the pelican', 'Bo the possum'], 'Only Dot has webbed feet and a flat tail, and swims at night')),
    H('What does Bo hate?', Q('clues', '"Bo is awake all night, but he hates getting wet."', 'Which clue tells you that it was not Bo?', ['The light went under the water', 'The light moved at night', 'Somebody left a fish'], 'Bo hates getting wet, so he would never swim under the water')),
    H('Which part of Pip does not fit?', Q('clues', '"Pip has webbed feet and a short tail."', 'Which clue tells you that it was not Pip?', ['The wide, flat line in the mud', 'The webbed footprints', 'The light on the marsh'], 'Pip\'s tail is too short to make a line in the mud'))],
  dot: [H('You have found wet paper before. What was on it?', Q('infer', 'Wet paper and a pencil lie on Dot\'s table.', 'What else did Dot do?', ['She wrote the notes you found', 'She drew a map for the moths', 'She wrote in Nell\'s notebook'], 'All the notes that helped you were wet. Dot wrote them to keep people safe')),
    H('Who needed a light to follow?', Q('main', '"The ducklings could not find their nest. Now there are lights to follow, all the way home."', 'Why did Dot take the lanterns?', ['To help the ducklings', 'To make her room bright', 'To catch more fish'], 'She put the lanterns where the ducklings could see them'))],
  hut: [H('A kettle goes cold after a while', Q('infer', 'The kettle is still warm.', 'When did people leave the hut?', ['A few minutes ago', 'Yesterday morning', 'Last week'], 'A kettle goes cold quickly, so they just left')),
    H('The big coat is still here. What size coat is gone?', Q('infer', 'One big coat hangs by the door. The small hook next to it is empty.', 'Who took a coat and left?', ['A small person', 'A tall person', 'Two tall people'], 'The small hook is empty, so a small person took a small coat'))],
  // One question for each key door.
  keys: [H('Each person has one mug', Q('infer', 'Two mugs sit on the table in the hut. Each person has one mug.', 'How many people were in the hut?', ['2', '4', '1'], 'Two mugs, with one for each person, means two people')),
    H('Somebody is lost in the forest', Q('infer', 'Somebody lost in the forest blows a whistle: peep, peep, peep.', 'What does this person want?', ['Help', 'Some food', 'A quiet place to sleep'], 'Three whistles mean: please come and help me')),
    H('How many are left when all of them are gone?', Q('infer', 'Six embers burned in the beacon. Now it is dark, and every ember is gone.', 'How many embers do we need to find?', ['6', '3', '1'], 'All six embers are gone, so we need to find six'))],
  note1: [H('Read the last part of the note again', Q('infer', '"They forget to eat. By morning they are too tired to fly home."', 'Why did Wren take the embers?', ['To help the moths', 'To see in the dark', 'To play a trick on the scouts'], 'With no bright light, the moths flew away to feed')),
    H('Think about what Wren did for the moths', Q('infer', 'Wren saw tired moths and tried to fix the problem.', 'What is Wren like?', ['Caring', 'Selfish', 'Scared'], 'Wren saw that the moths were in trouble and wanted to help'))],
  note2: [H('Who is small, and would be missed very much?', Q('predict', '"I think she has lost something small."', 'What could the giant moth be looking for?', ['Her baby', 'Her dinner', 'The way out'], 'She will not leave, because somebody small needs her'))],
  fnote1: [H('Why might an animal guard one place in one season?', Q('predict', '"If I turn back, they stop at once and fly up to the same rock."', 'What might be on that rock?', ['Something they want to keep safe', 'Something they are scared of', 'A place to find water'], 'They only swoop when someone comes close to that rock'))],
  fnote2: [H('A moth dropped it, and it glows', Q('infer', '"A moth dropped something bright."', 'What did the moth drop?', ['An ember', 'A star', 'A torch'], 'The moths carried the embers away, and embers are bright')),
    H('Think about what the whole page is about, not one small part', Q('main', '"The top is cold at night. The biggest flyer is worried. Now she has something bright, and she looks calm."', 'What is this page mostly about?', ['The biggest flyer needed something warm', 'A moth flew over at night', 'The volcano is about to erupt'], 'It was cold, she was worried, and the bright thing made her calm'))],
  nest: [H('What was the ember doing for the egg?', Q('infer', 'If you take the ember, the egg will get cold.', 'What could you give her instead?', ['A hot rock', 'A bright torch', 'Some fresh fish'], 'The egg needs something else that stays warm')),
    H('Look for the smallest difference from 36', Q('number', 'The egg must stay at about 36 degrees. You find three warm rocks.', 'Which rock is closest to 36 degrees?', ['35 degrees', '32 degrees', '39 degrees'], '35 is only 1 away from 36'))],
  notes: [H('Wren wrote: "They forget to eat." What did they need to do?', Q('infer', '"The moths forget to eat. So I took the embers out, and the sky went dark."', 'What did the moths do next?', ['They flew away to feed', 'They fell asleep', 'They flew around the camp'], 'With no bright light, the moths went to find food'))],
  calm: [H('She circles the light. What does the light stop her doing?', Q('infer', 'The light is so bright that she can\'t see into the dark corners.', 'What will help her most?', ['Less light', 'More light', 'A louder noise'], 'With less light, she can see what she is looking for'))],
  ember: [H('What was flying around the chest?', Q('infer', '"Too bright! They fly round and round and never get home."', 'Who is the note talking about?', ['The moths', 'The scouts', 'The embers'], 'Moths fly round and round a bright light'))]
};
// Short reading questions for the gates. Levels 1 and 2 are the player's reading level, and levels 3 and 4 are a small stretch.
// The wrong answers must sound possible, so that the sentence has to be read.
export const READING = [
  Q('predict', 'Ana fills a cup to the very top. Then she runs with it.', 'What will probably happen?', ['The water will spill', 'The cup will stay full', 'The water will get warm'], 'Water jumps out of a full cup when you run', 1),
  Q('infer', 'Sam looked at the clock, grabbed his bag and ran to the bus stop.', 'Why did Sam run?', ['He was late', 'He was cold', 'He had lost his bag'], 'He looked at the clock first, so he was worried about the time', 2),
  Q('words', 'The box was too heavy to lift, so Tilly had to drag it along the ground.', 'What does "drag" mean?', ['Pull', 'Carry', 'Throw'], 'She could not lift it, so she pulled it along the ground', 2),
  Q('main', 'Bees visit flowers. They carry yellow dust from one flower to the next. This helps new plants grow.', 'What is this mostly about?', ['How bees help plants', 'How bees make honey', 'Why flowers are yellow'], 'Every sentence tells you about the job that bees do for plants', 2),
  Q('picture', 'Ana stands between two tall trees. A small tent is behind her.', 'What is next to Ana?', ['A tree on each side', 'A tent on each side', 'One small tree'], '"Between two trees" means that there is one tree on each side', 2),
  Q('predict', 'Sam builds a tall tower. He puts the smallest block at the bottom and the biggest one on top.', 'What will probably happen?', ['The tower will fall over', 'The tower will stand for years', 'The blocks will get bigger'], 'A small block at the bottom can\'t hold up big ones', 2),
  Q('infer', 'Wren read the letter twice. Then she jumped up and hugged everybody.', 'What was in the letter?', ['Good news', 'Bad news', 'A maths question'], 'People jump and hug when they are happy', 2),
  Q('infer', 'Hazel tasted the soup. She made a face and drank a big glass of water.', 'What was wrong with the soup?', ['It was too salty', 'It was too cold', 'There was not enough'], 'Salty food makes people thirsty', 3),
  Q('words', 'The old bridge was not safe, so Hazel put up a sign to warn people.', 'What does "warn" mean?', ['Tell about danger', 'Ask for help', 'Say thank you'], 'The sign tells people that the bridge is not safe', 3),
  Q('picture', 'The castle stands on a hill. Water goes all the way around the hill, and there is one small bridge.', 'How can you walk to the castle?', ['Over the bridge', 'Through a tunnel', 'Along a dry path'], 'There is water on every side, so you need the bridge', 3),
  Q('main', 'Tilly made a kite. It fell down three times. She gave it a longer tail, and then it flew higher than the trees.', 'Which sentence tells the whole story?', ['Tilly fixed her kite, and it flew', 'Tilly made a very long tail', 'The kite fell down three times'], 'The other two are only small parts of the story', 4),
  Q('infer', 'Footprints go down to the lake. No footprints come back. A small boat is missing.', 'Where is the person now?', ['Out on the lake', 'Back at the camp', 'Behind you on the path'], 'The person walked to the lake and took the boat', 4),
  Q('infer', 'Tilly puts on her boots and takes an umbrella.', 'What is the weather like?', ['Rainy', 'Hot and sunny', 'Windy but dry'], 'Boots and an umbrella keep you dry in the rain', 1),
  Q('infer', 'Sam yawns and climbs into his sleeping bag.', 'How does Sam feel?', ['Tired', 'Hungry', 'Excited'], 'People yawn when they are tired', 1),
  Q('predict', 'Ana holds her marshmallow too close to the fire.', 'What will probably happen to it?', ['It will burn', 'It will get bigger', 'It will stay the same'], 'Fire is very hot, so the marshmallow will burn', 1),
  Q('infer', 'Moss\'s tummy rumbles. He looks at the sandwiches.', 'What does Moss want?', ['Some food', 'A long nap', 'A friend to play with'], 'A rumbling tummy means he is hungry', 1),
  Q('words', 'The path was slippery after the rain, so Sam nearly fell.', 'What does "slippery" mean?', ['Easy to slide on', 'Hard to see', 'Full of rocks'], 'Wet paths make your feet slide', 1),
  Q('infer', 'Wombats do poos shaped like cubes.', 'Which one has the same shape as a wombat poo?', ['A dice', 'A ball', 'An egg'], 'A cube has flat sides like a dice', 1),
  Q('predict', 'Dark clouds are coming. The tent is still in its bag.', 'What should the scouts do now?', ['Put up the tent', 'Go for a swim', 'Hang out wet clothes'], 'The tent will keep them dry when it rains', 1),
  Q('words', 'The chick was so fragile that Hazel held it very gently.', 'What does "fragile" mean?', ['Easy to hurt', 'Very noisy', 'Hard to catch'], 'Hazel is gentle because the chick could get hurt', 1),
  Q('main', 'Cows give milk. Hens lay eggs. Sheep give wool.', 'What is this mostly about?', ['Animals give us useful things', 'Farm animals are noisy', 'Sheep are soft'], 'Every sentence tells you what an animal gives us', 1),
  Q('predict', 'Sam ties one end of the rope bridge. He forgets to tie the other end.', 'What will happen when Ana steps on it?', ['The bridge will fall', 'The bridge will hold', 'The rope will get longer'], 'A rope bridge needs both ends tied', 1),
  Q('infer', 'Hazel looks at the sky full of stars and turns on her torch.', 'What time of day is it?', ['Night', 'Morning', 'Lunch time'], 'We see stars and need a torch at night', 1),
  Q('words', 'The water was so shallow that it only covered Ana\'s toes.', 'What does "shallow" mean?', ['Not deep', 'Not clean', 'Very cold'], 'Water that only covers your toes is not deep', 1),
  Q('main', 'Tilly packed her tent. She rolled up her sleeping bag. Then she filled her water bottle.', 'What is Tilly doing?', ['Getting ready for camp', 'Going to sleep', 'Washing her things'], 'A tent, a sleeping bag and water are all for camp', 1),
  Q('predict', 'Moss smells carrots in Sam\'s bag. The bag is open, and Sam is looking the other way.', 'What will Moss probably do?', ['Take a carrot', 'Close the bag', 'Run away from the bag'], 'Moss is hungry, and nobody is watching the open bag', 1),
  Q('infer', 'Ana\'s hands shook. She held the rope very tightly and did not look down.', 'How does Ana feel?', ['Scared', 'Bored', 'Angry'], 'Shaking hands and holding tight show that she is scared', 2),
  Q('infer', 'Everyone clapped. Sam\'s cheeks went red and he looked at his shoes.', 'How does Sam feel?', ['Shy', 'Angry', 'Sad'], 'Red cheeks and looking down show that he is shy', 2),
  Q('predict', 'Tilly left the food box open. A hungry possum is watching from a tree.', 'What will probably happen?', ['The possum will take some food', 'The possum will fall asleep', 'Tilly will give the possum a name'], 'The possum is hungry, and the box is open', 2),
  Q('words', 'Moss was reluctant to jump into the icy creek. He stepped back.', 'What does "reluctant" mean?', ['Not wanting to', 'Ready to', 'Too slow to'], 'Moss stepped back, so he did not want to jump', 2),
  Q('main', 'Ants carry food. Ants dig tunnels. Ants look after their eggs.', 'What is this mostly about?', ['Ants work hard', 'Ants are strong', 'Ants live in tunnels'], 'Every sentence tells you about a job that ants do', 2),
  Q('infer', 'A mother wombat\'s pouch faces backwards. She kicks dirt behind her when she digs.', 'Why does a backwards pouch help?', ['It keeps dirt off her baby', 'It helps her run faster', 'It helps her dig deeper'], 'The opening faces away from the dirt, so it stays clean inside', 2),
  Q('main', 'Pack water. Wear a hat. Tell an adult where you are going.', 'What is this mostly about?', ['Staying safe on a walk', 'Packing a lunch box', 'Choosing a new hat'], 'All three steps keep you safe on a walk', 2),
  Q('infer', 'The campfire is only grey ash. The ash is cold.', 'What do we know?', ['The fire went out long ago', 'The fire just went out', 'Somebody just lit the fire'], 'Ash stays warm for hours, so cold ash means a long time', 2),
  Q('infer', 'Sam gave Tilly the last sandwich because she dropped hers.', 'What is Sam like?', ['Kind', 'Greedy', 'Careless'], 'He gave away the last sandwich to help her', 2),
  Q('predict', 'It has rained hard all day. The creek was low this morning.', 'What will the creek be like now?', ['Deeper', 'Lower', 'Dry'], 'A lot of rain makes a creek deeper', 2),
  Q('words', 'The tent was enormous. All twenty scouts fitted inside.', 'What does "enormous" mean?', ['Very big', 'Very old', 'Very strong'], 'Twenty scouts only fit in a very big tent', 2),
  Q('main', 'First Tilly found dry sticks. Next she made a small pile. Then Hazel lit the pile.', 'What is this mostly about?', ['Making a campfire', 'Cleaning the forest', 'Building a hut'], 'Each step helps to make the campfire', 2),
  Q('infer', 'Wren tiptoed past the tents and whispered, "This way."', 'Why did Wren whisper?', ['People were asleep', 'Wren was angry', 'The wind was loud'], 'We tiptoe and whisper so that we don\'t wake people', 2),
  Q('words', 'The bridge was narrow, so the scouts had to walk one at a time.', 'What does "narrow" mean?', ['Not wide', 'Not long', 'Not strong'], 'Two scouts could not fit side by side', 2),
  Q('predict', 'Ana planted a seed. She watered it every day and put it in the sun.', 'What will probably happen?', ['A plant will grow', 'The seed will dry out', 'The seed will float away'], 'Seeds need water and sun to grow', 2),
  Q('picture', 'Sam is behind Ana. Tilly is behind Sam.', 'Who is at the front of the line?', ['Ana', 'Sam', 'Tilly'], 'Sam and Tilly are both behind Ana', 1),
  Q('picture', 'The map is under the hat. The hat is under the bag.', 'What is on top?', ['The bag', 'The hat', 'The map'], 'The map is under the hat, and the bag is on top of them both', 1),
  Q('picture', 'Moss has mud all over him. Only his nose is clean.', 'What would you see?', ['A muddy wombat with a clean nose', 'A clean wombat with a muddy nose', 'A wombat with mud only on its feet'], 'The mud is everywhere except on his nose', 1),
  Q('picture', 'The path goes up a hill, around a big rock and down to a lake.', 'What will you see at the end of the path?', ['A lake', 'A big rock', 'The top of a hill'], 'The path goes past the hill and the rock before it gets to the lake', 1),
  Q('picture', 'A lantern hangs on each side of the door. Moths fly around them.', 'How many lanterns can you see?', ['2', '1', '4'], 'A door has two sides, with one lantern on each side', 2),
  Q('picture', 'Ana sits with her back to the fire. She looks at the dark forest.', 'What is in front of Ana?', ['The forest', 'The fire', 'Her tent'], 'The fire is behind her back, so she faces the forest', 2),
  Q('picture', 'Tilly stood on her toes, but her fingers still could not touch the branch.', 'Where is the branch?', ['High above Tilly', 'Next to her feet', 'Just behind her back'], 'She stands on her toes to reach up, and it is still too high', 2),
  Q('picture', 'We could only see the flag on top of the boat. Fish swam in and out of the boat\'s windows.', 'Where is the boat?', ['Under the water', 'On the beach', 'Far out at sea'], 'The boat has sunk, so only its flag is above the water', 3),
  Q('picture', 'Long shadows lay across the camp. Behind the hills, the sky was turning from orange to black.', 'What time is it?', ['Early evening', 'Early morning', 'The middle of the day'], 'The sky is getting darker, so night is coming', 3),
  Q('picture', 'Wren walked around the pond until she saw her own footprints in front of her.', 'Where is Wren now?', ['Back where she started', 'On the other side of the pond', 'In the middle of the pond'], 'Her own footprints show that she has been there before', 4),
  Q('infer', 'Moss looked at the empty plate. Then he looked at the crumbs on Sam\'s shirt.', 'What does Moss think?', ['Sam ate the food', 'Sam dropped the plate', 'Sam is still hungry'], 'The food is gone, and the crumbs are on Sam', 3),
  Q('words', 'The creek was too wide to leap, so Sam put a log across it.', 'What does "leap" mean?', ['Jump over', 'Swim in', 'Walk beside'], 'Sam could not jump that far, so he needed a log', 3),
  Q('main', 'Sam lost his hat. He looked in the tent and by the creek. Then Ana laughed and pointed at his head.', 'Which sentence tells the whole story?', ['Sam was wearing the hat he had lost', 'Sam looked for his hat by the creek', 'Ana laughed at a funny hat in the tent'], 'Ana pointed at his head because the hat was there all the time', 3),
  Q('main', 'A storm broke the bridge. The scouts tied logs together with rope. By night, they could cross again.', 'Which sentence tells the whole story?', ['The scouts fixed a broken bridge', 'The scouts found some logs and rope', 'A big storm came in the night'], 'The storm, the logs and the crossing are all parts of fixing the bridge', 4),
  Q('predict', 'The wind has blown out two candles. Only one is left, and Sam opens the window wider.', 'What will probably happen?', ['The last candle will go out', 'All the candles will light up', 'The room will get warmer'], 'More wind will come in and blow it out', 4),
  Q('words', 'Ana was certain that the tent was here. She had put it up herself.', 'What does "certain" mean?', ['Completely sure', 'A little worried', 'Very surprised'], 'She put the tent up herself, so she knows where it is', 4),
  Q('main', 'Owls see well at night. Their wings make no sound. They can hear a mouse under leaves.', 'What is this mostly about?', ['Why owls are good hunters', 'Why mice hide from owls', 'Where owls sleep'], 'Good eyes, quiet wings and good ears all help an owl hunt', 3),
  Q('main', 'Ana got lost, but she did not run. She sat down and blew her whistle until her leader came.', 'What is the best title?', ['Ana stays safe', 'Ana runs home', 'The broken whistle'], 'Ana did the safe thing, and it worked', 3),
  Q('predict', 'Moss dug under the fence last night, and the night before. Tonight there is a carrot on the other side.', 'What will Moss probably do?', ['Dig under the fence', 'Wait for the gate to open', 'Go to bed early'], 'He has done it twice, and now there is a carrot too', 3),
  Q('infer', '"I am not scared," said Tilly. Her torch shook, and she moved closer to Hazel.', 'How does Tilly really feel?', ['Scared', 'Brave', 'Cold and hungry'], 'Her words say one thing, but her shaking hand shows another', 3),
  Q('words', 'Tilly hesitated at the creek. She put one foot out, then pulled it back.', 'What does "hesitated" mean?', ['Waited because she was not sure', 'Jumped as far as she could', 'Fell into the water'], 'She put her foot out and pulled it back, so she was not sure', 3),
  Q('infer', 'Ana looked at the map again. She looked left, then right, then back at the map.', 'What is the problem?', ['Ana does not know the way', 'Ana is late for lunch', 'Ana\'s map is too heavy'], 'She keeps checking the map because she can\'t find the way', 3),
  Q('predict', 'Sam put a bag of ice in his backpack. Then he walked in the hot sun all morning.', 'What did Sam find in the bag at lunch?', ['Water', 'Ice', 'Snow'], 'Ice melts on a hot day and turns into water', 4),
  Q('main', 'Wombats dig long tunnels. When there is a bushfire, other animals hide inside them.', 'What is the best title?', ['How wombats help others', 'How bushfires start', 'Why wombats hide'], 'The tunnels keep other animals safe', 4),
  Q('main', 'Bats eat insects at night. One bat can eat hundreds of mosquitoes, so farmers like having bats close by.', 'What is this mostly about?', ['Why bats are useful', 'Why bats sleep all day', 'Why farmers work at night'], 'Bats eat insects that people and farmers don\'t want', 4),
  Q('infer', '"Great, more rain," said Sam. He tipped the water out of his boots and frowned.', 'How does Sam really feel?', ['Fed up', 'Happy', 'Proud'], 'He says "great", but he is frowning, so he does not mean it', 4),
  Q('predict', 'Tilly blows more and more air into her balloon. It is already very big.', 'What will probably happen?', ['It will pop', 'It will get smaller', 'It will stay the same'], 'A balloon can only hold so much air', 1),
  Q('predict', 'Sam leaves his ice cream in the hot sun. Then he goes to play for an hour.', 'What will he find when he comes back?', ['A melted ice cream', 'A frozen ice cream', 'A bigger ice cream'], 'Ice cream melts in the hot sun', 1),
  Q('predict', 'The bus leaves in one minute. Ana is still in her pyjamas.', 'What will probably happen?', ['She will miss the bus', 'She will be the first on the bus', 'She will wait a long time for the bus'], 'One minute is not enough time to get dressed and get to the bus', 2),
  Q('predict', 'When Hazel rings the bell, the chickens always run to the gate for food. Hazel rings the bell now.', 'What will the chickens do?', ['Run to the gate', 'Run away from Hazel', 'Go to sleep'], 'They do the same thing every time the bell rings', 2),
  Q('predict', 'Sam wrote his name in the sand. Now big waves are coming up the beach.', 'What will happen to his name?', ['The waves will wash it away', 'The waves will make it bigger', 'It will stay there all week'], 'Waves move the sand, so the letters will be gone', 2),
  Q('predict', 'Wren stepped in red paint. Now she is walking across a clean white floor.', 'What will be on the floor?', ['Red footprints', 'Muddy footprints', 'No footprints'], 'The red paint is still on her shoes', 2),
  Q('predict', 'Tilly built a snowman. The next day was warm and sunny.', 'What probably happened to the snowman?', ['It got smaller', 'It got bigger', 'It got harder'], 'Snow melts on a warm day', 2),
  Q('predict', 'Moss is scared of loud noises. Now a big storm is coming, with a lot of thunder.', 'What will Moss probably do?', ['Hide in the tent', 'Go out to look at the storm', 'Sleep under a tree'], 'Thunder is very loud, so he will look for a safe place', 2),
  Q('predict', 'The torch has no batteries, and the moon is behind thick clouds. The campfire is still bright.', 'How can the scouts read the map tonight?', ['By the light of the campfire', 'By the light of the torch', 'By the light of the moon'], 'The torch and the moon give no light now, but the campfire does', 3),
  Q('predict', 'The baby always sleeps in the afternoon. Sam wants to play his drum, but he must not wake her.', 'When should Sam play his drum?', ['In the morning', 'In the afternoon', 'As soon as she falls asleep'], 'The baby is awake in the morning, so the drum can\'t wake her', 3),
  Q('predict', 'The goat eats every flower that it can reach. Hazel plants new flowers behind a high fence.', 'What will probably happen to the new flowers?', ['They will be safe', 'The goat will eat them', 'They will stop growing'], 'The goat can\'t reach them behind the fence', 3),
  Q('predict', 'The crow took a shiny spoon on Monday and a shiny key on Tuesday. Today it sees a wooden cup and a silver ring.', 'What will the crow probably take today?', ['The silver ring', 'The wooden cup', 'The shiny key'], 'It takes shiny things, and silver is shiny', 3),
  Q('predict', 'The creek always runs down to the lake. Ana is lost, but she has found the creek.', 'How can Ana get to the lake?', ['Walk down beside the creek', 'Walk up to where the creek starts', 'Walk away from the creek'], 'The water is going to the lake, so she can go the same way', 3),
  Q('predict', 'Only one person at a time can cross the old bridge, or it will break. Four scouts run onto it together.', 'What will probably happen?', ['The bridge will break', 'All four will cross safely', 'Only one of them will get wet'], 'Four people are too many for the old bridge', 4),
  Q('predict', 'Sam will only blow his whistle if he gets lost. Hazel hears the whistle far away in the forest.', 'What will Hazel probably do?', ['Go and look for Sam', 'Wait for Sam to come back', 'Ask Sam to blow more quietly'], 'The whistle tells her that Sam is lost', 4),
  Q('predict', 'The desert is hot all day and very cold at night. Wren packed her sun hat, but she forgot her coat.', 'When will Wren have a problem?', ['At night', 'In the morning', 'At lunch time'], 'She needs her coat when it is very cold, and that is at night', 4),
  Q('predict', 'Sam and Ana sit on a seesaw, one at each end. Ana is up in the air. Then Sam jumps off.', 'What will happen to Ana?', ['She will go down', 'She will go up higher', 'She will stay in the air'], 'Sam held her up, and now nobody is on the other end', 4),
  Q('words', 'Hazel was exhausted after the climb. She lay down and could not take another step.', 'What does "exhausted" mean?', ['Very tired', 'Very proud', 'Very thirsty'], 'She could not take another step because she was so tired', 4)
];

// Chapter 4: puzzles made of short notes. One note is never enough, so all of them must be put together.
// things: the first one is always the right one. c: its colour, pic: the picture on it. A wrong one has `why`, which shows the clue it does not fit.
const D = (c, pic, lamp, why) => ({ c, pic, lamp, why }), BOAT = (c, oars, more, why) => ({ c, oars, [more]: true, why });
export const CLUES = {
  // Three doors and two notes.
  door: [
    { notes: ['"Lamps wake the crocs, so there is no lamp on my door."', '"My door has a picture of something that swims."'], things: [D('blue', 'fish'), D('red', 'fish', true, 'That door has a lamp. Lamps wake the crocs.'), D('green', 'star', false, 'That door has a star on it. A star doesn\'t swim.')] },
    { notes: ['"Look for a picture of something in the night sky."', '"The red door is stuck. Nobody can open it."'], things: [D('green', 'star'), D('red', 'moon', false, 'That door is red. The red door is stuck.'), D('blue', 'fish', false, 'That door has a fish on it. A fish is not in the night sky.')] },
    { notes: ['"The safe door is the colour of grass or the colour of the sea."', '"I hung a lamp on it, so that I can find it again."'], things: [D('blue', 'leaf', true), D('green', 'star', false, 'Grass is green, but that door has no lamp.'), D('red', 'moon', true, 'That door has a lamp, but it is red.')] },
    { notes: ['"I know the way in the dark, so my door doesn\'t need a lamp."', '"My door has a picture of something that falls from a tree."'], things: [D('yellow', 'leaf'), D('red', 'leaf', true, 'A leaf falls from a tree, but that door has a lamp.'), D('green', 'moon', false, 'That door has a moon on it. The moon doesn\'t fall from a tree.')] }
  ],
  // Three doors and three notes. Some notes only help when another one is read as well.
  door3: [
    { notes: ['"Pip and I painted these doors. Pip only paints things that swim."', '"Don\'t use Pip\'s door. There is deep mud behind it."', '"The door with a lamp is only a cupboard."'], things: [D('blue', 'leaf'), D('yellow', 'fish', false, 'A fish swims, so that is Pip\'s door. Pip\'s door has mud behind it.'), D('green', 'star', true, 'That door has a lamp. It is only a cupboard.')] },
    { notes: ['"My door is the same colour as my boat."', '"My boat is as green as a frog."', '"Somebody else has a green door too. Mine has a moon on it."'], things: [D('green', 'moon'), D('green', 'fish', false, 'That door is green, but it has no moon.'), D('red', 'moon', false, 'The boat is green, so the door must be green too.')] },
    { notes: ['"On Monday I used the red door. It was safe."', '"On Tuesday a big tree fell behind it. Now nobody can get out that way."', '"The door with a leaf is only a cupboard."'], things: [D('yellow', 'moon'), D('red', 'star', false, 'The red door was safe on Monday, but then a tree fell behind it.'), D('blue', 'leaf', false, 'The door with a leaf is only a cupboard.')] },
    { notes: ['"I can\'t see well at night, so there is a lamp on my door."', '"Bo has a lamp too. He painted a leaf on his door."', '"Bo\'s bed is behind his door. Please don\'t wake him!"'], things: [D('blue', 'fish', true), D('red', 'leaf', true, 'A lamp and a leaf mean that it is Bo\'s door. He is asleep!'), D('green', 'moon', false, 'That door has no lamp.')] }
  ],
  // Which one is Dot's home?
  home: [
    { notes: ['"Dot painted her door the same colour as her boat."', '"I saw Dot\'s boat today. It is as green as a frog."', '"Bo has a green door too, but his has a leaf on it."'], things: [D('green', 'fish'), D('green', 'leaf', false, 'That door is green, but the leaf means that it is Bo\'s.'), D('blue', 'fish', false, 'Dot\'s boat is green, so her door must be green too.')] },
    { notes: ['"Pip is scared of the dark, so there is a lamp on her door."', '"Dot gave her own lamp to the ducklings."', '"Bo\'s door has no lamp. It has a leaf on it."'], things: [D('yellow', 'moon'), D('green', 'leaf', false, 'That door has a leaf on it, so it is Bo\'s.'), D('yellow', 'star', true, 'Dot gave her lamp away. That door still has one.')] },
    { notes: ['"Dot\'s door was red last week. Then she painted it."', '"Her new door is the colour of a banana."', '"One yellow door has a star on it. That one is a shop."'], things: [D('yellow', 'fish'), D('red', 'fish', false, 'Dot\'s door was red last week, but she painted it.'), D('yellow', 'star', false, 'That door is yellow, but the star means that it is the shop.')] }
  ],
  // Three boats and two notes.
  boat: [
    { notes: ['"One boat has a hole. I tied a flag to it to warn people."', '"A boat with no oars just goes round and round."'], things: [BOAT('blue', true), BOAT('red', true, 'flag', 'That boat has a flag. The flag means that it has a hole.'), BOAT('green', false, '', 'That boat has no oars.')] },
    { notes: ['"My boat is the colour of a banana."', '"My lamp fell into the water, so now I have no light."'], things: [BOAT('yellow', true), BOAT('yellow', true, 'lamp', 'That boat is yellow, but it still has its lamp.'), BOAT('blue', true, '', 'A banana is yellow, but that boat is blue.')] },
    { notes: ['"I rowed my boat all night, and now my arms hurt."', '"The blue boat is Nell\'s. She needs it today."'], things: [BOAT('red', true), BOAT('blue', true, '', 'That boat is blue. Nell needs it today.'), BOAT('green', false, '', 'You can\'t row a boat that has no oars.')] },
    { notes: ['"I put a flag on my boat, so that my friends can see it in the mist."', '"My old green boat leaks. I use a different one now."'], things: [BOAT('red', true, 'flag'), BOAT('green', true, 'flag', 'That boat has a flag, but the green boat leaks.'), BOAT('yellow', true, '', 'That boat has no flag.')] }
  ],
  // Pictures to jump on in the right order: a, then b, then c. Each pair of notes fits only one order.
  order: [
    (a, b, c) => [`"I jumped on the ${b} straight after the ${a}."`, `"I finished on the ${c}."`],
    (a, b, c) => [`"The ${b} was in the middle."`, `"I jumped on the ${a} before the ${c}."`],
    (a, b, c) => [`"I started on the ${a}."`, `"I jumped on the ${b} before the ${c}."`]
  ]
};
export const PICTURES = ['fish', 'moon', 'leaf', 'star'];

// The stones on the Stone Giant's hand. The first stone of each set is the weak one, and `why` says what is wrong with the others.
// row: the order matters, so the stones stay next to each other in this order, or in the mirror of it.
const ST = (c, has, why) => ({ c, has, why });
export const WEAK = [
  { clue: 'The weak stone is not red. There is no moss on it.', stones: [ST('blue'), ST('red', '', 'The weak stone is not red.'), ST('blue', 'moss', 'The weak stone has no moss.')] },
  { clue: 'The weak stone is the colour of a banana. It has no star.', stones: [ST('yellow'), ST('yellow', 'star', 'That stone is yellow, but it has a star.'), ST('green', '', 'A banana is yellow, but that stone is green.')] },
  { clue: 'The weak stone has a crack. It is the same colour as grass.', stones: [ST('green', 'crack'), ST('green', '', 'That stone is green, but it has no crack.'), ST('blue', 'crack', 'Grass is green, but that stone is blue.')] },
  { clue: 'Moss grows on two of the stones. The weak stone is the other one.', stones: [ST('red'), ST('blue', 'moss', 'That stone has moss on it.'), ST('yellow', 'moss', 'That stone has moss on it.')] },
  { clue: 'The red stone is too hard. The weak one has a crack.', stones: [ST('yellow', 'crack'), ST('red', 'crack', 'That stone has a crack, but red is too hard.'), ST('blue', '', 'That stone has no crack.')] },
  { clue: 'The weak stone is the colour of a clear sky. It has a star.', stones: [ST('blue', 'star'), ST('blue', '', 'That stone is blue, but it has no star.'), ST('red', 'star', 'A clear sky is blue, but that stone is red.')] },
  { clue: 'The weak stone is next to the red one. It has a crack.', row: true, stones: [ST('red', '', 'That is the red stone. The weak one is next to it.'), ST('yellow', 'crack'), ST('blue', 'crack', 'That stone is not next to the red one.')] },
  { clue: 'The weak stone is at one end. It is not the blue one.', row: true, stones: [ST('blue', '', 'That stone is at one end, but it is blue.'), ST('red', '', 'That stone is in the middle, not at one end.'), ST('green')] },
  { clue: 'The weak stone has a star. It is not next to the green one.', row: true, stones: [ST('yellow', 'star'), ST('blue', 'star', 'That stone is next to the green one.'), ST('green', '', 'That stone has no star.')] }
];

// The posts in the octopus's cave. The first post of each set is the strong one, and `why` says what is wrong with the others.
export const POSTS = [
  { clue: 'The strong post has stripes. It is not red.', posts: [ST('blue', 'stripes'), ST('red', 'stripes', 'That post has stripes, but it is red.'), ST('green', 'dots', 'That post has dots, not stripes.')] },
  { clue: 'The strong post is the colour of grass. It has no dots.', posts: [ST('green'), ST('green', 'dots', 'That post is green, but it has dots.'), ST('blue', '', 'Grass is green, but that post is blue.')] },
  { clue: 'The strong post has a shell on it. It is the colour of a banana.', posts: [ST('yellow', 'shell'), ST('yellow', '', 'That post is yellow, but it has no shell.'), ST('red', 'shell', 'A banana is yellow, but that post is red.')] },
  { clue: 'Two of the posts have dots. The strong post is the other one.', posts: [ST('red'), ST('blue', 'dots', 'That post has dots on it.'), ST('green', 'dots', 'That post has dots on it.')] },
  { clue: 'The yellow post is too weak. The strong one has stripes.', posts: [ST('green', 'stripes'), ST('yellow', 'stripes', 'That post has stripes, but yellow is too weak.'), ST('red', '', 'That post has no stripes.')] },
  { clue: 'The strong post has no shell and no stripes.', posts: [ST('blue', 'dots'), ST('red', 'shell', 'That post has a shell on it.'), ST('yellow', 'stripes', 'That post has stripes on it.')] },
  { clue: 'The strong post is the colour of a clear sky. It has a shell.', posts: [ST('blue', 'shell'), ST('blue', 'dots', 'That post is blue, but it has no shell.'), ST('green', 'shell', 'A clear sky is blue, but that post is green.')] },
  { clue: 'Two posts are the same colour. The strong post is the other one.', posts: [ST('yellow', 'dots'), ST('red', 'dots', 'There is another red post.'), ST('red', 'stripes', 'There is another red post.')] }
];

// The lullaby for the sand worm. Each note fits only one order of its three bells, and `why` explains it after a mistake.
export const LULLABY = [
  { clue: 'Ring the blue bell first. The red bell is not last.', order: ['blue', 'red', 'green'], why: 'Blue was first. Red was not last, so red was second.' },
  { clue: 'Finish with the green bell. Ring the red bell before the blue one.', order: ['red', 'blue', 'green'], why: 'Green was last. Red came before blue.' },
  { clue: 'Do not start with red or blue. The red bell is last.', order: ['green', 'blue', 'red'], why: 'Only green was left to start with. Red was last.' },
  { clue: 'The yellow bell is in the middle. Ring blue before red.', order: ['blue', 'yellow', 'red'], why: 'Yellow was in the middle, and blue came before red.' },
  { clue: 'Start with the colour of grass. Finish with the colour of a banana.', order: ['green', 'red', 'yellow'], why: 'Grass is green, and a banana is yellow.' },
  { clue: 'Finish with the blue bell. Do not start with the red one.', order: ['green', 'red', 'blue'], why: 'Blue was last. Red was not first, so green was first.' },
  { clue: 'The yellow bell is not first and not last. Start with the red one.', order: ['red', 'yellow', 'blue'], why: 'Red was first. Yellow was in the middle.' },
  { clue: 'Start with the colour of a clear sky. The green bell is not second.', order: ['blue', 'yellow', 'green'], why: 'A clear sky is blue. Green was not second, so it was last.' }
];

// Animals on the trail. The notebook keeps their facts. A touch from a wild one costs a life, and `tip` says how to get past it.
export const ANIMALS = {
  cow: { name: 'Cow', facts: ['No two spotted cows have the same pattern.', 'A cow has one big stomach with four parts.', 'Cows feel calmer when a friend is close by.', 'A cow chews its food, swallows it, then brings it back up to chew again!'] },
  chicken: { name: 'Chicken', facts: ['Chickens roll in dust to keep their feathers clean.', 'Chickens are distant relatives of Tyrannosaurus rex.', 'A hen clucks to her chicks while they are still inside their eggs.', 'Chickens have one alarm for danger in the sky and another for danger on the ground.'] },
  kangaroo: { name: 'Kangaroo', wild: true, tip: 'Wait for the kangaroo to hop away, then run past.', facts: ['A group of kangaroos is called a mob.', 'A newborn joey is about as big as a jellybean.', 'A kangaroo uses its tail like an extra leg when it walks slowly.', 'Kangaroos are very good swimmers.'] },
  wombat: { name: 'Wombat', wild: true, tip: 'Wild wombats are grumpy! Jump over it, or run around it.', facts: ['Wombats do poos shaped like cubes!', 'A mother wombat\'s pouch faces backwards, so dirt stays out when she digs.', 'A wombat can run faster than most people.', 'A wombat\'s front teeth never stop growing.'] },
  // Ducks only live in the marsh, so the Animal Friend badge doesn't ask for them.
  duck: { name: 'Duck', extra: true, facts: ['Water rolls off a duck\'s feathers, so its skin stays dry.', 'Ducklings can swim when they are only one day old.', 'A duck can sleep with one eye open to watch for danger.'] },
  penguin: { name: 'Little penguin', extra: true, facts: ['Little penguins are the smallest penguins in the world.', 'Little penguins hunt in the sea all day and come home after dark.', 'Penguins can\'t fly. They use their wings to swim fast.'] },
  camel: { name: 'Camel', extra: true, facts: ['A camel\'s hump is full of fat, not water.', 'A camel can shut its nose to keep the sand out.', 'Camels have two rows of long eyelashes.'] },
  devil: { name: 'Thorny devil', extra: true, facts: ['A thorny devil is a small Australian lizard covered in spikes.', 'A thorny devil can drink with its skin. Water runs along it to its mouth!', 'Thorny devils only eat ants. They can eat thousands in a day.'] },
  hare: { name: 'Snow hare', extra: true, facts: ['Some hares turn white in winter, so they are hard to see in the snow.', 'Baby hares are born with their eyes open.', 'Big, furry back feet stop a snowshoe hare from sinking into the snow.'] },
  goat: { name: 'Mountain goat', wild: true, extra: true, tip: 'Mountain goats have sharp horns! Wait until it walks past.', facts: ['A mountain goat\'s feet have soft pads that grip the rock.', 'A baby mountain goat can stand up soon after it is born.', 'Mountain goats grow a thick, woolly coat for winter.'] },
  bat: { name: 'Flying fox', wild: true, tip: 'A flying fox is a big bat. Wait until it flies past.', facts: ['Flying foxes sleep upside down in trees.', 'Flying foxes eat fruit, flowers and nectar.', 'Flying foxes spread seeds that grow into new trees.'] }
};

// Signs on the trail. Tap the goal to read one again.
export const SIGNS = {
  fork1: { title: 'Choose a path', text: ['Stream: jump on the right answers and ride rafts.', 'Giants: jump over logs and dodge a swinging bag.'] },
  fork2: { title: 'Choose a path', text: ['Waterfall: ride rafts and jump on the right answers.', 'Tunnels: crawl in the dark and answer a question.', 'Treetops: climb high and ride a zip line.'] },
  fork3: { title: 'Choose a path', text: ['Cliff: rolling logs and falling planks.', 'Ravine: a tricky bridge and jumping on the right answers.'] },
  towers: { title: 'Only one tower is safe', text: ['The safe tower has no flag. It is not blue.'], goal: 'Safe tower: no flag, not blue',
    kinds: [{ cols: [0xa8713f], flag: true, why: 'CRACK! The safe tower has no flag.' }, { cols: [0x3f7fc4], why: 'Splash! The safe tower is not blue.' }, { cols: [0x8f8a80, 0x857f74], safe: true }] },
  fire: { title: 'Two ways up', text: ['High ridge: watch out for flyers and run over falling planks.', 'Lava tunnel: jump on the right answers and wait for flames.'], goal: 'Choose a path' },
  marsh: { title: 'Two ways across', text: ['Croc bend: jump on sleepy crocs and find the right order.', 'Old boats: dodge the swinging bags and choose a boat.'], goal: 'Choose a path' },
  snow: { title: 'Two ways up', text: ['Windy ridge: hide from the wind and run over falling planks.', 'Ice cave: watch out for icicles and jump on the right answers.'], goal: 'Choose a path' },
  sky: { title: 'Two ways across', text: ['Sinking clouds: keep hopping, and wait for the crystals to shine.', 'Star wheel: ride round on the wheel and jump on the right answers.'], goal: 'Choose a path' },
  sea: { title: 'Two ways across', text: ['Coral garden: bounce on jellyfish and cross while the clams are open.', 'Shipwreck: jump over sliding crates and jump on the right answers.'], goal: 'Choose a path' },
  desert: { title: 'Two ways across', text: ['Quicksand flats: keep moving so that you don\'t sink, and bounce on big drums.', 'Buried temple: run past moving walls and jump on the right answers.'], goal: 'Choose a path' },
  cave: { title: 'Two ways down', text: ['The river path has crystals that fade. The old mine has a fast cart.'], goal: 'Choose a path' },
  bridges: { title: 'Only one bridge is safe', text: ['The safe bridge has no lanterns and no flowers.'], goal: 'Safe bridge: no lanterns, no flowers',
    kinds: [{ lamps: true, why: 'SNAP! The safe bridge has no lanterns.' }, { flowers: true, why: 'SNAP! The safe bridge has no flowers.' }, { gap: true, safe: true }] }
};
// The seven routes, in the order the forks appear.
export const FORKS = [['The edge of the forest', [['stream', 'Stream'], ['giants', 'Giants']]], ['The deep forest', [['falls', 'Waterfall'], ['tunnels', 'Tunnels'], ['trees', 'Treetops']]], ['The mountain', [['cliff', 'Cliff'], ['ravine', 'Ravine']]]];

export const DESERT = ['The Whispering Desert', [['quick', 'Quicksand flats'], ['temple', 'Buried temple']]]; // Chapter 8
export const TRAIN = ['Runaway Train', [['high', 'High Bridge'], ['glow', 'Glow-worm Tunnel']]]; // Chapter 10
export const SEA = ['The Deep Blue Bay', [['coral', 'Coral garden'], ['wreck', 'Shipwreck']]]; // Chapter 7
export const SKY = ['The Sky Islands', [['puffs', 'Sinking clouds'], ['wheel', 'Star wheel']]]; // Chapter 6
export const SNOW = ['The Snowy Mountain', [['windy', 'Windy ridge'], ['icicle', 'Ice cave']]]; // Chapter 5
// Chapter 2.
export const MARSH = ['The Misty Marsh', [['reeds', 'Croc bend'], ['boats', 'Old boats']]]; // Chapter 4
export const FIRE = ['The Fire Fields', [['ridge', 'High ridge'], ['tube', 'Lava tunnel']]]; // Chapter 3
export const CAVES = ['The Crystal Caves', [['river', 'River'], ['mine', 'Old mine']]];

export const WORDS = {
  wobble: 'Move from side to side, as if it will fall.', thorns: 'Sharp points on a plant.', weak: 'Not strong.',
  castle: 'A big, strong building where kings and queens lived long ago.', guest: 'Somebody you invite to your home.', bronze: 'A brown metal.', bucket: 'You carry water in it. It has a handle.', jug: 'You pour water or milk from it.', froze: 'Turned into ice.', library: 'A room full of books.', crow: 'A big black bird.', echo: 'A sound that comes back to you from a wall or a hill.', warn: 'Tell somebody about danger.', barrel: 'A big round box made of wood. It can hold water or food.', magnet: 'Iron sticks to it.', armour: 'Metal clothes that keep a knight safe.', stiff: 'Hard to bend or move.', drain: 'A hole where water runs away.', pump: 'A machine that moves water.', trunk: 'A big box for clothes. It is also the thick part of a tree.', clockwork: 'It moves with springs and little wheels, like an old clock.', lonely: 'Sad because you are alone.', knight: 'A soldier who wore metal clothes long ago.', cushions: 'Soft pillows to sit on.',
  flood: 'A lot of water that covers the land.', parade: 'Many people who walk through the streets together, often with music.',
  brake: 'The part that makes a train or a bike stop.', parcel: 'A box or a packet that goes by post.', junction: 'A place where train lines meet.', lever: 'A handle that you push or pull.', signal: 'A sign that tells a train driver to stop or go.', wagon: 'A part of a train. The engine pulls it.', engine: 'The front part of a train. It pulls the wagons.', planks: 'Long, flat pieces of wood.', runaway: 'Moving fast, with nobody to stop it.', sandbags: 'Bags full of sand. They are heavy.', tide: 'The sea coming in and going out again.',
  desert: 'A very dry place where it almost never rains.', quicksand: 'Soft, wet sand that pulls things down.', temple: 'A very old building where people came to pray.', buried: 'Covered with earth or sand.', lullaby: 'A soft song that helps somebody fall asleep.', saddle: 'A seat for riding on an animal\'s back.', thorn: 'A sharp point on a plant.', yawn: 'Open your mouth wide because you are tired.', silent: 'With no sound at all.', snore: 'Breathe loudly while you sleep.', sunrise: 'The time when the sun comes up.', sunset: 'The time when the sun goes down.',
  lighthouse: 'A tall tower by the sea. Its bright light helps ships find their way.', octopus: 'A sea animal with eight long arms.', shipwreck: 'A ship that sank a long time ago.', bay: 'A place where the sea curves into the land.', deck: 'The floor of a ship.', coral: 'Tiny sea animals that grow into hard, bright shapes.', clams: 'Sea animals with two shells that open and shut.', jellyfish: 'A soft sea animal that floats. Some of them glow.', current: 'Water that moves strongly in one direction.', eels: 'Long, thin fish that look like snakes.', helmet: 'A hard hat that covers your head.', crates: 'Big wooden boxes.', curled: 'Rolled up into a round shape.',
  giant: 'A huge person from old stories.', cannon: 'A big, heavy tube that fires things into the air.', thief: 'Somebody who takes things that are not theirs.', guard: 'Watch something to keep it safe.', keeper: 'Somebody who looks after a place.',
  yeti: 'A big, furry snow monster from old stories.', avalanche: 'A lot of snow that slides down a mountain very fast.', blizzard: 'A storm with strong wind and lots of snow.', icicles: 'Long, pointed pieces of ice that hang down.', giggle: 'A small, happy laugh.', diary: 'A book where you write what happens each day.', ridge: 'The long, narrow top of a hill.', sled: 'A seat that slides over snow.', drips: 'Falls in small drops.', puddle: 'A small pool of water.',
  marsh: 'Soft, wet land where reeds grow.', mist: 'A thin cloud close to the ground.', webbed: 'With skin between the toes, like a duck\'s feet.', pelican: 'A big water bird with a very large beak.', platypus: 'An animal with a flat tail and a beak like a duck\'s. It swims well.',
  lantern: 'A lamp that you can carry or hang up.', ducklings: 'Baby ducks.', dam: 'A wall that holds back water.', oars: 'Long poles with flat ends, used to row a boat.', cupboard: 'A small space with a door, where things are kept.', crocs: 'Crocodiles.', leaks: 'Lets water in.', rowed: 'Moved a boat with oars.',
  magma: 'Rock so hot that it has melted.', pterosaurs: 'Flying reptiles from the time of the dinosaurs.', erupting: 'Throwing out hot rock and ash.', swoop: 'Fly down very fast.',
  enormous: 'Very, very big.', shade: 'Something that blocks light.', shaded: 'Covered, so that less light gets out.', circles: 'Goes round and round something.',
  beacon: 'A bright light on a high place that helps people find their way.',
  embers: 'Small glowing pieces left from a fire.', ember: 'A small glowing piece left from a fire.',
  vanished: 'Disappeared suddenly.', moths: 'Insects like butterflies that fly at night.', wobbly: 'Shaky and not straight.', fades: 'Slowly goes away.',
  gently: 'In a soft and careful way.', graph: 'A picture that shows how many.',
  likely: 'Will probably happen.', chance: 'How likely something is to happen.', shadows: 'Dark shapes made when something blocks the light.',
  equally: 'So that everyone gets the same amount.', rumbles: 'Makes a low, rolling sound.', ash: 'The grey powder left after a fire.', pouch: 'A pocket on an animal\'s tummy where a baby grows.',
  lanterns: 'Lamps that you can carry or hang up.', kettle: 'A pot for boiling water.', icy: 'Very, very cold.', possum: 'A furry animal that climbs trees and comes out at night.'
};

export const SKILLS = {
  stones: ['Maths', 'Times tables on the stepping stones'],
  divide: ['Maths', 'Division'],
  decimal: ['Maths', 'Tenths and hundredths'],
  shape: ['Maths', 'Rows of tiles'],
  double: ['Maths', 'Doubles and halves'],
  match: ['Maths', 'Finding the pair that makes a number'],
  build: ['Maths', 'Working out how many blocks to build with'],
  table: ['Maths', 'Times tables'],
  addsub: ['Maths', 'Adding and taking away'],
  number: ['Maths', 'Comparing numbers'],
  time: ['Maths', 'Telling the time'],
  pattern: ['Maths', 'Counting in a times table'],
  chance: ['Maths', 'What is likely'],
  money: ['Maths', 'Money'],
  measure: ['Maths', 'Metres, centimetres, grams and kilograms'],
  graph: ['Maths', 'Reading a graph'],
  word: ['Maths', 'Word problems'],
  fraction: ['Maths', 'Fractions'],
  infer: ['Reading', 'Working out what a clue means'],
  predict: ['Reading', 'Saying what will happen next'],
  picture: ['Reading', 'Making a picture in your mind'],
  main: ['Reading', 'Finding the main idea'],
  clues: ['Reading', 'Putting several notes together'],
  words: ['Reading', 'Working out what a word means'],
  recall: ['Reading', 'Remembering the story'],
  signs: ['Reading', 'Using a sign to choose the safe way']
};

// --- Chapter 9: the castle ---
// What the thing says when the player looks at it. A list means that one line is for a later time.
const PLACE = { oven: 'next to the oven', window: 'under the window', sink: 'near the sink' };
export const cook = r => ({ title: 'The cook\'s note', text: [`"I dropped the library key in the bucket ${PLACE[r.bucket]}."`, '"The bucket was full of water, and that night was the coldest of the year."'] });
export const LOOKS = {
  front: 'The front door is locked. Its big lock is made of gold.', table: 'Twelve plates, and thick dust on every one. Nobody has eaten here for a very long time.', stand: 'Two huge footprints in the dust. Somebody very big stood here, and then walked away.',
  library: 'This door is locked. The lock is made of bronze.', gate: 'The gate is shut. There is a square hole where a handle should go.', pot: 'The water in this pot is nice and warm.', tap: 'Brrr! The water from this tap is very cold.',
  jars: 'All the jars are empty. One says: "Dinner for twelve, just in case somebody comes."', ice: 'This water froze a long time ago. The ice is too cloudy to see through.',
  cushions: 'A big pile of soft cushions. Moss jumps in and disappears.', wheel: 'An iron wheel on the wall. Chains go up to a giant magnet under the roof.', globe: 'It is a very old globe. Somebody drew a tiny castle on it.', chair: 'One big chair, and one empty chair next to it.',
  drain: 'There is something made of iron at the bottom. It is much too far down to reach.', drainwet: 'The drain is full of water. You can\'t see the bottom.', barrel: 'Six old barrels in a row. One of them is red.', glove: 'This suit of armour holds a shiny shield. Its metal hand is too stiff to open.', swords: 'Wooden swords for children. Nobody has ever played with them.', lamp: 'An iron lamp. A chain goes up into the roof.',
  bell: 'A giant bell. Moss wants to ring it, but you shake your head.', ladder: 'An old wooden ladder. It goes up to the roof.', trunk: 'A heavy trunk full of party hats. They are all new.', cage: 'A small silver cage with a gold key inside. Its little window waits for some light.', cagelit: 'The cage is open.', drainempty: 'The drain is empty now.', pumped: 'The pump did a good job.', chestopen: 'The chest is empty now.', star: 'A star on the floor. The moon shines on it.', pour: 'Something could happen here. Do you have something in your bag?', clank: 'His knees squeak very loudly. They need something from your bag.'
};
// Wrong ideas get a funny answer that also helps. The key is the object and the thing.
export const NOPE = {
  'empty>ice': 'You wave the empty jug at the ice. Nothing happens. The jug needs something in it.', 'cold>ice': 'You pour cold water on the ice. Now there is even more ice!', 'empty>front': 'You knock on the door with the jug. Nobody opens.',
  'warm>front': 'Now the door is clean, but it is still locked.', 'warm>library': 'You wash the door. It is still locked.', 'warm>table': 'You wash one plate. Only eleven more to go!', 'bronze>front': 'The bronze key is much too small for this big gold lock.', 'bronze>gate': 'This gate has no keyhole. It needs a handle.',
  'bronze>pot': 'Key soup? Yuck! You fish the key out again.', 'cold>stand': 'You water the dust. Now it is mud.', 'bronze>cage': 'The bronze key is too big for this little lock.',
  'magnet>drain': 'The magnet can\'t reach the bottom. It needs to hang from something long.', 'string>drain': 'The string reaches the bottom, but it can\'t pick anything up.', 'handle>glove': 'Clang! The metal hand still does not move.', 'warm>glove': 'Now the metal hand is wet. It is still stiff.', 'cold>glove': 'Now the metal hand is wet. It is still stiff.',
  'magnet>glove': 'The magnet sticks to the metal hand. The fingers still don\'t move.', 'oil>gate': 'The gate does not squeak any more. But it still has no handle.', 'oil>pump': 'The pump runs smoothly now. But it still needs somebody to push it.', 'handle>front': 'The handle does not fit here. This door needs a key.', 'handle>chest': 'The chest has no hole for a handle. It has a number lock.',
  'shield>front': 'You see your own face in the shield. The door stays locked.', 'shield>mirror': 'The shield shines, but no moonlight reaches this spot.', 'gold>gate': 'This gate has no keyhole.', 'magnet>front': 'The magnet does not stick to gold.', other: 'You try it, but nothing happens. Moss giggles.'
};
export const EMPTY = { oven: 'The ice melts. There is only an old spoon in this bucket.', window: 'The ice melts. There is only a wet sock in this bucket.', sink: 'The ice melts. There is only a carrot in this bucket.' };
// The secret door is behind one of three books. The clue needs both what the book is about and how thick it is.
export const BOOKS = [
  { clue: 'My favourite book is about an animal that lives in the sea. It is thinner than the book about ships.', books: [['crabs', 1], ['ships', 2, 'A ship is not an animal.'], ['whales', 3, 'Whales live in the sea, but this book is thicker than the book about ships.']] },
  { clue: 'My favourite book is about a bird. It is thicker than the book about boats.', books: [['owls', 3], ['boats', 2, 'A boat is not a bird.'], ['ducks', 1, 'A duck is a bird, but this book is thinner than the book about boats.']] },
  { clue: 'My favourite book is about something you can eat. It is thinner than the book about hats.', books: [['cakes', 1], ['hats', 2, 'You can\'t eat a hat.'], ['bread', 3, 'You can eat bread, but this book is thicker than the book about hats.']] }
];
export const diary = r => ({ title: 'Sir Clank\'s diary', text: ['"Nobody came to dinner again. Why does nobody answer my letters?"', `"I hid the secret door behind my favourite book. ${BOOKS[r.book].clue}"`] });
export const barrels = r => { const [at, on, back] = r.barrel, way = on > 0 ? ['right', 'left'] : ['left', 'right'], n = k => `${k} barrel${k === 1 ? '' : 's'}`; return { title: 'A note on the wall', text: [`"My string is in a barrel. Start at the red barrel. Go ${n(Math.abs(on))} to the ${way[0]}.${back ? ` Then go back ${n(back)} to the ${way[1]}.` : ''}"`] }; };
// Where to stand in the clock tower. Each clue fits only one of the three stars on the floor.
export const STAND = [['Stand between the bell and the ladder.', 'The bell is on one side of you. The ladder is on the other side.'], ['Stand between the ladder and the trunk.', 'The trunk is on one side of you. The ladder is on the other side.'], ['Stand in front of the ladder. Don\'t stand next to the bell or the trunk.', 'The ladder is behind you. Nothing is next to you.']];
export const letters = r => ({ title: 'A drawer full of letters', text: [`"Please come to dinner at my castle. It starts at ${r.mins} minutes past 7. I will cook soup for everybody. Your friend, Sir Clank."`, 'There are one hundred letters in the drawer. Every letter says the same. Nobody ever took them to the post.'] });
export const moonNote = r => ({ title: 'A note behind the clock', text: [`"Do you need the gold key? ${STAND[r.star][r.starSay]} Then hold up something shiny. The moon will do the rest."`] });
// Every note that was found, newest first.
export const papers = r => [r.done.clock && moonNote(r), r.done.letters && letters(r), r.done.barrels && barrels(r), r.done.diary && diary(r), r.done.note && cook(r)].filter(Boolean);
export const GOALS = {
  note: 'You are locked in! Search the castle', jug: 'Get the library key', warm: 'Get the library key', ice: 'Get the library key', library: 'Find the door that this key opens',
  diary: 'Search the library', book: 'Find the secret door', magnet: 'Get the iron thing out of the drain', string: 'Find something long in the cellar', pump: 'Get the water out of the drain', fish: 'Get the iron thing out of the drain', chest: 'Open the chest in the armoury', glove: 'Get the shiny shield', gate: 'Open the iron gate',
  letters: 'Search the clock tower', clock: 'Set the clock to dinner time', moon: 'Use the moonlight to open the cage', front: 'Unlock the front door!', shine: 'Lead Sir Clank away from the door', slip: 'Make Sir Clank slip', wheel: 'Catch Sir Clank with the magnet', oil: 'Help Sir Clank', ride: 'Ride home on the clockwork horse'
};
export const HINTS = {
  note: () => ['Somebody left a message for us. It is in this hall.', 'Look on the wall next to the front door.', 'Walk to the board on the left of the front door. Then tap Read.'],
  jug: () => ['We need something that can carry water. I saw one in the Great Hall.', 'Tap Notes. Read the cook\'s note again. How can we melt ice?', 'Take the jug from the small table in the Great Hall.'],
  warm: () => ['The kitchen has what we need. What makes ice melt?', 'Tap Notes. Read the cook\'s note again. Cold water won\'t help us.', 'Go to the big pot in the kitchen. Tap the jug in your bag, and then tap Use.'],
  ice: r => ['The warm water can melt some ice. The buckets are in the kitchen.', 'Tap Notes. Read the cook\'s note again. Which bucket is it?', `Stand by the bucket ${PLACE[r.bucket]}. Tap the jug in your bag, and then tap Use.`],
  library: () => ['Look closely at the key. What is it made of?', 'One lock in the Great Hall is made of the same metal.', 'Go to the door on the right of the Great Hall. Tap the key in your bag, and then tap Use.'],
  diary: () => ['Somebody was writing in the library.', 'Look on the desk.', 'Go to the desk in the library. Then tap Read.'],
  book: r => ['Sir Clank hid a door in the library.', 'Tap Notes. Read his diary again. What is the book about? How thick is it?', `Pull out the book about ${BOOKS[r.book].books[0][0]}.`],
  magnet: () => ['We need something that iron sticks to. I saw one in the library.', 'Look at the metal lamp in the library. Something is stuck to it.', 'Take the magnet from the lamp in the library.'],
  string: () => ['We need something long. The cellar has a clue.', 'Read the note on the cellar wall. Put your finger on the red barrel, and count.', 'Start next to the red barrel. Walk one barrel at a time, just like the note says.'],
  pump: () => ['The water in the drain must go first.', 'Look at the pump next to the drain.', 'Go to the pump in the cellar and tap Push. Think about groups of buckets.'],
  fish: () => ['The magnet can hold the iron thing. The string can reach it.', 'Two things in your bag work better together.', 'Tap the magnet in your bag. Then tap the string to join them. Use them on the drain.'],
  chest: () => ['The armoury is the room behind the cellar. It has a chest.', 'The number on the lock comes from the shields on the wall.', 'Count one row of shields. Then count how many rows there are, and times them.'],
  glove: () => ['A suit of armour in the armoury holds a shiny shield.', 'Its hand is stiff. What makes stiff metal move?', 'Tap the oil in your bag. Then use it on the suit of armour.'],
  gate: () => ['Now we have an iron handle. Where is the hole for it?', 'Look at the iron gate in the Great Hall.', 'Go to the iron gate in the Great Hall. Tap the handle in your bag, and then tap Use.'],
  letters: () => ['Something is hidden in the clock tower.', 'Look in the drawer.', 'Go to the desk with the open drawer in the clock tower. Then tap Read.'],
  clock: () => ['The clock shows the wrong time.', 'Tap Notes. Read the letters again. When does dinner start?', 'Go to the big clock. Count in 5s around the clock until you get to the right minutes.'],
  moon: r => ['Something shiny can send the moonlight to the cage.', 'Tap Notes, and read the note behind the clock. It says which star to stand on.', `The note says: "${STAND[r.star][r.starSay]}" Go to that star. Tap the shield in your bag, and then tap Use.`],
  front: () => ['We have a gold key now!', 'Which lock is made of gold?', 'Go to the front door in the Great Hall. Tap the gold key in your bag, and then tap Use.'],
  shine: r => ['Sir Clank follows the light from your shield.', 'Walk slowly. If you run too far away, he goes back to the door.', `Walk to the ${['blue', 'green', 'red'][r.rug]} rug, and wait for him there.`],
  slip: () => ['Water makes a stone floor slippery.', 'Look for the stone floor between Sir Clank and the cushions.', 'Stand on the grey floor between the big stand and the cushions. Use the jug there.'],
  wheel: () => ['Let him come to you. He can hear you.', 'Watch the yellow circle on the floor.', 'Stand next to the wheel. Tap Turn when he walks into the circle.'],
  oil: () => ['Listen to his knees. Squeak, squeak!', 'What did we use to help the stiff metal hand?', 'Tap the oil in your bag. Then use it on Sir Clank.']
};
// What Sir Clank says to himself when he walks past the hiding place, and what Moss says when he is coming.
export const LONELY = { library: 'Twelve chairs, and nobody to sit on them.', cellar: 'I cooked soup for everybody. Now it is cold again.', armoury: 'Nobody wants to play with my wooden swords.', tower: 'It is nearly dinner time. Maybe somebody will come tonight.' };
export const HIDE = { library: 'behind the curtain', cellar: 'in the empty barrel', armoury: 'behind the big shield', tower: 'in the empty box' };
export const RUGS = [['blue', ['Lead him to the rug that is the colour of a clear sky.', 'Lead him to the rug near the cook\'s note.']], ['green', ['Lead him to the rug that is the colour of grass.', 'Lead him to the rug next to the library door.']], ['red', ['Lead him to the rug that is the colour of a ripe tomato.', 'Lead him to the rug that is not blue and not green.']]];
// One hidden chest waits in every older chapter. Each has a riddle on its lid.
const R = (clue, ask, options, why) => ({ skill: 'infer', clue, ask, options, why });
export const RIDDLES = {
  1: R('I have a trunk, but I am not an animal. I have leaves, but I am not a book.', 'What am I?', ['A tree', 'An elephant', 'A notebook'], 'A tree has a trunk and leaves'),
  2: R('I live in the cave, but you can\'t see me. When you shout hello, I say hello back.', 'What am I?', ['An echo', 'A bat', 'A lost scout'], 'An echo is your own voice coming back from the walls'),
  3: R('I eat wood, but I have no teeth. If you give me water, I am gone.', 'What am I?', ['A fire', 'A mouse', 'A saw'], 'Fire burns wood, and water puts it out'),
  4: R('You can see me in the morning, but you can\'t hold me. When the sun gets warm, I go away.', 'What am I?', ['Mist', 'A duck', 'A pond'], 'Mist goes away when the sun warms the air'),
  5: R('I have a carrot, but I never eat it. I am afraid of warm days.', 'What am I?', ['A snowman', 'A rabbit', 'A cook'], 'A snowman has a carrot nose, and he melts on warm days'),
  6: R('I have no wings, but I fly. When I am full, I cry.', 'What am I?', ['A cloud', 'A baby bird', 'A kite'], 'A cloud floats in the sky, and rain falls when it is full'),
  7: R('I have five arms, but no hands. Half of my name shines in the sky, but I live in the sea.', 'What am I?', ['A starfish', 'An octopus', 'A crab'], 'A starfish has five arms, and stars are in the sky'),
  8: R('I follow you all day in the sun. When the sun goes down, you can\'t find me.', 'What am I?', ['Your shadow', 'Your camel', 'Your hat'], 'The sun makes your shadow, so there is no shadow without sun')
};

// --- Chapter 10: Runaway Train ---
// The boards at the junctions. `plain` names the line. `hint` doesn't: it only says what happened there, and the picture of the place does the rest.
export const RAILS = {
  places: {
    lake: { col: '#2f7fa6', plain: ['The lake line is closed today.'], hint: ['It rained all night. Now ducks swim over the rails.', 'The rowing boats are floating on top of the rails.'], art: '<path d="M4 30q5-5 10 0t10 0 10 0 10 0v12H4z" fill="#dff2fa"/><path d="M14 24h20l-4 7H18z" fill="#8a5a33"/><path d="M24 8v15M25 9l9 11h-9z" stroke="#fff" stroke-width="2" fill="#fff"/>' },
    beach: { col: '#e0b35a', plain: ['Do not use the beach line.'], hint: ['The tide came in. There are shells and crabs on the rails.', 'The waves washed away a sandcastle, and then the rails.'], art: '<circle cx="36" cy="11" r="6" fill="#fff3a0"/><path d="M4 30h40v7H4z" fill="#fff0c8"/><path d="M4 38q5-5 10 0t10 0 10 0 10 0v7H4z" fill="#2f8fc4"/><path d="M19 32V15" stroke="#8a5a33" stroke-width="3"/><path d="M7 19a13 11 0 0 1 24 0z" fill="#d64933"/>' },
    bridge: { col: '#8f5638', plain: ['The bridge line is broken.'], hint: ['Four planks are missing. You can see the river far below.', 'A flood took two of its legs, so it can\'t carry a train over the river.'], art: '<path d="M3 20h42v6H3z" fill="#fff4dc"/><path d="M8 26v16M40 26v16M8 26a16 12 0 0 1 32 0" fill="none" stroke="#fff4dc" stroke-width="5"/><path d="M2 41q5.5-5 11 0t11 0 11 0 11 0v6H2z" fill="#7fd0f5"/>' },
    farm: { col: '#96661c', plain: ['The farm line is closed today.'], hint: ['A farmer shut the gate and went to lunch.', 'Forty sheep are asleep on the rails.', 'A tractor is stuck between the rails.'], art: '<path d="M8 22 24 8l16 14v20H8z" fill="#d9584c" stroke="#fff4dc" stroke-width="2"/><path d="M18 42V28h12v14z" fill="#fff4dc"/><path d="M18 28l12 14M30 28 18 42" stroke="#b8403a" stroke-width="2"/>' },
    wood: { col: '#3f7542', plain: ['The wood line is not safe today.'], hint: ['The storm was strong. A big tree lies across the rails.', 'An owl has eggs in a nest, right next to the rails. Please keep away.'], art: '<path d="M15 6 27 26h-8l8 10H3l8-10H3z" fill="#dff0c8"/><path d="M34 12l10 16h-7l7 9H24" fill="#b9dca0"/><path d="M13 36h4v8h-4zM33 36h4v8h-4z" fill="#7a5230"/>' },
    mountain: { col: '#66708c', plain: ['Do not use the mountain line.'], hint: ['Snow slid down from the top in the night. It is higher than a train.', 'Big rocks rolled down from the top. They lie on the rails.'], art: '<path d="M3 42 19 10l9 16 5-8 12 24z" fill="#e6ecf2"/><path d="m19 10 6 11-6-2-5 2z" fill="#fff"/>' },
    town: { col: '#8f5672', plain: ['The town line is closed today.'], hint: ['It is market day. The street is full of people and fruit.', 'A school parade is walking past the shops all morning.'], art: '<path d="M5 20h13v24H5zM20 10h12v34H20zM34 24h10v20H34z" fill="#fff4dc"/><path d="M8 25h3v4H8zM13 25h3v4h-3zM23 16h3v4h-3zM28 16h3v4h-3zM23 25h3v4h-3zM28 25h3v4h-3zM38 29h3v4h-3z" fill="#8f5672"/>' }
  },
  ways: {
    high: '<svg viewBox="0 0 48 48"><path d="M2 20h44v5H2z" fill="#fff4dc"/><path d="M10 25 7 46M16 25l3 21M32 25l-3 21M38 25l3 21M9 35h10M30 35h10" stroke="#fff4dc" stroke-width="3"/><path d="M4 8h22q5 0 5-3M8 14h30q5 0 5 3" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
    glow: '<svg viewBox="0 0 48 48"><path d="M3 46V24a21 21 0 0 1 42 0v22z" fill="#7b76a8"/><path d="M11 46V26a13 13 0 0 1 26 0v20z" fill="#1c1a33"/><path d="M19 46l3-16M29 46l-3-16M17 41h14M19 35h10" stroke="#b9b5d8" stroke-width="2"/><g fill="#8affd8"><circle cx="8" cy="26" r="2"/><circle cx="14" cy="12" r="2"/><circle cx="34" cy="11" r="2"/><circle cx="41" cy="30" r="2"/><circle cx="24" cy="18" r="1.6"/></g></svg>'
  },
  water: ['The rain did not stop. Stay away from every line that goes near water.', 'There was a big flood. No train may go near water today.'],
  // What is in the lost things wagon. Only the label tells the two pairs of glasses apart.
  said: 'Digby shook hands with a post. Then he called our train a long green snake.',
  things: [
    { id: 'big', name: 'Glasses', tag: 'Found in a very big hole', right: true, art: '<circle cx="13" cy="25" r="9" fill="#dff2fa" stroke="#1d2529" stroke-width="4"/><circle cx="35" cy="25" r="9" fill="#dff2fa" stroke="#1d2529" stroke-width="4"/><path d="M21 24q3-3 6 0" stroke="#1d2529" stroke-width="4" fill="none"/>' },
    { id: 'small', name: 'Glasses', tag: 'Found in a doll\'s house', said: 'Digby can\'t even find them on his claw. They are as small as a fly!', art: '<circle cx="13" cy="25" r="9" fill="#dff2fa" stroke="#1d2529" stroke-width="4"/><circle cx="35" cy="25" r="9" fill="#dff2fa" stroke="#1d2529" stroke-width="4"/><path d="M21 24q3-3 6 0" stroke="#1d2529" stroke-width="4" fill="none"/>' },
    { id: 'lamp', name: 'Lamp', tag: 'Found in a dark tunnel', said: 'You shine the lamp at Digby. "TWO MOONS!" he shouts. "Now the snake has two moons!"', art: '<path d="M16 16h16v22H16z" fill="#fff3a0" stroke="#59606b" stroke-width="4"/><path d="M12 38h24v5H12zM17 11h14v5H17zM20 11a4 5 0 0 1 8 0" fill="#59606b" stroke="#59606b" stroke-width="2"/>' },
    { id: 'map', name: 'Map', tag: 'Found under the ground', said: 'Digby holds the map upside down. "What a nice blanket," he says.', art: '<path d="M5 11l12-4 14 4 12-4v30l-12 4-14-4-12 4z" fill="#fff4dc"/><path d="M17 7v30M31 11v30" stroke="#c9a674" stroke-width="2"/><path d="M10 30q8-12 14-6t12-9" stroke="#d64933" stroke-width="3" stroke-dasharray="4 3" fill="none"/>' }
  ]
};

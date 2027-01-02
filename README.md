# The Ember Trail

A reading and maths adventure for iPad, set in a mysterious forest made of blocks. Six embers vanish from the mountain beacon, and a young scout and a wombat called Moss must find their own way to camp. Chapter 1, The Dark Beacon, is playable from start to finish. The trail forks three times, so there are seven routes to try, and it gets harder on the way: the edge of the forest, the deep forest, the mountain and the summit. Chapter 2, The Crystal Caves, opens after that: fading crystals, bouncing mushrooms, mine carts, dark rooms, a giant moth and a mystery solved by reading Wren's notes. Chapter 3, The Fire Fields, has falling rocks, flying reptiles, a scout whistle, a magma river with a three-cable zip line, a nest and an eruption. Chapter 4, The Misty Marsh, is a reading mystery: short notes must be put together to choose the right door, boat or order, and Nell's notebook holds the clues to who took the fourth ember. Chapter 5, The Snowy Mountain, is mostly action: slippery ice, giant snowballs, a windy ridge, a blizzard, a snowball fight with a yeti, and a sled ride home in front of an avalanche. Chapter 6, The Sky Islands, has a star cannon, a lantern that throws light at shadow moths, a turning star wheel and the Stone Giant, who is beaten in three stages. His boots then give a second jump in the air on every trail, but not over number stones, signs or doors. Chapter 7, The Deep Blue Bay, goes under water, where every jump is high and slow: jellyfish, giant clams, a shipwreck, eels, and Tangle the octopus, whose arms must be led around posts until they are in knots. His magic bubble then catches one fall on every walk, but not a wrong answer. Chapter 8, The Whispering Desert, is about sound: sand hills to slide down, quicksand that pulls down anybody who stops, a buried temple, a valley where the player must stand still when the wind drops, and Rumble the sand worm, who can't see but hears everything. An ear on the screen and the colour of the sand show the same thing as the sound. His golden bell then pulls close sparks to the player on every trail. Chapter 9, Escape the Castle, is not a trail. Six rooms are open to walk around in, and the player looks at things, carries up to five of them in a bag, joins some together and works out what opens what. There are no lives, and Moss gives hints. Sir Clank, a clockwork knight, walks the rooms at night, so the player has to hide. At the end he is beaten with three tricks, and turns out to be lonely. The castle key then opens a hidden chest in each of the eight older chapters, with a riddle inside and blocks for building a castle at camp. Chapter 10, Runaway Train, happens on top of a moving train that has no driver: the player rides up to it, runs and jumps from wagon to wagon, ducks under low bridges, reads the boards at three junctions to find the open line, and loads rows of sandbags to fix three brakes. Digby, a giant mole who lost his glasses, thinks that the train is a snake. The prize is a set of track blocks, which join up by themselves, and a little engine drives on them at camp.

## Play it

It is a plain website with no build step. From this folder, run `python3 -m http.server` and open the address it prints. On iPad, open the game in Safari and choose Share, then Add to Home Screen. Installed from an `https` address, it also works offline.

Slide the left thumb to run, tap Jump, and drag elsewhere to look around. On a computer, use the arrow keys and the space bar.

Progress is saved only in the browser on that device. There are no accounts or ads, and nothing is sent anywhere unless a grown-up turns that on.

The game also keeps play notes on the device: each answer, how long it took, where lives were lost and what was read. They never hold the scout's name. Under "For grown-ups" there is a short summary, and a grown-up can share or copy the whole play report by hand, or clear it.

It also keeps the results of each skill for each week, for more than a year. The questions follow them: a skill with nine of its last ten first answers right gets more of the harder questions, and a skill with six in ten or fewer gets only easier ones, more often.

## Send play reports by itself

This is off unless a grown-up turns it on. The notes then go to that grown-up's own private Google Sheet, when the game opens, every five minutes, and when the game is left. Without internet they wait on the device.

1. Open the Google Sheet that should hold the reports. Choose Extensions > Apps Script.
2. Replace what is there with [`tools/report-inbox.gs`](tools/report-inbox.gs) and save.
3. Choose Deploy > New deployment > Web app. Set "Execute as" to "Me" and "Who has access" to "Anyone". Deploy, allow access, and copy the web app address.
4. In the game, open Menu > For grown-ups, paste the address under "Send play reports by itself" and tap "Turn on sending".

Do this in the same place the child plays, because Safari and the Home Screen icon keep separate notes. Anyone with the address can add rows to the Sheet, but can't read it. Keep the address private, and never put it in this repository.

## Where things are

| File | What it holds |
|---|---|
| `js/story.js` | All story text, word meanings, signs, animal facts and reading questions |
| `js/trail.js` | The forest trail: its forks, routes, obstacles and scenery |
| `js/animals.js` | The animals beside the trail |
| `js/player.js` | Running, jumping, touch controls and keyboard |
| `js/puzzles.js` | The quick questions, and how they adapt to the player |
| `js/build.js` | The bridges and steps the player builds on the trail |
| `js/daily.js` | The Daily Trail: how each day is mixed and scored |
| `js/caves.js` | Chapter 2, the Crystal Caves, and its obstacles |
| `js/fire.js` | Chapter 3, the Fire Fields, and its obstacles |
| `js/marsh.js` | Chapter 4, the Misty Marsh: the clue puzzles, the crocs and the boat ride |
| `js/snow.js` | Chapter 5, the Snowy Mountain: its obstacles, Tumble the yeti and the sled |
| `js/sky.js` | Chapter 6, the Sky Islands: its obstacles, the star lantern and the flying rides |
| `js/giant.js` | The Stone Giant at the end of chapter 6 |
| `js/sea.js` | Chapter 7, the Deep Blue Bay: its obstacles, the look of the sea and the whale |
| `js/octopus.js` | Tangle the octopus at the end of chapter 7 |
| `js/desert.js` | Chapter 8, the Whispering Desert: its obstacles and the look of the sand |
| `js/worm.js` | Rumble the sand worm at the end of chapter 8, and how he listens |
| `js/castle.js` | Chapter 9, Escape the Castle: the six rooms, and what is left to do in them |
| `js/clank.js` | Sir Clank: his walks through the rooms, and the three tricks |
| `js/train.js` | Chapter 10, Runaway Train: the wagons, the low bridges, the wind, the brakes and the ride up to the train |
| `js/land.js` | The land that slides past the train. The train itself stands still |
| `js/rails.js` | The thinking on the train: the junctions, the brake sums and the lost things |
| `js/mole.js` | Digby the mole at the end of chapter 10 |
| `js/tracks.js` | The track blocks and the little engine at camp |
| `js/ride.js` | The ride home on the clockwork horse, and the hidden chests in the older chapters |
| `js/shine.js` | Looks only: shade on blocks, moving water, glowing lights and fireflies |
| `js/moth.js` | The giant moth at the end of chapter 2 |
| `js/badges.js` | The scout badges and what they unlock |
| `js/chance.js` | Random choices that can be repeated |
| `js/music.js` | Original music, played by the code |
| `js/main.js` | The order of the chapter, menus and free building |
| `js/world.js` | The camp, people, light and camera |
| `js/ui.js` | Panels, tap-a-word help, speech and sounds |
| `js/log.js` | The play notes: what is kept, and for how long |
| `js/report.js` | The summary for grown-ups and the play report, made from the play notes |
| `js/send.js` | Sends the play notes to a grown-up's own Google Sheet, if they turn that on |
| `tools/report-inbox.gs` | The script that goes in that Sheet |
| `js/save.js` | Saving, and the results shown under "For grown-ups" |

## Survival Island

A second game, in the `island` folder, on its own page. Each day has three signs. The player says what the night will bring, picks the two signs that prove it, and spends four suns on jobs. Then the night tests the camp. Each star of a night gives 2 building blocks for the camp in The Ember Trail. It has its own save (`ember-island-1`) and shares the play notes with The Ember Trail.

| File | What is in it |
| --- | --- |
| `island/js/days.js` | All the words and sums: nights, signs, jobs, clues and letters |
| `island/js/main.js` | What happens each day, the panels and the buttons |
| `island/js/scene.js` | The island in 3D: the beach, the camp, the wind, the frost and the sea |

`node tests/island.cjs right` plays it with the real controls. `wrong`, `none` and `resume` play with mistakes, with no jobs, and with the game closed again and again. Add `portrait` for an iPad held upright.

## Defend the Camp

A third game, in the `camp` folder, on its own page. Raccoons want the food, and three paths lead to the camp. Two scout reports each rule out one path, and a third says what the raccoons can do. The player closes two paths, counts the blocks for a wall on the third, and picks a trick. Then the raid comes. After it he sees why it went well or badly, and a wrong plan can be put right at once in a second wave. After three raids, 24 raccoons make one giant raccoon. When the report only says how high the raccoons can climb, the height of the wall is asked before the number of blocks. A raid that is won gives 5 building blocks for the camp in The Ember Trail, 3 on a second wave, and the giant raccoon gives 15. It has its own save (`ember-camp-1`) and shares the play notes with The Ember Trail.

| File | What it does |
| --- | --- |
| `camp/js/raids.js` | All the words and sums: paths, reports, gangs, tricks and clues |
| `camp/js/main.js` | What happens in each raid, the panels and the buttons |
| `camp/js/scene.js` | The camp in 3D: the three paths, the wall, the tricks and what the camp wins |
| `camp/js/pack.js` | The raccoons, drawn as one thing |
| `camp/js/giant.js` | The giant raccoon and the pumpkin thrower |

`node tests/camp.cjs right` plays it with the real controls. `wrong` and `resume` play with mistakes, and with the game closed again and again. Add `portrait` for an iPad held upright. `START=4 RAIDS=5` plays only those raids.

## Test it

`node tests/play.cjs` plays the whole chapter in a browser at iPad size. A small robot walks from the first step to camp with the same controls a player has, including wrong answers, falls, wild animals, building, the moth chase and the hard trail. Plans `a`, `b` and `c` each take different forks, and together they cover all seven routes. Plan `d` plays a week of Daily Trails, and a number after it picks another week. Plans `e` and `f` go through the Crystal Caves, on the normal and the hard trail, and `g` and `h` do the same in the Fire Fields. Plans `k` and `l` take the two ways across the Misty Marsh, on the normal and the hard trail, `m` and `n` do the same up the Snowy Mountain, `o` and `p` over the Sky Islands, `q` and `r` through the Deep Blue Bay, and `s` and `t` across the Whispering Desert. Add `boots` to play with the giant's boots on. Plan `i` guesses, and checks that guessing never gets past a sum or a clue puzzle. Plan `j` does awkward things, such as pausing on a ride, turning back, skipping a chapter and closing the game half way. Plan `log` checks the play notes and the play report. Add `portrait` to turn the iPad, or a folder path ending in `/` to save screenshots. `node tests/castle.cjs` does the same for Chapter 9: add `hard`, `wrong` for a mistake at every puzzle, `portrait`, or `chests` to open the hidden chests instead. `node tests/checks.cjs` is quick, and checks that no path has a hidden hole, that the clue comes back after a wrong star, and that the picture gets less sharp only when that makes the game faster. `node tests/train.cjs high` plays Chapter 10 over the High Bridge, and `glow` through the tunnel. Add `hard`, `wrong`, `portrait` or `resume`, or `random 60` for a minute of random tapping that must never get the game stuck. `from 11 to 17` plays only the part between two checkpoints. All four need [Playwright](https://playwright.dev).

`node tests/progress.cjs` checks the week-by-week progress, and that the questions follow it. `node tests/send.cjs` checks that play notes reach a grown-up's Sheet, with a pretend Sheet on this computer. `node tests/odd.cjs` tries odd things, such as skipping a chapter from the title, starting again and using two fingers, and checks that memory is given back.

The 3D library is [three.js](https://threejs.org) 0.170.0 (MIT licence, in `vendor/`). All the art and music is original and made by the code.

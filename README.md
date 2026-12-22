# The Ember Trail

A reading and maths adventure for iPad, set in a camp made of blocks. Six embers vanish from the camp beacon, and a young scout and a wombat called Moss follow the clues. Chapter 1, The Dark Beacon, is playable from start to finish. It has two obstacle courses, a mystery to solve, hard routes to unlock and a plot for free building.

## Play it

It is a plain website with no build step. From this folder, run `python3 -m http.server` and open the address it prints. On iPad, open the game in Safari and choose Share, then Add to Home Screen. Installed from an `https` address, it also works offline.

Slide the left thumb to run, tap Jump, and drag elsewhere to look around. On a computer, use the arrow keys and the space bar.

Progress is saved only in the browser on that device. There are no accounts, ads or tracking.

## Where things are

| File | What it holds |
|---|---|
| `js/story.js` | All story text, word meanings, clues and questions |
| `js/course.js` | The obstacle courses, with the maths and reading inside them |
| `js/player.js` | Running, jumping, touch controls and keyboard |
| `js/puzzles.js` | The hut clues, the chest lock and the campfire questions |
| `js/music.js` | Original music, played by the code |
| `js/main.js` | The order of the chapter, menus and free building |
| `js/world.js` | The 3D camp, people and camera |
| `js/ui.js` | Panels, tap-a-word help, speech and sounds |
| `js/save.js` | Saving, and the results shown under "For grown-ups" |

## Test it

`node tests/play.cjs` plays the whole chapter in a browser at iPad size. A small robot runs both courses with the same controls a player has, including wrong answers, falls and the hard routes. Add `day` or `night` to test one half, `portrait` to turn the iPad, or a folder path ending in `/` to save screenshots. It needs [Playwright](https://playwright.dev).

The 3D library is [three.js](https://threejs.org) 0.170.0 (MIT licence, in `vendor/`). All the art and music is original and made by the code.

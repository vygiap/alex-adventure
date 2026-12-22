# The Ember Trail

A reading and maths adventure for iPad, set in a camp made of blocks. Six embers vanish from the camp beacon, and a young scout and a wombat called Moss follow the clues. Chapter 1, The Dark Beacon, is playable from start to finish.

## Play it

It is a plain website with no build step. From this folder, run `python3 -m http.server` and open the address it prints. On iPad, open the game in Safari and choose Share, then Add to Home Screen. Installed from an `https` address, it also works offline.

Progress is saved only in the browser on that device. There are no accounts, ads or tracking.

## Where things are

| File | What it holds |
|---|---|
| `js/story.js` | All story text, word meanings, clues and questions |
| `js/puzzles.js` | The maths and reading puzzles, with their hints |
| `js/main.js` | The order of the chapter, menus and free building |
| `js/world.js` | The 3D world, walking and camera |
| `js/ui.js` | Panels, tap-a-word help, speech and sounds |
| `js/save.js` | Saving, and the results shown under "For grown-ups" |

## Test it

`node tests/play.cjs` plays the whole chapter in a browser at iPad size, including wrong answers and a reload halfway. Add `portrait` to turn the iPad, or a folder path to save screenshots. It needs [Playwright](https://playwright.dev).

The 3D library is [three.js](https://threejs.org) 0.170.0 (MIT licence, in `vendor/`). All the art is original and drawn by the code.

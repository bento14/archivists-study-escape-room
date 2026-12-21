# The Archivist's Study — Escape Room

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/bento14/archivists-study-escape-room/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/bento14/archivists-study-escape-room/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

One room. Three locks. Out before the tide bell.

You are locked in M. Vane's harbour study. The door carries three different
locks — an iron padlock, a brass keypad and four symbol dials — and the room
announces every answer it keeps: four marked books hidden in plain sight on
the shelf, a portrait that only confesses under violet light, a key in the
fern soil, and a spare key screwed behind the vent.

## Play

Serve `game/` with any static file server and open `index.html` in a desktop
browser. No build step, no network requests, no dependencies.

- Click anything in the room to examine it.
- Found items land in the inventory bar; click one, then click where it belongs.
- The keypad accepts mouse or keyboard digits; the dials turn one click at a time.
- A hint unlocks only once you have been stuck a while.
- Open all three locks to escape, and get graded on time, hints and wrong tries.

## Structure

- `game/index.html` — page shell: HUD, room, lock list, inventory bar
- `game/src/state.js` — puzzle state, item/lock data, objectives, hints, grading
- `game/src/room-art.js` — the study drawn as one SVG frame, redrawn from state
- `game/src/panels.js` — close-ups: marked books, UV portrait, keypad, dials, note
- `game/src/audio.js` — WebAudio synth: clicks, chimes, clunks, the door creak
- `game/src/main.js` — input (mouse, touch, keyboard) and the action chain
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out, writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Entered in the make.fun escape room game competition:
https://make.fun/c/best-escape-room-game-20261221-1600

MIT licensed.

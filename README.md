[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/clandestined/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/clandestined/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# The Last Lighthouse Keeper

A complete, original point and click game for [make.fun's best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000). It plays offline in a desktop browser from its own static files — no network requests, no libraries, every picture drawn in code.

## The game

Storm's coming in off the sea, the great lamp is dark, and the ship *The Gull* is beating in toward the rocks. You are Mara, keeper of Gull Rock lighthouse. Relight the lamp before nightfall.

- **One painted scene**: a dusk cliff-top with the lighthouse tower, the keeper's cottage, the sea and the approaching ship.
- **Three hotspots that look usable**: the dark lamp, Old Bram the retired keeper, and Father's locked sea chest — each with a pulsing marker, a name tag, and a cursor that says what it answers back.
- **A dialogue line** in every moment, and an NPC who remembers: Bram's words change with what you have already done — whether you lit his lantern, whether you opened the chest alone, whether you spoke to him at all.
- **An inventory strip with two objects** to start: a Brass Key and a Jar of Fireflies. The oil can joins them when the chest opens.
- **A story-driven puzzle chain**: light Bram's lantern, learn where the oil hides, open the chest, oil the lamp, spark it with the fireflies — and watch the beam sweep the sea as *The Gull* turns safe.
- **Walk and use at once**: one click walks Mara to the hotspot and runs the action the moment she arrives. Every click answers immediately.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome, for example:

```sh
cd game && python3 -m http.server 8080
```

Click to walk. Click an inventory item to pick it up, then click a hotspot to use it there. Keys `1`–`3` pick inventory items, `Esc` puts one down. Click the dialogue bar to finish a line at once.

## Screenshots

Four real renders of the game's own code, under `screenshots/` — the first by name is the cover. The `?shot=` presets in `game/src/shots.js` freeze the clock and set the story flags, so each one is a deterministic frame.

## Structure

The game's own source is split into files with one clear job each, named for what they do:

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas, status line, module entry |
| `game/src/main.js` | The game loop: walk, use, paint, repeat |
| `game/src/config.js` | Layout numbers, palette, hotspot geometry |
| `game/src/state.js` | What the game remembers, and the inventory model |
| `game/src/dialogue.js` | Every line, and Bram's memory branches |
| `game/src/paint.js` | The painted scene: sky, sea, cottage, tower, beam |
| `game/src/characters.js` | Mara, Bram and the sea chest, drawn as silhouettes |
| `game/src/hotspots.js` | Hit-testing, markers, and the hover verb labels |
| `game/src/inventory.js` | The inventory strip, and what using an item does |
| `game/src/input.js` | Mouse, keyboard, and the walk-then-use click |
| `game/src/audio.js` | Small synthesized sounds, no audio files |
| `game/src/shots.js` | Deterministic screenshot presets |

`main.ts` at the repository root hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts` (the kit's copy, unchanged). Run it with `MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT. See [LICENSE](LICENSE).

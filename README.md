[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/Mjz66666/aurora-mail-run/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/Mjz66666/aurora-mail-run/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

# Aurora Mail Run

Fly a twin-engine skiplane across a frozen fjord, deliver parachute mail to remote villages, and land at Aurora Field before time or fuel runs out.

## How to play

Open `game/index.html` in desktop Chrome. The game runs offline with no build step. For an optional local preview, run `node serve.ts` and open [the flight deck](http://127.0.0.1:8080).

1. Choose **Frostvale** (2 stops, 5 minutes), **Lantern Pass** (3 stops, 4½ minutes), or **Whiteout** (4 stops, 4 minutes 5 seconds). Longer routes bring stronger winds, faster icing and fewer spare crates.
2. You start airborne. Bank toward the gold arrow and level the wings to hold your heading. Fly below 210 ft or leave the storm to shed ice.
3. Within 450 m of the village, line up the predicted landing marker with the illuminated cross. Release when **DROP NOW** appears. The banner and manifest stay on the receiving village until touchdown. If the crate misses, turn back for another pass.
4. After the last delivery, approach runway 36 from the south. Aim north, level the wings and keep all three landing lights green. Touch down between the edge flares at **48–86 kt** with a sink rate of **6 m/s or less**.

A Bullseye within 20 m earns 1,000 points. Close within 46 m earns 750, and Delivered within 85 m earns 500. A miss costs a crate. The flight log adds your landing grade and bonuses for time and fuel remaining.

## Controls

| Input | Action |
| --- | --- |
| Arrows, 1–3 or click a route | Select a route |
| Enter or click Start Flight | Start or confirm |
| W / Up, S / Down | Climb, descend |
| A / Left, D / Right | Bank left, right |
| Move mouse | Steer, then return to center to level out |
| Shift / Ctrl, + / − or mouse wheel | Raise or lower throttle |
| Space or click in flight | Release a crate |
| P / Esc | Pause or resume |
| H | Open or close the flight guide |
| M | Mute or restore sound |
| R | Restart the current route |

## Design notes

The Canvas renderer projects a seeded landscape of pine stands, villages and ice onto the same terrain used for collision checks. Separate layers move the aurora and mountain ridges at different rates. The aircraft, postal insignia, instruments and scenery are drawn in code. Web Audio synthesizes both engines, wind, parachute sounds and delivery chimes after the first input.

The flight model runs at 60 fixed steps per simulated second. Bank changes heading, pitch trades speed for altitude, and ice slows control response. The drop sight forecasts the parcel using the same drag, canopy opening and wind calculations as the live delivery.

## Reproduction

Use Node.js 22 with TypeScript support enabled or a newer compatible release. Capture requires `playwright` available in `node_modules` and a Chromium installation. Set `CHROME_PATH` to use a specific browser executable.

```sh
node scripts/test.mjs
node scripts/capture.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2
```

The capture script opens the four seeded scenes listed in `shots.json` directly from disk, checks the scene names and requests, and writes 1280×720 JPEGs under `screenshots/`. To inspect the drop view, append `?shot=drop&seed=7` to the local game URL.

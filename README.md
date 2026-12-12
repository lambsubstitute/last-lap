# Last Lap

Daniel's Christmas 2026 running and triathlon game. See `DESIGN.md`. No build step and no libraries.

- **Play:** `python3 -m http.server 8812 -d last-lap` from the umbrella folder, then open http://localhost:8812
- **Test:** `npm test` (plays every race with test runners to check difficulty)
- **Controls:** left and right arrows or A and D, Space to jump (or dive, or hop the bike), Escape to quit. Phones use the on-screen buttons.

| File | What's in it |
|---|---|
| `js/content.js` | Races, rivals, jokes, Daniel's look, ending |
| `js/sim.js` | Race rules |
| `js/draw.js` | Art and the in-race HUD |
| `js/pixel.js` | 16-bit palette, 15-bit colour, sprite outlines |
| `js/main.js` | Screens, controls, sound, saving |

Run `npm run stamp` before every commit that goes live: it adds a version to every module URL so Pages never serves stale code, and the version shows bottom-left on the menus.

Progress is saved in `localStorage` under `lastLap.v1`. In the console, `__lap.unlock()` opens every race.

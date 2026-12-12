# Last Lap: design

Daniel's Christmas 2026 game. Daniel ran 1500 m on the track for Team GB in the over-40s (confirmed 2 Dec 2026). These days he does triathlons (5 Dec 2026).

## Pillars
- **Feels like racing.** Even rhythm, saved energy and well-timed jumps beat fast tapping.
- **Funny but flattering.** Daniel is the hero. The jokes are about knees, shoes, wetsuits and rivals.
- **Quick and fair.** Each race takes about a minute. Two failed tries make that race slightly easier, up to three times.
- **Two thumbs.** Left, right and one jump button, on a phone or a keyboard.

## Goal
Climb five races, finishing in the top three each time, from parkrun to a triathlon final for GB.

| Race | What it teaches |
|---|---|
| Saturday Parkrun | Steady rhythm, jumping puddles, roots and a dog |
| County Cross Country | Ease off on mud and hills, jump logs |
| European Masters 1500 | His old event in the GB vest: ignore surges, save puff for the end |
| Lakeside Sprint Triathlon | Swim, bike, run, transitions, no drafting on the bike |
| Age-Group Triathlon Final | All of it, with a headwind and hurdles |

## Rules
- Alternate left and right to run, swim (strokes) and pedal. The same side twice is a stumble.
- Aim for about 4 taps a second. Energy use rises with the cube of tap speed.
- Running out of energy makes Daniel slow until the player eases off.
- **Jump** (Space or the red button): dive at the start of a swim, hop potholes on the bike, jump obstacles on the run. Hitting one trips you and costs speed.
- Tucking in behind someone saves energy when swimming and running. On the bike it is not allowed: overtake or drop back, or after 2 seconds serve a short penalty.
- Transitions (T1, T2) are automatic short jogs.
- Before each race, pick one: foam roller (energy), new shoes (speed) or energy gel (recover faster when out of puff).

## Art
16-bit style (11 Dec 2026; the NES look before it was too blocky). The scene is drawn in code at about 320 pixels on the short side of the screen, in 15-bit colour like the SNES, and scaled up with hard pixels. Characters and obstacles get a dark one-pixel outline (`js/pixel.js`). Text, names and the HUD are drawn sharp at full screen resolution. Menus are blue gradient windows with white borders. The GB kit is plain red, white and blue, with no official badge.

## Guesses to confirm
- Daniel's look (`DANIEL_LOOK`) and the ending words (`ENDING`), in `js/content.js`.
- Race names, distances and rival names, also in `js/content.js`.

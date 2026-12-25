# Bangalore Cabs

A 3D driving game for the browser. Drive an auto, bike or car around Bangalore, carry passengers against the clock, or fight eleven rivals to the finish line.

Play it at https://biswa22.github.io/bangalore-rash-rides/

## Play it locally

There is no build step. Serve the folder and open it:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Controls

| Action | Keys |
| --- | --- |
| Drive | Arrow keys or W A S D |
| Punch, kick | J or Z, K or X |
| Horn | Space or C |
| Boost | Shift |
| Pause, sound | P, M |

On a phone, use the buttons on the screen. The throttle is automatic.

## Cheat codes

Type a code on the start or pause screen, or tap it on the start screen. Runs with a cheat on do not save a best score or time.

| Code | Effect |
| --- | --- |
| AJJI | No damage |
| KAAPI | Endless boost |
| BENKI | One-hit wins |
| METRO | Empty roads |
| GAALI | The horn makes you jump |
| CHILLRE | Adds 5,000 rupees to the wallet |

## Files

- `index.html`, `style.css`: the page, start screen and on-screen display
- `js/models.js`: vehicles, people and surface materials
- `js/world.js`: roads, buildings, trees, sky and weather
- `js/audio.js`: engine, horn, hits and music, all made in code
- `js/game.js`: rules, traffic, fares, fights and cheats
- `js/three.min.js`: three.js r149, MIT licence in `js/three-LICENSE.txt`

Add `?manual` to the address to stop the clock and step the game with `BangaloreCabs.step(seconds)`, for testing.

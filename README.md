# Bangalore Cabs

A 3D driving game for the browser. Drive an auto, bike or car around Bangalore, carry passengers against the clock, or fight eleven rivals to the finish line.

Play it at https://bangalorerashrides.in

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
| Pause, sound | P or Esc, M |
| Cheats while driving | 1 to 6 |
| Show or hide the key panel | Tab |

On a phone, use the buttons on the screen. The throttle is automatic.

## Cheat codes

Type a code on the start or pause screen, or tap it. While driving, press its number in the on-screen panel, or tap it on a phone. Runs with a cheat on do not save a best score or time.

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
- `js/post.js`: contact shading, glow, sun haze and film look
- `img/surface.jpg`: wall, rock and bark detail, made from Poly Haven photo textures (Sandstone Cracks, Rock 05, Bark Brown 02), CC0
- `js/audio.js`: engine, horn, hits and music, all made in code
- `js/game.js`: rules, traffic, fares, fights and cheats
- `js/three.min.js`: three.js r149, MIT licence in `js/three-LICENSE.txt`

Add `?manual` to the address to stop the clock and step the game with `BangaloreCabs.step(seconds)`, for testing.

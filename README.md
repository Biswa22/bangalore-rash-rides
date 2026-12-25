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
| Punch, kick | Z or J, X or K |
| Grab, swing a weapon | C or L, V or I |
| Horn | Space or H |
| Boost | Shift |
| Pause, sound | P or Esc, M |
| Show or hide the moves panel | Tab |

On a phone, use the buttons on the screen. The throttle is automatic.

## Fight moves

| Move | How |
| --- | --- |
| Punch | Z when a rival is beside you |
| Kick | X, shoves them into traffic |
| Grab a weapon | C, just as a rival swings it at you |
| Swing a weapon | V while you hold a bat, chain or umbrella |

## Files

- `index.html`, `style.css`: the page, start screen and on-screen display
- `js/models.js`: vehicles, people and surface materials
- `js/world.js`: roads, buildings, trees, sky and weather
- `js/post.js`: contact shading, glow, sun haze and film look
- `img/surface.jpg`: wall, rock and bark detail, made from Poly Haven photo textures (Sandstone Cracks, Rock 05, Bark Brown 02), CC0
- `js/stats.js`: Google Analytics for views, clicks and finished games. The Google tag is at the top of `index.html`; events are sent only from bangalorerashrides.in
- `js/audio.js`: engine, horn, hits and music, all made in code
- `js/game.js`: rules, traffic, fares, and fights
- `js/three.min.js`: three.js r149, MIT licence in `js/three-LICENSE.txt`

Add `?manual` to the address to stop the clock and step the game with `BangaloreCabs.step(seconds)`, for testing.

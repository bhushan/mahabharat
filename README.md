# Mahabharat: The Wheel of Fate

A cinematic, story-driven browser game retelling the Mahabharata as a
**multi-POV, morally-grey saga** — Game of Thrones gravitas, Prince of Persia
presentation. Vanilla JavaScript + HTML5 Canvas. **No dependencies, no build step.**

## Play

Served over a local web server (image assets taint the canvas under `file://`):

```bash
python3 -m http.server 8123
# then open http://localhost:8123/index.html
```

| Action | Keys |
| --- | --- |
| Move | `←` `→` / `A` `D` |
| Jump (hold to leap higher) | `Space` / `↑` / `W` |
| Shoot arrow | `F` / `J` |
| Advance dialogue | `Enter` |
| Skip cutscene | `Esc` |
| Retry chapter | `R` |
| Fullscreen | ⛶ button (or double-click the frame) |

Flow: **Title → Prologue → Chapter I cutscene → playable battlefield → outro.**

## Tests

Pure game logic (collision, gravity, stomp/arrow detection) is unit-tested:

```bash
node --test
```

## Architecture (single responsibility per file)

| File | Responsibility |
| --- | --- |
| `js/physics.js` | Pure collision/movement math (UMD: browser **and** Node tests) |
| `js/characters.js` | Playable roster + per-hero stats/abilities |
| `js/level.js` | Level layout data |
| `js/story.js` | The saga: chapters + cutscene beats (the writing) |
| `js/assets.js` | Image registry + loader with progress |
| `js/input.js` | Keyboard → semantic actions (physical key codes) |
| `js/ui.js` | Canvas drawing helpers (cover-fit, letterbox, typewriter, sprites) |
| `js/scene-manager.js` | Active scene + fade transitions |
| `js/scene-title.js` | Cinematic title card |
| `js/scene-cutscene.js` | Letterboxed painted panels + dialogue |
| `js/scene-play.js` | The platformer chapter |
| `js/main.js` | Boot: load assets, register scenes, run loop |

Art (`assets/`) is AI-generated in one locked painted style: key art, story
panels, character portraits, hero/enemy sprites, battlefield + ground textures.

## 3D track (`game3d.html`)

A parallel 3D build (full free-roam third-person action-adventure) is underway:

- **Three.js**, vendored locally under `js/vendor/` and loaded via importmap — no
  CDN, no build step. The shipped game is static files; nothing paid runs at play time.
- `js/three/` — `world` (environment/lighting), `camera-rig` (orbit follow),
  `controller` (camera-relative movement + collision), `character` (rigged GLB
  loader + animation), `main3d` (boot/loop).
- `models/arjuna.glb` — rigged, textured Arjuna (Higgsfield `image_to_3d` / Meshy)
  from a front A-pose reference. `models/{idle,run,jump}.glb` are same-rig,
  untextured clip donors; their animations are bound onto the textured base model
  (root motion stripped → in-place) and crossfaded by movement state.
- Done: 3D world, third-person controller/camera, rigged hero with idle/run/jump
  blended animation.
- Next: shoot/attack clip + 3D combat & enemies, story integration (2D shell → 3D).

## Roadmap

- **Part 1 (done)** — cinematic shell: title, cutscene system, Prologue +
  Chapter I (Arjuna) with intro/outro.
- **Part 2 (in progress)** — game feel: coyote time, jump buffering, variable
  jump height, look-ahead camera, screen shake + hit-stop; enemy types
  (patrolling, spear-thrower, two-hit brute) with knockback/hit-flash;
  graphics polish (god-rays, ambient embers, vignette, warm grade, arrow
  trails, richer platforms); fullscreen. *Still to come: animated spritesheets,
  ledge-grab/dodge, melee.*
- **Part 3** — the rival chapters: Karna, Krishna, Duryodhana, Shakuni — each a
  playable POV with its own level and boss.
- **Part 4** — audio (voiced narration + score), GoT-style branching choices,
  save system, saga-map chapter select, credits.

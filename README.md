# Mahabharat: The Wheel of Fate

> A cinematic, **multi-POV, morally-grey** retelling of the Mahabharata — the original
> game of thrones. Shipping as **two experiences from one codebase**: a 2D story-driven
> platformer and a 3D third-person action-adventure.

![Mahabharat — the field of Kurukshetra at dusk](assets/keyart.jpg)

**Vanilla JavaScript. Three.js for 3D. No frameworks, no build step, no runtime
servers — pure static files that run entirely in the browser.**

## ▶ Play it

| | Link |
| --- | --- |
| **2D story game** | **https://bhushan.github.io/mahabharat/** |
| **3D action-adventure** | **https://bhushan.github.io/mahabharat/game3d.html** |

> The 3D page streams a few MB of character models on first load — give it a moment.

## What it is

The Mahabharata is a succession war where everyone has a defensible claim and everyone
loses something. This retelling leans into that: dark, dramatic, no clean heroes or
villains. The saga is told across chapters from rival points of view — Arjuna, Karna,
Krishna, Duryodhana, Shakuni — the same war seen through opposing eyes.

- **2D mode** — a story-driven platformer with a cinematic shell: a title sequence,
  letterboxed painted cutscenes with typewriter narration and character dialogue, and a
  playable battlefield chapter (Chapter I — *The Reluctant Bow*, Arjuna's Gita moment).
- **3D mode** — a real-time third-person action-adventure: a rigged, textured Arjuna with
  idle / run / jump animation, roaming a golden-hour Kurukshetra rendered in Three.js.

## Controls

**2D** — `←/→` or `A/D` move · `Space` jump (hold to leap) · `F` shoot arrow ·
`Enter` advance dialogue · `Esc` skip cutscene · `R` retry

**3D** — `WASD` / arrows move · drag mouse to orbit the camera · scroll to zoom · `Space` jump

## Run locally

Image and model assets taint the canvas / fail CORS under `file://`, so use any static
server:

```bash
git clone git@github.com:bhushan/mahabharat.git
cd mahabharat
python3 -m http.server 8123
# 2D:  http://localhost:8123/index.html
# 3D:  http://localhost:8123/game3d.html
```

## Tests

Pure game logic (collision, gravity, stomp/arrow detection, jump shaping) is unit-tested
with the Node test runner — no dependencies:

```bash
node --test
```

## How it's built

Single-responsibility modules, no bundler.

**2D engine** — `physics.js` (pure collision math, also runs under Node tests),
`mechanics.js` (coyote time, jump buffering, variable jump), `scene-manager` +
`scene-title` / `scene-cutscene` / `scene-play`, `story.js` (the saga as data),
`assets` / `input` / `ui`.

**3D engine** (`js/three/`, ES modules + importmap) — `world` (environment, lighting,
fog), `camera-rig` (orbit-follow camera), `controller` (camera-relative movement +
collision), `character` (rigged GLB loader, multi-clip animation blending), `main3d`
(boot/loop). Three.js is **vendored locally** under `js/vendor/` — no CDN at runtime.

## Art & assets

All art is AI-generated in one locked painted style and committed as static files:

- **Painted 2D** — key art, story-panel cutscenes, character portraits, hero/enemy
  sprites, battlefield background and ground textures (Higgsfield image models).
- **3D** — Arjuna as a rigged, textured `.glb` generated from a front A-pose reference
  via Higgsfield's `image_to_3d` (Meshy), with idle / run / jump animation clips bound
  onto the same skeleton.

Nothing paid runs at play time — generation was a one-time, build-side step.

## Roadmap

- [x] 2D cinematic shell: title, cutscene system, Prologue + Chapter I
- [x] 2D game feel + enemy variety + graphics polish; fullscreen
- [x] 3D foundation: world, third-person controller/camera, rigged hero with blended animation
- [ ] 3D combat + enemies (archery, Kaurava ranks)
- [ ] Wire the 2D story shell into the 3D world (one continuous game)
- [ ] The rival chapters: Karna, Krishna, Duryodhana, Shakuni
- [ ] Audio (voiced narration + score), branching choices, save system

---

*A solo, AI-assisted build. Story and art are an original interpretation of the
Mahabharata for educational and creative purposes.*

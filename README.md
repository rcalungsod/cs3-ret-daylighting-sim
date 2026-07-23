# NYC Daylighting Lab

A self-contained, no-build static website for comparing hardened, sign-only,
and untreated intersection corners. It combines an animated isometric Three.js scene,
an optional live NYC Open Data query, a paired Monte Carlo experiment, and a
research/policy write-up.

## Run it

The browser will block JavaScript modules and `fetch()` calls if you double-click
`index.html`. Start a small local server instead:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Windows users can double-click
`start-server.bat`; macOS/Linux users can run `./start-server.sh`.

No npm install, bundler, API key, or build command is required. Three.js and all
models needed by the default scene are local.

## What is included

- Four simultaneously rendered intersections with the same modeled demand:
  one hardened, one sign-only, and two untreated controls
- Hardened corner protection with planters and bollards
- Sign-only protection with an optional delivery-truck obstruction
- Animated Kenney vehicles and skinned characters
- NYC-style curb and floating parking, with cars that periodically pull out and return
- Buses, bus stops, bicycles, e-bikes, and a one-way four-lane avenue
- Signal-aware commuters, joggers, slow walkers, a stroller, phone user, and dog walker
- A 90-second day/night cycle with working streetlights and traffic signals
- Sightline overlays, camera orbit/zoom, presets, motion controls, and live counters
- A live treatment table comparing modeled near misses, blocked views,
  detection distance, and crash-risk indices
- A bounded NYC Open Data collision-factor query with an honest offline state
- A Web Worker that runs paired seeded Monte Carlo trials
- A separate research and policy-proposal page
- CC0 Kenney and RGS_Dev asset packs, licenses, sources, and a Fab acquisition guide
- The complete reusable AI build prompt in `task.md`

## Evidence labels

This project deliberately separates three kinds of information:

1. **Observed data:** NYPD-reported crashes queried from NYC Open Data.
2. **Published evidence:** findings quoted from NYC DOT's January 2025 study.
3. **Simulation output:** conflict indicators produced by explicit assumptions.

The animated counters and Monte Carlo results are educational model output—not
predictions of crashes, injuries, or a local treatment effect.

## Folder map

```text
index.html                  interactive application
report.html                 research + policy write-up
style.css                   responsive visual system
js/                         Three.js scene, data, and experiment code
data/                       model metadata and evidence benchmark
vendor/three/               local Three.js ES modules
assets/kenney/              web-ready GLB asset libraries (CC0)
assets/itch/                optional RGS_Dev FBX library (CC0)
assets/fab/                 acquisition guide; no restricted raw files
COMMANDS.md                 run, inspect, and deployment commands
METHODOLOGY.md              model assumptions and interpretation
SOURCES.md                  primary data and research sources
CREDITS.md                  art and code licenses
task.md                     prompt for another coding AI
```

## Publish

Upload the contents of this folder to any static host, including GitHub Pages,
Netlify, Cloudflare Pages, or a course server. Keep the directory structure
unchanged because the application uses relative URLs.

See `COMMANDS.md` for exact commands and `METHODOLOGY.md` before presenting any
simulation result.

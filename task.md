# Task: NYC Daylighting Lab — Isometric 3D Daylighting Comparison

Build a polished **static website** using only plain HTML, CSS, and JavaScript
with **no build step**. The site must render an animated, isometric 3D
reconstruction and educational simulation of New York City's intersection
“daylighting” strategy: clearing the curb area near a crosswalk so drivers and
pedestrians can see one another sooner.

Use Three.js ES modules and local GLB assets. The finished folder must run with
`python3 -m http.server 8000`, use relative URLs, and be deployable unchanged to
GitHub Pages or any static host. Do not create a React/Vite/npm project.

## Academic purpose

The professor requires both:

1. an interactive application or statistical analysis using data to explore
   potential causes, conditions, or mechanisms related to daylighting; and
2. a written policy idea about daylighting.

The final result must therefore combine an interactive mechanism model, observed
data, published research evidence, and a clearly labeled policy proposal. Never
present a simulation result as an observed fact or causal estimate.

## Core comparison

Render **four complete street intersections simultaneously** as a balanced
2×2 comparison:

- **Intersection A — hardened daylighting:** painted curb-clearance zones,
  no-parking signs, planters, bollards, or curb-extension elements that
  physically prevent a vehicle from occupying the visibility triangle.
- **Intersection B — sign-only daylighting:** the same basic geometry and
  clearance rule, but only paint/signage. It must be possible for a parked
  delivery truck or car to obstruct the corner.
- **Intersection C — no mitigation control:** ordinary curb parking may reach
  the corner; include no daylighting paint, sign, planter, or bollard.
- **Intersection D — no mitigation control:** a second untreated site with the
  same geometry and demand, used to stabilize the control comparison.

Use the same seeded vehicle, bicycle, bus, parking, signal, and pedestrian
demand at all four sites. Label A–D persistently in the viewport.

Add a live comparison table with separate rows for hardened, sign-only, and the
mean of the two untreated controls. Compare modeled near-miss signals, blocked
sightlines, detection distance, and a transparent crash-risk index. Include a
reported-crashes column, but do not invent treatment-linked crash counts: NYC
Open Data crashes cannot be classified by mitigation type without verified
corner coordinates, treatment types, and installation dates.

## 3D scene and art direction

- Use an isometric orthographic camera with OrbitControls for drag, pan, and zoom.
- Frame all four intersections in the default view.
- Build roads, lane markings, curbs, sidewalks, curb ramps, zebra crosswalks,
  signals, signs, streetlights, trees, buildings, hydrants, planters, bollards,
  loading activity, and corner paint.
- Use a legible urban miniature/digital-twin style with soft shadows, ambient
  light, a directional sun, subtle fog, and a restrained civic palette.
- Hardened elements should use teal; sign-only elements should use amber;
  blocked or risky sightlines should use magenta/red.
- Keep roofs and tall foreground objects from hiding the comparison.
- Cap `devicePixelRatio` near 1.5–2, enable soft shadows selectively, reuse
  geometries/materials, and cap animation delta after background-tab pauses.

## Assets

Use web-ready assets from these sources when their license permits:

- Kenney City Kit — Roads, City Kit — Commercial, City Kit — Suburban,
  Car Kit, and Blocky Characters;
- a compatible CC0 asset pack from itch.io; and
- optional Fab assets acquired directly under the listing's current license.

Keep each original license beside its assets and create `CREDITS.md` plus an
asset manifest. Do not assume “free” means unrestricted raw redistribution.
The application must still work if optional Fab files are absent.

Use GLTFLoader for `.glb` files. Cache each source model, clone normal meshes,
and use the named `clone` export from
`three/addons/utils/SkeletonUtils.js` for skinned characters. Measure each
loaded model with `THREE.Box3` and scale it from measured bounds rather than
assuming source units. If any nonessential model fails, fall back to a simple
procedural mesh and keep the application working.

## Animation

Animate at least:

- sedans, taxis, SUVs, delivery trucks, and another service/heavy vehicle;
- pedestrians with varied character models;
- traffic traveling straight and turning through each intersection; and
- pedestrians crossing at crosswalks, waiting, and resuming movement.

Use `requestAnimationFrame`, `THREE.Clock`, and deterministic seeded motion.
Vehicles must face their direction of travel, stay on the roadway, and loop
without visible teleporting through the intersection. Trucks should move more
slowly and create larger visibility obstructions. Use character walk animation
clips through `THREE.AnimationMixer` when available.

### Required NYC street-life expansion

- Make the east–west avenue a one-way, four-lane cross-section consisting of
  one protected bike lane, one floating-parking lane, and two travel lanes.
- Populate legal curb and floating-parking spaces with parked NYC-style cars.
  Animate deterministic but apparently random pull-in and pull-out maneuvers.
- Add buses and visible bus stops. Buses must travel in the correct direction,
  pause at stops, and then re-enter traffic.
- Add conventional bicycles and e-bikes. They should normally use the bike
  lane, while rare e-bike scenarios may use a travel lane.
- Add a continuously cycling day/night system with moving sun, changing sky
  and ambient illumination, streetlights that turn on at night, and readable
  traffic signals.
- Give pedestrians and cyclists signal-aware behavior: wait at red and cross
  or proceed on the appropriate phase. Include rare, clearly modeled
  noncompliance events.
- Include distinct pedestrian archetypes and speeds: jogger, slow walker,
  parent with stroller, distracted phone user, dog walker, and ordinary
  commuters.
- Add live counters for parking maneuvers and bicycle/e-bike trips, plus a
  visible simulation clock and controls for day/night cycling speed.
- Document every timing, speed, parking, and noncompliance value as an
  educational scenario assumption rather than an observed NYC statistic.

## Visibility mechanism

Make the reason for daylighting visually understandable:

- draw a driver-to-pedestrian sightline or visibility triangle at both sites;
- at the hardened corner keep that line clear;
- at the sign-only corner, allow an illegally parked truck to interrupt it;
- add a toggle to show/hide sightlines; and
- report a modeled detection-distance indicator.

Do not animate actual injury crashes. Use near-miss or conflict indicators as
educational proxies and label them as simulated.

## Interactive controls

Include:

- play/pause and simulation reset;
- reset isometric camera;
- auto-rotate toggle;
- reduced-motion toggle;
- scenario presets: normal weekday, school arrival, rush hour, high truck
  traffic, illegal delivery parking, and rain;
- sliders for vehicle volume, pedestrian volume, truck share, illegal-parking
  risk, turning speed, and driver yielding; and
- a sightline toggle.

Display live counters for simulated crossings, blocked sightlines, modeled
near-miss signals, and detection distance. Controls need keyboard focus states,
proper labels, and live updates.

## NYC Open Data

Use the **Motor Vehicle Collisions — Crashes** dataset:

- dataset page: `https://data.cityofnewyork.us/Public-Safety/Motor-Vehicle-Collisions-Crashes/h9gi-nx95`
- Socrata endpoint: `https://data.cityofnewyork.us/resource/h9gi-nx95.json`

Make a bounded aggregate request rather than downloading the full dataset.
For example, query 2023–2025, group by
`contributing_factor_vehicle_1`, exclude null/“Unspecified,” order by count,
and limit to roughly 7–10 rows. Display the query period and distinguish it
from the simulation. Never claim contributing-factor counts prove a
daylighting effect.

Handle the network failing, CORS limitations, or rate limiting. The site must
continue to work and state that live data is unavailable. Do **not** invent
fallback collision counts.

Optional relevant datasets may be cited in the write-up:

- NYC Truck Routes (`jjja-shxy`)
- Pedestrian Mobility Plan — Pedestrian Demand (`fwpa-qxaf`)

## Paired statistical experiment

Add a “Run paired experiment” button with 100, 500, and 1,000 trial options.
Run large batches in a Web Worker so rendering remains responsive.

For every trial:

1. generate a deterministic set of crossing opportunities;
2. give both treatments the same pseudo-random demand/shock sequence;
3. compute a transparent modeled conflict probability for hardened, sign-only,
   and untreated conditions from pedestrian and
   vehicle volume, turn speed, yielding, truck share, and obstruction;
4. apply a smaller visibility/obstruction multiplier to hardened daylighting;
5. return conflicts per 1,000 crossings for all three conditions; and
6. summarize hardened versus untreated as the headline paired difference and
   relative modeled reduction, while still reporting sign-only, with an
   approximate 95% confidence interval.

Put every coefficient in readable source code and explain in `METHODOLOGY.md`
that the coefficients are scenario assumptions, not values estimated from the
NYC crash dataset. Use “modeled,” “simulated,” and “scenario result” in the UI.

## Published evidence

Create a separate evidence card for NYC DOT's January 2025 report,
**Daylighting and Street Safety: An Analysis**:

`https://www.nyc.gov/html/dot/downloads/pdf/daylighting-and-street-safety.pdf`

Display its hardened-daylighting pedestrian-injury estimate of approximately
−0.14 injuries per intersection-year with p = 0.01, and its finding that
sign-only daylighting did not show a statistically significant pedestrian
injury effect. Verify wording and sample details against the report.

Keep these published values separate from the simulation. They are a benchmark,
not an input probability for animated crashes.

## Research and policy write-up

Create a separate `report.html` with:

1. Executive summary
2. Research question
3. Working hypothesis
4. Data and methods
5. Three evidence layers: observed data, published study, simulation
6. Findings and cautious interpretation
7. Policy idea: **Targeted Hardened Daylighting Plus**
8. Evaluation plan
9. Limitations
10. Primary references

The proposal should prioritize hardening where several risk signals overlap:
pedestrian/cyclist injury history, high pedestrian demand, schools or senior
facilities, truck/delivery turns, recurring illegal corner parking, long
crossings, and poor nighttime visibility.

Recommend context-sensitive companion treatments such as turn-calming islands,
curb extensions, leading pedestrian intervals, raised crossings, protected
bike-lane elements, lighting, and relocated loading zones. Propose measuring
parking compliance, visibility, speeds, yielding, and conflict indicators early,
then injuries over equal multi-year windows with comparison sites.

State limitations: underreporting, imprecise crash locations, missing exposure
denominators, unverified treatment dates/types, COVID-era travel changes,
confounding by concurrent treatments, and simplified simulated behavior.

## Information design

Use a clean dashboard hierarchy:

- title and one-sentence explanation;
- large four-site 3D viewport;
- persistent treatment labels and compact legend;
- control panel;
- live metric strip;
- three distinct evidence cards:
  `NYC Open Data`, `NYC DOT published study`, and `Simulation output`;
- policy proposal banner; and
- link to the full research page.

Use responsive CSS for desktop, tablet, and mobile. On narrow screens, stack
the controls and evidence cards while retaining a usable scene. Include semantic
HTML, alt/ARIA descriptions for the scene, a skip link, sufficient contrast,
and a useful `<noscript>` message.

## Required file structure

```text
index.html
report.html
style.css
README.md
COMMANDS.md
METHODOLOGY.md
SOURCES.md
CREDITS.md
ASSET_MANIFEST.csv
task.md
start-server.sh
start-server.bat
js/
  main.js
  scene.js
  data.js
  experiment-worker.js
data/
  intersections.json
  published-study.json
  fallback-collisions.json
vendor/three/
  three.module.js
  addons/controls/OrbitControls.js
  addons/loaders/GLTFLoader.js
  addons/utils/BufferGeometryUtils.js
  addons/utils/SkeletonUtils.js
assets/
  kenney/
  itch/
  fab/README.md
```

## Three.js configuration

Use a local import map:

```html
<script type="importmap">
{
  "imports": {
    "three": "./vendor/three/three.module.js",
    "three/addons/": "./vendor/three/addons/"
  }
}
</script>
```

The app must not require an npm install or CDN at runtime. It may require
internet only for the optional live NYC Open Data request.

## Acceptance criteria

- [ ] Static server launch produces a usable application with no build step.
- [ ] Both intersections render simultaneously in the default isometric view.
- [ ] Hardened and sign-only treatments are unmistakably different.
- [ ] Cars, trucks, other vehicles, and pedestrians visibly animate.
- [ ] Local Three.js modules and bundled CC0 GLBs load without 404s.
- [ ] A parked truck can block the sign-only sightline but not the hardened one.
- [ ] Every control works, including presets and reduced motion.
- [ ] NYC Open Data query is bounded, attributed, and honest when offline.
- [ ] Monte Carlo work runs off the render thread and labels results as modeled.
- [ ] Published NYC DOT evidence remains separate from simulated output.
- [ ] `report.html` fully satisfies the written policy-idea requirement.
- [ ] Licenses, asset sources, commands, and methodology are documented.
- [ ] Relative URLs allow deployment to GitHub Pages.

## Verification

Serve the folder over HTTP. Inspect the browser console and network log for
errors and missing files. Test at desktop and mobile widths. Let the simulation
run, change every slider and preset, toggle sightlines/motion, reset the camera,
run 100 and 1,000 trial experiments, open the report, and test both successful
and failed data-request states. Capture a screenshot after local models load
and confirm that vehicles sit on roads, people stand on sidewalks/crosswalks,
buildings do not obscure the comparison, and the two sightlines are legible.

# Methodology and Interpretation

## Research question

How might physical corner protection, corner parking, turning speed, yielding,
vehicle mix, and pedestrian demand affect visibility and potential
pedestrian–vehicle conflicts at an NYC intersection?

## Paired simulation design

The application renders four abstract, NYC-style intersections:

- **A — hardened daylighting:** painted clearance zone, planters, and bollards.
- **B — sign-only daylighting:** painted clearance zone and no-parking signs.
- **C and D — untreated controls:** ordinary curb parking with no daylighting
  paint, signs, planters, or bollards.

They are not asserted to be real locations. All four receive the same deterministic
vehicle and pedestrian paths. This makes the visual comparison easier to
interpret: treatment is intended to be the principal modeled difference.

The sign-only intersection displays a delivery truck when illegal-parking risk
is above 18%. Its sightline becomes obstructed. The hardened corner remains
clear because its physical elements occupy the parking space.

## Live counters

The live counters are mechanism indicators:

- `Blocked sightlines` increases under a deterministic obstruction rule.
- `Near-miss signals` is a simplified conflict flag based on exposure, speed,
  yielding, and a deterministic sequence.
- `Mean detection distance` is a modeled geometric summary.
- `Simulated crossings` counts paired pedestrian-crossing opportunities.
- `Parking maneuvers` and `Bike / e-bike trips` count animated state-machine cycles.

They are not calibrated injury estimates.

## Treatment comparison table

The live table compares modeled near-miss signals, blocked sightlines,
detection distance, and a normalized crash-risk index. The untreated condition
is the reference index; hardened and sign-only values are scenario multipliers.
These are not observed accidents, predictions, or causal estimates.

The NYC crash dataset does not itself identify which corner had hardened,
sign-only, or no daylighting treatment. Therefore, the reported-crashes column
does not fabricate a comparison. A defensible observed accident analysis would
join verified corner coordinates, exact installation dates, treatment type,
and equal pre/post windows to geocoded crash records, with comparable untreated
sites and exposure controls.

## Urban behavior layer

The east–west avenue is a one-way street composed of a protected bike lane,
a floating-parking lane, and two travel lanes. Parked cars use deterministic
pull-out/return maneuvers. Buses pause at marked stops. Bikes normally use the
bike lane; an e-bike very occasionally uses a travel lane.

Pedestrian archetypes include commuters, joggers, slow walkers, a parent with
a stroller, a distracted phone user, and a dog walker. Their speeds are
illustrative multipliers, not measured distributions. A 24-second traffic
signal cycle controls vehicle, pedestrian, and bicycle movement. Most agents
wait on red; a deterministic rare-event rule produces occasional
noncompliance for educational scenario testing.

The visual day lasts 90 real-time seconds at normal speed. Sun, sky, ambient
light, and streetlights respond continuously. Lighting is illustrative and
does not calculate photometric visibility or nighttime crash risk.

## Monte Carlo experiment

The Web Worker runs 100, 500, or 1,000 trials. Each trial contains 1,000
modeled crossing opportunities. Hardened, sign-only, and untreated conditions share the
same pseudo-random shock for every opportunity (`mulberry32` with a documented
seed sequence), creating a paired comparison.

The base conflict probability increases with:

- vehicle × pedestrian demand;
- turning speed;
- lower yielding;
- truck share; and
- sign-only obstruction risk.

Hardened treatment applies the smallest visibility multiplier, sign-only an
intermediate multiplier, and untreated corners the largest. Those coefficients
are transparent scenario assumptions in `js/experiment-worker.js`; they were
not estimated from crash records. The displayed 95% interval is a normal
approximation for the mean paired difference across trials.

## NYC Open Data

At runtime, `js/data.js` requests the top reported primary contributing factors
from the Motor Vehicle Collisions — Crashes Socrata endpoint for 2023–2025,
excluding “Unspecified.” The query is bounded to seven aggregate rows.

Contributing factors are police-reported categories. They are descriptive,
may contain missing or subjective classifications, and do not establish why
daylighting was or was not effective. When the network request fails, the page
shows no substitute collision counts.

## Published benchmark

The NYC DOT January 2025 daylighting analysis is displayed separately. The
website reports the study's hardened-daylighting pedestrian-injury estimate
and its finding that the sign-only effect was not statistically significant.
The published values are not used as probabilities in the animation.

## Limitations

- A 3D educational model cannot reproduce the full distribution of human behavior.
- Signal timing, curb geometry, accessibility, lighting, parking turnover, and
  human compliance are simplified scenario assumptions.
- Crash data lack a consistent exposure denominator and may undercount events.
- A local causal study would require verified treatment types and dates, equal
  observation windows, comparison sites, exposure data, and sensitivity checks.
- Model results should be described with words such as *modeled*, *simulated*,
  or *scenario result*, never as a measured reduction in actual injuries.

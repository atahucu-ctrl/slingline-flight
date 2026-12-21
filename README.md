# SLINGLINE — the crate swings, you fly the pendulum: 24 sorties x 6 loads x 4 airframes x 3 winds = 1,728 sling flights, cable tension, swing trim, cut-or-ride calls

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/atahucu-ctrl/slingline-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/atahucu-ctrl/slingline-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

Entered in the [make.fun best flight game bounty](https://make.fun/bounty/best-flight-game-20261220-1200).

A deterministic browser flight game. You fly a bush plane on 24 sunset sling
sorties over an archipelago. Every crate hangs on a 30 m cable and swings as
a real pendulum: your roll and pitch inputs pump or damp the swing, and the
swing feeds back into trim pull ("pulls right, hold 3° left"), drag, stall
speed and cable tension. Damp her, drop the crate into the glowing ring on a
ship deck or island, then fly home and pick a turnaround refit — or, when the
swing builds past 23°, make the call: cut the cable and live, or ride the
swing for the bonus and risk the snap.

## Play

Open `game/index.html` via any static server (`node serve.ts`, then
http://localhost:8080).

- Arrow keys / WASD: roll and pitch (mouse drag also steers) — counter-roll
  against the swing rate to damp the pendulum
- Shift / Ctrl: throttle up / down
- SPACE: release the crate (it keeps its swing velocity through the fall)
- X: cut the cable · 1 / 2: answer cut-or-ride decision calls
- F: flaps · G: floats · C: cockpit / chase view · P: pause · R: new run
- 1 / 2 / 3 + ENTER: turnaround refit pick between sorties

## Content

24 sorties · 6 loads (generator, water tank, bridge beams, clinic cold-box,
fuel drums, school roof kit — each swings differently) · 4 airframes with
different cable lengths · 3 winds · 24 x 6 x 4 x 3 = 1,728 sling flights ·
36 refits · 42 feats · 42 faults (6 surfaces x 7 fault kinds, each changes
how she flies) · 5,184 medals (bronze/silver/gold per flight) · decision
calls with concrete costs · flight recorder debrief with swing/tension/
altitude traces and per-sortie grades.

Win by delivering at least 16 of 24 loads into the rings before last light;
lose to fuel exhaustion, a stall with the sling swinging, or dusk running
out. Seeded and deterministic: the same seed flies the same sunset. No build
step, no external assets, no network.

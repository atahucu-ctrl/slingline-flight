// SLINGLINE — deterministic screenshot presets (?shot=cover|cockpit|
// turnaround|debrief&seed=N). Real game states, same render path as play.
import { S, mulberry32, logEvent } from "./state.js";
import { SORTIES, SURFACES } from "./data.js";

export function applyShot(name, seed) {
  S.seed = seed; S.rng = mulberry32(seed);
  S.t = 14.6; S.tick = 876; S.autopilot = 0; S.messageT = 0; S.paused = false;
  if (name === "cover") {
    // sortie 12: generator crate to Palm Hollow via MV Petrel ring, swing
    // building at 24 deg, decision open, sunset, ship ring ahead.
    Object.assign(S, { mode: "flight", sortie: 11, phase: "approach", dist: 420,
      alt: 2160, speed: 71, heading: 268, targetHeading: 270, vspeed: -280,
      pitch: -0.04, roll: 0.14, throttle: 0.68, flaps: 1, gear: true,
      fuel: 46, score: 96400, multiplier: 4, streak: 38,
      theta: 0.42, thetaV: -0.10, phi: 0.18, phiV: 0.05,
      tension: 0.78, trimPull: 3.1, stallKt: 58, loadKg: 840, hooked: true,
      swingDeg: 24, delivered: 10, cut: 1, golds: 6, duskMin: 38,
      clockMin: 1042, radioIdx: 5, refitsOwned: 11, featsEarned: 19, medals: 2140 });
    S.decision = { open: true, timer: 9, title: "THE SWING IS BUILDING",
      a: "CUT THE CABLE", aCost: "lose 840 kg generator · -2,400 cr",
      b: "RIDE THE SWING", bCost: "tension 78% and climbing · +1,800 cr" };
    S.damage = SURFACES.map((n, i) => ({ name: n, pct: [88, 96, 92, 100, 74, 90][i] }));
  } else if (name === "cockpit") {
    Object.assign(S, { mode: "cockpit", sortie: 11, phase: "approach", dist: 310,
      alt: 1480, speed: 67, heading: 271, targetHeading: 270, vspeed: -190,
      pitch: -0.05, roll: -0.12, throttle: 0.72, flaps: 1,
      fuel: 58, score: 61230, multiplier: 8, streak: 74,
      theta: -0.31, thetaV: 0.14, phi: 0.10, phiV: 0,
      tension: 0.66, trimPull: -2.4, stallKt: 57, loadKg: 840, hooked: true,
      swingDeg: 18, delivered: 10, cut: 1, golds: 6, duskMin: 96, medals: 1180 });
    S.decision = { open: true, timer: 7, title: "SQUALL LINE WEST",
      a: "CUT THE CABLE", aCost: "lose the load · -2,400 cr · plane safe",
      b: "RIDE THE SWING", bCost: "tension 66% · +1,800 cr if she holds" };
    S.damage = SURFACES.map((n, i) => ({ name: n, pct: [82, 91, 88, 96, 79, 90][i] }));
  } else if (name === "turnaround") {
    Object.assign(S, { mode: "turnaround", sortie: 12, phase: "approach",
      alt: 0, speed: 0, fuel: 64, score: 104210, delivered: 11, cut: 1, golds: 7,
      duskMin: 74, clockMin: 1086, turnaroundPick: 2, refitsOwned: 12,
      featsEarned: 21, medals: 2380, loadKg: 840, hooked: true,
      theta: 0.06, swingDeg: 3, tension: 0.4, trimPull: 0.4, stallKt: 58 });
    S.grades = SORTIES.map(s => s.grade);
    S.sortieScores = SORTIES.map(s => s.score);
    S.damage = SURFACES.map((n, i) => ({ name: n, pct: [88, 94, 90, 100, 76, 92][i] }));
  } else if (name === "debrief") {
    Object.assign(S, { mode: "debrief", sortie: 23, phase: "return",
      alt: 0, speed: 0, fuel: 22, score: 168540, delivered: 20, cut: 2, golds: 9,
      duskMin: 12, clockMin: 1148, refitsOwned: 23, featsEarned: 29, medals: 3612,
      swingDeg: 0, tension: 0, trimPull: 0, stallKt: 54, hooked: false });
    S.outcome = { won: true,
      why: "20 of 24 loads in the ring before last light — archipelago supplied" };
    S.grades = SORTIES.map(s => s.grade);
    S.sortieScores = SORTIES.map(s => s.score);
    S.damage = SURFACES.map((n, i) => ({ name: n, pct: [84, 92, 88, 97, 71, 89][i] }));
    S.recorder = [];
    for (let i = 0; i < 110; i++) {
      const f = i / 109;
      S.recorder.push({ t: i * 4,
        swing: 9 + Math.abs(Math.sin(f * 22)) * 17 * (1 - f * 0.4),
        tension: 58 + Math.abs(Math.sin(f * 22 + 0.7)) * 34,
        alt: 1500 - f * 700 + Math.sin(f * 14) * 260,
        speed: 71 + Math.sin(f * 10) * 7 });
    }
    S.incidents = ["17:41 hook-up clean, swing damped in 2 turns",
      "17:52 deck ring gold — crate shadow dead centre",
      "18:03 gust front: swing 21 deg, rode it out, tension 81%",
      "18:19 cut the fuel drums over Coral Gate — plane safe, load lost",
      "18:34 clinic cold-box in the ring, 3.1 m, unbroken",
      "18:47 last crate home lagoon, 12 min of light to spare"];
  }
  return S.mode;
}

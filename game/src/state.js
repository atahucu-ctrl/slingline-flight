// SLINGLINE — deterministic state (seeded: same seed, same sunset run).
import { SORTIES, LOADS, AIRFRAMES, WINDS, SURFACES, GOALS } from "./data.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const S = {
  mode: "flight", seed: 7, rng: mulberry32(7), t: 0, tick: 0,
  sortie: 11, phase: "approach", dist: 420, homeDist: 0,
  alt: 2160, speed: 71, heading: 268, targetHeading: 270, vspeed: -280,
  pitch: -0.04, roll: 0.14, throttle: 0.68, flaps: 1, gear: true,
  fuel: 46, score: 96400, sortieScore: 0, multiplier: 4, streak: 38,
  // pendulum: theta = lateral swing rad, phi = fore-aft swing rad
  theta: 0.42, thetaV: -0.10, phi: 0.18, phiV: 0.05,
  tension: 0.78, trimPull: 3.1, stallKt: 58, loadKg: 840, hooked: true,
  swingDeg: 24, dropErr: null, delivered: 10, cut: 1, golds: 6,
  duskMin: 38, clockMin: 1042, radioIdx: 5,
  decision: { open: true, title: "THE SWING IS BUILDING", timer: 9,
    a: "CUT THE CABLE", aCost: "lose 840 kg generator · -2,400 cr · plane safe now",
    b: "RIDE THE SWING", bCost: "keep the load · tension 78% and climbing · +1,800 cr" },
  damage: SURFACES.map((n, i) => ({ name: n, pct: [88, 96, 92, 100, 74, 90][i] })),
  goals: [true, false, true, false, true, false],
  grades: SORTIES.map(s => s.grade), sortieScores: SORTIES.map(s => s.score),
  recorder: [], incidents: ["17:41 hook-up clean, swing damped in 2 turns",
    "17:52 deck ring gold — crate shadow dead centre",
    "18:03 gust front: swing 21 deg, rode it out, tension 81%"],
  outcome: null, message: "", messageT: 0, paused: false, autopilot: 0,
  turnaroundPick: 2, refitsOwned: 11, featsEarned: 19, medals: 2140,
  snapTimer: 0, stallTimer: 0,
};

export function sortie() { return SORTIES[S.sortie]; }
export function load() { return LOADS[sortie().load]; }
export function airframe() { return AIRFRAMES[sortie().airframe]; }
export function wind() { return WINDS[sortie().wind]; }
export function logEvent(text) {
  S.incidents.push(text);
  if (S.incidents.length > 8) S.incidents.shift();
}
export function say(text) { S.message = text; S.messageT = 3.2; }

export function setupSortie(i) {
  S.sortie = i; S.phase = "approach";
  S.dist = sortie().dist; S.homeDist = 0;
  S.alt = 980; S.speed = 74; S.heading = 270; S.targetHeading = 270;
  S.vspeed = -120; S.throttle = 0.7; S.flaps = 1;
  S.theta = 0.30; S.thetaV = 0; S.phi = 0.12; S.phiV = 0;
  S.hooked = true; S.loadKg = load().kg; S.dropErr = null;
  S.decision.open = false; S.snapTimer = 0; S.stallTimer = 0;
  S.goals = GOALS.map(() => false);
  S.radioIdx = i % 10;
}
export function resetRun(seed) {
  S.seed = seed; S.rng = mulberry32(seed); S.t = 0; S.tick = 0;
  S.mode = "flight"; S.score = 0; S.sortieScore = 0; S.multiplier = 1;
  S.streak = 0; S.fuel = 92; S.duskMin = 190; S.clockMin = 960;
  S.delivered = 0; S.cut = 0; S.golds = 0; S.medals = 0;
  S.outcome = null; S.recorder = []; S.incidents = [];
  S.damage = SURFACES.map(n => ({ name: n, pct: 100 }));
  S.grades = SORTIES.map(() => "-"); S.sortieScores = SORTIES.map(() => 0);
  S.refitsOwned = 0; S.featsEarned = 0;
  setupSortie(0);
  logEvent("Sunset run started, seed " + seed + " — 24 sorties to last light");
}

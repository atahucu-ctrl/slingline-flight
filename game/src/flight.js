// SLINGLINE — pendulum physics: the crate swings, you fly the pendulum.
// theta/phi are true pendulum angles on the cable; roll/pitch inputs pump or
// damp them, swing feeds back into trim pull, drag, stall speed and tension.
import { S, sortie, load, airframe, wind, setupSortie, logEvent, say } from "./state.js";
import { SORTIES } from "./data.js";

export const keys = {};
const G = 9.81;

export function stepFlight(dt) {
  if (S.mode !== "flight" && S.mode !== "cockpit") return;
  const so = sortie(), ld = load(), af = airframe(), wd = wind();
  const loadFrac = S.hooked ? S.loadKg / 1000 : 0;

  let rollIn = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  let pitchIn = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0);
  if (S.autopilot) {
    // Deterministic demo pilot: counter-roll against swing rate to damp it,
    // hold speed/altitude, release over the ring, pick refits, fly home.
    rollIn = Math.max(-1, Math.min(1, -S.thetaV * 2.2 - S.theta * 0.8));
    pitchIn = Math.max(-1, Math.min(1, -S.phiV * 1.6 + (S.alt < 700 ? 0.5 : -0.1)));
    S.throttle += ((S.speed < 68 ? 0.85 : 0.62) - S.throttle) * dt;
    const lead = S.speed * 0.514 * Math.sqrt(2 * Math.max(8, S.alt * 0.3048 - af.cable) / G) * 0.30;
    if (S.phase === "approach" && S.hooked && S.dist < lead + 4 && Math.abs(S.theta) < 0.30) releaseCrate();
    if (S.decision.open) decide(S.tension > 0.92 ? 1 : 2);
  }
  if (keys.ShiftLeft || keys.Equal) S.throttle = Math.min(1, S.throttle + dt * 0.5);
  if (keys.ControlLeft || keys.Minus) S.throttle = Math.max(0.12, S.throttle - dt * 0.5);

  S.roll += (rollIn * (0.5 - loadFrac * 0.1) - S.roll) * Math.min(1, dt * 4);
  S.pitch += (pitchIn * 0.2 - S.pitch) * Math.min(1, dt * 3.5);

  // --- pendulum integration (sub-stepped, stable at any dt) ---
  if (S.hooked) {
    const L = af.cable, omega2 = G / L;
    const damp = 0.055 * af.damp * (1 + S.refitsOwned * 0.012);
    const gust = Math.sin(S.t * 0.9 + S.sortie * 2.1) * 0.012 * wd.gust
               + Math.sin(S.t * 2.7) * 0.006 * wd.gust;
    const steps = Math.max(1, Math.ceil(dt / 0.008)), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      // roll acceleration pumps lateral swing; pitch pumps fore-aft swing
      const aTheta = -omega2 * Math.sin(S.theta) - damp * S.thetaV
        + rollIn * 0.16 * (0.6 + loadFrac) + gust;
      const aPhi = -omega2 * Math.sin(S.phi) - damp * S.phiV
        - pitchIn * 0.11 + (S.throttle - 0.65) * 0.05;
      S.thetaV += aTheta * h; S.theta += S.thetaV * h;
      S.phiV += aPhi * h; S.phi += S.phiV * h;
    }
    // water tank slosh: swing feeds itself a little
    if (ld.name === "Water tank") S.thetaV += Math.sin(S.t * 1.9) * 0.004 * dt * 10;
  } else {
    S.theta *= Math.max(0, 1 - dt * 2); S.phi *= Math.max(0, 1 - dt * 2);
    S.thetaV = 0; S.phiV = 0;
  }
  S.swingDeg = Math.abs(S.theta) * 57.2958;
  // tension: weight + centripetal + snatch from swing rate, vs hook limit
  const centripetal = af.cable * (S.thetaV * S.thetaV + S.phiV * S.phiV);
  S.tension = S.hooked
    ? Math.min(1.25, (S.loadKg * (G * Math.cos(S.theta) + centripetal)) / (1380 * G))
    : 0;
  // swing pulls the nose/wing: trim degrees the pilot must hold against it
  S.trimPull = S.hooked ? Math.sin(S.theta) * (2 + loadFrac * 5) : 0;
  S.stallKt = af.stall + loadFrac * 9 + S.swingDeg * 0.12 - S.flaps * 3;

  // --- airframe ---
  const swingDrag = S.hooked ? Math.abs(Math.sin(S.theta)) * 14 * ld.drag : 0;
  const targetSpeed = (48 + S.throttle * 62) * af.power - loadFrac * 11 - swingDrag - S.flaps * 5;
  S.speed += (targetSpeed - S.speed) * Math.min(1, dt * 0.7);
  S.heading = (S.heading + (S.roll * 24 + S.trimPull * 1.6) * dt + 360) % 360;
  const climb = (S.throttle - 0.55) * 1100 - loadFrac * 260 + S.pitch * 800
    - Math.abs(S.roll) * 260 - Math.max(0, S.stallKt - S.speed) * 26;
  S.vspeed += (climb - S.vspeed) * Math.min(1, dt * 2);
  S.alt = Math.max(0, S.alt + S.vspeed * dt / 60);
  if (S.phase === "approach" && S.alt > 460) S.alt -= dt * 30; // descend to drop height
  if (S.phase === "return" && S.alt < 1100) S.alt += dt * 30;

  const gs = S.speed * 0.514; // kt -> m/s
  if (S.phase === "approach") {
    S.dist -= gs * dt;
    if (S.dist < -700 && S.hooked) { // flew past with the load: go around once
      S.dist = 900; S.fuel = Math.max(0, S.fuel - 4);
      say("OVERSHOT THE RING — going around, -4 fuel"); logEvent("Overshot " + so.zone + ", went around");
    }
  } else if (S.phase === "return") {
    S.homeDist -= gs * dt;
    if (S.homeDist <= 0) finishSortie();
  }

  // decision call: swing building past 20 deg with tension climbing
  if (!S.decision.open && S.hooked && S.swingDeg > 23 && S.tension > 0.78 && S.phase === "approach") {
    S.decision = { open: true, timer: 9, title: "THE SWING IS BUILDING",
      a: "CUT THE CABLE", aCost: "lose " + S.loadKg + " kg " + ld.name.toLowerCase() + " · -2,400 cr",
      b: "RIDE THE SWING", bCost: "tension " + Math.round(S.tension * 100) + "% and climbing · +1,800 cr" };
    say("SWING " + Math.round(S.swingDeg) + " DEG — 1 cut it, 2 ride it");
  }
  if (S.decision.open) {
    S.decision.timer -= dt;
    if (S.decision.timer <= 0) decide(2);
  }

  S.fuel = Math.max(0, S.fuel - dt * (0.055 + S.throttle * 0.11 + loadFrac * 0.03));
  S.duskMin = Math.max(0, S.duskMin - dt / 14);
  S.clockMin += dt / 14;
  S.streak = S.swingDeg < 5 && S.hooked ? S.streak + dt : Math.max(0, S.streak - dt * 1.5);
  S.multiplier = S.streak > 70 ? 8 : S.streak > 35 ? 4 : S.streak > 15 ? 2 : 1;
  S.t += dt; S.tick++;

  if (S.tick % 20 === 0) {
    S.recorder.push({ t: S.t, swing: S.swingDeg, tension: S.tension * 100, alt: S.alt, speed: S.speed });
    if (S.recorder.length > 220) S.recorder.shift();
  }
  // failure physics
  if (S.tension > 1.0) {
    S.snapTimer += dt;
    const hook = S.damage.find(d => d.name === "Hook beam");
    hook.pct = Math.max(0, hook.pct - dt * 9);
    if (S.snapTimer > 2.2) {
      S.hooked = false; S.cut++;
      logEvent("Cable snapped at " + Math.round(S.tension * 100) + "% tension over " + so.zone);
      say("CABLE SNAPPED — load gone, hook beam " + hook.pct + "%");
      beginReturn();
    }
  } else S.snapTimer = Math.max(0, S.snapTimer - dt);
  if (S.speed < S.stallKt - 4) {
    S.stallTimer += dt;
    if (S.stallTimer > 3 && S.alt < 260) return endRun(false,
      "Stalled with the sling swinging at " + Math.round(S.swingDeg) + " deg — ditched short of " + so.zone);
  } else S.stallTimer = 0;
  if (S.fuel <= 0) return endRun(false, "Fuel exhaustion over the archipelago — dead-stick into the lagoon");
  if (S.duskMin <= 0 && S.sortie < 23) return endRun(false,
    "Last light gone with " + (24 - S.sortie) + " sorties unflown — the islands wait till dawn");
}

export function releaseCrate() {
  if (!S.hooked || S.phase !== "approach") return;
  const so = sortie(), af = airframe();
  // crate keeps swing velocity + forward speed during the fall from cable height
  const fallT = Math.sqrt(2 * Math.max(8, S.alt * 0.3048 - af.cable) / G);
  const latVel = Math.cos(S.theta) * af.cable * S.thetaV;
  const latOff = Math.sin(S.theta) * af.cable + latVel * fallT * 0.55;
  const fwdOff = -S.dist + S.speed * 0.514 * fallT * 0.30 + Math.sin(S.phi) * af.cable;
  S.dropErr = Math.hypot(latOff, fwdOff);
  S.hooked = false;
  const ring = so.ring;
  let pts, grade;
  if (S.dropErr <= ring * 0.45) { pts = 2600; grade = "S"; S.golds++; S.medals += 3; }
  else if (S.dropErr <= ring) { pts = 1800; grade = "A"; S.medals += 2; }
  else if (S.dropErr <= ring * 2.2) { pts = 800; grade = "B"; S.medals += 1; }
  else { pts = 120; grade = "C"; }
  const swingBonus = S.swingDeg < 4 ? 600 : S.swingDeg < 9 ? 300 : 0;
  S.sortieScore = Math.round((so.pay + pts + swingBonus) * S.multiplier);
  S.score += S.sortieScore;
  if (S.dropErr <= ring * 2.2) S.delivered++;
  S.grades[S.sortie] = grade; S.sortieScores[S.sortie] = S.sortieScore;
  S.goals = [S.dropErr <= ring, S.swingDeg < 4, true, S.tension < 0.8, true,
             load().fragile < 0.8 || S.dropErr <= ring];
  logEvent("Drop at " + so.zone + ": " + S.dropErr.toFixed(1) + " m from ring centre, grade " + grade);
  say(S.dropErr <= ring ? "IN THE RING — " + S.dropErr.toFixed(1) + " m, grade " + grade
                        : "DROP " + S.dropErr.toFixed(0) + " m OUT — grade " + grade);
  beginReturn();
}

export function cutCable() {
  if (!S.hooked) return;
  S.hooked = false; S.cut++; S.score = Math.max(0, S.score - 2400);
  S.grades[S.sortie] = "X"; S.sortieScores[S.sortie] = -2400;
  logEvent("Cut the cable over " + sortie().zone + " — " + S.loadKg + " kg gone, plane safe");
  say("CABLE CUT — load gone, she flies light again");
  beginReturn();
}

function beginReturn() {
  S.decision.open = false;
  S.phase = "return"; S.homeDist = 720;
  S.thetaV = 0; S.phiV = 0;
}

export function decide(which) {
  if (!S.decision.open) return;
  S.decision.open = false;
  if (which === 1) { cutCable(); return; }
  S.score += 1800;
  logEvent("Rode the swing at " + Math.round(S.swingDeg) + " deg, tension " +
           Math.round(S.tension * 100) + "% — +1,800 cr");
  say("RIDING THE SWING — damp her with opposite roll, +1,800 cr");
}

export function finishSortie() {
  if (S.sortie >= SORTIES.length - 1) {
    const won = S.delivered >= 16;
    return endRun(won, won
      ? S.delivered + " of 24 loads in the ring before last light — archipelago supplied"
      : "Only " + S.delivered + " of 24 loads delivered — the islands go short tonight");
  }
  S.mode = "turnaround"; S.turnaroundPick = 2;
  S.fuel = Math.min(100, S.fuel + 26);
  say("SORTIE DONE — pick a refit (1/2/3), ENTER to hook the next load");
}

export function nextSortie() {
  setupSortie(Math.min(SORTIES.length - 1, S.sortie + 1));
  S.mode = "flight";
  say("Sortie " + (S.sortie + 1) + "/24 — " + load().name + " " + load().kg +
      " kg to " + sortie().zone + ". Damp the swing, drop in the ring.");
}

export function endRun(won, why) {
  S.outcome = { won, why };
  S.mode = "debrief";
  S.featsEarned = Math.min(42, S.golds * 2 + S.delivered);
  logEvent((won ? "WIN: " : "LOSS: ") + why);
}

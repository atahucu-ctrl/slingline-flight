// SLINGLINE — entry point: canvas loop, mode dispatch, shot presets.
import { S, resetRun } from "./state.js";
import { stepFlight } from "./flight.js";
import { drawWorld } from "./render.js";
import { drawHud, panel, text, W, H } from "./hud.js";
import { drawCockpit, drawTurnaround, drawDebrief } from "./screens.js";
import { bindInput } from "./input.js";
import { applyShot } from "./shots.js";
import { updateAudio } from "./audio.js";

const canvas = document.getElementById("game");
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext("2d");
bindInput(canvas);

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") || 7);
if (shot) applyShot(shot, seed);
else resetRun(seed);
if (params.get("autopilot")) S.autopilot = 1;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!S.paused && !shot) stepFlight(dt);
  if (S.messageT > 0) S.messageT -= dt;
  updateAudio(S.throttle, S.speed, S.hooked);
  if (S.mode === "cockpit") drawCockpit(ctx);
  else if (S.mode === "turnaround") drawTurnaround(ctx);
  else if (S.mode === "debrief") drawDebrief(ctx);
  else { drawWorld(ctx); drawHud(ctx); }
  if (S.paused) {
    panel(ctx, 490, 320, 300, 80, 0.9);
    text(ctx, "PAUSED — P to fly", 640, 370, 24, "#ffffff", 900, "center");
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless autopilot hooks for local QC (win/loss proof, no network).
window.__slingline = { S, stepFlight, resetRun };

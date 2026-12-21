// SLINGLINE — keyboard + mouse input.
import { S, resetRun, say } from "./state.js";
import { keys, decide, releaseCrate, cutCable, nextSortie } from "./flight.js";
import { startAudio, chime } from "./audio.js";

export function bindInput(canvas) {
  window.addEventListener("keydown", e => {
    startAudio();
    keys[e.code] = true;
    if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code)) e.preventDefault();
    if (e.code === "Space") { releaseCrate(); chime(); }
    if (e.code === "KeyX") { cutCable(); chime(); }
    if (e.code === "Digit1") { if (S.mode === "turnaround") S.turnaroundPick = 1; else { decide(1); chime(); } }
    if (e.code === "Digit2") { if (S.mode === "turnaround") S.turnaroundPick = 2; else { decide(2); chime(); } }
    if (e.code === "Digit3" && S.mode === "turnaround") S.turnaroundPick = 3;
    if (e.code === "KeyF") { S.flaps = (S.flaps + 1) % 3; say("FLAPS " + S.flaps * 10 + "° — stall " + Math.round(S.stallKt) + " kt"); }
    if (e.code === "KeyG") { S.gear = !S.gear; say(S.gear ? "FLOATS DOWN" : "FLOATS UP (they are floats, they stay)"); }
    if (e.code === "KeyC") S.mode = S.mode === "cockpit" ? "flight" : "cockpit";
    if (e.code === "KeyP") S.paused = !S.paused;
    if (e.code === "KeyR") resetRun(S.seed + 1);
    if (e.code === "Enter" && S.mode === "turnaround") {
      S.refitsOwned = Math.min(36, S.refitsOwned + 1); nextSortie(); chime();
    }
    if (e.code === "Enter" && S.mode === "debrief") resetRun(S.seed);
  });
  window.addEventListener("keyup", e => { keys[e.code] = false; });
  let dragging = false, lastX = 0, lastY = 0;
  canvas.addEventListener("pointerdown", e => {
    startAudio(); dragging = true; lastX = e.clientX; lastY = e.clientY;
  });
  canvas.addEventListener("pointermove", e => {
    if (!dragging) return;
    // mouse drag = roll/pitch inputs, which pump or damp the pendulum
    keys.ArrowRight = e.clientX - lastX > 2;
    keys.ArrowLeft = e.clientX - lastX < -2;
    keys.ArrowUp = e.clientY - lastY < -2;
    keys.ArrowDown = e.clientY - lastY > 2;
    lastX = e.clientX; lastY = e.clientY;
  });
  const release = () => {
    dragging = false;
    keys.ArrowRight = keys.ArrowLeft = keys.ArrowUp = keys.ArrowDown = false;
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointerleave", release);
  canvas.addEventListener("dblclick", () => releaseCrate());
}

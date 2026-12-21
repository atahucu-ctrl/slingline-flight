// SLINGLINE — HUD: giant speed/altitude, decision calls, load/swing panel,
// cockpit gauge console, scale strip. Panels stay at the edges; scene centre
// stays open so the plane, cable and crate own the frame.
import { S, sortie, load, airframe, wind } from "./state.js";
import { SCALE_LINE } from "./data.js";

export const W = 1280, H = 720;
export function panel(ctx, x, y, w, h, a = 0.82) {
  ctx.save();
  ctx.fillStyle = "rgba(10,16,28," + a + ")";
  ctx.strokeStyle = "rgba(255,190,110,0.55)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.restore();
}
export function text(ctx, s, x, y, size, color = "#fff", weight = 700, align = "left") {
  ctx.save();
  ctx.font = weight + " " + size + "px system-ui, 'Segoe UI', sans-serif";
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
  ctx.fillText(s, x, y);
  ctx.restore();
}
export function bar(ctx, x, y, w, h, frac, color) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.min(1, Math.max(0, frac))), h, h / 2); ctx.fill();
  ctx.restore();
}
export function gauge(ctx, x, y, r, label, value, frac, unit, danger) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
  ctx.fillStyle = "#101827"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = danger ? "#ff5a4e" : "#d8b078"; ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7));
    ctx.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2));
    ctx.strokeStyle = i >= 8 ? "#ff5a4e" : "#9fb4c8"; ctx.lineWidth = 2; ctx.stroke();
  }
  const a = Math.PI * 0.75 + Math.min(1, Math.max(0, frac)) * Math.PI * 1.5;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10));
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.2832); ctx.fillStyle = "#ffd166"; ctx.fill();
  ctx.restore();
  text(ctx, value, x, y + r - 12, 17, "#ffffff", 900, "center");
  text(ctx, label + (unit ? " " + unit : ""), x, y + r + 13, 10.5, "#cfe3f5", 800, "center");
}

export function drawConsole(ctx) {
  // trapezoid cockpit console across the bottom centre
  ctx.save();
  const grad = ctx.createLinearGradient(0, 584, 0, 696);
  grad.addColorStop(0, "#3a2a1c"); grad.addColorStop(1, "#1d140d");
  ctx.fillStyle = grad; ctx.strokeStyle = "rgba(255,190,110,0.6)"; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(300, 696); ctx.lineTo(348, 584); ctx.lineTo(932, 584); ctx.lineTo(980, 696);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  const ann = [
    ["SWING", S.swingDeg > 18], ["TENSION", S.tension > 0.85],
    ["STALL", S.speed < S.stallKt + 6], ["CUT ARMED", S.decision.open],
    ["RING " + Math.max(0, Math.round(S.dist)) + "m", S.dist < 500],
    ["FUEL", S.fuel < 20],
  ];
  ann.forEach(([label, on], i) => {
    const x = 372 + i * 92;
    ctx.save();
    ctx.fillStyle = on ? (i < 3 ? "#c62f24" : "#1f7a4d") : "#232c3a";
    ctx.beginPath(); ctx.roundRect(x, 592, 84, 20, 5); ctx.fill();
    ctx.restore();
    text(ctx, label, x + 42, 606, 11, "#ffffff", 900, "center");
  });
  const gy = 646, r = 30;
  gauge(ctx, 408, gy, r, "SWING", Math.round(S.swingDeg) + "°", S.swingDeg / 40, "", S.swingDeg > 24);
  gauge(ctx, 508, gy, r, "TENSION", Math.round(S.tension * 100) + "%", S.tension, "", S.tension > 0.9);
  gauge(ctx, 608, gy, r, "TRIM PULL", Math.abs(S.trimPull).toFixed(1) + "°", Math.abs(S.trimPull) / 8, "", false);
  gauge(ctx, 708, gy, r, "STALL", Math.round(S.stallKt) + "", S.stallKt / 110, "KT", S.speed < S.stallKt + 6);
  gauge(ctx, 808, gy, r, "FUEL", Math.round(S.fuel) + "%", S.fuel / 100, "", S.fuel < 20);
  gauge(ctx, 908, gy, r, "DUSK", Math.round(S.duskMin) + "", S.duskMin / 190, "MIN", S.duskMin < 25);
}

export function drawHud(ctx) {
  const so = sortie(), ld = load(), af = airframe(), wd = wind();
  // title chip
  panel(ctx, 16, 14, 300, 56, 0.78);
  text(ctx, "SLINGLINE", 30, 40, 26, "#ffd166", 900);
  text(ctx, (S.sortie + 1) + "/24 · " + so.zone.toUpperCase().replace(" DECK", ""), 30, 60, 12.5, "#cfe3f5", 800);
  text(ctx, af.name + " · " + wd.name + " " + wd.kt + " KT", 304, 60, 11, "#9fd8c9", 800, "right");
  // slogan
  text(ctx, "THE CRATE SWINGS. YOU FLY THE PENDULUM.", 662, 42, 23, "#ffffff", 900, "center");
  text(ctx, "Damp the swing, drop her in the ring — or cut the cable and live.",
    662, 66, 14.5, "#ffe3b3", 700, "center");
  // heading tape
  panel(ctx, 500, 78, 280, 30, 0.55);
  text(ctx, "HDG " + String(Math.round(S.heading)).padStart(3, "0") + "°", 640, 99, 17, "#ffffff", 900, "center");
  text(ctx, "RING " + Math.max(0, Math.round(S.dist)) + " m", 516, 99, 12, "#7be0a3", 900);
  text(ctx, S.score.toLocaleString("en-US") + " cr", 764, 99, 12, "#ffd166", 900, "right");
  // SPEED giant
  panel(ctx, 16, 80, 238, 108);
  text(ctx, "SPEED", 30, 104, 13, "#9fb4c8", 900);
  text(ctx, S.speed < S.stallKt + 6 ? "STALL " + Math.round(S.stallKt) : "IN BAND",
    240, 104, 13, S.speed < S.stallKt + 6 ? "#ff7a6e" : "#7be0a3", 900, "right");
  text(ctx, String(Math.round(S.speed)), 28, 168, 74, "#ffffff", 900);
  text(ctx, "KT", 150, 168, 26, "#ffd166", 900);
  text(ctx, "REF 65 · STALL " + Math.round(S.stallKt) + " · SWING +" +
    Math.round(S.swingDeg * 0.12) + " KT", 30, 184, 11.5, "#cfe3f5", 700);
  // ALTITUDE giant
  panel(ctx, 1026, 14, 238, 108);
  text(ctx, "ALTITUDE", 1040, 38, 13, "#9fb4c8", 900);
  text(ctx, (S.vspeed < 0 ? "▼ " : "▲ ") + Math.abs(Math.round(S.vspeed)) + " FPM",
    1250, 38, 13, "#ffb3a3", 900, "right");
  text(ctx, Math.round(S.alt).toLocaleString("en-US"), 1038, 102, 62, "#ffffff", 900);
  text(ctx, "FT", 1222, 102, 24, "#ffd166", 900);
  text(ctx, "CRATE " + Math.max(0, Math.round(S.alt - af.cable * 3.28)) + " FT · FLAPS " +
    S.flaps * 10 + "° · " + (S.hooked ? "SLING ON" : "SLING OFF"), 1040, 118, 11.5, "#cfe3f5", 700);
  // decision panel
  if (S.decision.open) {
    panel(ctx, 16, 198, 300, 176, 0.88);
    text(ctx, S.decision.title, 30, 226, 19, "#ff9d5c", 900);
    text(ctx, Math.ceil(S.decision.timer) + " s", 302, 226, 15, "#ffffff", 900, "right");
    ctx.save(); ctx.fillStyle = "#c62f24"; ctx.beginPath(); ctx.arc(46, 254, 15, 0, 6.2832); ctx.fill(); ctx.restore();
    text(ctx, "1", 46, 261, 18, "#ffffff", 900, "center");
    text(ctx, S.decision.a, 72, 261, 19, "#ffffff", 900);
    text(ctx, S.decision.aCost, 72, 282, 12.5, "#cfe3f5", 700);
    ctx.save(); ctx.fillStyle = "#1f7a4d"; ctx.beginPath(); ctx.arc(46, 312, 15, 0, 6.2832); ctx.fill(); ctx.restore();
    text(ctx, "2", 46, 319, 18, "#ffffff", 900, "center");
    text(ctx, S.decision.b, 72, 319, 19, "#ffffff", 900);
    text(ctx, S.decision.bCost, 72, 340, 12.5, "#cfe3f5", 700);
    text(ctx, "Counter-roll to damp · SPACE drops the crate", 30, 364, 12, "#ffd166", 800);
  }
  // load / swing panel
  panel(ctx, 1026, 132, 238, 258, 0.86);
  text(ctx, "SLING LOAD", 1040, 156, 13, "#9fb4c8", 900);
  text(ctx, S.hooked ? S.loadKg + " kg" : "RELEASED", 1250, 156, 16, "#ffd166", 900, "right");
  text(ctx, ld.name.toUpperCase(), 1040, 178, 16, "#ffffff", 900);
  text(ctx, ld.note, 1040, 196, 12, "#cfe3f5", 700);
  // pendulum diagram
  const px = 1145, py = 214, pl = 74;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + pl); ctx.stroke();
  ctx.beginPath(); ctx.arc(px, py, pl, Math.PI / 2 - 0.7, Math.PI / 2 + 0.7); ctx.stroke();
  ctx.setLineDash([]);
  const cx = px + Math.sin(S.theta) * pl, cy = py + Math.cos(S.theta) * pl;
  ctx.strokeStyle = S.tension > 0.9 ? "#ff5a4e" : "#ffd166"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.fillStyle = "#e8a33d"; ctx.strokeStyle = "#7a4a12"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(cx - 17, cy - 4, 34, 26, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px, py, 4, 0, 6.2832); ctx.fill();
  ctx.restore();
  text(ctx, "SWING " + Math.round(S.swingDeg) + "° " + (S.theta > 0 ? "R" : "L") +
    " · FORE-AFT " + Math.round(Math.abs(S.phi) * 57.3) + "°", 1145, 322, 13, "#ffffff", 900, "center");
  text(ctx, "CABLE TENSION " + Math.round(S.tension * 100) + "%", 1040, 346, 12.5, "#cfe3f5", 800);
  bar(ctx, 1040, 352, 210, 10, S.tension, S.tension > 0.9 ? "#ff5a4e" : S.tension > 0.75 ? "#ffb84d" : "#7be0a3");
  text(ctx, "TRIM PULL " + Math.abs(S.trimPull).toFixed(1) + "° " +
    (S.trimPull >= 0 ? "R — HOLD " + Math.abs(S.trimPull).toFixed(0) + "° LEFT"
                     : "L — HOLD " + Math.abs(S.trimPull).toFixed(0) + "° RIGHT"),
    1040, 380, 12.5, "#ffd166", 900);
  // hook beam fault with handling effect
  const hook = S.damage.find(d => d.name === "Hook beam");
  text(ctx, "HOOK BEAM " + Math.round(hook.pct) + "% · " +
    (hook.pct < 80 ? "flexes: swing +15%" : "true"), 1040, 400, 12, "#ffb3a3", 800);
  // throttle + wind chips
  panel(ctx, 16, 604, 262, 84, 0.85);
  text(ctx, "THROTTLE " + Math.round(S.throttle * 100) + "%", 30, 630, 15, "#ffffff", 900);
  text(ctx, "x" + S.multiplier + " STREAK " + Math.round(S.streak), 264, 630, 13, "#ffd166", 900, "right");
  bar(ctx, 30, 640, 234, 12, S.throttle, "#39c2d7");
  text(ctx, "DELIVERED " + S.delivered + "/24 · GOLD " + S.golds + " · CUT " + S.cut,
    30, 676, 12.5, "#cfe3f5", 800);
  panel(ctx, 1002, 604, 262, 84, 0.85);
  text(ctx, "WIND " + wd.name + " " + wd.kt + " KT", 1016, 630, 15, "#ffffff", 900);
  text(ctx, "FUEL " + Math.round(S.fuel) + "%", 1250, 630, 15,
    S.fuel < 20 ? "#ff7a6e" : "#7be0a3", 900, "right");
  bar(ctx, 1016, 640, 234, 12, S.fuel / 100, S.fuel < 20 ? "#ff5a4e" : "#7be0a3");
  text(ctx, "LAST LIGHT " + Math.round(S.duskMin) + " MIN · MEDALS " +
    S.medals.toLocaleString("en-US") + "/5,184", 1016, 676, 12.5, "#cfe3f5", 800);
  drawConsole(ctx);
  // scale strip
  ctx.save(); ctx.fillStyle = "rgba(8,12,20,0.92)"; ctx.fillRect(0, 692, W, 28); ctx.restore();
  text(ctx, SCALE_LINE, 16, 711, 13.5, "#ffd166", 900);
  text(ctx, "A/D roll · W/S pitch · SPACE drop · X cut · 1/2 decide · C cockpit",
    1264, 711, 11.5, "#cfe3f5", 700, "right");
  if (S.messageT > 0 && S.message) {
    panel(ctx, 390, 118, 500, 36, 0.85);
    text(ctx, S.message, 640, 142, 16, "#ffffff", 900, "center");
  }
}

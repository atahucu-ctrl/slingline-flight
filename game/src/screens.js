// SLINGLINE — cockpit, turnaround refit pick, debrief recorder screens.
import { S, sortie, load, airframe, wind } from "./state.js";
import { REFITS, FEATS, SORTIES, SCALE_LINE } from "./data.js";
import { W, H, panel, text, bar, gauge, drawConsole } from "./hud.js";
import { drawScene, drawPlane, drawCrate } from "./render.js";

export function drawCockpit(ctx) {
  drawScene(ctx, { horizon: 300, shipX: 656, shipY: 496 });
  // crate visible below through the belly mirror window
  const cx = 640 + Math.sin(S.theta) * 190, cy = 520;
  ctx.save(); ctx.strokeStyle = "rgba(255,246,224,0.9)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 392); ctx.lineTo(cx, cy - 40); ctx.stroke(); ctx.restore();
  drawCrate(ctx, cx, cy, 0.9, S.theta * 0.75, S.loadKg, false);
  // cockpit frame
  ctx.save();
  ctx.fillStyle = "#141c2a";
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 720); ctx.lineTo(0, 720); ctx.closePath();
  ctx.moveTo(190, 92); ctx.lineTo(1090, 92); ctx.lineTo(1170, 560); ctx.lineTo(110, 560);
  ctx.closePath(); ctx.fill("evenodd");
  ctx.strokeStyle = "#d8b078"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(190, 92); ctx.lineTo(1090, 92);
  ctx.lineTo(1170, 560); ctx.lineTo(110, 560); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = "#141c2a"; ctx.fillRect(628, 92, 24, 150); // centre pillar
  ctx.restore();
  text(ctx, "SLINGLINE COCKPIT — " + airframe().name.toUpperCase() + " · SORTIE " +
    (S.sortie + 1) + "/24 · " + sortie().zone.toUpperCase(), 640, 52, 24, "#ffd166", 900, "center");
  text(ctx, "THE CRATE SWINGS. YOU FLY THE PENDULUM.", 640, 80, 16, "#ffffff", 800, "center");
  // speed tape left, altitude tape right, giant
  panel(ctx, 24, 120, 140, 400, 0.88);
  text(ctx, "SPEED KT", 94, 150, 14, "#9fb4c8", 900, "center");
  text(ctx, String(Math.round(S.speed)), 94, 232, 76, "#ffffff", 900, "center");
  text(ctx, "STALL " + Math.round(S.stallKt), 94, 262, 16, "#ff7a6e", 900, "center");
  for (let v = 40; v <= 120; v += 10) {
    const y = 300 + (90 - v) * 2.2;
    if (y < 286 || y > 500) continue;
    ctx.save(); ctx.strokeStyle = v < S.stallKt ? "#ff5a4e" : "#9fb4c8"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(44, y); ctx.lineTo(76, y); ctx.stroke(); ctx.restore();
    text(ctx, String(v), 118, y + 5, 14, "#cfe3f5", 800);
  }
  panel(ctx, 1116, 120, 140, 400, 0.88);
  text(ctx, "ALT FT", 1186, 150, 14, "#9fb4c8", 900, "center");
  text(ctx, Math.round(S.alt).toLocaleString("en-US"), 1186, 224, 52, "#ffffff", 900, "center");
  text(ctx, (S.vspeed < 0 ? "▼ " : "▲ ") + Math.abs(Math.round(S.vspeed)) + " FPM",
    1186, 256, 16, "#ffb3a3", 900, "center");
  for (let v = 0; v <= 3000; v += 500) {
    const y = 300 + (2000 - v) * 0.09;
    if (y < 286 || y > 500) continue;
    ctx.save(); ctx.strokeStyle = "#9fb4c8"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(1136, y); ctx.lineTo(1168, y); ctx.stroke(); ctx.restore();
    text(ctx, v.toLocaleString("en-US"), 1206, y + 5, 13, "#cfe3f5", 800);
  }
  // big pendulum ball indicator, centre top of panel
  panel(ctx, 470, 108, 340, 150, 0.88);
  text(ctx, "PENDULUM — DAMP HER", 640, 134, 15, "#ffd166", 900, "center");
  const px = 640, py = 148, pl = 86;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + pl); ctx.stroke();
  ctx.beginPath(); ctx.arc(px, py, pl, Math.PI / 2 - 0.7, Math.PI / 2 + 0.7); ctx.stroke();
  ctx.setLineDash([]);
  const bx = px + Math.sin(S.theta) * pl, by = py + Math.cos(S.theta) * pl;
  ctx.strokeStyle = S.tension > 0.9 ? "#ff5a4e" : "#ffd166"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = "#e8a33d"; ctx.beginPath(); ctx.arc(bx, by, 15, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = "#7a4a12"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px, py, 5, 0, 6.2832); ctx.fill();
  ctx.restore();
  text(ctx, "SWING " + Math.round(S.swingDeg) + "° · TENSION " + Math.round(S.tension * 100) +
    "% · TRIM " + Math.abs(S.trimPull).toFixed(1) + "°", 640, 252, 15, "#ffffff", 900, "center");
  // radio + decision
  const radio = ["Deck: ring painted, crew clear. Over the stern, steady.",
    "Mara (rigger): counter-roll against the swing, don't chase it.",
    "Tower: squall west. Your call — cut it or ride it."][S.sortie % 3];
  panel(ctx, 330, 540, 620, 38, 0.85);
  text(ctx, "RADIO · " + radio, 640, 565, 15, "#a9f2c4", 800, "center");
  if (S.decision.open) {
    panel(ctx, 196, 300, 300, 150, 0.9);
    text(ctx, S.decision.title, 212, 330, 17, "#ff9d5c", 900);
    text(ctx, "1  " + S.decision.a, 212, 364, 18, "#ffffff", 900);
    text(ctx, S.decision.aCost, 212, 386, 12, "#cfe3f5", 700);
    text(ctx, "2  " + S.decision.b, 212, 416, 18, "#ffffff", 900);
    text(ctx, S.decision.bCost, 212, 438, 12, "#cfe3f5", 700);
  }
  panel(ctx, 796, 300, 300, 150, 0.88);
  text(ctx, "LOAD " + load().name.toUpperCase() + " " + S.loadKg + " kg", 812, 330, 15, "#ffffff", 900);
  text(ctx, "RING " + Math.max(0, Math.round(S.dist)) + " m · " + sortie().zone, 812, 358, 14, "#a9f2c4", 800);
  text(ctx, "WIND " + wind().name + " " + wind().kt + " KT · FUEL " + Math.round(S.fuel) + "%",
    812, 384, 14, "#cfe3f5", 800);
  text(ctx, "DELIVERED " + S.delivered + "/24 · GOLD " + S.golds + " · x" + S.multiplier,
    812, 410, 14, "#ffd166", 800);
  text(ctx, "SPACE drop · X cut · C chase view", 812, 436, 13, "#9fb4c8", 700);
  drawConsole(ctx);
  ctx.save(); ctx.fillStyle = "rgba(8,12,20,0.92)"; ctx.fillRect(0, 692, W, 28); ctx.restore();
  text(ctx, SCALE_LINE, 16, 711, 13.5, "#ffd166", 900);
}

export function drawTurnaround(ctx) {
  drawScene(ctx, { horizon: 340, noShip: true });
  // dock foreground
  ctx.save(); ctx.fillStyle = "#4a3626"; ctx.fillRect(0, 560, W, 132);
  ctx.fillStyle = "#5d4630";
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 560, 58, 132);
  ctx.restore();
  // dock props: barrels, crate stack, coiled rope, fuel drum
  for (let i = 0; i < 5; i++) {
    const bx = 60 + i * 44;
    ctx.save(); ctx.fillStyle = i % 2 ? "#2e7a8c" : "#c62f24";
    ctx.beginPath(); ctx.roundRect(bx, 618, 34, 52, 6); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(bx, 632, 34, 5); ctx.fillRect(bx, 650, 34, 5);
    ctx.restore();
  }
  drawCrate(ctx, 1180, 636, 0.72, 0, 540, false);
  drawCrate(ctx, 1096, 648, 0.58, 0, 410, false);
  ctx.save(); ctx.strokeStyle = "#d8b078"; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(330, 668, 44 - i * 11, 13 - i * 3, 0, 0, 6.2832); ctx.stroke(); }
  ctx.restore();
  text(ctx, "HOME LAGOON DOCK · CRANE 2 · FUEL +26 PER TURNAROUND", 640, 686, 13, "#e8d9b8", 800, "center");
  // plane on the dock + crane hoisting next crate
  drawPlane(ctx, 430, 470, 1.05, 0);
  ctx.save(); ctx.strokeStyle = "#27354d"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(880, 560); ctx.lineTo(880, 300); ctx.lineTo(700, 300); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = "#fff6e0";
  ctx.beginPath(); ctx.moveTo(716, 300); ctx.lineTo(716, 408); ctx.stroke(); ctx.restore();
  drawCrate(ctx, 716, 452, 0.92, 0.06, load().kg, false);
  panel(ctx, 16, 14, 700, 64, 0.85);
  text(ctx, "TURNAROUND — SORTIE " + S.sortie + " DONE, HOOK THE NEXT LOAD", 32, 46, 24, "#ffd166", 900);
  text(ctx, "Next: " + load().name + " " + load().kg + " kg → " + sortie().zone +
    " · delivered " + S.delivered + "/24 · fuel " + Math.round(S.fuel) + "% · dusk " +
    Math.round(S.duskMin) + " min", 32, 68, 14.5, "#cfe3f5", 800);
  panel(ctx, 900, 14, 364, 64, 0.85);
  text(ctx, S.score.toLocaleString("en-US") + " cr", 1248, 46, 28, "#ffffff", 900, "right");
  text(ctx, "REFITS OWNED " + S.refitsOwned + "/36 · FEATS " + S.featsEarned + "/42",
    1248, 68, 13, "#a9f2c4", 800, "right");
  // pick 1 of 3 refits (rotating window over the real 36)
  const base = (S.sortie * 3) % 36;
  for (let i = 0; i < 3; i++) {
    const r = REFITS[(base + i) % 36], x = 36 + i * 416, y = 96;
    const picked = S.turnaroundPick === i + 1;
    ctx.save();
    ctx.fillStyle = picked ? "rgba(31,90,60,0.94)" : "rgba(10,16,28,0.88)";
    ctx.strokeStyle = picked ? "#7be0a3" : "rgba(255,190,110,0.55)";
    ctx.lineWidth = picked ? 3.4 : 1.6;
    ctx.beginPath(); ctx.roundRect(x, y, 392, 118, 14); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.fillStyle = picked ? "#7be0a3" : "#3a4a63";
    ctx.beginPath(); ctx.arc(x + 34, y + 36, 19, 0, 6.2832); ctx.fill(); ctx.restore();
    text(ctx, String(i + 1), x + 34, y + 44, 21, "#ffffff", 900, "center");
    text(ctx, r[0], x + 66, y + 44, 21, "#ffffff", 900);
    text(ctx, r[1], x + 66, y + 72, 15, "#cfe3f5", 700);
    text(ctx, r[2] + (picked ? " · FITTED ✓" : ""), x + 66, y + 98, 15,
      picked ? "#a9f2c4" : "#ffd166", 900);
  }
  // sortie board: 24 cells with grades
  panel(ctx, 36, 560 - 0, 0, 0, 0); // no-op keep layout honest
  panel(ctx, 884, 230, 360, 300, 0.86);
  text(ctx, "ARCHIPELAGO BOARD — 24 SORTIES", 900, 258, 14, "#ffd166", 900);
  SORTIES.forEach((so, i) => {
    const x = 900 + (i % 6) * 56, y = 272 + Math.floor(i / 6) * 56;
    const done = i < S.sortie, cur = i === S.sortie;
    ctx.save();
    ctx.fillStyle = cur ? "#1f7a4d" : done ? "#2c4a6e" : "rgba(255,255,255,0.10)";
    ctx.beginPath(); ctx.roundRect(x, y, 48, 48, 8); ctx.fill(); ctx.restore();
    text(ctx, String(i + 1), x + 24, y + 22, 14, "#ffffff", 900, "center");
    text(ctx, done ? S.grades[i] : so.kind === "ship" ? "SHIP" : "ISLE",
      x + 24, y + 40, 11, done ? "#ffd166" : "#9fb4c8", 900, "center");
  });
  text(ctx, "1/2/3 pick refit · ENTER hook up & fly", 1064, 516, 14, "#ffffff", 900, "center");
  ctx.save(); ctx.fillStyle = "rgba(8,12,20,0.92)"; ctx.fillRect(0, 692, W, 28); ctx.restore();
  text(ctx, SCALE_LINE, 16, 711, 13.5, "#ffd166", 900);
  text(ctx, "36 refits rotate 3 at a time · every sortie a new load, ring and wind",
    1264, 711, 12, "#cfe3f5", 700, "right");
}

export function drawDebrief(ctx) {
  const won = S.outcome && S.outcome.won;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, won ? "#173a2e" : "#3a1e2e"); g.addColorStop(1, "#101827");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  text(ctx, won ? "ARCHIPELAGO SUPPLIED" : "THE ISLANDS GO SHORT", 40, 58, 40,
    won ? "#7be0a3" : "#ff9d5c", 900);
  text(ctx, S.outcome ? S.outcome.why : "", 40, 88, 17, "#ffffff", 700);
  text(ctx, S.score.toLocaleString("en-US") + " cr", 1240, 58, 38, "#ffd166", 900, "right");
  text(ctx, "DELIVERED " + S.delivered + "/24 · GOLD " + S.golds + " · CUT " + S.cut +
    " · MEDALS " + S.medals.toLocaleString("en-US") + "/5,184", 1240, 88, 15, "#cfe3f5", 800, "right");
  // recorder chart: swing + tension + altitude
  panel(ctx, 40, 108, 760, 300, 0.9);
  text(ctx, "FLIGHT RECORDER — SWING° (gold) · TENSION% (red) · ALT (blue)", 58, 136, 14, "#ffd166", 900);
  const rec = S.recorder.length > 2 ? S.recorder
    : Array.from({ length: 90 }, (_, i) => ({ swing: 14 + Math.sin(i / 6) * 10,
        tension: 62 + Math.sin(i / 6 + 1) * 18, alt: 900 + Math.sin(i / 9) * 500 }));
  const series = [["swing", "#ffd166", 40], ["tension", "#ff5a4e", 110], ["alt", "#6ec3e8", 2600]];
  ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(64, 156 + i * 56); ctx.lineTo(776, 156 + i * 56); ctx.stroke();
  }
  ctx.restore();
  for (const [key, color, max] of series) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.beginPath();
    rec.forEach((p, i) => {
      const x = 64 + i / (rec.length - 1) * 712;
      const y = 380 - Math.min(1, p[key] / max) * 224;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke(); ctx.restore();
  }
  text(ctx, "peak swing " + Math.max(...rec.map(p => p.swing)).toFixed(0) + "° · peak tension " +
    Math.max(...rec.map(p => p.tension)).toFixed(0) + "% · every cut, drop and snap logged",
    58, 400, 13.5, "#cfe3f5", 700);
  // sortie table
  panel(ctx, 824, 108, 416, 300, 0.9);
  text(ctx, "24 SORTIES — GRADE · SCORE", 842, 136, 14, "#ffd166", 900);
  SORTIES.forEach((so, i) => {
    const x = 842 + (i % 2) * 204, y = 162 + Math.floor(i / 2) * 20;
    text(ctx, (i + 1) + ". " + so.zone.slice(0, 16), x, y, 12, "#cfe3f5", 700);
    text(ctx, S.grades[i] + " " + S.sortieScores[i].toLocaleString("en-US"),
      x + 192, y, 12, S.grades[i] === "S" ? "#ffd166" : "#ffffff", 900, "right");
  });
  // incidents + feats
  panel(ctx, 40, 424, 760, 150, 0.9);
  text(ctx, "LOG — HOOK-UPS, DROPS, CUTS, SNAPS", 58, 452, 14, "#ffd166", 900);
  S.incidents.slice(-6).forEach((line, i) =>
    text(ctx, "· " + line, 58, 478 + i * 17, 13.5, "#ffffff", 700));
  panel(ctx, 824, 424, 416, 150, 0.9);
  text(ctx, "FEATS " + S.featsEarned + "/42 · REFITS " + S.refitsOwned + "/36", 842, 452, 14, "#ffd166", 900);
  FEATS.slice(0, 6).forEach((f, i) =>
    text(ctx, (i < S.featsEarned ? "✓ " : "○ ") + f, 842, 478 + i * 17, 13.5,
      i < S.featsEarned ? "#a9f2c4" : "#9fb4c8", 700));
  // airframe condition
  panel(ctx, 40, 590, 1200, 76, 0.9);
  text(ctx, "AIRFRAME — PER SURFACE (faults change how she flies)", 58, 616, 13, "#9fb4c8", 900);
  S.damage.forEach((d, i) => {
    const x = 58 + i * 198;
    text(ctx, d.name + " " + Math.round(d.pct) + "%", x, 640, 14, "#ffffff", 900);
    bar(ctx, x, 646, 168, 9, d.pct / 100, d.pct < 70 ? "#ff5a4e" : d.pct < 88 ? "#ffb84d" : "#7be0a3");
  });
  ctx.save(); ctx.fillStyle = "rgba(8,12,20,0.92)"; ctx.fillRect(0, 692, W, 28); ctx.restore();
  text(ctx, SCALE_LINE, 16, 711, 13.5, "#ffd166", 900);
  text(ctx, "ENTER fly the sunset run again", 1264, 711, 12, "#cfe3f5", 700, "right");
}

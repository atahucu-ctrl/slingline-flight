// SLINGLINE — perspective sunset scene: archipelago, sea, island, ship ring,
// and a big 3/4-view bush plane flying the pendulum with its crate.
import { S, sortie } from "./state.js";
import { W, H, text } from "./hud.js";

function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function poly(ctx, pts, fill) {
  ctx.save(); ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

export function drawScene(ctx, opts = {}) {
  const horizon = opts.horizon ?? 318;
  // sunset sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 60);
  sky.addColorStop(0, "#2c2a5e"); sky.addColorStop(0.38, "#7a3a6e");
  sky.addColorStop(0.68, "#e2603f"); sky.addColorStop(1, "#ffb84d");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon + 60);
  // sun + glow, low over the sea
  const sunX = 772, sunY = horizon - 30;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  glow.addColorStop(0, "rgba(255,240,190,0.95)"); glow.addColorStop(0.25, "rgba(255,190,90,0.55)");
  glow.addColorStop(1, "rgba(255,140,60,0)");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.save(); ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.2832); ctx.fill(); ctx.restore();
  // cloud bands
  for (let i = 0; i < 16; i++) {
    const y = 36 + rnd(i) * 210, x = rnd(i + 40) * W, w = 130 + rnd(i + 80) * 300;
    ctx.save();
    ctx.fillStyle = i % 3 ? "rgba(70,44,96,0.55)" : "rgba(255,150,90,0.5)";
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 9 + rnd(i + 9) * 10, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "rgba(255,205,140,0.35)";
    ctx.beginPath(); ctx.ellipse(x, y + 8, w / 2.4, 5, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
  }
  // distant island mountains, layered silhouettes
  poly(ctx, [[0,horizon],[120,horizon-96],[250,horizon-40],[380,horizon-128],[520,horizon-52],
             [660,horizon-104],[800,horizon-44],[940,horizon-118],[1090,horizon-50],[1280,horizon-88],[1280,horizon]],
       "rgba(64,44,92,0.85)");
  poly(ctx, [[0,horizon],[180,horizon-52],[330,horizon-18],[500,horizon-66],[690,horizon-24],
             [860,horizon-58],[1040,horizon-20],[1280,horizon-46],[1280,horizon]],
       "rgba(46,36,78,0.95)");
  // sea
  const sea = ctx.createLinearGradient(0, horizon, 0, H);
  sea.addColorStop(0, "#e8845a"); sea.addColorStop(0.18, "#8a4a72");
  sea.addColorStop(0.45, "#2e4a7a"); sea.addColorStop(1, "#16324f");
  ctx.fillStyle = sea; ctx.fillRect(0, horizon, W, H - horizon);
  // sun glitter path
  for (let i = 0; i < 90; i++) {
    const f = rnd(i + 200), y = horizon + 6 + f * 300;
    const spread = 26 + f * 190, x = sunX + (rnd(i + 300) - 0.5) * spread * 2;
    ctx.save(); ctx.fillStyle = "rgba(255,205,120," + (0.75 - f * 0.45) + ")";
    ctx.fillRect(x, y, 14 + rnd(i + 400) * 44 * (0.4 + f), 2.4); ctx.restore();
  }
  // wave sparkles elsewhere
  for (let i = 0; i < 70; i++) {
    const x = rnd(i + 500) * W, y = horizon + 14 + rnd(i + 600) * 330;
    ctx.save(); ctx.fillStyle = "rgba(190,225,255,0.35)";
    ctx.fillRect(x, y, 10 + rnd(i + 700) * 26, 1.8); ctx.restore();
  }
  drawIsland(ctx, horizon);
  if (!opts.noShip) drawShip(ctx, opts.shipX ?? 896, opts.shipY ?? 506);
  // birds
  ctx.save(); ctx.strokeStyle = "rgba(30,20,50,0.8)"; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const x = 180 + i * 46 + rnd(i + 900) * 20, y = 150 + Math.sin(i * 1.7) * 22;
    ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.quadraticCurveTo(x - 3, y - 6, x, y);
    ctx.quadraticCurveTo(x + 3, y - 6, x + 9, y); ctx.stroke();
  }
  ctx.restore();
}

function drawIsland(ctx, horizon) {
  // foreground island sweeping in from bottom-right, perspective fields
  poly(ctx, [[700,720],[820,560],[960,500],[1120,478],[1280,492],[1280,720]], "#2e5d3a");
  poly(ctx, [[820,560],[960,500],[1040,540],[940,620],[850,640]], "#3f7a44");
  poly(ctx, [[960,500],[1120,478],[1180,530],[1040,540]], "#d9a441");
  poly(ctx, [[1040,540],[1180,530],[1280,560],[1280,640],[1120,640]], "#57a04e");
  poly(ctx, [[940,620],[1040,540],[1120,640],[1010,720],[880,720]], "#c97e35");
  poly(ctx, [[1120,640],[1280,640],[1280,720],[1010,720]], "#2e6e4e");
  // beach rim
  ctx.save(); ctx.strokeStyle = "#f2d492"; ctx.lineWidth = 7; ctx.beginPath();
  ctx.moveTo(700, 720); ctx.quadraticCurveTo(800, 575, 960, 500);
  ctx.quadraticCurveTo(1120, 472, 1280, 492); ctx.stroke(); ctx.restore();
  // palm / pine trees scaled by depth
  for (let i = 0; i < 46; i++) {
    const f = rnd(i + 1000), x = 800 + rnd(i + 1100) * 470, y = 505 + f * 195;
    const s = 0.45 + f * 1.15;
    if (x > 1010 && y < 600) continue; // keep ship water clear-ish
    ctx.save();
    ctx.strokeStyle = "#5a3d22"; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 * s, y - 20 * s); ctx.stroke();
    ctx.strokeStyle = i % 4 ? "#1f6e3e" : "#2e9e57"; ctx.lineWidth = 3.4 * s;
    for (let k = 0; k < 5; k++) {
      const a = -2.6 + k * 0.55;
      ctx.beginPath(); ctx.moveTo(x + 3 * s, y - 20 * s);
      ctx.quadraticCurveTo(x + 3 * s + Math.cos(a) * 16 * s, y - 20 * s + Math.sin(a) * 12 * s - 6 * s,
                           x + 3 * s + Math.cos(a) * 24 * s, y - 20 * s + Math.sin(a) * 16 * s + 6 * s);
      ctx.stroke();
    }
    ctx.restore();
  }
  // lighthouse on the point
  const lx = 1018, ly = 512;
  poly(ctx, [[lx-13,ly],[lx+13,ly],[lx+8,ly-64],[lx-8,ly-64]], "#f4ead8");
  poly(ctx, [[lx-11,ly-22],[lx+11,ly-22],[lx+10,ly-38],[lx-10,ly-38]], "#c62f24");
  poly(ctx, [[lx-9,ly-64],[lx+9,ly-64],[lx,ly-80]], "#2c3550");
  ctx.save(); ctx.fillStyle = "rgba(255,240,170,0.85)";
  ctx.beginPath(); ctx.arc(lx, ly - 68, 6, 0, 6.2832); ctx.fill();
  ctx.fillStyle = "rgba(255,240,170,0.18)";
  poly(ctx, [[lx,ly-68],[lx-190,ly-110],[lx-190,ly-40]], "rgba(255,240,170,0.16)");
  ctx.restore();
  // village roofs
  for (let i = 0; i < 8; i++) {
    const x = 1080 + rnd(i + 1300) * 170, y = 560 + rnd(i + 1400) * 90, s = 0.8 + rnd(i + 1500);
    poly(ctx, [[x,y],[x+26*s,y],[x+26*s,y-14*s],[x,y-14*s]], "#efe3cc");
    poly(ctx, [[x-3*s,y-14*s],[x+29*s,y-14*s],[x+13*s,y-26*s]], "#a63d2a");
  }
}

export function drawShip(ctx, x, y) {
  const so = sortie();
  ctx.save();
  // wake
  ctx.fillStyle = "rgba(220,240,255,0.28)";
  ctx.beginPath(); ctx.ellipse(x - 10, y + 34, 128, 13, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = "rgba(220,240,255,0.18)";
  ctx.beginPath(); ctx.ellipse(x - 60, y + 44, 150, 10, 0, 0, 6.2832); ctx.fill();
  // hull
  poly(ctx, [[x-118,y],[x+104,y],[x+82,y+30],[x-88,y+30]], "#27354d");
  poly(ctx, [[x-118,y],[x+104,y],[x+98,y+9],[x-110,y+9]], "#c62f24");
  // deck
  poly(ctx, [[x-112,y],[x+100,y],[x+88,y-13],[x-98,y-13]], "#5a6b82");
  // superstructure + mast (stern, left)
  poly(ctx, [[x-104,y-13],[x-58,y-13],[x-58,y-46],[x-104,y-46]], "#e8e2d4");
  poly(ctx, [[x-98,y-34],[x-64,y-34],[x-64,y-26],[x-98,y-26]], "#274b63");
  ctx.strokeStyle = "#2c3550"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 80, y - 46); ctx.lineTo(x - 80, y - 88); ctx.stroke();
  poly(ctx, [[x-80,y-88],[x-52,y-80],[x-80,y-72]], "#ffb84d");
  // containers
  poly(ctx, [[x-46,y-13],[x-8,y-13],[x-8,y-34],[x-46,y-34]], "#2e7a8c");
  poly(ctx, [[x-42,y-34],[x-12,y-34],[x-12,y-50],[x-42,y-50]], "#d97c2b");
  // THE RING on the foredeck, glowing
  const rx = x + 48, ry = y - 14;
  ctx.save();
  ctx.shadowColor = "#7be0a3"; ctx.shadowBlur = 18;
  ctx.strokeStyle = "#7be0a3"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(rx, ry, 52, 15, 0, 0, 6.2832); ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(rx, ry, 22, 6.5, 0, 0, 6.2832); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(rx - 52, ry); ctx.lineTo(rx + 52, ry);
  ctx.moveTo(rx, ry - 13); ctx.lineTo(rx, ry + 13); ctx.stroke();
  ctx.restore();
  // deck crew dots + windsock
  ctx.fillStyle = "#ffd166";
  [[x+6,y-18],[x+88,y-20],[x-20,y-16]].forEach(([cx,cy]) => {
    ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, 6.2832); ctx.fill();
  });
  ctx.strokeStyle = "#e8e2d4"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x + 96, y - 13); ctx.lineTo(x + 96, y - 44); ctx.stroke();
  poly(ctx, [[x+96,y-44],[x+122,y-38],[x+96,y-33]], "#ff7a3c");
  ctx.restore();
  // ring label chip
  const label = so.zone.toUpperCase() + " RING · " + Math.max(0, Math.round(S.dist)) + " m";
  ctx.save(); ctx.font = "900 14px system-ui, sans-serif";
  const tw = ctx.measureText(label).width + 22;
  ctx.fillStyle = "rgba(8,26,18,0.88)"; ctx.strokeStyle = "#7be0a3"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(rx - tw / 2, ry - 62, tw, 26, 8); ctx.fill(); ctx.stroke();
  ctx.restore();
  text(ctx, label, rx, ry - 44, 14, "#a9f2c4", 900, "center");
  return { ringX: rx, ringY: ry };
}

export function drawCrate(ctx, x, y, s, angle, kg, ghost) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.globalAlpha = ghost ? 0.15 : 1;
  const w = 96 * s, h = 78 * s, d = 22 * s;
  // side + top faces (3D-ish box)
  poly(ctx, [[w/2,-h/2],[w/2+d,-h/2-d*0.7],[w/2+d,h/2-d*0.7],[w/2,h/2]], "#8a5a28");
  poly(ctx, [[-w/2,-h/2],[w/2,-h/2],[w/2+d,-h/2-d*0.7],[-w/2+d,-h/2-d*0.7]], "#c98d45");
  // front
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, "#e0a856"); g.addColorStop(1, "#b57a33");
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = "#6e4517"; ctx.lineWidth = 3 * s;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  // planks + cross brace
  ctx.lineWidth = 2 * s; ctx.strokeStyle = "rgba(110,69,23,0.65)";
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + i * h / 4);
    ctx.lineTo(w / 2, -h / 2 + i * h / 4); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, h / 2);
  ctx.moveTo(w / 2, -h / 2); ctx.lineTo(-w / 2, h / 2); ctx.stroke();
  // straps
  ctx.fillStyle = "#27354d";
  ctx.fillRect(-w / 2 + 12 * s, -h / 2, 9 * s, h);
  ctx.fillRect(w / 2 - 21 * s, -h / 2, 9 * s, h);
  ctx.fillRect(-w / 2, -6 * s, w, 10 * s);
  if (!ghost) {
    ctx.save();
    ctx.fillStyle = "rgba(255,246,224,0.94)";
    ctx.beginPath(); ctx.roundRect(-34 * s, -30 * s, 68 * s, 24 * s, 4); ctx.fill();
    ctx.restore();
    text(ctx, kg + " KG", 0, -13 * s, 17 * s, "#27354d", 900, "center");
    text(ctx, "THIS SIDE UP ↑", 0, 30 * s, 11 * s, "#fff6e0", 900, "center");
  }
  ctx.restore();
}

export function drawPlane(ctx, x, y, s, roll) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(roll * 0.55); ctx.scale(s, s);
  // far wing (behind fuselage, darker)
  poly(ctx, [[-6,-26],[150,-86],[176,-78],[36,-14]], "#b3541e");
  // tail fin + stabiliser
  poly(ctx, [[-196,-14],[-168,-78],[-128,-80],[-120,-20]], "#e86a24");
  poly(ctx, [[-196,-14],[-168,-78],[-150,-78],[-146,-16]], "#f4ead8");
  poly(ctx, [[-206,2],[-120,-8],[-104,8],[-188,18]], "#c95a1e");
  // fuselage, tapered, cream over orange
  const fg = ctx.createLinearGradient(0, -52, 0, 44);
  fg.addColorStop(0, "#fff6e0"); fg.addColorStop(0.52, "#f7d9a8");
  fg.addColorStop(0.56, "#e86a24"); fg.addColorStop(1, "#b84a14");
  ctx.fillStyle = fg; ctx.beginPath();
  ctx.moveTo(-208, -6);
  ctx.quadraticCurveTo(-150, -34, -60, -40);
  ctx.quadraticCurveTo(40, -48, 118, -34);
  ctx.quadraticCurveTo(196, -22, 208, 2);
  ctx.quadraticCurveTo(196, 30, 120, 38);
  ctx.quadraticCurveTo(20, 48, -80, 34);
  ctx.quadraticCurveTo(-170, 22, -208, -6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,40,10,0.5)"; ctx.lineWidth = 2; ctx.stroke();
  // cheatline + registration
  ctx.save(); ctx.strokeStyle = "#27354d"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-190, 12); ctx.quadraticCurveTo(0, 26, 190, 8); ctx.stroke(); ctx.restore();
  text(ctx, "SL-09", -158, 2, 21, "#27354d", 900);
  // cockpit glass + windows
  poly(ctx, [[52,-40],[104,-34],[116,-12],[58,-14]], "#1d3a52");
  poly(ctx, [[60,-38],[86,-36],[88,-16],[62,-16]], "#7fc4de");
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.fillStyle = "#274b63";
    ctx.beginPath(); ctx.roundRect(-44 + i * 26, -30, 18, 15, 5); ctx.fill();
    ctx.fillStyle = "rgba(160,220,245,0.75)";
    ctx.beginPath(); ctx.roundRect(-42 + i * 26, -28, 8, 6, 3); ctx.fill(); ctx.restore();
  }
  // near wing: big diagonal toward viewer, struts
  const wg = ctx.createLinearGradient(0, -30, 0, 90);
  wg.addColorStop(0, "#f28c3c"); wg.addColorStop(1, "#c95a1e");
  ctx.fillStyle = wg; ctx.beginPath();
  ctx.moveTo(66, -24); ctx.lineTo(-128, 74); ctx.lineTo(-168, 58); ctx.lineTo(6, -34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,40,10,0.55)"; ctx.lineWidth = 2; ctx.stroke();
  poly(ctx, [[-128,74],[-168,58],[-156,44],[-112,58]], "#27354d"); // wingtip
  ctx.strokeStyle = "#5a3d22"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(30, 34); ctx.lineTo(-70, 52);
  ctx.moveTo(86, 30); ctx.lineTo(-30, 44); ctx.stroke();
  // engine cowling + prop disc
  poly(ctx, [[150,-30],[206,-16],[210,16],[156,34]], "#27354d");
  ctx.save();
  ctx.fillStyle = "rgba(240,248,255,0.20)";
  ctx.beginPath(); ctx.ellipse(216, 0, 13, 76, 0, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(216, 0, 13, 76, 0, 0, 6.2832); ctx.stroke();
  ctx.strokeStyle = "#1a2436"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(214, -66); ctx.lineTo(218, 62); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(216, 0, 9, 0, 6.2832); ctx.fill();
  ctx.restore();
  // exhaust + belly hook
  ctx.fillStyle = "#3a3f4a"; ctx.fillRect(128, 34, 34, 8);
  ctx.strokeStyle = "#1a2436"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(6, 42); ctx.lineTo(6, 58); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(6, 60, 7, 0, 6.2832); ctx.fill();
  // floats with struts
  ctx.strokeStyle = "#5a3d22"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(96, 36); ctx.lineTo(84, 74);
  ctx.moveTo(-40, 38); ctx.lineTo(-24, 74); ctx.stroke();
  const fl = ctx.createLinearGradient(0, 70, 0, 96);
  fl.addColorStop(0, "#f4ead8"); fl.addColorStop(1, "#c9b896");
  ctx.fillStyle = fl; ctx.beginPath();
  ctx.moveTo(-96, 78); ctx.quadraticCurveTo(60, 66, 150, 76);
  ctx.quadraticCurveTo(168, 84, 146, 92); ctx.quadraticCurveTo(20, 100, -80, 92);
  ctx.quadraticCurveTo(-104, 88, -96, 78); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,70,40,0.6)"; ctx.lineWidth = 2; ctx.stroke();
  poly(ctx, [[-96,78],[150,76],[146,84],[-88,86]], "#e86a24");
  ctx.restore();
  return { hookX: x + 6 * s, hookY: y + 60 * s };
}

export function drawWorld(ctx) {
  drawScene(ctx);
  const px = 592, py = 306 + Math.sin(S.t * 1.3) * 4;
  const hook = drawPlane(ctx, px, py, 1.18, S.roll);
  if (S.hooked) {
    const cablePx = 158;
    const cx = hook.hookX + Math.sin(S.theta) * cablePx;
    const cy = hook.hookY + Math.cos(S.theta) * cablePx;
    // swing arc + ghost crates at the extremes
    ctx.save();
    ctx.strokeStyle = "rgba(255,209,102,0.65)"; ctx.setLineDash([7, 7]); ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(hook.hookX, hook.hookY, cablePx, Math.PI / 2 - 0.62, Math.PI / 2 + 0.62);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    for (const g of [-0.5, 0.62]) {
      drawCrate(ctx, hook.hookX + Math.sin(g) * cablePx,
                hook.hookY + Math.cos(g) * cablePx, 0.92, g * 0.8, S.loadKg, true);
    }
    // cable, taut, tension-coloured, with bridle to crate corners
    ctx.save();
    ctx.strokeStyle = S.tension > 0.9 ? "#ff5a4e" : "#fff6e0";
    ctx.lineWidth = 3.4; ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 3;
    ctx.beginPath(); ctx.moveTo(hook.hookX, hook.hookY); ctx.lineTo(cx, cy - 44); ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 44); ctx.lineTo(cx - 40, cy - 34);
    ctx.moveTo(cx, cy - 44); ctx.lineTo(cx + 40, cy - 34);
    ctx.stroke(); ctx.restore();
    drawCrate(ctx, cx, cy, 0.98, S.theta * 0.75, S.loadKg, false);
    // crate shadow on the sea
    ctx.save(); ctx.fillStyle = "rgba(10,20,40,0.35)";
    ctx.beginPath(); ctx.ellipse(cx + 26, 566, 52, 10, 0, 0, 6.2832); ctx.fill(); ctx.restore();
    // swing callout
    text(ctx, "SWING " + Math.round(S.swingDeg) + "° · TENSION " + Math.round(S.tension * 100) + "%",
      cx - 78, cy - 66, 15, "#ffd166", 900, "right");
    text(ctx, "holds " + Math.abs(S.trimPull).toFixed(0) + "° of trim against you",
      cx - 78, cy - 46, 12.5, "#ffffff", 700, "right");
  }
}

// DOMNACHT — world art (cathedral, market, tree, carousel) and the scene renderer.
import * as D from '../shared/data.js';
import { P, shade, rr, ell, circ, ink, starPath, archPath, heartPath, sprite, drawSprite, makeCanvas, glowSprite, drawChar, drawVendor, drawAngel, drawPet, drawHorse, drawIcon, drawMug, drawFood, drawSouvenir } from './art.js';
const CHOIR_LOOKS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ hair: (i * 2) % 6, hairColor: (i * 5) % 8, skin: (i * 3) % 6, face: 3, coat: 0, scarf: 5, hat: 0 }));

const SIGN_FONT = '"Grenze Gotisch", "UnifrakturMaguntia", Georgia, serif';
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ------------------------------------------------------------ Cathedral
function crockets(ctx, x0, y0, x1, y1, step, col) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / step);
  for (let i = 1; i < n; i++) {
    const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
    circ(ctx, x, y, 2.6, col); circ(ctx, x + (x1 > x0 ? 1.5 : -1.5), y - 2, 1.6, col);
  }
}
function pinnacle(ctx, x, y, w, h, col, snow = true) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w / 2, y); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(15,18,28,0.6)'; ctx.lineWidth = 0.8; ctx.stroke();
  crockets(ctx, x - w / 2, y, x, y - h, 7, shade(col, 0.12)); crockets(ctx, x + w / 2, y, x, y - h, 7, shade(col, -0.1));
  circ(ctx, x, y - h - 2, 2.4, shade(col, 0.15));
  if (snow) { ctx.fillStyle = '#eef0f6'; ctx.beginPath(); ctx.moveTo(x - 2.5, y - h + 6); ctx.lineTo(x, y - h); ctx.lineTo(x + 1.5, y - h + 4); ctx.fill(); }
}
function wimperg(ctx, x, yBase, w, h, col) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, yBase); ctx.lineTo(x, yBase - h); ctx.lineTo(x + w / 2, yBase);
  ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(10,12,20,0.5)'; ctx.lineWidth = 0.8; ctx.stroke();
  crockets(ctx, x - w / 2, yBase, x, yBase - h, 9, shade(col, 0.15)); crockets(ctx, x + w / 2, yBase, x, yBase - h, 9, col);
  circ(ctx, x, yBase - h - 3, 3, shade(col, 0.2));
  // small trefoil in gable
  ctx.strokeStyle = shade(col, -0.1); ctx.lineWidth = 1.2; circ(ctx, x, yBase - h * 0.42, Math.min(w, h) * 0.16, null); ctx.stroke();
}
function glassWindow(ctx, x, yb, w, h, opts = {}) {
  archPath(ctx, x, yb, w, h);
  ctx.save(); ctx.clip();
  const g = ctx.createLinearGradient(0, yb - h, 0, yb); g.addColorStop(0, '#141b2a'); g.addColorStop(1, opts.warm ? '#3c3140' : '#1d2536');
  ctx.fillStyle = g; ctx.fillRect(x - w, yb - h, w * 2, h);
  if (!opts.louver) {
    const cols = ['#b5544a', '#4c75b0', '#d9b35e', '#6b9a7d', '#8a5aa0'];
    for (let i = 0; i < w * h / 26; i++) { ctx.globalAlpha = 0.18 + rnd() * 0.38; ctx.fillStyle = cols[Math.floor(rnd() * cols.length)]; ctx.fillRect(x - w / 2 + rnd() * w, yb - h + rnd() * h, 2.6, 3.2); }
    ctx.globalAlpha = 1;
    const gl = ctx.createRadialGradient(x, yb - h * 0.35, 2, x, yb - h * 0.35, w);
    gl.addColorStop(0, 'rgba(240,190,110,0.28)'); gl.addColorStop(1, 'rgba(240,190,110,0)'); ctx.fillStyle = gl; ctx.fillRect(x - w, yb - h, w * 2, h);
  } else {
    ctx.strokeStyle = 'rgba(90,96,112,0.85)'; ctx.lineWidth = 2.2;
    for (let y = yb - 6; y > yb - h + w * 0.5; y -= 7) { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y - 2); ctx.stroke(); }
  }
  ctx.restore();
  // tracery
  const tc = opts.tc || '#6b7080';
  ctx.strokeStyle = tc; ctx.lineWidth = Math.max(1.6, w / 22);
  archPath(ctx, x, yb, w, h); ctx.stroke();
  const n = opts.lancets || (w > 50 ? 2 : 1);
  if (n > 1 && !opts.louver) {
    for (let i = 1; i < n; i++) { const xx = x - w / 2 + (w / n) * i; ctx.beginPath(); ctx.moveTo(xx, yb); ctx.lineTo(xx, yb - h + w * 0.62); ctx.stroke(); }
    const lw = w / n;
    for (let i = 0; i < n; i++) { archPath(ctx, x - w / 2 + lw * (i + 0.5), yb - h + w * 0.6 + lw * 0.95, lw, lw * 1.0); ctx.stroke(); }
    circ(ctx, x, yb - h + w * 0.34, w * 0.2, null); ctx.stroke();
    if (w > 100) { for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; circ(ctx, x + Math.cos(a) * w * 0.1, yb - h + w * 0.34 + Math.sin(a) * w * 0.1, w * 0.07, null); ctx.stroke(); } }
  }
  // snowy sill
  ctx.fillStyle = '#e9ecf4'; rr(ctx, x - w / 2 - 3, yb - 1.5, w + 6, 3, 1.5); ctx.fill();
}
function portal(ctx, x, yb, w, h, layers) {
  for (let i = 0; i < layers; i++) {
    const ww = w - i * (w / (layers + 2)), hh = h - i * (h / (layers + 5));
    archPath(ctx, x, yb, ww, hh); ctx.fillStyle = i % 2 ? '#3d4250' : '#4a4f5e'; ctx.fill(); ctx.strokeStyle = 'rgba(12,14,22,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    // tiny statues in jambs
    if (i < layers - 1) for (let k = 0; k < 3; k++) { const yy = yb - 14 - k * (hh * 0.18); for (const sx of [-1, 1]) { const xx = x + sx * (ww / 2 - w / (layers + 2) / 2); rr(ctx, xx - 2.6, yy - 12, 5.2, 12, 2.4); ctx.fillStyle = '#585e6d'; ctx.fill(); circ(ctx, xx, yy - 14, 2.4, '#5d6372'); } }
  }
  const iw = w - (layers) * (w / (layers + 2)), ih = h - layers * (h / (layers + 5));
  archPath(ctx, x, yb, iw, ih);
  const g = ctx.createLinearGradient(0, yb - ih, 0, yb); g.addColorStop(0, '#5a4130'); g.addColorStop(1, '#f2c27a');
  ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = '#4a3020'; ctx.fillRect(x - 1.5, yb - ih * 0.62, 3, ih * 0.62);
  ctx.fillStyle = 'rgba(70,45,30,0.75)'; ctx.fillRect(x - iw / 2, yb - ih * 0.62, iw, 3);
}
function stoneBody(ctx, pts, y0, y1) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  const g = ctx.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, '#272c38'); g.addColorStop(0.55, '#363b48'); g.addColorStop(1, '#4b505f');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(10,12,20,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
}
function cornice(ctx, x0, x1, y) {
  ctx.fillStyle = '#5a5f6e'; ctx.fillRect(x0, y - 4, x1 - x0, 7); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0, y + 3, x1 - x0, 2);
  ctx.fillStyle = '#eef1f7';
  ctx.beginPath(); ctx.moveTo(x0, y - 4);
  for (let x = x0; x <= x1; x += 9) ctx.quadraticCurveTo(x + 4.5, y - 8 - (Math.sin(x * 0.7) + 1) * 1.2, x + 9, y - 4);
  ctx.lineTo(x1, y - 2.5); ctx.lineTo(x0, y - 2.5); ctx.closePath(); ctx.fill();
}
function buttress(ctx, x, yTop, w) {
  ctx.fillStyle = '#4f5463'; ctx.fillRect(x - w / 2, yTop, w, -yTop);
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + w / 6, yTop, w / 3, -yTop);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x - w / 2, yTop, 2, -yTop);
}
function tower(ctx, cx) {
  const W = 250, stories = [0, -170, -340, -480];
  stoneBody(ctx, [[cx - 125, 0], [cx - 118, -480], [cx + 118, -480], [cx + 125, 0]], 0, -480);
  for (const bx of [-118, -48, 48, 118]) buttress(ctx, cx + bx, -480, bx === -118 || bx === 118 ? 20 : 16);
  // story 1: side portal + statue niches
  portal(ctx, cx, 0, 72, 140, 4);
  wimperg(ctx, cx, -112, 82, 62, '#5a5f6e');
  for (const sx of [-1, 1]) { glassWindow(ctx, cx + sx * 84, -40, 22, 82, { tc: '#5f6474' }); }
  cornice(ctx, cx - 128, cx + 128, -170);
  // story 2
  glassWindow(ctx, cx, -190, 66, 136, { lancets: 2 });
  wimperg(ctx, cx, -300, 74, 54, '#5a5f6e');
  for (const sx of [-1, 1]) glassWindow(ctx, cx + sx * 84, -200, 28, 116, { lancets: 1 });
  cornice(ctx, cx - 124, cx + 124, -340);
  // story 3 belfry
  glassWindow(ctx, cx, -352, 70, 118, { louver: true });
  wimperg(ctx, cx, -440, 80, 50, '#5a5f6e');
  for (const sx of [-1, 1]) glassWindow(ctx, cx + sx * 83, -360, 26, 104, { louver: true });
  cornice(ctx, cx - 120, cx + 120, -480);
  for (const y of [-170, -340, -480]) for (const bx of [-118, -48, 48, 118]) pinnacle(ctx, cx + bx, y - 2, bx === -118 || bx === 118 ? 16 : 12, bx === -118 || bx === 118 ? 52 : 36, '#545a69');
  // parapet tracery
  ctx.strokeStyle = '#5c6170'; ctx.lineWidth = 1.4;
  for (let x = cx - 110; x < cx + 110; x += 14) { archPath(ctx, x + 7, -484, 12, 12); ctx.stroke(); }
  // octagon lantern
  stoneBody(ctx, [[cx - 92, -484], [cx - 86, -605], [cx + 86, -605], [cx + 92, -484]], -484, -605);
  for (const bx of [-86, -30, 30, 86]) buttress(ctx, cx + bx, -605, 10);
  ctx.save(); ctx.translate(0, 0);
  for (const sx of [-58, 0, 58]) glassWindow(ctx, cx + sx, -492, 30, 104, { louver: sx !== 0 });
  ctx.restore();
  cornice(ctx, cx - 90, cx + 90, -606);
  for (const bx of [-92, 92]) pinnacle(ctx, cx + bx, -484, 20, 140, '#4f5464');
  for (const bx of [-60, 60]) pinnacle(ctx, cx + bx, -606, 14, 72, '#4f5464');
  // spire
  const sb = -608, st = -935, hw = 76;
  ctx.beginPath(); ctx.moveTo(cx - hw, sb); ctx.lineTo(cx - 3, st); ctx.lineTo(cx + 3, st); ctx.lineTo(cx + hw, sb); ctx.closePath();
  const g = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, '#4a4f5e'); g.addColorStop(0.5, '#383d4a'); g.addColorStop(1, '#262a35');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(10,12,20,0.7)'; ctx.lineWidth = 1; ctx.stroke();
  // openwork tiers
  for (let y = sb - 22, k = 0; y > st + 30; y -= 26, k++) {
    const u = (sb - y) / (sb - st), half = hw * (1 - u) - 6;
    const n = Math.max(1, Math.floor(half / 11));
    for (let i = -n; i <= n; i++) {
      const x = cx + i * (half / (n + 0.5)), r = Math.max(1.3, 5.5 * (1 - u));
      ctx.fillStyle = '#121a2b';
      if (k % 2) { ctx.beginPath(); ctx.moveTo(x, y - r * 1.3); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 1.3); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill(); }
      else { for (let f = 0; f < 4; f++) circ(ctx, x + Math.cos(f * Math.PI / 2) * r * 0.55, y + Math.sin(f * Math.PI / 2) * r * 0.55, r * 0.5, '#121a2b'); }
    }
    ctx.fillStyle = 'rgba(110,116,130,0.55)'; ctx.fillRect(cx - half - 4, y + 11, (half + 4) * 2, 1.6);
  }
  crockets(ctx, cx - hw, sb, cx - 3, st, 13, '#5c6272'); crockets(ctx, cx + hw, sb, cx + 3, st, 13, '#404554');
  // Kreuzblume (finial)
  ctx.fillStyle = '#5f6575';
  circ(ctx, cx, st - 6, 5, '#5f6575'); for (const [dx, dy] of [[-7, -6], [7, -6], [0, -14]]) circ(ctx, cx + dx, st + dy, 3.6, '#5f6575');
  ctx.fillRect(cx - 1.5, st - 22, 3, 10); circ(ctx, cx, st - 23, 2.2, '#6a7080');
  ctx.fillStyle = 'rgba(238,241,247,0.9)'; ctx.beginPath(); ctx.moveTo(cx - hw, sb - 2); ctx.lineTo(cx - hw + 8, sb - 26); ctx.lineTo(cx - hw + 12, sb - 4); ctx.fill();
}
function drawCathedral(ctx) {
  seed = 11;
  // steps (Domplatte)
  for (let i = 0; i < 4; i++) {
    const y = 34 - i * 9, w = 470 - i * 4;
    ctx.fillStyle = i % 2 ? '#5e6371' : '#535866'; ctx.fillRect(-w, y - 9, w * 2, 9);
    ctx.fillStyle = '#e9ecf3'; ctx.fillRect(-w, y - 9, w * 2, 2);
  }
  // nave roof glimpse behind centre
  ctx.fillStyle = '#2d3a3f'; ctx.beginPath(); ctx.moveTo(-200, -420); ctx.lineTo(0, -590); ctx.lineTo(200, -420); ctx.closePath(); ctx.fill();
  // centre section
  stoneBody(ctx, [[-222, 0], [-222, -440], [222, -440], [222, 0]], 0, -440);
  for (const bx of [-150, -78, 78, 150]) buttress(ctx, bx, -440, 18);
  portal(ctx, 0, 0, 150, 210, 6);
  wimperg(ctx, 0, -168, 170, 96, '#5d6271');
  for (const sx of [-1, 1]) glassWindow(ctx, sx * 114, -30, 34, 120, { lancets: 1 });
  cornice(ctx, -222, 222, -220);
  glassWindow(ctx, 0, -236, 176, 196, { lancets: 4, warm: true });
  for (const sx of [-1, 1]) glassWindow(ctx, sx * 158, -250, 40, 150, { lancets: 2 });
  // central gable
  ctx.beginPath(); ctx.moveTo(-200, -440); ctx.lineTo(0, -580); ctx.lineTo(200, -440); ctx.closePath();
  const gg = ctx.createLinearGradient(0, -580, 0, -440); gg.addColorStop(0, '#2c313d'); gg.addColorStop(1, '#3d4250'); ctx.fillStyle = gg; ctx.fill();
  ctx.strokeStyle = '#5d6271'; ctx.lineWidth = 4; ctx.stroke();
  crockets(ctx, -200, -440, 0, -580, 12, '#666b7a'); crockets(ctx, 200, -440, 0, -580, 12, '#4c5160');
  circ(ctx, 0, -505, 30, '#151c2b'); ctx.strokeStyle = '#6b7080'; ctx.lineWidth = 2.4; ctx.stroke();
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; circ(ctx, Math.cos(a) * 17, -505 + Math.sin(a) * 17, 7.5, null); ctx.stroke(); }
  for (let k = 0; k < 18; k++) { ctx.globalAlpha = 0.45; circ(ctx, Math.cos(k) * 20 * rnd(), -505 + Math.sin(k * 1.7) * 20 * rnd(), 2, ['#b5544a', '#4c75b0', '#d9b35e'][k % 3]); } ctx.globalAlpha = 1;
  cornice(ctx, -222, 222, -440);
  for (const bx of [-150, -78, 78, 150]) pinnacle(ctx, bx, -442, 14, 58, '#555b6a');
  pinnacle(ctx, 0, -580, 14, 44, '#5d6271');
  for (const y of [-220]) for (const bx of [-150, -78, 78, 150]) pinnacle(ctx, bx, y - 2, 12, 40, '#555b6a');
  tower(ctx, -345); tower(ctx, 345);
  // texture + light (source-atop paints only on stone)
  ctx.save(); ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 9000; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)'; ctx.fillRect(-480 + rnd() * 960, -940 + rnd() * 980, 1.4 + rnd() * 2.5, 1.2); }
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 0.7;
  for (let y = -10; y > -930; y -= 13) { ctx.beginPath(); ctx.moveTo(-480, y); ctx.lineTo(480, y); ctx.stroke(); }
  const up = ctx.createLinearGradient(0, 40, 0, -620); up.addColorStop(0, 'rgba(244,196,120,0.55)'); up.addColorStop(0.35, 'rgba(234,180,110,0.22)'); up.addColorStop(1, 'rgba(234,201,133,0)');
  ctx.fillStyle = up; ctx.fillRect(-500, -960, 1000, 1010);
  const moon = ctx.createLinearGradient(-480, 0, 480, 0); moon.addColorStop(0, 'rgba(170,190,235,0.16)'); moon.addColorStop(0.5, 'rgba(0,0,0,0)'); moon.addColorStop(1, 'rgba(0,0,20,0.18)');
  ctx.fillStyle = moon; ctx.fillRect(-500, -960, 1000, 1010);
  ctx.restore();
}

// ------------------------------------------------------------ Far town (stepped gables)
function drawTown(ctx, w, flip) {
  seed = flip ? 91 : 37;
  let x = 0;
  while (x < w) {
    const hw = 70 + rnd() * 60, h = 120 + rnd() * 120, col = ['#2e3c52', '#34435a', '#2a364b', '#3a4860'][Math.floor(rnd() * 4)];
    ctx.fillStyle = col; ctx.fillRect(x, -h, hw, h);
    const steps = 4, sw = hw / (steps * 2);
    ctx.beginPath(); ctx.moveTo(x, -h);
    for (let i = 0; i < steps; i++) { ctx.lineTo(x + sw * i, -h - 14 * (i + 1)); ctx.lineTo(x + sw * (i + 1), -h - 14 * (i + 1)); }
    for (let i = steps - 1; i >= 0; i--) { ctx.lineTo(x + hw - sw * (i + 1), -h - 14 * (i + 1)); ctx.lineTo(x + hw - sw * i, -h - 14 * (i + 1)); }
    ctx.lineTo(x + hw, -h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8ecf4'; for (let i = 0; i < steps; i++) { ctx.fillRect(x + sw * i, -h - 14 * (i + 1) - 2, sw, 2.5); ctx.fillRect(x + hw - sw * (i + 1), -h - 14 * (i + 1) - 2, sw, 2.5); }
    for (let r = 0; r < Math.floor(h / 34); r++) for (let c = 0; c < Math.floor(hw / 22); c++) {
      if (rnd() < 0.55) { ctx.fillStyle = rnd() < 0.8 ? '#f3c97e' : '#e59a5a'; ctx.globalAlpha = 0.7 + rnd() * 0.3; } else { ctx.fillStyle = '#1c2638'; ctx.globalAlpha = 1; }
      ctx.fillRect(x + 8 + c * 22, -h + 16 + r * 34, 9, 14); ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x, -h, hw, h);
    x += hw + 2;
  }
}

// ------------------------------------------------------------ Market stalls
function bulbRow(lights, ctx, x0, y0, x1, y1, step) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; circ(ctx, x, y, 1.9, '#fff1c4'); lights.push([x, y]); }
}
function garland(ctx, x0, x1, y, sag = 6) {
  ctx.strokeStyle = '#2f4c3a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); for (let x = x0; x <= x1; x += 2) { const u = ((x - x0) % 50) / 50; ctx.lineTo(x, y + Math.sin(u * Math.PI) * sag); } ctx.stroke();
  for (let x = x0; x <= x1; x += 5) { const u = ((x - x0) % 50) / 50; circ(ctx, x, y + Math.sin(u * Math.PI) * sag + (Math.sin(x) * 2), 2.4, x % 3 ? '#3f6b52' : '#2c4d3c'); }
  for (let x = x0 + 25; x < x1; x += 50) { circ(ctx, x, y + sag + 2, 2.6, x % 100 < 50 ? '#c8414b' : P.gold); }
  for (let x = x0; x <= x1 + 1; x += 50) { // bows
    ctx.fillStyle = '#b8323d'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 3); ctx.lineTo(x - 5, y + 3); ctx.closePath(); ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 3); ctx.lineTo(x + 5, y + 3); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1, y, 2, 6);
  }
}
function wreath(ctx, x, y, r) {
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; circ(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.38, i % 2 ? '#3e6a51' : '#2d4f3d'); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; circ(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.6, '#d43c45'); }
  ctx.fillStyle = '#b8323d'; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(x - 6, y + r - 4); ctx.lineTo(x - 6, y + r + 4); ctx.closePath(); ctx.moveTo(x, y + r); ctx.lineTo(x + 6, y + r - 4); ctx.lineTo(x + 6, y + r + 4); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 3, y + r, 2, 9); ctx.fillRect(x + 1, y + r, 2, 9);
}
function planks(ctx, x, y, w, h, col, vertical = true) {
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(40,22,12,0.35)'; ctx.lineWidth = 1;
  if (vertical) for (let xx = x + 12; xx < x + w; xx += 12) { ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx, y + h); ctx.stroke(); }
  else for (let yy = y + 9; yy < y + h; yy += 9) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  for (let i = 0; i < w * h / 160; i++) { ctx.fillStyle = 'rgba(60,30,15,0.12)'; ctx.fillRect(x + rnd() * w, y + rnd() * h, 3 + rnd() * 6, 0.8); }
}
function signBoard(ctx, text, cx, cy, w, h, opts = {}) {
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 4); ctx.fillStyle = opts.bg || '#f4e9d4'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = opts.border || '#6b4b34'; ctx.stroke();
  rr(ctx, cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8, 2); ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(167,69,77,0.6)'; ctx.stroke();
  let fs = h * 0.62; ctx.font = `700 ${fs}px ${SIGN_FONT}`;
  while (ctx.measureText(text).width > w - 18 && fs > 8) { fs -= 0.5; ctx.font = `700 ${fs}px ${SIGN_FONT}`; }
  ctx.fillStyle = opts.ink || '#9a3640'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + 1);
  ctx.fillStyle = '#eef1f7'; rr(ctx, cx - w / 2 + 2, cy - h / 2 - 2.5, w - 4, 3.5, 1.8); ctx.fill();
}
function stallGoods(ctx, id, t) {
  if (id === 'gluehwein' || id === 'punsch') {
    // kettle
    ctx.save(); ctx.translate(-55, -58);
    ell(ctx, 0, 6, 20, 6, '#3a2a22');
    ctx.beginPath(); ctx.moveTo(-18, 4); ctx.quadraticCurveTo(-22, -16, 0, -18); ctx.quadraticCurveTo(22, -16, 18, 4); ctx.closePath();
    const g = ctx.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#e9a36a'); g.addColorStop(0.5, '#c06a3a'); g.addColorStop(1, '#7a3d22'); ctx.fillStyle = g; ctx.fill(); ink(ctx);
    ell(ctx, 0, -17, 14, 3.5, id === 'gluehwein' ? '#5c1824' : '#c24a28'); ctx.restore();
    const ds = ['red', 'dom', 'star', 'tree', 'boot', 'snowman'];
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(-18 + i * 16, -54); ctx.scale(0.55, 0.55); drawMug(ctx, ds[(i + (id === 'punsch' ? 2 : 0)) % 6], 0, null, 0); ctx.restore(); }
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-60 + i * 30, -100); ctx.scale(0.45, 0.45); ctx.rotate(Math.PI); drawMug(ctx, ds[(i + 3) % 6], 0, null, 0); ctx.restore(); }
    if (id === 'punsch') { for (let i = 0; i < 5; i++) circ(ctx, 62 + (i % 3) * 7, -56 - Math.floor(i / 3) * 6, 4, i % 2 ? '#e8892f' : '#d0383f'); }
  } else if (id === 'wurst') {
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-20 + sx * 28, -112); ctx.lineTo(-20 + sx * 24, -62); ctx.stroke(); }
    ell(ctx, -20, -60, 36, 9, '#2d2d33'); ink(ctx);
    ctx.strokeStyle = '#6a6a72'; ctx.lineWidth = 0.7; for (let i = -30; i <= 30; i += 5) { ctx.beginPath(); ctx.moveTo(-20 + i, -67); ctx.lineTo(-20 + i, -53); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { rr(ctx, -46 + (i % 3) * 18, -64 + Math.floor(i / 3) * 6, 16, 4.5, 2.2); ctx.fillStyle = '#a24d2c'; ctx.fill(); }
    ell(ctx, -20, -44, 26, 5, 'rgba(255,120,40,0.35)');
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(30 + (i % 3) * 18, -52 - Math.floor(i / 3) * 6); ctx.scale(0.45, 0.45); drawFood(ctx, 'bratwurst', 1, 0); ctx.restore(); }
    ctx.fillStyle = '#e8c23a'; rr(ctx, 78, -66, 9, 16, 2); ctx.fill(); ctx.fillStyle = '#c8414b'; rr(ctx, 66, -66, 9, 16, 2); ctx.fill();
  } else if (id === 'reibe') {
    ell(ctx, -35, -54, 34, 9, '#2f2f35'); ell(ctx, -35, -56, 30, 7, '#4a3a2c');
    for (let i = 0; i < 5; i++) ell(ctx, -54 + i * 10, -57 + (i % 2) * 2, 7, 3.4, '#cf8f3f');
    ctx.fillStyle = '#2f2f35'; ctx.fillRect(-2, -58, 26, 3);
    for (let i = 0; i < 4; i++) { rr(ctx, 30 + i * 13, -66, 10, 13, 2); ctx.fillStyle = '#f2dca0'; ctx.fill(); ctx.fillStyle = '#c8414b'; ctx.fillRect(30 + i * 13, -68, 10, 3); }
  } else if (id === 'mandeln') {
    ctx.save(); ctx.translate(-40, -58);
    ell(ctx, 0, 0, 26, 10, '#7a3d22'); ell(ctx, 0, -2, 22, 7, '#d4824a'); for (let i = 0; i < 14; i++) circ(ctx, -14 + (i * 7) % 28, -3 + (i % 3) * 2, 2.3, '#8d4f22');
    ctx.strokeStyle = '#888'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(12, -20); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(12 + i * 15, -56); ctx.scale(0.5, 0.5); drawFood(ctx, 'mandeln', 1, 0); ctx.restore(); }
  } else if (id === 'baecker') {
    for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(-72 + i * 24, -96 + (i % 2) * 4); ctx.scale(0.55 + (i % 3) * 0.08, 0.55 + (i % 3) * 0.08); drawFood(ctx, 'lebkuchenherz', 1, 0); ctx.restore(); }
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-50 + i * 30, -54); rr(ctx, -12, -6, 24, 10, 5); ctx.fillStyle = '#e6c58a'; ctx.fill(); ink(ctx, 0.8); ctx.fillStyle = '#fffaf2'; rr(ctx, -11, -7, 22, 5, 3); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(55, -56); ctx.scale(0.6, 0.6); drawFood(ctx, 'stollen', 1, 0); ctx.restore();
  } else if (id === 'souvenir') {
    const items = ['nussknacker', 'kerze', 'schneekugel', 'dommini', 'spieluhr', 'rentier', 'herzanhaenger', 'nussknacker', 'kerze'];
    for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(-104 + i * 26, -58); ctx.scale(0.62, 0.62); drawSouvenir(ctx, items[i], 0); ctx.restore(); }
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(-90 + i * 36, -100); starPath(ctx, 0, 0, 6, 2.6); ctx.fillStyle = i % 2 ? '#f2cf86' : '#f6efe0'; ctx.fill(); ctx.restore(); ctx.strokeStyle = '#ccc'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-90 + i * 36, -112); ctx.lineTo(-90 + i * 36, -106); ctx.stroke(); }
  } else if (id === 'kleider') {
    const hats = ['nordic', 'goldbobble', 'reindeerhat', 'fluffmuffs'];
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#6b4b34'; ctx.fillRect(-70 + i * 26 - 1, -60, 2, 10); ctx.save(); ctx.translate(-70 + i * 26, -66); ctx.scale(0.62, 0.62); drawIcon(ctx, { k: 'wear', id: hats[i] }, 0, 0, 32, 0); ctx.restore(); }
    for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(46 + i * 26, -58); ctx.scale(0.6, 0.6); drawIcon(ctx, { k: 'wear', id: i ? 'goldmittens' : 'redmittens' }, 0, 0, 32, 0); ctx.restore(); }
    const sc = [['#b8323d', '#3f7a55'], ['#2c4470', '#f5ebdc'], ['#e2b04a', '#b8323d'], ['#7a4a6e', '#f5ebdc'], ['#476F5D', '#f5ebdc']];
    for (let i = 0; i < 5; i++) { const x = -72 + i * 36; ctx.fillStyle = sc[i][0]; rr(ctx, x - 4, -114, 8, 34 + (i % 2) * 6, 2); ctx.fill(); ctx.fillStyle = sc[i][1]; for (let k = 0; k < 4; k++) ctx.fillRect(x - 4, -108 + k * 8, 8, 2.5); for (let k = 0; k < 4; k++) ctx.fillRect(x - 3.5 + k * 2.2, -80 + (i % 2) * 6, 1, 4); }
  } else if (id === 'shoot') {
    ctx.fillStyle = '#d9d2c4'; ell(ctx, 60, -56, 14, 5, '#7b5236'); for (let i = 0; i < 7; i++) circ(ctx, 52 + (i % 4) * 5, -60 - Math.floor(i / 4) * 4, 3, '#fbfbff');
  } else if (id === 'memory') {
    const cols = [['#b8424a', P.gold], ['#476F5D', '#f5ebdc'], ['#3f5f93', '#d8dde6']];
    for (let i = 0; i < 6; i++) { const [a, b] = cols[i % 3]; const x = -70 + i * 26, h = 14 + (i % 2) * 6; ctx.fillStyle = a; rr(ctx, x - 9, -46 - h, 18, h, 1.5); ctx.fill(); ink(ctx, 0.7); ctx.fillStyle = b; ctx.fillRect(x - 1.5, -46 - h, 3, h); ctx.fillRect(x - 9, -46 - h / 2 - 1.5, 18, 3); }
  }
}
function drawStall(st, layer) {
  const wide = !!st.wide, W = wide ? 132 : 98, booth = st.booth;
  const lights = [];
  const s = sprite(W * 2 + 40, 300, W + 20, 260, 2, (ctx) => {
    seed = st.x + st.y;
    if (layer === 'back') {
      const g = ctx.createLinearGradient(0, -122, 0, -44);
      if (st.id === 'shoot') { g.addColorStop(0, '#1d2a44'); g.addColorStop(1, '#2d4063'); }
      else { g.addColorStop(0, '#6a432a'); g.addColorStop(1, '#c78a4e'); }
      ctx.fillStyle = g; ctx.fillRect(-W + 8, -128, W * 2 - 16, 86);
      if (st.id === 'shoot') {
        for (let i = 0; i < 26; i++) { starPath(ctx, -W + 14 + rnd() * (W * 2 - 28), -124 + rnd() * 70, 2.4, 1); ctx.fillStyle = 'rgba(242,207,134,0.8)'; ctx.fill(); }
        for (const y of [-98, -72]) { ctx.fillStyle = '#8a5f3f'; ctx.fillRect(-W + 10, y, W * 2 - 20, 4); }
        for (let i = 0; i < 6; i++) { circ(ctx, -60 + i * 24, -104, 6, i % 2 ? '#f4f1ea' : '#c8414b'); circ(ctx, -60 + i * 24, -104, 2.4, '#f4f1ea'); }
      } else {
        ctx.strokeStyle = 'rgba(60,30,15,0.4)'; for (let x = -W + 20; x < W - 10; x += 14) { ctx.beginPath(); ctx.moveTo(x, -128); ctx.lineTo(x, -44); ctx.stroke(); }
        for (const y of [-104, -78]) { ctx.fillStyle = '#7a5032'; ctx.fillRect(-W + 12, y, W * 2 - 24, 3.5); for (let x = -W + 18; x < W - 18; x += 9) { ctx.fillStyle = ['#c8414b', '#e8c35a', '#476F5D', '#f4e9d4', '#8a5a3c'][Math.floor(rnd() * 5)]; rr(ctx, x, y - 8 - rnd() * 4, 6, 8 + rnd() * 4, 1.5); ctx.fill(); } }
      }
      for (let x = -W + 16; x < W - 10; x += 16) circ(ctx, x, -122 + Math.sin(x) * 2, 1.6, '#fff1c4');
      return;
    }
    // ---- front layer
    // posts
    for (const sx of [-1, 1]) { planks(ctx, sx * W - (sx > 0 ? 10 : 0), -132, 10, 132, '#6e4d35', false); }
    planks(ctx, -W + 6, -46, W * 2 - 12, 46, '#8f6646');
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-W + 6, -46, W * 2 - 12, 5);
    ctx.fillStyle = '#c29468'; ctx.fillRect(-W - 2, -52, W * 2 + 4, 7); ctx.fillStyle = '#9c714c'; ctx.fillRect(-W - 2, -45.5, W * 2 + 4, 2);
    ctx.fillStyle = '#eef0f6'; for (let x = -W; x < W; x += 6) circ(ctx, x, -2, 3 + Math.sin(x * 0.4) * 1.5, '#e9ecf4');
    stallGoods(ctx, st.id, 0);
    // decorative front panel
    if (!booth && st.id !== 'souvenir') { ctx.fillStyle = 'rgba(244,233,212,0.9)'; rr(ctx, -34, -36, 68, 22, 3); ctx.fill(); ctx.strokeStyle = '#6b4b34'; ctx.lineWidth = 1.2; ctx.stroke(); starPath(ctx, -22, -25, 5, 2.2); ctx.fillStyle = '#c8414b'; ctx.fill(); starPath(ctx, 22, -25, 5, 2.2); ctx.fill(); heartPath(ctx, 0, -23, 6); ctx.fillStyle = '#476F5D'; ctx.fill(); }
    if (st.id === 'shoot') {
      // striped awning
      planks(ctx, -W - 4, -146, W * 2 + 8, 18, '#6e4d35', false);
      for (let i = 0; i < 12; i++) { const x0 = -W - 6 + i * ((W * 2 + 12) / 12), w = (W * 2 + 12) / 12; ctx.fillStyle = i % 2 ? '#f4ead8' : '#b8424a'; ctx.beginPath(); ctx.moveTo(x0, -132); ctx.lineTo(x0 + w, -132); ctx.lineTo(x0 + w, -120); ctx.quadraticCurveTo(x0 + w / 2, -110, x0, -120); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = 'rgba(40,20,20,0.4)'; ctx.lineWidth = 0.8; ctx.strokeRect(-W - 6, -132, W * 2 + 12, 0.1);
      signBoard(ctx, st.sign, 0, -166, 150, 34, { bg: '#26384E', border: P.gold, ink: '#f2cf86' });
      for (const sx of [-1, 1]) { starPath(ctx, sx * 92, -168, 12, 5); ctx.fillStyle = '#f2cf86'; ctx.fill(); ink(ctx); }
      ctx.fillStyle = '#eef1f7'; rr(ctx, -W - 6, -150, W * 2 + 12, 5, 2.5); ctx.fill();
      bulbRow(lights, ctx, -W - 2, -128, W + 2, -128, 14);
      return;
    }
    // fascia + gable + roof
    const roof = st.roof || P.red, roofD = shade(roof, -0.28);
    const A = [-W - 12, -128], B = [0, -206], C = [W + 12, -128], dy = -26;
    ctx.fillStyle = roofD;
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(B[0], B[1] + dy); ctx.lineTo(A[0] + 4, A[1] + dy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(C[0], C[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(B[0], B[1] + dy); ctx.lineTo(C[0] - 4, C[1] + dy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,10,10,0.25)'; ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) { const o = (dy * k) / 4; ctx.beginPath(); ctx.moveTo(A[0] + 1, A[1] + o); ctx.lineTo(B[0], B[1] + o); ctx.lineTo(C[0] - 1, C[1] + o); ctx.stroke(); }
    // snow on roof top
    ctx.fillStyle = '#f1f3f8';
    ctx.beginPath(); ctx.moveTo(A[0] + 2, A[1] + dy + 4); ctx.lineTo(B[0], B[1] + dy - 2); ctx.lineTo(C[0] - 2, C[1] + dy + 4);
    for (let x = C[0] - 2; x > A[0] + 2; x -= 10) { const yy = x > 0 ? C[1] + dy + 4 + (B[1] - C[1]) * (1 - x / (C[0])) : A[1] + dy + 4 + (B[1] - A[1]) * (1 - x / A[0]); ctx.quadraticCurveTo(x - 5, yy + 11, x - 10, yy + 7); }
    ctx.closePath(); ctx.fill();
    // gable face
    ctx.save(); ctx.beginPath(); ctx.moveTo(A[0] + 8, A[1]); ctx.lineTo(B[0], B[1] + 8); ctx.lineTo(C[0] - 8, C[1]); ctx.closePath(); ctx.clip();
    planks(ctx, -W - 10, -206, W * 2 + 20, 80, '#8a6142'); ctx.restore();
    wreath(ctx, 0, -164, 11);
    // trims
    ctx.lineCap = 'round'; ctx.strokeStyle = shade(roof, -0.12); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.stroke();
    ctx.strokeStyle = '#f1f3f8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(A[0] + 2, A[1] - 4); ctx.lineTo(B[0], B[1] - 4); ctx.lineTo(C[0] - 2, C[1] - 4); ctx.stroke();
    // fascia & sign
    planks(ctx, -W - 4, -134, W * 2 + 8, 18, '#6e4d35', false);
    garland(ctx, -W - 2, W + 2, -118, 7);
    bulbRow(lights, ctx, A[0] + 6, A[1] - 2, B[0], B[1] + 4, 13); bulbRow(lights, ctx, B[0], B[1] + 4, C[0] - 6, C[1] - 2, 13);
    signBoard(ctx, st.sign, 0, -132, wide ? 170 : Math.min(150, 40 + st.sign.length * 8.5), 30);
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * (W - 4), -108); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -2); ctx.stroke(); rr(ctx, -4, -2, 8, 11, 2); ctx.fillStyle = '#ffe2a1'; ctx.fill(); ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); lights.push([st.x + sx * (W - 4), st.y - 102, 'lantern']); }
  });
  s.lights = lights.map(([x, y, k]) => (k ? [x, y, k] : [st.x + x, st.y + y]));
  return s;
}

// ------------------------------------------------------------ Tree
function drawTreeSprite(bulbs) {
  return sprite(320, 460, 160, 420, 2, (ctx) => {
    seed = 5;
    const fence = (front) => { for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, x = Math.cos(a) * 112, y = Math.sin(a) * 34; if ((y > 0) !== front) continue; ctx.fillStyle = '#7a5539'; ctx.fillRect(x - 2.5, y - 20, 5, 22); ctx.fillStyle = '#eef1f7'; ctx.fillRect(x - 3, y - 22, 6, 3); } ctx.strokeStyle = '#8f6646'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(0, -12, 112, 34, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -4, 112, 34, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke(); };
    ell(ctx, 0, 0, 120, 38, 'rgba(240,243,250,0.9)');
    fence(false);
    ctx.fillStyle = '#5a3b26'; ctx.fillRect(-10, -50, 20, 46);
    const tiers = 7;
    for (let i = 0; i < tiers; i++) {
      const u = i / tiers, yb = -28 - u * 300, w = 118 * (1 - u * 0.86), yt = yb - 92 + u * 30;
      ctx.beginPath(); ctx.moveTo(0, yt); ctx.quadraticCurveTo(-w * 0.55, yb - 30, -w, yb);
      const n = Math.max(3, Math.round(w / 13));
      for (let k = 0; k < n; k++) { const x0 = -w + (2 * w * k) / n, x1 = -w + (2 * w * (k + 1)) / n; ctx.quadraticCurveTo((x0 + x1) / 2, yb + 9, x1, yb); }
      ctx.quadraticCurveTo(w * 0.55, yb - 30, 0, yt); ctx.closePath();
      const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#5e8f6e'); g.addColorStop(0.45, '#3f6b54'); g.addColorStop(1, '#22392f');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(14,30,22,0.6)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(10,25,18,0.35)'; ctx.lineWidth = 1;
      for (let k = 0; k < w * 1.4; k++) { const x = (rnd() * 2 - 1) * w, y = yb - rnd() * (yb - yt); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (x < 0 ? -3 : 3), y + 4); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#f0f3f8';
      for (let k = 0; k < n; k++) { const x = -w + (2 * w * (k + 0.5)) / n; if (rnd() < 0.7) ell(ctx, x, yb + 3, w / n * 0.55, 2.8, '#eef2f8'); }
      // ornaments
      for (let k = 0; k < n * 0.9; k++) {
        const x = (rnd() * 1.6 - 0.8) * w, y = yb - 6 - rnd() * 26;
        const c = ['#c8414b', '#e7b94f', '#e7b94f', '#f6efe0', '#4d6c9c'][Math.floor(rnd() * 5)];
        const r = 3.4 + rnd() * 2.2; circ(ctx, x, y, r, c); ink(ctx, 0.6, 0.45); circ(ctx, x - r * 0.35, y - r * 0.35, r * 0.35, 'rgba(255,255,255,0.65)');
      }
      for (let k = 0; k < n * 1.2; k++) bulbs.push([(rnd() * 1.7 - 0.85) * w, yb - 4 - rnd() * 30]);
      // golden bead garland
      ctx.strokeStyle = 'rgba(234,201,133,0.9)'; ctx.lineWidth = 1.6; ctx.setLineDash([2, 2]);
      ctx.beginPath(); ctx.moveTo(-w * 0.8, yb - 24); ctx.quadraticCurveTo(0, yb - 4, w * 0.8, yb - 30); ctx.stroke(); ctx.setLineDash([]);
    }
    // bows
    for (let i = 0; i < 8; i++) { const x = (rnd() * 2 - 1) * 60 * (1 - i / 10), y = -60 - i * 34; ctx.fillStyle = '#b8323d'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y - 4); ctx.lineTo(x - 6, y + 4); ctx.closePath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y - 4); ctx.lineTo(x + 6, y + 4); ctx.closePath(); ctx.fill(); }
    // star
    starPath(ctx, 0, -372, 20, 8.5); const sg = ctx.createRadialGradient(-4, -376, 2, 0, -372, 22); sg.addColorStop(0, '#fff7d6'); sg.addColorStop(1, '#e7b94f'); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#a8792a'; ctx.lineWidth = 1.2; ctx.stroke();
    // presents
    const gifts = [[-48, 16, '#b8424a', P.gold], [-24, 22, '#476F5D', '#f5ebdc'], [30, 20, '#3f5f93', '#d8dde6'], [55, 12, '#e8c35a', '#b8424a'], [-70, 8, '#f5ebdc', '#476F5D']];
    for (const [x, y, a, b] of gifts) { const w = 18 + (x % 7), h = 14 + (y % 5); ctx.fillStyle = a; rr(ctx, x - w / 2, y - h, w, h, 1.5); ctx.fill(); ink(ctx, 0.7); ctx.fillStyle = b; ctx.fillRect(x - 1.5, y - h, 3, h); ctx.fillRect(x - w / 2, y - h / 2 - 1.5, w, 3); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + w / 4, y - h, w / 4, h); }
    fence(true);
  });
}

// ------------------------------------------------------------ Small props
const PROPS = {};
function makeProps() {
  PROPS.bench = sprite(90, 60, 45, 46, 2.5, (ctx) => {
    seed = 3; ell(ctx, 0, 0, 38, 6, 'rgba(14,20,40,0.28)');
    ctx.fillStyle = '#3a2d26'; for (const x of [-30, 26]) { ctx.fillRect(x, -16, 4, 16); }
    planks(ctx, -36, -38, 72, 13, '#8f6646', false);
    ctx.fillStyle = '#eef1f7'; rr(ctx, -36, -41, 72, 4, 2); ctx.fill();
    planks(ctx, -38, -20, 76, 7, '#a57a55', false); ctx.fillStyle = '#eef1f7'; rr(ctx, -38, -22, 76, 3, 1.5); ctx.fill();
    ctx.fillStyle = '#3a2d26'; ctx.fillRect(-34, -26, 3, 8); ctx.fillRect(31, -26, 3, 8);
  });
  PROPS.table = sprite(70, 110, 35, 98, 2.5, (ctx) => {
    ell(ctx, 0, 0, 22, 6, 'rgba(14,20,40,0.3)');
    rr(ctx, -13, -46, 26, 46, 8); const g = ctx.createLinearGradient(-13, 0, 13, 0); g.addColorStop(0, '#a57a55'); g.addColorStop(1, '#6b4b34'); ctx.fillStyle = g; ctx.fill(); ink(ctx);
    for (const y of [-38, -10]) { ctx.fillStyle = '#3a3a40'; ctx.fillRect(-13.5, y, 27, 3); }
    ell(ctx, 0, -48, 26, 8, '#8f6646'); ink(ctx); ell(ctx, 0, -50, 25, 7, '#a77b56');
    ell(ctx, -4, -52, 18, 4, 'rgba(240,243,250,0.85)');
    rr(ctx, 4, -66, 8, 13, 2); ctx.fillStyle = '#ffe2a1'; ctx.fill(); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1; ctx.stroke(); circ(ctx, 8, -60, 2, '#ffb84d');
  });
  PROPS.lamp = sprite(50, 190, 25, 182, 2.5, (ctx) => lampDraw(ctx, false));
  PROPS.lampDeco = sprite(70, 190, 35, 182, 2.5, (ctx) => lampDraw(ctx, true));
  PROPS.snowman = sprite(70, 100, 35, 92, 2.5, (ctx) => {
    ell(ctx, 0, 0, 24, 7, 'rgba(14,20,40,0.28)');
    for (const [y, r] of [[-16, 20], [-46, 14], [-68, 10]]) { circ(ctx, 0, y, r, '#f4f6fb'); ctx.strokeStyle = 'rgba(80,100,140,0.35)'; ctx.lineWidth = 1.2; ctx.stroke(); circ(ctx, -r * 0.3, y - r * 0.3, r * 0.4, 'rgba(255,255,255,0.8)'); }
    for (const y of [-52, -44, -36]) circ(ctx, 0, y, 1.7, '#2a2024');
    circ(ctx, -3.5, -70, 1.5, '#2a2024'); circ(ctx, 3.5, -70, 1.5, '#2a2024');
    ctx.fillStyle = '#e8873a'; ctx.beginPath(); ctx.moveTo(0, -67); ctx.lineTo(12, -64); ctx.lineTo(0, -63); ctx.fill();
    ctx.fillStyle = '#c8414b'; rr(ctx, -12, -59, 24, 5, 2.5); ctx.fill(); ctx.fillRect(5, -57, 5, 13);
    ctx.fillStyle = '#26232b'; ctx.fillRect(-9, -80, 18, 3); ctx.fillRect(-6, -92, 12, 12); ctx.fillStyle = '#c8414b'; ctx.fillRect(-6, -84, 12, 2.5);
    ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(12, -46); ctx.lineTo(26, -56); ctx.moveTo(-12, -46); ctx.lineTo(-25, -40); ctx.stroke();
  });
  PROPS.fir = sprite(80, 130, 40, 120, 2, (ctx) => {
    seed = 21; ell(ctx, 0, 0, 22, 6, 'rgba(14,20,40,0.3)');
    ctx.fillStyle = '#4a3220'; ctx.fillRect(-4, -14, 8, 14);
    for (let i = 0; i < 4; i++) {
      const yb = -10 - i * 24, w = 30 - i * 6.5, yt = yb - 40;
      ctx.beginPath(); ctx.moveTo(0, yt); ctx.lineTo(-w, yb); ctx.quadraticCurveTo(0, yb + 7, w, yb); ctx.closePath();
      const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#4f7d63'); g.addColorStop(1, '#203a2f'); ctx.fillStyle = g; ctx.fill(); ink(ctx, 0.8, 0.4);
      ctx.fillStyle = '#eef2f8'; ctx.beginPath(); ctx.moveTo(-w + 3, yb - 2); ctx.quadraticCurveTo(-w * 0.4, yb - 9, -2, yb - 5); ctx.quadraticCurveTo(-w * 0.3, yb + 1, -w + 3, yb - 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-4, yt + 10); ctx.lineTo(0, yt); ctx.lineTo(4, yt + 10); ctx.quadraticCurveTo(0, yt + 6, -4, yt + 10); ctx.fill();
    }
  });
  PROPS.crate = sprite(50, 50, 25, 40, 2.5, (ctx) => {
    ell(ctx, 0, 0, 18, 5, 'rgba(14,20,40,0.3)');
    planks(ctx, -16, -24, 32, 24, '#9c714c', false); ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 1.5; ctx.strokeRect(-16, -24, 32, 24); ctx.beginPath(); ctx.moveTo(-16, -24); ctx.lineTo(16, 0); ctx.stroke();
    for (let i = 0; i < 8; i++) circ(ctx, -12 + i * 3.4, -26 + Math.sin(i) * 2, 3.4, i % 2 ? '#3e6a51' : '#2d4f3d');
    circ(ctx, -4, -28, 3, '#c8414b'); circ(ctx, 4, -27, 3, '#c8414b'); ell(ctx, 0, -31, 12, 3, '#eef1f7');
  });
  PROPS.koelschsign = sprite(110, 120, 55, 112, 2.5, (ctx) => {
    ell(ctx, 0, 0, 10, 3, 'rgba(14,20,40,0.3)'); ctx.fillStyle = '#5a3b26'; ctx.fillRect(-3, -70, 6, 70);
    rr(ctx, -48, -104, 96, 38, 5); ctx.fillStyle = '#2f4c86'; ctx.fill(); ctx.strokeStyle = '#EAC985'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fbf3e6'; ctx.font = `700 13px ${SIGN_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Kölsch-Ecke', 6, -91);
    ctx.font = '600 7px Nunito, sans-serif'; ctx.fillStyle = '#EAC985'; ctx.fillText('Köbes · 0,2 l Stange', 6, -77);
    ctx.save(); ctx.translate(-38, -86); ctx.scale(0.5, 0.5); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-6, -15, 12, 28); ctx.fillStyle = '#e9b43c'; ctx.fillRect(-6, -8, 12, 21); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-6, -12, 12, 4); ctx.restore();
    ctx.fillStyle = '#eef1f7'; rr(ctx, -48, -107, 96, 4, 2); ctx.fill();
  });
  PROPS.snowsign = sprite(110, 90, 55, 82, 2.5, (ctx) => {
    ell(ctx, 0, 0, 10, 3, 'rgba(14,20,40,0.3)'); ctx.fillStyle = '#5a3b26'; ctx.fillRect(-3, -50, 6, 50);
    rr(ctx, -46, -74, 92, 28, 4); ctx.fillStyle = '#a57a55'; ctx.fill(); ink(ctx);
    ctx.fillStyle = '#f6efe0'; ctx.font = `700 13px ${SIGN_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Schneemann-Wiese', 0, -59);
    ctx.fillStyle = '#eef1f7'; rr(ctx, -46, -77, 92, 4, 2); ctx.fill();
  });
  PROPS.sign = sprite(130, 120, 65, 110, 2.5, (ctx) => {
    ell(ctx, 0, 0, 10, 3, 'rgba(14,20,40,0.3)'); ctx.fillStyle = '#5a3b26'; ctx.fillRect(-3, -96, 6, 96);
    const arrow = (y, dir, txt) => { ctx.save(); ctx.translate(0, y); ctx.beginPath(); ctx.moveTo(-dir * 6, -8); ctx.lineTo(dir * 44, -8); ctx.lineTo(dir * 54, 0); ctx.lineTo(dir * 44, 8); ctx.lineTo(-dir * 6, 8); ctx.closePath(); ctx.fillStyle = '#a57a55'; ctx.fill(); ink(ctx); ctx.fillStyle = '#f6efe0'; ctx.font = `700 10px ${SIGN_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, dir * 22, 1); ctx.fillStyle = '#eef1f7'; ctx.fillRect(-dir * 6, -10, dir * 50, 2); ctx.restore(); };
    arrow(-84, -1, 'Dom'); arrow(-62, 1, 'Karussell'); arrow(-40, -1, 'Spiele'); arrow(-18, 1, 'Souvenirs');
  });
}
function lampDraw(ctx, deco) {
  ell(ctx, 0, 0, 10, 3, 'rgba(14,20,40,0.3)');
  ctx.fillStyle = '#26232b'; ctx.fillRect(-2.5, -150, 5, 150); ctx.fillRect(-6, -8, 12, 8); ctx.fillRect(-4, -100, 8, 3);
  ctx.beginPath(); ctx.moveTo(-10, -152); ctx.lineTo(10, -152); ctx.lineTo(7, -176); ctx.lineTo(-7, -176); ctx.closePath(); ctx.fillStyle = '#ffe6ad'; ctx.fill(); ctx.strokeStyle = '#26232b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -152); ctx.lineTo(0, -176); ctx.stroke();
  ctx.fillStyle = '#26232b'; ctx.beginPath(); ctx.moveTo(-11, -176); ctx.lineTo(0, -186); ctx.lineTo(11, -176); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eef1f7'; ctx.beginPath(); ctx.moveTo(-10, -177); ctx.lineTo(0, -186); ctx.lineTo(6, -181); ctx.fill();
  if (deco) { wreath(ctx, 0, -120, 9); for (const sx of [-1, 1]) { ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(sx * 18, -146, sx * 22, -134); ctx.stroke(); } }
}

// ------------------------------------------------------------ Carousel
const CAR = {};
function makeCarousel() {
  const R = 126;
  CAR.base = sprite(300, 120, 150, 70, 2, (ctx) => {
    ell(ctx, 0, 30, 140, 30, 'rgba(14,20,40,0.32)');
    ctx.fillStyle = '#7c2f37'; ctx.beginPath(); ctx.ellipse(0, 6, R, 44, 0, 0, Math.PI); ctx.lineTo(-R, -8); ctx.ellipse(0, -8, R, 44, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); for (let i = -R; i < R; i += 18) { ctx.fillStyle = 'rgba(234,201,133,0.8)'; ctx.fillRect(i, 0, 2, 40); } ctx.restore();
    ell(ctx, 0, -8, R, 44, '#b98e66'); ctx.strokeStyle = P.gold; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(80,50,30,0.35)'; ctx.lineWidth = 1; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(Math.cos(a) * R, -8 + Math.sin(a) * 44); ctx.stroke(); }
    ell(ctx, 0, -8, R * 0.55, 24, 'rgba(255,240,210,0.12)');
  });
  CAR.column = sprite(60, 200, 30, 190, 2, (ctx) => {
    rr(ctx, -16, -170, 32, 160, 6); const g = ctx.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#f4dc98'); g.addColorStop(0.5, '#c79b4f'); g.addColorStop(1, '#8c6a2c'); ctx.fillStyle = g; ctx.fill();
    for (let y = -160; y < -20; y += 26) { rr(ctx, -11, y, 22, 18, 3); ctx.fillStyle = '#9fb3cf'; ctx.fill(); ctx.strokeStyle = '#7d5d24'; ctx.lineWidth = 1.2; ctx.stroke(); ell(ctx, -4, y + 5, 3, 5, 'rgba(255,255,255,0.6)'); }
  });
  CAR.canopy = sprite(320, 140, 160, 100, 2, (ctx) => {
    const rim = -158 + 160 - 40; // local
    const cy = 0, top = -92;
    for (let i = 0; i < 16; i++) {
      const a0 = Math.PI + (i / 16) * Math.PI, a1 = Math.PI + ((i + 1) / 16) * Math.PI;
      ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(Math.cos(a0) * 140, cy + Math.sin(a0) * 10); ctx.lineTo(Math.cos(a1) * 140, cy + Math.sin(a1) * 10); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#f4e9d4' : '#b8424a'; ctx.fill();
    }
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * Math.PI, a1 = ((i + 1) / 16) * Math.PI;
      ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(Math.cos(a0) * 140, cy + Math.sin(a0) * 34); ctx.lineTo(Math.cos(a1) * 140, cy + Math.sin(a1) * 34); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#e9dcc4' : '#a33a43'; ctx.fill();
    }
    ctx.globalAlpha = 0.25; const sh = ctx.createLinearGradient(-140, 0, 140, 0); sh.addColorStop(0, '#fff'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, '#000'); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(-140, 0); ctx.ellipse(0, 0, 140, 34, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#f1f3f8'; ctx.beginPath(); ctx.moveTo(0, top - 2); ctx.lineTo(-40, top + 24); ctx.quadraticCurveTo(0, top + 34, 40, top + 24); ctx.closePath(); ctx.fill();
    // valance
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI, x = Math.cos(a) * 140, y = Math.sin(a) * 34;
      ctx.beginPath(); ctx.arc(x, y + 2, 9, 0, Math.PI); ctx.fillStyle = i % 2 ? P.gold : '#b8424a'; ctx.fill(); ctx.strokeStyle = 'rgba(60,20,20,0.4)'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    ctx.strokeStyle = P.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 140, 34, 0, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = '#7d5d24'; ctx.fillRect(-1.5, top - 26, 3, 26);
    ctx.fillStyle = '#b8424a'; ctx.beginPath(); ctx.moveTo(1.5, top - 26); ctx.lineTo(22, top - 20); ctx.lineTo(1.5, top - 14); ctx.fill();
    circ(ctx, 0, top - 28, 3, P.gold);
    ctx.font = `700 15px ${SIGN_FONT}`; ctx.fillStyle = '#7c2f37'; ctx.textAlign = 'center'; ctx.fillText('Karussell', 0, -24);
  });
}

// ------------------------------------------------------------ Red choir stage
const STG = {};
function makeStage() {
  const W = 118;
  STG.back = sprite(W * 2 + 40, 250, W + 20, 230, 2, (ctx) => {
    ctx.fillStyle = '#5a2228'; ctx.fillRect(-W + 6, -190, W * 2 - 12, 140);
    for (let i = 0; i < 12; i++) {
      const x0 = -W + 6 + i * ((W * 2 - 12) / 12), w = (W * 2 - 12) / 12;
      const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#8e2a33'); g.addColorStop(0.5, '#c23a45'); g.addColorStop(1, '#7a2129');
      ctx.fillStyle = g; ctx.fillRect(x0, -186, w, 136);
    }
    ctx.fillStyle = '#a7303a'; ctx.beginPath(); ctx.moveTo(-W, -196); ctx.lineTo(W, -196);
    for (let i = 6; i > 0; i--) { const x = -W + (i / 6) * W * 2; ctx.quadraticCurveTo(x - W / 6, -166, x - W / 3, -182); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#EAC985'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = -W + (i / 6) * W * 2; ctx.moveTo(x, -182); ctx.quadraticCurveTo(x + W / 6, -166, x + W / 3, -182); } ctx.stroke();
    for (const sx of [-1, 1]) { ctx.fillStyle = '#6b4b34'; ctx.fillRect(sx * W - (sx > 0 ? 10 : 0), -206, 10, 166); ctx.fillStyle = '#eef1f7'; ctx.fillRect(sx * W - (sx > 0 ? 10 : 0), -210, 10, 4); }
    rr(ctx, -W - 8, -214, W * 2 + 16, 16, 4); ctx.fillStyle = '#7c2f37'; ctx.fill(); ctx.fillStyle = '#eef1f7'; rr(ctx, -W - 8, -217, W * 2 + 16, 5, 2.5); ctx.fill();
    garland(ctx, -W - 4, W + 4, -199, 6);
    starPath(ctx, 0, -226, 16, 7); ctx.fillStyle = '#f2cf86'; ctx.fill(); ctx.strokeStyle = '#a8792a'; ctx.lineWidth = 1.2; ctx.stroke();
    signBoard(ctx, 'Weihnachtssingen', 0, -150, 150, 26, { bg: '#f4e9d4', border: '#EAC985' });
    ctx.fillStyle = '#a57a55'; ctx.beginPath(); ctx.moveTo(-W, -40); ctx.lineTo(W, -40); ctx.lineTo(W - 8, -62); ctx.lineTo(-W + 8, -62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,20,0.35)'; ctx.lineWidth = 1; for (let k = 1; k < 4; k++) { const y = -40 - k * 5.5; ctx.beginPath(); ctx.moveTo(-W + 2 * k, y); ctx.lineTo(W - 2 * k, y); ctx.stroke(); }
  });
  STG.front = sprite(W * 2 + 40, 70, W + 20, 50, 2, (ctx) => {
    ell(ctx, 0, 6, W + 12, 10, 'rgba(14,20,40,0.3)');
    ctx.fillStyle = '#8e2a33'; ctx.fillRect(-W, -40, W * 2, 40);
    for (let i = 0; i < 16; i++) { const x0 = -W + i * (W * 2 / 16), w = W * 2 / 16; ctx.fillStyle = i % 2 ? '#b8323d' : '#a32b35'; ctx.beginPath(); ctx.moveTo(x0, -40); ctx.lineTo(x0 + w, -40); ctx.lineTo(x0 + w, -4); ctx.quadraticCurveTo(x0 + w / 2, 2, x0, -4); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#EAC985'; ctx.fillRect(-W, -41, W * 2, 3); for (let i = 0; i < 16; i++) circ(ctx, -W + (i + 0.5) * (W * 2 / 16), -36, 2, '#EAC985');
    for (let x = -W; x < W; x += 6) circ(ctx, x, 0, 2.6 + Math.sin(x * 0.4), '#e9ecf4');
    for (let i = 0; i < 2; i++) { ctx.fillStyle = i ? '#9c714c' : '#b98e66'; ctx.fillRect(-26, -14 + i * 8, 52, 8); ctx.fillStyle = '#eef1f7'; ctx.fillRect(-26, -14 + i * 8, 52, 2); }
  });
}
// ------------------------------------------------------------ Ground
function makeGround() {
  const T = 192, S = 2, c = makeCanvas(T * S, T * S), ctx = c.getContext('2d');
  ctx.scale(S, S); seed = 77;
  ctx.fillStyle = '#222838'; ctx.fillRect(0, 0, T, T);
  const rowH = 12;
  for (let r = 0; r < T / rowH; r++) {
    let x = (r % 2) * -8;
    while (x < T) {
      const w = 13 + rnd() * 7, y = r * rowH;
      const tone = 64 + rnd() * 20, blue = tone + 16;
      const col = `rgb(${tone | 0},${(tone + 6) | 0},${blue | 0})`;
      for (const ox of [0, T]) {
        rr(ctx, x + 1 - ox + (x < 0 ? T : 0), y + 1, w - 2, rowH - 2, 4); ctx.fillStyle = col; ctx.fill();
      }
      const xx = x < 0 ? x + T : x;
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; rr(ctx, xx + 2, y + 2, w - 5, 3, 1.5); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; rr(ctx, xx + 2, y + rowH - 4, w - 4, 2, 1); ctx.fill();
      if (rnd() < 0.45) { ctx.fillStyle = `rgba(236,240,248,${0.45 + rnd() * 0.35})`; ell(ctx, xx + w * rnd(), y + rowH - 1, 3 + rnd() * 6, 1.6 + rnd()); ctx.fill(); }
      if (rnd() < 0.12) { ctx.fillStyle = 'rgba(240,243,250,0.55)'; rr(ctx, xx + 1, y + 1, w - 2, rowH - 2, 4); ctx.fill(); }
      x += w;
    }
  }
  return c;
}
function makeDecor() {
  // soft snow banks and paths baked at half resolution
  const S = 0.5, ox = -200, oy = 440, W = 2800, H = 1700;
  const c = makeCanvas(W * S, H * S), ctx = c.getContext('2d');
  ctx.scale(S, S); ctx.translate(-ox, -oy); seed = 99;
  const blob = (x, y, rx, ry, a = 0.95) => { const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); g.addColorStop(0, `rgba(240,243,250,${a})`); g.addColorStop(0.7, `rgba(232,236,246,${a * 0.75})`); g.addColorStop(1, 'rgba(232,236,246,0)'); ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  for (let x = -200; x < 2600; x += 60) { blob(x, 1900 + rnd() * 30, 120, 50); blob(x, 1960, 160, 70); }
  for (let y = 500; y < 2000; y += 60) { blob(-10 + rnd() * 20, y, 110, 60); blob(2410 + rnd() * 20, y, 110, 60); }
  for (let x = 0; x < 2400; x += 70) blob(x, 515 + rnd() * 8, 70, 14, 0.8);
  [...D.STALLS, ...D.BOOTHS].forEach((s) => { blob(s.x - 90, s.y - 2, 40, 12, 0.8); blob(s.x + 90, s.y - 2, 40, 12, 0.8); });
  D.FIRS.forEach((f) => blob(f.x, f.y, 34 * f.s, 12, 0.85));
  blob(D.TREE.x, D.TREE.y + 6, 150, 46, 0.6);
  // soft snow patches scattered over the square, kept lighter on the main paths
  for (let i = 0; i < 260; i++) {
    const x = 60 + rnd() * 2280, y = 540 + rnd() * 1300;
    const onPath = Math.abs(x - 1200) < 90 || (y > 1180 && y < 1300);
    blob(x, y, 30 + rnd() * 70, 10 + rnd() * 22, onPath ? 0.22 : 0.35 + rnd() * 0.3);
  }
  // little drifts against benches, lamps, tables, crates and snowmen
  D.BENCHES.forEach((b) => { blob(b.x - 30, b.y, 26, 9, 0.85); blob(b.x + 32, b.y + 2, 22, 8, 0.8); });
  D.LAMPS.forEach((l) => blob(l.x, l.y + 2, 22, 8, 0.85));
  D.TABLES.forEach((t) => blob(t.x, t.y + 4, 26, 9, 0.8));
  D.CRATES.forEach((c) => blob(c.x, c.y + 2, 26, 8, 0.85));
  D.SNOWMEN.forEach((m) => blob(m.x, m.y + 2, 46, 14, 0.9));
  blob(D.CAROUSEL.x, D.CAROUSEL.y + 52, 150, 22, 0.55);
  // snowy edge along the cathedral steps
  for (let x = 700; x < 1700; x += 40) blob(x, 528 + rnd() * 10, 50, 12, 0.7);
  // worn warm path toward the cathedral
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#d8c7a8'; ctx.beginPath(); ctx.moveTo(1120, 1860); ctx.lineTo(1280, 1860); ctx.lineTo(1260, 520); ctx.lineTo(1140, 520); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  return { c, ox, oy, W, H };
}

// ------------------------------------------------------------ Scene
export class Scene {
  constructor() { this.ready = false; this.footprints = []; this.particles = []; this.snow = []; this.stars = []; }
  async build(progress) {
    const steps = [
      () => { this.groundTile = makeGround(); },
      () => { this.decor = makeDecor(); },
      () => { this.cathedral = sprite(980, 1010, 490, 960, 1.5, drawCathedral); },
      () => { this.townL = sprite(740, 330, 0, 300, 1, (c) => drawTown(c, 740, false)); this.townR = sprite(740, 330, 0, 300, 1, (c) => drawTown(c, 740, true)); },
      () => { this.stalls = [...D.STALLS.map((s) => ({ ...s })), ...D.BOOTHS.map((b) => ({ ...b, booth: true, roof: b.id === 'memory' ? '#476F5D' : '#A7454D' }))]; for (const s of this.stalls) { s.back = drawStall(s, 'back'); } },
      () => { for (const s of this.stalls) s.front = drawStall(s, 'front'); },
      () => { this.treeBulbs = []; this.tree = drawTreeSprite(this.treeBulbs); },
      () => { makeProps(); makeCarousel(); makeStage(); this.buildStatic(); },
    ];
    for (let i = 0; i < steps.length; i++) { steps[i](); progress && progress((i + 1) / steps.length); await new Promise((r) => setTimeout(r, 0)); }
    for (let i = 0; i < 70; i++) this.stars.push({ x: Math.random(), y: Math.random() * 0.5, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6 });
    for (let i = 0; i < 170; i++) this.snow.push({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 6 });
    this.ready = true;
  }
  buildStatic() {
    const o = [];
    const cath = { x: 1200, y: 497 };
    o.push({ y: 480, draw: (ctx) => { drawSprite(ctx, this.townL, -40, 498); drawSprite(ctx, this.townR, 1690, 498); } });
    o.push({ y: cath.y, draw: (ctx) => drawSprite(ctx, this.cathedral, cath.x, cath.y) });
    for (const s of this.stalls) o.push({ y: s.y - 12, stall: s, draw: (ctx, t, sc) => { drawSprite(ctx, s.back, s.x, s.y); const vi = s.booth ? (s.id === 'shoot' ? 4 : 7) : s.vendor; drawVendor(ctx, vi, s.x + (s.booth ? -50 : 0), s.y - 42, t, sc.talking === s.id); drawSprite(ctx, s.front, s.x, s.y); } });
    o.push({ y: D.TREE.y, draw: (ctx) => { const k = this.treeShakeAt ? (performance.now() - this.treeShakeAt) / 1100 : 1; if (k >= 1) return drawSprite(ctx, this.tree, D.TREE.x, D.TREE.y); ctx.save(); ctx.translate(D.TREE.x, D.TREE.y); ctx.rotate(Math.sin(k * 34) * 0.035 * (1 - k)); drawSprite(ctx, this.tree, 0, 0); ctx.restore(); } });
    D.BENCHES.forEach((b) => o.push({ y: b.y - 6, draw: (ctx) => drawSprite(ctx, PROPS.bench, b.x, b.y) }));
    D.TABLES.forEach((b) => o.push({ y: b.y, draw: (ctx) => drawSprite(ctx, PROPS.table, b.x, b.y) }));
    D.LAMPS.forEach((l) => o.push({ y: l.y, draw: (ctx) => drawSprite(ctx, l.deco ? PROPS.lampDeco : PROPS.lamp, l.x, l.y) }));
    D.SNOWMEN.forEach((s) => o.push({ y: s.y, draw: (ctx) => drawSprite(ctx, PROPS.snowman, s.x, s.y) }));
    D.FIRS.forEach((f) => o.push({ y: f.y, draw: (ctx) => { const sp = PROPS.fir; ctx.drawImage(sp.c, f.x - sp.ax * f.s, f.y - sp.ay * f.s, sp.w * f.s, sp.h * f.s); } }));
    D.CRATES.forEach((c) => o.push({ y: c.y, draw: (ctx) => drawSprite(ctx, PROPS.crate, c.x, c.y) }));
    o.push({ y: D.SIGNPOST.y, draw: (ctx) => drawSprite(ctx, PROPS.sign, D.SIGNPOST.x, D.SIGNPOST.y) });
    o.push({ y: D.CAROUSEL.y + 46, carousel: true, draw: (ctx, t, sc) => this.drawCarousel(ctx, t, sc) });
    o.push({ y: D.STAGE.y, draw: (ctx, t, sc) => this.drawStage(ctx, t, sc) });
    o.push({ y: D.KOELSCH.sign.y, draw: (ctx) => drawSprite(ctx, PROPS.koelschsign, D.KOELSCH.sign.x, D.KOELSCH.sign.y) });
    o.push({ y: D.SNOW_SITE.y - 70, draw: (ctx) => drawSprite(ctx, PROPS.snowsign, D.SNOW_SITE.x + 125, D.SNOW_SITE.y - 70) });
    this.staticObjs = o;
    // light strings from the tree top
    const top = { x: D.TREE.x, y: D.TREE.y - 360 };
    const ends = [...D.STALLS.filter((s) => !s.souvenir).map((s) => ({ x: s.x, y: s.y - 200 })), { x: 800, y: 300 }, { x: 1600, y: 300 }, { x: D.CAROUSEL.x, y: D.CAROUSEL.y - 245 }];
    this.strings = ends.map((e) => {
      const L = Math.hypot(e.x - top.x, e.y - top.y), n = Math.round(L / 30), sag = L * 0.12, pts = [];
      for (let i = 1; i < n; i++) { const u = i / n; pts.push([top.x + (e.x - top.x) * u, top.y + (e.y - top.y) * u + Math.sin(u * Math.PI) * sag]); }
      return { a: top, b: e, sag, pts };
    });
    // static light sources (glows)
    const L = [];
    for (const s of this.stalls) { L.push([s.x, s.y - 70, 150, 0.55]); for (const b of s.front.lights) L.push([b[0], b[1], b[2] ? 40 : 18, b[2] ? 0.6 : 0.35, 1]); }
    D.LAMPS.forEach((l) => L.push([l.x, l.y - 164, 140, 0.6], [l.x, l.y - 8, 70, 0.25]));
    D.TABLES.forEach((t) => L.push([t.x + 8, t.y - 60, 55, 0.5]));
    for (let x = 860; x <= 1540; x += 85) L.push([x, 470, 170, 0.32]);
    L.push([D.TREE.x, D.TREE.y - 160, 330, 0.35, 0, 'tree'], [D.TREE.x, D.TREE.y - 372, 110, 0.9, 0, 'tree']);
    L.push([D.CAROUSEL.x, D.CAROUSEL.y - 80, 220, 0.42]);
    this.lights = L;
  }
  drawStage(ctx, t, sc) {
    const S = D.STAGE, singing = !!sc.choir;
    drawSprite(ctx, STG.back, S.x, S.y);
    const back = [0, 1, 2, 3].map((i) => [S.x - 58 + i * 39, S.y - 54]), front = [0, 1, 2, 3, 4].map((i) => [S.x - 78 + i * 39, S.y - 44]);
    let k = 0;
    for (const [x, y] of [...back, ...front]) {
      drawChar(ctx, CHOIR_LOOKS[k % CHOIR_LOOKS.length], { x, y, t: t + k * 0.7, seed: k * 3, dir: 0, anim: singing ? 'sing' : 'idle', s: 0.92, noShadow: true, coat: { c: '#b8323d', d: '#86262f', n: 'long' }, eq: { held: singing ? { k: 'souv', id: 'songbook' } : null } });
      k++;
    }
    drawSprite(ctx, STG.front, S.x, S.y);
  }
  drawCarousel(ctx, t, sc) {
    const C = D.CAROUSEL, ang = sc.carouselAngle || 0;
    drawSprite(ctx, CAR.base, C.x, C.y);
    const horses = [];
    const cols = ['#f6efe0', '#c99a6b', '#f6efe0', '#8b5e3c', '#f6efe0', '#d8b58a', '#efe2c8', '#a77445'];
    for (let i = 0; i < C.seats; i++) {
      const a = ang + (i / C.seats) * Math.PI * 2;
      horses.push({ i, a, x: C.x + Math.cos(a) * C.r, y: C.y - 8 + Math.sin(a) * C.r * 0.36, bob: Math.sin(t * 2.2 + i * 1.3) * 5, front: Math.sin(a) > 0 });
    }
    const drawH = (h) => {
      const dir = Math.cos(h.a + Math.PI / 2) >= 0 ? 1 : -1;
      ctx.strokeStyle = '#d9b35e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(h.x, h.y - 150 + 10 + (h.front ? 22 : -2)); ctx.lineTo(h.x, h.y); ctx.stroke();
      drawHorse(ctx, h.x, h.y + h.bob, cols[h.i], t, dir);
      const rider = sc.riders && sc.riders[h.i];
      if (rider) rider(h.x, h.y + h.bob - 14, dir);
    };
    horses.filter((h) => !h.front).sort((a, b) => a.y - b.y).forEach(drawH);
    drawSprite(ctx, CAR.column, C.x, C.y - 4);
    horses.filter((h) => h.front).sort((a, b) => a.y - b.y).forEach(drawH);
    drawSprite(ctx, CAR.canopy, C.x, C.y - 150);
    this._carBulbs = [];
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI; this._carBulbs.push([C.x + Math.cos(a) * 140, C.y - 150 + Math.sin(a) * 34 + 8]); }
  }
  // world -> pattern fill
  drawGround(ctx, vx0, vy0, vx1, vy1) {
    if (!this.groundPat) { this.groundPat = ctx.createPattern(this.groundTile, 'repeat'); }
    this.groundPat.setTransform(new DOMMatrix().scale(0.25, 0.25));
    ctx.fillStyle = this.groundPat;
    const y0 = Math.max(vy0, 470);
    ctx.fillRect(vx0, y0, vx1 - vx0, vy1 - y0);
    const d = this.decor; ctx.drawImage(d.c, d.ox, d.oy, d.W, d.H);
  }
  drawSky(ctx, w, h, camY, t) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0d1626'); g.addColorStop(0.55, '#1c2b42'); g.addColorStop(1, '#2f4260');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (const s of this.stars) { ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.8 + s.p)); circ(ctx, s.x * w, s.y * h, s.r, '#fff7e4'); }
    ctx.globalAlpha = 1;
    const mx = w * 0.82, my = h * 0.13 - camY * 0.02;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 70); mg.addColorStop(0, 'rgba(255,248,225,0.35)'); mg.addColorStop(1, 'rgba(255,248,225,0)'); ctx.fillStyle = mg; ctx.fillRect(mx - 80, my - 80, 160, 160);
    circ(ctx, mx, my, 15, '#fbf3dc'); circ(ctx, mx - 5, my - 3, 3, 'rgba(210,200,170,0.5)'); circ(ctx, mx + 4, my + 5, 2, 'rgba(210,200,170,0.5)');
  }
  drawSnowfall(ctx, w, h, t, dt, camDX, reduced, heavy) {
    while (heavy && this.snow.length < 460) this.snow.push({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 6 });
    const n = reduced ? 60 : heavy ? this.snow.length : 170;
    this.heavyK = (this.heavyK || 0) + ((heavy ? 1 : 0) - (this.heavyK || 0)) * Math.min(1, dt * 0.8);
    const hk = this.heavyK;
    if (hk > 0.01) { ctx.fillStyle = `rgba(225,232,245,${0.12 * hk})`; ctx.fillRect(0, 0, w, h); }
    ctx.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      const s = this.snow[i], sp = (0.025 + s.z * 0.06) * (1 + hk * 1.4);
      s.y += sp * dt; s.x += (Math.sin(t * 0.7 + s.p) * 0.006 - camDX * (0.3 + s.z) / w * 0.6) * dt * 2 + (0.002 + hk * 0.06) * dt;
      if (s.y > 1.02) { s.y = -0.02; s.x = Math.random(); }
      s.x = ((s.x % 1) + 1) % 1;
      ctx.globalAlpha = 0.45 + s.z * 0.5; circ(ctx, s.x * w, s.y * h, 0.8 + s.z * 2.4, '#fff');
    }
    ctx.globalAlpha = 1;
  }
  drawStrings(ctx, t, glowList) {
    ctx.strokeStyle = 'rgba(20,18,24,0.32)'; ctx.lineWidth = 0.6;
    for (const s of this.strings) {
      ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.quadraticCurveTo((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2 + s.sag * 2, s.b.x, s.b.y); ctx.stroke();
    }
    for (const s of this.strings) for (let i = 0; i < s.pts.length; i++) glowList.push([s.pts[i][0], s.pts[i][1], 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7 + s.b.x)]);
  }
}
export { drawSprite };

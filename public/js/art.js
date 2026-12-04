// DOMNACHT — hand-built canvas art: palette, characters, angel, pet, item icons.
export const P = {
  night: '#26384E', red: '#A7454D', green: '#476F5D', gold: '#EAC985', snow: '#F5EBDC', wood: '#956F50',
  woodD: '#6b4b34', woodL: '#b98e66', ink: '#2a2230', redD: '#7c2f37', greenD: '#2f4c40', goldD: '#c79b4f',
  stone: '#474c5a', stoneD: '#2e323d', stoneL: '#666b79', cream: '#fbf3e6',
};
export const HAIR_COLORS = ['#2b1d16', '#5a3825', '#8d5b34', '#c98d4b', '#ecc77f', '#b4482f', '#d8d1c6', '#463758'];
export const SKINS = ['#fde4d1', '#f7cfaf', '#e7b38b', '#c98c61', '#9b6544', '#6c452f'];
export const COATS = [
  { c: '#b24a52', d: '#86343c', n: 'puffy' }, { c: '#c79d6e', d: '#9b754e', n: 'duffle' },
  { c: '#3d5270', d: '#2a3a53', n: 'long' }, { c: '#4b7562', d: '#335446', n: 'cape' },
  { c: '#dcab5d', d: '#b2853e', n: 'parka' }, { c: '#f1e6d3', d: '#cfc1a8', n: 'nordic' },
];
export const SCARVES = [
  { a: '#c8414b', b: '#f5ebdc', p: 'stripe' }, { a: '#476F5D', b: '#c8414b', p: 'plaid' },
  { a: '#e2b04a', b: '#f0cf7d', p: 'solid' }, { a: '#4d6c9c', b: '#f5ebdc', p: 'dots' },
  { a: '#e597a5', b: '#fbe1e6', p: 'solid' }, { a: '#faf6ef', b: '#e5dccf', p: 'fluffy' },
  { a: '#A7454D', b: '#476F5D', p: 'stripe' }, { a: '#8a5a3c', b: '#b98b62', p: 'knit' },
];
export const HATS = ['none', 'beanie', 'bobble', 'earmuffs', 'zipfel', 'trapper', 'beret'];
export const WEAR_SCARVES = { xmasscarf: { a: '#b8323d', b: '#3f7a55', p: 'xmas' }, flakescarf: { a: '#2c4470', b: '#f5ebdc', p: 'flakes' } };
export const WEAR_MITS = { redmittens: '#c8414b', goldmittens: '#e2b04a' };
export const HAIRS = ['bob', 'long', 'buns', 'curly', 'short', 'braids'];
export const FACES = ['dot', 'happy', 'sparkle', 'gentle', 'freckle'];

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
}
export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function ell(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function ink(ctx, w = 1.1, a = 0.55) { ctx.lineWidth = w; ctx.strokeStyle = `rgba(42,34,48,${a})`; ctx.stroke(); }
export function heartPath(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * 0.3, x - s * 0.5, y - s * 1.05, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.5, y - s * 1.05, x + s * 1.1, y - s * 0.3, x, y + s * 0.35); ctx.closePath();
}
export function starPath(ctx, x, y, R, r, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, rad = i % 2 ? r : R; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  ctx.closePath();
}
// Pointed (equilateral) Gothic arch, base centre (x,y), width w, total height h
export function archPath(ctx, x, y, w, h) {
  const sy = y - h + 0.866 * w;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, sy);
  ctx.arc(x + w / 2, sy, w, Math.PI, (Math.PI * 4) / 3); ctx.arc(x - w / 2, sy, w, -Math.PI / 3, 0);
  ctx.lineTo(x + w / 2, y); ctx.closePath();
}
export function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
// Sprite: offscreen canvas drawn in world units around an anchor
export function sprite(w, h, ax, ay, scale, fn) {
  const c = makeCanvas(w * scale, h * scale), ctx = c.getContext('2d');
  ctx.scale(scale, scale); ctx.translate(ax, ay); fn(ctx);
  return { c, w, h, ax, ay };
}
export function drawSprite(ctx, s, x, y) { ctx.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h); }
let _glow;
export function glowSprite() {
  if (_glow) return _glow;
  _glow = makeCanvas(128, 128);
  const g = _glow.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,226,160,1)'); gr.addColorStop(0.25, 'rgba(255,205,130,0.55)'); gr.addColorStop(0.6, 'rgba(240,170,90,0.14)'); gr.addColorStop(1, 'rgba(240,170,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return _glow;
}

// ------------------------------------------------------------ Characters
// Feet at (0,0). ~58 units tall: head r=13 centred at y=-45.
const HY = -46, HR = 14.6;
function scarfFill(ctx, sc, x, y, w, h, vertical) {
  ctx.save(); ctx.clip();
  ctx.fillStyle = sc.a; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = sc.b;
  if (sc.p === 'stripe') { for (let i = 0; i < 12; i++) vertical ? ctx.fillRect(x, y + i * 5, w, 2.2) : ctx.fillRect(x + i * 5, y, 2.2, h); }
  else if (sc.p === 'plaid') { ctx.globalAlpha = 0.55; for (let i = 0; i < 12; i++) { ctx.fillRect(x + i * 5, y, 1.6, h); ctx.fillRect(x, y + i * 5, w, 1.6); } }
  else if (sc.p === 'dots') { for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) circ(ctx, x + 2 + i * 4.5 + (j % 2) * 2, y + 1.5 + j * 4, 0.9, sc.b); }
  else if (sc.p === 'knit') { ctx.strokeStyle = sc.b; ctx.lineWidth = 0.8; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(x + i * 3.5, y); ctx.lineTo(x + i * 3.5 + 1.7, y + h); ctx.stroke(); } }
  else if (sc.p === 'fluffy') { for (let i = 0; i < 14; i++) circ(ctx, x + i * 3.4, y + (i % 2) * 2 + 1.5, 1.6, sc.b); }
  else if (sc.p === 'xmas') { const cols = [sc.a, sc.b, '#e2b04a']; for (let i = 0; i < 16; i++) { ctx.fillStyle = cols[i % 3]; vertical ? ctx.fillRect(x, y + i * 3, w, 3) : ctx.fillRect(x + i * 3, y, 3, h); } }
  else if (sc.p === 'flakes') { ctx.strokeStyle = sc.b; ctx.lineWidth = 0.5; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const cx = x + 2.5 + i * 5 + (j % 2) * 2.5, cy = y + 2 + j * 4.5; for (let a = 0; a < 3; a++) { ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 1.4, cy + Math.sin(a) * 1.4); ctx.lineTo(cx - Math.cos(a) * 1.4, cy - Math.sin(a) * 1.4); ctx.stroke(); } } }
  ctx.restore();
}

function drawHairBack(ctx, L, hc, back, side, by) {
  const s = L.hair;
  ctx.fillStyle = hc;
  if (s === 1) { // long
    ctx.beginPath(); ctx.moveTo(-HR - 1, HY + by); ctx.quadraticCurveTo(-HR - 3, -24 + by, -10, -21 + by); ctx.lineTo(10, -21 + by); ctx.quadraticCurveTo(HR + 3, -24 + by, HR + 1, HY + by); ctx.closePath(); ctx.fill(); ink(ctx, 1, 0.35);
  } else if (s === 5 && !side) { // braids
    for (const sx of [-1, 1]) { for (let i = 0; i < 4; i++) { ell(ctx, sx * (HR - 1), HY + 8 + i * 4.6 + by, 3.4, 3, hc); ink(ctx, 0.8, 0.35); } circ(ctx, sx * (HR - 1), HY + 26 + by, 1.8, '#c8414b'); }
  } else if (s === 2 && back) { // buns from behind
    for (const sx of [-1, 1]) { circ(ctx, sx * 9, HY - 10 + by, 6, hc); ink(ctx, 1, 0.35); }
  }
}
function drawHairFront(ctx, L, hc, dir, by, hatOn) {
  const s = L.hair, back = dir === 3, side = dir === 1 || dir === 2;
  const hy = HY + by;
  ctx.fillStyle = hc;
  if (back) {
    ctx.beginPath(); ctx.arc(0, hy, HR + 1.2, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(HR, hy + 8); ctx.quadraticCurveTo(0, hy + 13, -HR, hy + 8); ctx.closePath(); ctx.fill(); ink(ctx, 1, 0.35);
    if (s === 3) for (let i = 0; i < 7; i++) circ(ctx, -11 + i * 3.6, hy + 9 + (i % 2), 3, hc);
    if (s === 1) { ctx.fillRect(-HR, hy, HR * 2, 14); }
    if (s === 5) for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) ell(ctx, sx * 7, hy + 12 + i * 4.6, 3.4, 3, hc);
    if (s === 2 && !hatOn) for (const sx of [-1, 1]) { circ(ctx, sx * 9, hy - 10, 6, hc); ink(ctx, 1, 0.35); }
    return;
  }
  const off = side ? -1 : 0;
  if (side) {
    // profile: hair hugs the top and back of the head instead of sliding off behind it
    const R = HR + 1.3, low = s === 0 || s === 3 ? 0.55 : 0.62;
    ctx.beginPath(); ctx.arc(0, hy, R, Math.PI * low, Math.PI * 1.9);
    ctx.quadraticCurveTo(HR - 0.5, hy - 6.5, HR - 2.5, hy - 3);
    ctx.quadraticCurveTo(3, hy - 6.5, -2.5, hy - 2.5);
    ctx.quadraticCurveTo(-5.5, hy + 3, -HR * 0.5, hy + HR * 0.86);
    ctx.closePath(); ctx.fill(); ink(ctx, 1, 0.38);
  } else {
    ctx.beginPath(); ctx.arc(0, hy - 1, HR + 1.4, Math.PI * 0.98, Math.PI * 2.02);
    if (s === 0) { ctx.lineTo(HR + 1, hy + 8); ctx.lineTo(HR - 2, hy + 8); ctx.lineTo(HR - 3, hy - 2); ctx.lineTo(-HR + 3, hy - 2); ctx.lineTo(-HR + 2, hy + 8); ctx.lineTo(-HR - 1, hy + 8); }
    ctx.closePath(); ctx.fill(); ink(ctx, 1, 0.38);
  }
  // bangs
  if (!side) {
    ctx.beginPath();
    if (s === 4) { for (let i = 0; i < 5; i++) { const x = -10 + i * 5; ctx.moveTo(x - 3, hy - 4); ctx.lineTo(x, hy - 1 - (i % 2) * 2); ctx.lineTo(x + 3, hy - 4); } ctx.lineTo(10, hy - 10); ctx.lineTo(-10, hy - 10); }
    else { ctx.moveTo(-HR + 1, hy - 1); ctx.quadraticCurveTo(-6, hy + 1.5, -2, hy - 3); ctx.quadraticCurveTo(3, hy + 2, 8, hy - 2); ctx.quadraticCurveTo(11, hy + 0, HR - 0.5, hy - 1); ctx.lineTo(HR - 1, hy - 8); ctx.lineTo(-HR + 1, hy - 8); }
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(2, hy - 10); ctx.quadraticCurveTo(10, hy - 9, 11, hy - 2); ctx.quadraticCurveTo(6, hy - 4, 1, hy - 4); ctx.closePath(); ctx.fill();
  }
  if (s === 3) { for (let i = 0; i < 9; i++) { const a = side ? Math.PI * (0.7 + i / 8 * 1.05) : Math.PI * (1 + i / 8); circ(ctx, off + Math.cos(a) * (HR + 0.5), hy - 1 + Math.sin(a) * (HR + 0.5), 3.4, hc); } if (!side) { circ(ctx, -HR, hy + 4, 3.4, hc); circ(ctx, HR, hy + 4, 3.4, hc); } }
  if (s === 1 && !side) { ctx.fillRect(-HR - 1, hy - 2, 3.5, 16); ctx.fillRect(HR - 2.5, hy - 2, 3.5, 16); }
  if (s === 1 && side) { ctx.beginPath(); ctx.moveTo(off - HR, hy); ctx.lineTo(off - HR + 1, hy + 18); ctx.lineTo(off - 2, hy + 14); ctx.lineTo(off, hy); ctx.fill(); }
  if (s === 2 && !hatOn) {
    const buns = side ? [[-7.5, hy - 11.5, 5.4]] : [[-9, hy - 10, 6], [9, hy - 10, 6]];
    for (const [bx, byy, br] of buns) { circ(ctx, bx, byy, br, hc); ink(ctx, 1, 0.35); circ(ctx, bx - 1.5, byy - 2, 1.5, shade(hc, 0.25)); }
  }
  // shine
  ctx.strokeStyle = shade(hc, 0.35); ctx.globalAlpha = 0.55; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(off, hy - 1, HR - 2.5, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke(); ctx.globalAlpha = 1;
}
function drawFace(ctx, L, dir, by, o) {
  if (dir === 3) return;
  const side = dir === 1 || dir === 2, hy = HY + by;
  const blush = o.anim === 'spicy' ? 0.95 : 0.42 + (o.blush || 0) * 0.45;
  const eyeY = hy + 2.5;
  const xs = side ? [6] : [-5.3, 5.3];
  const happy = o.anim === 'happy' || o.anim === 'hug' || o.anim === 'smile' || o.anim === 'laugh' || o.anim === 'eat' || o.anim === 'drink';
  const blink = !happy && (Math.sin(o.t * 1.3 + (o.seed || 0)) > 0.985);
  ctx.fillStyle = '#2a2024'; ctx.strokeStyle = '#2a2024'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (const x of xs) {
    if (o.anim === 'spicy') { ctx.beginPath(); ctx.moveTo(x - 1.8, eyeY - 1.4); ctx.lineTo(x + (x < 0 || side ? 1.2 : -1.2), eyeY); ctx.lineTo(x - 1.8, eyeY + 1.4); if (x > 0 && !side) { ctx.moveTo(x + 1.8, eyeY - 1.4); ctx.lineTo(x - 1.2, eyeY); ctx.lineTo(x + 1.8, eyeY + 1.4); } ctx.stroke(); }
    else if (happy || L.face === 1) { ctx.beginPath(); ctx.arc(x, eyeY + 0.8, 1.9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else if (blink || L.face === 3) { ctx.beginPath(); ctx.arc(x, eyeY - 0.6, 1.9, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    else if (L.face === 2) { ell(ctx, x, eyeY, 2.3, 2.8, '#2a2024'); circ(ctx, x + 0.8, eyeY - 1, 0.95, '#fff'); circ(ctx, x - 0.7, eyeY + 1, 0.5, '#fff'); }
    else { ell(ctx, x, eyeY, 1.95, 2.45, '#2a2024'); circ(ctx, x + 0.6, eyeY - 0.8, 0.7, '#fff'); }
  }
  // cheeks
  ctx.fillStyle = `rgba(234,110,112,${blush})`;
  for (const x of side ? [8] : [-8.4, 8.4]) ell(ctx, x, hy + 6.6, 2.9, 1.9);
  if (L.face === 4) { ctx.fillStyle = 'rgba(150,90,60,0.55)'; for (const x of side ? [6.5, 8.5] : [-8, -6.5, 6.5, 8]) circ(ctx, x, hy + 5, 0.45); }
  // mouth
  const mx = side ? 7.4 : 0, my = hy + 6.6;
  ctx.lineWidth = 1.05;
  if (o.anim === 'eat' || o.anim === 'drink') { ell(ctx, mx, my + 0.3, 1.3, 1.2, '#7a3a3a'); }
  else if (o.anim === 'spicy') { ell(ctx, mx, my + 0.8, 2.2, 2.2, '#7a2a2e'); ell(ctx, mx, my + 1.8, 1.2, 0.8, '#e8687a'); }
  else if (o.anim === 'sing') { ell(ctx, mx, my + 0.6, 1.5, 1.9 + Math.abs(Math.sin(o.t * 5)) * 0.6, '#6e2a30'); }
  else if (L.face === 4) { ctx.beginPath(); ctx.arc(mx - 1, my - 0.3, 1, 0.1, Math.PI - 0.1); ctx.arc(mx + 1, my - 0.3, 1, 0.1, Math.PI - 0.1); ctx.stroke(); }
  else if (L.face === 1 || happy) { ctx.beginPath(); ctx.moveTo(mx - 1.9, my - 0.6); ctx.quadraticCurveTo(mx, my + 2.6, mx + 1.9, my - 0.6); ctx.closePath(); ctx.fillStyle = '#8c3b40'; ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(mx, my - 0.9, 1.5, 0.25, Math.PI - 0.25); ctx.stroke(); }
}
function drawHat(ctx, L, sc, dir, by, extra) {
  const h = extra && extra.hat ? extra.hat : HATS[L.hat];
  const side = dir === 1 || dir === 2, back = dir === 3, hy = HY + by;
  const dome = (col) => { ctx.beginPath(); ctx.moveTo(-HR - 1.4, hy - 3); ctx.bezierCurveTo(-HR - 1, hy - HR - 7, HR + 1, hy - HR - 7, HR + 1.4, hy - 3); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ink(ctx, 1, 0.45); };
  if (h === 'beanie' || h === 'bobble') {
    const col = h === 'beanie' ? sc.a : '#c8414b';
    dome(col);
    if (h === 'bobble') { ctx.save(); ctx.clip(); ctx.fillStyle = '#f5ebdc'; for (let i = 0; i < 3; i++) ctx.fillRect(-20, hy - 8 - i * 5.5, 40, 2.2); ctx.restore(); }
    rr(ctx, -HR - 2, hy - 6, HR * 2 + 4, 6, 3); ctx.fillStyle = shade(col, -0.18); ctx.fill(); ink(ctx, 1, 0.45);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 0.7; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 2.2, hy - 5.5); ctx.lineTo(i * 2.2, hy - 0.8); ctx.stroke(); }
    const px = side ? -2 : 0;
    for (let i = 0; i < 7; i++) circ(ctx, px + Math.cos(i) * 2.4, hy - HR - 6 + Math.sin(i) * 2.4, 2.8, i % 2 ? '#fffaf2' : '#efe6d8');
  } else if (h === 'earmuffs') {
    ctx.beginPath(); ctx.arc(0, hy - 1, HR + 1.5, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = '#7d5a7a'; ctx.lineWidth = 2.6; ctx.stroke();
    const xs = side ? [-1] : back ? [-HR, HR] : [-HR, HR];
    for (const x of xs) { const xx = side ? -1 : x; for (let i = 0; i < 8; i++) circ(ctx, xx + Math.cos(i * 0.8) * 3.2, hy + 1 + Math.sin(i * 0.8) * 3.2, 3, i % 2 ? '#f3b6c2' : '#f8c9d2'); circ(ctx, xx, hy + 1, 3.2, '#fad4dc'); }
  } else if (h === 'zipfel') {
    ctx.beginPath(); ctx.moveTo(-HR - 1.5, hy - 3); ctx.bezierCurveTo(-HR, hy - HR - 10, 4, hy - HR - 12, 10, hy - HR - 16);
    ctx.quadraticCurveTo(20, hy - HR - 14, 22, hy - 10); ctx.quadraticCurveTo(16, hy - HR - 8, HR + 1.5, hy - 3); ctx.closePath();
    ctx.fillStyle = '#b8424a'; ctx.fill(); ink(ctx, 1, 0.45);
    rr(ctx, -HR - 2.5, hy - 6.5, HR * 2 + 5, 6.5, 3.2); ctx.fillStyle = '#f8f2e8'; ctx.fill(); ink(ctx, 0.8, 0.3);
    for (let i = 0; i < 6; i++) circ(ctx, 22 + Math.cos(i) * 2.2, hy - 9 + Math.sin(i) * 2.2, 2.5, '#fffaf2');
  } else if (h === 'trapper') {
    dome('#7a5236');
    for (const sx of side ? [-1] : [-1, 1]) { rr(ctx, sx * (HR - 1) - 4, hy - 2, 8, 13, 4); ctx.fillStyle = '#ecdcc2'; ctx.fill(); ink(ctx, 0.8, 0.35); }
    rr(ctx, -HR - 2.5, hy - 7, HR * 2 + 5, 7, 3.5); ctx.fillStyle = '#f1e3cb'; ctx.fill(); ink(ctx, 0.8, 0.35);
  } else if (h === 'beret') {
    ctx.save(); ctx.translate(side ? -1 : 2, hy - HR + 1); ctx.rotate(-0.12);
    ell(ctx, 0, 0, HR + 3, 6.5, '#7a2f43'); ink(ctx, 1, 0.45); ell(ctx, -2, -1.6, HR - 2, 3.4, shade('#7a2f43', 0.12));
    ctx.fillStyle = '#5a2232'; ctx.fillRect(-1, -9, 2, 4); ctx.restore();
  } else if (h === 'nordic') {
    dome('#f4ede2');
    ctx.save(); ctx.beginPath(); ctx.moveTo(-HR - 1.4, hy - 3); ctx.bezierCurveTo(-HR - 1, hy - HR - 7, HR + 1, hy - HR - 7, HR + 1.4, hy - 3); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#b8323d'; ctx.fillRect(-20, hy - 11, 40, 4); ctx.beginPath(); for (let i = -6; i <= 6; i++) { ctx.lineTo(i * 3, hy - 13 - (i % 2 ? 2.5 : 0)); } ctx.lineTo(20, hy - 11); ctx.lineTo(-20, hy - 11); ctx.fill();
    for (let i = -5; i <= 5; i += 2) { ctx.fillRect(i * 2.6 - 0.8, hy - 17, 1.6, 1.6); }
    ctx.restore();
    rr(ctx, -HR - 2, hy - 6, HR * 2 + 4, 6, 3); ctx.fillStyle = '#b8323d'; ctx.fill(); ink(ctx, 1, 0.45);
    ctx.fillStyle = '#f4ede2'; for (let i = -6; i <= 6; i++) ctx.fillRect(i * 2.3 - 0.6, hy - 4, 1.2, 1.2);
    for (let i = 0; i < 7; i++) circ(ctx, (side ? -2 : 0) + Math.cos(i) * 2.6, hy - HR - 6.5 + Math.sin(i) * 2.6, 2.9, i % 2 ? '#b8323d' : '#f4ede2');
  } else if (h === 'goldbobble') {
    dome('#e2b04a');
    ctx.save(); ctx.beginPath(); ctx.moveTo(-HR - 1.4, hy - 3); ctx.bezierCurveTo(-HR - 1, hy - HR - 7, HR + 1, hy - HR - 7, HR + 1.4, hy - 3); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(150,100,30,0.35)'; ctx.lineWidth = 0.8; for (let i = -7; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(i * 2.2, hy - 3); ctx.lineTo(i * 1.4, hy - HR - 6); ctx.stroke(); }
    ctx.restore();
    rr(ctx, -HR - 2, hy - 6, HR * 2 + 4, 6, 3); ctx.fillStyle = '#c99234'; ctx.fill(); ink(ctx, 1, 0.45);
    for (let i = 0; i < 9; i++) circ(ctx, (side ? -2 : 0) + Math.cos(i * 0.7) * 3.6, hy - HR - 8 + Math.sin(i * 0.7) * 3.6, 3.4, i % 2 ? '#fff6dc' : '#f3e2b0');
  } else if (h === 'reindeerhat') {
    for (const sx of side ? [-1] : [-1, 1]) { ctx.strokeStyle = '#7a5032'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx * 6, hy - HR - 2); ctx.lineTo(sx * 10, hy - HR - 12); ctx.moveTo(sx * 8, hy - HR - 7); ctx.lineTo(sx * 13, hy - HR - 9); ctx.moveTo(sx * 10, hy - HR - 12); ctx.lineTo(sx * 13.5, hy - HR - 15); ctx.stroke(); }
    dome('#9a6a44');
    for (const sx of side ? [-1] : [-1, 1]) { ctx.save(); ctx.translate(sx * (HR - 1), hy - HR + 1); ctx.rotate(sx * 0.6); ell(ctx, 0, 0, 2.6, 4.4, '#9a6a44'); ink(ctx, 0.7, 0.4); ell(ctx, 0, 0.4, 1.3, 2.6, '#e8b8a8'); ctx.restore(); }
    rr(ctx, -HR - 2, hy - 6, HR * 2 + 4, 6, 3); ctx.fillStyle = '#7a5032'; ctx.fill(); ink(ctx, 1, 0.45);
    if (!back) { circ(ctx, side ? 9 : 0, hy - HR + 4, 2.4, '#d63b3b'); circ(ctx, (side ? 9 : 0) - 0.7, hy - HR + 3.3, 0.7, 'rgba(255,255,255,0.7)'); }
  } else if (h === 'fluffmuffs') {
    ctx.beginPath(); ctx.arc(0, hy - 1, HR + 1.8, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = '#e8e3dc'; ctx.lineWidth = 3.4; ctx.stroke();
    for (const x of side ? [-1] : [-HR, HR]) { for (let i = 0; i < 10; i++) circ(ctx, x + Math.cos(i * 0.63) * 3.8, hy + 1 + Math.sin(i * 0.63) * 3.8, 3.3, i % 2 ? '#ffffff' : '#f1ede6'); circ(ctx, x, hy + 1, 3.6, '#fffdf9'); }
  } else if (h === 'heinzelhat') {
    // the Heinzelmännchen's tall red pointy cap with a little bell
    ctx.fillStyle = '#c8323e'; ctx.beginPath(); ctx.moveTo(-HR - 1.5, hy - 2); ctx.quadraticCurveTo(-HR * 0.6, hy - HR - 10, side ? -12 : 4, hy - HR - 24); ctx.quadraticCurveTo(HR * 0.5, hy - HR - 6, HR + 1.5, hy - 2); ctx.closePath(); ctx.fill(); ink(ctx, 1, 0.45);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-HR + 2, hy - 4); ctx.quadraticCurveTo(-HR * 0.4, hy - HR - 8, side ? -10 : 2, hy - HR - 20); ctx.lineTo(-HR * 0.1, hy - HR - 2); ctx.closePath(); ctx.fill();
    rr(ctx, -HR - 2, hy - 6, HR * 2 + 4, 6, 3); ctx.fillStyle = '#8a5a36'; ctx.fill(); ink(ctx, 1, 0.45);
    circ(ctx, side ? -12 : 4, hy - HR - 24, 2.6, '#f2cf6a'); ink(ctx, 0.6, 0.5);
  } else if (h === 'chef') {
    rr(ctx, -HR + 1, hy - 8, HR * 2 - 2, 6, 2); ctx.fillStyle = '#fbfbf7'; ctx.fill(); ink(ctx, 0.8, 0.3);
    for (const [x, y, r] of [[-7, -14, 6.5], [0, -17, 7.5], [7, -14, 6.5]]) { circ(ctx, x, hy + y, r, '#fdfdf9'); ink(ctx, 0.8, 0.25); }
  } else if (h === 'cap') {
    dome('#f6f1e7'); rr(ctx, -HR - 1, hy - 5, HR * 2 + 2, 5, 2); ctx.fillStyle = '#e4dccd'; ctx.fill();
  }
}
// Arm from shoulder: angle 0 = hanging down, PI/2 = outward/forward, PI = straight up.
function arm(ctx, sx, sy, ang, outward, col, mit, len = 11) {
  const hx = sx + Math.sin(ang) * len * outward, hy = sy + Math.cos(ang) * len;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.lineCap = 'round';
  ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 7.4; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 5.6; ctx.stroke();
  circ(ctx, hx, hy, 3.4, mit); ink(ctx, 0.8, 0.4);
  return { x: hx, y: hy };
}

export function drawChar(ctx, L, o) {
  const dir = o.dir || 0, side = dir === 1 || dir === 2, back = dir === 3, flip = dir === 1 ? -1 : 1;
  const t = o.t || 0, anim = o.anim || 'idle';
  const W = (o.eq && o.eq.w) || {};
  const coat = o.coat || COATS[L.coat], sc = o.scarf || WEAR_SCARVES[W.scarf] || SCARVES[L.scarf], skin = SKINS[L.skin], hc = HAIR_COLORS[L.hairColor];
  let lenL = 11, lenR = 11, by = Math.sin(t * 2.3 + (o.seed || 0)) * 0.45, lean = 0, fl = 0, fr = 0, aL = 0.14, aR = 0.14, lift = 0, sx = 1, sy = 1;
  const ph = o.phase || 0;
  if (anim === 'walk' || anim === 'run') {
    const run = anim === 'run';
    by = -Math.abs(Math.sin(ph)) * (run ? 3.6 : 2.4);
    fl = Math.sin(ph) * (run ? 3 : 2.2); fr = -fl;
    const sw = Math.sin(ph);
    if (side) { aL = 0.2 + sw * (run ? 0.6 : 0.35); aR = 0.2 - sw * (run ? 0.6 : 0.35); }
    else { aL = aR = 0.1; lenL = 11 + sw * (run ? 2.2 : 1.3); lenR = 11 - sw * (run ? 2.2 : 1.3); } // forward/back swing seen head-on
    lean = run ? 0.06 : 0.02;
  }
  if (anim === 'sit' || anim === 'sitpose') { lift = 7; aL = 0.35; aR = 0.35; }
  if (anim === 'ride') { lift = 9; aL = 0.9; aR = 0.9; }
  if (anim === 'wave') aR = 2.6 + Math.sin(t * 13) * 0.4;
  if (anim === 'eat' || anim === 'drink') aR = 2.35;
  if (anim === 'hug' || anim === 'hugpose') { aL = 1.75; aR = 1.75; by += Math.sin(t * 6) * 0.6; }
  if (anim === 'cheers' || anim === 'mugup') aR = 2.5;
  if (anim === 'happy' || anim === 'laugh') { by = -Math.abs(Math.sin(t * 9)) * 6; aL = 2.6; aR = 2.6; sy = 1 + Math.sin(t * 18) * 0.03; }
  if (anim === 'peace') aR = 2.6;
  if (anim === 'heart') { aL = 2.85; aR = 2.85; }
  if (anim === 'throw') aR = 1.0 + Math.max(0, Math.sin(t * 7)) * 2.2;
  if (anim === 'hands') { if (side) aR = 1.5; else if (o.reach === 'L') aL = 1.3; else aR = 1.3; }
  if (anim === 'spicy') { by = -Math.abs(Math.sin(t * 11)) * 7; aL = 2.4 + Math.sin(t * 20) * 0.4; aR = 2.4 - Math.sin(t * 20) * 0.4; }
  if (anim === 'sing') { by += Math.sin(t * 2.4 + (o.seed || 0)) * 0.8; aL = 1.2; aR = 1.2; }
  if (anim === 'shake') { aR = 1.9 + Math.sin(t * 22) * 0.3; aL = 1.9 + Math.sin(t * 22) * 0.3; }
  if (anim === 'idle') { aL = 0.14 + Math.sin(t * 2.3) * 0.03; aR = aL; }
  if (anim === 'skate') { by = 0.6; fl = side ? 2.6 : 0; fr = side ? -1.6 : 0; aL = 0.78 + Math.sin(t * 1.3) * 0.1; aR = 0.78 - Math.sin(t * 1.3) * 0.1; lean = (side ? 0.13 : 0.02) + Math.sin(t * 1.3) * 0.035; }
  if (anim === 'spin') { by = 0.4; aL = 2.75; aR = 2.75; fl = 0; fr = 0; }
  if (anim === 'jump2') { aL = 0.3; aR = 0.3; fl = 0; fr = 0; }
  if (anim === 'fall') { lift = 7; aL = 2.2 + Math.sin(t * 15) * 0.35; aR = 2.2 - Math.sin(t * 15) * 0.35; lean = Math.sin(t * 9) * 0.06; }

  ctx.save();
  ctx.translate(o.x || 0, o.y || 0);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  const S = o.s || 1; ctx.scale(S * (side ? flip : 1), S);
  // shadow
  if (!o.noShadow) ell(ctx, 0, 0, 12.5, 4.2, 'rgba(14,20,40,0.32)');
  ctx.translate(0, lift); ctx.rotate(lean); ctx.scale(sx, sy);
  if (o.extra && o.extra.wings) drawWings(ctx, t, by);
  if (o.extra && o.extra.backGlow) {}
  drawHairBack(ctx, L, hc, back, side, by);
  // scarf tail behind when seen from the back
  const sway = Math.sin(t * 2.2 + (o.seed || 0)) * 0.12 + (anim === 'walk' ? Math.sin(ph) * 0.08 : 0) + (anim === 'run' ? 0.35 : 0);
  const tail = () => { ctx.save(); ctx.translate(side ? -4 : 5, -31 + by); ctx.rotate(sway + (side ? 0.35 : 0)); rr(ctx, -3.4, 0, 6.8, 14, 2.6); scarfFill(ctx, sc, -3.4, 0, 6.8, 14, true); rr(ctx, -3.4, 0, 6.8, 14, 2.6); ink(ctx, 0.9, 0.4); ctx.fillStyle = sc.b; for (let i = 0; i < 4; i++) ctx.fillRect(-3 + i * 1.8, 13.5, 1, 2.6); ctx.restore(); };
  if (back || side) tail();
  // far arm (side view)
  const mit = WEAR_MITS[W.mit] || (sc.p === 'fluffy' ? '#e9e0d3' : sc.a);
  if (side) arm(ctx, -2, -29 + by, -aL * 0.8, 1, shade(coat.c, -0.12), shade(mit, -0.1));
  // legs + boots
  const boot = '#4a3528';
  if (anim === 'sit' || anim === 'sitpose' || anim === 'ride' || anim === 'fall') {
    for (const x of side ? [3, 7] : [-4.5, 4.5]) { ell(ctx, x, -4, 3.8, 3, boot); ink(ctx, 0.8, 0.35); }
  } else {
    const legs = side ? [[-2 + fl, fl], [3 + fr, fr]] : [[-4.5, fl], [4.5, fr]];
    for (const [x, f] of legs) {
      const lf = side ? 0 : Math.max(0, f) * 0.8;
      ctx.fillStyle = '#3a3346'; ctx.fillRect(x - 2.4, -11 + by * 0.4, 4.8, 7 - lf);
      ell(ctx, x + (side ? 1.2 : 0), -3 - lf, 4.2, 3.1, boot); ink(ctx, 0.8, 0.35);
      ell(ctx, x + (side ? 1.2 : 0) - 1, -4.2 - lf, 1.6, 0.8, 'rgba(255,255,255,0.18)');
    }
  }
  // seen from behind, arms stay hidden behind the back unless raised (wave, cheer, reach)
  if (back) { if (aL > 1.2) arm(ctx, -9.3, -29 + by, aL, -1, coat.d, mit); if (aR > 1.2) arm(ctx, 9.3, -29 + by, aR, 1, coat.d, mit); }
  // coat body
  const cb = coat.n === 'long' ? -5.5 : -9, wTop = 9.5, wBot = coat.n === 'cape' ? 14.5 : 12;
  ctx.beginPath(); ctx.moveTo(-wTop, -32 + by); ctx.quadraticCurveTo(-wBot - 1.5, -20 + by, -wBot, cb + by);
  ctx.quadraticCurveTo(0, cb + 3 + by, wBot, cb + by); ctx.quadraticCurveTo(wBot + 1.5, -20 + by, wTop, -32 + by); ctx.closePath();
  const g = ctx.createLinearGradient(-wBot, 0, wBot, 0); g.addColorStop(0, shade(coat.c, 0.1)); g.addColorStop(0.7, coat.c); g.addColorStop(1, coat.d);
  ctx.fillStyle = g; ctx.fill(); ink(ctx, 1.1, 0.5);
  ctx.save(); ctx.clip();
  if (coat.n === 'puffy') { ctx.strokeStyle = coat.d; ctx.lineWidth = 0.9; for (const y of [-25, -18, -12]) { ctx.beginPath(); ctx.moveTo(-14, y + by); ctx.quadraticCurveTo(0, y + 2 + by, 14, y + by); ctx.stroke(); } }
  if (coat.n === 'duffle' && !back) { ctx.fillStyle = '#efe2c8'; for (const y of [-25, -19, -13]) { rr(ctx, (side ? 3 : 0) - 2.6, y + by, 5.2, 1.8, 0.9); ctx.fill(); } }
  if (coat.n === 'long' && !back) { ctx.strokeStyle = coat.d; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(side ? 4 : 0, -30 + by); ctx.lineTo(side ? 4 : 0, -5 + by); ctx.stroke(); for (const y of [-24, -18, -12]) circ(ctx, (side ? 4 : 0) + 2, y + by, 0.9, P.gold); }
  if (coat.n === 'parka') { ctx.fillStyle = '#f2e5cf'; for (let i = -6; i <= 6; i++) circ(ctx, i * 2.2, cb + by + 0.5, 2, '#f4e8d4'); }
  if (coat.n === 'nordic') { ctx.fillStyle = '#b8424a'; for (let i = -6; i <= 6; i++) { ctx.fillRect(i * 2.4 - 0.7, -17 + by, 1.4, 1.4); ctx.fillRect(i * 2.4 + 0.5, cb - 3.2 + by, 1.4, 1.4); } ctx.fillRect(-14, -14.5 + by, 28, 0.9); }
  if (coat.n === 'cape' && !back) { circ(ctx, side ? 4 : -3, -27 + by, 1.1, P.gold); circ(ctx, side ? 4 : 3, -27 + by, 1.1, P.gold); }
  ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff'; ell(ctx, -5, -24 + by, 3, 6); ctx.globalAlpha = 1;
  ctx.restore();
  const eq = o.eq || {};
  // brooch / necklace
  if (eq.pin === 'brooch' && !back) drawBrooch(ctx, side ? 3 : -5, -24 + by, 1);
  // near arm(s)
  let hand;
  if (side) hand = arm(ctx, 1, -29 + by, aR, 1, coat.c, mit);
  else if (back) { hand = { x: 9.3, y: -18 + by }; }
  else { arm(ctx, -9.3, -29 + by, aL, -1, coat.c, mit, lenL); hand = arm(ctx, 9.3, -29 + by, aR, 1, coat.c, mit, lenR); }
  if (anim === 'peace' && !back) { ctx.strokeStyle = mit; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hand.x - 1, hand.y - 2); ctx.lineTo(hand.x - 2.6, hand.y - 7); ctx.moveTo(hand.x + 1, hand.y - 2); ctx.lineTo(hand.x + 2.4, hand.y - 7); ctx.stroke(); }
  // scarf wrap
  ctx.beginPath(); ctx.ellipse(0, -32 + by, 11.5, sc.p === 'fluffy' ? 5.6 : 4.8, 0, 0, Math.PI * 2);
  scarfFill(ctx, sc, -12, -38 + by, 24, 12, false);
  ctx.beginPath(); ctx.ellipse(0, -32 + by, 11.5, sc.p === 'fluffy' ? 5.6 : 4.8, 0, 0, Math.PI * 2); ink(ctx, 1, 0.45);
  if (!back && !side) tail();
  if (eq.neck && !back) drawMiniHeart(ctx, side ? 4 : 0, -22 + by, eq.neck === 'herzanhaenger' ? 0.7 : 1);
  // head
  ctx.beginPath(); ctx.arc(0, HY + by, HR, 0, Math.PI * 2);
  const hg = ctx.createRadialGradient(-4, HY - 4 + by, 2, 0, HY + by, HR + 2); hg.addColorStop(0, shade(skin, 0.18)); hg.addColorStop(1, skin);
  ctx.fillStyle = hg; ctx.fill(); ink(ctx, 1.1, 0.45);
  if (side) { circ(ctx, -6, HY + 2 + by, 2.4, shade(skin, -0.06)); }
  drawFace(ctx, L, dir, by, { ...o, anim });
  if (o.extra && o.extra.mustache && !back) { ctx.fillStyle = '#6b4a35'; ell(ctx, (side ? 7 : 0) - 2.2, HY + 5.6 + by, 3, 1.5); ell(ctx, (side ? 7 : 0) + 2.2, HY + 5.6 + by, 3, 1.5); }
  if (o.extra && o.extra.glasses && !back) { ctx.strokeStyle = '#5a4636'; ctx.lineWidth = 0.9; for (const x of side ? [5.5] : [-4.8, 4.8]) { ctx.beginPath(); ctx.arc(x, HY + 2.5 + by, 2.8, 0, Math.PI * 2); ctx.stroke(); } if (!side) { ctx.beginPath(); ctx.moveTo(-2, HY + 2.5 + by); ctx.lineTo(2, HY + 2.5 + by); ctx.stroke(); } }
  const xtra = W.hat ? Object.assign({}, o.extra, { hat: W.hat }) : o.extra;
  const hatOn = (xtra && xtra.hat) || L.hat > 0;
  drawHairFront(ctx, L, hc, dir, by, hatOn);
  if (hatOn) drawHat(ctx, L, sc, dir, by, xtra);
  if (W.fx === 'ribbon') drawRibbon(ctx, by, dir);
  if (o.extra && o.extra.starband) drawStarband(ctx, by, back, t);
  if (eq.crown === 'antlers') drawAntlers(ctx, by);
  if (o.snow) { for (let i = 0; i < 7; i++) circ(ctx, -7 + i * 2.4, HY - HR - (hatOn ? 5 : 0) + by - Math.sin(i) * 1.5, 3.4, '#fbfbff'); circ(ctx, 0, HY - HR - (hatOn ? 8 : 3) + by, 4, '#fff'); }
  // held item
  if (eq.held && !back) {
    const hx = hand.x + (side ? 2 : 1), hy = hand.y - 3;
    ctx.save(); ctx.translate(hx, hy); if (side) ctx.scale(flip, 1);
    drawIcon(ctx, eq.held, 0, 0, 15, t);
    ctx.restore();
  }
  if (o.extra && o.extra.lantern) drawLantern(ctx, -12, -18 + by, t);
  if (o.extra && o.extra.basket && !back) drawBasket(ctx, 11, -18 + by);
  ctx.restore();
  return hand;
}
function drawWings(ctx, t, by) {
  const f = Math.sin(t * 2.6) * 0.12;
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * 6, -30 + by); ctx.rotate(sx * (0.25 + f)); ctx.scale(sx, 1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(10, -14, 24, -12, 26, -4); ctx.bezierCurveTo(22, -2, 22, 2, 20, 4);
    ctx.bezierCurveTo(17, 6, 16, 9, 12, 10); ctx.bezierCurveTo(8, 11, 4, 8, 0, 4); ctx.closePath();
    ctx.fillStyle = '#fffdf8'; ctx.fill(); ink(ctx, 0.9, 0.35);
    ctx.strokeStyle = 'rgba(200,180,140,0.6)'; ctx.lineWidth = 0.7;
    for (const [a, b] of [[8, -4], [14, -2], [19, 1]]) { ctx.beginPath(); ctx.moveTo(4, 3); ctx.quadraticCurveTo(a, b, a + 4, b + 4); ctx.stroke(); }
    ctx.restore();
  }
}
function drawStarband(ctx, by, back, t) {
  ctx.beginPath(); ctx.arc(0, HY + by, HR + 0.6, Math.PI * 1.08, Math.PI * 1.92); ctx.strokeStyle = P.gold; ctx.lineWidth = 1.6; ctx.stroke();
  if (!back) { starPath(ctx, 0, HY - HR - 1 + by, 5.4, 2.4); ctx.fillStyle = '#f6d98e'; ctx.fill(); ctx.strokeStyle = '#c69b45'; ctx.lineWidth = 0.7; ctx.stroke(); circ(ctx, -1, HY - HR - 2 + by, 1, '#fff8e0'); }
}
export function drawBrooch(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sx * 4, -3.5, sx * 5.5, -1); ctx.quadraticCurveTo(sx * 4, 1.5, 0, 1.2); ctx.closePath(); ctx.fillStyle = '#fff9ec'; ctx.fill(); ctx.strokeStyle = '#c69b45'; ctx.lineWidth = 0.6; ctx.stroke(); }
  circ(ctx, 0, 0.3, 1.4, '#f2c96c'); ctx.restore();
}
function drawMiniHeart(ctx, x, y, s) {
  ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 6); ctx.lineTo(x, y - 1); ctx.lineTo(x + 4 * s, y - 6); ctx.stroke();
  heartPath(ctx, x, y + 2.5 * s, 4.2 * s); ctx.fillStyle = '#9a5a35'; ctx.fill(); ctx.strokeStyle = '#fff4e4'; ctx.lineWidth = 0.7; ctx.stroke();
}
function drawAntlers(ctx, by) {
  ctx.strokeStyle = '#8a5d3b'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * 6, HY - HR + 3 + by); ctx.lineTo(sx * 10, HY - HR - 9 + by); ctx.moveTo(sx * 8.5, HY - HR - 4 + by); ctx.lineTo(sx * 14, HY - HR - 6 + by);
    ctx.moveTo(sx * 10, HY - HR - 9 + by); ctx.lineTo(sx * 8, HY - HR - 13 + by); ctx.moveTo(sx * 10, HY - HR - 9 + by); ctx.lineTo(sx * 13.5, HY - HR - 12 + by); ctx.stroke();
    circ(ctx, sx * 14.5, HY - HR - 5.5 + by, 1.6, '#e8c35a');
  }
  ctx.beginPath(); ctx.arc(0, HY + by, HR + 0.5, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#a7454d'; ctx.lineWidth = 1.5; ctx.stroke();
}
function drawLantern(ctx, x, y, t) {
  ctx.strokeStyle = '#6b4b34'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 5); ctx.stroke();
  rr(ctx, x - 3.6, y - 5, 7.2, 9, 1.5); ctx.fillStyle = '#ffe9b0'; ctx.fill(); ctx.strokeStyle = '#a57c3a'; ctx.lineWidth = 1; ctx.stroke();
  circ(ctx, x, y, 1.6 + Math.sin(t * 9) * 0.3, '#ffb84d');
  ctx.fillStyle = '#a57c3a'; ctx.fillRect(x - 4.4, y - 6, 8.8, 1.6); ctx.fillRect(x - 4.4, y + 3.6, 8.8, 1.4);
}
function drawBasket(ctx, x, y) {
  ctx.fillStyle = '#c0392b'; rr(ctx, x - 5, y - 9, 5, 5, 0.8); ctx.fill(); ctx.fillStyle = '#476F5D'; rr(ctx, x - 1, y - 10, 5, 6, 0.8); ctx.fill(); ctx.fillStyle = '#4d6c9c'; rr(ctx, x + 2.5, y - 8, 4, 4, 0.8); ctx.fill();
  ctx.strokeStyle = P.gold; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x - 2.5, y - 9); ctx.lineTo(x - 2.5, y - 4); ctx.moveTo(x + 1.5, y - 10); ctx.lineTo(x + 1.5, y - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 7, y - 4); ctx.lineTo(x + 7, y - 4); ctx.lineTo(x + 5.5, y + 2.5); ctx.lineTo(x - 5.5, y + 2.5); ctx.closePath(); ctx.fillStyle = '#b8874f'; ctx.fill(); ink(ctx, 0.7, 0.45);
  ctx.strokeStyle = '#8a6136'; ctx.lineWidth = 0.6; for (let i = -1; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x - 6, y - 2 + i * 1.8 + 1.5); ctx.lineTo(x + 6, y - 2 + i * 1.8 + 1.5); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x, y - 4, 6.5, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = '#8a6136'; ctx.lineWidth = 1.1; ctx.stroke();
}

function drawRibbon(ctx, by, dir) {
  const back = dir === 3, side = dir === 1 || dir === 2, x = side ? -8 : back ? 0 : -9, y = HY - HR + 2 + by;
  ctx.save(); ctx.translate(x, y); ctx.rotate(side ? 0.2 : -0.35);
  ctx.fillStyle = '#c8323d';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 9, -7, s * 10, 0); ctx.quadraticCurveTo(s * 9, 6, 0, 0); ctx.fill(); ink(ctx, 0.7, 0.45); }
  ctx.beginPath(); ctx.moveTo(-1, 1); ctx.lineTo(-4, 9); ctx.lineTo(-1.5, 8); ctx.moveTo(1, 1); ctx.lineTo(4, 9); ctx.lineTo(1.5, 8); ctx.fill();
  circ(ctx, 0, 0, 2.6, '#a7262f'); circ(ctx, -0.8, -0.8, 0.8, 'rgba(255,255,255,0.5)');
  ctx.restore();
}
export function drawCharm(ctx, id, t = 0) {
  if (id === 'schornsteinfeger') {
    ctx.strokeStyle = '#8a5d3b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(9, -14); ctx.lineTo(9, 13); ctx.stroke(); for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(6, -14 + i); ctx.lineTo(12, -14 + i); ctx.stroke(); }
    rr(ctx, -7, -2, 12, 14, 3); ctx.fillStyle = '#26232b'; ctx.fill(); ctx.fillStyle = P.gold; for (const y of [1, 5, 9]) circ(ctx, -1, y, 0.8, P.gold);
    circ(ctx, -1, -7, 5.2, '#f2d2b4'); ink(ctx, 0.7); circ(ctx, -3, -7.5, 0.7, '#222'); circ(ctx, 1, -7.5, 0.7, '#222'); ctx.beginPath(); ctx.arc(-1, -5.8, 1.4, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#333'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.fillStyle = 'rgba(40,40,40,0.35)'; circ(ctx, 1.8, -5.5, 1, null); ctx.fill();
    ctx.fillStyle = '#1d1b22'; ctx.fillRect(-7.5, -12.5, 13, 2); ctx.fillRect(-5, -20, 8, 8);
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-8, 3); ctx.quadraticCurveTo(-13, 6, -11, 12); ctx.stroke(); circ(ctx, -11, 13, 2.2, '#3a3a3a');
  } else if (id === 'gluecksschwein') {
    ell(ctx, 0, 3, 12, 8.5, '#f4b4bf'); ink(ctx); circ(ctx, -8, -3, 6, '#f6bfc8'); ink(ctx, 0.8);
    ell(ctx, -12.5, -2, 2.6, 2.2, '#ec98a6'); circ(ctx, -13.2, -2.3, 0.5, '#7a3a44'); circ(ctx, -11.8, -2.3, 0.5, '#7a3a44');
    circ(ctx, -8, -5, 0.8, '#2a2024'); ctx.fillStyle = '#ec98a6'; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-3, -11); ctx.lineTo(-3, -6); ctx.fill();
    for (const x of [-6, -1, 4, 8]) { ctx.fillStyle = '#ec98a6'; ctx.fillRect(x, 9, 2.6, 4); }
    ctx.strokeStyle = '#ec98a6'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(13, 0, 2.2, 0, Math.PI * 1.6); ctx.stroke();
    ctx.save(); ctx.translate(2, -6); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); heartPath(ctx, 0, -2.4, 2.4); ctx.fillStyle = '#4f8f5a'; ctx.fill(); } ctx.restore();
  } else if (id === 'kleeblatt') {
    ctx.strokeStyle = '#3f7a4a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(3, 9, 1, 14); ctx.stroke();
    for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(k * Math.PI / 2 + 0.2); heartPath(ctx, 0, -6, 6.5); ctx.fillStyle = k % 2 ? '#5aa165' : '#4f9459'; ctx.fill(); ink(ctx, 0.7, 0.45); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, -8); ctx.stroke(); ctx.restore(); }
    circ(ctx, 0, 0, 1.5, '#3f7a4a');
  }
}
function drawWearIcon(ctx, id, t) {
  const w = { ...WEARS_SLOT };
  const look = { hair: 0, hairColor: 2, skin: 1, face: 1, coat: 2, scarf: 2, hat: 0 };
  const slot = w[id];
  if (slot === 'hat' || slot === 'fx' && id === 'ribbon') {
    ctx.save(); ctx.beginPath(); ctx.arc(0, 2, 17, 0, Math.PI * 2); ctx.clip();
    drawChar(ctx, look, { x: 0, y: 50, s: 0.92, t: 1, dir: 0, anim: 'smile', noShadow: true, eq: { w: { hat: slot === 'hat' ? id : null, fx: slot === 'fx' ? id : null } } });
    ctx.restore();
  } else if (slot === 'scarf') {
    ctx.save(); ctx.translate(0, 6); ctx.scale(1.25, 1.25);
    const sc = WEAR_SCARVES[id];
    ctx.beginPath(); ctx.ellipse(0, -6, 11.5, 5, 0, 0, Math.PI * 2); scarfFill(ctx, sc, -12, -12, 24, 12, false); ctx.beginPath(); ctx.ellipse(0, -6, 11.5, 5, 0, 0, Math.PI * 2); ink(ctx, 1, 0.45);
    ctx.save(); ctx.translate(5, -4); ctx.rotate(0.15); rr(ctx, -3.4, 0, 6.8, 15, 2.6); scarfFill(ctx, sc, -3.4, 0, 6.8, 15, true); rr(ctx, -3.4, 0, 6.8, 15, 2.6); ink(ctx, 0.9, 0.4); ctx.restore();
    ctx.restore();
  } else if (slot === 'mit') {
    const c = WEAR_MITS[id];
    for (const [x, r] of [[-6, -0.25], [6, 0.25]]) { ctx.save(); ctx.translate(x, 0); ctx.rotate(r); ctx.beginPath(); ctx.moveTo(-5, 11); ctx.lineTo(-6, -2); ctx.quadraticCurveTo(-6, -11, 0, -11); ctx.quadraticCurveTo(6, -11, 5, -2); ctx.lineTo(8, -4); ctx.quadraticCurveTo(10, -1, 6, 3); ctx.lineTo(5, 11); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ink(ctx); ctx.fillStyle = '#fbf3e6'; rr(ctx, -6, 8, 12, 5, 2); ctx.fill(); if (id === 'goldmittens') { starPath(ctx, 0, 0, 3, 1.3); ctx.fillStyle = '#fff6dc'; ctx.fill(); } else heartPath(ctx, 0, 1, 2.6), (ctx.fillStyle = '#fbf3e6'), ctx.fill(); ctx.restore(); }
  } else if (id === 'sparkle') {
    for (const [x, y, r] of [[0, 0, 9], [-9, -8, 4], [10, -6, 5], [7, 10, 3.5], [-8, 9, 3]]) { ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.lineTo(x + r * 0.4, y); ctx.lineTo(x, y + r * 1.6); ctx.lineTo(x - r * 0.4, y); ctx.closePath(); ctx.moveTo(x - r * 1.6, y); ctx.lineTo(x, y + r * 0.4); ctx.lineTo(x + r * 1.6, y); ctx.lineTo(x, y - r * 0.4); ctx.closePath(); ctx.fillStyle = '#f6d98e'; ctx.fill(); }
  }
}
const WEARS_SLOT = { heinzelhat: 'hat', nordic: 'hat', goldbobble: 'hat', reindeerhat: 'hat', fluffmuffs: 'hat', xmasscarf: 'scarf', flakescarf: 'scarf', redmittens: 'mit', goldmittens: 'mit', ribbon: 'fx', sparkle: 'fx' };
export function drawDog(ctx, x, y, t, dir = 2, moving = false, happy = false) {
  ctx.save(); ctx.translate(x, y); ell(ctx, 0, 0, 11, 3.5, 'rgba(14,20,40,0.3)');
  if (dir === 1) ctx.scale(-1, 1);
  const hop = happy ? -Math.abs(Math.sin(t * 9)) * 5 : moving ? -Math.abs(Math.sin(t * 12)) * 1.5 : 0;
  ctx.translate(0, hop);
  const fur = '#e2bd8c', dark = '#b98c5a';
  const lg = moving ? Math.sin(t * 14) * 2.5 : 0;
  for (const [lx, o] of [[-6, lg], [-2, -lg], [5, -lg], [8, lg]]) { ctx.fillStyle = dark; rr(ctx, lx - 1.5 + o * 0.3, -6, 3, 6, 1.4); ctx.fill(); }
  ell(ctx, 1, -9, 10, 6, fur); ink(ctx, 0.9, 0.45);
  ctx.strokeStyle = fur; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, -11); ctx.quadraticCurveTo(-13, -16 + Math.sin(t * (happy ? 20 : 8)) * 3, -12, -20); ctx.stroke();
  ctx.save(); ctx.translate(9, -15);
  circ(ctx, 0, 0, 7, fur); ink(ctx, 0.9, 0.45);
  ell(ctx, 4, 2.2, 4, 3, '#f2dcc0'); circ(ctx, 7.2, 1.4, 1.5, '#2a2024');
  circ(ctx, 1.6, -1.6, 1.2, '#2a2024'); circ(ctx, 1.9, -2, 0.4, '#fff');
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(-4, -1, 2.6, 5.4, 0.35 + Math.sin(t * 3) * 0.1, 0, Math.PI * 2); ctx.fill();
  if (happy) { ctx.fillStyle = '#e8687a'; ctx.beginPath(); ctx.ellipse(5, 5.4, 1.4, 2.2, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(9, -15, 6.6, 1.3, 2.4); ctx.stroke(); circ(ctx, 6.5, -9.6, 1.3, P.gold);
  ctx.restore();
}
export function drawNikolaus(ctx, x, y, t, dir, walking) {
  const look = { hair: 4, hairColor: 6, skin: 1, face: 1, coat: 0, scarf: 5, hat: 0 };
  // sack on the back
  const back = () => { ctx.save(); ctx.translate(x + (dir === 1 ? 14 : dir === 2 ? -14 : 0), y - 34); ell(ctx, 0, 0, 13, 15, '#8a6a46'); ink(ctx, 1, 0.5); ctx.fillStyle = '#6b4b34'; ctx.fillRect(-4, -15, 8, 4); for (const [cx, cy, c] of [[-6, -14, '#c8414b'], [3, -16, '#476F5D'], [8, -12, '#e2b04a']]) { ctx.fillStyle = c; rr(ctx, cx - 3, cy - 3, 6, 6, 1); ctx.fill(); } ctx.restore(); };
  if (dir !== 3) back();
  drawChar(ctx, look, { x, y, s: 1.3, dir, t, anim: walking ? 'walk' : 'wave', phase: t * 7, coat: { c: '#b8323d', d: '#86262f', n: 'long' }, extra: { hat: 'zipfel', mustache: true }, seed: 9 });
  // beard
  if (dir !== 3) { ctx.save(); ctx.translate(x + (dir === 2 ? 7 : dir === 1 ? -7 : 0), y - 47); ctx.fillStyle = '#fbfbf7'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-9, 16, 0, 20); ctx.quadraticCurveTo(9, 16, 10, 0); ctx.quadraticCurveTo(0, 6, -10, 0); ctx.fill(); ink(ctx, 0.8, 0.3); ctx.restore(); }
  // golden staff
  ctx.strokeStyle = '#d9b35e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x + (dir === 1 ? -20 : 20), y); ctx.lineTo(x + (dir === 1 ? -20 : 20), y - 88); ctx.arc(x + (dir === 1 ? -14 : 14), y - 88, 6, Math.PI, Math.PI * 2.2); ctx.stroke();
  if (dir === 3) back();
}
export function drawSnowmanBuild(ctx, x, y, sm, t, rolls) {
  const r = [20, 14, 10], ys = [-16, -44, -66];
  let shown = false;
  for (let i = 0; i < 3; i++) {
    const k = Math.min(1, sm.parts[i] / rolls); if (k <= 0) break;
    shown = true;
    const rad = r[i] * (0.35 + 0.65 * k), yy = i === 0 ? -rad + 4 : ys[i] + (r[i] - rad) * 0.5;
    if (i === 0) ell(ctx, x, y, rad + 4, 5, 'rgba(14,20,40,0.25)');
    circ(ctx, x, y + yy, rad, '#f4f6fb'); ctx.strokeStyle = 'rgba(80,100,140,0.35)'; ctx.lineWidth = 1.2; ctx.stroke(); circ(ctx, x - rad * 0.3, y + yy - rad * 0.3, rad * 0.4, 'rgba(255,255,255,0.8)');
  }
  if (!shown) { ell(ctx, x, y, 20, 6, 'rgba(240,243,250,0.5)'); ctx.strokeStyle = 'rgba(200,210,230,0.7)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y, 20, 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); return; }
  if (!sm.parts.every((p) => p >= rolls)) return;
  const d = sm.deco, hy = y - 66;
  if (d.eyes) { circ(ctx, x - 3.5, hy - 2, 1.5, '#2a2024'); circ(ctx, x + 3.5, hy - 2, 1.5, '#2a2024'); ctx.fillStyle = '#2a2024'; for (let i = 0; i < 5; i++) circ(ctx, x - 4 + i * 2, hy + 4 + Math.sin(i / 4 * Math.PI) * 1.4, 0.7, '#2a2024'); }
  if (d.carrot) { ctx.fillStyle = '#e8873a'; ctx.beginPath(); ctx.moveTo(x, hy + 0.5); ctx.lineTo(x + 12, hy + 2.5); ctx.lineTo(x, hy + 3.5); ctx.fill(); }
  if (d.buttons) for (const yy of [-52, -44, -36]) circ(ctx, x, y + yy, 1.8, '#2a2024');
  if (d.scarf) { ctx.fillStyle = '#476F5D'; rr(ctx, x - 12, y - 59, 24, 5, 2.5); ctx.fill(); ctx.fillRect(x + 5, y - 57, 5, 13); ctx.fillStyle = '#c8414b'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 10 + i * 6, y - 59, 2, 5); }
  if (d.hat) { ctx.fillStyle = '#26232b'; ctx.fillRect(x - 9, hy - 10, 18, 3); ctx.fillRect(x - 6, hy - 22, 12, 12); ctx.fillStyle = '#c8414b'; ctx.fillRect(x - 6, hy - 14, 12, 2.5); }
  if (d.arms) { ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 12, y - 46); ctx.lineTo(x + 26, y - 57 + Math.sin(t * 2) * 2); ctx.moveTo(x + 22, y - 54); ctx.lineTo(x + 25, y - 60); ctx.moveTo(x - 12, y - 46); ctx.lineTo(x - 25, y - 40); ctx.stroke(); }
}
export function drawWishTag(ctx, x, y, col, sway) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(1.6, 1.6);
  ctx.strokeStyle = 'rgba(234,201,133,0.9)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 0); ctx.stroke();
  rr(ctx, -4, 0, 8, 11, 1.4); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(60,40,30,0.4)'; ctx.lineWidth = 0.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(60,40,30,0.35)'; for (const yy of [4, 6.5]) { ctx.beginPath(); ctx.moveTo(-2.5, yy); ctx.lineTo(2.5, yy); ctx.stroke(); }
  circ(ctx, 0, 1.6, 0.8, 'rgba(60,40,30,0.5)');
  ctx.restore();
}
// Kölsch in a 0.2 l Stange; optional Bierdeckel (coaster) on top with the Köbes' tally strokes
export function drawStange(ctx, level, coaster, marks, t = 0) {
  const w = 6.4, top = -15, bot = 13;
  ctx.save();
  ell(ctx, 0, bot, w + 0.4, 1.6, 'rgba(200,215,230,0.6)');
  ctx.beginPath(); ctx.moveTo(-w, top); ctx.lineTo(-w + 0.4, bot); ctx.quadraticCurveTo(0, bot + 2, w - 0.4, bot); ctx.lineTo(w, top); ctx.closePath();
  ctx.fillStyle = 'rgba(225,236,248,0.28)'; ctx.fill();
  if (level > 0) {
    const fy = bot - (bot - top - 3) * level;
    ctx.save(); ctx.clip();
    const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#f6cf63'); g.addColorStop(0.5, '#e9b43c'); g.addColorStop(1, '#c98f22');
    ctx.fillStyle = g; ctx.fillRect(-w, fy, w * 2, bot - fy + 2);
    ctx.fillStyle = 'rgba(255,250,230,0.8)'; for (let i = 0; i < 5; i++) circ(ctx, -3 + i * 1.6, fy + 4 + ((i * 7 + t * 9) % (bot - fy - 4 || 1)), 0.45, 'rgba(255,250,230,0.8)');
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(-w, fy - 3.2, w * 2, 3.6);
    for (let i = 0; i < 5; i++) circ(ctx, -w + 1.2 + i * 2.9, fy - 3.1, 1.6, '#fffdf7');
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(160,180,205,0.9)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-w, top); ctx.lineTo(-w + 0.4, bot); ctx.quadraticCurveTo(0, bot + 2, w - 0.4, bot); ctx.lineTo(w, top); ctx.stroke();
  ell(ctx, 0, top, w, 1.5, null); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-w + 1.3, top + 2, 1.2, bot - top - 4);
  if (coaster) {
    ell(ctx, 0, top - 1.2, w + 4.8, 2.8, '#f6efe2'); ctx.strokeStyle = '#a7454d'; ctx.lineWidth = 0.9; ctx.stroke();
    ell(ctx, 0, top - 1.2, w + 2.6, 1.6, null); ctx.strokeStyle = 'rgba(167,69,77,0.5)'; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.strokeStyle = '#2a3a5a'; ctx.lineWidth = 0.6; const n = Math.min(10, marks || 0);
    for (let i = 0; i < n; i++) { const x = -5 + (i % 5) * 2.2 + Math.floor(i / 5) * 0.6; ctx.beginPath(); ctx.moveTo(x, top - 2.2); ctx.lineTo(x + 0.3, top - 0.3); ctx.stroke(); }
  }
  ctx.restore();
}
export function drawKoebes(ctx, x, y, t, dir, walking, serving) {
  const look = { hair: 4, hairColor: 1, skin: 1, face: 1, coat: 2, scarf: 5, hat: 0 };
  drawChar(ctx, look, { x, y, t, dir, s: 1.05, anim: walking ? 'walk' : serving ? 'mugup' : 'idle', phase: t * 7, seed: 21, coat: { c: '#fbfaf6', d: '#d9d6cf', n: 'long' }, extra: { mustache: true } });
  if (dir === 3) return;
  // blue Köbes apron
  ctx.save(); ctx.translate(x, y); ctx.scale(1.05, 1.05);
  ctx.fillStyle = '#2f4c86'; rr(ctx, -9, -26, 18, 22, 3); ctx.fill(); ink(ctx, 0.8, 0.4);
  ctx.strokeStyle = '#2f4c86'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(-4, -33); ctx.moveTo(6, -26); ctx.lineTo(4, -33); ctx.stroke();
  ctx.fillStyle = '#26406f'; rr(ctx, -5, -16, 10, 5, 1.5); ctx.fill();
  ctx.restore();
  // the Kranz: a round carrier full of Stangen
  ctx.save(); ctx.translate(x + (dir === 1 ? -15 : 15), y - 34 + Math.sin(t * 6) * (walking ? 1 : 0.3)); ctx.scale(0.62, 0.62);
  ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -32, 4, 0, Math.PI * 2); ctx.stroke();
  for (const [dx, dy, l] of [[-13, 2, 0.9], [13, 2, 0.6], [-7, 6, 1], [7, 6, 0.95], [0, 0, 0.8]]) { ctx.save(); ctx.translate(dx, dy); drawStange(ctx, l, false, 0, t); ctx.restore(); }
  ell(ctx, 0, 16, 18, 4, null); ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
export function drawSaxophonist(ctx, x, y, t, walking, dir) {
  const look = { hair: 4, hairColor: 0, skin: 4, face: 3, coat: 2, scarf: 1, hat: 6 };
  const playing = !walking;
  drawChar(ctx, look, { x, y, s: 1.08, dir: walking ? dir : 0, t, anim: walking ? 'walk' : 'sing', phase: t * 7, seed: 11, coat: { c: '#2f3b52', d: '#1f2838', n: 'long' }, eq: {} });
  if (walking && dir === 3) return;
  // the saxophone, held in front (swaying with the music)
  ctx.save(); ctx.translate(x + 2, y - 30); ctx.scale(1.08, 1.08); ctx.rotate(playing ? Math.sin(t * 2.6) * 0.12 - 0.12 : -0.1);
  const g = ctx.createLinearGradient(-6, 0, 8, 0); g.addColorStop(0, '#f6dd96'); g.addColorStop(0.5, '#d9ab4f'); g.addColorStop(1, '#9c7428');
  ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(-1, -14); ctx.lineTo(0, 6); ctx.quadraticCurveTo(1, 14, 7, 13); ctx.quadraticCurveTo(11, 12, 11, 6); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(11.5, 4.5, 4.4, 2.2, -0.2, 0, Math.PI * 2); ctx.fillStyle = '#7c5a1c'; ctx.fill(); ctx.strokeStyle = '#f0d27e'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = '#2a2230'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-1, -14); ctx.lineTo(-3, -17); ctx.stroke();
  for (let i = 0; i < 4; i++) circ(ctx, 1.6, -9 + i * 4, 1, '#fff3c8');
  ctx.restore();
  // hands on the keys
  circ(ctx, x - 2, y - 36, 3.3, '#476F5D'); circ(ctx, x + 4, y - 24, 3.3, '#476F5D');
}
export const ANGEL_LOOK = { hair: 1, hairColor: 4, skin: 0, face: 2, coat: 5, scarf: 5, hat: 0 };
export function drawAngel(ctx, x, y, t, s = 1, dir = 0) {
  const fl = Math.sin(t * 1.6) * 2.5;
  ell(ctx, x, y, 12 * s, 4 * s, 'rgba(234,201,133,0.35)');
  drawChar(ctx, ANGEL_LOOK, { x, y: y - 4 * s + fl * s, s, dir, t, anim: 'idle', noShadow: true, coat: { c: '#fbf6ec', d: '#e3d8c4', n: 'long' }, extra: { wings: true, starband: true, lantern: true, basket: true } });
}
export function drawPet(ctx, x, y, t, s = 1) {
  const b = Math.sin(t * 3.2) * 2.2;
  ctx.save(); ctx.translate(x, y + b); ctx.scale(s, s);
  for (const sx of [-1, 1]) { ctx.save(); ctx.scale(sx, 1); ctx.rotate(Math.sin(t * 9) * 0.25); ctx.beginPath(); ctx.moveTo(4, -1); ctx.quadraticCurveTo(13, -9, 14, -2); ctx.quadraticCurveTo(10, 3, 4, 2); ctx.closePath(); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.strokeStyle = 'rgba(190,160,110,0.7)'; ctx.lineWidth = 0.6; ctx.stroke(); ctx.restore(); }
  starPath(ctx, 0, 0, 9, 5.2, 5); ctx.lineJoin = 'round';
  const g = ctx.createRadialGradient(-2, -2, 1, 0, 0, 10); g.addColorStop(0, '#fff6cf'); g.addColorStop(1, '#f2c45e');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 0.9; ctx.stroke();
  circ(ctx, -2.3, -0.5, 0.95, '#3a2a20'); circ(ctx, 2.3, -0.5, 0.95, '#3a2a20');
  ctx.beginPath(); ctx.arc(0, 0.8, 1.4, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 0.7; ctx.stroke();
  ell(ctx, -4, 1.4, 1.4, 0.8, 'rgba(240,120,110,0.55)'); ell(ctx, 4, 1.4, 1.4, 0.8, 'rgba(240,120,110,0.55)');
  ctx.restore();
}
export const VENDORS = [
  { look: { hair: 4, hairColor: 6, skin: 1, face: 3, coat: 0, scarf: 2, hat: 4 }, extra: { mustache: true }, apron: '#5a3b2a', name: 'Herr Ludwig' },
  { look: { hair: 5, hairColor: 3, skin: 0, face: 1, coat: 3, scarf: 0, hat: 3 }, apron: '#f2e8d8', name: 'Frau Anni' },
  { look: { hair: 4, hairColor: 1, skin: 2, face: 0, coat: 2, scarf: 1, hat: 0 }, extra: { hat: 'chef', mustache: true }, apron: '#fbfbf7', name: 'Meister Kurt' },
  { look: { hair: 2, hairColor: 6, skin: 1, face: 3, coat: 1, scarf: 6, hat: 0 }, extra: { glasses: true }, apron: '#d9c8a6', name: 'Oma Gisela' },
  { look: { hair: 3, hairColor: 2, skin: 4, face: 1, coat: 4, scarf: 3, hat: 1 }, apron: '#a7454d', name: 'Jonas' },
  { look: { hair: 0, hairColor: 4, skin: 0, face: 2, coat: 5, scarf: 7, hat: 0 }, extra: { hat: 'cap' }, apron: '#f6efe2', name: 'Bäckerin Lene' },
  { look: { hair: 1, hairColor: 6, skin: 3, face: 3, coat: 2, scarf: 4, hat: 6 }, extra: { glasses: true }, apron: '#476F5D', name: 'Frau Rosi' },
  { look: { hair: 4, hairColor: 6, skin: 1, face: 1, coat: 0, scarf: 5, hat: 4 }, extra: { mustache: true }, apron: '#a7454d', name: 'Nikolaus' },
  { look: { hair: 1, hairColor: 7, skin: 4, face: 2, coat: 4, scarf: 1, hat: 0 }, extra: { hat: 'nordic' }, apron: '#7a4a6e', name: 'Frau Klara' },
];
export function drawVendor(ctx, i, x, y, t, talking) {
  const v = VENDORS[i];
  drawChar(ctx, v.look, { x, y, t, s: 1.05, dir: 0, anim: talking ? 'wave' : 'idle', extra: v.extra, noShadow: true, seed: i * 3 });
  // apron bib
  ctx.save(); ctx.translate(x, y); ctx.scale(1.05, 1.05);
  rr(ctx, -6.5, -27 + Math.sin(t * 2.3 + i * 3) * 0.45, 13, 14, 2); ctx.fillStyle = v.apron; ctx.fill(); ink(ctx, 0.8, 0.35);
  ctx.restore();
}

// ------------------------------------------------------------ Item icons (box ~ size units, centred)
const MUG_STYLE = {
  red: { c: '#b8424a', m: 'flake' }, dom: { c: '#3f5f93', m: 'dom' }, boot: { c: '#c0434b', m: 'boot' }, snowman: { c: '#f4f1ea', m: 'snowman' },
  reindeer: { c: '#8b5e3c', m: 'reindeer' }, star: { c: '#283a5e', m: 'stars' }, ginger: { c: '#a8693e', m: 'ginger' }, tree: { c: '#3f6e57', m: 'tree' },
  angel: { c: '#f6efe0', m: 'angel' },
};
export function drawMug(ctx, design, level, drink, t, gold) {
  const st = MUG_STYLE[design] || MUG_STYLE.red;
  ctx.save();
  // handle
  ctx.beginPath(); ctx.arc(9.5, 1, 5.2, -Math.PI / 2.2, Math.PI / 2.2); ctx.strokeStyle = shade(st.c, -0.2); ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = st.c; ctx.lineWidth = 2; ctx.stroke();
  if (st.m === 'boot') {
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(8, 6); ctx.quadraticCurveTo(14, 7, 13, 12); ctx.lineTo(-8, 12); ctx.closePath();
  } else { ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(9, -10); ctx.quadraticCurveTo(9.5, 10, 7, 12); ctx.lineTo(-7, 12); ctx.quadraticCurveTo(-9.5, 10, -9, -10); ctx.closePath(); }
  const g = ctx.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, shade(st.c, 0.18)); g.addColorStop(0.65, st.c); g.addColorStop(1, shade(st.c, -0.22));
  ctx.fillStyle = g; ctx.fill(); ink(ctx, 1, 0.55);
  ctx.save(); ctx.clip();
  const w = '#fbf6ec';
  if (st.m === 'flake') { ctx.strokeStyle = w; ctx.lineWidth = 0.8; for (const [x, y] of [[-3, -2], [3, 5], [-4, 7]]) for (let a = 0; a < 3; a++) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6); ctx.lineTo(x - Math.cos(a) * 2.6, y - Math.sin(a) * 2.6); ctx.stroke(); } ctx.fillStyle = P.gold; ctx.fillRect(-10, -7, 20, 1.2); }
  if (st.m === 'dom') { ctx.fillStyle = w; ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(-6, 0); ctx.lineTo(-4.5, -7); ctx.lineTo(-3, 0); ctx.lineTo(3, 0); ctx.lineTo(4.5, -7); ctx.lineTo(6, 0); ctx.lineTo(6, 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = st.c; archPath(ctx, 0, 10, 3, 6); ctx.fill(); }
  if (st.m === 'boot') { ctx.fillStyle = w; ctx.fillRect(-9, -10, 18, 4.5); for (let i = 0; i < 6; i++) circ(ctx, -7.5 + i * 3, -5.5, 1.4, w); ctx.fillStyle = shade(st.c, -0.3); ctx.fillRect(-9, 10, 24, 2); }
  if (st.m === 'snowman') { circ(ctx, -3, -1, 0.9, '#2a2024'); circ(ctx, 3, -1, 0.9, '#2a2024'); ctx.fillStyle = '#e8873a'; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(4, 2.2); ctx.lineTo(0, 3); ctx.fill(); ctx.fillStyle = '#c8414b'; ctx.fillRect(-10, 6, 20, 2.6); }
  if (st.m === 'reindeer') { circ(ctx, 0, 3, 2.2, '#d63b3b'); circ(ctx, -3, -2, 0.9, '#2a2024'); circ(ctx, 3, -2, 0.9, '#2a2024'); }
  if (st.m === 'stars') { for (const [x, y, r] of [[-4, -3, 2.4], [3, 2, 3], [-3, 7, 1.8], [5, -6, 1.5]]) { starPath(ctx, x, y, r, r * 0.45); ctx.fillStyle = P.gold; ctx.fill(); } }
  if (st.m === 'ginger') { ctx.strokeStyle = w; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-9, -1); ctx.lineTo(0, -8); ctx.lineTo(9, -1); ctx.stroke(); ctx.fillStyle = w; rr(ctx, -2.5, 3, 5, 9, 2); ctx.fill(); ctx.fillStyle = '#c8414b'; circ(ctx, -5, 1, 1.2, '#c8414b'); circ(ctx, 5, 1, 1.2, '#476F5D'); }
  if (st.m === 'tree') { ctx.fillStyle = '#5f9a78'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(6, 8); ctx.lineTo(-6, 8); ctx.fill(); circ(ctx, -1.5, 2, 1, '#e8b84a'); circ(ctx, 2, 5, 1, '#c8414b'); starPath(ctx, 0, -6.5, 2.2, 1); ctx.fillStyle = P.gold; ctx.fill(); }
  if (st.m === 'angel') { for (const [x, y, r] of [[-4, 5, 2], [4, -1, 2.3], [0, 8, 1.3]]) { starPath(ctx, x, y, r, r * 0.45); ctx.fillStyle = '#e1b552'; ctx.fill(); } drawBrooch(ctx, 0, -2, 1.3); }
  if (gold) { ctx.globalCompositeOperation = 'source-atop'; const gg = ctx.createLinearGradient(-9, -10, 9, 12); gg.addColorStop(0, 'rgba(255,236,160,0.75)'); gg.addColorStop(0.45, 'rgba(226,176,74,0.65)'); gg.addColorStop(0.55, 'rgba(255,248,210,0.85)'); gg.addColorStop(1, 'rgba(176,128,40,0.7)'); ctx.fillStyle = gg; ctx.fillRect(-12, -12, 30, 26); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; ctx.fillRect(-7, -9, 2.2, 18); ctx.globalAlpha = 1;
  ctx.restore();
  if (gold) { const tw = 0.5 + 0.5 * Math.sin((t || 0) * 4); for (const [x, y, r] of [[-6, -4, 2.6 * tw + 1], [5, 6, 2 * (1 - tw) + 1]]) { ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.lineTo(x + r * 0.35, y); ctx.lineTo(x, y + r * 1.6); ctx.lineTo(x - r * 0.35, y); ctx.closePath(); ctx.moveTo(x - r * 1.6, y); ctx.lineTo(x, y + r * 0.35); ctx.lineTo(x + r * 1.6, y); ctx.lineTo(x, y - r * 0.35); ctx.closePath(); ctx.fillStyle = '#fffbe8'; ctx.fill(); } }
  // rim
  ell(ctx, 0, -10, 9, 2.4, shade(st.c, -0.35)); ink(ctx, 0.8, 0.5);
  if (drink && level > 0) {
    ell(ctx, 0, -10 + (1 - level) * 1.5, 7.6 * (0.75 + level * 0.25), 1.8, drink === 'gluehwein' ? '#6e1f2a' : drink === 'met' ? '#d99a2e' : drink === 'kakao' ? '#6a3b22' : drink === 'eierpunsch' ? '#f2d36b' : '#d2552f');
    ell(ctx, -2, -10.3 + (1 - level) * 1.5, 2.2, 0.6, 'rgba(255,220,170,0.45)');
    if (drink === 'gluehwein' && level > 0.4) { ctx.fillStyle = '#f0a44a'; ell(ctx, 3, -10.2, 1.6, 0.6, '#f0a44a'); }
  }
  ctx.restore();
}
function steam(ctx, t, x, y) {
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const p = (t * 0.6 + i * 0.5) % 1;
    ctx.globalAlpha = 0.55 * (1 - p); ctx.beginPath();
    const yy = y - p * 12; ctx.moveTo(x - 3 + i * 6, yy); ctx.quadraticCurveTo(x - 6 + i * 6 + Math.sin(t * 3 + i) * 2, yy - 4, x - 3 + i * 6, yy - 8); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function bun(ctx) { ctx.beginPath(); ctx.moveTo(-11, 2); ctx.quadraticCurveTo(-11, -5, 0, -5); ctx.quadraticCurveTo(11, -5, 11, 2); ctx.quadraticCurveTo(0, 6, -11, 2); ctx.fillStyle = '#d9a35f'; ctx.fill(); ink(ctx); ctx.strokeStyle = 'rgba(255,240,210,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-5, -3.5); ctx.lineTo(-2, -2.5); ctx.moveTo(3, -3.5); ctx.lineTo(6, -2.5); ctx.stroke(); }

export function drawIcon(ctx, v, x, y, size, t = 0) {
  if (!v) return;
  ctx.save(); ctx.translate(x, y); const k = size / 32; ctx.scale(k, k);
  const frac = v.max ? Math.max(0, (v.n ?? v.max) / v.max) : 1;
  const id = v.id;
  if ((v.k === 'drink' && v.id === 'koelsch') || v.k === 'glass') drawStange(ctx, v.k === 'glass' ? 0 : frac, v.coaster, v.marks, t);
  else if (v.k === 'drink' || v.k === 'mug') {
    drawMug(ctx, v.design || 'red', v.k === 'drink' ? frac : 0, v.k === 'drink' ? id : null, t, v.gold);
    if (v.k === 'drink' && frac > 0) steam(ctx, t, 0, -13);
  } else if (v.k === 'food' || v.k === 'mem') { drawFood(ctx, id, frac, t); if (v.spicy) { ctx.strokeStyle = '#e8b81a'; ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = -10; i < 6; i += 2.5) ctx.lineTo(i, -5 + ((i / 2.5) % 2 ? 2 : -0.5)); ctx.stroke(); for (const [cx, cy] of [[-6, -6], [0, -4], [5, -6]]) circ(ctx, cx, cy, 0.9, '#d63b3b'); } }
  else if (v.k === 'charm') drawCharm(ctx, id, t);
  else if (v.k === 'wear') drawWearIcon(ctx, id, t);
  else if (v.k === 'souv') drawSouvenir(ctx, id, t);
  else if (v.k === 'acc' && id === 'brooch') { circ(ctx, 0, 0, 13, 'rgba(234,201,133,0.25)'); drawBrooch(ctx, 0, 0, 2.6); }
  else if (v.k === 'acc' && id === 'antlers') { ctx.translate(0, 58); ctx.scale(1.4, 1.4); drawAntlers(ctx, 0); }
  else if (v.k === 'postcard') drawPostcard(ctx);
  else if (v.k === 'frame') drawFrameIcon(ctx);
  else if (v.k === 'voucher') drawVoucher(ctx);
  else if (v.k === 'pet') drawPet(ctx, 0, 0, t, 1.15);
  ctx.restore();
}
export function drawFood(ctx, id, frac, t) {
  if (id === 'bratwurst') {
    bun(ctx);
    const len = 13 * Math.max(0.25, frac);
    rr(ctx, -13, -6, 13 + len, 6.5, 3.2); ctx.fillStyle = '#9c4a2c'; ctx.fill(); ink(ctx);
    ctx.strokeStyle = 'rgba(60,20,10,0.55)'; ctx.lineWidth = 0.8; for (let i = -9; i < len - 2; i += 4.5) { ctx.beginPath(); ctx.moveTo(i, -5.5); ctx.lineTo(i + 2, -1); ctx.stroke(); }
    ctx.strokeStyle = '#e8c23a'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = -10; i < len - 3; i += 3) ctx.lineTo(i, -4.5 + ((i / 3) % 2 ? 1.6 : 0)); ctx.stroke();
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; ctx.fillRect(-10, -5.4, len + 6, 1.2); ctx.globalAlpha = 1;
  } else if (id === 'reibekuchen') {
    ell(ctx, 0, 4, 14, 6, '#f3efe6'); ink(ctx, 0.8, 0.35);
    const n = Math.max(1, Math.round(frac * 3));
    for (let i = 0; i < n; i++) { ell(ctx, -5 + i * 4, 2 - i * 1.6, 8, 4.5, ['#c98a3c', '#d69a46', '#cf8f3f'][i]); ink(ctx, 0.8, 0.45); ctx.fillStyle = 'rgba(120,70,20,0.35)'; for (let j = 0; j < 4; j++) circ(ctx, -8 + i * 4 + j * 3, 1 - i * 1.6 + (j % 2), 0.6); }
    ell(ctx, 7, 4, 4, 2.3, '#f2dca0'); ink(ctx, 0.6, 0.3);
  } else if (id === 'mandeln') {
    ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(0, 14); ctx.closePath(); ctx.fillStyle = '#fbf3e6'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#c8414b'; for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * 5 - 2, -6); ctx.lineTo(i * 5 + 1, -6); ctx.lineTo(i * 2 + 1, 14); ctx.lineTo(i * 2 - 1, 14); ctx.fill(); } ctx.restore();
    ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(0, 14); ctx.closePath(); ink(ctx);
    const n = Math.ceil(frac * 7);
    const pos = [[-5, -7], [0, -8], [5, -7], [-2.5, -10], [2.5, -10.5], [0, -13], [-6, -9.5]];
    for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(pos[i][0], pos[i][1]); ctx.rotate(i * 0.9); ell(ctx, 0, 0, 2.9, 2, '#9b5a2c'); ink(ctx, 0.6, 0.4); ell(ctx, -0.8, -0.6, 1, 0.5, 'rgba(255,230,190,0.6)'); ctx.restore(); }
  } else if (id === 'lebkuchenherz') {
    ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-8, -11); ctx.quadraticCurveTo(0, -16, 8, -11); ctx.stroke();
    ctx.save();
    heartPath(ctx, 0, 6, 13); ctx.fillStyle = '#9a5a33'; ctx.fill(); ink(ctx);
    heartPath(ctx, 0, 5.5, 11); ctx.strokeStyle = '#fff4e6'; ctx.lineWidth = 1.1; ctx.setLineDash([1.6, 1.4]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#f6c6cf'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-5, -1); ctx.bezierCurveTo(-3, -4, -1, 2, 1, -1); ctx.bezierCurveTo(3, -4, 5, 1, 6, -1); ctx.stroke();
    circ(ctx, -4, 3, 1.2, '#476F5D'); circ(ctx, 4, 3, 1.2, '#476F5D'); circ(ctx, 0, 4.5, 1.4, '#c8414b');
    if (frac < 1) { ctx.globalCompositeOperation = 'destination-out'; const bites = Math.round((1 - frac) * 4); for (let i = 0; i < bites; i++) circ(ctx, 9 - i * 3, -4 + i * 4.5, 4.2, '#000'); }
    ctx.restore();
  } else if (id === 'stollen') {
    ell(ctx, 0, 5, 14, 5.5, '#f3efe6'); ink(ctx, 0.8, 0.3);
    const n = Math.max(1, Math.round(frac * 3));
    for (let i = 0; i < n; i++) {
      const x = -7 + i * 6.5;
      ctx.beginPath(); ctx.moveTo(x - 3, 5); ctx.lineTo(x - 3, -4); ctx.quadraticCurveTo(x, -8, x + 3, -4); ctx.lineTo(x + 3, 5); ctx.closePath(); ctx.fillStyle = '#f0d7a0'; ctx.fill(); ink(ctx, 0.8, 0.45);
      ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.moveTo(x - 3, -3.5); ctx.quadraticCurveTo(x, -8, x + 3, -3.5); ctx.lineTo(x + 3, -2.5); ctx.quadraticCurveTo(x, -6, x - 3, -2.5); ctx.fill();
      for (const [dx, dy, c] of [[-1, 0, '#b8424a'], [1.5, 2, '#5b8a3a'], [0, 3.5, '#7a3e2a'], [-1.5, -1.5, '#e9c46a']]) circ(ctx, x + dx, dy, 0.8, c);
    }
  } else if (id === 'gluehwein' || id === 'kinderpunsch') { drawMug(ctx, 'red', frac, id, t); }
  else if (id === 'met') { drawMug(ctx, 'red', frac, 'met', t); }
  else if (id === 'eierpunsch') { drawMug(ctx, 'red', frac, 'eierpunsch', t); if (frac > 0) { ell(ctx, 0, -11.5, 5, 2, '#fffaf0'); ell(ctx, 1, -13, 3, 1.6, '#fffdf6'); } }
  else if (id === 'schwenkbraten') {
    // Schwenkbraten: a thick grilled pork steak with onions in a crusty roll
    ell(ctx, 0, 5, 15, 7, '#d9a45a'); ink(ctx, 0.8, 0.45); ell(ctx, -3, 2, 6, 2.2, 'rgba(255,240,200,0.4)');
    const k = Math.max(0.35, frac); ctx.save(); ctx.scale(0.6 + k * 0.4, 1);
    ctx.beginPath(); ctx.ellipse(1, -1, 16, 6, -0.05, 0, Math.PI * 2); const g = ctx.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#9a5430'); g.addColorStop(1, '#5e2e18'); ctx.fillStyle = g; ctx.fill(); ink(ctx, 0.7, 0.45);
    ctx.strokeStyle = 'rgba(30,10,5,0.7)'; ctx.lineWidth = 1; for (const x of [-8, -1, 6]) { ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x + 5, 3); ctx.stroke(); }
    ctx.strokeStyle = '#e8c88a'; ctx.lineWidth = 1.4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-8 + i * 4, -6, 2.4, Math.PI, 0); ctx.stroke(); }
    ctx.restore();
    ell(ctx, 0, -7, 14, 5.5, '#e2b26a'); ink(ctx, 0.7, 0.45); ctx.strokeStyle = 'rgba(150,90,40,0.6)'; ctx.lineWidth = 0.9; for (const x of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(x - 2, -10); ctx.lineTo(x + 2, -6); ctx.stroke(); }
  }
  else if (id === 'fleischspiess') {
    // a grilled meat skewer with peppers and onion
    ctx.strokeStyle = '#c9a26a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(15, -11); ctx.stroke();
    const n = Math.max(1, Math.round(frac * 5)), cs = ['#7a3d20', '#c8323e', '#7a3d20', '#e8d6a0', '#6b3218'];
    for (let i = 0; i < n; i++) { const x = -10 + i * 5.2, y = 6 - i * 3.6; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6); rr(ctx, -3.4, -3.6, 6.8, 7.2, 2); ctx.fillStyle = cs[i % 5]; ctx.fill(); ink(ctx, 0.5, 0.4); ctx.restore(); }
  }
  else if (id === 'bratapfel') {
    // baked apple with cinnamon, raisins and vanilla sauce
    ell(ctx, 0, 8, 14, 5, '#f6f1e6'); ink(ctx, 0.7, 0.35); ell(ctx, 0, 7, 11, 3.6, '#f6e3a8');
    const k = Math.max(0.35, frac); ctx.save(); ctx.translate(0, 4); ctx.scale(k, k);
    circ(ctx, 0, -6, 10, '#b8323d'); ink(ctx, 0.8); ell(ctx, -3.5, -9, 3, 4, 'rgba(255,190,170,0.5)'); ctx.fillStyle = 'rgba(120,40,30,0.5)'; ell(ctx, 0, -15, 4, 1.6, 'rgba(120,40,30,0.55)');
    ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(1.5, -20); ctx.stroke(); ell(ctx, 4.5, -19, 3, 1.4, '#4f8f5a');
    for (const [x, y] of [[-3, -16], [2, -15.5], [0, -17]]) circ(ctx, x, y, 1, '#4a2a18');
    ctx.restore(); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(9, -6, 6, 1.6); ctx.fillRect(9.6, -4, 5.6, 1.4);
  }
  else if (id === 'kakao') { drawMug(ctx, 'red', frac, 'kakao', t); if (frac > 0) { circ(ctx, -2, -11, 1.8, '#fbf6ec'); circ(ctx, 2, -11.5, 1.6, '#f7d9e0'); } }
  else if (id === 'pilze') {
    // garlic mushrooms in a paper tray with herb sauce
    ctx.fillStyle = '#f2ead8'; ctx.beginPath(); ctx.moveTo(-13, -2); ctx.lineTo(13, -2); ctx.lineTo(10, 9); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    const n = Math.max(1, Math.round(frac * 7));
    for (let i = 0; i < n; i++) { const x = -9 + (i % 4) * 6 + (i > 3 ? 3 : 0), y = -3 - (i > 3 ? 4 : 0); ell(ctx, x, y + 1.5, 1.6, 2.2, '#efe4cf'); ell(ctx, x, y - 1, 3.6, 2.6, '#a8774a'); ink(ctx, 0.5); ell(ctx, x - 1, y - 2, 1.2, 0.7, 'rgba(255,240,220,0.6)'); }
    ell(ctx, 4, 2, 5, 1.8, '#f6f1e2'); for (let i = 0; i < 5; i++) circ(ctx, 1 + i * 1.6, 1.6 + (i % 2) * 0.6, 0.5, '#4f8f5a');
    ctx.strokeStyle = '#b8b8b8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(12, -14); ctx.stroke();
  } else if (id === 'spekulatius') {
    // windmill-shaped spiced biscuits
    const n = Math.max(1, Math.round(frac * 3));
    for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(-5 + i * 5, 5 - i * 4); ctx.rotate(-0.15 + i * 0.12); rr(ctx, -8, -10, 16, 20, 2); ctx.fillStyle = ['#c98a46', '#d4964f', '#bf8040'][i]; ctx.fill(); ink(ctx, 0.7);
      ctx.strokeStyle = 'rgba(110,60,20,0.6)'; ctx.lineWidth = 0.8; ctx.strokeRect(-2, -1, 4, 8); ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(-5, -7); ctx.moveTo(0, -1); ctx.lineTo(5, -7); ctx.moveTo(0, -1); ctx.lineTo(-5, 3); ctx.moveTo(0, -1); ctx.lineTo(5, 3); ctx.stroke(); ctx.restore(); }
  } else if (id === 'poffertjes') {
    // little Dutch pancakes on a paper plate with butter and sugar
    ell(ctx, 0, 5, 14, 5.5, '#f6f1e6'); ink(ctx, 0.7, 0.35);
    const n = Math.max(1, Math.round(frac * 9));
    for (let i = 0; i < n; i++) { const x = -8 + (i % 4) * 5.3 + (i >= 4 && i < 8 ? 2.6 : 0), y = 4 - Math.floor(i / 4) * 3.4; ell(ctx, x, y, 3.2, 2.2, '#d69a46'); ink(ctx, 0.4, 0.4); ell(ctx, x - 0.6, y - 0.6, 1.4, 0.7, 'rgba(255,240,200,0.55)'); }
    ell(ctx, 2, -2.5, 3, 1.4, '#f7e08a'); ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 18; i++) circ(ctx, -9 + (i * 4.1) % 18, -3 + (i * 2.3) % 8, 0.6, 'rgba(255,255,255,0.9)');
    ctx.strokeStyle = '#d8c8a8'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(13, -12); ctx.stroke();
  } else if (id === 'schokobanane') {
    // chocolate-dipped banana on a stick with sprinkles
    ctx.fillStyle = '#c99a62'; ctx.fillRect(-1, 6, 2, 9);
    const L = 6 + 12 * Math.max(0.25, frac);
    ctx.save(); ctx.rotate(-0.15); rr(ctx, -4.5, 7 - L - 4, 9, L + 4, 4.5); ctx.fillStyle = '#5a2c1c'; ctx.fill(); ink(ctx, 0.7);
    const cs = ['#e04a55', '#f2cf6a', '#7fc4e8', '#f6efe0', '#8fd18f']; for (let i = 0; i < 14; i++) { ctx.fillStyle = cs[i % 5]; ctx.fillRect(-3 + (i * 2.3) % 6, 6 - L + (i * 3.1) % L, 1.6, 0.8); }
    ctx.globalAlpha = 0.35; ell(ctx, -2.2, 2 - L / 2, 0.9, L / 3, '#fff'); ctx.globalAlpha = 1; ctx.restore();
  } else if (id === 'schokoerdbeeren') {
    // skewer of chocolate strawberries
    ctx.strokeStyle = '#c99a62'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, -15); ctx.stroke();
    const n = Math.max(1, Math.round(frac * 4));
    for (let i = 0; i < n; i++) { const y = 8 - i * 6.5; ctx.fillStyle = '#d93a46'; ctx.beginPath(); ctx.moveTo(-4.4, y - 2); ctx.quadraticCurveTo(0, y + 6, 4.4, y - 2); ctx.quadraticCurveTo(0, y - 4.5, -4.4, y - 2); ctx.fill(); ink(ctx, 0.5);
      ctx.save(); ctx.beginPath(); ctx.rect(-6, y - 0.5, 12, 8); ctx.clip(); ctx.fillStyle = i % 2 ? '#f3e7d2' : '#5a2c1c'; ctx.beginPath(); ctx.moveTo(-4.4, y - 2); ctx.quadraticCurveTo(0, y + 6, 4.4, y - 2); ctx.closePath(); ctx.fill(); ctx.restore();
      for (const dx of [-1.6, 1.4]) circ(ctx, dx, y - 2.2, 0.5, '#f6e7a4'); }
  } else if (id === 'crepe') {
    // paper cone with a folded crêpe and chocolate
    ctx.fillStyle = '#f6efe2'; ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(0, 15); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 1; for (const x of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x * 0.25, 12); ctx.stroke(); }
    const k = Math.max(0.3, frac);
    ctx.fillStyle = '#e8b866'; ctx.beginPath(); ctx.moveTo(-10, -1); ctx.quadraticCurveTo(-8, -2 - 12 * k, 0, -3 - 14 * k); ctx.quadraticCurveTo(8, -2 - 12 * k, 10, -1); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    ctx.fillStyle = 'rgba(190,120,50,0.45)'; for (let i = 0; i < 6; i++) circ(ctx, -6 + i * 2.4, -4 - (i % 2) * 3 * k, 0.9, 'rgba(180,110,40,0.5)');
    ctx.strokeStyle = '#5a2c1c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-7, -3); ctx.quadraticCurveTo(-3, -9 * k, 0, -4); ctx.quadraticCurveTo(3, -10 * k, 7, -3); ctx.stroke();
  } else if (id === 'waffel') {
    // heart waffle on a stick with powdered sugar and a strawberry
    ctx.fillStyle = '#c99a62'; ctx.fillRect(-1.2, 4, 2.4, 11);
    const k = 0.55 + 0.45 * Math.max(0.2, frac); ctx.save(); ctx.scale(k, k);
    heartPath(ctx, 0, 6, 14); ctx.fillStyle = '#e2b062'; ctx.fill(); ink(ctx, 0.9);
    ctx.save(); heartPath(ctx, 0, 6, 14); ctx.clip(); ctx.strokeStyle = 'rgba(150,95,35,0.55)'; ctx.lineWidth = 0.9; for (let x = -16; x <= 16; x += 4) { ctx.beginPath(); ctx.moveTo(x, -14); ctx.lineTo(x, 10); ctx.stroke(); } for (let y = -12; y <= 8; y += 4) { ctx.beginPath(); ctx.moveTo(-16, y); ctx.lineTo(16, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 14; i++) circ(ctx, -8 + (i * 5.3) % 16, -9 + (i * 3.7) % 12, 0.8, 'rgba(255,255,255,0.85)'); ctx.restore();
    ell(ctx, 5, -8, 3.4, 3, '#d93a46'); ink(ctx, 0.6); ctx.fillStyle = '#4f8f5a'; ctx.fillRect(4, -12, 2, 2); ctx.restore();
  } else if (id === 'maronen') {
    // paper bag of hot chestnuts
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(0, 15); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    ctx.strokeStyle = 'rgba(120,90,50,0.45)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(6, 2); ctx.stroke();
    const n = Math.max(1, Math.round(frac * 6));
    for (let i = 0; i < n; i++) { const x = -6 + (i % 3) * 6, y = -6 - Math.floor(i / 3) * 4.5; ell(ctx, x, y, 3.4, 3, '#6b3a22'); ink(ctx, 0.5); ell(ctx, x - 0.6, y - 1.6, 1.8, 0.9, '#d9b28a'); }
    if (frac > 0) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; for (const x of [-4, 3]) { ctx.beginPath(); ctx.moveTo(x, -12); ctx.quadraticCurveTo(x + 2, -15, x, -18 - Math.sin((t || 0) * 3 + x) * 1.5); ctx.stroke(); } }
  } else if (id === 'printen') {
    // Aachener Printen: dark spiced gingerbread bars with almonds
    const n = Math.max(1, Math.round(frac * 3));
    for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(-2 + i * 2.5, 6 - i * 5); ctx.rotate(-0.12 + i * 0.08); rr(ctx, -11, -4, 22, 8, 1.5); ctx.fillStyle = ['#6b3a22', '#7a4428', '#5e321d'][i]; ctx.fill(); ink(ctx, 0.7); ctx.strokeStyle = 'rgba(255,240,220,0.55)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-9, -1.5); ctx.lineTo(9, -1.5); ctx.stroke(); for (const x of [-6, 0, 6]) ell(ctx, x, 1.2, 1.8, 1.1, '#e9d2a8'); ctx.restore(); }
  } else drawMemItem(ctx, id, t);
}
export function drawMemItem(ctx, id, t = 0) {
  switch (id) {
    case 'nutcracker': drawSouvenir(ctx, 'nussknacker', t); break;
    case 'cookie': {
      ctx.fillStyle = '#b06e3a'; circ(ctx, 0, -8, 5.5, '#b06e3a'); ink(ctx);
      ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(-11, 0); ctx.lineTo(-10, 4); ctx.lineTo(-4, 3); ctx.lineTo(-7, 12); ctx.lineTo(-2, 13); ctx.lineTo(0, 7); ctx.lineTo(2, 13); ctx.lineTo(7, 12); ctx.lineTo(4, 3); ctx.lineTo(10, 4); ctx.lineTo(11, 0); ctx.lineTo(4, -3); ctx.closePath(); ctx.fill(); ink(ctx);
      ctx.strokeStyle = '#fff6ea'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-9, 1); ctx.lineTo(-6, 1.5); ctx.moveTo(6, 1.5); ctx.lineTo(9, 1); ctx.stroke(); circ(ctx, -2, -9, 0.9, '#fff'); circ(ctx, 2, -9, 0.9, '#fff');
      circ(ctx, 0, 1, 1.1, '#c8414b'); circ(ctx, 0, 4.5, 1.1, '#476F5D'); break; }
    case 'bell': {
      ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-9, -10, 0, -11); ctx.quadraticCurveTo(9, -10, 10, 8); ctx.closePath();
      const g = ctx.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, '#fbe3a0'); g.addColorStop(0.5, '#e7b94f'); g.addColorStop(1, '#b5852c'); ctx.fillStyle = g; ctx.fill(); ink(ctx);
      rr(ctx, -11.5, 7, 23, 3.4, 1.7); ctx.fillStyle = '#c99a3c'; ctx.fill(); circ(ctx, 0, 12, 2.6, '#a8792a');
      ctx.fillStyle = '#c8414b'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(-6, -15); ctx.lineTo(-5, -10); ctx.closePath(); ctx.moveTo(0, -11); ctx.lineTo(6, -15); ctx.lineTo(5, -10); ctx.closePath(); ctx.fill(); break; }
    case 'teddy': {
      for (const x of [-7, 7]) circ(ctx, x, -11, 3.6, '#b07a4d');
      circ(ctx, 0, 4, 9, '#b98455'); ink(ctx); circ(ctx, 0, -6, 7.5, '#c48e5e'); ink(ctx);
      ell(ctx, 0, -3.5, 3.4, 2.4, '#ead1ae'); circ(ctx, 0, -4.4, 1, '#3a2a20'); circ(ctx, -2.6, -7.5, 0.9, '#3a2a20'); circ(ctx, 2.6, -7.5, 0.9, '#3a2a20');
      ctx.fillStyle = '#c8414b'; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(-5, -1.5); ctx.lineTo(-5, 3.5); ctx.closePath(); ctx.moveTo(0, 1); ctx.lineTo(5, -1.5); ctx.lineTo(5, 3.5); ctx.closePath(); ctx.fill(); break; }
    case 'mug': drawMug(ctx, 'red', 0.8, 'gluehwein', t); break;
    case 'candycane': {
      ctx.lineCap = 'round'; ctx.lineWidth = 5.4; ctx.strokeStyle = '#fbf6ee';
      ctx.beginPath(); ctx.moveTo(3, 13); ctx.lineTo(3, -5); ctx.arc(-2, -5, 5, 0, Math.PI, true); ctx.lineTo(-7, -2); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = '#c8414b'; ctx.setLineDash([2.5, 3]); ctx.stroke(); ctx.setLineDash([]); break; }
    case 'reindeer': drawSouvenir(ctx, 'rentier', t); break;
    case 'snowglobe': drawSouvenir(ctx, 'schneekugel', t); break;
    case 'ornament': {
      ctx.fillStyle = P.gold; ctx.fillRect(-2.5, -13, 5, 3.5);
      const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 11); g.addColorStop(0, '#e46a72'); g.addColorStop(1, '#8e2833');
      circ(ctx, 0, 0, 10.5, null); ctx.fillStyle = g; ctx.fill(); ink(ctx);
      ctx.strokeStyle = P.gold; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 3, 0, 0, Math.PI * 2); ctx.stroke();
      circ(ctx, -4, -4, 2, 'rgba(255,255,255,0.6)'); break; }
    case 'star': { starPath(ctx, 0, 0, 13, 6); ctx.fillStyle = '#f2c95e'; ctx.fill(); ink(ctx); starPath(ctx, -1, -1, 6, 3); ctx.fillStyle = '#fbe6a6'; ctx.fill(); break; }
    case 'pinecone': {
      ctx.fillStyle = '#7a5032';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 4 - Math.abs(r - 2.5) * 0.6; c++) { const x = (c - 1.5 + (r % 2) * 0.5) * 4.2, y = -9 + r * 3.8; ell(ctx, x, y, 2.8, 2.2, r % 2 ? '#7a5032' : '#8c5e3a'); ink(ctx, 0.5, 0.35); }
      ctx.fillStyle = '#476F5D'; ctx.beginPath(); ctx.ellipse(-4, -12, 5, 2, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(4, -12, 5, 2, 0.5, 0, Math.PI * 2); ctx.fill(); break; }
    case 'mitten': {
      ctx.beginPath(); ctx.moveTo(-6, 13); ctx.lineTo(-7, -2); ctx.quadraticCurveTo(-8, -12, 1, -12); ctx.quadraticCurveTo(8, -12, 7, -2); ctx.lineTo(11, -5); ctx.quadraticCurveTo(14, -2, 9, 4); ctx.lineTo(7, 13); ctx.closePath();
      ctx.fillStyle = '#c8414b'; ctx.fill(); ink(ctx); ctx.fillStyle = '#fbf3e6'; rr(ctx, -7.5, 9, 15.5, 5, 2); ctx.fill();
      ctx.fillStyle = '#fbf3e6'; for (let i = 0; i < 3; i++) { starPath(ctx, -2 + i * 3, 0, 1.6, 0.7, 4); ctx.fill(); } break; }
  }
}
export function drawSouvenir(ctx, id, t = 0) {
  if (id === 'songbook') { ctx.save(); ctx.rotate(-0.15); rr(ctx, -11, -7, 22, 14, 2); ctx.fillStyle = '#26384E'; ctx.fill(); ctx.fillStyle = '#fbf3e6'; rr(ctx, -10, -6, 9.5, 12, 1); ctx.fill(); rr(ctx, 0.5, -6, 9.5, 12, 1); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,30,0.5)'; ctx.lineWidth = 0.6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-8.5, -3 + i * 2.5); ctx.lineTo(-2, -3 + i * 2.5); ctx.moveTo(2, -3 + i * 2.5); ctx.lineTo(8.5, -3 + i * 2.5); ctx.stroke(); } ctx.restore(); return; }
  if (id === 'nussknacker') {
    rr(ctx, -6, -16, 12, 9, 2); ctx.fillStyle = '#25232e'; ctx.fill(); ctx.fillStyle = P.gold; ctx.fillRect(-6, -9, 12, 1.6);
    rr(ctx, -5, -8, 10, 9, 3); ctx.fillStyle = '#f2d2b4'; ctx.fill(); ink(ctx, 0.8);
    ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.moveTo(-5.5, -2); ctx.quadraticCurveTo(0, 8, 5.5, -2); ctx.lineTo(3, -3); ctx.lineTo(-3, -3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(-2.5, -2.6, 5, 2); ctx.strokeStyle = '#555'; ctx.lineWidth = 0.4; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i, -2.6); ctx.lineTo(i, -0.6); ctx.stroke(); }
    circ(ctx, -2, -5.5, 0.8, '#222'); circ(ctx, 2, -5.5, 0.8, '#222'); circ(ctx, 0, -4, 0.9, '#e07a6a');
    rr(ctx, -6, 1, 12, 8, 2); ctx.fillStyle = '#b8323d'; ctx.fill(); ink(ctx, 0.8); ctx.fillStyle = P.gold; for (const y of [3, 6]) ctx.fillRect(-1, y, 2, 1);
    ctx.fillStyle = '#26324f'; ctx.fillRect(-5, 9, 4, 5); ctx.fillRect(1, 9, 4, 5); ctx.fillStyle = '#222'; ctx.fillRect(-6, 13, 12, 2.5);
  } else if (id === 'dommini') {
    ctx.fillStyle = '#7b6046'; rr(ctx, -12, 10, 24, 4, 1.5); ctx.fill();
    ctx.fillStyle = '#5f6474';
    ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(-10, -4); ctx.lineTo(-7.5, -15); ctx.lineTo(-5, -4); ctx.lineTo(-5, -2); ctx.lineTo(0, -6); ctx.lineTo(5, -2); ctx.lineTo(5, -4); ctx.lineTo(7.5, -15); ctx.lineTo(10, -4); ctx.lineTo(10, 10); ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#f2cf86'; for (const x of [-7.5, 7.5]) { archPath(ctx, x, 3, 2.4, 6); ctx.fill(); } archPath(ctx, 0, 10, 4, 9); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, -7.5, -15, 0.8, '#fff'); circ(ctx, 7.5, -15, 0.8, '#fff');
  } else if (id === 'spieluhr') {
    rr(ctx, -12, -1, 24, 13, 2); ctx.fillStyle = '#8d5f3e'; ctx.fill(); ink(ctx);
    ctx.fillStyle = '#b07a52'; ctx.beginPath(); ctx.moveTo(-12, -1); ctx.lineTo(12, -1); ctx.lineTo(10, -9); ctx.lineTo(-10, -9); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    ctx.fillStyle = P.gold; ctx.fillRect(-8, 4, 16, 1.5); circ(ctx, 0, 8, 1.4, P.gold);
    ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(12, 6); ctx.lineTo(15, 6); ctx.lineTo(15, 3); ctx.stroke();
    const r = t * 2; circ(ctx, Math.sin(r) * 0.8, -12, 2, '#fbe2e6'); ctx.fillStyle = '#e57f93'; ctx.beginPath(); ctx.moveTo(-3.5, -7); ctx.lineTo(3.5, -7); ctx.lineTo(0, -11); ctx.fill();
  } else if (id === 'rentier') {
    ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -9); ctx.stroke();
    ctx.fillStyle = '#c9925c';
    ctx.beginPath(); ctx.ellipse(1, 2, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 0.8);
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-9, -8); ctx.lineTo(-5, -9); ctx.lineTo(-3, -1); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    ell(ctx, -8, -9, 3.6, 2.6, '#c9925c'); ink(ctx, 0.8);
    ctx.strokeStyle = '#7a5032'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-8, -11); ctx.lineTo(-10, -15); ctx.moveTo(-9, -13); ctx.lineTo(-12, -13); ctx.moveTo(-7, -11); ctx.lineTo(-5, -15); ctx.stroke();
    for (const x of [-4, 6]) { ctx.fillStyle = '#a77445'; ctx.fillRect(x - 1, 5, 2, 7); }
    circ(ctx, -11.5, -8.5, 1.1, '#d63b3b'); circ(ctx, -8, -9.5, 0.6, '#222');
    ctx.fillStyle = '#c8414b'; ctx.fillRect(-4, -1, 2, 6);
  } else if (id === 'duftkerze') {
    // scented candle in a glass jar with a ribbon
    rr(ctx, -9, -5, 18, 19, 3); ctx.fillStyle = 'rgba(220,235,245,0.55)'; ctx.fill(); ink(ctx, 0.8);
    rr(ctx, -7.5, 0, 15, 12.5, 2); ctx.fillStyle = '#e9a3b8'; ctx.fill(); ctx.fillStyle = '#c8414b'; ctx.fillRect(-9, 4, 18, 3); circ(ctx, 6, 5.5, 2, '#c8414b');
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(-0.5, -3, 1, 3); const f = 1 + 0.12 * Math.sin((t || 0) * 9); ell(ctx, 0, -6, 2.2 * f, 4 * f, '#ffc84a'); ell(ctx, 0, -5.4, 1, 2, '#fff6d2');
    ctx.globalAlpha = 0.5; ell(ctx, -6, 4, 1, 6, '#fff'); ctx.globalAlpha = 1;
  } else if (id === 'glaszapfen') {
    // glass pinecone ornament, silver and frosted
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, -15, 2.2, Math.PI, 0); ctx.stroke(); rr(ctx, -2.5, -14, 5, 3.5, 1); ctx.fillStyle = P.gold; ctx.fill();
    for (let r = 0; r < 6; r++) for (let k = 0; k < 4 - Math.abs(r - 2.5) * 0.6; k++) { const y = -9 + r * 4.2, w = 8 - Math.abs(r - 2) * 1.6, x = -w + (k + 0.5) * (2 * w / Math.max(1, Math.floor(4 - Math.abs(r - 2.5) * 0.6))); ell(ctx, x, y, 2.6, 2.2, r % 2 ? '#c9d6e6' : '#e6eef8'); ink(ctx, 0.4, 0.4); }
    ctx.globalAlpha = 0.8; for (let i = 0; i < 6; i++) circ(ctx, -4 + (i * 3.3) % 8, -6 + (i * 5) % 20, 0.6, '#fff'); ctx.globalAlpha = 1;
  } else if (id === 'lichterkette') {
    // coiled string of warm fairy lights
    ctx.strokeStyle = '#2f4c3a'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let a = 0; a < Math.PI * 6; a += 0.1) { const r = 4 + a * 0.55; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.7); } ctx.stroke();
    for (let a = 0.4; a < Math.PI * 6; a += 0.9) { const r = 4 + a * 0.55, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.7, on = Math.sin((t || 0) * 4 + a) > -0.3; circ(ctx, x, y, 1.7, on ? '#ffe9a8' : '#c9a35a'); if (on) { ctx.globalAlpha = 0.35; circ(ctx, x, y, 3.4, '#fff3c4'); ctx.globalAlpha = 1; } }
  } else if (id === 'holzeisenbahn') {
    // wooden toy train: engine and a wagon
    for (const x of [-10, -3, 6, 12]) { circ(ctx, x, 9, 3, '#3a2a20'); circ(ctx, x, 9, 1, '#c99a62'); }
    rr(ctx, -14, -1, 13, 9, 1.5); ctx.fillStyle = '#c8414b'; ctx.fill(); ink(ctx, 0.7); rr(ctx, -14, -9, 7, 8, 1.2); ctx.fillStyle = '#476F5D'; ctx.fill(); ink(ctx, 0.7); ctx.fillStyle = '#f6efe0'; ctx.fillRect(-12.5, -7, 4, 3.5);
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(-4.5, -7, 3, 6); ctx.fillStyle = '#e8c35a'; ctx.fillRect(-5, -8.5, 4, 2);
    rr(ctx, 2, 1, 14, 7, 1.5); ctx.fillStyle = '#e8c35a'; ctx.fill(); ink(ctx, 0.7); for (const [x, c] of [[4, '#4d6c9c'], [8, '#c8414b'], [12, '#476F5D']]) { ctx.fillStyle = c; ctx.fillRect(x - 1.6, -2.5, 3.2, 3.5); }
    ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1, 5); ctx.lineTo(2, 5); ctx.stroke();
    ctx.globalAlpha = 0.5; circ(ctx, -3, -11, 1.6, '#eee'); circ(ctx, -1, -14, 2.2, '#eee'); ctx.globalAlpha = 1;
  } else if (id === 'armband') {
    // beaded bracelet with a little star charm
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = Math.cos(a) * 10, y = Math.sin(a) * 7 - 1; circ(ctx, x, y, 2.2, ['#c8414b', '#f6efe0', '#4d6c9c', '#e7b94f'][i % 4]); ink(ctx, 0.3, 0.4); circ(ctx, x - 0.6, y - 0.6, 0.6, 'rgba(255,255,255,0.7)'); }
    ctx.strokeStyle = P.gold; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 9); ctx.stroke(); starPath(ctx, 0, 11.5, 3.6, 1.6); ctx.fillStyle = '#f2cf6a'; ctx.fill();
  } else if (id === 'seife') {
    // handmade soap bars tied with twine and a lavender sprig
    rr(ctx, -12, -2, 24, 12, 3); ctx.fillStyle = '#e8d8f0'; ctx.fill(); ink(ctx, 0.8); rr(ctx, -10, -9, 20, 8, 2.5); ctx.fillStyle = '#f6e7c8'; ctx.fill(); ink(ctx, 0.7);
    ctx.strokeStyle = '#a8865a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 10); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-2.5, -10, 2.6, 1.4, -0.4, 0, Math.PI * 2); ctx.ellipse(2.5, -10, 2.6, 1.4, 0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#4f8f5a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(4, -10); ctx.lineTo(12, -16); ctx.stroke(); for (let i = 0; i < 5; i++) circ(ctx, 6 + i * 1.5, -11.5 - i * 1.1, 1.1, '#9b7fd1');
    ctx.fillStyle = 'rgba(120,90,60,0.6)'; ctx.font = '700 4px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Lavendel', -5, 4.5);
  } else if (id === 'lavendel') {
    // linen sachet of lavender with a purple bow
    ctx.fillStyle = '#efe6d4'; ctx.beginPath(); ctx.moveTo(-9, -4); ctx.quadraticCurveTo(-11, 12, 0, 13); ctx.quadraticCurveTo(11, 12, 9, -4); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    ctx.fillStyle = '#efe6d4'; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-8, -11); ctx.lineTo(-2, -7); ctx.lineTo(0, -12); ctx.lineTo(2, -7); ctx.lineTo(8, -11); ctx.lineTo(6, -4); ctx.closePath(); ctx.fill(); ink(ctx, 0.6);
    ctx.fillStyle = '#8e6fc4'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-6, -7); ctx.lineTo(-6, -1); ctx.closePath(); ctx.moveTo(0, -4); ctx.lineTo(6, -7); ctx.lineTo(6, -1); ctx.closePath(); ctx.fill(); circ(ctx, 0, -4, 1.6, '#6f52a8');
    for (let i = 0; i < 6; i++) circ(ctx, -4 + (i % 3) * 4, 4 + Math.floor(i / 3) * 4, 1.4, 'rgba(142,111,196,0.75)');
  } else if (id === 'glasvogel') {
    // glass bird clip ornament with a feather tail
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(-8, 8, 12, 2.4); ctx.fillRect(-8, 6, 2, 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.8; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-12, -2 - i * 2, -15, -6 - i * 2.5); ctx.stroke(); }
    const gr = ctx.createLinearGradient(-6, -6, 10, 8); gr.addColorStop(0, '#e8f2ff'); gr.addColorStop(0.5, '#7fb4e8'); gr.addColorStop(1, '#3f6fb0'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(1, 2, 8, 5, -0.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 0.6);
    circ(ctx, 8, -3, 3.6, '#7fb4e8'); ink(ctx, 0.5); ctx.fillStyle = '#e8b54a'; ctx.beginPath(); ctx.moveTo(11, -3.5); ctx.lineTo(14, -2.6); ctx.lineTo(11, -1.8); ctx.closePath(); ctx.fill(); circ(ctx, 8.8, -3.8, 0.8, '#1d2230');
    ctx.globalAlpha = 0.6; ell(ctx, -1, 0, 3, 1.4, '#fff'); ctx.globalAlpha = 1; ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.ellipse(-1, 3, 4.5, 2, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'raeuchermann') {
    // Erzgebirge incense smoker with a pipe and a curl of smoke
    rr(ctx, -9, 10, 18, 4, 1.5); ctx.fillStyle = '#8a5a36'; ctx.fill(); ink(ctx, 0.6);
    rr(ctx, -6, -3, 12, 14, 3); ctx.fillStyle = '#476F5D'; ctx.fill(); ink(ctx, 0.7); ctx.fillStyle = '#e8c35a'; for (const y of [0, 4, 8]) circ(ctx, 0, y, 0.9, '#e8c35a');
    circ(ctx, 0, -7, 4.6, '#f0c9a0'); ink(ctx, 0.6); ctx.fillStyle = '#c8414b'; ctx.beginPath(); ctx.moveTo(-5, -9); ctx.quadraticCurveTo(0, -18, 5, -9); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f6efe0'; ctx.fillRect(-5.5, -10, 11, 2);
    ell(ctx, 0, -4.6, 3.6, 2, '#f4f0ea'); circ(ctx, -1.6, -7.6, 0.6, '#2a1d14'); circ(ctx, 1.6, -7.6, 0.6, '#2a1d14'); circ(ctx, 0, -6.4, 0.9, '#e09070');
    ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(1, -4.5); ctx.lineTo(7, -2); ctx.lineTo(7, -5); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,230,240,0.85)'; ctx.lineWidth = 1; ctx.beginPath(); const tt = (t || 0); ctx.moveTo(7, -6); ctx.bezierCurveTo(10 + Math.sin(tt * 2) * 2, -9, 4, -12, 8 + Math.sin(tt * 2 + 1) * 2, -16); ctx.stroke();
  } else if (id === 'wichtel') {
    // felt gnome with a big pointy hat and a beard
    ctx.fillStyle = '#c8323e'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-2, -12, 3, -17); ctx.quadraticCurveTo(3, -8, 8, 0); ctx.closePath(); ctx.fill(); ink(ctx, 0.7);
    ctx.fillStyle = '#4d6c9c'; ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(8, 4); ctx.lineTo(7, 14); ctx.lineTo(-7, 14); ctx.closePath(); ctx.fill(); ink(ctx, 0.6);
    ctx.fillStyle = '#f2ece2'; ctx.beginPath(); ctx.moveTo(-7, 1); ctx.quadraticCurveTo(0, 2, 7, 1); ctx.quadraticCurveTo(5, 13, 0, 14); ctx.quadraticCurveTo(-5, 13, -7, 1); ctx.fill(); ink(ctx, 0.5);
    ell(ctx, 0, 1.4, 2.6, 2.2, '#f0b8a0'); ink(ctx, 0.5); ctx.fillStyle = '#3a2a20'; ctx.fillRect(-7, 13, 5, 2); ctx.fillRect(2, 13, 5, 2);
  } else if (id === 'wollsocken') {
    // pair of hand-knitted Norwegian wool socks
    for (const [dx, c, c2] of [[-5, '#c8323e', '#f6efe0'], [5, '#2c4470', '#f6efe0']]) {
      ctx.save(); ctx.translate(dx, 0); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(4, -13); ctx.lineTo(4, 5); ctx.quadraticCurveTo(10, 6, 9, 11); ctx.quadraticCurveTo(4, 14, -2, 11); ctx.quadraticCurveTo(-4, 9, -4, 4); ctx.closePath(); ctx.fill(); ink(ctx, 0.6);
      ctx.fillStyle = c2; ctx.fillRect(-4, -13, 8, 3); for (let i = 0; i < 3; i++) { ctx.fillRect(-3 + i * 2.6, -6, 1.4, 1.4); ctx.fillRect(-1.8 + i * 2.6, -3.5, 1.4, 1.4); } ctx.fillRect(-4, 1, 8, 1.4); ctx.restore(); }
  } else if (id === 'christbaumkugel') {
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, -15, 2.4, Math.PI, 0); ctx.stroke();
    rr(ctx, -3, -14, 6, 4, 1); ctx.fillStyle = P.gold; ctx.fill(); ink(ctx, 0.5);
    const gr = ctx.createRadialGradient(-3.5, -3, 1, 0, 1, 12); gr.addColorStop(0, '#ff9a9a'); gr.addColorStop(0.55, '#d23a48'); gr.addColorStop(1, '#8f1f2b'); circ(ctx, 0, 1, 11, gr); ink(ctx, 0.8);
    ctx.fillStyle = 'rgba(234,201,133,0.95)'; ctx.fillRect(-11, -0.5, 22, 3);
    ctx.strokeStyle = '#fff7f0'; ctx.lineWidth = 0.9; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 4, 7 + Math.sin(a) * 4); ctx.lineTo(-Math.cos(a) * 4, 7 - Math.sin(a) * 4); ctx.stroke(); }
    ctx.globalAlpha = 0.7; ell(ctx, -5, -4, 2.2, 3.4, '#fff'); ctx.globalAlpha = 1;
  } else if (id === 'papierstern') {
    // Herrnhuter paper star, glowing from inside
    ctx.strokeStyle = '#bbb'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -11); ctx.stroke();
    const glow = 0.85 + 0.15 * Math.sin((t || 0) * 3);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = Math.cos(a) * 12, y = Math.sin(a) * 12; ctx.fillStyle = i % 2 ? `rgba(255,214,140,${glow})` : `rgba(255,240,190,${glow})`; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.3) * 4, Math.sin(a - 0.3) * 4); ctx.lineTo(x, y); ctx.lineTo(Math.cos(a + 0.3) * 4, Math.sin(a + 0.3) * 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(170,120,50,0.6)'; ctx.lineWidth = 0.5; ctx.stroke(); }
    circ(ctx, 0, 0, 4.6, '#fff8dc');
  } else if (id === 'holzpferd') {
    // little wooden rocking horse
    ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, -8, 18, Math.PI * 0.3, Math.PI * 0.7); ctx.stroke();
    ctx.fillStyle = '#7a4a2a'; for (const x of [-7, 6]) ctx.fillRect(x, 1, 2.4, 6);
    ell(ctx, 0, -1, 9.5, 5, '#c99a62'); ink(ctx, 0.8);
    ctx.fillStyle = '#c99a62'; ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(11, -13); ctx.lineTo(15, -11); ctx.lineTo(12, -3); ctx.closePath(); ctx.fill(); ink(ctx, 0.7);
    ell(ctx, 13.5, -12, 3.2, 2.2, '#c99a62'); ink(ctx, 0.6); circ(ctx, 13.2, -12.6, 0.7, '#2a1d14');
    ctx.fillStyle = '#d23a48'; ctx.fillRect(-3, -6.5, 6, 3); ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9, -2); ctx.quadraticCurveTo(-14, 0, -12, 5); ctx.stroke();
    ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(9, -9); ctx.lineTo(12, -15); ctx.stroke();
  } else if (id === 'kette') {
    // gold chain with a red heart stone
    ctx.strokeStyle = P.gold; ctx.lineWidth = 1.1; for (let i = 0; i < 22; i++) { const a = Math.PI * 0.08 + i * (Math.PI * 0.84) / 21; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 11, -10 + Math.sin(a) * 15, 1.4, 0.9, a, 0, Math.PI * 2); ctx.stroke(); }
    ctx.save(); ctx.translate(0, 8); heartPath(ctx, 0, 3, 7); ctx.fillStyle = '#c8323e'; ctx.fill(); ctx.strokeStyle = P.gold; ctx.lineWidth = 1.2; ctx.stroke(); circ(ctx, -1.6, -1, 1, 'rgba(255,255,255,0.8)'); ctx.restore();
  } else if (id === 'krippe') {
    // tiny wooden nativity stable under a star
    ctx.fillStyle = '#8a5a36'; ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(0, -12); ctx.lineTo(14, -2); ctx.lineTo(12, -2); ctx.lineTo(12, 12); ctx.lineTo(-12, 12); ctx.lineTo(-12, -2); ctx.closePath(); ctx.fill(); ink(ctx, 0.8);
    ctx.fillStyle = '#3a2516'; ctx.fillRect(-9, 0, 18, 12);
    ctx.fillStyle = '#e8c35a'; ctx.fillRect(-5, 8, 10, 3); ell(ctx, 0, 7.5, 3, 1.6, '#f6efe0');
    circ(ctx, -6, 4, 2.2, '#d9b28a'); ctx.fillStyle = '#4d6c9c'; ctx.fillRect(-8, 6, 4, 6); circ(ctx, 6, 4, 2.2, '#d9b28a'); ctx.fillStyle = '#8a5a36'; ctx.fillRect(4, 6, 4, 6);
    ctx.strokeStyle = '#eef1f7'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-15, -2); ctx.lineTo(0, -13); ctx.lineTo(15, -2); ctx.stroke();
    starPath(ctx, 0, -15, 4.5, 2); ctx.fillStyle = '#f2cf6a'; ctx.fill();
  } else if (id === 'glasengel') {
    // translucent glass angel
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = 'rgba(210,232,255,0.85)'; ctx.beginPath(); ctx.ellipse(-7, -1, 6, 9, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(7, -1, 6, 9, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(235,245,255,0.95)'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-7, 14); ctx.lineTo(7, 14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,150,190,0.8)'; ctx.lineWidth = 0.7; ctx.stroke();
    circ(ctx, 0, -7, 4, 'rgba(240,248,255,0.95)'); ctx.stroke();
    ctx.globalAlpha = 1; ctx.strokeStyle = P.gold; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(0, -12.5, 4, 1.3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.7; ell(ctx, -2, -8, 1.2, 1.8, '#fff'); ell(ctx, -3, 4, 1, 4, '#fff'); ctx.globalAlpha = 1;
  } else if (id === 'honigglas') {
    rr(ctx, -9, -6, 18, 20, 4); const g = ctx.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#f6c55a'); g.addColorStop(1, '#c9821e'); ctx.fillStyle = g; ctx.fill(); ink(ctx, 0.8);
    ctx.fillStyle = '#c8414b'; ctx.beginPath(); ctx.moveTo(-11, -6); ctx.quadraticCurveTo(0, -12, 11, -6); ctx.lineTo(9, -3); ctx.lineTo(-9, -3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f6efe0'; for (let x = -9; x < 10; x += 4) circ(ctx, x, -6.5, 0.9, '#f6efe0');
    ctx.strokeStyle = '#a8792a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(10, -3); ctx.stroke();
    rr(ctx, -6, 1, 12, 8, 1.5); ctx.fillStyle = '#f6efe0'; ctx.fill(); ctx.fillStyle = '#a8792a'; ctx.font = '700 4.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Honig', 0, 5.2);
    ctx.globalAlpha = 0.45; ell(ctx, -6, 6, 1.2, 4, '#fff'); ctx.globalAlpha = 1;
  } else if (id === 'bienenkerze') {
    // rolled beeswax candle with honeycomb texture
    rr(ctx, -6, -6, 12, 20, 2); ctx.fillStyle = '#e8b54a'; ctx.fill(); ink(ctx, 0.8);
    ctx.strokeStyle = 'rgba(160,100,20,0.5)'; ctx.lineWidth = 0.6; for (let y = -4; y < 14; y += 3.4) for (let x = -5 + ((y + 4) / 3.4 % 2) * 1.7; x < 6; x += 3.4) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; k ? ctx.lineTo(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5) : ctx.moveTo(x + 1.5, y); } ctx.closePath(); ctx.stroke(); }
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(-0.5, -9, 1, 3);
    const f = 1 + 0.12 * Math.sin((t || 0) * 9); ell(ctx, 0, -12, 2.6 * f, 4.6 * f, '#ffc84a'); ell(ctx, 0, -11.2, 1.2, 2.4, '#fff6d2');
  } else if (id === 'teddy') {
    // little teddy bear with a red bow
    const fur = '#b98656', dk = '#8a5d36', mz = '#ecd2ae';
    circ(ctx, -7, -12, 3.6, fur); ink(ctx, 0.7); circ(ctx, 7, -12, 3.6, fur); ink(ctx, 0.7); circ(ctx, -7, -12, 1.8, mz); circ(ctx, 7, -12, 1.8, mz);
    ell(ctx, 0, 6, 8.5, 8, fur); ink(ctx, 0.8); ell(ctx, 0, 7, 5, 5, mz);
    ell(ctx, -8.5, 4, 2.8, 4.2, fur); ink(ctx, 0.6); ell(ctx, 8.5, 4, 2.8, 4.2, fur); ink(ctx, 0.6);
    ell(ctx, -5, 13, 3.6, 2.6, fur); ink(ctx, 0.6); ell(ctx, 5, 13, 3.6, 2.6, fur); ink(ctx, 0.6); circ(ctx, -5, 13.2, 1.5, mz); circ(ctx, 5, 13.2, 1.5, mz);
    circ(ctx, 0, -6, 8, fur); ink(ctx, 0.8); ell(ctx, 0, -3.5, 4, 3, mz);
    circ(ctx, -3, -7.5, 1.05, '#2a1d14'); circ(ctx, 3, -7.5, 1.05, '#2a1d14'); circ(ctx, -2.7, -7.9, 0.35, '#fff'); circ(ctx, 3.3, -7.9, 0.35, '#fff');
    ell(ctx, 0, -4.6, 1.5, 1.05, '#2a1d14'); ctx.strokeStyle = '#2a1d14'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, -3.6); ctx.quadraticCurveTo(-1.3, -2, -2.2, -2.8); ctx.moveTo(0, -3.6); ctx.quadraticCurveTo(1.3, -2, 2.2, -2.8); ctx.stroke();
    ctx.globalAlpha = 0.45; circ(ctx, -5.5, -4, 1.4, '#ef8f9a'); circ(ctx, 5.5, -4, 1.4, '#ef8f9a'); ctx.globalAlpha = 1;
    ctx.fillStyle = '#d23a48'; ctx.beginPath(); ctx.moveTo(0, 1.5); ctx.lineTo(-5, -1); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, 1.5); ctx.lineTo(5, -1); ctx.lineTo(5, 4); ctx.closePath(); ctx.fill(); circ(ctx, 0, 1.5, 1.4, '#a82634');
  } else if (id === 'tannenmaus') {
    // plush Christmas mouse in a Santa hat
    const g = '#c9c3cf';
    ctx.strokeStyle = '#e5a6b0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(7, 10); ctx.quadraticCurveTo(15, 10, 13, 2); ctx.quadraticCurveTo(12, -2, 15, -3); ctx.stroke();
    ell(ctx, 0, 7, 8, 7, g); ink(ctx, 0.8); ell(ctx, 0, 8, 4.5, 4.5, '#efe8f0');
    circ(ctx, -8, -6, 4.6, g); ink(ctx, 0.7); circ(ctx, 8, -6, 4.6, g); ink(ctx, 0.7); circ(ctx, -8, -6, 2.8, '#f3b5c0'); circ(ctx, 8, -6, 2.8, '#f3b5c0');
    ell(ctx, 0, -2, 7.5, 6.5, g); ink(ctx, 0.8);
    circ(ctx, -2.8, -2.5, 1.1, '#241c24'); circ(ctx, 2.8, -2.5, 1.1, '#241c24'); circ(ctx, -2.5, -2.9, 0.35, '#fff'); circ(ctx, 3.1, -2.9, 0.35, '#fff');
    circ(ctx, 0, 0.3, 1.1, '#e8798a'); ctx.globalAlpha = 0.5; circ(ctx, -5, 0.5, 1.4, '#ef8f9a'); circ(ctx, 5, 0.5, 1.4, '#ef8f9a'); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#8b8394'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-2, 0.6); ctx.lineTo(-6.5, -0.2); ctx.moveTo(-2, 1); ctx.lineTo(-6.5, 1.6); ctx.moveTo(2, 0.6); ctx.lineTo(6.5, -0.2); ctx.moveTo(2, 1); ctx.lineTo(6.5, 1.6); ctx.stroke();
    ctx.fillStyle = '#d23a48'; ctx.beginPath(); ctx.moveTo(-6, -7); ctx.quadraticCurveTo(-1, -17, 7, -14); ctx.lineTo(5, -7); ctx.closePath(); ctx.fill(); ink(ctx, 0.6);
    rr(ctx, -6.8, -8.6, 13, 3, 1.5); ctx.fillStyle = '#fbf6f0'; ctx.fill(); circ(ctx, 7.6, -14, 1.9, '#fbf6f0');
  } else if (id === 'pinguin') {
    // tiny penguin plush with a striped scarf
    ell(ctx, 0, 3, 9, 11.5, '#2c3446'); ink(ctx, 0.8);
    ell(ctx, 0, 5, 6, 8.5, '#f6f3ee');
    ell(ctx, -9, 4, 2.4, 6, '#2c3446'); ell(ctx, 9, 4, 2.4, 6, '#2c3446');
    ell(ctx, -3.5, 14, 3.2, 1.6, '#f0a23a'); ell(ctx, 3.5, 14, 3.2, 1.6, '#f0a23a');
    ell(ctx, -2.6, -3.5, 2.5, 3, '#f6f3ee'); ell(ctx, 2.6, -3.5, 2.5, 3, '#f6f3ee');
    circ(ctx, -2.4, -3.6, 1, '#1d2230'); circ(ctx, 2.4, -3.6, 1, '#1d2230'); circ(ctx, -2.1, -4, 0.35, '#fff'); circ(ctx, 2.7, -4, 0.35, '#fff');
    ctx.fillStyle = '#f0a23a'; ctx.beginPath(); ctx.moveTo(-1.6, -1.2); ctx.lineTo(1.6, -1.2); ctx.lineTo(0, 0.9); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.5; circ(ctx, -5, -1, 1.3, '#ef8f9a'); circ(ctx, 5, -1, 1.3, '#ef8f9a'); ctx.globalAlpha = 1;
    rr(ctx, -8, 1.5, 16, 3.4, 1.6); ctx.fillStyle = '#3f8f6a'; ctx.fill(); ctx.fillStyle = '#e04a55'; for (const x of [-5, 0, 5]) ctx.fillRect(x - 1, 1.5, 2, 3.4);
    ctx.fillStyle = '#3f8f6a'; ctx.fillRect(3.5, 4, 3, 6); ctx.fillStyle = '#e04a55'; ctx.fillRect(3.5, 6.5, 3, 1.4);
  } else if (id === 'glaskugel') {
    // pink glass bauble with a little heart and glitter
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, -15, 2.4, Math.PI, 0); ctx.stroke();
    rr(ctx, -3, -14, 6, 4, 1); ctx.fillStyle = P.gold; ctx.fill(); ink(ctx, 0.5);
    const gr = ctx.createRadialGradient(-3.5, -3, 1, 0, 1, 12); gr.addColorStop(0, '#ffd6e0'); gr.addColorStop(0.55, '#f08aa3'); gr.addColorStop(1, '#c84f72');
    circ(ctx, 0, 1, 11, gr); ink(ctx, 0.8);
    ctx.fillStyle = '#fff7f2'; ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-6, 1.5, -3.5, -3.5, 0, -0.6); ctx.bezierCurveTo(3.5, -3.5, 6, 1.5, 0, 6); ctx.fill();
    ctx.globalAlpha = 0.7; ell(ctx, -5, -4, 2.2, 3.4, '#fff'); ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + t * 0.6, r = 8.5; circ(ctx, Math.cos(a) * r * 0.9, 1 + Math.sin(a) * r * 0.35 + 3, 0.55, i % 2 ? '#fff' : '#ffe08a'); }
  } else if (id === 'schneekugel') {
    rr(ctx, -10, 7, 20, 7, 2.5); ctx.fillStyle = '#7b5236'; ctx.fill(); ink(ctx); ctx.fillStyle = P.gold; ctx.fillRect(-10, 9.5, 20, 1.2);
    circ(ctx, 0, -2, 11, 'rgba(190,220,240,0.45)'); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.stroke();
    ell(ctx, 0, 6, 9, 2.5, '#f8f8ff'); ctx.fillStyle = '#3f6e57'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(5, 5); ctx.lineTo(-5, 5); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 9; i++) circ(ctx, Math.sin(i * 2.3 + t) * 7, -8 + ((i * 3.7 + t * 4) % 15), 0.7, '#fff');
    ell(ctx, -4, -7, 2.5, 4, 'rgba(255,255,255,0.45)');
  } else if (id === 'kerze') {
    ell(ctx, 0, 10, 11, 3.5, '#a07246'); ink(ctx, 0.7);
    ctx.fillStyle = '#3f6e57'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * 4, 8.5, 3.5, 1.5, i * 0.3, 0, Math.PI * 2); ctx.fill(); } circ(ctx, -5, 8, 1.2, '#c8414b'); circ(ctx, 6, 8.5, 1.2, '#c8414b');
    rr(ctx, -4.5, -6, 9, 15, 1.5); ctx.fillStyle = '#c0414a'; ctx.fill(); ink(ctx, 0.8); ctx.globalAlpha = 0.3; ctx.fillStyle = '#fff'; ctx.fillRect(-3, -5, 1.5, 12); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#333'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -8); ctx.stroke();
    const f = 1 + Math.sin(t * 11) * 0.12; ctx.fillStyle = '#ffcf6a'; ctx.beginPath(); ctx.moveTo(0, -15 * f); ctx.quadraticCurveTo(3.5, -9, 0, -7.5); ctx.quadraticCurveTo(-3.5, -9, 0, -15 * f); ctx.fill(); circ(ctx, 0, -9.5, 1.3, '#fff6d8');
  } else if (id === 'herzanhaenger') {
    ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -7); ctx.stroke(); circ(ctx, 0, -14, 1.5, null); ctx.stroke();
    heartPath(ctx, 0, 5, 9); ctx.fillStyle = '#a5643a'; ctx.fill(); ink(ctx);
    heartPath(ctx, 0, 4.6, 7.4); ctx.strokeStyle = '#fff4e6'; ctx.setLineDash([1.3, 1.2]); ctx.lineWidth = 0.9; ctx.stroke(); ctx.setLineDash([]);
    circ(ctx, 0, 1, 1.4, '#c8414b');
  }
}
function drawPostcard(ctx) {
  ctx.save(); ctx.rotate(-0.08);
  rr(ctx, -14, -10, 28, 20, 1.5); ctx.fillStyle = '#fbf3e6'; ctx.fill(); ink(ctx);
  ctx.fillStyle = '#2e4363'; ctx.fillRect(-12, -8, 17, 16);
  ctx.fillStyle = '#d7c9b0'; ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-10, -1); ctx.lineTo(-8.5, -7); ctx.lineTo(-7, -1); ctx.lineTo(-1, -1); ctx.lineTo(0.5, -7); ctx.lineTo(2, -1); ctx.lineTo(2, 8); ctx.fill();
  ctx.fillStyle = '#f2cf86'; for (let i = 0; i < 5; i++) circ(ctx, -11 + i * 4, 6, 0.8, '#f2cf86');
  ctx.fillStyle = '#c8414b'; ctx.fillRect(7, -8, 5, 6); ctx.strokeStyle = '#a99'; ctx.lineWidth = 0.6; for (const y of [2, 5]) { ctx.beginPath(); ctx.moveTo(7, y); ctx.lineTo(12.5, y); ctx.stroke(); }
  ctx.fillStyle = '#fff'; for (let i = 0; i < 8; i++) circ(ctx, -11 + (i * 5.3) % 16, -7 + (i * 3.1) % 14, 0.6, '#fff');
  ctx.restore();
}
function drawFrameIcon(ctx) {
  rr(ctx, -12, -12, 24, 24, 3); ctx.fillStyle = '#e6bd62'; ctx.fill(); ink(ctx);
  ctx.fillStyle = '#2e4363'; ctx.fillRect(-8, -8, 16, 16);
  ctx.fillStyle = '#fbe6a6'; for (const [x, y] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { starPath(ctx, x, y, 3.6, 1.6); ctx.fill(); }
  drawBrooch(ctx, 0, 11, 1.6);
  circ(ctx, 0, -1, 3, '#f7d9c4'); ctx.fillStyle = '#b8424a'; rr(ctx, -4, 2, 8, 6, 2); ctx.fill();
}
function drawVoucher(ctx) {
  rr(ctx, -14, -9, 28, 18, 1.5); ctx.fillStyle = '#f6ecda'; ctx.fill(); ink(ctx);
  ctx.strokeStyle = 'rgba(120,90,60,0.45)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(0, 2); ctx.lineTo(14, -9); ctx.stroke();
  circ(ctx, 0, 2, 4.5, '#b8424a'); starPath(ctx, 0, 2, 3, 1.3); ctx.fillStyle = '#f2cf86'; ctx.fill();
  ctx.fillStyle = '#476F5D'; ctx.fillRect(-14, 5, 28, 1.4);
}
// Carousel horse
export function drawHorse(ctx, x, y, col, t, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = col;
  ell(ctx, 0, -14, 15, 7, col); ink(ctx, 0.9, 0.5);
  ctx.beginPath(); ctx.moveTo(9, -16); ctx.quadraticCurveTo(14, -30, 20, -30); ctx.lineTo(23, -26); ctx.quadraticCurveTo(20, -24, 16, -16); ctx.closePath(); ctx.fill(); ink(ctx, 0.9, 0.5);
  ell(ctx, 21, -27, 5, 3.4, col); ink(ctx, 0.8, 0.5);
  ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.moveTo(12, -27); ctx.quadraticCurveTo(10, -22, 13, -17); ctx.lineTo(10, -17); ctx.quadraticCurveTo(8, -24, 12, -29); ctx.fill();
  ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const k = Math.sin(t * 3) * 0.3;
  for (const [lx, a] of [[-9, 0.4 + k], [-5, -0.2], [7, -0.5 - k], [11, 0.2]]) { ctx.beginPath(); ctx.moveTo(lx, -10); ctx.lineTo(lx + Math.sin(a) * 9, -10 + Math.cos(a) * 9); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-14, -15); ctx.quadraticCurveTo(-21, -12, -19, -4); ctx.strokeStyle = '#e8c35a'; ctx.lineWidth = 2.2; ctx.stroke();
  rr(ctx, -6, -22, 11, 5, 2); ctx.fillStyle = '#a7454d'; ctx.fill(); ctx.fillStyle = P.gold; ctx.fillRect(-6, -18, 11, 1.2);
  circ(ctx, 23, -28, 0.9, '#2a2024');
  ctx.restore();
}

// a little burlap money sack (tree-shake drop)
export function drawMoneyBag(ctx, x, y, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.45, 1.45);
  ell(ctx, 0, 0, 10, 3, 'rgba(14,20,40,0.3)');
  ctx.fillStyle = '#c9a473'; ctx.beginPath(); ctx.moveTo(-5, -13); ctx.quadraticCurveTo(-12, -9, -10, -3); ctx.quadraticCurveTo(-9, 1, 0, 1); ctx.quadraticCurveTo(9, 1, 10, -3); ctx.quadraticCurveTo(12, -9, 5, -13); ctx.closePath(); ctx.fill(); ink(ctx, 0.9);
  ctx.fillStyle = '#b48d5c'; ctx.beginPath(); ctx.moveTo(-5, -13); ctx.lineTo(-7, -18); ctx.lineTo(-2, -15.5); ctx.lineTo(0, -19); ctx.lineTo(2, -15.5); ctx.lineTo(7, -18); ctx.lineTo(5, -13); ctx.closePath(); ctx.fill(); ink(ctx, 0.7);
  ctx.strokeStyle = '#a5303c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-5.5, -13.2); ctx.lineTo(5.5, -13.2); ctx.stroke();
  circ(ctx, 0, -6, 4.3, '#f2d06b'); ctx.strokeStyle = '#a8792a'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = '#8f6420'; ctx.font = '800 6.5px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('€', 0, -5.7);
  const tw = (Math.sin(t * 4) + 1) / 2; ctx.globalAlpha = 0.5 + tw * 0.5; circ(ctx, 7, -15, 1 + tw * 0.6, '#fff8d0'); ctx.globalAlpha = 1;
  ctx.restore();
}
// a cute pastel gift box with a bow (tree-shake surprise)
export function drawCuteGift(ctx, x, y, t = 0, seed = 0) {
  const pal = [['#f6a9bd', '#fff4f7'], ['#9fd3c7', '#fffaf0'], ['#b8b1f0', '#fff8e8'], ['#f7d07a', '#d9485a']][seed % 4];
  ctx.save(); ctx.translate(x, y); ctx.scale(1.3, 1.3);
  ell(ctx, 0, 0, 11, 3, 'rgba(14,20,40,0.3)');
  const hop = Math.max(0, Math.sin(t * 3 + seed)) * 1.5; ctx.translate(0, -hop);
  rr(ctx, -9, -14, 18, 14, 2.5); ctx.fillStyle = pal[0]; ctx.fill(); ink(ctx, 0.9);
  rr(ctx, -10, -17, 20, 5, 2); ctx.fillStyle = pal[0]; ctx.fill(); ink(ctx, 0.8);
  ctx.fillStyle = pal[1]; ctx.fillRect(-1.6, -17, 3.2, 17);
  ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; for (const [px, py] of [[-6, -9], [5, -5], [-4, -3], [6, -11]]) circ(ctx, px, py, 1, '#fff'); ctx.globalAlpha = 1;
  ctx.fillStyle = pal[1]; ctx.beginPath(); ctx.ellipse(-4, -19.5, 4.2, 2.6, -0.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 0.6); ctx.beginPath(); ctx.ellipse(4, -19.5, 4.2, 2.6, 0.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 0.6); circ(ctx, 0, -18.5, 1.8, pal[1]); ink(ctx, 0.5);
  const tw = (Math.sin(t * 5 + seed) + 1) / 2; ctx.globalAlpha = tw; ctx.fillStyle = '#fffbe0'; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.lineTo(11 + Math.cos(a) * 2.6, -20 + Math.sin(a) * 2.6); ctx.lineTo(11 + Math.cos(a + 0.785) * 0.8, -20 + Math.sin(a + 0.785) * 0.8); } ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
}

// skate blades under the boots
export function drawBlades(ctx, x, y, dir, phase = 0) {
  const side = dir === 1 || dir === 2;
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#d8dde6'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  const feet = side ? [[-2 + 2.6, 0], [3 - 1.6, 0]] : [[-4.5, 0], [4.5, 0]];
  for (const [fx] of feet) { ctx.beginPath(); if (side) { ctx.moveTo(fx - 5, 0.5); ctx.lineTo(fx + 6, 0.5); ctx.quadraticCurveTo(fx + 8, 0.5, fx + 7, -1.5); } else { ctx.moveTo(fx, -1); ctx.lineTo(fx, 2.2); } ctx.stroke(); }
  ctx.restore();
}
// a Heinzelmännchen: a tiny Cologne house gnome who works at night
export function drawHeinzel(ctx, x, y, t, pose = 'sit', s = 1, wave = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(t * 3 + x) * 0.8, peek = pose === 'peekL' ? -1 : pose === 'peekR' ? 1 : 0;
  if (peek) ctx.rotate(peek * 0.18);
  if (pose !== 'roof' && pose !== 'lamp') ell(ctx, 0, 0, 7, 2.2, 'rgba(14,20,40,0.28)');
  // legs or sitting feet
  if (pose === 'sit' || pose === 'roof' || pose === 'lamp') { ctx.fillStyle = '#3a2a20'; ell(ctx, -3, -1, 2.4, 1.6, '#3a2a20'); ell(ctx, 3, -1, 2.4, 1.6, '#3a2a20'); }
  else { ctx.fillStyle = '#4a3a5a'; ctx.fillRect(-3, -5, 2.4, 4); ctx.fillRect(0.6, -5, 2.4, 4); ell(ctx, -2, -1, 2.2, 1.4, '#3a2a20'); ell(ctx, 2, -1, 2.2, 1.4, '#3a2a20'); }
  // body: brown jacket and a leather apron
  ctx.translate(0, bob);
  rr(ctx, -5.5, -14, 11, 10, 3.5); ctx.fillStyle = '#7a5032'; ctx.fill(); ink(ctx, 0.6, 0.5);
  rr(ctx, -3.5, -12, 7, 8, 1.5); ctx.fillStyle = '#c9a26a'; ctx.fill();
  // arms (one waves, or holds a little hammer)
  ctx.strokeStyle = '#7a5032'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-5, -12); ctx.lineTo(-7.5, -7); ctx.stroke();
  const ang = wave ? -2.2 + Math.sin(t * 14) * 0.5 : -0.6 + Math.sin(t * 2) * 0.1;
  ctx.beginPath(); ctx.moveTo(5, -12); ctx.lineTo(5 + Math.cos(ang + 1.57) * -1 + Math.sin(-ang) * 0 + 2.5, -12 + (wave ? -5 : 5)); ctx.stroke();
  if (!wave) { ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(7.5, -7); ctx.lineTo(10, -11); ctx.stroke(); ctx.fillStyle = '#7d7d86'; ctx.fillRect(8.6, -13, 3.6, 2.4); }
  // face, beard and big red cap
  circ(ctx, 0, -18, 4.6, '#f0c9a0'); ink(ctx, 0.5, 0.45);
  ctx.fillStyle = '#f2ece2'; ctx.beginPath(); ctx.moveTo(-4.2, -17.5); ctx.quadraticCurveTo(0, -9.5, 4.2, -17.5); ctx.quadraticCurveTo(0, -15.5, -4.2, -17.5); ctx.fill();
  circ(ctx, -1.6, -18.8, 0.65, '#2a1d14'); circ(ctx, 1.6, -18.8, 0.65, '#2a1d14'); circ(ctx, 0, -17.4, 1, '#e09070');
  ctx.globalAlpha = 0.45; circ(ctx, -3, -17, 1, '#ef8f9a'); circ(ctx, 3, -17, 1, '#ef8f9a'); ctx.globalAlpha = 1;
  ctx.fillStyle = '#c8323e'; ctx.beginPath(); ctx.moveTo(-5.4, -20); ctx.quadraticCurveTo(-3, -28, 3 + Math.sin(t * 2) * 0.8, -33); ctx.quadraticCurveTo(2, -26, 5.4, -20); ctx.closePath(); ctx.fill(); ink(ctx, 0.6, 0.45);
  rr(ctx, -5.8, -21.5, 11.6, 2.8, 1.4); ctx.fillStyle = '#8a5a36'; ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------ Funny costumed characters
const faceAt = (ctx, x, y, r, happy, blush = true) => {
  circ(ctx, x, y, r, '#f2cba8'); ink(ctx, 0.7, 0.45);
  if (happy) { ctx.strokeStyle = '#2a1d14'; ctx.lineWidth = 1.1; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(x + sx * r * 0.36, y - r * 0.1, r * 0.16, Math.PI, 0); ctx.stroke(); } }
  else { circ(ctx, x - r * 0.36, y - r * 0.1, r * 0.13, '#2a1d14'); circ(ctx, x + r * 0.36, y - r * 0.1, r * 0.13, '#2a1d14'); }
  ctx.strokeStyle = '#7a3d2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y + r * 0.18, r * 0.3, 0.15, Math.PI - 0.15); ctx.stroke();
  if (blush) { ctx.globalAlpha = 0.5; circ(ctx, x - r * 0.6, y + r * 0.2, r * 0.18, '#ef8f9a'); circ(ctx, x + r * 0.6, y + r * 0.2, r * 0.18, '#ef8f9a'); ctx.globalAlpha = 1; }
};
const waddleFeet = (ctx, ph, col = '#3a2a20', spread = 6) => { const a = Math.sin(ph) * 2.4; ell(ctx, -spread, -2 - Math.max(0, a), 4.4, 2.8, col); ink(ctx, 0.6, 0.4); ell(ctx, spread, -2 - Math.max(0, -a), 4.4, 2.8, col); ink(ctx, 0.6, 0.4); };
export function drawCostume(ctx, kind, x, y, t, dir = 0, walking = true, happy = false, look) {
  const back = dir === 3, flip = dir === 1 ? -1 : 1, ph = walking ? t * 7 : 0;
  const bob = happy ? -Math.abs(Math.sin(t * 9)) * 5 : walking ? -Math.abs(Math.sin(ph)) * 2 : Math.sin(t * 2) * 0.5;
  if (kind === 'reindeer' || kind === 'elf') {
    // a person in a onesie: drawn with the normal character, then the costume bits on top
    const L = look || { hair: 2, hairColor: 2, skin: 1, face: 1, coat: 2, scarf: 2, hat: 0 };
    const coat = kind === 'reindeer' ? { c: '#8f5f3c', d: '#6b4228', n: 'long' } : { c: '#3f8f5a', d: '#2c6a42', n: 'long' };
    drawChar(ctx, L, { x, y, dir, t, anim: happy ? 'happy' : walking ? 'walk' : 'idle', phase: ph, coat, seed: 9, eq: {} });
    const hy = y - 47 + bob * 0.6;
    ctx.save(); ctx.translate(x, hy); ctx.scale(flip, 1);
    if (kind === 'reindeer') {
      ctx.strokeStyle = '#6b4228'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 6, -11); ctx.lineTo(sx * 11, -24); ctx.moveTo(sx * 9, -19); ctx.lineTo(sx * 15, -21); ctx.moveTo(sx * 10.5, -23); ctx.lineTo(sx * 9, -29); ctx.stroke(); }
      for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 11, -8); ctx.rotate(sx * 0.7); ell(ctx, 0, 0, 3, 5, '#8f5f3c'); ink(ctx, 0.6, 0.4); ell(ctx, 0, 0.5, 1.4, 3, '#e8b8a8'); ctx.restore(); }
      if (!back) { const glow = 0.75 + 0.25 * Math.sin(t * 5); circ(ctx, dir === 0 ? 0 : 9, 2, 3.4, `rgba(230,40,50,${glow})`); circ(ctx, (dir === 0 ? 0 : 9) - 1, 1, 1, 'rgba(255,255,255,0.8)'); }
    } else {
      for (const sx of dir === 0 || back ? [-1, 1] : [-1]) { ctx.fillStyle = '#f2cba8'; ctx.beginPath(); ctx.moveTo(sx * 9, -2); ctx.lineTo(sx * 18, -9); ctx.lineTo(sx * 10, 3); ctx.closePath(); ctx.fill(); ink(ctx, 0.6, 0.4); }
      ctx.fillStyle = '#3f8f5a'; ctx.beginPath(); ctx.moveTo(-11, -8); ctx.quadraticCurveTo(-4, -26, 12, -32 + Math.sin(t * 3) * 2); ctx.quadraticCurveTo(4, -18, 11, -8); ctx.closePath(); ctx.fill(); ink(ctx, 0.8, 0.45);
      rr(ctx, -12, -11, 24, 5, 2.5); ctx.fillStyle = '#c8323e'; ctx.fill(); circ(ctx, 12, -32 + Math.sin(t * 3) * 2, 2.6, '#f2cf6a'); ink(ctx, 0.5, 0.5);
    }
    ctx.restore();
    if (kind === 'elf') for (const sx of [-1, 1]) { ctx.fillStyle = '#3f8f5a'; ctx.beginPath(); ctx.moveTo(x + sx * 5, y - 1); ctx.quadraticCurveTo(x + sx * 13, y, x + sx * 13, y - 6); ctx.lineTo(x + sx * 9, y - 4); ctx.closePath(); ctx.fill(); circ(ctx, x + sx * 13, y - 6.5, 1.4, '#f2cf6a'); }
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  ell(ctx, 0, 0, 15, 4.6, 'rgba(14,20,40,0.32)');
  if (kind === 'tree') {
    waddleFeet(ctx, ph, '#4a3528', 5); ctx.translate(0, bob);
    ctx.fillStyle = '#5a3b26'; ctx.fillRect(-4, -12, 8, 8);
    const tiers = [[-12, 22, -36], [-30, 18, -54], [-46, 13, -70]];
    for (const [yb, w, yt] of tiers) { ctx.beginPath(); ctx.moveTo(0, yt); ctx.lineTo(-w, yb); ctx.quadraticCurveTo(0, yb + 6, w, yb); ctx.closePath(); const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#5e8f6e'); g.addColorStop(1, '#2c4d3c'); ctx.fillStyle = g; ctx.fill(); ink(ctx, 0.8, 0.45); ctx.fillStyle = '#eef2f8'; ell(ctx, -w * 0.3, yb - 1, w * 0.4, 2, '#eef2f8'); }
    for (const [ox, oy, c] of [[-12, -18, '#c8414b'], [10, -22, '#e7b94f'], [-6, -40, '#4d6c9c'], [7, -44, '#c8414b'], [0, -27, '#f6efe0']]) { circ(ctx, ox, oy, 2.6, c); ink(ctx, 0.4, 0.4); }
    if (!back) faceAt(ctx, 0, -33, 7.5, happy);
    for (const sx of [-1, 1]) { ctx.strokeStyle = '#2c4d3c'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx * 18, -20); ctx.lineTo(sx * 25, -26 + (happy ? -8 : Math.sin(t * 3 + sx) * 2)); ctx.stroke(); }
    starPath(ctx, 0, -73, 6.5, 2.8); ctx.fillStyle = '#f2cf6a'; ctx.fill(); ink(ctx, 0.5, 0.5);
  } else if (kind === 'gingerbread') {
    waddleFeet(ctx, ph, '#a8693a', 6); ctx.translate(0, bob);
    ctx.fillStyle = '#b8743f';
    ctx.beginPath(); ctx.ellipse(0, -22, 14, 17, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 0.8, 0.45);
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 13, -28); ctx.rotate(sx * (happy ? -0.9 : -0.2 + Math.sin(t * 3) * 0.15)); rr(ctx, -4, -4, 15 * sx > 0 ? 15 : 15, 8, 4); ctx.restore(); ctx.save(); ctx.translate(sx * 12, -28); ctx.rotate(sx * (happy ? -0.9 : 0.25)); ell(ctx, sx * 8, 0, 8, 4.5, '#b8743f'); ink(ctx, 0.7, 0.45); ctx.strokeStyle = '#fff8ee'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx * 12, -3); ctx.quadraticCurveTo(sx * 14, 0, sx * 12, 3); ctx.stroke(); ctx.restore(); }
    ctx.strokeStyle = '#fff8ee'; ctx.lineWidth = 1.4; ctx.setLineDash([2, 1.6]); ctx.beginPath(); ctx.ellipse(0, -22, 11, 14, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    for (const [by, c] of [[-26, '#d23a48'], [-19, '#4f8f5a'], [-12, '#e7b94f']]) { circ(ctx, 0, by, 2.4, c); ink(ctx, 0.4, 0.4); }
    circ(ctx, 0, -47, 11, '#b8743f'); ink(ctx, 0.8, 0.45);
    if (!back) { ctx.fillStyle = '#fff8ee'; circ(ctx, -4, -49, 1.6, '#fff8ee'); circ(ctx, 4, -49, 1.6, '#fff8ee'); ctx.strokeStyle = '#fff8ee'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, -46, 4.6, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.globalAlpha = 0.5; circ(ctx, -7, -45, 1.8, '#ef8f9a'); circ(ctx, 7, -45, 1.8, '#ef8f9a'); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#c8323e'; ctx.beginPath(); ctx.moveTo(-6, -55); ctx.lineTo(-12, -59); ctx.lineTo(-12, -51); ctx.closePath(); ctx.moveTo(-6, -55); ctx.lineTo(0, -59); ctx.lineTo(0, -51); ctx.closePath(); ctx.fill();
  } else if (kind === 'sausage') {
    waddleFeet(ctx, ph, '#7a3d22', 5); ctx.translate(0, bob);
    rr(ctx, -15, -46, 8, 42, 4); ctx.fillStyle = '#e2b26a'; ctx.fill(); ink(ctx, 0.7, 0.45);
    rr(ctx, -9, -64, 18, 62, 9); const g = ctx.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#c4603a'); g.addColorStop(0.6, '#a84a2c'); g.addColorStop(1, '#7c3220'); ctx.fillStyle = g; ctx.fill(); ink(ctx, 0.8, 0.45);
    ctx.strokeStyle = '#f2c94a'; ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = 0; i < 9; i++) ctx.lineTo((i % 2 ? 5 : -5), -18 - i * 3.6); ctx.stroke();
    rr(ctx, 7, -46, 8, 42, 4); ctx.fillStyle = '#ecbe78'; ctx.fill(); ink(ctx, 0.7, 0.45);
    if (!back) { circ(ctx, -3, -54, 1.4, '#2a1d14'); circ(ctx, 3, -54, 1.4, '#2a1d14'); ctx.strokeStyle = '#3a1a10'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0, -51, 3, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.globalAlpha = 0.5; circ(ctx, -6, -51, 1.6, '#ef8f9a'); circ(ctx, 6, -51, 1.6, '#ef8f9a'); ctx.globalAlpha = 1; }
    for (const sx of [-1, 1]) { ctx.strokeStyle = '#a84a2c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx * 15, -32); ctx.lineTo(sx * 21, -38 + (happy ? -10 : Math.sin(t * 4 + sx) * 3)); ctx.stroke(); }
    ell(ctx, 0, -66, 6, 2.2, '#f6f1e6');
  } else if (kind === 'present') {
    waddleFeet(ctx, ph, '#2c3446', 6); ctx.translate(0, bob);
    rr(ctx, -15, -38, 30, 32, 3); ctx.fillStyle = '#c8323e'; ctx.fill(); ink(ctx, 0.9, 0.45);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-13, -36, 6, 28);
    ctx.fillStyle = '#e7b94f'; ctx.fillRect(-2.5, -38, 5, 32); ctx.fillRect(-15, -24, 30, 5);
    for (const sx of [-1, 1]) { ctx.strokeStyle = '#c8323e'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx * 15, -28); ctx.lineTo(sx * 21, -33 + (happy ? -9 : Math.sin(t * 3 + sx) * 2)); ctx.stroke(); }
    if (!back) faceAt(ctx, 0, -46, 8.5, happy); else circ(ctx, 0, -46, 8.5, '#6b4228');
    ctx.fillStyle = '#6b4228'; ctx.beginPath(); ctx.arc(0, -48, 8.8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e7b94f'; ctx.beginPath(); ctx.ellipse(-5, -57, 5.5, 3.4, -0.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 0.6, 0.45); ctx.beginPath(); ctx.ellipse(5, -57, 5.5, 3.4, 0.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 0.6, 0.45); circ(ctx, 0, -56, 2.4, '#d9a434');
    rr(ctx, -9, -39, 18, 7, 2); ctx.fillStyle = '#fff8ee'; ctx.fill(); ctx.fillStyle = '#9a3640'; ctx.font = '700 4.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (!back) ctx.fillText('Für dich', 0, -35.4);
  } else if (kind === 'penguin') {
    const a = Math.sin(ph) * 0.12; ctx.rotate(a);
    ell(ctx, -5, -1, 5, 2.6, '#f0a23a'); ink(ctx, 0.5, 0.4); ell(ctx, 5, -1, 5, 2.6, '#f0a23a'); ink(ctx, 0.5, 0.4);
    ctx.translate(0, bob);
    ctx.beginPath(); ctx.ellipse(0, -24, 15, 22, 0, 0, Math.PI * 2); ctx.fillStyle = '#2c3446'; ctx.fill(); ink(ctx, 0.9, 0.45);
    if (!back) { ctx.beginPath(); ctx.ellipse(0, -20, 10, 16, 0, 0, Math.PI * 2); ctx.fillStyle = '#f6f3ee'; ctx.fill(); }
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 14, -26); ctx.rotate(sx * (happy ? -1.2 : 0.3 + Math.sin(t * 6 + sx) * 0.25)); ell(ctx, 0, 6, 3.6, 9, '#2c3446'); ctx.restore(); }
    if (!back) { ell(ctx, -4.5, -36, 3.4, 3.8, '#f6f3ee'); ell(ctx, 4.5, -36, 3.4, 3.8, '#f6f3ee'); circ(ctx, -4, -36, 1.5, '#1d2230'); circ(ctx, 4, -36, 1.5, '#1d2230'); ctx.fillStyle = '#f0a23a'; ctx.beginPath(); ctx.moveTo(-3, -31.5); ctx.lineTo(3, -31.5); ctx.lineTo(0, -27.5); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.5; circ(ctx, -8, -31, 1.8, '#ef8f9a'); circ(ctx, 8, -31, 1.8, '#ef8f9a'); ctx.globalAlpha = 1; }
    rr(ctx, -12, -28, 24, 5, 2.5); ctx.fillStyle = '#c8323e'; ctx.fill(); ctx.fillStyle = '#f6efe0'; for (const sx of [-8, -2, 4]) ctx.fillRect(sx, -28, 2, 5);
    ctx.fillStyle = '#c8323e'; ctx.fillRect(6, -25, 4, 9);
    ctx.fillStyle = '#4d6c9c'; ctx.beginPath(); ctx.arc(0, -42, 11, Math.PI, 0); ctx.fill(); circ(ctx, 0, -54, 3.4, '#f6efe0');
  }
  ctx.restore();
}

// ------------------------------------------------------------ Schwenkgrill: a round grate swinging on chains over a wood fire
const steakAt = (ctx, x, y, r, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2); const g = ctx.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#8a4a28'); g.addColorStop(1, '#5e2e18'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(30,10,5,0.7)'; ctx.lineWidth = 0.9; for (const k of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(-r * 0.7, k * r); ctx.lineTo(r * 0.7, k * r - r * 0.25); ctx.stroke(); } ctx.fillStyle = 'rgba(255,220,180,0.25)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.18, r * 0.3, r * 0.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
const skewerAt = (ctx, x, y, len, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = '#c9a26a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-len / 2 - 4, 0); ctx.lineTo(len / 2 + 2, 0); ctx.stroke(); const cs = ['#7a3d20', '#c8323e', '#7a3d20', '#e8d6a0', '#6b3218', '#4f8f5a', '#7a3d20']; for (let i = 0; i < 6; i++) { const cx = -len / 2 + (i + 0.5) * len / 6; rr(ctx, cx - 2.4, -2.6, 4.8, 5.2, 1.6); ctx.fillStyle = cs[i % cs.length]; ctx.fill(); } ctx.restore(); };
export function drawSchwenkgrill(ctx, x, y, t) {
  const sw = Math.sin(t * 0.9) * 5, gx = x + sw, gy = y - 44, apx = x, apy = y - 130;
  ctx.save(); ctx.lineCap = 'round';
  ell(ctx, x, y + 2, 58, 12, 'rgba(14,20,40,0.32)');
  // back leg of the tripod
  ctx.strokeStyle = '#5a5f68'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x + 4, y - 16); ctx.lineTo(apx, apy); ctx.stroke();
  // fire bowl on short legs, glowing embers and flickering flames
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 3; for (const sx of [-26, 26]) { ctx.beginPath(); ctx.moveTo(x + sx, y - 12); ctx.lineTo(x + sx * 1.15, y); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(x, y - 13, 40, 11, 0, 0, Math.PI); ctx.lineTo(x - 40, y - 13); ctx.fillStyle = '#26262c'; ctx.fill();
  const eg = ctx.createRadialGradient(x, y - 15, 2, x, y - 15, 38); eg.addColorStop(0, '#ffd27a'); eg.addColorStop(0.45, '#f07a2a'); eg.addColorStop(1, '#6a1c10');
  ctx.beginPath(); ctx.ellipse(x, y - 15, 36, 8.5, 0, 0, Math.PI * 2); ctx.fillStyle = eg; ctx.fill();
  for (let i = 0; i < 9; i++) { const fx = x - 28 + i * 7, h = 9 + Math.abs(Math.sin(t * 7 + i * 1.7)) * 13; const fg = ctx.createLinearGradient(0, y - 15, 0, y - 15 - h); fg.addColorStop(0, 'rgba(255,190,80,0.95)'); fg.addColorStop(1, 'rgba(255,110,40,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(fx - 4, y - 14); ctx.quadraticCurveTo(fx - 3, y - 15 - h * 0.6, fx + Math.sin(t * 9 + i) * 2, y - 15 - h); ctx.quadraticCurveTo(fx + 3, y - 15 - h * 0.6, fx + 4, y - 14); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 6; i++) circ(ctx, x - 20 + ((i * 13 + t * 30) % 40), y - 20 - ((t * 40 + i * 17) % 40), 0.9, `rgba(255,${180 + i * 10},90,${0.8 - ((t * 40 + i * 17) % 40) / 50})`);
  ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 13, 40, 11, 0, 0, Math.PI * 2); ctx.stroke();
  // chains from the top of the tripod to the grate
  ctx.strokeStyle = '#9aa0aa'; ctx.lineWidth = 1.1; ctx.setLineDash([2.4, 1.6]);
  for (const [cx, cy] of [[gx - 46, gy + 1], [gx + 46, gy + 1], [gx, gy - 13]]) { ctx.beginPath(); ctx.moveTo(apx, apy + 6); ctx.lineTo(cx, cy); ctx.stroke(); }
  ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(apx, apy); ctx.lineTo(apx, apy + 8); ctx.stroke();
  // the round grate with a crumpled foil rim, full of skewers, steaks and a tray of sauerkraut
  ctx.beginPath(); ctx.ellipse(gx, gy, 52, 16, 0, 0, Math.PI * 2); const fr = ctx.createLinearGradient(gx - 52, 0, gx + 52, 0); fr.addColorStop(0, '#c9ced8'); fr.addColorStop(0.5, '#f4f6fa'); fr.addColorStop(1, '#aab0bb'); ctx.fillStyle = fr; ctx.fill();
  ctx.beginPath(); ctx.ellipse(gx, gy - 1, 46, 13, 0, 0, Math.PI * 2); ctx.fillStyle = '#2b2522'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(160,160,170,0.5)'; ctx.lineWidth = 0.7; for (let k = -44; k <= 44; k += 6) { ctx.beginPath(); ctx.moveTo(gx + k, gy - 14); ctx.lineTo(gx + k, gy + 12); ctx.stroke(); }
  for (let i = 0; i < 6; i++) skewerAt(ctx, gx - 30 + (i % 2) * 6, gy - 9 + i * 3.4, 26, -0.08);
  ctx.fillStyle = '#c9ced8'; rr(ctx, gx - 8, gy - 7, 16, 11, 2); ctx.fill(); ctx.fillStyle = '#efe0a0'; for (let i = 0; i < 18; i++) { ctx.fillRect(gx - 6 + (i * 2.3) % 12, gy - 5 + (i * 1.7) % 7, 2.4, 0.9); }
  for (const [ox, oy, r, ro] of [[16, -6, 7, 0.2], [30, -3, 7.5, -0.3], [20, 4, 7, 0.5], [36, 5, 6, 0.1], [8, 6, 5.5, -0.2]]) steakAt(ctx, gx + ox, gy + oy, r, ro);
  ctx.restore();
  ctx.strokeStyle = '#8a909a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(gx, gy, 52, 16, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; circ(ctx, gx + Math.cos(a) * 50, gy + Math.sin(a) * 15, 2.2, i % 2 ? '#e8ecf2' : '#c3c9d2'); }
  // front legs of the tripod
  ctx.strokeStyle = '#6a707a'; ctx.lineWidth = 3.6; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sx * 54, y + 2); ctx.lineTo(apx, apy); ctx.stroke(); }
  ctx.fillStyle = '#4a4f58'; circ(ctx, apx, apy, 3.6, '#4a4f58');
  // smoke drifting up from the meat
  for (let i = 0; i < 7; i++) { const k = ((t * 0.32 + i / 7) % 1), px = gx - 10 + Math.sin(k * 6 + i) * 10 + k * 46, py = gy - 10 - k * 130, r = 7 + k * 24; ctx.fillStyle = `rgba(225,225,232,${0.32 * (1 - k)})`; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

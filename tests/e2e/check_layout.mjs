import * as D from '../../shared/data.js';
const issues = [];
const hs = D.HUTS.map((h) => [h.x - 70, h.y - 62, h.x + 70, h.y - 6]);
const inR = (r, x, y, m = 0) => x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m;
const others = D.SOLIDS.filter((s) => !hs.some((h) => h.every((v, i) => v === s[i])));
hs.forEach((h, i) => {
  const n = D.HUTS[i].sign;
  for (const o of others) if (h[0] < o[2] + 8 && h[2] > o[0] - 8 && h[1] < o[3] + 8 && h[3] > o[1] - 8) issues.push(`${n}: overlaps solid ${o}`);
  hs.forEach((g, j) => { if (j > i && h[0] < g[2] + 30 && h[2] > g[0] - 30 && h[1] < g[3] + 20 && h[3] > g[1] - 20) issues.push(`${n}: too close to ${D.HUTS[j].sign}`); });
  const pts = [...D.SEATS.map((s) => [s.x, s.y, 'seat']), ...D.ANGEL_SPOTS.map((a) => [a.x, a.y, 'angel ' + a.n]), ...D.DOG_SPOTS.map((a) => [a.x, a.y, 'dog']), ...D.SAX_CROWD.map((a) => [a.x, a.y, 'saxcrowd']), [D.SAX.x, D.SAX.y, 'sax'], ...D.SNOW_SITE.slots.map((a) => [a.x, a.y, 'snow']), ...D.CROWD.map((a) => [a.x, a.y, 'crowd']), ...D.STALLS.map((s) => [s.x, s.y + 40, 'front ' + s.id]), ...D.BOOTHS.map((s) => [s.x, s.y + 40, 'front ' + s.id]), [D.DOG_OWNER.x, D.DOG_OWNER.y, 'dogowner'], [D.KOELSCH.post.x, D.KOELSCH.post.y, 'köbespost'], [D.KOELSCH.sign.x, D.KOELSCH.sign.y, 'kölschsign'], [D.CAROUSEL.exit.x, D.CAROUSEL.exit.y, 'carousel exit']];
  for (const [x, y, k] of pts) if (inR(h, x, y, 26)) issues.push(`${n}: near ${k} (${x},${y})`);
  if (Math.hypot(D.HUTS[i].x - D.KOELSCH.x, D.HUTS[i].y - 30 - D.KOELSCH.y) < D.KOELSCH.r + 20) issues.push(`${n}: inside Kölsch corner`);
  const segs = (path, loop, tag) => { for (let k = 0; k < path.length - (loop ? 0 : 1); k++) { const a = path[k], b = path[(k + 1) % path.length]; for (let u = 0; u <= 1; u += 0.01) { const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; if (inR(h, x, y, 14)) { issues.push(`${n}: on ${tag} path at (${x | 0},${y | 0})`); return; } } } };
  D.STROLLERS.forEach((s, k) => segs(s.path, true, 'stroller' + k)); segs(D.PARADE, false, 'parade');
});
// reachability: BFS on a 10px grid from spawn
const G = 10, W = Math.ceil(D.WORLD.W / G), H = Math.ceil(D.WORLD.H / G), seen = new Uint8Array(W * H);
const q = [[Math.round(1200 / G), Math.round(1210 / G)]]; seen[q[0][1] * W + q[0][0]] = 1;
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ny * W + nx]) continue; if (D.blocked(nx * G, ny * G)) continue; seen[ny * W + nx] = 1; q.push([nx, ny]); } }
const reach = (x, y) => { for (let r = 0; r < 4; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) { const gx = Math.round(x / G) + dx, gy = Math.round(y / G) + dy; if (seen[gy * W + gx]) return true; } return false; };
for (const s of [...D.STALLS, ...D.BOOTHS]) if (!reach(s.x, s.y + 40)) issues.push('unreachable front of ' + s.id);
for (const s of D.SEATS) if (!reach(s.x, s.y + 12)) issues.push('unreachable seat ' + s.x + ',' + s.y);
for (const a of D.ANGEL_SPOTS) if (!reach(a.x, a.y)) issues.push('unreachable angel ' + a.n);
if (!reach(D.TREE.x, D.TREE.y + 90)) issues.push('tree unreachable');
for (const hz of D.HEINZEL) if (!reach(hz.gx, hz.gy)) issues.push('unreachable heinzel ' + hz.id);
if (!reach(D.RINK.x, D.RINK.y)) issues.push('rink unreachable');
if (!reach((D.FIGHT.x0 + D.FIGHT.x1) / 2, (D.FIGHT.y0 + D.FIGHT.y1) / 2)) issues.push('snowfield unreachable');
for (const r of D.REGULARS) if (!reach(r.x, r.y)) issues.push('regular unreachable');
if (!reach(D.CHOIR_ZONE.x, D.CHOIR_ZONE.y)) issues.push('choir zone unreachable');
if (!reach(D.CAROUSEL.exit.x, D.CAROUSEL.exit.y)) issues.push('carousel unreachable');
console.log(issues.length ? issues.join('\n') : 'layout OK');

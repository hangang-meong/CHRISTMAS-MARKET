window.walkTo = async (tx, ty) => {
  const D = await import('/shared/data.js'); const g = __domnacht; const S = 20;
  const key = (x, y) => x + ',' + y, sx = Math.round(g.local.x / S), sy = Math.round(g.local.y / S), ex = Math.round(tx / S), ey = Math.round(ty / S);
  const prev = new Map([[key(sx, sy), null]]), q = [[sx, sy]];
  while (q.length) { const [x, y] = q.shift(); if (x === ex && y === ey) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, k = key(nx, ny); if (prev.has(k) || D.blocked(nx*S, ny*S, 9)) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
  const path = []; let c = [ex, ey]; if (!prev.has(key(ex, ey))) return 'nopath';
  while (c) { path.unshift(c); c = prev.get(key(c[0], c[1])); }
  for (const [x, y] of path) { const wx = x*S, wy = y*S; while (Math.hypot(wx - g.local.x, wy - g.local.y) > 1) { const dx = wx - g.local.x, dy = wy - g.local.y, d = Math.hypot(dx, dy), st = Math.min(d, 6); g.local.x += dx/d*st; g.local.y += dy/d*st; g.local.d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0; await new Promise(r => setTimeout(r, 16)); } }
  g.local.x = tx; g.local.y = ty; await new Promise(r => setTimeout(r, 200)); return 'ok';
};

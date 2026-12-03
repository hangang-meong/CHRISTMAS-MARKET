// Deterministic mini-game patterns shared by server (validation) and client (rendering)
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SHOOT = {
  W: 1000, H: 600, dur: 45000, ammo: 5, refill: 1000,
  lanes: [215, 345, 475],
  types: {
    snowman: { pts: 10, r: 44 }, nutcracker: { pts: 20, r: 40 }, reindeer: { pts: 30, r: 42 },
    bell: { pts: 50, r: 30 }, santa: { pts: 100, r: 40 },
  },
};

export function shootPattern(seed) {
  const R = rng(seed);
  const out = [];
  let t = 700, id = 0;
  while (t < SHOOT.dur - 1500) {
    const ph = t < 15000 ? 0 : t < 30000 ? 1 : 2;
    const r = R();
    let type;
    if (ph === 0) type = r < 0.55 ? 'snowman' : r < 0.9 ? 'nutcracker' : 'bell';
    else if (ph === 1) type = r < 0.28 ? 'snowman' : r < 0.55 ? 'nutcracker' : r < 0.85 ? 'reindeer' : 'bell';
    else type = r < 0.18 ? 'nutcracker' : r < 0.5 ? 'reindeer' : r < 0.78 ? 'bell' : r < 0.9 ? 'snowman' : 'santa';
    const lane = Math.floor(R() * 3);
    let life = ph === 0 ? 1700 + R() * 600 : ph === 1 ? 1300 + R() * 500 : 1000 + R() * 400;
    let m = 'pop', xa = 110 + R() * 780, xb = xa, y = SHOOT.lanes[lane];
    if (type === 'reindeer' || (ph === 1 && R() < 0.5) || (ph === 2 && R() < 0.75)) {
      m = ph === 2 && R() < 0.5 ? 'zig' : 'slide';
      const d = R() < 0.5 ? 1 : -1;
      xa = d > 0 ? -50 : 1050; xb = d > 0 ? 1050 : -50;
    } else if (ph === 0 && R() < 0.3) m = 'bob';
    if (type === 'santa') { m = 'fly'; life = 1400; y = 120; const d = R() < 0.5 ? 1 : -1; xa = d > 0 ? -60 : 1060; xb = -xa + 1000; }
    out.push({ id: id++, type, t0: t, t1: t + life, m, xa, xb, y, lane });
    t += ph === 0 ? 720 + R() * 380 : ph === 1 ? 520 + R() * 260 : 400 + R() * 220;
  }
  return out;
}

export function shootPos(tg, t) {
  if (t < tg.t0 || t > tg.t1) return null;
  const life = tg.t1 - tg.t0, u = (t - tg.t0) / life;
  let x = tg.xa, y = tg.y, s = 1;
  if (tg.m === 'pop' || tg.m === 'bob') {
    s = Math.min(1, (t - tg.t0) / 160, (tg.t1 - t) / 160);
    if (tg.m === 'bob') y += Math.sin(u * Math.PI * 4) * 14;
  } else {
    x = tg.xa + (tg.xb - tg.xa) * u;
    if (tg.m === 'zig') y += Math.sin(u * Math.PI * 5) * 48;
    if (tg.m === 'fly') y += Math.sin(u * Math.PI * 3) * 22;
  }
  return { x, y, s: Math.max(0, s) };
}

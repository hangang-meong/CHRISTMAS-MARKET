// DOMNACHT — shared game data (used by server and client)
export const WORLD = { W: 2400, H: 1900, top: 520, bottom: 1860, left: 40, right: 2360 };
export const START_CENTS = 5000;
export const DEPOSIT = 300;
export const MAX_PLAYERS = 6;
export const WALK = 118, RUN = 205;

export const FOODS = {
  gluehwein:     { price: 500, portions: 4, drink: true, hot: true },
  kinderpunsch:  { price: 350, portions: 4, drink: true, hot: true },
  bratwurst:     { price: 450, portions: 4 },
  reibekuchen:   { price: 400, portions: 3 },
  mandeln:       { price: 300, portions: 5 },
  lebkuchenherz: { price: 600, portions: 4, wear: true },
  stollen:       { price: 400, portions: 3 },
  koelsch:       { price: 300, portions: 3, drink: true, beer: true },
};
export const MUG_DESIGNS = ['red', 'dom', 'boot', 'snowman', 'reindeer', 'star', 'ginger', 'tree'];
export const ALL_MUGS = [...MUG_DESIGNS, 'angel'];
export const SOUVENIRS = {
  nussknacker: { price: 1200 }, dommini: { price: 900 }, spieluhr: { price: 1400 },
  rentier: { price: 600 }, schneekugel: { price: 800 }, kerze: { price: 500 }, herzanhaenger: { price: 400 },
};
// Shaking the big tree: three money bags (€0.50–€10) and now and then a cute little gift
export const TREE_SHAKE = { cooldown: 30000, bags: 3, min: 50, max: 1000, giftChance: 0.35 };
export const TREE_GIFTS = ['teddy', 'tannenmaus', 'pinguin', 'glaskugel'];
export const VOUCHER_GIFTS = ['lebkuchenherz', 'schneekugel', 'spieluhr'];
export const LOOK_RANGES = { hair: 6, hairColor: 8, skin: 6, face: 5, coat: 6, scarf: 8, hat: 7 };

export const STALLS = [
  { id: 'gluehwein', x: 720, y: 730, items: ['gluehwein', 'koelsch'], sign: 'Glühwein', vendor: 0, roof: '#A7454D' },
  { id: 'punsch', x: 1680, y: 730, items: ['kinderpunsch'], sign: 'Kinderpunsch', vendor: 1, roof: '#A7454D' },
  { id: 'wurst', x: 410, y: 1040, items: ['bratwurst'], sign: 'Bratwurst', vendor: 2, roof: '#A7454D' },
  { id: 'reibe', x: 1990, y: 1040, items: ['reibekuchen'], sign: 'Reibekuchen', vendor: 3, roof: '#A7454D' },
  { id: 'mandeln', x: 410, y: 1350, items: ['mandeln'], sign: 'Gebrannte Mandeln', vendor: 4, roof: '#A7454D' },
  { id: 'baecker', x: 1990, y: 1350, items: ['lebkuchenherz', 'stollen'], sign: 'Lebkuchen & Stollen', vendor: 5, roof: '#A7454D' },
  { id: 'kleider', x: 1990, y: 730, items: ['nordic', 'goldbobble', 'reindeerhat', 'fluffmuffs', 'xmasscarf', 'flakescarf', 'redmittens', 'goldmittens', 'ribbon', 'sparkle'], sign: 'Mützen & Schals', vendor: 8, roof: '#7a4a6e', wear: true },
  { id: 'souvenir', x: 1200, y: 1660, items: Object.keys(SOUVENIRS), sign: 'Souvenirs', vendor: 6, roof: '#476F5D', souvenir: true, wide: true },
];
export const HOT_STALLS = ['gluehwein', 'punsch'];
export const BOOTHS = [
  { id: 'shoot', x: 720, y: 1660, sign: 'Sternenschießen' },
  { id: 'memory', x: 1680, y: 1660, sign: 'Geschenke-Memory' },
];
export const TREE = { x: 1200, y: 1010 };
export const CAROUSEL = { x: 1620, y: 1235, r: 96, seats: 8, period: 24000, exit: { x: 1620, y: 1330 } };

export const BENCHES = [
  { x: 700, y: 1175 }, { x: 870, y: 1175 }, { x: 1030, y: 1110 }, { x: 1370, y: 1110 },
  { x: 1100, y: 1480 }, { x: 1300, y: 1480 }, { x: 1080, y: 640 }, { x: 1320, y: 640 },
];
export const TABLES = [{ x: 700, y: 1310 }, { x: 880, y: 1310 }, { x: 560, y: 760 }, { x: 1840, y: 1520 },
  // standing tables in front of the stalls (the Kölsch corner at the Glühwein stand, and a few more)
  { x: 625, y: 848 }, { x: 815, y: 848 }, { x: 720, y: 930 }, { x: 1595, y: 848 }, { x: 1765, y: 848 }, { x: 505, y: 1138 }, { x: 1895, y: 1138 }];
// Kölsch corner: where the Köbes swaps empty Stangen for fresh ones
export const KOELSCH = { x: 720, y: 850, r: 270, post: { x: 878, y: 800 }, sign: { x: 958, y: 912 }, refill: 250 };
export const VERSION = 16; // bump when shared rules change; the client warns if its files disagree
export const LAMPS = [
  { x: 560, y: 900 }, { x: 1840, y: 900 }, { x: 560, y: 1500 }, { x: 960, y: 560 }, { x: 1440, y: 560 },
  { x: 960, y: 1420 }, { x: 1440, y: 1420 }, { x: 2240, y: 1600, deco: true }, { x: 200, y: 1200 }, { x: 2210, y: 1180 },
];
export const SNOWMEN = [{ x: 300, y: 1660 }, { x: 2245, y: 880 }];
export const SIGNPOST = { x: 1200, y: 1300 };
export const WEARS = {
  nordic: { slot: 'hat', price: 1400 }, goldbobble: { slot: 'hat', price: 1800 }, reindeerhat: { slot: 'hat', price: 1600 }, fluffmuffs: { slot: 'hat', price: 1200 },
  xmasscarf: { slot: 'scarf', price: 1000 }, flakescarf: { slot: 'scarf', price: 1200 },
  redmittens: { slot: 'mit', price: 600 }, goldmittens: { slot: 'mit', price: 900 },
  ribbon: { slot: 'fx', price: 1500 }, sparkle: { slot: 'fx', price: 2000 },
};
export const CHARMS = ['schornsteinfeger', 'gluecksschwein', 'kleeblatt'];
// Red choir stage in front of the cathedral, with its crowd
export const STAGE = { x: 1200, y: 600 };
export const CROWD = [];
for (let i = 0; i < 16; i++) {
  const row = i < 8 ? 0 : 1, k = i % 8, x = 1062 + k * 39 + (row ? 19 : 0) + ((i * 37) % 11) - 5, y = 668 + row * 34 + ((i * 53) % 9);
  CROWD.push({ x, y, always: i % 3 === 0, look: { hair: (i * 5) % 6, hairColor: (i * 3) % 8, skin: (i * 7) % 6, face: i % 5, coat: (i * 11) % 6, scarf: (i * 13) % 8, hat: 1 + ((i * 17) % 6) } });
}
// Saxophone busker at 20:00: walks in from the south and plays carols south of the tree
export const SAX = { x: 1200, y: 1160, from: { x: 1200, y: 1880 } };
export const SAX_CROWD = [{ x: 1138, y: 1214 }, { x: 1262, y: 1210 }, { x: 1168, y: 1246 }, { x: 1236, y: 1250 }, { x: 1110, y: 1176 }, { x: 1292, y: 1178 }].map((p, i) => ({ ...p, look: { hair: (i * 4 + 1) % 6, hairColor: (i * 5 + 2) % 8, skin: (i * 2 + 1) % 6, face: (i + 1) % 5, coat: (i * 5 + 3) % 6, scarf: (i * 3 + 2) % 8, hat: 1 + ((i * 5) % 6) } }));
// Snowman meadow (three building slots)
export const SNOW_SITE = { x: 2080, y: 1530, slots: [{ x: 2010, y: 1528 }, { x: 2080, y: 1540 }, { x: 2150, y: 1528 }] };
export const SNOW_DECOS = ['eyes', 'carrot', 'buttons', 'scarf', 'hat', 'arms'];
export const SNOW_ROLLS = 6;
// Lost puppy
export const DOG_SPOTS = [{ x: 300, y: 930 }, { x: 2200, y: 1120 }, { x: 900, y: 1570 }, { x: 1540, y: 620 }, { x: 640, y: 1250 }];
export const DOG_OWNER = { x: 1460, y: 1330 };
// Nikolaus parade route
export const PARADE = [[150, 1255], [1040, 1255], [1040, 1450], [1360, 1450], [1360, 1255], [2260, 1255]];
// Market evening 18:00–23:00, compressed into one cycle (default 30 real minutes)
export const CYCLE_MS = 30 * 60 * 1000;
export const EVENTS = [
  { id: 'announce', at: 0.067, dur: 0.033 }, { id: 'lighting', at: 0.10, dur: 0.02 }, { id: 'sale', at: 0.30, dur: 0.10 },
  { id: 'sax', at: 0.40, dur: 0.10 }, { id: 'parade', at: 0.60, dur: 0.067 }, { id: 'blizzard', at: 0.80, dur: 0.10 }, { id: 'closing', at: 0.975, dur: 0.025 },
];
export const LIGHT_COUNTDOWN_MS = 10000;
export function marketClock(elapsed, cycle = CYCLE_MS) {
  const e = Math.max(0, elapsed), day = Math.floor(e / cycle), u = (e % cycle) / cycle;
  const min = 18 * 60 + u * 300, hh = Math.floor(min / 60), mm = Math.floor(min % 60);
  const active = new Set(EVENTS.filter((x) => u >= x.at && u < x.at + x.dur).map((x) => x.id));
  const lightAt = EVENTS[1].at + LIGHT_COUNTDOWN_MS / cycle;
  return { day, u, hh, mm, label: String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'), active, lit: u >= lightAt, lightIn: (lightAt - u) * cycle };
}
export function paradePos(k) {
  const pts = PARADE; let total = 0; const segs = [];
  for (let i = 0; i < pts.length - 1; i++) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(L); total += L; }
  let d = Math.max(0, Math.min(1, k)) * total;
  for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const a = pts[i], b = pts[i + 1], f = d / segs[i], dx = b[0] - a[0], dy = b[1] - a[1]; return { x: a[0] + dx * f, y: a[1] + dy * f, d: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0 }; } d -= segs[i]; }
  const z = pts[pts.length - 1]; return { x: z[0], y: z[1], d: 2 };
}
// Strollers walk on a timeline that can be paused (when one asks for a photo)
export function strollerPos(s, t) {
  const pts = s.path; let per = 0; const segs = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, L]); per += L; }
  const total = (t / 1000) * s.speed; let dist = ((total % per) + per) % per;
  for (const [a, b, L] of segs) {
    if (dist <= L) { const k = dist / L, dx = b[0] - a[0], dy = b[1] - a[1]; return { x: a[0] + dx * k, y: a[1] + dy * k, d: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0, dist: total }; }
    dist -= L;
  }
  return { x: pts[0][0], y: pts[0][1], d: 0, dist: 0 };
}
export function strollerTime(pause, now) { return now - (pause ? pause.total + (pause.since ? now - pause.since : 0) : 0); }

const firs = [];
for (let x = 70; x <= 2330; x += 130) firs.push({ x: x + ((x * 7) % 23) - 11, y: 1880 + ((x * 13) % 17), s: 0.85 + ((x * 3) % 7) / 20 });
for (let y = 620; y <= 1800; y += 140) { firs.push({ x: 50 + (y % 19), y, s: 0.9 }); firs.push({ x: 2350 - (y % 23), y: y + 40, s: 0.95 }); }
firs.push({ x: 640, y: 560, s: 0.8 }, { x: 1760, y: 560, s: 0.8 }, { x: 180, y: 820, s: 1.05 }, { x: 2230, y: 1380, s: 1.1 }, { x: 160, y: 1480, s: 1 }, { x: 2290, y: 980, s: 0.9 });
export const FIRS = firs;
export const CRATES = [
  { x: 545, y: 1065 }, { x: 560, y: 1375 }, { x: 1855, y: 1060 }, { x: 1850, y: 1380 }, { x: 870, y: 742 }, { x: 1530, y: 745 },
];

// Six designated angel spots
export const ANGEL_SPOTS = [
  { x: 1705, y: 548, n: 'cathedral' },
  { x: 1300, y: 948, n: 'tree' },
  { x: 1780, y: 1330, n: 'carousel' },
  { x: 1370, y: 1700, n: 'souvenir' },
  { x: 360, y: 1690, n: 'snowman' },
  { x: 2270, y: 1640, n: 'lantern' },
];
export const ANGEL_REWARDS = [
  { id: 'mug', w: 25 }, { id: 'brooch', w: 25 }, { id: 'postcard', w: 20 },
  { id: 'frame', w: 15 }, { id: 'voucher', w: 10 }, { id: 'pet', w: 5 },
];

// Seats: benches (2 each, sitting) + standing tables (2 each)
export const SEATS = [];
BENCHES.forEach((b) => { SEATS.push({ x: b.x - 17, y: b.y + 2, sit: true }, { x: b.x + 17, y: b.y + 2, sit: true }); });
TABLES.forEach((t) => { SEATS.push({ x: t.x - 26, y: t.y + 10, sit: false }, { x: t.x + 26, y: t.y + 10, sit: false }); });

// Collision rectangles [x0,y0,x1,y1]
export const SOLIDS = [];
STALLS.forEach((s) => { const w = s.wide ? 130 : 96; SOLIDS.push([s.x - w, s.y - 78, s.x + w, s.y - 6]); });
BOOTHS.forEach((b) => SOLIDS.push([b.x - 100, b.y - 78, b.x + 100, b.y - 6]));
SOLIDS.push([TREE.x - 105, TREE.y - 48, TREE.x + 105, TREE.y + 26]);
SOLIDS.push([CAROUSEL.x - 122, CAROUSEL.y - 52, CAROUSEL.x + 122, CAROUSEL.y + 46]);
BENCHES.forEach((b) => SOLIDS.push([b.x - 34, b.y - 14, b.x + 34, b.y - 3]));
TABLES.forEach((t) => SOLIDS.push([t.x - 14, t.y - 8, t.x + 14, t.y + 4]));
LAMPS.forEach((l) => SOLIDS.push([l.x - 6, l.y - 6, l.x + 6, l.y + 2]));
SNOWMEN.forEach((s) => SOLIDS.push([s.x - 20, s.y - 12, s.x + 20, s.y + 4]));
FIRS.forEach((f) => { if (f.y < 1850) SOLIDS.push([f.x - 14 * f.s, f.y - 10, f.x + 14 * f.s, f.y + 4]); });
CRATES.forEach((c) => SOLIDS.push([c.x - 16, c.y - 12, c.x + 16, c.y + 3]));
SOLIDS.push([SIGNPOST.x - 6, SIGNPOST.y - 6, SIGNPOST.x + 6, SIGNPOST.y + 2]);
SOLIDS.push([STAGE.x - 118, STAGE.y - 62, STAGE.x + 118, STAGE.y - 2]);

export function blocked(x, y, r = 9) {
  if (x < WORLD.left || x > WORLD.right || y < WORLD.top || y > WORLD.bottom) return true;
  for (const s of SOLIDS) if (x + r > s[0] && x - r < s[2] && y + r * 0.5 > s[1] && y - r * 0.5 < s[3]) return true;
  return false;
}

// Strolling NPC visitors (deterministic from synced time)
export const STROLLERS = [
  { look: { hair: 0, hairColor: 2, skin: 1, face: 0, coat: 2, scarf: 0, hat: 1 }, speed: 34, path: [[900, 900], [1460, 900], [1460, 1400], [900, 1400]] },
  { look: { hair: 1, hairColor: 4, skin: 0, face: 1, coat: 5, scarf: 3, hat: 3 }, speed: 30, path: [[620, 620], [1780, 620], [1780, 860], [620, 860]] },
  { look: { hair: 4, hairColor: 0, skin: 4, face: 3, coat: 4, scarf: 1, hat: 5 }, speed: 38, path: [[560, 1560], [1840, 1560], [1840, 1500], [560, 1500]] },
  { look: { hair: 2, hairColor: 5, skin: 2, face: 2, coat: 0, scarf: 5, hat: 0 }, speed: 28, path: [[260, 900], [260, 1560], [590, 1560], [590, 900]] },
  { look: { hair: 3, hairColor: 6, skin: 3, face: 4, coat: 1, scarf: 6, hat: 4 }, speed: 32, path: [[2150, 880], [2150, 1560], [1815, 1560], [1815, 880]] },
];

export const SHOOT_DUR = 45000;
export const MEM_ITEMS = ['nutcracker', 'cookie', 'bell', 'teddy', 'mug', 'candycane', 'reindeer', 'snowglobe', 'ornament', 'star', 'pinecone', 'mitten'];
export const MEM_SIZES = [4, 6, 8, 10, 12];

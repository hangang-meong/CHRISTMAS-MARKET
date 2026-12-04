// DOMNACHT — shared game data (used by server and client)
export const WORLD = { W: 2400, H: 3000, top: 520, bottom: 2960, left: 40, right: 2360 };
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
  // from the little huts
  crepe:         { price: 450, portions: 3 },
  waffel:        { price: 350, portions: 3 },
  maronen:       { price: 400, portions: 4 },
  printen:       { price: 300, portions: 3 },
  met:           { price: 450, portions: 4, drink: true, hot: true },
  kakao:         { price: 350, portions: 4, drink: true, hot: true },
  pilze:         { price: 550, portions: 4 },
  spekulatius:   { price: 300, portions: 4 },
  poffertjes:    { price: 400, portions: 5 },
  schokobanane:  { price: 350, portions: 3 },
  schokoerdbeeren: { price: 400, portions: 4 },
  bratapfel:     { price: 400, portions: 4 },
  schwenkbraten: { price: 650, portions: 4 },
  fleischspiess: { price: 550, portions: 4 },
  eierpunsch:    { price: 450, portions: 4, drink: true, hot: true },
};
export const MUG_DESIGNS = ['red', 'dom', 'boot', 'snowman', 'reindeer', 'star', 'ginger', 'tree'];
export const ALL_MUGS = [...MUG_DESIGNS, 'angel'];
export const SOUVENIRS = {
  nussknacker: { price: 1200 }, dommini: { price: 900 }, spieluhr: { price: 1400 },
  rentier: { price: 600 }, schneekugel: { price: 800 }, kerze: { price: 500 }, herzanhaenger: { price: 400 },
  // from the little huts
  christbaumkugel: { price: 600 }, papierstern: { price: 800 }, holzpferd: { price: 900 }, kette: { price: 1200 },
  krippe: { price: 1000 }, glasengel: { price: 1100 }, honigglas: { price: 600 }, bienenkerze: { price: 500 },
  duftkerze: { price: 700 }, glaszapfen: { price: 700 }, lichterkette: { price: 900 }, holzeisenbahn: { price: 1300 },
  armband: { price: 800 }, seife: { price: 450 }, lavendel: { price: 400 }, glasvogel: { price: 900 },
  raeuchermann: { price: 1500 }, wichtel: { price: 700 }, wollsocken: { price: 1000 },
};
// items that glow when you hold them
export const GLOW_HELD = ['kerze', 'bienenkerze', 'papierstern', 'duftkerze', 'lichterkette'];
// Shaking the big tree: three money bags (€0.50–€10) and now and then a cute little gift
export const TREE_SHAKE = { cooldown: 30000, bags: 3, min: 50, max: 1000, giftChance: 0.35, coins: 6, coinMin: 10, coinMax: 50 };
export const TREE_GIFTS = ['teddy', 'tannenmaus', 'pinguin', 'glaskugel'];
export const VOUCHER_GIFTS = ['lebkuchenherz', 'schneekugel', 'spieluhr'];
export const LOOK_RANGES = { hair: 6, hairColor: 8, skin: 6, face: 5, coat: 6, scarf: 8, hat: 7 };

export const STALLS = [
  { id: 'gluehwein', x: 720, y: 730, items: ['gluehwein', 'koelsch'], sign: 'Glühwein', vendor: 0, roof: '#c2333e' },
  { id: 'punsch', x: 1680, y: 730, items: ['kinderpunsch'], sign: 'Kinderpunsch', vendor: 1, roof: '#c2333e' },
  { id: 'wurst', x: 410, y: 1040, items: ['bratwurst'], sign: 'Bratwurst', vendor: 2, roof: '#c2333e' },
  { id: 'reibe', x: 1990, y: 1040, items: ['reibekuchen'], sign: 'Reibekuchen', vendor: 3, roof: '#c2333e' },
  { id: 'mandeln', x: 410, y: 1350, items: ['mandeln'], sign: 'Gebrannte Mandeln', vendor: 4, roof: '#c2333e' },
  { id: 'baecker', x: 1990, y: 1350, items: ['lebkuchenherz', 'stollen'], sign: 'Lebkuchen & Stollen', vendor: 5, roof: '#c2333e' },
  { id: 'kleider', x: 1990, y: 730, items: ['nordic', 'goldbobble', 'reindeerhat', 'fluffmuffs', 'xmasscarf', 'flakescarf', 'redmittens', 'goldmittens', 'ribbon', 'sparkle'], sign: 'Mützen & Schals', vendor: 8, roof: '#7a4a6e', wear: true },
  { id: 'souvenir', x: 1200, y: 1660, items: ['nussknacker', 'dommini', 'spieluhr', 'rentier', 'schneekugel', 'kerze', 'herzanhaenger'], sign: 'Souvenirs', vendor: 6, roof: '#476F5D', souvenir: true, wide: true },
];
export const HOT_STALLS = ['gluehwein', 'punsch', 'h_honig', 'h_crepes', 'h_eis'];
export const BOOTHS = [
  { id: 'shoot', x: 720, y: 1660, sign: 'Sternenschießen' },
  { id: 'memory', x: 1680, y: 1660, sign: 'Geschenke-Memory' },
  // the game alley by the ice rink: quick solo arcade games
  { id: 'tower', x: 240, y: 2330, sign: 'Tassenturm', arcade: true, vendor: 1, roof: '#4d6c9c' },
  { id: 'icing', x: 240, y: 2720, sign: 'Zuckerguss', arcade: true, vendor: 5, roof: '#c2333e' },
  { id: 'catch', x: 2170, y: 2700, sign: 'Mandel-Fang', arcade: true, vendor: 3, roof: '#7a4a6e' },
];
// arcade rules: entry fee, score tiers -> payout (cents), a prize at the top tier once per evening
export const ARCADE = {
  tower: { fee: 100, dur: 60000, max: 25, perDrop: 420, tiers: [[5, 150], [9, 300], [14, 500]], prizeAt: 14, prize: ['souv', 'glasengel'] },
  icing: { fee: 100, dur: 20000, max: 100, minMs: 3000, tiers: [[50, 150], [70, 300], [85, 500]], prizeAt: 85, prize: ['food', 'lebkuchenherz'] },
  catch: { fee: 100, dur: 30000, tiers: [[15, 150], [30, 300], [45, 500]], prizeAt: 45, prize: ['souv', 'teddy'] },
};
// Mandel-Fang: what falls, when and where (same on server and client)
export function catchPattern(seed) {
  let a = seed >>> 0; const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = []; let t = 600, id = 0;
  while (t < ARCADE.catch.dur - 1200) {
    const r = R(), kind = r < 0.68 ? 'almond' : r < 0.74 ? 'gold' : r < 0.88 ? 'coal' : 'snow';
    out.push({ id: id++, kind, t0: t, x: 30 + R() * 300, v: 150 + R() * 90 + t / 300 });
    t += 330 + R() * 330 - Math.min(160, t / 200);
  }
  return out;
}
export const CATCH_PTS = { almond: 1, gold: 5, coal: -3, snow: 0 };
// souvenirs you can set down on the ground, a table or a bench
export const PLACE = { perPlayer: 8, room: 80, snap: 46 };
export const TREE = { x: 1200, y: 1010 };
// Small decorative market huts (red roofs, fairy lights) that fill the square like the real Roncalliplatz
// Evergreen light arches over the aisles north and south of the tree
export const ARCHES = [{ x: 1200, y: 1350, w: 130, h: 170, sign: 'Frohe Weihnachten' }];
export const HUT_K = 0.78;
export const HUTS = [
  // ring around the tree, with open aisles to the stage (north), the sax spot (south) and east/west
  { x: 980, y: 900, id: 'h_kerzen', items: ['bienenkerze', 'duftkerze'], mini: true, g: 'kerzen', sign: 'Kerzen', v: 3 }, { x: 1092, y: 815, id: 'h_kugeln', items: ['christbaumkugel', 'glaszapfen'], mini: true, g: 'kugeln', sign: 'Christbaumkugeln', v: 6 },
  { x: 1308, y: 815, id: 'h_sterne', items: ['papierstern', 'lichterkette'], mini: true, g: 'sterne', sign: 'Sterne & Lichter', v: 1 }, { x: 1420, y: 900, id: 'h_honig', items: ['met', 'honigglas'], mini: true, g: 'honig', sign: 'Honig & Met', v: 0 },
  { x: 985, y: 1215, id: 'h_crepes', items: ['crepe', 'kakao'], mini: true, g: 'crepes', sign: 'Crêpes', v: 5 }, { x: 1415, y: 1215, id: 'h_maronen', items: ['maronen', 'pilze'], mini: true, g: 'maronen', sign: 'Heiße Maronen', v: 2 },
  // top row beside the stage
  { x: 930, y: 720, id: 'h_grill', items: ['schwenkbraten', 'fleischspiess'], mini: true, g: 'grill', sign: 'Schwenkgrill', v: 0, grill: true }, { x: 1470, y: 720, id: 'h_printen', items: ['printen', 'spekulatius'], mini: true, g: 'printen', sign: 'Aachener Printen', v: 5 },
  // the cathedral corners
  { x: 400, y: 742, id: 'h_schmuck', items: ['kette', 'armband'], mini: true, g: 'schmuck', sign: 'Schmuck', v: 6 }, { x: 2226, y: 700, id: 'h_waffeln2', items: ['schokobanane', 'schokoerdbeeren'], mini: true, g: 'schoko', sign: 'Schokofrüchte', v: 1 },
  // side rows between the food stalls
  { x: 170, y: 1010, id: 'h_waffeln', items: ['waffel', 'poffertjes'], mini: true, g: 'waffeln', sign: 'Waffeln', v: 8 }, { x: 2240, y: 1010, id: 'h_bienen', items: ['seife', 'lavendel'], mini: true, g: 'seife', sign: 'Naturseifen', v: 3 },
  // bottom row between the game booths
  { x: 948, y: 1660, id: 'h_glas', items: ['glasengel', 'glasvogel'], mini: true, g: 'kugeln', sign: 'Glaskunst', v: 0 }, { x: 1452, y: 1660, id: 'h_krippe', items: ['krippe', 'raeuchermann', 'holzpferd', 'holzeisenbahn'], mini: true, g: 'holz', sign: 'Holzkunst', v: 4 },
  { x: 1990, y: 1700, id: 'h_papier', items: ['wichtel', 'wollsocken'], mini: true, g: 'filz', sign: 'Filz & Wolle', v: 8 },
  // by the ice rink
  { x: 2060, y: 2380, id: 'h_eis', items: ['bratapfel', 'eierpunsch'], mini: true, g: 'eis', sign: 'Eisbahn-Kiosk', v: 2 },
];
// every place you can buy something: the big stalls and the little huts
HUTS.forEach((h) => { h.vendor = h.v; h.roof = h.roof || '#cf3540'; });
export const SHOPS = [...STALLS, ...HUTS];
export const CAROUSEL = { x: 1620, y: 1235, r: 96, seats: 8, period: 24000, exit: { x: 1620, y: 1330 } };

export const BENCHES = [
  { x: 700, y: 1175 }, { x: 870, y: 1175 }, { x: 1010, y: 1050 }, { x: 1390, y: 1050 },
  { x: 1100, y: 1480 }, { x: 1300, y: 1480 }, { x: 1080, y: 640 }, { x: 1320, y: 640 },
  { x: 330, y: 2470 }, { x: 330, y: 2600 }, { x: 2090, y: 2880 }, { x: 900, y: 2920 }, { x: 1500, y: 2920 },
];
export const TABLES = [{ x: 700, y: 1310 }, { x: 880, y: 1310 }, { x: 560, y: 760 }, { x: 1840, y: 1520 },
  // standing tables in front of the stalls (the Kölsch corner at the Glühwein stand, and a few more)
  { x: 625, y: 848 }, { x: 815, y: 848 }, { x: 720, y: 930 }, { x: 1595, y: 848 }, { x: 1765, y: 848 }, { x: 505, y: 1138 }, { x: 1895, y: 1138 }];
// Kölsch corner: where the Köbes swaps empty Stangen for fresh ones
export const KOELSCH = { x: 720, y: 850, r: 235, post: { x: 768, y: 806 }, sign: { x: 905, y: 960 }, refill: 250 };
export const VERSION = 26; // bump when shared rules change; the client warns if its files disagree
export const LAMPS = [
  { x: 560, y: 900 }, { x: 1840, y: 900 }, { x: 560, y: 1500 }, { x: 960, y: 560 }, { x: 1440, y: 560 },
  { x: 960, y: 1420 }, { x: 1440, y: 1420 }, { x: 2240, y: 1600, deco: true }, { x: 200, y: 1200 }, { x: 2210, y: 1180 },
  // around the snowfield and the rink
  { x: 800, y: 2190 }, { x: 1600, y: 2190 }, { x: 480, y: 2300 }, { x: 1920, y: 2300 }, { x: 480, y: 2740 }, { x: 1920, y: 2740 }, { x: 1200, y: 2905 },
];
export const SNOWMEN = [{ x: 300, y: 1660 }, { x: 2245, y: 880 }];
export const SIGNPOST = { x: 1200, y: 1300 };
export const WEARS = {
  nordic: { slot: 'hat', price: 1400 }, goldbobble: { slot: 'hat', price: 1800 }, reindeerhat: { slot: 'hat', price: 1600 }, fluffmuffs: { slot: 'hat', price: 1200 },
  xmasscarf: { slot: 'scarf', price: 1000 }, flakescarf: { slot: 'scarf', price: 1200 },
  redmittens: { slot: 'mit', price: 600 }, goldmittens: { slot: 'mit', price: 900 },
  ribbon: { slot: 'fx', price: 1500 }, sparkle: { slot: 'fx', price: 2000 },
  heinzelhat: { slot: 'hat', price: 0, reward: true },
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
export const SAX = { x: 1200, y: 1160, from: { x: 1200, y: 1900 } };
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
  { id: 'sax', at: 0.40, dur: 0.10 }, { id: 'parade', at: 0.60, dur: 0.067 }, { id: 'blizzard', at: 0.70, dur: 0.08 }, { id: 'fight', at: 0.80, dur: 0.067 }, { id: 'wichtel', at: 0.90, dur: 0.075 }, { id: 'closing', at: 0.975, dur: 0.025 },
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
// the old southern tree line, now with a wide opening down to the snowfield and the ice rink
for (let x = 70; x <= 2330; x += 130) if (Math.abs(x - 1200) > 300) firs.push({ x: x + ((x * 7) % 23) - 11, y: 1880 + ((x * 13) % 17), s: 0.85 + ((x * 3) % 7) / 20 });
for (let x = 70; x <= 2330; x += 120) firs.push({ x: x + ((x * 5) % 19) - 9, y: 2985 + ((x * 11) % 13), s: 0.9 + ((x * 3) % 7) / 20 });
for (let y = 620; y <= 2900; y += 140) { firs.push({ x: 50 + (y % 19), y, s: 0.9 }); firs.push({ x: 2350 - (y % 23), y: y + 40, s: 0.95 }); }
firs.push({ x: 640, y: 560, s: 0.8 }, { x: 1760, y: 560, s: 0.8 }, { x: 180, y: 820, s: 1.05 }, { x: 2230, y: 1380, s: 1.1 }, { x: 160, y: 1480, s: 1 }, { x: 2300, y: 1120, s: 0.9 });
export const FIRS = firs;
export const CRATES = [
  { x: 545, y: 1065 }, { x: 560, y: 1375 }, { x: 1855, y: 1060 }, { x: 1850, y: 1380 }, { x: 1530, y: 745 },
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

// ---------------------------------------------------------------- Ice rink (south of the market, like the Heinzels Wintermärchen)
export const RINK = { x: 1200, y: 2520, rx: 650, ry: 310, gaps: [[262, 278], [170, 190], [-10, 10], [84, 96]] };
export function onIce(x, y) { const R = RINK, a = (x - R.x) / (R.rx - 8), b = (y - R.y) / (R.ry - 8); return a * a + b * b <= 1; }
export const RINK_FENCE = [];
for (let deg = 0; deg < 360; deg += 2) {
  if (RINK.gaps.some(([a, b]) => { const d = ((deg - a) % 360 + 360) % 360; return d <= ((b - a) + 360) % 360; })) continue;
  const r = deg * Math.PI / 180; RINK_FENCE.push([RINK.x + Math.cos(r) * RINK.rx, RINK.y + Math.sin(r) * RINK.ry]);
}
export const SKATE = { accel: 520, max: 205, maxRun: 250, drag: 0.55 };
// NPC skaters glide round the rink on ellipses; small ones sometimes fall (all from synced time)
export const SKATERS = [
  { k: 0.86, sp: 0.22, ph: 0.0, dir: 1 }, { k: 0.72, sp: 0.28, ph: 1.4, dir: 1 }, { k: 0.58, sp: 0.18, ph: 2.6, dir: -1 }, { k: 0.8, sp: 0.25, ph: 3.9, dir: 1, kid: true },
  { k: 0.45, sp: 0.33, ph: 5.0, dir: 1, kid: true }, { k: 0.66, sp: 0.2, ph: 0.8, dir: -1 }, { k: 0.9, sp: 0.17, ph: 2.1, dir: 1 }, { k: 0.52, sp: 0.26, ph: 4.4, dir: -1, kid: true },
].map((s, i) => ({ ...s, look: { hair: (i * 3 + 1) % 6, hairColor: (i * 5 + 3) % 8, skin: (i * 2) % 6, face: i % 5, coat: (i * 4 + 1) % 6, scarf: (i * 3 + 4) % 8, hat: 1 + (i % 6) } }));
const FALL_P = 19, FALL_D = 1.6;
export function skaterPos(i, tMs) {
  const s = SKATERS[i], t = tMs / 1000;
  let eff = t, fallen = false;
  if (s.kid) { const off = i * 7.3, cyc = Math.floor((t + off) / FALL_P), into = (t + off) - cyc * FALL_P; eff = t - cyc * FALL_D - Math.max(0, Math.min(FALL_D, into - (FALL_P - FALL_D))); fallen = into > FALL_P - FALL_D; }
  const a = s.ph + eff * s.sp * s.dir, x = RINK.x + Math.cos(a) * RINK.rx * s.k, y = RINK.y + Math.sin(a) * RINK.ry * s.k;
  const vx = -Math.sin(a) * s.dir, vy = Math.cos(a) * s.dir;
  return { x, y, d: Math.abs(vx) > Math.abs(vy) * 2.1 ? (vx < 0 ? 1 : 2) : vy < 0 ? 3 : 0, fallen };
}
// "Fangen" on the ice: catch the skaters in hats within the time limit
export const TAG = { dur: 60000, reach: 34, cents: 50, winBonus: 300, cooldown: 15000 };

// ---------------------------------------------------------------- Heinzelmännchen: twelve little helpers hidden round the market
// gx/gy: where you stand to find one; x/y: where it is drawn; z: its draw order; pose: how it hides
export const HEINZEL = [
  { id: 'h1', gx: 600, gy: 760, x: 612, y: 716, z: 716, pose: 'peekL' },
  { id: 'h2', gx: 980, gy: 940, x: 1012, y: 772, z: 901, pose: 'roof' },
  { id: 'h3', gx: 112, gy: 1480, x: 78, y: 1474, z: 1475, pose: 'fir' },
  { id: 'h4', gx: 1620, gy: 1335, x: 1620, y: 992, z: 1283, pose: 'roof' },
  { id: 'h5', gx: 1352, gy: 650, x: 1332, y: 592, z: 592, pose: 'peekR' },
  { id: 'h6', gx: 1850, gy: 1414, x: 1852, y: 1370, z: 1381, pose: 'crate' },
  { id: 'h7', gx: 930, gy: 994, x: 926, y: 964, z: 965, pose: 'sit' },
  { id: 'h8', gx: 332, gy: 1702, x: 326, y: 1654, z: 1655, pose: 'peekR' },
  { id: 'h9', gx: 1840, gy: 934, x: 1840, y: 724, z: 901, pose: 'lamp' },
  { id: 'h10', gx: 596, gy: 2334, x: 637, y: 2362, z: 2366, pose: 'sit' },
  { id: 'h11', gx: 1950, gy: 2090, x: 1950, y: 2052, z: 2053, pose: 'snow' },
  { id: 'h12', gx: 1200, gy: 1384, x: 1200, y: 1098, z: 1351, pose: 'roof' },
];
export const HEINZEL_REWARD = { each: 100, all: 1000 };
// how close you are to a Heinzelmännchen: to its finding spot, or to the ground right under where it sits
export const HEINZEL_REACH = 120;
export function heinzelDist(h, x, y) { return Math.min(Math.hypot(x - h.gx, y - h.gy), Math.hypot(x - h.x, y - h.z)); }

// ---------------------------------------------------------------- Prost: regulars at the Kölsch tables always clink back
export const REGULARS = [{ x: 600, y: 860, look: { hair: 4, hairColor: 6, skin: 1, face: 1, coat: 2, scarf: 3, hat: 0 } }, { x: 842, y: 860, look: { hair: 1, hairColor: 2, skin: 3, face: 2, coat: 4, scarf: 6, hat: 5 } }];
export const PROST = { reach: 95, cooldown: 6000, cents: 100, perDay: 5 };

// ---------------------------------------------------------------- Sing along with the choir: a rhythm game in front of the stage
export const CHOIR_ZONE = { x: 1200, y: 720, r: 240 };
export const SONG = { beat: 640, lead: 2, notes: [0, 2, 4, 6, 8, 9, 10, 12, 14, 16, 17, 18, 20, 22], len: 27, window: 230 };
export function songAt(elapsedMs) { const cyc = SONG.len * SONG.beat, c = Math.floor(elapsedMs / cyc); return { c, t0: c * cyc, cycMs: cyc }; }
export function noteTime(c, k) { return c * SONG.len * SONG.beat + (SONG.lead + SONG.notes[k]) * SONG.beat; }

// ---------------------------------------------------------------- 22:00 snowball fight on the snowfield
export const FIGHT = { x0: 280, y0: 1945, x1: 2120, y1: 2160, bots: 4, win: 300, lose: 100, mvp: 200 };
// ---------------------------------------------------------------- Wichteln: secret gift swap before closing
export const WICHTEL = { x: 1200, y: 1215 };

// Collision rectangles [x0,y0,x1,y1]
export const SOLIDS = [];
STALLS.forEach((s) => { const w = s.wide ? 130 : 96; SOLIDS.push([s.x - w, s.y - 78, s.x + w, s.y - 6]); });
BOOTHS.forEach((b) => SOLIDS.push([b.x - 100, b.y - 78, b.x + 100, b.y - 6]));
HUTS.forEach((h) => SOLIDS.push([h.x - 70, h.y - 62, h.x + 70, h.y - 6]));
// the Schwenkgrill stands in front of its hut: fire bowl and the griller beside it
export const grillSpot = (h) => ({ x: h.x - 64, y: h.y + 40, gx: h.x - 122, gy: h.y + 40 });
HUTS.filter((h) => h.grill).forEach((h) => { const g = grillSpot(h); SOLIDS.push([g.x - 44, g.y - 16, g.x + 44, g.y + 2]); SOLIDS.push([g.gx - 8, g.gy - 6, g.gx + 8, g.gy + 2]); });
ARCHES.forEach((a) => { for (const sx of [-1, 1]) SOLIDS.push([a.x + sx * a.w - 7, a.y - 6, a.x + sx * a.w + 7, a.y + 2]); });
SOLIDS.push([TREE.x - 105, TREE.y - 48, TREE.x + 105, TREE.y + 26]);
SOLIDS.push([CAROUSEL.x - 122, CAROUSEL.y - 52, CAROUSEL.x + 122, CAROUSEL.y + 46]);
BENCHES.forEach((b) => SOLIDS.push([b.x - 34, b.y - 14, b.x + 34, b.y - 3]));
TABLES.forEach((t) => SOLIDS.push([t.x - 14, t.y - 8, t.x + 14, t.y + 4]));
LAMPS.forEach((l) => SOLIDS.push([l.x - 6, l.y - 6, l.x + 6, l.y + 2]));
SNOWMEN.forEach((s) => SOLIDS.push([s.x - 20, s.y - 12, s.x + 20, s.y + 4]));
FIRS.forEach((f) => { if (f.y < WORLD.bottom) SOLIDS.push([f.x - 14 * f.s, f.y - 10, f.x + 14 * f.s, f.y + 4]); });
CRATES.forEach((c) => SOLIDS.push([c.x - 16, c.y - 12, c.x + 16, c.y + 3]));
SOLIDS.push([SIGNPOST.x - 6, SIGNPOST.y - 6, SIGNPOST.x + 6, SIGNPOST.y + 2]);
SOLIDS.push([STAGE.x - 118, STAGE.y - 62, STAGE.x + 118, STAGE.y - 2]);
RINK_FENCE.forEach(([x, y]) => SOLIDS.push([x - 9, y - 6, x + 9, y + 4]));

export function blocked(x, y, r = 9) {
  if (x < WORLD.left || x > WORLD.right || y < WORLD.top || y > WORLD.bottom) return true;
  for (const s of SOLIDS) if (x + r > s[0] && x - r < s[2] && y + r * 0.5 > s[1] && y - r * 0.5 < s[3]) return true;
  return false;
}

// Strolling NPC visitors (deterministic from synced time)
export const STROLLERS = [
  { look: { hair: 0, hairColor: 2, skin: 1, face: 0, coat: 2, scarf: 0, hat: 1 }, speed: 34, path: [[870, 912], [1530, 912], [1530, 1120], [870, 1120]] },
  { look: { hair: 1, hairColor: 4, skin: 0, face: 1, coat: 5, scarf: 3, hat: 3 }, speed: 30, path: [[560, 612], [1840, 612], [1840, 640], [560, 640]] },
  { look: { hair: 4, hairColor: 0, skin: 4, face: 3, coat: 4, scarf: 1, hat: 5 }, speed: 38, path: [[560, 1560], [1840, 1560], [1840, 1500], [560, 1500]] },
  { look: { hair: 2, hairColor: 5, skin: 2, face: 2, coat: 0, scarf: 5, hat: 0 }, speed: 28, path: [[260, 900], [260, 1560], [590, 1560], [590, 900]] },
  { look: { hair: 3, hairColor: 6, skin: 3, face: 4, coat: 1, scarf: 6, hat: 4 }, speed: 32, path: [[2150, 880], [2150, 1560], [1815, 1560], [1815, 880]] },
];

// ---------------------------------------------------------------- Funny costumed characters: talk to them for a joke, sometimes a gift
// gifts: [kind, id] or ['cents', amount]; each one gives you at most one gift per evening (guaranteed by your third chat)
export const COSTUMES = [
  { id: 'rudi', kind: 'reindeer', name: 'Rentier Rudi', speed: 24, lines: 5, path: [[1480, 1360], [1800, 1360], [1800, 1440], [1480, 1440]], gifts: [['food', 'mandeln'], ['cents', 200]] },
  { id: 'theo', kind: 'tree', name: 'Tannen-Theo', speed: 16, lines: 5, path: [[420, 1990], [1000, 1990], [1000, 2090], [420, 2090]], gifts: [['souv', 'christbaumkugel'], ['souv', 'glaszapfen']] },
  { id: 'lars', kind: 'gingerbread', name: 'Lebkuchen-Lars', speed: 22, lines: 5, path: [[232, 1300], [232, 1560], [300, 1560], [300, 1300]], gifts: [['food', 'printen'], ['food', 'spekulatius']] },
  { id: 'willi', kind: 'sausage', name: 'Würstchen-Willi', speed: 18, lines: 5, path: [[330, 1112], [470, 1112]], gifts: [['food', 'bratwurst'], ['cents', 150]] },
  { id: 'pia', kind: 'present', name: 'Paket-Pia', speed: 20, lines: 5, path: [[1080, 1272], [1320, 1272]], gifts: [['souv', 'wichtel'], ['souv', 'armband'], ['souv', 'lavendel']] },
  { id: 'paul', kind: 'penguin', name: 'Pinguin-Paul', speed: 26, lines: 5, path: [[430, 2220], [430, 2840]], gifts: [['food', 'bratapfel'], ['souv', 'wollsocken']] },
  { id: 'ella', kind: 'elf', name: 'Elfe Ella', speed: 28, lines: 5, path: [[2140, 800], [2140, 1480]], gifts: [['souv', 'lichterkette'], ['food', 'schokoerdbeeren']] },
];
export function costumePos(i, tMs) { return strollerPos(COSTUMES[i], tMs); }

export const SHOOT_DUR = 45000;
export const MEM_ITEMS = ['nutcracker', 'cookie', 'bell', 'teddy', 'mug', 'candycane', 'reindeer', 'snowglobe', 'ornament', 'star', 'pinecone', 'mitten'];
export const MEM_SIZES = [4, 6, 8, 10, 12];

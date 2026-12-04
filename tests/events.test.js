import test from 'node:test';
import assert from 'node:assert/strict';
import { GameServer } from '../shared/sim.js';
import * as D from '../shared/data.js';

function setup(cfg = {}) {
  const db = new Map(); let t = 1_000_000; let n = 0;
  const store = { byTokenHash: (th) => { for (const r of db.values()) if (r.th === th) return structuredClone(r); return null; }, put: (r) => db.set(r.id, structuredClone(r)) };
  const gs = new GameServer({ store, hash: (s) => 'h' + s, randomId: (k) => (Math.random().toString(36).slice(2) + (n++) + 'abcdefghijklmnopqrstuvwxyz0123456789').slice(0, k), now: () => t, cfg: Object.assign({ cycle: 100000, dogMin: 1000, dogMax: 1001, npcMin: 1000, npcMax: 1001 }, cfg) });
  const client = (name) => { const c = { inbox: [], send(o) { this.inbox.push(o); }, close() {} }; gs.connect(c); c.last = (type) => [...c.inbox].reverse().find((m) => m.t === type); c.msg = (o) => gs.message(c, o); c.p = () => c.room.players.get(c.rec.id); c.msg({ t: 'hello', name }); return c; };
  return { gs, client, adv: (ms) => { const end = t + ms; while (t < end) { t = Math.min(end, t + 50); gs.tick(); } }, now: () => t };
}
const at = (c, x, y) => { const p = c.p(); p.x = x; p.y = y; };
const stall = (id) => D.STALLS.find((s) => s.id === id);

test('flash sale, spicy mustard, golden mug, regular customer', () => {
  const { client, adv } = setup({ goldChance: 1 });
  const a = client('A'); a.msg({ t: 'create' });
  const w = stall('wurst'); at(a, w.x, w.y + 30);
  a.msg({ t: 'buy', stall: 'wurst', item: 'bratwurst', senf: true });
  let me = a.last('me').me; assert.equal(me.cents, 5000 - 450); assert.equal(me.inv[0].spicy, true); assert.equal(me.regular.wurst, 1);
  a.msg({ t: 'bite', uid: me.inv[0].uid }); assert.ok(a.inbox.some((m) => m.t === 'emote' && m.k === 'spicy'));
  adv(31000); // 19:30 -> sale
  a.msg({ t: 'buy', stall: 'wurst', item: 'bratwurst' });
  assert.equal(a.last('me').me.cents, 5000 - 450 - 350);
  const g = stall('gluehwein'); at(a, g.x, g.y + 30); a.msg({ t: 'buy', stall: 'gluehwein', item: 'gluehwein' });
  me = a.last('me').me; const mug = me.inv.find((i) => i.k === 'drink'); assert.equal(mug.gold, true); assert.ok(me.album.includes('gold:' + mug.design));
  assert.equal(a.last('toast').k, 'goldMug');
});

test('clothing shop and wearing items (visible to others)', () => {
  const { client } = setup();
  const a = client('A'), b = client('B'); a.msg({ t: 'create' }); b.msg({ t: 'join', code: a.last('welcome').code });
  const k = stall('kleider'); at(a, k.x, k.y + 30);
  a.msg({ t: 'buy', stall: 'kleider', item: 'reindeerhat' });
  const me = a.last('me').me; assert.equal(me.cents, 5000 - 1600);
  const it = me.inv.find((i) => i.k === 'wear');
  a.msg({ t: 'equip', slot: 'w_scarf', uid: it.uid }); assert.equal(a.last('err').e, 'bad');
  a.msg({ t: 'equip', slot: 'w_hat', uid: it.uid });
  assert.equal(b.last('pv').eq.w.hat, 'reindeerhat');
});

test('gingerbread heart can hide a lucky charm', () => {
  const { client, adv } = setup({ charmChance: 1 });
  const a = client('A'); a.msg({ t: 'create' });
  const s = stall('baecker'); at(a, s.x, s.y + 30); a.msg({ t: 'buy', stall: 'baecker', item: 'lebkuchenherz' });
  const uid = a.last('me').me.inv[0].uid;
  for (let i = 0; i < 4; i++) { adv(700); a.msg({ t: 'bite', uid }); }
  const me = a.last('me').me; const ch = me.inv.find((i) => i.k === 'charm'); assert.ok(ch && D.CHARMS.includes(ch.id)); assert.equal(me.equip.held, ch.uid);
});

test('parade drops can be picked up; closing sends the evening summary', () => {
  const { client, adv } = setup();
  const a = client('A'); a.msg({ t: 'create' }); const room = a.room;
  adv(61000); // 21:00 parade
  assert.ok(room.drops.length > 0, 'drops spawned');
  const before = a.last('me')?.me.cents ?? 5000; const d = room.drops[0];
  at(a, d.x, d.y); adv(100);
  assert.ok(!room.drops.find((x) => x.id === d.id), 'drop removed');
  assert.ok(a.inbox.some((m) => m.t === 'toast' && (m.k === 'pickCoin' || m.k === 'pickItem')));
  adv(40000);
  const end = a.last('dayEnd'); assert.ok(end, 'dayEnd sent'); assert.ok(end.stats.drops >= 1); assert.ok(a.last('me').me.cents >= before);
});

test('lost puppy can be brought home for a reward', () => {
  const { client, adv } = setup({ npcMin: 1e9, npcMax: 1e9 });
  const a = client('A'); a.msg({ t: 'create' }); const room = a.room;
  adv(1200); assert.equal(room.dog.phase, 'lost');
  at(a, room.dog.x, room.dog.y + 10); a.msg({ t: 'dog' }); assert.equal(room.dog.phase, 'follow');
  at(a, D.DOG_OWNER.x + 30, D.DOG_OWNER.y + 20); adv(100);
  assert.equal(room.dog.phase, 'happy'); assert.equal(a.last('me').me.cents, 5500);
});

test('strolling visitor photo request pays once per player', () => {
  const { client, adv, now } = setup({ dogMin: 1e9, dogMax: 1e9 });
  const a = client('A'); a.msg({ t: 'create' }); const room = a.room;
  adv(1200); const q = room.npcReq; assert.ok(q);
  const pos = D.strollerPos(D.STROLLERS[q.i], D.strollerTime(room.npcPause[q.i], now()));
  at(a, pos.x + 40, pos.y + 40); a.msg({ t: 'photo', npc: q.i }); a.msg({ t: 'photo', npc: q.i });
  assert.equal(a.last('me').me.cents, 5200);
  adv(45500); assert.notEqual(room.npcReq, q, 'request ended');
});

test('wish tree and snowman building are shared', () => {
  const { client, adv } = setup();
  const a = client('A'), b = client('B'); a.msg({ t: 'create' }); b.msg({ t: 'join', code: a.last('welcome').code });
  at(a, D.TREE.x, D.TREE.y + 60); a.msg({ t: 'wish', text: 'Frohe Weihnachten <3' });
  assert.equal(b.last('wishes').list[0].text, 'Frohe Weihnachten <3');
  at(a, D.SNOW_SITE.x, D.SNOW_SITE.y + 30); at(b, D.SNOW_SITE.x + 30, D.SNOW_SITE.y + 30);
  for (let i = 0; i < D.SNOW_ROLLS * 3; i++) { (i % 2 ? a : b).msg({ t: 'snowman', slot: 1, a: 'roll' }); adv(300); }
  a.msg({ t: 'snowman', slot: 1, a: 'deco', k: 'carrot' }); adv(300);
  const sm = b.last('snowmen').list[1]; assert.deepEqual(sm.parts, [6, 6, 6]); assert.equal(sm.deco.carrot, true); assert.equal(sm.by.length, 2);
});

test('Kölsch: Stange, Köbes refills and counts, coaster stops it', () => {
  const { client, adv } = setup({ dogMin: 1e9, dogMax: 1e9, npcMin: 1e9, npcMax: 1e9 });
  const a = client('A'); a.msg({ t: 'create' });
  const s = stall('gluehwein'); at(a, s.x, s.y + 40);
  a.msg({ t: 'buy', stall: 'gluehwein', item: 'koelsch' });
  let me = a.last('me').me; const k = me.inv.find((i) => i.id === 'koelsch');
  assert.equal(me.cents, 4700, 'no mug deposit on Kölsch'); assert.equal(k.stange, true); assert.equal(me.equip.held, k.uid);
  for (let i = 0; i < 3; i++) { adv(700); a.msg({ t: 'bite', uid: k.uid }); }
  assert.equal(a.last('me').me.inv.find((i) => i.uid === k.uid).k, 'glass');
  assert.ok(a.inbox.some((m) => m.t === 'koebes' && m.a === 'come'));
  adv(2500);
  assert.equal(a.last('koebes').a, 'ask', 'he asks first'); assert.equal(a.last('me').me.cents, 4700, 'nothing charged before you say yes');
  a.msg({ t: 'koebesAnswer', yes: true });
  me = a.last('me').me; let g = me.inv.find((i) => i.uid === k.uid);
  assert.equal(g.k, 'drink'); assert.equal(g.n, 3); assert.equal(g.marks, 2); assert.equal(me.cents, 4450, 'refill costs €2.50');
  a.msg({ t: 'coaster', uid: k.uid });
  for (let i = 0; i < 3; i++) { adv(700); a.msg({ t: 'bite', uid: k.uid }); }
  adv(2500);
  me = a.last('me').me; assert.ok(!me.inv.find((i) => i.uid === k.uid), 'Köbes collected the glass'); assert.equal(me.cents, 4450);
  assert.equal(a.last('koebes').a, 'collect');
  // outside the Kölsch corner nobody refills
  at(a, s.x, s.y + 40); a.msg({ t: 'buy', stall: 'gluehwein', item: 'koelsch' });
  const k2 = a.last('me').me.inv.find((i) => i.id === 'koelsch');
  at(a, 1600, 1400);
  for (let i = 0; i < 3; i++) { adv(700); a.msg({ t: 'bite', uid: k2.uid }); }
  adv(3000); assert.equal(a.last('me').me.inv.find((i) => i.uid === k2.uid).k, 'glass');
  // leaving the corner while he is on his way cancels the refill
  at(a, D.KOELSCH.x, D.KOELSCH.y + 20); adv(1100); at(a, 1600, 1400); adv(3000);
  assert.equal(a.last('me').me.inv.find((i) => i.uid === k2.uid).k, 'glass', 'no refill outside the corner'); assert.equal(a.last('koebes').a, 'cancel');
  at(a, D.KOELSCH.x, D.KOELSCH.y + 20); adv(3600); a.msg({ t: 'koebesAnswer', yes: true });
  assert.equal(a.last('me').me.inv.find((i) => i.uid === k2.uid).k, 'drink', 'refilled after walking back');
});

test('Köbes stays away when you cannot pay, but still collects a glass with a coaster', () => {
  const { client, adv } = setup({ dogMin: 1e9, dogMax: 1e9, npcMin: 1e9, npcMax: 1e9 });
  const a = client('A'); a.msg({ t: 'create' });
  const s = stall('gluehwein'); at(a, s.x, s.y + 40);
  a.msg({ t: 'buy', stall: 'gluehwein', item: 'koelsch' });
  const k = a.last('me').me.inv.find((i) => i.id === 'koelsch');
  a.p().rec.cents = 100;
  for (let i = 0; i < 3; i++) { adv(700); a.msg({ t: 'bite', uid: k.uid }); }
  adv(4000);
  assert.ok(!a.inbox.some((m) => m.t === 'koebes' && m.a === 'come'), 'he did not come');
  assert.equal(a.inbox.filter((m) => m.t === 'koebes' && m.a === 'nomoney').length, 1, 'told once, not spammed');
  assert.equal(a.p().rec.inv.find((i) => i.uid === k.uid).k, 'glass');
  a.msg({ t: 'koebes' }); assert.equal(a.last('koebes').a, 'nomoney');
  a.msg({ t: 'coaster', uid: k.uid }); adv(2600);
  assert.ok(!a.p().rec.inv.find((i) => i.uid === k.uid), 'glass collected with coaster'); assert.equal(a.p().rec.cents, 100);
});

test('Köbes asks "Noch eins?": no = coaster and glass taken, silence = he walks back', () => {
  const { client, adv } = setup({ dogMin: 1e9, dogMax: 1e9, npcMin: 1e9, npcMax: 1e9 });
  const a = client('A'); a.msg({ t: 'create' });
  const s = stall('gluehwein'); at(a, s.x, s.y + 40);
  a.msg({ t: 'buy', stall: 'gluehwein', item: 'koelsch' });
  const k = a.last('me').me.inv.find((i) => i.id === 'koelsch');
  for (let i = 0; i < 3; i++) { adv(700); a.msg({ t: 'bite', uid: k.uid }); }
  adv(2500); assert.equal(a.last('koebes').a, 'ask');
  adv(16000); assert.equal(a.last('koebes').a, 'leave');
  const comes = () => a.inbox.filter((m) => m.t === 'koebes' && m.a === 'come').length, before = comes();
  adv(5000); assert.equal(comes(), before, 'does not pester you again');
  a.msg({ t: 'koebes' }); adv(2500); assert.equal(a.last('koebes').a, 'ask');
  a.msg({ t: 'koebesAnswer', yes: false });
  assert.equal(a.last('koebes').a, 'collect'); assert.ok(!a.p().rec.inv.find((i) => i.uid === k.uid)); assert.equal(a.p().rec.cents, 4700);
});

test('shaking the tree drops 3 money bags (€0.50–€10), sometimes a cute gift, with a cooldown', () => {
  const { client, adv } = setup({ dogMin: 1e9, dogMax: 1e9, npcMin: 1e9, npcMax: 1e9, treeGiftChance: 1 });
  const a = client('A'); a.msg({ t: 'create' });
  at(a, 1600, 1400); a.msg({ t: 'shakeTree' }); assert.equal(a.last('err').e, 'far');
  at(a, D.TREE.x, D.TREE.y + 90); a.msg({ t: 'shakeTree' });
  const room = a.room, bags = room.drops.filter((d) => d.kind === 'bag'), gifts = room.drops.filter((d) => d.kind === 'gift');
  assert.equal(bags.length, 3); assert.equal(gifts.length, 1); assert.ok(D.TREE_GIFTS.includes(gifts[0].item));
  for (const b of bags) { assert.ok(b.cents >= 50 && b.cents <= 1000 && b.cents % 10 === 0); assert.ok(!D.blocked(b.x, b.y, 10)); }
  a.msg({ t: 'shakeTree' }); assert.equal(a.last('treeShake').a, 'tired'); const coins = room.drops.filter((d) => d.kind === 'tcoin'); assert.equal(coins.length, D.TREE_SHAKE.coins); for (const c of coins) assert.ok(c.cents >= 10 && c.cents <= 50);
  assert.equal(room.drops.length, 4 + D.TREE_SHAKE.coins, 'no extra drops while tired');
  const start = a.p().rec.cents, total = [...bags, ...coins].reduce((s, b) => s + b.cents, 0);
  adv(800); for (const d of [...room.drops]) { at(a, d.x, d.y); adv(40); }
  assert.equal(a.p().rec.cents, start + total);
  assert.ok(a.p().rec.inv.some((i) => i.k === 'souv' && i.id === gifts[0].item), 'gift in the bag');
  adv(30000); at(a, D.TREE.x, D.TREE.y + 90); a.msg({ t: 'shakeTree' }); assert.equal(a.last('treeShake').a, 'shake');
});

test('every little hut is a real shop: food, souvenirs, and hot mead with a deposit', () => {
  const { client } = setup({ dogMin: 1e9, dogMax: 1e9, npcMin: 1e9, npcMax: 1e9 });
  const a = client('A'); a.msg({ t: 'create' });
  for (const h of D.HUTS) {
    assert.ok(h.items && h.items.length, h.sign + ' sells something');
    at(a, h.x, h.y + 30);
    a.p().rec.cents = 5000; a.p().rec.inv = [];
    for (const id of h.items) {
      a.msg({ t: 'buy', stall: h.id, item: id });
      const me = a.last('me').me, it = me.inv[me.inv.length - 1];
      assert.equal(it.id, id, `${h.sign}: bought ${id}`);
      assert.equal(it.k, D.SOUVENIRS[id] ? 'souv' : D.FOODS[id].drink ? 'drink' : 'food');
    }
  }
  const honey = D.HUTS.find((h) => h.id === 'h_honig'); at(a, honey.x, honey.y + 30); a.p().rec.cents = 5000; a.p().rec.inv = [];
  a.msg({ t: 'buy', stall: 'h_honig', item: 'met' });
  assert.equal(a.p().rec.cents, 5000 - D.FOODS.met.price - D.DEPOSIT, 'mead comes with a Pfand mug');
  at(a, 1600, 1500); a.msg({ t: 'buy', stall: 'h_crepes', item: 'crepe' }); assert.equal(a.last('err').e, 'far');
});

test('no two shops sell the same thing', () => {
  const seen = new Map();
  for (const s of D.SHOPS) for (const i of s.items) { assert.ok(!seen.has(i), `${i} is sold at ${seen.get(i)} and ${s.id}`); seen.set(i, s.id); }
});

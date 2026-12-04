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

const hut = (id) => D.HUTS.find((s) => s.id === id);
const buyDrink = (c) => { const g = D.STALLS.find((s) => s.id === 'gluehwein'); at(c, g.x, g.y + 30); c.msg({ t: 'buy', stall: 'gluehwein', item: 'koelsch' }); };

test('Heinzelmännchen: find all twelve, each pays, the last unlocks the story hat', () => {
  const { client } = setup();
  const a = client('A'); a.msg({ t: 'create' });
  const h = D.HEINZEL[0]; at(a, 1600, 1500); a.msg({ t: 'heinzel', id: h.id }); assert.equal(a.last('err').e, 'far');
  for (const x of D.HEINZEL) { at(a, x.gx, x.gy); a.msg({ t: 'heinzel', id: x.id }); }
  const last = a.last('heinzel'); assert.equal(last.n, 12); assert.equal(last.all, true);
  const me = a.last('me').me;
  assert.equal(me.cents, 5000 + 12 * D.HEINZEL_REWARD.each + D.HEINZEL_REWARD.all);
  assert.ok(me.inv.some((i) => i.k === 'wear' && i.id === 'heinzelhat'));
  assert.equal(me.heinzel.length, 12);
  at(a, h.gx, h.gy); a.msg({ t: 'heinzel', id: h.id }); assert.equal(a.last('me').me.cents, me.cents, 'no double reward');
});

test('Prost: friends with drinks clink and get paid once each per evening; regulars always clink', () => {
  const { client, adv } = setup();
  const a = client('A'), b = client('B'); a.msg({ t: 'create' }); b.msg({ t: 'join', code: a.last('welcome').code });
  a.msg({ t: 'prost' }); assert.equal(a.last('err').e, 'prostNoDrink');
  buyDrink(a); buyDrink(b);
  at(a, 1500, 1500); at(b, 1540, 1500);
  const c0 = a.p().rec.cents, d0 = b.p().rec.cents;
  a.msg({ t: 'prost' });
  const m = a.last('prost'); assert.deepEqual(m.ids.sort(), [a.rec.id, b.rec.id].sort());
  assert.equal(a.p().rec.cents, c0 + D.PROST.cents); assert.equal(b.p().rec.cents, d0 + D.PROST.cents);
  adv(D.PROST.cooldown + 100); a.msg({ t: 'prost' }); assert.equal(a.p().rec.cents, c0 + D.PROST.cents, 'same pair pays once per evening');
  at(b, 2000, 2000); adv(D.PROST.cooldown + 100); a.msg({ t: 'prost' }); assert.equal(a.last('err').e, 'prostNone');
  const r = D.REGULARS[0]; at(a, r.x + 30, r.y); adv(D.PROST.cooldown + 100); a.msg({ t: 'prost' }); assert.deepEqual(a.last('prost').npcs, [0]);
});

test('choir: hitting the beat counts, a good song pays', () => {
  const { client, adv, now, gs } = setup();
  const a = client('A'); a.msg({ t: 'create' }); at(a, D.CHOIR_ZONE.x, D.CHOIR_ZONE.y);
  const room = a.room, el = () => now() - room.created;
  let c = D.songAt(el()).c + 1;
  // wait for each note of the next song and sing it on time
  for (let k = 0; k < D.SONG.notes.length; k++) { const due = room.created + D.noteTime(c, k); adv(due - now()); a.msg({ t: 'sing', c, k }); }
  assert.ok(a.inbox.filter((m) => m.t === 'singAck' && m.ok).length >= D.SONG.notes.length - 1);
  adv(D.SONG.beat * 3);
  const sc = a.last('choirScore'); assert.ok(sc && sc.hits >= D.SONG.notes.length - 1); assert.ok(sc.cents >= 50);
  // off-beat does not count
  c = D.songAt(el()).c + 1; adv(room.created + D.noteTime(c, 0) - now() + 600); a.msg({ t: 'sing', c, k: 0 }); assert.equal(a.last('singAck').ok, false);
});

test('Fangen on the ice: only on ice, catch skaters for coins, round ends', () => {
  const { client, adv, now } = setup();
  const a = client('A'); a.msg({ t: 'create' }); const room = a.room;
  at(a, 1600, 1500); a.msg({ t: 'tagStart' }); assert.equal(a.last('err').e, 'notOnIce');
  at(a, D.RINK.x, D.RINK.y); a.msg({ t: 'tagStart' }); assert.ok(a.last('tag').tag);
  const c0 = a.p().rec.cents;
  const s = D.skaterPos(2, now() - room.created); a.msg({ t: 'tag', i: 2 }); // far away first
  if (Math.hypot(s.x - D.RINK.x, s.y - D.RINK.y) > D.TAG.reach + 40) assert.equal(a.p().rec.cents, c0);
  for (let i = 0; i < D.SKATERS.length; i++) { const q = D.skaterPos(i, now() - room.created); at(a, q.x, q.y); a.msg({ t: 'tag', i }); }
  const end = a.last('tag'); assert.equal(end.tag, null); assert.equal(end.result.winner, a.rec.id);
  assert.equal(a.p().rec.cents, c0 + D.SKATERS.length * D.TAG.cents + D.TAG.winBonus);
});

test('22:00 snowball fight: teams with bots, hits score, rewards at the end', () => {
  const { client, adv, now } = setup({ dogMin: 1e9, dogMax: 1e9, npcMin: 1e9, npcMax: 1e9 });
  const a = client('A'); a.msg({ t: 'create' }); const room = a.room;
  const ev = D.EVENTS.find((e) => e.id === 'fight');
  adv(ev.at * 100000 + 200);
  const F = room.fight; assert.ok(F, 'fight started'); assert.ok(F.teams[a.rec.id]);
  const mine = F.teams[a.rec.id], foe = F.bots.find((b) => b.team !== mine);
  assert.equal(F.bots.filter((b) => b.team === mine).length + 1, F.bots.filter((b) => b.team !== mine).length, 'even teams');
  at(a, foe.x - 60, foe.y); a.p().lastSnow = 0; a.msg({ t: 'snow', x: foe.x, y: foe.y });
  assert.ok(F.score[mine] >= 1);
  adv(ev.dur * 100000 + 200);
  assert.equal(room.fight, null); const fe = a.last('fightEnd'); assert.ok(fe && fe.cents > 0);
});

test('Wichteln: put a gift in, get a surprise back when the swap happens', () => {
  const { client, adv } = setup({ dogMin: 1e9, dogMax: 1e9, npcMin: 1e9, npcMax: 1e9 });
  const a = client('A'), b = client('B'); a.msg({ t: 'create' }); b.msg({ t: 'join', code: a.last('welcome').code });
  const h = hut('h_krippe'); at(a, h.x, h.y + 30); at(b, h.x + 20, h.y + 30);
  a.msg({ t: 'buy', stall: 'h_krippe', item: 'holzpferd' }); b.msg({ t: 'buy', stall: 'h_krippe', item: 'holzeisenbahn' });
  const ia = a.last('me').me.inv.find((i) => i.id === 'holzpferd'), ib = b.last('me').me.inv.find((i) => i.id === 'holzeisenbahn');
  a.msg({ t: 'wichtel', uid: ia.uid }); assert.equal(a.last('err').e, 'wichtelClosed');
  const ev = D.EVENTS.find((e) => e.id === 'wichtel');
  adv(ev.at * 100000 + 200);
  a.msg({ t: 'wichtel', uid: ia.uid }); b.msg({ t: 'wichtel', uid: ib.uid });
  assert.ok(a.inbox.some((m) => m.t === 'wichtel' && m.a === 'in'));
  adv(ev.dur * 100000 + 300);
  assert.equal(a.last('wichtel').a, 'got'); assert.equal(a.last('wichtel').item.id, 'holzeisenbahn');
  assert.equal(b.last('wichtel').item.id, 'holzpferd');
});

test('costumed characters: a joke every time, a gift at most once per evening (by the third chat)', () => {
  const { client, adv, now } = setup();
  const a = client('A'); a.msg({ t: 'create' }); const room = a.room;
  const goTo = (i) => { const q = D.costumePos(i, now() - room.created); at(a, q.x, q.y); };
  at(a, 2300, 600); a.msg({ t: 'costume', i: 0 }); assert.equal(a.last('err').e, 'far');
  let gifts = 0;
  for (let k = 0; k < 5; k++) { goTo(0); adv(1600); goTo(0); a.msg({ t: 'costume', i: 0 }); const r = a.last('costume'); assert.ok(r.line >= 0 && r.line < D.COSTUMES[0].lines); if (r.gift || r.cents) gifts++; }
  assert.equal(gifts, 1, 'exactly one gift this evening');
  adv(100000); // next evening
  let again = 0; for (let k = 0; k < 3; k++) { adv(1600); goTo(0); a.msg({ t: 'costume', i: 0 }); const r = a.last('costume'); if (r.gift || r.cents) again++; }
  assert.equal(again, 1, 'a new evening, a new gift');
});

test('souvenirs can be set down on a table, a bench or the ground, and only the owner picks them up', () => {
  const { client } = setup();
  const a = client('A'), b = client('B'); a.msg({ t: 'create' }); b.msg({ t: 'join', code: a.last('welcome').code });
  const h = hut('h_krippe'); at(a, h.x, h.y + 30);
  a.msg({ t: 'buy', stall: 'h_krippe', item: 'holzpferd' }); a.msg({ t: 'buy', stall: 'h_krippe', item: 'holzeisenbahn' });
  const inv = [...a.last('me').me.inv];
  const tb = D.TABLES[0]; at(a, tb.x + 20, tb.y + 10); a.msg({ t: 'place', uid: inv[0].uid });
  let pl = a.last('placed').list; assert.equal(pl.length, 1); assert.equal(pl[0].s, 'table');
  at(a, 1600, 1500); a.msg({ t: 'place', uid: inv[1].uid }); pl = a.last('placed').list; assert.equal(pl[1].s, 'ground');
  assert.equal(a.last('me').me.inv.length, 0);
  at(b, pl[1].x, pl[1].y); b.msg({ t: 'unplace', id: pl[1].id }); assert.equal(b.last('err').e, 'notYours');
  a.msg({ t: 'unplace', id: pl[1].id }); assert.equal(a.last('me').me.inv.length, 1); assert.equal(a.last('placed').list.length, 1);
});

test('arcade booths: fee, capped scores, payouts and a prize once per evening', () => {
  const { client, adv } = setup();
  const a = client('A'); a.msg({ t: 'create' });
  const tw = D.BOOTHS.find((x) => x.id === 'tower'); at(a, tw.x, tw.y + 40);
  a.msg({ t: 'arcade', a: 'start', g: 'tower' }); assert.equal(a.last('arcade').a, 'go'); assert.equal(a.p().rec.cents, 5000 - 100);
  adv(1000); a.msg({ t: 'arcade', a: 'end', score: 20 }); let r = a.last('arcade'); assert.ok(r.score <= 2, 'too fast to be true');
  a.msg({ t: 'arcade', a: 'start', g: 'tower' }); adv(20000); a.msg({ t: 'arcade', a: 'end', score: 15 }); r = a.last('arcade');
  assert.equal(r.score, 15); assert.equal(r.cents, 500); assert.ok(r.prize && r.prize.id === 'glasengel');
  a.msg({ t: 'arcade', a: 'start', g: 'tower' }); adv(20000); a.msg({ t: 'arcade', a: 'end', score: 15 }); assert.equal(a.last('arcade').prize, null, 'one prize per evening');
  const ct = D.BOOTHS.find((x) => x.id === 'catch'); at(a, ct.x, ct.y + 40);
  a.msg({ t: 'arcade', a: 'start', g: 'catch' }); const seed = a.last('arcade').seed; adv(D.ARCADE.catch.dur);
  a.msg({ t: 'arcade', a: 'end', score: 9999 }); const max = D.catchPattern(seed).reduce((s, o) => s + Math.max(0, D.CATCH_PTS[o.kind]), 0);
  assert.equal(a.last('arcade').score, max);
  at(a, 1200, 1200); a.msg({ t: 'arcade', a: 'start', g: 'icing' }); assert.equal(a.last('err').e, 'far');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { GameServer } from '../shared/sim.js';
import * as D from '../shared/data.js';

function setup(cfg = {}) {
  const db = new Map(); let t = 1_000_000;
  const store = { byTokenHash: (th) => { for (const r of db.values()) if (r.th === th) return structuredClone(r); return null; }, put: (r) => db.set(r.id, structuredClone(r)) };
  let n = 0;
  const gs = new GameServer({ store, hash: (s) => 'h' + s, randomId: (k) => (Math.random().toString(36).slice(2) + (n++) + 'abcdefghijklmnopqrstuvwxyz0123456789').slice(0, k), now: () => t, cfg });
  const client = () => { const c = { inbox: [], send(o) { this.inbox.push(o); }, close() {} }; gs.connect(c); c.last = (type) => [...c.inbox].reverse().find((m) => m.t === type); c.msg = (o) => gs.message(c, o); return c; };
  return { gs, db, client, adv: (ms) => { t += ms; gs.tick(); } };
}
const place = (gs, c, x, y) => { const p = c.room.players.get(c.rec.id); p.x = x; p.y = y; };

test('two players join the same room and see each other', () => {
  const { client } = setup();
  const a = client(), b = client();
  a.msg({ t: 'hello', name: 'Anna', look: { hair: 2 } }); a.msg({ t: 'create' });
  const code = a.last('welcome').code;
  b.msg({ t: 'hello', name: 'Ben' }); b.msg({ t: 'join', code });
  assert.equal(b.last('welcome').players.length, 2);
  assert.equal(a.last('pj').p.name, 'Ben');
  assert.equal(b.last('welcome').players.find((p) => p.name === 'Anna').look.hair, 2);
  b.msg({ t: 'chat', text: 'Hallo <b>' });
  assert.equal(a.last('chat').text, 'Hallo <b>');
});

test('purchase, deposit, eating, refund cannot be duplicated', () => {
  const { gs, client, adv } = setup();
  const a = client(); a.msg({ t: 'hello', name: 'A' }); a.msg({ t: 'create' });
  const st = D.STALLS.find((s) => s.id === 'gluehwein'); place(gs, a, st.x, st.y + 30);
  a.msg({ t: 'buy', stall: 'gluehwein', item: 'gluehwein' });
  let me = a.last('me').me; assert.equal(me.cents, 5000 - 800);
  const drink = me.inv[0]; assert.equal(drink.k, 'drink'); assert.equal(me.equip.held, drink.uid);
  for (let i = 0; i < 4; i++) { adv(700); a.msg({ t: 'bite', uid: drink.uid }); }
  me = a.last('me').me; assert.equal(me.inv[0].k, 'mug');
  a.msg({ t: 'refund', stall: 'gluehwein', uid: drink.uid });
  a.msg({ t: 'refund', stall: 'gluehwein', uid: drink.uid });
  me = a.last('me').me; assert.equal(me.cents, 5000 - 500); assert.equal(me.inv.length, 0);
  a.msg({ t: 'buy', stall: 'gluehwein', item: 'gluehwein' });
  place(gs, a, 1200, 1300); a.msg({ t: 'buy', stall: 'wurst', item: 'bratwurst' });
  assert.equal(a.last('err').e, 'far');
  a.inbox.length = 0;
  for (let i = 0; i < 30; i++) { place(gs, a, st.x, st.y + 30); a.msg({ t: 'buy', stall: 'gluehwein', item: 'gluehwein' }); adv(1100); }
  assert.ok(a.last('me').me.cents >= 0);
});

test('angel: eligibility, one gift per visit, survives reconnect', () => {
  const { gs, client, adv } = setup({ angelFirst: 1000, angelEvery: 999999 });
  const a = client(); a.msg({ t: 'hello', name: 'A' }); a.msg({ t: 'create' });
  const code = a.last('welcome').code; const token = a.last('auth').token;
  adv(1500);
  const spot = D.ANGEL_SPOTS[a.last('angel').spot];
  place(gs, a, spot.x, spot.y + 20);
  a.msg({ t: 'angelOpen' }); assert.equal(a.last('angelInfo').eligible, false);
  a.msg({ t: 'angelPick', box: 1 }); assert.equal(a.last('err').e, 'notyet');
  a.msg({ t: 'photo' });
  a.msg({ t: 'angelPick', box: 1 }); const g = a.last('angelGift'); assert.ok(g.reward);
  const before = a.last('me').me.inv.length;
  a.msg({ t: 'angelPick', box: 0 }); assert.equal(a.last('err').e, 'claimed');
  gs.disconnect(a);
  const a2 = client(); a2.msg({ t: 'hello', token }); a2.msg({ t: 'join', code });
  place(gs, a2, spot.x, spot.y + 20); a2.msg({ t: 'angelPick', box: 2 });
  assert.equal(a2.last('err').e, 'claimed'); assert.equal(a2.last('welcome').me.inv.length, before);
  const b = client(); b.msg({ t: 'hello', name: 'B' }); b.msg({ t: 'join', code });
  place(gs, b, spot.x, spot.y + 20); b.msg({ t: 'photo' }); b.msg({ t: 'angelPick', box: 0 });
  assert.ok(b.last('angelGift'));
});

test('gift exchange and share food', () => {
  const { gs, client } = setup();
  const a = client(), b = client();
  a.msg({ t: 'hello', name: 'A' }); a.msg({ t: 'create' }); const code = a.last('welcome').code;
  b.msg({ t: 'hello', name: 'B' }); b.msg({ t: 'join', code });
  const st = D.STALLS.find((s) => s.id === 'mandeln');
  place(gs, a, st.x, st.y + 30); place(gs, b, st.x + 30, st.y + 30);
  a.msg({ t: 'buy', stall: 'mandeln', item: 'mandeln' });
  const it = a.last('me').me.inv[0];
  a.msg({ t: 'share', to: b.rec.id, uid: it.uid });
  assert.equal(b.last('me').me.inv[0].n, 1); assert.equal(a.last('me').me.inv[0].n, 4);
  a.msg({ t: 'give', to: b.rec.id, uid: it.uid });
  assert.equal(b.last('me').me.inv.length, 2); assert.equal(a.last('me').me.inv.length, 0);
  a.msg({ t: 'give', to: b.rec.id, uid: it.uid }); // no longer owned
  assert.equal(b.last('me').me.inv.length, 2);
});

test('both mini-games can be completed', () => {
  const { gs, client, adv } = setup();
  const a = client(); a.msg({ t: 'hello', name: 'A' }); a.msg({ t: 'create' });
  const sb = D.BOOTHS[0]; place(gs, a, sb.x, sb.y + 30);
  a.msg({ t: 'mg', g: 'shoot', a: 'join' }); a.msg({ t: 'mg', g: 'shoot', a: 'start' });
  adv(4100); const room = a.room; const pat = room.shoot.pattern;
  for (const tg of pat) { const now = room.shoot.startAt + tg.t0 + 300; while (gs.now() < now) adv(100); a.msg({ t: 'mg', g: 'shoot', a: 'throw', tid: tg.id }); }
  for (let i = 0; i < 60; i++) adv(100);
  const res = [...a.inbox].reverse().find((m) => m.t === 'mgs' && m.g === 'shoot' && m.results);
  assert.ok(res.results[0][1] > 0);
  const mb = D.BOOTHS[1]; place(gs, a, mb.x, mb.y + 30);
  a.msg({ t: 'mg', g: 'memory', a: 'join' }); a.msg({ t: 'mg', g: 'memory', a: 'start' });
  let guard = 0;
  while (room.memory.state !== 'done' && guard++ < 3000) {
    const m = room.memory;
    if (m.state === 'ask' && !m.picks.has(a.rec.id)) a.msg({ t: 'mg', g: 'memory', a: 'pick', box: m.layout.indexOf(m.ask[0]) });
    if (m.state === 'coopAsk') { const left = m.coop.targets.find((x) => !m.coop.found.has(x)); if (left) a.msg({ t: 'mg', g: 'memory', a: 'pick', box: m.layout.indexOf(left) }); }
    adv(200);
  }
  assert.equal(room.memory.state, 'done'); assert.equal(room.memory.coop.ok, true);
  assert.ok(room.memory.results[0][3] === 500);
});

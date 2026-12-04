// DOMNACHT — authoritative game server core. Transport-agnostic and dependency-free:
// runs in Node (server/index.js) and, for the offline solo preview, in the browser.
import * as D from './data.js';
import { SHOOT, shootPattern, shootPos } from './minigames.js';

const CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const EMOTES = ['wave', 'happy', 'heart', 'peace', 'laugh', 'smile', 'mugup', 'sitpose', 'hugpose', 'eat', 'drink', 'throw', 'shake', 'spin', 'jump2'];
const EQUIP_SLOTS = ['pet', 'pin', 'neck', 'crown', 'w_hat', 'w_scarf', 'w_mit', 'w_fx'];
const rnd = (a, b) => a + Math.random() * (b - a);
const MAX_INV = 90;

export function sanitizeText(s, max) {
  if (typeof s !== 'string') return '';
  s = s.replace(/[\u0000-\u001f\u007f-\u009f­​-‏‪-‮⁠-⁯﻿]/g, '').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, max).join('');
}
export function normLook(l) {
  const out = {};
  for (const [k, n] of Object.entries(D.LOOK_RANGES)) {
    const v = l && l[k];
    out[k] = Number.isInteger(v) && v >= 0 && v < n ? v : 0;
  }
  return out;
}
const dropView = (d) => ({ id: d.id, x: d.x, y: d.y, kind: d.kind, item: d.item || null, cents: d.cents || null });
const ITEM_KINDS = ['food', 'drink', 'mug', 'souv', 'acc', 'postcard', 'frame', 'voucher', 'pet', 'wear', 'charm', 'glass'];

export class GameServer {
  constructor({ store, hash, randomId, now = () => Date.now(), cfg = {} }) {
    this.store = store; this.hash = hash; this.rid = randomId; this.now = now;
    this.cfg = Object.assign({ angelFirst: 120000, angelEvery: 180000, awayMs: 45000, emptyRoomMs: 15 * 60000, cycle: D.CYCLE_MS, goldChance: 0.01, charmChance: 0.5, dogMin: 60000, dogMax: 150000, npcMin: 120000, npcMax: 210000 }, cfg);
    this.rooms = new Map(); this.cache = new Map(); this.dirty = new Set(); this.lastFlush = 0;
  }
  connect(conn) { conn.bucket = { t: this.now(), n: 0 }; conn.rec = null; conn.room = null; }
  disconnect(conn) { if (conn.room) conn.room.onDisconnect(conn); if (conn.rec) this.markDirty(conn.rec); }
  markDirty(rec) { this.dirty.add(rec); }
  flush(force) {
    const now = this.now();
    if (!force && now - this.lastFlush < 2500) return;
    this.lastFlush = now;
    for (const r of this.dirty) this.store.put(r);
    this.dirty.clear();
  }
  message(conn, raw) {
    let m = raw;
    if (typeof raw === 'string') { if (raw.length > 6000) return; try { m = JSON.parse(raw); } catch { return; } }
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    const now = this.now(), b = conn.bucket;
    if (now - b.t > 1000) { b.t = now; b.n = 0; }
    if (++b.n > 50) return; // basic flood protection
    try { this.handle(conn, m, now); } catch (e) { console.error('handler error', m.t, e); }
  }
  handle(conn, m, now) {
    if (m.t === 'ping') return conn.send({ t: 'pong', c: m.c, s: now });
    if (m.t === 'hello') return this.hello(conn, m);
    if (!conn.rec) return;
    if (m.t === 'create') return this.createRoom(conn);
    if (m.t === 'join') return this.joinRoom(conn, m);
    if (m.t === 'profile') return this.profile(conn, m);
    if (conn.room) conn.room.handle(conn, m, now);
  }
  loadByToken(token) {
    if (typeof token !== 'string' || token.length < 16 || token.length > 128) return null;
    const th = this.hash(token);
    for (const r of this.cache.values()) if (r.th === th) return r;
    const r = this.store.byTokenHash(th);
    if (r) { this.migrate(r); this.cache.set(r.id, r); }
    return r;
  }
  migrate(r) {
    r.inv = Array.isArray(r.inv) ? r.inv.filter((i) => i && ITEM_KINDS.includes(i.k)) : [];
    r.equip = Object.assign({ held: null, pet: null, pin: null, neck: null, crown: null, w_hat: null, w_scarf: null, w_mit: null, w_fx: null }, r.equip || {});
    r.regular = r.regular && typeof r.regular === 'object' ? r.regular : {};
    r.album = Array.isArray(r.album) ? r.album : [];
    r.claims = Array.isArray(r.claims) ? r.claims : [];
    r.unlocked = Array.isArray(r.unlocked) ? r.unlocked : [];
    if (!Number.isInteger(r.cents) || r.cents < 0) r.cents = D.START_CENTS;
    r.look = normLook(r.look);
  }
  hello(conn, m) {
    let rec = this.loadByToken(m.token), token = null;
    if (!rec) {
      token = this.rid(32);
      rec = { id: this.rid(10), th: this.hash(token), name: '', look: normLook(m.look), cents: D.START_CENTS, inv: [], equip: {}, album: [], claims: [], unlocked: [], created: this.now() };
      this.migrate(rec); this.cache.set(rec.id, rec);
    }
    const name = sanitizeText(m.name, 16);
    if (name) rec.name = name;
    if (!rec.name) rec.name = 'Gast';
    if (m.look) rec.look = normLook(m.look);
    conn.rec = rec; this.store.put(rec);
    conn.send({ t: 'auth', id: rec.id, token, me: selfView(rec) });
  }
  profile(conn, m) {
    const rec = conn.rec, name = sanitizeText(m.name, 16);
    if (name) rec.name = name;
    if (m.look) rec.look = normLook(m.look);
    this.markDirty(rec);
    conn.send({ t: 'me', me: selfView(rec) });
    if (conn.room) conn.room.broadcastPv(rec.id, true);
  }
  createRoom(conn) {
    if (conn.room) conn.room.leave(conn);
    let code;
    do { code = ''; for (let i = 0; i < 6; i++) code += CODE_CH[Math.floor(Math.random() * CODE_CH.length)]; } while (this.rooms.has(code));
    const room = new Room(this, code);
    this.rooms.set(code, room);
    room.add(conn);
  }
  joinRoom(conn, m) {
    const code = String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    const room = this.rooms.get(code);
    if (!room) return conn.send({ t: 'err', e: 'noroom' });
    if (conn.room && conn.room !== room) conn.room.leave(conn);
    if (!room.players.has(conn.rec.id) && room.players.size >= D.MAX_PLAYERS) return conn.send({ t: 'err', e: 'full' });
    room.add(conn);
  }
  tick() {
    const now = this.now();
    for (const [code, r] of this.rooms) {
      r.tick(now);
      if (r.players.size === 0 && r.emptySince && now - r.emptySince > this.cfg.emptyRoomMs) this.rooms.delete(code);
    }
    this.flush(false);
  }
}

export function selfView(rec) {
  return { id: rec.id, name: rec.name, look: rec.look, cents: rec.cents, inv: rec.inv, equip: rec.equip, album: rec.album, unlocked: rec.unlocked, regular: rec.regular || {}, heinzel: rec.heinzel || [] };
}
function itemView(it) {
  if (!it) return null;
  return { k: it.k, id: it.id || null, n: it.n ?? null, max: it.max ?? null, design: it.design || null, gold: !!it.gold, spicy: !!it.spicy, coaster: !!it.coaster, marks: it.marks || 0 };
}

class Room {
  constructor(gs, code) {
    this.gs = gs; this.code = code; this.iid = gs.rid(12); this.created = gs.now();
    this.players = new Map(); this.visits = new Map(); this.pending = new Map(); this.hands = new Map();
    this.seats = new Array(D.SEATS.length).fill(null);
    this.angel = { spot: -1, next: this.created + gs.cfg.angelFirst, lock: new Map() };
    this.carousel = { t0: this.created, seats: new Array(D.CAROUSEL.seats).fill(null) };
    this.chatLog = []; this.emptySince = null; this.lastPs = 0;
    this.shoot = new ShootGame(this); this.memory = new MemoryGame(this);
    const c = gs.cfg;
    this.drops = []; this.dropSeq = 0; this.lastDrop = 0;
    this.dog = { phase: 'none', next: this.created + rnd(c.dogMin, c.dogMax), x: 0, y: 0, follow: null, until: 0 };
    this.npcPause = D.STROLLERS.map(() => ({ total: 0, since: null })); this.npcReq = null; this.npcNext = this.created + rnd(c.npcMin, c.npcMax);
    this.wishes = []; this.snowmen = D.SNOW_SITE.slots.map(() => ({ parts: [0, 0, 0], deco: {}, by: [] }));
    this.day = 0; this.stats = new Map();
    this.koebes = []; this.koebesBusy = new Set();
    this.extrasInit();
  }
  clock(now) { return D.marketClock(now - this.created, this.gs.cfg.cycle); }
  stat(p, k, n = 1) { if (!p) return; let s = this.stats.get(p.id); if (!s) { s = {}; this.stats.set(p.id, s); } s[k] = (s[k] || 0) + n; }
  dogView() { const d = this.dog; return { phase: d.phase, x: Math.round(d.x), y: Math.round(d.y), follow: d.follow }; }
  npcView() { return { pause: this.npcPause, req: this.npcReq ? { i: this.npcReq.i, until: this.npcReq.until } : null }; }
  send(id, msg) { const p = this.players.get(id); if (p && p.conn) p.conn.send(msg); }
  broadcast(msg, except) { for (const p of this.players.values()) if (p.conn && p.id !== except) p.conn.send(msg); }
  pub(p) {
    return { id: p.id, name: p.rec.name, look: p.rec.look, x: p.x, y: p.y, d: p.d, a: p.a, eq: this.eqView(p.rec), sit: p.sit, ride: p.ride, away: p.away };
  }
  eqView(rec) {
    const find = (uid) => rec.inv.find((i) => i.uid === uid);
    const e = rec.equip;
    const neck = find(e.neck);
    const wid = (u) => { const it = find(u); return it ? it.id : null; };
    return {
      held: itemView(find(e.held)), pet: find(e.pet) ? 'spirit' : null, pin: find(e.pin) ? find(e.pin).id : null,
      neck: neck ? neck.id : null, crown: find(e.crown) ? find(e.crown).id : null,
      w: { hat: wid(e.w_hat), scarf: wid(e.w_scarf), mit: wid(e.w_mit), fx: wid(e.w_fx) },
    };
  }
  broadcastPv(id, full) {
    const p = this.players.get(id); if (!p) return;
    this.broadcast(full ? { t: 'pv', id, eq: this.eqView(p.rec), look: p.rec.look, name: p.rec.name } : { t: 'pv', id, eq: this.eqView(p.rec) });
  }
  sendMe(p) { if (p.conn) p.conn.send({ t: 'me', me: selfView(p.rec) }); this.gs.markDirty(p.rec); }
  toast(p, k, v) { if (p && p.conn) p.conn.send({ t: 'toast', k, v: v || {} }); }
  err(p, e) { if (p && p.conn) p.conn.send({ t: 'err', e }); }
  sys(k, name) { const m = { t: 'sys', k, name }; this.broadcast(m); this.chatLog.push({ sys: k, name, at: this.gs.now() }); this.trimLog(); }
  trimLog() { if (this.chatLog.length > 40) this.chatLog.splice(0, this.chatLog.length - 40); }

  add(conn) {
    const rec = conn.rec, now = this.gs.now();
    let p = this.players.get(rec.id);
    if (p) {
      if (p.conn && p.conn !== conn) { p.conn.send({ t: 'kicked' }); p.conn.room = null; try { p.conn.close(); } catch {} }
      const wasAway = p.away;
      p.conn = conn; p.away = false; p.rec = rec;
      if (wasAway) this.broadcast({ t: 'pback', id: p.id }, p.id);
    } else {
      let x, y, tries = 0;
      do { x = 1200 + (Math.random() - 0.5) * 220; y = 1210 + (Math.random() - 0.5) * 90; } while (D.blocked(x, y) && ++tries < 40);
      p = { id: rec.id, rec, conn, x, y, d: 0, a: 'idle', sit: -1, ride: -1, away: false, lastMv: now, chatTs: [], lastBite: 0, lastSnow: 0, lastEmote: 0, lastPhoto: 0, dirty: false };
      this.players.set(rec.id, p);
      this.broadcast({ t: 'pj', p: this.pub(p) }, rec.id);
      this.sys('join', rec.name);
    }
    conn.room = this; this.emptySince = null;
    conn.send({
      t: 'welcome', code: this.code, iid: this.iid, now, created: this.created, you: rec.id, me: selfView(rec),
      players: [...this.players.values()].map((q) => this.pub(q)),
      angel: { spot: this.angel.spot, next: this.angel.next }, carousel: this.carousel, seats: this.seats,
      market: { created: this.created, cycle: this.gs.cfg.cycle }, drops: this.drops.map(dropView), placed: this.placedView ? this.placedView() : [], dog: this.dogView(), npc: this.npcView(), wishes: this.wishes, snowmen: this.snowmen,
      hands: [...this.hands.entries()].filter(([a, b]) => a < b || true).map(([a, b]) => [a, b]),
      mg: { shoot: this.shoot.lobby(), memory: this.memory.lobby() }, chat: this.chatLog.slice(-30),
      acts: [...(this.visits.get(rec.id) || [])], claimed: rec.claims.includes(this.iid), extras: this.extrasView(p),
    });
  }
  releaseThings(p) {
    if (p.sit >= 0) { this.seats[p.sit] = null; p.sit = -1; this.broadcast({ t: 'sit', id: p.id, seat: -1 }); }
    if (p.ride >= 0) { this.carousel.seats[p.ride] = null; p.ride = -1; p.x = D.CAROUSEL.exit.x; p.y = D.CAROUSEL.exit.y; this.broadcast({ t: 'ride', id: p.id, seat: -1, x: p.x, y: p.y }); }
    this.unhand(p);
    this.angel.lock.delete(p.id);
    for (const [k, r] of this.pending) if (r.from === p.id || r.to === p.id) this.pending.delete(k);
    this.shoot.leave(p.id); this.memory.leave(p.id);
  }
  onDisconnect(conn) {
    const p = this.players.get(conn.rec.id);
    if (!p || p.conn !== conn) return;
    p.conn = null; p.away = true; p.awayAt = this.gs.now();
    this.releaseThings(p);
    this.broadcast({ t: 'paway', id: p.id });
  }
  leave(conn) {
    const p = this.players.get(conn.rec.id);
    if (p && p.conn === conn) this.remove(p);
    conn.room = null;
  }
  remove(p) {
    this.releaseThings(p);
    this.players.delete(p.id);
    this.broadcast({ t: 'pl', id: p.id });
    this.sys('leave', p.rec.name);
    if (this.players.size === 0) this.emptySince = this.gs.now();
  }
  act(p, a) {
    let s = this.visits.get(p.id);
    if (!s) { s = new Set(); this.visits.set(p.id, s); }
    if (!s.has(a)) { s.add(a); if (p.conn) p.conn.send({ t: 'acts', acts: [...s] }); }
  }
  tick(now) {
    for (const p of [...this.players.values()]) if (p.away && now - p.awayAt > this.gs.cfg.awayMs) this.remove(p);
    for (const [k, r] of this.pending) if (now > r.exp) this.pending.delete(k);
    // Angel scheduling (never relocates while someone is talking to it)
    const A = this.angel;
    for (const [id, t] of A.lock) if (now - t > 90000 || !this.players.has(id)) A.lock.delete(id);
    if (now >= A.next) {
      if (A.lock.size === 0) {
        let s; do { s = Math.floor(Math.random() * D.ANGEL_SPOTS.length); } while (s === A.spot);
        A.spot = s; A.next = now + this.gs.cfg.angelEvery;
        this.broadcast({ t: 'angel', spot: s, next: A.next });
      } else A.next = now + 5000;
    }
    this.shoot.tick(now); this.memory.tick(now);
    this.eventsTick(now); this.koebesTick(now); this.extrasTick(now);
    if (now - this.lastPs >= 66) {
      this.lastPs = now;
      const list = [];
      for (const p of this.players.values()) if (p.dirty) { p.dirty = false; list.push([p.id, Math.round(p.x), Math.round(p.y), p.d, p.a]); }
      if (list.length) this.broadcast({ t: 'ps', s: now, l: list });
    }
  }
  eventsTick(now) {
    const c = this.gs.cfg, clk = this.clock(now);
    // closing: send each visitor their evening summary, then a new evening begins
    if (clk.day > this.day) {
      for (const p of this.players.values()) if (p.conn) p.conn.send({ t: 'dayEnd', day: this.day, stats: this.stats.get(p.id) || {} });
      this.stats.clear(); this.day = clk.day;
    }
    // Nikolaus parade: gifts dropped along the route
    if (clk.active.has('parade')) {
      const ev = D.EVENTS.find((e) => e.id === 'parade'), k = (clk.u - ev.at) / ev.dur, pos = D.paradePos(k);
      if (now - this.lastDrop > 4500 && this.drops.length < 30) {
        this.lastDrop = now;
        for (let tries = 0; tries < 8; tries++) {
          const x = pos.x + rnd(-60, 60), y = pos.y + rnd(18, 70);
          if (D.blocked(x, y, 8)) continue;
          const r = Math.random(), kind = r < 0.5 ? 'coin' : r < 0.7 ? 'lebkuchenherz' : r < 0.85 ? 'mandeln' : 'stollen';
          this.drops.push({ id: ++this.dropSeq, x: Math.round(x), y: Math.round(y), kind, at: now });
          this.broadcast({ t: 'drops', list: this.drops.map(dropView), toss: { x: Math.round(pos.x), y: Math.round(pos.y) } });
          break;
        }
      }
    }
    const before = this.drops.length; this.drops = this.drops.filter((d) => now - d.at < 120000);
    if (this.drops.length !== before) this.broadcast({ t: 'drops', list: this.drops.map(dropView) });
    for (const p of this.players.values()) if (!p.away && p.ride < 0) this.pickup(p, now);
    // lost puppy
    const d = this.dog;
    if (d.phase === 'none' && now >= d.next) { const s = D.DOG_SPOTS[Math.floor(Math.random() * D.DOG_SPOTS.length)]; Object.assign(d, { phase: 'lost', x: s.x, y: s.y, follow: null }); this.broadcast({ t: 'dog', dog: this.dogView() }); }
    else if (d.phase === 'follow') {
      const f = this.players.get(d.follow);
      if (!f || f.away) { d.phase = 'lost'; d.follow = null; this.broadcast({ t: 'dog', dog: this.dogView() }); }
      else {
        d.x = f.x - 22; d.y = f.y + 6;
        if (Math.hypot(f.x - D.DOG_OWNER.x, f.y - D.DOG_OWNER.y) < 95) {
          f.rec.cents += 500; this.act(f, 'dog'); this.stat(f, 'dog'); this.stat(f, 'earned', 500);
          d.phase = 'happy'; d.until = now + 7000; d.x = D.DOG_OWNER.x + 26; d.y = D.DOG_OWNER.y + 4;
          this.sendMe(f); this.toast(f, 'dogHome', { cents: 500 }); this.broadcast({ t: 'dog', dog: this.dogView(), hero: f.rec.name });
        }
      }
    } else if (d.phase === 'happy' && now >= d.until) { d.phase = 'none'; d.next = now + rnd(c.dogMin, c.dogMax); this.broadcast({ t: 'dog', dog: this.dogView() }); }
    // a strolling visitor asks someone to take their photo
    if (!this.npcReq && now >= this.npcNext) {
      const i = Math.floor(Math.random() * D.STROLLERS.length);
      this.npcPause[i].since = now; this.npcReq = { i, until: now + 45000, done: new Set() };
      this.broadcast({ t: 'npc', npc: this.npcView() });
    } else if (this.npcReq && now >= this.npcReq.until) {
      const pz = this.npcPause[this.npcReq.i]; pz.total += now - pz.since; pz.since = null;
      this.npcReq = null; this.npcNext = now + rnd(c.npcMin, c.npcMax);
      this.broadcast({ t: 'npc', npc: this.npcView() });
    }
  }
  // ---- Köbes: swaps an empty Stange for a fresh Kölsch unless a coaster lies on top
  inKoelsch(p) { return this.near(p, D.KOELSCH.x, D.KOELSCH.y, D.KOELSCH.r); }
  refillPrice(now) { return this.clock(now).active.has('sale') ? D.KOELSCH.refill - 100 : D.KOELSCH.refill; }
  koebesCall(p, it, now, manual) {
    if (this.koebesBusy.has(it.uid) || !this.inKoelsch(p)) return;
    // no money, no Kölsch: the Köbes does not come over (unless a coaster says the glass can go)
    if (!it.coaster && p.rec.cents < this.refillPrice(now)) {
      if (manual || p.koebesBrokeUid !== it.uid) { p.koebesBrokeUid = it.uid; if (p.conn) p.conn.send({ t: 'koebes', a: 'nomoney', id: p.id }); }
      return;
    }
    p.koebesBrokeUid = null;
    it.koebesIdle = false;
    this.koebesBusy.add(it.uid);
    this.koebes.push({ pid: p.id, uid: it.uid, at: now + 2300, stage: 'walk' });
    this.broadcast({ t: 'koebes', a: 'come', id: p.id });
  }
  koebesCollect(p, it) {
    this.removeItem(p, it.uid);
    this.broadcast({ t: 'koebes', a: 'collect', id: p.id, marks: it.marks });
    this.sendMe(p); this.broadcastPv(p.id);
  }
  koebesRefill(p, it, now) {
    const price = this.refillPrice(now);
    if (p.rec.cents < price) { this.broadcast({ t: 'koebes', a: 'broke', id: p.id }); return; }
    p.rec.cents -= price; it.k = 'drink'; it.n = it.max; it.marks = (it.marks || 1) + 1;
    p.rec.equip.held = it.uid;
    this.stat(p, 'bought'); this.stat(p, 'spent', price); this.stat(p, 'koelsch');
    this.broadcast({ t: 'koebes', a: 'refill', id: p.id, marks: it.marks, price });
    this.sendMe(p); this.broadcastPv(p.id);
  }
  koebesTick(now) {
    const keep = [];
    for (const q of this.koebes) {
      const p = this.players.get(q.pid), it = p && this.item(p, q.uid);
      const gone = !p || p.away || !it || it.k !== 'glass';
      // the Köbes only serves inside the Kölsch corner: walking off cancels his walk or his question
      if (!gone && !this.inKoelsch(p)) { this.koebesBusy.delete(q.uid); this.broadcast({ t: 'koebes', a: 'cancel', id: p.id }); continue; }
      if (gone) { this.koebesBusy.delete(q.uid); continue; }
      if (now < q.at) { keep.push(q); continue; }
      if (q.stage === 'walk') {
        if (it.coaster) { this.koebesBusy.delete(q.uid); this.koebesCollect(p, it); continue; }
        if (p.rec.cents < this.refillPrice(now)) { this.koebesBusy.delete(q.uid); this.broadcast({ t: 'koebes', a: 'broke', id: p.id }); continue; }
        // he is at your table: "Noch eins?"
        keep.push({ pid: p.id, uid: it.uid, at: now + 15000, stage: 'ask' });
        this.broadcast({ t: 'koebes', a: 'ask', id: p.id, price: this.refillPrice(now) });
      } else {
        // no answer: he leaves the empty glass and walks back
        this.koebesBusy.delete(q.uid); it.koebesIdle = true;
        this.broadcast({ t: 'koebes', a: 'leave', id: p.id });
      }
    }
    this.koebes = keep;
    // someone walks back into the Kölsch corner with an empty glass: the Köbes notices
    if (now - (this.lastKoebesScan || 0) > 1000) {
      this.lastKoebesScan = now;
      for (const p of this.players.values()) if (!p.away) for (const it of p.rec.inv) if (it.k === 'glass' && !it.koebesIdle && !this.koebesBusy.has(it.uid) && this.inKoelsch(p)) this.koebesCall(p, it, now);
    }
  }
  on_koebes(p, m, now) {
    // manual 'Ein Kölsch, bitte!' (the Köbes normally notices on his own)
    const it = p.rec.inv.find((x) => x.k === 'glass' && x.stange);
    if (!it) return;
    if (!this.inKoelsch(p)) return this.err(p, 'koelschFar');
    this.koebesCall(p, it, now, true);
  }
  on_koebesAnswer(p, m, now) {
    // reply to "Noch eins?": yes = fresh Kölsch (paid), no = coaster on, he takes the glass
    const i = this.koebes.findIndex((q) => q.pid === p.id && q.stage === 'ask');
    if (i < 0) return;
    const q = this.koebes[i], it = this.item(p, q.uid);
    this.koebes.splice(i, 1); this.koebesBusy.delete(q.uid);
    if (!it || it.k !== 'glass') return;
    if (!this.inKoelsch(p)) return this.broadcast({ t: 'koebes', a: 'cancel', id: p.id });
    if (m.yes) this.koebesRefill(p, it, now);
    else { it.coaster = true; this.koebesCollect(p, it); }
  }
  on_coaster(p, m, now) {
    const it = this.item(p, m.uid);
    if (!it || !it.stange || (it.k !== 'drink' && it.k !== 'glass')) return;
    it.coaster = !it.coaster;
    this.sendMe(p); this.broadcastPv(p.id);
    this.broadcast({ t: 'emote', id: p.id, k: 'smile' });
    if (it.coaster && it.k === 'glass') {
      if (this.koebes.some((q) => q.pid === p.id && q.uid === it.uid && q.stage === 'ask')) return this.on_koebesAnswer(p, { yes: false }, now);
      this.koebesCall(p, it, now);
    }
  }
  on_shakeTree(p, m, now) {
    if (!this.near(p, D.TREE.x, D.TREE.y + 30, 240)) return this.err(p, 'far');
    const cd = this.gs.cfg.treeShakeMs ?? D.TREE_SHAKE.cooldown;
    if (now < (p.rec.treeNext || 0)) { if (p.conn) p.conn.send({ t: 'treeShake', a: 'tired', id: p.id, next: p.rec.treeNext }); return; }
    p.rec.treeNext = now + cd;
    const S = D.TREE_SHAKE, spots = [], pick = () => {
      for (let tries = 0; tries < 30; tries++) {
        const a = Math.random() * Math.PI * 2, r = 118 + Math.random() * 95;
        const x = Math.round(D.TREE.x + Math.cos(a) * r), y = Math.round(D.TREE.y + 10 + Math.abs(Math.sin(a)) * 80 + (Math.sin(a) < 0 ? 30 : 0));
        if (D.blocked(x, y, 10) || spots.some((s) => Math.hypot(s.x - x, s.y - y) < 26)) continue;
        spots.push({ x, y }); return { x, y };
      }
      const f = { x: D.TREE.x + rnd(-80, 80) | 0, y: D.TREE.y + 60 }; spots.push(f); return f;
    };
    const steps = (S.max - S.min) / 10;
    for (let i = 0; i < S.bags; i++) this.drops.push({ id: ++this.dropSeq, ...pick(), kind: 'bag', cents: S.min + Math.floor(Math.random() * (steps + 1)) * 10, at: now, ready: now + 700 });
    // and a shower of coins (€0.10–€0.50 each)
    for (let i = 0; i < S.coins; i++) this.drops.push({ id: ++this.dropSeq, ...pick(), kind: 'tcoin', cents: S.coinMin + Math.floor(Math.random() * ((S.coinMax - S.coinMin) / 10 + 1)) * 10, at: now, ready: now + 700 });
    if (Math.random() < (this.gs.cfg.treeGiftChance ?? S.giftChance)) this.drops.push({ id: ++this.dropSeq, ...pick(), kind: 'gift', item: D.TREE_GIFTS[Math.floor(Math.random() * D.TREE_GIFTS.length)], at: now, ready: now + 700 });
    this.stat(p, 'treeShakes');
    this.broadcast({ t: 'treeShake', a: 'shake', id: p.id, next: p.rec.treeNext });
    this.broadcast({ t: 'emote', id: p.id, k: 'shake' });
    this.broadcast({ t: 'drops', list: this.drops.map(dropView) });
  }
  pickup(p, now) {
    if (!this.drops.length) return;
    const got = this.drops.filter((d) => Math.hypot(d.x - p.x, d.y - p.y) < 30 && !(d.ready && now < d.ready) && !(d.kind === 'gift' && p.rec.inv.length >= MAX_INV));
    if (!got.length) return;
    for (const d of got) {
      if (d.kind === 'tcoin') { p.rec.cents += d.cents; this.stat(p, 'earned', d.cents); }
      else if (d.kind === 'bag') { p.rec.cents += d.cents; this.stat(p, 'earned', d.cents); this.toast(p, 'pickBag', { cents: d.cents }); }
      else if (d.kind === 'gift') { this.addItem(p, this.newItem({ k: 'souv', id: d.item, giftFrom: 'Tannenbaum' })); this.toast(p, 'pickTreeGift', { item: d.item }); }
      else if (d.kind === 'coin') { const c = 100 + Math.floor(Math.random() * 5) * 50; p.rec.cents += c; this.stat(p, 'earned', c); this.toast(p, 'pickCoin', { cents: c }); }
      else if (p.rec.inv.length < MAX_INV) { const f = D.FOODS[d.kind]; this.addItem(p, this.newItem({ k: 'food', id: d.kind, n: f.portions, max: f.portions, giftFrom: 'Nikolaus' })); this.toast(p, 'pickItem', { item: d.kind }); }
      this.stat(p, 'drops');
    }
    const ids = new Set(got.map((d) => d.id)); this.drops = this.drops.filter((d) => !ids.has(d.id));
    this.sendMe(p); this.broadcast({ t: 'drops', list: this.drops.map(dropView), picked: p.id, pk: got.map((d) => d.kind) });
  }
  on_dog(p) {
    const d = this.dog;
    if (d.phase !== 'lost' || !this.near(p, d.x, d.y, 80)) return this.err(p, 'far');
    d.phase = 'follow'; d.follow = p.id;
    this.broadcast({ t: 'dog', dog: this.dogView() });
  }
  on_wish(p, m, now) {
    const text = sanitizeText(m.text, 60); if (!text) return;
    if (!this.near(p, D.TREE.x, D.TREE.y + 30, 230)) return this.err(p, 'far');
    if (now - (p.lastWish || 0) < 6000) return this.err(p, 'slow');
    p.lastWish = now;
    this.wishes.push({ name: p.rec.name, text, at: now, n: this.wishes.length ? this.wishes[this.wishes.length - 1].n + 1 : 1 });
    if (this.wishes.length > 48) this.wishes.shift();
    this.stat(p, 'wishes'); this.act(p, 'wish');
    this.broadcast({ t: 'wishes', list: this.wishes, by: p.rec.name });
  }
  on_snowman(p, m, now) {
    const sm = this.snowmen[m.slot]; if (!sm) return;
    if (!this.near(p, D.SNOW_SITE.x, D.SNOW_SITE.y, 240)) return this.err(p, 'far');
    if (now - (p.lastSnowman || 0) < 260) return;
    p.lastSnowman = now;
    const full = sm.parts.every((x) => x >= D.SNOW_ROLLS);
    if (m.a === 'roll') { const i = sm.parts.findIndex((x) => x < D.SNOW_ROLLS); if (i < 0) return; sm.parts[i] += 1; }
    else if (m.a === 'deco') { if (!full || !D.SNOW_DECOS.includes(m.k)) return; sm.deco[m.k] = !sm.deco[m.k]; }
    else if (m.a === 'reset') { if (!full) return; sm.parts = [0, 0, 0]; sm.deco = {}; sm.by = []; }
    else return;
    if (m.a !== 'reset' && !sm.by.includes(p.rec.name)) { sm.by.push(p.rec.name); if (sm.by.length > 6) sm.by.shift(); }
    this.stat(p, 'snowman'); this.act(p, 'snowman');
    this.broadcast({ t: 'snowmen', list: this.snowmen, by: p.id, slot: m.slot, a: m.a });
  }
  near(p, x, y, r) { return Math.hypot(p.x - x, p.y - y) <= r; }
  item(p, uid) { return typeof uid === 'string' ? p.rec.inv.find((i) => i.uid === uid) : null; }
  newItem(o) { return Object.assign({ uid: this.gs.rid(12) }, o); }
  addItem(target, it) {
    target.rec.inv.push(it);
    if ((it.k === 'mug' || it.k === 'drink') && it.design && !target.rec.album.includes(it.design)) target.rec.album.push(it.design);
    if ((it.k === 'mug' || it.k === 'drink') && it.gold && !target.rec.album.includes('gold:' + it.design)) target.rec.album.push('gold:' + it.design);
  }
  unequip(rec, uid) { for (const k of Object.keys(rec.equip)) if (rec.equip[k] === uid) rec.equip[k] = null; }
  removeItem(p, uid) { const i = p.rec.inv.findIndex((x) => x.uid === uid); if (i < 0) return null; const [it] = p.rec.inv.splice(i, 1); this.unequip(p.rec, uid); return it; }
  other(p, id) { if (typeof id !== 'string' || id === p.id) return null; const o = this.players.get(id); return o && !o.away ? o : null; }

  handle(conn, m, now) {
    const p = this.players.get(conn.rec.id);
    if (!p || p.conn !== conn) return;
    const h = this['on_' + m.t];
    if (typeof h === 'function') h.call(this, p, m, now);
  }
  on_leave(p) { this.remove(p); p.conn && (p.conn.room = null); }
  on_mv(p, m, now) {
    const dt = Math.min(1000, now - p.lastMv); p.lastMv = now;
    const anim = ['idle', 'walk', 'run', 'skate', 'fall'].includes(m.a) ? m.a : 'idle';
    const d = [0, 1, 2, 3].includes(m.d) ? m.d : p.d;
    if (p.sit >= 0 || p.ride >= 0) { if (p.d !== d) { p.d = d; p.dirty = true; } return; }
    if (!num(m.x) || !num(m.y)) return;
    const maxd = D.RUN * 1.35 * (dt / 1000) + 40;
    if (Math.hypot(m.x - p.x, m.y - p.y) > maxd || D.blocked(m.x, m.y, 6)) {
      return p.conn.send({ t: 'corr', x: p.x, y: p.y });
    }
    p.x = m.x; p.y = m.y; p.d = d; p.a = anim; p.dirty = true;
  }
  on_chat(p, m, now) {
    const text = sanitizeText(m.text, 140); if (!text) return;
    p.chatTs = p.chatTs.filter((t) => now - t < 6000);
    if (p.chatTs.length >= 5) return this.err(p, 'slow');
    p.chatTs.push(now);
    this.broadcast({ t: 'chat', id: p.id, name: p.rec.name, text });
    this.chatLog.push({ id: p.id, name: p.rec.name, text, at: now }); this.trimLog();
  }
  on_emote(p, m, now) {
    if (!EMOTES.includes(m.k) || now - p.lastEmote < 250) return;
    if ((m.k === 'spin' || m.k === 'jump2') && !D.onIce(p.x, p.y)) return; // tricks only on the ice
    p.lastEmote = now;
    this.broadcast({ t: 'emote', id: p.id, k: m.k });
  }
  on_buy(p, m) {
    const st = D.SHOPS.find((s) => s.id === m.stall);
    if (!st || !st.items.includes(m.item)) return this.err(p, 'bad');
    const kind = st.wear ? 'wear' : D.SOUVENIRS[m.item] ? 'souv' : 'food';
    if (!this.near(p, st.x, st.y + 30, 170)) return this.err(p, 'far');
    let target = p;
    if (m.forId && m.forId !== p.id) { target = this.other(p, m.forId); if (!target) return this.err(p, 'nofriend'); }
    if (target.rec.inv.length >= MAX_INV) return this.err(p, 'invfull');
    let price, it, mugItem = null;
    if (kind === 'souv') {
      price = D.SOUVENIRS[m.item].price;
      it = this.newItem({ k: 'souv', id: m.item });
    } else if (kind === 'wear') {
      price = D.WEARS[m.item].price;
      it = this.newItem({ k: 'wear', id: m.item });
    } else {
      const f = D.FOODS[m.item]; price = f.price;
      if (this.clock(this.gs.now()).active.has('sale')) price = Math.max(100, price - 100);
      if (f.beer) {
        it = this.newItem({ k: 'drink', id: 'koelsch', n: f.portions, max: f.portions, design: 'stange', stange: true, marks: 1, coaster: false });
      } else if (f.drink) {
        if (m.mug && target === p) {
          mugItem = this.item(p, m.mug);
          if (!mugItem || mugItem.k !== 'mug') return this.err(p, 'bad');
        } else price += D.DEPOSIT;
        it = mugItem ? null : this.newItem({ k: 'drink', id: m.item, n: f.portions, max: f.portions, design: D.MUG_DESIGNS[Math.floor(Math.random() * D.MUG_DESIGNS.length)], dep: true, stall: st.id });
      } else it = this.newItem({ k: 'food', id: m.item, n: f.portions, max: f.portions });
      if (it && m.item === 'bratwurst' && m.senf) it.spicy = true;
      if (it && it.k === 'drink' && !mugItem && Math.random() < this.gs.cfg.goldChance) it.gold = true;
    }
    if (!Number.isInteger(price) || p.rec.cents < price) return this.err(p, 'money');
    p.rec.cents -= price;
    if (mugItem) { const f = D.FOODS[m.item]; Object.assign(mugItem, { k: 'drink', id: m.item, n: f.portions, max: f.portions }); it = mugItem; }
    else this.addItem(target, it);
    // a fresh purchase goes straight into your hand (souvenirs only if your hand is free)
    if (target === p && (kind !== 'souv' || !p.rec.equip.held || mugItem)) { this.unequip(p.rec, it.uid); p.rec.equip.held = it.uid; }
    this.act(p, kind !== 'food' ? 'souvenir' : 'buy');
    p.rec.regular[st.id] = (p.rec.regular[st.id] || 0) + 1;
    this.stat(p, 'bought'); this.stat(p, 'spent', price); if (it.gold) this.stat(p, 'gold');
    this.sendMe(p);
    if (target !== p) { this.sendMe(target); this.toast(target, 'gotTreat', { from: p.rec.name, item: m.item }); this.toast(p, 'boughtFor', { to: target.rec.name, item: m.item }); this.act(p, 'share'); }
    else this.toast(p, it.gold ? 'goldMug' : 'bought', { item: m.item, price, design: it.design });
    this.broadcastPv(p.id);
  }
  on_bite(p, m, now) {
    const it = this.item(p, m.uid);
    if (!it || (it.k !== 'food' && it.k !== 'drink') || !(it.n > 0)) return;
    if (p.rec.equip.neck === it.uid) return this.err(p, 'worn');
    if (now - p.lastBite < 650) return;
    p.lastBite = now;
    it.n -= 1;
    p.rec.equip.held = it.uid;
    const wasDrink = it.k === 'drink';
    this.stat(p, wasDrink ? 'sips' : 'bites');
    if (it.n <= 0) {
      if (wasDrink && it.stange) { it.k = 'glass'; this.koebesCall(p, it, now); }
      else if (wasDrink) { it.k = 'mug'; delete it.n; delete it.max; it.id = null; }
      else {
        this.removeItem(p, it.uid);
        if (it.id === 'lebkuchenherz' && Math.random() < this.gs.cfg.charmChance && p.rec.inv.length < MAX_INV) {
          const ch = this.newItem({ k: 'charm', id: D.CHARMS[Math.floor(Math.random() * D.CHARMS.length)] });
          this.addItem(p, ch); p.rec.equip.held = ch.uid; this.toast(p, 'charm', { id: ch.id }); this.stat(p, 'charms');
        }
      }
    }
    this.broadcast({ t: 'emote', id: p.id, k: wasDrink ? 'drink' : it.spicy ? 'spicy' : 'eat' });
    this.sendMe(p); this.broadcastPv(p.id);
  }
  on_refund(p, m) {
    if (!D.HOT_STALLS.includes(m.stall)) return this.err(p, 'bad');
    const st = D.SHOPS.find((s) => s.id === m.stall);
    if (!this.near(p, st.x, st.y + 30, 170)) return this.err(p, 'far');
    const it = this.item(p, m.uid);
    if (!it || it.k !== 'mug' || it.dep !== true) return this.err(p, 'norefund');
    it.dep = false; // ledger first, then removal: one refund per mug, ever
    this.removeItem(p, it.uid);
    p.rec.cents += D.DEPOSIT;
    this.toast(p, 'refunded', { cents: D.DEPOSIT });
    this.sendMe(p); this.broadcastPv(p.id);
  }
  on_hold(p, m) {
    if (m.uid === null) p.rec.equip.held = null;
    else {
      const it = this.item(p, m.uid);
      if (!it || it.k === 'pet') return;
      this.unequip(p.rec, it.uid);
      p.rec.equip.held = it.uid;
    }
    this.sendMe(p); this.broadcastPv(p.id);
  }
  on_equip(p, m) {
    if (!EQUIP_SLOTS.includes(m.slot)) return;
    if (m.uid === null) { p.rec.equip[m.slot] = null; }
    else {
      const it = this.item(p, m.uid); if (!it) return;
      const ok = (m.slot === 'pet' && it.k === 'pet') || (m.slot === 'pin' && it.k === 'acc' && it.id === 'brooch') ||
        (m.slot === 'crown' && it.k === 'acc' && it.id === 'antlers') ||
        (m.slot === 'neck' && ((it.k === 'food' && it.id === 'lebkuchenherz') || (it.k === 'souv' && it.id === 'herzanhaenger'))) ||
        (m.slot.startsWith('w_') && it.k === 'wear' && D.WEARS[it.id] && 'w_' + D.WEARS[it.id].slot === m.slot);
      if (!ok) return this.err(p, 'bad');
      this.unequip(p.rec, it.uid);
      p.rec.equip[m.slot] = it.uid;
    }
    this.sendMe(p); this.broadcastPv(p.id);
  }
  on_give(p, m) {
    const o = this.other(p, m.to); if (!o) return this.err(p, 'nofriend');
    if (!this.near(p, o.x, o.y, 260)) return this.err(p, 'far');
    if (o.rec.inv.length >= MAX_INV) return this.err(p, 'invfull');
    const it = this.removeItem(p, m.uid); if (!it) return;
    delete it.from; delete it.msg; delete it.anon;
    it.giftFrom = p.rec.name;
    this.addItem(o, it);
    this.act(p, 'gift'); this.stat(p, 'gifts');
    this.sendMe(p); this.sendMe(o);
    this.toast(o, 'gotGift', { from: p.rec.name, item: itemView(it) }); this.toast(p, 'gave', { to: o.rec.name, item: itemView(it) });
    this.broadcast({ t: 'fx', k: 'gift', a: p.id, b: o.id });
    this.broadcastPv(p.id);
  }
  on_share(p, m) {
    const o = this.other(p, m.to); if (!o) return this.err(p, 'nofriend');
    if (!this.near(p, o.x, o.y, 160)) return this.err(p, 'far');
    const it = this.item(p, m.uid);
    if (!it || it.k !== 'food' || !(it.n > 0) || p.rec.equip.neck === it.uid) return this.err(p, 'bad');
    if (o.rec.inv.length >= MAX_INV) return this.err(p, 'invfull');
    it.n -= 1;
    if (it.n <= 0) this.removeItem(p, it.uid);
    const gift = this.newItem({ k: 'food', id: it.id, n: 1, max: it.max, giftFrom: p.rec.name });
    this.addItem(o, gift);
    if (!o.rec.equip.held) o.rec.equip.held = gift.uid;
    this.act(p, 'share'); this.act(o, 'share');
    this.sendMe(p); this.sendMe(o);
    this.toast(o, 'shared', { from: p.rec.name, item: it.id });
    this.broadcast({ t: 'fx', k: 'share', a: p.id, b: o.id });
    this.broadcastPv(p.id); this.broadcastPv(o.id);
  }
  on_postcard(p, m) {
    const o = this.other(p, m.to); if (!o) return this.err(p, 'nofriend');
    const it = this.item(p, m.uid); if (!it || it.k !== 'postcard') return;
    this.removeItem(p, it.uid);
    it.from = p.rec.name; it.msg = sanitizeText(m.msg, 140); delete it.giftFrom;
    this.addItem(o, it);
    this.sendMe(p); this.sendMe(o);
    this.toast(o, 'postcard', { from: p.rec.name, uid: it.uid }); this.toast(p, 'postcardSent', { to: o.rec.name });
  }
  on_voucher(p, m) {
    const o = this.other(p, m.to); if (!o) return this.err(p, 'nofriend');
    if (!D.VOUCHER_GIFTS.includes(m.gift)) return;
    const it = this.item(p, m.uid); if (!it || it.k !== 'voucher') return;
    if (o.rec.inv.length >= MAX_INV) return this.err(p, 'invfull');
    this.removeItem(p, it.uid);
    const g = m.gift === 'lebkuchenherz' ? this.newItem({ k: 'food', id: 'lebkuchenherz', n: 4, max: 4, anon: true }) : this.newItem({ k: 'souv', id: m.gift, anon: true });
    this.addItem(o, g);
    this.sendMe(p); this.sendMe(o);
    this.toast(o, 'secretGift', { item: itemView(g) }); this.toast(p, 'voucherSent', { to: o.rec.name });
  }
  on_use(p, m, now) {
    const it = this.item(p, m.uid); if (!it || it.k !== 'souv') return;
    if (it.id === 'spieluhr') {
      if (now - (p.lastMusic || 0) < 8000) return;
      p.lastMusic = now;
      this.broadcast({ t: 'music', id: p.id });
    }
  }
  on_snow(p, m, now) {
    if (!num(m.x) || !num(m.y) || now - p.lastSnow < 550 || p.ride >= 0) return;
    p.lastSnow = now;
    let dx = m.x - p.x, dy = m.y - p.y; const L = Math.hypot(dx, dy) || 1;
    if (L > 380) { dx = dx / L * 380; dy = dy / L * 380; }
    const x1 = p.x + dx, y1 = p.y + dy;
    let hit = null, best = 30;
    for (const o of this.players.values()) {
      if (o.id === p.id || o.away || o.ride >= 0) continue;
      const dd = Math.hypot(o.x - x1, o.y - 20 - y1 + 20);
      if (dd < best) { best = dd; hit = o.id; }
    }
    if (this.fight) { for (const b of this.fight.bots) { const dd = Math.hypot(b.x - x1, b.y - y1); if (dd < best) { best = dd; hit = b.id; } } }
    if (hit) this.stat(p, 'snowHits');
    if (hit && this.fight) this.fightHit(p.id, hit);
    this.broadcast({ t: 'snow', id: p.id, x0: p.x, y0: p.y, x1, y1, hit });
  }
  on_sit(p, m) {
    if (m.seat === -1) {
      if (p.sit >= 0) { this.seats[p.sit] = null; const s = D.SEATS[p.sit]; p.sit = -1; p.y = s.y + 22; p.dirty = true; this.broadcast({ t: 'sit', id: p.id, seat: -1, x: p.x, y: p.y }); }
      return;
    }
    const s = D.SEATS[m.seat];
    if (!s || this.seats[m.seat] || p.ride >= 0 || !this.near(p, s.x, s.y, 80)) return this.err(p, 'seat');
    if (p.sit >= 0) this.seats[p.sit] = null;
    this.unhand(p);
    this.seats[m.seat] = p.id; p.sit = m.seat; p.x = s.x; p.y = s.y; p.d = 0;
    this.broadcast({ t: 'sit', id: p.id, seat: m.seat, x: p.x, y: p.y });
  }
  on_ride(p, m) {
    const C = D.CAROUSEL, seats = this.carousel.seats;
    if (m.seat === -1) {
      if (p.ride >= 0) { seats[p.ride] = null; p.ride = -1; p.x = C.exit.x + (Math.random() - 0.5) * 60; p.y = C.exit.y; p.dirty = true; this.broadcast({ t: 'ride', id: p.id, seat: -1, x: p.x, y: p.y }); }
      return;
    }
    if (!Number.isInteger(m.seat) || m.seat < 0 || m.seat >= C.seats || seats[m.seat] || !this.near(p, C.x, C.y, 240)) return this.err(p, 'seat');
    if (p.sit >= 0) { this.seats[p.sit] = null; p.sit = -1; }
    if (p.ride >= 0) seats[p.ride] = null;
    this.unhand(p);
    seats[m.seat] = p.id; p.ride = m.seat;
    this.broadcast({ t: 'ride', id: p.id, seat: m.seat });
  }
  on_req(p, m, now) {
    const o = this.other(p, m.to); if (!o) return this.err(p, 'nofriend');
    if (!['hug', 'hands', 'cheers'].includes(m.k)) return;
    if (!this.near(p, o.x, o.y, 120)) return this.err(p, 'far');
    if (m.k === 'cheers' && !(this.holdingDrink(p) && this.holdingDrink(o))) return this.err(p, 'nodrink');
    if (m.k === 'hands' && (this.hands.has(p.id) || this.hands.has(o.id))) return this.err(p, 'busy');
    for (const r of this.pending.values()) if (r.from === p.id && r.to === o.id) return;
    const id = this.gs.rid(8);
    this.pending.set(id, { from: p.id, to: o.id, k: m.k, exp: now + 15000 });
    o.conn.send({ t: 'req', id, from: p.id, name: p.rec.name, k: m.k });
    this.toast(p, 'reqSent', { to: o.rec.name, k: m.k });
  }
  holdingDrink(p) { const it = this.item(p, p.rec.equip.held); return it && it.k === 'drink' && it.n > 0; }
  on_resp(p, m) {
    const r = this.pending.get(m.id); if (!r || r.to !== p.id) return;
    this.pending.delete(m.id);
    const a = this.other(p, r.from); if (!a) return;
    if (!m.ok) return this.toast(a, 'declined', { name: p.rec.name, k: r.k });
    if (!this.near(p, a.x, a.y, 150)) return this.err(p, 'far');
    if (r.k === 'cheers') {
      if (!(this.holdingDrink(p) && this.holdingDrink(a))) return this.err(p, 'nodrink');
      this.act(p, 'cheers'); this.act(a, 'cheers');
    }
    if (r.k === 'hands') {
      if (this.hands.has(p.id) || this.hands.has(a.id) || p.sit >= 0 || a.sit >= 0 || p.ride >= 0 || a.ride >= 0) return;
      this.hands.set(a.id, p.id); this.hands.set(p.id, a.id);
      return this.broadcast({ t: 'hands', a: a.id, b: p.id });
    }
    this.stat(a, r.k === 'hug' ? 'hugs' : 'cheers'); this.stat(p, r.k === 'hug' ? 'hugs' : 'cheers');
    this.broadcast({ t: 'act', k: r.k, a: a.id, b: p.id });
  }
  unhand(p) {
    const o = this.hands.get(p.id); if (!o) return;
    this.hands.delete(p.id); this.hands.delete(o);
    this.broadcast({ t: 'unhands', a: p.id, b: o });
  }
  on_unhand(p) { this.unhand(p); }
  on_photo(p, m, now) {
    if (m.group) {
      if (now - p.lastPhoto < 4000) return;
      p.lastPhoto = now;
      this.broadcast({ t: 'photoCount', by: p.id, name: p.rec.name, at: now + 3200 });
    } else {
      this.act(p, 'photo'); this.stat(p, 'photos');
      const q = this.npcReq;
      if (q && m.npc === q.i && !q.done.has(p.id)) {
        const s = D.STROLLERS[q.i], pos = D.strollerPos(s, D.strollerTime(this.npcPause[q.i], now));
        if (this.near(p, pos.x, pos.y, 320)) {
          q.done.add(p.id); p.rec.cents += 200; this.stat(p, 'earned', 200); this.stat(p, 'npcPhotos');
          this.sendMe(p); this.toast(p, 'npcThanks', { cents: 200 }); this.broadcast({ t: 'npcThanks', i: q.i, id: p.id });
        }
      }
    }
  }
  on_angelOpen(p) {
    const s = D.ANGEL_SPOTS[this.angel.spot];
    if (!s || !this.near(p, s.x, s.y, 150)) return this.err(p, 'far');
    this.angel.lock.set(p.id, this.gs.now());
    const acts = [...(this.visits.get(p.id) || [])];
    p.conn.send({ t: 'angelInfo', eligible: acts.length > 0, claimed: p.rec.claims.includes(this.iid), acts });
  }
  on_angelClose(p) { this.angel.lock.delete(p.id); }
  on_angelPick(p, m) {
    const s = D.ANGEL_SPOTS[this.angel.spot];
    if (!s || !this.near(p, s.x, s.y, 170)) return this.err(p, 'far');
    if (![0, 1, 2].includes(m.box)) return;
    if (p.rec.claims.includes(this.iid)) return this.err(p, 'claimed');
    if (!(this.visits.get(p.id) || new Set()).size) return this.err(p, 'notyet');
    if (p.rec.inv.length >= MAX_INV) return this.err(p, 'invfull');
    let roll = Math.random() * 100, pick = D.ANGEL_REWARDS[0].id;
    for (const r of D.ANGEL_REWARDS) { if (roll < r.w) { pick = r.id; break; } roll -= r.w; }
    const it = {
      mug: () => this.newItem({ k: 'mug', design: 'angel', dep: false }),
      brooch: () => this.newItem({ k: 'acc', id: 'brooch' }),
      postcard: () => this.newItem({ k: 'postcard', id: 'koeln' }),
      frame: () => this.newItem({ k: 'frame', id: 'angel' }),
      voucher: () => this.newItem({ k: 'voucher', id: 'wichtel' }),
      pet: () => this.newItem({ k: 'pet', id: 'spirit' }),
    }[pick]();
    p.rec.claims.push(this.iid);
    if (p.rec.claims.length > 60) p.rec.claims.splice(0, p.rec.claims.length - 60);
    this.addItem(p, it);
    this.gs.store.put(p.rec); // persist the claim immediately
    this.angel.lock.delete(p.id);
    p.conn.send({ t: 'angelGift', box: m.box, reward: pick, item: it });
    this.sendMe(p);
    this.broadcast({ t: 'emote', id: p.id, k: 'happy' });
  }
  on_mg(p, m, now) {
    const g = m.g === 'shoot' ? this.shoot : m.g === 'memory' ? this.memory : null;
    if (!g) return;
    if (m.a === 'join') {
      const b = D.BOOTHS.find((x) => x.id === m.g);
      if (!this.near(p, b.x, b.y + 30, 220)) return this.err(p, 'far');
      g.join(p, now);
    } else if (m.a === 'leave') g.leave(p.id);
    else if (m.a === 'start') g.start(p, now);
    else g.input(p, m, now);
  }
}

// ---------------- Mini-game 1: Sternenschießen ----------------
class ShootGame {
  constructor(room) { this.room = room; this.reset(); }
  reset() { this.state = 'idle'; this.members = new Map(); this.seed = 0; this.startAt = 0; this.countEnd = 0; this.doneAt = 0; this.results = null; this.pattern = null; }
  lobby() { return { state: this.state, members: [...this.members.keys()] }; }
  pushLobby() { this.room.broadcast({ t: 'mgl', g: 'shoot', l: this.lobby() }); }
  snapshot() {
    return { t: 'mgs', g: 'shoot', state: this.state, seed: this.seed, startAt: this.startAt, countEnd: this.countEnd,
      scores: [...this.members.entries()].map(([id, s]) => [id, s.score, s.combo]), results: this.results };
  }
  toMembers(msg) { for (const id of this.members.keys()) this.room.send(id, msg); }
  join(p, now) {
    if (this.state === 'done') this.reset();
    if (this.state === 'play') return this.room.err(p, 'running');
    if (this.members.size >= 6 && !this.members.has(p.id)) return this.room.err(p, 'full');
    if (!this.members.has(p.id)) this.members.set(p.id, { score: 0, combo: 0, best: 0, ammo: SHOOT.ammo, refillAt: 0, hits: new Set() });
    this.pushLobby(); this.toMembers(this.snapshot());
  }
  leave(id) { if (this.members.delete(id)) { if (this.members.size === 0) this.reset(); this.pushLobby(); this.toMembers(this.snapshot()); } }
  start(p, now) {
    if (!this.members.has(p.id) || this.state !== 'idle') return;
    this.state = 'count'; this.countEnd = now + 4000; this.seed = Math.floor(Math.random() * 2 ** 31);
    this.pattern = shootPattern(this.seed);
    this.pushLobby(); this.toMembers(this.snapshot());
  }
  input(p, m, now) {
    if (m.a !== 'throw' || this.state !== 'play') return;
    const s = this.members.get(p.id); if (!s) return;
    if (s.ammo <= 0) { if (now >= s.refillAt) s.ammo = SHOOT.ammo; else return; }
    s.ammo -= 1; if (s.ammo === 0) s.refillAt = now + SHOOT.refill;
    const gt = now - this.startAt;
    const tg = Number.isInteger(m.tid) ? this.pattern[m.tid] : null;
    // accept hits whose target was alive within a latency window
    const alive = tg && !s.hits.has(tg.id) && [0, -250, -500, -750].some((o) => shootPos(tg, gt + o));
    if (alive) {
      s.hits.add(tg.id); s.combo += 1; s.best = Math.max(s.best, s.combo);
      s.score += Math.round(SHOOT.types[tg.type].pts * (1 + 0.1 * Math.min(s.combo - 1, 10)));
    } else s.combo = 0;
    this.toMembers({ t: 'mgs', g: 'shoot', state: this.state, seed: this.seed, startAt: this.startAt, countEnd: this.countEnd, scores: [...this.members.entries()].map(([id, x]) => [id, x.score, x.combo]) });
  }
  tick(now) {
    if (this.state === 'count' && now >= this.countEnd) { this.state = 'play'; this.startAt = this.countEnd; this.toMembers(this.snapshot()); this.pushLobby(); }
    else if (this.state === 'play' && now >= this.startAt + SHOOT.dur + 400) this.finish(now);
    else if (this.state === 'done' && now - this.doneAt > 20000) { this.reset(); this.pushLobby(); }
  }
  finish(now) {
    this.state = 'done'; this.doneAt = now;
    const ranked = [...this.members.entries()].sort((a, b) => b[1].score - a[1].score);
    const solo = ranked.length === 1;
    this.results = ranked.map(([id, s], i) => {
      const cents = solo ? Math.min(1000, 300 + Math.floor(s.score / 150) * 100) : [1000, 700, 500][i] ?? 300;
      const p = this.room.players.get(id);
      let unlock = null;
      if (p) {
        p.rec.cents += cents; this.room.act(p, 'game'); this.room.stat(p, 'games'); this.room.stat(p, 'earned', cents);
        if (s.score >= 700 && !p.rec.unlocked.includes('antlers')) {
          p.rec.unlocked.push('antlers'); this.room.addItem(p, this.room.newItem({ k: 'acc', id: 'antlers' })); unlock = 'antlers';
        }
        this.room.sendMe(p);
      }
      return [id, s.score, cents, s.best, unlock];
    });
    this.toMembers(this.snapshot()); this.pushLobby();
  }
}

// ---------------- Mini-game 2: Geschenke-Memory ----------------
class MemoryGame {
  constructor(room) { this.room = room; this.reset(); }
  reset() { this.state = 'idle'; this.members = new Map(); this.round = 0; this.layout = []; this.ask = null; this.until = 0; this.coop = null; this.results = null; this.phaseStart = 0; this.picks = new Map(); }
  lobby() { return { state: this.state, members: [...this.members.keys()] }; }
  pushLobby() { this.room.broadcast({ t: 'mgl', g: 'memory', l: this.lobby() }); }
  toMembers(msg) { for (const id of this.members.keys()) this.room.send(id, msg); }
  snapshot(forId) {
    const open = this.state === 'reveal' || this.state === 'answer' || this.state === 'coopEnd' || this.state === 'done';
    const pk = this.picks.get(forId);
    return {
      t: 'mgs', g: 'memory', state: this.state, round: this.round, n: this.layout.length, until: this.until, phaseStart: this.phaseStart,
      items: open ? this.layout : null, ask: this.ask, myPick: pk ? pk.box : null, myCorrect: pk ? pk.ok : null,
      coop: this.coop ? { targets: this.coop.targets, found: [...this.coop.found], opened: this.coop.opened, mistakes: this.coop.mistakes, max: this.coop.max, ok: this.coop.ok } : null,
      scores: [...this.members.entries()].map(([id, s]) => [id, s]), results: this.results,
    };
  }
  pushAll() { for (const id of this.members.keys()) this.room.send(id, this.snapshot(id)); }
  join(p) {
    if (this.state === 'done') this.reset();
    if (this.state !== 'idle' && this.state !== 'count') return this.room.err(p, 'running');
    if (this.members.size >= 6 && !this.members.has(p.id)) return this.room.err(p, 'full');
    if (!this.members.has(p.id)) this.members.set(p.id, 0);
    this.pushLobby(); this.pushAll();
  }
  leave(id) { if (this.members.delete(id)) { if (this.members.size === 0) this.reset(); this.pushLobby(); this.pushAll(); } }
  start(p, now) {
    if (!this.members.has(p.id) || this.state !== 'idle') return;
    this.state = 'count'; this.until = now + 4000; this.phaseStart = now;
    this.pushLobby(); this.pushAll();
  }
  shuffle(n) { const a = D.MEM_ITEMS.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
  nextRound(now) {
    this.round += 1; this.picks = new Map();
    this.layout = this.shuffle(D.MEM_SIZES[this.round - 1]);
    this.state = 'reveal'; this.phaseStart = now; this.until = now + (this.round === 5 ? 6500 : 5000); this.ask = null;
    if (this.round === 5) this.coop = { targets: this.shuffle(12).filter((x) => this.layout.includes(x)).slice(0, 3), found: new Set(), opened: [], mistakes: 0, max: 3 + Math.min(3, this.members.size), ok: null };
    this.pushAll();
  }
  input(p, m, now) {
    if (m.a !== 'pick' || !this.members.has(p.id) || !Number.isInteger(m.box) || m.box < 0 || m.box >= this.layout.length) return;
    if (this.state === 'ask') {
      if (this.picks.has(p.id)) return;
      const ok = this.layout[m.box] === this.ask[0];
      this.picks.set(p.id, { box: m.box, ok, t: now });
      if (ok) this.members.set(p.id, this.members.get(p.id) + 100 + Math.round(100 * Math.max(0, this.until - now) / 10000));
      this.room.send(p.id, this.snapshot(p.id));
      if (this.picks.size >= this.members.size) this.until = Math.min(this.until, now + 600);
    } else if (this.state === 'coopAsk') {
      const c = this.coop;
      if (c.opened.some((o) => o[0] === m.box)) return;
      const item = this.layout[m.box], ok = c.targets.includes(item) && !c.found.has(item);
      c.opened.push([m.box, item, ok, p.id]);
      if (ok) { c.found.add(item); this.members.set(p.id, this.members.get(p.id) + 50); } else c.mistakes += 1;
      if (c.found.size === c.targets.length || c.mistakes >= c.max) this.until = Math.min(this.until, now + 500);
      this.pushAll();
    }
  }
  tick(now) {
    if (this.state === 'idle' || now < this.until) return;
    if (this.state === 'count') return this.nextRound(now);
    if (this.state === 'reveal') {
      this.phaseStart = now;
      if (this.round === 5) { this.state = 'coopAsk'; this.ask = this.coop.targets; this.until = now + 26000; }
      else { this.state = 'ask'; this.ask = [this.layout[Math.floor(Math.random() * this.layout.length)]]; this.until = now + 10000; }
      return this.pushAll();
    }
    if (this.state === 'ask') { this.state = 'answer'; this.phaseStart = now; this.until = now + 2600; return this.pushAll(); }
    if (this.state === 'answer') return this.nextRound(now);
    if (this.state === 'coopAsk') {
      this.coop.ok = this.coop.found.size === this.coop.targets.length;
      this.state = 'coopEnd'; this.phaseStart = now; this.until = now + 3200; return this.pushAll();
    }
    if (this.state === 'coopEnd') return this.finish(now);
    if (this.state === 'done') { this.reset(); this.pushLobby(); }
  }
  finish(now) {
    this.state = 'done'; this.until = now + 20000;
    const ranked = [...this.members.entries()].sort((a, b) => b[1] - a[1]);
    const solo = ranked.length === 1, bonus = this.coop && this.coop.ok ? 500 : 0;
    this.results = ranked.map(([id, score], i) => {
      const base = solo ? Math.min(1000, 300 + Math.floor(score / 120) * 100) : [1000, 700, 500][i] ?? 300;
      const p = this.room.players.get(id);
      if (p) { p.rec.cents += base + bonus; this.room.act(p, 'game'); this.room.stat(p, 'games'); this.room.stat(p, 'earned', base + bonus); this.room.sendMe(p); }
      return [id, score, base, bonus];
    });
    this.pushAll(); this.pushLobby();
  }
}


// ================================================================ Extras: ice rink tag, Heinzelmännchen, Prost, choir, snowball fight, Wichteln
const isDrink = (it) => !!it && it.k === 'drink' && (it.n || 0) > 0;
Object.assign(Room.prototype, {
  extrasInit() {
    this.tag = null; this.tagNext = 0;
    this.song = { c: -1, hits: new Map() };
    this.fight = null; this.fightDay = -1;
    this.wichtel = new Map(); this.wichtelDay = -1;
    this.prostSeq = 0;
  },
  extrasView(p) {
    return { tag: this.tagView(), fight: this.fightView(), wichtelIn: this.wichtel.has(p.id) };
  },
  held(p) { return this.item(p, p.rec.equip.held); },
  // -------- Heinzelmännchen
  on_heinzel(p, m) {
    const h = D.HEINZEL.find((x) => x.id === m.id); if (!h) return this.err(p, 'bad');
    const found = p.rec.heinzel || (p.rec.heinzel = []);
    if (found.includes(h.id)) return;
    if (D.heinzelDist(h, p.x, p.y) > D.HEINZEL_REACH + 30) return this.err(p, 'far');
    found.push(h.id);
    p.rec.cents += D.HEINZEL_REWARD.each; this.stat(p, 'heinzel'); this.stat(p, 'earned', D.HEINZEL_REWARD.each);
    const all = found.length >= D.HEINZEL.length;
    if (all) {
      p.rec.cents += D.HEINZEL_REWARD.all; this.stat(p, 'earned', D.HEINZEL_REWARD.all);
      if (!p.rec.inv.some((i) => i.k === 'wear' && i.id === 'heinzelhat')) this.addItem(p, this.newItem({ k: 'wear', id: 'heinzelhat' }));
    }
    this.act(p, 'heinzel');
    this.sendMe(p);
    if (p.conn) p.conn.send({ t: 'heinzel', id: h.id, n: found.length, all, cents: D.HEINZEL_REWARD.each + (all ? D.HEINZEL_REWARD.all : 0) });
  },
  // -------- Prost!
  on_prost(p, m, now) {
    if (now - (p.lastProst || 0) < D.PROST.cooldown) return;
    if (!isDrink(this.held(p))) return this.err(p, 'prostNoDrink');
    const mates = [...this.players.values()].filter((q) => q.id !== p.id && !q.away && q.ride < 0 && this.near(q, p.x, p.y, D.PROST.reach) && isDrink(this.held(q)));
    const npcs = D.REGULARS.map((r, i) => (this.near(p, r.x, r.y, D.PROST.reach) ? i : -1)).filter((i) => i >= 0);
    if (!mates.length && !npcs.length) return this.err(p, 'prostNone');
    p.lastProst = now;
    const day = this.clock(now).day, paid = [];
    const pay = (a, b) => {
      const k = 'd' + day + ':' + b.rec.id, log = a.rec.prost || (a.rec.prost = {});
      for (const key of Object.keys(log)) if (!key.startsWith('d' + day + ':') && key !== 'n' + day) delete log[key];
      if (log[k] || (log['n' + day] || 0) >= D.PROST.perDay) return;
      log[k] = 1; log['n' + day] = (log['n' + day] || 0) + 1;
      a.rec.cents += D.PROST.cents; this.stat(a, 'earned', D.PROST.cents); paid.push(a.id);
    };
    for (const q of mates) { pay(p, q); pay(q, p); q.lastProst = now; }
    for (const q of [p, ...mates]) { this.stat(q, 'prost'); this.act(q, 'prost'); if (paid.includes(q.id)) this.sendMe(q); }
    this.broadcast({ t: 'prost', seq: ++this.prostSeq, ids: [p.id, ...mates.map((q) => q.id)], npcs, x: Math.round(p.x), y: Math.round(p.y), paid, cents: D.PROST.cents });
  },
  // -------- sing along with the choir
  on_sing(p, m, now) {
    if (!num(m.c) || !num(m.k) || m.k < 0 || m.k >= D.SONG.notes.length) return;
    if (!this.near(p, D.CHOIR_ZONE.x, D.CHOIR_ZONE.y, D.CHOIR_ZONE.r + 40)) return;
    const el = now - this.created, cur = D.songAt(el).c;
    if (m.c !== cur && m.c !== cur - 1) return;
    const ok = Math.abs(el - D.noteTime(m.c, m.k)) <= D.SONG.window;
    if (this.song.c !== m.c) { if (this.song.c >= 0 && this.song.c < m.c) this.songEnd(); this.song = { c: m.c, hits: new Map() }; }
    let set = this.song.hits.get(p.id); if (!set) { set = new Set(); this.song.hits.set(p.id, set); }
    if (ok) set.add(m.k);
    if (p.conn) p.conn.send({ t: 'singAck', k: m.k, ok });
  },
  songEnd() {
    const S = this.song; if (!S || S.c < 0 || !S.hits.size) { this.song = { c: -1, hits: new Map() }; return; }
    const N = D.SONG.notes.length, parts = [...S.hits.entries()].filter(([, s]) => s.size > 0);
    const total = parts.reduce((a, [, s]) => a + s.size, 0), team = parts.length ? total / (N * parts.length) : 0;
    const power = team >= 0.7 ? (parts.length >= 2 ? 2 : 1) : team >= 0.4 ? 1 : 0;
    for (const [id, s] of parts) {
      const p = this.players.get(id); if (!p) continue;
      const ratio = s.size / N; let cents = 0;
      if (ratio >= 0.6) cents += 50;
      if (parts.length >= 2 && team >= 0.7) cents += 100;
      if (cents) { p.rec.cents += cents; this.stat(p, 'earned', cents); this.sendMe(p); }
      this.stat(p, 'choir'); this.act(p, 'choir');
      if (p.conn) p.conn.send({ t: 'choirScore', hits: s.size, n: N, team: Math.round(team * 100), parts: parts.length, cents });
    }
    this.broadcast({ t: 'choir', power, parts: parts.length });
    this.song = { c: -1, hits: new Map() };
  },
  // -------- Fangen on the ice
  tagView() { const T = this.tag; return T ? { until: T.until, caught: T.caught } : null; },
  on_tagStart(p, m, now) {
    if (this.tag) return;
    if (!D.onIce(p.x, p.y)) return this.err(p, 'notOnIce');
    if (now < this.tagNext) return this.err(p, 'tagWait');
    this.tag = { until: now + D.TAG.dur, caught: {}, by: p.id, scores: {} };
    this.broadcast({ t: 'tag', tag: this.tagView(), by: p.id });
  },
  on_tag(p, m, now) {
    const T = this.tag; if (!T || !num(m.i) || m.i < 0 || m.i >= D.SKATERS.length || T.caught[m.i]) return;
    if (!D.onIce(p.x, p.y)) return;
    const s = D.skaterPos(m.i, now - this.created);
    if (Math.hypot(s.x - p.x, s.y - p.y) > D.TAG.reach + 40) return;
    T.caught[m.i] = p.id; T.scores[p.id] = (T.scores[p.id] || 0) + 1;
    p.rec.cents += D.TAG.cents; this.stat(p, 'earned', D.TAG.cents); this.stat(p, 'tagged'); this.sendMe(p);
    this.broadcast({ t: 'tag', tag: this.tagView(), caught: m.i, by: p.id });
    if (Object.keys(T.caught).length >= D.SKATERS.length) this.tagEnd(now);
  },
  tagEnd(now) {
    const T = this.tag; if (!T) return;
    const ranked = Object.entries(T.scores).sort((a, b) => b[1] - a[1]);
    let winner = null;
    if (ranked.length && (ranked.length === 1 || ranked[0][1] > ranked[1][1])) {
      const p = this.players.get(ranked[0][0]);
      if (p) { winner = p.id; p.rec.cents += D.TAG.winBonus; this.stat(p, 'earned', D.TAG.winBonus); this.act(p, 'tag'); this.sendMe(p); }
    }
    this.tag = null; this.tagNext = now + D.TAG.cooldown;
    this.broadcast({ t: 'tag', tag: null, result: { scores: T.scores, winner, bonus: D.TAG.winBonus } });
  },
  // -------- 22:00 snowball fight
  fightView() { const F = this.fight; return F ? { teams: F.teams, score: F.score, bots: F.bots.map((b) => ({ id: b.id, team: b.team, look: b.look })), until: F.until } : null; },
  fightStart(now, clk) {
    const ids = [...this.players.values()].filter((p) => !p.away).map((p) => p.id);
    const teams = {}; ids.forEach((id, i) => { teams[id] = i % 2 ? 'g' : 'r'; });
    const count = { r: ids.filter((id) => teams[id] === 'r').length, g: ids.filter((id) => teams[id] === 'g').length };
    let nb = D.FIGHT.bots + ((ids.length + D.FIGHT.bots) % 2);
    const bots = [];
    for (let i = 0; i < nb; i++) {
      const team = count.r <= count.g ? 'r' : 'g'; count[team]++;
      let x, y, tries = 0; do { x = rnd(D.FIGHT.x0 + 40, D.FIGHT.x1 - 40); y = rnd(D.FIGHT.y0 + 20, D.FIGHT.y1 - 20); } while (D.blocked(x, y, 10) && ++tries < 30);
      bots.push({ id: 'bot' + i, team, x, y, tx: x, ty: y, d: 0, a: 'idle', next: now + rnd(1200, 2600), look: { hair: (i * 2 + 1) % 6, hairColor: (i * 3 + 2) % 8, skin: (i * 5) % 6, face: (i + 2) % 5, coat: team === 'r' ? 0 : 2, scarf: team === 'r' ? 0 : 3, hat: 1 + (i % 6) } });
    }
    const ev = D.EVENTS.find((e) => e.id === 'fight');
    this.fight = { teams, score: { r: 0, g: 0 }, bots, hits: {}, until: this.created + (clk.day + ev.at + ev.dur) * this.gs.cfg.cycle, lastPush: 0 };
    this.broadcast({ t: 'fight', fight: this.fightView(), start: true });
  },
  fightHit(throwerId, targetId) {
    const F = this.fight; if (!F) return;
    const team = (id) => F.teams[id] || (F.bots.find((b) => b.id === id) || {}).team;
    const a = team(throwerId), b = team(targetId);
    if (!a || !b || a === b) return;
    F.score[a]++; F.hits[throwerId] = (F.hits[throwerId] || 0) + 1;
    this.broadcast({ t: 'fight', score: F.score });
  },
  fightTick(now) {
    const F = this.fight;
    for (const p of this.players.values()) if (!p.away && !F.teams[p.id]) { const c = { r: 0, g: 0 }; for (const t of Object.values(F.teams)) c[t]++; for (const b of F.bots) c[b.team]++; F.teams[p.id] = c.r <= c.g ? 'r' : 'g'; this.broadcast({ t: 'fight', fight: this.fightView() }); }
    const dt = 0.033;
    for (const b of F.bots) {
      // wander inside the snowfield
      if (Math.hypot(b.tx - b.x, b.ty - b.y) < 8) { b.tx = rnd(D.FIGHT.x0 + 30, D.FIGHT.x1 - 30); b.ty = rnd(D.FIGHT.y0 + 15, D.FIGHT.y1 - 15); }
      const dx = b.tx - b.x, dy = b.ty - b.y, L = Math.hypot(dx, dy) || 1, sp = 95 * dt;
      const nx = b.x + dx / L * sp, ny = b.y + dy / L * sp;
      if (!D.blocked(nx, ny, 8)) { b.x = nx; b.y = ny; b.a = 'walk'; } else { b.tx = b.x; b.ty = b.y; }
      b.d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0;
      if (now >= b.next) {
        b.next = now + rnd(1500, 2700);
        const foes = [...[...this.players.values()].filter((p) => !p.away && p.ride < 0 && F.teams[p.id] && F.teams[p.id] !== b.team), ...F.bots.filter((o) => o.team !== b.team)];
        let tgt = null, bd = 380;
        for (const o of foes) { const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < bd) { bd = d; tgt = o; } }
        if (tgt) {
          const hit = Math.random() < 0.6 - bd / 1100;
          const x1 = hit ? tgt.x : tgt.x + rnd(-50, 50), y1 = hit ? tgt.y : tgt.y + rnd(-30, 30);
          b.d = Math.abs(tgt.x - b.x) > Math.abs(tgt.y - b.y) ? (tgt.x < b.x ? 1 : 2) : tgt.y < b.y ? 3 : 0; b.a = 'throw'; b.throwAt = now;
          this.broadcast({ t: 'snow', id: b.id, x0: Math.round(b.x), y0: Math.round(b.y), x1: Math.round(x1), y1: Math.round(y1), hit: hit ? tgt.id : null, bot: true });
          if (hit) this.fightHit(b.id, tgt.id);
        }
      }
      if (b.throwAt && now - b.throwAt < 400) b.a = 'throw';
    }
    if (now - F.lastPush > 150) { F.lastPush = now; this.broadcast({ t: 'fbots', l: F.bots.map((b) => [b.id, Math.round(b.x), Math.round(b.y), b.d, b.a]) }); }
  },
  fightEnd() {
    const F = this.fight; if (!F) return;
    const win = F.score.r === F.score.g ? null : F.score.r > F.score.g ? 'r' : 'g';
    const mvp = Object.entries(F.hits).filter(([id]) => this.players.has(id)).sort((a, b) => b[1] - a[1])[0];
    for (const p of this.players.values()) {
      const t = F.teams[p.id]; if (!t) continue;
      let c = win === null ? D.FIGHT.lose + 50 : t === win ? D.FIGHT.win : D.FIGHT.lose;
      if (mvp && mvp[0] === p.id) c += D.FIGHT.mvp;
      p.rec.cents += c; this.stat(p, 'earned', c); this.stat(p, 'fight'); this.act(p, 'fight'); this.sendMe(p);
      if (p.conn) p.conn.send({ t: 'fightEnd', score: F.score, team: t, win, cents: c, mvp: mvp ? (this.players.get(mvp[0]) || { rec: { name: '' } }).rec.name : null, myHits: F.hits[p.id] || 0 });
    }
    this.fight = null;
    this.broadcast({ t: 'fight', fight: null });
  },
  // -------- Wichteln
  on_wichtel(p, m, now) {
    const clk = this.clock(now);
    if (!clk.active.has('wichtel')) return this.err(p, 'wichtelClosed');
    if (this.wichtelDay !== clk.day) { this.wichtel.clear(); this.wichtelDay = clk.day; }
    if (this.wichtel.has(p.id)) return this.err(p, 'wichtelDone');
    const it = this.item(p, m.uid);
    if (!it || !['souv', 'food', 'wear', 'mug'].includes(it.k)) return this.err(p, 'bad');
    this.removeItem(p, it.uid);
    this.wichtel.set(p.id, { item: it, name: p.rec.name });
    this.sendMe(p); this.broadcastPv(p.id); this.act(p, 'wichtel');
    if (p.conn) p.conn.send({ t: 'wichtel', a: 'in', n: this.wichtel.size });
    this.broadcast({ t: 'wichtel', a: 'count', n: this.wichtel.size });
  },
  wichtelSwap() {
    const givers = [...this.wichtel.entries()]; this.wichtel.clear();
    const present = givers.filter(([id]) => this.players.has(id));
    if (!present.length) return;
    const gifts = givers.map(([, g]) => g);
    let order;
    if (present.length === 1) {
      // only one Wichtel: the Nikolaus swaps with you
      const pool = ['christbaumkugel', 'glaszapfen', 'holzpferd', 'wichtel', 'glasvogel', 'lavendel', 'armband', 'duftkerze'];
      order = [[present[0][0], { item: this.newItem({ k: 'souv', id: pool[Math.floor(Math.random() * pool.length)] }), name: 'Nikolaus' }]];
    } else {
      const rec = present.map(([id]) => id); let perm;
      for (let tries = 0; tries < 50; tries++) { perm = [...gifts].sort(() => Math.random() - 0.5); if (perm.every((g, i) => i >= rec.length || g.name !== this.players.get(rec[i]).rec.name)) break; }
      order = rec.map((id, i) => [id, perm[i % perm.length]]);
    }
    for (const [id, g] of order) {
      const p = this.players.get(id); if (!p) continue;
      const it = { ...g.item, uid: this.gs.rid(12), giftFrom: 'Wichtel' };
      if (p.rec.inv.length < MAX_INV) this.addItem(p, it);
      this.sendMe(p); this.stat(p, 'wichtel');
      if (p.conn) p.conn.send({ t: 'wichtel', a: 'got', item: { k: it.k, id: it.id, design: it.design || null }, from: g.name });
    }
  },
  extrasTick(now) {
    const clk = this.clock(now);
    if (this.tag && now >= this.tag.until) this.tagEnd(now);
    if (this.song.c >= 0) { const el = now - this.created; if (el > D.noteTime(this.song.c, D.SONG.notes.length - 1) + D.SONG.beat * 2) this.songEnd(); }
    if (clk.active.has('fight')) { if (!this.fight && this.fightDay !== clk.day) { this.fightDay = clk.day; this.fightStart(now, clk); } if (this.fight) this.fightTick(now); }
    else if (this.fight) this.fightEnd();
    if (!clk.active.has('wichtel') && this.wichtel.size && (this.wichtelDay !== clk.day || clk.u >= D.EVENTS.find((e) => e.id === 'wichtel').at)) this.wichtelSwap();
  },
});

// ================================================================ Costumed characters: a joke every time, a gift once per evening
Object.assign(Room.prototype, {
  on_costume(p, m, now) {
    if (!num(m.i) || m.i < 0 || m.i >= D.COSTUMES.length) return;
    if (now - (p.lastCostume || 0) < 1500) return;
    const c = D.COSTUMES[m.i], pos = D.costumePos(m.i, now - this.created);
    if (Math.hypot(pos.x - p.x, pos.y - p.y) > 120) return this.err(p, 'far');
    p.lastCostume = now;
    const day = this.clock(now).day, key = day + ':' + c.id;
    const talks = p.rec.npcTalk || (p.rec.npcTalk = {}), gifts = p.rec.npcGift || (p.rec.npcGift = {});
    for (const k of Object.keys(talks)) if (!k.startsWith(day + ':')) delete talks[k];
    for (const k of Object.keys(gifts)) if (!k.startsWith(day + ':')) delete gifts[k];
    talks[key] = (talks[key] || 0) + 1;
    let line; do { line = Math.floor(Math.random() * c.lines); } while (c.lines > 1 && line === p.lastLine?.[c.id]);
    (p.lastLine || (p.lastLine = {}))[c.id] = line;
    let gift = null, cents = 0;
    if (!gifts[key] && (Math.random() < 0.45 || talks[key] >= 3)) {
      const [k, v] = c.gifts[Math.floor(Math.random() * c.gifts.length)];
      if (k === 'cents') { cents = v; p.rec.cents += v; this.stat(p, 'earned', v); gifts[key] = 1; }
      else if (p.rec.inv.length < MAX_INV) {
        const it = k === 'food' ? this.newItem({ k: 'food', id: v, n: D.FOODS[v].portions, max: D.FOODS[v].portions, giftFrom: c.name }) : this.newItem({ k: 'souv', id: v, giftFrom: c.name });
        this.addItem(p, it); gift = itemView(it); gifts[key] = 1;
      }
      if (gifts[key]) { this.stat(p, 'npcGift'); this.sendMe(p); }
    }
    this.stat(p, 'npcTalk'); this.act(p, 'costume');
    if (p.conn) p.conn.send({ t: 'costume', i: m.i, line, gift, cents });
    this.broadcast({ t: 'costumeSay', i: m.i, line, to: p.id }, p.id);
  },
});

// ================================================================ Souvenirs set down in the world, and the arcade booths
Object.assign(Room.prototype, {
  placedView() { return (this.placed || []).map((o) => ({ id: o.id, owner: o.owner, name: o.name, item: itemView(o.item), x: o.x, y: o.y, s: o.s })); },
  on_place(p, m) {
    this.placed = this.placed || []; this.placeSeq = this.placeSeq || 0;
    const it = this.item(p, m.uid);
    if (!it || !['souv', 'wear', 'mug'].includes(it.k)) return this.err(p, 'bad');
    if (this.placed.filter((o) => o.owner === p.id).length >= D.PLACE.perPlayer) return this.err(p, 'placeMax');
    if (this.placed.length >= D.PLACE.room) return this.err(p, 'placeFull');
    // snap onto a table or a bench nearby, otherwise set it down at your feet
    let x = p.x + (p.d === 1 ? -16 : p.d === 2 ? 16 : 0), y = p.y + (p.d === 3 ? -10 : 8), s = 'ground';
    const near = (list) => list.map((o) => ({ o, d: Math.hypot(o.x - p.x, o.y - p.y) })).sort((a, b) => a.d - b.d)[0];
    const tb = near(D.TABLES), bn = near(D.BENCHES);
    const onIt = (o, w) => this.placed.filter((q) => q.s !== 'ground' && Math.abs(q.y - o.y) < 2 && Math.abs(q.x - o.x) < w).length;
    if (tb && tb.d < D.PLACE.snap && onIt(tb.o, 30) < 3) { s = 'table'; x = tb.o.x + [-10, 10, 0][onIt(tb.o, 30)]; y = tb.o.y; }
    else if (bn && bn.d < D.PLACE.snap + 10 && onIt(bn.o, 40) < 3) { s = 'bench'; x = bn.o.x + [-20, 20, 0][onIt(bn.o, 40)]; y = bn.o.y; }
    else if (D.blocked(x, y, 4)) { x = p.x; y = p.y + 4; }
    this.removeItem(p, it.uid);
    this.placed.push({ id: ++this.placeSeq, owner: p.id, name: p.rec.name, item: it, x: Math.round(x), y: Math.round(y), s });
    this.act(p, 'place'); this.sendMe(p); this.broadcastPv(p.id);
    this.broadcast({ t: 'placed', list: this.placedView(), by: p.id, s });
  },
  on_unplace(p, m) {
    const i = (this.placed || []).findIndex((o) => o.id === m.id); if (i < 0) return;
    const o = this.placed[i];
    if (o.owner !== p.id) return this.err(p, 'notYours');
    if (Math.hypot(o.x - p.x, o.y - p.y) > 90) return this.err(p, 'far');
    if (p.rec.inv.length >= MAX_INV) return this.err(p, 'invfull');
    this.placed.splice(i, 1); this.addItem(p, o.item); this.sendMe(p);
    this.broadcast({ t: 'placed', list: this.placedView() });
  },
  // -------- arcade booths: Tassenturm, Zuckerguss, Mandel-Fang
  on_arcade(p, m, now) {
    if (m.a === 'start') {
      const A = D.ARCADE[m.g], b = D.BOOTHS.find((x) => x.id === m.g); if (!A || !b) return this.err(p, 'bad');
      if (!this.near(p, b.x, b.y + 40, 190)) return this.err(p, 'far');
      if (p.rec.cents < A.fee) return this.err(p, 'money');
      p.rec.cents -= A.fee; this.stat(p, 'spent', A.fee); this.sendMe(p);
      p.arcade = { g: m.g, seed: Math.floor(Math.random() * 1e9), t0: now };
      if (p.conn) p.conn.send({ t: 'arcade', a: 'go', g: m.g, seed: p.arcade.seed });
      return;
    }
    if (m.a === 'end') {
      const S = p.arcade; if (!S) return; p.arcade = null;
      const A = D.ARCADE[S.g], el = now - S.t0; let score = Math.max(0, Math.floor(Number(m.score) || 0));
      if (S.g === 'tower') score = Math.min(score, A.max, Math.floor(el / A.perDrop));
      else if (S.g === 'icing') score = el < A.minMs ? 0 : Math.min(score, A.max);
      else if (S.g === 'catch') { const pat = D.catchPattern(S.seed), max = pat.reduce((a, o) => a + Math.max(0, D.CATCH_PTS[o.kind]), 0); score = Math.min(score, max, el < A.dur - 2500 ? Math.floor(max * el / A.dur) : max); }
      let cents = 0; for (const [s, c] of A.tiers) if (score >= s) cents = c;
      let prize = null;
      const day = this.clock(now).day, key = day + ':' + S.g, log = p.rec.arcadePrize || (p.rec.arcadePrize = {});
      for (const k of Object.keys(log)) if (!k.startsWith(day + ':')) delete log[k];
      if (score >= A.prizeAt && !log[key] && p.rec.inv.length < MAX_INV) {
        const [k, id] = A.prize; const it = k === 'food' ? this.newItem({ k: 'food', id, n: D.FOODS[id].portions, max: D.FOODS[id].portions, giftFrom: 'Preis' }) : this.newItem({ k: 'souv', id, giftFrom: 'Preis' });
        this.addItem(p, it); prize = itemView(it); log[key] = 1;
      }
      if (cents) { p.rec.cents += cents; this.stat(p, 'earned', cents); }
      this.stat(p, 'arcade'); this.act(p, 'arcade'); this.sendMe(p);
      if (p.conn) p.conn.send({ t: 'arcade', a: 'result', g: S.g, score, cents, prize });
    }
  },
});

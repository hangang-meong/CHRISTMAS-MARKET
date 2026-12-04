// DOMNACHT — client game: state, loop, movement, networking glue, world rendering.
import * as D from '../shared/data.js';
import { Scene } from './scene.js';
import { drawChar, drawAngel, drawPet, glowSprite, heartPath, starPath, circ, ell, rr, P, drawDog, drawNikolaus, drawSnowmanBuild, drawWishTag, drawIcon, drawSaxophonist, drawKoebes, drawMoneyBag, drawCuteGift } from './art.js';
import { t, PHRASES, tr, itemName, LANG } from './i18n.js';
import { Audio } from './audio.js';
import { Net } from './net.js';
import { UI } from './ui.js';
import { Extras } from './extras.js';
import { Arcade } from './arcade.js';

const GAME_VERSION = 26;
const tx = (k, v) => t(k, v); // i18n helper usable where `t` is shadowed by the clock
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const lerp = (a, b, k) => a + (b - a) * k;
const DIRV = [[0, 1], [-1, 0], [1, 0], [0, -1]];

export class Game {
  constructor(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.scene = new Scene(); this.audio = new Audio(); this.net = new Net();
    this.settings = Object.assign({ reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, names: true, minimap: true }, load('dn_settings', {}));
    const rl = () => Math.floor(Math.random() * 1000);
    this.profile = load('dn_profile', null) || { name: '', look: { hair: rl() % 6, hairColor: rl() % 8, skin: rl() % 6, face: rl() % 5, coat: rl() % 6, scarf: rl() % 8, hat: 1 + (rl() % 6) } };
    this.token = load('dn_token', null);
    this.mode = 'title'; this.players = new Map(); this.me = null; this.myId = null; this.code = null;
    this.angel = { spot: -1 }; this.carousel = { t0: 0, seats: [] }; this.seats = []; this.hands = new Map(); this.mgl = { shoot: { state: 'idle', members: [] }, memory: { state: 'idle', members: [] } };
    this.acts = []; this.claimed = false; this.muted = new Set(load('dn_muted', []));
    this.market = { created: Date.now(), cycle: D.CYCLE_MS }; this.drops = []; this.dog = { phase: 'none' }; this.dogR = { x: 0, y: 0 }; this.npc = { pause: D.STROLLERS.map(() => ({ total: 0, since: null })), req: null };
    this.wishes = []; this.snowmen = D.SNOW_SITE.slots.map(() => ({ parts: [0, 0, 0], deco: {}, by: [] })); this.npcReact = {}; this.npcThanks = {}; this.prevActive = new Set(); this.wasLit = null;
    this.cam = { x: 1200, y: 600, z: 1 }; this.keys = new Set(); this.joy = { x: 0, y: 0 }; this.mouse = { x: 0, y: 0, wx: 0, wy: 0 };
    this.local = { x: 1200, y: 1220, d: 0, a: 'idle', phase: 0, lastSent: 0, sentX: 0, sentY: 0, sentA: '', sentD: 0, auto: null, lastStepPhase: 0 };
    this.particles = []; this.footprints = []; this.snowballs = []; this.vendorTalk = new Map(); this.prompt = null; this.t = 0; this.lastFrame = performance.now();
    this.photo = { on: false, pose: null, overlays: { names: true, date: true, logo: true }, frame: 'wood' };
    this.extras = new Extras(this); this.arcade = new Arcade(this);
    this.ui = new UI(this);
    this.bindNet(); this.bindInput();
    addEventListener('resize', () => this.resize()); this.resize();
  }
  saveProfile() { store('dn_profile', this.profile); }
  saveSettings() { store('dn_settings', this.settings); }
  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px';
    this.W = w; this.H = h; this.dpr = dpr;
    this.baseZ = Math.max(matchMedia('(pointer: coarse)').matches ? 0.92 : 0.72, Math.min(2.1, Math.min(w / 860, h / 540)));
  }
  async start() {
    this.ui.loading(0);
    const conn = this.net.connect(new URLSearchParams(location.search).has('local'));
    await this.scene.build((p) => this.ui.loading(p * 0.9));
    const mode = await conn;
    this.ui.loading(1);
    if (mode === 'local') this.ui.banner(t('offline'), 9000);
    this.ui.title();
    if (D.VERSION !== GAME_VERSION) this.ui.banner(tx('staleFiles'), 0);
    requestAnimationFrame((ts) => this.frame(ts));
  }
  // ------------------------------------------------ rooms & auth
  authed() {
    return new Promise((res) => {
      if (this.myId && this.net.open && this._authOk) return res();
      this._authWait = res;
      this.net.send({ t: 'hello', token: this.token, name: this.profile.name, look: this.profile.look });
    });
  }
  async createRoom() { this.audio.init(); await this.authed(); this.net.send({ t: 'create' }); }
  async joinRoom(code) { this.audio.init(); await this.authed(); this.net.send({ t: 'join', code }); }
  inviteURL() { const u = new URL(location.href); u.search = ''; u.hash = ''; if (u.pathname.startsWith('/r/')) u.pathname = '/'; u.searchParams.set('room', this.code); if (this.net.mode === 'local') u.searchParams.set('local', '1'); return u.toString(); }
  bindNet() {
    const n = this.net;
    this.extras.bindNet(n); this.arcade.bindNet(n);
    n.on('pong', (m) => n.handlePong(m));
    n.on('auth', (m) => {
      this.myId = m.id; if (m.token) { this.token = m.token; store('dn_token', m.token); }
      this.me = m.me; this._authOk = true; if (this._authWait) { const r = this._authWait; this._authWait = null; r(); }
    });
    n.on('welcome', (m) => this.onWelcome(m));
    n.on('err', (m) => { if (m.e === 'noroom' || m.e === 'full') { this.ui.toast(t('err_' + m.e), 'warn'); if (this.mode === 'title') this.ui.title(); } else this.ui.toast(t('err_' + m.e), 'warn'); this.audio.pop(); });
    n.on('kicked', () => { n.kicked = true; this.ui.banner(t('err_kicked'), 0); });
    n.on('_down', () => { if (this.mode === 'game') this.ui.reconnecting(true); this._authOk = false; });
    n.on('_up', async () => { await this.authed(); if (this.code) this.net.send({ t: 'join', code: this.code }); });
    n.on('pj', (m) => { this.addPlayer(m.p); });
    n.on('pl', (m) => { this.players.delete(m.id); this.ui.refreshPlayers(); });
    n.on('paway', (m) => { const p = this.players.get(m.id); if (p) p.away = true; this.ui.refreshPlayers(); });
    n.on('pback', (m) => { const p = this.players.get(m.id); if (p) p.away = false; this.ui.refreshPlayers(); });
    n.on('ps', (m) => {
      for (const [id, x, y, d, a] of m.l) {
        const p = this.players.get(id); if (!p || id === this.myId) continue;
        p.buf.push({ ts: m.s, x, y, d, a }); if (p.buf.length > 20) p.buf.shift();
      }
    });
    n.on('corr', (m) => { this.local.x = m.x; this.local.y = m.y; });
    n.on('pv', (m) => { const p = this.players.get(m.id); if (!p) return; p.eq = m.eq; if (m.look) { p.look = m.look; p.name = m.name; this.ui.refreshPlayers(); } });
    n.on('me', (m) => { if (this.me && m.me.cents < this.me.cents) this.audio.pay(); this.me = m.me; const p = this.players.get(this.myId); if (p) p.eq = this.eqFromMe(); this.ui.refreshMe(); });
    n.on('chat', (m) => { if (this.muted.has(m.id)) return; const p = this.players.get(m.id); if (p) p.bubble = { text: m.text, until: this.t + 6 }; this.ui.chatLine(m.name, m.text, m.id === this.myId); if (m.id !== this.myId) this.audio.click(); });
    n.on('sys', (m) => this.ui.chatSys(t(m.k === 'join' ? 'joined' : 'left', { n: m.name })));
    n.on('emote', (m) => this.onEmote(m.id, m.k));
    n.on('toast', (m) => this.onToast(m));
    n.on('acts', (m) => { const first = this.acts.length === 0 && m.acts.length > 0; this.acts = m.acts; if (first && !this.claimed) setTimeout(() => this.ui.toast(t('eligibleHint'), 'angel'), 1200); });
    n.on('angel', (m) => { this.angel.spot = m.spot; });
    n.on('sit', (m) => { const p = this.players.get(m.id); if (!p) return; if (p.sit >= 0) this.seats[p.sit] = null; p.sit = m.seat; if (m.seat >= 0) { this.seats[m.seat] = m.id; const s = D.SEATS[m.seat]; p.x = s.x; p.y = s.y; p.buf = []; if (m.id === this.myId) { this.local.x = s.x; this.local.y = s.y; this.local.d = 0; } } else if (m.x != null) { p.x = m.x; p.y = m.y; p.buf = []; if (m.id === this.myId) { this.local.x = m.x; this.local.y = m.y; } } });
    n.on('ride', (m) => { const p = this.players.get(m.id); if (!p) return; if (p.ride >= 0) this.carousel.seats[p.ride] = null; p.ride = m.seat; if (m.seat >= 0) this.carousel.seats[m.seat] = m.id; else if (m.x != null) { p.x = m.x; p.y = m.y; p.buf = []; if (m.id === this.myId) { this.local.x = m.x; this.local.y = m.y; } } this.ui.refreshCtx(); });
    n.on('req', (m) => this.ui.request(m));
    n.on('act', (m) => this.onAct(m));
    n.on('hands', (m) => { this.hands.set(m.a, { partner: m.b, leader: true }); this.hands.set(m.b, { partner: m.a, leader: false }); this.burst('heart', this.players.get(m.a), 4); this.audio.heart(); this.ui.refreshCtx(); });
    n.on('unhands', (m) => { this.hands.delete(m.a); this.hands.delete(m.b); this.ui.refreshCtx(); });
    n.on('snow', (m) => { this.snowballs.push({ ...m, t0: this.t, dur: 0.55 }); this.audio.whoosh(); const p = this.players.get(m.id); if (p) p.emote = { k: 'throw', until: this.t + 0.45 }; });
    n.on('fx', (m) => { const a = this.players.get(m.a), b = this.players.get(m.b); if (a && b) { this.burst(m.k === 'gift' ? 'star' : 'heart', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, 6); this.audio.sparkle(); } });
    n.on('music', (m) => { const p = this.players.get(m.id); if (!p) return; const d = Math.hypot(p.x - this.local.x, p.y - this.local.y); if (d < 600) { this.audio.musicBox(1 - d / 700); this.ui.toast(t('music_play', { n: p.name })); } p.music = this.t + 5; });
    n.on('photoCount', (m) => this.ui.photoCountdown(m));
    n.on('angelInfo', (m) => this.ui.angelInfo(m));
    n.on('angelGift', (m) => { this.claimed = true; this.ui.angelGift(m); });
    n.on('mgl', (m) => { this.mgl[m.g] = m.l; this.ui.refreshBooth(m.g); });
    n.on('mgs', (m) => this.ui.mgState(m));
    n.on('drops', (m) => { const seen = this.dropSeen || (this.dropSeen = new Map()); for (const d of m.list) if (!seen.has(d.id)) seen.set(d.id, this.t); this.drops = m.list; if (m.picked === this.myId && m.pk && m.pk.includes('gift')) this.audio.sparkle(); if (m.picked === this.myId && m.pk && m.pk.includes('tcoin') && !m.pk.includes('bag')) this.audio.coin(); if (m.toss) { this.burst('star', { x: m.toss.x, y: m.toss.y + 30 }, 4); } if (m.picked === this.myId) this.audio.coin(); });
    n.on('dog', (m) => { const was = this.dog.phase; this.dog = m.dog; if (m.dog.phase === 'lost' && was === 'none') { this.dogR.x = m.dog.x; this.dogR.y = m.dog.y; this.ui.toast(t('dogLost'), 'angel'); } if (m.dog.phase === 'happy') { this.burst('heart', { x: D.DOG_OWNER.x, y: D.DOG_OWNER.y }, 8); this.audio.sparkle(); if (m.hero) this.ui.toast(t('dogHero', { n: m.hero })); } });
    n.on('npc', (m) => { const had = this.npc.req; this.npc = m.npc; if (m.npc.req && (!had || had.i !== m.npc.req.i)) { const p = this.strollerAt(m.npc.req.i); if (Math.hypot(p.x - this.local.x, p.y - this.local.y) < 700) this.ui.toast(t('npcAskToast'), 'angel'); } });
    n.on('npcThanks', (m) => { this.npcThanks[m.i] = this.t + 3; });
    n.on('wishes', (m) => { this.wishes = m.list; this.ui.refreshWishes(); if (m.by) this.burst('star', { x: D.TREE.x, y: D.TREE.y - 120 }, 6); });
    n.on('snowmen', (m) => { this.snowmen = m.list; this.ui.refreshSnowman(); const s = D.SNOW_SITE.slots[m.slot]; if (s) { for (let i = 0; i < 5; i++) this.particles.push({ kind: 'snow', x: s.x + (Math.random() - 0.5) * 30, y: s.y - 20, vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 40, life: 0, max: 0.6, s: 1 }); } const p = this.players.get(m.by); if (p && m.a === 'roll') p.emote = { k: 'shake', until: this.t + 0.5 }; });
    n.on('dayEnd', (m) => this.ui.dayEnd(m));
    n.on('treeShake', (m) => {
      if (m.id === this.myId) this.treeNext = m.next;
      if (m.a === 'tired') { if (m.id === this.myId) this.ui.toast(t('treeTired', { s: Math.ceil((m.next - this.serverNow()) / 1000) }), 'warn'); return; }
      this.scene.treeShakeAt = performance.now(); this.audio.rustle();
      for (let i = 0; i < 26; i++) this.particles.push({ kind: 'snow', x: D.TREE.x + (Math.random() - 0.5) * 220, y: D.TREE.y - 60 - Math.random() * 300, vx: (Math.random() - 0.5) * 50, vy: 20 + Math.random() * 60, life: 0, max: 1.2 + Math.random() * 0.8, s: 1 + Math.random() });
      setTimeout(() => this.audio.thud(), 520);
      if (m.id === this.myId) this.ui.toast(t('treeShook'), 'angel');
    });
    n.on('koebes', (m) => {
      const p = this.players.get(m.id); if (!p) return;
      const K = this.koebesR || (this.koebesR = { x: D.KOELSCH.post.x, y: D.KOELSCH.post.y });
      const lines = { come: ['Kölsch?', tx('kbCome')], refill: ['Hier, ein frisches Kölsch!', tx('kbRefill')], collect: ['Na dann, Tschö!', tx('kbCollect')], broke: ['Kein Geld? Dann nicht.', tx('kbBroke')], ask: ['Noch eins?', tx('kbAsk')], leave: ['Dann nicht. Bis gleich!', tx('kbLeave')] };
      if (m.id === this.myId && m.a !== 'ask') this.ui.koebesAsk(null);
      if (m.a === 'cancel') { this.koebesTask = null; if (m.id === this.myId) this.ui.toast(tx('kbCancel')); return; }
      if (m.a === 'nomoney') { if (m.id === this.myId) this.ui.toast(tx('kbNoMoney'), 'warn'); return; }
      if (m.a === 'broke') { this.koebesTask = null; if (m.id === this.myId) this.ui.toast(tx('kbNoMoney'), 'warn'); return; }
      this.koebesTask = { id: m.id, a: m.a, until: this.t + (m.a === 'come' ? 4 : m.a === 'ask' ? 15.5 : 2.6), say: lines[m.a], sayUntil: this.t + (m.a === 'ask' ? 15 : 2.4) };
      if (m.a === 'ask' && m.id === this.myId) { this.audio.greet(); this.ui.koebesAsk(m.price || D.KOELSCH.refill); }
      if (m.a === 'leave' && m.id === this.myId) this.ui.toast(tx('kbLeaveToast'));
      if (m.a === 'refill') { this.audio.clink(); this.burst('star', { x: p.x, y: p.y - 10 }, 5); if (m.id === this.myId) this.ui.toast(tx('kbRefillToast', { n: m.marks, p: ((m.price || 250) / 100).toFixed(2) })); }
      if (m.a === 'collect' && m.id === this.myId) this.ui.toast(tx('kbCollectToast', { n: m.marks }));
      if (m.a === 'broke' && m.id === this.myId) this.ui.toast(tx('err_money'), 'warn');
      if (m.a === 'come' && m.id === this.myId) this.audio.greet();
    });
  }
  eqFromMe() {
    const me = this.me, f = (u) => me.inv.find((i) => i.uid === u), e = me.equip;
    const h = f(e.held); const v = h ? { k: h.k, id: h.id || null, n: h.n ?? null, max: h.max ?? null, design: h.design || null } : null;
    return { held: v, pet: f(e.pet) ? 'spirit' : null, pin: f(e.pin) ? f(e.pin).id : null, neck: f(e.neck) ? f(e.neck).id : null, crown: f(e.crown) ? f(e.crown).id : null };
  }
  addPlayer(p) {
    const q = Object.assign({ buf: [], phase: 0, emote: null, bubble: null, snowUntil: 0, petX: p.x, petY: p.y - 30, rx: p.x, ry: p.y, stepAcc: 0, breathT: Math.random() * 3 }, p);
    q.rx = p.x; q.ry = p.y;
    this.players.set(p.id, q);
    if (p.sit >= 0) this.seats[p.sit] = p.id;
    if (p.ride >= 0) this.carousel.seats[p.ride] = p.id;
    this.ui.refreshPlayers();
    if (p.id !== this.myId && this.mode === 'game') { this.audio.greet(); }
    return q;
  }
  onWelcome(m) {
    const first = this.mode !== 'game';
    this.code = m.code; this.iid = m.iid; this.myId = m.you; this.me = m.me;
    this.net.timeOffset = m.now - Date.now();
    this.players.clear(); this.seats = new Array(D.SEATS.length).fill(null);
    this.carousel = { t0: m.carousel.t0, seats: m.carousel.seats.slice() };
    this.angel = { spot: m.angel.spot }; this.mgl = m.mg; this.acts = m.acts || []; this.claimed = m.claimed;
    this.extras.onWelcome(m.extras); this.extras.placed = m.placed || [];
    this.market = m.market; this.drops = m.drops || []; this.dog = m.dog || { phase: 'none' }; this.dogR = { x: this.dog.x || 0, y: this.dog.y || 0 }; this.npc = m.npc; this.wishes = m.wishes || []; this.snowmen = m.snowmen; this.prevActive = this.clock().active; this.wasLit = this.clock().lit;
    this.hands.clear(); for (const [a, b] of m.hands) { if (!this.hands.has(a) && !this.hands.has(b)) { this.hands.set(a, { partner: b, leader: true }); this.hands.set(b, { partner: a, leader: false }); } }
    for (const p of m.players) this.addPlayer(p);
    const mine = this.players.get(this.myId);
    if (first || !this.local.placed) { this.local.x = mine.x; this.local.y = mine.y; this.local.placed = true; this.cam.x = mine.x; this.cam.y = mine.y - 40; }
    else { this.net.send({ t: 'mv', x: this.local.x, y: this.local.y, d: this.local.d, a: 'idle' }); }
    this.mode = 'game';
    try { history.replaceState(null, '', this.inviteURL()); } catch {}
    this.ui.enterGame(m.chat, first);
    this.ui.reconnecting(false);
  }
  onToast(m) {
    const v = m.v || {}, nm = (i) => (typeof i === 'string' ? itemName({ k: 'food', id: i }) : itemName(i));
    const map = {
      bought: () => { this.vendorSay(PHRASES[2]); if (v.item === 'koelsch' && !this.koelschTip) { this.koelschTip = true; setTimeout(() => this.ui.toast(t('koelschTip'), 'angel'), 900); } return t('bought', { i: nm(v.item) }); },
      boughtFor: () => { return t('boughtFor', { n: v.to, i: nm(v.item) }); },
      gotTreat: () => { this.audio.sparkle(); return t('gotTreat', { n: v.from, i: nm(v.item) }); },
      refunded: () => { this.audio.coin(); this.vendorSay(PHRASES[3]); return t('refunded'); },
      gotGift: () => { this.audio.sparkle(); return t('gotGift', { n: v.from }); },
      gave: () => t('gave', { n: v.to }), shared: () => { this.audio.heart(); return t('shared', { n: v.from, i: nm(v.item) }); },
      postcard: () => { this.audio.sparkle(); setTimeout(() => this.ui.viewPostcardUid(v.uid), 600); return t('postcard', { n: v.from }); },
      postcardSent: () => t('postcardSent', { n: v.to }), secretGift: () => { this.audio.sparkle(); return t('secretGift'); }, voucherSent: () => t('voucherSent', { n: v.to }),
      reqSent: () => t('reqSent', { n: v.to }), declined: () => t('declined', { n: v.name }),
      goldMug: () => { this.audio.chime(); this.burst('star', this.players.get(this.myId), 12); return t('goldMug'); },
      charm: () => { this.audio.sparkle(); this.burst('star', this.players.get(this.myId), 8); return t('charmFound', { n: itemName({ k: 'charm', id: v.id }) }); },
      pickCoin: () => t('pickCoin', { c: (v.cents / 100).toFixed(2) }), pickBag: () => t('pickBag', { c: (v.cents / 100).toFixed(2) }), pickTreeGift: () => t('pickTreeGift', { i: nm(v.item) }), pickItem: () => { this.audio.sparkle(); return t('pickItem', { i: nm(v.item) }); },
      dogHome: () => { this.audio.coin(); return t('dogHome'); }, npcThanks: () => { this.audio.coin(); return t('npcThanksToast'); },
    };
    const f = map[m.k]; if (f) this.ui.toast(f(), ['secretGift', 'gotGift', 'goldMug', 'charm', 'dogHome'].includes(m.k) ? 'gift' : '');
  }
  vendorSay(row) { if (this.ui.shopStall) this.ui.vendorLine(row); }
  onEmote(id, k) {
    const p = this.players.get(id); if (!p) return;
    const dur = { spicy: 1.6, eat: 1.0, drink: 1.3, throw: 0.5, wave: 1.8, happy: 1.6, heart: 2, laugh: 1.6, shake: 1.5, spin: 1.3, jump2: 0.95 }[k] || 2.5;
    p.emote = { k, until: this.t + dur, t0: this.t, dur };
    if (k === 'spin' || k === 'jump2') this.extras.onTrick(p, k);
    const near = Math.hypot(p.x - this.local.x, p.y - this.local.y) < 500;
    if (k === 'eat') { if (near) this.audio.nom(); this.burst('crumb', p, 6); }
    if (k === 'spicy') { if (near) { this.audio.nom(); setTimeout(() => this.audio.yelp(), 380); } p.bubble = { text: 'Scharf!', until: this.t + 2 }; p.blushUntil = this.t + 4; for (let i = 0; i < 8; i++) this.particles.push({ kind: 'steam', x: p.x + (Math.random() - 0.5) * 14, y: p.y - 62, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 30, life: i * -0.08, max: 1, s: 1 }); }
    if (k === 'drink') { if (near) this.audio.sip(); p.blushUntil = this.t + 6; }
    if (k === 'heart' || k === 'happy') { this.burst(k === 'heart' ? 'heart' : 'sparkle', p, 5); if (near && k === 'heart') this.audio.heart(); }
  }
  onAct(m) {
    const a = this.players.get(m.a), b = this.players.get(m.b); if (!a || !b) return;
    const dur = m.k === 'hug' ? 2.8 : 2.2;
    a.emote = { k: m.k, until: this.t + dur }; b.emote = { k: m.k, until: this.t + dur };
    // face each other
    const face = (p, q) => { const dx = q.x - p.x, dy = q.y - p.y; return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0; };
    a.faceOverride = { d: face(a, b), until: this.t + dur }; b.faceOverride = { d: face(b, a), until: this.t + dur };
    if (m.b === this.myId || m.a === this.myId) {
      const other = m.a === this.myId ? b : a, side = this.local.x < other.x ? -1 : 1;
      this.local.auto = { x: other.x + side * 25, y: other.y + 1, until: this.t + 0.5 };
    }
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 30 };
    if (m.k === 'hug') { this.burst('heart', mid, 9); this.audio.heart(); }
    if (m.k === 'cheers') { setTimeout(() => { this.burst('star', { x: mid.x, y: mid.y - 10 }, 10); this.audio.clink(); }, 450); }
  }
  // ------------------------------------------------ input
  bindInput() {
    addEventListener('keydown', (e) => {
      if (this.ui.handleKey(e)) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      this.keys.add(k);
      if (this.mode !== 'game') return;
      if (k === 'e') this.interact();
      else if (k === 'b') this.ui.toggleInventory();
      else if (k === 'p') this.ui.togglePhoto();
      else if (k === 'f') this.throwSnow(0, 0, true);
      else if (k === 'q' && !e.repeat) this.ui.eatNow();
      else if (k === 'r' && !e.repeat) this.shakeTree();
      else if (k === ' ' && !e.repeat) { if (!this.extras.singHit()) this.extras.trick('jump2'); }
      else if (k === 'x' && !e.repeat) this.extras.trick('spin');
      else if (k === 'c' && !e.repeat) { if (this.extras.prostReady()) this.net.send({ t: 'prost' }); }
      else if (k === 'g' && !e.repeat) { if (this.extras.onIceMe() && !this.extras.tag) this.net.send({ t: 'tagStart' }); }
      else if (k === 'v' && !e.repeat) { if (this.extras.inChoir()) this.extras.toggleSing(); }
      else if (k === 'enter') { e.preventDefault(); this.ui.focusChat(); }
      else if (k >= '1' && k <= '5' && !e.repeat) this.emote(['wave', 'happy', 'heart', 'peace', 'laugh'][+k - 1]);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    addEventListener('blur', () => this.keys.clear());
    this.cv.addEventListener('pointermove', (e) => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; const w = this.toWorld(e.clientX, e.clientY); this.mouse.wx = w.x; this.mouse.wy = w.y; });
    this.cv.addEventListener('pointerdown', (e) => {
      this.audio.init();
      if (this.mode !== 'game' || this.ui.blocking()) return;
      const w = this.toWorld(e.clientX, e.clientY); this.mouse.wx = w.x; this.mouse.wy = w.y;
      if (e.pointerType === 'mouse') {
        let best = null, bd = 34;
        for (const p of this.players.values()) { if (p.id === this.myId) continue; const d = Math.hypot(p.x - w.x, p.y - 28 - w.y); if (d < bd) { bd = d; best = p; } }
        if (best) return this.ui.playerMenu(best);
        if (e.button === 2 || e.shiftKey) this.throwSnow(0, 0, true);
      }
    });
    this.cv.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  toWorld(sx, sy) { const z = this.cam.z; return { x: (sx - this.W / 2) / z + this.cam.x, y: (sy - this.H / 2) / z + this.cam.y }; }
  toScreen(wx, wy) { const z = this.cam.z; return { x: (wx - this.cam.x) * z + this.W / 2, y: (wy - this.cam.y) * z + this.H / 2 }; }
  emote(k) { if (this.mode !== 'game') return; this.net.send({ t: 'emote', k }); }
  throwSnow(wx, wy, fromKey) {
    if (this.mode !== 'game' || this.ui.blocking()) return;
    const me = this.players.get(this.myId); if (!me || me.ride >= 0) return;
    if (fromKey) { const v = DIRV[this.local.d]; wx = this.local.x + v[0] * 180; wy = this.local.y + v[1] * 180 - (v[1] === 0 ? 20 : 0); }
    this.net.send({ t: 'snow', x: wx, y: wy + 20 });
  }
  // ------------------------------------------------ interaction targets
  findTarget() {
    const me = this.players.get(this.myId); if (!me) return null;
    const x = this.local.x, y = this.local.y;
    if (me.ride >= 0) return { kind: 'dismount', x, y: y - 105 };
    if (me.sit >= 0) return { kind: 'stand', x, y: y - 90 };
    let best = null, bd = 1e9;
    const consider = (o, d, w = 1) => { if (d * w < bd) { bd = d * w; best = o; } };
    for (const s of [...D.SHOPS, ...D.BOOTHS]) { const d = Math.hypot(s.x - x, s.y + (s.mini ? 26 : 34) - y); if (d < (s.mini ? 72 : 82) && Math.abs(s.x - x) < (s.mini ? 78 : s.wide ? 130 : 100)) consider({ kind: s.items ? 'stall' : 'booth', s, x: s.x, y: s.y - (s.mini ? 178 : 210) }, d); }
    if (this.angel.spot >= 0) { const s = D.ANGEL_SPOTS[this.angel.spot], d = Math.hypot(s.x - x, s.y - y); if (d < 80) consider({ kind: 'angel', x: s.x, y: s.y - 80 }, d, 0.5); }
    const C = D.CAROUSEL, dc = Math.hypot(C.x - x, (C.y - y) * 1.6); if (dc < 190 && y > C.y + 20) consider({ kind: 'carousel', x: C.x, y: C.y - 230 }, dc - 100);
    D.SEATS.forEach((s, i) => { if (!s.sit) return; const d = Math.hypot(s.x - x, s.y + 16 - y); if (d < 34 && !this.seats[i]) consider({ kind: 'seat', i, x: s.x, y: s.y - 60 }, d + 10); });
    for (const p of this.players.values()) { if (p.id === this.myId || p.away || p.ride >= 0) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < 72) consider({ kind: 'player', p, x: p.x, y: p.y - 78 }, d * 0.9); }
    if (this.dog.phase === 'lost') { const d = Math.hypot(this.dogR.x - x, this.dogR.y - y); if (d < 75) consider({ kind: 'dog', x: this.dogR.x, y: this.dogR.y - 46 }, d * 0.6); }
    { const d = Math.hypot(D.TREE.x - x, D.TREE.y + 45 - y); if (d < 120 && y > D.TREE.y + 20) consider({ kind: 'wish', x: D.TREE.x, y: D.TREE.y - 400 }, d + 30); }
    { const d = Math.hypot(D.SNOW_SITE.x - x, D.SNOW_SITE.y - y); if (d < 130) consider({ kind: 'snowman', x: D.SNOW_SITE.x, y: D.SNOW_SITE.y - 110 }, d + 20); }
    if (this.npc && this.npc.req) { const q = this.strollerAt(this.npc.req.i), d = Math.hypot(q.x - x, q.y - y); if (d < 110) consider({ kind: 'npcphoto', x: q.x, y: q.y - 92 }, d * 0.7); }
    this.extras.targets(consider, x, y);
    return best;
  }
  nearTree() { return Math.hypot(D.TREE.x - this.local.x, D.TREE.y + 30 - this.local.y) < 230; }
  shakeTree() {
    if (this.ui.blocking() || !this.nearTree()) return;
    this.audio.init();
    this.net.send({ t: 'shakeTree' });
  }
  interact() {
    if (this.ui.blocking()) return;
    const tg = this.prompt; if (!tg) return;
    this.audio.init(); this.audio.click();
    if (this.extras.interact(tg)) return;
    if (tg.kind === 'stall') { this.ui.openShop(tg.s); this.audio.greet(); this.vendorTalk.set(tg.s.id, this.t + 2.5); }
    else if (tg.kind === 'booth') { if (D.ARCADE[tg.s.id]) this.arcade.open(tg.s.id); else this.ui.openBooth(tg.s.id); }
    else if (tg.kind === 'angel') { this.net.send({ t: 'angelOpen' }); }
    else if (tg.kind === 'carousel') this.ui.openCarousel();
    else if (tg.kind === 'seat') this.net.send({ t: 'sit', seat: tg.i });
    else if (tg.kind === 'stand') this.net.send({ t: 'sit', seat: -1 });
    else if (tg.kind === 'dismount') this.net.send({ t: 'ride', seat: -1 });
    else if (tg.kind === 'player') this.ui.playerMenu(tg.p);
    else if (tg.kind === 'dog') this.net.send({ t: 'dog' });
    else if (tg.kind === 'wish') this.ui.openWishes();
    else if (tg.kind === 'snowman') this.ui.openSnowman();
    else if (tg.kind === 'npcphoto') { if (!this.photo.on) this.ui.togglePhoto(); }
  }
  // ------------------------------------------------ particles
  burst(kind, at, n) {
    if (!at) return; if (this.settings.reduced) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) this.particles.push({ kind, x: at.x + (Math.random() - 0.5) * 20, y: (at.y ?? 0) - (kind === 'heart' ? 50 : 30) + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, life: 0, max: 1.2 + Math.random() * 0.8, s: 0.7 + Math.random() * 0.6, rot: Math.random() * 6 });
  }
  // ------------------------------------------------ loop
  frame(ts) {
    const dt = Math.min(0.05, (ts - this.lastFrame) / 1000); this.lastFrame = ts; this.t += dt;
    try { this.update(dt); this.render(dt); } catch (e) { console.error(e); }
    requestAnimationFrame((x) => this.frame(x));
  }
  serverNow() { return this.net.serverNow(); }
  clock() { return D.marketClock(this.serverNow() - this.market.created, this.market.cycle); }
  strollerAt(i) { return D.strollerPos(D.STROLLERS[i], D.strollerTime(this.npc && this.npc.pause[i], this.serverNow())); }
  eventsUpdate() {
    const clk = this.clk = this.clock();
    if (this.mode !== 'game') return;
    for (const id of clk.active) if (!this.prevActive.has(id)) this.onEventStart(id);
    this.prevActive = clk.active;
    if (this.wasLit === false && clk.lit) { this.burst('star', { x: D.TREE.x, y: D.TREE.y - 200 }, 26); this.burst('sparkle', { x: D.TREE.x, y: D.TREE.y - 120 }, 20); this.audio.chime(); setTimeout(() => this.audio.sparkle(), 300); this.ui.toast(t('litToast'), 'angel'); }
    this.wasLit = clk.lit;
    this.ui.updateClock(clk);
  }
  onEventStart(id) {
    const msgs = { announce: 'evAnnounce', sale: 'evSale', sax: 'evSax', parade: 'evParade', blizzard: 'evBlizzard', fight: 'evFight', wichtel: 'evWichtel', closing: 'evClosing' };
    if (msgs[id]) this.ui.toast(t(msgs[id]), 'angel');
    if (id === 'announce' || id === 'sax' || id === 'parade') this.audio.bell(0.08, 1046);
    if (id === 'closing') { this.audio.toll(); setTimeout(() => this.audio.toll(), 2600); setTimeout(() => this.audio.toll(), 5200); }
  }
  update(dt) {
    const now = this.serverNow();
    this.eventsUpdate();
    this.carouselAngle = ((now - this.carousel.t0) / D.CAROUSEL.period) * Math.PI * 2;
    // glitter drifting off the lit tree
    if (this.clk && this.clk.lit && !this.settings.reduced && this.particles.length < 260) for (let i = 0; i < 2; i++) if (Math.random() < dt * 7) { const u = Math.random(), w = 112 * (1 - u * 0.86); this.particles.push({ kind: 'sparkle', x: D.TREE.x + (Math.random() * 2 - 1) * w, y: D.TREE.y - 40 - u * 310, vx: (Math.random() - 0.5) * 8, vy: 6 + Math.random() * 10, life: 0, max: 1 + Math.random() * 0.8, s: 0.45 + Math.random() * 0.55 }); }
    if (this.mode === 'game') this.updateLocal(dt);
    this.extras.update(dt);
    for (const p of this.players.values()) this.updatePlayer(p, dt, now);
    // particles
    for (const q of this.particles) { q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.kind === 'crumb' || q.kind === 'snow') q.vy += 160 * dt; else q.vy *= 0.97; q.vx *= 0.96; }
    this.particles = this.particles.filter((q) => q.life < q.max);
    if (this.particles.length > 400) this.particles.splice(0, this.particles.length - 400);
    for (const f of this.footprints) f.life += dt; this.footprints = this.footprints.filter((f) => f.life < 7);
    // snowballs land
    for (const s of this.snowballs) if (!s.done && this.t - s.t0 >= s.dur) {
      s.done = true; this.audio.poof();
      for (let i = 0; i < 8; i++) this.particles.push({ kind: 'snow', x: s.x1, y: s.y1 - 22, vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 60, life: 0, max: 0.7, s: 1 });
      if (s.hit) { const p = this.players.get(s.hit); if (p) { p.snowUntil = this.t + 5; p.emote = { k: 'laugh', until: this.t + 1.2 }; } }
      else D.STROLLERS.forEach((st, i) => { const q = this.strollerAt(i); if (Math.hypot(q.x - s.x1, q.y - s.y1) < 30) { const from = this.players.get(s.id); this.npcReact[i] = { until: this.t + 1.8, d: from ? (Math.abs(from.x - q.x) > Math.abs(from.y - q.y) ? (from.x < q.x ? 1 : 2) : from.y < q.y ? 3 : 0) : 0 }; } });
    }
    this.snowballs = this.snowballs.filter((s) => this.t - s.t0 < s.dur + 0.1);
    // angel ambience
    if (this.mode === 'game' && this.angel.spot >= 0) {
      const s = D.ANGEL_SPOTS[this.angel.spot], d = Math.hypot(s.x - this.local.x, s.y - this.local.y);
      if (Math.random() < dt * 6) this.particles.push({ kind: 'sparkle', x: s.x + (Math.random() - 0.5) * 50, y: s.y - Math.random() * 70, vx: 0, vy: -10 - Math.random() * 15, life: 0, max: 1.5, s: 0.6 + Math.random() * 0.5 });
      if (d < 420 && this.t - (this.lastBell || 0) > 4.5) { this.lastBell = this.t; this.audio.bell(0.1 * (1 - d / 440), 1760); if (!this.bellHinted && d > 120) { this.bellHinted = true; this.ui.toast(t('angelNear'), 'angel'); } }
    }
    // vendors greet passers-by in German
    if (this.mode === 'game' && this.t - (this.lastVendorChat || 0) > 9) {
      this.lastVendorChat = this.t; let best = null, bd = 380;
      for (const s of D.SHOPS) { const d = Math.hypot(s.x - this.local.x, s.y - this.local.y); if (d < bd) { bd = d; best = s; } }
      if (best && !this.ui.shopStall) { this.vendorRow = this.vendorRow || {}; this.vendorRow[best.id] = PHRASES[Math.floor(Math.random() * PHRASES.length)]; this.vendorTalk.set(best.id, this.t + 3.4); }
    }
    // carousel music mix
    if (this.mode === 'game') {
      const C = D.CAROUSEL, d = Math.hypot(C.x - this.local.x, C.y - this.local.y); this.audio.setCarousel(Math.max(0, Math.min(1, 1 - (d - 120) / 380)));
      // the choir always sings; the closer you stand, the louder it gets
      const S = D.STAGE, ds = Math.hypot(S.x - this.local.x, S.y - this.local.y);
      // silent beyond about ten steps (300 px) from the stage; close up the choir takes over and the background music steps back
      const kc = Math.max(0, Math.min(1, 1 - (ds - 120) / 180));
      this.audio.setChoir(kc <= 0 ? 0 : Math.min(1, 0.85 * Math.pow(kc, 1.4) * this.extras.choirBoost()));
      const sx = this.saxState(), dx = sx ? Math.hypot(sx.x - this.local.x, sx.y - this.local.y) : 1e9;
      this.audio.setSax(sx && sx.playing ? Math.max(0, Math.min(1, 1 - (dx - 120) / 560)) : 0);
      // dog smoothing
      if (this.dog.phase === 'follow') { const f = this.players.get(this.dog.follow); if (f) { const v = DIRV[f.d] || DIRV[0], tx = f.x - v[0] * 26 - (f.d === 0 || f.d === 3 ? 22 : 0), ty = f.y + 4 - v[1] * 18; this.dogR.x = lerp(this.dogR.x, tx, Math.min(1, dt * 4)); this.dogR.y = lerp(this.dogR.y, ty, Math.min(1, dt * 4)); } }
      else if (this.dog.phase !== 'none') { this.dogR.x = lerp(this.dogR.x, this.dog.x, Math.min(1, dt * 3)); this.dogR.y = lerp(this.dogR.y, this.dog.y, Math.min(1, dt * 3)); }
    }
  }
  updateLocal(dt) {
    const me = this.players.get(this.myId); if (!me) return;
    const L = this.local;
    let ix = 0, iy = 0;
    const blocked = this.ui.blocking() || this.photo.on && this.photo.lock;
    if (!blocked) {
      if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;
      if (this.keys.has('w') || this.keys.has('arrowup')) iy -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) iy += 1;
      if (this.joy.x || this.joy.y) { ix = this.joy.x; iy = this.joy.y; }
    }
    const run = this.keys.has('shift') || Math.hypot(this.joy.x, this.joy.y) > 0.92;
    const hand = this.hands.get(this.myId);
    let moving = false;
    if (me.sit >= 0 || me.ride >= 0) {
      if (me.ride >= 0) { const pos = this.ridePos(me.ride); L.x = pos.x; L.y = pos.y; }
      L.a = 'idle';
      if ((ix || iy) && me.sit >= 0 && !this.standReq) { this.standReq = true; this.net.send({ t: 'sit', seat: -1 }); setTimeout(() => (this.standReq = false), 600); }
    } else if (hand && !hand.leader) {
      const lead = this.players.get(hand.partner);
      if (lead) {
        const side = L.x < lead.x ? -1 : 1, tx = lead.x + side * 26, ty = lead.y + 2;
        const dx = tx - L.x, dy = ty - L.y, d = Math.hypot(dx, dy);
        if (d > 2) { const sp = Math.min(d, D.RUN * 1.2 * dt); this.tryMove(dx / d * sp, dy / d * sp); moving = d > 6; L.a = d > 40 ? 'run' : 'walk'; L.d = lead.d; }
        else L.a = 'idle';
        if (ix || iy) { this.net.send({ t: 'unhand' }); }
      }
    } else if (L.auto && this.t < L.auto.until) {
      const dx = L.auto.x - L.x, dy = L.auto.y - L.y, d = Math.hypot(dx, dy);
      if (d > 1) { const sp = Math.min(d, 220 * dt); this.tryMove(dx / d * sp, dy / d * sp); }
    } else if (this.extras.iceMove(L, ix, iy, run, dt)) {
      L.auto = null; moving = true;
    } else if (ix || iy) {
      L.auto = null;
      const m = Math.hypot(ix, iy), sp = (run ? D.RUN : D.WALK) * Math.min(1, m) * dt;
      this.tryMove(ix / m * sp, iy / m * sp);
      L.d = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 1 : 2) : iy < 0 ? 3 : 0;
      L.a = run ? 'run' : 'walk'; moving = true;
    } else { L.a = 'idle'; if (this.photo.on) L.d = 0; }
    if (!moving && L.a !== 'idle' && !(hand && !hand.leader)) L.a = 'idle';
    me.x = L.x; me.y = L.y; me.d = L.d; me.a = L.a;
    const now = performance.now();
    const changed = Math.abs(L.x - L.sentX) > 0.5 || Math.abs(L.y - L.sentY) > 0.5 || L.a !== L.sentA || L.d !== L.sentD;
    if ((changed && now - L.lastSent > 66) || now - L.lastSent > 1000) {
      L.lastSent = now; L.sentX = L.x; L.sentY = L.y; L.sentA = L.a; L.sentD = L.d;
      this.net.send({ t: 'mv', x: Math.round(L.x * 10) / 10, y: Math.round(L.y * 10) / 10, d: L.d, a: L.a });
    }
    if (this.t - (this.lastKbUi || 0) > 0.25) { this.lastKbUi = this.t; this.ui.refreshKoebes(); this.ui.refreshTree(); this.extras.refreshUi(); }
    this.prompt = this.ui.blocking() ? null : this.findTarget();
    this.ui.setPrompt(this.prompt);
  }
  tryMove(dx, dy) {
    const L = this.local;
    if (!D.blocked(L.x + dx, L.y, 7)) L.x += dx;
    if (!D.blocked(L.x, L.y + dy, 7)) L.y += dy;
  }
  inKoelsch(p) { return Math.hypot(p.x - D.KOELSCH.x, p.y - D.KOELSCH.y) <= D.KOELSCH.r; }
  saxState() {
    const clk = this.clk; if (!clk || !clk.active.has('sax')) return null;
    const ev = D.EVENTS.find((e) => e.id === 'sax'), sec = (clk.u - ev.at) * this.market.cycle / 1000, left = (ev.at + ev.dur - clk.u) * this.market.cycle / 1000;
    const walk = 14, A = D.SAX.from, B = D.SAX;
    if (sec < walk) { const k = sec / walk; return { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, walking: true, dir: 3, playing: false }; }
    if (left < walk) { const k = 1 - left / walk; return { x: B.x + (A.x - B.x) * k, y: B.y + (A.y - B.y) * k, walking: true, dir: 0, playing: false }; }
    return { x: B.x, y: B.y, walking: false, dir: 0, playing: true };
  }
  npcPhotoTarget() {
    const r = this.npc && this.npc.req; if (!r) return null;
    const q = this.strollerAt(r.i); return Math.hypot(q.x - this.local.x, q.y - this.local.y) < 320 ? r.i : null;
  }
  ridePos(seat) {
    const C = D.CAROUSEL, a = this.carouselAngle + (seat / C.seats) * Math.PI * 2;
    return { x: C.x + Math.cos(a) * C.r, y: C.y - 8 + Math.sin(a) * C.r * 0.36 };
  }
  updatePlayer(p, dt, now) {
    if (p.id !== this.myId) {
      if (p.sit < 0 && p.ride < 0 && p.buf.length) {
        const rt = now - 120; let a = null, b = null;
        for (let i = p.buf.length - 1; i >= 0; i--) { if (p.buf[i].ts <= rt) { a = p.buf[i]; b = p.buf[i + 1] || null; break; } }
        if (!a) a = p.buf[0];
        let tx = a.x, ty = a.y;
        if (b) { const k = Math.min(1, (rt - a.ts) / Math.max(1, b.ts - a.ts)); tx = lerp(a.x, b.x, k); ty = lerp(a.y, b.y, k); }
        else if (now - a.ts > 1500) { tx = a.x; ty = a.y; }
        const last = p.buf[p.buf.length - 1];
        if (Math.hypot(tx - p.x, ty - p.y) > 200) { p.x = tx; p.y = ty; } else { p.x = lerp(p.x, tx, Math.min(1, dt * 18)); p.y = lerp(p.y, ty, Math.min(1, dt * 18)); }
        p.d = (b || last).d; p.a = last.a;
      }
      if (p.ride >= 0) { const pos = this.ridePos(p.ride); p.x = pos.x; p.y = pos.y; }
    }
    // walk phase, footsteps, footprints
    const dx = p.x - (p.lx ?? p.x), dy = p.y - (p.ly ?? p.y), mv = Math.hypot(dx, dy);
    p.lx = p.x; p.ly = p.y;
    if (p.ride < 0 && p.sit < 0 && mv > 0.05 && mv < 40) {
      p.phase += mv / 5.2; p.stepAcc += mv;
      if (p.stepAcc > 16) {
        p.stepAcc = 0; p.foot = !p.foot;
        const side = p.foot ? 3.5 : -3.5;
        this.footprints.push({ x: p.x + (p.d === 1 || p.d === 2 ? 0 : side), y: p.y + (p.d === 1 || p.d === 2 ? side * 0.4 : 0) - 1, d: p.d, life: 0 });
        if (this.footprints.length > 220) this.footprints.shift();
        if (p.id === this.myId) this.audio.step(p.a === 'run' ? 1 : 0.7);
        else if (Math.hypot(p.x - this.local.x, p.y - this.local.y) < 260) this.audio.step(0.35);
      }
    }
    // breath in the cold air
    p.breathT -= dt;
    if (p.breathT <= 0 && !p.away) {
      p.breathT = 2.4 + Math.random() * 1.6;
      if (!this.settings.reduced) { const v = DIRV[p.d] || DIRV[0]; for (let i = 0; i < 3; i++) this.particles.push({ kind: 'breath', x: p.x + v[0] * 9, y: p.y - 38 + (p.d === 3 ? -4 : 2) + (p.sit >= 0 ? 7 : 0), vx: v[0] * 14 + (Math.random() - 0.5) * 6, vy: -8 - i * 3, life: -i * 0.1, max: 1.3, s: 0.6 + i * 0.3 }); }
    }
    // pet follows smoothly
    if (p.eq && p.eq.pet) {
      const v = DIRV[p.d] || DIRV[0], tx = p.x - v[0] * 26 - (p.d === 0 || p.d === 3 ? 22 : 0), ty = p.y - 46 - v[1] * 14;
      p.petX = lerp(p.petX, tx, Math.min(1, dt * 3.5)); p.petY = lerp(p.petY, ty, Math.min(1, dt * 3.5));
      if (Math.random() < dt * 3) this.particles.push({ kind: 'sparkle', x: p.petX + (Math.random() - 0.5) * 14, y: p.petY + 2, vx: 0, vy: 8, life: 0, max: 0.9, s: 0.4 });
    }
    if (p.eq && p.eq.w && p.eq.w.fx === 'sparkle' && Math.random() < dt * 5) this.particles.push({ kind: 'sparkle', x: p.x + (Math.random() - 0.5) * 34, y: p.y - 10 - Math.random() * 55, vx: 0, vy: -12, life: 0, max: 1.1, s: 0.45 + Math.random() * 0.4 });
    if (p.emote && this.t > p.emote.until) p.emote = null;
    if (p.bubble && this.t > p.bubble.until) p.bubble = null;
  }
  animFor(p) {
    if (p.emote) { const k = p.emote.k; if (k === 'smile') return 'smile'; return k; }
    if (this.photo.on && p.id === this.myId && this.photo.pose) return this.photo.pose;
    if (p.ride >= 0) return 'ride';
    if (p.sit >= 0) return D.SEATS[p.sit].sit ? 'sit' : 'idle';
    const h = this.hands.get(p.id); if (h && p.a === 'idle') return 'hands';
    return p.a || 'idle';
  }
  // ------------------------------------------------ render
  cameraUpdate(dt) {
    const c = this.cam;
    if (this.mode === 'title') {
      const k = this.t * 0.05;
      c.z = this.baseZ * 0.47; c.x = 1200 + Math.sin(k) * 220; c.y = 170 + Math.sin(k * 0.7) * 40;
    } else {
      const me = this.players.get(this.myId);
      const tz = this.baseZ * (this.photo.on ? 0.82 : me && me.ride >= 0 ? 0.88 : 1);
      c.z = lerp(c.z, tz, Math.min(1, dt * 3));
      const tx = this.local.x, ty = this.local.y - 40 - (this.photo.on ? 90 : 0);
      c.x = lerp(c.x, tx, Math.min(1, dt * 5)); c.y = lerp(c.y, ty, Math.min(1, dt * 5));
    }
    const hw = this.W / 2 / c.z, hh = this.H / 2 / c.z;
    c.x = hw * 2 > D.WORLD.W + 200 ? D.WORLD.W / 2 : Math.max(hw - 100, Math.min(D.WORLD.W + 100 - hw, c.x));
    c.y = Math.max(-560 + hh, Math.min(D.WORLD.H + 90 - hh, c.y));
  }
  render(dt) {
    const ctx = this.ctx;
    if (!this.scene.ready) return;
    const camX0 = this.cam.x;
    this.cameraUpdate(dt);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.drawWorld(ctx, this.W, this.H, this.cam, { ui: true, dt });
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const heavy = this.mode === 'game' && this.clk && this.clk.active.has('blizzard');
    this.scene.drawSnowfall(ctx, this.W, this.H, this.t, dt, (this.cam.x - camX0) * this.cam.z, this.settings.reduced, heavy);
    const vg = ctx.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * 0.35, this.W / 2, this.H / 2, Math.max(this.W, this.H) * 0.75);
    vg.addColorStop(0, 'rgba(10,14,30,0)'); vg.addColorStop(1, 'rgba(10,14,30,0.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, this.W, this.H);
    if (this.mode === 'game' && !this.photo.on) { this.drawLabels(ctx); this.extras.drawHud(ctx); if (this.settings.minimap) this.drawMinimap(ctx); }
    else if (this.mode === 'game' && this.photo.on && this.photo.overlays.names) this.drawLabels(ctx, true);
  }
  // Draws the whole world for a given camera onto ctx (used for the screen and for photos)
  drawWorld(ctx, W, H, cam, opt = {}) {
    const sc = this.scene, z = cam.z, t = this.t;
    sc.drawSky(ctx, W, H, cam.y, t);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y);
    const vx0 = cam.x - W / 2 / z - 40, vx1 = cam.x + W / 2 / z + 40, vy0 = cam.y - H / 2 / z - 40, vy1 = cam.y + H / 2 / z + 40;
    sc.drawGround(ctx, vx0, vy0, vx1, vy1);
    sc.drawRink(ctx, t, vy0, vy1);
    // the Kölsch corner: a warm lantern-lit patch of ground in front of the Glühwein stand
    { const Kc = D.KOELSCH; ctx.save(); ctx.translate(Kc.x, Kc.y); ctx.scale(1, 0.42);
      const gk = ctx.createRadialGradient(0, 0, 10, 0, 0, Kc.r); gk.addColorStop(0, 'rgba(244,206,130,0.30)'); gk.addColorStop(0.85, 'rgba(244,206,130,0.22)'); gk.addColorStop(1, 'rgba(234,201,133,0)');
      ctx.fillStyle = gk; ctx.beginPath(); ctx.arc(0, 0, Kc.r, 0, Math.PI * 2); ctx.fill();
      ctx.setLineDash([12, 9]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(250,215,140,0.8)'; ctx.beginPath(); ctx.arc(0, 0, Kc.r - 8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore(); }
    // footprints
    for (const f of this.footprints) { ctx.globalAlpha = 0.35 * (1 - f.life / 7); ctx.save(); ctx.translate(f.x, f.y); if (f.d === 1 || f.d === 2) ctx.rotate(Math.PI / 2); ell(ctx, 0, 0, 2.2, 3.4, '#cdd6ea'); ctx.restore(); }
    ctx.globalAlpha = 1;
    // sortable entities
    const list = [];
    for (const o of sc.staticObjs) { if (o.y < vy0 - 60 || o.y > vy1 + 1100) continue; list.push(o); }
    const riders = {}, ghosts = [];
    for (const p of this.players.values()) {
      if (p.away && p.id !== this.myId && this.t % 1 < 0) continue;
      const eq = p.eq || {}, anim = this.animFor(p), fo = p.faceOverride && this.t < p.faceOverride.until ? p.faceOverride.d : p.d;
      const hand = this.hands.get(p.id); let reach = null;
      if (hand) { const q = this.players.get(hand.partner); if (q) reach = q.x > p.x ? 'R' : 'L'; }
      const o = { dir: fo, t: t + (p.seed || p.id.charCodeAt(0)), seed: p.id.charCodeAt(1) || 0, anim, phase: p.phase, eq, snow: this.t < p.snowUntil, blush: p.blushUntil && this.t < p.blushUntil ? 1 : 0, alpha: p.away ? 0.45 : 1, reach };
      if (p.ride >= 0) { riders[p.ride] = (x, y, dir) => drawChar(ctx, p.look, { ...o, x, y, dir: dir > 0 ? 2 : 1, anim: 'ride', noShadow: true }); continue; }
      const tr = this.extras.trickPose(p);
      if (tr) list.push({ y: p.y, draw: () => { ell(ctx, p.x, p.y, 12.5 * (1 - tr.lift / 80), 4.2 * (1 - tr.lift / 80), 'rgba(14,20,40,0.32)'); drawChar(ctx, p.look, { ...o, x: p.x, y: p.y - tr.lift, dir: tr.dir, noShadow: true }); } });
      else list.push({ y: p.y + (p.sit >= 0 ? 6 : 0), draw: () => drawChar(ctx, p.look, { ...o, x: p.x, y: p.y + (p.sit >= 0 ? -2 : 0) }) });
      // characters standing behind a stall roof stay visible as a soft see-through outline
      if (sc.stalls.some((s) => Math.abs(p.x - s.x) < (s.mini ? 84 : s.wide ? 145 : 112) && p.y < s.y - 12 && p.y > s.y - (s.mini ? 195 : 245)) || (p.y < D.TREE.y - 20 && p.y > D.TREE.y - 400 && Math.abs(p.x - D.TREE.x) < 30 + 100 * (1 - (D.TREE.y - p.y) / 420))) ghosts.push(() => drawChar(ctx, p.look, { ...o, x: p.x, y: p.y, alpha: 0.42, noShadow: true }));
      if (eq.pet) list.push({ y: p.petY + 46, draw: () => drawPet(ctx, p.petX, p.petY, t + 1) });
    }
    // strollers
    const now = this.serverNow();
    const clk = this.clk || this.clock();
    const bubbles = this._npcBubbles = [];
    D.STROLLERS.forEach((s, i) => {
      const pos = this.strollerAt(i); if (pos.x < vx0 - 50 || pos.x > vx1 + 50) return;
      const asking = this.npc && this.npc.req && this.npc.req.i === i, react = this.npcReact[i] && this.npcReact[i].until > this.t, thanks = this.npcThanks[i] > this.t;
      const anim = thanks ? 'happy' : asking ? (Math.sin(t * 2) > 0.6 ? 'wave' : 'idle') : react ? 'idle' : 'walk';
      const dir = react ? this.npcReact[i].d : asking || thanks ? 0 : pos.d;
      list.push({ y: pos.y, draw: () => drawChar(ctx, s.look, { x: pos.x, y: pos.y, dir, t: t + i * 2, anim, phase: pos.dist / 5.2, s: 0.95, seed: i * 7, snow: react, eq: { held: i === 1 ? { k: 'drink', id: 'gluehwein', n: 3, max: 4, design: 'star' } : i === 3 ? { k: 'food', id: 'mandeln', n: 4, max: 5 } : null } }) });
      if (react) bubbles.push({ x: pos.x, y: pos.y - 70, de: 'Hey!', tr: '' });
      else if (thanks) bubbles.push({ x: pos.x, y: pos.y - 70, de: 'Danke schön!', tr: tx('npcThanksTr') });
      else if (asking) bubbles.push({ x: pos.x, y: pos.y - 70, de: 'Machst du ein Foto von mir?', tr: tx('npcAskTr') });
    });
    this.extras.entities(list, ctx, t, bubbles, vy0, vy1);
    // crowd at the red stage (the choir always sings)
    const choir = true;
    D.CROWD.forEach((c, i) => { list.push({ y: c.y, draw: () => drawChar(ctx, c.look, { x: c.x, y: c.y, dir: 3, t: t + i, seed: i * 5, anim: choir && Math.sin(t * 0.9 + i * 1.7) > 0.85 ? 'wave' : 'idle', s: 0.92, eq: { held: i % 4 === 1 ? { k: 'drink', id: 'gluehwein', n: 3, max: 4, design: ['red', 'dom', 'star'][i % 3] } : null } }) }); });
    // the Köbes: waits by the Kölsch corner, walks over with his Kranz to swap empty Stangen
    {
      const K = this.koebesR || (this.koebesR = { x: D.KOELSCH.post.x, y: D.KOELSCH.post.y }), task = this.koebesTask && this.koebesTask.until > this.t ? this.koebesTask : null;
      const whoP = task && this.players.get(task.id), who = whoP && this.inKoelsch(whoP) ? whoP : null;
      const tgt = who ? { x: who.x + (who.x < K.x ? 24 : -24), y: who.y + 2 } : D.KOELSCH.post;
      const dx = tgt.x - K.x, dy = tgt.y - K.y, dist = Math.hypot(dx, dy), step = Math.min(dist, 150 * (opt.dt || 0.016));
      if (dist > 1) { K.x += dx / dist * step; K.y += dy / dist * step; }
      const walking = dist > 3, kdir = walking ? (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0) : who ? (who.x < K.x ? 1 : 2) : 0;
      list.push({ y: K.y, draw: () => drawKoebes(ctx, K.x, K.y, t, kdir, walking, !!who && !walking) });
      if (task && task.sayUntil > this.t && task.say) bubbles.push({ x: K.x, y: K.y - 80, de: task.say[0], tr: task.say[1] });
      else if (!task && Math.sin(t * 0.35) > 0.93) bubbles.push({ x: K.x, y: K.y - 80, de: 'Kölsch gefällig?', tr: tx('kbIdle') });
    }
    // saxophone busker and his listeners
    const sax = this.saxState();
    if (sax) {
      list.push({ y: sax.y, draw: () => drawSaxophonist(ctx, sax.x, sax.y, t, sax.walking, sax.dir) });
      if (sax.playing) {
        D.SAX_CROWD.forEach((c, i) => list.push({ y: c.y, draw: () => drawChar(ctx, c.look, { x: c.x, y: c.y, dir: c.y > sax.y + 20 ? 3 : c.x < sax.x ? 2 : 1, t: t + i * 1.3, seed: i * 9, anim: Math.sin(t * 1.1 + i * 2.1) > 0.8 ? 'happy' : 'idle', s: 0.92 }) }));
        if (Math.random() < 0.08) this.particles.push({ kind: 'note', x: sax.x + 14, y: sax.y - 36, vx: 10 + Math.random() * 14, vy: -26 - Math.random() * 12, life: 0, max: 1.8, s: 1 });
        if (Math.sin(t * 0.6) > 0.5) bubbles.push({ x: sax.x, y: sax.y - 84, de: '♪ O Tannenbaum ♪', tr: tx('saxTr') });
      }
    }
    // Nikolaus parade
    if (clk.active.has('parade')) {
      const ev = D.EVENTS.find((e) => e.id === 'parade'), pos = D.paradePos((clk.u - ev.at) / ev.dur);
      list.push({ y: pos.y, draw: () => drawNikolaus(ctx, pos.x, pos.y, t, pos.d, true) });
      bubbles.push({ x: pos.x, y: pos.y - 120, de: 'Ho ho ho! Frohe Weihnachten!', tr: tx('nikolausTr') });
    }
    // parade gifts on the ground
    for (const d of this.drops) if (d.kind === 'bag' || d.kind === 'gift' || d.kind === 'tcoin') list.push({ y: d.y, draw: () => {
      // falls out of the branches, bounces once, then sits there
      const born = (this.dropSeen && this.dropSeen.get(d.id)) ?? -9, k = Math.min(1, (this.t - born) / 0.6), fall = k < 1 ? (1 - k * k) * 230 : 0, bounce = k >= 1 ? Math.max(0, Math.sin(Math.min(1, (this.t - born - 0.6) / 0.25) * Math.PI)) * 6 : 0;
      ctx.save(); ctx.translate(0, -fall - bounce);
      if (d.kind === 'bag') drawMoneyBag(ctx, d.x, d.y, t + d.id); else if (d.kind === 'gift') drawCuteGift(ctx, d.x, d.y, t, d.id);
      else { const sp = Math.cos(t * 3 + d.id); ell(ctx, d.x, d.y, 8, 2.6, 'rgba(14,20,40,0.3)'); ctx.save(); ctx.translate(d.x, d.y - 10); ctx.scale(Math.max(0.25, Math.abs(sp)), 1); circ(ctx, 0, 0, 9, '#f2cf6a'); ctx.strokeStyle = '#a8792a'; ctx.lineWidth = 1.4; ctx.stroke(); circ(ctx, 0, 0, 6, '#e7b94f'); ctx.fillStyle = '#8f6420'; ctx.font = '800 8.5px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('€', 0, 0.4); ctx.restore(); }
      ctx.restore();
      if (k >= 1 && d.kind === 'bag' && Math.hypot(d.x - this.local.x, d.y - this.local.y) < 90) { ctx.fillStyle = 'rgba(255,248,220,0.95)'; ctx.font = '800 11px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('€' + (d.cents / 100).toFixed(2), d.x, d.y - 34); }
    } });
    for (const d of this.drops) if (d.kind !== 'bag' && d.kind !== 'gift' && d.kind !== 'tcoin') list.push({ y: d.y, draw: () => { const b = Math.sin(t * 3 + d.id) * 1.5; ell(ctx, d.x, d.y, 8, 2.5, 'rgba(14,20,40,0.3)'); if (d.kind === 'coin') { circ(ctx, d.x, d.y - 8 + b, 6, '#e8c35a'); ctx.strokeStyle = '#a8792a'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#a8792a'; ctx.font = '700 8px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('€', d.x, d.y - 7.5 + b); } else { ctx.fillStyle = ['#b8424a', '#476F5D', '#3f5f93'][d.id % 3]; rr(ctx, d.x - 7, d.y - 14 + b, 14, 12, 1.5); ctx.fill(); ctx.fillStyle = '#EAC985'; ctx.fillRect(d.x - 1.5, d.y - 14 + b, 3, 12); ctx.fillRect(d.x - 7, d.y - 9.5 + b, 14, 3); } } });
    // lost puppy and its owner
    if (this.dog.phase !== 'none') {
      const dg = this.dog, moving = dg.phase === 'follow', happy = dg.phase === 'happy', O = D.DOG_OWNER;
      const fol = moving ? this.players.get(dg.follow) : null;
      list.push({ y: this.dogR.y, draw: () => drawDog(ctx, this.dogR.x, this.dogR.y, t, fol ? (fol.x < this.dogR.x ? 1 : 2) : 2, moving && fol && fol.a !== 'idle', happy) });
      list.push({ y: O.y, draw: () => drawChar(ctx, { hair: 5, hairColor: 4, skin: 1, face: happy ? 1 : 3, coat: 4, scarf: 4, hat: 3 }, { x: O.x, y: O.y, s: 0.8, dir: 0, t, anim: happy ? 'happy' : 'idle', seed: 4 }) });
      if (dg.phase === 'lost') { bubbles.push({ x: O.x, y: O.y - 58, de: 'Mein Hund Bello ist weg!', tr: tx('ownerTr') }); if (Math.sin(t * 1.5) > 0.3) bubbles.push({ x: this.dogR.x, y: this.dogR.y - 34, de: '?', tr: '' }); }
      if (happy) bubbles.push({ x: O.x, y: O.y - 58, de: 'Danke! Bello!', tr: tx('ownerThanksTr') });
    }
    // wish tags on the tree, snowmen on their meadow
    if (this.wishes.length) list.push({ y: D.TREE.y + 0.5, draw: () => { const cols = ['#fbe3a0', '#f6c6cf', '#cfe6d2', '#d6e2f5', '#fbf3e6']; this.wishes.forEach((w, i) => { const n = w.n || i + 1, u = 0.06 + ((n * 0.371) % 1) * 0.78, ty = D.TREE.y - 40 - u * 300, half = 118 * (1 - u * 0.86) * 0.78, tx = D.TREE.x + (((n * 0.618) % 1) * 2 - 1) * half; drawWishTag(ctx, tx, ty, cols[n % cols.length], Math.sin(t * 1.4 + n) * 0.12); }); } });
    D.SNOW_SITE.slots.forEach((sl, i) => list.push({ y: sl.y, draw: () => drawSnowmanBuild(ctx, sl.x, sl.y, this.snowmen[i], t, D.SNOW_ROLLS) }));
    // angel
    if (this.angel.spot >= 0) {
      const s = D.ANGEL_SPOTS[this.angel.spot]; const d = Math.hypot(s.x - this.local.x, s.y - this.local.y);
      const dir = d < 160 ? (Math.abs(this.local.x - s.x) > Math.abs(this.local.y - s.y) ? (this.local.x < s.x ? 1 : 2) : 0) : 0;
      list.push({ y: s.y, draw: () => drawAngel(ctx, s.x, s.y, t, 1, dir) });
    }
    list.sort((a, b) => a.y - b.y);
    const vendorTalking = [...this.vendorTalk.entries()].find(([, u]) => u > t);
    const scState = { carouselAngle: this.carouselAngle, riders, talking: vendorTalking ? vendorTalking[0] : null, choir };
    for (const o of list) o.draw(ctx, t, scState);
    for (const gdraw of ghosts) gdraw();
    // snowballs in flight
    for (const s of this.snowballs) {
      const k = Math.min(1, (this.t - s.t0) / s.dur), x = lerp(s.x0, s.x1, k), y = lerp(s.y0 - 36, s.y1 - 22, k) - Math.sin(k * Math.PI) * 40;
      ell(ctx, lerp(s.x0, s.x1, k), lerp(s.y0, s.y1, k), 3, 1.2, 'rgba(10,20,40,0.25)'); circ(ctx, x, y, 3.6, '#fbfcff'); circ(ctx, x - 1, y - 1, 1.3, '#fff');
    }
    // light strings + steam etc
    const glows = [];
    sc.drawStrings(ctx, t, glows);
    this.drawParticles(ctx, false);
    // night tint, then warm lights
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#7d6f82'; ctx.fillRect(vx0, vy0 - 1200, vx1 - vx0, vy1 - vy0 + 1200);
    ctx.globalCompositeOperation = 'lighter';
    const G = glowSprite(), red = this.settings.reduced;
    const lit = clk.lit;
    sc.drawLightMaps(ctx, lit);
    this.extras.drawGlow(ctx, G, t);
    const T = D.TREE;
    if (lit && T.y - 420 < vy1 && T.y > vy0 - 60) {
      // the star pulses and slowly turns its rays; light runs down the spiral garlands
      const sx = T.x, sy = T.y - 372, pulse = red ? 0.8 : 0.75 + 0.25 * Math.sin(t * 2.4);
      ctx.globalAlpha = 0.45 * pulse; ctx.drawImage(G, sx - 90, sy - 90, 180, 180); ctx.globalAlpha = 0.8; ctx.drawImage(G, sx - 30, sy - 30, 60, 60);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(red ? 0 : t * 0.25); ctx.globalAlpha = 0.38 * pulse;
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); const L = i % 2 ? 70 : 115; const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,240,190,0.9)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(10, -2.4); ctx.lineTo(L, 0); ctx.lineTo(10, 2.4); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      for (const b of sc.treeBulbs) if (b[2] === 4) { const k = red ? 0.5 : Math.pow(Math.max(0, Math.sin(b[3] * 46 - t * 4)), 6); if (k > 0.35) { ctx.globalAlpha = k * 0.55; ctx.drawImage(G, T.x + b[0] - 11, T.y + b[1] - 11, 22, 22); } }
    }
    if (sc._carBulbs) for (let i = 0; i < sc._carBulbs.length; i++) { const [bx, by] = sc._carBulbs[i]; ctx.globalAlpha = 0.5 + (red ? 0 : 0.3 * Math.sin(t * 4 + i * 0.8)); ctx.drawImage(G, bx - 12, by - 12, 24, 24); }
    if (this.angel.spot >= 0) { const s = D.ANGEL_SPOTS[this.angel.spot]; ctx.globalAlpha = 0.55 + 0.15 * Math.sin(t * 2); ctx.drawImage(G, s.x - 70, s.y - 110, 140, 140); ctx.globalAlpha = 0.6; ctx.drawImage(G, s.x - 34, s.y - 52, 40, 40); }
    { const S = D.STAGE; for (const dx of [-70, 0, 70]) { ctx.globalAlpha = 0.5; ctx.drawImage(G, S.x + dx - 90, S.y - 160, 180, 180); } }
    { const Kc = D.KOELSCH; ctx.globalAlpha = 0.22; ctx.drawImage(G, Kc.x - Kc.r, Kc.y - Kc.r * 0.5, Kc.r * 2, Kc.r); }
    if (sax && sax.playing) { ctx.globalAlpha = 0.55; ctx.drawImage(G, sax.x - 80, sax.y - 120, 160, 160); }
    for (const d of this.drops) { ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4 + d.id); ctx.drawImage(G, d.x - 22, d.y - 30, 44, 44); }
    if (this.dog.phase === 'lost') { ctx.globalAlpha = 0.25; ctx.drawImage(G, this.dogR.x - 30, this.dogR.y - 40, 60, 60); }
    for (const p of this.players.values()) {
      if (p.eq && p.eq.w && p.eq.w.fx === 'sparkle') { ctx.globalAlpha = 0.3; ctx.drawImage(G, p.x - 40, p.y - 75, 80, 80); }
      const h = p.eq && p.eq.held; if (h && h.k === 'souv' && D.GLOW_HELD.includes(h.id)) { ctx.globalAlpha = 0.6 + 0.1 * Math.sin(t * 9); ctx.drawImage(G, p.x - 60, p.y - 90, 120, 120); }
      if (p.eq && p.eq.pet) { ctx.globalAlpha = 0.5; ctx.drawImage(G, p.petX - 26, p.petY - 26, 52, 52); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // emissive cores
    sc.drawDots(ctx, t, lit, red);
    {
      // tree bulbs in colours, always on; twinkling in four phase groups (one fill per colour and group).
      // The 18:30 lighting adds the star rays, the running light and the canopy over the square.
      const TC = ['255,242,196', '255,206,110', '255,118,124', '150,196,255'];
      for (let c = 0; c < 4; c++) for (let ph = 0; ph < 4; ph++) {
        ctx.fillStyle = `rgba(${TC[c]},${red ? 0.95 : (lit ? 0.6 : 0.55) + (lit ? 0.4 : 0.3) * Math.sin(t * (lit ? 2.6 : 1.6) + ph * 1.57 + c)})`; ctx.beginPath();
        for (let i = ph; i < sc.treeBulbs.length; i += 4) { const b = sc.treeBulbs[i]; if (b[2] !== c) continue; ctx.moveTo(T.x + b[0] + 2, T.y + b[1]); ctx.arc(T.x + b[0], T.y + b[1], 2, 0, 6.3); }
        ctx.fill();
      }
      for (const b of sc.treeBulbs) if (b[2] === 4) { const k = red || !lit ? 0.35 : Math.pow(Math.max(0, Math.sin(b[3] * 46 - t * 4)), 6); ctx.fillStyle = `rgba(255,248,220,${0.45 + 0.55 * k})`; ctx.beginPath(); ctx.arc(T.x + b[0], T.y + b[1], 1.8 + k, 0, 6.3); ctx.fill(); }
    }
    if (sc._carBulbs) for (const [bx, by] of sc._carBulbs) { ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.arc(bx, by, 2, 0, 6.3); ctx.fill(); }
    this.drawParticles(ctx, true);
    ctx.restore();
  }
  drawParticles(ctx, emissive) {
    for (const q of this.particles) {
      const em = q.kind === 'sparkle' || q.kind === 'star';
      if (em !== emissive || q.life < 0) continue;
      const k = q.life / q.max, a = Math.min(1, (1 - k) * 1.6);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(q.x, q.y);
      if (q.kind === 'heart') { ctx.scale(q.s, q.s); heartPath(ctx, 0, 0, 5); ctx.fillStyle = '#e8687a'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.stroke(); }
      else if (q.kind === 'star') { ctx.rotate(q.rot + q.life * 3); starPath(ctx, 0, 0, 5 * q.s, 2.2 * q.s); ctx.fillStyle = '#f6d98e'; ctx.fill(); }
      else if (q.kind === 'sparkle') { const r = 3 * q.s * (1 - k * 0.5); ctx.fillStyle = '#fff2c2'; ctx.beginPath(); ctx.moveTo(0, -r * 1.6); ctx.lineTo(r * 0.35, 0); ctx.lineTo(0, r * 1.6); ctx.lineTo(-r * 0.35, 0); ctx.closePath(); ctx.moveTo(-r * 1.6, 0); ctx.lineTo(0, r * 0.35); ctx.lineTo(r * 1.6, 0); ctx.lineTo(0, -r * 0.35); ctx.closePath(); ctx.fill(); }
      else if (q.kind === 'breath') { ctx.globalAlpha = a * 0.35; circ(ctx, 0, 0, 2.5 + k * 5 * q.s, '#eef2fb'); }
      else if (q.kind === 'snow') circ(ctx, 0, 0, 2.2, '#fbfcff');
      else if (q.kind === 'crumb') circ(ctx, 0, 0, 1.2, '#c48a4a');
      else if (q.kind === 'steam') { ctx.globalAlpha = a * 0.55; circ(ctx, 0, 0, 2.5 + (q.life / q.max) * 6, '#f6d0c8'); }
      else if (q.kind === 'note') { ctx.fillStyle = '#f2cf86'; ctx.font = '14px serif'; ctx.fillText(q.life % 0.6 < 0.3 ? '♪' : '♫', 0, 0); }
      ctx.restore();
    }
  }
  drawLabels(ctx, photoOnly) {
    const z = this.cam.z;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (!photoOnly && this.nearTree() && !this.ui.blocking()) {
      // "shake me!" bubble over the tree while it is ready
      const ready = (this.treeNext || 0) <= this.serverNow(), s = this.toScreen(D.TREE.x, D.TREE.y - 120), bob = Math.sin(this.t * 3) * 3;
      const txt = ready ? t(this.isTouch ? 'treeHintTouch' : 'treeHint') : t('treeWait', { s: Math.ceil(((this.treeNext || 0) - this.serverNow()) / 1000) });
      ctx.font = '800 14px Nunito, "Gowun Dodum", sans-serif'; const w = ctx.measureText(txt).width + 26;
      ctx.globalAlpha = ready ? 1 : 0.75; rr(ctx, s.x - w / 2, s.y - 16 + bob, w, 32, 16); ctx.fillStyle = ready ? 'rgba(167,69,77,0.95)' : 'rgba(38,56,78,0.85)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#eac985'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x - 7, s.y + 15 + bob); ctx.lineTo(s.x, s.y + 24 + bob); ctx.lineTo(s.x + 7, s.y + 15 + bob); ctx.closePath(); ctx.fillStyle = ready ? 'rgba(167,69,77,0.95)' : 'rgba(38,56,78,0.85)'; ctx.fill();
      ctx.fillStyle = '#fbf3e6'; ctx.fillText(txt, s.x, s.y + 0.5 + bob); ctx.globalAlpha = 1;
    }
    for (const p of this.players.values()) {
      const head = p.ride >= 0 ? 88 : p.sit >= 0 ? 66 : 74, trp = this.extras.trickPose(p);
      const s = this.toScreen(p.x, p.y - head - (trp ? trp.lift : 0));
      if (s.x < -100 || s.x > this.W + 100 || s.y < -100 || s.y > this.H + 100) continue;
      if (this.settings.names || photoOnly) {
        ctx.font = '600 12px Nunito, "Gowun Dodum", sans-serif';
        const w = ctx.measureText(p.name).width + 14;
        rr(ctx, s.x - w / 2, s.y - 9, w, 18, 9); ctx.fillStyle = p.id === this.myId ? 'rgba(167,69,77,0.92)' : 'rgba(38,56,78,0.85)'; ctx.fill();
        ctx.fillStyle = '#fbf3e6'; ctx.fillText(p.name, s.x, s.y + 0.5);
        if (p.away) { ctx.font = '11px Nunito, sans-serif'; ctx.fillStyle = 'rgba(245,235,220,0.8)'; ctx.fillText('· ' + t('away') + ' ·', s.x, s.y + 16); }
      }
      if (p.bubble && !photoOnly) {
        ctx.font = '14px "Gowun Dodum", Nunito, sans-serif';
        const lines = wrap(ctx, p.bubble.text, 190), lh = 18, bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 22, bh = lines.length * lh + 14;
        const bx = s.x - bw / 2, by = s.y - 16 - bh, fade = Math.min(1, p.bubble.until - this.t);
        ctx.globalAlpha = fade;
        rr(ctx, bx, by, bw, bh, 10); ctx.fillStyle = '#fbf3e6'; ctx.fill(); ctx.strokeStyle = 'rgba(149,111,80,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.x - 6, by + bh - 0.5); ctx.lineTo(s.x, by + bh + 7); ctx.lineTo(s.x + 6, by + bh - 0.5); ctx.fillStyle = '#fbf3e6'; ctx.fill();
        ctx.fillStyle = '#2a2230'; lines.forEach((l, i) => ctx.fillText(l, s.x, by + 7 + lh / 2 + i * lh));
        ctx.globalAlpha = 1;
      }
    }
    if (photoOnly) return;
    for (const b of this._npcBubbles || []) {
      const s = this.toScreen(b.x, b.y); if (s.x < -150 || s.x > this.W + 150 || s.y < -80 || s.y > this.H + 80) continue;
      ctx.font = '700 14px "Grenze Gotisch", Georgia, serif'; const w1 = ctx.measureText(b.de).width;
      ctx.font = '12px "Gowun Dodum", Nunito, sans-serif'; const w2 = b.tr ? ctx.measureText(b.tr).width : 0;
      const w = Math.max(w1, w2) + 20, hgt = b.tr ? 38 : 24;
      rr(ctx, s.x - w / 2, s.y - hgt, w, hgt, 10); ctx.fillStyle = '#fbf3e6'; ctx.fill(); ctx.strokeStyle = 'rgba(167,69,77,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#9a3640'; ctx.font = '700 14px "Grenze Gotisch", Georgia, serif'; ctx.fillText(b.de, s.x, s.y - hgt + 12);
      if (b.tr) { ctx.fillStyle = '#5a4a4a'; ctx.font = '12px "Gowun Dodum", Nunito, sans-serif'; ctx.fillText(b.tr, s.x, s.y - 11); }
    }
    // vendor speech
    for (const st of D.SHOPS) {
      const until = this.vendorTalk.get(st.id); if (!until || until < this.t) continue;
      const row = this.vendorRow && this.vendorRow[st.id]; if (!row) continue;
      const s = this.toScreen(st.x, st.y - (st.mini ? 82 : 95));
      ctx.font = '700 14px "Grenze Gotisch", Georgia, serif'; const w1 = ctx.measureText(row[0]).width;
      ctx.font = '12px "Gowun Dodum", Nunito, sans-serif'; const w2 = ctx.measureText(tr(row)).width;
      const w = Math.max(w1, w2) + 22;
      rr(ctx, s.x - w / 2, s.y - 50, w, 40, 10); ctx.fillStyle = '#fbf3e6'; ctx.fill(); ctx.strokeStyle = 'rgba(167,69,77,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#9a3640'; ctx.font = '700 14px "Grenze Gotisch", Georgia, serif'; ctx.fillText(row[0], s.x, s.y - 38);
      ctx.fillStyle = '#5a4a4a'; ctx.font = '12px "Gowun Dodum", Nunito, sans-serif'; ctx.fillText(tr(row), s.x, s.y - 21);
    }
    // contextual prompt
    const pr = this.prompt;
    if (pr && !this.ui.blocking()) {
      const s = this.toScreen(pr.x, pr.y), label = this.promptLabel(pr);
      ctx.font = '700 13px Nunito, "Gowun Dodum", sans-serif';
      const key = this.isTouch ? '' : 'E', w = ctx.measureText(label).width + (key ? 40 : 22), bob = this.settings.reduced ? 0 : Math.sin(this.t * 3) * 2;
      rr(ctx, s.x - w / 2, s.y - 15 + bob, w, 30, 15); ctx.fillStyle = 'rgba(251,243,230,0.96)'; ctx.fill(); ctx.strokeStyle = '#956F50'; ctx.lineWidth = 1.5; ctx.stroke();
      if (key) { circ(ctx, s.x - w / 2 + 15, s.y + bob, 10, '#476F5D'); ctx.fillStyle = '#fbf3e6'; ctx.fillText(key, s.x - w / 2 + 15, s.y + bob + 0.5); }
      ctx.fillStyle = '#2a2230'; ctx.fillText(label, s.x + (key ? 10 : 0), s.y + bob + 0.5);
    }
  }
  promptLabel(pr) {
    if (pr.kind === 'stall' || pr.kind === 'booth') return pr.s.sign;
    if (pr.kind === 'angel') return t('prompt_angel');
    if (pr.kind === 'carousel') return t('prompt_carousel');
    if (pr.kind === 'seat') return t('sitDown');
    if (pr.kind === 'stand') return t('standUp');
    if (pr.kind === 'dismount') return t('dismount');
    if (pr.kind === 'player') return pr.p.name;
    if (pr.kind === 'dog') return t('promptDog');
    if (pr.kind === 'wish') return t('promptWish');
    if (pr.kind === 'snowman') return t('promptSnowman');
    if (pr.kind === 'npcphoto') return t('promptNpcPhoto');
    if (pr.kind === 'heinzel') return t('promptHeinzel');
    if (pr.kind === 'costume') return t('promptTalk', { name: pr.c.name });
    if (pr.kind === 'unplace') return t('promptUnplace');
    return '';
  }
  drawMinimap(ctx) {
    const w = 150, oy = 470, h = Math.round(w * (D.WORLD.H - oy) / D.WORLD.W), x0 = this.W - w - 14, y0 = this.isTouch ? 64 : 70, sx = w / D.WORLD.W, sy = h / (D.WORLD.H - oy);
    if (this.W < 520 || this.H < 520) return;
    ctx.save();
    rr(ctx, x0 - 4, y0 - 4, w + 8, h + 8, 10); ctx.fillStyle = 'rgba(245,235,220,0.92)'; ctx.fill(); ctx.strokeStyle = '#956F50'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d9cdb6'; ctx.fillRect(x0, y0, w, h);
    const R = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x0 + x * sx, y0 + (y - oy) * sy, ww * sx, hh * sy); };
    R(760, 470, 880, 40, '#5b5f6c'); R(860, 470, 60, 30, '#3d414c'); R(1480, 470, 60, 30, '#3d414c');
    for (const s of [...D.STALLS, ...D.BOOTHS]) R(s.x - (s.wide ? 130 : 96), s.y - 70, s.wide ? 260 : 192, 60, s.roof === '#476F5D' || s.id === 'memory' ? '#476F5D' : '#A7454D');
    for (const h of D.HUTS) R(h.x - 70, h.y - 60, 140, 52, '#c05a60');
    { const RK = D.RINK; ctx.fillStyle = '#cfe0ef'; ctx.beginPath(); ctx.ellipse(x0 + RK.x * sx, y0 + (RK.y - oy) * sy, RK.rx * sx, RK.ry * sy, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#b8323d'; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.fillStyle = '#476F5D'; ctx.beginPath(); ctx.arc(x0 + D.TREE.x * sx, y0 + (D.TREE.y - oy) * sy, 6, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#c99234'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.ellipse(x0 + D.KOELSCH.x * sx, y0 + (D.KOELSCH.y - oy) * sy, D.KOELSCH.r * sx, D.KOELSCH.r * sy * 0.6, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.ellipse(x0 + D.CAROUSEL.x * sx, y0 + (D.CAROUSEL.y - oy) * sy, 8, 4, 0, 0, 6.3); ctx.fill();
    for (const p of this.players.values()) { const me = p.id === this.myId; ctx.fillStyle = me ? '#A7454D' : '#26384E'; ctx.beginPath(); ctx.arc(x0 + p.x * sx, y0 + (p.y - oy) * sy, me ? 3.4 : 2.6, 0, 6.3); ctx.fill(); if (me) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); } }
    ctx.restore();
  }
}
function wrap(ctx, text, maxW) {
  const out = []; let line = '';
  for (const ch of text.split(/(\s+)/)) {
    if (ctx.measureText(line + ch).width > maxW && line) { out.push(line.trim()); line = ch.trimStart(); }
    else line += ch;
    while (ctx.measureText(line).width > maxW) { let i = line.length - 1; while (i > 1 && ctx.measureText(line.slice(0, i)).width > maxW) i--; out.push(line.slice(0, i)); line = line.slice(i); }
  }
  if (line.trim()) out.push(line.trim());
  return out.slice(0, 4);
}
export function strollerPos(s, now) {
  const pts = s.path; let per = 0; const segs = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, L]); per += L; }
  let dist = ((now / 1000) * s.speed) % per; const total = (now / 1000) * s.speed;
  for (const [a, b, L] of segs) {
    if (dist <= L) { const k = dist / L, dx = b[0] - a[0], dy = b[1] - a[1]; return { x: a[0] + dx * k, y: a[1] + dy * k, d: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0, dist: total }; }
    dist -= L;
  }
  return { x: pts[0][0], y: pts[0][1], d: 0, dist: 0 };
}

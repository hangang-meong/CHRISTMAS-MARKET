// Client side of the extras: ice rink (skating, falls, Fangen), Heinzelmännchen hunt, Prost,
// singing with the choir, the 22:00 snowball fight and Wichteln. The server stays authoritative
// for money and items; this file draws, predicts movement on the ice and sends intents.
import * as D from '../shared/data.js';
import { t, tr, itemName, LANG, COSTUME_LINES } from './i18n.js';
import { drawChar, drawHeinzel, drawBlades, drawCostume, drawIcon, circ, rr, ell, glowSprite, starPath } from './art.js';
import { h, iconCanvas } from './ui.js';

const STANGE = { k: 'drink', id: 'koelsch', n: 2, max: 3, design: 'stange', stange: true };
const TEAM_COL = { r: '#d6404c', g: '#3f9a63' };

export class Extras {
  constructor(g) {
    this.g = g;
    this.vel = { x: 0, y: 0 }; this.fallUntil = 0; this.wasOnIce = false;
    this.tag = null; this.tagSent = {};
    this.fight = null; this.botR = new Map();
    this.singing = false; this.songHits = new Map(); this.hitFx = []; this.choirPower = 0; this.choirUntil = 0;
    this.prostFx = []; this.heinzelFx = []; this.wichtelIn = false; this.wichtelCount = 0;
    this.btns = null; this.trickUntil = 0; this.trickK = null; this.costumeSay = {}; this.placed = [];
  }
  el() { return this.g.serverNow() - this.g.market.created; }
  me() { return this.g.players.get(this.g.myId); }
  found() { return (this.g.me && this.g.me.heinzel) || []; }

  // ------------------------------------------------ network
  bindNet(n) {
    const g = this.g;
    n.on('heinzel', (m) => {
      const s = D.HEINZEL.find((x) => x.id === m.id); if (s) this.heinzelFx.push({ s, t0: g.t });
      g.audio.sparkle(); g.ui.toast(t('heinzelFound', { n: m.n, c: (m.cents / 100).toFixed(2) }), 'angel');
      if (m.all) setTimeout(() => this.openStory(true), 1400);
    });
    n.on('prost', (m) => {
      this.prostFx.push({ ...m, t0: g.t });
      for (const id of m.ids) { const p = g.players.get(id); if (p) p.emote = { k: 'cheers', until: g.t + 1.4 }; }
      const d = Math.hypot(m.x - g.local.x, m.y - g.local.y); if (d < 700) g.audio.clink();
      if (m.ids.includes(g.myId)) {
        g.burst('star', { x: m.x, y: m.y - 50 }, 8);
        if (m.paid.includes(g.myId)) g.ui.toast(t('prostPaid', { c: (m.cents / 100).toFixed(2) }), 'gift');
        else if (m.ids.length === 1) g.ui.toast(t('prostNpc'));
      }
    });
    n.on('singAck', (m) => { this.hitFx.push({ ok: m.ok, t0: g.t }); if (m.ok) g.audio.bell(0.08, 1046 + (m.k % 5) * 130); });
    n.on('choirScore', (m) => g.ui.toast(t('choirScore', { hits: m.hits, n: m.n, team: m.team }) + (m.cents ? ' +€' + (m.cents / 100).toFixed(2) : ''), m.cents ? 'gift' : ''));
    n.on('choir', (m) => { this.choirPower = m.power; this.choirUntil = g.t + 20; if (m.power >= 1 && this.inChoir()) g.ui.toast(t(m.power >= 2 ? 'choirPower2' : 'choirPower1'), 'angel'); });
    n.on('tag', (m) => {
      const was = this.tag; this.tag = m.tag;
      if (m.tag && !was) { this.tagSent = {}; if (this.onIceMe()) g.ui.toast(t('tagStart'), 'angel'); g.audio.chime(); }
      if (m.caught != null) { const q = D.skaterPos(m.caught, this.el()); g.burst('star', { x: q.x, y: q.y - 40 }, 6); if (m.by === g.myId) { g.audio.coin(); g.ui.toast(t('tagCaught')); } }
      if (m.result) { const mine = m.result.scores[g.myId] || 0; if (mine || this.onIceMe()) g.ui.toast(t('tagEnd', { n: mine }) + (m.result.winner === g.myId ? ' · ' + t('tagWin', { c: (m.result.bonus / 100).toFixed(2) }) : ''), 'gift'); }
    });
    n.on('fight', (m) => {
      if ('fight' in m) { this.fight = m.fight; if (!m.fight) this.botR.clear(); }
      if (m.start) { g.audio.chime(); g.ui.toast(t('fightStart', { team: t(this.fight.teams[g.myId] === 'g' ? 'teamG' : 'teamR') }), 'angel'); }
      if (m.score && this.fight) this.fight.score = m.score;
    });
    n.on('fbots', (m) => { for (const [id, x, y, d, a] of m.l) { let b = this.botR.get(id); if (!b) { b = { x, y }; this.botR.set(id, b); } Object.assign(b, { tx: x, ty: y, d, a }); } });
    n.on('fightEnd', (m) => {
      const res = m.win === null ? t('fightDraw') : m.win === m.team ? t('fightWin') : t('fightLose');
      g.ui.toast(`${res} ${m.score.r} : ${m.score.g} · +€${(m.cents / 100).toFixed(2)}` + (m.mvp ? ' · MVP ' + m.mvp : ''), 'gift');
    });
    n.on('wichtel', (m) => {
      if (m.a === 'in') { this.wichtelIn = true; g.ui.toast(t('wichtelIn'), 'gift'); }
      if (m.a === 'count') this.wichtelCount = m.n;
      if (m.a === 'got') { this.wichtelIn = false; g.audio.musicBox(0.8); g.ui.toast(t('wichtelGot', { item: itemName(m.item) }), 'angel'); }
    });
    n.on('costume', (m) => {
      const c = D.COSTUMES[m.i]; this.costumeSay[m.i] = { line: m.line, until: g.t + 4.5, to: g.myId };
      g.audio.greet();
      if (m.gift) { g.audio.sparkle(); g.ui.toast(t('costumeGift', { name: c.name, item: itemName(m.gift) }), 'gift'); const q = D.costumePos(m.i, this.el()); g.burst('star', { x: q.x, y: q.y - 60 }, 8); }
      if (m.cents) { g.audio.coin(); g.ui.toast(t('costumeCents', { name: c.name, c: (m.cents / 100).toFixed(2) }), 'gift'); }
    });
    n.on('placed', (m) => { this.placed = m.list || []; if (m.by === g.myId) { g.audio.pop(); g.ui.toast(t(m.s === 'table' ? 'placedTable' : m.s === 'bench' ? 'placedBench' : 'placedGround')); } });
    n.on('costumeSay', (m) => { this.costumeSay[m.i] = { line: m.line, until: g.t + 4.5, to: m.to }; });
    n.on('snow', (m) => { if (typeof m.hit === 'string' && m.hit.startsWith('bot')) { const b = this.botR.get(m.hit); if (b) setTimeout(() => { b.snowUntil = g.t + 1.2; }, 520); } });
  }
  onWelcome(x) {
    x = x || {};
    this.tag = x.tag || null; this.fight = x.fight || null; this.wichtelIn = !!x.wichtelIn; this.botR.clear();
  }

  // ------------------------------------------------ helpers
  onIceMe() { const L = this.g.local; return D.onIce(L.x, L.y); }
  inChoir() { const L = this.g.local, Z = D.CHOIR_ZONE; return Math.hypot(L.x - Z.x, L.y - Z.y) < Z.r; }
  heldDrink(p) { const h = p && p.eq && p.eq.held; return !!h && h.k === 'drink' && (h.n || 0) > 0; }
  prostReady() {
    const g = this.g, me = this.me(); if (!me || !this.heldDrink(me)) return false;
    if ([...g.players.values()].some((q) => q.id !== g.myId && !q.away && this.heldDrink(q) && Math.hypot(q.x - me.x, q.y - me.y) < D.PROST.reach - 5)) return true;
    return D.REGULARS.some((r) => Math.hypot(r.x - me.x, r.y - me.y) < D.PROST.reach - 5);
  }
  choirBoost() { return this.g.t < this.choirUntil ? 1 + this.choirPower * 0.45 : 1; }

  // ------------------------------------------------ movement on the ice (returns true if it handled the move)
  iceMove(L, ix, iy, run, dt) {
    const g = this.g;
    if (!D.onIce(L.x, L.y)) { this.vel.x = this.vel.y = 0; this.wasOnIce = false; return false; }
    if (!this.wasOnIce) { this.wasOnIce = true; this.vel.x = (ix || 0) * 80; this.vel.y = (iy || 0) * 80; }
    const S = D.SKATE, v = this.vel;
    let sp = Math.hypot(v.x, v.y);
    const tricking = g.t < this.trickUntil;
    if (g.t < this.fallUntil) { v.x *= Math.max(0, 1 - 3 * dt); v.y *= Math.max(0, 1 - 3 * dt); ix = iy = 0; }
    else if (tricking) { const k = this.trickK === 'spin' ? 1.2 : 0.15; v.x *= Math.max(0, 1 - k * dt); v.y *= Math.max(0, 1 - k * dt); ix = iy = 0; }
    else if (ix || iy) {
      const m = Math.hypot(ix, iy), ux = ix / m, uy = iy / m;
      // a hard turn at speed can end on your bottom
      if (sp > 175 && (v.x * ux + v.y * uy) / sp < -0.55 && Math.random() < dt * 2.6) return this.fall(L);
      v.x += ux * S.accel * Math.min(1, m) * dt; v.y += uy * S.accel * Math.min(1, m) * dt;
    }
    const drag = (ix || iy) ? S.drag : S.drag * 0.7;
    v.x *= Math.max(0, 1 - drag * dt); v.y *= Math.max(0, 1 - drag * dt);
    sp = Math.hypot(v.x, v.y); const max = run ? S.maxRun : S.max;
    if (sp > max) { v.x *= max / sp; v.y *= max / sp; sp = max; }
    const nx = L.x + v.x * dt, ny = L.y + v.y * dt;
    if (D.blocked(nx, L.y, 7)) { if (Math.abs(v.x) > 160 && Math.random() < 0.5) return this.fall(L); v.x *= -0.35; } else L.x = nx;
    if (D.blocked(L.x, ny, 7)) { if (Math.abs(v.y) > 160 && Math.random() < 0.5) return this.fall(L); v.y *= -0.35; } else L.y = ny;
    if (g.t < this.fallUntil) L.a = 'fall';
    else if (tricking) L.a = 'skate';
    else if (sp > 14) { L.a = 'skate'; L.d = Math.abs(v.x) > Math.abs(v.y) * 0.8 ? (v.x < 0 ? 1 : 2) : v.y < 0 ? 3 : 0; }
    else { L.a = 'idle'; if (ix || iy) L.d = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 1 : 2) : iy < 0 ? 3 : 0; }
    return true;
  }
  // ---- spin and double jump on the ice (shared with everyone as an emote)
  trick(k) {
    const g = this.g;
    if (g.mode !== 'game' || g.ui.blocking() || !this.onIceMe() || g.t < this.fallUntil || g.t < this.trickUntil) return false;
    this.trickUntil = g.t + (k === 'spin' ? 1.3 : 0.95); this.trickK = k;
    g.net.send({ t: 'emote', k });
    return true;
  }
  onTrick(p, k) {
    const g = this.g, near = Math.hypot(p.x - g.local.x, p.y - g.local.y) < 600;
    if (p.id === g.myId && g.t >= this.trickUntil) { this.trickUntil = p.emote.until; this.trickK = k; }
    if (near) g.audio.whoosh();
    if (k === 'spin') { g.burst('sparkle', { x: p.x, y: p.y - 30 }, 6); if (near) g.audio.sparkle(); }
    else setTimeout(() => { if (near) { g.audio.step(1.2); g.audio.poof(); } g.burst('sparkle', { x: p.x, y: p.y - 6 }, 5); }, 900);
  }
  trickPose(p) {
    const e = p.emote, g = this.g; if (!e || (e.k !== 'spin' && e.k !== 'jump2') || g.t >= e.until) return null;
    const k = Math.min(1, (g.t - (e.t0 ?? (e.until - e.dur))) / e.dur);
    if (e.k === 'spin') { const sp = 16 * (1 - k * 0.55); return { dir: [0, 2, 3, 1][Math.floor((g.t - e.t0) * sp) % 4], lift: 0 }; }
    return { dir: [0, 2, 3, 1][Math.floor(k * 8) % 4], lift: Math.sin(k * Math.PI) * 36 };
  }
  fall(L) { const g = this.g; this.fallUntil = g.t + 1.25; L.a = 'fall'; g.audio.thud(); g.burst('star', { x: L.x, y: L.y - 58 }, 4); this.vel.x *= 0.4; this.vel.y *= 0.4; return true; }

  // ------------------------------------------------ per-frame logic
  update(dt) {
    const g = this.g; if (g.mode !== 'game') return;
    const L = g.local, el = this.el();
    // Fangen: touching a skater catches it (server checks the distance again)
    if (this.tag && D.onIce(L.x, L.y)) {
      for (let i = 0; i < D.SKATERS.length; i++) {
        if (this.tag.caught[i] || (this.tagSent[i] && g.t - this.tagSent[i] < 0.5)) continue;
        const q = D.skaterPos(i, el); if (Math.hypot(q.x - L.x, q.y - L.y) < D.TAG.reach) { this.tagSent[i] = g.t; g.net.send({ t: 'tag', i }); }
      }
    }
    if (this.singing && !this.inChoir()) this.singing = false;
    for (const b of this.botR.values()) { if (b.tx == null) continue; b.x += (b.tx - b.x) * Math.min(1, dt * 8); b.y += (b.ty - b.y) * Math.min(1, dt * 8); b.phase = (b.phase || 0) + dt * 9; }
    this.prostFx = this.prostFx.filter((f) => g.t - f.t0 < 2.2);
    this.heinzelFx = this.heinzelFx.filter((f) => g.t - f.t0 < 1.8);
    this.hitFx = this.hitFx.filter((f) => g.t - f.t0 < 0.6);
  }

  // ------------------------------------------------ world drawing
  entities(list, ctx, tt, bubbles, vy0, vy1) {
    const g = this.g, el = this.el();
    // skaters on the rink
    if (D.RINK.y + D.RINK.ry > vy0 && D.RINK.y - D.RINK.ry < vy1) D.SKATERS.forEach((s, i) => {
      const q = D.skaterPos(i, el), caught = this.tag && this.tag.caught[i];
      const spinning = !s.kid && !q.fallen && ((el / 1000 + i * 5.3) % 14) < 1.3, sdir = spinning ? [0, 2, 3, 1][Math.floor(el / 70) % 4] : q.d;
      list.push({ y: q.y, draw: () => {
        drawChar(ctx, s.look, { x: q.x, y: q.y, dir: sdir, t: tt + i, anim: q.fallen ? 'fall' : spinning ? 'spin' : 'skate', phase: 0, s: s.kid ? 0.8 : 0.95, seed: i * 3 });
        if (!q.fallen) drawBlades(ctx, q.x, q.y, sdir, 0);
        if (this.tag && !caught) { const by = q.y - (s.kid ? 66 : 76) + Math.sin(tt * 6 + i) * 2; ctx.fillStyle = '#d6404c'; ctx.beginPath(); ctx.moveTo(q.x - 6, by - 8); ctx.lineTo(q.x + 6, by - 8); ctx.lineTo(q.x, by); ctx.closePath(); ctx.fill(); }
        if (caught) { starPath(ctx, q.x, q.y - (s.kid ? 68 : 78), 6, 2.6); ctx.fillStyle = '#f2cf6a'; ctx.fill(); }
      } });
      if (q.fallen && Math.sin(tt * 2 + i) > 0) bubbles.push({ x: q.x, y: q.y - 60, de: 'Hoppla!', tr: t('npcOops') });
    });
    // souvenirs people have set down: on a table top, on a bench seat or on the snow
    for (const o of this.placed) {
      if (o.y < vy0 - 80 || o.y > vy1 + 80) continue;
      const lift = o.s === 'table' ? 52 : o.s === 'bench' ? 22 : 4;
      list.push({ y: o.y + (o.s === 'ground' ? 0.5 : 3), draw: () => { if (o.s === 'ground') ell(ctx, o.x, o.y + 1, 9, 3, 'rgba(14,20,40,0.3)'); drawIcon(ctx, o.item, o.x, o.y - lift - 9, 22, tt); } });
    }
    // funny costumed characters strolling about
    D.COSTUMES.forEach((c, i) => {
      const q = D.costumePos(i, el); if (q.y < vy0 - 120 || q.y > vy1 + 120) return;
      const say = this.costumeSay[i] && this.costumeSay[i].until > g.t ? this.costumeSay[i] : null;
      const near = Math.hypot(q.x - g.local.x, q.y - g.local.y) < 150;
      const who = say && g.players.get(say.to), dir = who ? (Math.abs(who.x - q.x) > Math.abs(who.y - q.y) ? (who.x < q.x ? 1 : 2) : who.y < q.y ? 3 : 0) : q.d;
      const happy = !!say && g.t < say.until - 3;
      list.push({ y: q.y, draw: () => { ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1.18, 1.18); drawCostume(ctx, c.kind, 0, 0, tt + i * 1.7, dir, !say, happy, { hair: (i * 2) % 6, hairColor: (i * 3 + 1) % 8, skin: (i + 2) % 6, face: i % 5, coat: 2, scarf: 2, hat: 0 }); ctx.restore(); } });
      if (say) { const row = (COSTUME_LINES[c.id] || [])[say.line]; if (row) bubbles.push({ x: q.x, y: q.y - 122, de: row[0], tr: tr(row) }); }
      else if (near && Math.sin(tt * 0.7 + i) > 0.8) bubbles.push({ x: q.x, y: q.y - 100, de: ['Hallo!', 'Na, du?', 'Frohe Weihnachten!', 'Huhu!'][i % 4], tr: '' });
    });
    // blades under players on the ice, fall stars over their heads
    for (const p of g.players.values()) {
      if (!D.onIce(p.x, p.y)) continue;
      const a = p.id === g.myId ? g.local.a : p.a;
      const tp = this.trickPose(p);
      list.push({ y: p.y + 0.5, draw: () => { if (a !== 'fall') drawBlades(ctx, p.x, p.y - (tp ? tp.lift : 0), tp ? tp.dir : p.d, 0); else for (let k = 0; k < 3; k++) { const ang = tt * 4 + k * 2.1; starPath(ctx, p.x + Math.cos(ang) * 11, p.y - 66 + Math.sin(ang) * 3, 3.4, 1.4); ctx.fillStyle = '#f2cf6a'; ctx.fill(); } } });
    }
    // the two regulars at the Kölsch tables
    const prosting = this.prostFx.filter((f) => f.npcs && f.npcs.length);
    D.REGULARS.forEach((r, i) => {
      const cheers = prosting.some((f) => f.npcs.includes(i) && g.t - f.t0 < 1.4);
      list.push({ y: r.y, draw: () => drawChar(ctx, r.look, { x: r.x, y: r.y, dir: i ? 1 : 2, t: tt + i * 3, anim: cheers ? 'cheers' : 'idle', seed: 40 + i, eq: { held: STANGE } }) });
      if (cheers) bubbles.push({ x: r.x, y: r.y - 74, de: 'Prost!', tr: '' });
    });
    for (const f of this.prostFx) if (g.t - f.t0 < 1.4) for (const id of f.ids) { const p = g.players.get(id); if (p) bubbles.push({ x: p.x, y: p.y - 80, de: 'Prost!', tr: '' }); }
    // Heinzelmännchen still hiding (only the ones you have not found)
    const found = this.found();
    for (const s of D.HEINZEL) {
      if (found.includes(s.id) || s.y < vy0 - 100 || s.y > vy1 + 100) continue;
      list.push({ y: s.z, draw: () => {
        drawHeinzel(ctx, s.x, s.y, tt, s.pose, 1);
        if (s.pose === 'snow') { ctx.fillStyle = '#f4f6fa'; ctx.beginPath(); ctx.ellipse(s.x, s.y - 2, 15, 9, 0, 0, Math.PI * 2); ctx.fill(); ell(ctx, s.x - 6, s.y - 6, 5, 2, 'rgba(255,255,255,0.8)'); }
      } });
    }
    for (const f of this.heinzelFx) { const k = (g.t - f.t0) / 1.8; list.push({ y: f.s.z, draw: () => { ctx.save(); ctx.globalAlpha = 1 - k; drawHeinzel(ctx, f.s.x, f.s.y - k * 30, tt, 'stand', 1, 1); ctx.restore(); } }); }
    // snowball fight bots and team rings
    if (this.fight) {
      for (const b of this.fight.bots) {
        const r = this.botR.get(b.id); if (!r) continue;
        list.push({ y: r.y, draw: () => {
          ctx.strokeStyle = TEAM_COL[b.team]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(r.x, r.y, 14, 5, 0, 0, Math.PI * 2); ctx.stroke();
          drawChar(ctx, b.look, { x: r.x, y: r.y, dir: r.d || 0, t: tt + r.x * 0.01, anim: r.a === 'throw' ? 'throw' : r.a === 'walk' ? 'walk' : 'idle', phase: r.phase || 0, s: 0.84, seed: b.id.length, snow: r.snowUntil && g.t < r.snowUntil });
        } });
      }
      for (const p of g.players.values()) { const team = this.fight.teams[p.id]; if (!team) continue; list.push({ y: p.y - 0.5, draw: () => { ctx.strokeStyle = TEAM_COL[team]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(p.x, p.y, 15, 5.5, 0, 0, Math.PI * 2); ctx.stroke(); } }); }
    }
  }
  drawGlow(ctx, G, tt) {
    const g = this.g;
    // the grill fire flickers
    for (const h of D.HUTS) if (h.grill) { const S = D.grillSpot(h); ctx.globalAlpha = 0.16 + 0.1 * Math.sin(tt * 9) * Math.sin(tt * 5.3); ctx.drawImage(G, S.x - 46, S.y - 46, 92, 60); }
    for (const f of this.prostFx) { const k = (g.t - f.t0) / 2.2; ctx.globalAlpha = 0.6 * (1 - k); ctx.drawImage(G, f.x - 70, f.y - 120, 140, 140); }
    for (const s of D.HEINZEL) if (!this.found().includes(s.id)) { ctx.globalAlpha = 0.18 + 0.1 * Math.sin(tt * 2 + s.x); ctx.drawImage(G, s.x - 22, s.y - 40, 44, 44); }
    if (this.inChoir() && g.t < this.choirUntil && this.choirPower) { ctx.globalAlpha = 0.25 * this.choirPower; ctx.drawImage(G, D.STAGE.x - 220, D.STAGE.y - 260, 440, 300); }
  }
  // finding a Heinzelmännchen is an E-prompt
  targets(consider, x, y) {
    const el = this.el();
    for (const o of this.placed) if (o.owner === this.g.myId) { const d = Math.hypot(o.x - x, o.y - y); if (d < 55) consider({ kind: 'unplace', o, x: o.x, y: o.y - 70 }, d * 0.2); }
    D.COSTUMES.forEach((c, i) => { const q = D.costumePos(i, el), d = Math.hypot(q.x - x, q.y - y); if (d < 80) consider({ kind: 'costume', i, c, x: q.x, y: q.y - 96 }, d * 0.6); });
    const found = this.found();
    for (const s of D.HEINZEL) { if (found.includes(s.id)) continue; const d = D.heinzelDist(s, x, y); if (d < D.HEINZEL_REACH) consider({ kind: 'heinzel', s, x: s.x, y: s.y - 46 }, d * 0.35); }
  }
  interact(tg) {
    if (tg.kind === 'costume') { this.g.net.send({ t: 'costume', i: tg.i }); return true; }
    if (tg.kind === 'unplace') { this.g.net.send({ t: 'unplace', id: tg.o.id }); return true; }
    if (tg.kind !== 'heinzel') return false; this.g.net.send({ t: 'heinzel', id: tg.s.id }); return true;
  }

  // ------------------------------------------------ screen-space HUD on the canvas
  drawHud(ctx) {
    const g = this.g;
    // whose souvenir is that? a small name tag when you are close
    for (const o of this.placed) { const d = Math.hypot(o.x - g.local.x, o.y - g.local.y); if (d > 110) continue; const lift = o.s === 'table' ? 52 : o.s === 'bench' ? 22 : 4, s = g.toScreen(o.x, o.y - lift - 30); const txt = t('placedBy', { name: o.name }); ctx.font = '600 11px Nunito, "Gowun Dodum", sans-serif'; const w = ctx.measureText(txt).width + 12; ctx.globalAlpha = Math.min(1, (110 - d) / 40); rr(ctx, s.x - w / 2, s.y - 8, w, 16, 8); ctx.fillStyle = 'rgba(38,56,78,0.8)'; ctx.fill(); ctx.fillStyle = '#fbf3e6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, s.x, s.y + 0.5); ctx.globalAlpha = 1; }
    // team flags over heads during the fight
    if (this.fight) for (const p of g.players.values()) { const team = this.fight.teams[p.id]; if (!team) continue; const s = g.toScreen(p.x, p.y - 96); ctx.fillStyle = TEAM_COL[team]; ctx.fillRect(s.x - 1, s.y - 14, 2, 14); ctx.beginPath(); ctx.moveTo(s.x + 1, s.y - 14); ctx.lineTo(s.x + 12, s.y - 10); ctx.lineTo(s.x + 1, s.y - 6); ctx.closePath(); ctx.fill(); }
    if (!this.singing) return;
    // the sing-along lane: notes glide toward the ring, hit Space (or tap) as they arrive
    const W = Math.min(460, g.W - 40), x0 = (g.W - W) / 2, y0 = g.H - (g.isTouch ? 345 : 170), H = 56, el = this.el();
    rr(ctx, x0, y0, W, H, 28); ctx.fillStyle = 'rgba(38,40,66,0.86)'; ctx.fill(); ctx.strokeStyle = '#eac985'; ctx.lineWidth = 2; ctx.stroke();
    const hx = x0 + 44, hy = y0 + H / 2, span = 2600;
    const fx = this.hitFx[this.hitFx.length - 1];
    ctx.beginPath(); ctx.arc(hx, hy, 19, 0, Math.PI * 2); ctx.strokeStyle = fx ? (fx.ok ? '#8fe0a0' : '#f08080') : '#fbf3e6'; ctx.lineWidth = 3; ctx.stroke();
    const { c } = D.songAt(el);
    for (const cc of [c - 1, c, c + 1]) for (let k = 0; k < D.SONG.notes.length; k++) {
      const due = D.noteTime(cc, k) - el; if (due < -300 || due > span) continue;
      const nx = hx + (due / span) * (W - 70), hit = (this.songHits.get(cc) || new Set()).has(k);
      ctx.globalAlpha = due < 0 ? Math.max(0, 1 + due / 300) : 1;
      ctx.fillStyle = hit ? '#8fe0a0' : '#f2cf6a'; ctx.font = '700 24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('♪', nx, hy + 1);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#fbf3e6'; ctx.font = '700 12px Nunito, "Gowun Dodum", sans-serif'; ctx.textAlign = 'right'; ctx.fillText(t(g.isTouch ? 'singHelpTouch' : 'singHelp'), x0 + W - 18, y0 - 10);
  }
  singHit() {
    const g = this.g; if (!this.singing) return false;
    const el = this.el(), { c } = D.songAt(el);
    let best = null, bd = 1e9;
    for (const cc of [c - 1, c]) for (let k = 0; k < D.SONG.notes.length; k++) { const d = Math.abs(D.noteTime(cc, k) - el); if (d < bd && !(this.songHits.get(cc) || new Set()).has(k)) { bd = d; best = [cc, k]; } }
    if (!best || bd > 600) { this.hitFx.push({ ok: false, t0: g.t }); return true; }
    if (bd <= D.SONG.window) { let s = this.songHits.get(best[0]); if (!s) { s = new Set(); this.songHits.set(best[0], s); } s.add(best[1]); }
    for (const k of this.songHits.keys()) if (k < c - 1) this.songHits.delete(k);
    g.net.send({ t: 'sing', c: best[0], k: best[1] });
    return true;
  }

  // ------------------------------------------------ DOM buttons and panels
  makeButtons(ui) {
    const mk = (cls, ico, onclick, key) => { const b = h('button', { class: 'eat-btn ctx-btn hidden ' + cls, onclick: () => { this.g.audio.init(); onclick(); } }, h('span', { class: 'eat-ico', text: ico }), h('span', { class: 'eat-txt' }, h('b', { class: 'cb-lbl' }), h('small', { class: 'cb-sub' })), ui.isTouch || !key ? null : h('span', { class: 'eat-key', text: key })); ui.addCtxButton(b); return b; };
    this.btns = {
      prost: mk('prost-btn', '🍻', () => this.g.net.send({ t: 'prost' }), 'C'),
      tag: mk('tag-btn', '⛸️', () => this.g.net.send({ t: 'tagStart' }), 'G'),
      sing: mk('sing-btn', '🎶', () => this.toggleSing(), 'V'),
      wichtel: mk('wichtel-btn', '🎁', () => this.openWichtel(), null),
      note: mk('note-btn', '♪', () => this.singHit(), null),
      jump: mk('jump-btn', '⤴️', () => this.trick('jump2'), 'Space'),
      spin: mk('spin-btn', '🌀', () => this.trick('spin'), 'X'),
    };
    this.hud = h('div', { class: 'ex-hud hidden' }); ui.hud.append(this.hud);
  }
  toggleSing() { this.singing = !this.singing && this.inChoir(); if (this.singing) this.g.ui.toast(t('singStart')); }
  refreshUi() {
    const g = this.g, B = this.btns; if (!B || !g.me) return;
    const set = (b, show, lbl, sub) => { b.classList.toggle('hidden', !show); if (!show) return; const a = b.querySelector('.cb-lbl'), s = b.querySelector('.cb-sub'); if (a.textContent !== lbl) a.textContent = lbl; if (s.textContent !== sub) s.textContent = sub; };
    const game = g.mode === 'game' && !g.ui.blocking(), clk = g.clk || g.clock();
    set(B.prost, game && this.prostReady(), 'Prost!', t('prostSub'));
    set(B.tag, game && !this.tag && this.onIceMe(), t('tagBtn'), t('tagSub'));
    const ice = game && this.onIceMe();
    set(B.jump, ice, t('jumpBtn'), t('jumpSub')); set(B.spin, ice, t('spinBtn'), t('spinSub'));
    B.jump.classList.toggle('cool', g.t < this.trickUntil || g.t < this.fallUntil); B.spin.classList.toggle('cool', g.t < this.trickUntil || g.t < this.fallUntil);
    set(B.sing, game && this.inChoir(), this.singing ? t('singStop') : t('singBtn'), t('singSub'));
    set(B.note, game && this.singing && g.isTouch, t('noteBtn'), t('noteSub'));
    set(B.wichtel, game && clk.active.has('wichtel') && !this.wichtelIn, 'Wichteln', t('wichtelSub'));
    // scoreboard for the fight and for Fangen
    let txt = '';
    if (this.fight) { const left = Math.max(0, Math.ceil((this.fight.until - g.serverNow()) / 1000)); const team = this.fight.teams[g.myId]; txt = `❄️ ${t('fightHud')}  <b style="color:${TEAM_COL.r}">● ${this.fight.score.r}</b> : <b style="color:${TEAM_COL.g}">${this.fight.score.g} ●</b>  ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` + (team ? `<br><small>${t(team === 'g' ? 'teamG' : 'teamR')} · ${t(g.isTouch ? 'fightHelpTouch' : 'fightHelp')}</small>` : ''); }
    else if (this.tag) { const left = Math.max(0, Math.ceil((this.tag.until - g.serverNow()) / 1000)); const mine = Object.values(this.tag.caught).filter((id) => id === g.myId).length, all = Object.keys(this.tag.caught).length; txt = `⛸️ ${t('tagHud')} 0:${String(left).padStart(2, '0')} · ${t('tagCount', { n: mine, all, max: D.SKATERS.length })}`; }
    else if (clk.active.has('wichtel') && this.wichtelIn) txt = `🎁 ${t('wichtelWaiting', { n: this.wichtelCount || 1 })}`;
    this.hud.classList.toggle('hidden', !txt || g.mode !== 'game'); if (this.hud.innerHTML !== txt) this.hud.innerHTML = txt;
  }
  openWichtel() {
    const g = this.g, me = g.me, ui = g.ui;
    const items = me.inv.filter((i) => ['souv', 'food', 'wear', 'mug'].includes(i.k) && !Object.values(me.equip || {}).includes(i.uid));
    const body = h('div', { class: 'wichtel' }, h('p', { class: 'muted', text: t('wichtelHelp') }));
    if (!items.length) body.append(h('p', { text: t('wichtelNone') }));
    const grid = h('div', { class: 'inv-grid' });
    for (const it of items) grid.append(h('button', { class: 'inv-cell', title: itemName(it), onclick: () => { g.net.send({ t: 'wichtel', uid: it.uid }); ui.closeModal(); } }, iconCanvas(it, 44, 2), h('small', { text: itemName(it) })));
    body.append(grid);
    ui.modal(t('wichtelTitle'), body);
  }
  openStory(fresh) {
    const ui = this.g.ui, paras = t('heinzelStory').split('\n\n');
    const body = h('div', { class: 'story' }, ...paras.map((p) => h('p', { text: p })), fresh ? h('p', { class: 'story-reward', text: t('heinzelReward') }) : null);
    ui.modal(t('heinzelStoryTitle'), body, 'story-card');
  }
}

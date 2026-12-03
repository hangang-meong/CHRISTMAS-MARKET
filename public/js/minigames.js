// DOMNACHT — mini-games: Sternenschießen (shooting gallery) and Geschenke-Memory.
import { SHOOT, shootPattern, shootPos } from '../shared/minigames.js';
import { t, LANG, MEM_NAMES, MEM_TR } from './i18n.js';
import { drawChar, drawIcon, drawSouvenir, drawMemItem, drawVendor, makeCanvas, rr, circ, ell, starPath, heartPath, glowSprite, P, VENDORS } from './art.js';

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
const euro = (c) => '€' + (c / 100).toFixed(2);

export class MiniGames {
  constructor(g, ui) { this.g = g; this.ui = ui; this.active = null; this.lobbyFor = null; this.state = { shoot: null, memory: null }; }
  name(id) { const p = this.g.players.get(id); return p ? p.name : '…'; }
  openLobby(gid) {
    this.lobbyFor = gid;
    this.lobbyBody = h('div', { class: 'lobby' });
    const card = this.ui.modal(gid === 'shoot' ? t('shootTitle') : t('memTitle'), this.lobbyBody, 'narrow lobby-card', () => { this.lobbyFor = null; });
    card.querySelector('h2').classList.add('gothic');
    this.refreshLobby(gid);
  }
  refreshLobby(gid) {
    if (this.lobbyFor !== gid || !this.lobbyBody) return;
    const g = this.g, l = g.mgl[gid] || { state: 'idle', members: [] }, el = this.lobbyBody, mine = l.members.includes(g.myId);
    el.textContent = '';
    const dpr = Math.min(2, devicePixelRatio || 1), c = makeCanvas(300 * dpr, 120 * dpr); c.style.width = '100%'; c.style.maxWidth = '300px';
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    const bg = ctx.createLinearGradient(0, 0, 0, 120); bg.addColorStop(0, '#26384E'); bg.addColorStop(1, '#3b5274'); ctx.fillStyle = bg; rr(ctx, 0, 0, 300, 120, 12); ctx.fill();
    if (gid === 'shoot') { ['snowman', 'nutcracker', 'reindeer', 'bell', 'santa'].forEach((k, i) => { ctx.save(); ctx.translate(36 + i * 57, 70); ctx.scale(0.5, 0.5); drawTarget(ctx, k, 0, 0, 1, 0); ctx.restore(); }); }
    else { const cols = [['#b8424a', P.gold], ['#476F5D', '#f5ebdc'], ['#3f5f93', '#d8dde6']]; for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(40 + i * 55, 90); drawBox(ctx, cols[i % 3], i === 2 ? 1 : 0, 0.7); if (i === 2) { ctx.translate(0, -50); drawIcon(ctx, { k: 'mem', id: 'teddy' }, 0, 0, 30); } ctx.restore(); } }
    el.append(c, h('p', { class: 'muted small center', text: gid === 'shoot' ? t('shootSub') : t('memSub') }));
    el.append(h('div', { class: 'muted small', text: t('waiting') + ' (' + l.members.length + '/6)' }));
    el.append(h('div', { class: 'members' }, ...l.members.map((id) => h('span', { class: 'tag' + (id === g.myId ? ' me' : ''), text: this.name(id) }))));
    if (l.state === 'play' || (l.state !== 'idle' && l.state !== 'count' && l.state !== 'done')) el.append(h('p', { class: 'center', text: t('inProgress') }));
    const row = h('div', { class: 'row center' });
    if (!mine && (l.state === 'idle' || l.state === 'count' || l.state === 'done')) row.append(h('button', { class: 'btn primary', onclick: () => g.net.send({ t: 'mg', g: gid, a: 'join' }) }, t('joinGame')));
    if (mine && l.state === 'idle') row.append(h('button', { class: 'btn ghost', onclick: () => g.net.send({ t: 'mg', g: gid, a: 'leave' }) }, t('leaveGame')), h('button', { class: 'btn primary', onclick: () => g.net.send({ t: 'mg', g: gid, a: 'start' }) }, t('startGame')));
    el.append(row);
    el.append(h('p', { class: 'muted tiny center', text: gid === 'shoot' ? (LANG === 'ko' ? 'Schneemann 10 · Nussknacker 20 · Rentier 30 · Glocke 50 · Weihnachtsmann 100 · 연속으로 맞히면 콤보 보너스!' : 'Snowman 10 · Nutcracker 20 · Reindeer 30 · Bell 50 · Santa 100 · Hit in a row for combo bonus!') : (LANG === 'ko' ? '상자가 5초 동안 열려요. 기억했다가 맞는 상자를 골라요. 5라운드는 모두 함께!' : 'Boxes open for 5 seconds. Remember, then pick the right box. Round 5 is co-op!') }));
  }
  onState(m) {
    this.state[m.g] = m;
    const g = this.g;
    if (m.g === 'shoot' && this.active instanceof ShootGameUI) this.active.update(m);
    else if (m.g === 'memory' && this.active instanceof MemoryGameUI) this.active.update(m);
    else if (['count', 'play', 'reveal', 'ask', 'answer', 'coopAsk', 'coopEnd'].includes(m.state) && (m.scores || []).some(([id]) => id === g.myId)) {
      this.ui.closeModal();
      this.active = m.g === 'shoot' ? new ShootGameUI(this, m) : new MemoryGameUI(this, m);
    }
    if (this.lobbyFor === m.g) this.refreshLobby(m.g);
  }
  close() { if (this.active) { this.active.destroy(); this.active = null; } }
  escape() { if (this.active) { const st = this.active.st && this.active.st.state; if (st === 'done' || st === 'idle') this.close(); } }
}

// ------------------------------------------------------------ shared drawing
function drawTarget(ctx, type, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
  // wooden stand
  ctx.fillStyle = '#7a5236'; ctx.fillRect(-4, 20, 8, 26); ell(ctx, 0, 46, 16, 5, '#5a3b26');
  if (type === 'snowman') {
    circ(ctx, 0, 8, 26, '#f6f7fb'); ctx.strokeStyle = '#8fa2c4'; ctx.lineWidth = 2; ctx.stroke(); circ(ctx, 0, -26, 18, '#f6f7fb'); ctx.stroke();
    circ(ctx, -6, -29, 2.6, '#2a2024'); circ(ctx, 6, -29, 2.6, '#2a2024'); ctx.fillStyle = '#e8873a'; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(16, -21); ctx.lineTo(0, -19); ctx.fill();
    ctx.fillStyle = '#c8414b'; rr(ctx, -18, -12, 36, 8, 4); ctx.fill(); ctx.fillStyle = '#26232b'; ctx.fillRect(-14, -46, 28, 5); ctx.fillRect(-10, -64, 20, 18);
    for (const yy of [0, 12]) circ(ctx, 0, yy, 2.6, '#2a2024');
    ring(ctx, 0, 8, 12);
  } else if (type === 'nutcracker') {
    ctx.scale(2.6, 2.6); drawSouvenir(ctx, 'nussknacker', 0); ctx.scale(1 / 2.6, 1 / 2.6); ring(ctx, 0, 0, 12);
  } else if (type === 'reindeer') {
    ctx.fillStyle = '#a56d42'; ctx.beginPath(); ctx.ellipse(4, 6, 30, 16, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-28, -24); ctx.lineTo(-16, -28); ctx.lineTo(-8, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ell(ctx, -24, -30, 12, 9, '#a56d42'); ctx.stroke(); circ(ctx, -35, -29, 4, '#d63b3b'); circ(ctx, -24, -33, 2, '#2a2024');
    ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22, -38); ctx.lineTo(-28, -54); ctx.moveTo(-26, -48); ctx.lineTo(-36, -50); ctx.moveTo(-18, -38); ctx.lineTo(-10, -54); ctx.moveTo(-12, -48); ctx.lineTo(-4, -52); ctx.stroke();
    ctx.fillStyle = '#c8414b'; ctx.fillRect(-12, -4, 6, 18); ring(ctx, 6, 6, 11);
  } else if (type === 'bell') {
    ctx.scale(1.9, 1.9); drawMemItem(ctx, 'bell', 0); ctx.scale(1 / 1.9, 1 / 1.9);
  } else if (type === 'santa') {
    circ(ctx, 0, 0, 30, '#f7d7c0'); ctx.fillStyle = '#fbfbf7'; ctx.beginPath(); ctx.moveTo(-30, 2); ctx.quadraticCurveTo(-26, 40, 0, 44); ctx.quadraticCurveTo(26, 40, 30, 2); ctx.quadraticCurveTo(0, 18, -30, 2); ctx.fill();
    ctx.fillStyle = '#c0353f'; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.quadraticCurveTo(-10, -50, 30, -40); ctx.lineTo(28, -6); ctx.closePath(); ctx.fill(); rr(ctx, -33, -12, 66, 12, 6); ctx.fillStyle = '#fbfbf7'; ctx.fill(); circ(ctx, 32, -40, 7, '#fbfbf7');
    circ(ctx, -9, -1, 3, '#2a2024'); circ(ctx, 9, -1, 3, '#2a2024'); circ(ctx, 0, 6, 4.5, '#e58a7a'); ell(ctx, -15, 8, 5, 3, 'rgba(230,110,110,0.5)'); ell(ctx, 15, 8, 5, 3, 'rgba(230,110,110,0.5)');
  }
  ctx.restore();
}
function ring(ctx, x, y, r) { ctx.strokeStyle = 'rgba(167,69,77,0.85)'; ctx.lineWidth = 3; circ(ctx, x, y, r, null); ctx.stroke(); circ(ctx, x, y, r * 0.35, 'rgba(167,69,77,0.85)'); }
export function drawBox(ctx, col, open, s = 1) {
  ctx.save(); ctx.scale(s, s);
  const bw = 70, bh = 54;
  ell(ctx, 0, 3, 42, 7, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = col[0]; rr(ctx, -bw / 2, -bh, bw, bh, 4); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(bw / 6, -bh, bw / 3, bh);
  ctx.fillStyle = col[1]; ctx.fillRect(-5, -bh, 10, bh);
  ctx.save(); ctx.translate(-bw / 2 - 3, -bh); ctx.rotate(-open * 1.7); ctx.translate(0, -open * 22);
  ctx.fillStyle = col[0]; rr(ctx, 0, -14, bw + 6, 15, 3); ctx.fill(); ctx.fillStyle = col[1]; ctx.fillRect(bw / 2 - 2, -14, 10, 15);
  ctx.fillStyle = col[1]; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(bw / 2 + 3 + sx * 10, -20, 11, 6, sx * 0.5, 0, 7); ctx.fill(); } circ(ctx, bw / 2 + 3, -17, 4.5, col[1]);
  ctx.restore(); ctx.restore();
}
function overlayShell(title) {
  const root = h('div', { class: 'mg' });
  const cv = h('canvas', { class: 'mg-canvas' });
  const side = h('div', { class: 'mg-side' }, h('div', { class: 'gothic mg-title', text: title }));
  root.append(cv, side); document.body.append(root);
  return { root, cv, side };
}
function resultsPanel(mg, rows, extra, again) {
  const g = mg.g;
  const el = h('div', { class: 'mg-results' }, h('div', { class: 'gothic mg-title', text: t('results') }));
  rows.forEach((r, i) => el.append(h('div', { class: 'res-row' + (r.id === g.myId ? ' me' : '') }, h('span', { class: 'rank', text: ['①', '②', '③'][i] || i + 1 }), h('span', { class: 'grow', text: mg.name(r.id) }), h('span', { text: r.score }), h('b', { class: 'rw', text: '+' + euro(r.cents) }))));
  if (extra) el.append(extra);
  el.append(h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: () => mg.close() }, t('close')), h('button', { class: 'btn primary', onclick: () => { mg.close(); again(); } }, t('again'))));
  return el;
}

// ------------------------------------------------------------ Sternenschießen
class ShootGameUI {
  constructor(mg, m) {
    this.mg = mg; this.g = mg.g; this.st = m; this.pattern = shootPattern(m.seed); this.hits = new Map(); this.balls = []; this.pops = []; this.parts = [];
    this.ammo = SHOOT.ammo; this.refillAt = 0; this.combo = 0; this.myScore = 0; this.alive = true;
    const s = overlayShell(t('shootTitle')); Object.assign(this, s);
    this.board = h('div', { class: 'mg-board' }); this.side.append(h('div', { class: 'muted small', text: t('shootSub') }), this.board, h('button', { class: 'btn ghost small', onclick: () => { if (this.st.state === 'done' || this.st.state === 'idle') mg.close(); else { this.g.net.send({ t: 'mg', g: 'shoot', a: 'leave' }); mg.close(); } } }, t('leaveGame')));
    this.cv.addEventListener('pointerdown', (e) => this.throw(e));
    this.resize = () => { const dpr = Math.min(2, devicePixelRatio || 1), r = this.cv.getBoundingClientRect(); this.cv.width = r.width * dpr; this.cv.height = r.height * dpr; this.dpr = dpr; };
    addEventListener('resize', this.resize); setTimeout(this.resize, 0);
    this.update(m); this.loop();
  }
  update(m) {
    if (m.seed && m.seed !== this.st.seed) { this.pattern = shootPattern(m.seed); this.hits.clear(); this.myScore = 0; this.combo = 0; this.ammo = SHOOT.ammo; }
    this.st = Object.assign({}, this.st, m);
    const sc = (m.scores || []).slice().sort((a, b) => b[1] - a[1]);
    this.board.textContent = '';
    for (const [id, score, combo] of sc) this.board.append(h('div', { class: 'res-row' + (id === this.g.myId ? ' me' : '') }, h('span', { class: 'grow', text: this.mg.name(id) }), combo > 1 ? h('span', { class: 'tag', text: '×' + combo }) : null, h('b', { text: score })));
    if (m.state === 'done' && m.results && !this.resEl) {
      const mine = m.results.find((r) => r[0] === this.g.myId);
      const extra = mine && mine[4] === 'antlers' ? h('p', { class: 'center gift', text: t('unlockAntlers') }) : null;
      this.resEl = resultsPanel(this.mg, m.results.map(([id, score, cents]) => ({ id, score, cents })), extra, () => this.g.net.send({ t: 'mg', g: 'shoot', a: 'join' }));
      this.root.append(this.resEl); this.g.audio.sparkle();
    }
  }
  toLogical(e) { const r = this.cv.getBoundingClientRect(); const k = Math.min(r.width / SHOOT.W, r.height / (SHOOT.H + 80)); const ox = (r.width - SHOOT.W * k) / 2, oy = (r.height - (SHOOT.H + 80) * k) / 2; return { x: (e.clientX - r.left - ox) / k, y: (e.clientY - r.top - oy) / k, k }; }
  gt() { return this.g.serverNow() - this.st.startAt; }
  throw(e) {
    e.preventDefault(); this.g.audio.init();
    if (this.st.state !== 'play') return;
    const now = performance.now();
    if (this.ammo <= 0) { if (now >= this.refillAt) this.ammo = SHOOT.ammo; else return; }
    this.ammo--; if (this.ammo === 0) this.refillAt = now + SHOOT.refill;
    const p = this.toLogical(e);
    this.balls.push({ x0: SHOOT.W / 2 + (Math.random() - 0.5) * 60, y0: SHOOT.H + 70, x1: p.x, y1: p.y, t0: now, dur: 170 });
    this.g.audio.whoosh();
  }
  land(b) {
    const gt = this.gt(); let best = null, bd = 1e9;
    for (const tg of this.pattern) {
      if (this.hits.has(tg.id)) continue;
      const ps = shootPos(tg, gt); if (!ps || ps.s < 0.3) continue;
      const r = SHOOT.types[tg.type].r * ps.s, d = Math.hypot(ps.x - b.x1, ps.y - b.y1 + (tg.type === 'bell' ? 0 : 8));
      if (d < r && d < bd) { bd = d; best = { tg, ps }; }
    }
    for (let i = 0; i < 10; i++) this.parts.push({ x: b.x1, y: b.y1, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220, l: 0, m: 0.6, c: '#fff' });
    if (best) {
      this.hits.set(best.tg.id, { t: performance.now(), ps: best.ps, type: best.tg.type });
      this.combo++; const pts = Math.round(SHOOT.types[best.tg.type].pts * (1 + 0.1 * Math.min(this.combo - 1, 10)));
      this.myScore += pts;
      this.pops.push({ x: best.ps.x, y: best.ps.y - 40, text: '+' + pts + (this.combo > 2 ? '  ×' + this.combo : ''), t: performance.now() });
      if (best.tg.type === 'bell' || best.tg.type === 'santa') this.g.audio.bell(0.12, best.tg.type === 'santa' ? 1318 : 1760); else this.g.audio.pop();
      for (let i = 0; i < 8; i++) this.parts.push({ x: best.ps.x, y: best.ps.y, vx: (Math.random() - 0.5) * 200, vy: -100 - Math.random() * 150, l: 0, m: 1, c: 'star' });
      this.g.net.send({ t: 'mg', g: 'shoot', a: 'throw', tid: best.tg.id });
    } else { this.combo = 0; this.g.audio.poof(); this.g.net.send({ t: 'mg', g: 'shoot', a: 'throw', tid: null }); }
  }
  loop() {
    if (!this.alive) return;
    requestAnimationFrame(() => this.loop());
    const ctx = this.cv.getContext('2d'), dpr = this.dpr || 1, r = this.cv.getBoundingClientRect(), W = r.width, H = r.height;
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const k = Math.min(W / SHOOT.W, H / (SHOOT.H + 80)), ox = (W - SHOOT.W * k) / 2, oy = (H - (SHOOT.H + 80) * k) / 2;
    ctx.translate(ox, oy); ctx.scale(k, k);
    const now = performance.now(), gt = this.gt(), tsec = now / 1000;
    // booth interior
    const bg = ctx.createLinearGradient(0, 0, 0, SHOOT.H); bg.addColorStop(0, '#1b2840'); bg.addColorStop(1, '#2f4466'); ctx.fillStyle = bg; rr(ctx, 0, 0, SHOOT.W, SHOOT.H + 80, 18); ctx.fill();
    for (let i = 0; i < 50; i++) { const x = (i * 197) % SHOOT.W, y = (i * 83) % 300; ctx.globalAlpha = 0.4 + 0.4 * Math.sin(tsec * 2 + i); starPath(ctx, x, y, 3 + (i % 3), 1.3); ctx.fillStyle = '#f2cf86'; ctx.fill(); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 20; i++) { const x0 = i * 50, w = 50; ctx.fillStyle = i % 2 ? '#f4ead8' : '#b8424a'; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + w, 0); ctx.lineTo(x0 + w, 30); ctx.quadraticCurveTo(x0 + w / 2, 50, x0, 30); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(tsec * 3 + i); circ(ctx, 20 + i * 37.5, 46, 3.2, '#fff1c4'); } ctx.globalAlpha = 1;
    // targets (behind shelves)
    for (const tg of this.pattern) {
      const hit = this.hits.get(tg.id);
      if (hit) { const a = (now - hit.t) / 600; if (a < 1) drawTarget(ctx, tg.type, hit.ps.x, hit.ps.y + a * 60, hit.ps.s * (1 - a * 0.3), a * 6); continue; }
      const ps = shootPos(tg, gt); if (!ps || ps.s <= 0.02) continue;
      const lift = (tg.m === 'pop' || tg.m === 'bob') ? (1 - ps.s) * 60 : 0;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SHOOT.W, tg.y + 46); ctx.clip();
      if (tg.type === 'santa' || tg.type === 'bell') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(glowSprite(), ps.x - 60, ps.y - 60, 120, 120); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      drawTarget(ctx, tg.type, ps.x, ps.y + lift, 1, 0);
      ctx.restore();
    }
    for (const y of SHOOT.lanes) { ctx.fillStyle = '#8a5f3f'; ctx.fillRect(0, y + 46, SHOOT.W, 12); ctx.fillStyle = '#6b4a31'; ctx.fillRect(0, y + 58, SHOOT.W, 6); ctx.fillStyle = '#eef1f7'; ctx.fillRect(0, y + 44, SHOOT.W, 3); }
    // counter
    ctx.fillStyle = '#9c714c'; ctx.fillRect(0, SHOOT.H + 10, SHOOT.W, 70); ctx.fillStyle = '#c29468'; ctx.fillRect(0, SHOOT.H, SHOOT.W, 14);
    // ammo
    for (let i = 0; i < SHOOT.ammo; i++) { const has = i < this.ammo || now >= this.refillAt && this.ammo === 0; circ(ctx, 60 + i * 34, SHOOT.H + 46, 13, has ? '#fbfcff' : 'rgba(255,255,255,0.18)'); if (has) circ(ctx, 56 + i * 34, SHOOT.H + 42, 4, '#fff'); }
    ctx.fillStyle = '#fbf3e6'; ctx.font = '700 22px Nunito, sans-serif'; ctx.textAlign = 'right'; ctx.fillText(t('score') + ' ' + this.myScore, SHOOT.W - 30, SHOOT.H + 54);
    if (this.combo > 1) { ctx.textAlign = 'center'; ctx.fillStyle = '#f2cf86'; ctx.fillText(t('combo') + ' ×' + this.combo, SHOOT.W / 2, SHOOT.H + 54); }
    // balls
    for (const b of this.balls) { const a = (now - b.t0) / b.dur; if (a >= 1 && !b.done) { b.done = true; this.land(b); } if (a < 1) { const x = b.x0 + (b.x1 - b.x0) * a, y = b.y0 + (b.y1 - b.y0) * a - Math.sin(a * Math.PI) * 60, s = 18 * (1 - a * 0.6); circ(ctx, x, y, s, '#fbfcff'); circ(ctx, x - s * 0.3, y - s * 0.3, s * 0.35, '#fff'); } }
    this.balls = this.balls.filter((b) => !b.done);
    for (const p of this.parts) { p.l += 1 / 60; p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 400 / 60; ctx.globalAlpha = Math.max(0, 1 - p.l / p.m); if (p.c === 'star') { starPath(ctx, p.x, p.y, 7, 3); ctx.fillStyle = '#f6d98e'; ctx.fill(); } else circ(ctx, p.x, p.y, 4, '#fff'); }
    ctx.globalAlpha = 1; this.parts = this.parts.filter((p) => p.l < p.m);
    for (const p of this.pops) { const a = (now - p.t) / 900; if (a > 1) continue; ctx.globalAlpha = 1 - a; ctx.fillStyle = '#fff3c8'; ctx.font = '800 28px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y - a * 40); }
    ctx.globalAlpha = 1; this.pops = this.pops.filter((p) => now - p.t < 900);
    // timer & countdown
    if (this.st.state === 'play') { const left = Math.max(0, 1 - gt / SHOOT.dur); rr(ctx, 300, 62, 400, 8, 4); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill(); rr(ctx, 300, 62, 400 * left, 8, 4); ctx.fillStyle = '#f2cf86'; ctx.fill(); }
    if (this.st.state === 'count') { const s = Math.ceil((this.st.countEnd - this.g.serverNow()) / 1000); ctx.fillStyle = 'rgba(20,28,44,0.5)'; ctx.fillRect(0, 0, SHOOT.W, SHOOT.H + 80); ctx.fillStyle = '#fbf3e6'; ctx.font = '700 120px "Grenze Gotisch", Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(s > 0 ? s : 'Los!', SHOOT.W / 2, 340); if (s !== this.lastCount) { this.lastCount = s; this.g.audio.bell(0.08, s > 0 ? 1046 : 1568); } }
  }
  destroy() { this.alive = false; removeEventListener('resize', this.resize); this.root.remove(); }
}

// ------------------------------------------------------------ Geschenke-Memory
const BOX_COLS = [['#b8424a', '#EAC985'], ['#476F5D', '#f5ebdc'], ['#3f5f93', '#d8dde6'], ['#e2b04a', '#b8424a'], ['#7a4a6e', '#f2cf86'], ['#f5ebdc', '#476F5D']];
class MemoryGameUI {
  constructor(mg, m) {
    this.mg = mg; this.g = mg.g; this.st = m; this.alive = true; this.lids = []; this.parts = [];
    const s = overlayShell(t('memTitle')); Object.assign(this, s);
    this.info = h('div', { class: 'mg-info' }); this.board = h('div', { class: 'mg-board' });
    this.side.append(h('div', { class: 'muted small', text: t('memSub') }), this.info, this.board, h('button', { class: 'btn ghost small', onclick: () => { if (this.st.state !== 'done') this.g.net.send({ t: 'mg', g: 'memory', a: 'leave' }); mg.close(); } }, t('leaveGame')));
    this.cv.addEventListener('pointerdown', (e) => this.click(e));
    this.resize = () => { const dpr = Math.min(2, devicePixelRatio || 1), r = this.cv.getBoundingClientRect(); this.cv.width = r.width * dpr; this.cv.height = r.height * dpr; this.dpr = dpr; };
    addEventListener('resize', this.resize); setTimeout(this.resize, 0);
    this.update(m); this.loop();
  }
  layout(n) {
    const cols = n <= 4 ? 4 : n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : 6, rows = Math.ceil(n / cols), out = [];
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols); out.push({ x: 500 + (c - (inRow - 1) / 2) * 140, y: 330 + (r - (rows - 1) / 2) * 150 + 40 }); }
    return out;
  }
  update(m) {
    const prev = this.st.state;
    this.st = m;
    if (m.n !== this.lids.length) this.lids = new Array(m.n).fill(0);
    if (m.state !== prev) { if (m.state === 'reveal') this.g.audio.sparkle(); if (m.state === 'ask' || m.state === 'coopAsk') this.g.audio.bell(0.08, 1318); if (m.state === 'answer') { if (m.myCorrect) this.g.audio.chime(); else this.g.audio.pop(); } if (m.state === 'coopEnd') m.coop && m.coop.ok ? this.g.audio.chime() : this.g.audio.pop(); }
    this.info.textContent = '';
    if (m.round) this.info.append(h('div', { class: 'gothic', text: t('round', { r: m.round }) }));
    const sc = (m.scores || []).slice().sort((a, b) => b[1] - a[1]);
    this.board.textContent = '';
    for (const [id, s] of sc) this.board.append(h('div', { class: 'res-row' + (id === this.g.myId ? ' me' : '') }, h('span', { class: 'grow', text: this.mg.name(id) }), h('b', { text: s })));
    if (m.state === 'done' && m.results && !this.resEl) {
      const extra = m.coop ? h('p', { class: 'center ' + (m.coop.ok ? 'gift' : 'muted'), text: m.coop.ok ? t('coopOk') : t('coopFail') }) : null;
      this.resEl = resultsPanel(this.mg, m.results.map(([id, score, base, bonus]) => ({ id, score, cents: base + bonus })), extra, () => this.g.net.send({ t: 'mg', g: 'memory', a: 'join' }));
      this.root.append(this.resEl); this.g.audio.sparkle();
    }
  }
  click(e) {
    e.preventDefault(); this.g.audio.init();
    const st = this.st; if (!(st.state === 'ask' && st.myPick == null) && st.state !== 'coopAsk') return;
    const r = this.cv.getBoundingClientRect(), k = Math.min(r.width / 1000, r.height / 680), ox = (r.width - 1000 * k) / 2, oy = (r.height - 680 * k) / 2;
    const x = (e.clientX - r.left - ox) / k, y = (e.clientY - r.top - oy) / k;
    this.layout(st.n).forEach((p, i) => { if (Math.abs(x - p.x) < 50 && y < p.y + 10 && y > p.y - 80) { this.g.net.send({ t: 'mg', g: 'memory', a: 'pick', box: i }); this.g.audio.click(); } });
  }
  loop() {
    if (!this.alive) return;
    requestAnimationFrame(() => this.loop());
    const ctx = this.cv.getContext('2d'), dpr = this.dpr || 1, r = this.cv.getBoundingClientRect(), W = r.width, H = r.height;
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const k = Math.min(W / 1000, H / 680), ox = (W - 1000 * k) / 2, oy = (H - 680 * k) / 2; ctx.translate(ox, oy); ctx.scale(k, k);
    const st = this.st, now = this.g.serverNow(), tsec = performance.now() / 1000;
    const bg = ctx.createLinearGradient(0, 0, 0, 680); bg.addColorStop(0, '#5b3a25'); bg.addColorStop(1, '#a8743f'); ctx.fillStyle = bg; rr(ctx, 0, 0, 1000, 680, 18); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(glowSprite(), 200, -100, 600, 500); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(tsec * 2 + i); circ(ctx, 20 + i * 33, 18 + Math.sin(i) * 6, 3, '#fff1c4'); } ctx.globalAlpha = 1;
    // counter
    ctx.fillStyle = '#c29468'; ctx.fillRect(40, 140, 920, 12); ctx.fillStyle = '#8f6646'; ctx.fillRect(40, 152, 920, 500); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 40; x < 960; x += 46) ctx.fillRect(x, 152, 2, 500);
    // NPC + speech
    drawVendor(ctx, 7, 110, 140, tsec, st.state === 'ask' || st.state === 'coopAsk');
    let msg = '';
    if (st.state === 'count') msg = t('remember');
    if (st.state === 'reveal') msg = t('remember');
    if ((st.state === 'ask' || st.state === 'answer') && st.ask) msg = t('whereIs');
    if (st.state === 'coopAsk' || st.state === 'coopEnd') msg = st.state === 'coopEnd' ? (st.coop && st.coop.ok ? t('coopOk') : t('coopFail')) : t('coop');
    rr(ctx, 170, 30, 560, 96, 16); ctx.fillStyle = '#fbf3e6'; ctx.fill(); ctx.strokeStyle = '#956F50'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(176, 80); ctx.lineTo(150, 96); ctx.lineTo(178, 96); ctx.fill();
    ctx.fillStyle = '#2a2230'; ctx.font = '600 22px "Gowun Dodum", Nunito, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(msg, 196, 66);
    if (st.ask && (st.state === 'ask' || st.state === 'answer' || st.state === 'coopAsk')) {
      st.ask.forEach((it, i) => { const x = 210 + i * 170, found = st.coop && st.coop.found.includes(it); drawIcon(ctx, { k: 'mem', id: it }, x, 98, 40, tsec); ctx.font = '700 16px "Grenze Gotisch", Georgia, serif'; ctx.fillStyle = found ? '#476F5D' : '#9a3640'; ctx.fillText(MEM_NAMES[it] + (found ? ' ✓' : ''), x + 26, 96); ctx.font = '12px "Gowun Dodum", sans-serif'; ctx.fillStyle = '#6b5a5a'; ctx.fillText(MEM_TR[LANG][it], x + 26, 112); });
    }
    if (st.state === 'count') { const s = Math.ceil((st.until - now) / 1000); ctx.fillStyle = '#fbf3e6'; ctx.font = '700 120px "Grenze Gotisch", Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(s > 0 ? s : 'Los!', 500, 420); }
    // boxes
    const pos = this.layout(st.n || 0);
    const opened = new Map((st.coop ? st.coop.opened : []).map((o) => [o[0], o]));
    pos.forEach((p, i) => {
      let target = 0;
      if (st.state === 'reveal' || st.state === 'coopEnd' || st.state === 'done') target = 1;
      if (st.state === 'answer' && st.items && st.ask && st.items[i] === st.ask[0]) target = 1;
      if (st.state === 'answer' && st.myPick === i) target = 1;
      if (opened.has(i)) target = 1;
      this.lids[i] = (this.lids[i] || 0) + (target - (this.lids[i] || 0)) * 0.18;
      const lid = this.lids[i];
      ctx.save(); ctx.translate(p.x, p.y);
      const bob = st.state === 'ask' || st.state === 'coopAsk' ? Math.sin(tsec * 2 + i) * 2 : 0;
      ctx.translate(0, bob);
      const item = st.items ? st.items[i] : opened.has(i) ? opened.get(i)[1] : null;
      if (item && lid > 0.2) { ctx.save(); ctx.globalAlpha = Math.min(1, lid * 1.4); drawIcon(ctx, { k: 'mem', id: item }, 0, -40 - lid * 34, 54, tsec); ctx.restore(); }
      drawBox(ctx, BOX_COLS[i % BOX_COLS.length], lid, 1.15);
      if (st.myPick === i && st.state === 'ask') { ctx.strokeStyle = '#f2cf86'; ctx.lineWidth = 4; rr(ctx, -46, -70, 92, 76, 8); ctx.stroke(); }
      if (st.state === 'answer' && st.myPick === i) { ctx.font = '800 34px Nunito'; ctx.textAlign = 'center'; ctx.fillStyle = st.myCorrect ? '#9be0a8' : '#f19a9a'; ctx.fillText(st.myCorrect ? '✓' : '✕', 0, 34); }
      if (opened.has(i)) { const ok = opened.get(i)[2]; ctx.font = '800 30px Nunito'; ctx.textAlign = 'center'; ctx.fillStyle = ok ? '#9be0a8' : '#f19a9a'; ctx.fillText(ok ? '✓' : '✕', 0, 34); }
      ctx.restore();
    });
    // timer & coop chances
    if (['ask', 'coopAsk', 'reveal'].includes(st.state)) { const tot = st.state === 'ask' ? 10000 : st.state === 'coopAsk' ? 26000 : st.round === 5 ? 6500 : 5000; const left = Math.max(0, Math.min(1, (st.until - now) / tot)); rr(ctx, 300, 640, 400, 10, 5); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill(); rr(ctx, 300, 640, 400 * left, 10, 5); ctx.fillStyle = '#f2cf86'; ctx.fill(); }
    if (st.coop && (st.state === 'coopAsk' || st.state === 'coopEnd')) { ctx.font = '600 16px Nunito, sans-serif'; ctx.fillStyle = '#fbf3e6'; ctx.textAlign = 'left'; ctx.fillText(t('mistakes'), 760, 166 + 20); for (let i = 0; i < st.coop.max; i++) { ctx.globalAlpha = i < st.coop.max - st.coop.mistakes ? 1 : 0.2; starPath(ctx, 770 + i * 26, 210, 10, 4.5); ctx.fillStyle = '#f2cf86'; ctx.fill(); } ctx.globalAlpha = 1; }
  }
  destroy() { this.alive = false; removeEventListener('resize', this.resize); this.root.remove(); }
}

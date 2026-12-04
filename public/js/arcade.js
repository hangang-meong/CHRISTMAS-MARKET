// Arcade booths in the game alley by the rink: Tassenturm (mug tower), Zuckerguss (icing) and
// Mandel-Fang (almond catch). Quick solo games played in a card; the server takes the fee,
// caps the score to what is possible and pays out.
import * as D from '../shared/data.js';
import { t, itemName } from './i18n.js';
import { drawMug, drawFood, drawSouvenir, circ, rr, ell, starPath, heartPath, makeCanvas } from './art.js';
import { h } from './ui.js';

const W = 360, H = 520;
const DESIGNS = ['red', 'dom', 'star', 'tree', 'boot', 'snowman', 'reindeer', 'stars'];

export class Arcade {
  constructor(g) { this.g = g; this.game = null; this.raf = 0; }
  bindNet(n) {
    n.on('arcade', (m) => {
      if (m.a === 'go') this.start(m.g, m.seed);
      if (m.a === 'result') this.result(m);
    });
  }
  open(id) {
    const g = this.g, A = D.ARCADE[id], b = D.BOOTHS.find((x) => x.id === id);
    this.id = id; this.stop();
    const tiers = h('div', { class: 'ar-tiers' }, ...A.tiers.map(([s, c]) => h('div', { class: 'ar-tier' }, h('b', { text: t('ar_' + id + '_unit', { n: s }) }), h('span', { text: '€' + (c / 100).toFixed(2) }))),
      h('div', { class: 'ar-tier prize' }, h('b', { text: t('ar_' + id + '_unit', { n: A.prizeAt }) }), h('span', { text: '🎁 ' + itemName({ k: A.prize[0], id: A.prize[1] }) })));
    const start = h('button', { class: 'btn primary big', disabled: g.me.cents < A.fee ? true : null, onclick: () => { g.audio.click(); g.net.send({ t: 'arcade', a: 'start', g: id }); } }, t('ar_start', { c: (A.fee / 100).toFixed(2) }));
    this.body = h('div', { class: 'arcade' }, h('p', { class: 'ar-rules', text: t('ar_' + id + '_rules') }), tiers, h('p', { class: 'muted small', text: t('ar_prizeNote') }), start);
    g.ui.modal(b.sign, this.body, 'arcade-card', () => this.quit());
    const h2 = document.querySelector('.arcade-card h2'); if (h2) h2.classList.add('gothic');
  }
  quit() { if (this.game && !this.game.over) { this.game.over = true; this.g.net.send({ t: 'arcade', a: 'end', score: 0 }); } this.stop(); }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; if (this.game && this.game.cleanup) this.game.cleanup(); this.game = null; }
  start(id, seed) {
    if (!this.body) return;
    const dpr = Math.min(2, devicePixelRatio || 1), cv = makeCanvas(W * dpr, H * dpr);
    cv.className = 'ar-canvas'; const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    this.body.textContent = ''; this.body.append(cv);
    const G = this.game = { id, seed, t0: performance.now(), ctx, cv, score: 0, over: false };
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    if (id === 'tower') this.setupTower(G);
    if (id === 'icing') this.setupIcing(G);
    if (id === 'catch') this.setupCatch(G);
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); G.down && G.down(pos(e)); });
    cv.addEventListener('pointermove', (e) => { G.move && G.move(pos(e), e.buttons || e.pointerType === 'touch'); });
    cv.addEventListener('pointerup', (e) => { G.up && G.up(pos(e)); });
    const onKey = (e) => { if (G.key) G.key(e); };
    addEventListener('keydown', onKey); addEventListener('keyup', onKey);
    G.cleanup = () => { removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); };
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!this.game || this.game !== G) return;
      G.tick(dt, (now - G.t0) / 1000); G.draw(ctx, (now - G.t0) / 1000);
      if (!G.over) this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  finish(G) { if (G.over) return; G.over = true; this.g.net.send({ t: 'arcade', a: 'end', score: Math.round(G.score) }); }
  result(m) {
    const g = this.g; this.stop(); if (!this.body) return;
    const good = m.cents > 0;
    if (good) g.audio.chime(); else g.audio.pop();
    this.body.textContent = '';
    this.body.append(
      h('div', { class: 'ar-result' }, h('div', { class: 'ar-score', text: t('ar_' + m.g + '_unit', { n: m.score }) }),
        h('div', { class: 'ar-pay', text: good ? t('ar_win', { c: (m.cents / 100).toFixed(2) }) : t('ar_none') }),
        m.prize ? h('div', { class: 'ar-prize', text: t('ar_prize', { item: itemName(m.prize) }) }) : null),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', disabled: g.me.cents < D.ARCADE[m.g].fee ? true : null, onclick: () => { g.audio.click(); g.net.send({ t: 'arcade', a: 'start', g: m.g }); } }, t('ar_again', { c: (D.ARCADE[m.g].fee / 100).toFixed(2) })),
        h('button', { class: 'btn ghost', onclick: () => g.ui.closeModal() }, t('close'))));
    if (good) g.ui.toast(t('ar_win', { c: (m.cents / 100).toFixed(2) }) + (m.prize ? ' · 🎁 ' + itemName(m.prize) : ''), 'gift');
  }
  hud(ctx, txt, right) {
    ctx.fillStyle = 'rgba(38,40,66,0.82)'; rr(ctx, 10, 10, W - 20, 34, 17); ctx.fill();
    ctx.fillStyle = '#fbf3e6'; ctx.font = '800 15px Nunito, "Gowun Dodum", sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, 24, 27);
    ctx.textAlign = 'right'; ctx.fillText(right, W - 24, 27);
  }

  // ------------------------------------------------ Tassenturm: drop swinging Pfand mugs into a wobbly tower
  setupTower(G) {
    const A = D.ARCADE.tower, MW = 60, MH = 42, baseY = 470;
    G.stack = []; G.drop = null; G.camY = 0; G.msg = null; G.fall = null;
    const hook = (tt) => W / 2 + Math.sin(tt * (1.5 + G.stack.length * 0.13)) * (108 + Math.min(30, G.stack.length * 2));
    G.down = () => { if (G.over || G.drop || G.fall) return; const tt = (performance.now() - G.t0) / 1000; G.drop = { x: hook(tt), y: G.camY + 70, vy: 0, d: DESIGNS[G.stack.length % DESIGNS.length] }; this.g.audio.whoosh(); };
    G.key = (e) => { if (e.type === 'keydown' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); G.down(); } };
    G.tick = (dt, tt) => {
      if (G.over) return;
      if (tt * 1000 > A.dur || G.stack.length >= A.max) return this.finish(G);
      const topY = baseY - G.stack.length * MH, topX = G.stack.length ? G.stack[G.stack.length - 1].x : W / 2;
      if (G.drop) {
        G.drop.vy += 1900 * dt; G.drop.y += G.drop.vy * dt;
        if (G.drop.y >= topY - MH) {
          const dx = G.drop.x - topX;
          if (Math.abs(dx) > MW * 0.62) { G.fall = { ...G.drop, vx: dx > 0 ? 160 : -160, rot: 0, until: tt + 1.1 }; G.drop = null; this.g.audio.thud(); }
          else { const perfect = Math.abs(dx) < 5; G.stack.push({ x: perfect ? topX : G.drop.x, d: G.drop.d }); G.drop = null; G.score = G.stack.length; this.g.audio.clink(); if (perfect) { G.msg = { text: 'Perfekt!', until: tt + 0.8 }; this.g.audio.sparkle(); } }
        }
      }
      if (G.fall) { G.fall.vy += 1900 * dt; G.fall.y += G.fall.vy * dt; G.fall.x += G.fall.vx * dt; G.fall.rot += dt * 7; if (tt > G.fall.until) this.finish(G); }
      const want = Math.max(0, G.stack.length - 6) * MH; G.camY += (-want - G.camY) * Math.min(1, dt * 4);
    };
    G.draw = (ctx, tt) => {
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a2840'); gr.addColorStop(1, '#5a3e4e'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 24; i++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(tt * 2 + i); circ(ctx, (i * 53) % W, (i * 37 + tt * 20) % H, 1.4, '#fff8e0'); } ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(0, -G.camY);
      rr(ctx, W / 2 - 80, baseY, 160, 16, 6); ctx.fillStyle = '#8f6646'; ctx.fill(); ctx.fillStyle = '#6b4b34'; ctx.fillRect(W / 2 - 10, baseY + 16, 20, 200);
      const sway = Math.sin(tt * 2.2) * Math.min(6, G.stack.length * 0.35);
      G.stack.forEach((m, i) => { const y = baseY - i * MH - MH / 2, x = m.x + sway * (i / Math.max(1, G.stack.length)); ctx.save(); ctx.translate(x, y); ctx.scale(2.6, 2.6); drawMug(ctx, m.d, 0, null, tt); ctx.restore(); });
      if (G.drop) { ctx.save(); ctx.translate(G.drop.x, G.drop.y); ctx.scale(2.6, 2.6); drawMug(ctx, G.drop.d, 0, null, tt); ctx.restore(); }
      if (G.fall) { ctx.save(); ctx.translate(G.fall.x, G.fall.y); ctx.rotate(G.fall.rot); ctx.scale(2.6, 2.6); drawMug(ctx, G.fall.d, 0, null, tt); ctx.restore(); }
      ctx.restore();
      // the crane and the swinging mug waiting on its hook
      const hx = hook(tt);
      ctx.fillStyle = '#c9a24a'; ctx.fillRect(0, 54, W, 6); ctx.strokeStyle = '#888'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, 60); ctx.lineTo(hx, 78); ctx.stroke();
      if (!G.drop && !G.fall && !G.over) { ctx.save(); ctx.translate(hx, 100); ctx.scale(2.6, 2.6); drawMug(ctx, DESIGNS[G.stack.length % DESIGNS.length], 0, null, tt); ctx.restore(); }
      if (G.msg && tt < G.msg.until) { ctx.fillStyle = '#f2cf6a'; ctx.font = '800 26px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(G.msg.text, W / 2, 160); }
      this.hud(ctx, t('ar_tower_unit', { n: G.stack.length }), Math.max(0, Math.ceil(A.dur / 1000 - tt)) + 's');
      ctx.fillStyle = 'rgba(251,243,230,0.8)'; ctx.font = '600 13px Nunito, "Gowun Dodum", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t('ar_tower_tap'), W / 2, H - 14);
    };
  }

  // ------------------------------------------------ Zuckerguss: pipe icing along the dotted pattern on a giant cookie
  setupIcing(G) {
    const A = D.ARCADE.icing, cx = W / 2, cy = 270, kind = G.seed % 3, path = [];
    if (kind === 0) for (let i = 0; i <= 140; i++) { const a = i / 140 * Math.PI * 2, x = 16 * Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); path.push([cx + x * 6.6, cy + y * 6.6]); }
    else if (kind === 1) { const pts = []; for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 50 : 118; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } for (let k = 0; k < 10; k++) for (let i = 0; i < 14; i++) { const u = i / 14; path.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u]); } }
    else { const pts = [[cx, cy - 120], [cx + 60, cy - 40], [cx + 30, cy - 40], [cx + 90, cy + 40], [cx + 50, cy + 40], [cx + 110, cy + 110], [cx - 110, cy + 110], [cx - 50, cy + 40], [cx - 90, cy + 40], [cx - 30, cy - 40], [cx - 60, cy - 40], [cx, cy - 120]]; for (let k = 0; k < pts.length - 1; k++) { const L = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]), n = Math.max(2, Math.round(L / 8)); for (let i = 0; i < n; i++) { const u = i / n; path.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u]); } } }
    G.path = path; G.strokes = []; G.cur = null; G.covered = new Uint8Array(path.length); G.good = 0; G.total = 0;
    const doneBtn = { x: W - 110, y: H - 52, w: 96, h: 36 };
    const add = (p) => {
      G.cur.push([p.x, p.y]); G.total++;
      let near = false; for (let i = 0; i < path.length; i++) { const d = Math.hypot(path[i][0] - p.x, path[i][1] - p.y); if (d < 11) G.covered[i] = 1; if (d < 13) near = true; }
      if (near) G.good++;
      const cov = G.covered.reduce((a, b) => a + b, 0) / path.length, prec = G.total ? G.good / G.total : 0;
      G.score = Math.round(100 * cov * (0.35 + 0.65 * prec));
    };
    G.down = (p) => { if (G.over) return; if (p.x > doneBtn.x && p.y > doneBtn.y && p.x < doneBtn.x + doneBtn.w && p.y < doneBtn.y + doneBtn.h) return this.finish(G); G.cur = []; G.strokes.push(G.cur); add(p); };
    G.move = (p, pressed) => { if (G.over || !G.cur || !pressed) return; const l = G.cur[G.cur.length - 1]; if (Math.hypot(l[0] - p.x, l[1] - p.y) > 3) add(p); };
    G.up = () => { G.cur = null; };
    G.tick = (dt, tt) => { if (!G.over && tt * 1000 > A.dur) this.finish(G); };
    G.draw = (ctx, tt) => {
      ctx.fillStyle = '#f3e3c8'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(200,65,75,0.12)'; for (let x = 0; x < W; x += 30) for (let y = 0; y < H; y += 30) if (((x + y) / 30) % 2 === 0) ctx.fillRect(x, y, 30, 30);
      // the cookie
      ctx.save(); ctx.translate(cx, cy);
      if (kind === 0) { heartPath(ctx, 0, 22, 150); } else if (kind === 1) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 66 : 140; k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); } else { ctx.beginPath(); ctx.moveTo(0, -145); ctx.lineTo(128, 128); ctx.lineTo(-128, 128); ctx.closePath(); }
      const cg = ctx.createRadialGradient(-30, -40, 10, 0, 0, 170); cg.addColorStop(0, '#d49a5c'); cg.addColorStop(1, '#a8693a'); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
      // dotted guide
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; path.forEach(([x, y], i) => { if (i % 3 === 0) circ(ctx, x, y, G.covered[i] ? 1.2 : 2.2, G.covered[i] ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.85)'); });
      // icing strokes
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const s of G.strokes) { if (s.length < 1) continue; for (const [w, c] of [[9, '#e9e2d6'], [6.5, '#fffdf7']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); s.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1]); ctx.stroke(); } }
      this.hud(ctx, t('ar_icing_unit', { n: G.score }), Math.max(0, Math.ceil(A.dur / 1000 - tt)) + 's');
      rr(ctx, doneBtn.x, doneBtn.y, doneBtn.w, doneBtn.h, 18); ctx.fillStyle = '#a7454d'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 14px Nunito, "Gowun Dodum", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t('ar_done'), doneBtn.x + doneBtn.w / 2, doneBtn.y + doneBtn.h / 2);
      ctx.fillStyle = 'rgba(90,60,40,0.85)'; ctx.font = '600 13px Nunito, "Gowun Dodum", sans-serif'; ctx.textAlign = 'left'; ctx.fillText(t('ar_icing_tip'), 16, H - 34);
    };
  }

  // ------------------------------------------------ Mandel-Fang: catch the roasted almonds in a paper cone
  setupCatch(G) {
    const A = D.ARCADE.catch, pat = D.catchPattern(G.seed), coneY = 462;
    G.cone = W / 2; G.target = W / 2; G.got = new Set(); G.frozen = 0; G.pops = []; G.keys = new Set();
    G.down = (p) => { G.target = p.x; }; G.move = (p, pressed) => { if (pressed) G.target = p.x; };
    G.key = (e) => { const k = e.key.toLowerCase(); if (!['a', 'd', 'arrowleft', 'arrowright'].includes(k)) return; e.preventDefault(); if (e.type === 'keydown') G.keys.add(k); else G.keys.delete(k); };
    G.tick = (dt, tt) => {
      if (G.over) return;
      const ms = tt * 1000; if (ms > A.dur) return this.finish(G);
      if (G.keys.has('a') || G.keys.has('arrowleft')) G.target = G.cone - 60; if (G.keys.has('d') || G.keys.has('arrowright')) G.target = G.cone + 60;
      if (tt > G.frozen) { const d = Math.max(-1, Math.min(1, (G.target - G.cone) / 40)); G.cone = Math.max(28, Math.min(W - 28, G.cone + d * 520 * dt)); }
      for (const o of pat) {
        if (G.got.has(o.id) || ms < o.t0) continue;
        const y = -20 + (ms - o.t0) / 1000 * o.v; if (y > H + 20) { G.got.add(o.id); continue; }
        if (y > coneY - 26 && y < coneY + 6 && Math.abs(o.x - G.cone) < 30) {
          G.got.add(o.id); const pts = D.CATCH_PTS[o.kind]; G.score = Math.max(0, G.score + pts);
          if (o.kind === 'snow') { G.frozen = tt + 1; this.g.audio.poof(); } else if (pts < 0) this.g.audio.thud(); else this.g.audio.bell(0.06, o.kind === 'gold' ? 1568 : 1046);
          G.pops.push({ x: o.x, y: coneY - 30, txt: o.kind === 'snow' ? '❄' : (pts > 0 ? '+' : '') + pts, until: tt + 0.7 });
        }
      }
    };
    G.draw = (ctx, tt) => {
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1e2340'); gr.addColorStop(1, '#4a3c4e'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 30; i++) circ(ctx, (i * 71) % W, ((i * 43) + tt * 30 * (1 + i % 3)) % H, 1.3, 'rgba(255,255,255,0.7)');
      const ms = tt * 1000;
      for (const o of pat) {
        if (G.got.has(o.id) || ms < o.t0) continue; const y = -20 + (ms - o.t0) / 1000 * o.v; if (y > H + 20) continue;
        if (o.kind === 'almond') { ell(ctx, o.x, y, 7, 5, '#a8693a'); ctx.strokeStyle = '#6b3a22'; ctx.lineWidth = 1; ctx.stroke(); ell(ctx, o.x - 2, y - 1.5, 2.5, 1.2, 'rgba(255,230,190,0.5)'); }
        else if (o.kind === 'gold') { ctx.globalAlpha = 0.4; circ(ctx, o.x, y, 14, '#ffe9a0'); ctx.globalAlpha = 1; ell(ctx, o.x, y, 8, 6, '#f2cf6a'); ctx.strokeStyle = '#a8792a'; ctx.lineWidth = 1.2; ctx.stroke(); }
        else if (o.kind === 'coal') { ctx.fillStyle = '#26262c'; ctx.beginPath(); ctx.moveTo(o.x - 9, y); ctx.lineTo(o.x - 4, y - 8); ctx.lineTo(o.x + 7, y - 6); ctx.lineTo(o.x + 9, y + 4); ctx.lineTo(o.x - 3, y + 8); ctx.closePath(); ctx.fill(); }
        else { circ(ctx, o.x, y, 9, '#f6f8fc'); ctx.strokeStyle = '#b8c4d6'; ctx.lineWidth = 1; ctx.stroke(); }
      }
      // the paper cone
      const fz = tt < G.frozen;
      ctx.save(); ctx.translate(G.cone, coneY);
      ctx.fillStyle = fz ? '#cfe3f5' : '#f6efe2'; ctx.beginPath(); ctx.moveTo(-30, -24); ctx.lineTo(30, -24); ctx.lineTo(0, 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7a5032'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.strokeStyle = '#c8414b'; ctx.lineWidth = 2; for (const x of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(x, -24); ctx.lineTo(x * 0.3, 30); ctx.stroke(); }
      const n = Math.min(10, Math.floor(G.score / 4)); for (let i = 0; i < n; i++) ell(ctx, -18 + (i % 5) * 9, -26 - Math.floor(i / 5) * 5, 5, 3.6, '#a8693a');
      ctx.restore();
      for (const p of G.pops) if (tt < p.until) { ctx.globalAlpha = p.until - tt; ctx.fillStyle = p.txt.startsWith('-') ? '#ff8f8f' : '#ffe08a'; ctx.font = '800 18px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.txt, p.x, p.y - (0.7 - (p.until - tt)) * 40); ctx.globalAlpha = 1; }
      this.hud(ctx, t('ar_catch_unit', { n: G.score }), Math.max(0, Math.ceil(A.dur / 1000 - tt)) + 's');
      ctx.fillStyle = 'rgba(251,243,230,0.8)'; ctx.font = '600 12px Nunito, "Gowun Dodum", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t('ar_catch_tip'), W / 2, H - 10);
    };
  }
}

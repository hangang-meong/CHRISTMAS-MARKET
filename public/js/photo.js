// DOMNACHT — photo mode: poses, overlays, frames, synced group countdown, real PNG export.
import { t, LANG } from './i18n.js';
import { rr, circ, starPath, heartPath, drawBrooch, makeCanvas } from './art.js';

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
const POSES = ['wave', 'smile', 'peace', 'mugup', 'heart', 'sitpose', 'hugpose'];

export class Photo {
  constructor(g, ui) { this.g = g; this.ui = ui; this.panel = null; this.preview = null; }
  hasAngelFrame() { return this.g.me && this.g.me.inv.some((i) => i.k === 'frame' && i.id === 'angel'); }
  toggle() {
    const g = this.g, P = g.photo;
    if (g.mode !== 'game') return;
    P.on = !P.on;
    document.body.classList.toggle('photo-mode', P.on);
    if (!P.on) { P.pose = null; if (this.panel) this.panel.remove(); this.panel = null; return; }
    this.ui.closeModal();
    if (P.frame === 'angel' && !this.hasAngelFrame()) P.frame = 'wood';
    this.build();
  }
  build() {
    const g = this.g, P = g.photo;
    if (this.panel) this.panel.remove();
    const poseRow = h('div', { class: 'ph-row' }, ...POSES.map((p) => h('button', { class: 'chip' + (P.pose === p ? ' on' : ''), onclick: () => { P.pose = P.pose === p ? null : p; if (P.pose) g.net.send({ t: 'emote', k: p }); this.build(); } }, t('pose_' + p))));
    const ov = h('div', { class: 'ph-row' }, ...['names', 'date', 'logo'].map((k) => h('button', { class: 'chip' + (P.overlays[k] ? ' on' : ''), onclick: () => { P.overlays[k] = !P.overlays[k]; this.build(); } }, t(k))));
    const frames = ['none', 'wood', 'snow', ...(this.hasAngelFrame() ? ['angel'] : [])];
    const fr = h('div', { class: 'ph-row' }, ...frames.map((f) => h('button', { class: 'chip' + (P.frame === f ? ' on' : '') + (f === 'angel' ? ' gold' : ''), onclick: () => { P.frame = f; this.build(); } }, t('frame_' + f))));
    this.panel = h('div', { class: 'photo-panel' },
      h('div', { class: 'ph-title gothic', text: t('photoMode') }),
      h('div', { class: 'ph-lab', text: t('pose') }), poseRow, h('div', { class: 'ph-lab', text: t('overlays') }), ov, h('div', { class: 'ph-lab', text: t('frame') }), fr,
      h('div', { class: 'ph-actions' }, h('button', { class: 'btn ghost', onclick: () => this.toggle() }, t('exitPhoto')), h('button', { class: 'btn', onclick: () => g.net.send({ t: 'photo', group: true }) }, t('groupPhoto')), h('button', { class: 'btn primary', onclick: () => this.countdown(Date.now() + 0) }, t('takePhoto'))));
    document.body.append(this.panel);
  }
  groupCountdown(m) {
    const g = this.g;
    if (g.mode !== 'game') return;
    if (m.by !== g.myId) this.ui.toast(t('photoCount', { n: m.name }), 'angel');
    if (!g.photo.on) this.toggle();
    this.countdown(m.at - g.net.timeOffset);
  }
  countdown(atLocal) {
    const g = this.g; if (this.cdEl) this.cdEl.remove();
    const el = h('div', { class: 'countdown' }); document.body.append(el); this.cdEl = el;
    let last = null, posed = false;
    const tick = () => {
      const left = atLocal - Date.now();
      if (left <= 700 && !posed) { posed = true; if (g.photo.pose) g.net.send({ t: 'emote', k: g.photo.pose }); }
      if (left <= 0) { el.remove(); this.cdEl = null; this.snap(); return; }
      const s = Math.ceil(left / 1000); if (s !== last) { last = s; el.textContent = s; el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); g.audio.bell(0.06, 1046); }
      requestAnimationFrame(tick);
    };
    if (atLocal - Date.now() < 200) { el.remove(); this.cdEl = null; this.snap(); } else tick();
  }
  snap() {
    const g = this.g, W = 1600, H = 1000;
    const c = makeCanvas(W, H), ctx = c.getContext('2d');
    // frame the group: everyone within 420px of me, plus the cathedral above
    const me = g.players.get(g.myId); const near = [...g.players.values()].filter((p) => !p.away && Math.hypot(p.x - me.x, p.y - me.y) < 420);
    const cx = near.reduce((a, p) => a + p.x, 0) / near.length, cy = near.reduce((a, p) => a + p.y, 0) / near.length;
    const spanX = Math.max(...near.map((p) => p.x)) - Math.min(...near.map((p) => p.x));
    const z = Math.min(1.85, Math.max(1.2, W / (spanX + 760)));
    const cam = { x: cx, y: cy - (H / 2 / z) * 0.5, z };
    g.drawWorld(ctx, W, H, cam, {});
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const P = g.photo;
    if (P.overlays.names) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const p of near) {
        const sx = (p.x - cam.x) * z + W / 2, sy = (p.y - (p.sit >= 0 ? 66 : 76) - cam.y) * z + H / 2;
        ctx.font = '700 26px Nunito, "Gowun Dodum", sans-serif'; const w = ctx.measureText(p.name).width + 28;
        rr(ctx, sx - w / 2, sy - 18, w, 36, 18); ctx.fillStyle = 'rgba(251,243,230,0.92)'; ctx.fill(); ctx.fillStyle = '#2a2230'; ctx.fillText(p.name, sx, sy + 1);
      }
    }
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.7); vg.addColorStop(0, 'rgba(10,14,30,0)'); vg.addColorStop(1, 'rgba(10,14,30,0.4)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    drawFrame(ctx, W, H, P.frame);
    const inset = P.frame === 'none' ? 30 : 74;
    if (P.overlays.logo) { ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = '700 64px "Grenze Gotisch", Georgia, serif'; ctx.fillStyle = 'rgba(251,243,230,0.95)'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12; ctx.fillText('DOMNACHT', inset + 10, H - inset - 34); ctx.font = 'italic 24px Georgia, serif'; ctx.fillText('Ein Winterabend mit Freunden', inset + 14, H - inset - 4); ctx.shadowBlur = 0; }
    if (P.overlays.date) { const d = new Date(); const s = d.toLocaleDateString(LANG === 'ko' ? 'ko-KR' : 'de-DE', { year: 'numeric', month: 'long', day: 'numeric' }); ctx.textAlign = 'right'; ctx.font = '600 26px Nunito, "Gowun Dodum", sans-serif'; ctx.fillStyle = 'rgba(251,243,230,0.92)'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.fillText('Köln · ' + s, W - inset - 10, H - inset - 8); ctx.shadowBlur = 0; }
    g.audio.shutter();
    const flash = h('div', { class: 'flash' }); document.body.append(flash); setTimeout(() => flash.remove(), 600);
    g.net.send({ t: 'photo', npc: g.npcPhotoTarget() });
    this.showPreview(c);
  }
  showPreview(c) {
    this.closePreview();
    const img = h('img', { class: 'ph-img', alt: 'DOMNACHT', src: c.toDataURL('image/png') });
    const save = h('button', { class: 'btn primary' }, t('savePng'));
    save.addEventListener('click', () => {
      c.toBlob((b) => {
        const url = URL.createObjectURL(b), a = document.createElement('a'), d = new Date(), pad = (n) => String(n).padStart(2, '0');
        a.href = url; a.download = `domnacht-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.png`;
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      }, 'image/png');
    });
    this.preview = h('div', { class: 'modal' }, h('div', { class: 'modal-card wide ph-card' }, img, h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => this.closePreview() }, t('retake')), save)));
    this.preview.addEventListener('pointerdown', (e) => { if (e.target === this.preview) this.closePreview(); });
    document.body.append(this.preview);
  }
  closePreview() { if (this.preview) { this.preview.remove(); this.preview = null; } }
}
function drawFrame(ctx, W, H, f) {
  if (f === 'none') return;
  const b = 56;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(b, b, W - b * 2, H - b * 2); ctx.closePath();
  if (f === 'wood') {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#9c714c'); g.addColorStop(0.5, '#7a5236'); g.addColorStop(1, '#6b4b34');
    ctx.fillStyle = g; ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(40,22,12,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { ctx.beginPath(); const y = (i * 37) % H; ctx.moveTo(0, y); ctx.lineTo(b, y + 4); ctx.moveTo(W - b, y + 8); ctx.lineTo(W, y + 12); ctx.stroke(); }
    ctx.strokeStyle = '#EAC985'; ctx.lineWidth = 3; ctx.strokeRect(b - 6, b - 6, W - b * 2 + 12, H - b * 2 + 12);
    // garland on top
    for (let x = 0; x < W; x += 14) circ(ctx, x, 30 + Math.sin(x / 40) * 8, 14, x % 28 ? '#3e6a51' : '#2d4f3d');
    for (let x = 60; x < W; x += 120) circ(ctx, x, 40 + Math.sin(x / 40) * 8, 7, x % 240 < 120 ? '#c8414b' : '#EAC985');
    for (const [x, y] of [[b, b], [W - b, b]]) { ctx.fillStyle = '#b8323d'; ctx.beginPath(); ctx.ellipse(x - 18, y - 6, 20, 11, 0.4, 0, 7); ctx.ellipse(x + 18, y - 6, 20, 11, -0.4, 0, 7); ctx.fill(); circ(ctx, x, y - 4, 9, '#9a2a33'); }
  } else if (f === 'snow') {
    ctx.fillStyle = '#eef3fb'; ctx.fill('evenodd');
    ctx.strokeStyle = '#9fb3cf'; ctx.lineWidth = 2;
    for (let i = 0; i < 46; i++) { const side = i % 4, k = (i * 0.137) % 1; const x = side === 0 ? k * W : side === 1 ? W - 28 : side === 2 ? k * W : 28, y = side === 0 ? 28 : side === 2 ? H - 28 : k * H; for (let a = 0; a < 3; a++) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a * 1.05) * 12, y + Math.sin(a * 1.05) * 12); ctx.lineTo(x - Math.cos(a * 1.05) * 12, y - Math.sin(a * 1.05) * 12); ctx.stroke(); } }
    ctx.strokeStyle = '#26384E'; ctx.lineWidth = 2; ctx.strokeRect(b - 4, b - 4, W - b * 2 + 8, H - b * 2 + 8);
  } else if (f === 'angel') {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f6dc94'); g.addColorStop(0.5, '#d9ab4f'); g.addColorStop(1, '#b8852c');
    ctx.fillStyle = g; ctx.fill('evenodd');
    ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 3; ctx.strokeRect(b - 8, b - 8, W - b * 2 + 16, H - b * 2 + 16);
    for (let i = 0; i < 28; i++) { const side = i % 4, k = ((i * 0.173) % 0.9) + 0.05; const x = side % 2 === 0 ? k * W : side === 1 ? W - 28 : 28, y = side === 0 ? 28 : side === 2 ? H - 28 : k * H; starPath(ctx, x, y, 12, 5); ctx.fillStyle = '#fffaf0'; ctx.fill(); }
    // feathers & wings at bottom centre
    ctx.save(); ctx.translate(W / 2, H - 30);
    for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.ellipse(40 + j * 26, -12 - j * 6, 34, 11, -0.35 - j * 0.12, 0, 7); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.strokeStyle = 'rgba(190,150,80,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.restore(); }
    starPath(ctx, 0, -16, 26, 11); ctx.fillStyle = '#fff3c4'; ctx.fill(); ctx.strokeStyle = '#b8852c'; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

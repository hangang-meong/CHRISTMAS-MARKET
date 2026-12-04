// DOMNACHT — storybook DOM interface: title, HUD, shops, inventory, social, angel, carousel.
import * as D from '../shared/data.js';
import { t, LANG, setLang, ITEMS, MUG_INFO, PFAND_NOTE, PHRASES, tr, itemName, itemSub, itemDesc } from './i18n.js';
import { drawChar, drawIcon, drawVendor, drawAngel, drawMug, drawHorse, makeCanvas, rr, circ, ell, starPath, heartPath, glowSprite, archPath, HAIRS, HATS, FACES, COATS, SCARVES, HAIR_COLORS, SKINS, VENDORS, P, drawSnowmanBuild } from './art.js';
import { MiniGames } from './minigames.js';
import { Photo } from './photo.js';

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
const euro = (c) => '€' + (c / 100).toFixed(2).replace('.', LANG === 'ko' ? '.' : '.');
export function iconCanvas(v, px = 40, t0 = 1) {
  const dpr = Math.min(2, devicePixelRatio || 1), c = makeCanvas(px * dpr, px * dpr); c.style.width = px + 'px'; c.style.height = px + 'px';
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr); drawIcon(ctx, v, px / 2, px / 2 + 1, px * 0.86, t0); return c;
}
function charCanvas(look, w, h, s, opts = {}) {
  const dpr = Math.min(2, devicePixelRatio || 1), c = makeCanvas(w * dpr, h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px';
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
  drawChar(ctx, look, { x: w / 2, y: h - 8, s, t: 1, dir: 0, ...opts }); return c;
}
const CATS = [['food', (i) => i.k === 'food' || i.k === 'drink' || i.k === 'glass'], ['mugs', (i) => i.k === 'mug'], ['souv', (i) => i.k === 'souv' || i.k === 'charm'], ['acc', (i) => i.k === 'acc' || i.k === 'wear'], ['post', (i) => i.k === 'postcard' || i.k === 'voucher'], ['frame', (i) => i.k === 'frame'], ['pet', (i) => i.k === 'pet']];
const CAT_ICON = { food: { k: 'food', id: 'bratwurst', n: 4, max: 4 }, mugs: { k: 'mug', design: 'dom' }, souv: { k: 'souv', id: 'nussknacker' }, acc: { k: 'acc', id: 'brooch' }, post: { k: 'postcard' }, frame: { k: 'frame' }, pet: { k: 'pet' } };

export class UI {
  constructor(g) {
    this.g = g; this.root = document.getElementById('ui'); this.modalEl = null; this.shopStall = null;
    this.toastsEl = h('div', { class: 'toasts' }); document.body.append(this.toastsEl);
    this.mg = new MiniGames(g, this); this.photo = new Photo(g, this);
    this.isTouch = matchMedia('(pointer: coarse)').matches; g.isTouch = this.isTouch;
    document.documentElement.lang = LANG;
  }
  clear() { this.root.textContent = ''; }
  // ---------------------------------------------------------------- loading / title
  loading(p) {
    if (!this.loadEl) {
      this.loadEl = h('div', { class: 'loading' }, h('div', { class: 'logo big' }, 'DOMNACHT'), h('div', { class: 'load-sub', text: t('loading') }), h('div', { class: 'bar' }, h('i')));
      document.body.append(this.loadEl);
    }
    this.loadEl.querySelector('.bar i').style.width = Math.round(p * 100) + '%';
    if (p >= 1) { setTimeout(() => { this.loadEl.classList.add('gone'); setTimeout(() => this.loadEl.remove(), 900); }, 250); }
  }
  pendingCode() {
    const q = new URLSearchParams(location.search), m = location.pathname.match(/\/r\/([A-Za-z0-9]{6})/), hs = location.hash.replace('#', '');
    const c = (q.get('room') || (m && m[1]) || (/^[A-Za-z0-9]{6}$/.test(hs) ? hs : '') || '').toUpperCase();
    return /^[A-Z0-9]{6}$/.test(c) ? c : null;
  }
  title() {
    this.clear(); this.closeModal(); document.body.classList.remove('in-game');
    const code = this.pendingCode();
    const btn = (label, fn, cls = '') => h('button', { class: 'btn ' + cls, onclick: () => { this.g.audio.init(); this.g.audio.click(); fn(); } }, label);
    const needName = (fn) => () => { if (!this.g.profile.name) this.customize(fn); else fn(); };
    const menu = h('div', { class: 'title-menu' },
      code ? btn(t('join') + ' · ' + code, needName(() => this.g.joinRoom(code)), 'primary') : null,
      btn(t('create'), needName(() => this.g.createRoom()), code ? '' : 'primary'),
      btn(t('join'), needName(() => this.joinDialog())),
      btn(t('customize'), () => this.customize()),
      h('div', { class: 'row2' }, btn(t('settings'), () => this.settings(), 'ghost'), btn(t('howto'), () => this.howto(), 'ghost')));
    this.root.append(h('div', { class: 'title' },
      h('div', { class: 'title-card' }, h('div', { class: 'logo big' }, 'DOMNACHT'), h('div', { class: 'tagline' }, 'Ein Winterabend mit Freunden.'), h('div', { class: 'tagline-sub', text: t('tagline') }), menu),
      h('div', { class: 'title-foot', text: 'Köln · Roncalliplatz · ' + new Date().getFullYear() })));
  }
  joinDialog() {
    const inp = h('input', { class: 'code-input', maxlength: 6, placeholder: 'ABC123', autocomplete: 'off', 'aria-label': t('enterCode') });
    inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
    const go = () => { if (inp.value.length === 6) { this.closeModal(); this.g.joinRoom(inp.value); } };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    this.modal(t('join'), h('div', { class: 'col' }, h('p', { class: 'muted', text: t('enterCode') }), inp, h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => this.closeModal() }, t('cancel')), h('button', { class: 'btn primary', onclick: go }, t('go')))), 'narrow');
    setTimeout(() => inp.focus(), 50);
  }
  customize(after) {
    const g = this.g, L = { ...g.profile.look };
    let name = g.profile.name || '';
    const dpr = Math.min(2, devicePixelRatio || 1), pv = makeCanvas(220 * dpr, 250 * dpr); pv.style.width = '220px'; pv.style.height = '250px';
    let dir = 0, alive = true;
    const draw = () => {
      if (!alive) return;
      const c = pv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, 220, 250);
      const gr = c.createRadialGradient(110, 150, 10, 110, 150, 120); gr.addColorStop(0, '#3a4d68'); gr.addColorStop(1, '#26384E'); c.fillStyle = gr; rr(c, 0, 0, 220, 250, 18); c.fill();
      for (let i = 0; i < 26; i++) circ(c, (i * 53) % 220, ((i * 97 + performance.now() / 30) % 260) - 5, 1.4, 'rgba(255,255,255,0.7)');
      ell(c, 110, 222, 70, 14, 'rgba(240,243,250,0.85)');
      drawChar(c, L, { x: 110, y: 220, s: 3, t: performance.now() / 1000, dir, anim: 'idle' });
      requestAnimationFrame(draw);
    };
    draw();
    const opt = (key, n, swatch) => {
      const lab = h('span', { class: 'opt-val' });
      const upd = () => { lab.textContent = swatch ? '' : (L[key] + 1) + ' / ' + n; if (swatch) lab.style.background = swatch[L[key]]; };
      const row = h('div', { class: 'opt-row' }, h('span', { class: 'opt-name', text: t(key) }),
        h('button', { class: 'arrow', 'aria-label': '−', onclick: () => { L[key] = (L[key] + n - 1) % n; upd(); g.audio.click(); } }, '‹'), lab,
        h('button', { class: 'arrow', 'aria-label': '+', onclick: () => { L[key] = (L[key] + 1) % n; upd(); g.audio.click(); } }, '›'));
      if (swatch) lab.classList.add('swatch');
      upd(); return row;
    };
    const nameIn = h('input', { class: 'text', maxlength: 16, value: name, placeholder: 'Lena, Minho…', 'aria-label': t('nickname') });
    const done = () => {
      const nm = nameIn.value.trim().slice(0, 16) || 'Gast' + Math.floor(Math.random() * 90 + 10);
      g.profile = { name: nm, look: { ...L } }; g.saveProfile();
      if (g.mode === 'game') g.net.send({ t: 'profile', name: nm, look: L });
      else if (g._authOk) g.net.send({ t: 'profile', name: nm, look: L });
      alive = false; this.closeModal(); if (after) after();
    };
    const body = h('div', { class: 'custom' },
      h('div', { class: 'custom-pv' }, pv, h('div', { class: 'row center' }, h('button', { class: 'arrow', onclick: () => (dir = [1, 3, 2, 0][[0, 1, 3, 2].indexOf(dir)]) }, '⟲'), h('button', { class: 'arrow', onclick: () => (dir = [2, 0, 3, 1][[0, 1, 2, 3].indexOf(dir)]) }, '⟳'))),
      h('div', { class: 'custom-opts' },
        h('label', { class: 'opt-row' }, h('span', { class: 'opt-name', text: t('nickname') }), nameIn),
        opt('hair', 6), opt('hairColor', 8, HAIR_COLORS), opt('skin', 6, SKINS), opt('face', 5), opt('coat', 6, COATS.map((c) => c.c)), opt('scarf', 8, SCARVES.map((s) => `linear-gradient(90deg, ${s.a} 50%, ${s.b} 50%)`)), opt('hat', 7),
        h('button', { class: 'btn primary wide', onclick: done }, t('done'))));
    this.modal(t('customize'), body, 'wide', () => { alive = false; });
  }
  settings() {
    const g = this.g, a = g.audio;
    const slider = (k) => { const s = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: a.vol[k], 'aria-label': t(k) }); s.addEventListener('input', () => a.setVol(k, +s.value)); return h('label', { class: 'set-row' }, h('span', { text: t(k) }), s); };
    const toggle = (k) => { const c = h('input', { type: 'checkbox' }); c.checked = !!g.settings[k]; c.addEventListener('change', () => { g.settings[k] = c.checked; g.saveSettings(); }); return h('label', { class: 'set-row' }, h('span', { text: t(k === 'reduced' ? 'reducedMotion' : k === 'names' ? 'showNames' : 'minimap') }), c); };
    const lang = h('div', { class: 'seg' }, ...['ko', 'en'].map((l) => h('button', { class: 'seg-b' + (LANG === l ? ' on' : ''), onclick: () => { setLang(l); this.closeModal(); if (g.mode === 'game') this.buildHUD(); else this.title(); this.settings(); } }, l === 'ko' ? '한국어' : 'English')));
    this.modal(t('settings'), h('div', { class: 'col' }, h('div', { class: 'set-row' }, h('span', { text: t('language') }), lang), slider('music'), slider('sfx'), slider('ambient'), toggle('reduced'), toggle('names'), toggle('minimap'),
      g.mode === 'game' ? h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => { this.closeModal(); this.customize(); } }, t('customize')), h('button', { class: 'btn ghost', onclick: () => { this.closeModal(); this.howto(); } }, t('howto'))) : null), 'narrow');
  }
  howto() { this.modal(t('howto'), h('div', { class: 'howto', html: t('howtoBody') }), 'narrow'); }
  banner(text, ms) {
    if (this.bannerEl) this.bannerEl.remove();
    this.bannerEl = h('div', { class: 'banner', text, onclick: () => this.bannerEl && this.bannerEl.remove() }); document.body.append(this.bannerEl);
    if (ms) setTimeout(() => this.bannerEl && this.bannerEl.remove(), ms);
  }
  reconnecting(on) {
    if (on && !this.recEl) { this.recEl = h('div', { class: 'reconnect' }, h('span', { class: 'spin' }), t('reconnecting')); document.body.append(this.recEl); }
    if (!on && this.recEl) { this.recEl.remove(); this.recEl = null; }
  }
  toast(text, kind = '') {
    const el = h('div', { class: 'toast ' + kind, text }); this.toastsEl.append(el);
    setTimeout(() => el.classList.add('out'), 3600); setTimeout(() => el.remove(), 4200);
    while (this.toastsEl.children.length > 4) this.toastsEl.firstChild.remove();
  }
  // ---------------------------------------------------------------- HUD
  enterGame(chat, first) {
    document.body.classList.add('in-game');
    this.buildHUD();
    for (const c of chat || []) { if (c.sys) this.chatSys(t(c.sys === 'join' ? 'joined' : 'left', { n: c.name })); else this.chatLine(c.name, c.text, c.id === this.g.myId); }
    if (first) { this.toast('Herzlich willkommen! · ' + tr(PHRASES[0]), 'angel'); if (this.g.players.size <= 1) setTimeout(() => this.playersPanel(), 900); }
  }
  buildHUD() {
    const g = this.g; this.clear();
    this.balEl = h('span', { class: 'bal' });
    this.cntEl = h('span');
    const ib = (label, icon, fn, cls = '') => h('button', { class: 'hud-btn ' + cls, title: label, 'aria-label': label, onclick: () => { g.audio.click(); fn(); } }, icon, h('span', { class: 'lbl', text: label }));
    this.clockEl = h('button', { class: 'clock-pill', onclick: () => { g.audio.click(); this.schedule(); }, title: t('schedule') }, svgIcon('clock'), h('b', { class: 'clock-t' }), h('span', { class: 'clock-ev' }));
    const top = h('div', { class: 'hud-top' },
      h('div', { class: 'brand' }, h('div', { class: 'logo' }, 'DOMNACHT'), h('div', { class: 'brand-sub', text: 'Köln, Deutschland' })),
      h('div', { class: 'hud-right' },
        h('button', { class: 'pill', onclick: () => this.toggleInventory(), title: t('balance') }, iconCanvas({ k: 'souv', id: 'herzanhaenger' }, 20), this.balEl),
        h('button', { class: 'pill', onclick: () => this.playersPanel(), title: t('players') }, svgIcon('people'), this.cntEl),
        ib(t('inventory'), svgIcon('bag'), () => this.toggleInventory()), ib(t('settings'), svgIcon('gear'), () => this.settings())));
    // chat
    this.chatLog = h('div', { class: 'chat-log', 'aria-live': 'polite' });
    this.chatIn = h('input', { class: 'chat-in', maxlength: 140, placeholder: t('chatPh'), 'aria-label': t('chat') });
    this.chatIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const v = this.chatIn.value.trim(); if (v) g.net.send({ t: 'chat', text: v }); this.chatIn.value = ''; this.chatIn.blur(); } else if (e.key === 'Escape') this.chatIn.blur(); e.stopPropagation(); });
    this.chatEl = h('div', { class: 'chat' + (this.isTouch || innerWidth < 700 ? ' collapsed' : '') },
      h('button', { class: 'chat-head', onclick: () => this.chatEl.classList.toggle('collapsed') }, svgIcon('chat'), h('span', { text: t('chat') })),
      this.chatLog, h('div', { class: 'chat-row' }, this.chatIn, h('button', { class: 'btn small', onclick: () => { const v = this.chatIn.value.trim(); if (v) g.net.send({ t: 'chat', text: v }); this.chatIn.value = ''; } }, t('send'))));
    // bottom actions
    this.actBtn = h('button', { class: 'act-btn', onclick: () => g.interact() }, h('span', { class: 'act-key', text: 'E' }), h('span', { class: 'act-lbl' }));
    this.emoteMenu = h('div', { class: 'emote-menu hidden' }, ...['wave', 'happy', 'heart', 'peace', 'laugh', 'smile'].map((k, i) => h('button', { class: 'emo', onclick: () => { g.emote(k); this.emoteMenu.classList.add('hidden'); } }, emoteGlyph(k), h('span', { text: (i < 5 ? i + 1 + ' · ' : '') + t('emo_' + k) }))));
    this.handsBtn = h('button', { class: 'btn small red hidden', onclick: () => g.net.send({ t: 'unhand' }) }, t('letGo'));
    this.treeBtn = h('button', { class: 'eat-btn tree-btn hidden', onclick: () => { g.audio.init(); g.shakeTree(); } }, h('span', { class: 'eat-ico', text: '🎄' }), h('span', { class: 'eat-txt' }, h('b', { class: 'tree-lbl' }), h('small', { class: 'tree-sub' })), this.isTouch ? null : h('span', { class: 'eat-key', text: 'R' }));
    this.kbChip = h('div', { class: 'kb-chip hidden' }, h('span', { class: 'kb-txt' }), h('button', { class: 'btn small kb-call', onclick: () => { g.audio.click(); g.net.send({ t: 'koebes' }); } }, 'Ein Kölsch, bitte!'));
    this.coasterBtn = h('button', { class: 'coaster-btn hidden', onclick: () => { g.audio.init(); g.audio.click(); this.toggleCoaster(); } }, h('span', { class: 'cst-ico' }), h('span', { class: 'cst-lbl' }));
    this.eatBtn = h('button', { class: 'eat-btn hidden', onclick: () => { g.audio.init(); this.eatNow(); } }, h('span', { class: 'eat-ico' }), h('span', { class: 'eat-txt' }, h('b', { class: 'eat-lbl' }), h('small', { class: 'eat-sub' })), this.isTouch ? null : h('span', { class: 'eat-key', text: 'Q' }));
    const bottom = h('div', { class: 'hud-bottom' },
      this.barCenter = h('div', { class: 'bar-center' }, this.handsBtn, ...(this.isTouch ? [] : [this.treeBtn, this.eatBtn, this.coasterBtn]),
        h('div', { class: 'emote-wrap' }, this.emoteMenu, ib(t('emote'), svgIcon('smile'), () => this.emoteMenu.classList.toggle('hidden'))),
        ib(t('snowball'), svgIcon('snow'), () => g.throwSnow(0, 0, true)),
        ib(t('photo'), svgIcon('camera'), () => this.togglePhoto()), this.actBtn));
    this.kbAskEl = h('div', { class: 'kb-ask hidden', role: 'dialog' }, h('div', { class: 'kb-ask-q' }, h('b', { text: '„Noch eins?“' }), h('span', { class: 'kb-ask-tr' })),
      h('div', { class: 'row' }, h('button', { class: 'btn primary kb-yes', onclick: () => { g.audio.click(); g.net.send({ t: 'koebesAnswer', yes: true }); this.koebesAsk(null); } }), h('button', { class: 'btn ghost kb-no', onclick: () => { g.audio.click(); g.net.send({ t: 'koebesAnswer', yes: false }); this.koebesAsk(null); } })));
    // on phones the context buttons stack on the right, clear of the joystick
    this.touchStack = this.isTouch ? h('div', { class: 'touch-stack' }, this.treeBtn, this.eatBtn, this.coasterBtn) : null;
    this.hud = h('div', { class: 'hud' }, top, this.clockEl, this.kbChip, this.kbAskEl, this.chatEl, this.touchStack, bottom);
    this.root.append(this.hud);
    if (this.g.extras) this.g.extras.makeButtons(this);
    if (this.isTouch) this.root.append(this.joystick());
    this.refreshMe(); this.refreshPlayers(); this.refreshCtx();
  }
  joystick() {
    const base = h('div', { class: 'joy' }), knob = h('div', { class: 'joy-knob' }); base.append(knob);
    let id = null, cx = 0, cy = 0;
    const move = (e) => { const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), m = Math.min(d, 46); const nx = d ? dx / d : 0, ny = d ? dy / d : 0; knob.style.transform = `translate(${nx * m}px, ${ny * m}px)`; this.g.joy.x = nx * Math.min(1, d / 46); this.g.joy.y = ny * Math.min(1, d / 46); };
    base.addEventListener('pointerdown', (e) => { e.preventDefault(); this.g.audio.init(); id = e.pointerId; base.setPointerCapture(id); const r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); });
    base.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; this.g.joy.x = 0; this.g.joy.y = 0; };
    base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
    return base;
  }
  edible() {
    const me = this.g.me; if (!me) return null;
    const ok = (i) => i && (i.k === 'food' || i.k === 'drink') && i.n > 0 && me.equip.neck !== i.uid;
    const held = me.inv.find((i) => i.uid === me.equip.held);
    return ok(held) ? held : me.inv.find(ok) || null;
  }
  stange() { const me = this.g.me; if (!me) return null; const held = me.inv.find((i) => i.uid === me.equip.held); return held && held.stange ? held : me.inv.find((i) => i.stange) || null; }
  koebesAsk(price) {
    if (!this.kbAskEl) return;
    this.askOpen = price != null;
    this.kbAskEl.classList.toggle('hidden', !this.askOpen);
    if (!this.askOpen) return;
    this.kbAskEl.querySelector('.kb-ask-tr').textContent = t('kbAskTr');
    this.kbAskEl.querySelector('.kb-yes').textContent = t('kbYes', { p: (price / 100).toFixed(2) });
    this.kbAskEl.querySelector('.kb-no').textContent = t('kbNo');
    this.kbChip.classList.add('hidden');
  }
  toggleCoaster() { const it = this.stange(); if (it) this.g.net.send({ t: 'coaster', uid: it.uid }); }
  eatNow() { const it = this.edible(); if (it) this.g.net.send({ t: 'bite', uid: it.uid }); }
  addCtxButton(b) { const host = this.touchStack || this.barCenter; if (host === this.barCenter) host.insertBefore(b, host.children[1] || null); else host.append(b); }
  refreshTree() {
    if (!this.treeBtn || !this.g.me) return;
    const near = this.g.mode === 'game' && this.g.nearTree(); this.treeBtn.classList.toggle('hidden', !near); if (!near) return;
    const left = Math.ceil(((this.g.treeNext || 0) - this.g.serverNow()) / 1000);
    const lbl = t('treeShake'), sub = left > 0 ? t('treeWait', { s: left }) : t('treeSub');
    const a = this.treeBtn.querySelector('.tree-lbl'), b = this.treeBtn.querySelector('.tree-sub'); if (a.textContent !== lbl) a.textContent = lbl; if (b.textContent !== sub) b.textContent = sub; this.treeBtn.classList.toggle('cool', left > 0);
  }
  refreshKoebes() {
    if (!this.kbChip || !this.g.me) return;
    const empty = this.g.me.inv.find((i) => i.k === 'glass' && i.stange), me = this.g.players.get(this.g.myId);
    if (!empty || !me || this.askOpen) { this.kbChip.classList.add('hidden'); if (!empty && this.askOpen) this.koebesAsk(null); return; }
    const inC = this.g.inKoelsch(me), coming = this.g.koebesTask && this.g.koebesTask.until > this.g.t && this.g.koebesTask.id === this.g.myId;
    const broke = !empty.coaster && this.g.me.cents < D.KOELSCH.refill - (this.g.clock().active.has('sale') ? 100 : 0);
    const txt = !inC ? t('kbChipAway') : empty.coaster ? t('kbChipCollect') : broke ? t('kbChipBroke') : coming ? t('kbChipComing2') : t('kbChipHere');
    this.kbChip.classList.remove('hidden');
    const el = this.kbChip.querySelector('.kb-txt'); if (el.textContent !== txt) el.textContent = txt;
    this.kbChip.querySelector('.kb-call').classList.toggle('hidden', !inC || coming || broke || empty.coaster);
  }
  refreshEat() {
    if (this.coasterBtn) {
      const st = this.stange(); this.coasterBtn.classList.toggle('hidden', !st);
      if (st) { const key = [st.uid, st.coaster, st.marks, st.k].join('|'); if (key !== this._cstKey) { this._cstKey = key; const ico = this.coasterBtn.querySelector('.cst-ico'); ico.textContent = ''; ico.append(iconCanvas({ k: 'glass', coaster: true, marks: st.marks }, 30, 1)); this.coasterBtn.querySelector('.cst-lbl').textContent = st.coaster ? t('coasterOff') : t('coasterOn'); this.coasterBtn.classList.toggle('on', !!st.coaster); } }
    }
    if (!this.eatBtn) return;
    const it = this.edible();
    this.eatBtn.classList.toggle('hidden', !it);
    if (!it) { this._eatKey = null; return; }
    const key = [it.uid, it.n].join('|');
    if (key === this._eatKey) return;
    this._eatKey = key;
    const ico = this.eatBtn.querySelector('.eat-ico'); ico.textContent = ''; ico.append(iconCanvas(it, 34, 1));
    this.eatBtn.querySelector('.eat-lbl').textContent = it.k === 'drink' ? t('drink') : t('eat');
    this.eatBtn.querySelector('.eat-sub').textContent = itemName(it) + ' · ' + t('portions', { n: it.n, m: it.max }) + (it.stange ? ' · ' + t('marks', { n: it.marks || 1 }) : '');
  }
  refreshMe() { this.refreshEat(); if (this.balEl && this.g.me) this.balEl.textContent = euro(this.g.me.cents); if (this.invOpen) this.renderInventory(); if (this.shopStall) this.renderShop(); }
  refreshPlayers() { if (this.cntEl) this.cntEl.textContent = [...this.g.players.values()].filter((p) => !p.away).length + ' / 6'; if (this.playersEl) this.renderPlayers(); }
  refreshCtx() {
    if (!this.handsBtn) return;
    this.handsBtn.classList.toggle('hidden', !this.g.hands.has(this.g.myId));
  }
  setPrompt(pr) {
    if (!this.actBtn) return;
    const lbl = pr ? this.g.promptLabel(pr) : '';
    this.actBtn.classList.toggle('hidden', !pr);
    const l = this.actBtn.querySelector('.act-lbl'); if (l.textContent !== lbl) l.textContent = lbl;
  }
  focusChat() { if (!this.chatEl) return; this.chatEl.classList.remove('collapsed'); this.chatIn.focus(); }
  chatLine(name, text, mine) {
    if (!this.chatLog) return;
    this.chatLog.append(h('div', { class: 'cl' + (mine ? ' me' : '') }, h('b', { text: name }), ' ', h('span', { text })));
    while (this.chatLog.children.length > 60) this.chatLog.firstChild.remove();
    this.chatLog.scrollTop = 1e6;
  }
  chatSys(text) { if (!this.chatLog) return; this.chatLog.append(h('div', { class: 'cl sys', text })); this.chatLog.scrollTop = 1e6; }
  playersPanel() {
    this.playersEl = h('div', { class: 'col' });
    this.renderPlayers();
    this.modal(t('players'), this.playersEl, 'narrow', () => { this.playersEl = null; });
  }
  renderPlayers() {
    const g = this.g, el = this.playersEl; el.textContent = '';
    const url = g.inviteURL();
    const copy = h('button', { class: 'btn primary' }, svgIcon('link'), t('copyInvite'));
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(url); copy.lastChild.textContent = t('copied'); } catch { field.select(); document.execCommand && document.execCommand('copy'); copy.lastChild.textContent = t('copied'); } g.audio.sparkle(); });
    const field = h('input', { class: 'text mono', readonly: true, value: url, 'aria-label': 'URL' }); field.addEventListener('focus', () => field.select());
    el.append(h('div', { class: 'room-code' }, h('span', { class: 'muted', text: t('roomCode') }), h('b', { text: g.code })), field, copy);
    const list = h('div', { class: 'plist' });
    for (const p of g.players.values()) {
      const me = p.id === g.myId, muted = g.muted.has(p.id);
      list.append(h('div', { class: 'prow' + (p.away ? ' away' : '') }, charCanvas(p.look, 44, 54, 0.85), h('div', { class: 'grow' }, h('b', { text: p.name }), h('div', { class: 'muted small', text: me ? t('you') : p.away ? t('away') : '' })),
        me ? null : h('button', { class: 'btn small ghost', onclick: () => { muted ? g.muted.delete(p.id) : g.muted.add(p.id); try { localStorage.setItem('dn_muted', JSON.stringify([...g.muted])); } catch {} this.renderPlayers(); } }, muted ? t('unmute') : t('mute'))));
    }
    el.append(list);
    if (g.players.size <= 1) el.append(h('p', { class: 'muted center', text: t('noFriendsYet') }));
  }
  // ---------------------------------------------------------------- modal plumbing
  modal(title, body, size = '', onClose) {
    this.closeModal();
    const close = h('button', { class: 'x', 'aria-label': t('close'), onclick: () => this.closeModal() }, '×');
    const card = h('div', { class: 'modal-card ' + size, role: 'dialog', 'aria-label': title }, h('div', { class: 'modal-head' }, h('h2', { text: title }), close), h('div', { class: 'modal-body' }, body));
    const wrap = h('div', { class: 'modal', onpointerdown: (e) => { if (e.target === wrap) this.closeModal(); } }, card);
    wrap.addEventListener('keydown', (e) => e.stopPropagation());
    document.body.append(wrap); this.modalEl = wrap; this.modalClose = onClose;
    return card;
  }
  closeModal() {
    if (!this.modalEl) return;
    const f = this.modalClose; this.modalEl.remove(); this.modalEl = null; this.modalClose = null; this.shopStall = null; this.invOpen = false;
    if (f) f();
  }
  blocking() { return !!this.modalEl || this.mg.active || this.photo.preview; }
  handleKey(e) {
    if (e.key === 'Escape') {
      if (this.mg.active) { this.mg.escape(); return true; }
      if (this.photo.preview) { this.photo.closePreview(); return true; }
      if (this.modalEl) { this.closeModal(); return true; }
      if (this.g.photo.on) { this.togglePhoto(); return true; }
      if (this.emoteMenu && !this.emoteMenu.classList.contains('hidden')) { this.emoteMenu.classList.add('hidden'); return true; }
      if (this.g.mode === 'game') { this.settings(); return true; }
    }
    if (this.modalEl && (e.key.toLowerCase() === 'b' && this.invOpen) && document.activeElement.tagName !== 'INPUT') { this.closeModal(); return true; }
    return false;
  }
  // ---------------------------------------------------------------- market clock & events
  evName(id) { return t('ev_' + id); }
  updateClock(clk) {
    if (this.clockEl) {
      const tl = this.clockEl.querySelector('.clock-t'), ev = this.clockEl.querySelector('.clock-ev');
      if (tl.textContent !== clk.label) tl.textContent = clk.label;
      const cur = ['lighting', 'sale', 'sax', 'parade', 'blizzard', 'fight', 'wichtel', 'closing'].find((x) => clk.active.has(x));
      let txt = cur ? this.evName(cur) : '';
      if (!cur) { const nx = D.EVENTS.find((e) => e.id !== 'announce' && e.at > clk.u); if (nx) txt = t('next') + ' ' + fmtEv(nx.at) + ' ' + this.evName(nx.id); }
      if (ev.textContent !== txt) ev.textContent = txt;
      this.clockEl.classList.toggle('live', !!cur);
    }
    const counting = clk.active.has('lighting') && !clk.lit && this.g.mode === 'game';
    if (counting) {
      if (!this.cdEl) { this.cdEl = h('div', { class: 'light-cd' }, h('div', { class: 'lcd-t', text: t('lightingNow') }), h('b')); document.body.append(this.cdEl); }
      const n = String(Math.max(1, Math.ceil(clk.lightIn / 1000)));
      const b = this.cdEl.querySelector('b'); if (b.textContent !== n) { b.textContent = n; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); this.g.audio.bell(0.05, 1318); }
    } else if (this.cdEl) { this.cdEl.remove(); this.cdEl = null; }
  }
  schedule() {
    const clk = this.g.clk || this.g.clock();
    const list = h('div', { class: 'sched' });
    for (const e of D.EVENTS) {
      if (e.id === 'announce') continue;
      const on = clk.active.has(e.id), done = clk.u >= e.at + e.dur;
      list.append(h('div', { class: 'sched-row' + (on ? ' on' : '') + (done ? ' done' : '') }, h('b', { class: 'sched-t', text: fmtEv(e.at) }), h('div', {}, h('div', { class: 'sched-n', text: this.evName(e.id) }), h('div', { class: 'muted small', text: t('evd_' + e.id) }))));
    }
    this.modal(t('schedule') + ' · ' + clk.label, h('div', { class: 'col' }, h('p', { class: 'muted small', text: t('schedSub') }), list), 'narrow');
  }
  dayEnd(m) {
    const s = m.stats || {}, rows = [['bought', 'stBought'], ['bites', 'stBites'], ['sips', 'stSips'], ['games', 'stGames'], ['hugs', 'stHugs'], ['cheers', 'stCheers'], ['snowHits', 'stSnow'], ['gifts', 'stGifts'], ['wishes', 'stWishes'], ['snowman', 'stSnowman'], ['drops', 'stDrops'], ['dog', 'stDog'], ['npcPhotos', 'stNpc'], ['charms', 'stCharms'], ['gold', 'stGold'], ['photos', 'stPhotos']];
    const list = h('div', { class: 'day-list' });
    for (const [k, l] of rows) if (s[k]) list.append(h('div', { class: 'day-row' }, h('span', { text: t(l) }), h('b', { text: s[k] })));
    if (!list.children.length) list.append(h('p', { class: 'muted center', text: t('dayQuiet') }));
    const money = h('div', { class: 'day-money' }, h('span', { text: t('stSpent') + ' ' + euro(s.spent || 0) }), h('span', { text: t('stEarned') + ' ' + euro(s.earned || 0) }));
    const el = h('div', { class: 'reward-card day-card' }, h('div', { class: 'rc-shine' }), h('div', { class: 'gothic rc-name', text: 'Feierabend!' }), h('div', { class: 'rc-sub', text: t('dayTitle') }), list, money, h('p', { class: 'small muted', text: t('dayNext') }), h('button', { class: 'btn primary', onclick: () => el.remove() }, t('close')));
    document.body.append(el); this.g.audio.chime();
  }
  // ---------------------------------------------------------------- wish tree
  openWishes() {
    this.wishBody = h('div', { class: 'col' });
    this.modal('Wunschbaum · ' + t('wishTree'), this.wishBody, 'narrow wish-card', () => { this.wishBody = null; });
    this.refreshWishes(true);
  }
  refreshWishes(build) {
    const el = this.wishBody; if (!el) return;
    if (build || !el.querySelector('.wish-in')) {
      el.textContent = '';
      const inp = h('input', { class: 'text wish-in', maxlength: 60, placeholder: t('wishPh'), 'aria-label': t('wishTree') });
      const send = () => { const v = inp.value.trim(); if (!v) return; this.g.net.send({ t: 'wish', text: v }); inp.value = ''; this.g.audio.sparkle(); };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
      el.append(h('p', { class: 'muted small', text: t('wishSub') }), h('div', { class: 'row' }, inp, h('button', { class: 'btn primary', onclick: send }, t('wishHang'))), h('div', { class: 'wish-list' }));
    }
    const list = el.querySelector('.wish-list'); list.textContent = '';
    const cols = ['#fbe3a0', '#f6c6cf', '#cfe6d2', '#d6e2f5', '#fbf3e6'];
    const ws = this.g.wishes.slice().reverse();
    if (!ws.length) list.append(h('p', { class: 'muted center', text: t('wishEmpty') }));
    for (const w of ws) list.append(h('div', { class: 'wish', style: `background:${cols[(w.n || 0) % cols.length]}` }, h('div', { class: 'hand', text: w.text }), h('div', { class: 'muted tiny', text: '— ' + w.name })));
  }
  // ---------------------------------------------------------------- snowman meadow
  openSnowman() {
    this.snowBody = h('div', { class: 'snowmen' });
    this.modal('Schneemann-Wiese · ' + t('snowTitle'), h('div', { class: 'col' }, h('p', { class: 'muted small', text: t('snowSub') }), this.snowBody), 'wide', () => { this.snowBody = null; });
    this.refreshSnowman();
  }
  refreshSnowman() {
    const el = this.snowBody; if (!el) return; el.textContent = '';
    const g = this.g, R = D.SNOW_ROLLS;
    g.snowmen.forEach((sm, i) => {
      const dpr = Math.min(2, devicePixelRatio || 1), c = makeCanvas(150 * dpr, 150 * dpr); c.style.width = '150px'; c.style.height = '150px';
      const ctx = c.getContext('2d'); ctx.scale(dpr, dpr); const gr = ctx.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#2f4466'); gr.addColorStop(1, '#4d6489'); ctx.fillStyle = gr; rr(ctx, 0, 0, 150, 150, 14); ctx.fill(); ell(ctx, 75, 132, 60, 12, '#eef2f8');
      ctx.save(); ctx.translate(75, 134); ctx.scale(1.4, 1.4); drawSnowmanBuild(ctx, 0, 0, sm, g.t, R); ctx.restore();
      const full = sm.parts.every((x) => x >= R), done = sm.parts.reduce((a, b) => a + b, 0);
      const col = h('div', { class: 'sm-col' }, c, h('div', { class: 'bar sm-bar' }, h('i', { style: `width:${Math.round(done / (R * 3) * 100)}%` })));
      if (!full) col.append(h('button', { class: 'btn primary', onclick: () => g.net.send({ t: 'snowman', slot: i, a: 'roll' }) }, t('snowRoll') + ' (' + done + '/' + R * 3 + ')'));
      else {
        const deco = h('div', { class: 'ph-row center' }, ...D.SNOW_DECOS.map((k) => h('button', { class: 'chip' + (sm.deco[k] ? ' on' : ''), onclick: () => g.net.send({ t: 'snowman', slot: i, a: 'deco', k }) }, t('deco_' + k))));
        col.append(deco, h('button', { class: 'btn ghost small', onclick: () => g.net.send({ t: 'snowman', slot: i, a: 'reset' }) }, t('snowReset')));
      }
      if (sm.by.length) col.append(h('div', { class: 'muted tiny center', text: t('snowBy') + ' ' + sm.by.join(', ') }));
      el.append(col);
    });
  }
  // ---------------------------------------------------------------- shop
  openShop(st) {
    this.shopStall = st; this.shopFor = this.g.myId; this.useMug = null;
    const visits = (this.g.me.regular || {})[st.id] || 0;
    const row = visits >= 5 ? ['Wie immer?', t('regular2'), t('regular2')] : visits >= 2 ? ['Schön, dich wiederzusehen!', t('regular1'), t('regular1')] : PHRASES[Math.random() < 0.5 ? 0 : 1];
    this.shopSenf = false;
    this.g.vendorRow = this.g.vendorRow || {}; this.g.vendorRow[st.id] = row;
    this.shopBody = h('div', { class: 'shop' });
    const card = this.modal(st.sign, this.shopBody, 'wide shop-card', () => { this.shopStall = null; });
    card.querySelector('h2').classList.add('gothic');
    this.vendorLineRow = row;
    this.renderShop();
  }
  vendorLine(row) { this.vendorLineRow = row; this.g.vendorRow[this.shopStall.id] = row; this.g.vendorTalk.set(this.shopStall.id, this.g.t + 2.5); if (this.shopStall) this.renderShop(); }
  renderShop() {
    const g = this.g, st = this.shopStall, me = g.me, el = this.shopBody; if (!st || !el) return;
    el.textContent = '';
    const dpr = Math.min(2, devicePixelRatio || 1), vc = makeCanvas(120 * dpr, 130 * dpr); vc.style.width = '120px'; vc.style.height = '130px';
    const vctx = vc.getContext('2d'); vctx.scale(dpr, dpr); const gr = vctx.createRadialGradient(60, 70, 4, 60, 70, 80); gr.addColorStop(0, '#f0c78a'); gr.addColorStop(1, '#8a5a36'); vctx.fillStyle = gr; rr(vctx, 0, 0, 120, 130, 14); vctx.fill();
    vctx.save(); vctx.translate(60, 132); vctx.scale(1.85, 1.85); drawVendor(vctx, st.vendor, 0, 0, 1, true); vctx.restore();
    const row = this.vendorLineRow || PHRASES[0];
    const visits = (me.regular || {})[st.id] || 0, sale = !st.wear && st.items.some((i) => D.FOODS[i] && !D.SOUVENIRS[i]) && this.g.clock().active.has('sale');
    el.append(h('div', { class: 'vendor' }, vc, h('div', { class: 'speech' }, h('div', { class: 'de gothic', text: row[0] }), h('div', { class: 'tr', text: tr(row) }), h('div', { class: 'muted small', text: VENDORS[st.vendor].name + (visits >= 2 ? ' · ' + t('regularTag', { n: visits }) : '') }))));
    if (sale) el.append(h('div', { class: 'sale-banner', text: t('saleBanner') }));
    if (st.id === 'wurst') { const cb = h('input', { type: 'checkbox' }); cb.checked = !!this.shopSenf; cb.addEventListener('change', () => { this.shopSenf = cb.checked; }); el.append(h('label', { class: 'for-row' }, cb, h('span', { text: t('senf') }))); }
    const others = [...g.players.values()].filter((p) => p.id !== g.myId && !p.away);
    if (others.length) {
      const sel = h('select', { class: 'text', 'aria-label': t('menuFor') }, h('option', { value: g.myId, text: t('me') }), ...others.map((p) => h('option', { value: p.id, text: p.name })));
      sel.value = this.shopFor; sel.addEventListener('change', () => { this.shopFor = sel.value; this.renderShop(); });
      el.append(h('label', { class: 'for-row' }, h('span', { text: t('menuFor') }), sel));
    }
    const hot = D.HOT_STALLS.includes(st.id), myMugs = me.inv.filter((i) => i.k === 'mug');
    if (hot && myMugs.length && this.shopFor === g.myId) {
      const cb = h('input', { type: 'checkbox' }); cb.checked = !!this.useMug; cb.addEventListener('change', () => { this.useMug = cb.checked ? myMugs[0].uid : null; this.renderShop(); });
      el.append(h('label', { class: 'for-row' }, cb, h('span', { text: t('ownMug') }), this.useMug ? iconCanvas({ k: 'mug', design: (myMugs.find((m) => m.uid === this.useMug) || myMugs[0]).design }, 28) : null));
    }
    const board = h('div', { class: 'menu-board' });
    for (const id of st.items) {
      const wear = !!st.wear, souv = !wear && !!D.SOUVENIRS[id], list0 = souv ? D.SOUVENIRS[id].price : wear ? D.WEARS[id].price : D.FOODS[id].price, drink = !souv && !wear && D.FOODS[id].drink;
      const base = sale && !souv && !wear ? Math.max(100, list0 - 100) : list0;
      const dep = drink && D.FOODS[id].hot && !(this.useMug && this.shopFor === g.myId) ? D.DEPOSIT : 0, total = base + dep;
      const v = souv ? { k: 'souv', id } : wear ? { k: 'wear', id } : drink ? { k: 'drink', id, n: 4, max: 4, design: id === 'koelsch' ? 'stange' : 'red' } : { k: 'food', id, n: 1, max: 1 };
      const info = ITEMS[id];
      const buy = h('button', { class: 'btn primary', disabled: me.cents < total ? true : null, onclick: () => { g.net.send({ t: 'buy', stall: st.id, item: id, forId: this.shopFor !== g.myId ? this.shopFor : null, mug: this.useMug, senf: id === 'bratwurst' && this.shopSenf }); g.audio.click(); } }, t('buy') + ' ' + euro(total));
      board.append(h('div', { class: 'menu-item' }, h('div', { class: 'mi-icon' }, iconCanvas(v, 64, 2)),
        h('div', { class: 'mi-text' }, h('div', { class: 'mi-de gothic', text: info.de }), h('div', { class: 'mi-tr', text: info[LANG] }), h('div', { class: 'mi-desc', text: LANG === 'ko' ? info.dko : info.den }), dep ? h('div', { class: 'mi-dep', text: t('deposit') }) : null),
        h('div', { class: 'mi-buy' }, h('div', { class: 'price' }, base !== list0 ? h('s', { class: 'old', text: euro(list0) }) : null, euro(base)), buy, me.cents < total ? h('div', { class: 'muted small', text: t('notEnough') }) : null)));
    }
    el.append(board);
    if (hot) {
      const ref = me.inv.filter((i) => i.k === 'mug' && i.dep);
      if (ref.length) {
        const r = h('div', { class: 'refund' }, h('div', { class: 'muted small', text: PFAND_NOTE[LANG] }));
        const rowEl = h('div', { class: 'row wrap' });
        for (const m of ref.slice(0, 8)) rowEl.append(h('button', { class: 'btn ghost mugret', onclick: () => g.net.send({ t: 'refund', stall: st.id, uid: m.uid }) }, iconCanvas(m, 30), t('returnMug')));
        r.append(rowEl); el.append(r);
      } else el.append(h('div', { class: 'muted small pfand', text: PFAND_NOTE[LANG] }));
    }
    el.append(h('div', { class: 'wallet' }, t('balance') + ': ', h('b', { text: euro(me.cents) })));
  }
  // ---------------------------------------------------------------- inventory
  toggleInventory(giveTo) { if (this.invOpen) return this.closeModal(); this.openInventory(giveTo); }
  openInventory(giveTo) {
    this.invCat = this.invCat || 'food'; this.invSel = null; this.giveTo = giveTo || null;
    this.invBody = h('div', { class: 'inv' });
    this.modal(t('inventory'), this.invBody, 'wide inv-card');
    this.invOpen = true; this.renderInventory();
  }
  groups(cat) {
    const me = this.g.me, f = CATS.find((c) => c[0] === cat)[1], map = new Map();
    for (const it of me.inv.filter(f)) {
      const eq = Object.entries(me.equip).find(([, u]) => u === it.uid);
      const key = [it.k, it.id, it.design, it.n, it.dep, it.msg, it.from, it.gold, it.spicy, eq ? it.uid : ''].join('|');
      if (!map.has(key)) map.set(key, { items: [], eq: eq ? eq[0] : null }); map.get(key).items.push(it);
    }
    return [...map.values()];
  }
  renderInventory() {
    const g = this.g, el = this.invBody; if (!el) return; el.textContent = '';
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    for (const [c] of CATS) {
      const n = g.me.inv.filter(CATS.find((x) => x[0] === c)[1]).length;
      tabs.append(h('button', { class: 'tab' + (this.invCat === c ? ' on' : ''), role: 'tab', onclick: () => { this.invCat = c; this.invSel = null; this.renderInventory(); } }, iconCanvas(CAT_ICON[c], 26), h('span', { text: t('cat_' + c) }), n ? h('i', { text: n }) : null));
    }
    tabs.append(h('button', { class: 'tab album-tab', onclick: () => this.album() }, iconCanvas({ k: 'mug', design: 'angel' }, 26), h('span', { text: t('album') })));
    const groups = this.groups(this.invCat);
    const grid = h('div', { class: 'grid' });
    if (!groups.length) grid.append(h('div', { class: 'empty', text: t('empty') }));
    groups.forEach((gr, i) => {
      const it = gr.items[0];
      grid.append(h('button', { class: 'cell' + (this.invSel === i ? ' sel' : '') + (gr.eq ? ' eq' : ''), onclick: () => { this.invSel = i; this.renderInventory(); }, title: itemName(it) }, iconCanvas(it, 52, 1), gr.items.length > 1 ? h('i', { class: 'qty', text: '×' + gr.items.length }) : null, gr.eq ? h('i', { class: 'eqdot' }) : null));
    });
    const detail = h('div', { class: 'detail' });
    const sel = groups[this.invSel] || (groups.length && this.invSel == null ? null : null);
    if (sel) this.renderDetail(detail, sel); else detail.append(h('div', { class: 'muted center pad', text: this.giveTo ? t('give') + ' → ' + (g.players.get(this.giveTo)?.name || '') : '' }), h('div', { class: 'wallet' }, t('balance') + ': ', h('b', { text: euro(g.me.cents) })));
    el.append(tabs, h('div', { class: 'inv-main' }, grid, detail));
  }
  renderDetail(el, gr) {
    const g = this.g, it = gr.items[0], me = g.me, eqSlot = gr.eq;
    el.append(h('div', { class: 'd-art' }, iconCanvas(it, 120, 2)), h('div', { class: 'd-de gothic', text: itemName(it) }), h('div', { class: 'd-tr', text: itemSub(it) }));
    const tags = h('div', { class: 'tags' });
    if (it.n != null) tags.append(h('span', { class: 'tag', text: t('portions', { n: it.n, m: it.max }) }));
    if (it.k === 'mug') tags.append(h('span', { class: 'tag', text: it.dep ? t('refundable') : t('kept') }));
    if (it.stange) { tags.append(h('span', { class: 'tag', text: 'Bierdeckel: ' + '|'.repeat(Math.min(20, it.marks || 1)) + ' (' + t('marks', { n: it.marks || 1 }) + ')' })); if (it.coaster) tags.append(h('span', { class: 'tag gift', text: t('coasterTag') })); if (it.k === 'glass') tags.append(h('span', { class: 'tag', text: t('emptyStange') })); }
    if (it.gold) tags.append(h('span', { class: 'tag gift', text: t('goldTag') }));
    if (it.spicy) tags.append(h('span', { class: 'tag', text: t('spicyTag') }));
    if (it.giftFrom) tags.append(h('span', { class: 'tag gift', text: t('from', { n: it.giftFrom }) }));
    if (it.anon) tags.append(h('span', { class: 'tag gift', text: t('fromAnon') }));
    el.append(tags, h('p', { class: 'd-desc', text: itemDesc(it) }));
    const acts = h('div', { class: 'acts' });
    const A = (label, fn, cls = '') => acts.append(h('button', { class: 'btn ' + cls, onclick: () => { g.audio.click(); fn(); } }, label));
    const held = me.equip.held === it.uid;
    if ((it.k === 'food' || it.k === 'drink') && it.n > 0 && eqSlot !== 'neck') A(it.k === 'drink' ? t('drink') : t('eat'), () => g.net.send({ t: 'bite', uid: it.uid }), 'primary');
    if (it.k !== 'pet') A(held ? t('unhold') : t('hold'), () => g.net.send({ t: 'hold', uid: held ? null : it.uid }));
    if (it.stange) A(it.coaster ? t('coasterOff') : t('coasterOn'), () => g.net.send({ t: 'coaster', uid: it.uid }));
    const wearSlot = it.k === 'wear' ? 'w_' + D.WEARS[it.id].slot : it.k === 'acc' ? (it.id === 'brooch' ? 'pin' : 'crown') : (it.id === 'lebkuchenherz' && it.k === 'food') || it.id === 'herzanhaenger' ? 'neck' : null;
    if (wearSlot) A(eqSlot === wearSlot ? t('unwear') : t('wear'), () => g.net.send({ t: 'equip', slot: wearSlot, uid: eqSlot === wearSlot ? null : it.uid }));
    if (it.k === 'pet') A(eqSlot === 'pet' ? t('unequipPet') : t('equipPet'), () => g.net.send({ t: 'equip', slot: 'pet', uid: eqSlot === 'pet' ? null : it.uid }), 'primary');
    if (['souv', 'wear', 'mug'].includes(it.k) && !eqSlot) A(t('placeDown'), () => { g.net.send({ t: 'place', uid: it.uid }); this.invSel = null; this.closeModal(); });
    if (it.k === 'souv' && it.id === 'spieluhr') A(t('play'), () => g.net.send({ t: 'use', uid: it.uid }), 'primary');
    if (it.k === 'souv' && it.id === 'schneekugel') A(t('shake'), () => { g.emote('shake'); this.snowGlobe(); }, 'primary');
    if (it.k === 'postcard' && (it.msg || it.from)) A('✉', () => this.viewPostcard(it));
    el.append(acts);
    // gifting
    const others = [...g.players.values()].filter((p) => p.id !== g.myId && !p.away);
    if (others.length) {
      const sel = h('select', { class: 'text', 'aria-label': t('toWhom') }, ...others.map((p) => h('option', { value: p.id, text: p.name })));
      if (this.giveTo && others.some((p) => p.id === this.giveTo)) sel.value = this.giveTo;
      const giveRow = h('div', { class: 'give' }, h('span', { class: 'muted small', text: t('toWhom') }), sel);
      const B = (label, fn, cls = '') => giveRow.append(h('button', { class: 'btn small ' + cls, onclick: () => fn(sel.value) }, label));
      if (it.k === 'postcard') {
        const msg = h('input', { class: 'text', maxlength: 140, placeholder: t('postMsg') });
        giveRow.append(msg); B(t('sendPost'), (to) => { g.net.send({ t: 'postcard', to, uid: it.uid, msg: msg.value }); this.invSel = null; }, 'red');
      } else if (it.k === 'voucher') {
        const gs = h('select', { class: 'text', 'aria-label': t('pickGift') }, ...D.VOUCHER_GIFTS.map((x) => h('option', { value: x, text: ITEMS[x].de })));
        giveRow.append(gs); B(t('useVoucher'), (to) => { g.net.send({ t: 'voucher', to, uid: it.uid, gift: gs.value }); this.invSel = null; }, 'red');
      } else {
        B(t('give'), (to) => { g.net.send({ t: 'give', to, uid: it.uid }); this.invSel = null; }, 'red');
        if (it.k === 'food' && it.n > 0 && eqSlot !== 'neck') B(t('share'), (to) => g.net.send({ t: 'share', to, uid: it.uid }));
      }
      el.append(giveRow);
    }
  }
  album() {
    const g = this.g, own = new Set(g.me.album), have = new Set(g.me.inv.filter((i) => i.k === 'mug' || i.k === 'drink').map((i) => i.design));
    const grid = h('div', { class: 'album' });
    for (const d of D.ALL_MUGS) {
      const found = own.has(d);
      const c = iconCanvas({ k: 'mug', design: d }, 76, 1); if (!found) c.classList.add('silhouette');
      const gold = own.has('gold:' + d);
      grid.append(h('div', { class: 'album-cell' + (found ? '' : ' unknown') + (d === 'angel' ? ' special' : '') + (gold ? ' golden' : '') }, gold ? h('span', { class: 'gold-badge', text: '★ Gold' }) : null, c, h('div', { class: 'gothic small', text: found ? MUG_INFO[d].de : '?' }), h('div', { class: 'muted tiny', text: found ? MUG_INFO[d][LANG] + (have.has(d) ? '' : '') : t('undiscovered') })));
    }
    const charms = h('div', { class: 'album charm-row' }, ...D.CHARMS.map((id) => { const has = g.me.inv.some((i) => i.k === 'charm' && i.id === id); const c = iconCanvas({ k: 'charm', id }, 60, 1); if (!has) c.classList.add('silhouette'); return h('div', { class: 'album-cell' + (has ? '' : ' unknown') }, c, h('div', { class: 'gothic small', text: has ? itemName({ k: 'charm', id }) : '?' }), h('div', { class: 'muted tiny', text: has ? itemSub({ k: 'charm', id }) : t('charmHint') })); }));
    const back = h('button', { class: 'btn ghost', onclick: () => this.openInventory() }, t('back'));
    this.modal(t('album'), h('div', { class: 'col' }, h('p', { class: 'muted', text: t('albumSub', { a: D.ALL_MUGS.filter((d) => own.has(d)).length, b: D.ALL_MUGS.length }) + ' · ' + PFAND_NOTE[LANG] }), grid, h('div', { class: 'gothic', text: 'Glücksbringer · ' + t('charmsTitle') }), charms, h('div', { class: 'row end' }, back)), 'wide');
  }
  snowGlobe() {
    const dpr = Math.min(2, devicePixelRatio || 1), c = makeCanvas(260 * dpr, 260 * dpr); c.style.width = '260px'; c.style.height = '260px';
    const ctx = c.getContext('2d'); let alive = true; const t0 = performance.now();
    const flakes = Array.from({ length: 70 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, v: 0.2 + Math.random() * 0.6 }));
    const loop = () => { if (!alive) return; const tt = (performance.now() - t0) / 1000; ctx.setTransform(dpr * 7, 0, 0, dpr * 7, 130 * dpr, 140 * dpr); ctx.clearRect(-20, -20, 40, 40); ctx.save(); ctx.rotate(Math.max(0, 1 - tt) * Math.sin(tt * 30) * 0.15); drawIcon(ctx, { k: 'souv', id: 'schneekugel' }, 0, 0, 32, tt * 3); ctx.beginPath(); ctx.arc(0, -2, 10.5, 0, 7); ctx.clip(); for (const f of flakes) { f.y += f.v * 0.02 * (tt < 1 ? -3 : 0.4); if (f.y > 1) f.y = -1; if (f.y < -1) f.y = 1; circ(ctx, f.x * 10, -2 + f.y * 10, 0.35, '#fff'); } ctx.restore(); requestAnimationFrame(loop); };
    loop(); this.modal(ITEMS.schneekugel.de, h('div', { class: 'center' }, c), 'narrow', () => { alive = false; });
  }
  viewPostcardUid(uid) { const it = this.g.me.inv.find((i) => i.uid === uid); if (it) this.viewPostcard(it); }
  viewPostcard(it) {
    const dpr = Math.min(2, devicePixelRatio || 1), W = 520, H = 330, c = makeCanvas(W * dpr, H * dpr); c.style.width = '100%'; c.style.maxWidth = W + 'px';
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    paintPostcard(ctx, W, H, this.g);
    this.modal(ITEMS.koeln.de, h('div', { class: 'col center' }, c, h('div', { class: 'postmsg' }, h('div', { class: 'hand', text: it.msg || '' }), h('div', { class: 'muted small', text: it.from ? t('from', { n: it.from }) : '' }))), 'wide');
  }
  // ---------------------------------------------------------------- social
  playerMenu(p) {
    const g = this.g; if (!p || p.id === g.myId) return;
    const me = g.players.get(g.myId), heldMe = g.me && g.me.inv.find((i) => i.uid === g.me.equip.held);
    const bothDrinks = heldMe && heldMe.k === 'drink' && heldMe.n > 0 && p.eq && p.eq.held && p.eq.held.k === 'drink' && p.eq.held.n > 0;
    const canShare = heldMe && heldMe.k === 'food' && heldMe.n > 0 && g.me.equip.neck !== heldMe.uid;
    const b = (label, icon, fn, dis) => h('button', { class: 'pm-b', disabled: dis ? true : null, onclick: () => { g.audio.click(); this.closeModal(); fn(); } }, emoteGlyph(icon), h('span', { text: label }));
    const body = h('div', { class: 'pm' }, h('div', { class: 'pm-head' }, charCanvas(p.look, 70, 86, 1.35, { eq: p.eq })),
      h('div', { class: 'pm-grid' },
        b(t('wave'), 'wave', () => g.emote('wave')),
        b(t('hug'), 'heart', () => g.net.send({ t: 'req', to: p.id, k: 'hug' })),
        g.hands.has(g.myId) ? b(t('letGo'), 'hands', () => g.net.send({ t: 'unhand' })) : b(t('hands'), 'hands', () => g.net.send({ t: 'req', to: p.id, k: 'hands' })),
        b(t('cheers'), 'mugup', () => g.net.send({ t: 'req', to: p.id, k: 'cheers' }), !bothDrinks),
        b(t('share'), 'share', () => g.net.send({ t: 'share', to: p.id, uid: heldMe.uid }), !canShare),
        b(t('give'), 'gift', () => this.openInventory(p.id)),
        b(t('snowball'), 'snow', () => g.throwSnow(p.x, p.y - 20)),
        b(g.muted.has(p.id) ? t('unmute') : t('mute'), 'mute', () => { g.muted.has(p.id) ? g.muted.delete(p.id) : g.muted.add(p.id); })));
    this.modal(p.name, body, 'narrow');
  }
  request(m) {
    const g = this.g;
    const el = h('div', { class: 'req' }, h('div', { text: t('req_' + m.k, { n: m.name }) }),
      h('div', { class: 'row' }, h('button', { class: 'btn small ghost', onclick: () => { g.net.send({ t: 'resp', id: m.id, ok: false }); el.remove(); } }, t('decline')), h('button', { class: 'btn small primary', onclick: () => { g.net.send({ t: 'resp', id: m.id, ok: true }); el.remove(); } }, t('accept'))));
    document.body.append(el); g.audio.heart();
    setTimeout(() => el.remove(), 15000);
  }
  openCarousel() {
    const g = this.g, wrap = h('div', { class: 'car-pick' });
    const dpr = Math.min(2, devicePixelRatio || 1), W = 340, H = 220, c = makeCanvas(W * dpr, H * dpr); c.style.width = W + 'px'; c.style.height = H + 'px';
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    ell(ctx, W / 2, 120, 150, 60, '#b98e66'); ctx.strokeStyle = P.gold; ctx.lineWidth = 3; ctx.stroke();
    circ(ctx, W / 2, 120, 16, '#d9b35e');
    wrap.append(c);
    const seats = g.carousel.seats;
    for (let i = 0; i < D.CAROUSEL.seats; i++) {
      const a = (i / D.CAROUSEL.seats) * Math.PI * 2, x = W / 2 + Math.cos(a) * 118, y = 116 + Math.sin(a) * 46;
      drawHorse(ctx, x, y + 14, ['#f6efe0', '#c99a6b', '#f6efe0', '#8b5e3c', '#f6efe0', '#d8b58a', '#efe2c8', '#a77445'][i], 0, Math.cos(a + Math.PI / 2) >= 0 ? 1 : -1);
      const who = seats[i] ? g.players.get(seats[i]) : null;
      wrap.append(h('button', { class: 'seat-b' + (who ? ' taken' : ''), style: `left:${x - 26}px;top:${y - 6}px`, disabled: who ? true : null, onclick: () => { g.net.send({ t: 'ride', seat: i }); this.closeModal(); } }, who ? who.name : '✦'));
    }
    this.modal(t('ride'), h('div', { class: 'col center' }, wrap, h('p', { class: 'muted small', text: 'Karussell · ' + (LANG === 'ko' ? '빈 목마를 골라 주세요' : 'Pick a free horse') })), 'narrow');
  }
  // ---------------------------------------------------------------- booths (delegated)
  openBooth(id) { this.mg.openLobby(id); }
  refreshBooth(gid) { this.mg.refreshLobby(gid); }
  mgState(m) { this.mg.onState(m); }
  // ---------------------------------------------------------------- photo (delegated)
  togglePhoto() { this.photo.toggle(); }
  photoCountdown(m) { this.photo.groupCountdown(m); }
  // ---------------------------------------------------------------- angel
  angelInfo(m) {
    const g = this.g;
    const dpr = Math.min(2, devicePixelRatio || 1), W = 560, H = 300;
    const c = makeCanvas(W * dpr, H * dpr); c.style.width = '100%'; c.style.maxWidth = W + 'px'; c.style.aspectRatio = W + ' / ' + H;
    const ctx = c.getContext('2d');
    const text = h('div', { class: 'angel-text' });
    const say = (de, ko, en) => { text.textContent = ''; text.append(h('div', { class: 'de gothic', text: de }), h('div', { class: 'tr', text: LANG === 'ko' ? ko : en })); };
    const st = { mode: m.claimed ? 'claimed' : !m.eligible ? 'notyet' : 'pick', sel: -1, t0: 0, reward: null, done: false, hover: -1 };
    if (st.mode === 'pick') say('Ein kleines Wunder für dich.', '너를 위한 작은 기적이야.', 'A little miracle, just for you.');
    else if (st.mode === 'claimed') say('Frohe Weihnachten!', t('angelClaimed'), t('angelClaimed'));
    else say('Schön, dass du da bist.', t('angelNotYet'), t('angelNotYet'));
    const sub = h('div', { class: 'muted small center', text: st.mode === 'pick' ? t('angelPick') : '' });
    const parts = [];
    const boxes = [{ c: '#b8424a', r: P.gold }, { c: '#476F5D', r: '#f5ebdc' }, { c: '#3f5f93', r: '#d8dde6' }];
    const bx = (i) => 300 + i * 104;
    let alive = true; const t0 = performance.now();
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; st.hover = -1; if (st.mode === 'pick' && st.sel < 0) for (let i = 0; i < 3; i++) if (Math.abs(x - bx(i)) < 50 && y > 150 && y < 290) st.hover = i; c.style.cursor = st.hover >= 0 ? 'pointer' : ''; });
    c.addEventListener('pointerdown', (e) => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      if (st.mode !== 'pick' || st.sel >= 0) return;
      for (let i = 0; i < 3; i++) if (Math.abs(x - bx(i)) < 55 && y > 140) { st.sel = i; st.t0 = performance.now(); g.net.send({ t: 'angelPick', box: i }); g.audio.bell(0.08, 1318); }
    });
    this._angelSt = st;
    const draw = () => {
      if (!alive) return;
      const tt = (performance.now() - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const bg = ctx.createRadialGradient(150, 160, 10, 150, 160, 330); bg.addColorStop(0, '#3e5373'); bg.addColorStop(1, '#1d2a3e'); ctx.fillStyle = bg; rr(ctx, 0, 0, W, H, 18); ctx.fill();
      for (let i = 0; i < 40; i++) circ(ctx, (i * 71) % W, (i * 37) % H, 0.9 + (i % 3) * 0.4, `rgba(255,248,220,${0.3 + 0.3 * Math.sin(tt * 2 + i)})`);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(glowSprite(), 20, 30, 240, 240); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      drawAngel(ctx, 120, 270, tt, 3.3, 0);
      // boxes
      if (st.mode === 'pick') for (let i = 0; i < 3; i++) {
        const x = bx(i), base = 270, sel = st.sel === i, k = sel ? (performance.now() - st.t0) / 1000 : 0, faded = st.sel >= 0 && !sel;
        ctx.save(); ctx.globalAlpha = faded ? Math.max(0.15, 1 - k * 2) : 1;
        let shake = 0, lid = 0, ribbon = 1;
        if (sel) { shake = k < 0.8 ? Math.sin(k * 40) * 0.08 * (1 - k / 0.8) : 0; ribbon = Math.max(0, 1 - Math.max(0, k - 0.8) / 0.5); lid = st.reward ? Math.min(1, Math.max(0, k - 1.3) / 0.5) : 0; }
        const hover = st.hover === i && st.sel < 0 ? -5 : Math.sin(tt * 2 + i) * 1.5;
        ctx.translate(x, base + hover); ctx.rotate(shake);
        const bw = 80, bh = 66, col = boxes[i];
        ell(ctx, 0, 4, 52, 9, 'rgba(0,0,0,0.25)');
        ctx.fillStyle = col.c; rr(ctx, -bw / 2, -bh, bw, bh, 5); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(bw / 6, -bh, bw / 3, bh);
        ctx.fillStyle = col.r; ctx.fillRect(-6, -bh, 12, bh);
        // lid
        ctx.save(); ctx.translate(-bw / 2 - 4, -bh); ctx.rotate(-lid * 1.9); ctx.translate(0, -lid * 30);
        ctx.fillStyle = col.c; rr(ctx, 0, -16, bw + 8, 18, 4); ctx.fill(); ctx.fillStyle = col.r; ctx.fillRect(bw / 2 - 2, -16, 12, 18);
        if (ribbon > 0) { ctx.save(); ctx.translate(bw / 2 + 4, -16); ctx.scale(ribbon, ribbon); ctx.fillStyle = col.r; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 13, -8, 14, 8, s * 0.5, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; ctx.stroke(); } circ(ctx, 0, -4, 6, col.r); ctx.restore(); }
        else if (sel) { ctx.strokeStyle = col.r; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bw / 2 + 4, -14); ctx.quadraticCurveTo(bw / 2 + 30, 10 + (k - 1.1) * 60, bw / 2 + 24, 40 + (k - 1.1) * 80); ctx.stroke(); }
        ctx.restore();
        ctx.restore();
        if (sel && st.reward && k > 1.5) {
          const rk = Math.min(1, (k - 1.5) / 0.9);
          if (!st.burst) { st.burst = true; g.audio.sparkle(); for (let j = 0; j < 40; j++) parts.push({ x, y: base - 70, vx: (Math.random() - 0.5) * 220, vy: -80 - Math.random() * 200, l: 0, m: 1.4 + Math.random() }); }
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85 * rk; ctx.drawImage(glowSprite(), x - 90, base - 190 * rk - 80, 180, 180); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
          ctx.save(); ctx.translate(x, base - 70 - 90 * rk); const s = 0.5 + rk * 1.6; ctx.scale(s, s); drawIcon(ctx, st.reward.item, 0, 0, 40, tt); ctx.restore();
          if (k > 2.6 && !st.done) { st.done = true; this.rewardCard(st.reward); }
        }
      }
      for (const p of parts) { p.l += 1 / 60; p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 140 / 60; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.l / p.m); ctx.translate(p.x, p.y); starPath(ctx, 0, 0, 4, 1.8); ctx.fillStyle = '#f6d98e'; ctx.fill(); ctx.restore(); }
      requestAnimationFrame(draw);
    };
    draw();
    g.audio.chime();
    const extra = st.mode === 'notyet' ? h('div', { class: 'acts-hint' }, ...['buy', 'share', 'game', 'photo', 'cheers', 'souvenir'].map((a) => h('span', { class: 'tag', text: { buy: LANG === 'ko' ? '먹거리 사기' : 'Buy food', share: LANG === 'ko' ? '나눠 먹기' : 'Share food', game: LANG === 'ko' ? '미니게임' : 'Mini-game', photo: LANG === 'ko' ? '사진 찍기' : 'Take a photo', cheers: LANG === 'ko' ? '건배하기' : 'Clink mugs', souvenir: LANG === 'ko' ? '기념품 사기' : 'Buy a souvenir' }[a] }))) : null;
    const card = this.modal(t('angelName') + ' · ' + t('angelSub'), h('div', { class: 'angel' }, c, text, sub, extra), 'wide angel-card', () => { alive = false; g.net.send({ t: 'angelClose' }); });
    card.querySelector('h2').classList.add('gothic');
  }
  angelGift(m) { if (this._angelSt) this._angelSt.reward = m; }
  rewardCard(m) {
    const names = { mug: 'rw_mug', brooch: 'rw_brooch', postcard: 'rw_postcard', frame: 'rw_frame', voucher: 'rw_voucher', pet: 'rw_pet' };
    const el = h('div', { class: 'reward-card' }, h('div', { class: 'rc-shine' }), iconCanvas(m.item, 110, 2), h('div', { class: 'gothic rc-name', text: t(names[m.reward]) }), h('div', { class: 'rc-sub', text: itemSub(m.item) }), h('p', { class: 'small', text: itemDesc(m.item) }),
      h('button', { class: 'btn primary', onclick: () => el.remove() }, LANG === 'ko' ? '고마워요!' : 'Thank you!'));
    document.body.append(el);
    this.g.audio.chime();
  }
}
// ---------------------------------------------------------------- helpers
function svgIcon(name) {
  const paths = {
    people: '<circle cx="9" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M3 19c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2M14.5 14.2c2.7-.4 5.4 1 6 4.3"/>',
    bag: '<path d="M5 9h14l-1.2 10.5a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5z"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1.8 2 5.2 2 7 0"/><circle cx="9.3" cy="10" r=".9" fill="currentColor"/><circle cx="14.7" cy="10" r=".9" fill="currentColor"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
    camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  };
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.7'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
  s.innerHTML = paths[name] || ''; return s;
}
function fmtEv(u) { const m = 18 * 60 + u * 300; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0'); }
function emoteGlyph(k) {
  const dpr = Math.min(2, devicePixelRatio || 1), c = makeCanvas(30 * dpr, 30 * dpr); c.style.width = '30px'; c.style.height = '30px';
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr); ctx.translate(15, 15);
  const col = '#A7454D';
  if (k === 'heart' || k === 'happy') { heartPath(ctx, 0, 3, 9); ctx.fillStyle = col; ctx.fill(); }
  else if (k === 'wave') { ctx.fillStyle = '#e2b04a'; circ(ctx, 0, 2, 7, '#e2b04a'); for (let i = 0; i < 4; i++) { ctx.fillRect(-6 + i * 3.6, -9, 2.6, 8); } ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(10, -4, 4, -1, 0.6); ctx.stroke(); }
  else if (k === 'peace') { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-1, 6); ctx.lineTo(-5, -9); ctx.moveTo(1, 6); ctx.lineTo(5, -9); ctx.stroke(); circ(ctx, 0, 7, 5, col); }
  else if (k === 'laugh' || k === 'smile') { circ(ctx, 0, 0, 10, '#f2cf86'); ctx.strokeStyle = '#2a2230'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-3.5, -1, 2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(3.5, -1, 2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 2, 4, 0.2, Math.PI - 0.2); ctx.fillStyle = '#9a3640'; ctx.fill(); }
  else if (k === 'hands') { circ(ctx, -5, 2, 5, '#e2b04a'); circ(ctx, 5, 2, 5, '#c8414b'); heartPath(ctx, 0, -6, 4); ctx.fillStyle = col; ctx.fill(); }
  else if (k === 'mugup') { ctx.scale(0.7, 0.7); drawMug(ctx, 'red', 0.8, 'gluehwein', 0); }
  else if (k === 'share') { ctx.scale(0.75, 0.75); drawIcon(ctx, { k: 'food', id: 'mandeln', n: 3, max: 5 }, 0, 0, 32); }
  else if (k === 'gift') { ctx.fillStyle = col; rr(ctx, -9, -5, 18, 14, 2); ctx.fill(); ctx.fillStyle = P.gold; ctx.fillRect(-1.5, -5, 3, 14); ctx.fillRect(-9, 0, 18, 3); ctx.beginPath(); ctx.ellipse(-4, -8, 4, 2.5, 0.4, 0, 7); ctx.ellipse(4, -8, 4, 2.5, -0.4, 0, 7); ctx.fill(); }
  else if (k === 'snow') { circ(ctx, 0, 0, 9, '#f4f7ff'); ctx.strokeStyle = '#9fb3cf'; ctx.lineWidth = 1; ctx.stroke(); circ(ctx, -3, -3, 3, '#fff'); }
  else if (k === 'mute') { ctx.strokeStyle = '#6b5a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-3, -4); ctx.lineTo(3, -9); ctx.lineTo(3, 9); ctx.lineTo(-3, 4); ctx.lineTo(-8, 4); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(11, 4); ctx.moveTo(11, -4); ctx.lineTo(6, 4); ctx.stroke(); }
  return c;
}
export function paintPostcard(ctx, W, H, g) {
  ctx.fillStyle = '#fbf3e6'; rr(ctx, 0, 0, W, H, 8); ctx.fill();
  const iw = W * 0.58;
  ctx.save(); rr(ctx, 12, 12, iw, H - 24, 4); ctx.clip();
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#16233a'); sky.addColorStop(1, '#3b5274'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if (g && g.scene && g.scene.cathedral) { const s = g.scene.cathedral; const sc = (H - 70) / s.h; ctx.drawImage(s.c, 12 + iw / 2 - (s.w * sc) / 2, 18, s.w * sc, s.h * sc); }
  ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { ctx.globalAlpha = 0.35; ctx.drawImage(glowSprite(), 12 + (i / 8) * iw - 30, H - 80, 60, 60); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#eef1f7'; ctx.fillRect(0, H - 40, W, 30);
  for (let i = 0; i < 80; i++) circ(ctx, 12 + Math.random() * iw, 12 + Math.random() * (H - 24), Math.random() * 1.8 + 0.4, 'rgba(255,255,255,0.85)');
  ctx.restore();
  ctx.font = `700 26px "Grenze Gotisch", Georgia, serif`; ctx.fillStyle = '#9a3640'; ctx.textAlign = 'left'; ctx.fillText('Grüße aus Köln', iw + 28, 52);
  ctx.strokeStyle = 'rgba(149,111,80,0.5)'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(iw + 28, 120 + i * 40); ctx.lineTo(W - 24, 120 + i * 40); ctx.stroke(); }
  ctx.fillStyle = '#c8414b'; rr(ctx, W - 74, 68, 50, 58, 3); ctx.fill(); ctx.strokeStyle = '#fbf3e6'; ctx.setLineDash([3, 3]); ctx.strokeRect(W - 70, 72, 42, 50); ctx.setLineDash([]);
  starPath(ctx, W - 49, 97, 12, 5); ctx.fillStyle = '#f2cf86'; ctx.fill();
}

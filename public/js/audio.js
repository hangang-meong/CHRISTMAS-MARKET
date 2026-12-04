// Synthesised audio: original arrangements of public-domain carols, music box, bells, snow and crowd.
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const N = { C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, Bb4: 70, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, G3: 55, A3: 57, B3: 59, F3: 53, E3: 52, D3: 50, C3: 48 };
// Stille Nacht (Gruber, 1818) — 6/8, beat = eighth
const STILLE = [['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6], ['D5', 4], ['D5', 2], ['B4', 6], ['C5', 4], ['C5', 2], ['G4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6], ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['F5', 3], ['D5', 1], ['B4', 2], ['C5', 6], ['E5', 6], ['C5', 2], ['G4', 2], ['E4', 2], ['G4', 3], ['F4', 1], ['D4', 2], ['C4', 12]];
// one chord per 6/8 bar, matched to the melody above (C major)
const STILLE_CHORDS = 'CCCCGGCCFFCCFFCCGGCCCGCC';
// harmony helpers, all kept inside C major so every voice stays in tune
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const thirdBelow = (m) => { const pc = ((m % 12) + 12) % 12, base = m - pc, i = SCALE.indexOf(pc); if (i < 0) return m - 3; let j = i - 2, o = base; if (j < 0) { j += 7; o -= 12; } return o + SCALE[j]; };
const CHORD_TONES = { C: [0, 4, 7], F: [5, 9, 0], G: [7, 11, 2] };
const BASS_ROOT = { C: 48, F: 41, G: 43 };
const chordOfNote = (m) => { const pc = ((m % 12) + 12) % 12; return [5, 9, 10].includes(pc) ? 'F' : [2, 11].includes(pc) ? 'G' : 'C'; };
const tenorFor = (alto, ch) => { let best = alto - 5, bd = 99; for (let m = alto - 12; m < alto; m++) if (CHORD_TONES[ch].includes(((m % 12) + 12) % 12)) { const d = Math.abs(m - (alto - 5)); if (d < bd) { bd = d; best = m; } } return best; };
// O Tannenbaum (trad.) — 3/4, beat = eighth
const TANNE = [['G4', 2], ['C5', 1.5], ['C5', 0.5], ['C5', 3], ['D5', 2], ['E5', 1.5], ['E5', 0.5], ['E5', 3], ['E5', 2], ['D5', 2], ['E5', 2], ['F5', 4], ['B4', 2], ['D5', 4], ['C5', 2], ['C5', 4],
  ['G5', 2], ['G5', 2], ['E5', 2], ['A5', 3], ['G5', 2], ['G5', 2], ['F5', 2], ['F5', 3], ['F5', 2], ['F5', 2], ['D5', 2], ['G5', 3], ['F5', 2], ['F5', 2], ['E5', 2], ['E5', 4], ['G4', 2], ['C5', 1.5], ['C5', 0.5], ['C5', 3], ['D5', 2], ['E5', 1.5], ['E5', 0.5], ['E5', 3], ['E5', 2], ['D5', 2], ['E5', 2], ['F5', 4], ['B4', 2], ['D5', 4], ['C5', 6]];
// Jingle Bells (Pierpont, 1857) — refrain, beat = eighth
const JINGLE = [['E5', 2], ['E5', 2], ['E5', 4], ['E5', 2], ['E5', 2], ['E5', 4], ['E5', 2], ['G5', 2], ['C5', 3], ['D5', 1], ['E5', 8], ['F5', 2], ['F5', 2], ['F5', 3], ['F5', 1], ['F5', 2], ['E5', 2], ['E5', 2], ['E5', 1], ['E5', 1],
  ['E5', 2], ['D5', 2], ['D5', 2], ['E5', 2], ['D5', 4], ['G5', 4], ['E5', 2], ['E5', 2], ['E5', 4], ['E5', 2], ['E5', 2], ['E5', 4], ['E5', 2], ['G5', 2], ['C5', 3], ['D5', 1], ['E5', 8], ['F5', 2], ['F5', 2], ['F5', 3], ['F5', 1], ['F5', 2], ['E5', 2], ['E5', 2], ['E5', 1], ['E5', 1], ['G5', 2], ['G5', 2], ['F5', 2], ['D5', 2], ['C5', 8]];
// Original carousel waltz loop
const WALTZ = [['E5', 2], ['G5', 1], ['E5', 1], ['C5', 2], ['D5', 2], ['F5', 1], ['D5', 1], ['B4', 2], ['C5', 2], ['E5', 1], ['G5', 1], ['C5', 2], ['A4', 2], ['B4', 1], ['D5', 1], ['G4', 2],
  ['E5', 2], ['G5', 1], ['E5', 1], ['C5', 2], ['F5', 2], ['A5', 1], ['F5', 1], ['D5', 2], ['G5', 2], ['F5', 1], ['D5', 1], ['B4', 2], ['C5', 4], ['C5', 2]];

export class Audio {
  constructor() { this.ctx = null; this.vol = { music: 0.55, sfx: 0.8, ambient: 0.5 }; try { Object.assign(this.vol, JSON.parse(localStorage.getItem('dn_vol') || '{}')); } catch {} this.carouselMix = 0; this.lastStep = 0; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = 0.9;
    const comp = c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
    this.rev = this.makeReverb(); this.rev.connect(this.master);
    this.bus = {}; for (const k of ['music', 'sfx', 'ambient']) { const g = c.createGain(); g.gain.value = this.vol[k]; g.connect(this.master); this.bus[k] = g; }
    this.carGain = c.createGain(); this.carGain.gain.value = 0; this.carGain.connect(this.bus.music);
    this.choirGain = c.createGain(); this.choirGain.gain.value = 0; this.choirGain.connect(this.bus.music); this.choirMix = 0;
    this.saxGain = c.createGain(); this.saxGain.gain.value = 0; this.saxGain.connect(this.bus.music); this.saxMix = 0;
    this.bgmGain = c.createGain(); this.bgmGain.gain.value = 1; this.bgmGain.connect(this.bus.music);
    this.noise = this.makeNoise();
    this.startAmbient();
    this.songs = [STILLE, TANNE]; this.songIdx = 0;
    this.seq = { song: STILLE, i: 0, t: c.currentTime + 0.4, beat: 0.27, bar: 0 };
    this.cseq = { song: WALTZ, i: 0, t: c.currentTime + 0.4, beat: 0.2 };
    this.qseq = { i: 0, t: c.currentTime + 0.4, beat: 0.3, bar: 0 };
    this.xseq = { song: 0, i: 0, t: c.currentTime + 0.4 };
    this.timer = setInterval(() => this.schedule(), 90);
  }
  setVol(k, v) { this.vol[k] = v; try { localStorage.setItem('dn_vol', JSON.stringify(this.vol)); } catch {} if (this.bus) this.bus[k].gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }
  makeReverb() {
    const c = this.ctx, len = c.sampleRate * 2.2, b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const conv = c.createConvolver(); conv.buffer = b; const g = c.createGain(); g.gain.value = 0.32; conv.connect(g);
    const input = c.createGain(); input.connect(conv); g.connect(this.master || c.destination);
    return { connect: (d) => g.connect(d), input };
  }
  makeNoise() { const c = this.ctx, b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } return b; }
  startAmbient() {
    const c = this.ctx, src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6;
    const g = c.createGain(); g.gain.value = 0.22;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.07; lfo.connect(lg); lg.connect(g.gain); lfo.start();
    src.connect(bp); bp.connect(g); g.connect(this.bus.ambient); src.start();
    this.murmurT = setInterval(() => { if (Math.random() < 0.5) this.murmur(); }, 2600);
  }
  murmur() {
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = 140 + Math.random() * 120; o.frequency.linearRampToValueAtTime(110 + Math.random() * 90, t + 0.5);
    f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0; g.gain.linearRampToValueAtTime(0.012, t + 0.12); g.gain.linearRampToValueAtTime(0, t + 0.55);
    o.connect(f); f.connect(g); g.connect(this.bus.ambient); o.start(t); o.stop(t + 0.6);
  }
  tone(dest, freq, t, dur, { type = 'triangle', vol = 0.12, attack = 0.008, partials = null, rev = 0.4 } = {}) {
    const c = this.ctx, g = c.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    g.connect(dest); if (rev) { const r = c.createGain(); r.gain.value = rev; g.connect(r); r.connect(this.rev.input); }
    for (const [mul, a, ty] of partials || [[1, 1, type]]) { const o = c.createOscillator(); o.type = ty || type; o.frequency.value = freq * mul; const og = c.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05); }
  }
  piano(dest, m, t, dur, vol = 0.1) { this.tone(dest, mtof(N[m] ?? m), t, Math.max(0.6, dur * 1.6), { vol, partials: [[1, 1, 'triangle'], [2, 0.25, 'sine'], [3, 0.06, 'sine']], rev: 0.5 }); }
  box(dest, m, t, vol = 0.07) { this.tone(dest, mtof((N[m] ?? m) + 12), t, 1.1, { vol, attack: 0.002, partials: [[1, 1, 'sine'], [4.01, 0.18, 'sine'], [2, 0.2, 'sine']], rev: 0.6 }); }
  schedule() {
    const c = this.ctx; if (!c) return;
    const ahead = c.currentTime + 0.35, s = this.seq;
    while (s.t < ahead) {
      const [n, d] = s.song[s.i];
      this.piano(this.bgmGain, n, s.t, d * s.beat, 0.085);
      if (s.bar % 3 === 0) { const ch = s.song === STILLE ? STILLE_CHORDS[Math.floor(s.bar / 6) % STILLE_CHORDS.length] : chordOfNote(N[n] ?? 60); this.tone(this.bgmGain, mtof(BASS_ROOT[ch]), s.t, 1.6, { vol: 0.045, type: 'sine', rev: 0.3 }); }
      if (Math.random() < 0.25) this.box(this.bgmGain, n, s.t + s.beat * 0.5, 0.025);
      s.t += d * s.beat; s.bar += d; s.i++;
      if (s.i >= s.song.length) { s.i = 0; s.t += 2.5; this.songIdx = (this.songIdx + 1) % this.songs.length; s.song = this.songs[this.songIdx]; s.beat = s.song === STILLE ? 0.27 : 0.24; }
    }
    // choir: Stille Nacht sung in three parts (only scheduled while audible)
    const ch = this.qseq;
    if (this.choirMix < 0.01) ch.t = Math.max(ch.t, c.currentTime + 0.1);
    while (this.choirMix >= 0.01 && ch.t < ahead) {
      const [n, d] = STILLE[ch.i], m = N[n], dur = d * ch.beat, chord = STILLE_CHORDS[Math.floor(ch.bar / 6) % STILLE_CHORDS.length];
      const alto = thirdBelow(m);
      this.voice(m, ch.t, dur, 0.042); this.voice(alto, ch.t, dur, 0.026); this.voice(tenorFor(alto, chord), ch.t, dur, 0.022);
      if (ch.bar % 6 === 0) this.voice(BASS_ROOT[chord], ch.t, ch.beat * 6, 0.03);
      ch.t += dur; ch.bar += d; ch.i++; if (ch.i >= STILLE.length) { ch.i = 0; ch.bar = 0; ch.t += 1.8; }
    }
    // saxophone busker: O Tannenbaum and Jingle Bells, swung, an octave down
    const xs = this.xseq, songs = [[TANNE, 0.25], [JINGLE, 0.2]];
    if (this.saxMix < 0.01) xs.t = Math.max(xs.t, c.currentTime + 0.1);
    while (this.saxMix >= 0.01 && xs.t < ahead) {
      const [song, beat] = songs[xs.song], [n, d] = song[xs.i], dur = d * beat;
      this.sax(N[n] - 12, xs.t, dur);
      if (xs.i % 4 === 0) this.tone(this.saxGain, mtof(N[n] - 24), xs.t, dur * 1.6, { vol: 0.03, type: 'sine', rev: 0.2 });
      xs.t += dur; xs.i++; if (xs.i >= song.length) { xs.i = 0; xs.song = (xs.song + 1) % songs.length; xs.t += 1.4; }
    }
    const q = this.cseq;
    while (q.t < ahead) { const [n, d] = q.song[q.i]; this.box(this.carGain, n, q.t, 0.06); if (q.i % 4 === 0) this.box(this.carGain, (N[n] ?? 72) - 24, q.t, 0.04); q.t += d * q.beat; q.i = (q.i + 1) % q.song.length; }
  }
  voice(m, t, dur, vol) {
    const c = this.ctx, g = c.createGain(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 1.2; f2.type = 'lowpass'; f2.frequency.value = 2200;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.12); g.gain.setValueAtTime(vol, t + Math.max(0.13, dur - 0.1)); g.gain.linearRampToValueAtTime(0, t + dur + 0.25);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5 + Math.random() * 0.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + Math.min(0.5, dur * 0.6)); lfo.connect(lg);
    for (const det of [-4, 0, 4]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det; lg.connect(o.detune); o.connect(f); o.start(t); o.stop(t + dur + 0.3); }
    lfo.start(t); lfo.stop(t + dur + 0.3);
    f.connect(f2); f2.connect(g); g.connect(this.choirGain); const r = c.createGain(); r.gain.value = 0.7; g.connect(r); r.connect(this.rev.input);
  }
  sax(m, t, dur) {
    const c = this.ctx, f = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain();
    f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.7; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, t); lp.frequency.linearRampToValueAtTime(2600, t + 0.08);
    const vol = 0.07, end = t + Math.max(0.12, dur * 0.95);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.linearRampToValueAtTime(vol * 0.8, t + 0.15); g.gain.setValueAtTime(vol * 0.8, end - 0.05); g.gain.linearRampToValueAtTime(0, end + 0.08);
    const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(dur > 0.4 ? 5 : 1.5, t + 0.3); vib.connect(vg);
    for (const [type, mul, a] of [['sawtooth', 1, 0.7], ['square', 1, 0.25], ['sawtooth', 2, 0.12]]) {
      const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = mtof(m) * mul; vg.connect(o.frequency); og.gain.value = a; o.connect(og); og.connect(f); o.start(t); o.stop(end + 0.1);
    }
    vib.start(t); vib.stop(end + 0.1);
    const br = c.createBufferSource(); br.buffer = this.noise; const bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 2500; const bg = c.createGain(); bg.gain.setValueAtTime(0.03, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.08); br.connect(bf); bf.connect(bg); bg.connect(this.saxGain); br.start(t, Math.random()); br.stop(t + 0.1);
    f.connect(lp); lp.connect(g); g.connect(this.saxGain); const r = c.createGain(); r.gain.value = 0.5; g.connect(r); r.connect(this.rev.input);
  }
  setSax(mix) { if (!this.ctx) return; this.saxMix = mix; this.saxGain.gain.setTargetAtTime(mix * 1.2, this.ctx.currentTime, 0.4); }
  setChoir(mix) { if (!this.ctx) return; this.choirMix = mix; this.choirGain.gain.setTargetAtTime(mix * 1.1, this.ctx.currentTime, 0.4); const live = Math.max(mix, this.saxMix || 0); if (live > 0.01) this.bgmGain.gain.setTargetAtTime(Math.max(0.08, 1 - live * 1.05), this.ctx.currentTime, 0.4); }
  toll() { if (!this.ok()) return; this.tone(this.bus.sfx, 98, this.t, 6, { vol: 0.22, attack: 0.004, partials: [[1, 1, 'sine'], [2, 0.6, 'sine'], [2.4, 0.4, 'sine'], [3, 0.25, 'sine'], [4.2, 0.15, 'sine']], rev: 0.9 }); }
  yelp() { if (!this.ok()) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.18); o.frequency.exponentialRampToValueAtTime(700, t + 0.32); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.36); o.connect(g); g.connect(this.bus.sfx); o.start(t); o.stop(t + 0.4); }
  setCarousel(mix) { if (!this.ctx) return; this.carGain.gain.setTargetAtTime(mix * 0.9, this.ctx.currentTime, 0.3); if (this.choirMix <= 0.01) this.bgmGain.gain.setTargetAtTime(1 - mix * 0.7, this.ctx.currentTime, 0.3); }
  // ---- sfx
  get t() { return this.ctx ? this.ctx.currentTime : 0; }
  ok() { return !!this.ctx; }
  step(vol = 1) {
    if (!this.ok()) return; const c = this.ctx, t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 900; f.Q.value = 1.2;
    const g = c.createGain(); g.gain.setValueAtTime(0.0, t); g.gain.linearRampToValueAtTime(0.1 * vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(f); f.connect(g); g.connect(this.bus.sfx); src.start(t, Math.random() * 1.5); src.stop(t + 0.13);
  }
  bell(vol = 0.12, base = 1568) { if (!this.ok()) return; this.tone(this.bus.sfx, base, this.t, 1.8, { vol, attack: 0.002, partials: [[1, 1, 'sine'], [2.76, 0.4, 'sine'], [5.4, 0.15, 'sine']], rev: 0.6 }); }
  chime() { if (!this.ok()) return; [0, 0.12, 0.24, 0.36].forEach((d, i) => this.tone(this.bus.sfx, [1318, 1568, 1976, 2637][i], this.t + d, 1.6, { vol: 0.07, attack: 0.002, partials: [[1, 1, 'sine'], [3, 0.2, 'sine']], rev: 0.8 })); }
  clink() { if (!this.ok()) return; [0, 0.05].forEach((d) => this.tone(this.bus.sfx, 2800 + Math.random() * 300, this.t + d, 0.5, { vol: 0.08, attack: 0.001, partials: [[1, 1, 'sine'], [1.53, 0.5, 'sine'], [2.4, 0.3, 'sine']], rev: 0.4 })); }
  coin() { if (!this.ok()) return; this.tone(this.bus.sfx, 1320, this.t, 0.18, { vol: 0.07, type: 'square', rev: 0.1 }); this.tone(this.bus.sfx, 1760, this.t + 0.08, 0.3, { vol: 0.06, type: 'square', rev: 0.1 }); }
  // Paying: coins sliding off the hand and a little register 'ka-ching'
  pay() {
    if (!this.ok()) return; const t0 = this.t;
    for (let i = 0; i < 4; i++) this.tone(this.bus.sfx, 2900 + Math.random() * 900, t0 + i * 0.045 + Math.random() * 0.015, 0.22, { vol: 0.05, attack: 0.001, partials: [[1, 1, 'sine'], [1.47, 0.6, 'sine'], [2.31, 0.35, 'sine']], rev: 0.2 });
    this.tone(this.bus.sfx, 2093, t0 + 0.22, 0.5, { vol: 0.06, attack: 0.002, partials: [[1, 1, 'sine'], [2.76, 0.35, 'sine']], rev: 0.35 });
    this.tone(this.bus.sfx, 2637, t0 + 0.3, 0.7, { vol: 0.055, attack: 0.002, partials: [[1, 1, 'sine'], [2.76, 0.3, 'sine']], rev: 0.4 });
  }
  // Tree shake: rustling branches and a bit of sliding snow
  rustle() {
    if (!this.ok()) return; const c = this.ctx, t0 = c.currentTime;
    for (let i = 0; i < 7; i++) {
      const t = t0 + i * 0.09 + Math.random() * 0.04, src = c.createBufferSource(); src.buffer = this.noise;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200 + Math.random() * 2500; f.Q.value = 0.8;
      const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      src.connect(f); f.connect(g); g.connect(this.bus.sfx); src.start(t, Math.random() * 1.5); src.stop(t + 0.18);
    }
    this.poof();
  }
  // soft bump of little bags landing in the snow
  thud() {
    if (!this.ok()) return; const c = this.ctx;
    for (let i = 0; i < 3; i++) { const t = c.currentTime + i * 0.11, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.09); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(g); g.connect(this.bus.sfx); o.start(t); o.stop(t + 0.14); }
    setTimeout(() => this.coin(), 380);
  }
  pop() { if (!this.ok()) return; this.tone(this.bus.sfx, 660, this.t, 0.12, { vol: 0.08, type: 'sine', rev: 0.1 }); }
  click() { if (!this.ok()) return; this.tone(this.bus.sfx, 900, this.t, 0.06, { vol: 0.04, type: 'sine', rev: 0 }); }
  // Eating: a quick run of crunchy chomps (blocky-game style), each with a little jaw thump
  nom() {
    if (!this.ok()) return; const c = this.ctx, t0 = c.currentTime;
    const n = 5;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * 0.19 + Math.random() * 0.02;
      const src = c.createBufferSource(); src.buffer = this.noise; src.playbackRate.value = 1.6 + Math.random() * 0.8;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + Math.random() * 1300; bp.Q.value = 0.9;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
      const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + 0.075 + Math.random() * 0.03);
      src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(this.bus.sfx); src.start(t, Math.random() * 1.5); src.stop(t + 0.12);
      // second grain right after for the 'crunch' texture
      const s2 = c.createBufferSource(); s2.buffer = this.noise; s2.playbackRate.value = 2.4;
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2600 + Math.random() * 800; f2.Q.value = 1.4;
      const g2 = c.createGain(); g2.gain.setValueAtTime(0, t + 0.03); g2.gain.linearRampToValueAtTime(0.14, t + 0.035); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      s2.connect(f2); f2.connect(g2); g2.connect(this.bus.sfx); s2.start(t + 0.03, Math.random() * 1.5); s2.stop(t + 0.1);
      const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(190 + Math.random() * 40, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.06);
      og.gain.setValueAtTime(0.09, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(og); og.connect(this.bus.sfx); o.start(t); o.stop(t + 0.08);
    }
  }
  // Drinking: a soft slurp at the rim, then three gulps (falling 'glug' tones with a wet bubble)
  sip() {
    if (!this.ok()) return; const c = this.ctx, t0 = c.currentTime;
    const sl = c.createBufferSource(); sl.buffer = this.noise; const lf = c.createBiquadFilter(); lf.type = 'bandpass'; lf.Q.value = 2.5;
    lf.frequency.setValueAtTime(700, t0); lf.frequency.linearRampToValueAtTime(1800, t0 + 0.22);
    const lg = c.createGain(); lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(0.08, t0 + 0.06); lg.gain.linearRampToValueAtTime(0, t0 + 0.24);
    sl.connect(lf); lf.connect(lg); lg.connect(this.bus.sfx); sl.start(t0); sl.stop(t0 + 0.26);
    for (let i = 0; i < 3; i++) {
      const t = t0 + 0.28 + i * 0.3 + Math.random() * 0.03;
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 900;
      const base = 260 - i * 18 + Math.random() * 20;
      o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * 0.55, t + 0.13);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      o.connect(f); f.connect(g); g.connect(this.bus.sfx); o.start(t); o.stop(t + 0.2);
      const b = c.createOscillator(), bg = c.createGain(); b.type = 'sine';
      b.frequency.setValueAtTime(500 + Math.random() * 200, t + 0.05); b.frequency.exponentialRampToValueAtTime(1100, t + 0.09);
      bg.gain.setValueAtTime(0, t + 0.05); bg.gain.linearRampToValueAtTime(0.035, t + 0.06); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      b.connect(bg); bg.connect(this.bus.sfx); b.start(t + 0.05); b.stop(t + 0.12);
    }
  }
  whoosh() { if (!this.ok()) return; const c = this.ctx, t = c.currentTime, src = c.createBufferSource(); src.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.2); const g = c.createGain(); g.gain.setValueAtTime(0.0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); src.connect(f); f.connect(g); g.connect(this.bus.sfx); src.start(t); src.stop(t + 0.3); }
  poof() { if (!this.ok()) return; const c = this.ctx, t = c.currentTime, src = c.createBufferSource(); src.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g = c.createGain(); g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); src.connect(f); f.connect(g); g.connect(this.bus.sfx); src.start(t); src.stop(t + 0.32); }
  sparkle() { if (!this.ok()) return; for (let i = 0; i < 7; i++) this.tone(this.bus.sfx, 1568 * Math.pow(2, [0, 4, 7, 12, 16, 19, 24][i] / 12), this.t + i * 0.07, 0.9, { vol: 0.045, attack: 0.002, partials: [[1, 1, 'sine'], [2, 0.3, 'sine']], rev: 0.7 }); }
  greet() { if (!this.ok()) return; this.tone(this.bus.sfx, 784, this.t, 0.4, { vol: 0.05, type: 'sine' }); this.tone(this.bus.sfx, 1046, this.t + 0.14, 0.5, { vol: 0.05, type: 'sine' }); }
  musicBox(vol = 1) { if (!this.ok()) return; let t = this.t + 0.05; for (const [n, d] of STILLE.slice(0, 14)) { this.box(this.bus.sfx, n, t, 0.07 * vol); t += d * 0.26; } }
  heart() { if (!this.ok()) return; this.tone(this.bus.sfx, 880, this.t, 0.3, { vol: 0.04, type: 'sine' }); this.tone(this.bus.sfx, 1320, this.t + 0.1, 0.4, { vol: 0.04, type: 'sine' }); }
  shutter() { if (!this.ok()) return; this.whoosh(); this.tone(this.bus.sfx, 2000, this.t, 0.05, { vol: 0.05, type: 'square', rev: 0 }); }
}

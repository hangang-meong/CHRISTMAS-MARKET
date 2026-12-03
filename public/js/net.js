// Networking: WebSocket to the authoritative Node server, with reconnection.
// Falls back to an in-browser server for the offline solo preview (no fake players).
export class Net {
  constructor() { this.handlers = new Map(); this.ws = null; this.local = null; this.open = false; this.backoff = 800; this.queue = []; this.mode = null; this.timeOffset = 0; this.wanted = null; }
  on(t, fn) { this.handlers.set(t, fn); }
  emit(m) { const h = this.handlers.get(m.t); if (h) h(m); const any = this.handlers.get('*'); if (any) any(m); }
  send(m) {
    if (this.local) return this.local.recv(m);
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m));
  }
  serverNow() { return Date.now() + this.timeOffset; }
  async connect(forceLocal) {
    if (!forceLocal && /^https?:$/.test(location.protocol)) {
      const ok = await this.tryWS(3500);
      if (ok) { this.mode = 'ws'; return 'ws'; }
    }
    await this.startLocal(); this.mode = 'local'; return 'local';
  }
  tryWS(timeout) {
    return new Promise((res) => {
      let done = false;
      try {
        const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
        const ws = new WebSocket(url);
        const to = setTimeout(() => { if (!done) { done = true; try { ws.close(); } catch {} res(false); } }, timeout);
        ws.onopen = () => { if (done) return; done = true; clearTimeout(to); this.attach(ws); res(true); };
        ws.onerror = () => { if (!done) { done = true; clearTimeout(to); res(false); } };
      } catch { res(false); }
    });
  }
  attach(ws) {
    this.ws = ws; this.open = true; this.backoff = 800;
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } this.emit(m); };
    ws.onclose = () => { this.open = false; this.emit({ t: '_down' }); setTimeout(() => this.reconnect(), this.backoff); this.backoff = Math.min(8000, this.backoff * 1.7); };
    clearInterval(this.pingT);
    this.pingT = setInterval(() => this.send({ t: 'ping', c: Date.now() }), 4000);
    this.send({ t: 'ping', c: Date.now() });
  }
  async reconnect() {
    if (this.open || this.kicked) return;
    const ok = await this.tryWS(4000);
    if (ok) this.emit({ t: '_up' }); else setTimeout(() => this.reconnect(), this.backoff);
  }
  handlePong(m) {
    const now = Date.now(), rtt = now - m.c, off = m.s + rtt / 2 - now;
    this.rtt = rtt;
    this.timeOffset = this.samples ? this.timeOffset * 0.8 + off * 0.2 : off; this.samples = (this.samples || 0) + 1;
  }
  async startLocal() {
    const [{ GameServer }] = await Promise.all([import('../shared/sim.js')]);
    const KEY = 'dn_local_store';
    let db = {}; try { db = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
    const store = {
      byTokenHash: (th) => { const r = Object.values(db).find((x) => x.th === th); return r ? JSON.parse(JSON.stringify(r)) : null; },
      put: (r) => { db[r.id] = JSON.parse(JSON.stringify(r)); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} },
    };
    const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((x) => 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 57]).join(''); };
    const gs = new GameServer({ store, hash: (t) => 'L' + t, randomId: rid, cfg: { angelFirst: 60000, angelEvery: 150000 } });
    const conn = { send: (o) => setTimeout(() => this.emit(JSON.parse(JSON.stringify(o))), 0), close() {} };
    gs.connect(conn);
    this.local = { recv: (m) => gs.message(conn, JSON.parse(JSON.stringify(m))) };
    setInterval(() => gs.tick(), 33);
    this.open = true;
  }
}

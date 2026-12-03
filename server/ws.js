// Minimal, dependency-free RFC 6455 WebSocket server (text frames, ping/pong, fragmentation, close).
import crypto from 'node:crypto';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_MSG = 64 * 1024;

export function attachWebSocket(server, path, onConnection) {
  server.on('upgrade', (req, socket) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname !== path || (req.headers.upgrade || '').toLowerCase() !== 'websocket') { socket.destroy(); return; }
    const key = req.headers['sec-websocket-key'];
    if (!key) { socket.destroy(); return; }
    const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
    socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
    socket.setNoDelay(true);
    onConnection(new WSConn(socket, req));
  });
}

class WSConn {
  constructor(socket, req) {
    this.socket = socket; this.req = req; this.buf = Buffer.alloc(0); this.frags = []; this.open = true;
    this.handlers = { message: [], close: [] };
    this.alive = true;
    socket.on('data', (d) => this.onData(d));
    socket.on('close', () => this.finish());
    socket.on('error', () => this.finish());
    this.pingTimer = setInterval(() => {
      if (!this.alive) { this.socket.destroy(); return; }
      this.alive = false; this.frame(0x9, Buffer.alloc(0));
    }, 25000);
  }
  on(ev, fn) { this.handlers[ev].push(fn); }
  finish() {
    if (!this.open) return;
    this.open = false; clearInterval(this.pingTimer);
    for (const f of this.handlers.close) f();
  }
  onData(d) {
    this.buf = Buffer.concat([this.buf, d]);
    while (this.buf.length >= 2) {
      const b0 = this.buf[0], b1 = this.buf[1];
      const fin = (b0 & 0x80) !== 0, op = b0 & 0x0f, masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f, off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); off = 10; }
      if (len > MAX_MSG) { this.close(); return; }
      if (!masked) { this.close(); return; } // clients must mask
      if (this.buf.length < off + 4 + len) return;
      const mask = this.buf.subarray(off, off + 4);
      const payload = Buffer.from(this.buf.subarray(off + 4, off + 4 + len));
      for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
      this.buf = this.buf.subarray(off + 4 + len);
      this.alive = true;
      if (op === 0x8) { this.close(); return; }
      if (op === 0x9) { this.frame(0xA, payload); continue; }
      if (op === 0xA) continue;
      if (op === 0x1 || op === 0x2 || op === 0x0) {
        this.frags.push(payload);
        if (this.frags.reduce((a, b) => a + b.length, 0) > MAX_MSG) { this.close(); return; }
        if (fin) {
          const msg = Buffer.concat(this.frags).toString('utf8'); this.frags = [];
          for (const f of this.handlers.message) f(msg);
        }
      }
    }
  }
  frame(op, payload) {
    if (!this.open || this.socket.destroyed) return;
    const len = payload.length;
    let head;
    if (len < 126) { head = Buffer.alloc(2); head[1] = len; }
    else if (len < 65536) { head = Buffer.alloc(4); head[1] = 126; head.writeUInt16BE(len, 2); }
    else { head = Buffer.alloc(10); head[1] = 127; head.writeBigUInt64BE(BigInt(len), 2); }
    head[0] = 0x80 | op;
    this.socket.write(Buffer.concat([head, payload]));
  }
  send(str) { this.frame(0x1, Buffer.from(str, 'utf8')); }
  close() {
    if (this.open) { try { this.frame(0x8, Buffer.alloc(0)); } catch {} }
    this.socket.end(); setTimeout(() => this.socket.destroy(), 500);
    this.finish();
  }
}

// DOMNACHT server: static files + WebSocket multiplayer + SQLite persistence. No npm dependencies.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { attachWebSocket } from './ws.js';
import { openStore } from './store.js';
import { GameServer } from '../shared/sim.js';

process.removeAllListeners('warning');
process.on('warning', (w) => { if (w.name !== 'ExperimentalWarning') console.warn(w); });

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.resolve(ROOT, process.env.DATA_DIR || 'data');
const SECRET = process.env.TOKEN_PEPPER || 'domnacht-dev-pepper';

const store = await openStore(DATA_DIR);
const gs = new GameServer({
  store,
  hash: (t) => crypto.createHmac('sha256', SECRET).update(t).digest('hex'),
  randomId: (n) => crypto.randomBytes(Math.ceil(n * 0.75) + 2).toString('base64url').slice(0, n),
  cfg: {
    angelFirst: Number(process.env.ANGEL_FIRST_MS || 120000),
    angelEvery: Number(process.env.ANGEL_EVERY_MS || 180000),
    ...(process.env.MARKET_CYCLE_MS ? { cycle: Number(process.env.MARKET_CYCLE_MS) } : {}),
    ...(process.env.GOLD_CHANCE ? { goldChance: Number(process.env.GOLD_CHANCE) } : {}),
    ...(process.env.TREE_SHAKE_MS ? { treeShakeMs: Number(process.env.TREE_SHAKE_MS) } : {}),
    ...(process.env.TREE_GIFT_CHANCE ? { treeGiftChance: Number(process.env.TREE_GIFT_CHANCE) } : {}),
    ...(process.env.DOG_MIN_MS ? { dogMin: Number(process.env.DOG_MIN_MS), dogMax: Number(process.env.DOG_MIN_MS) * 1.5 } : {}),
    ...(process.env.NPC_MIN_MS ? { npcMin: Number(process.env.NPC_MIN_MS), npcMax: Number(process.env.NPC_MIN_MS) * 1.5 } : {}),
  },
});
setInterval(() => gs.tick(), 33);

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const ALLOWED = [path.join(ROOT, 'public'), path.join(ROOT, 'shared')];

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, rooms: gs.rooms.size, store: store.kind })); }
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || p.startsWith('/r/')) p = '/index.html';
  const file = p.startsWith('/shared/') ? path.join(ROOT, p) : path.join(ROOT, 'public', p);
  const norm = path.normalize(file);
  if (!ALLOWED.some((a) => norm.startsWith(a + path.sep))) { res.writeHead(403); return res.end(); }
  fs.readFile(norm, (err, data) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, {
      'content-type': MIME[path.extname(norm)] || 'application/octet-stream',
      'cache-control': process.env.NODE_ENV === 'production' ? 'public, max-age=300' : 'no-cache',
      'x-content-type-options': 'nosniff',
    });
    res.end(data);
  });
});

attachWebSocket(server, '/ws', (ws) => {
  const conn = { send: (o) => ws.send(JSON.stringify(o)), close: () => ws.close() };
  gs.connect(conn);
  ws.on('message', (m) => gs.message(conn, m));
  ws.on('close', () => gs.disconnect(conn));
});

server.listen(PORT, HOST, () => console.log(`DOMNACHT läuft auf http://localhost:${PORT}  (store: ${store.kind})`));
const shutdown = () => { gs.flush(true); store.close(); process.exit(0); };
process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);

// Persistent player storage: built-in node:sqlite when available, JSON file fallback.
import fs from 'node:fs';
import path from 'node:path';

export async function openStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(path.join(dir, 'domnacht.sqlite'));
    db.exec(`PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, th TEXT UNIQUE NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL);`);
    const qTh = db.prepare('SELECT data FROM players WHERE th = ?');
    const qPut = db.prepare('INSERT INTO players (id, th, data, updated) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated = excluded.updated');
    const qCount = db.prepare('SELECT COUNT(*) AS n FROM players');
    return {
      kind: 'sqlite',
      byTokenHash(th) { const r = qTh.get(th); return r ? JSON.parse(r.data) : null; },
      put(rec) { qPut.run(rec.id, rec.th, JSON.stringify(rec), Date.now()); },
      count() { return qCount.get().n; },
      close() { db.close(); },
    };
  } catch (e) {
    const file = path.join(dir, 'players.json');
    let all = {};
    try { all = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
    let timer = null;
    const save = () => { timer = null; fs.writeFileSync(file + '.tmp', JSON.stringify(all)); fs.renameSync(file + '.tmp', file); };
    return {
      kind: 'json',
      byTokenHash(th) { const r = Object.values(all).find((x) => x.th === th); return r ? JSON.parse(JSON.stringify(r)) : null; },
      put(rec) { all[rec.id] = JSON.parse(JSON.stringify(rec)); if (!timer) timer = setTimeout(save, 500); },
      count() { return Object.keys(all).length; },
      close() { if (timer) { clearTimeout(timer); save(); } },
    };
  }
}

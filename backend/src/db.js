import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.js';

mkdirSync(dirname(config.dbPath), { recursive: true });

export const db = new Database(config.dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS brands (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    business_type   TEXT,
    primary_color   TEXT,
    secondary_color TEXT,
    tone            TEXT,
    logo_url        TEXT,
    created_at      TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS generations (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    brand_id     INTEGER REFERENCES brands(id),
    brief        TEXT NOT NULL,
    prompt       TEXT,
    headline     TEXT,
    subheadline  TEXT,
    badge        TEXT,
    copy_source  TEXT,
    image_url    TEXT,
    model        TEXT,
    status       TEXT DEFAULT 'pending',
    cost_usd     REAL DEFAULT 0,
    created_at   TEXT DEFAULT (datetime('now'))
  );
`);

// Eski DB'leri yükselt (sütun yoksa ekle)
const cols = db.prepare('PRAGMA table_info(generations)').all().map((c) => c.name);
for (const [name, type] of [
  ['headline', 'TEXT'], ['subheadline', 'TEXT'], ['badge', 'TEXT'], ['copy_source', 'TEXT'],
]) {
  if (!cols.includes(name)) db.exec(`ALTER TABLE generations ADD COLUMN ${name} ${type}`);
}

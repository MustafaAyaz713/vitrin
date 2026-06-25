import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.js';

mkdirSync(dirname(config.dbPath), { recursive: true });

export const db = new Database(config.dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    email          TEXT,
    plan           TEXT DEFAULT 'trial',
    credits        INTEGER DEFAULT 0,
    trial_granted  INTEGER DEFAULT 0,
    created_at     TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS credit_ledger (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER REFERENCES users(id),
    delta       INTEGER NOT NULL,
    reason      TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS brands (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER REFERENCES users(id),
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
    user_id      INTEGER REFERENCES users(id),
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
function ensureColumns(table, defs) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  for (const [name, type] of defs) {
    if (!cols.includes(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
  }
}
ensureColumns('generations', [
  ['user_id', 'INTEGER'], ['headline', 'TEXT'], ['subheadline', 'TEXT'],
  ['badge', 'TEXT'], ['copy_source', 'TEXT'],
]);
ensureColumns('brands', [['user_id', 'INTEGER']]);

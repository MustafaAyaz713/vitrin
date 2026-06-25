import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.js';

// data/ klasörünü garantiye al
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
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    brand_id    INTEGER REFERENCES brands(id),
    brief       TEXT NOT NULL,
    prompt      TEXT NOT NULL,
    image_url   TEXT,
    model       TEXT,
    status      TEXT DEFAULT 'pending',
    cost_usd    REAL DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now'))
  );
`);

import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'

const globalForDb = globalThis as unknown as { grandproDb?: Database.Database }

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
`

function resolveDataDir() {
  // Vercel's filesystem is read-only except /tmp (which is ephemeral per instance).
  return process.env.VERCEL ? '/tmp' : path.join(process.cwd(), 'data')
}

export function getDb() {
  if (!globalForDb.grandproDb) {
    const dir = resolveDataDir()
    fs.mkdirSync(dir, { recursive: true })
    const db = new Database(path.join(dir, 'grandpro.db'))
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    db.exec(SCHEMA)
    db.prepare('DELETE FROM sessions WHERE expires_at <= unixepoch()').run()
    globalForDb.grandproDb = db
  }
  return globalForDb.grandproDb
}

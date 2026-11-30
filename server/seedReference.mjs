import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes, createHmac } from 'node:crypto'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'data')

const TABLES = [
  'districts',
  'crops',
  'perils',
  'channels',
  'timeline_rules',
  'ready_items',
  'call_scripts',
  'faqs',
]

export function migrateSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS districts (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS crops (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS perils (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS channels (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS timeline_rules (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS ready_items (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS call_scripts (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS faqs (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS anchors (
      hash TEXT PRIMARY KEY,
      signed_at TEXT NOT NULL,
      signature TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `)
}

function loadJson(name) {
  const path = join(dataDir, `${name}.json`)
  if (!existsSync(path)) return []
  return JSON.parse(readFileSync(path, 'utf8'))
}

export function seedReference(db) {
  const flag = db.prepare(`SELECT value FROM meta WHERE key = 'reference_seeded'`).get()
  if (flag?.value === '3') return
  for (const table of TABLES) {
    const rows = loadJson(table)
    const stmt = db.prepare(`INSERT OR REPLACE INTO ${table} (id, payload) VALUES (?, ?)`)
    for (const row of rows) {
      const id = String(row.id)
      stmt.run(id, JSON.stringify(row))
    }
  }
  db.prepare(`INSERT INTO meta (key, value) VALUES ('reference_seeded', '3')
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`).run()
}

export function anchorKeyPath(dataDirPath) {
  return join(dataDirPath, 'anchor.key')
}

export function loadAnchorKey(dataDirPath) {
  const path = anchorKeyPath(dataDirPath)
  mkdirSync(dataDirPath, { recursive: true })
  if (!existsSync(path)) {
    writeFileSync(path, randomBytes(32).toString('hex'), { mode: 0o600 })
  }
  return readFileSync(path, 'utf8').trim()
}

export function signHash(key, hash, at) {
  const payload = `${hash}.${at}`
  return createHmac('sha256', key).update(payload).digest('hex')
}

export function verifyHash(key, hash, at, signature) {
  const expected = signHash(key, hash, at)
  return expected === signature
}
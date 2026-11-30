import { createServer } from 'node:http'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { extractNullsOnly, loadParser } from './extract.mjs'

const MAX_BODY = 2_000_000

export function seedDemoProfiles(db) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM profiles').get()
  if (count.n > 0) return
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO profiles (id, name, mobile, policy_number, bank_branch, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run('demo-farmer', 'डेमो डेटा — राजू पाटील', '9876543210', 'MH-WARDHA-1001', 'वर्धा', now)
  db.prepare(
    `INSERT INTO meta (key, value) VALUES ('active-profile', 'demo-farmer')`,
  ).run()
}

export function openDb(file) {
  mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL DEFAULT '',
      policy_number TEXT,
      bank_branch TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cases (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL,
      sha256 TEXT NOT NULL,
      captured_at TEXT NOT NULL,
      mime TEXT NOT NULL,
      bytes BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `)
  db.prepare(`DELETE FROM profiles WHERE id = 'operator-1'`).run()
  seedDemoProfiles(db)
  return db
}

function send(res, status, body) {
  const raw = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(raw)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(new Error('too-large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (!chunks.length) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new Error('bad-json'))
      }
    })
    req.on('error', reject)
  })
}

function profileRow(row) {
  if (!row) return undefined
  return {
    id: row.id,
    name: row.name,
    mobile: row.mobile,
    policyNumber: row.policy_number ?? '',
    bankBranch: row.bank_branch ?? '',
  }
}

function validMobile(value) {
  return value === '' || /^\d{10}$/.test(String(value))
}

export function createApp(db) {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    const path = url.pathname
    try {
      if (req.method === 'GET' && path === '/api/health') {
        const profiles = db.prepare('SELECT COUNT(*) AS n FROM profiles').get()
        const cases = db.prepare('SELECT COUNT(*) AS n FROM cases').get()
        send(res, 200, { ok: true, store: 'sqlite', profiles: profiles.n, cases: cases.n })
        return
      }

      if (req.method === 'POST' && path === '/api/extract') {
        const started = Date.now()
        const body = await readBody(req)
        const text = String(body.text ?? '').slice(0, 4000)
        if (!text.trim()) {
          send(res, 400, { error: 'no-text' })
          return
        }
        await loadParser()
        const known = body.known && typeof body.known === 'object' ? body.known : {}
        const fill = extractNullsOnly(text, known)
        if (Date.now() - started > 4000) {
          send(res, 504, { error: 'timeout' })
          return
        }
        send(res, 200, fill)
        return
      }

      if (req.method === 'GET' && path === '/api/profiles') {
        const rows = db.prepare('SELECT * FROM profiles ORDER BY created_at').all()
        send(res, 200, rows.map(profileRow))
        return
      }

      const oneProfile = path.match(/^\/api\/profiles\/([^/]+)$/)
      if (req.method === 'GET' && oneProfile) {
        const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(oneProfile[1])
        if (!row) {
          send(res, 404, { error: 'profile-not-found' })
          return
        }
        send(res, 200, profileRow(row))
        return
      }

      if (req.method === 'PUT' && path === '/api/profiles') {
        const body = await readBody(req)
        const name = String(body.name ?? '').trim().slice(0, 80)
        const mobile = String(body.mobile ?? '').replace(/\D/g, '').slice(0, 10)
        if (!name || !validMobile(mobile)) {
          send(res, 400, { error: 'invalid-profile' })
          return
        }
        const id = String(body.id ?? crypto.randomUUID())
        const now = new Date().toISOString()
        db.prepare(
          `INSERT INTO profiles (id, name, mobile, policy_number, bank_branch, created_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             name = excluded.name,
             mobile = excluded.mobile,
             policy_number = excluded.policy_number,
             bank_branch = excluded.bank_branch`,
        ).run(
          id,
          name,
          mobile,
          String(body.policyNumber ?? '').slice(0, 40),
          String(body.bankBranch ?? '').slice(0, 80),
          now,
        )
        send(res, 200, profileRow(db.prepare('SELECT * FROM profiles WHERE id = ?').get(id)))
        return
      }

      if (req.method === 'GET' && path === '/api/active-profile') {
        const row = db.prepare(`SELECT value FROM meta WHERE key = 'active-profile'`).get()
        send(res, 200, { id: row?.value ?? '' })
        return
      }

      if (req.method === 'PUT' && path === '/api/active-profile') {
        const body = await readBody(req)
        const id = String(body.id ?? '')
        if (id && !db.prepare('SELECT id FROM profiles WHERE id = ?').get(id)) {
          send(res, 404, { error: 'profile-not-found' })
          return
        }
        db.prepare(
          `INSERT INTO meta (key, value) VALUES ('active-profile', ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        ).run(id)
        send(res, 200, { id })
        return
      }

      if (req.method === 'GET' && path === '/api/cases') {
        const profileId = url.searchParams.get('profileId') ?? ''
        const rows = profileId
          ? db
              .prepare('SELECT payload FROM cases WHERE profile_id = ? ORDER BY created_at DESC')
              .all(profileId)
          : db.prepare('SELECT payload FROM cases ORDER BY created_at DESC').all()
        send(res, 200, rows.map((row) => JSON.parse(row.payload)))
        return
      }

      const oneCase = path.match(/^\/api\/cases\/([^/]+)$/)
      if (oneCase && req.method === 'GET') {
        const row = db.prepare('SELECT payload FROM cases WHERE id = ?').get(oneCase[1])
        if (!row) {
          send(res, 404, { error: 'case-not-found' })
          return
        }
        send(res, 200, JSON.parse(row.payload))
        return
      }

      if (oneCase && req.method === 'PUT') {
        const body = await readBody(req)
        if (!body.id || !body.profileId || !body.eventTimeIso) {
          send(res, 400, { error: 'invalid-case' })
          return
        }
        if (body.mobile && !validMobile(String(body.mobile))) {
          send(res, 400, { error: 'invalid-mobile' })
          return
        }
        if (body.ticket && !/^[A-Za-z0-9]{4,30}$/.test(String(body.ticket))) {
          send(res, 400, { error: 'invalid-ticket' })
          return
        }
        delete body.blob
        delete body.gps
        delete body.aadhaar
        delete body.accountNumber
        db.prepare(
          `INSERT INTO cases (id, profile_id, payload, created_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, profile_id = excluded.profile_id`,
        ).run(body.id, body.profileId, JSON.stringify(body), body.createdAt ?? new Date().toISOString())
        send(res, 200, body)
        return
      }

      const photos = path.match(/^\/api\/cases\/([^/]+)\/photos$/)
      if (photos && req.method === 'POST') {
        const body = await readBody(req)
        if (!body.sha256 || !body.base64) {
          send(res, 400, { error: 'invalid-photo' })
          return
        }
        const id = String(body.id ?? crypto.randomUUID())
        db.prepare(
          `INSERT INTO photos (id, case_id, sha256, captured_at, mime, bytes)
           VALUES (?, ?, ?, ?, ?, ?)`,
        ).run(
          id,
          photos[1],
          String(body.sha256),
          String(body.capturedAt ?? new Date().toISOString()),
          'image/jpeg',
          Buffer.from(String(body.base64), 'base64'),
        )
        send(res, 200, { id, sha256: body.sha256 })
        return
      }

      if (req.method === 'DELETE' && path === '/api/data') {
        db.exec('DELETE FROM photos; DELETE FROM cases; DELETE FROM profiles; DELETE FROM meta;')
        seedDemoProfiles(db)
        send(res, 200, { ok: true })
        return
      }

      send(res, 404, { error: 'not-found' })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'error'
      send(res, message === 'too-large' || message === 'bad-json' ? 400 : 500, { error: message })
    }
  })
}

function isMain() {
  return process.argv[1] && process.argv[1].endsWith('index.mjs')
}

if (isMain()) {
  const file = process.env.BIMABOL_DB || 'data/bimabol.sqlite'
  const port = Number(process.env.PORT || 8787)
  const db = openDb(file)
  const server = createApp(db)
  server.listen(port, '0.0.0.0', () => {
    console.log(`BimaBol API sqlite ${file} on ${port}`)
  })
}

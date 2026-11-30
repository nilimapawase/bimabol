import { createServer } from 'node:http'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { extractNullsOnly, loadParser } from './extract.mjs'
import {
  migrateSchema,
  seedReference,
  loadAnchorKey,
  signHash,
  verifyHash,
} from './seedReference.mjs'
import { matchFaq } from './faqMatch.mjs'

const MAX_BODY = 64_000
const RATE_WINDOW_MS = 60_000
const RATE_MAX = 120
const REFERENCE_TABLES = new Set([
  'districts',
  'crops',
  'perils',
  'channels',
  'timeline',
  'timeline_rules',
  'scripts',
  'call_scripts',
  'ready',
  'ready_items',
  'insurers',
  'faqs',
])

const rateMap = new Map()

function allowRate(ip) {
  const now = Date.now()
  let row = rateMap.get(ip)
  if (!row || now - row.start > RATE_WINDOW_MS) {
    row = { start: now, n: 0 }
    rateMap.set(ip, row)
  }
  row.n += 1
  return row.n <= RATE_MAX
}

export function openDb(file) {
  mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  migrateSchema(db)
  seedReference(db)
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

function tableName(short) {
  if (short === 'timeline') return 'timeline_rules'
  if (short === 'scripts') return 'call_scripts'
  if (short === 'ready') return 'ready_items'
  return short
}

function listReference(db, table) {
  const rows = db.prepare(`SELECT payload FROM ${table} ORDER BY id`).all()
  return rows.map((r) => JSON.parse(r.payload))
}

function allFaqs(db) {
  return listReference(db, 'faqs')
}

export function createApp(db, opts = {}) {
  const dataDir = opts.dataDir ?? dirname(db.filename ?? '')
  const anchorKey = () => loadAnchorKey(dataDir)
  return createServer(async (req, res) => {
    const ip = req.socket.remoteAddress ?? 'local'
    if (!allowRate(ip)) {
      send(res, 429, { error: 'rate-limit' })
      return
    }
    const url = new URL(req.url ?? '/', 'http://localhost')
    const path = url.pathname
    try {
      if (req.method === 'GET' && path === '/api/health') {
        const faqs = db.prepare('SELECT COUNT(*) AS n FROM faqs').get()
        send(res, 200, { ok: true, store: 'reference', faqs: faqs.n })
        return
      }

      const ref = path.match(/^\/api\/reference\/([a-z_]+)$/)
      if (req.method === 'GET' && ref) {
        const raw = ref[1]
        if (!REFERENCE_TABLES.has(raw)) {
          send(res, 404, { error: 'unknown-table' })
          return
        }
        const table = tableName(raw)
        if (!['faqs', 'districts', 'crops', 'perils', 'channels', 'timeline_rules', 'call_scripts', 'ready_items'].includes(table)) {
          send(res, 200, [])
          return
        }
        send(res, 200, listReference(db, table))
        return
      }

      if (req.method === 'GET' && path === '/api/faq') {
        const q = url.searchParams.get('q') ?? ''
        const m = matchFaq(q, allFaqs(db))
        if (!m) {
          send(res, 200, { match: false })
          return
        }
        send(res, 200, {
          match: true,
          confidence: m.confidence,
          answer: m.faq,
        })
        return
      }

      if (req.method === 'POST' && path === '/api/voice/answer') {
        const body = await readBody(req)
        const text = String(body.text ?? '').slice(0, 500)
        const lang = String(body.lang ?? 'mr-IN')
        const m = matchFaq(text, allFaqs(db))
        if (!m) {
          send(res, 200, {
            confidence: 0,
            answer: null,
            lang,
            fallback: 'no-answer',
          })
          return
        }
        const f = m.faq
        const answer = lang.startsWith('en')
          ? f.answer_en ?? f.answer_mr
          : lang.startsWith('hi')
            ? f.answer_hi ?? f.answer_mr
            : f.answer_mr
        send(res, 200, {
          confidence: m.confidence,
          answer,
          sources: [{ url: f.source_url, verified_on: f.verified_on, name: f.source_name }],
          lang,
        })
        return
      }

      if (req.method === 'POST' && path === '/api/anchor') {
        const body = await readBody(req)
        const keys = body && typeof body === 'object' ? Object.keys(body) : []
        const hash = String(body?.hash ?? '').toLowerCase()
        if (keys.length !== 1 || keys[0] !== 'hash' || !/^[a-f0-9]{64}$/.test(hash)) {
          send(res, 400, { error: 'invalid-hash' })
          return
        }
        const signedAt = new Date().toISOString()
        const key = anchorKey()
        const signature = signHash(key, hash, signedAt)
        db.prepare(
          `INSERT INTO anchors (hash, signed_at, signature) VALUES (?, ?, ?)
           ON CONFLICT(hash) DO UPDATE SET signed_at = excluded.signed_at, signature = excluded.signature`,
        ).run(hash, signedAt, signature)
        send(res, 200, { hash, signedAt, signature })
        return
      }

      if (req.method === 'GET' && path === '/api/anchor/verify') {
        const hash = String(url.searchParams.get('hash') ?? '').toLowerCase()
        const signature = String(url.searchParams.get('sig') ?? '')
        const row = db.prepare('SELECT signed_at, signature FROM anchors WHERE hash = ?').get(hash)
        if (!row) {
          send(res, 404, { error: 'not-found' })
          return
        }
        const ok = verifyHash(anchorKey(), hash, row.signed_at, signature || row.signature)
        send(res, 200, { valid: ok, signedAt: row.signed_at })
        return
      }

      if (req.method === 'POST' && path === '/api/extract') {
        const started = Date.now()
        const body = await readBody(req)
        if (!process.env.EXTRACT_MODEL_KEY) {
          send(res, 200, { error: 'key not set' })
          return
        }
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

      if (req.method === 'POST' && path === '/api/stt') {
        if (!process.env.SARVAM_API_KEY) {
          send(res, 501, { error: 'key-not-set' })
          return
        }
        send(res, 501, { error: 'not-implemented' })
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
  const file = process.env.BIMABOL_DB || join(process.cwd(), 'data', 'bimabol.sqlite')
  const port = Number(process.env.PORT || 8787)
  const db = openDb(file)
  const dataDir = dirname(file)
  const server = createApp(db, { dataDir })
  server.listen(port, '0.0.0.0', () => {
    console.log(`BimaBol reference API ${file} on ${port}`)
  })
}
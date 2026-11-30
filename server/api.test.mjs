import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createApp, openDb } from './index.mjs'

async function listen(server) {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return server.address().port
}

test('reference API health, faq, anchor', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'bimabol-'))
  const db = openDb(join(dir, 't.sqlite'))
  const server = createApp(db, { dataDir: dir })
  const port = await listen(server)
  const base = `http://127.0.0.1:${port}`

  const health = await fetch(`${base}/api/health`).then((r) => r.json())
  assert.equal(health.store, 'reference')
  assert.ok(health.faqs >= 40)

  const crops = await fetch(`${base}/api/reference/crops`).then((r) => r.json())
  assert.ok(crops.length >= 5)

  const faq = await fetch(`${base}/api/faq?q=${encodeURIComponent('१४४४७ ला काय सांगू')}`).then((r) => r.json())
  assert.equal(faq.match, true)

  const voice = await fetch(`${base}/api/voice/answer`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: '७२ तास कधी सुरू', lang: 'mr-IN' }),
  }).then((r) => r.json())
  assert.ok(voice.confidence > 0.3)

  const hash = 'a'.repeat(64)
  const anchor = await fetch(`${base}/api/anchor`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ hash }),
  }).then((r) => r.json())
  assert.ok(anchor.signature)

  const verify = await fetch(
    `${base}/api/anchor/verify?hash=${hash}&sig=${anchor.signature}`,
  ).then((r) => r.json())
  assert.equal(verify.valid, true)

  const stt = await fetch(`${base}/api/stt`, { method: 'POST' })
  assert.equal(stt.status, 501)

  const hi = await fetch(`${base}/api/voice/answer`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'समय निकल गया', lang: 'hi-IN' }),
  }).then((r) => r.json())
  assert.match(hi.answer, /१४४४७/)

  const badHash = await fetch(`${base}/api/anchor`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ hash: 'not-a-hash', name: 'secret' }),
  })
  assert.equal(badHash.status, 400)

  const farmerPayload = await fetch(`${base}/api/anchor`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      hash,
      name: 'राम',
      mobile: '9820012345',
      policy: 'MH-1',
      crop: 'soybean',
      village: 'खेडगाव',
      photo: 'abc',
    }),
  })
  assert.equal(farmerPayload.status, 400)

  const extract = await fetch(`${base}/api/extract`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'आज सकाळी गारपीट, सोयाबीन, खेडगाव' }),
  }).then((r) => r.json())
  assert.equal(extract.error, 'key not set')

  const badProfile = await fetch(`${base}/api/profiles`)
  assert.equal(badProfile.status, 404)

  server.close()
  db.close()
})
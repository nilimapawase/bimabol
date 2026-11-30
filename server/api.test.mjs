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

test('sqlite stores a real profile and case', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'bimabol-'))
  const db = openDb(join(dir, 't.sqlite'))
  const server = createApp(db)
  const port = await listen(server)
  const base = `http://127.0.0.1:${port}`

  const health = await fetch(`${base}/api/health`).then((r) => r.json())
  assert.equal(health.store, 'sqlite')

  const profile = await fetch(`${base}/api/profiles`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: 'p1', name: 'सुनिता कदम', mobile: '9876543210', bankBranch: 'वर्धा' }),
  }).then((r) => r.json())
  assert.equal(profile.name, 'सुनिता कदम')

  const bad = await fetch(`${base}/api/profiles`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: 'p2', name: 'x', mobile: '123' }),
  })
  assert.equal(bad.status, 400)

  const saved = {
    id: 'c1',
    profileId: 'p1',
    createdAt: '2026-11-30T06:00:00+05:30',
    forOtherFarmer: false,
    mobile: '9876543210',
    village: 'खेडगाव',
    crop: 'soybean',
    loss: 'hail',
    eventTimeIso: '2026-11-30T06:00:00+05:30',
    evidence: { photos: false, policy: false, passbook: false, witness: false, survey: false },
    events: [],
  }
  const put = await fetch(`${base}/api/cases/c1`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(saved),
  })
  assert.equal(put.status, 200)

  const got = await fetch(`${base}/api/cases/c1`).then((r) => r.json())
  assert.equal(got.village, 'खेडगाव')
  const list = await fetch(`${base}/api/cases?profileId=p1`).then((r) => r.json())
  assert.equal(list.length, 1)

  const extract = await fetch(`${base}/api/extract`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      text: 'आज सकाळी गारपीट, सोयाबीन, खेडगाव',
      known: { village: 'खेडगाव' },
    }),
  }).then((r) => r.json())
  assert.equal(extract.village, undefined)
  assert.equal(extract.crop, 'soybean')

  server.close()
  db.close()
})

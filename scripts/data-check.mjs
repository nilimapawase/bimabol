import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
const required = ['source_url', 'verified_on']
const tables = readdirSync(dataDir).filter((f) => f.endsWith('.json'))
const maxAgeDays = 120
let failed = false

for (const file of tables) {
  const rows = JSON.parse(readFileSync(join(dataDir, file), 'utf8'))
  if (!Array.isArray(rows)) {
    console.error(file, 'not array')
    failed = true
    continue
  }
  for (const row of rows) {
    for (const key of required) {
      if (!row[key]) {
        console.error(file, row.id ?? row, 'missing', key)
        failed = true
      }
    }
    const age = (Date.now() - Date.parse(row.verified_on)) / 86400000
    if (age > maxAgeDays) {
      console.error(file, row.id, 'verified_on too old')
      failed = true
    }
  }
}

const faqRows = JSON.parse(readFileSync(join(dataDir, 'faqs.json'), 'utf8'))
if (faqRows.length < 40) {
  console.error('faqs < 40')
  failed = true
}

process.exit(failed ? 1 : 0)
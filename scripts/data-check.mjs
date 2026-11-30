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
for (const row of faqRows) {
  for (const key of ['answer_mr', 'answer_hi', 'answer_en', 'intents_mr', 'intents_hi', 'intents_en']) {
    const value = row[key]
    const empty = value == null || (Array.isArray(value) ? value.length === 0 : String(value).trim() === '')
    if (empty) {
      console.error('faqs', row.id, 'missing', key)
      failed = true
    }
  }
  if (row.answer_mr && !/[\u0900-\u097F]/.test(row.answer_mr)) {
    console.error('faqs', row.id, 'answer_mr not Devanagari')
    failed = true
  }
  if (row.answer_hi && !/[\u0900-\u097F]/.test(row.answer_hi)) {
    console.error('faqs', row.id, 'answer_hi not Devanagari')
    failed = true
  }
  if (row.answer_en && !/[A-Za-z]{3,}/.test(row.answer_en)) {
    console.error('faqs', row.id, 'answer_en not English')
    failed = true
  }
}

process.exit(failed ? 1 : 0)
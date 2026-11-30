import { writeFileSync } from 'node:fs'

const sections = [
  [
    'Problem and solution',
    'Under PMFBY, farmers must report localised crop loss within 72 hours. Late intimation is a common rejection reason. BimaBol is a Marathi-first voice app: speak the loss, confirm a record, see a conservative 72-hour clock, get the words for helpline 14447, save the SMS ticket, and keep evidence on the phone. It does not file claims.',
  ],
  [
    'Who it is for and how many',
    'Insured smallholders in Maharashtra, family members, and service-centre operators. Press reports put unseasonal rain and hail at about 204,835 hectares across 29 districts (14 March to 2 April 2026) and 61,004 hectares across 27 districts in May and June 2026. Not all of that land was insured. There is no count of farmers who miss the 72-hour window. No pilot users yet. The figures below are targets, not results.',
  ],
  [
    'What it depends on, and if it gets costly or stops',
    'No paid API and no login. Hosting is a static site plus an optional local SQLite API, so cost per user stays near zero. Web Speech needs a network because the browser vendor recognises speech. If speech fails, large buttons still complete the steps. Helpline numbers and rules can change. 14447, the Crop Insurance App, the bank, and the agriculture office remain the official route.',
  ],
  [
    'Launch plan',
    'Time the same steps with 5 to 10 farmers first. A later pilot target is about 30 insured farmers in one district, helped by family or a service centre: at least 24 save a 14447 ticket within 24 hours of speaking, and at least 27 confirmed records contain crop, village, loss, and time. No farmer has used it yet.',
  ],
]

function wrap(text, width) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (next.length > width) {
      if (line) lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function esc(value) {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

const commands = ['BT', '/F2 18 Tf', '50 760 Td', `(${esc('BimaBol (72 hours) pitch deck')}) Tj`]
let y = 724
for (const [title, body] of sections) {
  commands.push('/F2 13 Tf', `1 0 0 1 50 ${y} Tm`, `(${esc(title)}) Tj`)
  y -= 20
  commands.push('/F1 11 Tf')
  for (const line of wrap(body, 88)) {
    commands.push(`1 0 0 1 50 ${y} Tm`, `(${esc(line)}) Tj`)
    y -= 15
  }
  y -= 16
}
commands.push('ET')
const stream = commands.join('\n')

const objects = []
function add(body) {
  objects.push(body)
  return objects.length
}
const font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
const fontBold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>')
const contents = add(`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`)
const page = add(
  `<< /Type /Page /Parent PAGES 0 R /MediaBox [0 0 612 792] /Contents ${contents} 0 R /Resources << /Font << /F1 ${font} 0 R /F2 ${fontBold} 0 R >> >> >>`,
)
const pages = add(`<< /Type /Pages /Kids [${page} 0 R] /Count 1 >>`)
const catalog = add(`<< /Type /Catalog /Pages ${pages} 0 R >>`)
const pageBody = objects[page - 1].replace('PAGES', String(pages))
objects[page - 1] = pageBody

let pdf = '%PDF-1.4\n'
const offsets = [0]
for (let i = 0; i < objects.length; i++) {
  offsets.push(Buffer.byteLength(pdf))
  pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`
}
const xref = Buffer.byteLength(pdf)
pdf += `xref\n0 ${objects.length + 1}\n`
pdf += '0000000000 65535 f \n'
for (let i = 1; i < offsets.length; i++) {
  pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`
writeFileSync('docs/BimaBol-deck.pdf', pdf)
console.log('wrote docs/BimaBol-deck.pdf', Buffer.byteLength(pdf))

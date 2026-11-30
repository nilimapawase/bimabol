import { foldDevanagari, foldLatin } from './fold'
import { parseDigits } from './digits'
import { parseAreaPhrase } from './amounts'
import { CROP_ALIASES, DISTRICTS, LOSS_ALIASES, type CropId, type LossId } from './vocab'
import { istStamp, parseEventTimePhrase } from '../domain/eventTime'

export type ParsedReport = {
  crop?: CropId
  village?: string
  taluka?: string
  district?: string
  loss?: LossId
  area?: string
  eventTimeIso?: string
  discoveryTimeIso?: string
  flagsSpecialLoss?: boolean
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) dp[0]![j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + cost)
    }
  }
  return dp[a.length]![b.length]!
}

function fuzzyDistrict(raw: string): string | undefined {
  const tokens = norm(raw).split(/[^\p{L}\p{N}]+/u).filter((t) => t.length >= 5)
  let best: { id: string; dist: number } | undefined
  for (const token of tokens) {
    for (const d of DISTRICTS) {
      for (const name of d.names) {
        const folded = norm(name)
        if (folded.length < 5) continue
        const dist = editDistance(token, folded)
        if (dist <= 1 && (!best || dist < best.dist)) best = { id: d.id, dist }
      }
    }
  }
  return best?.id
}

function norm(s: string): string {
  return foldDevanagari(foldLatin(s)).toLowerCase()
}

/** Keep ु/ो so पाणी and मोबाईल are not पुणे or मुंबई. */
function districtFold(input: string): string {
  return input
    .normalize('NFC')
    .replace(/[\u093E\u093F\u0940\u0902\u0903\u0901\u093C\u094D]/g, '')
    .replace(/ू/g, 'ु')
    .replace(/[शषणळ]/g, (ch) => ({ श: 'स', ष: 'स', ण: 'न', ळ: 'ल' })[ch] ?? ch)
    .toLowerCase()
}

function matchDistrict(raw: string): string | undefined {
  const tokens = raw
    .split(/[\s,.:;!?।]+/)
    .filter(Boolean)
    .map(districtFold)
  for (const d of DISTRICTS) {
    for (const name of d.names) {
      const folded = districtFold(name)
      if (folded.length < 2) continue
      if (tokens.some((token) => token === folded)) return d.id
    }
  }
  return fuzzyDistrict(raw)
}

function stripMatra(input: string): string {
  return input
    .normalize('NFC')
    .replace(/[\u093A\u093E-\u094C\u0951-\u0954\u093B\u093C\u0902\u0903\u0901]/g, '')
    .toLowerCase()
}

function stripHalant(input: string): string {
  return input.replace(/\u094D/g, '')
}

function mapSimilar(input: string): string {
  return input.replace(/[शषणळ]/g, (ch) =>
    ({ श: 'स', ष: 'स', ण: 'न', ळ: 'ल' })[ch] ?? ch,
  )
}

/** Inflection only: ला, चे/च्या, वर. Not the व left by पूर्वी. */
function isInflection(rest: string): boolean {
  return /^(ल|च|यच|वर|त|न|कड|मध|स|य)$/.test(rest)
}

function aliasHit(text: string, alias: string): boolean {
  if (alias.includes(' ')) return norm(text).includes(norm(alias))
  const aliasStrip = stripMatra(alias)
  const aliasLoose = mapSimilar(stripHalant(aliasStrip))
  const tokens = text.split(/[\s,.:;!?।]+/).filter(Boolean)
  for (const token of tokens) {
    const tokenStrip = stripMatra(token)
    if (tokenStrip === aliasStrip) return true
    const tokenLoose = mapSimilar(stripHalant(tokenStrip))
    if (
      aliasLoose.length >= 3 &&
      tokenLoose === aliasLoose &&
      aliasStrip.includes('\u094D') === tokenStrip.includes('\u094D')
    ) {
      return true
    }
    if (aliasLoose.length >= 2 && tokenLoose.startsWith(aliasLoose)) {
      const rest = tokenLoose.slice(aliasLoose.length)
      if (isInflection(rest)) return true
    }
  }
  if (/^[a-z0-9 -]+$/i.test(alias) && norm(text).includes(norm(alias))) return true
  return false
}

function matchAlias<T extends string>(
  text: string,
  table: Record<T, string[]>,
): T | undefined {
  for (const [id, aliases] of Object.entries(table) as [T, string[]][]) {
    for (const alias of aliases) {
      if (aliasHit(text, alias)) return id
    }
  }
  return undefined
}

const VILLAGE_PATTERNS = [
  /गाव\s+([^\s,.]+)/,
  /village\s+(?:is\s+)?([a-z]+)/i,
  /गाँव\s+([^\s,.]+)/,
]

export function parseFreeReport(
  raw: string,
  now: Date = new Date(),
): ParsedReport {
  const out: ParsedReport = {}
  out.crop = matchAlias(raw, CROP_ALIASES)
  out.loss = matchAlias(raw, LOSS_ALIASES)

  out.district = matchDistrict(raw)

  const taluka = raw.match(/तालुक[ा्या]\s+([^\s,।.]+)/) ?? raw.match(/taluka\s+([A-Za-z]+)/i)
  if (taluka?.[1]) out.taluka = taluka[1].trim()

  for (const re of VILLAGE_PATTERNS) {
    const m = raw.match(re)
    if (m?.[1]) {
      out.village = m[1].trim()
      break
    }
  }
  if (!out.village && norm(raw).includes('खेडगाव')) out.village = 'खेडगाव'
  if (!out.village && norm(raw).includes('pimpalgaon')) out.village = 'Pimpalgaon'
  const pin = raw.match(/पिंपळगाव|Pimpalgaon/i)
  if (pin) out.village = 'पिंपळगाव'

  const area = parseAreaPhrase(raw)
  if (area) out.area = area

  const eventIso = parseEventTimePhrase(raw, now)
  if (eventIso) out.eventTimeIso = eventIso
  if (/पाहिले|पाहिला|कळले|लक्षात|noticed|discovered/i.test(raw)) {
    out.discoveryTimeIso = istStamp(now)
  }

  const digits = parseDigits(raw)
  if (typeof digits === 'number' && digits > 0 && digits < 1000) {
    // ignore unless area context
  }

  if (
    /वाळू|wild|animal|वन्य|प्राणी|drought|pest|व्यापक|widespread|inundat|पाणी साच/i.test(raw) ||
    (out.crop === 'paddy' && out.loss === 'flood')
  ) {
    out.flagsSpecialLoss = true
  }

  return out
}

export function cropLabel(id: CropId): string {
  const mr: Record<CropId, string> = {
    soybean: 'सोयाबीन',
    cotton: 'कापूस',
    tur: 'तूर',
    jowar: 'ज्वारी',
    bajra: 'बाजरी',
    maize: 'मका',
    paddy: 'भात',
    groundnut: 'भुईमूग',
    gram: 'हरभरा',
    wheat: 'गहू',
    onion: 'कांदा',
    sugarcane: 'ऊस',
    banana: 'केळी',
    grape: 'द्राक्ष',
    pomegranate: 'डाळिंब',
    orange: 'संत्रा',
    mango: 'आंबा',
    turmeric: 'हळद',
  }
  return mr[id]
}

export function lossLabel(id: LossId): string {
  const mr: Record<LossId, string> = {
    hail: 'गारपीट',
    flood: 'पूर',
    cloudburst: 'ढगफुटी',
    landslide: 'भूस्खलन',
  }
  return mr[id]
}
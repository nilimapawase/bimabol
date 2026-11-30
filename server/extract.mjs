const EXTRACT_FIELDS = [
  'crop',
  'village',
  'taluka',
  'district',
  'loss',
  'area',
  'eventTimeIso',
  'discoveryTimeIso',
  'flagsSpecialLoss',
]

let parseFreeReport

export async function loadParser() {
  if (parseFreeReport) return parseFreeReport
  const mod = await import('./gen/reportParser.js')
  parseFreeReport = mod.parseFreeReport
  return parseFreeReport
}

/** Fills only fields that are null/empty in `known`; never overwrites set values. */
export function extractNullsOnly(text, known = {}) {
  if (!text || typeof text !== 'string') return {}
  const parsed = parseFreeReport(text)
  const out = {}
  for (const key of EXTRACT_FIELDS) {
    const current = known[key]
    if (current !== undefined && current !== null && current !== '') continue
    const value = parsed[key]
    if (value !== undefined && value !== null && value !== '') out[key] = value
  }
  return out
}
const WORD: Record<string, number> = {
  एक: 1,
  दोन: 2,
  तीन: 3,
  चार: 4,
  पाच: 5,
  सहा: 6,
  सात: 7,
  आठ: 8,
  नऊ: 9,
  शंभर: 100,
  दोनशे: 200,
  तीनशे: 300,
  चारशे: 400,
  पाचशे: 500,
}

function wordOrNumber(token: string | undefined, fallback: number): number {
  if (!token) return fallback
  if (WORD[token] !== undefined) return WORD[token]
  const n = Number(token)
  return Number.isFinite(n) ? n : fallback
}

/** Spoken area or count: दीड, सव्वा, अडीच, साडेतीनशे, डबल / double. */
export function parseAreaPhrase(raw: string): string | undefined {
  const text = raw.normalize('NFC')
  const sade = text.match(
    /साड[ेे]\s*(पाचशे|चारशे|तीनशे|दोनशे|शंभर|नऊ|आठ|सात|सहा|पाच|चार|तीन|दोन|एक|\d+)/,
  )
  if (sade) {
    const n = wordOrNumber(sade[1], NaN)
    if (Number.isFinite(n)) return String(n >= 100 ? n + 50 : n + 0.5)
  }
  if (/अडीच/.test(text)) return '2.5'
  if (/दीड|डेढ|डेढ़/.test(text)) return '1.5'
  const savva = text.match(/सव्वा\s*(नऊ|आठ|सात|सहा|पाच|चार|तीन|दोन|एक|\d+)?/)
  if (savva) return String(wordOrNumber(savva[1], 1) + 0.25)
  const doubled = text.match(/(?:डबल|double)\s*(नऊ|आठ|सात|सहा|पाच|चार|तीन|दोन|एक|\d+(?:\.\d+)?)/i)
  if (doubled) return String(wordOrNumber(doubled[1], 1) * 2)
  if (/डबल|double/i.test(text)) return '2'
  const acres = text.match(/(\d+(?:\.\d+)?)\s*(?:एकर|acre)/i)
  if (acres) return acres[1]
  return undefined
}

import { foldDevanagari } from '../parse/fold'

function kolkataParts(d: Date): { y: number; m: number; d: number; h: number; min: number } {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  const parts = fmt.formatToParts(d)
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
  return { y: g('year'), m: g('month'), d: g('day'), h: g('hour'), min: g('minute') }
}

function toIso(y: number, m: number, day: number, hour: number, min = 0): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${y}-${p(m)}-${p(day)}T${p(hour)}:${p(min)}:00+05:30`
}

/** Wall clock in Asia/Kolkata, with an explicit +05:30 offset. */
export function istStamp(date = new Date()): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const parts = fmt.formatToParts(date)
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
  const hour = g('hour') === '24' ? '00' : g('hour')
  return `${g('year')}-${g('month')}-${g('day')}T${hour}:${g('minute')}:${g('second')}+05:30`
}

function shiftDay(
  base: Date,
  delta: number,
  hour: number,
  min = 0,
): string {
  const { y, m, d } = kolkataParts(base)
  const utc = Date.UTC(y, m - 1, d + delta, 12)
  const shifted = kolkataParts(new Date(utc))
  return toIso(shifted.y, shifted.m, shifted.d, hour, min)
}

function hasToken(raw: string, words: string[]): boolean {
  const tokens = raw
    .split(/[\s,.:;!?।]+/)
    .map((t) => foldDevanagari(t))
    .filter(Boolean)
  return words.some((w) => {
    const fw = foldDevanagari(w)
    return tokens.some((t) => t === fw || t.startsWith(fw))
  })
}

export function formatIst(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
}

function withAsciiDigits(raw: string): string {
  return raw.replace(/[०-९]/g, (ch) => String(ch.charCodeAt(0) - 0x0966))
}

const HOUR_WORDS: [string, number][] = [
  ['दहा', 10],
  ['दस', 10],
  ['नऊ', 9],
  ['नौ', 9],
  ['आठ', 8],
  ['सात', 7],
  ['सहा', 6],
  ['छह', 6],
  ['पाच', 5],
  ['पाँच', 5],
  ['पांच', 5],
  ['चार', 4],
  ['तीन', 3],
  ['दोन', 2],
  ['दो', 2],
  ['एक', 1],
]

/** "N तासांपूर्वी" / "N घंटे पहले" on the original text, before matras are folded away. */
function hoursAgoIso(raw: string, now: Date): string | null {
  const text = withAsciiDigits(raw)
  const digit =
    text.match(/(\d+)\s*तास(?:ां|ा)?पूर्वी/) ??
    text.match(/(\d+)\s*hours?\s*ago/i) ??
    text.match(/(\d+)\s*घंट(?:े|ा|ों)?\s*पहले/)
  let h = digit ? Number(digit[1]) : NaN
  if (!Number.isFinite(h)) {
    for (const [word, n] of HOUR_WORDS) {
      const re = new RegExp(
        `${word}\\s*(?:तास(?:ां|ा)?पूर्वी|घंट(?:े|ा|ों)?\\s*पहले)`,
      )
      if (re.test(text)) {
        h = n
        break
      }
    }
  }
  if (!Number.isFinite(h) || h <= 0 || h > 240) return null
  const p = kolkataParts(new Date(now.getTime() - h * 60 * 60 * 1000))
  const hour = p.h === 24 ? 0 : p.h
  return toIso(p.y, p.m, p.d, hour, p.min)
}

/** Earliest plausible instant in IST for spoken time phrase. */
export function parseEventTimePhrase(
  raw: string,
  now: Date = new Date(),
): string | null {
  const ago = hoursAgoIso(raw, now)
  if (ago) return ago

  let dayOffset = 0
  if (hasToken(raw, ['आज', 'today'])) dayOffset = 0
  else if (hasToken(raw, ['काल', 'कल', 'yesterday', 'kal'])) dayOffset = -1
  else if (hasToken(raw, ['परवा', 'परसों', 'parva', 'parso'])) dayOffset = -2
  else return null

  let hour = 6
  const min = 0
  if (hasToken(raw, ['सकाळ', 'सकाळी', 'सुबह', 'पहाट', 'morning'])) hour = 6
  else if (hasToken(raw, ['दुपार', 'दुपारी', 'दोपहर', 'afternoon'])) hour = 12
  else if (hasToken(raw, ['संध्याकाळ', 'संध्याकाळी', 'शाम', 'evening'])) hour = 17
  else if (hasToken(raw, ['रात', 'रात्र', 'रात्री', 'night'])) hour = 19

  return shiftDay(now, dayOffset, hour, min)
}
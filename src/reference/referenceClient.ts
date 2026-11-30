import Dexie, { type Table } from 'dexie'

export type ReferenceRow = Record<string, unknown> & {
  id: string
  source_url: string
  verified_on: string
}

type Snapshot = {
  ready_items: ReferenceRow[]
  call_scripts: ReferenceRow[]
  timeline_rules: ReferenceRow[]
  faqs: ReferenceRow[]
  channels: ReferenceRow[]
}

class RefDB extends Dexie {
  meta!: Table<{ key: string; value: string }, string>
  snapshot!: Table<{ id: string; json: string }, string>

  constructor() {
    super('bimabol-reference')
    this.version(1).stores({ meta: 'key', snapshot: 'id' })
  }
}

const refDb = new RefDB()

async function fromApi(): Promise<Snapshot | null> {
  try {
    const health = await fetch('/api/health', { cache: 'no-store' })
    if (!health.ok) return null
    const tables = ['ready_items', 'call_scripts', 'timeline_rules', 'faqs', 'channels'] as const
    const out: Partial<Snapshot> = {}
    for (const t of tables) {
      const short = t === 'timeline_rules' ? 'timeline' : t === 'call_scripts' ? 'scripts' : t === 'ready_items' ? 'ready' : t
      const res = await fetch(`/api/reference/${short}`, { cache: 'no-store' })
      if (!res.ok) return null
      out[t] = (await res.json()) as ReferenceRow[]
    }
    return out as Snapshot
  } catch {
    return null
  }
}

async function fromBundle(): Promise<Snapshot> {
  const res = await fetch('/reference-snapshot.json', { cache: 'no-store' })
  const json = (await res.json()) as Snapshot
  return json
}

let cached: Snapshot | null = null

export async function loadReference(): Promise<Snapshot> {
  if (cached) return cached
  const live = await fromApi()
  if (live) {
    cached = live
    await refDb.snapshot.put({ id: 'main', json: JSON.stringify(live) })
    return live
  }
  const row = await refDb.snapshot.get('main')
  if (row?.json) {
    cached = JSON.parse(row.json) as Snapshot
    return cached
  }
  cached = await fromBundle()
  await refDb.snapshot.put({ id: 'main', json: JSON.stringify(cached) })
  return cached
}

export async function askVoice(text: string, lang: string): Promise<{
  confidence: number
  answer?: string
  sources?: { url: string; verified_on: string; name: string }[]
}> {
  try {
    const res = await fetch('/api/voice/answer', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, lang }),
    })
    if (res.ok) return res.json()
  } catch {
    /* offline */
  }
  const snap = await loadReference()
  const q = text.toLowerCase()
  for (const faq of snap.faqs) {
    const intents = [
      ...((faq as { intents_mr?: string[] }).intents_mr ?? []),
      ...((faq as { intents_hi?: string[] }).intents_hi ?? []),
      ...((faq as { intents_en?: string[] }).intents_en ?? []),
    ]
    if (intents.some((i) => q.includes(String(i).toLowerCase()))) {
      const row = faq as { answer_mr?: string; answer_hi?: string; answer_en?: string }
      const answer = lang.startsWith('en')
        ? row.answer_en
        : lang.startsWith('hi')
          ? row.answer_hi
          : row.answer_mr
      return {
        confidence: 0.6,
        answer: String(answer ?? row.answer_mr ?? ''),
        sources: [{ url: String(faq.source_url), verified_on: String(faq.verified_on), name: String(faq.source_name) }],
      }
    }
  }
  return { confidence: 0 }
}
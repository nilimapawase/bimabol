import type { ParsedReport } from '../parse/reportParser'
import type { ReportDraft } from './caseService'
import { checkServerStore } from './database'

const EXTRACT_TIMEOUT_MS = 4000

function draftKnown(draft: ReportDraft): Record<string, unknown> {
  return {
    crop: draft.crop,
    village: draft.village,
    taluka: draft.taluka,
    district: draft.district,
    loss: draft.loss,
    area: draft.area,
    eventTimeIso: draft.eventTimeIso,
    discoveryTimeIso: draft.discoveryTimeIso,
  }
}

/** Optional server parse — fills null fields only; never overwrites local parser output. */
export async function fetchExtractNulls(
  text: string,
  draft: ReportDraft,
): Promise<Partial<ParsedReport>> {
  if (!(await checkServerStore())) return {}
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), EXTRACT_TIMEOUT_MS)
  try {
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, known: draftKnown(draft) }),
      signal: controller.signal,
    })
    if (!res.ok) return {}
    return (await res.json()) as Partial<ParsedReport>
  } catch {
    return {}
  } finally {
    window.clearTimeout(timer)
  }
}
import type { ParsedReport } from '../parse/reportParser'
import type { ReportDraft } from './caseService'

/**
 * The report is parsed on the phone. Farmer speech (names, crops, villages)
 * is never posted. If a model key is missing, `/api/extract` answers
 * "key not set" and this returns an empty patch so the local parser stands.
 */
export async function fetchExtractNulls(
  _text: string,
  _draft: ReportDraft,
): Promise<Partial<ParsedReport>> {
  return {}
}

import { parseDigits } from '../parse/digits'
import { parseConfirmIntent } from './intents'

export type VoiceCommand =
  | 'hindi'
  | 'english'
  | 'marathi'
  | 'call'
  | 'changeVillage'
  | 'slow'
  | 'stop'
  | 'help'
  | 'clock'
  | 'report'
  | 'allReports'
  | 'ask'
  | 'example'
  | 'ticket'
  | 'next'
  | 'back'
  | 'repeat'
  | null

export function voiceCommand(raw: string): VoiceCommand {
  if (/गाव बदला|गाँव बदल|change village/i.test(raw)) return 'changeVillage'
  if (/हिंदी|हिन्दी/.test(raw)) return 'hindi'
  if (/\benglish\b/i.test(raw)) return 'english'
  if (/मराठी/.test(raw)) return 'marathi'
  if (
    /14447|१४४४७|फोन करा|फोन कर|कॉल कर|call\s*14447|call\s*now/i.test(raw) ||
    /वर कळवा|वर कलवा|kalava|कळवा.*14447/i.test(raw)
  )
    return 'call'
  if (/हळू|धीरे|slow/i.test(raw)) return 'slow'
  if (/थांबा|थांब|stop|ruk/i.test(raw)) return 'stop'
  if (/मदत|help|आज्ञा/i.test(raw)) return 'help'
  if (/किती वेळ|घड्याळ दाखव|time left|कितना समय/i.test(raw)) return 'clock'
  if (/नुकसान सांगा|नवीन नोंद|start report/i.test(raw)) return 'report'
  if (/सर्व नोंद|सारी नोंद|all reports|सब रिकॉर्ड|सभी नोंद/i.test(raw)) return 'allReports'
  if (/^(पुढे|आगे|next)$/i.test(raw.trim())) return 'next'
  if (/^(मागे|पीछे|back)$/i.test(raw.trim())) return 'back'
  if (/^(पुन्हा|पुन्हा सांगा|दोहराएँ|repeat)$/i.test(raw.trim())) return 'repeat'
  if (/उदाहरण|example sentences|डेमो वाक्य/i.test(raw)) return 'example'
  if (/^(तिकीट|ticket)$/i.test(raw.trim())) return 'ticket'
  if (/विचारा|ask question|पृच्छा/i.test(raw)) return 'ask'
  return null
}

export function classifyWho(raw: string): 'mine' | 'other' | null {
  if (/दुसर|दुसऱ|किसी|someone|other|else/i.test(raw)) return 'other'
  if (/माझ|मेरा|मेरी|mine|myself|स्वत/i.test(raw)) return 'mine'
  if (parseConfirmIntent(raw) === 'yes') return 'mine'
  return null
}

export function tenDigitMobile(raw: string): string | null {
  const parsed = String(parseDigits(raw) ?? '').replace(/\D/g, '')
  if (parsed.length === 10) return parsed
  const ascii = raw.replace(/[०-९]/g, (ch) => String('०१२३४५६७८९'.indexOf(ch)))
  const match = ascii.match(/\d{10}/)
  return match ? match[0] : null
}

export function spokenTicket(raw: string): string {
  const parts = raw.trim().split(/[\s,.-]+/).filter(Boolean)
  const mapped = parts.map((part) => {
    const digit = parseDigits(part)
    if (typeof digit === 'number' && digit >= 0 && digit <= 9) return String(digit)
    return part
  })
  return mapped.join('').replace(/[^A-Za-z0-9]/g, '').toUpperCase()
}

export type EvidenceKind = 'photos' | 'policy' | 'passbook' | 'witness' | 'survey'

export function evidenceFromSpeech(raw: string): EvidenceKind | null {
  if (/पासबुक|passbook/i.test(raw)) return 'passbook'
  if (/फोटो|photo|काढल/i.test(raw)) return 'photos'
  if (/साक्ष|witness/i.test(raw)) return 'witness'
  if (/सर्वे|survey|गट/i.test(raw)) return 'survey'
  if (/विमा|पॉलिसी|policy/i.test(raw)) return 'policy'
  return null
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

export function surveyorDueMs(ticketSavedAtIso: string): number {
  return Date.parse(ticketSavedAtIso) + 48 * HOUR
}

export function assessmentDueMs(surveyorVisitIso: string): number {
  return Date.parse(surveyorVisitIso) + 10 * DAY
}

export function formatCountdown(targetMs: number, now = Date.now()): string {
  const left = targetMs - now
  if (left <= 0) return 'late'
  const h = Math.floor(left / HOUR)
  const m = Math.floor((left % HOUR) / 60000)
  return `${h}h ${m}m`
}
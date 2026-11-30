import { describe, expect, it } from 'vitest'
import { assessmentDueMs, formatCountdown, surveyorDueMs } from './followUp'

describe('followUp', () => {
  it('surveyor 48h from ticket', () => {
    const t = '2026-11-30T06:00:00+05:30'
    expect(surveyorDueMs(t)).toBe(Date.parse(t) + 48 * 60 * 60 * 1000)
  })

  it('assessment 10d from visit', () => {
    const t = '2026-11-30T06:00:00+05:30'
    expect(assessmentDueMs(t)).toBe(Date.parse(t) + 10 * 24 * 60 * 60 * 1000)
  })

  it('countdown', () => {
    const target = Date.now() + 90 * 60 * 1000
    expect(formatCountdown(target)).toMatch(/1h 30m/)
  })
})
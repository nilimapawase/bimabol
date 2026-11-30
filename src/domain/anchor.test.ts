import { describe, expect, it } from 'vitest'
import { isAnchorSalt, randomAnchorSalt, saltedHeadHash } from './anchor'

describe('anchor salt', () => {
  it('draws 128 bits and keeps the same case hash stable', async () => {
    const salt = randomAnchorSalt()
    expect(salt).toMatch(/^[a-f0-9]{32}$/)
    expect(isAnchorSalt(salt)).toBe(true)
    const head = 'ab'.repeat(32)
    const a = await saltedHeadHash(head, salt)
    const b = await saltedHeadHash(head, salt)
    expect(a).toMatch(/^[a-f0-9]{64}$/)
    expect(a).toBe(b)
    const other = await saltedHeadHash(head, randomAnchorSalt())
    expect(other).not.toBe(a)
  })
})

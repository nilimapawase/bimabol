import { sha256Hex } from './hashChain'

/** 128-bit salt, hex. Stays on the phone; never sent to the server. */
export function randomAnchorSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function isAnchorSalt(value: string | undefined): value is string {
  return typeof value === 'string' && /^[a-f0-9]{32}$/.test(value)
}

/** Hash of the log head mixed with the per-case salt. Only this digest is posted. */
export async function saltedHeadHash(head: string, salt: string): Promise<string> {
  if (!isAnchorSalt(salt)) throw new Error('bad-salt')
  if (!/^[a-f0-9]{64}$/.test(head)) throw new Error('bad-head')
  return sha256Hex(`${salt}:${head}`)
}

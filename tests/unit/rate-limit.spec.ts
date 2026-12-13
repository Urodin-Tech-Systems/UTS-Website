import { describe, expect, it } from 'vitest'

import {
  consumeRateLimit,
  evaluateRateWindow,
  getClientIp,
  hashIdentifier,
  hashRateKey,
} from '../../src/access/rate-limit'

describe('evaluateRateWindow', () => {
  const now = new Date('2026-12-13T10:00:00.000Z')
  const windowMs = 60_000

  it('starts a fresh window for missing or expired windows', () => {
    expect(
      evaluateRateWindow({ count: 99, windowStart: undefined, now, limit: 5, windowMs }).nextCount,
    ).toBe(1)
    const expired = new Date(now.getTime() - windowMs)
    const result = evaluateRateWindow({ count: 99, windowStart: expired, now, limit: 5, windowMs })
    expect(result).toMatchObject({ allowed: true, nextCount: 1 })
  })

  it('increments within the window and denies at the limit with retry delay', () => {
    const start = new Date(now.getTime() - 10_000)
    expect(
      evaluateRateWindow({ count: 2, windowStart: start, now, limit: 5, windowMs }),
    ).toMatchObject({
      allowed: true,
      nextCount: 3,
    })
    const denied = evaluateRateWindow({ count: 5, windowStart: start, now, limit: 5, windowMs })
    expect(denied.allowed).toBe(false)
    expect(denied.retryAfterMs).toBe(50_000)
  })
})

describe('getClientIp', () => {
  it('ignores spoofable forwarded headers unless trust is explicit', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1' })
    expect(getClientIp(headers, false)).toBe('direct')
    expect(getClientIp(headers, true)).toBe('203.0.113.9')
  })

  it('prefers CF-Connecting-IP when proxy headers are trusted', () => {
    const headers = new Headers({
      'cf-connecting-ip': '198.51.100.7',
      'x-forwarded-for': '203.0.113.9',
    })
    expect(getClientIp(headers, true)).toBe('198.51.100.7')
  })
})

describe('key hashing', () => {
  it('is deterministic, case-insensitive for identifiers, and never equal to the raw value', () => {
    expect(hashRateKey('login|direct|x')).toBe(hashRateKey('login|direct|x'))
    expect(hashIdentifier('Person@Example.Test')).toBe(hashIdentifier('person@example.test'))
    expect(hashIdentifier('person@example.test')).not.toContain('person@example.test')
    expect(hashIdentifier('')).toBe('')
    expect(hashIdentifier(undefined)).toBe('')
  })
})

describe('keyHash uniqueness invariant', () => {
  it('rejects key material that omits the bucket prefix before touching storage', async () => {
    const payload = {
      find: async () => {
        throw new Error('storage must not be touched on invariant violation')
      },
    }
    await expect(
      consumeRateLimit(payload as never, {
        bucket: 'enquiry',
        keyMaterial: 'direct',
        limit: 5,
        windowMs: 60_000,
      }),
    ).rejects.toThrow(/bucket identity/)
  })
})

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { assertRateLimit, hashRateKey } from '@/access/rate-limit'
import type { User } from '@/payload-types'

let payload: Payload
const stamp = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`
const password = 'rate-limit-test-password-123'
const cleanup: { collection: string; id: number }[] = []

describe('BR-10 database-backed rate limiting', () => {
  let loginUser: User

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    // Payload requires the first CMS user in an empty database to be a Super
    // Administrator. If a previous suite cleaned all users up, seed a
    // disposable bootstrap super-admin first so the editor fixture below can
    // be created regardless of run order or shared database state.
    const existingUsers = await payload.find({
      collection: 'users',
      overrideAccess: true,
      limit: 1,
    })
    if (existingUsers.totalDocs === 0) {
      const bootstrap = await payload.create({
        collection: 'users',
        data: {
          email: `ratelimit-bootstrap-${stamp}@example.test`,
          password,
          role: 'super-admin',
        },
        overrideAccess: true,
      })
      cleanup.push({ collection: 'users', id: bootstrap.id })
    }
    loginUser = await payload.create({
      collection: 'users',
      data: { email: `ratelimit-login-${stamp}@example.test`, password, role: 'editor' },
      overrideAccess: true,
    })
    cleanup.push({ collection: 'users', id: loginUser.id })
  })

  afterAll(async () => {
    delete process.env.RATE_LIMIT_TRUST_PROXY_HEADERS
    for (const entry of cleanup.reverse()) {
      await payload
        .delete({ collection: entry.collection as 'users', id: entry.id, overrideAccess: true })
        .catch(() => {})
    }
  })

  it('persists counters, stores only hashed keys, and denies client reads of limiter rows', async () => {
    const bucket = `test-bucket-${stamp}`
    // Key material must carry the bucket prefix (keyHash uniqueness invariant).
    const material = `${bucket}|${stamp}@example.test`
    const policy = { limit: 2, windowMs: 60_000 }
    await assertRateLimit(payload as never, { bucket, keyMaterial: material, ...policy })
    await assertRateLimit(payload as never, { bucket, keyMaterial: material, ...policy })

    const afterTwo = await payload.find({
      collection: 'rate-limits',
      where: { bucket: { equals: bucket } },
      overrideAccess: true,
      limit: 5,
    })
    expect(afterTwo.totalDocs).toBe(1)
    expect(afterTwo.docs[0].count).toBe(2)
    expect(afterTwo.docs[0].keyHash).toBe(hashRateKey(material))
    expect(afterTwo.docs[0].keyHash).not.toContain('@example.test')
    cleanup.push({ collection: 'rate-limits', id: afterTwo.docs[0].id })

    await expect(
      assertRateLimit(payload as never, { bucket, keyMaterial: material, ...policy }),
    ).rejects.toMatchObject({ status: 429 })

    // A throttled attempt does not increment the stored counter.
    const afterThrottle = await payload.findByID({
      collection: 'rate-limits',
      id: afterTwo.docs[0].id,
      overrideAccess: true,
    })
    expect(afterThrottle.count).toBe(2)

    // Limiter rows are server-only; even an authenticated editor is denied.
    await expect(
      payload.find({ collection: 'rate-limits', overrideAccess: false, user: loginUser }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('resets after the window expires and starts a fresh count', async () => {
    const bucket = `window-${stamp}`
    const material = `${bucket}|${stamp}`
    const t0 = new Date('2026-12-13T08:00:00.000Z')
    const policy = { limit: 1, windowMs: 60_000 }

    await assertRateLimit(payload as never, { bucket, keyMaterial: material, ...policy, now: t0 })
    await expect(
      assertRateLimit(payload as never, {
        bucket,
        keyMaterial: material,
        ...policy,
        now: new Date(t0.getTime() + 30_000),
      }),
    ).rejects.toMatchObject({ status: 429 })

    // Same persisted row; the next-window attempt is allowed and restarts at 1.
    const reset = await assertRateLimit(payload as never, {
      bucket,
      keyMaterial: material,
      ...policy,
      now: new Date(t0.getTime() + 60_001),
    })
    expect(reset).toMatchObject({ allowed: true, nextCount: 1 })

    const rows = await payload.find({
      collection: 'rate-limits',
      where: { bucket: { equals: bucket } },
      overrideAccess: true,
      limit: 5,
    })
    expect(rows.totalDocs).toBe(1)
    expect(rows.docs[0].count).toBe(1)
    cleanup.push({ collection: 'rate-limits', id: rows.docs[0].id })
  })

  it('limits login attempts at the login entry point without relying on native account lockout', async () => {
    // Nonexistent account: Payload's native loginAttempts lockout cannot
    // apply (there is no account to lock), so a 429 here can only come from
    // the custom limiter. Policy: 10 attempts / 15 min per (client, email).
    const email = `ratelimit-missing-${stamp}@example.test`
    for (let attempt = 1; attempt <= 10; attempt++) {
      await expect(
        payload.login({
          collection: 'users',
          data: { email, password: 'wrong-password-123' },
        }),
      ).rejects.toThrow(/incorrect/i)
    }
    await expect(
      payload.login({ collection: 'users', data: { email, password: 'wrong-password-123' } }),
    ).rejects.toMatchObject({ status: 429 })
    // A different email key is unaffected.
    await expect(
      payload.login({
        collection: 'users',
        data: { email: `ratelimit-other-${stamp}@example.test`, password: 'wrong-password-123' },
      }),
    ).rejects.toThrow(/incorrect/i)
  })

  it('counts successful logins too and throttles further attempts (native lockout counts failures only)', async () => {
    const email = `ratelimit-login-${stamp}@example.test`
    // Correct-password logins succeed; Payload's native lockout only counts
    // failed attempts, so it cannot interfere with this custom-limiter proof.
    for (let attempt = 1; attempt <= 10; attempt++) {
      const result = await payload.login({ collection: 'users', data: { email, password } })
      expect(result.user?.id).toBe(loginUser.id)
    }
    await expect(
      payload.login({ collection: 'users', data: { email, password } }),
    ).rejects.toMatchObject({ status: 429 })
  })

  it('limits public enquiry creation per client IP through the collection hook', async () => {
    process.env.RATE_LIMIT_TRUST_PROXY_HEADERS = 'true'
    const ip = `198.51.${100 + Math.floor(Math.random() * 50)}.${stamp.length % 200}`
    const headers = new Headers({ host: 'localhost', 'x-forwarded-for': ip })
    const syntheticReq = { headers, payload, user: undefined }
    const email = `rl-${stamp}@example.test`

    const createEnquiry = (n: number) =>
      payload.create({
        collection: 'enquiries',
        data: {
          name: `Rate Limit ${n}`,
          // Same contact email each time so only the custom limiter decides.
          email,
          category: 'general',
          subject: `Rate limit probe ${n}`,
          message: 'Automated rate-limit integration probe.',
        } as never,
        overrideAccess: false,
        req: syntheticReq as never,
      })

    // Enquiry IP policy: 5 creations / 10 min.
    for (let n = 1; n <= 5; n++) {
      const created = await createEnquiry(n)
      cleanup.push({ collection: 'enquiries', id: created.id })
    }
    await expect(createEnquiry(6)).rejects.toMatchObject({ status: 429 })

    // The persisted limiter rows contain hashes only (never the email or IP).
    const limiterRows = await payload.find({
      collection: 'rate-limits',
      where: { bucket: { in: ['enquiry', 'enquiry-contact'] } },
      overrideAccess: true,
      limit: 20,
      sort: '-createdAt',
    })
    for (const row of limiterRows.docs.slice(0, 4)) {
      expect(row.keyHash).not.toContain(email)
      expect(row.keyHash).not.toContain(ip)
      cleanup.push({ collection: 'rate-limits', id: row.id })
    }
  })

  it('does not let a forged x-uts-rate-limit-checked header bypass the enquiry limiter', async () => {
    // Regression (audit Major 1): clients previously could send this
    // header to external REST calls to skip rate-limit counting entirely.
    // The hook must now count every genuine HTTP create regardless.
    process.env.RATE_LIMIT_TRUST_PROXY_HEADERS = 'true'
    const ip = `198.51.${120 + Math.floor(Math.random() * 40)}.${stamp.length % 200}`
    const headers = new Headers({
      host: 'localhost',
      'x-forwarded-for': ip,
      'x-uts-rate-limit-checked': '1',
    })
    const syntheticReq = { headers, payload, user: undefined }
    const email = `forged-${stamp}@example.test`

    const createEnquiry = (n: number) =>
      payload.create({
        collection: 'enquiries',
        data: {
          name: `Forged Header ${n}`,
          email,
          category: 'general',
          subject: `Forged-header probe ${n}`,
          message: 'Automated forged-header rate-limit probe.',
        } as never,
        overrideAccess: false,
        req: syntheticReq as never,
      })

    for (let n = 1; n <= 5; n++) {
      const created = await createEnquiry(n)
      cleanup.push({ collection: 'enquiries', id: created.id })
    }
    await expect(createEnquiry(6)).rejects.toMatchObject({ status: 429 })
  })
})

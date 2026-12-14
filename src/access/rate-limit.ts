import { createHash } from 'crypto'

import { APIError } from 'payload'

/**
 * Database-backed rate limiting (BR-10, SRS §15.1 / ENQ-003).
 *
 * No Redis or extra service: counters live in the `rate-limits` collection,
 * keyed by a SHA-256 hash of the bucket + client material. Raw IP addresses
 * and email addresses are never stored — only their hashes — and log lines
 * carry at most a truncated hash prefix.
 *
 * Key-hash uniqueness invariant: `keyHash` is globally unique in the
 * `rate-limits` collection, so every caller MUST include the bucket
 * identity at the start of the key material it hashes, formatted as
 * `${bucket}|...` (e.g. `enquiry|<ip>`, `login|<ip>|<email-hash>`).
 * `consumeRateLimit` enforces this and throws when the prefix is missing,
 * so two buckets can never collide on the same stored row.
 *
 * Known concurrency limitation: consuming is a find-then-update sequence,
 * so simultaneous requests racing on the same key can lose increments
 * (one update overwrites another). The limiter is therefore not fully
 * atomic under high concurrency. A future high-concurrency implementation
 * should use an atomic PostgreSQL increment (e.g. a single upsert with
 * `INSERT ... ON CONFLICT DO UPDATE`) or an equivalent concurrency-safe
 * mechanism. Do not claim atomicity for the current implementation.
 *
 * Forwarded headers (`CF-Connecting-IP`, `X-Forwarded-For`, `X-Real-IP`)
 * are spoofable unless a trusted proxy sets them, so they are honoured only
 * when RATE_LIMIT_TRUST_PROXY_HEADERS=true (e.g. behind Cloudflare).
 * Otherwise every direct client shares the `direct` component and limits
 * still bind per-account/per-contact via the hashed identifier.
 */

export interface RateLimitPolicy {
  limit: number
  windowMs: number
}

export const RATE_LIMIT_POLICIES: Record<string, RateLimitPolicy> = {
  /** Public enquiry creation, per client IP. */
  enquiry: { limit: 5, windowMs: 10 * 60 * 1000 },
  /** Public enquiry creation, per (client, submitted email) pair. */
  enquiryContact: { limit: 5, windowMs: 10 * 60 * 1000 },
  /** CMS login attempts, per (client, submitted email) pair. */
  login: { limit: 10, windowMs: 15 * 60 * 1000 },
}

export function hashRateKey(material: string): string {
  return createHash('sha256').update(material).digest('hex')
}

/** Hash of a normalised identifier (email); empty when absent. Never log the input. */
export function hashIdentifier(value: string | null | undefined): string {
  if (!value || !value.trim()) return ''
  return hashRateKey(value.trim().toLowerCase())
}

type HeaderSource =
  | { get(name: string): string | null }
  | Record<string, string | string[] | undefined>
  | null
  | undefined

function readHeader(headers: HeaderSource, name: string): string | undefined {
  if (!headers) return undefined
  if (typeof (headers as { get?: unknown }).get === 'function') {
    return (headers as { get(name: string): string | null }).get(name) ?? undefined
  }
  const record = headers as Record<string, string | string[] | undefined>
  const value = record[name] ?? record[name.toLowerCase()]
  return Array.isArray(value) ? value[0] : value
}

export function getClientIp(
  headers: HeaderSource,
  trustProxyHeaders: boolean = process.env.RATE_LIMIT_TRUST_PROXY_HEADERS === 'true',
): string {
  if (!trustProxyHeaders) return 'direct'
  const forwarded =
    readHeader(headers, 'cf-connecting-ip') ||
    readHeader(headers, 'x-forwarded-for') ||
    readHeader(headers, 'x-real-ip')
  const first = forwarded?.split(',')[0]?.trim()
  return first || 'direct'
}

export interface RateWindowEvaluation {
  allowed: boolean
  nextCount: number
  nextWindowStart: Date
  retryAfterMs: number
}

/** Pure fixed-window decision; unit-tested without a database. */
export function evaluateRateWindow({
  count,
  windowStart,
  now,
  limit,
  windowMs,
}: {
  count: number
  windowStart: Date | string | null | undefined
  now: Date
  limit: number
  windowMs: number
}): RateWindowEvaluation {
  const startMs = windowStart ? new Date(windowStart).getTime() : NaN
  if (!Number.isFinite(startMs) || now.getTime() - startMs >= windowMs) {
    return { allowed: true, nextCount: 1, nextWindowStart: now, retryAfterMs: 0 }
  }
  if (count < limit) {
    return {
      allowed: true,
      nextCount: count + 1,
      nextWindowStart: new Date(startMs),
      retryAfterMs: 0,
    }
  }
  return {
    allowed: false,
    nextCount: count,
    nextWindowStart: new Date(startMs),
    retryAfterMs: startMs + windowMs - now.getTime(),
  }
}

interface RateLimitPayloadClient {
  find: (args: never) => Promise<{ docs: Array<Record<string, unknown>> }>
  create: (args: never) => Promise<unknown>
  update: (args: never) => Promise<unknown>
  logger: { warn: (obj: unknown) => void }
}

export interface ConsumeRateLimitResult extends RateWindowEvaluation {
  bucket: string
  keyHash: string
}

/**
 * Consume one attempt: find-then-increment. A concurrent create losing the
 * unique-key race retries once via the update path, but racing increments
 * on an existing row can still lose updates — see the known concurrency
 * limitation in the module comment. Rejections are logged with the bucket
 * and a truncated key hash only.
 */
export async function consumeRateLimit(
  payload: RateLimitPayloadClient,
  {
    bucket,
    keyMaterial,
    limit,
    windowMs,
    now = new Date(),
  }: {
    bucket: string
    keyMaterial: string
    limit: number
    windowMs: number
    now?: Date
  },
): Promise<ConsumeRateLimitResult> {
  if (!keyMaterial.startsWith(`${bucket}|`)) {
    throw new Error(
      `Rate-limit key material must be prefixed with the bucket identity ("${bucket}|...") so the globally unique keyHash cannot collide across buckets.`,
    )
  }
  const keyHash = hashRateKey(keyMaterial)
  const where = {
    and: [{ bucket: { equals: bucket } }, { keyHash: { equals: keyHash } }],
  }
  const found = await payload.find({
    collection: 'rate-limits',
    where,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  } as never)
  const existing = found.docs[0]

  if (!existing) {
    try {
      await payload.create({
        collection: 'rate-limits',
        data: {
          bucket,
          keyHash,
          count: 1,
          windowStart: now.toISOString(),
          expiresAt: new Date(now.getTime() + windowMs).toISOString(),
        },
        overrideAccess: true,
        depth: 0,
      } as never)
      return { allowed: true, nextCount: 1, nextWindowStart: now, retryAfterMs: 0, bucket, keyHash }
    } catch {
      // Lost a create race against the unique keyHash: fall through to update.
      const raced = await payload.find({
        collection: 'rate-limits',
        where,
        limit: 1,
        depth: 0,
        overrideAccess: true,
      } as never)
      const racedDoc = raced.docs[0]
      if (!racedDoc) throw new APIError('Rate limiter unavailable.', 503)
      return updateRateLimit(payload, racedDoc, bucket, keyHash, limit, windowMs, now)
    }
  }

  return updateRateLimit(payload, existing, bucket, keyHash, limit, windowMs, now)
}

async function updateRateLimit(
  payload: RateLimitPayloadClient,
  doc: Record<string, unknown>,
  bucket: string,
  keyHash: string,
  limit: number,
  windowMs: number,
  now: Date,
): Promise<ConsumeRateLimitResult> {
  const evaluation = evaluateRateWindow({
    count: typeof doc.count === 'number' ? doc.count : 0,
    windowStart: (doc.windowStart as string) ?? undefined,
    now,
    limit,
    windowMs,
  })
  if (!evaluation.allowed) {
    payload.logger.warn({
      msg: 'rate_limit_rejected',
      bucket,
      keyHashPrefix: keyHash.slice(0, 8),
      retryAfterMs: evaluation.retryAfterMs,
    })
    return { ...evaluation, bucket, keyHash }
  }
  await payload.update({
    collection: 'rate-limits',
    id: doc.id,
    data: {
      count: evaluation.nextCount,
      windowStart: evaluation.nextWindowStart.toISOString(),
      expiresAt: new Date(evaluation.nextWindowStart.getTime() + windowMs).toISOString(),
    },
    overrideAccess: true,
    depth: 0,
  } as never)
  return { ...evaluation, bucket, keyHash }
}

/** Throws HTTP 429 when the bucket/window is exhausted. */
export async function assertRateLimit(
  payload: RateLimitPayloadClient,
  options: { bucket: string; keyMaterial: string; limit: number; windowMs: number; now?: Date },
): Promise<ConsumeRateLimitResult> {
  const result = await consumeRateLimit(payload, options)
  if (!result.allowed) {
    const seconds = Math.max(1, Math.ceil(result.retryAfterMs / 1000))
    throw new APIError(`Too many attempts. Please try again in ${seconds} seconds.`, 429)
  }
  return result
}

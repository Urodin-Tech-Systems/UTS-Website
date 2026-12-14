import type { CollectionConfig } from 'payload'

/**
 * Rate-limit counters (BR-10). Written only by server-side hooks/helpers
 * with `overrideAccess: true`; every client operation is denied, so API
 * callers can neither read nor forge another client's counters. Rows carry
 * only a SHA-256 key hash — never raw IPs or email addresses — plus the
 * fixed-window counters. Expired rows are inert (window check ignores
 * them) and can be pruned by an operator later.
 *
 * `keyHash` is globally unique across buckets. Callers must include the
 * bucket identity in the hashed key material (`${bucket}|...`);
 * `consumeRateLimit` in `src/access/rate-limit.ts` enforces this invariant.
 */
export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
  labels: { plural: 'Rate Limits' },
  admin: {
    useAsTitle: 'bucket',
    defaultColumns: ['bucket', 'count', 'windowStart', 'expiresAt'],
    group: 'Operations',
    hidden: true,
  },
  access: {
    create: () => false,
    read: () => false,
    update: () => false,
    delete: () => false,
    readVersions: () => false,
  },
  fields: [
    { name: 'bucket', type: 'text', required: true, index: true },
    { name: 'keyHash', type: 'text', required: true, unique: true, index: true },
    { name: 'count', type: 'number', required: true, defaultValue: 0 },
    { name: 'windowStart', type: 'date', required: true },
    { name: 'expiresAt', type: 'date', required: true, index: true },
  ],
}

import { APIError } from 'payload'

/**
 * Public enquiry submission guards (SRS §4.7 ENQ-002/003/008, §9.7).
 * Public visitors may create an enquiry through controlled server-side
 * validation, but they can never set workflow state, assignment, internal
 * notes or the reference, and they receive no read access at all.
 */
export const ENQUIRY_CATEGORIES = [
  'general',
  'service-request',
  'product-enquiry',
  'partnership',
  'procurement',
  'other',
  // Area-of-interest values used by the public contact form (MD-approved brief Â§3.7).
  'business-management-systems',
  'software-development',
  'website-development',
  'it-infrastructure',
  'systems-integration',
  'technology-advisory',
  'opspilot',
  'mova',
] as const

export type EnquiryCategory = (typeof ENQUIRY_CATEGORIES)[number]

export const ENQUIRY_STATUSES = [
  'new',
  'in-review',
  'in-progress',
  'responded',
  'closed',
  'spam',
] as const

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]

const MAX = { name: 200, subject: 300, message: 10000, notes: 10000 } as const

/** Rejects honeypot submissions and over-long payloads. Throws APIError(400). */
export function assertEnquirySubmissionAcceptable(data: Record<string, unknown>): void {
  // Honeypot field (`website`) is invisible to people; bots fill it.
  if (typeof data.website === 'string' && data.website.trim() !== '') {
    throw new APIError('Submission failed. Please try again.', 400)
  }
  for (const [field, max] of Object.entries(MAX) as [keyof typeof MAX, number][]) {
    const value = data[field]
    if (typeof value === 'string' && value.length > max) {
      throw new APIError(`The ${field} field is too long.`, 400)
    }
  }
}

/**
 * Returns a sanitised copy for a public (unauthenticated) submission:
 * workflow/internal fields are forced, never taken from the client.
 * Pure + unit-tested; the collection hook applies it.
 */
export function sanitizePublicEnquiry<T extends Record<string, unknown>>(data: T): T {
  return {
    ...data,
    status: 'new',
    assignedTo: undefined,
    internalNotes: undefined,
    reference: undefined,
  }
}

export function generateEnquiryReference(now: Date = new Date()): string {
  const stamp = now
    .toISOString()
    .replace(/[-:T.Z]/g, '')
    .slice(0, 14)
  const random = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `ENQ-${stamp}-${random}`
}

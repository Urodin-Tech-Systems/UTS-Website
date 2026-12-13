import type {
  CollectionBeforeOperationHook,
  CollectionConfig,
  Where,
  PayloadRequest,
} from 'payload'

import { APIError } from 'payload'
import { auditAfterChange, auditBeforeDelete } from '../access/audit'
import {
  assertEnquirySubmissionAcceptable,
  ENQUIRY_CATEGORIES,
  ENQUIRY_STATUSES,
  generateEnquiryReference,
  sanitizePublicEnquiry,
} from '../access/enquiries'
import { canManageEnquiries, isActiveUser, isSuperAdmin } from '../access/helpers'
import {
  RATE_LIMIT_POLICIES,
  assertRateLimit,
  getClientIp,
  hashIdentifier,
} from '../access/rate-limit'

/** Session revocation hook: denies all operations for suspended users (AUTH-007). */
function assertActiveSession({ req }: { req: PayloadRequest }): void {
  if (req.user && !isActiveUser(req.user)) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

const managerFieldAccess = {
  read: ({ req }: { req: { user: Parameters<typeof canManageEnquiries>[0] } }) =>
    canManageEnquiries(req.user),
  create: ({ req }: { req: { user: Parameters<typeof canManageEnquiries>[0] } }) =>
    canManageEnquiries(req.user),
  update: ({ req }: { req: { user: Parameters<typeof canManageEnquiries>[0] } }) =>
    canManageEnquiries(req.user),
}

/**
 * Status/reference must pass field access on create or Payload strips them
 * (including defaults) before hooks run. The beforeChange hook forces
 * `status`/`reference` for public submissions, so client values cannot
 * survive; updates remain manager-only here.
 */
const workflowFieldAccess = {
  read: managerFieldAccess.read,
  create: () => true,
  update: managerFieldAccess.update,
}

/**
 * Website enquiries (SRS Â§4.7, Â§9.7) â€” private records (ENQ-004/008).
 * Public create is allowed only through the sanitising hooks below;
 * read/update are restricted to Super Administrator + Enquiry Manager.
 * Administrators receive no enquiry access by default (Â§3.3 boundary).
 */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { plural: 'Enquiries' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'category', 'status', 'assignedTo', 'createdAt'],
    group: 'Operations',
  },
  access: {
    create: () => true,
    read: ({ req }): boolean | Where => {
      const { user } = req
      if (!user || !isActiveUser(user)) return false
      return canManageEnquiries(user)
    },
    update: ({ req }) => canManageEnquiries(req.user),
    delete: ({ req }) => isSuperAdmin(req.user),
    readVersions: ({ req }) => canManageEnquiries(req.user),
  } satisfies CollectionConfig['access'],
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation === 'create' && data) {
          assertEnquirySubmissionAcceptable(data as Record<string, unknown>)
          // Rate-limit every genuine HTTP create exactly once, here in the
          // hook. This includes direct REST calls and the contact server
          // action's internal Local API create (which supplies a synthetic
          // host header server-side). No client-supplied header or field
          // can exempt a request: clients could forge such a marker.
          const isHttpRequest = Boolean(req.headers?.get?.('host'))
          if (!req.user && isHttpRequest && req.payload) {
            const ip = getClientIp(req.headers)
            const email = (data as Record<string, unknown>).email
            await assertRateLimit(req.payload as never, {
              bucket: 'enquiry',
              keyMaterial: `enquiry|${ip}`,
              ...RATE_LIMIT_POLICIES.enquiry,
            })
            await assertRateLimit(req.payload as never, {
              bucket: 'enquiry-contact',
              keyMaterial: `enquiry-contact|${ip}|${hashIdentifier(typeof email === 'string' ? email : undefined)}`,
              ...RATE_LIMIT_POLICIES.enquiryContact,
            })
          }
        }
        return data
      },
    ],
    beforeChange: [
      assertActiveSession,
      ({ data, operation, req }) => {
        if (!data) return data
        const record = data as Record<string, unknown>
        if (operation === 'create') {
          if (!req.user) {
            const sanitised = sanitizePublicEnquiry(record)
            Object.assign(record, sanitised)
          }
          if (!record.status) record.status = 'new'
          if (!record.reference) record.reference = generateEnquiryReference()
          // Honeypot is storage-free: never persist it.
          delete record.website
        }
        return data
      },
    ],
    beforeRead: [assertActiveSession],
    beforeDelete: [assertActiveSession, auditBeforeDelete('enquiries')],
    beforeOperation: [assertActiveSession as CollectionBeforeOperationHook],
    afterChange: [auditAfterChange('enquiries')],
  },
  fields: [
    {
      name: 'reference',
      type: 'text',
      unique: true,
      index: true,
      // workflow access: hook-generated on create (see workflowFieldAccess)
      admin: { readOnly: true, description: 'Server-generated reference (ENQ model Â§9.7).' },
      access: workflowFieldAccess,
    },
    { name: 'name', type: 'text', required: true, maxLength: 200 },
    { name: 'organisation', type: 'text', maxLength: 200 },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', maxLength: 50 },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'general',
      options: ENQUIRY_CATEGORIES.map((c) => ({
        label: c.replace(/-/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()),
        value: c,
      })),
    },
    { name: 'subject', type: 'text', required: true, maxLength: 300 },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: ENQUIRY_STATUSES.map((s) => ({
        label: s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        value: s,
      })),
      access: workflowFieldAccess,
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      access: managerFieldAccess,
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      admin: { description: 'Internal only. Never exposed to public API responses (Â§9.7).' },
      access: managerFieldAccess,
    },
    {
      // Honeypot anti-spam field (ENQ-003); Turnstile is planned (DL-009).
      name: 'website',
      type: 'text',
      admin: { hidden: true },
      access: { read: () => false, create: () => true, update: () => false },
    },
  ],
}

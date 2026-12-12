import type {
  Access,
  CollectionBeforeOperationHook,
  CollectionConfig,
  Where,
  PayloadRequest,
} from 'payload'

import { APIError } from 'payload'
import { auditAfterChange, auditBeforeDelete } from '../access/audit'
import { assertStatusTransitionAllowed } from '../access/editorial'
import { isActiveUser, isAdmin, isEditor, isSuperAdmin } from '../access/helpers'
import { createdByField, editorialStatusField } from '../fields/shared'

/** Session revocation hook: denies all operations for suspended users (AUTH-007). */
function assertActiveSession({ req }: { req: PayloadRequest }): void {
  if (req.user && !isActiveUser(req.user)) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

const publishedOnly = { status: { equals: 'published' } } satisfies Where

const readAccess: Access = ({ req }): boolean | Where => {
  const { user } = req
  if (!user) return publishedOnly
  if (!isActiveUser(user)) return false
  if (isSuperAdmin(user) || isAdmin(user) || isEditor(user)) return true
  return publishedOnly
}

const writeAccess: Access = ({ req }) =>
  isSuperAdmin(req.user) || isAdmin(req.user) || isEditor(req.user)

/**
 * Media assets (SRS Â§9.1, Â§4.8). Only Published assets are publicly readable
 * (explicitly approved public assets, MED-007/008). Storage: Payload adapter
 * layer only (ADR-0002) â€” the S3/MinIO adapter increment is configured in
 * `payload.config.ts` when storage env vars are present; otherwise local
 * development storage is a documented dev-only fallback, never production.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { plural: 'Media' },
  upload: {},
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'alt'],
    group: 'Content',
  },
  access: {
    create: writeAccess,
    read: readAccess,
    update: writeAccess,
    delete: ({ req }) => isSuperAdmin(req.user),
    readVersions: ({ req }) => isSuperAdmin(req.user) || isAdmin(req.user) || isEditor(req.user),
  },
  hooks: {
    beforeChange: [
      assertActiveSession,
      ({ data, operation, originalDoc, req }) => {
        assertStatusTransitionAllowed({
          actor: req.user ?? undefined,
          from: (originalDoc as Record<string, unknown> | undefined)?.status,
          to: (data as Record<string, unknown> | undefined)?.status,
          operation,
        })
        return data
      },
    ],
    beforeRead: [assertActiveSession],
    beforeDelete: [assertActiveSession, auditBeforeDelete('media')],
    beforeOperation: [assertActiveSession as CollectionBeforeOperationHook],
    afterChange: [auditAfterChange('media')],
  },
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: { description: 'Alternative text for accessibility (WCAG 2.2 AA target, Â§5.5).' },
    },
    { name: 'caption', type: 'textarea' },
    { name: 'credit', type: 'text' },
    editorialStatusField,
    createdByField,
  ],
}

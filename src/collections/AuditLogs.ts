import type { CollectionBeforeOperationHook, CollectionConfig, PayloadRequest } from 'payload'

import { APIError } from 'payload'
import { isActiveUser, isSuperAdmin } from '../access/helpers'

/** Session revocation hook: denies all operations for suspended users (AUTH-007). */
function assertActiveSession({ req }: { req: PayloadRequest }): void {
  if (req.user && !isActiveUser(req.user)) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

/**
 * Append-only audit trail (CMS-013, SRS §17). Rows are written exclusively by
 * server hooks (`src/access/audit.ts`) with `overrideAccess: true`; clients
 * cannot create, edit or delete audit rows. Reading requires Super
 * Administrator (audit history access, §3.2).
 */
export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: { plural: 'Audit Logs' },
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['action', 'entitySlug', 'entityId', 'actor', 'createdAt'],
    group: 'Operations',
    hidden: false,
  },
  access: {
    create: () => false,
    read: ({ req }) => isSuperAdmin(req.user),
    update: () => false,
    delete: () => false,
    readVersions: () => false,
  },
  hooks: {
    beforeChange: [assertActiveSession],
    beforeRead: [assertActiveSession],
    beforeDelete: [assertActiveSession],
    beforeOperation: [assertActiveSession as CollectionBeforeOperationHook],
  },
  fields: [
    {
      name: 'action',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'create | update | delete' },
    },
    { name: 'actor', type: 'relationship', relationTo: 'users', index: true },
    {
      name: 'actorRole',
      type: 'text',
      admin: { description: 'Role of the actor at the time of the action.' },
    },
    { name: 'entitySlug', type: 'text', required: true, index: true },
    { name: 'entityId', type: 'text', index: true },
    {
      name: 'details',
      type: 'textarea',
      admin: {
        description:
          'Material change summary (e.g. status transition). No secrets, no enquiry bodies.',
      },
    },
  ],
}

import type {
  Access,
  CollectionBeforeOperationHook,
  CollectionConfig,
  Where,
  PayloadRequest,
} from 'payload'

import { APIError } from 'payload'
import { auditAfterChange, auditBeforeDelete } from '../access/audit'
import { isActiveUser, isAdmin, isEditor, isSuperAdmin } from '../access/helpers'
import { createdByField } from '../fields/shared'

/** Session revocation hook: denies all operations for suspended users (AUTH-007). */
function assertActiveSession({ req }: { req: PayloadRequest }): void {
  if (req.user && !isActiveUser(req.user)) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

const activeOnly = { isActive: { equals: true } } satisfies Where

const readAccess: Access = ({ req }): boolean | Where => {
  const { user } = req
  if (!user) return activeOnly
  if (!isActiveUser(user)) return false
  if (isSuperAdmin(user) || isAdmin(user) || isEditor(user)) return true
  return activeOnly
}

const writeAccess: Access = ({ req }) =>
  isSuperAdmin(req.user) || isAdmin(req.user) || isEditor(req.user)

/** Controlled URL redirects (SRS Â§9.1). Public resolution of active redirects only. */
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { plural: 'Redirects' },
  admin: {
    useAsTitle: 'fromPath',
    defaultColumns: ['fromPath', 'toPath', 'type', 'isActive'],
    group: 'Site',
  },
  access: {
    create: writeAccess,
    read: readAccess,
    update: writeAccess,
    delete: ({ req }) => isSuperAdmin(req.user),
    readVersions: ({ req }) => isSuperAdmin(req.user) || isAdmin(req.user) || isEditor(req.user),
  },
  hooks: {
    beforeChange: [assertActiveSession],
    beforeRead: [assertActiveSession],
    beforeDelete: [assertActiveSession, auditBeforeDelete('redirects')],
    beforeOperation: [assertActiveSession as CollectionBeforeOperationHook],
    afterChange: [auditAfterChange('redirects')],
  },
  fields: [
    {
      name: 'fromPath',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Source path, e.g. /old-page (leading slash, no domain).' },
    },
    {
      name: 'toPath',
      type: 'text',
      required: true,
      admin: { description: 'Destination path or URL.' },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'temporary',
      options: [
        { label: 'Temporary (302)', value: 'temporary' },
        { label: 'Permanent (301)', value: 'permanent' },
      ],
    },
    { name: 'isActive', type: 'checkbox', defaultValue: true, index: true },
    createdByField,
  ],
}

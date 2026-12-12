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
import { createdByField, editorialStatusField, slugField } from '../fields/shared'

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

/** Navigation items with nesting (SRS Â§9.1, Â§9.6, NAV-001â€¦008). Authors cannot manage navigation. */
export const Navigation: CollectionConfig = {
  slug: 'navigation',
  labels: { plural: 'Navigation' },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'linkType', 'order', 'status'],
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
    beforeDelete: [assertActiveSession, auditBeforeDelete('navigation')],
    beforeOperation: [assertActiveSession as CollectionBeforeOperationHook],
    afterChange: [auditAfterChange('navigation')],
  },
  fields: [
    { name: 'label', type: 'text', required: true, index: true },
    slugField('label'),
    {
      name: 'linkType',
      type: 'select',
      required: true,
      defaultValue: 'page',
      options: [
        { label: 'Internal page', value: 'page' },
        { label: 'External URL', value: 'external' },
        { label: 'Anchor', value: 'anchor' },
      ],
    },
    {
      name: 'page',
      type: 'relationship',
      relationTo: 'pages',
      admin: { description: 'Destination page (linkType: Internal page).' },
    },
    {
      name: 'url',
      type: 'text',
      admin: { description: 'Destination URL or anchor (linkType: External URL / Anchor).' },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'navigation',
      admin: { description: 'Parent menu item for nested dropdowns.' },
    },
    { name: 'order', type: 'number', required: true, defaultValue: 0, index: true },
    {
      name: 'openInNewTab',
      type: 'checkbox',
      defaultValue: false,
    },
    editorialStatusField,
    createdByField,
  ],
}

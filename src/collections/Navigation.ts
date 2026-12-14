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
import { validateNavDestination } from '../lib/navigation'

/** Session revocation hook: denies all operations for suspended users (AUTH-007). */
function assertActiveSession({ req }: { req: PayloadRequest }): void {
  if (req.user && !isActiveUser(req.user)) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

function relationKey(value: unknown): string | undefined {
  if (typeof value === 'number' || typeof value === 'string') return String(value)
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'number' || typeof id === 'string') return String(id)
  }
  return undefined
}

/**
 * BR-03 destination + nesting validation, run server-side on every write:
 * destination must match the link type and be safe (see
 * `validateNavDestination`); a parent must exist, must not be the item
 * itself, must not create a cycle, and nesting is capped at one dropdown
 * level (the parent must itself be a root item).
 */
async function assertValidNavigationWrite({
  data,
  originalDoc,
  req,
}: {
  data?: Record<string, unknown> | null
  originalDoc?: Record<string, unknown> | null
  req: PayloadRequest
}): Promise<void> {
  const merged = { ...(originalDoc ?? {}), ...(data ?? {}) }
  const destinationError = validateNavDestination({
    linkType: merged.linkType,
    page: merged.page,
    url: merged.url,
  })
  if (destinationError) throw new APIError(destinationError, 400)

  if (!data || !('parent' in data)) return
  const parentKey = relationKey(data.parent)
  if (parentKey === undefined) return
  const ownKey = relationKey(originalDoc)
  if (ownKey !== undefined && ownKey === parentKey) {
    throw new APIError('A navigation item cannot be its own parent.', 400)
  }

  const visited = new Set<string>()
  let currentKey: string | undefined = parentKey
  let depth = 0
  while (currentKey !== undefined) {
    if (visited.has(currentKey)) {
      throw new APIError('Navigation parent would create a cycle.', 400)
    }
    visited.add(currentKey)
    if (ownKey !== undefined && currentKey === ownKey) {
      throw new APIError('Navigation parent would create a cycle.', 400)
    }
    depth += 1
    if (depth > 1) {
      throw new APIError('Navigation items can be nested only one level deep.', 400)
    }
    let parentDoc: Record<string, unknown>
    try {
      parentDoc = (await req.payload.findByID({
        collection: 'navigation',
        id: currentKey,
        depth: 0,
        overrideAccess: true,
        req,
      })) as unknown as Record<string, unknown>
    } catch {
      throw new APIError('The selected parent navigation item does not exist.', 400)
    }
    currentKey = relationKey(parentDoc.parent)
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
      async ({ data, originalDoc, req }) => {
        await assertValidNavigationWrite({
          data: data as Record<string, unknown> | undefined,
          originalDoc: originalDoc as Record<string, unknown> | undefined,
          req,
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

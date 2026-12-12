import type {
  Access,
  CollectionBeforeChangeHook,
  CollectionBeforeOperationHook,
  CollectionConfig,
  Field,
  Where,
  PayloadRequest,
} from 'payload'

import { APIError } from 'payload'
import { auditAfterChange, auditBeforeDelete } from '../access/audit'
import { assertStatusTransitionAllowed } from '../access/editorial'
import { isActiveUser, isAdmin, isAuthor, isEditor, isSuperAdmin } from '../access/helpers'
import {
  bodyField,
  createdByField,
  editorialStatusField,
  featuredImageField,
  seoGroupField,
  slugField,
  summaryField,
  titleField,
} from '../fields/shared'

/** Session revocation hook: denies all operations for suspended users (AUTH-007). */
function assertActiveSession({ req }: { req: PayloadRequest }): void {
  if (req.user && !isActiveUser(req.user)) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

export interface ContentCollectionOptions {
  slug: string
  pluralLabel: string
  /** Human label for the title field (defaults to "Title"). */
  titleLabel?: string
  extraFields?: Field[]
  /** Authors may create/draft (posts, pagesâ€¦). Default true. */
  allowAuthors?: boolean
  beforeChangeExtra?: CollectionBeforeChangeHook[]
}

/**
 * Shared editorial-collection factory (Pages/Services/Products/Projects/Posts
 * and, with `allowAuthors: false`, Navigation/Media).
 *
 * Access model (SRS Â§3.4â€“3.7, Â§9.4):
 * - Public: published documents only.
 * - Author: create drafts, read/update own non-published work, submit for
 *   review; never publish, never touch others' drafts.
 * - Editor: full editorial management incl. publishing from In Review.
 * - Admin: operational edits, no publication authority (hook-enforced).
 * - Super Administrator: everything, incl. fast-track publish and delete.
 * - Enquiry Manager: published content only; no drafts, no edits.
 * Status transitions are enforced in `beforeChange` for every API path.
 */
export function makeContentCollection({
  slug,
  pluralLabel,
  titleLabel,
  extraFields = [],
  allowAuthors = true,
  beforeChangeExtra = [],
}: ContentCollectionOptions): CollectionConfig {
  const publishedOnly = { status: { equals: 'published' } } satisfies Where

  const createAccess: Access = ({ req }): boolean => {
    const { user } = req
    if (!user || !isActiveUser(user)) return false
    if (isSuperAdmin(user) || isAdmin(user) || isEditor(user)) return true
    return allowAuthors && isAuthor(user)
  }

  const readAccess: Access = ({ req }): boolean | Where => {
    const { user } = req
    if (!user) return publishedOnly
    if (!isActiveUser(user)) return false
    if (isSuperAdmin(user) || isAdmin(user) || isEditor(user)) return true
    if (isAuthor(user)) {
      return {
        or: [{ createdBy: { equals: user.id } }, publishedOnly],
      } satisfies Where
    }
    return publishedOnly
  }

  const updateAccess: Access = ({ req }): boolean | Where => {
    const { user } = req
    if (!user || !isActiveUser(user)) return false
    if (isSuperAdmin(user) || isAdmin(user) || isEditor(user)) return true
    if (allowAuthors && isAuthor(user)) {
      return {
        and: [
          { createdBy: { equals: user.id } },
          { status: { not_equals: 'published' } },
          { status: { not_equals: 'archived' } },
        ],
      } satisfies Where
    }
    return false
  }

  const editorialGuard: CollectionBeforeChangeHook = ({ data, operation, originalDoc, req }) => {
    const record = (data ?? {}) as Record<string, unknown>
    assertStatusTransitionAllowed({
      actor: req.user ?? undefined,
      from: (originalDoc as Record<string, unknown> | undefined)?.status,
      to: record.status,
      operation,
    })
    return data
  }

  return {
    slug,
    labels: { plural: pluralLabel },
    admin: {
      useAsTitle: 'title',
      defaultColumns: ['title', 'status', 'createdBy', 'updatedAt'],
      group: 'Content',
    },
    access: {
      create: createAccess,
      read: readAccess,
      update: updateAccess,
      delete: ({ req }) => isSuperAdmin(req.user),
      readVersions: ({ req }) => isSuperAdmin(req.user) || isAdmin(req.user) || isEditor(req.user),
    },
    hooks: {
      beforeChange: [assertActiveSession, editorialGuard, ...beforeChangeExtra],
      beforeRead: [assertActiveSession],
      beforeDelete: [assertActiveSession, auditBeforeDelete(slug)],
      beforeOperation: [assertActiveSession as CollectionBeforeOperationHook],
      afterChange: [auditAfterChange(slug)],
    },
    fields: [
      titleField(titleLabel ? { label: titleLabel } : {}),
      slugField(),
      summaryField,
      bodyField,
      featuredImageField,
      editorialStatusField,
      createdByField,
      seoGroupField,
      ...extraFields,
    ],
  }
}

import { APIError } from 'payload'

import { canPublish, getUserRole, isActiveUser, isSuperAdmin } from './helpers'
import { isUserRole, type RoleUserLike } from './roles'

/**
 * Editorial lifecycle (SRS §9.4): Draft → In Review → Published → Archived.
 * Publication authority is held separately from editing (§3.4): only
 * Super Administrator/Editor may publish, and an Editor publishes only from
 * In Review (the Super Administrator, as proprietor, may fast-track).
 * Authors may create drafts and submit/withdraw their own work; they never
 * publish. Administrators get operational edits but no publication rights.
 */
export const EDITORIAL_STATUSES = ['draft', 'in-review', 'published', 'archived'] as const

export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number]

export function isEditorialStatus(value: unknown): value is EditorialStatus {
  return typeof value === 'string' && (EDITORIAL_STATUSES as readonly string[]).includes(value)
}

export interface StatusTransitionContext {
  actor?: RoleUserLike | null
  /** Status currently stored (update), or undefined on create. */
  from?: unknown
  /** Status being set, if supplied. */
  to?: unknown
  operation: 'create' | 'update'
}

/** Throws APIError(403/400) when the transition is not permitted. Pure + unit-tested. */
export function assertStatusTransitionAllowed({
  actor,
  from,
  to,
  operation,
}: StatusTransitionContext): void {
  if (to === undefined) return
  if (!isEditorialStatus(to)) throw new APIError('Invalid editorial status.', 400)

  const current: EditorialStatus | undefined = isEditorialStatus(from) ? from : undefined
  if (operation === 'update' && current === to) return

  // Trusted server-side calls (seeds/tests) carry no actor; Payload access
  // control is bypassed deliberately there. Authenticated API paths always
  // carry an actor and are enforced below.
  if (!actor) return
  if (!isActiveUser(actor) || !isUserRole(actor.role)) {
    throw new APIError('Your account is not permitted to change editorial status.', 403)
  }
  if (isSuperAdmin(actor)) return

  const role = getUserRole(actor)

  if (operation === 'create') {
    if (to === 'draft') return // editor/author/admin may start a draft
    if (to === 'in-review' && role !== 'author') return
    throw new APIError('You are not permitted to create content in this status.', 403)
  }

  // update
  if (role === 'editor') {
    if (to === 'published') {
      if (current === 'in-review' || canPublish(actor)) {
        if (current === 'in-review') return
      }
      throw new APIError('Content must be In Review before an Editor can publish it.', 403)
    }
    return // draft/in-review/archived transitions are editorial work
  }
  if (role === 'author') {
    if (
      (current === 'draft' && to === 'in-review') ||
      (current === 'in-review' && to === 'draft')
    ) {
      return // submit / withdraw own work
    }
    throw new APIError('Authors may only submit drafts for review; publication is restricted.', 403)
  }
  if (role === 'admin') {
    if (to === 'published' || to === 'archived') {
      throw new APIError('Publication authority is restricted to Super Administrator/Editor.', 403)
    }
    return
  }
  throw new APIError('Your role cannot change editorial status.', 403)
}

export const PRODUCT_STATUSES = [
  'concept',
  'in-development',
  'pilot',
  'release-candidate',
  'available',
  'enterprise-deployment',
  'maintenance',
] as const

export type ProductStatus = (typeof PRODUCT_STATUSES)[number]

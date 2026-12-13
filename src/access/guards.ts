import { APIError } from 'payload'

import { canAssignRole, getUserRole, isSuperAdmin, isSelf } from './helpers'
import { isUserRole, type RoleUserLike } from './roles'

export interface RoleAssignmentContext {
  /** Authenticated actor, if any. Absent only for trusted server-side calls and Payload's first-user path. */
  actor?: RoleUserLike | null
  /** Role being assigned on this create/update, if supplied. */
  targetRole?: unknown
  /** Role currently stored on the document (update only). */
  currentRole?: unknown
  operation: 'create' | 'update'
  /** True when this create would be the first user document (Payload first-user registration window). */
  isFirstUser?: boolean
}

/**
 * Defence-in-depth role-assignment enforcement for Users hooks.
 *
 * Collection and field access already deny most unauthenticated/low-privilege
 * writes, but a direct API/GraphQL caller who can reach a self-update could
 * otherwise submit `role: 'super-admin'`. This check runs regardless of
 * `overrideAccess` whenever an authenticated actor is present, and closes the
 * first-user path by requiring that account to be the Super Administrator.
 * Trusted server-side code (no actor, e.g. `scripts/create-admin.ts`, which
 * additionally refuses to mint a second super-admin) remains responsible for
 * its own checks — server-side code already holds the database secret.
 */
export function assertRoleAssignmentAllowed({
  actor,
  targetRole,
  currentRole,
  operation,
  isFirstUser,
}: RoleAssignmentContext): void {
  if (targetRole === undefined) {
    if (operation === 'create') {
      throw new APIError('A role is required for every CMS user.', 400)
    }
    return
  }
  if (!isUserRole(targetRole)) {
    throw new APIError('Invalid CMS role.', 400)
  }

  if (operation === 'update' && targetRole === currentRole) {
    return // no change of role
  }

  if (actor) {
    if (operation === 'update' && currentRole === 'super-admin' && !isSuperAdmin(actor)) {
      throw new APIError('Only a Super Administrator can change a Super Administrator role.', 403)
    }
    if (!canAssignRole(actor, targetRole)) {
      throw new APIError('You are not permitted to assign this role.', 403)
    }
    return
  }

  // No authenticated actor: first-user registration or trusted server code.
  if (operation === 'create' && isFirstUser && targetRole !== 'super-admin') {
    throw new APIError('The first CMS user must be created as Super Administrator.', 403)
  }
}

export function assertNotLastSuperAdminDemotion({
  currentRole,
  targetRole,
  superAdminCount,
}: {
  currentRole?: unknown
  targetRole?: unknown
  superAdminCount: number
}): void {
  if (currentRole === 'super-admin' && targetRole !== 'super-admin' && superAdminCount <= 1) {
    throw new APIError('Cannot demote the last Super Administrator.', 403)
  }
}

/**
 * Owner-lockout safeguard (2026-12-13 governance decision): the last
 * *active* Super Administrator cannot be suspended. Multiple Super
 * Administrators are fully supported — while at least one other active
 * Super Administrator remains, suspension proceeds normally.
 */
export function assertNotLastActiveSuperAdminSuspension({
  currentRole,
  targetIsActiveNow,
  targetIsActiveNext,
  activeSuperAdminCount,
}: {
  currentRole?: unknown
  targetIsActiveNow?: unknown
  targetIsActiveNext?: unknown
  activeSuperAdminCount: number
}): void {
  const suspending = targetIsActiveNext === false && targetIsActiveNow !== false
  if (currentRole === 'super-admin' && suspending && activeSuperAdminCount <= 1) {
    throw new APIError('Cannot suspend the last active Super Administrator.', 403)
  }
}

export function assertDeletableUser({
  actor,
  targetId,
  targetRole,
  superAdminCount,
}: {
  actor?: RoleUserLike | null
  targetId: number | string
  targetRole?: unknown
  superAdminCount: number
}): void {
  if (actor && isSelf(actor, targetId)) {
    throw new APIError('You cannot delete your own administrator account.', 403)
  }
  if (targetRole === 'super-admin' && superAdminCount <= 1) {
    throw new APIError('Cannot delete the last Super Administrator.', 403)
  }
}

/** Returned user for `beforeLogin` (AUTH-007 suspension). */
export function assertUserActive(user: RoleUserLike | null | undefined): void {
  if (user?.isActive === false) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

export { getUserRole }

import { isUserRole, type RoleUserLike, type UserRole } from './roles'

/**
 * Reusable server-side access-control helpers (SRS §3.7, §10.3).
 *
 * Every helper fails closed: a missing user, a missing/invalid role, or a
 * suspended account (`isActive === false`) grants no privileges. These helpers
 * are the single place future collections/globals must consult — hiding UI
 * elements is never a substitute for these checks.
 */

export function getUserRole(user: RoleUserLike | null | undefined): UserRole | undefined {
  if (!user) return undefined
  return isUserRole(user.role) ? user.role : undefined
}

/** Suspended accounts keep their identity for display but hold no privileges. */
export function isActiveUser(user: RoleUserLike | null | undefined): boolean {
  return Boolean(user) && user?.isActive !== false
}

export function hasRole(user: RoleUserLike | null | undefined, ...roles: UserRole[]): boolean {
  if (!isActiveUser(user)) return false
  const role = getUserRole(user)
  return role !== undefined && roles.includes(role)
}

export function hasAnyRole(
  user: RoleUserLike | null | undefined,
  roles: readonly UserRole[],
): boolean {
  return hasRole(user, ...roles)
}

export function isSuperAdmin(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'super-admin')
}

/**
 * The permanent Organisation Owner: the single protected account that
 * established the organisation. Distinct from (additional) Super
 * Administrators, whose privileges the Owner may revoke. The designation
 * is a stored, server-managed attribute, never derived from email or name.
 */
export function isOrganisationOwnerUser(user: RoleUserLike | null | undefined): boolean {
  return Boolean(user) && user?.isOrganisationOwner === true
}

export function isAdmin(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'admin')
}

/** Operational user administrators in Stage 2A (see ADR-0006 boundary). */
export function canManageUsers(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'super-admin', 'admin')
}

export function isEditor(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'editor')
}

export function isAuthor(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'author')
}

export function isContentContributor(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'editor', 'author')
}

export function isEnquiryManager(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'enquiry-manager')
}

export function isSelf(
  user: RoleUserLike | null | undefined,
  id: number | string | null | undefined,
): boolean {
  if (!user || user.id === null || user.id === undefined || id === null || id === undefined) {
    return false
  }
  return String(user.id) === String(id)
}

/**
 * Whether an actor may assign `targetRole` to an account.
 * - Super Administrator: any role, including `super-admin`.
 * - Administrator: any role except `super-admin` (top tier stays proprietor-controlled).
 * - Everyone else: no role assignment.
 */
export function canAssignRole(
  actor: RoleUserLike | null | undefined,
  targetRole: unknown,
): boolean {
  if (!isUserRole(targetRole)) return false
  if (isSuperAdmin(actor)) return true
  if (isAdmin(actor)) return targetRole !== 'super-admin'
  return false
}

/**
 * Whether an actor may manage (read/update/delete/lock) an account whose
 * current role is `targetRole`. Administrators cannot touch super-admin
 * accounts at all; only the Super Administrator can.
 */
export function canManageUserAccount(
  actor: RoleUserLike | null | undefined,
  targetRole: unknown,
): boolean {
  if (!isActiveUser(actor) || !isUserRole(targetRole)) return false
  if (isSuperAdmin(actor)) return true
  if (isAdmin(actor)) return targetRole !== 'super-admin'
  return false
}

export function canManageEnquiries(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'super-admin', 'enquiry-manager')
}

/**
 * Broad "has any content role" check only — NOT publication authority.
 * Use `canPublish`/`canReviewContent` for status transitions (Stage 2B).
 */
export function canManageContent(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'super-admin', 'admin', 'editor', 'author')
}

/** Publication authority is separate from editing (SRS §3.4, §9.4): Super Administrator + Editor. */
export function canPublish(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'super-admin', 'editor')
}

/** Review authority (move work through In Review, approve): Super Administrator + Editor. */
export function canReviewContent(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'super-admin', 'editor')
}

export function canEditAnyContent(user: RoleUserLike | null | undefined): boolean {
  return hasRole(user, 'super-admin', 'admin', 'editor')
}

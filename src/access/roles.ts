/**
 * CMS administrator roles (SRS §3, §10.2).
 *
 * - `super-admin` — Proprietor / Super Administrator: full control (§3.2).
 * - `admin` — Approved technical and operational administration (§3.3).
 *   Must not imply unrestricted access to security-sensitive settings.
 * - `editor` — Content management and review (§3.4).
 * - `author` — Content creation and submission for review (§3.5).
 * - `enquiry-manager` — Enquiry administration only (§3.6). This is a lateral
 *   role: it implies no content, user-administration or configuration rights.
 *
 * The exact admin/super-admin boundary is only partly specified by the SRS;
 * the conservative boundary implemented in Stage 2A is recorded in
 * `docs/access-control.md` and ADR-0006 and requires founder confirmation.
 */
export const USER_ROLES = ['super-admin', 'admin', 'editor', 'author', 'enquiry-manager'] as const

export type UserRole = (typeof USER_ROLES)[number]

export const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: 'Super Administrator', value: 'super-admin' },
  { label: 'Administrator', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Author', value: 'author' },
  { label: 'Enquiry Manager', value: 'enquiry-manager' },
]

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (USER_ROLES as readonly string[]).includes(value)
}

/** Minimal shape of a user-like object evaluated by the access helpers. */
export interface RoleUserLike {
  id?: number | string | null
  role?: unknown
  isActive?: unknown
  isOrganisationOwner?: unknown
}

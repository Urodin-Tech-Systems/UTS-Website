import type {
  Access,
  CollectionBeforeOperationHook,
  CollectionConfig,
  Where,
  PayloadRequest,
} from 'payload'

import { APIError } from 'payload'
import { auditAfterChange, auditBeforeDelete } from '../access/audit'
import {
  assertDeletableUser,
  assertNotLastSuperAdminDemotion,
  assertNotLastActiveSuperAdminSuspension,
  assertRoleAssignmentAllowed,
  assertUserActive,
} from '../access/guards'
import { canManageUsers, getUserRole, isActiveUser, isAdmin, isSuperAdmin } from '../access/helpers'
import {
  RATE_LIMIT_POLICIES,
  assertRateLimit,
  getClientIp,
  hashIdentifier,
} from '../access/rate-limit'
import { ROLE_OPTIONS } from '../access/roles'
import { isSecureDeployment } from '../lib/env'

/** Session revocation hook: denies all operations for suspended users (AUTH-007). */
function assertActiveSession({ req }: { req: PayloadRequest }): void {
  if (req.user && !isActiveUser(req.user)) {
    throw new APIError('This administrator account has been suspended.', 403)
  }
}

/**
 * CMS administrator identities and roles (SRS §3, §4.10, §10, §15.3).
 *
 * Server-side enforcement is layered, because hiding admin UI controls is not
 * authorisation (§3.7):
 *  1. Collection access — who may create/read/update/delete/unlock accounts.
 *  2. Field access — only user administrators may write `role`/`isActive`.
 *  3. Hooks — role assignment, last-super-admin and self-deletion guards run
 *     on every mutation (REST, GraphQL and Local API alike), plus suspension
 *     at login (AUTH-007). See `docs/access-control.md` for the full matrix.
 *
 * Payload's first-user registration (`registerFirstUser`) bypasses collection
 * access by design, but only while the collection is empty; the hook requires
 * that first account to be Super Administrator, and the controlled
 * provisioning script (`pnpm create:admin`) should be used before the admin
 * URL is reachable by anyone else (§10.4).
 */

const createAccess: Access = ({ req }) => isSuperAdmin(req.user) || isAdmin(req.user)

const readAccess: Access = ({ req }): boolean | Where => {
  const { user } = req
  if (!user || !isActiveUser(user)) return false
  if (isSuperAdmin(user)) return true
  if (isAdmin(user)) return { role: { not_equals: 'super-admin' } } satisfies Where
  // Editors, authors, enquiry managers (and any legacy role-less account):
  // own profile only, no privileges follow from this.
  return { id: { equals: user.id } } satisfies Where
}

const updateAccess: Access = readAccess

const deleteAccess: Access = ({ req }): boolean | Where => {
  const { user } = req
  if (!user || !isActiveUser(user)) return false
  if (isSuperAdmin(user)) return true
  if (isAdmin(user)) {
    return {
      and: [{ role: { not_equals: 'super-admin' } }, { id: { not_equals: user.id } }],
    } satisfies Where
  }
  return false
}

const unlockAccess: Access = ({ req }): boolean | Where => {
  const { user } = req
  if (!user || !isActiveUser(user)) return false
  if (isSuperAdmin(user)) return true
  if (isAdmin(user)) return { role: { not_equals: 'super-admin' } } satisfies Where
  return false
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    // Session cookie is HttpOnly by default. Secure follows the configured public URL,
    // so HTTPS deployments are always Secure while local HTTP development still works.
    cookies: {
      secure: isSecureDeployment(),
      sameSite: 'Lax',
    },
  },
  access: {
    create: createAccess,
    read: readAccess,
    update: updateAccess,
    delete: deleteAccess,
    unlock: unlockAccess,
    readVersions: () => false,
  },
  hooks: {
    beforeChange: [
      assertActiveSession,
      async ({ data, operation, originalDoc, req }) => {
        const record = (data ?? {}) as Record<string, unknown>
        const actor = req.user ?? undefined

        let isFirstUser = false
        if (operation === 'create' && !actor) {
          const existing = await req.payload.find({
            collection: 'users',
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          isFirstUser = existing.totalDocs === 0
        }

        assertRoleAssignmentAllowed({
          actor,
          targetRole: record.role,
          currentRole: (originalDoc as Record<string, unknown> | undefined)?.role,
          operation,
          isFirstUser,
        })

        if (
          operation === 'update' &&
          (originalDoc as Record<string, unknown> | undefined)?.role === 'super-admin' &&
          record.role !== undefined &&
          record.role !== 'super-admin'
        ) {
          const supers = await req.payload.find({
            collection: 'users',
            where: { role: { equals: 'super-admin' } },
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          assertNotLastSuperAdminDemotion({
            currentRole: 'super-admin',
            targetRole: record.role,
            superAdminCount: supers.totalDocs,
          })
        }

        // Owner-lockout safeguard: suspending the last active Super
        // Administrator is refused (demotion/deletion have their own
        // guards above); with another active Super Administrator present,
        // suspension — including of a second Super Administrator — works.
        if (
          operation === 'update' &&
          (originalDoc as Record<string, unknown> | undefined)?.role === 'super-admin' &&
          record.isActive === false
        ) {
          const activeSupers = await req.payload.find({
            collection: 'users',
            where: {
              and: [{ role: { equals: 'super-admin' } }, { isActive: { equals: true } }],
            },
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          assertNotLastActiveSuperAdminSuspension({
            currentRole: 'super-admin',
            targetIsActiveNow: (originalDoc as Record<string, unknown> | undefined)?.isActive,
            targetIsActiveNext: record.isActive,
            activeSuperAdminCount: activeSupers.totalDocs,
          })
        }

        return data
      },
    ],
    beforeRead: [assertActiveSession],
    beforeDelete: [
      assertActiveSession,
      async ({ id, req }) => {
        const target = await req.payload.findByID({
          collection: 'users',
          id,
          depth: 0,
          overrideAccess: true,
          req,
        })
        const targetRole = getUserRole(target)
        let superAdminCount = 0
        if (targetRole === 'super-admin') {
          const supers = await req.payload.find({
            collection: 'users',
            where: { role: { equals: 'super-admin' } },
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          superAdminCount = supers.totalDocs
        }
        assertDeletableUser({
          actor: req.user ?? undefined,
          targetId: id,
          targetRole,
          superAdminCount,
        })
      },
      auditBeforeDelete('users'),
    ],
    beforeOperation: [
      assertActiveSession as CollectionBeforeOperationHook,
      // BR-10: count every login attempt (success or failure) before any
      // credential check runs — Payload's `login` beforeOperation fires
      // ahead of password verification, unlike `beforeLogin`.
      //
      // Payload passes the operation arguments as `args`; the login body
      // lives at `args.data` (not top-level `data`). Reading the wrong
      // shape silently keyed every login on an empty email.
      (async (hookArgs: unknown) => {
        const { args, operation } = hookArgs as {
          args?: { data?: { email?: unknown }; req?: PayloadRequest }
          operation: string
        }
        if (operation === 'login' && args?.req) {
          const email = args.data?.email
          const ip = getClientIp(args.req.headers)
          await assertRateLimit(args.req.payload as never, {
            bucket: 'login',
            keyMaterial: `login|${ip}|${hashIdentifier(typeof email === 'string' ? email : undefined)}`,
            ...RATE_LIMIT_POLICIES.login,
          })
        }
        // Return void: Payload keeps the original operation args when a
        // beforeOperation hook returns undefined. Returning a partial
        // args object would drop `collection` and break the operation.
        return undefined
      }) as unknown as CollectionBeforeOperationHook,
    ],
    beforeLogin: [
      ({ user }) => {
        assertUserActive(user)
        return user
      },
    ],
    afterChange: [auditAfterChange('users')],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      admin: {
        description: 'Display name shown in the CMS. May be edited by the account holder.',
      },
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      options: ROLE_OPTIONS,
      admin: {
        description:
          'Access level for this administrator (SRS §3). Only Super Administrators and Administrators may set this; Administrators cannot assign the Super Administrator role.',
      },
      access: {
        create: ({ req }) => !req.user || canManageUsers(req.user),
        read: ({ req }) => Boolean(req.user),
        update: ({ req }) => canManageUsers(req.user),
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Untick to suspend this administrator: login is refused and all access helpers grant no privileges. Only user administrators may change this.',
      },
      access: {
        create: ({ req }) => !req.user || canManageUsers(req.user),
        read: ({ req }) => Boolean(req.user),
        update: ({ req }) => canManageUsers(req.user),
      },
    },
  ],
}

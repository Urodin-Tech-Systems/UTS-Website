import { describe, expect, it } from 'vitest'

import {
  assertDeletableUser,
  assertNotLastSuperAdminDemotion,
  assertNotLastActiveSuperAdminSuspension,
  assertOrganisationOwnerDesignation,
  assertRoleAssignmentAllowed,
  assertUserActive,
} from '../../src/access/guards'
import {
  canAssignRole,
  canManageContent,
  canManageEnquiries,
  canManageUserAccount,
  canManageUsers,
  getUserRole,
  hasRole,
  isActiveUser,
  isContentContributor,
  isOrganisationOwnerUser,
  isSelf,
  isSuperAdmin,
} from '../../src/access/helpers'
import { isUserRole, USER_ROLES } from '../../src/access/roles'

const superAdmin = { id: 1, role: 'super-admin' }
const admin = { id: 2, role: 'admin' }
const editor = { id: 3, role: 'editor' }
const author = { id: 4, role: 'author' }
const enquiryManager = { id: 5, role: 'enquiry-manager' }
const suspendedSuper = { id: 6, role: 'super-admin', isActive: false }
const roleLess = { id: 7 }

describe('roles', () => {
  it('exposes exactly the SRS Stage 2A roles', () => {
    expect([...USER_ROLES]).toEqual(['super-admin', 'admin', 'editor', 'author', 'enquiry-manager'])
    expect(isUserRole('editor')).toBe(true)
    expect(isUserRole('Super Admin')).toBe(false)
    expect(isUserRole(undefined)).toBe(false)
    expect(getUserRole(roleLess)).toBeUndefined()
    expect(getUserRole(null)).toBeUndefined()
  })
})

describe('access helpers fail closed', () => {
  it('grants nothing to anonymous, role-less or suspended users', () => {
    for (const user of [null, undefined, roleLess, suspendedSuper, { role: 'bogus' }]) {
      expect(isSuperAdmin(user)).toBe(false)
      expect(canManageUsers(user)).toBe(false)
      expect(canManageContent(user)).toBe(false)
      expect(canManageEnquiries(user)).toBe(false)
      expect(hasRole(user, 'super-admin', 'admin', 'editor', 'author', 'enquiry-manager')).toBe(
        false,
      )
    }
  })

  it('suspended users are identified but hold no privileges', () => {
    expect(isActiveUser(suspendedSuper)).toBe(false)
    expect(isActiveUser(superAdmin)).toBe(true)
    expect(isActiveUser({ role: 'editor' })).toBe(true)
  })

  it('matches roles and capabilities per SRS §3', () => {
    expect(isSuperAdmin(superAdmin)).toBe(true)
    expect(canManageUsers(admin)).toBe(true)
    expect(canManageUsers(editor)).toBe(false)
    expect(canManageUsers(enquiryManager)).toBe(false)
    expect(isContentContributor(editor)).toBe(true)
    expect(isContentContributor(author)).toBe(true)
    expect(isContentContributor(enquiryManager)).toBe(false)
    expect(canManageEnquiries(enquiryManager)).toBe(true)
    expect(canManageEnquiries(editor)).toBe(false)
    expect(canManageEnquiries(superAdmin)).toBe(true)
    expect(canManageContent(author)).toBe(true)
    expect(canManageContent(enquiryManager)).toBe(false)
  })

  it('identifies self across numeric/string id shapes only', () => {
    expect(isSelf(editor, 3)).toBe(true)
    expect(isSelf(editor, '3')).toBe(true)
    expect(isSelf(editor, 4)).toBe(false)
    expect(isSelf(null, 3)).toBe(false)
    expect(isSelf(editor, undefined)).toBe(false)
  })
})

describe('canAssignRole (privilege-escalation boundary)', () => {
  it('super-admin may assign every role including super-admin', () => {
    for (const role of USER_ROLES) {
      expect(canAssignRole(superAdmin, role)).toBe(true)
    }
  })

  it('admin may assign every role except super-admin', () => {
    expect(canAssignRole(admin, 'admin')).toBe(true)
    expect(canAssignRole(admin, 'editor')).toBe(true)
    expect(canAssignRole(admin, 'author')).toBe(true)
    expect(canAssignRole(admin, 'enquiry-manager')).toBe(true)
    expect(canAssignRole(admin, 'super-admin')).toBe(false)
  })

  it('editor, author and enquiry-manager may assign no roles', () => {
    for (const actor of [editor, author, enquiryManager]) {
      expect(canAssignRole(actor, 'author')).toBe(false)
      expect(canAssignRole(actor, 'super-admin')).toBe(false)
    }
  })

  it('rejects invalid target roles for everyone', () => {
    expect(canAssignRole(superAdmin, 'owner')).toBe(false)
    expect(canAssignRole(superAdmin, undefined)).toBe(false)
  })
})

describe('canManageUserAccount', () => {
  it('admin cannot manage super-admin accounts', () => {
    expect(canManageUserAccount(admin, 'super-admin')).toBe(false)
    expect(canManageUserAccount(admin, 'editor')).toBe(true)
    expect(canManageUserAccount(superAdmin, 'super-admin')).toBe(true)
    expect(canManageUserAccount(editor, 'author')).toBe(false)
  })
})

describe('assertRoleAssignmentAllowed', () => {
  it('allows unchanged role on update for any actor', () => {
    expect(() =>
      assertRoleAssignmentAllowed({
        actor: editor,
        currentRole: 'editor',
        targetRole: 'editor',
        operation: 'update',
      }),
    ).not.toThrow()
  })

  it('blocks a self-service privilege-escalation attempt', () => {
    expect(() =>
      assertRoleAssignmentAllowed({
        actor: editor,
        currentRole: 'editor',
        targetRole: 'super-admin',
        operation: 'update',
      }),
    ).toThrow(/not permitted/i)
  })

  it('blocks admin minting a super-admin', () => {
    expect(() =>
      assertRoleAssignmentAllowed({
        actor: admin,
        targetRole: 'super-admin',
        operation: 'create',
      }),
    ).toThrow(/not permitted/i)
  })

  it('blocks non-super-admin changing a super-admin role', () => {
    expect(() =>
      assertRoleAssignmentAllowed({
        actor: admin,
        currentRole: 'super-admin',
        targetRole: 'admin',
        operation: 'update',
      }),
    ).toThrow(/Super Administrator/i)
  })

  it('requires the first user to be super-admin, and requires a role on create', () => {
    expect(() =>
      assertRoleAssignmentAllowed({
        targetRole: 'editor',
        operation: 'create',
        isFirstUser: true,
      }),
    ).toThrow(/first CMS user/i)
    expect(() =>
      assertRoleAssignmentAllowed({
        targetRole: 'super-admin',
        operation: 'create',
        isFirstUser: true,
      }),
    ).not.toThrow()
    expect(() => assertRoleAssignmentAllowed({ operation: 'create' })).toThrow(/role is required/i)
    expect(() => assertRoleAssignmentAllowed({ targetRole: 'bogus', operation: 'create' })).toThrow(
      /Invalid CMS role/,
    )
  })

  it('allows trusted server-side creates after the first user (script/tests boundary)', () => {
    expect(() =>
      assertRoleAssignmentAllowed({
        targetRole: 'editor',
        operation: 'create',
        isFirstUser: false,
      }),
    ).not.toThrow()
  })
})

describe('last-super-admin and deletion guards', () => {
  it('blocks demoting or deleting the last super-admin', () => {
    expect(() =>
      assertNotLastSuperAdminDemotion({
        currentRole: 'super-admin',
        targetRole: 'admin',
        superAdminCount: 1,
      }),
    ).toThrow(/last Super Administrator/)
    expect(() =>
      assertNotLastSuperAdminDemotion({
        currentRole: 'super-admin',
        targetRole: 'admin',
        superAdminCount: 2,
      }),
    ).not.toThrow()
    expect(() =>
      assertDeletableUser({
        actor: superAdmin,
        targetId: 9,
        targetRole: 'super-admin',
        superAdminCount: 1,
      }),
    ).toThrow(/last Super Administrator/)
  })

  it('blocks deleting your own account', () => {
    expect(() =>
      assertDeletableUser({ actor: editor, targetId: 3, targetRole: 'editor', superAdminCount: 2 }),
    ).toThrow(/your own/)
    expect(() =>
      assertDeletableUser({
        actor: superAdmin,
        targetId: 9,
        targetRole: 'editor',
        superAdminCount: 2,
      }),
    ).not.toThrow()
  })

  it('blocks suspending the last active super-admin but allows it when another remains', () => {
    expect(() =>
      assertNotLastActiveSuperAdminSuspension({
        currentRole: 'super-admin',
        targetIsActiveNow: true,
        targetIsActiveNext: false,
        activeSuperAdminCount: 1,
      }),
    ).toThrow(/last active Super Administrator/)
    expect(() =>
      assertNotLastActiveSuperAdminSuspension({
        currentRole: 'super-admin',
        targetIsActiveNow: true,
        targetIsActiveNext: false,
        activeSuperAdminCount: 2,
      }),
    ).not.toThrow()
    // Already-suspended targets and non-super-admin roles are unaffected.
    expect(() =>
      assertNotLastActiveSuperAdminSuspension({
        currentRole: 'super-admin',
        targetIsActiveNow: false,
        targetIsActiveNext: false,
        activeSuperAdminCount: 1,
      }),
    ).not.toThrow()
    expect(() =>
      assertNotLastActiveSuperAdminSuspension({
        currentRole: 'editor',
        targetIsActiveNow: true,
        targetIsActiveNext: false,
        activeSuperAdminCount: 1,
      }),
    ).not.toThrow()
  })

  it('protects the Organisation Owner from demotion, suspension and deletion', () => {
    const owner = { id: 99, role: 'super-admin', isOrganisationOwner: true }
    expect(isOrganisationOwnerUser(owner)).toBe(true)
    expect(isOrganisationOwnerUser(superAdmin)).toBe(false)
    expect(isOrganisationOwnerUser(null)).toBe(false)
    // Even with other super-admins present, the Owner is never demotable.
    expect(() =>
      assertNotLastSuperAdminDemotion({
        currentRole: 'super-admin',
        targetRole: 'admin',
        superAdminCount: 3,
        targetIsOwner: true,
      }),
    ).toThrow(/Organisation Owner/)
    expect(() =>
      assertNotLastActiveSuperAdminSuspension({
        currentRole: 'super-admin',
        targetIsActiveNow: true,
        targetIsActiveNext: false,
        activeSuperAdminCount: 3,
        targetIsOwner: true,
      }),
    ).toThrow(/Organisation Owner/)
    // Any authenticated actor — including another super-admin — is refused;
    // only the trusted server-side boundary (actor undefined) may remove it.
    expect(() =>
      assertDeletableUser({
        actor: superAdmin,
        targetId: 99,
        targetRole: 'super-admin',
        superAdminCount: 3,
        targetIsOwner: true,
      }),
    ).toThrow(/Organisation Owner/)
    expect(() =>
      assertDeletableUser({
        actor: undefined,
        targetId: 99,
        targetRole: 'super-admin',
        superAdminCount: 3,
        targetIsOwner: true,
      }),
    ).not.toThrow()
  })

  it('enforces the single-owner designation invariant', () => {
    // Trusted provisioning (no actor) may designate the first owner.
    expect(() =>
      assertOrganisationOwnerDesignation({
        actorPresent: false,
        actorIsOwner: false,
        nextIsOwner: true,
        hasExistingOwner: false,
      }),
    ).not.toThrow()
    // A second owner can never be designated.
    expect(() =>
      assertOrganisationOwnerDesignation({
        actorPresent: false,
        actorIsOwner: false,
        nextIsOwner: true,
        hasExistingOwner: true,
      }),
    ).toThrow(/already exists/)
    // A non-owner authenticated actor cannot designate an owner.
    expect(() =>
      assertOrganisationOwnerDesignation({
        actorPresent: true,
        actorIsOwner: false,
        nextIsOwner: true,
        hasExistingOwner: false,
      }),
    ).toThrow(/Only the Organisation Owner/)
    // The designation can never be removed.
    expect(() =>
      assertOrganisationOwnerDesignation({
        actorPresent: true,
        actorIsOwner: true,
        currentIsOwner: true,
        nextIsOwner: false,
        hasExistingOwner: true,
      }),
    ).toThrow(/cannot be removed/)
  })
})

describe('assertUserActive (suspension)', () => {
  it('blocks suspended accounts and allows active/legacy accounts', () => {
    expect(() => assertUserActive({ isActive: false })).toThrow(/suspended/)
    expect(() => assertUserActive({ isActive: true })).not.toThrow()
    expect(() => assertUserActive({})).not.toThrow()
    expect(() => assertUserActive(null)).not.toThrow()
  })
})

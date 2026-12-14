import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  OWNER_PROVISIONING_CONFIRMATION,
  provisionOrganisationOwner,
} from '@/access/provision-owner'
import {
  OWNER_PASSWORD_RESET_CONFIRMATION,
  resetOrganisationOwnerPassword,
} from '@/access/reset-owner-password'
import config from '@/payload.config'
import type { User } from '@/payload-types'

/**
 * Organisation Owner provisioning + protection (Local API boundary).
 *
 * Integration suites run against a disposable database (CI ephemeral DB;
 * locally use a throwaway database via DATABASE_URL). This suite asserts
 * its fixtures are the only owner: if a pre-existing foreign Organisation
 * Owner is present, every test skips rather than touching a real account.
 * All fixture accounts created here are deleted in afterAll through the
 * trusted no-actor path, restoring the no-owner state.
 *
 * REST/GraphQL coverage of the same protections lives in
 * tests/int/http-authz.int.spec.ts (gated on E2E_BASE_URL).
 */
let payload: Payload
const stamp = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`
const emailFor = (label: string) => `ownerprov-${label}-${stamp}@example.test`
const password = 'ownerprov-test-password-123'

interface Fixture {
  user: User
  email: string
}

const createdIds: number[] = []
let foreignOwnerPresent = false

function track(fixture: Fixture): Fixture {
  createdIds.push(fixture.user.id)
  return fixture
}

async function createFixture(
  label: string,
  role: NonNullable<User['role']>,
  extra: object = {},
): Promise<Fixture> {
  const email = emailFor(label)
  const user = await payload.create({
    collection: 'users',
    data: { email, password, role, ...extra },
    overrideAccess: true,
  })
  return track({ user, email })
}

async function findByEmail(email: string): Promise<User | undefined> {
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return found.docs[0]
}

async function ownerCount(): Promise<number> {
  const owners = await payload.find({
    collection: 'users',
    where: { isOrganisationOwner: { equals: true } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  return owners.totalDocs
}

const skipIfForeignOwner = () => foreignOwnerPresent

let bootstrapSuper: Fixture
let admin: Fixture
let owner: Fixture
let additionalSuper: Fixture

describe('Organisation Owner provisioning (Local API)', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const owners = await payload.find({
      collection: 'users',
      where: { isOrganisationOwner: { equals: true } },
      limit: 100,
      depth: 0,
      overrideAccess: true,
    })
    foreignOwnerPresent = owners.docs.some((doc) => !/^ownerprov-.*@example\.test$/.test(doc.email))
    if (foreignOwnerPresent) return
    bootstrapSuper = await createFixture('bootstrap-super', 'super-admin')
    admin = await createFixture('admin', 'admin')
  }, 120_000)

  afterAll(async () => {
    if (foreignOwnerPresent) return
    for (const id of [...createdIds].reverse()) {
      await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => {})
    }
    createdIds.length = 0
  })

  it('refuses provisioning without explicit confirmation and refuses short/absent passwords', async () => {
    if (skipIfForeignOwner()) return
    await expect(
      provisionOrganisationOwner(payload, {
        email: emailFor('no-confirm'),
        password,
        confirmation: 'yes',
      }),
    ).rejects.toThrow(/confirmation/i)
    await expect(
      provisionOrganisationOwner(payload, {
        email: emailFor('short-pass'),
        password: 'short',
        confirmation: OWNER_PROVISIONING_CONFIRMATION,
      }),
    ).rejects.toThrow(/at least 12 characters/i)
    await expect(
      provisionOrganisationOwner(payload, {
        email: emailFor('no-pass'),
        confirmation: OWNER_PROVISIONING_CONFIRMATION,
      }),
    ).rejects.toThrow(/at least 12 characters/i)
    expect(await ownerCount()).toBe(0)
    expect(await findByEmail(emailFor('no-confirm'))).toBeUndefined()
  })

  it('blocks a non-owner Super Administrator and an Administrator from designating an Owner via the API', async () => {
    if (skipIfForeignOwner()) return
    // This is the reported failure: while no owner exists, the CMS offers
    // no designation control and the server rejects direct attempts too.
    // Outcome assertion (not mechanism): field access strips the flag for
    // a non-owner actor and the hook rejects it where the value reaches
    // it — either way no owner may result.
    const sneakyEmail = emailFor('sneaky-owner')
    await payload
      .create({
        collection: 'users',
        data: {
          email: sneakyEmail,
          password,
          role: 'super-admin',
          isOrganisationOwner: true,
        },
        overrideAccess: false,
        user: bootstrapSuper.user,
      })
      .catch(() => null)
    const sneaky = await findByEmail(sneakyEmail)
    expect(sneaky?.isOrganisationOwner).not.toBe(true)
    if (sneaky) track({ user: sneaky, email: sneakyEmail })

    // Administrator smuggling the flag on create: the stored account must
    // not be an owner either way (rejected or stripped).
    const smuggledEmail = emailFor('admin-smuggle-owner')
    await payload
      .create({
        collection: 'users',
        data: {
          email: smuggledEmail,
          password,
          role: 'editor',
          isOrganisationOwner: true,
        },
        overrideAccess: false,
        user: admin.user,
      })
      .catch(() => null)
    const smuggled = await findByEmail(smuggledEmail)
    expect(smuggled?.isOrganisationOwner).not.toBe(true)
    if (smuggled) track({ user: smuggled, email: smuggledEmail })

    // Administrator setting the flag on their own profile: stripped.
    await payload
      .update({
        collection: 'users',
        id: admin.user.id,
        data: { isOrganisationOwner: true },
        overrideAccess: false,
        user: admin.user,
      })
      .catch(() => null)
    const adminAfter = await payload.findByID({
      collection: 'users',
      id: admin.user.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(adminAfter.isOrganisationOwner).not.toBe(true)
    expect(await ownerCount()).toBe(0)
  })

  it('designates an existing Super Administrator as the Organisation Owner via controlled provisioning', async () => {
    if (skipIfForeignOwner()) return
    const result = await provisionOrganisationOwner(payload, {
      email: bootstrapSuper.email,
      confirmation: OWNER_PROVISIONING_CONFIRMATION,
    })
    expect(result.mode).toBe('designated')
    expect(result.userId).toBe(bootstrapSuper.user.id)

    const stored = await payload.findByID({
      collection: 'users',
      id: bootstrapSuper.user.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(stored.isOrganisationOwner).toBe(true)
    expect(stored.role).toBe('super-admin')
    expect(stored.isActive).not.toBe(false)
    expect(await ownerCount()).toBe(1)
    owner = { user: stored, email: bootstrapSuper.email }

    // Auditable: explicit provisioning row plus the standard change audit.
    const audits = await payload.find({
      collection: 'audit-logs',
      where: { action: { equals: 'organisation-owner.provisioned' } },
      limit: 10,
      depth: 0,
      overrideAccess: true,
    })
    expect(audits.totalDocs).toBeGreaterThanOrEqual(1)
  })

  it('refuses any second provisioning (create or designate) once an Owner exists', async () => {
    if (skipIfForeignOwner()) return
    await expect(
      provisionOrganisationOwner(payload, {
        email: emailFor('second-create'),
        password,
        confirmation: OWNER_PROVISIONING_CONFIRMATION,
      }),
    ).rejects.toThrow(/already exists/i)
    await expect(
      provisionOrganisationOwner(payload, {
        email: admin.email,
        confirmation: OWNER_PROVISIONING_CONFIRMATION,
      }),
    ).rejects.toThrow(/already exists/i)
    expect(await ownerCount()).toBe(1)
    expect(await findByEmail(emailFor('second-create'))).toBeUndefined()
  })

  it('protects the Owner from an additional Super Administrator and from self-removal (Local API)', async () => {
    if (skipIfForeignOwner()) return
    const created = await payload.create({
      collection: 'users',
      data: { email: emailFor('additional-super'), password, role: 'super-admin' },
      overrideAccess: false,
      user: owner.user,
    })
    additionalSuper = track({ user: created, email: created.email })

    for (const data of [{ name: 'Nope' }, { role: 'admin' }, { isActive: false }] as object[]) {
      await expect(
        payload.update({
          collection: 'users',
          id: owner.user.id,
          data: data as never,
          overrideAccess: false,
          user: additionalSuper.user,
        }),
      ).rejects.toThrow(/Organisation Owner/i)
    }
    await expect(
      payload.delete({
        collection: 'users',
        id: owner.user.id,
        overrideAccess: false,
        user: additionalSuper.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)

    // The Owner themselves cannot demote, suspend or delete the account.
    await expect(
      payload.update({
        collection: 'users',
        id: owner.user.id,
        data: { role: 'admin' },
        overrideAccess: false,
        user: owner.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)
    await expect(
      payload.update({
        collection: 'users',
        id: owner.user.id,
        data: { isActive: false },
        overrideAccess: false,
        user: owner.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)
    await expect(
      payload.delete({
        collection: 'users',
        id: owner.user.id,
        overrideAccess: false,
        user: owner.user,
      }),
      // Self-deletion guard fires first; either way the Owner cannot
      // delete their own protected account.
    ).rejects.toThrow(/your own|Organisation Owner/i)

    // Ordinary Administrator cannot touch the Owner either.
    await expect(
      payload.update({
        collection: 'users',
        id: owner.user.id,
        data: { name: 'Nope' },
        overrideAccess: false,
        user: admin.user,
      }),
    ).rejects.toMatchObject({ status: 403 })

    // Designation removal attempt leaves the persisted flag intact.
    await payload
      .update({
        collection: 'users',
        id: owner.user.id,
        data: { isOrganisationOwner: false },
        overrideAccess: false,
        user: owner.user,
      })
      .catch(() => null)
    const stored = await payload.findByID({
      collection: 'users',
      id: owner.user.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(stored.isOrganisationOwner).toBe(true)
    expect(stored.role).toBe('super-admin')
    expect(stored.isActive).not.toBe(false)
  })

  it('lets the Owner manage additional Super Administrators, and blocks Administrator escalation', async () => {
    if (skipIfForeignOwner()) return
    // Owner promotes an editor to additional Super Administrator.
    const delegate = await createFixture('delegate', 'editor')
    await payload.update({
      collection: 'users',
      id: delegate.user.id,
      data: { role: 'super-admin' },
      overrideAccess: false,
      user: owner.user,
    })
    // Owner suspends them (login refused), reactivates, demotes, deletes.
    await payload.update({
      collection: 'users',
      id: delegate.user.id,
      data: { isActive: false },
      overrideAccess: false,
      user: owner.user,
    })
    await expect(
      payload.login({
        collection: 'users',
        data: { email: delegate.email, password },
        overrideAccess: false,
      }),
    ).rejects.toThrow(/suspended/i)
    await payload.update({
      collection: 'users',
      id: delegate.user.id,
      data: { isActive: true },
      overrideAccess: false,
      user: owner.user,
    })
    await payload.update({
      collection: 'users',
      id: delegate.user.id,
      data: { role: 'editor' },
      overrideAccess: false,
      user: owner.user,
    })
    await payload.delete({
      collection: 'users',
      id: delegate.user.id,
      overrideAccess: false,
      user: owner.user,
    })
    createdIds.splice(createdIds.indexOf(delegate.user.id), 1)

    // Administrator cannot escalate own role to super-admin.
    await expect(
      payload.update({
        collection: 'users',
        id: admin.user.id,
        data: { role: 'super-admin' },
        overrideAccess: false,
        user: admin.user,
      }),
    ).rejects.toThrow(/not permitted/i)
    const adminAfter = await payload.findByID({
      collection: 'users',
      id: admin.user.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(adminAfter.role).toBe('admin')
  })

  it('creates the Owner from scratch when none exists (trusted cleanup restores no-owner state)', async () => {
    if (skipIfForeignOwner()) return
    // Trusted no-actor boundary only (provisioning/test cleanup): remove
    // the designated owner so the create path can be exercised.
    await payload.delete({
      collection: 'users',
      id: owner.user.id,
      overrideAccess: true,
    })
    createdIds.splice(createdIds.indexOf(owner.user.id), 1)
    expect(await ownerCount()).toBe(0)

    const email = emailFor('created-owner')
    const result = await provisionOrganisationOwner(payload, {
      email,
      password,
      name: 'Disposable Owner Fixture',
      confirmation: OWNER_PROVISIONING_CONFIRMATION,
    })
    expect(result.mode).toBe('created')
    const stored = await payload.findByID({
      collection: 'users',
      id: result.userId,
      depth: 0,
      overrideAccess: true,
    })
    track({ user: stored, email })
    expect(stored.isOrganisationOwner).toBe(true)
    expect(stored.role).toBe('super-admin')
    expect(stored.name).toBe('Disposable Owner Fixture')
    expect(await ownerCount()).toBe(1)
  })

  it('resets only the existing Owner password through trusted recovery (no takeover path)', async () => {
    if (skipIfForeignOwner()) return
    const owners = await payload.find({
      collection: 'users',
      where: { isOrganisationOwner: { equals: true } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const currentOwner = owners.docs[0]
    expect(currentOwner).toBeTruthy()
    const ownerEmail = currentOwner!.email
    const newPassword = 'owner-reset-new-password-456'

    // Wrong confirmation and short password: refused, nothing changes.
    await expect(
      resetOrganisationOwnerPassword(payload, {
        email: ownerEmail,
        newPassword,
        confirmation: 'yes',
      }),
    ).rejects.toThrow(/confirmation/i)
    await expect(
      resetOrganisationOwnerPassword(payload, {
        email: ownerEmail,
        newPassword: 'short',
        confirmation: OWNER_PASSWORD_RESET_CONFIRMATION,
      }),
    ).rejects.toThrow(/at least 12 characters/i)

    // A non-Owner account (the Administrator fixture) can never be the
    // reset target: recovery resets the existing Owner only.
    await expect(
      resetOrganisationOwnerPassword(payload, {
        email: admin.email,
        newPassword,
        confirmation: OWNER_PASSWORD_RESET_CONFIRMATION,
      }),
    ).rejects.toThrow(/not the designated Organisation Owner/i)

    const result = await resetOrganisationOwnerPassword(payload, {
      email: ownerEmail,
      newPassword,
      confirmation: OWNER_PASSWORD_RESET_CONFIRMATION,
    })
    expect(result.userId).toBe(currentOwner!.id)

    // New password works, old password no longer does; designation intact.
    const login = await payload.login({
      collection: 'users',
      data: { email: ownerEmail, password: newPassword },
      overrideAccess: false,
    })
    expect(login.user?.id).toBe(currentOwner!.id)
    await expect(
      payload.login({
        collection: 'users',
        data: { email: ownerEmail, password },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    const stored = await payload.findByID({
      collection: 'users',
      id: currentOwner!.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(stored.isOrganisationOwner).toBe(true)
    expect(stored.role).toBe('super-admin')
    expect(await ownerCount()).toBe(1)

    const audits = await payload.find({
      collection: 'audit-logs',
      where: { action: { equals: 'organisation-owner.password-reset' } },
      limit: 10,
      depth: 0,
      overrideAccess: true,
    })
    expect(audits.totalDocs).toBeGreaterThanOrEqual(1)
    expect(JSON.stringify(audits.docs)).not.toContain(newPassword)
  })
})

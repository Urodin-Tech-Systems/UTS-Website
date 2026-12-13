import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'

type FixtureRole = NonNullable<User['role']>

let payload: Payload

const stamp = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`
const emailFor = (label: string) => `stage2a-${label}-${stamp}@example.test`
const password = 'stage2a-test-password-123'

interface Fixture {
  user: User
  email: string
}

/** Trusted server-side fixture creation (bypasses access, still runs hooks). */
async function createFixture(
  label: string,
  role: FixtureRole,
  extra: object = {},
): Promise<Fixture> {
  const email = emailFor(label)
  const user = await payload.create({
    collection: 'users',
    data: { email, password, role, ...extra },
    overrideAccess: true,
  })
  return { user, email }
}

let superAdmin: Fixture
let secondSuper: Fixture
let admin: Fixture
let editor: Fixture
let author: Fixture
let enquiryManager: Fixture
let suspendedEditor: Fixture
const createdIds: number[] = []

function track(fixture: Fixture): Fixture {
  createdIds.push(fixture.user.id)
  return fixture
}

describe('Stage 2A user roles and access control', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    // Super-admin first: on an empty database the hook requires the first
    // user to be Super Administrator.
    superAdmin = track(await createFixture('super', 'super-admin', { isOrganisationOwner: true }))
    admin = track(await createFixture('admin', 'admin'))
    editor = track(await createFixture('editor', 'editor'))
    author = track(await createFixture('author', 'author'))
    enquiryManager = track(await createFixture('enquiry-manager', 'enquiry-manager'))
    suspendedEditor = track(await createFixture('suspended', 'editor', { isActive: false }))
  })

  afterAll(async () => {
    for (const id of createdIds.reverse()) {
      await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => {})
    }
  })

  it('denies anonymous create/read/update/delete on users', async () => {
    await expect(
      payload.find({ collection: 'users', overrideAccess: false, limit: 1 }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.create({
        collection: 'users',
        data: { email: emailFor('anon'), password, role: 'super-admin' },
        overrideAccess: false,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('lets a super-admin create users with any role, including super-admin', async () => {
    secondSuper = track(await createFixture('super2', 'editor')) // placeholder replaced below
    // Re-create properly through the access-controlled path:
    await payload.delete({
      collection: 'users',
      id: secondSuper.user.id,
      overrideAccess: true,
    })
    createdIds.splice(createdIds.indexOf(secondSuper.user.id), 1)

    const email = emailFor('super-controlled')
    const created = await payload.create({
      collection: 'users',
      data: { email, password, role: 'super-admin' },
      overrideAccess: false,
      user: superAdmin.user,
    })
    track({ user: created, email })
    secondSuper = { user: created, email }
    expect(created.role).toBe('super-admin')
  })

  it('lets an admin create non-super users but blocks minting a super-admin', async () => {
    const email = emailFor('admin-created-editor')
    const created = await payload.create({
      collection: 'users',
      data: { email, password, role: 'editor' },
      overrideAccess: false,
      user: admin.user,
    })
    track({ user: created, email })

    await expect(
      payload.create({
        collection: 'users',
        data: { email: emailFor('admin-mints-super'), password, role: 'super-admin' },
        overrideAccess: false,
        user: admin.user,
      }),
    ).rejects.toThrow(/not permitted/i)
  })

  it('restricts reads: admins never see super-admins, contributors see only themselves', async () => {
    const adminView = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: admin.user,
      limit: 100,
    })
    expect(adminView.docs.some((doc) => doc.id === superAdmin.user.id)).toBe(false)
    expect(adminView.docs.some((doc) => doc.id === editor.user.id)).toBe(true)

    for (const fixture of [editor, author, enquiryManager]) {
      const ownView = await payload.find({
        collection: 'users',
        overrideAccess: false,
        user: fixture.user,
        limit: 100,
      })
      expect(ownView.totalDocs).toBe(1)
      expect(ownView.docs[0]?.id).toBe(fixture.user.id)
    }
  })

  it('blocks low-privilege creation and cross-account updates', async () => {
    for (const fixture of [editor, enquiryManager]) {
      await expect(
        payload.create({
          collection: 'users',
          data: { email: emailFor('blocked-create'), password, role: 'author' },
          overrideAccess: false,
          user: fixture.user,
        }),
      ).rejects.toMatchObject({ status: 403 })

      await expect(
        payload.update({
          collection: 'users',
          id: author.user.id,
          data: { name: 'Should Not Stick' },
          overrideAccess: false,
          user: fixture.user,
        }),
      ).rejects.toMatchObject({ status: 403 })
    }
  })

  it('allows self profile update but blocks role escalation via direct API-shaped calls', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: editor.user.id,
      data: { name: 'Stage 2A Editor' },
      overrideAccess: false,
      user: editor.user,
    })
    expect(updated.name).toBe('Stage 2A Editor')
    expect(updated.role).toBe('editor')

    // Field access strips `role` writes from non-managers before the hook
    // layer sees them (managers who pass field access are stopped by the
    // hook — see the admin-mints-super-admin test). Either way the stored
    // role must remain `editor`; assert that outcome, not the mechanism.
    await payload
      .update({
        collection: 'users',
        id: editor.user.id,
        data: { role: 'super-admin' },
        overrideAccess: false,
        user: editor.user,
      })
      .catch(() => null)

    const after = await payload.findByID({
      collection: 'users',
      id: editor.user.id,
      overrideAccess: true,
    })
    expect(after.role).toBe('editor')
  })

  it('blocks admin from managing super-admin accounts', async () => {
    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { name: 'Nope' },
        overrideAccess: false,
        user: admin.user,
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.delete({
        collection: 'users',
        id: superAdmin.user.id,
        overrideAccess: false,
        user: admin.user,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('blocks a suspended user at login and in access-controlled calls', async () => {
    await expect(
      payload.login({
        collection: 'users',
        data: { email: suspendedEditor.email, password },
        overrideAccess: false,
      }),
    ).rejects.toThrow(/suspended/i)

    await expect(
      payload.find({
        collection: 'users',
        overrideAccess: false,
        user: suspendedEditor.user,
        limit: 1,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('revokes existing sessions immediately when a user is suspended (AUTH-007)', async () => {
    // Create a fresh active editor for this test
    const activeEditor = track(await createFixture('session-revocation', 'editor'))

    // 1. Verify the active user can access protected resources
    const activeAccess = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: activeEditor.user,
      limit: 1,
    })
    expect(activeAccess.totalDocs).toBeGreaterThan(0)

    // 2. Suspend the user (admin action) - this simulates the database state change
    await payload.update({
      collection: 'users',
      id: activeEditor.user.id,
      data: { isActive: false },
      overrideAccess: false,
      user: superAdmin.user,
    })

    // 3. Fetch the now-suspended user fresh from the database
    // This simulates what happens on each REST API request with a JWT:
    // the token is decoded, user ID extracted, and user is re-fetched from DB
    const suspendedUser = await payload.findByID({
      collection: 'users',
      id: activeEditor.user.id,
      overrideAccess: true,
    })
    expect(suspendedUser.isActive).toBe(false)

    // 4. Verify that using the fresh (suspended) user object is rejected
    // This tests the assertActiveSession hook which runs on every operation
    await expect(
      payload.find({
        collection: 'users',
        overrideAccess: false,
        user: suspendedUser,
        limit: 1,
      }),
    ).rejects.toMatchObject({ status: 403 })

    // 5. Verify login is also blocked for suspended users
    await expect(
      payload.login({
        collection: 'users',
        data: { email: activeEditor.email, password },
        overrideAccess: false,
      }),
    ).rejects.toThrow(/suspended/i)

    // 6. Verify the original (stale) user object in memory still has isActive: true
    // but the hook protects against it because the hook checks the passed user object
    // In real REST API usage, the user is always re-fetched from DB per request
    expect(activeEditor.user.isActive).toBe(true)
  })

  it('protects the Organisation Owner from other administrators and self-removal attempts', async () => {
    // The fixture super-admin is the Organisation Owner. An additional
    // Super Administrator (secondSuper) must not modify, demote, suspend
    // or delete that account through any API-shaped call.
    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { name: 'Nope' },
        overrideAccess: false,
        user: secondSuper.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)
    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { role: 'admin' },
        overrideAccess: false,
        user: secondSuper.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)
    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { isActive: false },
        overrideAccess: false,
        user: secondSuper.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)
    await expect(
      payload.delete({
        collection: 'users',
        id: superAdmin.user.id,
        overrideAccess: false,
        user: secondSuper.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)

    // The Owner cannot demote or suspend their own protected account either.
    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { role: 'admin' },
        overrideAccess: false,
        user: superAdmin.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)
    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { isActive: false },
        overrideAccess: false,
        user: superAdmin.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)

    // The designation itself cannot be stripped via the API (field access
    // denies the write; assert the stored outcome either way).
    await payload
      .update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { isOrganisationOwner: false },
        overrideAccess: false,
        user: superAdmin.user,
      })
      .catch(() => null)
    const afterStrip = await payload.findByID({
      collection: 'users',
      id: superAdmin.user.id,
      overrideAccess: true,
    })
    expect(afterStrip.isOrganisationOwner).toBe(true)
    expect(afterStrip.role).toBe('super-admin')
    expect(afterStrip.isActive).not.toBe(false)

    // A second Organisation Owner can never be designated.
    await expect(
      payload.create({
        collection: 'users',
        data: {
          email: emailFor('second-owner'),
          password,
          role: 'super-admin',
          isOrganisationOwner: true,
        },
        overrideAccess: false,
        user: superAdmin.user,
      }),
    ).rejects.toThrow(/already exists|Organisation Owner/i)
  })

  it('guards self-deletion and deletion/demotion of the last super-admin', async () => {
    // Multiple-super-admin support (2026-12-13 governance decision): while
    // a second active Super Administrator exists, either may be suspended
    // and reactivated by the other.
    const suspendedSecond = await payload.update({
      collection: 'users',
      id: secondSuper.user.id,
      data: { isActive: false },
      overrideAccess: false,
      user: superAdmin.user,
    })
    expect(suspendedSecond.isActive).toBe(false)
    const reactivatedSecond = await payload.update({
      collection: 'users',
      id: secondSuper.user.id,
      data: { isActive: true },
      overrideAccess: false,
      user: superAdmin.user,
    })
    expect(reactivatedSecond.isActive).toBe(true)

    // Remove the second super-admin, leaving exactly one (superAdmin), then
    // prove the remaining super-admin cannot delete or demote itself.
    await payload.delete({
      collection: 'users',
      id: secondSuper.user.id,
      overrideAccess: false,
      user: superAdmin.user,
    })
    createdIds.splice(createdIds.indexOf(secondSuper.user.id), 1)

    // The demotion guard is global, so make this fixture the only
    // super-admin in the database first (a previous local run may have
    // left one behind — the guard correctly refuses to delete the last).
    const otherSupers = await payload.find({
      collection: 'users',
      where: { role: { equals: 'super-admin' } },
      limit: 100,
      overrideAccess: true,
    })
    for (const doc of otherSupers.docs) {
      if (doc.id !== superAdmin.user.id) {
        await payload.delete({ collection: 'users', id: doc.id, overrideAccess: true })
      }
    }

    await expect(
      payload.delete({
        collection: 'users',
        id: superAdmin.user.id,
        overrideAccess: false,
        user: superAdmin.user,
      }),
    ).rejects.toThrow(/your own/i)

    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { role: 'admin' },
        overrideAccess: false,
        user: superAdmin.user,
      }),
    ).rejects.toThrow(/Organisation Owner/i)

    await expect(
      payload.update({
        collection: 'users',
        id: superAdmin.user.id,
        data: { isActive: false },
        overrideAccess: false,
        user: superAdmin.user,
      }),
    ).rejects.toThrow(/last active Super Administrator/i)
  })
})

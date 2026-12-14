import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'

/**
 * P2 — HTTP-boundary authorization (REST + GraphQL) with real JWT sessions.
 *
 * Fixtures are created through the trusted Local API (the same pattern as
 * the other integration suites), but every assertion below goes over real
 * HTTP against the running (production-mode) server and uses tokens issued
 * by POST /api/users/login — no Local API `overrideAccess: false` shortcut
 * and no freshly-fetched user objects for the stale-session proof.
 *
 * Gated on E2E_BASE_URL: CI starts the production server and sets it (see
 * .github/workflows/ci.yml, integration job). Without a server URL the
 * suite skips rather than silently passing.
 */
const BASE = process.env.E2E_BASE_URL?.replace(/\/+$/, '')
const describeHttp = BASE ? describe : describe.skip

let payload: Payload
const stamp = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`
const password = 'http-authz-test-password-123'
const emailFor = (label: string) => `httpauthz-${label}-${stamp}@example.test`
const cleanup: { collection: string; id: number }[] = []

type Role = NonNullable<User['role']>
const users = new Map<Role, { user: User; email: string; token: string }>()
let ownerUser: User
let ownerToken = ''
let draftPostId = 0
let publishedPostId = 0
let enquiryId = 0

async function track<T extends { id: number }>(collection: string, doc: T): Promise<T> {
  cleanup.push({ collection, id: doc.id })
  return doc
}

async function httpLogin(email: string, pass = password): Promise<string> {
  const res = await fetch(`${BASE}/api/users/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: pass }),
  })
  expect(res.status, `login for ${email}`).toBe(200)
  const body = (await res.json()) as { token?: string }
  expect(body.token).toBeTruthy()
  return body.token as string
}

const auth = (token?: string): Record<string, string> =>
  token ? { authorization: `JWT ${token}` } : {}

async function gql(
  token: string | undefined,
  query: string,
): Promise<{ data?: Record<string, { docs?: { id: number }[] }>; errors?: unknown[] }> {
  const res = await fetch(`${BASE}/api/graphql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...auth(token) },
    body: JSON.stringify({ query }),
  })
  return (await res.json()) as never
}

describeHttp('P2 HTTP authorization (REST + GraphQL, real JWTs)', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    for (const role of ['super-admin', 'admin', 'editor', 'author', 'enquiry-manager'] as Role[]) {
      const email = emailFor(role)
      const user = await track(
        'users',
        await payload.create({
          collection: 'users',
          data: { email, password, role },
          overrideAccess: true,
        }),
      )
      users.set(role, { user, email, token: await httpLogin(email) })
    }

    // Disposable Organisation Owner fixture (trusted creation only; the
    // `users.get('super-admin')` fixture above is an *additional* Super
    // Administrator delegate, not the Owner).
    const ownerEmail = emailFor('owner')
    ownerUser = await track(
      'users',
      await payload.create({
        collection: 'users',
        data: { email: ownerEmail, password, role: 'super-admin', isOrganisationOwner: true },
        overrideAccess: true,
      }),
    )
    ownerToken = await httpLogin(ownerEmail)

    const draft = await track(
      'posts',
      await payload.create({
        collection: 'posts',
        data: {
          title: `HTTP AuthZ Draft ${stamp}`,
          status: 'draft',
          createdBy: users.get('author')!.user.id,
        } as never,
        overrideAccess: true,
      }),
    )
    draftPostId = draft.id
    const published = await track(
      'posts',
      await payload.create({
        collection: 'posts',
        data: { title: `HTTP AuthZ Published ${stamp}`, status: 'published' } as never,
        overrideAccess: true,
      }),
    )
    publishedPostId = published.id

    const enquiry = await track(
      'enquiries',
      await payload.create({
        collection: 'enquiries',
        data: {
          name: 'HTTP AuthZ Probe',
          email: `httpauthz-enquiry-${stamp}@example.test`,
          category: 'general',
          subject: 'HTTP authorization probe',
          message: 'Automated authorization probe. Ignore.',
        } as never,
        overrideAccess: true,
      }),
    )
    enquiryId = enquiry.id
  }, 120_000)

  afterAll(async () => {
    for (const entry of cleanup.reverse()) {
      await payload
        .delete({ collection: entry.collection as 'users', id: entry.id, overrideAccess: true })
        .catch(() => {})
    }
  })

  it('denies anonymous access to users and enquiries over REST', async () => {
    expect((await fetch(`${BASE}/api/users`)).status).toBe(403)
    expect((await fetch(`${BASE}/api/enquiries`)).status).toBe(403)
    expect(
      (
        await fetch(`${BASE}/api/users`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email: emailFor('anon'), password, role: 'super-admin' }),
        })
      ).status,
    ).toBe(403)
  })

  it('exposes only published posts anonymously; drafts stay hidden', async () => {
    const list = await fetch(`${BASE}/api/posts?limit=100`)
    expect(list.status).toBe(200)
    const body = (await list.json()) as { docs: { id: number; status: string }[] }
    expect(body.docs.map((d) => d.id)).not.toContain(draftPostId)
    expect(body.docs.every((d) => d.status === 'published')).toBe(true)

    const draftRes = await fetch(`${BASE}/api/posts/${draftPostId}`)
    expect([403, 404]).toContain(draftRes.status)
    expect((await fetch(`${BASE}/api/posts/${publishedPostId}`)).status).toBe(200)
  })

  it('lets an author read their own draft over HTTP but not publish', async () => {
    const token = users.get('author')!.token
    expect((await fetch(`${BASE}/api/posts/${draftPostId}`, { headers: auth(token) })).status).toBe(
      200,
    )

    const emToken = users.get('enquiry-manager')!.token
    expect([403, 404]).toContain(
      (await fetch(`${BASE}/api/posts/${draftPostId}`, { headers: auth(emToken) })).status,
    )

    const publish = await fetch(`${BASE}/api/posts/${draftPostId}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', ...auth(token) },
      body: JSON.stringify({ status: 'published' }),
    })
    expect(publish.status).toBe(403)
  })

  it('enforces user-administration boundaries over REST (admin cannot mint super-admin)', async () => {
    const adminToken = users.get('admin')!.token
    const mintSuper = await fetch(`${BASE}/api/users`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...auth(adminToken) },
      body: JSON.stringify({ email: emailFor('admin-mints-super'), password, role: 'super-admin' }),
    })
    expect(mintSuper.status).toBe(403)

    const created = await fetch(`${BASE}/api/users`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...auth(adminToken) },
      body: JSON.stringify({ email: emailFor('admin-created-author'), password, role: 'author' }),
    })
    expect(created.status).toBe(201)
    const createdBody = (await created.json()) as { doc: { id: number } }
    cleanup.push({ collection: 'users', id: createdBody.doc.id })

    const editorToken = users.get('editor')!.token
    const editorCreate = await fetch(`${BASE}/api/users`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...auth(editorToken) },
      body: JSON.stringify({ email: emailFor('editor-create'), password, role: 'author' }),
    })
    expect(editorCreate.status).toBe(403)

    // Role-escalation attempt: author tries to promote the super-admin (and self) via PATCH.
    const authorToken = users.get('author')!.token
    const escalate = await fetch(`${BASE}/api/users/${users.get('super-admin')!.user.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', ...auth(authorToken) },
      body: JSON.stringify({ role: 'author' }),
    })
    expect([403, 404]).toContain(escalate.status)
    const superAfter = await payload.findByID({
      collection: 'users',
      id: users.get('super-admin')!.user.id,
      overrideAccess: true,
    })
    expect(superAfter.role).toBe('super-admin')
  })

  it('restricts enquiries to super-admin and enquiry-manager over REST', async () => {
    const em = await fetch(`${BASE}/api/enquiries?limit=100`, {
      headers: auth(users.get('enquiry-manager')!.token),
    })
    expect(em.status).toBe(200)
    const emBody = (await em.json()) as { docs: { id: number }[] }
    expect(emBody.docs.map((d) => d.id)).toContain(enquiryId)

    for (const role of ['author', 'editor', 'admin'] as Role[]) {
      const res = await fetch(`${BASE}/api/enquiries`, {
        headers: auth(users.get(role)!.token),
      })
      expect(res.status, `${role} must not list enquiries`).toBe(403)
    }
  })

  it('allows public enquiry creation over REST (positive path)', async () => {
    const ip = `198.51.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 200)}`
    const res = await fetch(`${BASE}/api/enquiries`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
      body: JSON.stringify({
        name: 'HTTP AuthZ Public',
        email: `httpauthz-public-${stamp}@example.test`,
        category: 'general',
        subject: 'Public positive path probe',
        message: 'Automated probe. Ignore.',
      }),
    })
    expect(res.status).toBe(201)
    const body = (await res.json()) as { doc: { id: number } }
    cleanup.push({ collection: 'enquiries', id: body.doc.id })
  })

  it('enforces the same boundaries over GraphQL', async () => {
    const anonUsers = await gql(undefined, `{ Users(limit: 5) { docs { id } } }`)
    expect(anonUsers.errors?.length ?? 0).toBeGreaterThan(0)

    const editorToken = users.get('editor')!.token
    const editorUsers = await gql(editorToken, `{ Users(limit: 50) { docs { id } } }`)
    const editorIds = editorUsers.data?.Users?.docs?.map((d) => d.id) ?? []
    expect(editorIds).toContain(users.get('editor')!.user.id)
    expect(editorIds).not.toContain(users.get('super-admin')!.user.id)

    const authorEnquiries = await gql(
      users.get('author')!.token,
      `{ Enquiries(limit: 5) { docs { id } } }`,
    )
    expect(authorEnquiries.errors?.length ?? 0).toBeGreaterThan(0)

    const emEnquiries = await gql(
      users.get('enquiry-manager')!.token,
      `{ Enquiries(limit: 100) { docs { id } } }`,
    )
    expect(emEnquiries.errors).toBeUndefined()
    expect(emEnquiries.data?.Enquiries?.docs?.map((d) => d.id)).toContain(enquiryId)

    const anonPosts = await gql(undefined, `{ Posts(limit: 100) { docs { id } } }`)
    expect(anonPosts.data?.Posts?.docs?.map((d) => d.id)).not.toContain(draftPostId)
  })

  it('protects the Organisation Owner over REST from additional Super Administrators, Administrators and self-removal', async () => {
    const additionalSuperToken = users.get('super-admin')!.token
    const adminToken = users.get('admin')!.token
    const patch = (token: string, body: object) =>
      fetch(`${BASE}/api/users/${ownerUser.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', ...auth(token) },
        body: JSON.stringify(body),
      })

    // Additional Super Administrator: no modification, demotion,
    // suspension or deletion of the Owner.
    for (const body of [{ name: 'Nope' }, { role: 'admin' }, { isActive: false }]) {
      expect((await patch(additionalSuperToken, body)).status).toBe(403)
    }
    expect(
      (
        await fetch(`${BASE}/api/users/${ownerUser.id}`, {
          method: 'DELETE',
          headers: auth(additionalSuperToken),
        })
      ).status,
    ).toBe(403)

    // Ordinary Administrator: likewise refused (account not even visible).
    expect([403, 404]).toContain((await patch(adminToken, { name: 'Nope' })).status)

    // The Owner themselves cannot demote, suspend or delete the account,
    // nor strip the designation.
    expect((await patch(ownerToken, { role: 'admin' })).status).toBe(403)
    expect((await patch(ownerToken, { isActive: false })).status).toBe(403)
    expect(
      (
        await fetch(`${BASE}/api/users/${ownerUser.id}`, {
          method: 'DELETE',
          headers: auth(ownerToken),
        })
      ).status,
    ).toBe(403)
    await patch(ownerToken, { isOrganisationOwner: false })

    const stored = await payload.findByID({
      collection: 'users',
      id: ownerUser.id,
      overrideAccess: true,
    })
    expect(stored.isOrganisationOwner).toBe(true)
    expect(stored.role).toBe('super-admin')
    expect(stored.isActive).not.toBe(false)
    expect(
      (await fetch(`${BASE}/api/users/${ownerUser.id}`, { headers: auth(ownerToken) })).status,
    ).toBe(200)
  })

  it('lets the Owner manage additional Super Administrators over REST', async () => {
    const delegateEmail = emailFor('owner-delegate')
    const created = await fetch(`${BASE}/api/users`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...auth(ownerToken) },
      body: JSON.stringify({ email: delegateEmail, password, role: 'editor' }),
    })
    expect(created.status).toBe(201)
    const delegate = ((await created.json()) as { doc: { id: number } }).doc
    cleanup.push({ collection: 'users', id: delegate.id })

    const patchDelegate = (body: object) =>
      fetch(`${BASE}/api/users/${delegate.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', ...auth(ownerToken) },
        body: JSON.stringify(body),
      })
    expect((await patchDelegate({ role: 'super-admin' })).status).toBe(200)
    expect((await patchDelegate({ isActive: false })).status).toBe(200)
    const login = await fetch(`${BASE}/api/users/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: delegateEmail, password }),
    })
    expect(login.status).toBe(403)
    expect((await patchDelegate({ isActive: true })).status).toBe(200)
    expect((await patchDelegate({ role: 'editor' })).status).toBe(200)
    expect(
      (
        await fetch(`${BASE}/api/users/${delegate.id}`, {
          method: 'DELETE',
          headers: auth(ownerToken),
        })
      ).status,
    ).toBe(200)
  })

  it('blocks Administrator Organisation Owner flag smuggling over REST', async () => {
    const adminToken = users.get('admin')!.token
    const smuggle = await fetch(`${BASE}/api/users`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...auth(adminToken) },
      body: JSON.stringify({
        email: emailFor('admin-smuggle-owner'),
        password,
        role: 'editor',
        isOrganisationOwner: true,
      }),
    })
    if (smuggle.status === 201) {
      const body = (await smuggle.json()) as { doc: { id: number; isOrganisationOwner?: boolean } }
      cleanup.push({ collection: 'users', id: body.doc.id })
      expect(body.doc.isOrganisationOwner).not.toBe(true)
    } else {
      expect(smuggle.status).toBe(403)
    }
    const stored = await payload.find({
      collection: 'users',
      where: { isOrganisationOwner: { equals: true } },
      limit: 100,
      overrideAccess: true,
    })
    expect(stored.totalDocs).toBe(1)
    expect(stored.docs[0]?.id).toBe(ownerUser.id)
  })

  it('exposes owner protection over GraphQL (query visibility and mutation refusal)', async () => {
    const ownerQuery = `{ Users(limit: 100) { docs { id isOrganisationOwner role } } }`
    type OwnerDoc = { id: number; isOrganisationOwner?: boolean }
    const asOwner = await gql(ownerToken, ownerQuery)
    const ownerDocs = (asOwner.data?.Users?.docs ?? []) as unknown as OwnerDoc[]
    expect(ownerDocs.find((d) => d.id === ownerUser.id)?.isOrganisationOwner).toBe(true)

    const asEditor = await gql(users.get('editor')!.token, ownerQuery)
    const editorDocs = (asEditor.data?.Users?.docs ?? []) as unknown as OwnerDoc[]
    expect(editorDocs.map((d) => d.id)).not.toContain(ownerUser.id)

    // Additional Super Administrator mutation against the Owner: refused.
    const mutation = `mutation { updateUser(id: ${ownerUser.id}, data: { name: "Nope" }) { id } }`
    const asAdditionalSuper = await gql(users.get('super-admin')!.token, mutation)
    expect(asAdditionalSuper.errors?.length ?? 0).toBeGreaterThan(0)

    const stored = await payload.findByID({
      collection: 'users',
      id: ownerUser.id,
      overrideAccess: true,
    })
    expect(stored.name).not.toBe('Nope')
  })

  it('revokes an already-issued session when the user is suspended (stale JWT)', async () => {
    const email = emailFor('victim')
    const user = await track(
      'users',
      await payload.create({
        collection: 'users',
        data: { email, password, role: 'editor' },
        overrideAccess: true,
      }),
    )
    const staleToken = await httpLogin(email)

    // The issued session works before suspension.
    const before = await fetch(`${BASE}/api/users/${user.id}`, {
      headers: auth(staleToken),
    })
    expect(before.status).toBe(200)

    // Suspend the account server-side (trusted operator action).
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { isActive: false } as never,
      overrideAccess: true,
    })

    // Reusing the previously issued JWT must now be denied.
    const after = await fetch(`${BASE}/api/users/${user.id}`, {
      headers: auth(staleToken),
    })
    expect([401, 403, 404]).toContain(after.status)

    const protectedList = await fetch(`${BASE}/api/enquiries`, {
      headers: auth(staleToken),
    })
    expect([401, 403, 404]).toContain(protectedList.status)

    // And a fresh login is refused as well (AUTH-007).
    const relogin = await fetch(`${BASE}/api/users/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    expect(relogin.status).toBe(403)
  })
})

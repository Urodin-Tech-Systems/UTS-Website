import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { Readable } from 'stream'

import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload
const stamp = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`
const password = 'stage2b-test-password-123'
const emailFor = (label: string) => `stage2b-${label}-${stamp}@example.test`
const tempDir = os.tmpdir()

const users: Record<string, { user: User; email: string }> = {}
const cleanup: { collection: string; id: number }[] = []

async function makeUser(label: string, role: User['role']): Promise<User> {
  const email = emailFor(label)
  const user = await payload.create({
    collection: 'users',
    data: { email, password, role },
    overrideAccess: true,
  })
  users[label] = { user, email }
  cleanup.push({ collection: 'users', id: user.id })
  return user
}

async function track<T extends { id: number }>(collection: string, doc: T): Promise<T> {
  cleanup.push({ collection, id: doc.id })
  return doc
}

/** Fetch by ID with access enforced; null when Payload denies it. */
async function tryFindByID(
  collection: 'posts' | 'enquiries' | 'navigation',
  id: number,
  user?: User,
): Promise<Record<string, unknown> | null> {
  try {
    const doc = await payload.findByID({
      collection,
      id,
      overrideAccess: false,
      ...(user ? { user } : {}),
    })
    return doc as unknown as Record<string, unknown>
  } catch {
    return null
  }
}

describe('Stage 2B content access, editorial lifecycle and enquiries', () => {
  let superAdmin: User
  let editor: User
  let author: User
  let author2: User
  let admin: User
  let enquiryManager: User
  let draftPostId: number
  let enquiryId: number

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    superAdmin = await makeUser('super', 'super-admin')
    editor = await makeUser('editor', 'editor')
    author = await makeUser('author', 'author')
    author2 = await makeUser('author2', 'author')
    admin = await makeUser('admin', 'admin')
    enquiryManager = await makeUser('enquiry-manager', 'enquiry-manager')
  })

  afterAll(async () => {
    for (const entry of cleanup.reverse()) {
      await payload
        .delete({
          collection: entry.collection as 'users',
          id: entry.id,
          overrideAccess: true,
        })
        .catch(() => {})
    }
  })

  it('author creates a draft; slug and createdBy are set server-side', async () => {
    const post = await track(
      'posts',
      await payload.create({
        collection: 'posts',
        // createdBy forgery attempt: hook must overwrite with the actor.
        data: { title: `Stage 2B Draft ${stamp}`, status: 'draft', createdBy: author2.id },
        overrideAccess: false,
        user: author,
      }),
    )
    draftPostId = post.id
    expect(post.slug).toBe(`stage-2b-draft-${stamp}`.toLowerCase())
    // createdBy is a relationship; Payload populates it in responses.
    // The hook sets the ID; verify the populated user matches the actor.
    const createdById =
      post.createdBy && typeof post.createdBy === 'object' ? post.createdBy.id : post.createdBy
    expect(createdById).toBe(author.id)
    expect(post.status).toBe('draft')
  })

  it('drafts are invisible publicly and to other authors', async () => {
    expect(await tryFindByID('posts', draftPostId)).toBeNull()
    expect(await tryFindByID('posts', draftPostId, author2)).toBeNull()
    expect((await tryFindByID('posts', draftPostId, author))?.id).toBe(draftPostId)
    expect(await tryFindByID('posts', draftPostId, enquiryManager)).toBeNull()
  })

  it('author can submit for review but cannot publish', async () => {
    await expect(
      payload.update({
        collection: 'posts',
        id: draftPostId,
        data: { status: 'published' },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/Authors may only/)

    const submitted = await payload.update({
      collection: 'posts',
      id: draftPostId,
      data: { status: 'in-review' },
      overrideAccess: false,
      user: author,
    })
    expect(submitted.status).toBe('in-review')
  })

  it('admin cannot publish; editor publishes from In Review', async () => {
    await expect(
      payload.update({
        collection: 'posts',
        id: draftPostId,
        data: { status: 'published' },
        overrideAccess: false,
        user: admin,
      }),
    ).rejects.toThrow(/Publication authority/)

    const published = await payload.update({
      collection: 'posts',
      id: draftPostId,
      data: { status: 'published' },
      overrideAccess: false,
      user: editor,
    })
    expect(published.status).toBe('published')
    expect((await tryFindByID('posts', draftPostId))?.id).toBe(draftPostId)
  })

  it('editor cannot publish straight from Draft, and authors cannot edit published work', async () => {
    const second = await track(
      'posts',
      await payload.create({
        collection: 'posts',
        data: { title: `Stage 2B Second ${stamp}`, status: 'draft' },
        overrideAccess: false,
        user: editor,
      }),
    )
    await expect(
      payload.update({
        collection: 'posts',
        id: second.id,
        data: { status: 'published' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow(/In Review/)

    await expect(
      payload.update({
        collection: 'posts',
        id: draftPostId,
        data: { title: 'Author Override' },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow()
  })

  it('enquiry-manager cannot create content; super-admin fast-tracks a published post', async () => {
    await expect(
      payload.create({
        collection: 'posts',
        data: { title: `Blocked ${stamp}`, status: 'draft' },
        overrideAccess: false,
        user: enquiryManager,
      }),
    ).rejects.toMatchObject({ status: 403 })

    const direct = await track(
      'posts',
      await payload.create({
        collection: 'posts',
        data: { title: `Stage 2B Direct ${stamp}`, status: 'published' },
        overrideAccess: false,
        user: superAdmin,
      }),
    )
    expect((await tryFindByID('posts', direct.id))?.id).toBe(direct.id)
  })

  it('projects cannot publish a client name without recorded permission', async () => {
    const project = await track(
      'projects',
      await payload.create({
        collection: 'projects',
        data: {
          title: `Stage 2B Project ${stamp}`,
          status: 'draft',
          clientName: 'Example Client',
        },
        overrideAccess: false,
        user: editor,
      }),
    )
    await payload.update({
      collection: 'projects',
      id: project.id,
      data: { status: 'in-review' },
      overrideAccess: false,
      user: editor,
    })
    await expect(
      payload.update({
        collection: 'projects',
        id: project.id,
        data: { status: 'published' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow(/permission/)

    await payload.update({
      collection: 'projects',
      id: project.id,
      data: { clientPermissionConfirmed: true },
      overrideAccess: false,
      user: editor,
    })
    const published = await payload.update({
      collection: 'projects',
      id: project.id,
      data: { status: 'published' },
      overrideAccess: false,
      user: editor,
    })
    expect(published.status).toBe('published')
  })

  it('navigation drafts are private and published items are public', async () => {
    const item = await track(
      'navigation',
      await payload.create({
        collection: 'navigation',
        data: {
          label: `Nav ${stamp}`,
          linkType: 'external',
          url: 'https://example.test',
          order: 1,
          status: 'draft',
        },
        overrideAccess: false,
        user: editor,
      }),
    )
    expect(await tryFindByID('navigation', item.id)).toBeNull()
    await payload.update({
      collection: 'navigation',
      id: item.id,
      data: { status: 'in-review' },
      overrideAccess: false,
      user: editor,
    })
    await payload.update({
      collection: 'navigation',
      id: item.id,
      data: { status: 'published' },
      overrideAccess: false,
      user: editor,
    })
    expect((await tryFindByID('navigation', item.id))?.id).toBe(item.id)
  })

  it('navigation writes reject unsafe destinations, self-parenting, cycles and deep nesting (BR-03)', async () => {
    const createNav = (data: Record<string, unknown>) =>
      payload.create({
        collection: 'navigation',
        data: data as never,
        overrideAccess: false,
        user: editor,
      })

    // Unsafe / mismatched destinations are rejected server-side.
    await expect(
      createNav({
        label: `NavJS ${stamp}`,
        linkType: 'external',
        url: 'javascript:alert(1)',
        order: 9,
      }),
    ).rejects.toThrow(/http/i)
    await expect(
      createNav({ label: `NavNoPage ${stamp}`, linkType: 'page', order: 9 }),
    ).rejects.toThrow(/page/i)
    await expect(
      createNav({
        label: `NavAnchor ${stamp}`,
        linkType: 'anchor',
        url: '/not-an-anchor',
        order: 9,
      }),
    ).rejects.toThrow(/anchor|fragment/i)

    const root = await track(
      'navigation',
      await createNav({
        label: `NavRoot ${stamp}`,
        linkType: 'external',
        url: '/root',
        order: 9,
        status: 'draft',
      }),
    )
    const child = await track(
      'navigation',
      await createNav({
        label: `NavChild ${stamp}`,
        linkType: 'external',
        url: '/child',
        parent: root.id,
        order: 9,
        status: 'draft',
      }),
    )

    const updateNav = (id: number, data: Record<string, unknown>) =>
      payload.update({
        collection: 'navigation',
        id,
        data: data as never,
        overrideAccess: false,
        user: editor,
      })

    // Self-parenting.
    await expect(updateNav(root.id, { parent: root.id })).rejects.toThrow(/own parent/i)
    // Cycle: root under its own child.
    await expect(updateNav(root.id, { parent: child.id })).rejects.toThrow(/cycle/i)
    // Depth: grandchild under a child that already has a parent.
    await expect(
      createNav({
        label: `NavGrandchild ${stamp}`,
        linkType: 'external',
        url: '/grandchild',
        parent: child.id,
        order: 9,
      }),
    ).rejects.toThrow(/one level/i)
    // Nonexistent parent.
    await expect(updateNav(child.id, { parent: 999_999_999 })).rejects.toThrow(/does not exist/i)
  })

  it('public enquiry submission is sanitised: workflow state and notes cannot be forged', async () => {
    // Public create (no user) — response fields are filtered by read access,
    // so we verify sanitisation by reading back with a manager.
    const createResult = await payload.create({
      collection: 'enquiries',
      data: {
        name: 'Public Visitor',
        email: 'visitor@example.test',
        category: 'service-request',
        subject: `Enquiry ${stamp}`,
        message: 'Please contact us.',
        status: 'closed',
        internalNotes: 'forged note',
        assignedTo: editor.id,
        reference: 'FORGED-REF',
      } as never,
      overrideAccess: false,
    })
    enquiryId = createResult.id

    // Read back with super-admin to verify stored values
    const stored = await payload.findByID({
      collection: 'enquiries',
      id: enquiryId,
      overrideAccess: false,
      user: superAdmin,
    })
    expect(stored.status).toBe('new')
    expect(stored.internalNotes ?? null).toBeNull()
    expect(stored.assignedTo ?? null).toBeNull()
    expect(stored.reference).toMatch(/^ENQ-/)
    expect(stored.reference).not.toBe('FORGED-REF')
  })

  it('enquiries are never readable publicly, by admins or by editors; honeypot fills are rejected', async () => {
    await expect(
      payload.find({ collection: 'enquiries', overrideAccess: false, limit: 1 }),
    ).rejects.toMatchObject({ status: 403 })
    for (const user of [admin, editor, author]) {
      await expect(
        payload.find({ collection: 'enquiries', overrideAccess: false, user, limit: 1 }),
      ).rejects.toMatchObject({ status: 403 })
    }
    await expect(
      payload.create({
        collection: 'enquiries',
        data: {
          name: 'Bot',
          email: 'bot@example.test',
          subject: 'spam',
          message: 'spam',
          website: 'https://spam.example',
        } as never,
        overrideAccess: false,
      }),
    ).rejects.toThrow(/Submission failed/)
  })

  it('enquiry-manager can read, update status and keep internal notes', async () => {
    const updated = await payload.update({
      collection: 'enquiries',
      id: enquiryId,
      data: { status: 'in-progress', internalNotes: 'Called back Tuesday.' },
      overrideAccess: false,
      user: enquiryManager,
    })
    expect(updated.status).toBe('in-progress')
    expect(updated.internalNotes).toBe('Called back Tuesday.')

    const asManager = await tryFindByID('enquiries', enquiryId, enquiryManager)
    expect(asManager?.internalNotes).toBe('Called back Tuesday.')
    expect(await tryFindByID('enquiries', enquiryId)).toBeNull()
  })

  it('audit log records publication and is readable only by super-admin', async () => {
    const rows = await payload.find({
      collection: 'audit-logs',
      where: {
        and: [{ entitySlug: { equals: 'posts' } }, { entityId: { equals: String(draftPostId) } }],
      },
      overrideAccess: false,
      user: superAdmin,
      limit: 20,
    })
    expect(rows.totalDocs).toBeGreaterThanOrEqual(2)
    expect(rows.docs.some((doc) => (doc.details ?? '').includes('published'))).toBe(true)

    await expect(
      payload.find({ collection: 'audit-logs', overrideAccess: false, user: editor, limit: 1 }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.create({
        collection: 'audit-logs',
        data: { action: 'delete', entitySlug: 'posts', entityId: '1' },
        overrideAccess: false,
        user: superAdmin,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('site settings are publicly readable but editable only by super-admin', async () => {
    const before = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
    expect(before.company?.name).toBeTruthy()

    await expect(
      payload.updateGlobal({
        slug: 'site-settings',
        data: { company: { tagline: 'Nope' } },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toMatchObject({ status: 403 })

    await payload.updateGlobal({
      slug: 'site-settings',
      data: { company: { tagline: `Stage2B-${stamp}` } },
      overrideAccess: false,
      user: superAdmin,
    })
    const after = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
    expect(after.company?.tagline).toBe(`Stage2B-${stamp}`)
  })
})

describe('Stage 2B Media S3 storage (LocalStack)', () => {
  let superAdmin: User
  let mediaId: number
  let mediaFilename: string

  beforeAll(async () => {
    // Create a dedicated super-admin for this test suite to ensure isolation
    superAdmin = await payload.create({
      collection: 'users',
      data: { email: `s3-super-${stamp}@example.test`, password, role: 'super-admin' },
      overrideAccess: true,
    })
    cleanup.push({ collection: 'users', id: superAdmin.id })
  })

  function createFileObject(filePath: string, fileName: string) {
    const fileBuffer = fs.readFileSync(filePath)
    const fileObj = {
      name: fileName,
      type: 'text/plain',
      mimetype: 'text/plain',
      size: fileBuffer.length,
      data: fileBuffer,
      tempFilePath: undefined,
      [Symbol.toStringTag]: 'File',
      arrayBuffer: async () =>
        fileBuffer.buffer.slice(
          fileBuffer.byteOffset,
          fileBuffer.byteOffset + fileBuffer.byteLength,
        ),
      stream: () => Readable.from(fileBuffer),
      text: async () => fileBuffer.toString('utf-8'),
      slice: (start: number, end: number, contentType?: string) => ({
        ...createFileObject(filePath, fileName),
        size: end - start,
        data: fileBuffer.slice(start, end),
        arrayBuffer: async () => fileBuffer.slice(start, end).buffer,
      }),
      [Symbol.toPrimitive]: (hint: string) => {
        if (hint === 'string') return fileName
        return fileBuffer.length
      },
    }
    return fileObj
  }

  it('uploads a file to S3 storage', async () => {
    const testContent = `S3 upload test ${stamp}`
    const testFileName = `s3-test-${stamp}.txt`
    const testFilePath = path.join(tempDir, testFileName)
    fs.writeFileSync(testFilePath, testContent)

    const uploadResult = await payload.create({
      collection: 'media',
      data: {
        title: `S3 Test Upload ${stamp}`,
        alt: 'S3 storage test file',
        status: 'published',
      },
      file: createFileObject(testFilePath, testFileName),
      overrideAccess: false,
      user: superAdmin,
    })

    mediaId = uploadResult.id
    mediaFilename = uploadResult.filename!
    cleanup.push({ collection: 'media', id: mediaId })

    expect(uploadResult.url).toBeDefined()
    // URL should be an S3 URL (MinIO on 9000 or LocalStack on 4566)
    expect(uploadResult.url).toMatch(/^http:\/\/localhost:(9000|4566)\/uts-website-media\//)
    expect(uploadResult.filename).toBeDefined()

    // Verify file is accessible via public URL
    const response = await fetch(uploadResult.url!)
    expect(response.ok).toBe(true)
    const content = await response.text()
    expect(content).toBe(testContent)
  })

  it('retrieves the uploaded file metadata', async () => {
    const media = await payload.findByID({
      collection: 'media',
      id: mediaId,
      overrideAccess: false,
      user: superAdmin,
    })
    expect(media.id).toBe(mediaId)
    expect(media.filename).toBe(mediaFilename)
    expect(media.url).toBeDefined()
    expect(media.url!).toMatch(/^http:\/\/localhost:(9000|4566)\/uts-website-media\//)
  })

  it('replaces the file with a new version', async () => {
    const newContent = `S3 replacement test ${stamp}-replaced`
    const testFileName = `s3-test-${stamp}-replaced.txt`
    const testFilePath = path.join(tempDir, testFileName)
    fs.writeFileSync(testFilePath, newContent)

    await payload.update({
      collection: 'media',
      where: { id: { equals: mediaId } },
      data: {
        title: `S3 Test Replaced ${stamp}`,
      },
      file: createFileObject(testFilePath, testFileName),
      overrideAccess: false,
      user: superAdmin,
    })

    // Fetch updated document to get new URL
    const replaced = await payload.findByID({
      collection: 'media',
      id: mediaId,
      overrideAccess: false,
      user: superAdmin,
    })

    // Verify new file is accessible
    expect(replaced.url).toBeDefined()
    const response = await fetch(replaced.url!)
    expect(response.ok).toBe(true)
    const content = await response.text()
    expect(content).toBe(newContent)

    // Filename should be updated
    expect(replaced.filename).toBeDefined()
    expect(replaced.filename).not.toBe(mediaFilename)
    mediaFilename = replaced.filename!
  })

  it('deletes the file from S3 storage', async () => {
    await payload.delete({
      collection: 'media',
      where: { id: { equals: mediaId } },
      overrideAccess: false,
      user: superAdmin,
    })

    // Verify file is no longer accessible
    await expect(
      payload.findByID({
        collection: 'media',
        id: mediaId,
        overrideAccess: false,
        user: superAdmin,
      }),
    ).rejects.toMatchObject({ status: 404 })

    // Clean up from tracking array
    const idx = cleanup.findIndex((c) => c.collection === 'media' && c.id === mediaId)
    if (idx !== -1) cleanup.splice(idx, 1)
  })

  it('persists uploads across container restart (simulated by new Payload instance)', async () => {
    // Create a new file
    const testContent = `S3 persist test ${stamp}`
    const testFileName = `s3-persist-${stamp}.txt`
    const testFilePath = path.join(tempDir, testFileName)
    fs.writeFileSync(testFilePath, testContent)

    const uploadResult = await payload.create({
      collection: 'media',
      data: {
        title: `S3 Persist Test ${stamp}`,
        alt: 'Persistence test',
        status: 'published',
      },
      file: createFileObject(testFilePath, testFileName),
      overrideAccess: false,
      user: superAdmin,
    })

    const persistId = uploadResult.id
    const persistUrl = uploadResult.url
    cleanup.push({ collection: 'media', id: persistId })

    // Create a fresh Payload instance (simulates app restart)
    const freshPayload = await getPayload({ config: await config })

    // Verify file is still accessible
    const media = await freshPayload.findByID({
      collection: 'media',
      id: persistId,
      overrideAccess: false,
      user: superAdmin,
    })
    expect(media.id).toBe(persistId)
    expect(media.url).toBeDefined()
    expect(media.url).toBe(persistUrl)

    // Verify file content via public URL
    const response = await fetch(persistUrl!)
    expect(response.ok).toBe(true)
    const content = await response.text()
    expect(content).toBe(testContent)
  })
})

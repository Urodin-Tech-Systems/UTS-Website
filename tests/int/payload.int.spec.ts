import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'

let payload: Payload

describe('Payload foundation', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('connects to PostgreSQL and can query the users collection', async () => {
    const result = await payload.find({ collection: 'users', limit: 1 })
    expect(result).toBeDefined()
    expect(typeof result.totalDocs).toBe('number')
  })

  it('denies anonymous reads of users when access control is enforced', async () => {
    await expect(
      payload.find({ collection: 'users', overrideAccess: false, limit: 1 }),
    ).rejects.toMatchObject({ name: 'Forbidden', status: 403 })
  })

  it('denies anonymous creation of users when access control is enforced', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: {
          email: 'anonymous-attempt@example.test',
          password: 'not-a-real-password-123',
          role: 'super-admin',
        },
        overrideAccess: false,
      }),
    ).rejects.toMatchObject({ name: 'Forbidden', status: 403 })
  })
})

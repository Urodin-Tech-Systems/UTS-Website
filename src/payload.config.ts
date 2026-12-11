import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
import { isBuildPhase, requireEnv } from './lib/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// During `next build` the secrets may be absent; at runtime they are mandatory.
const secret = isBuildPhase()
  ? process.env.PAYLOAD_SECRET || 'build-phase-placeholder'
  : requireEnv('PAYLOAD_SECRET')
const connectionString = isBuildPhase()
  ? process.env.DATABASE_URL || ''
  : requireEnv('DATABASE_URL')

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' | UTS CMS',
    },
  },
  collections: [Users],
  editor: lexicalEditor(),
  secret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: { connectionString },
  }),
  sharp,
  plugins: [],
})

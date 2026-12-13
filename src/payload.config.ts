import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { AuditLogs } from './collections/AuditLogs'
import { Enquiries } from './collections/Enquiries'
import { Media } from './collections/Media'
import { Navigation } from './collections/Navigation'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Products } from './collections/Products'
import { Projects } from './collections/Projects'
import { RateLimits } from './collections/RateLimits'
import { Redirects } from './collections/Redirects'
import { Services } from './collections/Services'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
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

// S3-compatible storage configuration (MinIO/LocalStack for local, R2 for production).
// Enabled when S3_ENDPOINT (local) or R2_ENDPOINT (production) is set.
const s3Endpoint = process.env.S3_ENDPOINT || process.env.R2_ENDPOINT
const s3Bucket = process.env.S3_BUCKET || process.env.R2_BUCKET
const s3Region = process.env.S3_REGION || process.env.R2_REGION || 'auto'
const s3AccessKeyId = process.env.S3_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID
const s3SecretAccessKey = process.env.S3_SECRET_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY
const s3ForcePathStyle = process.env.S3_FORCE_PATH_STYLE === 'true'
// Public URL for accessing uploaded files (required for local MinIO/LocalStack and R2)
// For local: http://localhost:9000 (MinIO) or http://localhost:4566 (LocalStack)
// For production: R2_PUBLIC_URL (e.g., https://pub-xxx.r2.dev)
const s3PublicUrl = process.env.S3_PUBLIC_URL || process.env.R2_PUBLIC_URL

const plugins =
  s3Endpoint && s3Bucket && s3AccessKeyId && s3SecretAccessKey
    ? [
        s3Storage({
          collections: {
            media: {
              disablePayloadAccessControl: true,
            },
          },
          bucket: s3Bucket,
          config: {
            endpoint: s3Endpoint,
            region: s3Region,
            credentials: {
              accessKeyId: s3AccessKeyId,
              secretAccessKey: s3SecretAccessKey,
            },
            forcePathStyle: s3ForcePathStyle,
          },
        }),
      ]
    : []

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
  collections: [
    Users,
    Pages,
    Services,
    Products,
    Projects,
    Posts,
    Navigation,
    Media,
    Enquiries,
    Redirects,
    AuditLogs,
    RateLimits,
  ],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: { connectionString },
    // Auto-push schema changes in development/test (non-production)
    // Use force: true to skip interactive confirmation prompts
    // Type assertion needed because Payload's type defs only allow boolean
    push: (process.env.NODE_ENV !== 'production' ? { force: true } : false) as any,
  }),
  sharp,
  plugins,
})

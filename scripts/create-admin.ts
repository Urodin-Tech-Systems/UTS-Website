/**
 * Controlled creation of a CMS administrator (SRS §10.4).
 *
 * Usage (PowerShell):
 *   $env:ADMIN_EMAIL = "you@example.com"
 *   $env:ADMIN_PASSWORD = "a-long-unique-passphrase"
 *   pnpm create:admin
 *   Remove-Item Env:ADMIN_PASSWORD
 *
 * Credentials are read from the environment only and are never stored in the repository.
 * The script refuses to run if the email already exists, and never prints the password.
 * Roles are added in the CMS phase; this script will then assign the Super Administrator role.
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'

const MIN_PASSWORD_LENGTH = 12

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim()
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in the current shell, then run again.')
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters.`)
  }

  const payload = await getPayload({ config })

  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  })
  if (existing.totalDocs > 0) {
    throw new Error(`A user with email ${email} already exists. Nothing was changed.`)
  }

  await payload.create({
    collection: 'users',
    data: { email, password },
    overrideAccess: true,
  })

  payload.logger.info(`Administrator created: ${email}`)
}

// Top-level await is required: `payload run` exits as soon as the imported module finishes
// evaluating, so a floating promise would be abandoned before any work happened.
try {
  await main()
  process.exit(0)
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}

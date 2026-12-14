/**
 * Controlled Organisation Owner provisioning / recovery (operator shell only).
 *
 * Usage (PowerShell):
 *   $env:OWNER_EMAIL = "you@example.com"
 *   $env:OWNER_PROVISIONING_CONFIRM = "PROVISION_ORGANISATION_OWNER"
 *   # Only when the account does not exist yet:
 *   $env:OWNER_PASSWORD = "a-long-unique-passphrase"
 *   pnpm provision:owner
 *   Remove-Item Env:OWNER_PASSWORD
 *
 * Behaviour:
 * - Refuses to run without the explicit confirmation value.
 * - Refuses to run when an Organisation Owner already exists (no transfer).
 * - If OWNER_EMAIL already exists, that account is designated the
 *   Organisation Owner (made an active Super Administrator). This is the
 *   recovery path for deployments whose first Super Administrator was
 *   created through the CMS before owner designation existed.
 * - Otherwise a new Organisation Owner (Super Administrator) account is
 *   created; OWNER_PASSWORD (>= 12 characters) is then required.
 * - Credentials come from the environment only, are never printed, and the
 *   operation writes an audit-logs row (`organisation-owner.provisioned`).
 *
 * This script is a trusted server-side boundary (it holds database
 * credentials). It is not reachable through REST, GraphQL or the CMS.
 * See docs/development-setup.md section "Designating the Organisation Owner".
 */
import { getPayload } from 'payload'

import { provisionOrganisationOwner } from '../src/access/provision-owner'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })

  const result = await provisionOrganisationOwner(payload, {
    email: process.env.OWNER_EMAIL ?? '',
    password: process.env.OWNER_PASSWORD,
    name: process.env.OWNER_NAME,
    confirmation: process.env.OWNER_PROVISIONING_CONFIRM,
  })

  payload.logger.info(
    `Organisation Owner provisioned (mode=${result.mode}, user id ${result.userId}): ${result.email}`,
  )
}

// Top-level await is required: `payload run` exits as soon as the imported
// module finishes evaluating, so a floating promise would be abandoned.
try {
  await main()
  process.exit(0)
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}

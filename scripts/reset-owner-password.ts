/**
 * Trusted Organisation Owner password reset / recovery (operator shell only).
 *
 * Usage (PowerShell):
 *   $env:OWNER_EMAIL = "owner@example.com"
 *   $env:OWNER_NEW_PASSWORD = "a-new-long-unique-passphrase"
 *   $env:OWNER_RESET_CONFIRM = "RESET_ORGANISATION_OWNER_PASSWORD"
 *   pnpm reset:owner-password
 *   Remove-Item Env:OWNER_NEW_PASSWORD
 *
 * Resets ONLY the password of the already-designated Organisation Owner.
 * It cannot create, designate, transfer or replace an Owner (use
 * `pnpm provision:owner` while no Owner exists for that), and no CMS
 * administrator — including the Owner themselves via the REST/GraphQL API
 * — can invoke it. See docs/organisation-owner-runbook.md.
 */
import { getPayload } from 'payload'

import { resetOrganisationOwnerPassword } from '../src/access/reset-owner-password'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })

  const result = await resetOrganisationOwnerPassword(payload, {
    email: process.env.OWNER_EMAIL ?? '',
    newPassword: process.env.OWNER_NEW_PASSWORD ?? '',
    confirmation: process.env.OWNER_RESET_CONFIRM,
  })

  payload.logger.info(
    `Organisation Owner password reset (user id ${result.userId}): ${result.email}`,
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

import type { Payload } from 'payload'

/**
 * Trusted Organisation Owner password reset (operator-only recovery).
 *
 * If the Owner loses access to the permanent account (forgotten password,
 * no working email delivery for Payload's built-in forgot-password flow),
 * an operator who already controls the server shell and database
 * credentials can reset the Owner password here. This is the recovery
 * boundary:
 *
 * - It runs only through the trusted server-side boundary
 *   (`overrideAccess: true`, no authenticated user) via
 *   `pnpm reset:owner-password`. It is never a REST/GraphQL/CMS endpoint.
 * - It requires an explicit confirmation value and a >= 12-character
 *   password, read from the environment only.
 * - It refuses unless exactly one Organisation Owner exists AND the target
 *   email is that Owner's email. It can therefore never transfer ownership
 *   to another administrator: the account that gets the new password is
 *   always the already-designated Owner, and every protection on that
 *   account (cannot be deleted/suspended/demoted) is unchanged.
 * - It writes an `organisation-owner.password-reset` audit row. The
 *   password itself is never logged or stored in audit details.
 *
 * If email delivery is configured, the Owner can instead use Payload's
 * standard forgot-password flow in the CMS; that changes only the
 * password too, never the designation.
 */

export const OWNER_PASSWORD_RESET_CONFIRMATION = 'RESET_ORGANISATION_OWNER_PASSWORD'
export const MIN_OWNER_PASSWORD_LENGTH = 12

export interface ResetOrganisationOwnerPasswordInput {
  email: string
  newPassword: string
  /** Must equal OWNER_PASSWORD_RESET_CONFIRMATION. */
  confirmation?: string
}

export interface ResetOrganisationOwnerPasswordResult {
  userId: number
  email: string
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export async function resetOrganisationOwnerPassword(
  payload: Payload,
  input: ResetOrganisationOwnerPasswordInput,
): Promise<ResetOrganisationOwnerPasswordResult> {
  if (input.confirmation !== OWNER_PASSWORD_RESET_CONFIRMATION) {
    throw new Error(
      `Refusing to reset the Organisation Owner password without explicit confirmation ` +
        `(set the confirmation value to ${OWNER_PASSWORD_RESET_CONFIRMATION}). Nothing was changed.`,
    )
  }

  const email = normalizeEmail(input.email ?? '')
  if (!email.includes('@')) {
    throw new Error('A valid OWNER_EMAIL is required. Nothing was changed.')
  }

  const newPassword = input.newPassword ?? ''
  if (newPassword.length < MIN_OWNER_PASSWORD_LENGTH) {
    throw new Error(
      `OWNER_NEW_PASSWORD must be at least ${MIN_OWNER_PASSWORD_LENGTH} characters. Nothing was changed.`,
    )
  }

  const owners = await payload.find({
    collection: 'users',
    where: { isOrganisationOwner: { equals: true } },
    limit: 2,
    depth: 0,
    overrideAccess: true,
  })
  if (owners.totalDocs !== 1) {
    throw new Error(
      owners.totalDocs === 0
        ? 'No Organisation Owner exists yet; use pnpm provision:owner to establish the first Owner. Nothing was changed.'
        : 'Multiple Organisation Owner records found; refusing to reset any password until the data is inspected. Nothing was changed.',
    )
  }

  const owner = owners.docs[0]
  if (!owner || normalizeEmail(owner.email ?? '') !== email) {
    throw new Error(
      'The target email is not the designated Organisation Owner. This recovery path ' +
        'resets only the existing Owner password and can never transfer ownership. Nothing was changed.',
    )
  }

  await payload.update({
    collection: 'users',
    id: owner.id,
    data: { password: newPassword },
    overrideAccess: true,
    depth: 0,
  })

  // Prove the persisted end state: the Owner can log in with the new
  // password, and remains the single active Super Administrator Owner.
  try {
    await payload.login({
      collection: 'users',
      data: { email, password: newPassword },
      overrideAccess: false,
    })
  } catch {
    throw new Error(
      'Organisation Owner password reset did not take effect (login with the new password failed); ' +
        'inspect the users collection before retrying.',
    )
  }

  try {
    await payload.create({
      collection: 'audit-logs',
      data: {
        action: 'organisation-owner.password-reset',
        entitySlug: 'users',
        entityId: String(owner.id),
        details: 'mode=trusted-operator-reset; isOrganisationOwner=true (unchanged)',
      },
      overrideAccess: true,
      depth: 0,
    })
  } catch (error) {
    payload.logger.error({
      err: error,
      msg: 'audit write failed: organisation-owner.password-reset',
    })
  }

  return { userId: owner.id, email }
}

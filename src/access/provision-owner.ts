import type { Payload } from 'payload'

/**
 * Controlled initial Organisation Owner provisioning (trusted operator path).
 *
 * This is the ONLY supported way to create or designate the permanent
 * Organisation Owner after first setup:
 *
 * - Bootstrap: `scripts/create-admin.ts` (`pnpm create:admin`) provisions the
 *   owner when no Super Administrator exists yet.
 * - Recovery / late designation: this module (via `pnpm provision:owner`)
 *   designates one existing account — or creates a new one — when NO owner
 *   exists yet, even if Super Administrators already do. This closes the
 *   deadlock where a first Super Administrator registered through the CMS
 *   (Payload first-user registration never stamps the owner flag) left the
 *   system with a Super Administrator but no Owner, and neither the CMS
 *   checkbox (gated to an existing Owner) nor `create:admin` (which refuses
 *   once any Super Administrator exists) could ever designate one.
 *
 * Safety properties:
 * - Requires an explicit confirmation value, so an accidental run cannot
 *   mint an owner.
 * - Refuses to run when an Organisation Owner already exists; there is no
 *   transfer or replacement path here.
 * - Runs only through the trusted server-side boundary (operator shell with
 *   database credentials, `overrideAccess: true`, no authenticated user).
 *   It is never exposed as a REST/GraphQL endpoint.
 * - The designation is the persisted `isOrganisationOwner` flag only — never
 *   derived from email, name or role — and the target is always made an
 *   active Super Administrator.
 * - The operation is auditable: the standard change audit now records
 *   `isOrganisationOwner` transitions, and an explicit
 *   `organisation-owner.provisioned` audit row is written with the mode
 *   (created/designated). No password is ever logged.
 */

export const OWNER_PROVISIONING_CONFIRMATION = 'PROVISION_ORGANISATION_OWNER'
export const MIN_OWNER_PASSWORD_LENGTH = 12

export interface ProvisionOrganisationOwnerInput {
  email: string
  /** Required only when a new owner account must be created. */
  password?: string
  /** Optional display name; applied on create, and on designate only if set. */
  name?: string
  /** Must equal OWNER_PROVISIONING_CONFIRMATION. */
  confirmation?: string
}

export interface ProvisionOrganisationOwnerResult {
  userId: number
  email: string
  mode: 'created' | 'designated'
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export async function provisionOrganisationOwner(
  payload: Payload,
  input: ProvisionOrganisationOwnerInput,
): Promise<ProvisionOrganisationOwnerResult> {
  if (input.confirmation !== OWNER_PROVISIONING_CONFIRMATION) {
    throw new Error(
      `Refusing to provision an Organisation Owner without explicit confirmation ` +
        `(set the confirmation value to ${OWNER_PROVISIONING_CONFIRMATION}). Nothing was changed.`,
    )
  }

  const email = normalizeEmail(input.email ?? '')
  if (!email.includes('@')) {
    throw new Error('A valid OWNER_EMAIL is required. Nothing was changed.')
  }

  const owners = await payload.find({
    collection: 'users',
    where: { isOrganisationOwner: { equals: true } },
    limit: 2,
    depth: 0,
    overrideAccess: true,
  })
  if (owners.totalDocs > 0) {
    const existing = owners.docs[0]
    throw new Error(
      `An Organisation Owner already exists (user id ${existing?.id}). Nothing was changed; ` +
        'the Organisation Owner cannot be transferred or replaced through provisioning.',
    )
  }

  const existingByEmail = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const name = input.name?.trim() || undefined
  let mode: ProvisionOrganisationOwnerResult['mode']
  let userId: number

  const existingUser = existingByEmail.docs[0]
  if (existingUser) {
    mode = 'designated'
    const updated = await payload.update({
      collection: 'users',
      id: existingUser.id,
      data: {
        isOrganisationOwner: true,
        role: 'super-admin',
        isActive: true,
        ...(name ? { name } : {}),
      },
      overrideAccess: true,
      depth: 0,
    })
    userId = updated.id
  } else {
    const password = input.password ?? ''
    if (password.length < MIN_OWNER_PASSWORD_LENGTH) {
      throw new Error(
        `OWNER_PASSWORD is required and must be at least ${MIN_OWNER_PASSWORD_LENGTH} characters ` +
          'when provisioning a new Organisation Owner account. Nothing was changed.',
      )
    }
    mode = 'created'
    const created = await payload.create({
      collection: 'users',
      data: {
        email,
        password,
        role: 'super-admin',
        isActive: true,
        isOrganisationOwner: true,
        ...(name ? { name } : {}),
      },
      overrideAccess: true,
      depth: 0,
    })
    userId = created.id
  }

  // Verify the persisted end state before reporting success: exactly one
  // owner, and it is the account just provisioned, active and super-admin.
  const after = await payload.find({
    collection: 'users',
    where: { isOrganisationOwner: { equals: true } },
    limit: 2,
    depth: 0,
    overrideAccess: true,
  })
  const owner = after.docs[0]
  if (
    after.totalDocs !== 1 ||
    !owner ||
    owner.id !== userId ||
    owner.role !== 'super-admin' ||
    owner.isActive === false
  ) {
    throw new Error(
      'Organisation Owner provisioning did not reach the expected persisted state; ' +
        'inspect the users and audit-logs collections before retrying.',
    )
  }

  try {
    await payload.create({
      collection: 'audit-logs',
      data: {
        action: 'organisation-owner.provisioned',
        entitySlug: 'users',
        entityId: String(userId),
        details: `mode=${mode}; isOrganisationOwner=false->true; role=super-admin`,
      },
      overrideAccess: true,
      depth: 0,
    })
  } catch (error) {
    payload.logger.error({
      err: error,
      msg: 'audit write failed: organisation-owner.provisioned',
    })
  }

  return { userId, email, mode }
}

'use client'

import { useFormFields } from '@payloadcms/ui'
import React from 'react'

/**
 * Read-only Organisation Owner status banner for the Users edit form.
 *
 * Presentational only: it reads the form's `isOrganisationOwner` value and
 * explains, in plain language, what the designation means and why it is not
 * an editable checkbox. Designation can only be granted by controlled
 * one-time provisioning (`pnpm create:admin` at bootstrap, or
 * `pnpm provision:owner` via `src/access/provision-owner.ts`); the
 * server-side field access (`update: () => false`) and the
 * `assertOrganisationOwnerDesignation` hook remain the enforcement, so this
 * component appearing for every administrator changes no authorisation.
 */
export function OrganisationOwnerStatus() {
  const isOwner = useFormFields(([fields]) => fields.isOrganisationOwner?.value === true)
  const role = useFormFields(([fields]) => fields.role?.value)

  if (isOwner) {
    return (
      <div
        style={{
          border: '2px solid var(--theme-success-500, #1a7f37)',
          borderRadius: 6,
          padding: '12px 16px',
          marginBottom: 20,
          background: 'var(--theme-success-50, rgba(26,127,55,0.08))',
        }}
      >
        <strong>★ Organisation Owner (permanent, protected account)</strong>
        <p style={{ margin: '6px 0 0' }}>
          This is the single Organisation Owner account. It cannot be deleted, suspended, demoted or
          transferred in the CMS — not by another administrator and not by the Owner themselves.
          Only the Owner can appoint, demote, suspend or remove additional Super Administrators. The
          designation is granted once, by controlled owner provisioning (
          <code>pnpm provision:owner</code>), never by editing a checkbox here.
        </p>
      </div>
    )
  }

  return (
    <div
      style={{
        border: '1px solid var(--theme-elevation-250, #9a9a9a)',
        borderRadius: 6,
        padding: '12px 16px',
        marginBottom: 20,
      }}
    >
      <strong>Organisation Owner designation</strong>
      <p style={{ margin: '6px 0 0' }}>
        This account is <strong>not</strong> the Organisation Owner
        {role === 'super-admin' ? ' — it is an additional (delegated) Super Administrator' : ''}.
        There is exactly one permanent Owner account, and there is intentionally{' '}
        <strong>no Owner checkbox in the CMS</strong>: allowing any signed-in administrator to
        toggle it would let them take over ownership. The Owner is established once, by an operator
        with server access, using <code>pnpm provision:owner</code> (see{' '}
        <code>docs/organisation-owner-runbook.md</code>). If no Owner exists yet on this deployment,
        that one-time provisioning step — not this form — is how the first Owner is created or an
        existing Super Administrator is designated.
      </p>
    </div>
  )
}

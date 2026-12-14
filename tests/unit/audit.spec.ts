import { describe, expect, it } from 'vitest'

import { diffSummary, summarize } from '@/access/audit'

describe('audit summaries', () => {
  it('records Organisation Owner designation on create', () => {
    expect(summarize({ role: 'super-admin', isOrganisationOwner: true })).toContain(
      'organisation-owner',
    )
    expect(summarize({ role: 'super-admin', isOrganisationOwner: false })).not.toContain(
      'organisation-owner',
    )
  })

  it('produces a diff for a designation-only change (previously unaudited)', () => {
    const diff = diffSummary(
      { role: 'super-admin', isActive: true, isOrganisationOwner: false },
      { role: 'super-admin', isActive: true, isOrganisationOwner: true },
    )
    expect(diff).toBeTruthy()
    expect(diff).toContain('isOrganisationOwner')
  })

  it('produces no diff when nothing material changed', () => {
    expect(
      diffSummary(
        { role: 'admin', isActive: true, isOrganisationOwner: false },
        { role: 'admin', isActive: true, isOrganisationOwner: false },
      ),
    ).toBeUndefined()
  })
})

import { describe, expect, it } from 'vitest'

import { assertStatusTransitionAllowed } from '../../src/access/editorial'
import {
  assertEnquirySubmissionAcceptable,
  generateEnquiryReference,
  sanitizePublicEnquiry,
} from '../../src/access/enquiries'

const superAdmin = { id: 1, role: 'super-admin' }
const editor = { id: 2, role: 'editor' }
const author = { id: 3, role: 'author' }
const admin = { id: 4, role: 'admin' }
const enquiryManager = { id: 5, role: 'enquiry-manager' }
const suspendedEditor = { id: 6, role: 'editor', isActive: false }

describe('editorial status transitions (Draft → In Review → Published → Archived)', () => {
  it('super-admin may do anything, including fast-track publish', () => {
    expect(() =>
      assertStatusTransitionAllowed({
        actor: superAdmin,
        from: 'draft',
        to: 'published',
        operation: 'update',
      }),
    ).not.toThrow()
    expect(() =>
      assertStatusTransitionAllowed({ actor: superAdmin, to: 'published', operation: 'create' }),
    ).not.toThrow()
  })

  it('editor publishes only from In Review', () => {
    expect(() =>
      assertStatusTransitionAllowed({
        actor: editor,
        from: 'in-review',
        to: 'published',
        operation: 'update',
      }),
    ).not.toThrow()
    expect(() =>
      assertStatusTransitionAllowed({
        actor: editor,
        from: 'draft',
        to: 'published',
        operation: 'update',
      }),
    ).toThrow(/In Review/)
    expect(() =>
      assertStatusTransitionAllowed({ actor: editor, to: 'published', operation: 'create' }),
    ).toThrow(/not permitted/i)
  })

  it('author may submit/withdraw but never publish', () => {
    expect(() =>
      assertStatusTransitionAllowed({
        actor: author,
        from: 'draft',
        to: 'in-review',
        operation: 'update',
      }),
    ).not.toThrow()
    expect(() =>
      assertStatusTransitionAllowed({
        actor: author,
        from: 'in-review',
        to: 'draft',
        operation: 'update',
      }),
    ).not.toThrow()
    expect(() =>
      assertStatusTransitionAllowed({
        actor: author,
        from: 'in-review',
        to: 'published',
        operation: 'update',
      }),
    ).toThrow(/Authors may only/)
    expect(() =>
      assertStatusTransitionAllowed({ actor: author, to: 'draft', operation: 'create' }),
    ).not.toThrow()
  })

  it('admin has operational edits but no publication authority', () => {
    expect(() =>
      assertStatusTransitionAllowed({
        actor: admin,
        from: 'in-review',
        to: 'published',
        operation: 'update',
      }),
    ).toThrow(/Publication authority/)
    expect(() =>
      assertStatusTransitionAllowed({
        actor: admin,
        from: 'draft',
        to: 'in-review',
        operation: 'update',
      }),
    ).not.toThrow()
  })

  it('enquiry-manager and suspended users cannot change status; unchanged status is fine', () => {
    expect(() =>
      assertStatusTransitionAllowed({
        actor: enquiryManager,
        from: 'draft',
        to: 'in-review',
        operation: 'update',
      }),
    ).toThrow(/cannot change/)
    expect(() =>
      assertStatusTransitionAllowed({
        actor: suspendedEditor,
        from: 'draft',
        to: 'in-review',
        operation: 'update',
      }),
    ).toThrow(/not permitted/)
    expect(() =>
      assertStatusTransitionAllowed({
        actor: author,
        from: 'draft',
        to: 'draft',
        operation: 'update',
      }),
    ).not.toThrow()
    expect(() =>
      assertStatusTransitionAllowed({
        actor: author,
        from: 'draft',
        to: 'bogus',
        operation: 'update',
      }),
    ).toThrow(/Invalid editorial status/)
  })

  it('trusted server-side calls (no actor) are not blocked by the guard', () => {
    expect(() =>
      assertStatusTransitionAllowed({ from: 'draft', to: 'published', operation: 'update' }),
    ).not.toThrow()
  })
})

describe('public enquiry submission guards', () => {
  it('forces workflow state and strips internal fields for public submissions', () => {
    const sanitised = sanitizePublicEnquiry({
      name: 'Jane',
      status: 'closed',
      assignedTo: 42,
      internalNotes: 'pwned',
      reference: 'FORGED',
    })
    expect(sanitised.status).toBe('new')
    expect(sanitised.assignedTo).toBeUndefined()
    expect(sanitised.internalNotes).toBeUndefined()
    expect(sanitised.reference).toBeUndefined()
    expect(sanitised.name).toBe('Jane')
  })

  it('rejects honeypot fills and over-long payloads, accepts normal submissions', () => {
    expect(() => assertEnquirySubmissionAcceptable({ website: 'http://spam.example' })).toThrow(
      /Submission failed/,
    )
    expect(() => assertEnquirySubmissionAcceptable({ message: 'x'.repeat(10001) })).toThrow(
      /too long/,
    )
    expect(() =>
      assertEnquirySubmissionAcceptable({ name: 'Jane', message: 'Hello', website: '' }),
    ).not.toThrow()
  })

  it('generates unique-looking ENQ references', () => {
    const a = generateEnquiryReference(new Date('2026-12-11T10:00:00Z'))
    const b = generateEnquiryReference(new Date('2026-12-11T10:00:00Z'))
    expect(a).toMatch(/^ENQ-\d{14}-[A-Z0-9]{6}$/)
    expect(a).not.toBe(b)
  })
})

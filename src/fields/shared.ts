import type { Field } from 'payload'

import { EDITORIAL_STATUSES, isEditorialStatus } from '../access/editorial'
import { isActiveUser } from '../access/helpers'

/** Slugify a title/name for URL-safe slugs (SEO-006). */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

export const titleField = (overrides: Partial<Field> = {}): Field =>
  ({
    name: 'title',
    type: 'text',
    required: true,
    index: true,
    ...overrides,
  }) as Field

export const slugField = (titleFieldName = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  // Not `required` at schema level: the beforeValidate hook always generates
  // it from the title/label when omitted (and Payload types would otherwise
  // force every programmatic create to supply it). Title remains required.
  required: false,
  unique: true,
  index: true,
  admin: {
    description: 'URL slug. Leave to auto-generate from the title, then adjust if needed.',
  },
  hooks: {
    beforeValidate: [
      ({ data, siblingData }) => {
        const source = siblingData?.[titleFieldName] ?? data?.[titleFieldName]
        const current = siblingData?.slug ?? data?.slug
        if (!current && typeof source === 'string') {
          return slugify(source)
        }
        return typeof current === 'string' ? slugify(current) : current
      },
    ],
  },
})

export const summaryField: Field = {
  name: 'summary',
  type: 'textarea',
  admin: { description: 'Short summary used in listings and search results.' },
}

export const bodyField: Field = {
  name: 'body',
  type: 'richText',
  admin: { description: 'Main content.' },
}

export const featuredImageField: Field = {
  name: 'featuredImage',
  type: 'upload',
  relationTo: 'media',
  admin: { description: 'Featured image (approved media asset).' },
}

/** Editorial lifecycle status (§9.4). Transitions are enforced by hook, not here. */
export const editorialStatusField: Field = {
  name: 'status',
  type: 'select',
  required: true,
  defaultValue: 'draft',
  index: true,
  options: EDITORIAL_STATUSES.map((s) => ({
    label: s.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    value: s,
  })),
  admin: {
    description:
      'Draft → In Review → Published → Archived. Only Super Administrators and Editors may publish.',
    position: 'sidebar',
  },
  validate: (value: unknown) =>
    value === undefined || isEditorialStatus(value) || 'Invalid editorial status.',
}

/** Set automatically from the authenticated creator; never client-writable. */
export const createdByField: Field = {
  name: 'createdBy',
  type: 'relationship',
  relationTo: 'users',
  index: true,
  admin: { position: 'sidebar', readOnly: true },
  access: {
    // Create must pass field access or the hook below never runs; the hook
    // unconditionally overwrites with the authenticated creator's id, so a
    // client-supplied value cannot forge ownership. Updates stay stripped.
    create: ({ req }) => Boolean(req.user),
    update: () => false,
    read: ({ req }) => isActiveUser(req.user),
  },
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (operation === 'create' && req.user) return req.user.id
        return data?.createdBy
      },
    ],
  },
}

/** SEO metadata group (SEO-001…006). Used by content collections and globals. */
export const seoGroupField: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  fields: [
    { name: 'metaTitle', type: 'text', label: 'Meta title' },
    { name: 'metaDescription', type: 'textarea', label: 'Meta description' },
    { name: 'canonicalUrl', type: 'text', label: 'Canonical URL' },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Social sharing image',
    },
  ],
}

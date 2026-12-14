import type { Field } from 'payload'

import { PRODUCT_STATUSES } from '../access/editorial'
import { makeContentCollection } from './contentCollection'

const fields: Field[] = [
  {
    name: 'productCategory',
    type: 'text',
    admin: {
      description: 'Category line shown under the product name (for example, platform type).',
    },
  },
  {
    name: 'technologyFoundation',
    type: 'text',
    admin: { description: 'Current technology foundation, as verified in the product repository.' },
  },
  {
    name: 'developmentPosition',
    type: 'textarea',
    admin: {
      description:
        'Evidence-based statement of the current development position. Never advertise planned features as implemented.',
    },
  },
  {
    name: 'designPrinciples',
    type: 'textarea',
    admin: { description: 'Design principles, one per line.' },
  },
  {
    name: 'importantNote',
    type: 'textarea',
    admin: { description: 'Qualifying note displayed prominently on the product page.' },
  },
  {
    name: 'availabilityStatus',
    type: 'select',
    required: true,
    defaultValue: 'concept',
    index: true,
    options: PRODUCT_STATUSES.map((s) => ({
      label: s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      value: s,
    })),
    admin: {
      description:
        'Corporate communication status only (SRS §9.5). Must reflect actual maturity; never implies general availability.',
    },
  },
  {
    name: 'features',
    type: 'textarea',
    admin: {
      description: 'Key capabilities, one per line. Describe only implemented capability.',
    },
  },
  {
    name: 'intendedSegments',
    type: 'textarea',
    admin: { description: 'Intended customer segments.' },
  },
]

/** Product catalogue (SRS §9.1, §4.4, §9.5). OpsPilot and MOVA are separate products. */
export const Products = makeContentCollection({
  slug: 'products',
  pluralLabel: 'Products',
  titleLabel: 'Name',
  extraFields: fields,
})

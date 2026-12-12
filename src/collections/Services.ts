import type { Field } from 'payload'

import { makeContentCollection } from './contentCollection'

const fields: Field[] = [
  {
    name: 'order',
    type: 'number',
    defaultValue: 0,
    admin: { description: 'Display ordering within the services catalogue (SVC-004).' },
  },
  {
    name: 'note',
    type: 'textarea',
    admin: {
      description:
        'Optional qualifying note shown after the main content (for example, solution scope caveats).',
    },
  },
  {
    name: 'linkLabel',
    type: 'text',
    admin: { description: 'Call-to-action label used on cards linking to this service.' },
  },
]

/** Service catalogue (SRS §9.1, §4.5). */
export const Services = makeContentCollection({
  slug: 'services',
  pluralLabel: 'Services',
  extraFields: fields,
})

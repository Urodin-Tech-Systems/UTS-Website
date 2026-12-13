import { APIError, type CollectionBeforeChangeHook, type Field } from 'payload'

import { makeContentCollection } from './contentCollection'

const fields: Field[] = [
  {
    name: 'projectCategory',
    type: 'text',
    admin: {
      description:
        'Category shown on the card, for example "Business Information Systems | Completed".',
    },
  },
  {
    name: 'projectStatusLabel',
    type: 'text',
    admin: {
      description: 'Status label, for example "Completed solution" or "Historical reference".',
    },
  },
  {
    name: 'technology',
    type: 'text',
    admin: { description: 'Technology used (for example, Microsoft Excel or WordPress).' },
  },
  {
    name: 'clientName',
    type: 'text',
    admin: {
      description:
        'Only publish with permission (POR-005). Tick the confirmation before publishing.',
    },
  },
  {
    name: 'clientPermissionConfirmed',
    type: 'checkbox',
    defaultValue: false,
    admin: {
      description: 'Confirmed: permission exists to publish the client name/logo and outcomes.',
    },
  },
  {
    name: 'outcomeSummary',
    type: 'textarea',
    admin: { description: 'Documented, verified outcomes only (POR-004).' },
  },
]

/** A named client may not be published without recorded permission (POR-005). */
const clientPermissionGuard: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const record = (data ?? {}) as Record<string, unknown>
  const previous = (originalDoc ?? {}) as Record<string, unknown>
  const nextStatus = record.status ?? previous.status
  const nextClient = record.clientName ?? previous.clientName
  const nextPermission = record.clientPermissionConfirmed ?? previous.clientPermissionConfirmed
  if (nextStatus === 'published' && nextClient && nextPermission !== true) {
    throw new APIError(
      'Cannot publish with a client name until publishing permission is confirmed.',
      400,
    )
  }
  return data
}

/** Portfolio and case studies (SRS §9.1, §4.6). */
export const Projects = makeContentCollection({
  slug: 'projects',
  pluralLabel: 'Projects',
  extraFields: fields,
  beforeChangeExtra: [clientPermissionGuard],
})

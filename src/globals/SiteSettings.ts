import type { GlobalConfig } from 'payload'

import { isSuperAdmin } from '../access/helpers'

const group = (
  name: string,
  label: string,
  fields: GlobalConfig['fields'],
): GlobalConfig['fields'][number] => ({
  name,
  type: 'group',
  label,
  fields,
})

const urlField = (name: string, label: string) =>
  ({
    name,
    type: 'text',
    label,
    admin: { placeholder: 'https://â€¦' },
  }) as GlobalConfig['fields'][number]

/**
 * Website-wide configuration (SRS Â§9.2): company identity, header/footer,
 * contact information, social links, SEO defaults and homepage configuration.
 * Reads are public because the rendered values are public corporate
 * information; updates are Super Administrator only (Â§3.2 website
 * configuration; Enquiry Managers explicitly cannot change configuration).
 * No secrets belong in this global.
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { group: 'Site' },
  access: {
    read: () => true,
    update: ({ req }) => isSuperAdmin(req.user),
    readVersions: ({ req }) => isSuperAdmin(req.user),
  },
  fields: [
    group('company', 'Company Identity', [
      { name: 'name', type: 'text', defaultValue: 'Urodin Tech Systems' },
      { name: 'legalName', type: 'text' },
      { name: 'tagline', type: 'text' },
      { name: 'description', type: 'textarea' },
    ]),
    group('header', 'Header', [
      { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo (published media)' },
      { name: 'announcement', type: 'text', label: 'Announcement bar text (optional)' },
    ]),
    group('footer', 'Footer', [
      { name: 'copyrightText', type: 'text' },
      { name: 'footerNote', type: 'textarea' },
    ]),
    group('contact', 'Contact Information', [
      { name: 'email', type: 'email' },
      { name: 'phone', type: 'text' },
      { name: 'address', type: 'textarea' },
    ]),
    group('social', 'Social Links', [
      urlField('linkedin', 'LinkedIn'),
      urlField('facebook', 'Facebook'),
      urlField('instagram', 'Instagram'),
      urlField('x', 'X'),
      urlField('youtube', 'YouTube'),
    ]),
    group('seo', 'SEO Defaults', [
      { name: 'defaultMetaTitle', type: 'text' },
      { name: 'defaultMetaDescription', type: 'textarea' },
      { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'Default sharing image' },
    ]),
    group('homepage', 'Homepage Configuration', [
      { name: 'heroTitle', type: 'text' },
      { name: 'heroSummary', type: 'textarea' },
      { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Hero image' },
    ]),
  ],
}

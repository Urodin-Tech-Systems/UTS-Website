/**
 * Seed the public website content from the MD-approved brief (Part 3).
 * Idempotent: documents are matched by slug and updated in place, so the
 * script can be re-run safely after copy changes.
 *
 * Usage: pnpm payload run scripts/seed-content.ts
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { COMPANY } from '../src/lib/brand'
import { SEED_DOCS } from './seed-data'

/**
 * Seed the approved public navigation (BR-03) into the CMS `navigation`
 * collection, matching `src/components/layout/nav-data.ts` (which remains
 * the graceful fallback when the CMS has no published items). Idempotent
 * by slug, like the rest of this seed.
 */
async function seedNavigation(payload: Awaited<ReturnType<typeof getPayload>>) {
  const slugify = (label: string) =>
    label
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

  const roots: Array<{
    label: string
    order: number
    linkType: 'page' | 'external'
    pageSlug?: string
    url?: string
    children?: Array<{ label: string; url: string; order: number }>
  }> = [
    { label: 'Home', order: 0, linkType: 'page', pageSlug: 'home' },
    {
      label: 'Services',
      order: 1,
      linkType: 'page',
      pageSlug: 'services',
      children: [
        {
          label: 'Business Management Systems',
          url: '/services/business-management-systems',
          order: 0,
        },
        { label: 'Software Development', url: '/services/software-development', order: 1 },
        { label: 'Web Development', url: '/services/web-development', order: 2 },
        { label: 'IT Infrastructure', url: '/services/it-infrastructure', order: 3 },
        { label: 'Systems Integration', url: '/services/systems-integration', order: 4 },
        { label: 'Technology Advisory', url: '/services/technology-advisory', order: 5 },
      ],
    },
    {
      label: 'Products',
      order: 2,
      linkType: 'page',
      pageSlug: 'products',
      children: [
        { label: 'OpsPilot', url: '/products/opspilot', order: 0 },
        { label: 'MOVA', url: '/products/mova', order: 1 },
      ],
    },
    { label: 'Projects', order: 3, linkType: 'page', pageSlug: 'projects' },
    { label: 'About', order: 4, linkType: 'page', pageSlug: 'about' },
    { label: 'Insights', order: 5, linkType: 'page', pageSlug: 'insights' },
    { label: 'Contact', order: 6, linkType: 'external', url: '/contact' },
  ]

  const pageIdBySlug = async (slug: string) => {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      overrideAccess: true,
      limit: 1,
      depth: 0,
    })
    return found.docs[0]?.id
  }

  const ensureItem = async (data: Record<string, unknown>) => {
    const slug = slugify(String(data.label))
    const existing = await payload.find({
      collection: 'navigation',
      where: { slug: { equals: slug } },
      overrideAccess: true,
      limit: 1,
      depth: 0,
    })
    if (existing.docs.length) {
      await payload.update({
        collection: 'navigation',
        id: existing.docs[0].id,
        data: data as never,
        overrideAccess: true,
      })
      return existing.docs[0].id
    }
    const created = await payload.create({
      collection: 'navigation',
      data: data as never,
      overrideAccess: true,
    })
    return created.id
  }

  for (const root of roots) {
    const data: Record<string, unknown> = {
      label: root.label,
      linkType: root.linkType,
      order: root.order,
      status: 'published',
    }
    if (root.pageSlug) data.page = await pageIdBySlug(root.pageSlug)
    if (root.url) data.url = root.url
    const rootId = await ensureItem(data)
    for (const child of root.children ?? []) {
      await ensureItem({
        label: child.label,
        linkType: 'external',
        url: child.url,
        parent: rootId,
        order: child.order,
        status: 'published',
      })
    }
  }
  payload.logger.info('Navigation seeded.')
}

async function main() {
  const payload = await getPayload({ config })

  await payload.updateGlobal({
    slug: 'site-settings',
    overrideAccess: true,
    data: {
      company: {
        name: COMPANY.name,
        legalName: COMPANY.name,
        tagline: COMPANY.tagline,
        description:
          'Urodin Tech Systems (UTS) is a Malawi-based technology and software engineering business. We design practical business systems, develop software solutions and provide technology services that help organisations manage operations, improve processes and get more value from technology.',
      },
      contact: { email: COMPANY.email, phone: COMPANY.phoneDisplay, address: COMPANY.location },
      footer: { copyrightText: COMPANY.copyright },
      homepage: {
        heroTitle: 'Technology that works around the way your business operates.',
        heroSummary:
          'We design practical business systems, develop software solutions and provide technology services that help organisations manage operations, improve processes and get more value from technology.',
      },
      seo: {
        defaultMetaTitle: 'Urodin Tech Systems — Technology, Software & Business Systems in Malawi',
        defaultMetaDescription:
          'Urodin Tech Systems (UTS) is a Malawi-based technology and software engineering business. Innovating Tomorrow. Empowering Business Today.',
      },
    } as never,
  })
  payload.logger.info('Site Settings global updated.')

  for (const doc of SEED_DOCS) {
    const existing = await payload.find({
      collection: doc.collection,
      where: { slug: { equals: doc.slug } },
      overrideAccess: true,
      limit: 1,
    })
    if (existing.docs.length) {
      await payload.update({
        collection: doc.collection,
        id: existing.docs[0].id,
        data: doc.data as never,
        overrideAccess: true,
      })
      payload.logger.info(`Updated ${doc.collection}/${doc.slug}`)
    } else {
      await payload.create({
        collection: doc.collection,
        data: doc.data as never,
        overrideAccess: true,
      })
      payload.logger.info(`Created ${doc.collection}/${doc.slug}`)
    }
  }

  await seedNavigation(payload)
}

try {
  await main()
  process.exit(0)
} catch (error: unknown) {
  console.error(JSON.stringify(error, null, 2) ?? String(error))
  process.exit(1)
}

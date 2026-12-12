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
}

try {
  await main()
  process.exit(0)
} catch (error: unknown) {
  console.error(JSON.stringify(error, null, 2) ?? String(error))
  process.exit(1)
}

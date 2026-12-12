import 'server-only'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { COMPANY } from './brand'

export type PublishedDoc = Record<string, unknown> & {
  id: number
  title?: string
  slug?: string | null
  summary?: string | null
  body?: unknown
  seo?: { metaTitle?: string | null; metaDescription?: string | null } | null
  updatedAt?: string
}

async function payload() {
  return getPayload({ config: await config })
}

/** Published documents from the CMS (public access: published only, per collection access rules). */
export async function getPublished(
  collection: 'services' | 'products' | 'projects' | 'pages' | 'posts',
  slug?: string,
): Promise<PublishedDoc[]> {
  try {
    const client = await payload()
    const result = await client.find({
      collection,
      where: slug
        ? { and: [{ status: { equals: 'published' } }, { slug: { equals: slug } }] }
        : { status: { equals: 'published' } },
      sort: collection === 'services' ? 'order' : 'title',
      limit: slug ? 1 : 100,
      overrideAccess: false,
    })
    const docs = result.docs as unknown as PublishedDoc[]
    // Editorial order for known brief content (CMS remains source of copy;
    // ordering by title would place MOVA before OpsPilot and Anek first).
    const preferred: Record<string, string[]> = {
      products: ['opspilot', 'mova'],
      projects: ['stacks-trading', 'fs-collection', 'anek-construction'],
    }
    const order = preferred[collection]
    if (order) {
      docs.sort((a, b) => {
        const ai = order.indexOf(String(a.slug ?? ''))
        const bi = order.indexOf(String(b.slug ?? ''))
        const av = ai === -1 ? order.length : ai
        const bv = bi === -1 ? order.length : bi
        return av - bv || String(a.title ?? '').localeCompare(String(b.title ?? ''))
      })
    }
    return docs
  } catch {
    return []
  }
}

export async function getPublishedBySlug(
  collection: 'services' | 'products' | 'projects' | 'pages' | 'posts',
  slug: string,
): Promise<PublishedDoc | null> {
  const docs = await getPublished(collection, slug)
  return docs[0] ?? null
}

export interface SiteInfo {
  name: string
  tagline: string
  email: string
  phoneDisplay: string
  phoneHref: string
  location: string
  copyright: string
  description: string
}

export async function getSiteInfo(): Promise<SiteInfo> {
  const base: SiteInfo = {
    name: COMPANY.name,
    tagline: COMPANY.tagline,
    email: COMPANY.email,
    phoneDisplay: COMPANY.phoneDisplay,
    phoneHref: COMPANY.phoneHref,
    location: COMPANY.location,
    copyright: COMPANY.copyright,
    description:
      'Urodin Tech Systems (UTS) is a Malawi-based technology and software engineering business. Innovating Tomorrow. Empowering Business Today.',
  }
  try {
    const client = await payload()
    const doc = (await client.findGlobal({
      slug: 'site-settings',
      overrideAccess: false,
    })) as unknown as Record<string, Record<string, unknown> | undefined>
    const company = doc.company ?? {}
    const contact = doc.contact ?? {}
    const footer = doc.footer ?? {}
    const pick = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
    return {
      ...base,
      name: pick(company.name) ?? base.name,
      // Approved brand tagline is fixed copy (MD brief Part 1), not CMS free text.
      // Guards against stray CMS edits polluting the public footer/header.
      tagline: COMPANY.tagline,
      email: pick(contact.email) ?? base.email,
      phoneDisplay: pick(contact.phone) ?? base.phoneDisplay,
      copyright: pick(footer.copyrightText) ?? base.copyright,
      description: pick(company.description) ?? base.description,
    }
  } catch {
    return base
  }
}

export function meta(doc: PublishedDoc | null, fallbackTitle: string, fallbackDescription: string) {
  return {
    title: doc?.seo?.metaTitle || doc?.title || fallbackTitle,
    description: doc?.seo?.metaDescription || doc?.summary || fallbackDescription,
  }
}

export function lines(value: unknown): string[] {
  if (typeof value !== 'string') return []
  return value.split('\n').map((l) => l.trim()).filter(Boolean)
}

export function str(value: unknown): string {
  return typeof value === 'string' ? value : ''
}
import "server-only"
/** Homepage hero copy from Site Settings global (homepage group), MD-approved fallbacks. */
async function heroFromGlobal(): Promise<{ title: string; summary: string }> {
  const fallback = {
    title: 'Technology that works around the way your business operates.',
    summary:
      'We design practical business systems, develop software solutions and provide technology services that help organisations manage operations, improve processes and get more value from technology.',
  }
  try {
    const { getPayload } = await import('payload')
    const config = (await import('@/payload.config')).default
    const client = await getPayload({ config: await config })
    const doc = (await client.findGlobal({ slug: 'site-settings', overrideAccess: false })) as unknown as {
      homepage?: { heroTitle?: string; heroSummary?: string }
    }
    return {
      title: doc.homepage?.heroTitle?.trim() || fallback.title,
      summary: doc.homepage?.heroSummary?.trim() || fallback.summary,
    }
  } catch {
    return fallback
  }
}
export { heroFromGlobal as getHomepageHero }

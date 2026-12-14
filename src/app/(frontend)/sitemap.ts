import type { MetadataRoute } from 'next'
import { getPublished } from '@/lib/content'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3001'
  const staticRoutes = [
    '',
    '/services',
    '/products',
    '/projects',
    '/about',
    '/insights',
    '/contact',
  ]
  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${base}${r}`,
    changeFrequency: 'monthly',
  }))
  const push = async (
    collection: 'services' | 'products' | 'projects' | 'posts',
    prefix: string,
  ) => {
    const docs = await getPublished(collection)
    for (const d of docs) {
      if (d.slug)
        entries.push({
          url: `${base}${prefix}/${d.slug}`,
          changeFrequency: 'monthly',
          ...(d.updatedAt ? { lastModified: new Date(d.updatedAt) } : {}),
        })
    }
  }
  await Promise.all([
    push('services', '/services'),
    push('products', '/products'),
    push('projects', '/projects'),
    push('posts', '/insights'),
  ])
  return entries
}

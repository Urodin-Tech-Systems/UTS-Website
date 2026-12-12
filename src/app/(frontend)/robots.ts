import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3001'
  return {
    rules: { userAgent: '*', disallow: ['/admin', '/api/'] },
    sitemap: `${base}/sitemap.xml`,
  }
}

import type { Metadata } from 'next'
import React from 'react'
import { Navigation, Footer } from '@/components/layout'
import { NAV_ITEMS } from '@/components/layout/nav-data'
import { getNavigationItems, getSiteInfo } from '@/lib/content'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3001'),
  title: {
    default: 'Urodin Tech Systems — Technology, Software & Business Systems in Malawi',
    template: '%s | Urodin Tech Systems',
  },
  description:
    'Urodin Tech Systems (UTS) is a Malawi-based technology and software engineering business providing business management systems, software development, websites and IT infrastructure. Innovating Tomorrow. Empowering Business Today.',
  // Not indexable until the launch gate in docs/baseline (SRS §17.3, §22) is met.
  robots: { index: false, follow: false },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, cmsNav] = await Promise.all([getSiteInfo(), getNavigationItems()])
  const navItems = cmsNav ?? NAV_ITEMS
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-white text-navy antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>
        <Navigation items={navItems} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer site={site} />
      </body>
    </html>
  )
}

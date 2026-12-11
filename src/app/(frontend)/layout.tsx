import type { Metadata } from 'next'
import React from 'react'

import { getServerUrl } from '@/lib/env'

import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(getServerUrl()),
  title: {
    default: 'Urodin Tech Systems',
    template: '%s | Urodin Tech Systems',
  },
  description: 'Urodin Tech Systems: technology and software engineering.',
  // Not indexable until the launch gate in docs/baseline (SRS §17.3, §22) is met.
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

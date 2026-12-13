import React from 'react'
import Link from 'next/link'
import { Logo } from './Logo'
import { SocialLinks } from './SocialLinks'
import { SERVICE_LINKS } from './nav-data'
import { COMPANY } from '@/lib/brand'
import type { SiteInfo } from '@/lib/content'

export function Footer({ site }: { site: SiteInfo }) {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo dark stacked />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-light-blue">
            Practical technology and software engineering from Lilongwe, Malawi — business systems,
            software, websites and IT infrastructure shaped around how organisations actually work.
          </p>
          <SocialLinks dark className="mt-5" />
        </div>
        <nav aria-label="Footer">
          <h3 className="text-sm font-semibold tracking-wide text-white">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {[
              ['Home', '/'],
              ['Services', '/services'],
              ['Products', '/products'],
              ['Projects', '/projects'],
              ['About', '/about'],
              ['Insights', '/insights'],
              ['Contact', '/contact'],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="text-light-blue hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Services">
          <h3 className="text-sm font-semibold tracking-wide text-white">Services</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {SERVICE_LINKS.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="text-light-blue hover:text-white">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white">Contact</h3>
          <address className="mt-3 space-y-2 text-sm not-italic text-light-blue">
            <p>
              {COMPANY.name}
              <br />
              {site.location}
            </p>
            <p>
              <a href={`mailto:${site.email}`} className="hover:text-white">
                {site.email}
              </a>
            </p>
            <p>
              <a href={site.phoneHref} className="hover:text-white">
                {site.phoneDisplay}
              </a>
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-4 text-xs text-light-blue/80 sm:px-8">
          <p>{site.copyright}</p>
        </div>
      </div>
    </footer>
  )
}

'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'
import { NAV_ITEMS, type NavItem } from './nav-data'
export type { NavChild, NavItem } from './nav-data'

function Chevron() {
  return (
    <svg
      className="h-3.5 w-3.5 opacity-60"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}

export function Navigation({ items = NAV_ITEMS }: { items?: NavItem[] }) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const pathname = usePathname()

  const [prevPathname, setPrevPathname] = useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setOpen(false)
    setExpanded(null)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href)
              const linkCls = cn(
                'inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active ? 'text-electric' : 'text-navy hover:text-electric hover:bg-slate-50',
              )
              return (
                <li key={item.label} className="group relative">
                  <Link
                    href={item.href}
                    className={linkCls}
                    aria-haspopup={item.children ? 'true' : undefined}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.label}
                    {item.children ? <Chevron /> : null}
                  </Link>
                  {item.children ? (
                    <div className="invisible absolute left-0 top-full z-50 min-w-60 translate-y-1 pt-1 opacity-0 transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      <ul className="overflow-hidden rounded-lg border border-slate-200 bg-white py-1.5 shadow-lg ring-1 ring-black/5">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              className="block px-4 py-2 text-sm text-navy hover:bg-slate-50 hover:text-electric"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </nav>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-navy hover:bg-slate-50 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {open ? (
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>
      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-slate-200 bg-white lg:hidden"
        >
          <ul className="mx-auto max-w-6xl space-y-0.5 px-5 py-3 sm:px-8">
            {items.map((item) => (
              <li key={item.label}>
                <div className="flex items-center">
                  <Link
                    href={item.href}
                    className="flex-1 rounded-md px-2 py-2.5 text-[15px] font-medium text-navy hover:bg-slate-50"
                  >
                    {item.label}
                  </Link>
                  {item.children ? (
                    <button
                      type="button"
                      className="rounded-md p-2 text-navy hover:bg-slate-50"
                      aria-expanded={expanded === item.label}
                      aria-label={`Toggle ${item.label} submenu`}
                      onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                    >
                      <span
                        className={cn(
                          'block transition-transform',
                          expanded === item.label && 'rotate-180',
                        )}
                      >
                        <Chevron />
                      </span>
                    </button>
                  ) : null}
                </div>
                {item.children && expanded === item.label ? (
                  <ul className="mb-1 ml-3 space-y-0.5 border-l-2 border-light-blue pl-3">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className="block rounded-md px-2 py-2 text-sm text-corporate-blue hover:bg-slate-50"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  )
}

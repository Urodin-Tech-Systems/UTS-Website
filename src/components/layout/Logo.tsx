import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { COMPANY } from '@/lib/brand'

/**
 * Official UTS logo (MD-approved asset, optimised copy in public/uts-logo.png).
 * Displayed at fixed square proportions with rounded presentation; the emblem
 * itself is never stretched or cropped. Source asset: "UTS logo (1).png".
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/uts-logo.png"
      alt="Urodin Tech Systems logo"
      width={256}
      height={256}
      priority
      className={cn('h-10 w-10 shrink-0 rounded-full object-contain', className)}
    />
  )
}

export function Logo({ dark = false, stacked = false }: { dark?: boolean; stacked?: boolean }) {
  if (stacked) {
    return (
      <Link
        href="/"
        className="inline-flex flex-col items-start gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
        aria-label="Urodin Tech Systems — home"
      >
        <Image
          src="/uts-logo.png"
          alt="Urodin Tech Systems logo"
          width={256}
          height={256}
          className="h-16 w-16 shrink-0 rounded-full object-contain"
        />
        <span className="text-sm font-semibold text-cyan">{COMPANY.tagline}</span>
      </Link>
    )
  }
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
      aria-label="Urodin Tech Systems — home"
    >
      <LogoMark />
      <span className="leading-tight">
        <span
          className={cn(
            'block text-[17px] font-bold tracking-tight',
            dark ? 'text-white' : 'text-navy',
          )}
        >
          Urodin Tech Systems
        </span>
        <span
          className={cn(
            'block text-[10px] font-medium tracking-[0.14em] uppercase',
            dark ? 'text-light-blue' : 'text-electric',
          )}
        >
          {COMPANY.tagline}
        </span>
      </span>
    </Link>
  )
}

import React from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string
  title: string
  intro?: React.ReactNode
}) {
  return (
    <div className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-12">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-electric">{eyebrow}</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          {title}
        </h1>
        {intro ? (
          <div className="mt-3 max-w-3xl text-[17px] leading-relaxed text-slate-600">{intro}</div>
        ) : null}
      </div>
    </div>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string
  title: string
  intro?: string
}) {
  return (
    <div className="mb-8 max-w-3xl">
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-electric">{eyebrow}</p>
      ) : null}
      <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h2>
      {intro ? <p className="mt-2.5 text-[16px] leading-relaxed text-slate-600">{intro}</p> : null}
    </div>
  )
}

export function StatusPill({
  children,
  tone = 'dev',
}: {
  children: React.ReactNode
  tone?: 'dev' | 'done' | 'history'
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        tone === 'dev' && 'border-electric/30 bg-electric/10 text-corporate-blue',
        tone === 'done' && 'border-emerald-600/25 bg-emerald-50 text-emerald-800',
        tone === 'history' && 'border-slate-300 bg-slate-100 text-slate-600',
      )}
    >
      {children}
    </span>
  )
}

export function CtaBand({
  heading,
  copy,
  label,
  href,
}: {
  heading: string
  copy: string
  label: string
  href: string
}) {
  return (
    <section className="bg-navy">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:py-14">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-white">{heading}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-light-blue">{copy}</p>
        </div>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-cyan px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-cyan-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
        >
          {label}
        </Link>
      </div>
    </section>
  )
}

export function Container({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={cn('mx-auto w-full max-w-6xl px-5 sm:px-8', className)}>{children}</div>
}

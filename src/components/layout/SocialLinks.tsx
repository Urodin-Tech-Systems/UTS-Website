import React from 'react'
import { SOCIAL_LINKS } from '@/lib/social'
import { cn } from '@/lib/utils'

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

export function SocialLinks({
  dark = false,
  className,
}: {
  /** dark=true for placement on navy backgrounds (footer). */
  dark?: boolean
  className?: string
}) {
  const linkClass = cn(
    'inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2',
    dark
      ? 'border-white/20 text-light-blue hover:border-cyan hover:text-cyan'
      : 'border-slate-300 text-navy hover:border-electric hover:text-electric',
  )
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <a
        href={SOCIAL_LINKS.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Urodin Tech Systems on LinkedIn (opens in a new tab)"
        className={linkClass}
      >
        <LinkedInIcon className="h-5 w-5" />
      </a>
      {SOCIAL_LINKS.facebook ? (
        <a
          href={SOCIAL_LINKS.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Urodin Tech Systems on Facebook (opens in a new tab)"
          className={linkClass}
        >
          <FacebookIcon className="h-5 w-5" />
        </a>
      ) : (
        <span
          role="img"
          aria-label="Urodin Tech Systems on Facebook — page coming soon"
          title="Facebook page coming soon"
          className={cn(linkClass, 'cursor-not-allowed opacity-50 hover:border-current')}
        >
          <FacebookIcon className="h-5 w-5" />
          <span className="sr-only">Facebook page coming soon</span>
        </span>
      )}
    </div>
  )
}

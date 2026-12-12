'use client'

import React, { forwardRef, AnchorHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string
  variant?: 'default' | 'primary' | 'secondary' | 'accent' | 'ghost' | 'underline'
  size?: 'sm' | 'DEFAULT' | 'lg'
  external?: boolean
  replace?: boolean
  scroll?: boolean
}

const linkVariants = {
  default: 'text-navy hover:text-electric transition-colors font-medium',
  primary: 'text-white hover:text-cyan transition-colors font-medium',
  secondary: 'text-light-blue hover:text-cyan transition-colors font-medium',
  accent: 'text-cyan hover:text-cyan-blue transition-colors font-semibold',
  ghost: 'text-neutral-600 hover:text-navy transition-colors font-medium',
  underline:
    'text-navy underline underline-offset-2 hover:text-electric transition-colors font-medium',
}

const linkSizes = {
  sm: 'text-sm',
  DEFAULT: 'text-base',
  lg: 'text-lg',
}

const UTSLink = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      className,
      variant = 'default',
      size = 'DEFAULT',
      href,
      external = false,
      replace = false,
      scroll = true,
      children,
      ...props
    },
    ref,
  ) => {
    const isExternal = external || href.startsWith('http') || href.startsWith('//')
    const Component = isExternal ? 'a' : Link
    const linkProps = isExternal
      ? { href, target: '_blank', rel: 'noopener noreferrer', ref }
      : { href, replace, scroll, ref, legacyBehavior: false }

    return (
      <Component
        {...linkProps}
        className={cn(
          'inline-flex items-center gap-1.5 transition-colors duration-200',
          linkVariants[variant],
          linkSizes[size],
          className,
        )}
        {...(isExternal ? {} : props)}
      >
        {children}
        {isExternal && (
          <svg
            className="w-3.5 h-3.5 flex-shrink-0 opacity-70"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        )}
      </Component>
    )
  },
)

UTSLink.displayName = 'UTSLink'

export { UTSLink as Link }

'use client'

import React, { forwardRef, HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'accent'
    | 'success'
    | 'warning'
    | 'error'
    | 'info'
    | 'ghost'
  size?: 'sm' | 'DEFAULT' | 'lg'
  dot?: boolean
}

const badgeVariants = {
  default: 'bg-neutral-100 text-neutral-700 border border-neutral-200',
  primary: 'bg-navy text-white',
  secondary: 'bg-corporate-blue text-white',
  accent: 'bg-cyan text-navy font-medium',
  success: 'bg-success-subtle text-success-DEFAULT border border-success-DEFAULT/30',
  warning: 'bg-warning-subtle text-warning-DEFAULT border border-warning-DEFAULT/30',
  error: 'bg-error-subtle text-error-DEFAULT border border-error-DEFAULT/30',
  info: 'bg-info-subtle text-info-DEFAULT border border-info-DEFAULT/30',
  ghost: 'bg-transparent text-neutral-600 border border-neutral-200 hover:bg-neutral-50',
}

const badgeSizes = {
  sm: 'px-2 py-0.5 text-xs',
  DEFAULT: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
}

const dotColours = {
  default: 'bg-neutral-400',
  primary: 'bg-navy',
  secondary: 'bg-corporate-blue',
  accent: 'bg-cyan',
  success: 'bg-success-DEFAULT',
  warning: 'bg-warning-DEFAULT',
  error: 'bg-error-DEFAULT',
  info: 'bg-info-DEFAULT',
  ghost: 'bg-neutral-400',
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'DEFAULT', dot = false, children, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full transition-colors',
        badgeVariants[variant],
        badgeSizes[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dotColours[variant])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  ),
)

Badge.displayName = 'Badge'

export { Badge }

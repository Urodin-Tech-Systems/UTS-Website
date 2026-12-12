'use client'

import React, { forwardRef, ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 ease-out ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 ' +
    'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ' +
    'rounded-lg px-5 py-2.5 text-sm',
  {
    variants: {
      variant: {
        primary: 'bg-navy text-white hover:bg-navy/90 active:bg-navy/80 shadow-sm',
        secondary:
          'bg-corporate-blue text-white hover:bg-corporate-blue/90 active:bg-corporate-blue/80 shadow-sm',
        accent: 'bg-cyan text-navy hover:bg-cyan/90 active:bg-cyan/80 font-semibold shadow-sm',
        accentAlt:
          'bg-cyan-blue text-navy hover:bg-cyan-blue/90 active:bg-cyan-blue/80 font-semibold shadow-sm',
        outline: 'border-2 border-navy text-navy hover:bg-navy/5 active:bg-navy/10',
        outlineAccent:
          'border-2 border-cyan text-cyan hover:bg-cyan/5 active:bg-cyan/10 text-navy font-medium',
        ghost: 'text-navy hover:bg-navy/5 active:bg-navy/10',
        ghostAccent: 'text-cyan hover:bg-cyan/10 active:bg-cyan/15 text-navy font-medium',
        destructive: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm',
      },
      size: {
        sm: 'px-3 py-1.5 text-xs gap-1.5',
        DEFAULT: 'px-5 py-2.5 text-sm gap-2',
        lg: 'px-7 py-3 text-base gap-2.5',
        xl: 'px-9 py-4 text-lg gap-3',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
      loading: {
        true: 'relative pr-10',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'DEFAULT',
      fullWidth: false,
      loading: false,
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      loading,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const isLoading = loading || disabled
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth, loading: isLoading }), className)}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin h-4 w-4 absolute right-3"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="relative z-10">{children}</span>
          </>
        ) : (
          <>
            {leftIcon && (
              <span className="flex-shrink-0" aria-hidden="true">
                {leftIcon}
              </span>
            )}
            <span className="relative z-10">{children}</span>
            {rightIcon && (
              <span className="flex-shrink-0" aria-hidden="true">
                {rightIcon}
              </span>
            )}
          </>
        )}
      </button>
    )
  },
)

Button.displayName = 'Button'

export { Button, buttonVariants }

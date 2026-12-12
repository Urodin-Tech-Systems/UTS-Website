'use client'

import React, { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  padding?: 'none' | 'sm' | 'DEFAULT' | 'lg' | 'xl'
}

const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size = 'xl', padding = 'DEFAULT', children, ...props }, ref) => {
    const sizes = {
      sm: 'max-w-3xl',
      md: 'max-w-5xl',
      lg: 'max-w-6xl',
      xl: 'max-w-6xl',
      '2xl': 'max-w-6xl',
      full: 'max-w-full',
    }

    const paddings = {
      none: 'px-0',
      sm: 'px-5',
      DEFAULT: 'px-5 sm:px-8',
      lg: 'px-5 sm:px-8',
      xl: 'px-5 sm:px-8',
    }

    return (
      <div
        ref={ref}
        className={cn('mx-auto w-full', sizes[size], paddings[padding], className)}
        {...props}
      >
        {children}
      </div>
    )
  },
)

Container.displayName = 'Container'

export { Container }

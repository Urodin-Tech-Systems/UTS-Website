'use client'

import React, { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  size?: 'sm' | 'DEFAULT' | 'lg' | 'xl' | '2xl'
  background?:
    | 'none'
    | 'navy'
    | 'corporate-blue'
    | 'neutral-50'
    | 'neutral-100'
    | 'gradient-navy'
    | 'gradient-subtle'
  narrow?: boolean
}

const sectionSizes = {
  sm: 'py-8 sm:py-10',
  DEFAULT: 'py-12 sm:py-14 lg:py-16',
  lg: 'py-14 sm:py-16 lg:py-20',
  xl: 'py-16 sm:py-20 lg:py-24',
  '2xl': 'py-20 sm:py-24 lg:py-28',
}

const sectionBackgrounds = {
  none: '',
  navy: 'bg-navy text-white',
  'corporate-blue': 'bg-corporate-blue text-white',
  'neutral-50': 'bg-neutral-50',
  'neutral-100': 'bg-neutral-100',
  'gradient-navy': 'bg-gradient-to-b from-navy via-corporate-blue to-navy text-white',
  'gradient-subtle': 'bg-gradient-to-b from-white via-neutral-50 to-white',
}

const Section = forwardRef<HTMLElement, SectionProps>(
  (
    { className, size = 'DEFAULT', background = 'none', narrow = false, children, ...props },
    ref,
  ) => (
    <section
      ref={ref}
      className={cn(
        'w-full',
        sectionSizes[size],
        sectionBackgrounds[background],
        narrow && 'max-w-5xl mx-auto',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  ),
)

Section.displayName = 'Section'

export interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  align?: 'left' | 'center' | 'right'
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

const sectionHeaderAlign = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

const sectionHeaderMaxWidth = {
  sm: 'max-w-xl',
  md: 'max-w-2xl',
  lg: 'max-w-3xl',
  xl: 'max-w-4xl',
  full: 'max-w-full',
}

const SectionHeader = forwardRef<HTMLDivElement, SectionHeaderProps>(
  ({ className, align = 'center', maxWidth = 'lg', children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'mx-auto mb-8',
        sectionHeaderAlign[align],
        sectionHeaderMaxWidth[maxWidth],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
)

SectionHeader.displayName = 'SectionHeader'

export interface SectionTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3'
  size?: 'lg' | 'xl' | '2xl' | '3xl' | '4xl'
}

const sectionTitleSizes = {
  lg: 'text-2xl sm:text-3xl',
  xl: 'text-3xl',
  '2xl': 'text-3xl sm:text-4xl',
  '3xl': 'text-4xl sm:text-5xl',
  '4xl': 'text-5xl sm:text-6xl',
}

const SectionTitle = forwardRef<HTMLHeadingElement, SectionTitleProps>(
  ({ className, as: Component = 'h2', size = '2xl', children, ...props }, ref) => (
    <Component
      ref={ref}
      className={cn('font-bold tracking-tight', sectionTitleSizes[size], className)}
      {...props}
    >
      {children}
    </Component>
  ),
)

SectionTitle.displayName = 'SectionTitle'

export interface SectionDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  size?: 'sm' | 'DEFAULT' | 'lg'
}

const sectionDescriptionSizes = {
  sm: 'text-base',
  DEFAULT: 'text-base sm:text-lg',
  lg: 'text-lg',
}

const SectionDescription = forwardRef<HTMLParagraphElement, SectionDescriptionProps>(
  ({ className, size = 'DEFAULT', children, ...props }, ref) => (
    <p
      ref={ref}
      className={cn(
        'font-normal leading-relaxed opacity-90',
        sectionDescriptionSizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </p>
  ),
)

SectionDescription.displayName = 'SectionDescription'

export { Section, SectionHeader, SectionTitle, SectionDescription }

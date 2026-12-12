/**
 * UTS Design Tokens
 * Centralised design decisions for colours, spacing, typography, motion and elevation.
 * All components should reference these tokens rather than hard-coding values.
 */

export const colours = {
  // Brand colours (from approved palette)
  navy: '#001040',
  corporateBlue: '#003060',
  cyan: '#20E0F0',
  electric: '#0060B0',
  cyanBlue: '#00C0E0',
  white: '#FFFFFF',
  lightBlue: '#C0E0F0',

  // Semantic colour mappings
  primary: {
    DEFAULT: '#001040',
    foreground: '#FFFFFF',
    hover: '#001a5a',
    active: '#000d33',
  },
  secondary: {
    DEFAULT: '#003060',
    foreground: '#FFFFFF',
    hover: '#004080',
    active: '#002040',
  },
  accent: {
    DEFAULT: '#20E0F0',
    foreground: '#001040',
    hover: '#00d0e0',
    active: '#00a0b0',
  },
  accentAlt: {
    DEFAULT: '#00C0E0',
    foreground: '#001040',
    hover: '#00a8c8',
    active: '#0088a8',
  },

  // Neutral scale (navy-based neutrals)
  neutral: {
    50: '#F0F4F8',
    100: '#E1E8EE',
    200: '#C3D1DB',
    300: '#A5BBC8',
    400: '#87A5B5',
    500: '#698FA2',
    600: '#567E91',
    700: '#436D80',
    800: '#3A5C6E',
    900: '#314B5C',
    950: '#1A2A3A',
  },

  // Surface colours
  surface: {
    DEFAULT: '#FFFFFF',
    elevated: '#FFFFFF',
    sunken: '#F0F4F8',
    overlay: 'rgba(0, 16, 64, 0.6)',
  },

  // Text colours
  text: {
    primary: '#001040',
    secondary: '#3A5C6E',
    tertiary: '#567E91',
    inverse: '#FFFFFF',
    muted: '#87A5B5',
    link: '#0060B0',
    linkHover: '#004080',
  },

  // Border colours
  border: {
    DEFAULT: '#C3D1DB',
    subtle: '#E1E8EE',
    strong: '#A5BBC8',
    focus: '#0060B0',
  },

  // Status colours
  success: {
    DEFAULT: '#008060',
    foreground: '#FFFFFF',
    subtle: '#E0F5F0',
  },
  warning: {
    DEFAULT: '#D4A000',
    foreground: '#001040',
    subtle: '#FFF8E0',
  },
  error: {
    DEFAULT: '#C03030',
    foreground: '#FFFFFF',
    subtle: '#FDE0E0',
  },
  info: {
    DEFAULT: '#0060B0',
    foreground: '#FFFFFF',
    subtle: '#E0F0FF',
  },

  // Product status colours
  productStatus: {
    concept: { bg: '#E1E8EE', text: '#436D80', border: '#C3D1DB' },
    'in-development': { bg: '#E0F0FF', text: '#004080', border: '#0060B0' },
    pilot: { bg: '#FFF8E0', text: '#A07000', border: '#D4A000' },
    'release-candidate': { bg: '#E0F5F0', text: '#006050', border: '#008060' },
    available: { bg: '#E0F5F0', text: '#006050', border: '#008060' },
    'enterprise-deployment': { bg: '#E8E0FF', text: '#503080', border: '#8060A0' },
    maintenance: { bg: '#F5F0E0', text: '#806030', border: '#A08050' },
  },

  // Editorial status colours
  editorialStatus: {
    draft: { bg: '#E1E8EE', text: '#436D80', border: '#C3D1DB' },
    'in-review': { bg: '#E0F0FF', text: '#004080', border: '#0060B0' },
    published: { bg: '#E0F5F0', text: '#006050', border: '#008060' },
    archived: { bg: '#F0F4F8', text: '#698FA2', border: '#C3D1DB' },
  },
} as const

export const spacing = {
  // Base unit: 4px
  0: '0',
  1: '0.25rem', // 4px
  2: '0.5rem', // 8px
  3: '0.75rem', // 12px
  4: '1rem', // 16px
  5: '1.25rem', // 20px
  6: '1.5rem', // 24px
  8: '2rem', // 32px
  10: '2.5rem', // 40px
  12: '3rem', // 48px
  16: '4rem', // 64px
  20: '5rem', // 80px
  24: '6rem', // 96px
  32: '8rem', // 128px
} as const

export const typography = {
  fontFamilies: {
    sans: 'var(--font-sans)',
    display: 'var(--font-sans)',
    mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  },

  fontSizes: {
    xs: ['0.75rem', { lineHeight: '1.5', letterSpacing: '0.02em' }], // 12px
    sm: ['0.875rem', { lineHeight: '1.5', letterSpacing: '0.01em' }], // 14px
    base: ['1rem', { lineHeight: '1.6', letterSpacing: '0' }], // 16px
    lg: ['1.125rem', { lineHeight: '1.6', letterSpacing: '0' }], // 18px
    xl: ['1.25rem', { lineHeight: '1.5', letterSpacing: '0' }], // 20px
    '2xl': ['1.5rem', { lineHeight: '1.4', letterSpacing: '-0.01em' }], // 24px
    '3xl': ['1.875rem', { lineHeight: '1.3', letterSpacing: '-0.02em' }], // 30px
    '4xl': ['2.25rem', { lineHeight: '1.2', letterSpacing: '-0.02em' }], // 36px
    '5xl': ['3rem', { lineHeight: '1.1', letterSpacing: '-0.03em' }], // 48px
    '6xl': ['3.75rem', { lineHeight: '1.1', letterSpacing: '-0.03em' }], // 60px
    '7xl': ['4.5rem', { lineHeight: '1', letterSpacing: '-0.04em' }], // 72px
  },

  fontWeights: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  lineHeights: {
    tight: '1.1',
    snug: '1.3',
    normal: '1.5',
    relaxed: '1.6',
    loose: '1.8',
  },

  letterSpacings: {
    tighter: '-0.04em',
    tight: '-0.02em',
    normal: '0',
    wide: '0.01em',
    wider: '0.02em',
    widest: '0.04em',
  },
} as const

export const borderRadius = {
  none: '0',
  sm: '0.25rem', // 4px
  DEFAULT: '0.5rem', // 8px
  md: '0.75rem', // 12px
  lg: '1rem', // 16px
  xl: '1.5rem', // 24px
  '2xl': '2rem', // 32px
  full: '9999px',
} as const

export const shadows = {
  none: 'none',
  xs: '0 1px 2px 0 rgba(0, 16, 64, 0.05)',
  sm: '0 1px 3px 0 rgba(0, 16, 64, 0.1), 0 1px 2px -1px rgba(0, 16, 64, 0.1)',
  DEFAULT: '0 4px 6px -1px rgba(0, 16, 64, 0.1), 0 2px 4px -2px rgba(0, 16, 64, 0.1)',
  md: '0 10px 15px -3px rgba(0, 16, 64, 0.1), 0 4px 6px -4px rgba(0, 16, 64, 0.1)',
  lg: '0 20px 25px -5px rgba(0, 16, 64, 0.1), 0 8px 10px -6px rgba(0, 16, 64, 0.1)',
  xl: '0 25px 50px -12px rgba(0, 16, 64, 0.15)',
  '2xl': '0 35px 60px -15px rgba(0, 16, 64, 0.2)',
  inner: 'inset 0 2px 4px 0 rgba(0, 16, 64, 0.05)',
  focus: '0 0 0 3px rgba(0, 96, 176, 0.4)',
} as const

export const transitions = {
  fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
  DEFAULT: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
  slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
  slower: '500ms cubic-bezier(0.4, 0, 0.2, 1)',
} as const

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const

export const container = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1400px',
  full: '100%',
} as const

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
  toast: 1600,
} as const

// Type exports for consumers
export type ColourScale = typeof colours
export type SpacingScale = typeof spacing
export type TypographyScale = typeof typography
export type BorderRadiusScale = typeof borderRadius
export type ShadowScale = typeof shadows
export type TransitionScale = typeof transitions
export type BreakpointScale = typeof breakpoints
export type ContainerScale = typeof container
export type ZIndexScale = typeof zIndex

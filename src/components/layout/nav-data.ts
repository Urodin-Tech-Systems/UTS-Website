export interface NavChild {
  label: string
  href: string
}
export interface NavItem {
  label: string
  href: string
  children?: NavChild[]
}

export const SERVICE_LINKS: NavChild[] = [
  { label: 'Business Management Systems', href: '/services/business-management-systems' },
  { label: 'Software Development', href: '/services/software-development' },
  { label: 'Web Development', href: '/services/web-development' },
  { label: 'IT Infrastructure', href: '/services/it-infrastructure' },
  { label: 'Systems Integration', href: '/services/systems-integration' },
  { label: 'Technology Advisory', href: '/services/technology-advisory' },
]

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services', children: SERVICE_LINKS },
  {
    label: 'Products',
    href: '/products',
    children: [
      { label: 'OpsPilot', href: '/products/opspilot' },
      { label: 'MOVA', href: '/products/mova' },
    ],
  },
  { label: 'Projects', href: '/projects' },
  { label: 'About', href: '/about' },
  { label: 'Insights', href: '/insights' },
  { label: 'Contact', href: '/contact' },
]

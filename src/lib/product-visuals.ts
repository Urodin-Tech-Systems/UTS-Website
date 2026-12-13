/**
 * Genuine product screenshots, copied from each product repository's own
 * evidence (see docs/product-content-assets.md for source paths).
 * Screenshots are versioned static assets; product copy remains
 * CMS-managed. All show development builds with demonstration data.
 */
export interface ProductVisual {
  src: string
  alt: string
  caption: string
}

export const PRODUCT_VISUALS: Record<string, ProductVisual[]> = {
  opspilot: [
    {
      src: '/images/products/opspilot-inventory-assets.png',
      alt: 'OpsPilot inventory interface listing IT assets in a development build',
      caption: 'OpsPilot Inventory Core — assets view (development build, demonstration data).',
    },
    {
      src: '/images/products/opspilot-inventory-sites.png',
      alt: 'OpsPilot inventory interface listing organisation sites in a development build',
      caption: 'OpsPilot Inventory Core — sites view (development build, demonstration data).',
    },
  ],
  mova: [
    {
      src: '/images/products/mova-dashboard.png',
      alt: 'MOVA application shell dashboard in a development build',
      caption: 'MOVA application shell (development build, demonstration data).',
    },
    {
      src: '/images/products/mova-organization-profile.png',
      alt: 'MOVA organisation profile configuration screen in a development build',
      caption: 'MOVA organisation profile management (development build, demonstration data).',
    },
  ],
}

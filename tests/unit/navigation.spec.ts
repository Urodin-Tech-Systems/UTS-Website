import { describe, expect, it } from 'vitest'

import {
  buildNavTree,
  isSafeNavUrl,
  resolveNavHref,
  validateNavDestination,
  type NavInvalidReason,
} from '../../src/lib/navigation'

describe('validateNavDestination', () => {
  it('requires a page for internal links and rejects a stray URL', () => {
    expect(validateNavDestination({ linkType: 'page', page: 3 })).toBeNull()
    expect(validateNavDestination({ linkType: 'page', page: { id: 3, slug: 'about' } })).toBeNull()
    expect(validateNavDestination({ linkType: 'page' })).toMatch(/page/i)
    expect(validateNavDestination({ linkType: 'page', page: 3, url: '/x' })).toMatch(/remove/i)
  })

  it('accepts site-relative and https external URLs, rejects unsafe schemes', () => {
    expect(validateNavDestination({ linkType: 'external', url: '/contact' })).toBeNull()
    expect(
      validateNavDestination({ linkType: 'external', url: 'https://example.test/x' }),
    ).toBeNull()
    expect(validateNavDestination({ linkType: 'external', url: 'javascript:alert(1)' })).toMatch(
      /http/,
    )
    expect(validateNavDestination({ linkType: 'external', url: '//evil.test' })).not.toBeNull()
    expect(
      validateNavDestination({ linkType: 'external', url: 'data:text/html;base64,x' }),
    ).not.toBeNull()
    expect(validateNavDestination({ linkType: 'external', url: '/\\evil' })).not.toBeNull()
  })

  it('anchors must be #fragments', () => {
    expect(validateNavDestination({ linkType: 'anchor', url: '#products' })).toBeNull()
    expect(validateNavDestination({ linkType: 'anchor', url: '/products' })).not.toBeNull()
    expect(validateNavDestination({ linkType: 'anchor', url: '#' })).not.toBeNull()
  })
})

describe('isSafeNavUrl', () => {
  it('rejects whitespace and empty values', () => {
    expect(isSafeNavUrl('', 'external')).toBe(false)
    expect(isSafeNavUrl('/a b', 'external')).toBe(false)
    expect(isSafeNavUrl('https://example.test', 'external')).toBe(true)
  })
})

describe('resolveNavHref + buildNavTree', () => {
  it('maps the home page slug to / and other pages to /slug', () => {
    expect(resolveNavHref({ id: 1, linkType: 'page', page: { id: 9, slug: 'home' } })).toBe('/')
    expect(resolveNavHref({ id: 2, linkType: 'page', page: { id: 9, slug: 'about' } })).toBe(
      '/about',
    )
    expect(resolveNavHref({ id: 3, linkType: 'page', page: 9 })).toBeNull()
  })

  it('builds an ordered two-level tree and drops unsafe destinations', () => {
    const tree = buildNavTree([
      { id: 2, label: 'Services', linkType: 'page', page: { id: 5, slug: 'services' }, order: 1 },
      { id: 1, label: 'Home', linkType: 'page', page: { id: 4, slug: 'home' }, order: 0 },
      {
        id: 3,
        label: 'Software',
        linkType: 'external',
        url: '/services/software-development',
        parent: 2,
        order: 1,
      },
      {
        id: 4,
        label: 'Advisory',
        linkType: 'external',
        url: '/services/technology-advisory',
        parent: 2,
        order: 0,
      },
      { id: 5, label: 'Unsafe', linkType: 'external', url: 'javascript:alert(1)', order: 2 },
    ])
    expect(tree).toEqual([
      { label: 'Home', href: '/' },
      {
        label: 'Services',
        href: '/services',
        children: [
          { label: 'Advisory', href: '/services/technology-advisory' },
          { label: 'Software', href: '/services/software-development' },
        ],
      },
    ])
  })

  it('promotes published orphans whose parent is missing', () => {
    const tree = buildNavTree([
      { id: 7, label: 'Orphan', linkType: 'external', url: '/orphan', parent: 99, order: 0 },
    ])
    expect(tree).toEqual([{ label: 'Orphan', href: '/orphan' }])
  })

  it('reports excluded unsafe/missing-label documents via onInvalid without changing valid output', () => {
    const seen: Array<{ reason: NavInvalidReason; id: number | string }> = []
    const tree = buildNavTree(
      [
        { id: 1, label: 'Home', linkType: 'page', page: { id: 4, slug: 'home' }, order: 0 },
        { id: 5, label: 'Unsafe', linkType: 'external', url: 'javascript:alert(1)', order: 1 },
        { id: 6, label: ' ', linkType: 'external', url: '/blank', order: 2 },
      ],
      { onInvalid: (reason, doc) => seen.push({ reason, id: doc.id }) },
    )
    expect(tree).toEqual([{ label: 'Home', href: '/' }])
    expect(seen).toEqual([
      { reason: 'unsafe-or-unresolvable-destination', id: 5 },
      { reason: 'missing-label', id: 6 },
    ])
  })

  it('reports unreachable overly-deep and cyclic documents instead of dropping them silently', () => {
    const seen: Array<{ reason: NavInvalidReason; id: number | string }> = []
    const onInvalid = (reason: NavInvalidReason, doc: { id: number | string }) =>
      seen.push({ reason, id: doc.id })
    const tree = buildNavTree(
      [
        { id: 1, label: 'Root', linkType: 'external', url: '/root', order: 0 },
        { id: 2, label: 'Child', linkType: 'external', url: '/child', parent: 1, order: 0 },
        // Grandchild: depth 2 exceeds the two-level public tree.
        { id: 3, label: 'Grandchild', linkType: 'external', url: '/deep', parent: 2, order: 0 },
      ],
      { onInvalid },
    )
    expect(tree).toEqual([
      { label: 'Root', href: '/root', children: [{ label: 'Child', href: '/child' }] },
    ])
    expect(seen).toEqual([{ reason: 'unreachable', id: 3 }])

    seen.length = 0
    const cyclic = buildNavTree(
      [
        { id: 8, label: 'A', linkType: 'external', url: '/a', parent: 9, order: 0 },
        { id: 9, label: 'B', linkType: 'external', url: '/b', parent: 8, order: 0 },
      ],
      { onInvalid },
    )
    expect(cyclic).toEqual([])
    expect(seen).toEqual([
      { reason: 'unreachable', id: 8 },
      { reason: 'unreachable', id: 9 },
    ])
  })
})

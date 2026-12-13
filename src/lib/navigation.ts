/**
 * Pure navigation helpers (BR-03): destination validation, href resolution
 * and published-tree building. No Payload or React imports so these rules
 * are unit-testable and shared by the collection hooks and the frontend.
 */

export interface NavChildLike {
  label: string
  href: string
}

export interface NavItemLike {
  label: string
  href: string
  children?: NavChildLike[]
}

export type NavLinkType = 'page' | 'external' | 'anchor'

export interface NavDestinationInput {
  linkType?: unknown
  page?: unknown
  url?: unknown
}

function relationId(value: unknown): string | number | undefined {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'number' || typeof id === 'string') return id
  }
  return undefined
}

function relationSlug(value: unknown): string | undefined {
  if (value && typeof value === 'object' && 'slug' in value) {
    const slug = (value as { slug?: unknown }).slug
    if (typeof slug === 'string' && slug.trim()) return slug.trim()
  }
  return undefined
}

/**
 * Safe destination check. Anchors must be `#fragment`; external targets
 * must be site-relative (`/path`, never protocol-relative `//host`) or
 * http(s) URLs. Everything else — `javascript:`, `data:`, backslash or
 * whitespace tricks — is unsafe.
 */
export function isSafeNavUrl(url: string, linkType: NavLinkType): boolean {
  const trimmed = url.trim()
  if (!trimmed || /[\s\\]/.test(trimmed)) return false
  if (linkType === 'anchor') {
    return trimmed.startsWith('#') && trimmed.length > 1
  }
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//')
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

/** Returns a validation error message, or null when the destination is valid. */
export function validateNavDestination(input: NavDestinationInput): string | null {
  const linkType = input.linkType
  if (linkType !== 'page' && linkType !== 'external' && linkType !== 'anchor') {
    return 'A valid link type is required.'
  }
  if (linkType === 'page') {
    if (relationId(input.page) === undefined && !relationSlug(input.page)) {
      return 'An internal page destination is required for this link type.'
    }
    if (typeof input.url === 'string' && input.url.trim()) {
      return 'Remove the URL when the destination is an internal page.'
    }
    return null
  }
  const url = typeof input.url === 'string' ? input.url.trim() : ''
  if (!url) return 'A destination URL is required for this link type.'
  if (!isSafeNavUrl(url, linkType)) {
    return linkType === 'anchor'
      ? 'Anchor destinations must be a #fragment.'
      : 'External destinations must be a site-relative path or an http(s) URL.'
  }
  return null
}

export interface NavDocLike {
  id: number | string
  label?: string | null
  linkType?: string | null
  page?: unknown
  url?: string | null
  parent?: unknown
  order?: number | null
}

/** Resolve a stored navigation document to a public href, or null when unsafe/unresolvable. */
export function resolveNavHref(doc: NavDocLike): string | null {
  if (doc.linkType === 'page') {
    const slug = relationSlug(doc.page)
    if (!slug) return null
    return slug === 'home' ? '/' : `/${slug.replace(/^\/+/, '')}`
  }
  if (doc.linkType === 'external' || doc.linkType === 'anchor') {
    const url = doc.url?.trim() ?? ''
    return isSafeNavUrl(url, doc.linkType) ? url : null
  }
  return null
}

/**
 * Why a stored navigation document was excluded from the public tree.
 * Reported via the optional `onInvalid` callback so server-side callers can
 * log data-integrity diagnostics without exposing them to visitors.
 */
export type NavInvalidReason =
  'unsafe-or-unresolvable-destination' | 'missing-label' | 'unreachable'

export interface BuildNavTreeOptions {
  /**
   * Optional diagnostic callback invoked once per excluded document.
   * Never throws into rendering: callers should keep it cheap and safe
   * (e.g. structured server logging of reason + document id only).
   */
  onInvalid?: (reason: NavInvalidReason, doc: NavDocLike) => void
}

/**
 * Build the two-level public tree: roots in `order`, children nested under
 * their parent in `order`. Documents with unsafe/unresolvable destinations
 * or no label are excluded (and reported via `onInvalid` when supplied);
 * published children whose parent is missing (e.g. draft or deleted
 * parent) are promoted to roots rather than silently hidden. Documents
 * that cannot be reached within two levels (deeper nesting, self-parenting
 * or parent cycles — all rejected at write time, so their presence means
 * stored data bypassed validation) are likewise excluded and reported.
 */
export function buildNavTree(docs: NavDocLike[], options: BuildNavTreeOptions = {}): NavItemLike[] {
  const { onInvalid } = options
  interface Entry extends NavItemLike {
    id: string
    parentId?: string
    order: number
    sortLabel: string
  }
  const entries: Entry[] = []
  for (const doc of docs) {
    const href = resolveNavHref(doc)
    const label = doc.label?.trim()
    if (!label) {
      onInvalid?.('missing-label', doc)
      continue
    }
    if (!href) {
      onInvalid?.('unsafe-or-unresolvable-destination', doc)
      continue
    }
    const parentId = relationId(doc.parent)
    entries.push({
      id: String(doc.id),
      parentId: parentId === undefined ? undefined : String(parentId),
      label,
      href,
      order: doc.order ?? 0,
      sortLabel: label,
    })
  }

  const rootIds = new Set(entries.map((e) => e.id))
  const roots = entries
    .filter((e) => !e.parentId || !rootIds.has(e.parentId))
    .sort((a, b) => a.order - b.order || a.sortLabel.localeCompare(b.sortLabel))
  const childrenOf = (parentId: string) =>
    entries
      .filter((e) => e.parentId === parentId)
      .sort((a, b) => a.order - b.order || a.sortLabel.localeCompare(b.sortLabel))
      .map((c) => ({ label: c.label, href: c.href }))

  const tree = roots.map((root) => {
    const children = childrenOf(root.id)
    return children.length
      ? { label: root.label, href: root.href, children }
      : { label: root.label, href: root.href }
  })

  if (onInvalid) {
    // Anything not rendered as a root or a root's direct child is
    // unreachable within the two-level public tree (depth > 1,
    // self-parenting or a parent cycle). Report it instead of dropping
    // it silently; valid data renders exactly as before.
    const rendered = new Set<string>()
    for (const root of roots) {
      rendered.add(root.id)
      for (const child of entries.filter((e) => e.parentId === root.id)) {
        rendered.add(child.id)
      }
    }
    const docById = new Map(docs.map((d) => [String(d.id), d]))
    for (const entry of entries) {
      if (!rendered.has(entry.id)) {
        const doc = docById.get(entry.id)
        if (doc) onInvalid('unreachable', doc)
      }
    }
  }

  return tree
}

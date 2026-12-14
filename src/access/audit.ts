import type { CollectionAfterChangeHook, CollectionBeforeDeleteHook, PayloadRequest } from 'payload'

import type { RoleUserLike } from './roles'

export interface AuditEntry {
  action: string
  entitySlug: string
  entityId?: number | string | null
  details?: string | null
}

/**
 * Audit rows (CMS-013) are written only from server hooks with
 * `overrideAccess: true`; the AuditLogs collection itself denies all
 * client creates/updates/deletes. A failed audit write is logged, never
 * allowed to break the underlying operation, and never silently dropped
 * without a log line.
 */
export async function recordAudit(req: PayloadRequest, entry: AuditEntry): Promise<void> {
  const actor = req.user as RoleUserLike | null | undefined
  try {
    await req.payload.create({
      collection: 'audit-logs',
      data: {
        action: entry.action,
        actor: actor?.id === null || actor?.id === undefined ? undefined : Number(actor.id),
        actorRole: typeof actor?.role === 'string' ? actor.role : undefined,
        entitySlug: entry.entitySlug,
        entityId: entry.entityId === null ? undefined : String(entry.entityId ?? ''),
        details: entry.details ?? undefined,
      },
      overrideAccess: true,
      req,
      depth: 0,
    })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: `audit write failed: ${entry.action}` })
  }
}

/** Material-change audit: creates, status transitions, role/suspension/owner-designation changes. */
export function auditAfterChange(entitySlug: string): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, operation, req }) => {
    if (operation === 'create') {
      await recordAudit(req, {
        action: 'create',
        entitySlug,
        entityId: doc?.id,
        details: summarize(doc),
      })
    } else if (operation === 'update') {
      const changes = diffSummary(previousDoc, doc)
      if (changes) {
        await recordAudit(req, {
          action: 'update',
          entitySlug,
          entityId: doc?.id,
          details: changes,
        })
      }
    }
    return doc
  }
}

export function auditBeforeDelete(entitySlug: string): CollectionBeforeDeleteHook {
  return async ({ id, req }) => {
    await recordAudit(req, { action: 'delete', entitySlug, entityId: id })
  }
}

export function summarize(doc: Record<string, unknown> | undefined): string | undefined {
  if (!doc) return undefined
  const parts: string[] = []
  if (typeof doc.status === 'string') parts.push(`status=${doc.status}`)
  if (typeof doc.role === 'string') parts.push(`role=${doc.role}`)
  if (doc.isActive === false) parts.push('suspended')
  // Owner designation is a material change: without this, a
  // designation-only update produces no diff summary and no audit row.
  if (doc.isOrganisationOwner === true) parts.push('organisation-owner')
  return parts.join('; ') || undefined
}

export function diffSummary(
  prev: Record<string, unknown> | undefined,
  next: Record<string, unknown> | undefined,
): string | undefined {
  if (!prev || !next) return summarize(next)
  const parts: string[] = []
  for (const key of ['status', 'role', 'isActive', 'isOrganisationOwner']) {
    if (prev[key] !== next[key])
      parts.push(`${key}: ${String(prev[key] ?? '—')} → ${String(next[key] ?? '—')}`)
  }
  return parts.join('; ') || undefined
}

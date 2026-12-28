import { and, count, desc, eq, inArray, or } from 'drizzle-orm'
import { defineEventHandler } from 'h3'
import { getDatabase } from '../../utils/database'
import { requireAdmin } from '../../utils/admin'
import { hasAdminScope } from '../../../shared/admin-scopes'
import { siteRetentionDaysRemaining } from '../../../shared/site-retention'
import { siteCreatorAccess, siteVisits, sites } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const db = getDatabase()
  const canManageAllSites = admin.role === 'super_admin' || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'sites'))

  function includeRetentionAccess<T extends {
    id: string
    ownerId: string
    retentionExpiresAt: Date | null
  }>(rows: T[], editableSiteIds = new Set<string>()) {
    return rows.map(({ ownerId, ...site }) => ({
      ...site,
      canEdit: canManageAllSites || ownerId === admin.id || editableSiteIds.has(site.id),
      canExtendRetention: canManageAllSites || ownerId === admin.id,
      retentionDaysRemaining: siteRetentionDaysRemaining(site.retentionExpiresAt)
    }))
  }

  if (canManageAllSites) {
    const rows = await db
      .select({
        id: sites.id,
        ownerId: sites.ownerId,
        code: sites.code,
        recipientName: sites.recipientName,
        displayName: sites.displayName,
        relationship: sites.relationship,
        language: sites.language,
        theme: sites.theme,
        status: sites.status,
        updatedAt: sites.updatedAt,
        retentionExpiresAt: sites.retentionExpiresAt,
        visitCount: count(siteVisits.id)
      })
      .from(sites)
      .leftJoin(siteVisits, eq(siteVisits.siteId, sites.id))
      .groupBy(sites.id)
      .orderBy(desc(sites.updatedAt))
    return includeRetentionAccess(rows)
  }

  const grants = await db
    .select({ siteId: siteCreatorAccess.siteId, canEdit: siteCreatorAccess.canEdit })
    .from(siteCreatorAccess)
    .where(and(
      eq(siteCreatorAccess.creatorId, admin.id),
      or(
        eq(siteCreatorAccess.canEdit, true),
        eq(siteCreatorAccess.canPublish, true),
        eq(siteCreatorAccess.canManageMedia, true)
      )
    ))
  const grantedSiteIds = grants.map(grant => grant.siteId)
  const editableSiteIds = new Set(grants.filter(grant => grant.canEdit).map(grant => grant.siteId))
  const scope = grantedSiteIds.length
    ? or(eq(sites.ownerId, admin.id), inArray(sites.id, grantedSiteIds))
    : eq(sites.ownerId, admin.id)

  const rows = await db
    .select({
      id: sites.id,
      ownerId: sites.ownerId,
      code: sites.code,
      recipientName: sites.recipientName,
      displayName: sites.displayName,
      relationship: sites.relationship,
      language: sites.language,
      theme: sites.theme,
      status: sites.status,
      updatedAt: sites.updatedAt,
      retentionExpiresAt: sites.retentionExpiresAt,
      visitCount: count(siteVisits.id)
    })
    .from(sites)
    .leftJoin(siteVisits, eq(siteVisits.siteId, sites.id))
    .where(scope)
    .groupBy(sites.id)
    .orderBy(desc(sites.updatedAt))
  return includeRetentionAccess(rows, editableSiteIds)
})

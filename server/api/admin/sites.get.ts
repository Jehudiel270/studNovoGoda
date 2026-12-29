import { and, count, desc, eq, inArray, or } from 'drizzle-orm'
import { defineEventHandler } from 'h3'
import { getDatabase } from '../../utils/database'
import { requireAdmin } from '../../utils/admin'
import { siteCreatorAccess, siteVisits, sites } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const db = getDatabase()

  if (admin.role === 'super_admin') {
    const rows = await db
      .select({
        id: sites.id,
        code: sites.code,
        recipientName: sites.recipientName,
        displayName: sites.displayName,
        relationship: sites.relationship,
        language: sites.language,
        theme: sites.theme,
        status: sites.status,
        updatedAt: sites.updatedAt,
        ownerId: sites.ownerId,
        visitCount: count(siteVisits.id)
      })
      .from(sites)
      .leftJoin(siteVisits, eq(siteVisits.siteId, sites.id))
      .groupBy(sites.id)
      .orderBy(desc(sites.updatedAt))
    return rows.map(row => ({ ...row, canEdit: true }))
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
  const editableGrantedSiteIds = new Set(grants.filter(grant => grant.canEdit).map(grant => grant.siteId))
  const scope = grantedSiteIds.length
    ? or(eq(sites.ownerId, admin.id), inArray(sites.id, grantedSiteIds))
    : eq(sites.ownerId, admin.id)

  const rows = await db
    .select({
      id: sites.id,
      code: sites.code,
      recipientName: sites.recipientName,
      displayName: sites.displayName,
      relationship: sites.relationship,
      language: sites.language,
      theme: sites.theme,
      status: sites.status,
      updatedAt: sites.updatedAt,
      ownerId: sites.ownerId,
      visitCount: count(siteVisits.id)
    })
    .from(sites)
    .leftJoin(siteVisits, eq(siteVisits.siteId, sites.id))
    .where(scope)
    .groupBy(sites.id)
    .orderBy(desc(sites.updatedAt))

  return rows.map(row => ({
    ...row,
    canEdit: row.ownerId === admin.id || editableGrantedSiteIds.has(row.id)
  }))
})

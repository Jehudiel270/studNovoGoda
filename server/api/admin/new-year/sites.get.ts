import { and, asc, eq, inArray, or } from 'drizzle-orm'
import { defineEventHandler } from 'h3'
import { siteCreatorAccess, sites } from '../../../database/schema'
import { hasAdminScope } from '../../../../shared/admin-scopes'
import { requireAdmin } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const db = getDatabase()

  if (admin.role === 'super_admin' || (admin.role === 'admin' && (
    hasAdminScope(admin.adminScopes, 'sites') || hasAdminScope(admin.adminScopes, 'new-year')
  ))) {
    return db
      .select({ id: sites.id, recipientName: sites.recipientName, displayName: sites.displayName, code: sites.code })
      .from(sites)
      .orderBy(asc(sites.displayName))
  }

  const grants = await db
    .select({ siteId: siteCreatorAccess.siteId })
    .from(siteCreatorAccess)
    .where(and(eq(siteCreatorAccess.creatorId, admin.id), eq(siteCreatorAccess.canEdit, true)))
  const siteIds = grants.map(grant => grant.siteId)
  const access = siteIds.length
    ? or(eq(sites.ownerId, admin.id), inArray(sites.id, siteIds))
    : eq(sites.ownerId, admin.id)

  return db
    .select({ id: sites.id, recipientName: sites.recipientName, displayName: sites.displayName, code: sites.code })
    .from(sites)
    .where(access)
    .orderBy(asc(sites.displayName))
})

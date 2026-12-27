import { and, desc, eq, inArray, or } from 'drizzle-orm'
import { createError, defineEventHandler } from 'h3'
import { siteCreatorAccess, siteReplies, sites } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { hasAdminScope } from '../../../shared/admin-scopes'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role === 'admin' && !hasAdminScope(admin.adminScopes, 'replies') && !hasAdminScope(admin.adminScopes, 'sites')) {
    throw createError({ statusCode: 403, statusMessage: 'Votre compte ne possède pas le périmètre requis.' })
  }
  const db = getDatabase()

  let scope
  if (admin.role !== 'super_admin' && !(admin.role === 'admin' && (hasAdminScope(admin.adminScopes, 'replies') || hasAdminScope(admin.adminScopes, 'sites')))) {
    const editableSites = await db
      .select({ siteId: siteCreatorAccess.siteId })
      .from(siteCreatorAccess)
      .where(and(
        eq(siteCreatorAccess.creatorId, admin.id),
        eq(siteCreatorAccess.canEdit, true)
      ))
    const siteIds = editableSites.map(item => item.siteId)
    scope = siteIds.length
      ? or(eq(sites.ownerId, admin.id), inArray(sites.id, siteIds))
      : eq(sites.ownerId, admin.id)
  }

  return db
    .select({
      id: siteReplies.id,
      siteId: sites.id,
      siteCode: sites.code,
      siteName: sites.displayName,
      senderName: siteReplies.senderName,
      message: siteReplies.message,
      status: siteReplies.status,
      createdAt: siteReplies.createdAt,
      moderatedAt: siteReplies.moderatedAt
    })
    .from(siteReplies)
    .innerJoin(sites, eq(sites.id, siteReplies.siteId))
    .where(scope)
    .orderBy(desc(siteReplies.createdAt))
    .limit(200)
})

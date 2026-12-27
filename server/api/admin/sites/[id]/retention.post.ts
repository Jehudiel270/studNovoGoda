import { and, eq, gt } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { hasAdminScope } from '../../../../../shared/admin-scopes'
import { extendSiteRetentionExpiry, isSiteRetentionExpired } from '../../../../../shared/site-retention'
import { sites } from '../../../../database/schema'
import { requireAdmin } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const id = getRouterParam(event, 'id') ?? ''
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  }

  const db = getDatabase()
  const [site] = await db
    .select({ id: sites.id, ownerId: sites.ownerId, retentionExpiresAt: sites.retentionExpiresAt })
    .from(sites)
    .where(eq(sites.id, id))
    .limit(1)
  if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })

  const canManageAllSites = admin.role === 'super_admin' || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'sites'))
  if (!canManageAllSites && site.ownerId !== admin.id) {
    throw createError({ statusCode: 403, statusMessage: 'Seul le propriétaire ou un administrateur des sites peut prolonger ce site.' })
  }
  if (!site.retentionExpiresAt) {
    throw createError({ statusCode: 409, statusMessage: 'Ce site est déjà conservé sans échéance.' })
  }
  if (isSiteRetentionExpired(site.retentionExpiresAt)) {
    throw createError({ statusCode: 409, statusMessage: 'Ce site a déjà expiré et ne peut plus être prolongé.' })
  }

  const now = new Date()
  const [updated] = await db
    .update(sites)
    .set({ retentionExpiresAt: extendSiteRetentionExpiry(site.retentionExpiresAt), updatedAt: now })
    .where(and(eq(sites.id, site.id), gt(sites.retentionExpiresAt, now)))
    .returning({ retentionExpiresAt: sites.retentionExpiresAt })
  if (!updated) {
    throw createError({ statusCode: 409, statusMessage: 'Le site a expiré avant la prolongation. Actualisez le tableau de bord.' })
  }

  return { retentionExpiresAt: updated.retentionExpiresAt, retentionDaysRemaining: 30 }
})

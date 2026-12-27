import { desc, eq } from 'drizzle-orm'
import { createError, defineEventHandler } from 'h3'
import { siteMedia, sites } from '../../database/schema'
import { hasAdminScope } from '../../../shared/admin-scopes'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && (admin.role !== 'admin' || !hasAdminScope(admin.adminScopes, 'media'))) {
    throw createError({ statusCode: 403, statusMessage: 'Le périmètre Médiathèque est requis.' })
  }

  return getDatabase()
    .select({
      id: siteMedia.id,
      siteId: siteMedia.siteId,
      siteName: sites.displayName,
      recipientName: sites.recipientName,
      kind: siteMedia.kind,
      secureUrl: siteMedia.secureUrl,
      format: siteMedia.format,
      bytes: siteMedia.bytes,
      width: siteMedia.width,
      height: siteMedia.height,
      altText: siteMedia.altText,
      createdAt: siteMedia.createdAt
    })
    .from(siteMedia)
    .innerJoin(sites, eq(sites.id, siteMedia.siteId))
    .orderBy(desc(siteMedia.createdAt))
    .limit(500)
})

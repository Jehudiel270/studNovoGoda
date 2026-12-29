import { and, eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { hasAdminScope } from '../../../../shared/admin-scopes'
import { siteMedia, siteMusic, sites } from '../../../database/schema'
import { requireAdmin } from '../../../utils/admin'
import { getCloudinary } from '../../../utils/cloudinary'
import { getDatabase } from '../../../utils/database'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const admin = await requireAdmin(event)
  const db = getDatabase()
  const [site] = await db.select().from(sites).where(eq(sites.id, id.data)).limit(1)
  if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  const canDelete = admin.role === 'super_admin'
    || site.ownerId === admin.id
    || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'sites'))
  if (!canDelete) throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas supprimer ce site.' })

  const media = await db
    .select({ id: siteMedia.id, publicId: siteMedia.publicId, resourceType: siteMedia.resourceType })
    .from(siteMedia)
    .where(eq(siteMedia.siteId, site.id))
  const client = media.length ? getCloudinary().client : null
  for (const asset of media) {
    let result: { result?: string }
    try {
      result = await client!.uploader.destroy(asset.publicId, { resource_type: asset.resourceType })
    } catch (error) {
      console.error('Impossible de supprimer un média Cloudinary du site.', error)
      throw createError({ statusCode: 502, statusMessage: 'Cloudinary n’a pas pu supprimer les médias du site.' })
    }
    if (result.result !== 'ok' && result.result !== 'not found') {
      throw createError({ statusCode: 502, statusMessage: 'Cloudinary n’a pas confirmé la suppression des médias du site.' })
    }
  }

  await db.transaction(async (transaction) => {
    await transaction.delete(siteMusic).where(eq(siteMusic.siteId, site.id))
    await transaction.delete(siteMedia).where(eq(siteMedia.siteId, site.id))
    await transaction.delete(sites).where(and(eq(sites.id, site.id), eq(sites.ownerId, site.ownerId)))
  })
  return { deleted: true }
})

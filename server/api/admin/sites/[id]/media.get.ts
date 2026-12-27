import { asc, eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { siteMedia } from '../../../../database/schema'
import { requireSitePermission } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })

  const { site } = await requireSitePermission(event, id.data, 'canManageMedia')
  return getDatabase()
    .select({
      id: siteMedia.id,
      kind: siteMedia.kind,
      publicId: siteMedia.publicId,
      secureUrl: siteMedia.secureUrl,
      format: siteMedia.format,
      bytes: siteMedia.bytes,
      width: siteMedia.width,
      height: siteMedia.height,
      durationSeconds: siteMedia.durationSeconds,
      altText: siteMedia.altText,
      createdAt: siteMedia.createdAt
    })
    .from(siteMedia)
    .where(eq(siteMedia.siteId, site.id))
    .orderBy(asc(siteMedia.createdAt))
})

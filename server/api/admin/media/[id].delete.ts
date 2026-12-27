import { and, eq, sql } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { siteMedia, siteMusic, siteSections } from '../../../database/schema'
import { requireSitePermission } from '../../../utils/admin'
import { getCloudinary } from '../../../utils/cloudinary'
import { getDatabase } from '../../../utils/database'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de média invalide.' })

  const db = getDatabase()
  const [media] = await db
    .select()
    .from(siteMedia)
    .where(eq(siteMedia.id, id.data))
    .limit(1)
  if (!media) throw createError({ statusCode: 404, statusMessage: 'Ce média n’existe pas.' })

  await requireSitePermission(event, media.siteId, 'canManageMedia')
  if (media.kind === 'audio') {
    const [music] = await db
      .select({ siteId: siteMusic.siteId })
      .from(siteMusic)
      .where(eq(siteMusic.mediaId, media.id))
      .limit(1)
    if (music) throw createError({ statusCode: 409, statusMessage: 'Retirez d’abord cette piste des réglages de musique du site.' })
  }

  const [reference] = await db
    .select({ id: siteSections.id })
    .from(siteSections)
    .where(and(
      eq(siteSections.siteId, media.siteId),
      sql`(
        ${siteSections.content}::text ILIKE ${`%${media.secureUrl}%`}
        OR (
          ${siteSections.kind} = 'gallery'
          AND ${siteSections.content}->'galleryItems' @> ${JSON.stringify([{ mediaId: media.id }])}::jsonb
        )
        OR (
          ${siteSections.kind} = 'voyage'
          AND ${siteSections.content}->'travelStops' @> ${JSON.stringify([{ mediaId: media.id }])}::jsonb
        )
      )`
    ))
    .limit(1)
  if (reference) {
    throw createError({ statusCode: 409, statusMessage: 'Cette image est encore utilisée dans un chapitre ou une galerie. Retirez-la de son emplacement avant de la supprimer.' })
  }

  const { client } = getCloudinary()
  let result: { result?: string }
  try {
    result = await client.uploader.destroy(media.publicId, { resource_type: media.resourceType })
  } catch (error) {
    console.error('Impossible de supprimer le média dans Cloudinary.', error)
    throw createError({ statusCode: 502, statusMessage: 'Cloudinary n’a pas pu supprimer ce média.' })
  }
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw createError({ statusCode: 502, statusMessage: 'Cloudinary n’a pas confirmé la suppression du média.' })
  }

  await db.delete(siteMedia).where(eq(siteMedia.id, media.id))
  return { deleted: true }
})

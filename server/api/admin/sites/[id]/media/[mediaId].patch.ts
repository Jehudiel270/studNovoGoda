import { and, eq, inArray } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { siteMedia, sites } from '../../../../../database/schema'
import { requireSitePermission } from '../../../../../utils/admin'
import { getDatabase } from '../../../../../utils/database'

const altTextSchema = z.object({
  altText: z.string().trim().max(300).optional()
    .transform(value => value || null)
})

export default defineEventHandler(async (event) => {
  const siteId = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  const mediaId = z.string().uuid().safeParse(getRouterParam(event, 'mediaId'))
  if (!siteId.success || !mediaId.success) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiant de site ou de média invalide.' })
  }

  const { site } = await requireSitePermission(event, siteId.data, 'canManageMedia')
  const input = altTextSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Le texte alternatif ne peut pas dépasser 300 caractères.' })

  const db = getDatabase()
  const [updated] = await db
    .update(siteMedia)
    .set({ altText: input.data.altText })
    .where(and(
      eq(siteMedia.id, mediaId.data),
      eq(siteMedia.siteId, site.id),
      inArray(siteMedia.kind, ['image', 'video'])
    ))
    .returning({ id: siteMedia.id })

  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Ce média n’est pas disponible dans la médiathèque du site.' })
  await db.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, site.id))
  return { saved: true }
})

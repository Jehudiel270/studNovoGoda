import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { siteMedia, siteMusic, sites } from '../../../../../database/schema'
import { requireSitePermission } from '../../../../../utils/admin'
import { getDatabase } from '../../../../../utils/database'

const selectionSchema = z.object({
  mediaId: z.string().uuid(),
  volume: z.number().min(0).max(1),
  startOnOpen: z.boolean()
})

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { site } = await requireSitePermission(event, id.data, 'canManageMedia')
  const input = selectionSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'La piste ou ses réglages sont invalides.' })

  const db = getDatabase()
  const [audio] = await db
    .select({ id: siteMedia.id, siteId: siteMedia.siteId, kind: siteMedia.kind })
    .from(siteMedia)
    .where(eq(siteMedia.id, input.data.mediaId))
    .limit(1)
  if (!audio || audio.siteId !== site.id || audio.kind !== 'audio') {
    throw createError({ statusCode: 404, statusMessage: 'Cette piste n’est pas disponible dans la médiathèque.' })
  }

  await db.transaction(async (transaction) => {
    await transaction
      .insert(siteMusic)
      .values({
        siteId: site.id,
        mediaId: audio.id,
        volume: String(input.data.volume),
        startOnOpen: input.data.startOnOpen,
        enabled: true
      })
      .onConflictDoUpdate({
        target: siteMusic.siteId,
        set: {
          mediaId: audio.id,
          volume: String(input.data.volume),
          startOnOpen: input.data.startOnOpen,
          enabled: true,
          updatedAt: new Date()
        }
      })
    await transaction.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, site.id))
  })

  return { saved: true }
})

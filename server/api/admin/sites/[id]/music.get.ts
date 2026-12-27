import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { siteMedia, siteMusic } from '../../../../database/schema'
import { requireSitePermission } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { site } = await requireSitePermission(event, id.data, 'canManageMedia')

  const [music] = await getDatabase()
    .select({
      mediaId: siteMusic.mediaId,
      enabled: siteMusic.enabled,
      volume: siteMusic.volume,
      startOnOpen: siteMusic.startOnOpen,
      media: {
        id: siteMedia.id,
        secureUrl: siteMedia.secureUrl,
        format: siteMedia.format,
        bytes: siteMedia.bytes,
        durationSeconds: siteMedia.durationSeconds
      }
    })
    .from(siteMusic)
    .innerJoin(siteMedia, eq(siteMedia.id, siteMusic.mediaId))
    .where(eq(siteMusic.siteId, site.id))
    .limit(1)

  return music
    ? { ...music, volume: Number(music.volume), media: { ...music.media, durationSeconds: music.media.durationSeconds === null ? null : Number(music.media.durationSeconds) } }
    : null
})

import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { siteMusic, sites } from '../../../../database/schema'
import { requireSitePermission } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'

const settingsSchema = z.object({
  enabled: z.boolean(),
  volume: z.number().min(0).max(1),
  startOnOpen: z.boolean()
})

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { site } = await requireSitePermission(event, id.data, 'canManageMedia')
  const input = settingsSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Les réglages audio sont invalides.' })

  const db = getDatabase()
  const [updated] = await db
    .update(siteMusic)
    .set({ ...input.data, volume: String(input.data.volume), updatedAt: new Date() })
    .where(eq(siteMusic.siteId, site.id))
    .returning({ siteId: siteMusic.siteId })

  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Aucune piste n’est associée à ce site.' })
  await db.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, site.id))
  return { saved: true }
})

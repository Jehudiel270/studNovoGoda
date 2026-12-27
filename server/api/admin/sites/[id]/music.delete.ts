import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { siteMusic, sites } from '../../../../database/schema'
import { requireSitePermission } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { site } = await requireSitePermission(event, id.data, 'canManageMedia')
  const db = getDatabase()
  const [removed] = await db.delete(siteMusic).where(eq(siteMusic.siteId, site.id)).returning({ siteId: siteMusic.siteId })
  if (!removed) throw createError({ statusCode: 404, statusMessage: 'Aucune piste n’est associée à ce site.' })
  await db.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, site.id))
  return { unlinked: true }
})

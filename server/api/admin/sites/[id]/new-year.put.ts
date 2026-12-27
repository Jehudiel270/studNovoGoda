import { normalizeNewYear } from '../../../../../shared/new-year'
import { eq } from 'drizzle-orm'
import { sites } from '../../../../database/schema'
import { getDatabase } from '../../../../utils/database'
import { requireSitePermission } from '../../../../utils/admin'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().parse(getRouterParam(event, 'id'))
  const { site } = await requireSitePermission(event, id, 'canManageNewYear')
  const newYear = normalizeNewYear(await readBody(event))
  await getDatabase().update(sites).set({ newYear, updatedAt: new Date() }).where(eq(sites.id, site.id))
  return newYear
})

import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { newYearNotes as n } from '../../../../database/schema'
import { requireSitePermission } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'

export default defineEventHandler(async (event) => {
  const { site } = await requireSitePermission(event, z.string().uuid().parse(getRouterParam(event, 'id')), 'canManageNewYear')
  const db = getDatabase()
  return db.select({ id: n.id, author: n.author, message: n.message, approved: n.approved }).from(n).where(eq(n.siteId, site.id)).orderBy(desc(n.createdAt)).limit(200)
})

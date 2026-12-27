import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { newYearNotes as n } from '../../../../database/schema'
import { requireSitePermission } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'

export default defineEventHandler(async (event) => {
  const { site } = await requireSitePermission(event, z.string().uuid().parse(getRouterParam(event, 'id')), 'canManageNewYear')
  const db = getDatabase()
  const { entry, action } = await readValidatedBody(event, z.object({ entry: z.string().uuid(), action: z.enum(['approve', 'delete']) }).parse)
  const own = and(eq(n.id, entry), eq(n.siteId, site.id))
  if (action === 'approve') await db.update(n).set({ approved: true }).where(own)
  else await db.delete(n).where(own)
  return db.select({ id: n.id, author: n.author, message: n.message, approved: n.approved }).from(n).where(eq(n.siteId, site.id)).orderBy(desc(n.createdAt)).limit(200)
})

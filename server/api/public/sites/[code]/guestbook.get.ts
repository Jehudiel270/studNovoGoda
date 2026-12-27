import { and, desc, eq } from 'drizzle-orm'
import { newYearNotes as n } from '../../../../database/schema'
import { getDatabase } from '../../../../utils/database'
import { requireGuestbookSite } from '../../../../utils/public-site'

export default defineEventHandler(async (event) => {
  const site = await requireGuestbookSite(event)
  return getDatabase().select({ id: n.id, author: n.author, message: n.message }).from(n).where(and(eq(n.siteId, site.id), eq(n.approved, true))).orderBy(desc(n.createdAt)).limit(50)
})

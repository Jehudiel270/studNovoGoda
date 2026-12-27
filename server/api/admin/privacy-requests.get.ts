import { desc } from 'drizzle-orm'
import { createError, defineEventHandler } from 'h3'
import { privacyRequests } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin') {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut consulter les demandes de confidentialité.' })
  }

  return getDatabase()
    .select()
    .from(privacyRequests)
    .orderBy(desc(privacyRequests.createdAt))
    .limit(200)
})

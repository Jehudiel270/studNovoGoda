import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { siteReplies } from '../../../database/schema'
import { requireAdmin, requireSitePermission } from '../../../utils/admin'
import { hasAdminScope } from '../../../../shared/admin-scopes'
import { getDatabase } from '../../../utils/database'

const moderationSchema = z.object({
  status: z.enum(['pending', 'approved', 'hidden'])
})

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de réponse invalide.' })

  const input = moderationSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Statut de modération invalide.' })

  const db = getDatabase()
  const [reply] = await db
    .select({ id: siteReplies.id, siteId: siteReplies.siteId })
    .from(siteReplies)
    .where(eq(siteReplies.id, id.data))
    .limit(1)
  if (!reply) throw createError({ statusCode: 404, statusMessage: 'Cette réponse n’existe pas.' })

  const admin = await requireAdmin(event)
  if (!(admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'replies'))) {
    await requireSitePermission(event, reply.siteId, 'canEdit')
  }
  const [updated] = await db
    .update(siteReplies)
    .set({
      status: input.data.status,
      moderatedAt: input.data.status === 'pending' ? null : new Date()
    })
    .where(eq(siteReplies.id, reply.id))
    .returning({ id: siteReplies.id, status: siteReplies.status, moderatedAt: siteReplies.moderatedAt })

  if (!updated) throw createError({ statusCode: 500, statusMessage: 'La modération de cette réponse a échoué.' })
  return updated
})

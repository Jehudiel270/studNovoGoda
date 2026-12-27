import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { privacyRequests } from '../../../database/schema'
import { requireAdmin } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'

const updateSchema = z.object({
  status: z.enum(['processing', 'completed'])
})

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin') {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut traiter les demandes de confidentialité.' })
  }

  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de demande invalide.' })
  const input = updateSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'État de demande invalide.' })

  const [updated] = await getDatabase()
    .update(privacyRequests)
    .set({
      status: input.data.status,
      resolvedAt: input.data.status === 'completed' ? new Date() : null
    })
    .where(eq(privacyRequests.id, id.data))
    .returning({ id: privacyRequests.id, status: privacyRequests.status, resolvedAt: privacyRequests.resolvedAt })

  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Cette demande n’existe plus.' })
  return updated
})

import { and, eq, gt, isNull } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { invitations } from '../../../database/schema'
import { requireAdmin } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { hasAdminScope } from '../../../../shared/admin-scopes'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && (admin.role !== 'admin' || !hasAdminScope(admin.adminScopes, 'accounts'))) {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut révoquer les invitations.' })
  }

  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant d’invitation invalide.' })

  const [revoked] = await getDatabase()
    .update(invitations)
    .set({ revokedAt: new Date() })
    .where(and(
      eq(invitations.id, id.data),
      isNull(invitations.usedAt),
      isNull(invitations.revokedAt),
      gt(invitations.expiresAt, new Date())
    ))
    .returning({ id: invitations.id, revokedAt: invitations.revokedAt })

  if (!revoked) {
    throw createError({ statusCode: 409, statusMessage: 'Cette invitation n’est plus en attente et ne peut pas être révoquée.' })
  }
  return revoked
})

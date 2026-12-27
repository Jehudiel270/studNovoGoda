import { and, eq, gt, isNull } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { invitations, sites } from '../../../database/schema'
import { requireAdmin } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { invitationPermissions, invitationRequestSchema } from '../../../../shared/invitation-permissions'
import { normalizeAdminScopes } from '../../../../shared/admin-scopes'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && !normalizeAdminScopes(admin.adminScopes).includes('accounts')) {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut modifier les invitations.' })
  }

  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant d’invitation invalide.' })

  const input = invitationRequestSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Vérifiez le nom, le site et les permissions à accorder.' })
  }

  const db = getDatabase()
  if (input.data.type === 'collaborator') {
    const [site] = await db.select({ id: sites.id }).from(sites).where(eq(sites.id, input.data.siteId)).limit(1)
    if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  }

  const [updated] = await db
    .update(invitations)
    .set({ inviteeName: input.data.inviteeName, permissions: invitationPermissions(input.data) })
    .where(and(
      eq(invitations.id, id.data),
      isNull(invitations.usedAt),
      isNull(invitations.revokedAt),
      gt(invitations.expiresAt, new Date())
    ))
    .returning({ id: invitations.id, inviteeName: invitations.inviteeName, expiresAt: invitations.expiresAt })

  if (!updated) {
    throw createError({ statusCode: 409, statusMessage: 'Cette invitation n’est plus en attente et ne peut pas être modifiée.' })
  }
  return updated
})

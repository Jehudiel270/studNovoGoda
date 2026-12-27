import { and, eq, gt, isNull } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { invitations, sites } from '../../../database/schema'
import { requireAdmin, requireSitePermission } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { invitationPermissions, invitationUpdateRequestSchema } from '../../../../shared/invitation-permissions'
import { canGrantAdminScopes, hasAdminScope } from '../../../../shared/admin-scopes'
import { hashAdminPassword } from '../../../utils/password.mjs'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && (admin.role !== 'admin' || !hasAdminScope(admin.adminScopes, 'accounts'))) {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut modifier les invitations.' })
  }

  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant d’invitation invalide.' })

  const input = invitationUpdateRequestSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Vérifiez le nom, le site et les permissions à accorder.' })
  }

  const db = getDatabase()
  if (input.data.type === 'collaborator') {
    const [site] = await db.select({ id: sites.id }).from(sites).where(eq(sites.id, input.data.siteId)).limit(1)
    if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
    await requireSitePermission(event, input.data.siteId, 'canEdit')
  }

  const permissions = invitationPermissions(input.data)
  if (input.data.type === 'admin' && admin.role !== 'super_admin') {
    if (!canGrantAdminScopes(admin.adminScopes, permissions.adminScopes)) {
      throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas accorder un périmètre que vous ne possédez pas.' })
    }
  }

  const changes = {
    inviteeName: input.data.inviteeName,
    ...(input.data.inviteeEmail ? { inviteeEmail: input.data.inviteeEmail } : {}),
    ...(input.data.temporaryPassword ? { temporaryPasswordHash: await hashAdminPassword(input.data.temporaryPassword) } : {}),
    permissions
  }

  const [updated] = await db
    .update(invitations)
    .set(changes)
    .where(and(
      eq(invitations.id, id.data),
      isNull(invitations.usedAt),
      isNull(invitations.revokedAt),
      gt(invitations.expiresAt, new Date())
    ))
    .returning({ id: invitations.id, inviteeName: invitations.inviteeName, inviteeEmail: invitations.inviteeEmail, expiresAt: invitations.expiresAt })

  if (!updated) {
    throw createError({ statusCode: 409, statusMessage: 'Cette invitation n’est plus en attente et ne peut pas être modifiée.' })
  }
  return updated
})

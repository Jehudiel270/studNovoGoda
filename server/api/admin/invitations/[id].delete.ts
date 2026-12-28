import { and, eq, gt, isNull } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { invitations } from '../../../database/schema'
import { requireAdmin, requireSitePermission } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { hasAdminScope } from '../../../../shared/admin-scopes'
import { isCollaboratorInvitation, storedInvitationPermissionsSchema } from '../../../../shared/invitation-permissions'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const canManageAccounts = admin.role === 'super_admin' || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'accounts'))

  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant d’invitation invalide.' })

  const db = getDatabase()
  const [existing] = await db
    .select({ permissions: invitations.permissions })
    .from(invitations)
    .where(eq(invitations.id, id.data))
    .limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Cette invitation n’existe pas.' })
  const permissions = storedInvitationPermissionsSchema.safeParse(existing.permissions)
  if (!permissions.success) {
    throw createError({ statusCode: 500, statusMessage: 'Les permissions de cette invitation sont invalides.' })
  }
  if (!canManageAccounts) {
    if (!isCollaboratorInvitation(permissions.data)) {
      throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez révoquer que les invitations de collaboration sur vos sites.' })
    }
    await requireSitePermission(event, permissions.data.siteId, 'canEdit')
  }

  const [revoked] = await db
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

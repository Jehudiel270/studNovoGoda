import { desc, eq } from 'drizzle-orm'
import { createError, defineEventHandler } from 'h3'
import { adminUsers, invitations } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { storedInvitationPermissionsSchema } from '../../../shared/invitation-permissions'
import { hasAdminScope } from '../../../shared/admin-scopes'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const canManageAccounts = admin.role === 'super_admin' || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'accounts'))
  if (!canManageAccounts && admin.role !== 'creator') {
    throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas consulter les comptes et permissions.' })
  }

  const rows = await getDatabase()
    .select({
      id: invitations.id,
      inviteeName: invitations.inviteeName,
      inviteeEmail: invitations.inviteeEmail,
      permissions: invitations.permissions,
      expiresAt: invitations.expiresAt,
      usedAt: invitations.usedAt,
      acceptedByName: adminUsers.displayName,
      acceptedByEmail: adminUsers.email,
      revokedAt: invitations.revokedAt,
      createdAt: invitations.createdAt
    })
    .from(invitations)
    .leftJoin(adminUsers, eq(invitations.acceptedBy, adminUsers.id))
    .where(canManageAccounts ? undefined : eq(invitations.createdBy, admin.id))
    .orderBy(desc(invitations.createdAt))
    .limit(100)

  const now = Date.now()
  return rows.map((row) => {
    const permissions = storedInvitationPermissionsSchema.safeParse(row.permissions)
    if (!permissions.success) {
      throw createError({ statusCode: 500, statusMessage: 'Les permissions d’une invitation sont invalides.' })
    }

    const status = row.revokedAt
      ? 'revoked'
      : row.usedAt
        ? 'accepted'
        : row.expiresAt.getTime() <= now
          ? 'expired'
          : 'pending'

    return {
      id: row.id,
      inviteeName: row.inviteeName ?? 'Personne invitée',
      inviteeEmail: row.inviteeEmail,
      permissions: permissions.data,
      expiresAt: row.expiresAt,
      usedAt: row.usedAt,
      acceptedByName: row.acceptedByName,
      acceptedByEmail: row.acceptedByEmail,
      revokedAt: row.revokedAt,
      createdAt: row.createdAt,
      status
    }
  })
})

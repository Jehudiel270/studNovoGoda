import { desc, eq } from 'drizzle-orm'
import { createError, defineEventHandler } from 'h3'
import { adminUsers, invitations } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { storedInvitationPermissionsSchema } from '../../../shared/invitation-permissions'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin') {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut consulter les invitations.' })
  }

  const rows = await getDatabase()
    .select({
      id: invitations.id,
      inviteeName: invitations.inviteeName,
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

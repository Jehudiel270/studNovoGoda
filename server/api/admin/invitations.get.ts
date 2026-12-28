import { desc, eq, inArray, sql, type SQL } from 'drizzle-orm'
import { createError, defineEventHandler } from 'h3'
import { adminUsers, invitations, siteCreatorAccess, sites } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { isCollaboratorInvitation, storedInvitationPermissionsSchema } from '../../../shared/invitation-permissions'
import { hasAdminScope } from '../../../shared/admin-scopes'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const canManageAccounts = admin.role === 'super_admin' || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'accounts'))
  const canManageAllSites = admin.role === 'super_admin' || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'sites'))
  const db = getDatabase()
  let siteFilter: SQL | undefined
  if (!canManageAccounts) {
    if (canManageAllSites) {
      siteFilter = sql`${invitations.permissions}->>'siteId' IS NOT NULL`
    } else {
      const [ownedSites, grants] = await Promise.all([
        db.select({ id: sites.id }).from(sites).where(eq(sites.ownerId, admin.id)),
        db.select({ siteId: siteCreatorAccess.siteId, canEdit: siteCreatorAccess.canEdit })
          .from(siteCreatorAccess)
          .where(eq(siteCreatorAccess.creatorId, admin.id))
      ])
      const editableSiteIds = new Set<string>()
      for (const site of ownedSites) editableSiteIds.add(site.id)
      for (const grant of grants) {
        if (grant.canEdit) editableSiteIds.add(grant.siteId)
      }
      if (!editableSiteIds.size) return []
      siteFilter = inArray(sql<string>`${invitations.permissions}->>'siteId'`, [...editableSiteIds])
    }
  }

  const rows = await db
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
    .where(siteFilter)
    .orderBy(desc(invitations.createdAt))
    .limit(100)

  const now = Date.now()
  return rows.flatMap((row) => {
    const permissions = storedInvitationPermissionsSchema.safeParse(row.permissions)
    if (!permissions.success) {
      throw createError({ statusCode: 500, statusMessage: 'Les permissions d’une invitation sont invalides.' })
    }
    if (!canManageAccounts && !isCollaboratorInvitation(permissions.data)) return []

    const status = row.revokedAt
      ? 'revoked'
      : row.usedAt
        ? 'accepted'
        : row.expiresAt.getTime() <= now
          ? 'expired'
          : 'pending'

    return [{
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
    }]
  })
})

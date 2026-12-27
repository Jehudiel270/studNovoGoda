import { desc, eq, inArray } from 'drizzle-orm'
import { createError, defineEventHandler } from 'h3'
import { adminUsers, siteCreatorAccess, sites } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin') {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut gérer les comptes créateurs.' })
  }

  const db = getDatabase()
  const creators = await db
    .select({
      id: adminUsers.id,
      displayName: adminUsers.displayName,
      email: adminUsers.email,
      canCreateSites: adminUsers.canCreateSites,
      isActive: adminUsers.isActive,
      createdAt: adminUsers.createdAt
    })
    .from(adminUsers)
    .where(eq(adminUsers.role, 'creator'))
    .orderBy(desc(adminUsers.createdAt))

  if (!creators.length) return []

  const grants = await db
    .select({
      creatorId: siteCreatorAccess.creatorId,
      siteId: sites.id,
      siteName: sites.displayName,
      recipientName: sites.recipientName,
      canEdit: siteCreatorAccess.canEdit,
      canPublish: siteCreatorAccess.canPublish,
      canManageMedia: siteCreatorAccess.canManageMedia
    })
    .from(siteCreatorAccess)
    .innerJoin(sites, eq(siteCreatorAccess.siteId, sites.id))
    .where(inArray(siteCreatorAccess.creatorId, creators.map(creator => creator.id)))
    .orderBy(sites.displayName)

  return creators.map(creator => ({
    ...creator,
    siteAccess: grants
      .filter(grant => grant.creatorId === creator.id)
      .map(({ creatorId: _creatorId, ...grant }) => grant)
  }))
})

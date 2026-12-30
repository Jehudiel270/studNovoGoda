import { and, count, desc, eq, ilike, inArray, or } from 'drizzle-orm'
import { createError, defineEventHandler, getQuery } from 'h3'
import { adminUsers, siteCreatorAccess, sites } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { normalizeAdminScopes } from '../../../shared/admin-scopes'
import { z } from 'zod'

const querySchema = z.object({
  search: z.string().trim().max(120).default(''),
  role: z.enum(['all', 'super_admin', 'admin', 'creator']).default('all'),
  status: z.enum(['all', 'active', 'inactive']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10)
})

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && !normalizeAdminScopes(admin.adminScopes).includes('accounts')) {
    throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas gérer les comptes et permissions.' })
  }

  const parsedQuery = querySchema.safeParse(getQuery(event))
  if (!parsedQuery.success) {
    throw createError({ statusCode: 400, statusMessage: 'Les filtres de comptes sont invalides.' })
  }
  const query = parsedQuery.data
  const visibleRoles = admin.role === 'super_admin'
    ? ['super_admin', 'admin', 'creator'] as const
    : ['admin', 'creator'] as const
  const conditions = [inArray(adminUsers.role, visibleRoles)]
  if (query.role !== 'all') conditions.push(eq(adminUsers.role, query.role))
  if (query.status !== 'all') conditions.push(eq(adminUsers.isActive, query.status === 'active'))
  if (query.search) {
    const pattern = `%${query.search}%`
    conditions.push(or(ilike(adminUsers.displayName, pattern), ilike(adminUsers.email, pattern))!)
  }
  const where = and(...conditions)
  const db = getDatabase()
  const [{ total = 0 } = {}] = await db
    .select({ total: count() })
    .from(adminUsers)
    .where(where)
  const creators = await db
    .select({
      id: adminUsers.id,
      displayName: adminUsers.displayName,
      email: adminUsers.email,
      canCreateSites: adminUsers.canCreateSites,
      canCreatePermanentSites: adminUsers.canCreatePermanentSites,
      role: adminUsers.role,
      adminScopes: adminUsers.adminScopes,
      isActive: adminUsers.isActive,
      createdAt: adminUsers.createdAt
    })
    .from(adminUsers)
    .where(where)
    .orderBy(desc(adminUsers.createdAt))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize)

  const grants = creators.length
    ? await db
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
    : []

  return {
    items: creators.map(creator => ({
      ...creator,
      siteAccess: grants
        .filter(grant => grant.creatorId === creator.id)
        .map(({ creatorId: _creatorId, ...grant }) => grant)
    })),
    total,
    page: query.page,
    pageSize: query.pageSize
  }
})

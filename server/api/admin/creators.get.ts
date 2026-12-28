import { and, count, desc, eq, ilike, inArray, or, type SQL } from 'drizzle-orm'
import { createError, defineEventHandler, getQuery } from 'h3'
import { adminUsers, siteCreatorAccess, sites } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { hasAdminScope } from '../../../shared/admin-scopes'
import { accountListQuerySchema } from '../../../shared/account-management'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && (admin.role !== 'admin' || !hasAdminScope(admin.adminScopes, 'accounts'))) {
    throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas gérer les comptes et permissions.' })
  }

  const parsedQuery = accountListQuerySchema.safeParse(getQuery(event))
  if (!parsedQuery.success) {
    throw createError({ statusCode: 400, statusMessage: 'Les filtres de recherche ou de pagination sont invalides.' })
  }

  const { search, role, status, page, pageSize } = parsedQuery.data
  const conditions: SQL[] = []
  if (role !== 'all') conditions.push(eq(adminUsers.role, role))
  if (status === 'active') conditions.push(eq(adminUsers.isActive, true))
  if (status === 'inactive') conditions.push(eq(adminUsers.isActive, false))
  if (search) {
    conditions.push(or(
      ilike(adminUsers.displayName, `%${search}%`),
      ilike(adminUsers.email, `%${search}%`)
    )!)
  }
  const where = and(...conditions)
  const db = getDatabase()
  const [totalRow] = await db
    .select({ total: count() })
    .from(adminUsers)
    .where(where)
  const accounts = await db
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
    .limit(pageSize)
    .offset((page - 1) * pageSize)

  if (!accounts.length) return { items: [], total: totalRow?.total ?? 0, page, pageSize }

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
    .where(inArray(siteCreatorAccess.creatorId, accounts.map(account => account.id)))
    .orderBy(sites.displayName)

  return {
    items: accounts.map(account => ({
      ...account,
      siteAccess: grants
        .filter(grant => grant.creatorId === account.id)
        .map(({ creatorId: _creatorId, ...grant }) => grant)
    })),
    total: totalRow?.total ?? 0,
    page,
    pageSize
  }
})

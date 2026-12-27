import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { adminUsers, siteCreatorAccess, sites } from '../database/schema'
import { canAccessAdminScope, hasGlobalSitePermission, type AdminScope } from '../../shared/admin-scopes'
import { getDatabase } from './database'

export async function requireAdmin(event: Parameters<typeof clearUserSession>[0]) {
  const session = await requireUserSession(event)
  const id = z.string().uuid().safeParse(session.user.id)
  if (!id.success) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Session administrateur invalide.' })
  }

  const [admin] = await getDatabase()
    .select()
    .from(adminUsers)
    .where(and(eq(adminUsers.id, id.data), eq(adminUsers.isActive, true)))
    .limit(1)

  if (!admin) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Cette session administrateur n’est plus active.' })
  }

  return admin
}

export async function requireAdminScope(
  event: Parameters<typeof clearUserSession>[0],
  scope: AdminScope
) {
  const admin = await requireAdmin(event)
  if (!canAccessAdminScope(admin.role, admin.adminScopes, scope)) {
    throw createError({ statusCode: 403, statusMessage: 'Votre compte ne possède pas le périmètre requis.' })
  }
  return admin
}

export async function requireSitePermission(
  event: Parameters<typeof clearUserSession>[0],
  siteId: string,
  permission: 'canEdit' | 'canPublish' | 'canManageMedia' | 'canManageNewYear'
) {
  const admin = await requireAdmin(event)
  const db = getDatabase()
  const [site] = await db.select().from(sites).where(eq(sites.id, siteId)).limit(1)

  if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  const hasGlobalScope = hasGlobalSitePermission(admin.role, admin.adminScopes, permission)
  if (admin.role === 'super_admin' || site.ownerId === admin.id || hasGlobalScope) return { admin, site }

  const sitePermission = permission === 'canManageNewYear' ? 'canEdit' : permission
  const [grant] = await db
    .select({ allowed: siteCreatorAccess[sitePermission] })
    .from(siteCreatorAccess)
    .where(and(
      eq(siteCreatorAccess.siteId, site.id),
      eq(siteCreatorAccess.creatorId, admin.id),
      eq(siteCreatorAccess[sitePermission], true)
    ))
    .limit(1)

  if (!grant?.allowed) throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas gérer ce site.' })
  return { admin, site }
}

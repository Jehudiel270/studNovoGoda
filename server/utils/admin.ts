import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { adminUsers, siteCreatorAccess, sites } from '../database/schema'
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

export async function requireSitePermission(
  event: Parameters<typeof clearUserSession>[0],
  siteId: string,
  permission: 'canEdit' | 'canPublish' | 'canManageMedia'
) {
  const admin = await requireAdmin(event)
  const db = getDatabase()
  const [site] = await db.select().from(sites).where(eq(sites.id, siteId)).limit(1)

  if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  if (admin.role === 'super_admin' || site.ownerId === admin.id) return { admin, site }

  const [grant] = await db
    .select({ allowed: siteCreatorAccess[permission] })
    .from(siteCreatorAccess)
    .where(and(
      eq(siteCreatorAccess.siteId, site.id),
      eq(siteCreatorAccess.creatorId, admin.id),
      eq(siteCreatorAccess[permission], true)
    ))
    .limit(1)

  if (!grant?.allowed) throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas gérer ce site.' })
  return { admin, site }
}

import { and, eq, inArray } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { adminUsers, siteCreatorAccess, sites } from '../../../database/schema'
import { requireAdmin, requireSitePermission } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { creatorAccessUpdateSchema } from '../../../../shared/creator-access'
import { canGrantAdminScopes, hasAdminScope, normalizeAdminScopes } from '../../../../shared/admin-scopes'
import { accountBanRestriction } from '../../../../shared/account-management'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && (admin.role !== 'admin' || !hasAdminScope(admin.adminScopes, 'accounts'))) {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut modifier les accès créateurs.' })
  }

  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de compte invalide.' })

  const input = creatorAccessUpdateSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Vérifiez l’état du compte et les permissions par site.' })
  }
  if (input.data.canCreatePermanentSites !== undefined && admin.role !== 'super_admin') {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut autoriser la conservation à vie.' })
  }

  if (admin.role !== 'super_admin' && !hasAdminScope(admin.adminScopes, 'sites')) {
    for (const grant of input.data.siteAccess ?? []) {
      await requireSitePermission(event, grant.siteId, 'canEdit')
    }
  }

  const db = getDatabase()
  await db.transaction(async (transaction) => {
    const activeSuperAdmins = input.data.isActive === false
      ? await transaction
          .select({ id: adminUsers.id })
          .from(adminUsers)
          .where(and(eq(adminUsers.role, 'super_admin'), eq(adminUsers.isActive, true)))
          .for('update')
      : []
    const [creator] = await transaction
      .select({ id: adminUsers.id, role: adminUsers.role, isActive: adminUsers.isActive })
      .from(adminUsers)
      .where(eq(adminUsers.id, id.data))
      .for('update')
      .limit(1)
    if (!creator) throw createError({ statusCode: 404, statusMessage: 'Ce compte créateur n’existe pas.' })
    if (creator.role === 'super_admin') {
      if (admin.role !== 'super_admin') {
        throw createError({ statusCode: 403, statusMessage: 'Seul un super-administrateur peut gérer un compte super-administrateur.' })
      }
      if (Object.keys(input.data).some(key => key !== 'isActive') || input.data.isActive === undefined) {
        throw createError({ statusCode: 400, statusMessage: 'Seul l’état du compte super-administrateur peut être modifié ici.' })
      }
      if (input.data.isActive === false && creator.isActive) {
        const restriction = accountBanRestriction(admin, creator, activeSuperAdmins.length)
        if (restriction === 'self') {
          throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas bloquer votre propre compte.' })
        }
        if (restriction === 'last-super-admin') {
          throw createError({ statusCode: 409, statusMessage: 'Le dernier super-administrateur actif ne peut pas être bloqué.' })
        }
      }
      await transaction.update(adminUsers).set({
        isActive: input.data.isActive,
        updatedAt: new Date()
      }).where(eq(adminUsers.id, creator.id))
      return
    }
    if (input.data.isActive === false && creator.isActive) {
      const restriction = accountBanRestriction(admin, creator, activeSuperAdmins.length)
      if (restriction === 'self') {
        throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas bloquer votre propre compte.' })
      }
    }
    if (creator.role !== 'admin' && input.data.adminScopes !== undefined) {
      throw createError({ statusCode: 400, statusMessage: 'Les périmètres administratifs ne peuvent être attribués qu’à un compte administrateur.' })
    }
    if (admin.role !== 'super_admin' && creator.id === admin.id) {
      throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas modifier vos propres accès.' })
    }
    if (admin.role !== 'super_admin' && input.data.adminScopes !== undefined) {
      if (!canGrantAdminScopes(admin.adminScopes, input.data.adminScopes)) {
        throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas accorder un périmètre que vous ne possédez pas.' })
      }
    }

    const userChanges: { canCreateSites?: boolean, canCreatePermanentSites?: boolean, adminScopes?: string[], isActive?: boolean, updatedAt: Date } = { updatedAt: new Date() }
    if (input.data.canCreateSites !== undefined) userChanges.canCreateSites = input.data.canCreateSites
    if (input.data.canCreatePermanentSites !== undefined) userChanges.canCreatePermanentSites = input.data.canCreatePermanentSites
    if (input.data.adminScopes !== undefined) userChanges.adminScopes = normalizeAdminScopes(input.data.adminScopes)
    if (input.data.isActive !== undefined) userChanges.isActive = input.data.isActive
    await transaction.update(adminUsers).set(userChanges).where(eq(adminUsers.id, creator.id))

    if (input.data.siteAccess !== undefined) {
      const nextGrants = input.data.siteAccess
      const siteIds = nextGrants.map(grant => grant.siteId)
      if (siteIds.length) {
        const existingSites = await transaction
          .select({ id: sites.id })
          .from(sites)
          .where(inArray(sites.id, siteIds))
        if (existingSites.length !== siteIds.length) {
          throw createError({ statusCode: 404, statusMessage: 'Un site sélectionné n’existe plus.' })
        }
      }

      const existingGrants = await transaction
        .select({ siteId: siteCreatorAccess.siteId })
        .from(siteCreatorAccess)
        .where(eq(siteCreatorAccess.creatorId, creator.id))
      const nextSiteIds = new Set(siteIds)
      const removedSiteIds = existingGrants
        .map(grant => grant.siteId)
        .filter(siteId => !nextSiteIds.has(siteId))
      if (removedSiteIds.length) {
        await transaction
          .delete(siteCreatorAccess)
          .where(and(
            eq(siteCreatorAccess.creatorId, creator.id),
            inArray(siteCreatorAccess.siteId, removedSiteIds)
          ))
      }

      for (const grant of nextGrants) {
        await transaction
          .insert(siteCreatorAccess)
          .values({ ...grant, creatorId: creator.id })
          .onConflictDoUpdate({
            target: [siteCreatorAccess.siteId, siteCreatorAccess.creatorId],
            set: {
              canEdit: grant.canEdit,
              canPublish: grant.canPublish,
              canManageMedia: grant.canManageMedia,
              grantedAt: new Date()
            }
          })
      }
    }
  })

  return { updated: true, id: id.data }
})

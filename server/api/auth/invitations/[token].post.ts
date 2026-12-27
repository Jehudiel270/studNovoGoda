import { createHash } from 'node:crypto'
import { and, eq, gt, isNull } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { adminUsers, invitations, siteCreatorAccess, sites } from '../../../database/schema'
import { getDatabase } from '../../../utils/database'
import { hashAdminPassword, verifyAdminPassword } from '../../../utils/password.mjs'
import { storedInvitationPermissionsSchema } from '../../../../shared/invitation-permissions'
import { normalizeAdminScopes } from '../../../../shared/admin-scopes'

const registrationSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(320),
  password: z.string().min(12).max(256),
  temporaryPassword: z.string().max(256).optional().default('')
})

export default defineEventHandler(async (event) => {
  const token = getRouterParam(event, 'token') ?? ''
  if (!/^[a-f0-9]{64}$/.test(token)) {
    throw createError({ statusCode: 404, statusMessage: 'Cette invitation est invalide ou a expiré.' })
  }

  const input = registrationSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Vérifiez votre nom, votre adresse e-mail et votre mot de passe.' })
  }

  const tokenHash = createHash('sha256').update(token).digest('hex')
  const passwordHash = await hashAdminPassword(input.data.password)
  const db = getDatabase()

  try {
    const user = await db.transaction(async (transaction) => {
      const [invitation] = await transaction
        .select()
        .from(invitations)
        .where(and(
          eq(invitations.tokenHash, tokenHash),
          isNull(invitations.usedAt),
          isNull(invitations.revokedAt),
          gt(invitations.expiresAt, new Date())
        ))
        .for('update')
        .limit(1)
      if (!invitation) throw createError({ statusCode: 410, statusMessage: 'Cette invitation est invalide, déjà utilisée ou expirée.' })

      const normalizedEmail = input.data.email.toLowerCase()
      if (invitation.inviteeEmail && invitation.inviteeEmail !== normalizedEmail) {
        throw createError({ statusCode: 403, statusMessage: 'L’adresse e-mail ou le mot de passe temporaire ne correspond pas à cette invitation.' })
      }
      if (invitation.temporaryPasswordHash) {
        const temporaryPasswordMatches = await verifyAdminPassword(input.data.temporaryPassword, invitation.temporaryPasswordHash)
        if (!temporaryPasswordMatches) {
          throw createError({ statusCode: 403, statusMessage: 'L’adresse e-mail ou le mot de passe temporaire ne correspond pas à cette invitation.' })
        }
      }

      const permissions = storedInvitationPermissionsSchema.safeParse(invitation.permissions)
      if (!permissions.success) {
        throw createError({ statusCode: 500, statusMessage: 'Les permissions de cette invitation sont invalides.' })
      }

      if (permissions.data.siteId) {
        const [site] = await transaction
          .select({ id: sites.id })
          .from(sites)
          .where(eq(sites.id, permissions.data.siteId))
          .limit(1)
        if (!site) throw createError({ statusCode: 410, statusMessage: 'Le site associé à cette invitation n’existe plus.' })
      }

      const [created] = await transaction
        .insert(adminUsers)
        .values({
          email: normalizedEmail,
          displayName: input.data.displayName,
          passwordHash,
          canCreateSites: permissions.data.canCreateSites,
          adminScopes: normalizeAdminScopes(permissions.data.adminScopes),
          role: permissions.data.adminScopes !== undefined ? 'admin' : 'creator'
        })
        .returning({ id: adminUsers.id })
      if (!created) throw createError({ statusCode: 500, statusMessage: 'Le compte créateur n’a pas pu être créé.' })

      if (permissions.data.siteId) {
        await transaction.insert(siteCreatorAccess).values({
          siteId: permissions.data.siteId,
          creatorId: created.id,
          canEdit: permissions.data.canEdit,
          canPublish: permissions.data.canPublish,
          canManageMedia: permissions.data.canManageMedia
        })
      }
      await transaction
        .update(invitations)
        .set({ usedAt: new Date(), acceptedBy: created.id })
        .where(and(eq(invitations.id, invitation.id), isNull(invitations.usedAt)))

      return created
    })

    return { created: true, userId: user.id }
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
      throw createError({ statusCode: 409, statusMessage: 'Un compte existe déjà pour cette adresse e-mail.' })
    }
    throw error
  }
})

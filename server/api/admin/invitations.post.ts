import { randomBytes, createHash } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, readBody } from 'h3'
import { invitations, sites } from '../../database/schema'
import { requireAdmin, requireSitePermission } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { hashAdminPassword } from '../../utils/password.mjs'
import { canManageInvitationType, invitationPermissions, invitationRequestSchema } from '../../../shared/invitation-permissions'
import { canGrantAdminScopes, hasAdminScope } from '../../../shared/admin-scopes'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const canManageAccounts = admin.role === 'super_admin' || (admin.role === 'admin' && hasAdminScope(admin.adminScopes, 'accounts'))

  const input = invitationRequestSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Vérifiez le type d’invitation, le site et les permissions à accorder.' })
  if (!canManageInvitationType(input.data.type, canManageAccounts)) {
    throw createError({ statusCode: 403, statusMessage: 'Seul un administrateur autorisé peut inviter des comptes administratifs.' })
  }

  const permissions = invitationPermissions(input.data)
  if (input.data.type === 'admin' && admin.role !== 'super_admin') {
    if (!canGrantAdminScopes(admin.adminScopes, permissions.adminScopes)) {
      throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas accorder un périmètre que vous ne possédez pas.' })
    }
  }

  if (input.data.type === 'collaborator') {
    const [site] = await getDatabase()
      .select({ id: sites.id })
      .from(sites)
      .where(eq(sites.id, input.data.siteId))
      .limit(1)
    if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
    await requireSitePermission(event, input.data.siteId, 'canEdit')
  }

  const token = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const temporaryPasswordHash = await hashAdminPassword(input.data.temporaryPassword)
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  await getDatabase().insert(invitations).values({
    tokenHash,
    role: input.data.type === 'admin' ? 'admin' : 'creator',
    permissions,
    inviteeName: input.data.inviteeName,
    inviteeEmail: input.data.inviteeEmail,
    temporaryPasswordHash,
    expiresAt,
    createdBy: admin.id
  })

  return { token, expiresAt, inviteeName: input.data.inviteeName, inviteeEmail: input.data.inviteeEmail }
})

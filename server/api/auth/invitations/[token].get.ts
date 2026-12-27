import { createHash } from 'node:crypto'
import { and, eq, gt, isNull } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { invitations, sites } from '../../../database/schema'
import { getDatabase } from '../../../utils/database'
import { storedInvitationPermissionsSchema } from '../../../../shared/invitation-permissions'

export default defineEventHandler(async (event) => {
  const token = getRouterParam(event, 'token') ?? ''
  if (!/^[a-f0-9]{64}$/.test(token)) {
    throw createError({ statusCode: 404, statusMessage: 'Cette invitation est invalide ou a expiré.' })
  }

  const tokenHash = createHash('sha256').update(token).digest('hex')
  const [invitation] = await getDatabase()
    .select({
      inviteeName: invitations.inviteeName,
      inviteeEmail: invitations.inviteeEmail,
      requiresTemporaryPassword: invitations.temporaryPasswordHash,
      permissions: invitations.permissions,
      expiresAt: invitations.expiresAt
    })
    .from(invitations)
    .where(and(
      eq(invitations.tokenHash, tokenHash),
      isNull(invitations.usedAt),
      isNull(invitations.revokedAt),
      gt(invitations.expiresAt, new Date())
    ))
    .limit(1)

  if (!invitation) {
    throw createError({ statusCode: 410, statusMessage: 'Cette invitation est invalide, déjà utilisée ou expirée.' })
  }

  const permissions = storedInvitationPermissionsSchema.safeParse(invitation.permissions)
  if (!permissions.success) {
    throw createError({ statusCode: 500, statusMessage: 'Les permissions de cette invitation sont invalides.' })
  }

  let siteName: string | null = null
  if (permissions.data.siteId) {
    const [site] = await getDatabase()
      .select({ displayName: sites.displayName, recipientName: sites.recipientName })
      .from(sites)
      .where(eq(sites.id, permissions.data.siteId))
      .limit(1)
    if (!site) throw createError({ statusCode: 410, statusMessage: 'Le site associé à cette invitation n’existe plus.' })
    siteName = site.displayName || site.recipientName
  }

  return {
    inviteeName: invitation.inviteeName,
    inviteeEmail: invitation.inviteeEmail,
    requiresTemporaryPassword: Boolean(invitation.requiresTemporaryPassword),
    expiresAt: invitation.expiresAt,
    permissions: permissions.data,
    siteName
  }
})

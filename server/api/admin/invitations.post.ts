import { randomBytes, createHash } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, readBody } from 'h3'
import { invitations, sites } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'
import { invitationPermissions, invitationRequestSchema } from '../../../shared/invitation-permissions'
import { normalizeAdminScopes } from '../../../shared/admin-scopes'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin' && !normalizeAdminScopes(admin.adminScopes).includes('accounts')) {
    throw createError({ statusCode: 403, statusMessage: 'Vous ne pouvez pas gérer les comptes et permissions.' })
  }

  const input = invitationRequestSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Vérifiez le type d’invitation, le site et les permissions à accorder.' })

  const permissions = invitationPermissions(input.data)

  if (input.data.type === 'collaborator') {
    const [site] = await getDatabase()
      .select({ id: sites.id })
      .from(sites)
      .where(eq(sites.id, input.data.siteId))
      .limit(1)
    if (!site) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  }

  const token = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  await getDatabase().insert(invitations).values({
    tokenHash,
    role: input.data.type === 'admin' ? 'admin' : 'creator',
    permissions,
    inviteeName: input.data.inviteeName,
    expiresAt,
    createdBy: admin.id
  })

  return { token, expiresAt, inviteeName: input.data.inviteeName }
})

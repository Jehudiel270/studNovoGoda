import { eq } from 'drizzle-orm'
import { readBody, createError, defineEventHandler, getRequestIP } from 'h3'
import { z } from 'zod'
import { adminUsers } from '../../database/schema'
import { getDatabase } from '../../utils/database'
import { clearRateLimit, consumeRateLimit } from '../../utils/rate-limit'
import { matchSecondFactor } from '../../utils/totp'
import { verifyAdminPassword } from '../../utils/password.mjs'

const loginSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(1).max(256),
  code: z.string().max(40).default('')
})

const MAX_ATTEMPTS = 8
const WINDOW_MS = 15 * 60 * 1000

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const input = loginSchema.safeParse(body)
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Adresse e-mail ou mot de passe invalide.' })
  }

  const email = input.data.email.toLowerCase()
  const requestIp = getRequestIP(event) ?? 'unknown'
  const [emailAllowed, ipAllowed] = await Promise.all([
    consumeRateLimit('auth:login:email', email, MAX_ATTEMPTS, WINDOW_MS),
    consumeRateLimit('auth:login:ip', requestIp, 40, WINDOW_MS)
  ])
  if (!emailAllowed || !ipAllowed) {
    throw createError({ statusCode: 429, statusMessage: 'Trop de tentatives. Réessayez dans quelques minutes.' })
  }

  const [admin] = await getDatabase()
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1)
  const validPassword = admin
    ? await verifyAdminPassword(input.data.password, admin.passwordHash)
    : false

  if (!admin || !admin.isActive || !validPassword) {
    throw createError({ statusCode: 401, statusMessage: 'Identifiants incorrects.' })
  }

  const authenticatedAdmin = await getDatabase().transaction(async (transaction) => {
    const [current] = await transaction
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, admin.id))
      .for('update')
      .limit(1)
    if (!current?.isActive || current.passwordHash !== admin.passwordHash) {
      throw createError({ statusCode: 401, statusMessage: 'Identifiants incorrects.' })
    }

    if (current.totpSecret) {
      const match = matchSecondFactor(current, input.data.code)
      if (!match) {
        throw createError({ statusCode: 401, statusMessage: 'Code à deux facteurs requis, incorrect ou déjà utilisé.' })
      }
      await transaction.update(adminUsers).set(
        match.type === 'totp'
          ? { totpStep: match.step }
          : { totpRecovery: current.totpRecovery.filter(hash => hash !== match.hash) }
      ).where(eq(adminUsers.id, current.id))
    }

    return current
  })

  await setUserSession(event, {
    user: {
      id: authenticatedAdmin.id,
      email: authenticatedAdmin.email,
      displayName: authenticatedAdmin.displayName,
      role: authenticatedAdmin.role,
      canCreateSites: authenticatedAdmin.canCreateSites,
      canCreatePermanentSites: authenticatedAdmin.canCreatePermanentSites,
      adminScopes: authenticatedAdmin.adminScopes
    }
  })

  const cleanupResults = await Promise.allSettled([
    clearRateLimit('auth:login:email', email),
    clearRateLimit('auth:login:ip', requestIp)
  ])
  for (const result of cleanupResults) {
    if (result.status === 'rejected') {
      const code = result.reason && typeof result.reason === 'object' && 'code' in result.reason && typeof result.reason.code === 'string'
        ? result.reason.code
        : 'rate-limit-cleanup-error'
      console.error(`Unable to clear a login rate limit after successful authentication (${code}).`)
    }
  }

  return {
    user: {
      id: authenticatedAdmin.id,
      email: authenticatedAdmin.email,
      displayName: authenticatedAdmin.displayName,
      role: authenticatedAdmin.role,
      canCreateSites: authenticatedAdmin.canCreateSites,
      canCreatePermanentSites: authenticatedAdmin.canCreatePermanentSites,
      adminScopes: authenticatedAdmin.adminScopes
    }
  }
})

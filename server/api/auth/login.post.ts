import { eq } from 'drizzle-orm'
import { readBody, createError, defineEventHandler, getRequestIP } from 'h3'
import { z } from 'zod'
import { adminUsers } from '../../database/schema'
import { getDatabase } from '../../utils/database'
import { clearRateLimit, consumeRateLimit } from '../../utils/rate-limit'
import { verifyAdminPassword } from '../../utils/password.mjs'

const loginSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(1).max(256)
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

  await Promise.all([
    clearRateLimit('auth:login:email', email),
    clearRateLimit('auth:login:ip', requestIp)
  ])
  await setUserSession(event, {
    user: {
      id: admin.id,
      email: admin.email,
      displayName: admin.displayName,
      role: admin.role,
      canCreateSites: admin.canCreateSites
    }
  })

  return {
    user: {
      id: admin.id,
      email: admin.email,
      displayName: admin.displayName,
      role: admin.role,
      canCreateSites: admin.canCreateSites
    }
  }
})

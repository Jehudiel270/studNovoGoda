import { getRequestIP, createError, defineEventHandler, readBody } from 'h3'
import { z } from 'zod'
import { adminUsers } from '../../database/schema'
import { clearRateLimit, consumeRateLimit } from '../../utils/rate-limit'
import { getDatabase } from '../../utils/database'
import { hashAdminPassword } from '../../utils/password.mjs'
import { isCreatorRegistrationOpen } from '../../utils/creator-registration'

const registrationSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(320),
  password: z.string().min(12).max(256)
})

export default defineEventHandler(async (event) => {
  if (!await isCreatorRegistrationOpen()) {
    throw createError({ statusCode: 403, statusMessage: 'Les inscriptions au studio sont fermées.' })
  }

  const input = registrationSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Vérifiez votre nom, votre adresse e-mail et votre mot de passe.' })
  }

  const email = input.data.email.toLowerCase()
  const requestIp = getRequestIP(event) ?? 'unknown'
  const [emailAllowed, ipAllowed] = await Promise.all([
    consumeRateLimit('auth:register:email', email, 5, 60 * 60 * 1000),
    consumeRateLimit('auth:register:ip', requestIp, 10, 60 * 60 * 1000)
  ])
  if (!emailAllowed || !ipAllowed) {
    throw createError({ statusCode: 429, statusMessage: 'Trop de créations de compte. Réessayez dans quelques minutes.' })
  }

  const passwordHash = await hashAdminPassword(input.data.password)
  try {
    const [created] = await getDatabase()
      .insert(adminUsers)
      .values({
        email,
        displayName: input.data.displayName,
        passwordHash,
        canCreateSites: true,
        role: 'creator'
      })
      .returning({ id: adminUsers.id })

    if (!created) throw createError({ statusCode: 500, statusMessage: 'Le compte créateur n’a pas pu être créé.' })

    await Promise.all([
      clearRateLimit('auth:register:email', email),
      clearRateLimit('auth:register:ip', requestIp)
    ])
    return { created: true }
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
      throw createError({ statusCode: 409, statusMessage: 'Un compte existe déjà pour cette adresse e-mail.' })
    }
    throw error
  }
})

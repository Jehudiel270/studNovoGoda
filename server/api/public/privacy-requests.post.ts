import { getRequestIP } from 'h3'
import { createError, defineEventHandler, readBody } from 'h3'
import { z } from 'zod'
import { privacyRequests } from '../../database/schema'
import { getDatabase } from '../../utils/database'
import { consumeRateLimit } from '../../utils/rate-limit'

const requestSchema = z.object({
  email: z.string().trim().email().max(320),
  requestType: z.enum(['account', 'site', 'content']),
  siteCode: z.string().trim().max(32).optional().default(''),
  details: z.string().trim().max(1200).optional().default(''),
  confirm: z.literal(true)
})

export default defineEventHandler(async (event) => {
  const input = requestSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Vérifiez votre adresse e-mail et les informations de la demande.' })
  }

  const email = input.data.email.toLowerCase()
  const requestIp = getRequestIP(event) ?? 'unknown'
  const [ipAllowed, emailAllowed] = await Promise.all([
    consumeRateLimit('privacy:request:ip', requestIp, 3, 24 * 60 * 60 * 1000),
    consumeRateLimit('privacy:request:email', email, 2, 24 * 60 * 60 * 1000)
  ])
  if (!ipAllowed || !emailAllowed) {
    throw createError({ statusCode: 429, statusMessage: 'Trop de demandes depuis cette adresse. Réessayez demain.' })
  }

  await getDatabase().insert(privacyRequests).values({
    email,
    requestType: input.data.requestType,
    siteCode: input.data.siteCode || null,
    details: input.data.details || null
  })

  return { received: true }
})

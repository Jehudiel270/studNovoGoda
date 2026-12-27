import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRequestIP, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { sites } from '../../../../database/schema'
import { getDatabase } from '../../../../utils/database'
import { verifyAdminPassword } from '../../../../utils/password.mjs'
import { clearRateLimit, consumeRateLimit } from '../../../../utils/rate-limit'
import { grantSiteAccess } from '../../../../utils/site-access'
import { isSiteRetentionExpired } from '../../../../../shared/site-retention'

const unlockSchema = z.object({
  password: z.string().min(1).max(256)
})

const MAX_ATTEMPTS = 8
const WINDOW_MS = 15 * 60 * 1000

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code') ?? ''
  if (!/^[a-z0-9][a-z0-9-]{5,31}$/.test(code)) {
    throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  }

  const input = unlockSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Saisissez le mot de passe du site.' })
  }

  const [site] = await getDatabase()
    .select({
      code: sites.code,
      passwordHash: sites.passwordHash,
      status: sites.status,
      retentionExpiresAt: sites.retentionExpiresAt
    })
    .from(sites)
    .where(eq(sites.code, code))
    .limit(1)

  if (!site || site.status !== 'published' || !site.passwordHash || isSiteRetentionExpired(site.retentionExpiresAt)) {
    throw createError({ statusCode: 404, statusMessage: 'Ce site n’est pas disponible.' })
  }

  const attemptKey = `${code}:${getRequestIP(event) ?? 'unknown'}`
  if (!await consumeRateLimit('public:unlock', attemptKey, MAX_ATTEMPTS, WINDOW_MS)) {
    throw createError({ statusCode: 429, statusMessage: 'Trop de tentatives. Réessayez dans quelques minutes.' })
  }

  const valid = await verifyAdminPassword(input.data.password, site.passwordHash)
  if (!valid) {
    throw createError({ statusCode: 401, statusMessage: 'Mot de passe incorrect.' })
  }

  await clearRateLimit('public:unlock', attemptKey)
  grantSiteAccess(event, site.code)
  return { unlocked: true }
})

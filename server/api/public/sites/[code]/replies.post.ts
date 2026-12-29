import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRequestIP, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { richTextLength, sanitizeHtml } from '#shared/rich-text'
import { siteReplies, sites } from '../../../../database/schema'
import { getDatabase } from '../../../../utils/database'
import { hasSiteAccess } from '../../../../utils/site-access'
import { consumeRateLimit } from '../../../../utils/rate-limit'
import { isSiteRetentionExpired } from '../../../../../shared/site-retention'

const replySchema = z.object({
  senderName: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(20000)
})

const MAX_SUBMISSIONS = 5
const WINDOW_MS = 60 * 60 * 1000

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code') ?? ''
  if (!/^[a-z0-9][a-z0-9-]{5,31}$/.test(code)) {
    throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  }

  const input = replySchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Vérifiez votre nom et votre message.' })
  }
  const message = sanitizeHtml(input.data.message)
  const messageLength = richTextLength(message)
  if (!messageLength || messageLength > 1200) {
    throw createError({ statusCode: 400, statusMessage: 'Votre message doit contenir entre 1 et 1200 caractères.' })
  }

  const [site] = await getDatabase()
    .select({ id: sites.id, code: sites.code, status: sites.status, passwordHash: sites.passwordHash, retentionExpiresAt: sites.retentionExpiresAt })
    .from(sites)
    .where(eq(sites.code, code))
    .limit(1)

  if (!site || site.status !== 'published' || isSiteRetentionExpired(site.retentionExpiresAt)) {
    throw createError({ statusCode: 404, statusMessage: 'Ce site n’est pas disponible.' })
  }
  if (site.passwordHash && !hasSiteAccess(event, site.code)) {
    throw createError({ statusCode: 401, statusMessage: 'Ouvrez le site avant d’envoyer une réponse.' })
  }

  const attemptKey = `${code}:${getRequestIP(event) ?? 'unknown'}`
  if (!await consumeRateLimit('public:reply', attemptKey, MAX_SUBMISSIONS, WINDOW_MS)) {
    throw createError({ statusCode: 429, statusMessage: 'Trop de réponses envoyées. Réessayez plus tard.' })
  }

  await getDatabase().insert(siteReplies).values({
    siteId: site.id,
    senderName: input.data.senderName,
    message
  })

  return { received: true }
})

import { z } from 'zod'
import { newYearNotes } from '../../../../database/schema'
import { getDatabase } from '../../../../utils/database'
import { requireGuestbookSite } from '../../../../utils/public-site'
import { consumeRateLimit } from '../../../../utils/rate-limit'

const input = z.object({ author: z.string().trim().min(1).max(60), message: z.string().trim().min(1).max(400) })

export default defineEventHandler(async (event) => {
  const site = await requireGuestbookSite(event)
  if (!await consumeRateLimit('public:guestbook', `${site.code}:${getRequestIP(event) ?? 'unknown'}`, 5, 3600000)) throw createError({ statusCode: 429, statusMessage: 'Trop de messages.' })
  await getDatabase().insert(newYearNotes).values({ siteId: site.id, ...await readValidatedBody(event, input.parse) })
  return { received: true }
})

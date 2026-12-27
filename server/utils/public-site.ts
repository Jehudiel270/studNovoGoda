import { eq } from 'drizzle-orm'
import { createError, getRouterParam, type H3Event } from 'h3'
import { sites } from '../database/schema'
import { normalizeNewYear } from '../../shared/new-year'
import { getDatabase } from './database'
import { hasSiteAccess } from './site-access'
import { isSiteRetentionExpired } from '../../shared/site-retention'

export async function requireGuestbookSite(event: H3Event) {
  const code = getRouterParam(event, 'code') ?? ''
  const [site] = await getDatabase().select().from(sites).where(eq(sites.code, code)).limit(1)
  const settings = normalizeNewYear(site?.newYear)
  if (!site || site.status !== 'published' || isSiteRetentionExpired(site.retentionExpiresAt) || !settings.enabled || !settings.guestbook) throw createError({ statusCode: 404, statusMessage: 'Livre d’or indisponible.' })
  if (site.passwordHash && !hasSiteAccess(event, site.code)) throw createError({ statusCode: 401, statusMessage: 'Ouvrez d’abord le site.' })
  return site
}

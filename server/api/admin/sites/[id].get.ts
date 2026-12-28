import { asc, eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { siteSections, sites } from '../../../database/schema'
import { requireSitePermission } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { normalizeGiftSectionKind } from '#shared/gift-section-kind'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })

  const { site } = await requireSitePermission(event, id.data, 'canEdit')
  const db = getDatabase()
  const [details] = await db
    .select({
      id: sites.id,
      code: sites.code,
      recipientName: sites.recipientName,
      displayName: sites.displayName,
      recipientGender: sites.recipientGender,
      relationship: sites.relationship,
      language: sites.language,
      tone: sites.tone,
      formality: sites.formality,
      timezone: sites.timezone,
      theme: sites.theme,
      typography: sites.typography,
      introAnimation: sites.introAnimation,
      status: sites.status
    })
    .from(sites)
    .where(eq(sites.id, site.id))
    .limit(1)

  if (!details) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })

  const sections = await db
    .select({
      id: siteSections.id,
      slug: siteSections.slug,
      kind: siteSections.kind,
      title: siteSections.title,
      position: siteSections.position,
      enabled: siteSections.enabled,
      content: siteSections.content
    })
    .from(siteSections)
    .where(eq(siteSections.siteId, site.id))
    .orderBy(asc(siteSections.position))

  return {
    ...details,
    sections: sections.map(section => ({
      ...section,
      kind: normalizeGiftSectionKind(section)
    }))
  }
})

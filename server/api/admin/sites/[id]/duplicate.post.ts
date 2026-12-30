import { randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { siteSections, sites } from '../../../../database/schema'
import { requireSitePermission } from '../../../../utils/admin'
import { getDatabase } from '../../../../utils/database'
import { createSiteRetentionExpiry, shouldKeepSiteForever } from '../../../../../shared/site-retention'

function createSiteCode() {
  return randomBytes(6).toString('hex')
}

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { admin, site } = await requireSitePermission(event, id.data, 'canEdit')
  const db = getDatabase()
  const createdAt = new Date()

  const sections = await db
    .select({
      slug: siteSections.slug,
      kind: siteSections.kind,
      title: siteSections.title,
      position: siteSections.position,
      enabled: siteSections.enabled,
      content: siteSections.content
    })
    .from(siteSections)
    .where(eq(siteSections.siteId, site.id))

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await db.transaction(async (transaction) => {
        const [copy] = await transaction
          .insert(sites)
          .values({
            code: createSiteCode(),
            ownerId: admin.id,
            recipientName: site.recipientName,
            displayName: `${site.displayName} — copie`.slice(0, 160),
            recipientGender: site.recipientGender,
            relationship: site.relationship,
            language: site.language,
            tone: site.tone,
            formality: site.formality,
            timezone: site.timezone,
            theme: site.theme,
            typography: site.typography,
            introAnimation: site.introAnimation,
            passwordHash: site.passwordHash,
            status: 'draft',
            createdAt,
            retentionExpiresAt: createSiteRetentionExpiry(createdAt, shouldKeepSiteForever(admin.role, false))
          })
          .returning({ id: sites.id, code: sites.code })
        if (!copy) throw createError({ statusCode: 500, statusMessage: 'La copie du site n’a pas pu être créée.' })

        if (sections.length) {
          await transaction.insert(siteSections).values(sections.map(section => ({
            ...section,
            siteId: copy.id,
            updatedAt: new Date()
          })))
        }

        return { id: copy.id, code: copy.code, status: 'draft' as const }
      })
    } catch (error) {
      if ((error as { code?: string }).code !== '23505' || attempt === 2) throw error
    }
  }

  throw createError({ statusCode: 503, statusMessage: 'Impossible de créer un lien unique pour cette copie.' })
})

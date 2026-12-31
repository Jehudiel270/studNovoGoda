import { randomBytes } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { htmlToPlainText } from '#shared/rich-text'
import { resolveGiftLetterMeanings } from '#shared/letter-experience'
import { normalizeGiftTravelStops } from '#shared/travel-experience'
import { gallerySelectionsFromHtml, normalizeGiftGalleryItems } from '#shared/gallery-experience'
import { isValidSiteCode } from '#shared/site-code'
import { isSystemManagedSection } from '#shared/site-publish-validation'
import { siteMedia, siteSections, sites } from '../../../database/schema'
import { requireSitePermission } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'

const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.enum(['publish', 'suspend', 'rotate-link']) }),
  z.object({
    action: z.literal('set-link'),
    code: z.string().refine(isValidSiteCode, 'Le code du lien est invalide.')
  })
])

function createSiteCode() {
  return randomBytes(6).toString('hex')
}

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  }

  const input = actionSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Action de site invalide.' })
  }

  const permission = input.data.action === 'set-link' ? 'canEdit' : 'canPublish'
  const { site } = await requireSitePermission(event, id.data, permission)
  const db = getDatabase()

  if (input.data.action === 'set-link') {
    try {
      const [updated] = await db
        .update(sites)
        .set({ code: input.data.code, updatedAt: new Date() })
        .where(eq(sites.id, site.id))
        .returning({ id: sites.id, code: sites.code, status: sites.status, updatedAt: sites.updatedAt })
      if (!updated) throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe plus.' })
      return updated
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw createError({ statusCode: 409, statusMessage: 'Ce lien est déjà utilisé. Choisissez un autre code.' })
      }
      throw error
    }
  }

  if (input.data.action === 'suspend') {
    const [updated] = await db
      .update(sites)
      .set({ status: 'suspended', updatedAt: new Date() })
      .where(eq(sites.id, site.id))
      .returning({ id: sites.id, code: sites.code, status: sites.status, updatedAt: sites.updatedAt })
    if (!updated) throw createError({ statusCode: 500, statusMessage: 'La suspension du site a échoué.' })
    return updated
  }

  if (input.data.action === 'rotate-link') {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const [updated] = await db
          .update(sites)
          .set({ code: createSiteCode(), updatedAt: new Date() })
          .where(eq(sites.id, site.id))
          .returning({ id: sites.id, code: sites.code, status: sites.status, updatedAt: sites.updatedAt })
        if (!updated) throw createError({ statusCode: 500, statusMessage: 'Le renouvellement du lien a échoué.' })
        return updated
      } catch (error) {
        if ((error as { code?: string }).code !== '23505' || attempt === 2) throw error
      }
    }
  }

  if (!site.passwordHash) {
    throw createError({ statusCode: 409, statusMessage: 'Définissez un mot de passe destinataire avant la publication.' })
  }

  const sections = await db
    .select({
      id: siteSections.id,
      slug: siteSections.slug,
      kind: siteSections.kind,
      content: siteSections.content
    })
    .from(siteSections)
    .where(and(eq(siteSections.siteId, site.id), eq(siteSections.enabled, true)))

  if (!sections.some(section => section.slug === 'accueil')) {
    throw createError({ statusCode: 409, statusMessage: 'Ajoutez un chapitre Accueil avant la publication.' })
  }

  const gallerySections = sections.filter(section => section.kind === 'gallery')
  if (gallerySections.some(section => normalizeGiftGalleryItems(section.content.galleryItems).length === 0)) {
    const images = await db
      .select({ id: siteMedia.id, secureUrl: siteMedia.secureUrl })
      .from(siteMedia)
      .where(and(eq(siteMedia.siteId, site.id), eq(siteMedia.kind, 'image')))

    for (const section of gallerySections) {
      if (normalizeGiftGalleryItems(section.content.galleryItems).length) continue
      const migratedItems = gallerySelectionsFromHtml(section.content.html, images)
      if (!migratedItems.length) continue

      section.content.galleryItems = migratedItems
      await db
        .update(siteSections)
        .set({ content: section.content, updatedAt: new Date() })
        .where(eq(siteSections.id, section.id))
    }
  }

  const incompleteSection = sections.find((section) => {
    if (isSystemManagedSection(section.kind)) return false
    if (section.kind === 'letters') {
      const meanings = resolveGiftLetterMeanings(site.recipientName, section.content.letterMeanings, {})
      return Object.values(meanings).some(meaning => !meaning.trim())
    }
    if (section.kind === 'voyage') {
      const stops = normalizeGiftTravelStops(section.content.travelStops)
      return !stops.length || stops.some(stop => !stop.title.trim())
    }
    if (section.kind === 'gallery') {
      return normalizeGiftGalleryItems(section.content.galleryItems).length === 0
    }
    const html = section.content.html
    return typeof html !== 'string' || !htmlToPlainText(html).trim()
  })
  if (incompleteSection) {
    const incompleteMessage = incompleteSection.kind === 'letters'
      ? 'Complétez les significations des lettres affichées dans ce chapitre.'
      : incompleteSection.kind === 'voyage'
        ? 'Ajoutez un titre à chaque étape du voyage.'
        : incompleteSection.kind === 'gallery'
          ? 'Ajoutez au moins une image à la galerie.'
          : `Le chapitre « ${incompleteSection.slug} » doit être complété avant publication.`
    throw createError({
      statusCode: 409,
      statusMessage: incompleteMessage
    })
  }

  const [updated] = await db
    .update(sites)
    .set({
      status: 'published',
      publishedAt: site.publishedAt ?? new Date(),
      updatedAt: new Date()
    })
    .where(eq(sites.id, site.id))
    .returning({ id: sites.id, code: sites.code, status: sites.status, updatedAt: sites.updatedAt })

  if (!updated) throw createError({ statusCode: 500, statusMessage: 'La publication du site a échoué.' })
  return updated
})

import { and, eq, inArray, ne } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { giftGalleryItemsSchema, normalizeGiftGalleryItems } from '#shared/gallery-experience'
import { isTypographyPreset } from '#shared/typography'
import { isIntroAnimation } from '#shared/intro-animation'
import { giftDesignSettingsSchema, normalizeGiftDesignSettings } from '#shared/gift-design'
import { giftLetterMeaningsSchema, normalizeGiftLetterMeanings } from '#shared/letter-experience'
import { giftTravelStopsSchema, normalizeGiftTravelStops } from '#shared/travel-experience'
import { giftGameSettingsSchema, normalizeGiftGameSettings } from '#shared/game-experience'
import { isValidSiteCode } from '#shared/site-code'
import { isValidTimeZone } from '#shared/time-zones'
import { sanitizeHtml } from '#shared/rich-text'
import { siteMedia, siteSections, sites } from '../../../database/schema'
import { requireSitePermission } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { hashAdminPassword } from '../../../utils/password.mjs'

const sectionSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,48}$/),
  kind: z.string().min(1).max(48),
  title: z.string().trim().min(1).max(160),
  enabled: z.boolean(),
  content: z.record(z.string(), z.unknown()).default({})
}).superRefine((section, context) => {
  if (section.kind === 'home' && section.content.designSettings !== undefined) {
    const design = giftDesignSettingsSchema.safeParse(section.content.designSettings)
    if (!design.success) {
      context.addIssue({ code: 'custom', path: ['content', 'designSettings'], message: 'Les réglages visuels de l’accueil sont invalides.' })
    }
  }
  if (section.kind === 'letters' && section.content.letterMeanings !== undefined && !giftLetterMeaningsSchema.safeParse(section.content.letterMeanings).success) {
    context.addIssue({ code: 'custom', path: ['content', 'letterMeanings'], message: 'Les significations des lettres sont invalides.' })
  }
  if (section.kind === 'voyage' && section.content.travelStops !== undefined && !giftTravelStopsSchema.safeParse(section.content.travelStops).success) {
    context.addIssue({ code: 'custom', path: ['content', 'travelStops'], message: 'Les étapes du voyage sont invalides.' })
  }
  if (section.kind === 'gallery' && section.content.galleryItems !== undefined) {
    const parsedGallery = giftGalleryItemsSchema.safeParse(section.content.galleryItems)
    if (!parsedGallery.success) {
      context.addIssue({
        code: 'custom',
        path: ['content', 'galleryItems'],
        message: 'Les médias sélectionnés pour la galerie sont invalides.'
      })
    }
  }
  if (section.kind !== 'games' || section.content.gameSettings === undefined) return
  const parsed = giftGameSettingsSchema.safeParse(section.content.gameSettings)
  if (!parsed.success) {
    context.addIssue({
      code: 'custom',
      path: ['content', 'gameSettings'],
      message: 'Les réglages des mini-jeux sont invalides.'
    })
  }
})

const updateSchema = z.object({
  code: z.string().refine(isValidSiteCode, 'Le lien doit contenir 6 à 32 caractères et commencer par une minuscule ou un chiffre.'),
  recipientName: z.string().trim().min(1).max(120),
  displayName: z.string().trim().min(1).max(160),
  recipientGender: z.enum(['female', 'male', 'nonbinary', 'unspecified']),
  relationship: z.string().trim().min(1).max(40),
  language: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/),
  tone: z.string().trim().min(1).max(40),
  formality: z.string().trim().min(1).max(24),
  timezone: z.string().trim().min(1).max(64).refine(isValidTimeZone, 'Choisissez un fuseau horaire IANA valide.'),
  theme: z.string().trim().min(1).max(48),
  typography: z.string().refine(isTypographyPreset),
  introAnimation: z.string().refine(isIntroAnimation),
  password: z.string().min(12).max(256).optional(),
  sections: z.array(sectionSchema).min(1).max(20).superRefine((sections, context) => {
    const slugs = new Set<string>()
    for (const [index, section] of sections.entries()) {
      if (slugs.has(section.slug)) {
        context.addIssue({ code: 'custom', path: [index, 'slug'], message: 'Chaque chapitre doit avoir un lien distinct.' })
      }
      slugs.add(section.slug)
    }
    if (!sections.some(section => section.slug === 'accueil' && section.kind === 'home' && section.enabled)) {
      context.addIssue({ code: 'custom', path: ['sections'], message: 'Le chapitre Accueil doit rester activé.' })
    }
  })
})

function cleanContent(content: Record<string, unknown>, isHome: boolean, isGallery: boolean, isLetters: boolean, isTravel: boolean, isGames: boolean) {
  const html = content.html
  const signature = content.signature
  return {
    ...content,
    ...(typeof html === 'string' ? { html: sanitizeHtml(html) } : {}),
    ...(typeof signature === 'string' ? { signature: signature.trim().slice(0, 120) } : {}),
    ...(isHome ? { designSettings: normalizeGiftDesignSettings(content.designSettings) } : {}),
    ...(isGallery ? { galleryItems: normalizeGiftGalleryItems(content.galleryItems) } : {}),
    ...(isLetters ? { letterMeanings: normalizeGiftLetterMeanings(content.letterMeanings) } : {}),
    ...(isTravel ? { travelStops: normalizeGiftTravelStops(content.travelStops) } : {}),
    ...(isGames && content.gameSettings !== undefined ? { gameSettings: normalizeGiftGameSettings(content.gameSettings) } : {})
  }
}

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })

  const input = updateSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Certains champs du site ou de ses chapitres sont invalides.',
      data: input.error.flatten()
    })
  }

  const { site } = await requireSitePermission(event, id.data, 'canEdit')
  const selectedMediaIds = [...new Set(input.data.sections.flatMap(section => [
    ...(section.kind === 'gallery' ? normalizeGiftGalleryItems(section.content.galleryItems).map(item => item.mediaId) : []),
    ...(section.kind === 'voyage' ? normalizeGiftTravelStops(section.content.travelStops).flatMap(stop => stop.mediaId ? [stop.mediaId] : []) : [])
  ]))]
  if (selectedMediaIds.length) {
    const ownedMedia = await getDatabase()
      .select({ id: siteMedia.id })
      .from(siteMedia)
      .where(and(
        eq(siteMedia.siteId, site.id),
        inArray(siteMedia.kind, ['image', 'video']),
        inArray(siteMedia.id, selectedMediaIds)
      ))
    if (ownedMedia.length !== selectedMediaIds.length) {
      throw createError({ statusCode: 400, statusMessage: 'La galerie ou le voyage contient un média absent de la médiathèque de ce site.' })
    }
  }
  const [codeConflict] = await getDatabase()
    .select({ id: sites.id })
    .from(sites)
    .where(and(eq(sites.code, input.data.code), ne(sites.id, site.id)))
    .limit(1)
  if (codeConflict) {
    throw createError({ statusCode: 409, statusMessage: 'Ce code de lien est déjà utilisé. Choisissez un code différent.' })
  }

  const passwordHash = input.data.password
    ? await hashAdminPassword(input.data.password)
    : undefined
  const db = getDatabase()

  try {
    await db.transaction(async (transaction) => {
      const [updated] = await transaction
        .update(sites)
        .set({
          code: input.data.code,
          recipientName: input.data.recipientName,
          displayName: input.data.displayName,
          recipientGender: input.data.recipientGender,
          relationship: input.data.relationship,
          language: input.data.language,
          tone: input.data.tone,
          formality: input.data.formality,
          timezone: input.data.timezone,
          theme: input.data.theme,
          typography: input.data.typography,
          introAnimation: input.data.introAnimation,
          ...(passwordHash ? { passwordHash } : {}),
          updatedAt: new Date()
        })
        .where(eq(sites.id, site.id))
        .returning({ id: sites.id })
      if (!updated) throw createError({ statusCode: 409, statusMessage: 'Le site a changé ou n’est plus disponible.' })

      await transaction.delete(siteSections).where(eq(siteSections.siteId, site.id))
      await transaction.insert(siteSections).values(input.data.sections.map((section, position) => ({
        ...section,
        siteId: site.id,
        position,
        content: cleanContent(
          section.content,
          section.kind === 'home',
          section.kind === 'gallery',
          section.kind === 'letters',
          section.kind === 'voyage',
          section.kind === 'games'
        ),
        updatedAt: new Date()
      })))
    })
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      const [collision] = await db
        .select({ id: sites.id })
        .from(sites)
        .where(and(eq(sites.code, input.data.code), ne(sites.id, site.id)))
        .limit(1)
      if (collision) {
        throw createError({ statusCode: 409, statusMessage: 'Ce code de lien est déjà utilisé. Choisissez un code différent.' })
      }
    }
    throw error
  }

  return { saved: true, id: site.id }
})

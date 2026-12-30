import { randomBytes } from 'node:crypto'
import { z } from 'zod'
import { DEFAULT_TYPOGRAPHY, isTypographyPreset } from '#shared/typography'
import { DEFAULT_INTRO_ANIMATION, isIntroAnimation } from '#shared/intro-animation'
import { giftDesignSettingsSchema, normalizeGiftDesignSettings } from '#shared/gift-design'
import { giftLetterMeaningsSchema, normalizeGiftLetterMeanings } from '#shared/letter-experience'
import { canCreateGiftSite } from '#shared/site-creation'
import { giftTravelStopsSchema, normalizeGiftTravelStops } from '#shared/travel-experience'
import { giftGameSettingsSchema, normalizeGiftGameSettings } from '#shared/game-experience'
import { isValidTimeZone } from '#shared/time-zones'
import { createError, defineEventHandler, readBody } from 'h3'
import { hashAdminPassword } from '../../utils/password.mjs'
import { getDatabase } from '../../utils/database'
import { requireAdmin } from '../../utils/admin'
import { hasAdminScope } from '../../../shared/admin-scopes'
import { createSiteRetentionExpiry, shouldKeepSiteForever } from '../../../shared/site-retention'
import { siteSections, sites } from '../../database/schema'

const sectionSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,48}$/),
  kind: z.string().min(1).max(48),
  title: z.string().trim().min(1).max(160),
  position: z.number().int().min(0).max(50),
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
  if (section.kind === 'games' && section.content.gameSettings !== undefined && !giftGameSettingsSchema.safeParse(section.content.gameSettings).success) {
    context.addIssue({ code: 'custom', path: ['content', 'gameSettings'], message: 'Les réglages des jeux sont invalides.' })
  }
})

const createSiteSchema = z.object({
  recipientName: z.string().trim().min(1).max(120),
  displayName: z.string().trim().min(1).max(160),
  recipientGender: z.enum(['female', 'male', 'nonbinary', 'unspecified']).default('unspecified'),
  relationship: z.string().trim().min(1).max(40),
  language: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/).default('fr'),
  tone: z.string().trim().min(1).max(40).default('warm'),
  formality: z.string().trim().min(1).max(24).default('informal'),
  timezone: z.string().trim().min(1).max(64).refine(isValidTimeZone, 'Choisissez un fuseau horaire IANA valide.').default('Europe/Paris'),
  theme: z.string().trim().min(1).max(48).default('midnight-blue'),
  typography: z.string().refine(isTypographyPreset).default(DEFAULT_TYPOGRAPHY),
  introAnimation: z.string().refine(isIntroAnimation).default(DEFAULT_INTRO_ANIMATION),
  keepForever: z.boolean().default(false),
  password: z.string().min(12).max(256),
  sections: z.array(sectionSchema).max(20).default([])
})

function createSiteCode() {
  return randomBytes(6).toString('hex')
}

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (!canCreateGiftSite(admin.role, hasAdminScope(admin.adminScopes, 'sites'))) {
    throw createError({ statusCode: 403, statusMessage: 'Le périmètre de gestion des sites est requis pour créer un site.' })
  }
  const input = createSiteSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Certains champs du site sont invalides.',
      data: input.error.flatten()
    })
  }
  if (input.data.keepForever && admin.role !== 'super_admin' && !admin.canCreatePermanentSites) {
    throw createError({ statusCode: 403, statusMessage: 'Le super-administrateur doit autoriser la conservation à vie pour ce compte.' })
  }

  const db = getDatabase()
  const passwordHash = await hashAdminPassword(input.data.password)
  const createdAt = new Date()

  for (let attempt = 0; attempt < 3; attempt++) {
    const code = createSiteCode()
    try {
      const result = await db.transaction(async (transaction) => {
        const [site] = await transaction
          .insert(sites)
          .values({
            code,
            ownerId: admin.id,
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
            passwordHash,
            createdAt,
            retentionExpiresAt: createSiteRetentionExpiry(createdAt, shouldKeepSiteForever(admin.role, input.data.keepForever))
          })
          .returning({ id: sites.id, code: sites.code, status: sites.status, createdAt: sites.createdAt, retentionExpiresAt: sites.retentionExpiresAt })

        if (!site) throw createError({ statusCode: 500, statusMessage: 'Le site créé n’a pas pu être relu.' })

        if (input.data.sections.length) {
          await transaction.insert(siteSections).values(input.data.sections.map(section => ({
            ...section,
            siteId: site.id,
            content: section.kind === 'home'
              ? { ...section.content, designSettings: normalizeGiftDesignSettings(section.content.designSettings) }
              : section.kind === 'letters'
                ? { ...section.content, letterMeanings: normalizeGiftLetterMeanings(section.content.letterMeanings) }
                : section.kind === 'voyage'
                  ? { ...section.content, travelStops: normalizeGiftTravelStops(section.content.travelStops) }
                    : section.kind === 'games' && section.content.gameSettings !== undefined
                      ? { ...section.content, gameSettings: normalizeGiftGameSettings(section.content.gameSettings) }
              : section.content
          })))
        }
        return site
      })

      return result
    } catch (error) {
      const databaseError = error as { code?: string }
      if (databaseError.code === '23505' && attempt < 2) continue
      throw error
    }
  }

  throw createError({ statusCode: 503, statusMessage: 'Impossible de créer un lien unique pour ce site.' })
})

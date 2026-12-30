import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, readBody } from 'h3'
import { z } from 'zod'
import { getDefaultGiftLetterMeanings, giftLetterMeaningsSchema, normalizeGiftLetterMeanings, normalizeGiftLetterMeaningsByLanguage } from '#shared/letter-experience'
import { adminUsers } from '../../database/schema'
import { requireAdminScope } from '../../utils/admin'
import { getDatabase } from '../../utils/database'

const bodySchema = z.object({
  language: z.string().regex(/^[a-z]{2}(?:-[A-Z]{2})?$/).default('fr'),
  meanings: giftLetterMeaningsSchema
})

export default defineEventHandler(async (event) => {
  const admin = await requireAdminScope(event, 'letters')
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Le dictionnaire doit contenir des lettres A–Z et des textes de 800 caractères maximum.' })
  }

  const language = parsed.data.language.toLowerCase().split('-')[0]!
  const stored = normalizeGiftLetterMeaningsByLanguage(admin.letterMeanings)
  const meanings = normalizeGiftLetterMeanings(parsed.data.meanings)
  await getDatabase()
    .update(adminUsers)
    .set({ letterMeanings: { ...stored, [language]: meanings }, updatedAt: new Date() })
    .where(eq(adminUsers.id, admin.id))

  const nextStored = { ...stored, [language]: meanings }
  const meaningsByLanguage = Object.fromEntries(
    ['fr','en','es','pt','de','it','nl','pl','ru','uk','tr','ar','hi','zh','ja','ko','sw'].map(locale => [
      locale,
      { ...getDefaultGiftLetterMeanings(locale), ...(nextStored[locale] ?? {}) }
    ])
  )
  return { language, meanings: meaningsByLanguage[language]!, meaningsByLanguage }
})

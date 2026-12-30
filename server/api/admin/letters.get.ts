import { defineEventHandler, getQuery } from 'h3'
import { getDefaultGiftLetterMeanings, normalizeGiftLetterMeaningsByLanguage } from '#shared/letter-experience'
import { requireAdminScope } from '../../utils/admin'

export default defineEventHandler(async (event) => {
  const admin = await requireAdminScope(event, 'letters')
  const query = getQuery(event)
  const language = typeof query.language === 'string' ? query.language : 'fr'
  const stored = normalizeGiftLetterMeaningsByLanguage(admin.letterMeanings)
  const meaningsByLanguage = Object.fromEntries(
    ['fr','en','es','pt','de','it','nl','pl','ru','uk','tr','ar','hi','zh','ja','ko','sw'].map(locale => [
      locale,
      { ...getDefaultGiftLetterMeanings(locale), ...(stored[locale] ?? {}) }
    ])
  )
  const locale = language.toLowerCase().split('-')[0] ?? 'fr'
  return {
    meanings: meaningsByLanguage[locale] ?? meaningsByLanguage.fr!,
    meaningsByLanguage
  }
})

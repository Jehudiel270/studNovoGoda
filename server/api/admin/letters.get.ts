import { defineEventHandler } from 'h3'
import { DEFAULT_GIFT_LETTER_MEANINGS, normalizeGiftLetterMeanings } from '#shared/letter-experience'
import { requireAdmin } from '../../utils/admin'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  return {
    meanings: {
      ...DEFAULT_GIFT_LETTER_MEANINGS,
      ...normalizeGiftLetterMeanings(admin.letterMeanings)
    }
  }
})

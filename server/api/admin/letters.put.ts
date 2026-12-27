import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, readBody } from 'h3'
import { z } from 'zod'
import { giftLetterMeaningsSchema, normalizeGiftLetterMeanings } from '#shared/letter-experience'
import { adminUsers } from '../../database/schema'
import { requireAdminScope } from '../../utils/admin'
import { getDatabase } from '../../utils/database'

const bodySchema = z.object({
  meanings: giftLetterMeaningsSchema
})

export default defineEventHandler(async (event) => {
  const admin = await requireAdminScope(event, 'letters')
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Le dictionnaire doit contenir des lettres A–Z et des textes de 800 caractères maximum.' })
  }

  const meanings = normalizeGiftLetterMeanings(parsed.data.meanings)
  await getDatabase()
    .update(adminUsers)
    .set({ letterMeanings: meanings, updatedAt: new Date() })
    .where(eq(adminUsers.id, admin.id))

  return { meanings }
})

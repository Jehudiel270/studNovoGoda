import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, readBody } from 'h3'
import { z } from 'zod'
import { studioSettings } from '../../database/schema'
import { requireAdmin } from '../../utils/admin'
import { getDatabase } from '../../utils/database'

const settingsSchema = z.object({ registrationOpen: z.boolean() })

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin') {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut gérer les inscriptions.' })
  }

  const input = settingsSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'L’état des inscriptions est invalide.' })
  }

  await getDatabase()
    .insert(studioSettings)
    .values({
      key: 'creator_registration_open',
      value: input.data.registrationOpen,
      updatedBy: admin.id,
      updatedAt: new Date()
    })
    .onConflictDoUpdate({
      target: studioSettings.key,
      set: {
        value: input.data.registrationOpen,
        updatedBy: admin.id,
        updatedAt: new Date()
      }
    })

  return { registrationOpen: input.data.registrationOpen }
})

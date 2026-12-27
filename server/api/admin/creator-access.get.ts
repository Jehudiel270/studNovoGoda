import { createError, defineEventHandler } from 'h3'
import { requireAdmin } from '../../utils/admin'
import { isCreatorRegistrationOpen } from '../../utils/creator-registration'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (admin.role !== 'super_admin') {
    throw createError({ statusCode: 403, statusMessage: 'Seul le super-administrateur peut gérer les inscriptions.' })
  }

  return { registrationOpen: await isCreatorRegistrationOpen() }
})

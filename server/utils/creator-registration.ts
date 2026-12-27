import { eq } from 'drizzle-orm'
import { studioSettings } from '../database/schema'
import { getDatabase } from './database'

export async function isCreatorRegistrationOpen() {
  const [setting] = await getDatabase()
    .select({ value: studioSettings.value })
    .from(studioSettings)
    .where(eq(studioSettings.key, 'creator_registration_open'))
    .limit(1)

  return setting?.value === true
}

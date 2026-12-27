import { defineEventHandler } from 'h3'
import { isCreatorRegistrationOpen } from '../../utils/creator-registration'

export default defineEventHandler(async () => ({
  open: await isCreatorRegistrationOpen()
}))

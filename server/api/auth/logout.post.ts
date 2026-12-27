import { defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  await clearUserSession(event)
  return { success: true }
})

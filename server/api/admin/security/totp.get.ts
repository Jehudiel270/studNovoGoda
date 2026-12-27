import { defineEventHandler } from 'h3'
import { requireAdmin } from '../../../utils/admin'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  return {
    enabled: Boolean(admin.totpSecret),
    recoveryCodesRemaining: admin.totpRecovery.length,
    setupPending: Boolean(admin.totpPending)
  }
})

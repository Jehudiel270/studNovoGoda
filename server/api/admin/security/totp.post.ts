import { randomBytes } from 'node:crypto'
import { and, eq, isNull } from 'drizzle-orm'
import { createError, defineEventHandler, readValidatedBody } from 'h3'
import { z } from 'zod'
import { adminUsers } from '../../../database/schema'
import { requireAdmin } from '../../../utils/admin'
import { getDatabase } from '../../../utils/database'
import { consumeRateLimit } from '../../../utils/rate-limit'
import { base32, createRecoveryCodes, hashCode, matchSecondFactor, matchStep, seal, unseal } from '../../../utils/totp'
import { verifyAdminPassword } from '../../../utils/password.mjs'

const password = z.string().min(1).max(256)
const secondFactorCode = z.string().regex(/^(?:\d{6}|[a-f\d]{10})$/i)
const inputSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('setup'), password }),
  z.object({ action: z.literal('enable'), password, code: z.string().regex(/^\d{6}$/) }),
  z.object({ action: z.literal('recovery'), password, code: secondFactorCode }),
  z.object({ action: z.literal('disable'), password, code: secondFactorCode })
])

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  if (!await consumeRateLimit('auth:totp', admin.id, 10, 15 * 60 * 1000)) {
    throw createError({ statusCode: 429, statusMessage: 'Trop de tentatives. Réessayez dans quelques minutes.' })
  }

  const input = await readValidatedBody(event, inputSchema.parse)
  const db = getDatabase()
  let response: { message: string, secret?: string, otpauthUrl?: string, recoveryCodes?: string[] }

  if (input.action === 'setup') {
    response = await db.transaction(async (transaction) => {
      const [current] = await transaction
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, admin.id))
        .for('update')
        .limit(1)
      if (!current?.isActive) throw createError({ statusCode: 401, statusMessage: 'Compte administrateur inactif.' })
      if (!await verifyAdminPassword(input.password, current.passwordHash)) {
        throw createError({ statusCode: 403, statusMessage: 'Mot de passe incorrect.' })
      }
      if (current.totpSecret) throw createError({ statusCode: 409, statusMessage: 'La double authentification est déjà activée.' })

      const secret = base32(randomBytes(20))
      const issuer = 'Studio de Vœux'
      const label = `${issuer}:${current.email}`
      await transaction.update(adminUsers).set({
        totpPending: seal(secret),
        totpPendingExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
      }).where(eq(adminUsers.id, current.id))
      return {
        message: 'Ajoutez cette clé à votre application d’authentification, puis saisissez le code affiché.',
        secret,
        otpauthUrl: `otpauth://totp/${encodeURIComponent(label)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`
      }
    })
  } else if (input.action === 'enable') {
    const recoveryCodes = createRecoveryCodes()
    response = await db.transaction(async (transaction) => {
      const [current] = await transaction
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, admin.id))
        .for('update')
        .limit(1)
      if (!current?.isActive) throw createError({ statusCode: 401, statusMessage: 'Compte administrateur inactif.' })
      if (!await verifyAdminPassword(input.password, current.passwordHash)) {
        throw createError({ statusCode: 403, statusMessage: 'Mot de passe incorrect.' })
      }
      if (current.totpSecret) throw createError({ statusCode: 409, statusMessage: 'La double authentification est déjà activée.' })
      if (!current.totpPending || !current.totpPendingExpiresAt || current.totpPendingExpiresAt <= new Date()) {
        throw createError({ statusCode: 410, statusMessage: 'La clé temporaire a expiré. Recommencez la configuration.' })
      }

      const secret = unseal(current.totpPending)
      const step = matchStep(secret, input.code, current.totpStep)
      if (step === undefined) throw createError({ statusCode: 400, statusMessage: 'Code incorrect ou déjà utilisé.' })

      await transaction.update(adminUsers).set({
        totpSecret: current.totpPending,
        totpPending: null,
        totpPendingExpiresAt: null,
        totpStep: step,
        totpRecovery: recoveryCodes.map(hashCode)
      }).where(and(eq(adminUsers.id, current.id), isNull(adminUsers.totpSecret), eq(adminUsers.totpPending, current.totpPending)))
      return {
        message: 'Double authentification activée. Enregistrez ces codes de secours maintenant :',
        recoveryCodes
      }
    })
  } else {
    const recoveryCodes = input.action === 'recovery' ? createRecoveryCodes() : undefined
    response = await db.transaction(async (transaction) => {
      const [current] = await transaction
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, admin.id))
        .for('update')
        .limit(1)
      if (!current?.isActive) throw createError({ statusCode: 401, statusMessage: 'Compte administrateur inactif.' })
      if (!await verifyAdminPassword(input.password, current.passwordHash)) {
        throw createError({ statusCode: 403, statusMessage: 'Mot de passe incorrect.' })
      }
      if (!current.totpSecret) throw createError({ statusCode: 409, statusMessage: 'La double authentification n’est pas activée.' })

      const match = matchSecondFactor(current, input.code)
      if (!match) throw createError({ statusCode: 401, statusMessage: 'Code incorrect, déjà utilisé ou expiré.' })

      await transaction.update(adminUsers).set(
        match.type === 'totp'
          ? { totpStep: match.step }
          : { totpRecovery: current.totpRecovery.filter(hash => hash !== match.hash) }
      ).where(eq(adminUsers.id, current.id))

      if (input.action === 'disable') {
        await transaction.update(adminUsers).set({
          totpSecret: null,
          totpPending: null,
          totpPendingExpiresAt: null,
          totpStep: 0,
          totpRecovery: []
        }).where(eq(adminUsers.id, current.id))
        return { message: 'Double authentification désactivée.' }
      }

      await transaction.update(adminUsers).set({
        totpRecovery: recoveryCodes!.map(hashCode)
      }).where(eq(adminUsers.id, current.id))
      return { message: 'Codes de secours renouvelés. Enregistrez-les maintenant :', recoveryCodes }
    })
  }

  return response
})

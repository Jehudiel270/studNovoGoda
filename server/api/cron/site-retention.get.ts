import { timingSafeEqual } from 'node:crypto'
import { and, eq, lte } from 'drizzle-orm'
import { createError, defineEventHandler, getRequestHeader } from 'h3'
import { siteMedia, siteMusic, sites } from '../../database/schema'
import { getCloudinary } from '../../utils/cloudinary'
import { getDatabase } from '../../utils/database'

const BATCH_SIZE = 50

export default defineEventHandler(async (event) => {
  const secret = useRuntimeConfig().cronSecret
  const authorization = getRequestHeader(event, 'authorization') ?? ''
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(authorization)
  if (!secret || expected.length !== received.length || !timingSafeEqual(expected, received)) {
    throw createError({ statusCode: 401, statusMessage: 'Authentification du traitement planifié invalide.' })
  }

  const db = getDatabase()
  const now = new Date()
  const expiredSites = await db
    .select({ id: sites.id })
    .from(sites)
    .where(lte(sites.retentionExpiresAt, now))
    .limit(BATCH_SIZE)

  let deleted = 0
  let failed = 0

  for (const candidate of expiredSites) {
    try {
      const wasDeleted = await db.transaction(async (transaction) => {
        const [site] = await transaction
          .select({ id: sites.id })
          .from(sites)
          .where(and(eq(sites.id, candidate.id), lte(sites.retentionExpiresAt, new Date())))
          .for('update')
          .limit(1)
        if (!site) return false

        const media = await transaction
          .select({
            id: siteMedia.id,
            publicId: siteMedia.publicId,
            resourceType: siteMedia.resourceType
          })
          .from(siteMedia)
          .where(eq(siteMedia.siteId, site.id))

        if (media.length) {
          const { client } = getCloudinary()
          for (const asset of media) {
            const result = await client.uploader.destroy(asset.publicId, { resource_type: asset.resourceType })
            if (result.result !== 'ok' && result.result !== 'not found') {
              throw new Error(`Cloudinary did not confirm deleting asset ${asset.id}.`)
            }
          }
        }

        await transaction.delete(siteMusic).where(eq(siteMusic.siteId, site.id))
        await transaction.delete(siteMedia).where(eq(siteMedia.siteId, site.id))
        await transaction.delete(sites).where(eq(sites.id, site.id))
        return true
      })
      if (wasDeleted) deleted++
    } catch {
      failed++
      console.error(`Retention cleanup failed for site ${candidate.id}; database records were retained for retry.`)
    }
  }

  if (failed) {
    throw createError({
      statusCode: 502,
      statusMessage: `Le traitement de rétention a échoué pour ${failed} site(s); une nouvelle tentative sera effectuée.`,
      data: { processed: expiredSites.length, deleted, failed }
    })
  }

  return { processed: expiredSites.length, deleted, failed }
})

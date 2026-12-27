import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { siteMedia, siteMusic, sites } from '../../../../../database/schema'
import { requireSitePermission } from '../../../../../utils/admin'
import { getCloudinary, isCloudinaryResourceInFolder } from '../../../../../utils/cloudinary'
import { getDatabase } from '../../../../../utils/database'

const MAX_AUDIO_BYTES = 20 * 1024 * 1024
const allowedFormats = new Set(['aac', 'm4a', 'mp3', 'ogg', 'wav'])

const completionSchema = z.object({
  publicId: z.string().min(1).max(512),
  volume: z.number().min(0).max(1),
  startOnOpen: z.boolean()
})

const resourceSchema = z.object({
  asset_id: z.string().min(1).max(128),
  public_id: z.string().min(1).max(512),
  secure_url: z.string().url(),
  resource_type: z.string(),
  format: z.string(),
  bytes: z.number().int().positive(),
  duration: z.number().finite().positive().optional(),
  asset_folder: z.string().optional(),
  folder: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { admin, site } = await requireSitePermission(event, id.data, 'canManageMedia')
  const input = completionSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Les informations du fichier audio sont invalides.' })

  const { client } = getCloudinary()
  let cloudinaryResource: unknown
  try {
    cloudinaryResource = await client.api.resource(input.data.publicId, { resource_type: 'video', type: 'upload' })
  } catch (error) {
    console.error('Impossible de vérifier le fichier audio dans Cloudinary.', error)
    throw createError({ statusCode: 502, statusMessage: 'Cloudinary n’a pas pu confirmer le téléversement.' })
  }

  const verified = resourceSchema.safeParse(cloudinaryResource)
  if (!verified.success) {
    throw createError({ statusCode: 502, statusMessage: 'Les métadonnées du fichier audio sont incomplètes.' })
  }

  const resource = verified.data
  const folder = `studio-de-voeux/${site.id}/audio`
  if (!isCloudinaryResourceInFolder(resource, folder)) {
    throw createError({ statusCode: 400, statusMessage: 'Ce fichier ne fait pas partie du dossier audio de ce site.' })
  }

  const secureUrl = new URL(resource.secure_url)
  if (
    resource.public_id !== input.data.publicId
    || resource.resource_type !== 'video'
    || !allowedFormats.has(resource.format.toLowerCase())
    || resource.bytes > MAX_AUDIO_BYTES
    || (resource.duration !== undefined && resource.duration > 600)
    || secureUrl.protocol !== 'https:'
    || secureUrl.hostname !== 'res.cloudinary.com'
  ) {
    throw createError({ statusCode: 415, statusMessage: 'Le fichier audio ne respecte pas les limites de stockage.' })
  }

  const db = getDatabase()
  const [existingMusic] = await db
    .select({
      mediaId: siteMusic.mediaId,
      publicId: siteMedia.publicId,
      resourceType: siteMedia.resourceType
    })
    .from(siteMusic)
    .innerJoin(siteMedia, eq(siteMedia.id, siteMusic.mediaId))
    .where(eq(siteMusic.siteId, site.id))
    .limit(1)

  let result: { mediaId: string, durationSeconds: number | null }
  try {
    result = await db.transaction(async (transaction) => {
      const [media] = await transaction
        .insert(siteMedia)
        .values({
          siteId: site.id,
          uploadedBy: admin.id,
          kind: 'audio',
          cloudinaryAssetId: resource.asset_id,
          publicId: resource.public_id,
          secureUrl: resource.secure_url,
          resourceType: 'video',
          format: resource.format.toLowerCase(),
          bytes: resource.bytes,
          durationSeconds: resource.duration === undefined ? null : String(resource.duration)
        })
        .returning({ id: siteMedia.id })

      if (!media) throw createError({ statusCode: 500, statusMessage: 'Le fichier audio n’a pas pu être enregistré.' })

      await transaction
        .insert(siteMusic)
        .values({
          siteId: site.id,
          mediaId: media.id,
          volume: String(input.data.volume),
          startOnOpen: input.data.startOnOpen,
          enabled: true
        })
        .onConflictDoUpdate({
          target: siteMusic.siteId,
          set: {
            mediaId: media.id,
            volume: String(input.data.volume),
            startOnOpen: input.data.startOnOpen,
            enabled: true,
            updatedAt: new Date()
          }
        })
      await transaction.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, site.id))
      return { mediaId: media.id, durationSeconds: resource.duration ?? null }
    })
  } catch (error) {
    try {
      await client.uploader.destroy(resource.public_id, { resource_type: 'video' })
    } catch (cleanupError) {
      console.error('Le fichier audio non enregistré est resté dans Cloudinary.', cleanupError)
    }
    throw error
  }

  let cleanupPending = false
  if (existingMusic) {
    try {
      const deletion = await client.uploader.destroy(existingMusic.publicId, { resource_type: existingMusic.resourceType })
      if (deletion.result === 'ok' || deletion.result === 'not found') {
        await db.delete(siteMedia).where(eq(siteMedia.id, existingMusic.mediaId))
      } else {
        cleanupPending = true
      }
    } catch (error) {
      console.error('La nouvelle piste est active, mais l’ancienne piste n’a pas pu être supprimée.', error)
      cleanupPending = true
    }
  }

  return { saved: true, cleanupPending, ...result }
})

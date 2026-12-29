import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { siteMedia, sites } from '../../../../../database/schema'
import { requireSitePermission } from '../../../../../utils/admin'
import { getCloudinary, isCloudinaryResourceInFolder } from '../../../../../utils/cloudinary'
import { getDatabase } from '../../../../../utils/database'
import { MAX_SITE_MEDIA_BYTES, MAX_SITE_VIDEO_SECONDS } from '../../../../../../shared/site-media-upload'

const MAX_IMAGE_BYTES = MAX_SITE_MEDIA_BYTES.image
const MAX_VIDEO_BYTES = MAX_SITE_MEDIA_BYTES.video
const IMAGE_FORMATS = new Set(['jpg', 'jpeg', 'png', 'webp'])
const VIDEO_FORMATS = new Set(['mp4', 'webm', 'mov'])

const completionSchema = z.object({
  publicId: z.string().min(1).max(512),
  kind: z.enum(['image', 'video']).default('image'),
  altText: z.string().trim().max(300).optional()
})

const resourceSchema = z.object({
  asset_id: z.string().min(1).max(128),
  public_id: z.string().min(1).max(512),
  secure_url: z.string().url(),
  resource_type: z.string(),
  format: z.string(),
  bytes: z.number().int().positive(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  duration: z.number().positive().optional(),
  asset_folder: z.string().optional(),
  folder: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { admin, site } = await requireSitePermission(event, id.data, 'canManageMedia')
  const input = completionSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Les informations du média sont invalides.' })

  const { client } = getCloudinary()
  let cloudinaryResource: unknown
  try {
    cloudinaryResource = await client.api.resource(input.data.publicId, { resource_type: input.data.kind, type: 'upload' })
  } catch (error) {
    console.error('Impossible de vérifier le média dans Cloudinary.', error)
    throw createError({ statusCode: 502, statusMessage: 'Cloudinary n’a pas pu confirmer le téléversement.' })
  }

  const verified = resourceSchema.safeParse(cloudinaryResource)
  if (!verified.success) throw createError({ statusCode: 502, statusMessage: 'Les métadonnées du média sont incomplètes.' })

  const resource = verified.data
  const resourceType = input.data.kind
  const folder = `studio-de-voeux/${site.id}/${resourceType === 'image' ? 'images' : 'videos'}`
  if (!isCloudinaryResourceInFolder(resource, folder)) {
    throw createError({ statusCode: 400, statusMessage: 'Ce média ne fait pas partie du dossier de ce site.' })
  }

  const secureUrl = new URL(resource.secure_url)
  const formats = resourceType === 'image' ? IMAGE_FORMATS : VIDEO_FORMATS
  const maxBytes = resourceType === 'image' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES
  if (
    resource.public_id !== input.data.publicId
    || resource.resource_type !== resourceType
    || !formats.has(resource.format.toLowerCase())
    || resource.bytes > maxBytes
    || (resourceType === 'image' && (!resource.width || !resource.height))
    || (resourceType === 'video' && (
      !resource.width
      || !resource.height
      || !resource.duration
      || resource.duration > MAX_SITE_VIDEO_SECONDS
    ))
    || secureUrl.protocol !== 'https:'
    || secureUrl.hostname !== 'res.cloudinary.com'
  ) {
    const limitMessage = resourceType === 'image'
      ? resource.bytes > MAX_IMAGE_BYTES
        ? 'L’image dépasse 5 Mo.'
        : 'Le format ou les dimensions de l’image sont invalides.'
      : resource.bytes > MAX_VIDEO_BYTES
        ? 'La vidéo dépasse 100 Mo.'
        : resource.duration !== undefined && resource.duration > MAX_SITE_VIDEO_SECONDS
          ? 'La vidéo dépasse 5 minutes.'
          : 'Le format ou les dimensions de la vidéo sont invalides.'
    throw createError({ statusCode: 415, statusMessage: limitMessage })
  }

  const db = getDatabase()
  const [media] = await db
    .insert(siteMedia)
    .values({
      siteId: site.id,
      uploadedBy: admin.id,
      kind: resourceType,
      cloudinaryAssetId: resource.asset_id,
      publicId: resource.public_id,
      secureUrl: resource.secure_url,
      resourceType,
      format: resource.format.toLowerCase(),
      bytes: resource.bytes,
      durationSeconds: resource.duration === undefined ? null : String(resource.duration),
      width: resource.width,
      height: resource.height,
      altText: input.data.altText || null
    })
    .returning({
      id: siteMedia.id,
      kind: siteMedia.kind,
      secureUrl: siteMedia.secureUrl,
      width: siteMedia.width,
      height: siteMedia.height,
      durationSeconds: siteMedia.durationSeconds
    })

  if (!media) throw createError({ statusCode: 500, statusMessage: 'Le média n’a pas pu être enregistré.' })
  await db.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, site.id))
  return {
    saved: true,
    ...media,
    durationSeconds: media.durationSeconds === null ? null : Number(media.durationSeconds)
  }
})

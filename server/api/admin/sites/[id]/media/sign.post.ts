import { randomBytes } from 'node:crypto'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { validateSiteMediaUpload } from '../../../../../../shared/site-media-upload'
import { requireSitePermission } from '../../../../../utils/admin'
import { getCloudinary } from '../../../../../utils/cloudinary'

const MAX_VIDEO_BYTES = 100 * 1024 * 1024

const uploadSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  contentType: z.string().trim().toLowerCase().max(100),
  bytes: z.number().int().positive().max(MAX_VIDEO_BYTES),
  kind: z.enum(['image', 'video']).default('image')
})

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { site } = await requireSitePermission(event, id.data, 'canManageMedia')
  const input = uploadSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Les informations du fichier sont invalides.' })
  }

  const validationError = validateSiteMediaUpload(input.data, input.data.kind)
  if (validationError) {
    throw createError({
      statusCode: 415,
      statusMessage: validationError === 'size'
        ? input.data.kind === 'image'
          ? 'Choisissez une image JPEG, PNG ou WebP de 12 Mo maximum.'
          : 'Choisissez une vidéo MP4, WebM ou MOV de 100 Mo maximum.'
        : 'L’extension et le type du média sont invalides.'
    })
  }

  const { client, cloudName, apiKey, apiSecret } = getCloudinary()
  const timestamp = Math.floor(Date.now() / 1000)
  const folder = `studio-de-voeux/${site.id}/${input.data.kind === 'image' ? 'images' : 'videos'}`
  const publicId = randomBytes(16).toString('hex')
  const signature = client.utils.api_sign_request({ folder, public_id: publicId, timestamp }, apiSecret)
  return { cloudName, apiKey, timestamp, folder, publicId, signature }
})

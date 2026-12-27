import { randomBytes } from 'node:crypto'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { requireSitePermission } from '../../../../../utils/admin'
import { getCloudinary } from '../../../../../utils/cloudinary'

const MAX_AUDIO_BYTES = 20 * 1024 * 1024
const allowedExtensions = new Set(['aac', 'm4a', 'mp3', 'ogg', 'wav'])

const uploadSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  contentType: z.string().regex(/^audio\/[a-z0-9.+-]+$/i),
  bytes: z.number().int().positive().max(MAX_AUDIO_BYTES)
})

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Identifiant de site invalide.' })
  const { site } = await requireSitePermission(event, id.data, 'canManageMedia')
  const input = uploadSchema.safeParse(await readBody(event))
  if (!input.success) {
    throw createError({ statusCode: 400, statusMessage: 'Choisissez un fichier audio pris en charge de 20 Mo maximum.' })
  }

  const extension = input.data.fileName.split('.').pop()?.toLowerCase() ?? ''
  if (!allowedExtensions.has(extension)) {
    throw createError({ statusCode: 415, statusMessage: 'Formats audio autorisés : AAC, M4A, MP3, OGG et WAV.' })
  }

  const { client, cloudName, apiKey, apiSecret } = getCloudinary()
  const timestamp = Math.floor(Date.now() / 1000)
  const folder = `studio-de-voeux/${site.id}/audio`
  const publicId = randomBytes(16).toString('hex')
  const parameters = { folder, public_id: publicId, timestamp }
  const signature = client.utils.api_sign_request(parameters, apiSecret)

  return { cloudName, apiKey, timestamp, folder, publicId, signature }
})

import { v2 as cloudinary } from 'cloudinary'

export function isCloudinaryResourceInFolder(
  resource: { public_id: string, asset_folder?: string, folder?: string },
  expectedFolder: string
) {
  const expected = expectedFolder.replace(/\/+$/, '')
  const actual = (resource.asset_folder || resource.folder)?.replace(/\/+$/, '')
  return actual ? actual === expected : resource.public_id.startsWith(`${expected}/`)
}

export function getCloudinary() {
  const config = useRuntimeConfig()
  const cloudName = config.public.cloudinaryCloudName
  if (!cloudName || !config.cloudinaryApiKey || !config.cloudinaryApiSecret) {
    throw createError({ statusCode: 503, statusMessage: 'Le stockage Cloudinary n’est pas configuré.' })
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: config.cloudinaryApiKey,
    api_secret: config.cloudinaryApiSecret,
    secure: true
  })

  return {
    client: cloudinary,
    cloudName,
    apiKey: config.cloudinaryApiKey,
    apiSecret: config.cloudinaryApiSecret
  }
}

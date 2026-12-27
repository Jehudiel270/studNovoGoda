export type SiteMediaKind = 'image' | 'video'
export type SiteMediaUploadError = 'type' | 'size'

const EXPECTED_TYPES: Record<SiteMediaKind, Record<string, string>> = {
  image: { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' },
  video: { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' }
}

export const MAX_SITE_MEDIA_BYTES: Record<SiteMediaKind, number> = {
  image: 12 * 1024 * 1024,
  video: 100 * 1024 * 1024
}

export function validateSiteMediaUpload(
  file: { fileName: string, contentType: string, bytes: number },
  kind: SiteMediaKind
): SiteMediaUploadError | null {
  const extension = file.fileName.trim().split('.').pop()?.toLowerCase() ?? ''
  const expectedType = EXPECTED_TYPES[kind][extension]
  const contentType = file.contentType.trim().toLowerCase()

  if (!expectedType || (contentType !== '' && contentType !== 'application/octet-stream' && contentType !== expectedType)) return 'type'
  if (!Number.isSafeInteger(file.bytes) || file.bytes <= 0 || file.bytes > MAX_SITE_MEDIA_BYTES[kind]) return 'size'
  return null
}

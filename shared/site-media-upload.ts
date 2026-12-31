export type SiteMediaKind = 'image' | 'video'
export type SiteMediaUploadError = 'type' | 'size'

const EXPECTED_TYPES: Record<SiteMediaKind, Record<string, string>> = {
  image: { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' },
  video: { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' }
}

const MIME_ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'image/pjpeg': 'image/jpeg',
  'image/x-png': 'image/png',
  'image/x-webp': 'image/webp',
  'video/mov': 'video/quicktime',
  'video/x-mov': 'video/quicktime',
  'video/x-msvideo': 'video/quicktime',
  'video/x-m4v': 'video/mp4',
  'video/x-webm': 'video/webm'
}

export const MAX_SITE_MEDIA_BYTES: Record<SiteMediaKind, number> = {
  image: 5 * 1000 * 1000,
  video: 100 * 1000 * 1000
}
export const MAX_SITE_VIDEO_SECONDS = 5 * 60

const AUDIO_EXTENSIONS = new Set(['aac', 'm4a', 'mp3', 'ogg', 'wav'])
const AUDIO_MIME_ALIASES: Record<string, string> = {
  'application/ogg': 'audio/ogg',
  'audio/x-aac': 'audio/aac',
  'audio/x-m4a': 'audio/mp4',
  'audio/x-mpeg': 'audio/mpeg',
  'audio/x-wav': 'audio/wav',
  'video/mp4': 'audio/mp4'
}
const AUDIO_MIME_TYPES: Record<string, Set<string>> = {
  aac: new Set(['audio/aac', 'audio/x-aac']),
  m4a: new Set(['audio/mp4', 'audio/x-m4a', 'video/mp4']),
  mp3: new Set(['audio/mpeg', 'audio/mp3', 'audio/x-mpeg', 'audio/x-mp3']),
  ogg: new Set(['audio/ogg', 'application/ogg']),
  wav: new Set(['audio/wav', 'audio/x-wav'])
}

export function validateSiteAudioUpload(
  file: { fileName: string, contentType: string, bytes: number }
): SiteMediaUploadError | null {
  const extension = file.fileName.trim().split('.').pop()?.toLowerCase() ?? ''
  const rawContentType = file.contentType.trim().toLowerCase()
  const contentType = AUDIO_MIME_ALIASES[rawContentType] ?? rawContentType
  const compatibleType = contentType === ''
    || contentType === 'application/octet-stream'
    || AUDIO_MIME_TYPES[extension]?.has(contentType) === true

  if (!AUDIO_EXTENSIONS.has(extension) || !compatibleType) return 'type'
  if (!Number.isSafeInteger(file.bytes) || file.bytes <= 0 || file.bytes > 20 * 1024 * 1024) return 'size'
  return null
}

export function validateSiteMediaUpload(
  file: { fileName: string, contentType: string, bytes: number },
  kind: SiteMediaKind
): SiteMediaUploadError | null {
  const extension = file.fileName.trim().split('.').pop()?.toLowerCase() ?? ''
  const expectedType = EXPECTED_TYPES[kind][extension]
  const rawContentType = file.contentType.trim().toLowerCase()
  const contentType = MIME_ALIASES[rawContentType] ?? rawContentType

  if (!expectedType || (contentType !== '' && contentType !== 'application/octet-stream' && contentType !== expectedType)) return 'type'
  if (!Number.isSafeInteger(file.bytes) || file.bytes <= 0 || file.bytes > MAX_SITE_MEDIA_BYTES[kind]) return 'size'
  return null
}

export function validateSiteMediaUploadBatch<T extends { name: string, type: string, size: number }>(
  files: readonly T[],
  kind: SiteMediaKind
): { accepted: T[], rejected: Array<{ file: T, error: SiteMediaUploadError }> } {
  const accepted: T[] = []
  const rejected: Array<{ file: T, error: SiteMediaUploadError }> = []

  for (const file of files) {
    const error = validateSiteMediaUpload({ fileName: file.name, contentType: file.type, bytes: file.size }, kind)
    if (error) rejected.push({ file, error })
    else accepted.push(file)
  }

  return { accepted, rejected }
}

import { z } from 'zod'
import { richTextLength, sanitizeHtml } from './rich-text.ts'

const secureImageUrlSchema = z.string().trim().max(2048).refine((value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password
  } catch {
    return false
  }
}, { message: 'Ajoutez une URL HTTPS valide pour cette image.' })

export function isSecureGiftImageUrl(value: unknown): value is string {
  return typeof value === 'string' && secureImageUrlSchema.safeParse(value.trim()).success
}

export const giftTravelStopSchema = z.object({
  title: z.string().trim().min(1).max(120),
  location: z.string().trim().max(160).default(''),
  date: z.string().trim().max(48).default(''),
  html: z.string().max(12000).default('').transform(sanitizeHtml).refine(value => richTextLength(value) <= 6000, {
    message: 'Le récit ne peut pas dépasser 6000 caractères.'
  }),
  mediaId: z.union([z.string().uuid(), z.literal('')]).optional().transform(value => value || undefined),
  mediaUrl: z.union([secureImageUrlSchema, z.literal('')]).optional().transform(value => value || undefined)
})

export const giftTravelStopsSchema = z.array(giftTravelStopSchema)
export type GiftTravelStop = z.infer<typeof giftTravelStopSchema>

export type PublicGiftTravelStop = Omit<GiftTravelStop, 'mediaId' | 'mediaUrl'> & {
  media?: { kind: 'image' | 'video', url: string, alt: string }
}

export function normalizeGiftTravelStops(value: unknown): GiftTravelStop[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((candidate) => {
    const parsed = giftTravelStopSchema.safeParse(candidate)
    return parsed.success ? [parsed.data] : []
  })
}

export function resolveGiftTravelStops(
  value: unknown,
  media: Array<{ id: string, siteId: string, kind: string, secureUrl: string, altText: string | null }>,
  siteId: string
): PublicGiftTravelStop[] {
  const available = new Map(
    media
      .filter(item => item.siteId === siteId && (item.kind === 'image' || item.kind === 'video'))
      .map(item => [item.id, item])
  )

  return normalizeGiftTravelStops(value).map(({ mediaId, mediaUrl, ...stop }) => {
    const asset = mediaId ? available.get(mediaId) : undefined
    return {
      ...stop,
      ...(asset
        ? {
            media: {
              kind: asset.kind === 'video' ? 'video' : 'image',
              url: asset.secureUrl,
              alt: asset.altText?.trim() || (asset.kind === 'video' ? 'Vidéo du voyage' : 'Souvenir du voyage')
            }
          }
        : mediaUrl
          ? { media: { kind: 'image', url: mediaUrl, alt: 'Souvenir du voyage' } }
          : {})
    }
  })
}

import { z } from 'zod'
import { richTextLength, sanitizeHtml } from './rich-text.ts'

export const GALLERY_ANIMATION_CHOICES = [
  { value: 'fade-up', label: 'Fondu vers le haut' },
  { value: 'zoom-in', label: 'Zoom doux' },
  { value: 'drift-left', label: 'Glissement depuis la gauche' },
  { value: 'drift-right', label: 'Glissement depuis la droite' }
] as const

export const galleryAnimationSchema = z.enum(['fade-up', 'zoom-in', 'drift-left', 'drift-right'])

export type GalleryAnimation = z.infer<typeof galleryAnimationSchema>

export const GALLERY_LAYOUT_CHOICES = [
  { value: 'masonry', label: 'Mosaïque éditoriale' },
  { value: 'single', label: 'Un média à la fois' },
  { value: 'duo', label: 'Deux médias côte à côte' },
  { value: 'trio', label: 'Trois médias en scène' }
] as const

export type GalleryLayout = typeof GALLERY_LAYOUT_CHOICES[number]['value']

export function normalizeGalleryLayout(value: unknown): GalleryLayout {
  return GALLERY_LAYOUT_CHOICES.some(choice => choice.value === value)
    ? value as GalleryLayout
    : 'masonry'
}

export const giftGalleryItemSchema = z.object({
  mediaId: z.string().uuid(),
  caption: z.string().max(12000).default('').transform(sanitizeHtml).refine(value => richTextLength(value) <= 800, {
    message: 'La légende ne peut pas dépasser 800 caractères.'
  }),
  animation: galleryAnimationSchema.default('fade-up')
})

export const giftGalleryItemsSchema = z.array(giftGalleryItemSchema)
  .refine(items => new Set(items.map(item => item.mediaId)).size === items.length, {
    message: 'Un média ne peut apparaître qu’une fois dans une galerie.'
  })

export type GiftGallerySelection = z.infer<typeof giftGalleryItemSchema>

export type PublicGiftGalleryItem = {
  id: string
  kind: 'image' | 'video'
  url: string
  alt: string
  caption: string
  animation: GalleryAnimation
}

export type PublicGiftGallerySection = {
  kind: 'gallery'
  title: string
  content: Record<string, unknown> & {
    galleryItems: PublicGiftGalleryItem[]
  }
}

/**
 * Persist section.content.galleryItems as selections:
 * { mediaId, caption, animation }. The public site API resolves these IDs and
 * exposes section.content.galleryItems as PublicGiftGalleryItem[]:
 * { id, kind, url, alt, caption, animation }. Mount with
 * <GalleryExperience :title="section.title" :items="section.content.galleryItems" />.
 */
export function normalizeGiftGalleryItems(value: unknown): GiftGallerySelection[] {
  if (!Array.isArray(value)) return []

  const seen = new Set<string>()
  const result: GiftGallerySelection[] = []
  for (const candidate of value) {
    const parsed = giftGalleryItemSchema.safeParse(candidate)
    if (!parsed.success) continue
    if (seen.has(parsed.data.mediaId)) continue
    seen.add(parsed.data.mediaId)
    result.push(parsed.data)
  }
  return result
}

export function gallerySelectionsFromHtml(
  html: unknown,
  media: Array<{ id: string, secureUrl: string }>
): GiftGallerySelection[] {
  if (typeof html !== 'string' || !html.trim()) return []

  const sources = new Set<string>()
  const imageSourcePattern = /<img\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi
  for (const match of html.matchAll(imageSourcePattern)) {
    const source = (match[1] ?? match[2] ?? match[3] ?? '').replace(/&amp;/gi, '&').trim()
    if (source) sources.add(source)
  }

  return media
    .filter(asset => sources.has(asset.secureUrl))
    .map(asset => ({ mediaId: asset.id, caption: '', animation: 'fade-up' }))
}

export function resolveGiftGalleryItems(
  selections: unknown,
  media: Array<{
    id: string
    siteId: string
    kind: string
    secureUrl: string
    altText: string | null
  }>,
  siteId: string
): PublicGiftGalleryItem[] {
  const available = new Map(
    media
      .filter(item => item.siteId === siteId && (item.kind === 'image' || item.kind === 'video'))
      .map(item => [item.id, item])
  )

  return normalizeGiftGalleryItems(selections).flatMap((selection) => {
    const asset = available.get(selection.mediaId)
    if (!asset) return []
    return [{
      id: asset.id,
      kind: asset.kind === 'video' ? 'video' : 'image',
      url: asset.secureUrl,
      alt: asset.altText?.trim() || (asset.kind === 'video' ? 'Vidéo du site' : 'Image du site'),
      caption: selection.caption,
      animation: selection.animation
    }]
  })
}

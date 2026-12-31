import { and, asc, eq, inArray } from 'drizzle-orm'
import { defineEventHandler, getQuery, getRouterParam, createError } from 'h3'
import { normalizeGalleryLayout, normalizeGiftGalleryItems, resolveGiftGalleryItems } from '#shared/gallery-experience'
import { sanitizeHtml } from '#shared/rich-text'
import { normalizeGiftDesignSettings } from '#shared/gift-design'
import { normalizeGiftSectionKind } from '#shared/gift-section-kind'
import { normalizeGiftLetterMeanings } from '#shared/letter-experience'
import { normalizeGiftTravelStops, resolveGiftTravelStops } from '#shared/travel-experience'
import { publicNewYear } from '../../../../shared/new-year'
import { isSiteRetentionExpired } from '../../../../shared/site-retention'
import { siteMedia, siteMusic, siteSections, siteVisits, sites } from '../../../database/schema'
import { getDatabase } from '../../../utils/database'
import { hasSiteAccess } from '../../../utils/site-access'

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code') ?? ''
  if (!/^[a-z0-9][a-z0-9-]{5,31}$/.test(code)) {
    throw createError({ statusCode: 404, statusMessage: 'Ce site n’existe pas.' })
  }

  const db = getDatabase()
  const [site] = await db
    .select({
      id: sites.id,
      code: sites.code,
      recipientName: sites.recipientName,
      displayName: sites.displayName,
      recipientGender: sites.recipientGender,
      relationship: sites.relationship,
      language: sites.language,
      tone: sites.tone,
      formality: sites.formality,
      timezone: sites.timezone,
      theme: sites.theme,
      typography: sites.typography,
      introAnimation: sites.introAnimation,
      newYear: sites.newYear,
      passwordHash: sites.passwordHash,
      status: sites.status,
      retentionExpiresAt: sites.retentionExpiresAt
    })
    .from(sites)
    .where(eq(sites.code, code))
    .limit(1)

  if (!site || site.status !== 'published' || isSiteRetentionExpired(site.retentionExpiresAt)) {
    throw createError({ statusCode: 404, statusMessage: 'Ce site n’est pas disponible.' })
  }

  if (site.passwordHash && !hasSiteAccess(event, site.code)) {
    return { locked: true, language: site.language }
  }

  const requestedSection = getQuery(event).section
  const sectionSlug = typeof requestedSection === 'string' && /^[a-z0-9-]{1,48}$/.test(requestedSection)
    ? requestedSection
    : 'accueil'
  await db.insert(siteVisits).values({ siteId: site.id, sectionSlug })

  const sections = await db
    .select({
      slug: siteSections.slug,
      kind: siteSections.kind,
      title: siteSections.title,
      position: siteSections.position,
      content: siteSections.content
    })
    .from(siteSections)
    .where(and(eq(siteSections.siteId, site.id), eq(siteSections.enabled, true)))
    .orderBy(asc(siteSections.position))

  const selectedMediaIds = [...new Set(sections.flatMap(section => [
    ...(section.kind === 'gallery' ? normalizeGiftGalleryItems(section.content.galleryItems).map(item => item.mediaId) : []),
    ...(section.kind === 'voyage' ? normalizeGiftTravelStops(section.content.travelStops).flatMap(stop => stop.mediaId ? [stop.mediaId] : []) : [])
  ]))]
  const galleryMedia = selectedMediaIds.length
    ? await db
        .select({
          id: siteMedia.id,
          siteId: siteMedia.siteId,
          kind: siteMedia.kind,
          secureUrl: siteMedia.secureUrl,
          altText: siteMedia.altText
        })
        .from(siteMedia)
        .where(and(
          eq(siteMedia.siteId, site.id),
          inArray(siteMedia.kind, ['image', 'video']),
          inArray(siteMedia.id, selectedMediaIds)
        ))
    : []
  const souvenirsEnabled = sections.some(section => section.kind === 'memories')
  const souvenirsMedia = souvenirsEnabled
    ? await db
        .select({
          id: siteMedia.id,
          kind: siteMedia.kind,
          secureUrl: siteMedia.secureUrl,
          altText: siteMedia.altText,
          width: siteMedia.width,
          height: siteMedia.height,
          durationSeconds: siteMedia.durationSeconds
        })
        .from(siteMedia)
        .where(and(
          eq(siteMedia.siteId, site.id),
          inArray(siteMedia.kind, ['image', 'video'])
        ))
        .orderBy(asc(siteMedia.createdAt))
    : []
  const externalSouvenirPhotos = souvenirsEnabled
    ? sections
        .filter(section => section.kind === 'voyage')
        .flatMap(section => normalizeGiftTravelStops(section.content.travelStops)
          .flatMap(stop => stop.mediaUrl
            ? [{
                id: `external:${stop.mediaUrl}`,
                kind: 'image' as const,
                secureUrl: stop.mediaUrl,
                altText: 'Souvenir du voyage',
                width: null,
                height: null,
                durationSeconds: null
              }]
            : []))
    : []
  const souvenirs = [...souvenirsMedia, ...externalSouvenirPhotos]
    .filter((asset, index, assets) => assets.findIndex(candidate => candidate.secureUrl === asset.secureUrl) === index)
    .map(asset => ({
      id: asset.id,
      kind: asset.kind === 'video' ? 'video' as const : 'image' as const,
      url: asset.secureUrl,
      alt: asset.altText?.trim() || '',
      width: asset.width,
      height: asset.height,
      durationSeconds: asset.durationSeconds === null ? null : Number(asset.durationSeconds)
    }))

  const [music] = await db
    .select({
      secureUrl: siteMedia.secureUrl,
      volume: siteMusic.volume,
      enabled: siteMusic.enabled,
      startOnOpen: siteMusic.startOnOpen
    })
    .from(siteMusic)
    .innerJoin(siteMedia, eq(siteMedia.id, siteMusic.mediaId))
    .where(eq(siteMusic.siteId, site.id))
    .limit(1)

  return {
    locked: false,
    site: {
      code: site.code,
      recipientName: site.recipientName,
      displayName: site.displayName,
      recipientGender: site.recipientGender,
      relationship: site.relationship,
      language: site.language,
      tone: site.tone,
      formality: site.formality,
      timezone: site.timezone,
      theme: site.theme,
      typography: site.typography,
      introAnimation: site.introAnimation,
      newYear: publicNewYear(site.newYear, site.timezone),
      memories: souvenirs,
      sections: sections.map((section) => {
        const html = section.content.html
        return {
          ...section,
          kind: normalizeGiftSectionKind(section),
          content: {
            ...section.content,
            ...(typeof html === 'string' ? { html: sanitizeHtml(html) } : {}),
            ...(section.kind === 'home'
              ? { designSettings: normalizeGiftDesignSettings(section.content.designSettings) }
              : {}),
            ...(section.kind === 'gallery'
              ? {
                  galleryItems: resolveGiftGalleryItems(section.content.galleryItems, galleryMedia, site.id),
                  galleryLayout: normalizeGalleryLayout(section.content.galleryLayout)
                }
              : {}),
            ...(section.kind === 'letters'
              ? { letterMeanings: normalizeGiftLetterMeanings(section.content.letterMeanings) }
              : {}),
            ...(section.kind === 'voyage'
              ? { travelStops: resolveGiftTravelStops(section.content.travelStops, galleryMedia, site.id) }
              : {}),
          }
        }
      }),
      music: music?.enabled
        ? {
            url: music.secureUrl,
            volume: Number(music.volume),
            startOnOpen: music.startOnOpen
          }
        : null
    }
  }
})

import { z } from 'zod'
import { INTRO_ANIMATION_CHOICES, INTRO_ANIMATION_CONTROLS } from './intro-animation.ts'
import {
  cloneCinematicIntroSettings,
  sanitizeCinematicIntroSettings,
  type CinematicIntroSettings
} from './cinematic-intro.ts'

export const DESIGN_PALETTES = [
  { value: 'champagne', label: 'Champagne', primary: '#e6c98d', secondary: '#e8a8b4', background: '#171923' },
  { value: 'rose', label: 'Rose poudré', primary: '#ef9eaa', secondary: '#c79bea', background: '#211721' },
  { value: 'ocean', label: 'Bleu lumineux', primary: '#0066ff', secondary: '#ffffff', background: '#050b18' },
  { value: 'forest', label: 'Forêt', primary: '#9bc99c', secondary: '#e3c785', background: '#17211d' },
  { value: 'lavender', label: 'Lavande', primary: '#c2a5f0', secondary: '#f0a9cf', background: '#1d1829' },
  { value: 'sunset', label: 'Coucher de soleil', primary: '#ffad7b', secondary: '#ec7f97', background: '#231923' },
  { value: 'ice', label: 'Cristal', primary: '#c5e9f4', secondary: '#9fbcff', background: '#14212b' },
  { value: 'ruby', label: 'Rubis', primary: '#ff7185', secondary: '#e7be82', background: '#24161d' },
  { value: 'citrus', label: 'Agrumes', primary: '#e8d86e', secondary: '#a7d98b', background: '#202117' },
  { value: 'midnight', label: 'Minuit', primary: '#a7a8ff', secondary: '#7ee0df', background: '#121522' },
  { value: 'peach', label: 'Pêche', primary: '#ffba9f', secondary: '#f5d58d', background: '#281e1d' },
  { value: 'monochrome', label: 'Argent', primary: '#d9dce7', secondary: '#969db4', background: '#171a22' }
] as const

export type DesignPalette = typeof DESIGN_PALETTES[number]['value'] | 'custom'

const giftCinematicIntroDefaults = {
  ...cloneCinematicIntroSettings(),
  text: ''
}

function normalizeSceneSettings(value: unknown): Record<string, Record<string, number>> {
  const source = typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}
  const normalized: Record<string, Record<string, number>> = {}

  for (const choice of INTRO_ANIMATION_CHOICES) {
    const sceneSource = typeof source[choice.value] === 'object' && source[choice.value] !== null
      ? source[choice.value] as Record<string, unknown>
      : {}
    normalized[choice.value] = Object.fromEntries(INTRO_ANIMATION_CONTROLS[choice.value].map((control) => {
      const candidate = sceneSource[control.key]
      const number = typeof candidate === 'number' && Number.isFinite(candidate)
        ? candidate
        : control.defaultValue
      return [control.key, Math.min(control.max, Math.max(control.min, number))]
    }))
  }

  return normalized
}

export const DEFAULT_GIFT_DESIGN_SETTINGS = {
  palette: 'ocean' as DesignPalette,
  primaryColor: '#0066ff',
  secondaryColor: '#ffffff',
  backgroundColor: '#050b18',
  duration: 1300,
  intensity: 72,
  particleCount: 64,
  decorations: true,
  sceneSettings: normalizeSceneSettings({}),
  cinematicIntro: giftCinematicIntroDefaults
}

export const giftDesignSettingsSchema = z.object({
  palette: z.enum([
    'champagne', 'rose', 'ocean', 'forest', 'lavender', 'sunset', 'ice',
    'ruby', 'citrus', 'midnight', 'peach', 'monochrome', 'custom'
  ]).default(DEFAULT_GIFT_DESIGN_SETTINGS.palette),
  primaryColor: z.string().regex(/^#[\da-fA-F]{6}$/).default(DEFAULT_GIFT_DESIGN_SETTINGS.primaryColor),
  secondaryColor: z.string().regex(/^#[\da-fA-F]{6}$/).default(DEFAULT_GIFT_DESIGN_SETTINGS.secondaryColor),
  backgroundColor: z.string().regex(/^#[\da-fA-F]{6}$/).default(DEFAULT_GIFT_DESIGN_SETTINGS.backgroundColor),
  duration: z.number().int().min(700).max(3200).default(DEFAULT_GIFT_DESIGN_SETTINGS.duration),
  intensity: z.number().int().min(0).max(100).default(DEFAULT_GIFT_DESIGN_SETTINGS.intensity),
  particleCount: z.number().int().min(0).max(120).default(DEFAULT_GIFT_DESIGN_SETTINGS.particleCount),
  decorations: z.boolean().default(DEFAULT_GIFT_DESIGN_SETTINGS.decorations),
  sceneSettings: z.record(z.string(), z.record(z.string(), z.number().finite().min(-1000).max(1000))).catch({}).default({}),
  cinematicIntro: z.unknown().optional()
})

export type GiftDesignSettings = Omit<z.infer<typeof giftDesignSettingsSchema>, 'cinematicIntro'> & {
  cinematicIntro: CinematicIntroSettings
}

export function normalizeGiftDesignSettings(value: unknown): GiftDesignSettings {
  const parsed = giftDesignSettingsSchema.safeParse(value)
  if (!parsed.success) {
    return {
      ...DEFAULT_GIFT_DESIGN_SETTINGS,
      sceneSettings: normalizeSceneSettings({}),
      cinematicIntro: cloneCinematicIntroSettings(giftCinematicIntroDefaults)
    }
  }
  const rawCinematicIntro = parsed.data.cinematicIntro
  const cinematicIntro = rawCinematicIntro === undefined
    ? cloneCinematicIntroSettings(giftCinematicIntroDefaults)
    : sanitizeCinematicIntroSettings(rawCinematicIntro)
  const rawText = typeof rawCinematicIntro === 'object' && rawCinematicIntro !== null
    ? (rawCinematicIntro as Record<string, unknown>).text
    : undefined
  if (typeof rawText !== 'string' || !rawText.trim()) {
    cinematicIntro.text = ''
  }
  return {
    ...parsed.data,
    sceneSettings: normalizeSceneSettings(parsed.data.sceneSettings),
    cinematicIntro
  }
}

export function isDesignPalette(value: unknown): value is DesignPalette {
  return value === 'custom' || DESIGN_PALETTES.some(palette => palette.value === value)
}


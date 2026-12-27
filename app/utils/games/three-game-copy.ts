import copy from './three-game-public-copy.json' with { type: 'json' }
import type { GameLocale } from './localized-copy.ts'

const LOCALES: readonly GameLocale[] = [
  'fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw',
]

type ThreeGameCopy = typeof copy.fr

const COPY = copy as Record<GameLocale, ThreeGameCopy>

export function threeGameCopy(language: string | null | undefined): ThreeGameCopy {
  const locale = language?.trim().toLowerCase().split(/[-_]/)[0]
  if (!locale || !LOCALES.includes(locale as GameLocale)) {
    throw new Error(`Missing public game copy for locale "${language ?? ''}"`)
  }
  const localizedCopy = COPY[locale as GameLocale]
  if (!localizedCopy) throw new Error(`Missing public game copy for locale "${locale}"`)
  return localizedCopy
}

export function formatGameCopy(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{([^}]+)\}/g, (placeholder, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : placeholder,
  )
}

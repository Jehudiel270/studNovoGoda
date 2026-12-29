import { z } from 'zod'

export const LETTER_EXPERIENCE_STYLE_CHOICES = [
  {
    value: 'annif-rea',
    label: 'Annif Réa',
    description: 'Les lettres du prénom et du nom tournent doucement autour des anneaux.'
  },
  {
    value: 'claude-zip',
    label: 'Version Claude (ZIP)',
    description: 'La disposition de la version fournie dans le ZIP, avec des anneaux fixes.'
  }
] as const

export type LetterExperienceStyle = typeof LETTER_EXPERIENCE_STYLE_CHOICES[number]['value']

export const DEFAULT_LETTER_EXPERIENCE_STYLE: LetterExperienceStyle = 'annif-rea'

export function normalizeLetterExperienceStyle(value: unknown): LetterExperienceStyle {
  return value === 'claude-zip' ? 'claude-zip' : DEFAULT_LETTER_EXPERIENCE_STYLE
}

export const DEFAULT_GIFT_LETTER_MEANINGS: Record<string, string> = {
  A: 'Attentionnée',
  B: 'Bienveillante',
  C: 'Créative',
  D: 'Douce',
  E: 'Éblouissante',
  F: 'Formidable',
  G: 'Généreuse',
  H: 'Honnête',
  I: 'Inspirante',
  J: 'Joyeuse',
  K: 'Un kaléidoscope de bonne humeur',
  L: 'Lumineuse',
  M: 'Merveilleuse',
  N: 'Naturelle',
  O: 'Optimiste',
  P: 'Précieuse',
  Q: 'Quelqu’un d’exceptionnel',
  R: 'Rayonnante',
  S: 'Solaire',
  T: 'Talentueuse',
  U: 'Unique',
  V: 'Valeureuse',
  W: 'Wonderful, à sa façon',
  X: 'X-traordinaire',
  Y: 'Yeux pétillants et cœur immense',
  Z: 'Un zeste de magie'
}

export const giftLetterMeaningsSchema = z.record(
  z.string().regex(/^[A-Z]$/),
  z.string().trim().max(800)
).refine(meanings => Object.keys(meanings).length <= 26)

export type GiftLetterMeanings = z.infer<typeof giftLetterMeaningsSchema>

export function normalizeGiftLetterMeanings(value: unknown): GiftLetterMeanings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}

  const meanings: GiftLetterMeanings = {}
  for (const [letter, meaning] of Object.entries(value)) {
    const text = typeof meaning === 'string' ? meaning : null
    if (!/^[A-Z]$/.test(letter) || text === null) continue
    const normalized = text.trim().slice(0, 800)
    if (normalized) meanings[letter] = normalized
  }
  return meanings
}

export function resolveGiftLetterMeanings(
  name: string,
  overrides: unknown,
  defaults: unknown
): GiftLetterMeanings {
  const normalizedOverrides = normalizeGiftLetterMeanings(overrides)
  const normalizedDefaults = normalizeGiftLetterMeanings(defaults)

  return Object.fromEntries(lettersForName(name).map((letter) => [
    letter,
    normalizedOverrides[letter]
      ?? normalizedDefaults[letter]
      ?? DEFAULT_GIFT_LETTER_MEANINGS[letter]!
  ]))
}

export function lettersForName(name: string): string[] {
  const normalized = name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleUpperCase('fr')
    .replace(/[^A-Z]/g, '')
  return Array.from(new Set(normalized))
}

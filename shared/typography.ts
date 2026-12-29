export const TYPOGRAPHY_CHOICES = [
  { value: 'dm-serif-dm-sans', label: 'DM Serif Display + DM Sans · Classique' },
  { value: 'fraunces-manrope', label: 'Fraunces + Manrope · Éditorial' },
  { value: 'cormorant-plus-jakarta', label: 'Cormorant Garamond + Plus Jakarta Sans · Romantique' },
  { value: 'playfair-plex', label: 'Playfair Display + IBM Plex Sans · Littéraire' },
  { value: 'lora-outfit', label: 'Lora + Outfit · Chaleureux' },
  { value: 'bodoni-inter', label: 'Bodoni Moda + Inter · Élégant' },
  { value: 'literata-urbanist', label: 'Literata + Urbanist · Contemporain' }
] as const

export type TypographyPreset = typeof TYPOGRAPHY_CHOICES[number]['value']

export const DEFAULT_TYPOGRAPHY: TypographyPreset = 'dm-serif-dm-sans'

const fontFamilies: Record<TypographyPreset, { body: string; display: string }> = {
  'dm-serif-dm-sans': {
    body: '"DM Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"DM Serif Display", Georgia, serif'
  },
  'fraunces-manrope': {
    body: 'Manrope, Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Fraunces, Georgia, serif'
  },
  'cormorant-plus-jakarta': {
    body: '"Plus Jakarta Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Cormorant Garamond", Georgia, serif'
  },
  'playfair-plex': {
    body: '"IBM Plex Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Playfair Display", Georgia, serif'
  },
  'lora-outfit': {
    body: 'Outfit, Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Lora, Georgia, serif'
  },
  'bodoni-inter': {
    body: 'Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Bodoni Moda", Georgia, serif'
  },
  'literata-urbanist': {
    body: 'Urbanist, Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Literata, Georgia, serif'
  }
}

export function isTypographyPreset(value: string | null): value is TypographyPreset {
  return value !== null && Object.prototype.hasOwnProperty.call(fontFamilies, value)
}

export function typographyStyles(preset: TypographyPreset): Record<string, string> {
  const fonts = fontFamilies[preset]
  return {
    '--font-body': fonts.body,
    '--font-display': fonts.display
  }
}

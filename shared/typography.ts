export const TYPOGRAPHY_CHOICES = [
  { value: 'dm-serif-dm-sans', label: 'DM Serif Display + DM Sans · Classique' },
  { value: 'fraunces-manrope', label: 'Fraunces + Manrope · Éditorial' },
  { value: 'cormorant-plus-jakarta', label: 'Cormorant Garamond + Plus Jakarta Sans · Romantique' },
  { value: 'playfair-plex', label: 'Playfair Display + IBM Plex Sans · Littéraire' },
  { value: 'lora-outfit', label: 'Lora + Outfit · Chaleureux' },
  { value: 'bodoni-inter', label: 'Bodoni Moda + Inter · Élégant' },
  { value: 'literata-urbanist', label: 'Literata + Urbanist · Contemporain' },
  { value: 'space-grotesk-inter', label: 'Space Grotesk + Inter · Géométrique' },
  { value: 'outfit-cormorant', label: 'Outfit + Cormorant Garamond · Poétique' },
  { value: 'manrope-playfair', label: 'Manrope + Playfair Display · Magazine' },
  { value: 'jakarta-literata', label: 'Plus Jakarta Sans + Literata · Lecture' },
  { value: 'dm-mono-inter', label: 'DM Mono + Inter · Technique' },
  { value: 'urbanist-bodoni', label: 'Urbanist + Bodoni Moda · Raffiné' },
  { value: 'orbitron-dm-sans', label: 'Orbitron + DM Sans · Futuriste' }
] as const

export type TypographyPreset = typeof TYPOGRAPHY_CHOICES[number]['value']

export const DEFAULT_TYPOGRAPHY: TypographyPreset = 'dm-serif-dm-sans'

const fontFamilies: Record<TypographyPreset, { body: string; display: string; displayWeight: number; displayHeavyWeight: number }> = {
  'dm-serif-dm-sans': {
    body: '"DM Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"DM Serif Display", Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'fraunces-manrope': {
    body: 'Manrope, Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Fraunces, Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'cormorant-plus-jakarta': {
    body: '"Plus Jakarta Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Cormorant Garamond", Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'playfair-plex': {
    body: '"IBM Plex Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Playfair Display", Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'lora-outfit': {
    body: 'Outfit, Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Lora, Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'bodoni-inter': {
    body: 'Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Bodoni Moda", Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'literata-urbanist': {
    body: 'Urbanist, Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Literata, Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'space-grotesk-inter': {
    body: 'Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Space Grotesk", Inter, sans-serif',
    displayWeight: 600,
    displayHeavyWeight: 700
  },
  'outfit-cormorant': {
    body: 'Outfit, Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Cormorant Garamond", Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 600
  },
  'manrope-playfair': {
    body: 'Manrope, Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Playfair Display", Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 700
  },
  'jakarta-literata': {
    body: '"Plus Jakarta Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Literata, Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 700
  },
  'dm-mono-inter': {
    body: 'Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"DM Mono", monospace',
    displayWeight: 400,
    displayHeavyWeight: 500
  },
  'urbanist-bodoni': {
    body: 'Urbanist, Inter, ui-sans-serif, system-ui, sans-serif',
    display: '"Bodoni Moda", Georgia, serif',
    displayWeight: 500,
    displayHeavyWeight: 700
  },
  'orbitron-dm-sans': {
    body: '"DM Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    display: 'Orbitron, "DM Sans", sans-serif',
    displayWeight: 900,
    displayHeavyWeight: 900
  }
}

export function isTypographyPreset(value: string | null): value is TypographyPreset {
  return value !== null && Object.prototype.hasOwnProperty.call(fontFamilies, value)
}

export function typographyStyles(preset: TypographyPreset): Record<string, string> {
  const fonts = fontFamilies[preset]
  return {
    '--font-body': fonts.body,
    '--font-display': fonts.display,
    '--font-display-weight': String(fonts.displayWeight),
    '--font-display-heavy-weight': String(fonts.displayHeavyWeight)
  }
}

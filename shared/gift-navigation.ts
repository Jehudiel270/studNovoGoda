export const GIFT_NAVIGATION_POSITION_CHOICES = [
  {
    value: 'bottom',
    label: 'Barre flottante en bas',
    description: 'Le style Annif Réa : raccourcis icônes visibles au centre, hors du bouton de commandes.'
  },
  {
    value: 'top',
    label: 'Liens en haut',
    description: 'Les raccourcis restent visibles dans une barre horizontale en haut du site.'
  }
] as const

export type GiftNavigationPosition = typeof GIFT_NAVIGATION_POSITION_CHOICES[number]['value']

export const DEFAULT_GIFT_NAVIGATION_POSITION: GiftNavigationPosition = 'bottom'

export function normalizeGiftNavigationPosition(value: unknown): GiftNavigationPosition {
  return value === 'top' ? 'top' : DEFAULT_GIFT_NAVIGATION_POSITION
}

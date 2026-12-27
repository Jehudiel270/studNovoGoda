export const INTRO_ANIMATION_CHOICES = [
  { value: 'cinematic-seal', label: 'Sceau cinématique', description: 'Un sceau s’ouvre, avec une pluie de lumière.', icon: 'i-lucide-sparkles' },
  { value: 'fireworks', label: 'Feux d’artifice', description: 'Une révélation festive en éclats lumineux.', icon: 'i-lucide-party-popper' },
  { value: 'stardust', label: 'Poussière d’étoiles', description: 'Une apparition douce, ponctuée d’étincelles.', icon: 'i-lucide-stars' },
  { value: 'soft-focus', label: 'Fondu velouté', description: 'Le message se dévoile dans un halo délicat.', icon: 'i-lucide-scan-eye' },
  { value: 'snowfall', label: 'Neige de lumière', description: 'Quelques flocons accompagnent l’ouverture.', icon: 'i-lucide-snowflake' },
  { value: 'crt-reveal', label: 'Cinéma CRT', description: 'Lettres révélées, balayage lumineux et glitch rétro, dans l’esprit Carrelfolio.', icon: 'i-lucide-tv-minimal' },
  { value: 'paper-unfold', label: 'Lettre dépliée', description: 'Une invitation s’ouvre comme une lettre précieuse.', icon: 'i-lucide-mail-open' },
  { value: 'aurora-wave', label: 'Aurore ondoyante', description: 'Un halo coloré traverse le message en douceur.', icon: 'i-lucide-orbit' },
  { value: 'petal-bloom', label: 'Éclosion florale', description: 'Le titre éclot au centre d’un jardin lumineux.', icon: 'i-lucide-flower-2' },
  { value: 'heart-orbit', label: 'Constellation de cœurs', description: 'Des points lumineux dessinent une orbite autour du message.', icon: 'i-lucide-heart' },
  { value: 'none', label: 'Sans animation', description: 'Une transition discrète, sans effet festif.', icon: 'i-lucide-move-right' }
] as const

export type IntroAnimation = typeof INTRO_ANIMATION_CHOICES[number]['value']

export const DEFAULT_INTRO_ANIMATION: IntroAnimation = 'cinematic-seal'

export type IntroAnimationControl = {
  key: string
  label: string
  description: string
  min: number
  max: number
  step: number
  defaultValue: number
  unit?: string
  cssUnit?: string
}

export const INTRO_ANIMATION_CONTROLS: Record<IntroAnimation, IntroAnimationControl[]> = {
  'cinematic-seal': [
    { key: 'sealScale', label: 'Échelle du sceau', description: 'Ajuste la présence du médaillon dans la scène.', min: 70, max: 140, step: 1, defaultValue: 100, unit: '%', cssUnit: '%' },
    { key: 'revealDistance', label: 'Amplitude du dévoilement', description: 'Règle la distance parcourue par le message.', min: 8, max: 48, step: 1, defaultValue: 24, unit: ' px', cssUnit: 'px' }
  ],
  fireworks: [
    { key: 'burstCount', label: 'Nombre de gerbes', description: 'Détermine le nombre de foyers lumineux visibles.', min: 1, max: 6, step: 1, defaultValue: 3, unit: ' gerbes' },
    { key: 'sparkSpread', label: 'Ouverture des éclats', description: 'Élargit ou resserre les faisceaux lumineux.', min: 40, max: 150, step: 1, defaultValue: 100, unit: '%', cssUnit: '%' }
  ],
  stardust: [
    { key: 'starCount', label: 'Nombre d’étoiles', description: 'Choisit la densité du champ scintillant.', min: 12, max: 80, step: 2, defaultValue: 36, unit: ' étoiles' },
    { key: 'driftDistance', label: 'Dérive des étoiles', description: 'Règle la hauteur de leur trajectoire.', min: 10, max: 100, step: 1, defaultValue: 42, unit: ' px', cssUnit: 'px' }
  ],
  'soft-focus': [
    { key: 'focusBlur', label: 'Flou de départ', description: 'Dose la douceur du fondu initial.', min: 0, max: 24, step: 1, defaultValue: 12, unit: ' px', cssUnit: 'px' },
    { key: 'glowStrength', label: 'Intensité du halo', description: 'Renforce ou atténue la lumière derrière le texte.', min: 0, max: 100, step: 1, defaultValue: 54, unit: '%' }
  ],
  snowfall: [
    { key: 'snowCount', label: 'Flocons visibles', description: 'Ajuste le nombre de flocons dans la scène.', min: 8, max: 64, step: 2, defaultValue: 28, unit: ' flocons' },
    { key: 'windDirection', label: 'Vent latéral', description: 'Oriente la chute vers la gauche ou vers la droite.', min: -100, max: 100, step: 1, defaultValue: 12, unit: '%', cssUnit: '%' }
  ],
  'crt-reveal': [],
  'paper-unfold': [
    { key: 'foldAngle', label: 'Angle du pli', description: 'Choisit l’ampleur avec laquelle la lettre se déplie.', min: 15, max: 75, step: 1, defaultValue: 48, unit: '°', cssUnit: 'deg' },
    { key: 'paperDepth', label: 'Ombre du papier', description: 'Accentue le relief de l’invitation.', min: 0, max: 100, step: 1, defaultValue: 48, unit: '%', cssUnit: '%' }
  ],
  'aurora-wave': [
    { key: 'waveWidth', label: 'Largeur de l’aurore', description: 'Étire ou resserre le ruban lumineux.', min: 30, max: 150, step: 1, defaultValue: 82, unit: '%', cssUnit: '%' },
    { key: 'waveGlow', label: 'Lueur de l’aurore', description: 'Règle le flou et la présence des couleurs.', min: 0, max: 100, step: 1, defaultValue: 62, unit: '%' }
  ],
  'petal-bloom': [
    { key: 'petalCount', label: 'Nombre de pétales', description: 'Compose une floraison légère ou généreuse.', min: 5, max: 28, step: 1, defaultValue: 12, unit: ' pétales' },
    { key: 'bloomScale', label: 'Échelle de l’éclosion', description: 'Ajuste l’ampleur de la fleur au centre.', min: 70, max: 150, step: 1, defaultValue: 112, unit: '%', cssUnit: '%' }
  ],
  'heart-orbit': [
    { key: 'orbitCount', label: 'Cœurs en orbite', description: 'Définit le nombre de satellites autour du sceau.', min: 2, max: 12, step: 1, defaultValue: 6, unit: ' cœurs' },
    { key: 'orbitRadius', label: 'Rayon orbital', description: 'Écarte ou rapproche les points du centre.', min: 40, max: 140, step: 1, defaultValue: 80, unit: ' px', cssUnit: 'px' }
  ],
  none: []
}

export function introAnimationCssVariables(
  animation: IntroAnimation,
  values: Record<string, Record<string, number>>
): Record<string, string> {
  const ratios = new Set(['sealScale', 'bloomScale', 'sparkSpread', 'glowStrength', 'waveGlow', 'scanlineDepth'])
  return Object.fromEntries(INTRO_ANIMATION_CONTROLS[animation].map((control) => {
    const value = values[animation]?.[control.key] ?? control.defaultValue
    const cssValue = ratios.has(control.key)
      ? String(value / 100)
      : control.key === 'driftDistance'
        ? `${-value}px`
        : `${value}${control.cssUnit ?? ''}`
    const key = control.key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)
    return [`--scene-${key}`, cssValue]
  }))
}

export function isIntroAnimation(value: string | null): value is IntroAnimation {
  return value !== null && INTRO_ANIMATION_CHOICES.some(choice => choice.value === value)
}

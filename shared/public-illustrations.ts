export const PUBLIC_ILLUSTRATIONS = [
  { id: 'heart-note', model: 'rose-heart' },
  { id: 'balloon', model: 'floating-balloon' },
  { id: 'envelope', model: 'sealed-letter' },
  { id: 'cake', model: 'berry-cake' },
  { id: 'blossom', model: 'petal-bloom' },
  { id: 'crescent-moon', model: 'moonstone' },
  { id: 'camera', model: 'celestial-camera' },
  { id: 'storybook', model: 'open-storybook' },
  { id: 'wishing-star', model: 'comet-star' },
  { id: 'lantern', model: 'glass-lantern' },
  { id: 'paper-plane', model: 'paper-airplane' },
  { id: 'orbit-planet', model: 'ringed-world' },
  { id: 'trophy', model: 'little-trophy' },
  { id: 'key', model: 'starlight-key' },
  { id: 'leaf', model: 'silver-leaf' },
  { id: 'music-note', model: 'music-chime' },
  { id: 'snowflake', model: 'winter-snowflake' },
  { id: 'seashell', model: 'ocean-shell' },
  { id: 'puzzle', model: 'puzzle-gem' },
  { id: 'little-house', model: 'storybook-house' },
  { id: 'fireworks', model: 'firework-burst' },
  { id: 'candle', model: 'wish-candle' },
  { id: 'hot-air-balloon', model: 'sky-balloon' },
  { id: 'sailboat', model: 'sailing-boat' },
  { id: 'flower-bouquet', model: 'flower-bouquet' }
] as const

export type PublicIllustration = typeof PUBLIC_ILLUSTRATIONS[number]

const THEME_ILLUSTRATIONS: Record<string, PublicIllustration['id']> = {
  'night-gold': 'envelope',
  snow: 'snowflake',
  aurora: 'orbit-planet',
  'city-fireworks': 'fireworks',
  festive: 'cake',
  'pixel-retro': 'puzzle',
  neon: 'music-note',
  galaxy: 'orbit-planet',
  minimal: 'crescent-moon',
  'art-deco': 'trophy',
  chalet: 'candle',
  lanterns: 'lantern',
  floral: 'flower-bouquet',
  illustrated: 'storybook',
  tropical: 'flower-bouquet',
  'warm-textile': 'leaf',
  storybook: 'storybook',
  coastal: 'sailboat',
  cottagecore: 'little-house',
  'botanical-night': 'leaf',
  'rose-gold': 'heart-note',
  sakura: 'blossom',
  celestial: 'wishing-star',
  'deep-ocean': 'seashell',
  terracotta: 'candle',
  'lavender-mist': 'blossom',
  'midnight-blue': 'crescent-moon',
  'candy-pop': 'cake',
  'coffee-paper': 'candle',
  'ink-sketch': 'storybook',
  'golden-hour': 'balloon',
  watercolor: 'blossom'
}

export function getPublicIllustrationForTheme(theme: string | undefined): PublicIllustration {
  const id = THEME_ILLUSTRATIONS[theme ?? 'night-gold'] ?? 'envelope'
  return PUBLIC_ILLUSTRATIONS.find(illustration => illustration.id === id) ?? PUBLIC_ILLUSTRATIONS[0]!
}

export function getPublicIllustrationForSection(kind: string): PublicIllustration {
  const sectionIllustrations: Record<string, PublicIllustration['id']> = {
    gallery: 'camera',
    letters: 'heart-note',
    voyage: 'sailboat',
    games: 'puzzle',
    algorithms: 'key',
    reply: 'paper-plane'
  }
  const id = sectionIllustrations[kind] ?? 'wishing-star'
  return PUBLIC_ILLUSTRATIONS.find(illustration => illustration.id === id) ?? PUBLIC_ILLUSTRATIONS[0]!
}

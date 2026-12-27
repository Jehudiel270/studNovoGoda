import { z } from 'zod'

export const GIFT_GAME_IDS = [
  'memory-game',
  'terminal-puzzle',
  'love-quiz',
  'heart-tap',
  'constellation-studio',
  'orbit-landing',
  'phishing-detective',
  'password-lab',
  'cipher-breaker',
  'simon-bougies',
  'memory-cadeaux',
  'gateau-etages',
  'allume-gateau',
  'pop-ballons',
  'taquin-illustre',
  'mots-meles',
  'plus-ou-moins',
  'pile-a-l-heure',
  'chasse-differences',
  'gobelets',
  'sudoku-couleurs',
  'tri-couleurs',
  'vrai-faux',
  'serpent-gourmand',
  'chasseur-bugs',
  'bougies-binaires',
  'portes-logiques',
  'code-couleur',
  'phishing-ou-cadeau',
  'mot-de-passe-or',
  'mini-ctf',
  'casse-coffre',
  'pare-feu',
  'seuil-rentabilite',
  'pareto-80-20',
  'bon-indicateur',
  'entonnoir-conversion',
  'devine-tendance',
  'correlation-causalite',
  'donnees-propres',
  'sql-blocs',
  'swot-express',
  'cinq-pourquoi',
  'sprint-planning',
  'matrice-risques'
] as const

export type GiftGameId = typeof GIFT_GAME_IDS[number]
export type LegacyGiftGameId = 'constellation' | 'memory' | 'sliding-puzzle' | 'word-search'
export type WordSearchDifficulty = 'easy' | 'all-directions'

const acceptedGameIds = [...GIFT_GAME_IDS, 'constellation', 'memory', 'sliding-puzzle', 'word-search'] as const
const legacyGameIds: Record<LegacyGiftGameId, GiftGameId> = {
  constellation: 'constellation-studio',
  memory: 'memory-cadeaux',
  'sliding-puzzle': 'taquin-illustre',
  'word-search': 'mots-meles'
}

export const giftGameIdSchema = z.enum(acceptedGameIds).transform((id) => {
  if (isGiftGameId(id)) return id
  if (id in legacyGameIds) return legacyGameIds[id as LegacyGiftGameId]
  throw new Error(`Identifiant de jeu non pris en charge : ${id}`)
})

export interface GiftGameSettings {
  enabledGames: GiftGameId[]
  activitySettings: GiftGameActivitySettings
  /** Legacy fields are retained so existing site content and integrations keep working. */
  memoryPairs: 4 | 6 | 8
  puzzleSide: 3 | 4
  wordSearchSize: 10 | 12
  wordSearchDifficulty: WordSearchDifficulty
}

export interface GiftGameActivitySettings {
  'allume-gateau': '3' | '4' | '5'
  'bougies-binaires': '5' | '6' | '8'
  'casse-coffre': 'facile' | 'moyen' | 'difficile'
  'memory-cadeaux': '4' | '6' | '8'
  'mots-meles': '10-easy' | '10-all-directions' | '12-easy' | '12-all-directions'
  'plus-ou-moins': '50' | '100' | '1000'
  'pop-ballons': '8' | '12' | '16'
  'sudoku-couleurs': '6' | '8' | '10'
  'taquin-illustre': '3' | '4'
  'tri-couleurs': '4' | '5' | '6'
}

type GiftGameActivitySettingDefinitionMap = {
  [K in keyof GiftGameActivitySettings]: {
    label: string
    options: readonly { value: GiftGameActivitySettings[K], label: string }[]
  }
}

export const GIFT_GAME_ACTIVITY_SETTING_DEFINITIONS = {
  'allume-gateau': {
    label: 'Taille de la grille',
    options: [{ value: '3', label: '3 × 3 · petit' }, { value: '4', label: '4 × 4 · moyen' }, { value: '5', label: '5 × 5 · grand' }]
  },
  'bougies-binaires': {
    label: 'Nombre de bougies',
    options: [{ value: '5', label: '5 bougies · facile' }, { value: '6', label: '6 bougies · moyen' }, { value: '8', label: '8 bougies · difficile' }]
  },
  'casse-coffre': {
    label: 'Niveau du coffre',
    options: [{ value: 'facile', label: 'Facile · 4 clés' }, { value: 'moyen', label: 'Moyen · 4 clés' }, { value: 'difficile', label: 'Difficile · 5 clés' }]
  },
  'memory-cadeaux': {
    label: 'Nombre de paires',
    options: [{ value: '4', label: '4 paires · détendu' }, { value: '6', label: '6 paires · classique' }, { value: '8', label: '8 paires · défi' }]
  },
  'mots-meles': {
    label: 'Grille et directions',
    options: [{ value: '10-easy', label: '10 × 10 · horizontal et vertical' }, { value: '10-all-directions', label: '10 × 10 · huit directions' }, { value: '12-easy', label: '12 × 12 · horizontal et vertical' }, { value: '12-all-directions', label: '12 × 12 · huit directions' }]
  },
  'plus-ou-moins': {
    label: 'Intervalle du nombre secret',
    options: [{ value: '50', label: '1 à 50 · 6 essais' }, { value: '100', label: '1 à 100 · 7 essais' }, { value: '1000', label: '1 à 1 000 · 10 essais' }]
  },
  'pop-ballons': {
    label: 'Nombre de ballons',
    options: [{ value: '8', label: '8 ballons · facile' }, { value: '12', label: '12 ballons · moyen' }, { value: '16', label: '16 ballons · difficile' }]
  },
  'sudoku-couleurs': {
    label: 'Cases à compléter',
    options: [{ value: '6', label: '6 cases · facile' }, { value: '8', label: '8 cases · moyen' }, { value: '10', label: '10 cases · difficile' }]
  },
  'taquin-illustre': {
    label: 'Taille du puzzle',
    options: [{ value: '3', label: '3 × 3 · accessible' }, { value: '4', label: '4 × 4 · expert' }]
  },
  'tri-couleurs': {
    label: 'Nombre de couleurs',
    options: [{ value: '4', label: '4 couleurs · facile' }, { value: '5', label: '5 couleurs · moyen' }, { value: '6', label: '6 couleurs · difficile' }]
  }
} as const satisfies GiftGameActivitySettingDefinitionMap

const defaultActivitySettings: GiftGameActivitySettings = {
  'allume-gateau': '3',
  'bougies-binaires': '5',
  'casse-coffre': 'facile',
  'memory-cadeaux': '6',
  'mots-meles': '10-easy',
  'plus-ou-moins': '100',
  'pop-ballons': '8',
  'sudoku-couleurs': '6',
  'taquin-illustre': '3',
  'tri-couleurs': '4'
}

type GiftGameActivitySettingSchemas = {
  [K in keyof GiftGameActivitySettings]: z.ZodType<GiftGameActivitySettings[K]>
}

const activitySettingSchemas: GiftGameActivitySettingSchemas = {
  'allume-gateau': z.enum(['3', '4', '5']).catch('3').default('3'),
  'bougies-binaires': z.enum(['5', '6', '8']).catch('5').default('5'),
  'casse-coffre': z.enum(['facile', 'moyen', 'difficile']).catch('facile').default('facile'),
  'memory-cadeaux': z.enum(['4', '6', '8']).catch('6').default('6'),
  'mots-meles': z.enum(['10-easy', '10-all-directions', '12-easy', '12-all-directions']).catch('10-easy').default('10-easy'),
  'plus-ou-moins': z.enum(['50', '100', '1000']).catch('100').default('100'),
  'pop-ballons': z.enum(['8', '12', '16']).catch('8').default('8'),
  'sudoku-couleurs': z.enum(['6', '8', '10']).catch('6').default('6'),
  'taquin-illustre': z.enum(['3', '4']).catch('3').default('3'),
  'tri-couleurs': z.enum(['4', '5', '6']).catch('4').default('4')
}

const legacyDefaultEnabledGames: GiftGameId[] = ['constellation-studio', 'memory-cadeaux', 'taquin-illustre', 'mots-meles']

export const DEFAULT_GIFT_GAME_SETTINGS: GiftGameSettings = {
  enabledGames: [...GIFT_GAME_IDS],
  activitySettings: { ...defaultActivitySettings },
  memoryPairs: 6,
  puzzleSide: 3,
  wordSearchSize: 10,
  wordSearchDifficulty: 'easy'
}

export const giftGameSettingsSchema = z.object({
  enabledGames: z.array(giftGameIdSchema).max(GIFT_GAME_IDS.length).default([...DEFAULT_GIFT_GAME_SETTINGS.enabledGames])
    .refine(games => new Set(games).size === games.length, 'Chaque activité ne peut être sélectionnée qu’une fois.')
    .transform(games => [...new Set(games)]),
  activitySettings: z.object(activitySettingSchemas).default({ ...defaultActivitySettings }),
  memoryPairs: z.union([z.literal(4), z.literal(6), z.literal(8)]).default(DEFAULT_GIFT_GAME_SETTINGS.memoryPairs),
  puzzleSide: z.union([z.literal(3), z.literal(4)]).default(DEFAULT_GIFT_GAME_SETTINGS.puzzleSide),
  wordSearchSize: z.union([z.literal(10), z.literal(12)]).default(DEFAULT_GIFT_GAME_SETTINGS.wordSearchSize),
  wordSearchDifficulty: z.enum(['easy', 'all-directions']).default(DEFAULT_GIFT_GAME_SETTINGS.wordSearchDifficulty)
})

export function isGiftGameId(value: unknown): value is GiftGameId {
  return typeof value === 'string' && GIFT_GAME_IDS.some(id => id === value)
}

export function normalizeGiftGameSettings(value: unknown): GiftGameSettings {
  if (value === undefined || value === null) {
    return {
      ...DEFAULT_GIFT_GAME_SETTINGS,
      enabledGames: [...legacyDefaultEnabledGames],
      activitySettings: { ...defaultActivitySettings }
    }
  }

  const parsed = giftGameSettingsSchema.safeParse(value)
  if (!parsed.success) {
    return {
      ...DEFAULT_GIFT_GAME_SETTINGS,
      enabledGames: [...legacyDefaultEnabledGames],
      activitySettings: { ...defaultActivitySettings }
    }
  }

  const source = typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}
  const suppliedSettings = typeof source.activitySettings === 'object' && source.activitySettings !== null
    ? source.activitySettings as Record<string, unknown>
    : {}
  const activitySettings: GiftGameActivitySettings = {
    ...defaultActivitySettings,
    ...parsed.data.activitySettings
  }

  if (!Object.prototype.hasOwnProperty.call(suppliedSettings, 'memory-cadeaux')) activitySettings['memory-cadeaux'] = String(parsed.data.memoryPairs) as GiftGameActivitySettings['memory-cadeaux']
  if (!Object.prototype.hasOwnProperty.call(suppliedSettings, 'taquin-illustre')) activitySettings['taquin-illustre'] = String(parsed.data.puzzleSide) as GiftGameActivitySettings['taquin-illustre']
  if (!Object.prototype.hasOwnProperty.call(suppliedSettings, 'mots-meles')) {
    activitySettings['mots-meles'] = parsed.data.wordSearchSize === 12
      ? parsed.data.wordSearchDifficulty === 'easy' ? '12-easy' : '12-all-directions'
      : parsed.data.wordSearchDifficulty === 'all-directions' ? '10-all-directions' : '10-easy'
  }

  return {
    ...parsed.data,
    activitySettings,
    memoryPairs: Number(activitySettings['memory-cadeaux']) as GiftGameSettings['memoryPairs'],
    puzzleSide: Number(activitySettings['taquin-illustre']) as GiftGameSettings['puzzleSide'],
    wordSearchSize: activitySettings['mots-meles'].startsWith('12') ? 12 : 10,
    wordSearchDifficulty: activitySettings['mots-meles'].endsWith('-easy') ? 'easy' : 'all-directions'
  }
}

import type { AsyncComponentLoader } from 'vue'
import { games, gamesForLocale } from './rea-games.ts'
import { CATEGORY_LABELS as MINI_CATEGORY_LABELS, MINI_GAMES, localizedMiniGameCopy, miniGameCategoryLabel } from './mini-jeux.ts'
import { ANALYSTE_GAMES, CATEGORY_LABELS as ANALYSTE_CATEGORY_LABELS, analysteCategoryLabel, localizedAnalysteGameCopy } from './analyste-jeux.ts'
import { GIFT_GAME_IDS, isGiftGameId, type GiftGameId } from '../../shared/game-experience.ts'
import { publicExperienceText } from '../../shared/public-experience-copy.ts'

export type GiftGameCategory = 'coeur' | 'fete' | 'geek' | 'cyber' | 'analyste'
export type GiftGameKind = 'main' | 'mini' | 'analyste'

export interface GiftGameOption {
  id: GiftGameId
  title: string
  description: string
  icon: string
  category: GiftGameCategory
  categoryLabel: string
  kind: GiftGameKind
  loader: AsyncComponentLoader
}

const mainGameLoaders: Record<string, AsyncComponentLoader> = {
  'memory-game': () => import('../components/rea-games/games/MemoryGame.vue'),
  'terminal-puzzle': () => import('../components/rea-games/games/TerminalPuzzle.vue'),
  'love-quiz': () => import('../components/rea-games/games/LoveQuiz.vue'),
  'heart-tap': () => import('../components/rea-games/games/HeartTap.vue'),
  'constellation-studio': () => import('../components/rea-games/games/ConstellationStudio.vue'),
  'orbit-landing': () => import('../components/rea-games/games/OrbitLanding.vue'),
  'phishing-detective': () => import('../components/rea-games/games/CyberSecurityQuiz.vue'),
  'password-lab': () => import('../components/rea-games/games/CyberSecurityQuiz.vue'),
  'cipher-breaker': () => import('../components/rea-games/games/CyberSecurityQuiz.vue')
}

const mainGameIcons: Record<string, string> = {
  'memory-game': 'i-lucide-sparkles',
  'terminal-puzzle': 'i-lucide-terminal-square',
  'love-quiz': 'i-lucide-brain-circuit',
  'heart-tap': 'i-lucide-heart',
  'constellation-studio': 'i-lucide-orbit',
  'orbit-landing': 'i-lucide-target',
  'phishing-detective': 'i-lucide-shield-alert',
  'password-lab': 'i-lucide-key-round',
  'cipher-breaker': 'i-lucide-scan-search'
}

const miniGameIcons: Record<string, string> = {
  'simon-bougies': 'i-mdi-candle',
  'memory-cadeaux': 'i-lucide-gift',
  'gateau-etages': 'i-lucide-cake-slice',
  'allume-gateau': 'i-lucide-flame',
  'pop-ballons': 'i-lucide-balloon',
  'taquin-illustre': 'i-lucide-puzzle',
  'mots-meles': 'i-lucide-search',
  'plus-ou-moins': 'i-lucide-target',
  'pile-a-l-heure': 'i-lucide-timer',
  'chasse-differences': 'i-lucide-scan-search',
  'gobelets': 'i-lucide-cup-soda',
  'sudoku-couleurs': 'i-lucide-grid-3x3',
  'tri-couleurs': 'i-lucide-palette',
  'vrai-faux': 'i-lucide-circle-help',
  'serpent-gourmand': 'i-game-icons-snake',
  'chasseur-bugs': 'i-lucide-bug',
  'bougies-binaires': 'i-lucide-binary',
  'portes-logiques': 'i-lucide-circuit-board',
  'code-couleur': 'i-lucide-palette',
  'phishing-ou-cadeau': 'i-lucide-mail-warning',
  'mot-de-passe-or': 'i-lucide-key-round',
  'mini-ctf': 'i-lucide-flag',
  'casse-coffre': 'i-lucide-lock-keyhole',
  'pare-feu': 'i-lucide-shield-check'
}

function requireGiftGameId(value: string): GiftGameId {
  if (!isGiftGameId(value)) throw new Error(`Jeu de référence inconnu : ${value}`)
  return value
}

const mainGameOptions: GiftGameOption[] = games.map((game) => {
  const id = requireGiftGameId(game.id)
  return {
    ...game,
    id,
    icon: mainGameIcons[game.id] ?? game.icon,
    category: ['phishing-detective', 'password-lab', 'cipher-breaker'].includes(game.id) ? 'cyber' : 'coeur',
    categoryLabel: ['phishing-detective', 'password-lab', 'cipher-breaker'].includes(game.id) ? 'Cybersécurité' : game.accent,
    kind: 'main',
    loader: mainGameLoaders[game.id]!
  }
})

const miniGameOptions: GiftGameOption[] = MINI_GAMES.map(game => ({
  id: requireGiftGameId(game.slug),
  title: game.title,
  description: game.description,
  icon: miniGameIcons[game.slug] ?? 'i-lucide-gamepad-2',
  category: game.category,
  categoryLabel: MINI_CATEGORY_LABELS[game.category],
  kind: 'mini',
  loader: game.loader
}))

const analystGameOptions: GiftGameOption[] = ANALYSTE_GAMES.map(game => ({
  id: requireGiftGameId(game.slug),
  title: game.title,
  description: game.description,
  icon: 'i-lucide-briefcase-business',
  category: 'analyste',
  categoryLabel: ANALYSTE_CATEGORY_LABELS[game.category],
  kind: 'analyste',
  loader: game.loader
}))

export const GIFT_GAME_CATALOG: GiftGameOption[] = [
  ...mainGameOptions,
  ...miniGameOptions,
  ...analystGameOptions
]

export function localizedGiftGameCatalog(language: string | null | undefined): GiftGameOption[] {
  const mainGames = new Map(gamesForLocale(language).map(game => [game.id, game]))
  const miniGames = new Map(MINI_GAMES.map(game => [game.slug, localizedMiniGameCopy(game, language)]))
  const analystGames = new Map(ANALYSTE_GAMES.map(game => [game.slug, localizedAnalysteGameCopy(game, language)]))

  return GIFT_GAME_CATALOG.map((game) => {
    if (game.kind === 'main') {
      const localized = mainGames.get(game.id)
      return {
        ...game,
        title: localized?.title ?? game.title,
        description: localized?.description ?? game.description,
        categoryLabel: game.category === 'cyber'
          ? publicExperienceText(language, 'cybersecurity')
          : localized?.accent ?? game.categoryLabel
      }
    }

    if (game.kind === 'mini') {
      const source = MINI_GAMES.find(item => item.slug === game.id)
      const localized = miniGames.get(game.id)
      return {
        ...game,
        title: localized?.title ?? game.title,
        description: localized?.description ?? game.description,
        categoryLabel: source ? miniGameCategoryLabel(source.category, language) : game.categoryLabel
      }
    }

    const source = ANALYSTE_GAMES.find(item => item.slug === game.id)
    const localized = analystGames.get(game.id)
    return {
      ...game,
      title: localized?.title ?? game.title,
      description: localized?.description ?? game.description,
      categoryLabel: source ? analysteCategoryLabel(source.category, language) : game.categoryLabel
    }
  })
}

if (mainGameOptions.length !== 9
  || miniGameOptions.length !== 24
  || analystGameOptions.length !== 12
  || GIFT_GAME_CATALOG.length !== GIFT_GAME_IDS.length
  || new Set(GIFT_GAME_CATALOG.map(game => game.id)).size !== GIFT_GAME_IDS.length
  || GIFT_GAME_IDS.some(id => !GIFT_GAME_CATALOG.some(game => game.id === id))) {
  throw new Error('Le catalogue Réa des jeux est incomplet ou contient des identifiants en double.')
}

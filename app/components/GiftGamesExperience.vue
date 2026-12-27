<script setup lang="ts">
import { computed, defineAsyncComponent, provide, ref, watch } from 'vue'
import GameMenu from './rea-games/GameMenu.vue'
import GameShell from './rea-games/GameShell.vue'
import MemoryGame from './rea-games/games/MemoryGame.vue'
import TerminalPuzzle from './rea-games/games/TerminalPuzzle.vue'
import LoveQuiz from './rea-games/games/LoveQuiz.vue'
import HeartTap from './rea-games/games/HeartTap.vue'
import ConstellationStudio from './rea-games/games/ConstellationStudio.vue'
import OrbitLanding from './rea-games/games/OrbitLanding.vue'
import CyberSecurityQuiz, { type CyberGameId } from './rea-games/games/CyberSecurityQuiz.vue'
import { games } from '../data/rea-games'
import { findMiniGame } from '../data/mini-jeux'
import { findAnalysteGame } from '../data/analyste-jeux'
import { localizedGiftGameCatalog } from '../data/gift-game-catalog'
import { DEFAULT_GIFT_GAME_SETTINGS, normalizeGiftGameSettings, type GiftGameId, type GiftGameSettings } from '#shared/game-experience'
import { publicExperienceText, type PublicExperienceCopyKey } from '#shared/public-experience-copy'

const props = withDefaults(defineProps<{
  enabledGameIds: readonly GiftGameId[]
  embedded?: boolean
  initialGameId?: GiftGameId | null
  gameSettings?: GiftGameSettings
  language?: string
}>(), {
  embedded: false,
  initialGameId: null,
  gameSettings: () => DEFAULT_GIFT_GAME_SETTINGS,
  language: 'fr'
})
provide('gift-public-language', computed(() => props.language))
const emit = defineEmits<{ selectGame: [id: GiftGameId | null] }>()
const route = useRoute()
const router = useRouter()
const embeddedGameId = ref(props.initialGameId ?? '')
const selectedGameId = computed(() => props.embedded ? embeddedGameId.value : String(route.query.game ?? ''))
const enabledCatalog = computed(() => localizedGiftGameCatalog(props.language).filter(game => props.enabledGameIds.includes(game.id)))
const selectedGame = computed(() => games.find(game => game.id === selectedGameId.value) ?? null)
const selectedMiniGame = computed(() => findMiniGame(selectedGameId.value) ?? null)
const selectedAnalysteGame = computed(() => findAnalysteGame(selectedGameId.value) ?? null)
const activeGame = computed(() => enabledCatalog.value.find(game => game.id === selectedGameId.value))
const settings = computed(() => normalizeGiftGameSettings(props.gameSettings ?? DEFAULT_GIFT_GAME_SETTINGS))
const gameSequence = computed(() => enabledCatalog.value.map(game => ({ id: game.id, title: game.title })))
const selectedGameIndex = computed(() => gameSequence.value.findIndex(game => game.id === selectedGameId.value))
const previousGame = computed(() => gameSequence.value[(selectedGameIndex.value - 1 + gameSequence.value.length) % gameSequence.value.length]!)
const nextGame = computed(() => gameSequence.value[(selectedGameIndex.value + 1) % gameSequence.value.length]!)
const miniGameComponent = computed(() => selectedMiniGame.value ? defineAsyncComponent(selectedMiniGame.value.loader) : null)
const analysteGameComponent = computed(() => selectedAnalysteGame.value ? defineAsyncComponent(selectedAnalysteGame.value.loader) : null)
const miniGameProps = computed(() => {
  switch (selectedMiniGame.value?.slug) {
    case 'allume-gateau': return { initialLevel: settings.value.activitySettings['allume-gateau'] }
    case 'bougies-binaires': return { initialLevel: settings.value.activitySettings['bougies-binaires'] }
    case 'casse-coffre': return { initialLevel: settings.value.activitySettings['casse-coffre'] }
    case 'memory-cadeaux': return { pairs: Number(settings.value.activitySettings['memory-cadeaux']) as 4 | 6 | 8 }
    case 'mots-meles': {
      const wordSearch = settings.value.activitySettings['mots-meles']
      return { size: wordSearch.startsWith('12') ? 12 : 10, difficulty: wordSearch === '10-easy' ? 'easy' : 'all-directions' }
    }
    case 'plus-ou-moins': return { initialLevel: settings.value.activitySettings['plus-ou-moins'] }
    case 'pop-ballons': return { initialLevel: settings.value.activitySettings['pop-ballons'] }
    case 'sudoku-couleurs': return { initialLevel: settings.value.activitySettings['sudoku-couleurs'] }
    case 'taquin-illustre': return { side: Number(settings.value.activitySettings['taquin-illustre']) as 3 | 4 }
    case 'tri-couleurs': return { initialLevel: settings.value.activitySettings['tri-couleurs'] }
    default: return {}
  }
})
const cyberGameIds: CyberGameId[] = ['phishing-detective', 'password-lab', 'cipher-breaker']
const selectedCyberGameId = computed(() => cyberGameIds.find(id => id === selectedGame.value?.id) ?? null)
const gameScore = ref(0)
const isAnalystGame = computed(() => selectedAnalysteGame.value !== null)
const t = (key: PublicExperienceCopyKey, ...values: (string | number)[]) => publicExperienceText(props.language, key, ...values)
const pageTitle = computed(() => activeGame.value?.title ?? t('games'))

useHead({ title: pageTitle })

function setGame(id?: GiftGameId) {
  gameScore.value = 0
  if (props.embedded) {
    embeddedGameId.value = id ?? ''
    emit('selectGame', id ?? null)
    return Promise.resolve()
  }
  const query = { ...route.query }
  if (id) query.game = id
  else delete query.game
  return router.push({ path: route.path, query })
}

function resetSelection() {
  void setGame()
}

function selectGame(id: GiftGameId) {
  void setGame(id)
}

watch(() => props.initialGameId, (id) => {
  if (props.embedded) embeddedGameId.value = id ?? ''
})
</script>

<template>
  <section class="gift-games" :class="{ 'analyst-page': isAnalystGame }" :aria-label="t('games')">
    <div v-if="!activeGame" class="mx-auto w-full max-w-6xl">
      <GameMenu
        :enabled-game-ids="props.enabledGameIds"
        :embedded="props.embedded"
        :language="props.language"
        @select="selectGame"
      />
    </div>

    <div v-else class="mx-auto w-full max-w-6xl">
      <nav class="mb-5 flex items-center justify-between gap-3" :aria-label="t('gamesNavigation')">
        <button
          type="button"
          class="rounded-lg px-2 py-2 text-sm text-pink-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
          @click="resetSelection"
        >
          ← {{ t('allGames') }}
        </button>
        <span class="flex gap-2">
          <button
            type="button"
            class="rounded-lg px-2 py-2 text-sm text-pink-100 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
            :aria-label="t('previousGame', previousGame.title)"
            @click="selectGame(previousGame.id)"
          >
            ‹ {{ t('previous') }}
          </button>
          <button
            type="button"
            class="rounded-lg px-2 py-2 text-sm text-pink-100 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
            :aria-label="t('nextGame', nextGame.title)"
            @click="selectGame(nextGame.id)"
          >
            {{ t('next') }} ›
          </button>
        </span>
      </nav>

      <GameShell
        v-if="selectedGame"
        :key="selectedGame.id"
        :title="selectedGame.title"
        :subtitle="selectedGame.description"
        :score="gameScore"
        :show-score="true"
        @back="resetSelection"
        @replay="resetSelection"
      >
        <MemoryGame v-if="selectedGame.id === 'memory-game'" />
        <TerminalPuzzle v-else-if="selectedGame.id === 'terminal-puzzle'" />
        <LoveQuiz v-else-if="selectedGame.id === 'love-quiz'" />
        <HeartTap v-else-if="selectedGame.id === 'heart-tap'" />
        <ConstellationStudio v-else-if="selectedGame.id === 'constellation-studio'" />
        <OrbitLanding v-else-if="selectedGame.id === 'orbit-landing'" />
        <CyberSecurityQuiz v-else-if="selectedCyberGameId" :game-id="selectedCyberGameId" @score="gameScore = $event" />
      </GameShell>

      <ClientOnly v-else-if="selectedMiniGame">
        <component :is="miniGameComponent" :key="selectedMiniGame.slug" v-bind="miniGameProps" />
        <template #fallback>
          <p class="py-16 text-center text-violet-300">{{ t('loadingGame') }}</p>
        </template>
      </ClientOnly>

      <ClientOnly v-else-if="selectedAnalysteGame">
        <component :is="analysteGameComponent" :key="selectedAnalysteGame.slug" />
        <template #fallback>
          <p class="py-16 text-center text-pink-200">{{ t('loadingGame') }}</p>
        </template>
      </ClientOnly>
    </div>
  </section>
</template>

<style scoped>
.gift-games {
  min-width: 0;
  --color-pink-50: color-mix(in srgb, #fff 94%, var(--gift-primary, #d57ea0));
  --color-pink-100: color-mix(in srgb, #fff 84%, var(--gift-primary, #d57ea0));
  --color-pink-200: color-mix(in srgb, #fff 67%, var(--gift-primary, #d57ea0));
  --color-pink-300: color-mix(in srgb, #fff 43%, var(--gift-primary, #d57ea0));
  --color-pink-400: color-mix(in srgb, #fff 20%, var(--gift-primary, #d57ea0));
  --color-pink-500: var(--gift-primary, #d57ea0);
  --color-pink-600: color-mix(in srgb, var(--gift-primary, #d57ea0) 82%, var(--gift-background, #15131b));
  --color-pink-700: color-mix(in srgb, var(--gift-primary, #d57ea0) 64%, var(--gift-background, #15131b));
  --color-pink-800: color-mix(in srgb, var(--gift-primary, #d57ea0) 46%, var(--gift-background, #15131b));
  --color-pink-900: color-mix(in srgb, var(--gift-primary, #d57ea0) 28%, var(--gift-background, #15131b));
  --color-pink-950: color-mix(in srgb, var(--gift-primary, #d57ea0) 14%, var(--gift-background, #15131b));
  --color-violet-50: color-mix(in srgb, #fff 94%, var(--gift-secondary, #a78bda));
  --color-violet-100: color-mix(in srgb, #fff 84%, var(--gift-secondary, #a78bda));
  --color-violet-200: color-mix(in srgb, #fff 67%, var(--gift-secondary, #a78bda));
  --color-violet-300: color-mix(in srgb, #fff 43%, var(--gift-secondary, #a78bda));
  --color-violet-400: color-mix(in srgb, #fff 20%, var(--gift-secondary, #a78bda));
  --color-violet-500: var(--gift-secondary, #a78bda);
  --color-violet-600: color-mix(in srgb, var(--gift-secondary, #a78bda) 82%, var(--gift-background, #15131b));
  --color-violet-700: color-mix(in srgb, var(--gift-secondary, #a78bda) 64%, var(--gift-background, #15131b));
  --color-violet-800: color-mix(in srgb, var(--gift-secondary, #a78bda) 46%, var(--gift-background, #15131b));
  --color-violet-900: color-mix(in srgb, var(--gift-secondary, #a78bda) 28%, var(--gift-background, #15131b));
  --color-violet-950: color-mix(in srgb, var(--gift-secondary, #a78bda) 14%, var(--gift-background, #15131b));
  --color-teal-300: color-mix(in srgb, #fff 43%, var(--gift-secondary, #a78bda));
  --color-teal-400: color-mix(in srgb, #fff 20%, var(--gift-secondary, #a78bda));
  --color-teal-500: var(--gift-secondary, #a78bda);
  --color-amber-300: var(--gift-primary, #d57ea0);
  --color-slate-50: #fff;
  --color-slate-100: #fff8f1;
  --color-slate-200: color-mix(in srgb, #fff 84%, var(--gift-secondary, #a78bda));
  --color-slate-300: color-mix(in srgb, #fff 68%, var(--gift-secondary, #a78bda));
  --color-slate-400: color-mix(in srgb, #fff 48%, var(--gift-background, #15131b));
  --color-slate-500: color-mix(in srgb, #fff 34%, var(--gift-background, #15131b));
  --color-slate-600: color-mix(in srgb, var(--gift-background, #15131b) 75%, var(--gift-secondary, #a78bda));
  --color-slate-700: color-mix(in srgb, var(--gift-background, #15131b) 82%, var(--gift-secondary, #a78bda));
  --color-slate-800: color-mix(in srgb, var(--gift-background, #15131b) 88%, var(--gift-secondary, #a78bda));
  --color-slate-900: color-mix(in srgb, var(--gift-background, #15131b) 94%, var(--gift-secondary, #a78bda));
  --color-slate-950: var(--gift-background, #15131b);
}
.gift-games :deep(.gift-game-surface) {
  background: color-mix(in srgb, var(--gift-background, #15131b) 88%, var(--gift-primary, #d57ea0));
  border-color: color-mix(in srgb, var(--gift-primary, #d57ea0) 20%, transparent);
}
.gift-games :deep(.gift-game-surface-deep) {
  background: color-mix(in srgb, var(--gift-background, #15131b) 94%, var(--gift-secondary, #a78bda));
  border-color: color-mix(in srgb, var(--gift-primary, #d57ea0) 22%, transparent);
}
.gift-games :deep(.gift-game-arena) {
  background: radial-gradient(circle at top, color-mix(in srgb, var(--gift-primary, #d57ea0) 18%, transparent), transparent 52%),
    linear-gradient(180deg, color-mix(in srgb, var(--gift-background, #15131b) 85%, var(--gift-secondary, #a78bda)), var(--gift-background, #15131b));
}
.gift-games :deep(.gift-game-overlay) {
  background: color-mix(in srgb, var(--gift-background, #15131b) 82%, transparent);
}
.gift-games :deep(.gift-game-heart) {
  box-shadow: 0 0 18px color-mix(in srgb, var(--gift-primary, #d57ea0) 28%, transparent);
}
.gift-games :deep(.gift-game-terminal) {
  box-shadow: 0 0 30px color-mix(in srgb, var(--gift-primary, #d57ea0) 16%, transparent);
}
</style>

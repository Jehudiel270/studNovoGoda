<script setup lang="ts">
import { lotText, useGameLocale } from '../../../utils/games/localized-copy'
import { findMiniGame, localizedMiniGameCopy } from '../../../data/mini-jeux'

import { computed, onBeforeUnmount, ref } from 'vue'
import GameShell, { type GamePhase } from '../GameShell.vue'
import LevelPicker from '../LevelPicker.vue'
import GiftIcon from '../GiftIcon.vue'
import { buildDeck, MEMORY_LEVELS } from '../../../utils/games/memory'
import { makeRng, sleep } from '../../../utils/games/rng'
import { readBest, submitBest } from '../../../utils/games/storage'
import { formatTime } from '../../../utils/games/format'
import { useStopwatch } from '../../../utils/games/useStopwatch'
import { miniMemoryCards, miniMemoryResult } from '../mini-game-followup-copy'
import { miniUi } from '../mini-game-copy'

const props = defineProps<{ pairs?: 4 | 6 | 8 }>()
const levelOptions = computed(() => props.pairs
  ? [{ key: 'custom', label: `${props.pairs} ${lotText(_gameLocale(), 'pair')}`, cols: 4, rows: props.pairs === 4 ? 2 : props.pairs === 6 ? 3 : 4 }]
  : MEMORY_LEVELS.map(level => ({
      ...level,
      label: `${miniUi(_gameLocale(), level.key === 'facile' ? 'easy' : level.key === 'moyen' ? 'medium' : 'hard')} · ${level.cols * level.rows} ${miniMemoryCards(_gameLocale())}`,
    })))
const levelKey = ref(props.pairs ? 'custom' : 'moyen')
const level = computed(() => levelOptions.value.find((l) => l.key === levelKey.value) ?? levelOptions.value[0]!)
const phase = ref<GamePhase>('intro')
const deck = ref<number[]>([])
const flipped = ref<number[]>([])
const matched = ref<boolean[]>([])
const moves = ref(0)
const locked = ref(false)
const best = ref<number | null>(null)
const record = ref(false)
const { elapsed, start: startClock, stop: stopClock } = useStopwatch()
let token = 0

const pairCount = computed(() => props.pairs ?? (level.value.cols * level.value.rows) / 2)
const foundPairs = computed(() => matched.value.filter(Boolean).length / 2)
const stats = computed(() => [
  { label: lotText(_gameLocale(), 'moves'), value: moves.value },
  { label: lotText(_gameLocale(), 'pairs'), value: foundPairs.value + '/' + pairCount.value },
  { label: lotText(_gameLocale(), 'time'), value: formatTime(elapsed.value) },
])

function start() {
  token++
  deck.value = buildDeck(pairCount.value, makeRng())
  flipped.value = []
  matched.value = new Array(deck.value.length).fill(false)
  moves.value = 0
  locked.value = false
  record.value = false
  best.value = readBest('memory-' + levelKey.value)
  phase.value = 'playing'
  startClock()
}

async function flip(i: number) {
  if (phase.value !== 'playing' || locked.value || matched.value[i] || flipped.value.includes(i)) return
  flipped.value = [...flipped.value, i]
  if (flipped.value.length < 2) return
  moves.value++
  const [a, b] = flipped.value as [number, number]
  if (deck.value[a] === deck.value[b]) {
    matched.value = matched.value.map((m, k) => m || k === a || k === b)
    flipped.value = []
    if (matched.value.every(Boolean)) {
      stopClock()
      record.value = submitBest('memory-' + levelKey.value, moves.value, 'min')
      best.value = readBest('memory-' + levelKey.value)
      phase.value = 'won'
    }
    return
  }
  locked.value = true
  const myToken = token
  await sleep(850)
  if (myToken !== token) return
  flipped.value = []
  locked.value = false
}

function changeLevel(key: string) {
  levelKey.value = key
}
function replayWith(key: string) {
  levelKey.value = key
  start()
}

onBeforeUnmount(() => {
  token++
})

const resultText = computed(
  () => miniMemoryResult(_gameLocale(), moves.value, formatTime(elapsed.value)) + (record.value ? lotText(_gameLocale(), 'newRecord') : ''),
)

const _gameLocale = useGameLocale()
const localizedRules = computed(() => [
  lotText(_gameLocale(), 'memoryRule1'),
  lotText(_gameLocale(), 'memoryRule2'),
  lotText(_gameLocale(), 'memoryRule3'),
])

const miniGameCopy = computed(() => localizedMiniGameCopy(findMiniGame("memory-cadeaux")!, _gameLocale()))
</script>

<template>
  <GameShell
    :title="miniGameCopy.title"
    :rules="localizedRules"
    :phase="phase"
    :stats="stats"
    :best="best !== null ? best + ' ' + lotText(_gameLocale(), 'moves').toLowerCase() : null"
    :result-text="resultText"
    :intro-text="miniGameCopy.description"
    @start="start"
    @restart="start"
  >
    <template #intro-extra>
      <LevelPicker :options="levelOptions" :model-value="levelKey" @update:model-value="changeLevel" />
    </template>
    <template #end-extra>
      <LevelPicker :options="levelOptions" :model-value="levelKey" @update:model-value="replayWith" />
    </template>
    <div class="mx-auto grid max-w-md gap-2 sm:gap-3" :style="{ gridTemplateColumns: 'repeat(' + level.cols + ', minmax(0, 1fr))' }">
      <button
        v-for="(id, i) in deck"
        :key="i"
        type="button"
        class="aspect-square rounded-xl border p-1.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 active:scale-95 sm:p-2"
        :class="
          matched[i]
            ? 'border-emerald-300/60 bg-emerald-400/20'
            : flipped.includes(i)
              ? 'border-pink-300 bg-violet-100'
              : 'border-violet-300/30 bg-gradient-to-br from-violet-700 to-violet-900'
        "
        :aria-label="matched[i] || flipped.includes(i) ? lotText(_gameLocale(), 'gift') + ' ' + (id + 1) : lotText(_gameLocale(), 'hiddenCard') + ' ' + (i + 1)"
        :aria-pressed="flipped.includes(i)"
        @click="flip(i)"
      >
        <GiftIcon v-if="matched[i] || flipped.includes(i)" :variant="id" />
        <span v-else class="text-2xl text-violet-300/60" aria-hidden="true">✦</span>
      </button>
    </div>
  </GameShell>
</template>

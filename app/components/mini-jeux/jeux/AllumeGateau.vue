<script setup lang="ts">
import { useGameLocale } from '../../../utils/games/localized-copy'
import { findMiniGame, localizedMiniGameCopy } from '../../../data/mini-jeux'
import { miniBatchRules, miniBatchText } from '../mini-game-batch-copy'
import { miniUi } from '../mini-game-copy'

import { computed, ref } from 'vue'
import GameShell, { type GamePhase } from '../GameShell.vue'
import GameButton from '../GameButton.vue'
import LevelPicker from '../LevelPicker.vue'
import { press, scramble, solve } from '../../../utils/games/lightsout'
import { makeRng } from '../../../utils/games/rng'
import { readBest, submitBest } from '../../../utils/games/storage'

const LEVELS = [
  { key: '3', size: 'small' },
  { key: '4', size: 'medium' },
  { key: '5', size: 'large' },
]

const props = defineProps<{ initialLevel?: '3' | '4' | '5' }>()
const _gameLocale = useGameLocale()
const levelSizeLabel = (size: string) => size === 'small'
  ? miniBatchText(_gameLocale(), 'gridSmall')
  : size === 'large'
    ? miniBatchText(_gameLocale(), 'gridLarge')
    : miniUi(_gameLocale(), 'medium')
const levelOptions = computed(() => (props.initialLevel ? LEVELS.filter(level => level.key === props.initialLevel) : LEVELS).map(level => ({
  key: level.key,
  label: `${levelSizeLabel(level.size)} · ${level.key}×${level.key}`,
})))
const localizedRules = computed(() => miniBatchRules(_gameLocale(), 'lights'))

const levelKey = ref<string>(props.initialLevel ?? '3')
const n = computed(() => Number(levelKey.value))
const phase = ref<GamePhase>('intro')
const lit = ref<boolean[]>([])
const moves = ref(0)
const hints = ref(0)
const hintCell = ref<number | null>(null)
const best = ref<number | null>(null)

const stats = computed(() => [
  { label: miniUi(_gameLocale(), 'moves'), value: moves.value },
  { label: miniUi(_gameLocale(), 'hints'), value: hints.value },
  { label: miniBatchText(_gameLocale(), 'lightsCount'), value: lit.value.filter(Boolean).length + '/' + lit.value.length },
])

function start() {
  lit.value = scramble(n.value, n.value * n.value + 4, makeRng())
  moves.value = 0
  hints.value = 0
  hintCell.value = null
  best.value = readBest('lights-' + levelKey.value)
  phase.value = 'playing'
}

function tap(i: number) {
  if (phase.value !== 'playing') return
  lit.value = press(lit.value, n.value, i)
  moves.value++
  hintCell.value = null
  if (lit.value.every(Boolean)) {
    submitBest('lights-' + levelKey.value, moves.value, 'min')
    best.value = readBest('lights-' + levelKey.value)
    phase.value = 'won'
  }
}

function hint() {
  const s = solve(lit.value, n.value)
  if (!s || s.length === 0) return
  hints.value++
  hintCell.value = s[0]!
}

function replayWith(key: string) {
  levelKey.value = key
  start()
}

const resultText = computed(() => miniBatchText(_gameLocale(), 'lightsResult', {
  moves: moves.value,
  hints: hints.value ? ` (${hints.value} ${miniUi(_gameLocale(), hints.value === 1 ? 'hint' : 'hints').toLowerCase()})` : '',
}))

const miniGameCopy = computed(() => localizedMiniGameCopy(findMiniGame("allume-gateau")!, _gameLocale()))
</script>

<template>
  <GameShell
    :title="miniGameCopy.title"
    :rules="localizedRules"
    :phase="phase"
    :stats="stats"
    :best="best !== null ? best + ' ' + miniUi(_gameLocale(), 'moves').toLowerCase() : null"
    :result-text="resultText"
    :intro-text="miniGameCopy.description"
    @start="start"
    @restart="start"
  >
    <template #intro-extra>
      <LevelPicker :options="levelOptions" :model-value="levelKey" @update:model-value="levelKey = $event" />
    </template>
    <template #end-extra>
      <LevelPicker :options="levelOptions" :model-value="levelKey" @update:model-value="replayWith" />
    </template>
    <div class="mx-auto grid max-w-xs gap-2" :style="{ gridTemplateColumns: 'repeat(' + n + ', minmax(0, 1fr))' }">
      <button
        v-for="(on, i) in lit"
        :key="i"
        type="button"
        class="flex aspect-square items-center justify-center rounded-xl border text-3xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 active:scale-90 sm:text-4xl"
        :class="[
          on ? 'border-yellow-200 bg-gradient-to-b from-amber-300 to-pink-400 shadow-lg shadow-amber-300/40' : 'border-violet-300/20 bg-violet-950',
          hintCell === i ? 'ring-4 ring-emerald-300' : '',
        ]"
        :aria-label="miniBatchText(_gameLocale(), 'lightsCell', { row: Math.floor(i / n) + 1, column: (i % n) + 1, state: miniBatchText(_gameLocale(), on ? 'stateLit' : 'stateUnlit') })"
        @click="tap(i)"
      >
        <span aria-hidden="true">{{ on ? '🔥' : '🕯️' }}</span>
      </button>
    </div>
    <div class="mt-4 flex justify-center">
      <GameButton variant="ghost" small :disabled="phase !== 'playing'" @click="hint">💡 {{ miniUi(_gameLocale(), 'hint') }}</GameButton>
    </div>
  </GameShell>
</template>

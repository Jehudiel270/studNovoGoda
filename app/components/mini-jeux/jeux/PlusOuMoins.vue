<script setup lang="ts">
import { commonGameText, lotText, useGameLocale } from '../../../utils/games/localized-copy'
import { findMiniGame, localizedMiniGameCopy } from '../../../data/mini-jeux'

import { computed, nextTick, ref } from 'vue'
import GameShell, { type GamePhase } from '../GameShell.vue'
import GameButton from '../GameButton.vue'
import LevelPicker from '../LevelPicker.vue'
import { makeRng, randInt } from '../../../utils/games/rng'
import { readBest, submitBest } from '../../../utils/games/storage'

const LEVELS = [
  { key: '50', max: 50, tries: 6 },
  { key: '100', max: 100, tries: 7 },
  { key: '1000', max: 1000, tries: 10 },
]

const props = defineProps<{ initialLevel?: '50' | '100' | '1000' }>()
const _gameLocale = useGameLocale()
const levelOptions = computed(() => (props.initialLevel ? LEVELS.filter(level => level.key === props.initialLevel) : LEVELS).map(level => ({
  ...level,
  label: `1 à ${level.max} · ${level.tries} ${lotText(_gameLocale(), 'attempts')}`,
})))
const localizedRules = computed(() => [
  lotText(_gameLocale(), 'plusRule1'),
  lotText(_gameLocale(), 'plusRule2'),
  lotText(_gameLocale(), 'plusRule3'),
])

const levelKey = ref<string>(props.initialLevel ?? '100')
const level = computed(() => LEVELS.find((l) => l.key === levelKey.value) ?? LEVELS[1]!)
const phase = ref<GamePhase>('intro')
const secret = ref(0)
const low = ref(1)
const high = ref(100)
const guesses = ref<{ value: number; hint: 'plus' | 'moins' | 'ok' }[]>([])
const input = ref<string | number>('')
const error = ref('')
const best = ref<number | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)

const left = computed(() => level.value.tries - guesses.value.length)
const stats = computed(() => [
  { label: lotText(_gameLocale(), 'remainingAttempts'), value: left.value },
  { label: lotText(_gameLocale(), 'range'), value: low.value + ' – ' + high.value },
])

function start() {
  const lvl = level.value
  secret.value = randInt(makeRng(), 1, lvl.max)
  low.value = 1
  high.value = lvl.max
  guesses.value = []
  input.value = ''
  error.value = ''
  best.value = readBest('plusmoins-' + levelKey.value)
  phase.value = 'playing'
  void nextTick(() => inputEl.value?.focus())
}

function submit() {
  if (phase.value !== 'playing') return
  const text = String(input.value ?? '').trim()
  const value = Number(text)
  if (text === '' || !Number.isInteger(value)) {
    error.value = lotText(_gameLocale(), 'integerError')
    return
  }
  if (value < 1 || value > level.value.max) {
    error.value = lotText(_gameLocale(), 'rangeError', level.value.max)
    return
  }
  error.value = ''
  input.value = ''
  let hint: 'plus' | 'moins' | 'ok' = 'ok'
  if (value < secret.value) {
    hint = 'plus'
    low.value = Math.max(low.value, value + 1)
  } else if (value > secret.value) {
    hint = 'moins'
    high.value = Math.min(high.value, value - 1)
  }
  guesses.value = [...guesses.value, { value, hint }]
  if (hint === 'ok') {
    submitBest('plusmoins-' + levelKey.value, guesses.value.length, 'min')
    best.value = readBest('plusmoins-' + levelKey.value)
    phase.value = 'won'
  } else if (left.value <= 0) {
    phase.value = 'lost'
  } else void nextTick(() => inputEl.value?.focus())
}

function replayWith(key: string) {
  levelKey.value = key
  start()
}

const resultText = computed(() =>
  phase.value === 'won'
    ? lotText(_gameLocale(), 'plusWon', guesses.value.length, secret.value)
    : lotText(_gameLocale(), 'plusLost', secret.value),
)

const miniGameCopy = computed(() => localizedMiniGameCopy(findMiniGame("plus-ou-moins")!, _gameLocale()))
</script>

<template>
  <GameShell
    :title="miniGameCopy.title"
    :rules="localizedRules"
    :phase="phase"
    :stats="stats"
    :best="best !== null ? best + ' essais' : null"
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
    <div class="mx-auto max-w-sm">
      <form class="flex gap-2" @submit.prevent="submit">
        <input
          ref="inputEl"
          v-model="input"
          type="number"
          inputmode="numeric"
          :min="1"
          :max="level.max"
          class="min-h-11 w-full rounded-xl border border-violet-300/30 bg-violet-950 px-4 text-lg text-white placeholder-violet-400 focus:border-pink-300 focus:outline-none"
          :placeholder="lotText(_gameLocale(), 'inputNumber')"
          :aria-label="lotText(_gameLocale(), 'proposal')"
          :disabled="phase !== 'playing'"
        >
        <GameButton type="submit" :disabled="phase !== 'playing'">{{ commonGameText(_gameLocale(), 'validate') }}</GameButton>
      </form>
      <p v-if="error" class="mt-2 text-sm text-rose-300" role="alert">{{ error }}</p>
      <ul class="mt-4 space-y-2" :aria-label="lotText(_gameLocale(), 'previousProposals')">
        <li
          v-for="(g, i) in [...guesses].reverse()"
          :key="guesses.length - i"
          class="flex items-center justify-between rounded-xl border border-violet-300/20 bg-violet-950/60 px-4 py-2"
        >
          <span class="text-lg font-bold tabular-nums text-white">{{ g.value }}</span>
          <span :class="g.hint === 'ok' ? 'text-emerald-300' : 'text-pink-200'">
            {{ g.hint === 'plus' ? lotText(_gameLocale(), 'higher') : g.hint === 'moins' ? lotText(_gameLocale(), 'lower') : lotText(_gameLocale(), 'wellDone') }}
          </span>
        </li>
      </ul>
    </div>
  </GameShell>
</template>

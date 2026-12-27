<script setup lang="ts">
import { commonGameText, lotText, useGameLocale } from '../../../utils/games/localized-copy'
import { findMiniGame, localizedMiniGameCopy } from '../../../data/mini-jeux'

import { computed, ref } from 'vue'
import GameShell, { type GamePhase } from '../GameShell.vue'
import GameButton from '../GameButton.vue'
import { drawFacts, type Fact } from '../../../utils/games/truefalse'
import { makeRng } from '../../../utils/games/rng'
import { readBest, submitBest } from '../../../utils/games/storage'

const COUNT = 10
const WIN_SCORE = 7
const _gameLocale = useGameLocale()
const tagLabels: Record<Fact['tag'], string> = {
  nature: '🌿 ' + lotText(_gameLocale(), 'nature'),
  science: '🔬 ' + lotText(_gameLocale(), 'science'),
  geek: '💻 ' + lotText(_gameLocale(), 'geek'),
  cyber: '🔐 ' + lotText(_gameLocale(), 'cyber')
}

const phase = ref<GamePhase>('intro')
const facts = ref<Fact[]>([])
const index = ref(0)
const score = ref(0)
const streak = ref(0)
const bestStreak = ref(0)
const answered = ref<boolean | null>(null)
const best = ref<number | null>(null)

const fact = computed(() => facts.value[index.value])
const correct = computed(() => answered.value !== null && fact.value !== undefined && answered.value === fact.value.answer)
const stats = computed(() => [
  { label: lotText(_gameLocale(), 'question'), value: Math.min(index.value + 1, COUNT) + '/' + COUNT },
  { label: commonGameText(_gameLocale(), 'score'), value: score.value },
  { label: lotText(_gameLocale(), 'series'), value: streak.value },
])

function start() {
  facts.value = drawFacts(COUNT, makeRng(), _gameLocale())
  index.value = 0
  score.value = 0
  streak.value = 0
  bestStreak.value = 0
  answered.value = null
  best.value = readBest('vraifaux')
  phase.value = 'playing'
}

function answer(value: boolean) {
  if (answered.value !== null || !fact.value) return
  answered.value = value
  if (value === fact.value.answer) {
    score.value++
    streak.value++
    bestStreak.value = Math.max(bestStreak.value, streak.value)
  } else streak.value = 0
}

function next() {
  if (index.value >= COUNT - 1) {
    submitBest('vraifaux', score.value, 'max')
    best.value = readBest('vraifaux')
    phase.value = score.value >= WIN_SCORE ? 'won' : 'lost'
    return
  }
  index.value++
  answered.value = null
}

const resultTitle = computed(() => (phase.value === 'won' ? lotText(_gameLocale(), 'trueResult') : lotText(_gameLocale(), 'almost')))
const resultText = computed(() => score.value + ' bonne(s) réponse(s) sur ' + COUNT + ' · meilleure série : ' + bestStreak.value + '.')

const localizedRules = computed(() => [
  lotText(_gameLocale(), 'trueFalseRule1'),
  lotText(_gameLocale(), 'trueFalseRule2'),
  lotText(_gameLocale(), 'trueFalseRule3', COUNT, WIN_SCORE),
])

const miniGameCopy = computed(() => localizedMiniGameCopy(findMiniGame("vrai-faux")!, _gameLocale()))
</script>

<template>
  <GameShell
    :title="miniGameCopy.title"
    :rules="localizedRules"
    :phase="phase"
    :stats="stats"
    :best="best !== null ? best + '/' + COUNT : null"
    :result-title="resultTitle"
    :result-text="resultText"
    :intro-text="miniGameCopy.description"
    @start="start"
    @restart="start"
  >
    <div v-if="fact" class="mx-auto max-w-md rounded-2xl border border-violet-300/20 bg-violet-950/60 p-5">
      <span class="mb-3 inline-block rounded-full bg-violet-800/60 px-3 py-1 text-xs font-semibold text-violet-100">{{ tagLabels[fact.tag] }}</span>
      <p class="mb-5 text-lg font-medium leading-snug text-white">{{ fact.text }}</p>
      <div v-if="answered === null" class="grid grid-cols-2 gap-3">
        <GameButton @click="answer(true)">✔ {{ lotText(_gameLocale(), 'true') }}</GameButton>
        <GameButton variant="danger" @click="answer(false)">✘ {{ lotText(_gameLocale(), 'false') }}</GameButton>
      </div>
      <div v-else role="status" aria-live="polite">
        <p class="mb-2 text-lg font-bold" :class="correct ? 'text-emerald-300' : 'text-rose-300'">
          {{ correct ? lotText(_gameLocale(), 'goodAnswer') : lotText(_gameLocale(), 'badAnswer') + ' ' + lotText(_gameLocale(), fact.answer ? 'wasTrue' : 'wasFalse') + '.' }}
        </p>
        <p class="mb-4 text-sm text-violet-100">{{ fact.why }}</p>
        <GameButton @click="next">{{ index >= COUNT - 1 ? lotText(_gameLocale(), 'seeScore') : lotText(_gameLocale(), 'next') }}</GameButton>
      </div>
    </div>
  </GameShell>
</template>

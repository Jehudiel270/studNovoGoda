<script setup lang="ts">
import { useGameLocale } from '../../../utils/games/localized-copy'
import { findMiniGame, localizedMiniGameCopy } from '../../../data/mini-jeux'
import { miniDifferenceLabel, miniDifferenceResult, miniDifferenceRules, miniUi } from '../mini-game-copy'

import { computed, onBeforeUnmount, ref } from 'vue'
import GameShell, { type GamePhase } from '../GameShell.vue'
import GameButton from '../GameButton.vue'
import BirthdayScene from '../BirthdayScene.vue'
import { DIFFERENCES, SCENE_H, SCENE_W, hitDifference, type Difference } from '../../../utils/games/scene'
import { makeRng, shuffle } from '../../../utils/games/rng'
import { readBest, submitBest } from '../../../utils/games/storage'
import { formatTime } from '../../../utils/games/format'
import { useStopwatch } from '../../../utils/games/useStopwatch'

const COUNT = 5
const MAX_ERRORS = 5

const phase = ref<GamePhase>('intro')
const chosen = ref<Difference[]>([])
const found = ref<number[]>([])
const errors = ref(0)
const hints = ref(0)
const hintId = ref<number | null>(null)
const miss = ref<{ x: number; y: number } | null>(null)
const best = ref<number | null>(null)
const finalMs = ref(0)
const { elapsed, start: startClock, stop: stopClock } = useStopwatch()
let hintTimer: ReturnType<typeof setTimeout> | null = null
let missTimer: ReturnType<typeof setTimeout> | null = null

const diffIds = computed(() => chosen.value.map((d) => d.id))
const remaining = computed(() => chosen.value.filter((d) => !found.value.includes(d.id)))
const marks = computed(() => {
  const m = chosen.value.filter((d) => found.value.includes(d.id)).map((d) => ({ cx: d.cx, cy: d.cy, r: d.r }))
  const h = chosen.value.find((d) => d.id === hintId.value)
  if (h) m.push({ cx: h.cx, cy: h.cy, r: h.r + 6 })
  return m
})
const stats = computed(() => [
  { label: miniUi(_gameLocale(), 'found'), value: found.value.length + '/' + COUNT },
  { label: miniUi(_gameLocale(), 'errors'), value: errors.value + '/' + MAX_ERRORS },
  { label: miniUi(_gameLocale(), 'time'), value: formatTime(elapsed.value) },
])

function start() {
  chosen.value = shuffle(DIFFERENCES, makeRng()).slice(0, COUNT)
  found.value = []
  errors.value = 0
  hints.value = 0
  hintId.value = null
  miss.value = null
  best.value = readBest('differences')
  phase.value = 'playing'
  startClock()
}

function tap(e: PointerEvent) {
  if (phase.value !== 'playing') return
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * SCENE_W
  const y = ((e.clientY - rect.top) / rect.height) * SCENE_H
  const hit = hitDifference(x, y, remaining.value)
  if (hit) {
    found.value = [...found.value, hit.id]
    if (hintId.value === hit.id) hintId.value = null
    if (found.value.length === COUNT) {
      finalMs.value = stopClock()
      submitBest('differences', Math.round(finalMs.value), 'min')
      best.value = readBest('differences')
      phase.value = 'won'
    }
    return
  }
  errors.value++
  miss.value = { x: e.clientX - rect.left, y: e.clientY - rect.top }
  if (missTimer) clearTimeout(missTimer)
  missTimer = setTimeout(() => (miss.value = null), 400)
  if (errors.value >= MAX_ERRORS) {
    stopClock()
    phase.value = 'lost'
  }
}

function hint() {
  const next = remaining.value[0]
  if (!next || phase.value !== 'playing') return
  hints.value++
  hintId.value = next.id
  if (hintTimer) clearTimeout(hintTimer)
  hintTimer = setTimeout(() => (hintId.value = null), 1600)
}

onBeforeUnmount(() => {
  if (hintTimer) clearTimeout(hintTimer)
  if (missTimer) clearTimeout(missTimer)
})

const resultText = computed(() => miniDifferenceResult(
  _gameLocale(),
  phase.value === 'won',
  COUNT,
  formatTime(finalMs.value),
  hints.value,
  remaining.value.map(d => miniDifferenceLabel(_gameLocale(), d.id).toLowerCase()),
))

const _gameLocale = useGameLocale()
const localizedRules = computed(() => miniDifferenceRules(_gameLocale(), COUNT, MAX_ERRORS))

const miniGameCopy = computed(() => localizedMiniGameCopy(findMiniGame("chasse-differences")!, _gameLocale()))
</script>

<template>
  <GameShell
    :title="miniGameCopy.title"
    :rules="localizedRules"
    :phase="phase"
    :stats="stats"
    :best="best !== null ? formatTime(best) : null"
    :result-text="resultText"
    :intro-text="miniGameCopy.description"
    @start="start"
    @restart="start"
  >
    <div class="grid gap-3 sm:grid-cols-2">
      <figure class="relative">
        <figcaption class="mb-1 text-center text-xs uppercase tracking-wide text-violet-300">{{ miniUi(_gameLocale(), 'original') }}</figcaption>
        <div class="relative aspect-[4/3] cursor-crosshair touch-manipulation overflow-hidden rounded-xl border border-violet-300/30" @pointerdown.prevent="tap">
          <BirthdayScene :marks="marks" />
          <span v-if="miss" class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-2xl" :style="{ left: miss.x + 'px', top: miss.y + 'px' }">❌</span>
        </div>
      </figure>
      <figure class="relative">
        <figcaption class="mb-1 text-center text-xs uppercase tracking-wide text-violet-300">{{ miniUi(_gameLocale(), 'modified') }}</figcaption>
        <div class="relative aspect-[4/3] cursor-crosshair touch-manipulation overflow-hidden rounded-xl border border-violet-300/30" @pointerdown.prevent="tap">
          <BirthdayScene :diffs="diffIds" :marks="marks" />
        </div>
      </figure>
    </div>
    <div class="mt-3 flex justify-center">
      <GameButton variant="ghost" small :disabled="phase !== 'playing'" @click="hint">💡 {{ miniUi(_gameLocale(), 'hint') }}</GameButton>
    </div>
  </GameShell>
</template>

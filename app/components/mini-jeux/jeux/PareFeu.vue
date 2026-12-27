<script setup lang="ts">
import { useGameLocale } from '../../../utils/games/localized-copy'
import { findMiniGame, localizedMiniGameCopy } from '../../../data/mini-jeux'
import { formatGameCopy, threeGameCopy } from '../../../utils/games/three-game-copy'

import { computed, onBeforeUnmount, ref } from 'vue'
import GameShell, { type GamePhase } from '../GameShell.vue'
import GameButton from '../GameButton.vue'
import { LEVELS, decide, makePackets, matchIndex, type Action, type Packet, type Rule } from '../../../utils/games/firewall'
import { makeRng, sleep, type Rng } from '../../../utils/games/rng'
import { readBest, submitBest } from '../../../utils/games/storage'

const MAX_ERRORS = 3
const TIME_MS = [5000, 4200, 3500]

const phase = ref<GamePhase>('intro')
const levelIndex = ref(0)
const packets = ref<Packet[]>([])
const packetIndex = ref(0)
const state = ref<'brief' | 'waiting' | 'feedback'>('brief')
const errors = ref(0)
const correctCount = ref(0)
const timeLeft = ref(0)
const feedback = ref('')
const feedbackOk = ref(true)
const best = ref<number | null>(null)
let rng: Rng = makeRng()
let interval: ReturnType<typeof setInterval> | null = null
let token = 0

const level = computed(() => LEVELS[levelIndex.value]!)
const gameCopy = computed(() => threeGameCopy(_gameLocale()).firewall)
const levelCopy = computed(() => gameCopy.value.levels[levelIndex.value]!)
const packet = computed(() => packets.value[packetIndex.value])
const limit = computed(() => TIME_MS[levelIndex.value] ?? 3500)
const highlight = computed(() => (packet.value ? matchIndex(level.value.rules, packet.value) : -1))
const stats = computed(() => [
  { label: gameCopy.value.ui.statLevel, value: levelIndex.value + 1 + '/' + LEVELS.length },
  { label: gameCopy.value.ui.statPacket, value: Math.min(packetIndex.value + 1, level.value.count) + '/' + level.value.count },
  { label: gameCopy.value.ui.statErrors, value: errors.value + '/' + MAX_ERRORS },
])

function clear() {
  if (interval) clearInterval(interval)
  interval = null
}

function start() {
  clear()
  token++
  rng = makeRng()
  levelIndex.value = 0
  errors.value = 0
  correctCount.value = 0
  best.value = readBest('parefeu')
  phase.value = 'playing'
  openLevel()
}

function openLevel() {
  packets.value = makePackets(level.value, rng)
  packetIndex.value = 0
  state.value = 'brief'
}

function begin() {
  nextPacket()
}

function nextPacket() {
  state.value = 'waiting'
  timeLeft.value = limit.value
  clear()
  const my = token
  const startAt = performance.now()
  interval = setInterval(() => {
    if (my !== token) return clear()
    timeLeft.value = Math.max(0, limit.value - (performance.now() - startAt))
    if (timeLeft.value <= 0) {
      clear()
      void resolve(null)
    }
  }, 60)
}

async function resolve(choice: Action | null) {
  if (state.value !== 'waiting' || !packet.value) return
  clear()
  const my = token
  const expected = decide(level.value.rules, packet.value)
  const idx = matchIndex(level.value.rules, packet.value)
  const why = idx < 0
    ? gameCopy.value.ui.noRule
    : formatGameCopy(gameCopy.value.ui.ruleExplanation, {
        index: idx + 1,
        rule: localizedRuleText(level.value.rules[idx]!),
      })
  feedbackOk.value = choice === expected
  if (feedbackOk.value) {
    correctCount.value++
    feedback.value = formatGameCopy(gameCopy.value.ui.correctFeedback, { why })
  } else {
    errors.value++
    const values = { action: expected === 'allow' ? gameCopy.value.ui.allowUpper : gameCopy.value.ui.blockUpper, why }
    feedback.value = formatGameCopy(
      choice === null ? gameCopy.value.ui.timeoutFeedback : gameCopy.value.ui.wrongFeedback,
      values,
    )
  }
  state.value = 'feedback'
  await sleep(feedbackOk.value ? 1100 : 2200)
  if (my !== token) return
  if (errors.value >= MAX_ERRORS) return end(false)
  if (packetIndex.value >= level.value.count - 1) {
    if (levelIndex.value >= LEVELS.length - 1) return end(true)
    levelIndex.value++
    openLevel()
    return
  }
  packetIndex.value++
  nextPacket()
}

function end(won: boolean) {
  clear()
  submitBest('parefeu', correctCount.value, 'max')
  best.value = readBest('parefeu')
  phase.value = won ? 'won' : 'lost'
}

onBeforeUnmount(() => {
  token++
  clear()
})

const resultText = computed(() =>
  formatGameCopy(
    phase.value === 'won' ? gameCopy.value.ui.win : gameCopy.value.ui.lose,
    { correct: correctCount.value, errors: errors.value },
  ),
)

const _gameLocale = useGameLocale()
const localizedRules = computed(() => gameCopy.value.rules)
const localizedRuleText = (rule: Rule) => {
  const key = (rule.ports
    ? rule.zone ? `${rule.action}PortsZone` : `${rule.action}Ports`
    : rule.zone ? `${rule.action}Zone` : `${rule.action}All`) as keyof typeof gameCopy.value.ui.ruleTemplates
  return formatGameCopy(gameCopy.value.ui.ruleTemplates[key], {
    action: rule.action === 'allow' ? gameCopy.value.ui.allowUpper : gameCopy.value.ui.blockUpper,
    ports: rule.ports?.join(', ') ?? '',
    zone: rule.zone ? gameCopy.value.zones[rule.zone] : '',
  })
}
const localizedService = (port: number) => gameCopy.value.services[String(port) as keyof typeof gameCopy.value.services] ?? ''

const miniGameCopy = computed(() => localizedMiniGameCopy(findMiniGame("pare-feu")!, _gameLocale()))
</script>

<template>
  <GameShell
    :title="miniGameCopy.title"
    :rules="localizedRules"
    :phase="phase"
    :stats="stats"
    :best="best !== null ? best + ' ' + gameCopy.ui.best : null"
    :result-text="resultText"
    :intro-text="miniGameCopy.description"
    @start="start"
    @restart="start"
  >
    <div class="mx-auto max-w-lg">
      <h3 class="mb-2 font-bold text-white">{{ levelCopy.title }}</h3>
      <ol class="mb-4 space-y-1.5 text-sm" :aria-label="gameCopy.ui.ruleListAria">
        <li
          v-for="(r, i) in level.rules"
          :key="i"
          class="rounded-lg border px-3 py-1.5"
          :class="[
            r.action === 'allow' ? 'border-emerald-300/30 bg-emerald-500/10' : 'border-rose-300/30 bg-rose-500/10',
            state !== 'brief' && highlight === i && state === 'feedback' ? 'ring-2 ring-pink-300' : '',
          ]"
        >
          <span class="mr-2 font-bold text-violet-300">{{ i + 1 }}.</span>{{ localizedRuleText(r) }}
        </li>
        <li class="rounded-lg border border-violet-300/20 px-3 py-1.5 text-violet-300"><span class="mr-2 font-bold">{{ level.rules.length + 1 }}.</span>{{ gameCopy.ui.otherwise }}</li>
      </ol>

      <div v-if="state === 'brief'" class="text-center">
        <p class="mb-3 text-sm text-violet-200">{{ formatGameCopy(gameCopy.ui.brief, { count: level.count }) }}</p>
        <GameButton @click="begin">{{ gameCopy.ui.startTraffic }}</GameButton>
      </div>
      <div v-else-if="packet" class="rounded-2xl border border-violet-300/20 bg-violet-950/70 p-4">
        <div class="mb-3 h-2 overflow-hidden rounded-full bg-violet-900">
          <div class="h-full rounded-full transition-[width] duration-75" :class="timeLeft / limit < 0.3 ? 'bg-rose-400' : 'bg-pink-400'" :style="{ width: (state === 'waiting' ? (timeLeft / limit) * 100 : 0) + '%' }" />
        </div>
        <p class="text-xs uppercase tracking-wide text-violet-400">{{ gameCopy.ui.incomingPacket }}</p>
        <p class="mb-3 text-lg font-bold text-white">
          {{ gameCopy.ui.zone }} {{ gameCopy.zones[packet.zone] }} · {{ gameCopy.ui.port }} {{ packet.port }}
          <span class="block text-sm font-normal text-violet-200">{{ localizedService(packet.port) }}</span>
        </p>
        <div v-if="state === 'waiting'" class="grid grid-cols-2 gap-3">
          <GameButton @click="resolve('allow')">✅ {{ gameCopy.ui.allow }}</GameButton>
          <GameButton variant="danger" @click="resolve('block')">⛔ {{ gameCopy.ui.block }}</GameButton>
        </div>
        <p v-else class="text-sm font-medium" :class="feedbackOk ? 'text-emerald-300' : 'text-rose-300'" role="status" aria-live="polite">{{ feedback }}</p>
      </div>
    </div>
  </GameShell>
</template>

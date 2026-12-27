<script setup lang="ts">
import { useGameLocale } from '../../../utils/games/localized-copy'
import { findMiniGame, localizedMiniGameCopy } from '../../../data/mini-jeux'
import { formatGameCopy, threeGameCopy } from '../../../utils/games/three-game-copy'

import { computed, ref } from 'vue'
import GameShell, { type GamePhase } from '../GameShell.vue'
import GameButton from '../GameButton.vue'
import { drawMessages, type Message } from '../../../utils/games/phishing'
import { makeRng } from '../../../utils/games/rng'
import { readBest, submitBest } from '../../../utils/games/storage'

const COUNT = 10
const WIN_SCORE = 7

const phase = ref<GamePhase>('intro')
const messages = ref<Message[]>([])
const index = ref(0)
const score = ref(0)
const answered = ref<boolean | null>(null)
const showLink = ref(false)
const best = ref<number | null>(null)

const msg = computed(() => messages.value[index.value])
const gameCopy = computed(() => threeGameCopy(_gameLocale()).phishing)
const messageCopy = computed(() => gameCopy.value.messages.find(item => item.id === msg.value?.id))
const correct = computed(() => answered.value !== null && msg.value !== undefined && answered.value === msg.value.phishing)
const stats = computed(() => [
  { label: gameCopy.value.ui.statMessage, value: Math.min(index.value + 1, COUNT) + '/' + COUNT },
  { label: gameCopy.value.ui.statScore, value: score.value },
])

function start() {
  messages.value = drawMessages(COUNT, makeRng())
  index.value = 0
  score.value = 0
  answered.value = null
  showLink.value = false
  best.value = readBest('phishing')
  phase.value = 'playing'
}

function answer(isPhishing: boolean) {
  if (answered.value !== null || !msg.value) return
  answered.value = isPhishing
  if (isPhishing === msg.value.phishing) score.value++
}

function next() {
  if (index.value >= COUNT - 1) {
    submitBest('phishing', score.value, 'max')
    best.value = readBest('phishing')
    phase.value = score.value >= WIN_SCORE ? 'won' : 'lost'
    return
  }
  index.value++
  answered.value = null
  showLink.value = false
}

const resultTitle = computed(() => (phase.value === 'won' ? gameCopy.value.ui.winTitle : gameCopy.value.ui.loseTitle))
const resultText = computed(() => formatGameCopy(gameCopy.value.ui.resultText, { score: score.value, count: COUNT }))

const _gameLocale = useGameLocale()
const localizedRules = computed(() => gameCopy.value.rules)

const miniGameCopy = computed(() => localizedMiniGameCopy(findMiniGame("phishing-ou-cadeau")!, _gameLocale()))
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
    <div v-if="msg && messageCopy" class="mx-auto max-w-lg">
      <p class="mb-2 text-xs text-violet-300">{{ gameCopy.ui.context }} : {{ messageCopy.context }}</p>
      <article class="rounded-2xl border border-violet-300/20 bg-white p-4 text-slate-800 shadow-lg" :class="msg.channel === 'sms' ? 'max-w-sm rounded-bl-sm' : ''" :aria-label="gameCopy.ui.messageAria">
        <header class="mb-2 border-b border-slate-200 pb-2 text-sm">
          <p><span class="font-semibold text-slate-500">{{ msg.channel === 'sms' ? gameCopy.ui.sms : gameCopy.ui.from }} :</span> {{ messageCopy.from }}</p>
          <p v-if="messageCopy.subject"><span class="font-semibold text-slate-500">{{ gameCopy.ui.subject }} :</span> {{ messageCopy.subject }}</p>
        </header>
        <p class="mb-3 text-sm leading-relaxed">{{ messageCopy.body }}</p>
        <div v-if="messageCopy.linkTarget" class="mb-2">
          <span class="text-sm font-medium text-blue-700 underline">{{ messageCopy.linkText }}</span>
          <button type="button" class="ml-3 min-h-8 rounded-lg bg-slate-200 px-2 text-xs font-semibold text-slate-700 active:bg-slate-300" @click="showLink = !showLink">
            {{ showLink ? gameCopy.ui.hideLink : gameCopy.ui.showRealAddress }}
          </button>
          <p v-if="showLink" class="mt-1 break-all rounded bg-slate-100 p-2 font-mono text-xs text-slate-700">{{ messageCopy.linkTarget }}</p>
        </div>
        <p v-if="messageCopy.attachment" class="text-sm">{{ gameCopy.ui.attachment }} <span class="font-mono">{{ messageCopy.attachment }}</span></p>
      </article>

      <div v-if="answered === null" class="mt-4 grid grid-cols-2 gap-3">
        <GameButton @click="answer(false)">{{ gameCopy.ui.safe }}</GameButton>
        <GameButton variant="danger" @click="answer(true)">{{ gameCopy.ui.phishing }}</GameButton>
      </div>
      <div v-else class="mt-4 rounded-xl border p-4" :class="correct ? 'border-emerald-300/40 bg-emerald-500/10' : 'border-rose-300/40 bg-rose-500/10'" role="status" aria-live="polite">
        <p class="mb-2 font-bold" :class="correct ? 'text-emerald-300' : 'text-rose-300'">
          {{ correct ? gameCopy.ui.correct : gameCopy.ui.wrong }} {{ gameCopy.ui.was }} {{ msg.phishing ? gameCopy.ui.trap : gameCopy.ui.legitimate }}
        </p>
        <ul class="mb-3 list-disc space-y-1 pl-5 text-sm text-violet-100">
          <li v-for="(c, i) in messageCopy.clues" :key="i">{{ c }}</li>
        </ul>
        <GameButton @click="next">{{ index >= COUNT - 1 ? gameCopy.ui.seeScore : gameCopy.ui.nextMessage }}</GameButton>
      </div>
    </div>
  </GameShell>
</template>

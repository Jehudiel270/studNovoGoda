<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useReaGameCopy } from './rea-game-copy'

const score = ref(0)
const timeLeft = ref(20)
const hearts = ref<{ id: number; x: number; y: number; size: number }[]>([])
let timer: ReturnType<typeof setInterval> | undefined
let spawnTimer: ReturnType<typeof setInterval> | undefined
const { text } = useReaGameCopy()

function spawnHeart() {
  hearts.value = [
    ...hearts.value,
    {
      id: Date.now() + Math.random(),
      x: 8 + Math.random() * 78,
      y: 12 + Math.random() * 64,
      size: 18 + Math.random() * 24
    }
  ].slice(-12)
}

function startGame() {
  score.value = 0
  timeLeft.value = 20
  hearts.value = []

  if (timer) clearInterval(timer)
  if (spawnTimer) clearInterval(spawnTimer)

  timer = setInterval(() => {
    timeLeft.value = Math.max(0, timeLeft.value - 1)
    if (timeLeft.value <= 0) {
      clearInterval(timer)
      clearInterval(spawnTimer)
    }
  }, 1000)

  spawnTimer = setInterval(() => {
    if (timeLeft.value > 0) spawnHeart()
  }, 500)
}

function tapHeart(id: number) {
  if (timeLeft.value <= 0) return

  const next = hearts.value.filter((heart) => heart.id !== id)
  hearts.value = next
  score.value += 1
}

onMounted(() => {
  startGame()
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  if (spawnTimer) clearInterval(spawnTimer)
})
</script>

<template>
  <div class="space-y-4">
    <div class="gift-game-surface flex items-center justify-between rounded-2xl border border-pink-200/10 p-3 text-sm text-pink-100/80">
      <span>{{ text('score') }}: {{ score }}</span>
      <span>{{ text('time') }}: {{ timeLeft }}s</span>
    </div>

    <div class="gift-game-arena relative h-[280px] overflow-hidden rounded-[28px] border border-pink-200/10">
      <button
        v-for="heart in hearts"
        :key="heart.id"
        type="button"
        class="gift-game-heart absolute flex items-center justify-center rounded-full bg-pink-500/10 text-xl text-pink-200 transition hover:scale-110"
        :style="{
          left: `${heart.x}%`,
          top: `${heart.y}%`,
          width: `${heart.size}px`,
          height: `${heart.size}px`
        }"
        :aria-label="text('heartTarget')"
        @click="tapHeart(heart.id)"
      >
        ❤
      </button>

      <div v-if="timeLeft === 0" class="gift-game-overlay absolute inset-0 flex items-center justify-center text-center text-pink-100">
        <div>
          <p class="text-xl font-semibold">{{ text('gameOver') }}</p>
          <p class="mt-2 text-sm text-pink-50/80">{{ text('heartsScored', { score }) }}</p>
          <button type="button" class="mt-4 rounded-full bg-pink-500/20 px-3 py-2 text-sm" @click="startGame">
            {{ text('replay') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

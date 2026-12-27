<script setup lang="ts">
import { buildDeck } from '~/utils/games/memory'
import { makeRng, randomSeed } from '~/utils/games/rng'

const props = withDefaults(defineProps<{ pairs?: 4 | 6 | 8 }>(), { pairs: 6 })
const symbols = ['❄️', '✦', '🎁', '🕯️', '🍀', '🌙', '💌', '✨']
const deck = ref<number[]>([])
const faceUp = ref<number[]>([])
const matched = ref<number[]>([])
const moves = ref(0)
const elapsed = ref(0)
const locked = ref(false)
const complete = computed(() => deck.value.length > 0 && matched.value.length === props.pairs * 2)

let mismatchTimer: ReturnType<typeof setTimeout> | undefined
let clockTimer: ReturnType<typeof setInterval> | undefined
let startedAt: number | undefined

function resetGame() {
  if (mismatchTimer) clearTimeout(mismatchTimer)
  if (clockTimer) clearInterval(clockTimer)
  deck.value = buildDeck(props.pairs, makeRng(randomSeed()))
  faceUp.value = []
  matched.value = []
  moves.value = 0
  elapsed.value = 0
  locked.value = false
  startedAt = undefined
  clockTimer = undefined
}

function turnCard(index: number) {
  if (locked.value || faceUp.value.includes(index) || matched.value.includes(index) || complete.value) return
  if (!startedAt) {
    startedAt = Date.now()
    clockTimer = setInterval(() => {
      elapsed.value = Math.floor((Date.now() - (startedAt ?? Date.now())) / 1000)
    }, 1000)
  }

  faceUp.value = [...faceUp.value, index]
  if (faceUp.value.length < 2) return

  moves.value += 1
  const [first, second] = faceUp.value
  if (deck.value[first!] === deck.value[second!]) {
    matched.value = [...matched.value, first!, second!]
    faceUp.value = []
    return
  }

  locked.value = true
  mismatchTimer = setTimeout(() => {
    faceUp.value = []
    locked.value = false
    mismatchTimer = undefined
  }, 720)
}

watch(complete, (won) => {
  if (won && clockTimer) {
    clearInterval(clockTimer)
    clockTimer = undefined
  }
})

onMounted(resetGame)
onUnmounted(() => {
  if (mismatchTimer) clearTimeout(mismatchTimer)
  if (clockTimer) clearInterval(clockTimer)
})
</script>

<template>
  <section class="memory-game">
    <header class="memory-header">
      <div>
        <p class="memory-eyebrow">PETIT JEU DE MÉMOIRE</p>
        <h2>Les trésors de l’hiver</h2>
        <p class="memory-subtitle">Retrouve les {{ props.pairs }} paires cachées.</p>
      </div>
      <button class="memory-reset" type="button" aria-label="Recommencer la partie" @click="resetGame"><UIcon name="i-lucide-rotate-ccw" /><span>Recommencer</span></button>
    </header>

    <div class="memory-meta">
      <span><UIcon name="i-lucide-move" />{{ moves }} coups</span>
      <span><UIcon name="i-lucide-timer" />{{ Math.floor(elapsed / 60) }}:{{ String(elapsed % 60).padStart(2, '0') }}</span>
      <span><UIcon name="i-lucide-check" />{{ matched.length / 2 }} / {{ props.pairs }} paires</span>
    </div>

    <div class="memory-board" role="group" :aria-label="`Jeu de mémoire, ${props.pairs} paires`">
      <button
        v-for="(card, index) in deck"
        :key="`${index}-${card}`"
        class="memory-tile"
        :class="{ 'memory-tile--shown': faceUp.includes(index) || matched.includes(index), 'memory-tile--matched': matched.includes(index) }"
        type="button"
        :aria-label="matched.includes(index) || faceUp.includes(index) ? `Carte ${index + 1} : ${symbols[card]}` : `Carte ${index + 1}, cachée`"
        :aria-pressed="faceUp.includes(index) || matched.includes(index)"
        :disabled="matched.includes(index) || locked"
        @click="turnCard(index)"
      >
        <span class="memory-tile-back" aria-hidden="true">✦</span>
        <span class="memory-tile-face" aria-hidden="true">{{ symbols[card] }}</span>
      </button>
    </div>

    <p class="memory-status" aria-live="polite">
      {{ complete ? `Bravo ! Toutes les paires trouvées en ${moves} coups.` : 'Les cartes se retournent après chaque paire.' }}
    </p>
  </section>
</template>

<style scoped>
.memory-game{color:var(--ink)}.memory-header{display:flex;align-items:flex-start;justify-content:space-between;gap:.7rem}.memory-eyebrow{margin:0;color:var(--gold);font-size:.54rem;font-weight:700;letter-spacing:.16em}.memory-header h2{margin:.35rem 0 .2rem;font-family:var(--font-display);font-size:1.35rem;font-weight:500}.memory-subtitle{margin:0;color:var(--muted);font-size:.65rem}
.memory-reset{display:flex;min-height:2rem;align-items:center;gap:.35rem;padding:.4rem .55rem;border:1px solid var(--line);border-radius:.55rem;background:rgba(255,255,255,.025);color:#c6bbab;font-size:.57rem;cursor:pointer}.memory-reset :deep(svg){width:.8rem;color:var(--gold)}
.memory-meta{display:flex;justify-content:space-between;gap:.25rem;margin:.9rem 0 .6rem;color:#a6a7ad;font-size:.56rem}.memory-meta span{display:inline-flex;align-items:center;gap:.3rem}.memory-meta :deep(svg){width:.75rem;color:#d1b982}
.memory-board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem}.memory-tile{position:relative;display:grid;min-height:4.1rem;place-items:center;overflow:hidden;border:1px solid rgba(226,205,161,.16);border-radius:.68rem;background:linear-gradient(145deg,#292a36,#1a1d29);color:var(--gold-bright);font-family:var(--font-display);font-size:1.25rem;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}.memory-tile:hover:not(:disabled){transform:translateY(-2px);border-color:rgba(215,183,120,.5)}.memory-tile-back,.memory-tile-face{position:absolute;transition:opacity .15s ease,transform .25s ease}.memory-tile-back{color:rgba(215,183,120,.55);font-size:.95rem}.memory-tile-face{opacity:0;transform:rotateY(90deg) scale(.8)}.memory-tile--shown{border-color:rgba(215,183,120,.38);background:linear-gradient(145deg,#3b3540,#272632)}.memory-tile--shown .memory-tile-back{opacity:0;transform:rotateY(90deg)}.memory-tile--shown .memory-tile-face{opacity:1;transform:rotateY(0) scale(1)}.memory-tile--matched{border-color:rgba(141,167,143,.3);background:rgba(141,167,143,.08);color:#b4c8ad}
.memory-status{min-height:1rem;margin:.75rem 0 0;color:#969ba5;font-size:.6rem;text-align:center}
@media(max-width:600px){.memory-board{gap:.4rem}.memory-tile{min-height:3.5rem}.memory-meta{font-size:.52rem}.memory-reset span{display:none}}
@media(prefers-reduced-motion:reduce){.memory-tile,.memory-tile-back,.memory-tile-face{transition:none}}
</style>

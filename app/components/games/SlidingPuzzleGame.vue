<script setup lang="ts">
import { isSolved, scrambleTiles, slide } from '~/utils/games/slidepuzzle'
import { makeRng, randomSeed } from '~/utils/games/rng'

const props = withDefaults(defineProps<{ side?: 3 | 4 }>(), { side: 3 })
const tiles = ref<number[]>([])
const moves = ref(0)
const won = computed(() => tiles.value.length > 0 && isSolved(tiles.value))

function resetGame() {
  tiles.value = scrambleTiles(props.side, props.side * props.side * 4, makeRng(randomSeed()))
  moves.value = 0
}

function moveTile(index: number) {
  if (won.value) return
  const result = slide(tiles.value, props.side, index)
  if (!result) return
  tiles.value = result.tiles
  moves.value += 1
}

onMounted(resetGame)
</script>

<template>
  <section class="puzzle-game">
    <header class="puzzle-header">
      <div><p class="puzzle-eyebrow">LE PETIT DÉFI</p><h2>Remets les étoiles en place</h2><p>Fais glisser les tuiles pour retrouver l’ordre.</p></div>
      <button class="puzzle-reset" type="button" aria-label="Mélanger le puzzle" @click="resetGame"><UIcon name="i-lucide-shuffle" /></button>
    </header>
    <div class="puzzle-board" role="group" :aria-label="`Puzzle glissant ${props.side} par ${props.side}`" :style="{ '--puzzle-side': props.side }">
      <button
        v-for="(tile, index) in tiles"
        :key="`${index}-${tile}`"
        type="button"
        class="puzzle-tile"
        :class="{ 'puzzle-tile--empty': tile === 0 }"
        :disabled="tile === 0 || won"
        :aria-label="tile === 0 ? 'Case vide' : `Déplacer la tuile ${tile}`"
        @click="moveTile(index)"
      >
        <span v-if="tile">{{ tile === 5 ? '✦' : tile }}</span>
      </button>
    </div>
    <footer class="puzzle-footer"><span>{{ moves }} déplacement{{ moves > 1 ? 's' : '' }}</span><span aria-live="polite">{{ won ? 'Tout est en place. Bravo !' : 'Un coup à la fois.' }}</span></footer>
  </section>
</template>

<style scoped>
.puzzle-game{color:var(--ink)}.puzzle-header{display:flex;align-items:flex-start;justify-content:space-between;gap:.7rem}.puzzle-eyebrow{margin:0;color:var(--gold);font-size:.54rem;font-weight:700;letter-spacing:.16em}.puzzle-header h2{margin:.35rem 0 .2rem;font-family:var(--font-display);font-size:1.2rem;font-weight:500}.puzzle-header p:last-child{margin:0;color:var(--muted);font-size:.63rem}
.puzzle-reset{display:grid;width:2rem;height:2rem;place-items:center;border:1px solid var(--line);border-radius:.6rem;background:rgba(255,255,255,.025);color:var(--gold);cursor:pointer}.puzzle-reset :deep(svg){width:.9rem}
.puzzle-board{display:grid;grid-template-columns:repeat(var(--puzzle-side),minmax(0,1fr));gap:.42rem;width:min(100%,17rem);margin:1rem auto .7rem;padding:.5rem;border:1px solid rgba(226,205,161,.15);border-radius:.8rem;background:rgba(8,10,16,.4)}
.puzzle-tile{display:grid;aspect-ratio:1;place-items:center;border:1px solid rgba(215,183,120,.2);border-radius:.55rem;background:radial-gradient(circle at 30% 20%,rgba(215,183,120,.15),transparent 72%),linear-gradient(145deg,#34313a,#242531);color:#eed9a9;font-family:var(--font-display);font-size:1.35rem;cursor:pointer;transition:transform .16s ease,border-color .16s ease}.puzzle-tile:hover:not(:disabled){transform:scale(.97);border-color:rgba(215,183,120,.58)}.puzzle-tile--empty{border-style:dashed;background:rgba(255,255,255,.015)}.puzzle-footer{display:flex;justify-content:space-between;gap:.5rem;color:#9297a1;font-size:.57rem}.puzzle-footer span:last-child{color:#b6a780}
@media(prefers-reduced-motion:reduce){.puzzle-tile{transition:none}}
</style>

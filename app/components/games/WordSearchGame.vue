<script setup lang="ts">
import { generateWordSearch, lineCells, matchSelection, placementCells, type WordSearch } from '~/utils/games/wordsearch'
import { makeRng, randomSeed } from '~/utils/games/rng'

const props = withDefaults(defineProps<{
  size?: 10 | 12
  difficulty?: 'easy' | 'all-directions'
}>(), {
  size: 10,
  difficulty: 'easy'
})

const words = ['BONHEUR', 'TENDRESSE', 'AMOUR', 'JOIE', 'PAIX', 'SANTE', 'RIRE', 'ESPOIR']
const puzzle = ref<WordSearch | null>(null)
const foundWords = ref<string[]>([])
const selectionStart = ref<[number, number] | null>(null)
const selectedCells = ref<[number, number][]>([])
const status = ref('Préparation de la grille…')

const selectedKeys = computed(() => new Set(selectedCells.value.map(([row, column]) => `${row},${column}`)))
const foundKeys = computed(() => {
  const keys = new Set<string>()
  for (const placement of puzzle.value?.placements ?? []) {
    if (!foundWords.value.includes(placement.word)) continue
    for (const [row, column] of placementCells(placement)) keys.add(`${row},${column}`)
  }
  return keys
})

function startNewGame() {
  puzzle.value = generateWordSearch(props.size, words, makeRng(randomSeed()), props.difficulty === 'all-directions')
  foundWords.value = []
  selectionStart.value = null
  selectedCells.value = []
  status.value = puzzle.value ? 'Choisis une première lettre, puis une deuxième.' : 'La grille n’a pas pu être créée. Réessaie.'
}

function chooseCell(row: number, column: number) {
  if (!puzzle.value) return

  if (!selectionStart.value) {
    selectionStart.value = [row, column]
    selectedCells.value = [[row, column]]
    status.value = 'Choisis l’extrémité du mot en ligne droite.'
    return
  }

  const cells = lineCells(selectionStart.value, [row, column])
  if (!cells) {
    selectionStart.value = [row, column]
    selectedCells.value = [[row, column]]
    status.value = 'Sélectionne une ligne droite, puis réessaie.'
    return
  }

  const word = matchSelection(puzzle.value, cells, new Set(foundWords.value))
  selectionStart.value = null
  selectedCells.value = []

  if (!word) {
    status.value = 'Ce n’est pas un mot de la liste. Essaie encore.'
    return
  }

  foundWords.value = [...foundWords.value, word]
  status.value = foundWords.value.length === words.length
    ? 'Tous les souhaits sont trouvés. Bravo !'
    : `Bien trouvé : ${word} !`
}

function clearSelection() {
  selectionStart.value = null
  selectedCells.value = []
  status.value = 'Choisis une première lettre, puis une deuxième.'
}

onMounted(startNewGame)
</script>

<template>
  <section class="word-search">
    <header class="word-search__header">
      <div>
        <p class="word-search__eyebrow">LES MOTS QUE L’ON SE SOUHAITE</p>
        <h2>Une grille de douceur</h2>
        <p class="word-search__intro">Relie les deux extrémités d’un mot caché.</p>
      </div>
      <button class="word-search__reset" type="button" aria-label="Nouvelle grille" @click="startNewGame">
        <UIcon name="i-lucide-shuffle" aria-hidden="true" />
      </button>
    </header>

    <div v-if="puzzle" class="word-search__grid" role="group" :aria-label="`Grille de mots mêlés ${props.size} par ${props.size}`" :style="{ '--word-search-size': props.size }">
      <template v-for="(row, rowIndex) in puzzle.grid" :key="rowIndex">
        <button
          v-for="(letter, columnIndex) in row"
          :key="`${rowIndex}-${columnIndex}`"
          class="word-search__cell"
          :class="{
            'word-search__cell--selected': selectedKeys.has(`${rowIndex},${columnIndex}`),
            'word-search__cell--found': foundKeys.has(`${rowIndex},${columnIndex}`)
          }"
          type="button"
          :aria-label="`Ligne ${rowIndex + 1}, colonne ${columnIndex + 1} : ${letter}`"
          :aria-pressed="selectedKeys.has(`${rowIndex},${columnIndex}`) || foundKeys.has(`${rowIndex},${columnIndex}`)"
          @click="chooseCell(rowIndex, columnIndex)"
        >
          {{ letter }}
        </button>
      </template>
    </div>

    <div class="word-search__words" aria-label="Mots à trouver">
      <span
        v-for="word in words"
        :key="word"
        class="word-search__word"
        :class="{ 'word-search__word--found': foundWords.includes(word) }"
      >
        <UIcon :name="foundWords.includes(word) ? 'i-lucide-check' : 'i-lucide-sparkles'" aria-hidden="true" />
        {{ word }}
      </span>
    </div>

    <footer class="word-search__footer">
      <p aria-live="polite">{{ status }}</p>
      <button v-if="selectionStart" type="button" @click="clearSelection">Effacer</button>
    </footer>
  </section>
</template>

<style scoped>
.word-search{color:var(--ink)}.word-search__header{display:flex;align-items:flex-start;justify-content:space-between;gap:.7rem}.word-search__eyebrow{margin:0;color:var(--gold);font-size:.54rem;font-weight:700;letter-spacing:.14em}.word-search__header h2{margin:.35rem 0 .2rem;font-family:var(--font-display);font-size:1.25rem;font-weight:500}.word-search__intro{margin:0;color:var(--muted);font-size:.63rem}
.word-search__reset{display:grid;width:2rem;height:2rem;place-items:center;border:1px solid var(--line);border-radius:.6rem;background:rgba(255,255,255,.025);color:var(--gold);cursor:pointer}.word-search__reset :deep(svg){width:.9rem}
.word-search__grid{display:grid;grid-template-columns:repeat(var(--word-search-size),minmax(0,1fr));gap:.2rem;width:min(100%,24rem);margin:1rem auto .8rem;padding:.45rem;border:1px solid rgba(226,205,161,.15);border-radius:.8rem;background:rgba(8,10,16,.4)}
.word-search__cell{display:grid;aspect-ratio:1;min-width:0;place-items:center;padding:0;border:1px solid rgba(215,183,120,.13);border-radius:.3rem;background:linear-gradient(145deg,#292a36,#1a1d29);color:#d5d0c8;font-size:clamp(.5rem,1.9vw,.75rem);font-weight:650;cursor:pointer;transition:background .16s ease,border-color .16s ease,color .16s ease}.word-search__cell:hover,.word-search__cell--selected{border-color:rgba(240,215,161,.65);background:rgba(215,183,120,.16);color:var(--gold-bright)}.word-search__cell--found{border-color:rgba(141,167,143,.38);background:rgba(141,167,143,.13);color:#c7d7bd}
.word-search__words{display:flex;flex-wrap:wrap;gap:.35rem}.word-search__word{display:inline-flex;align-items:center;gap:.25rem;padding:.28rem .4rem;border:1px solid var(--line);border-radius:999px;color:#c4bdaf;font-size:.52rem;letter-spacing:.04em}.word-search__word :deep(svg){width:.65rem;color:var(--gold)}.word-search__word--found{border-color:rgba(141,167,143,.32);color:#c7d7bd;text-decoration:line-through;text-decoration-color:rgba(141,167,143,.7)}.word-search__word--found :deep(svg){color:#a9c29f}
.word-search__footer{display:flex;min-height:1.8rem;align-items:center;justify-content:space-between;gap:.5rem;margin-top:.55rem}.word-search__footer p{margin:0;color:#a7a8af;font-size:.58rem}.word-search__footer button{border:0;background:none;color:var(--gold-bright);font-size:.58rem;cursor:pointer}
@media(prefers-reduced-motion:reduce){.word-search__cell{transition:none}}
</style>

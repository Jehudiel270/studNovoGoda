<script setup lang="ts">
import AlgorithmStudio from './AlgorithmStudio.vue'
import { computed, ref } from 'vue'
import { algorithmRegistry } from '../utils/algorithms/registry'
import type { AlgorithmDefinition, AlgorithmId, AlgorithmParams } from '../utils/algorithms/types'
import { normalizeGiftAlgorithmSettings, type GiftAlgorithmSettings } from '#shared/algorithm-experience'

const props = defineProps<{ modelValue: GiftAlgorithmSettings }>()
const emit = defineEmits<{ 'update:modelValue': [value: GiftAlgorithmSettings] }>()
const search = ref('')
const activeCategory = ref<'all' | 'visual' | 'logic' | 'message'>('all')
const categories = [
  { value: 'all', label: 'Tous' },
  { value: 'visual', label: 'Arts visuels' },
  { value: 'logic', label: 'Logique & code' },
  { value: 'message', label: 'Messages' }
] as const

function categoryFor(id: AlgorithmId) {
  if (id.includes('love_message') || id === 'love_text_console') return 'message'
  if (id.includes('heart') || id.includes('sunflower') || id.includes('orbit') || id.includes('spirograph') || id.includes('mandelbrot') || id.includes('matrix_rain') || id.includes('lsystem')) return 'visual'
  return 'logic'
}

function algorithmTitle(id: AlgorithmId) {
  return id.split('_').map(word => `${word[0]?.toLocaleUpperCase('fr') ?? ''}${word.slice(1)}`).join(' ')
}

function algorithmDescription(algorithm: AlgorithmDefinition) {
  const separator = algorithm.doc.indexOf(':')
  return separator >= 0 ? algorithm.doc.slice(separator + 1).trim() : algorithm.doc
}

const filteredAlgorithms = computed(() => {
  const query = search.value.trim().toLocaleLowerCase('fr')
  return algorithmRegistry.filter((algorithm) => {
    const matchesCategory = activeCategory.value === 'all' || categoryFor(algorithm.id) === activeCategory.value
    const matchesSearch = !query || `${algorithmTitle(algorithm.id)} ${algorithmDescription(algorithm)}`
      .toLocaleLowerCase('fr')
      .includes(query)
    return matchesCategory && matchesSearch
  })
})

function updateAlgorithm(algorithmId: AlgorithmId) {
  emit('update:modelValue', { algorithmId, params: {} })
}

function selectAlgorithm(algorithmId: AlgorithmId) {
  if (algorithmId !== props.modelValue.algorithmId) updateAlgorithm(algorithmId)
}

function updateParams(params: AlgorithmParams) {
  emit('update:modelValue', { ...normalizeGiftAlgorithmSettings(props.modelValue), params })
}
</script>

<template>
  <section class="algorithm-settings" aria-label="Réglages de l’algorithme">
    <header class="algorithm-settings__catalog-heading">
      <div><p>CATALOGUE INTERACTIF</p><h3>Choisissez une expérience</h3></div>
      <span>{{ filteredAlgorithms.length }} résultat{{ filteredAlgorithms.length === 1 ? '' : 's' }}</span>
    </header>
    <label class="algorithm-settings__search">Rechercher un algorithme
      <input v-model="search" class="field-control" type="search" placeholder="Ex. cœur, labyrinthe, message…">
    </label>
    <div class="algorithm-settings__categories" role="group" aria-label="Catégories d’algorithmes">
      <button v-for="category in categories" :key="category.value" type="button" :aria-pressed="activeCategory === category.value" @click="activeCategory = category.value">{{ category.label }}</button>
    </div>
    <div class="algorithm-settings__cards">
      <button
        v-for="algorithm in filteredAlgorithms"
        :key="algorithm.id"
        type="button"
        class="algorithm-settings__card"
        :class="{ 'algorithm-settings__card--selected': modelValue.algorithmId === algorithm.id }"
        :aria-pressed="modelValue.algorithmId === algorithm.id"
        @click="selectAlgorithm(algorithm.id)"
      >
        <span><UIcon :name="categoryFor(algorithm.id) === 'visual' ? 'i-lucide-sparkles' : categoryFor(algorithm.id) === 'message' ? 'i-lucide-message-heart' : 'i-lucide-brain'" /></span>
        <strong>{{ algorithmTitle(algorithm.id) }}</strong>
        <small>{{ algorithmDescription(algorithm) }}</small>
        <UIcon v-if="modelValue.algorithmId === algorithm.id" class="algorithm-settings__check" name="i-lucide-circle-check" />
      </button>
    </div>
    <p v-if="!filteredAlgorithms.length" class="algorithm-settings__empty">Aucun algorithme ne correspond à ces filtres.</p>
    <AlgorithmStudio
      :algorithm-id="modelValue.algorithmId"
      :params="modelValue.params"
      label="Configuration de l’activité algorithme"
      :show-selector="false"
      @update:algorithm-id="updateAlgorithm"
      @update:params="updateParams"
    />
  </section>
</template>

<style scoped>
.algorithm-settings { display: grid; width: 100%; gap:.75rem; margin-top: 1rem; padding: 1rem; border: 1px solid var(--line); border-radius: .9rem; background: var(--panel); color: var(--ink); }
.algorithm-settings__catalog-heading{display:flex;align-items:center;justify-content:space-between;gap:.6rem}
.algorithm-settings__catalog-heading p{margin:0 0 .2rem;color:var(--gold);font-size:.5rem;font-weight:750;letter-spacing:.14em}
.algorithm-settings__catalog-heading h3{margin:0;color:var(--ink);font-size:.78rem}
.algorithm-settings__catalog-heading>span{color:var(--muted);font-size:.55rem}
.algorithm-settings__search{display:grid;gap:.35rem;color:var(--muted);font-size:.6rem}
.algorithm-settings__search .field-control{min-height:2.4rem;font-size:.62rem}
.algorithm-settings__categories{display:flex;flex-wrap:wrap;gap:.35rem}
.algorithm-settings__categories button{min-height:2rem;padding:.35rem .6rem;border:1px solid var(--line);border-radius:99px;background:transparent;color:var(--muted);font:inherit;font-size:.55rem;cursor:pointer}
.algorithm-settings__categories button[aria-pressed=true]{border-color:rgba(0,102,255,.45);background:rgba(0,102,255,.1);color:var(--ink)}
.algorithm-settings__cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,13rem),1fr));gap:.45rem;max-height:20rem;overflow:auto;padding:.15rem}
.algorithm-settings__card{position:relative;display:grid;align-content:start;gap:.28rem;min-width:0;min-height:5.2rem;padding:.65rem;border:1px solid var(--line);border-radius:.65rem;background:var(--panel-solid);color:var(--ink);text-align:left;cursor:pointer}
.algorithm-settings__card:hover,.algorithm-settings__card--selected{border-color:rgba(0,102,255,.48);background:rgba(0,102,255,.07)}
.algorithm-settings__card>span{display:grid;width:1.6rem;height:1.6rem;place-items:center;border:1px solid rgba(0,102,255,.28);border-radius:.48rem;color:var(--gold)}
.algorithm-settings__card>span :deep(svg){width:.8rem}
.algorithm-settings__card strong{padding-right:1rem;font-size:.58rem}
.algorithm-settings__card small{display:-webkit-box;overflow:hidden;color:var(--muted);font-size:.52rem;line-height:1.4;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.algorithm-settings__check{position:absolute;top:.65rem;right:.65rem;width:.8rem;color:var(--gold-bright)}
.algorithm-settings__empty{margin:0;color:var(--muted);font-size:.6rem}
@media(max-width:600px){.algorithm-settings{padding:.65rem}}
</style>

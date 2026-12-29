<script setup lang="ts">
import AlgorithmStudio from './AlgorithmStudio.vue'
import { algos } from '../data/algos'
import type { AlgoRenderType } from '../data/algos'
import type { GiftAlgorithmId } from '#shared/algorithm-experience'
import type { AlgorithmResult } from '../utils/algorithms/types'
import { publicExperienceText, type PublicExperienceCopyKey } from '#shared/public-experience-copy'

type Category = 'all' | 'coeur' | 'analyste'
type RenderFilter = 'all' | AlgoRenderType

const props = withDefaults(defineProps<{ language?: string, effectsOn?: boolean }>(), { language: 'fr', effectsOn: true })
const route = useRoute()
const router = useRouter()
const search = ref('')
const activeType = ref<RenderFilter>('all')
const activeCategory = ref<Category>(route.query.categorie === 'analyste' ? 'analyste' : 'all')
const previewKey = ref(0)
const sourceCode = ref('')
const sourceLoading = ref(false)
const sourceError = ref('')
const loadedSourceId = ref<GiftAlgorithmId | null>(null)
const algorithmResult = ref<AlgorithmResult | null>(null)
const config = useRuntimeConfig()
let sourceRequestId = 0
const selectedId = computed(() => {
  const value = typeof route.query.algo === 'string' ? route.query.algo : ''
  return algos.find(algo => algo.id === value)?.id ?? null
})
const selectedAlgorithm = computed(() => algos.find(algorithm => algorithm.id === selectedId.value))
const selectedIndex = computed(() => algos.findIndex(algorithm => algorithm.id === selectedId.value))
const t = (key: PublicExperienceCopyKey, ...values: (string | number)[]) => publicExperienceText(props.language, key, ...values)
const categories = computed(() => [
  { id: 'all' as const, key: 'allAlgorithms' as const, icon: 'i-lucide-orbit', count: algos.length },
  { id: 'coeur' as const, key: 'heartCreations' as const, icon: 'i-lucide-heart', count: algos.filter(algo => algo.category === 'coeur').length },
  { id: 'analyste' as const, key: 'businessAnalyst' as const, icon: 'i-lucide-briefcase-business', count: algos.filter(algo => algo.category === 'analyste').length }
])
const renderTypes: Array<{ id: RenderFilter, key: PublicExperienceCopyKey, icon: string }> = [
  { id: 'all', key: 'allAlgorithms', icon: 'i-lucide-orbit' },
  { id: 'points', key: 'points', icon: 'i-lucide-sparkles' },
  { id: 'grille', key: 'grids', icon: 'i-lucide-grid-3x3' },
  { id: 'frames', key: 'animations', icon: 'i-lucide-film' },
  { id: 'texte', key: 'text', icon: 'i-lucide-type' },
  { id: 'image', key: 'images', icon: 'i-lucide-image' }
]
const filteredAlgorithms = computed(() => {
  const query = search.value.trim().toLocaleLowerCase('fr')
  return algos.filter((algorithm) => {
    const matchesType = activeType.value === 'all' || algorithm.renderType === activeType.value
    const matchesCategory = activeCategory.value === 'all' || algorithm.category === activeCategory.value
    const searchable = `${algorithm.title} ${algorithm.description} ${algorithm.tags.join(' ')}`.toLocaleLowerCase('fr')
    return matchesType && matchesCategory && (!query || searchable.includes(query))
  })
})
const siteHome = computed(() => {
  const code = route.params.code
  return typeof code === 'string' ? `/v/${encodeURIComponent(code)}` : '/'
})
const resultSummary = computed(() => {
  const summary = algorithmResult.value?.summary
  return summary && typeof summary === 'object' && !Array.isArray(summary)
    ? Object.entries(summary)
    : []
})
const resultSegments = computed(() => {
  const names = algorithmResult.value?.segments
  const sizes = algorithmResult.value?.clusters
  if (!Array.isArray(names) || !Array.isArray(sizes)) return []
  return names.map((name, index) => ({ name: String(name), size: Number(sizes[index] ?? 0) }))
})

useHead(() => ({ title: selectedAlgorithm.value?.title ?? t('algorithms') }))

function renderIcon(type: AlgoRenderType) {
  return renderTypes.find(item => item.id === type)?.icon ?? 'i-lucide-heart'
}

function renderLabel(type: AlgoRenderType) {
  const item = renderTypes.find(item => item.id === type)
  return item ? t(item.key) : type
}

function selectAlgorithm(id?: GiftAlgorithmId) {
  sourceCode.value = ''
  sourceError.value = ''
  loadedSourceId.value = null
  previewKey.value++
  const query = { ...route.query }
  if (id) query.algo = id
  else delete query.algo
  void router.push({ path: route.path, query })
}

function moveSelection(direction: -1 | 1) {
  const nextIndex = (selectedIndex.value + direction + algos.length) % algos.length
  selectAlgorithm(algos[nextIndex]!.id)
}

function resetParameters() {
  previewKey.value++
}

watch(selectedId, (id) => {
  sourceRequestId++
  sourceLoading.value = false
  sourceCode.value = ''
  sourceError.value = ''
  loadedSourceId.value = null
  algorithmResult.value = null
  if (id && import.meta.client) void loadSourceCode()
}, { immediate: true })

async function loadSourceCode() {
  if (!selectedAlgorithm.value || loadedSourceId.value === selectedAlgorithm.value.id || sourceLoading.value) return

  const algorithm = selectedAlgorithm.value
  const requestId = ++sourceRequestId
  sourceLoading.value = true
  sourceError.value = ''
  try {
    const assetRoot = new URL(config.app.baseURL, window.location.origin)
    const response = await fetch(new URL(`algo-python/${algorithm.id}.py`, assetRoot))
    if (!response.ok) throw new Error(`réponse HTTP ${response.status}`)
    const code = await response.text()
    if (!code.trim()) throw new Error('le fichier Python est vide')
    if (requestId !== sourceRequestId || selectedId.value !== algorithm.id) return
    sourceCode.value = code
    loadedSourceId.value = algorithm.id
  } catch (error) {
    if (requestId !== sourceRequestId) return
    console.error('Impossible de charger le fichier source de l’algorithme.', error)
    sourceError.value = t('pythonSourceError')
  } finally {
    if (requestId === sourceRequestId) sourceLoading.value = false
  }
}

function handleAlgorithmResult(result: AlgorithmResult) {
  algorithmResult.value = result
}

function formatResultValue(value: unknown) {
  if (Array.isArray(value)) return value.join(' · ')
  if (value && typeof value === 'object') return JSON.stringify(value)
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non'
  return String(value)
}
</script>

<template>
  <section class="gift-algorithms" :aria-label="t('algorithms')">
    <template v-if="!selectedAlgorithm">
      <header class="gift-algorithms__intro">
        <NuxtLink :to="siteHome" class="gift-algorithms__back"><UIcon name="i-lucide-arrow-left" />{{ t('backToSite') }}</NuxtLink>
        <p class="gift-algorithms__eyebrow">{{ t('algorithmCollection', algos.length) }}</p>
        <h2>{{ t('algorithms') }}</h2>
        <p>{{ t('exploreAlgorithms') }}</p>
      </header>

      <section class="gift-algorithms__filters-area" :aria-label="t('browseAlgorithms')">
        <label class="gift-algorithms__search">
          <UIcon name="i-lucide-search" aria-hidden="true" />
          <span class="sr-only">{{ t('searchAlgorithm') }}</span>
          <input v-model="search" type="search" :placeholder="t('searchAlgorithmPlaceholder')">
        </label>

        <div class="gift-algorithms__filters" role="group" :aria-label="t('algorithmCategories')">
          <button
            v-for="category in categories"
            :key="category.id"
            type="button"
            :aria-pressed="activeCategory === category.id"
            :class="{ 'is-active': activeCategory === category.id }"
            @click="activeCategory = category.id"
          >
            <UIcon :name="category.icon" aria-hidden="true" />
            {{ t(category.key) }}
            <span>{{ category.count }}</span>
          </button>
        </div>

        <div class="gift-algorithms__filters" role="group" :aria-label="t('renderTypes')">
          <button
            v-for="type in renderTypes"
            :key="type.id"
            type="button"
            :aria-pressed="activeType === type.id"
            :class="{ 'is-active': activeType === type.id }"
            @click="activeType = type.id"
          >
            <UIcon :name="type.icon" aria-hidden="true" />
            {{ t(type.key) }}
            <span v-if="type.id === 'all'">{{ algos.length }}</span>
          </button>
        </div>
      </section>

      <Transition name="algo-result" mode="out-in">
        <p :key="filteredAlgorithms.length" class="gift-algorithms__count" aria-live="polite">
          {{ t('algorithmResults', filteredAlgorithms.length) }}
        </p>
      </Transition>

      <TransitionGroup
        v-if="filteredAlgorithms.length"
        name="algo-list"
        tag="section"
        appear
        :aria-label="t('availableAlgorithms')"
        class="gift-algorithms__grid"
      >
        <NuxtLink
          v-for="(algorithm, index) in filteredAlgorithms"
          :key="algorithm.id"
          :to="{ path: route.path, query: { ...route.query, algo: algorithm.id } }"
          :prefetch-on="{ visibility: false, interaction: true }"
          :style="{ '--algo-enter-delay': `${Math.min(index * 42, 336)}ms` }"
          class="gift-algorithms__card"
        >
          <span class="gift-algorithms__card-top">
            <span class="gift-algorithms__icon"><UIcon :name="renderIcon(algorithm.renderType)" /></span>
            <span class="gift-algorithms__index">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="gift-algorithms__type">{{ renderLabel(algorithm.renderType) }}</span>
          </span>
          <strong>{{ algorithm.title }}</strong>
          <span class="gift-algorithms__description">{{ algorithm.description }}</span>
          <span class="gift-algorithms__card-bottom">
            <span class="gift-algorithms__tags">
              <span v-for="tag in algorithm.tags.slice(0, 3)" :key="tag">{{ tag }}</span>
            </span>
            <UIcon name="i-lucide-arrow-up-right" />
          </span>
        </NuxtLink>
      </TransitionGroup>

      <Transition v-else name="algo-result" appear>
        <div class="gift-algorithms__empty" role="status">
          <UIcon name="i-lucide-search-x" />
          <p>{{ t('emptyAlgorithms') }}</p>
          <button type="button" @click="search = ''; activeType = 'all'; activeCategory = 'all'">{{ t('clearFilters') }}</button>
        </div>
      </Transition>
    </template>

    <template v-else>
      <header class="gift-algorithms__detail-heading">
        <div class="gift-algorithms__detail-navigation">
          <button type="button" class="gift-algorithms__back" @click="selectAlgorithm()">
            <UIcon name="i-lucide-arrow-left" /> {{ t('backToAlgorithms') }}
          </button>
          <nav :aria-label="t('algorithmNavigation')">
            <button type="button" @click="moveSelection(-1)">‹ {{ t('previous') }}</button>
            <button type="button" @click="moveSelection(1)">{{ t('next') }} ›</button>
          </nav>
        </div>
        <div class="gift-algorithms__detail-tags">
          <span class="gift-algorithms__detail-type">{{ renderLabel(selectedAlgorithm.renderType) }}</span>
          <span v-for="tag in selectedAlgorithm.tags" :key="tag">{{ tag }}</span>
        </div>
        <h2>{{ selectedAlgorithm.title }}</h2>
        <p>{{ selectedAlgorithm.description }}</p>
      </header>

      <section class="gift-algorithms__studio" :aria-label="t('parametersPreview')">
        <header>
          <h3>{{ t('parametersPreview') }}</h3>
          <button type="button" @click="resetParameters"><UIcon name="i-lucide-rotate-ccw" />{{ t('reset') }}</button>
        </header>
        <AlgorithmStudio
          :key="`${selectedAlgorithm.id}-${previewKey}`"
          :algorithm-id="selectedAlgorithm.id"
          :show-selector="false"
          :show-description="false"
          :label="t('parametersPreview')"
          :language="props.language"
          :effects-on="props.effectsOn"
          @result="handleAlgorithmResult"
        />
        <dl v-if="resultSummary.length" class="gift-algorithms__result-summary" :aria-label="t('calculatedResults')">
          <div v-for="([label, value]) in resultSummary" :key="label">
            <dt>{{ label.replaceAll('_', ' ') }}</dt>
            <dd>{{ formatResultValue(value) }}</dd>
          </div>
        </dl>
        <ul v-if="resultSegments.length" class="gift-algorithms__result-segments" :aria-label="t('clientSegments')">
          <li v-for="segment in resultSegments" :key="segment.name">
            {{ segment.name }} <span>· {{ segment.size }} {{ t('clients') }}</span>
          </li>
        </ul>
      </section>

      <section class="gift-algorithms__source">
        <h3><UIcon name="i-lucide-code-xml" />{{ t('pythonFile') }}</h3>
        <pre v-if="sourceLoading" role="status">{{ t('loadingPython') }}</pre>
        <p v-else-if="sourceError" class="gift-algorithms__source-error" role="alert">{{ sourceError }}</p>
        <pre v-else><code>{{ sourceCode }}</code></pre>
      </section>
    </template>
  </section>
</template>

<style scoped>
.gift-algorithms{display:grid;gap:1rem;min-width:0;color:#f5edf5}
.gift-algorithms__intro{padding-bottom:1.1rem;border-bottom:1px solid color-mix(in srgb,var(--gift-primary) 20%,transparent);animation:algo-intro-reveal 760ms cubic-bezier(.22,1,.36,1) both}
.gift-algorithms__back{display:inline-flex;align-items:center;gap:.45rem;padding:.35rem .7rem;border:1px solid color-mix(in srgb,var(--gift-primary) 25%,transparent);border-radius:99px;background:color-mix(in srgb,var(--gift-background) 90%,var(--gift-primary));color:var(--gift-primary);font:inherit;font-size:.7rem;text-decoration:none;cursor:pointer;transition:background-color .2s,border-color .2s}
.gift-algorithms__back:hover{border-color:var(--gift-primary);background:color-mix(in srgb,var(--gift-background) 82%,var(--gift-primary))}
.gift-algorithms__back :deep(svg){width:.9rem}
.gift-algorithms__eyebrow{margin:.8rem 0 .45rem;color:var(--gift-primary);font-size:.56rem;font-weight:750;letter-spacing:.2em;text-transform:uppercase}
.gift-algorithms__intro h2,.gift-algorithms__detail-heading h2{margin:0;color:var(--gift-primary);font-size:clamp(1.55rem,4vw,2.4rem);font-weight:650}
.gift-algorithms__intro>p:last-child,.gift-algorithms__detail-heading>p{max-width:42rem;margin:.55rem 0 0;color:color-mix(in srgb,#fff 80%,var(--gift-secondary));font-size:.75rem;line-height:1.6}
.gift-algorithms__filters-area{display:grid;gap:1rem;animation:algo-intro-reveal 760ms cubic-bezier(.22,1,.36,1) 90ms both}
.gift-algorithms__search{display:flex;max-width:36rem;align-items:center;gap:.6rem;padding:0 .8rem;border:1px solid color-mix(in srgb,var(--gift-primary) 24%,transparent);border-radius:.75rem;background:color-mix(in srgb,var(--gift-background) 88%,var(--gift-primary));color:var(--gift-secondary)}
.gift-algorithms__search :deep(svg){width:1rem;flex:none}
.gift-algorithms__search input{width:100%;min-width:0;min-height:2.8rem;border:0;outline:0;background:transparent;color:white;font:inherit;font-size:.72rem}
.gift-algorithms__search input::placeholder{color:color-mix(in srgb,var(--gift-secondary) 55%,transparent)}
.gift-algorithms__search:focus-within{border-color:var(--gift-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--gift-primary) 18%,transparent)}
.gift-algorithms__filters{display:flex;flex-wrap:wrap;gap:.4rem}
.gift-algorithms__filters button,.gift-algorithms__detail-navigation nav button{display:inline-flex;min-height:2.5rem;align-items:center;gap:.4rem;padding:.45rem .7rem;border:1px solid color-mix(in srgb,var(--gift-primary) 18%,transparent);border-radius:.65rem;background:color-mix(in srgb,var(--gift-background) 93%,var(--gift-primary));color:color-mix(in srgb,#fff 82%,var(--gift-secondary));font:inherit;font-size:.61rem;cursor:pointer;transition:background-color .2s,border-color .2s,color .2s}
.gift-algorithms__filters button.is-active,.gift-algorithms__filters button:hover,.gift-algorithms__detail-navigation nav button:hover{border-color:color-mix(in srgb,var(--gift-primary) 55%,transparent);background:color-mix(in srgb,var(--gift-background) 80%,var(--gift-primary));color:#fff}
.gift-algorithms__filters button :deep(svg){width:.85rem}
.gift-algorithms__filters button span{color:color-mix(in srgb,var(--gift-secondary) 85%,#fff);font-size:.53rem}
.gift-algorithms__count{margin:0;color:color-mix(in srgb,#fff 62%,var(--gift-secondary));font-size:.58rem}
.gift-algorithms__grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));gap:.8rem}
.gift-algorithms__card{position:relative;isolation:isolate;display:flex;min-width:0;min-height:17.5rem;flex-direction:column;gap:.8rem;overflow:hidden;padding:1.25rem;border:1px solid color-mix(in srgb,var(--gift-primary) 42%,transparent);border-radius:.55rem;background:color-mix(in srgb,var(--gift-background) 95%,var(--gift-primary));box-shadow:0 .7rem 1.8rem color-mix(in srgb,var(--gift-primary) 8%,transparent);color:inherit;text-align:left;text-decoration:none;cursor:pointer;transition:transform .3s,border-color .3s,background-color .3s,box-shadow .35s}
.gift-algorithms__card:before{position:absolute;z-index:-1;inset:0;background:linear-gradient(115deg,color-mix(in srgb,var(--gift-primary) 16%,transparent),color-mix(in srgb,var(--gift-secondary) 7%,transparent) 46%,transparent 74%);content:"";opacity:0;transform:translateX(-12%);transition:opacity .28s,transform .45s}
.gift-algorithms__card:hover,.gift-algorithms__card:focus-visible{transform:translateY(-4px);border-color:color-mix(in srgb,var(--gift-primary) 68%,var(--gift-secondary));background:color-mix(in srgb,var(--gift-background) 91%,var(--gift-primary));box-shadow:0 1rem 2.5rem color-mix(in srgb,var(--gift-primary) 18%,transparent),0 0 0 1px color-mix(in srgb,var(--gift-secondary) 14%,transparent);outline:none}
.gift-algorithms__card:hover:before,.gift-algorithms__card:focus-visible:before{opacity:1;transform:translateX(0)}
.gift-algorithms__card-top,.gift-algorithms__card-bottom{display:flex;align-items:center;gap:.55rem}
.gift-algorithms__icon{display:grid;width:3.75rem;height:3.75rem;flex:none;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 28%,transparent);border-radius:.72rem;background:color-mix(in srgb,var(--gift-primary) 76%,transparent);color:var(--gift-background);transition:transform .35s,filter .22s}
.gift-algorithms__card:hover .gift-algorithms__icon,.gift-algorithms__card:focus-visible .gift-algorithms__icon{transform:rotate(-7deg) scale(1.05);filter:saturate(1.12)}
.gift-algorithms__icon :deep(svg){width:1.1rem}
.gift-algorithms__index{color:color-mix(in srgb,#fff 70%,var(--gift-secondary));font:.6rem ui-monospace,monospace}
.gift-algorithms__type{margin-left:auto;padding:.28rem .42rem;border:1px solid color-mix(in srgb,var(--gift-secondary) 24%,transparent);border-radius:.3rem;color:color-mix(in srgb,#fff 82%,var(--gift-secondary));font-size:.48rem;text-transform:uppercase;letter-spacing:.12em}
.gift-algorithms__card>strong{color:var(--gift-primary);font-size:clamp(1.05rem,2vw,1.35rem);font-weight:550;line-height:1.35}
.gift-algorithms__description{display:-webkit-box;overflow:hidden;color:color-mix(in srgb,#fff 80%,var(--gift-secondary));font-size:.82rem;line-height:1.55;-webkit-box-orient:vertical;-webkit-line-clamp:3}
.gift-algorithms__card-bottom{justify-content:space-between;align-items:flex-end;margin-top:auto;padding-top:.5rem;color:color-mix(in srgb,#fff 65%,var(--gift-secondary));font-size:.48rem;text-transform:uppercase;letter-spacing:.08em}
.gift-algorithms__tags{display:flex;min-width:0;flex-wrap:wrap;gap:.4rem}
.gift-algorithms__tags>span{padding:.35rem .5rem;border-radius:.32rem;background:color-mix(in srgb,var(--gift-primary) 22%,transparent);color:color-mix(in srgb,#fff 88%,var(--gift-secondary));font-size:.53rem;letter-spacing:.1em}
.gift-algorithms__card-bottom :deep(svg){width:.8rem;flex:none;color:var(--gift-primary)}
.gift-algorithms__empty{display:grid;justify-items:center;gap:.55rem;padding:2rem;border:1px dashed color-mix(in srgb,var(--gift-secondary) 24%,transparent);border-radius:.8rem;color:color-mix(in srgb,#fff 80%,var(--gift-secondary));text-align:center}
.gift-algorithms__empty :deep(svg){width:1.3rem}
.gift-algorithms__empty p{margin:0;font-size:.7rem}
.gift-algorithms__empty button{border:0;background:none;color:var(--gift-primary);font:inherit;font-size:.65rem;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.gift-algorithms__detail-heading{display:grid;gap:.75rem}
.gift-algorithms__detail-navigation{display:flex;align-items:center;justify-content:space-between;gap:.75rem}
.gift-algorithms__detail-navigation nav{display:flex;gap:.35rem}
.gift-algorithms__detail-tags{display:flex;flex-wrap:wrap;gap:.4rem}
.gift-algorithms__detail-tags>span{padding:.3rem .55rem;border:1px solid color-mix(in srgb,var(--gift-secondary) 24%,transparent);border-radius:99px;color:color-mix(in srgb,#fff 85%,var(--gift-secondary));font-size:.52rem;text-transform:uppercase;letter-spacing:.12em}
.gift-algorithms__detail-tags>.gift-algorithms__detail-type{border-color:color-mix(in srgb,var(--gift-primary) 42%,transparent);color:var(--gift-primary)}
.gift-algorithms__studio{display:grid;gap:.8rem;padding:clamp(.8rem,3vw,1.25rem);border:1px solid color-mix(in srgb,var(--gift-primary) 23%,transparent);border-radius:1rem;background:color-mix(in srgb,var(--gift-background) 94%,var(--gift-primary))}
.gift-algorithms__studio>header{display:flex;align-items:center;justify-content:space-between;gap:.5rem}
.gift-algorithms__studio h3{margin:0;color:var(--gift-primary);font-size:.72rem}
.gift-algorithms__studio>header button{display:flex;align-items:center;gap:.35rem;min-height:2rem;padding:.35rem .55rem;border:1px solid color-mix(in srgb,var(--gift-primary) 24%,transparent);border-radius:99px;background:transparent;color:color-mix(in srgb,#fff 85%,var(--gift-secondary));font:inherit;font-size:.55rem;cursor:pointer}
.gift-algorithms__studio>header button :deep(svg){width:.75rem}
.gift-algorithms__source{overflow:hidden;border:1px solid color-mix(in srgb,var(--gift-primary) 22%,transparent);border-radius:.85rem;background:color-mix(in srgb,var(--gift-background) 94%,var(--gift-primary));color:color-mix(in srgb,#fff 85%,var(--gift-secondary))}
.gift-algorithms__source h3{display:flex;min-height:3.2rem;align-items:center;gap:.55rem;margin:0;padding:.8rem 1rem;font-size:.67rem;font-weight:650;letter-spacing:.12em;text-transform:uppercase}
.gift-algorithms__source h3 :deep(svg){width:.95rem;color:var(--gift-primary)}
.gift-algorithms__source>p,.gift-algorithms__source>pre{margin:0;padding:0 1rem 1rem;color:color-mix(in srgb,#fff 76%,var(--gift-secondary));font-size:.7rem}
.gift-algorithms__source pre{max-height:32rem;overflow:auto;padding:1rem;border-top:1px solid color-mix(in srgb,#fff 8%,transparent);background:color-mix(in srgb,var(--gift-background) 90%,#000);color:color-mix(in srgb,#fff 88%,var(--gift-secondary));font-size:.68rem;line-height:1.6;white-space:pre}
.gift-algorithms__source-error{color:#f0a8ae!important}
.gift-algorithms__result-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.5rem;margin:0}
.gift-algorithms__result-summary>div,.gift-algorithms__result-segments>li{min-width:0;padding:.65rem .8rem;border:1px solid color-mix(in srgb,var(--gift-primary) 18%,transparent);border-radius:.6rem;background:color-mix(in srgb,var(--gift-background) 92%,var(--gift-primary))}
.gift-algorithms__result-summary dt,.gift-algorithms__result-segments span{color:color-mix(in srgb,#fff 60%,var(--gift-secondary));font-size:.62rem}
.gift-algorithms__result-summary dd{margin:.25rem 0 0;overflow-wrap:anywhere;color:color-mix(in srgb,#fff 90%,var(--gift-secondary));font-size:.73rem}
.gift-algorithms__result-segments{display:flex;flex-wrap:wrap;gap:.5rem;margin:0;padding:0;list-style:none}
.gift-algorithms__result-segments>li{color:color-mix(in srgb,#fff 90%,var(--gift-secondary));font-size:.7rem}
.algo-list-enter-active,.algo-list-leave-active{transition:opacity 480ms cubic-bezier(.22,1,.36,1),transform 560ms cubic-bezier(.22,1,.36,1);transition-delay:var(--algo-enter-delay,0ms)}
.algo-list-enter-from,.algo-list-leave-to{opacity:0;transform:translateY(14px) scale(.985)}
.algo-list-leave-active{transition-duration:180ms}
.algo-list-move{transition:transform 420ms cubic-bezier(.2,.75,.2,1)}
.algo-result-enter-active,.algo-result-leave-active{transition:opacity 300ms ease,transform 360ms cubic-bezier(.22,1,.36,1)}
.algo-result-enter-from,.algo-result-leave-to{opacity:0;transform:translateY(7px)}
@keyframes algo-intro-reveal{from{opacity:0;transform:translateY(10px);filter:blur(2px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}
@media(max-width:600px){.gift-algorithms__detail-navigation{align-items:flex-start;flex-direction:column}.gift-algorithms__detail-navigation nav{align-self:stretch;justify-content:flex-end}}
@media(prefers-reduced-motion:reduce){.gift-algorithms__intro,.gift-algorithms__filters-area{animation:none}.gift-algorithms__card,.gift-algorithms__card:before,.gift-algorithms__icon,.algo-list-enter-active,.algo-list-leave-active,.algo-list-move,.algo-result-enter-active,.algo-result-leave-active{transition:none}}
</style>

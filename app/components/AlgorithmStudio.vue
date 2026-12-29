<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import AlgorithmOutput from './algorithms/AlgorithmOutput.vue'
import { createRenderModel, type RenderModel } from '../utils/algorithms/render-model'
import { algorithmRegistry, defaultAlgorithmId, getAlgorithm, getDefaultParams } from '../utils/algorithms/registry'
import { normalizeParameter, normalizeParams } from '../utils/algorithms/params'
import type { RunState } from '../utils/algorithms/states'
import { algorithmStudioError, publicExperienceText, type PublicExperienceCopyKey } from '#shared/public-experience-copy'
import type {
  AlgorithmId,
  AlgorithmParams,
  AlgorithmResult,
  WorkerRequest,
  WorkerResponse
} from '../utils/algorithms/types'

const props = withDefaults(defineProps<{
  algorithmId?: AlgorithmId
  params?: Partial<AlgorithmParams>
  label?: string
  language?: string
  showSelector?: boolean
  showDescription?: boolean
  effectsOn?: boolean
}>(), {
  showSelector: true,
  showDescription: true,
  language: 'fr',
  effectsOn: true
})

const emit = defineEmits<{
  'update:algorithmId': [algorithmId: AlgorithmId]
  'update:params': [params: AlgorithmParams]
  result: [result: AlgorithmResult, algorithmId: AlgorithmId, params: AlgorithmParams]
  error: [message: string, algorithmId: AlgorithmId]
}>()

const config = useRuntimeConfig()
const t = (key: PublicExperienceCopyKey, ...values: (string | number)[]) => publicExperienceText(props.language, key, ...values)
const localAlgorithmId = ref<AlgorithmId>(props.algorithmId ?? defaultAlgorithmId)
const selectedId = computed(() => props.algorithmId ?? localAlgorithmId.value)
const definition = computed(() => getAlgorithm(selectedId.value))
const selectedModeId = ref('custom')
const selectedMode = computed(() => definition.value.animationModes.find(mode => mode.id === selectedModeId.value))

function paramsWithDefaults(id: AlgorithmId, params?: Partial<AlgorithmParams>): AlgorithmParams {
  const resolved = getDefaultParams(id)
  for (const [name, value] of Object.entries(params ?? {})) {
    if (value !== undefined) resolved[name] = value
  }
  return resolved
}

const draftParams = shallowRef<AlgorithmParams>(paramsWithDefaults(selectedId.value, props.params))
const paramErrors = computed(() => {
  const errors: Record<string, string> = {}
  for (const param of definition.value.params) {
    try {
      normalizeParameter(param, draftParams.value[param.name])
    } catch (error) {
      errors[param.name] = algorithmStudioError(error, props.language, param.label)
    }
  }
  return errors
})

const state = ref<RunState>('idle')
const isBusy = computed(() => ['loading-runtime', 'loading-packages', 'running'].includes(state.value))
const output = shallowRef<RenderModel>()
const errorMessage = ref('')
const hasChanges = ref(false)
const worker = shallowRef<Worker>()
let requestId = 0
let activeRequestId = 0
let rerunTimer: ReturnType<typeof setTimeout> | undefined

const statusMessage = computed(() => {
  if (state.value === 'idle') return t('engineReady')
  if (state.value === 'loading-runtime') return t('loadingEngine')
  if (state.value === 'loading-packages') return t('loadingPackages')
  if (state.value === 'running') return t('runningAlgorithm')
  if (state.value === 'ready') return t(hasChanges.value ? 'changedParameters' : 'renderComplete')
  return ''
})

function emitParams(params: AlgorithmParams) {
  emit('update:params', { ...params })
}

function applyParam(name: string, value: string | number | boolean) {
  draftParams.value = { ...draftParams.value, [name]: value }
  hasChanges.value = true
  emitParams(draftParams.value)
  queueRun()
}

function updateParam(paramName: string, event: Event) {
  const target = event.target as HTMLInputElement | HTMLSelectElement
  const param = definition.value.params.find(item => item.name === paramName)
  if (!param) return

  if (param.type === 'bool') {
    applyParam(paramName, (target as HTMLInputElement).checked)
  } else if (param.type === 'int' || param.type === 'float') {
    const raw = target.value
    applyParam(paramName, raw.trim() ? Number(raw) : '')
  } else {
    applyParam(paramName, target.value)
  }
}

function handleResponse(event: MessageEvent<WorkerResponse>) {
  const message = event.data
  if (message.requestId !== activeRequestId) return

  if (message.type === 'status') {
    state.value = message.status
    return
  }
  if (message.type === 'error') {
    state.value = 'error'
    errorMessage.value = message.error
    emit('error', message.error, selectedId.value)
    return
  }

  output.value = createRenderModel(definition.value, message.result)
  state.value = 'ready'
  hasChanges.value = false
  errorMessage.value = ''
  emit('result', message.result, selectedId.value, { ...draftParams.value })
}

function ensureWorker() {
  if (worker.value) return worker.value
  const instance = new Worker(new URL('../workers/algorithm.worker.ts', import.meta.url), {
    type: 'module',
    name: 'algorithm-studio-pyodide'
  })
  instance.addEventListener('message', handleResponse)
  instance.addEventListener('error', (event) => {
    state.value = 'error'
    errorMessage.value = event.message || t('engineStartError')
    emit('error', errorMessage.value, selectedId.value)
  })
  worker.value = instance
  return instance
}

async function runAlgorithm() {
  if (rerunTimer) clearTimeout(rerunTimer)
  rerunTimer = undefined
  errorMessage.value = ''
  let normalized: AlgorithmParams
  try {
    normalized = normalizeParams(definition.value, draftParams.value)
  } catch (error) {
    state.value = 'error'
    errorMessage.value = algorithmStudioError(error, props.language)
    emit('error', errorMessage.value, selectedId.value)
    return
  }

  draftParams.value = normalized
  emitParams(normalized)
  const instance = ensureWorker()
  const id = ++requestId
  activeRequestId = id
  state.value = 'loading-runtime'
  hasChanges.value = false
  const assetBase = new URL(config.app.baseURL, window.location.origin).href
  const message: WorkerRequest = {
    requestId: id,
    algorithmId: selectedId.value,
    params: normalized,
    assetBase
  }
  instance.postMessage(message)
}

function queueRun() {
  if (rerunTimer) clearTimeout(rerunTimer)
  rerunTimer = setTimeout(() => { void runAlgorithm() }, 350)
}

function applyAnimationMode(event: Event) {
  const modeId = (event.target as HTMLSelectElement).value
  selectedModeId.value = modeId
  const mode = definition.value.animationModes.find(candidate => candidate.id === modeId)
  if (!mode) return

  const nextParams = { ...draftParams.value }
  for (const [name, value] of Object.entries(mode.params)) {
    const parameter = definition.value.params.find(candidate => candidate.name === name)
    if (parameter) nextParams[name] = normalizeParameter(parameter, value)
  }
  draftParams.value = nextParams
  hasChanges.value = true
  emitParams(nextParams)
  queueRun()
}

function selectAlgorithm(event: Event) {
  const id = (event.target as HTMLSelectElement).value as AlgorithmId
  localAlgorithmId.value = id
  const defaults = getDefaultParams(id)
  draftParams.value = defaults
  selectedModeId.value = 'custom'
  output.value = undefined
  errorMessage.value = ''
  hasChanges.value = false
  emit('update:algorithmId', id)
  emitParams(defaults)
  void nextTick(queueRun)
}

watch(() => props.algorithmId, (id) => {
  if (id && id !== localAlgorithmId.value) {
    localAlgorithmId.value = id
    output.value = undefined
    draftParams.value = paramsWithDefaults(id, props.params)
    selectedModeId.value = 'custom'
    hasChanges.value = false
    void nextTick(queueRun)
  }
})

watch(() => props.params, (params) => {
  if (!params) return
  draftParams.value = paramsWithDefaults(selectedId.value, params)
  hasChanges.value = true
}, { deep: true })

onMounted(() => {
  void runAlgorithm()
})

onBeforeUnmount(() => {
  if (rerunTimer) clearTimeout(rerunTimer)
  worker.value?.terminate()
})
</script>

<template>
  <section class="algorithm-studio" :aria-label="props.label || t('studioLabel')">
    <header class="algorithm-studio__header">
      <label v-if="props.showSelector" class="algorithm-studio__algorithm">
        <span class="algorithm-studio__field-label">{{ t('algorithm') }}</span>
        <select :value="selectedId" @change="selectAlgorithm">
          <option v-for="entry in algorithmRegistry" :key="entry.id" :value="entry.id">
            {{ entry.doc }}
          </option>
        </select>
      </label>
      <p v-if="props.showDescription" class="algorithm-studio__description">{{ definition.doc }}</p>
    </header>

    <form class="algorithm-studio__form" @submit.prevent="runAlgorithm">
      <div v-if="definition.animationModes.length" class="algorithm-studio__mode">
        <label :for="`algorithm-mode-${selectedId}`">{{ t('animationStyle') }}</label>
        <select :id="`algorithm-mode-${selectedId}`" :value="selectedModeId" @change="applyAnimationMode">
          <option value="custom">{{ t('custom') }}</option>
          <option v-for="mode in definition.animationModes" :key="mode.id" :value="mode.id">{{ mode.label }}</option>
        </select>
        <small>{{ selectedMode?.description ?? t('chooseProfile') }}</small>
      </div>
      <div class="algorithm-studio__parameters">
        <label v-for="param in definition.params" :key="param.name" class="algorithm-studio__parameter">
          <span class="algorithm-studio__field-label">{{ param.label }}</span>

          <input
            v-if="param.type === 'bool'"
            type="checkbox"
            :checked="Boolean(draftParams[param.name])"
            @change="updateParam(param.name, $event)"
          >
          <select
            v-else-if="param.type === 'select'"
            :value="String(draftParams[param.name])"
            @change="updateParam(param.name, $event)"
          >
            <option v-for="option in param.options" :key="option" :value="option">{{ option }}</option>
          </select>
          <input
            v-else-if="param.type === 'int' || param.type === 'float'"
            type="range"
            :step="param.type === 'int' ? 1 : 0.01"
            :min="param.min ?? 0"
            :max="param.max ?? 100"
            :value="draftParams[param.name]"
            :aria-label="`${param.label}: ${draftParams[param.name]}`"
            :aria-invalid="Boolean(paramErrors[param.name])"
            :aria-describedby="paramErrors[param.name] ? `algo-param-error-${param.name}` : undefined"
            @input="updateParam(param.name, $event)"
          ><output v-if="param.type === 'int' || param.type === 'float'" class="algorithm-studio__value">{{ draftParams[param.name] }}</output>
          <input
            v-else
            :type="/^#[0-9a-f]{6}$/i.test(String(param.default)) ? 'color' : 'text'"
            :minlength="param.min"
            :maxlength="param.max"
            :value="String(draftParams[param.name])"
            :aria-invalid="Boolean(paramErrors[param.name])"
            :aria-describedby="paramErrors[param.name] ? `algo-param-error-${param.name}` : undefined"
            @input="updateParam(param.name, $event)"
          >
          <span v-if="paramErrors[param.name]" :id="`algo-param-error-${param.name}`" class="algorithm-studio__param-error">
            {{ paramErrors[param.name] }}
          </span>
        </label>
      </div>

      <div class="algorithm-studio__actions">
        <button type="submit" class="algorithm-studio__run" :disabled="state === 'loading-runtime' || state === 'loading-packages' || state === 'running'">
          {{ state === 'loading-runtime' || state === 'loading-packages' || state === 'running' ? t('renderRunning') : t('runAlgorithm') }}
        </button>
      </div>
    </form>

    <p v-if="errorMessage" class="algorithm-studio__error" role="alert">{{ errorMessage }}</p>
    <div v-if="isBusy" class="algorithm-studio__loader" :class="{ 'algorithm-studio__loader--quiet': !props.effectsOn }" role="status" aria-live="polite" aria-busy="true">
      <span class="algorithm-studio__loader-scene" aria-hidden="true">
        <i class="algorithm-studio__loader-orbit algorithm-studio__loader-orbit--outer" />
        <i class="algorithm-studio__loader-orbit algorithm-studio__loader-orbit--inner" />
        <UIcon name="i-lucide-heart" class="algorithm-studio__loader-heart" />
      </span>
      <span>{{ statusMessage }}</span>
    </div>
    <AlgorithmOutput v-else-if="output" :model="output" :playback-speed="selectedMode?.speed ?? 1" />
    <p v-else class="algorithm-studio__status" role="status" aria-live="polite">{{ statusMessage }}</p>
  </section>
</template>

<style scoped>
.algorithm-studio { display: grid; gap: 1.15rem; width: 100%; color: var(--ink, #f8f6fc); }
.algorithm-studio__header { display: grid; gap: .55rem; }
.algorithm-studio__algorithm { display: grid; gap: .4rem; max-width: 100%; }
.algorithm-studio__field-label { color: var(--muted, #a9a9b5); font-size: .78rem; font-weight: 650; }
.algorithm-studio select, .algorithm-studio input:not([type="checkbox"]):not([type="color"]) { width: 100%; min-height: 2.8rem; padding: .6rem .75rem; border: 1px solid var(--line, rgba(255,255,255,.16)); border-radius: .7rem; background: var(--panel-solid, #081225); color: inherit; }
.algorithm-studio input[type="color"] { width: 100%; min-height: 2.8rem; padding: .25rem; border: 1px solid var(--line, rgba(255,255,255,.16)); border-radius: .7rem; background: var(--panel-solid, #081225); }
.algorithm-studio input[type="checkbox"] { width: 1.2rem; height: 1.2rem; accent-color: var(--gift-primary, var(--gold, #0066ff)); }
.algorithm-studio input[type="range"] { width:100%; min-height:1.6rem; padding:0; accent-color:var(--gift-primary,var(--gold,#0066ff)); }
.algorithm-studio__description { margin: 0; color: var(--muted, #a9a9b5); font-size: .88rem; line-height: 1.55; }
.algorithm-studio__form { display: grid; gap: 1rem; }
.algorithm-studio__mode { display:grid; gap:.45rem; }
.algorithm-studio__mode label { color:var(--muted,#a9a9b5); font-size:.78rem; font-weight:650; }
.algorithm-studio__mode small { color:var(--muted,#a9a9b5); font-size:.7rem; line-height:1.5; }
.algorithm-studio__parameters { display: grid; grid-template-columns: minmax(0,1fr); gap: 1rem; }
.algorithm-studio__parameter { display: grid; align-content: start; gap: .4rem; min-width: 0; }
.algorithm-studio__value { justify-self:end; color:var(--muted,#a9a9b5); font-size:.75rem; font-variant-numeric:tabular-nums; }
.algorithm-studio__param-error { color: var(--danger, #ef8290); font-size: .75rem; }
.algorithm-studio__actions { display: flex; flex-wrap: wrap; align-items: center; gap: .85rem; }
.algorithm-studio__status { margin:0; color:var(--muted,#a9a9b5); font-size:.75rem; }
.algorithm-studio__loader{display:grid;min-height:18rem;place-items:center;align-content:center;gap:1rem;padding:1.5rem;border:1px solid color-mix(in srgb,var(--gift-primary,var(--primary-color,#0066ff)) 24%,transparent);border-radius:1rem;background:radial-gradient(circle at center,color-mix(in srgb,var(--gift-primary,var(--primary-color,#0066ff)) 12%,transparent),color-mix(in srgb,var(--panel-solid,#081225) 94%,transparent) 68%);color:var(--ink,#f8f6fc);font-size:.78rem;text-align:center}
.algorithm-studio__loader-scene{position:relative;display:grid;width:8rem;aspect-ratio:1;place-items:center}
.algorithm-studio__loader-orbit{position:absolute;width:100%;height:100%;border:1px solid color-mix(in srgb,var(--gift-primary,var(--primary-color,#0066ff)) 54%,transparent);border-radius:50%;animation:algorithm-loader-orbit 5s linear infinite}
.algorithm-studio__loader-orbit::after{position:absolute;top:10%;left:50%;width:.55rem;height:.55rem;border-radius:50%;background:var(--gift-secondary,var(--accent-color,#73a8ff));box-shadow:0 0 1rem color-mix(in srgb,var(--gift-secondary,var(--accent-color,#73a8ff)) 65%,transparent);content:""}
.algorithm-studio__loader-orbit--inner{width:72%;height:72%;border-style:dashed;opacity:.65;animation-direction:reverse;animation-duration:7s}
.algorithm-studio__loader-orbit--inner::after{top:auto;right:4%;bottom:18%;left:auto;width:.35rem;height:.35rem}
.algorithm-studio__loader-heart{width:3.25rem;height:3.25rem;color:var(--gift-primary,var(--primary-color,#0066ff));fill:color-mix(in srgb,var(--gift-primary,var(--primary-color,#0066ff)) 18%,transparent);filter:drop-shadow(0 0 1.2rem color-mix(in srgb,var(--gift-primary,var(--primary-color,#0066ff)) 55%,transparent));animation:algorithm-loader-heart 1.15s ease-in-out infinite}
.algorithm-studio__loader--quiet .algorithm-studio__loader-orbit,.algorithm-studio__loader--quiet .algorithm-studio__loader-heart{animation:none}
@keyframes algorithm-loader-orbit{to{transform:rotate(1turn)}}
@keyframes algorithm-loader-heart{0%,100%{transform:scale(.92)}50%{transform:scale(1.12)}}
.algorithm-studio__run { min-height: 2.8rem; padding: .65rem 1rem; border: 0; border-radius: .72rem; background: linear-gradient(135deg, var(--gold-bright, #73a8ff), var(--gold, #0066ff)); color: #fff; font-weight: 700; cursor: pointer; }
.algorithm-studio__run:disabled { opacity: .6; cursor: wait; }
.algorithm-studio__error { margin: 0; padding: .8rem 1rem; border: 1px solid color-mix(in srgb,var(--danger) 40%,transparent); border-radius: .7rem; background: color-mix(in srgb,var(--danger) 8%,transparent); color: var(--danger); overflow-wrap: anywhere; }
@media (max-width: 36rem) {
  .algorithm-studio__actions { align-items: stretch; flex-direction: column; }
  .algorithm-studio__status { text-align:center; }
}
@media(prefers-reduced-motion:reduce){.algorithm-studio__loader-orbit,.algorithm-studio__loader-heart{animation:none}}
@media (min-width: 55rem) {
  .algorithm-studio { 
    grid-template-columns: minmax(15rem, 18rem) minmax(0, 1fr);
  }
  .algorithm-studio__header { grid-column: 1 / -1; }
  .algorithm-studio__form { grid-column: 1; max-height:min(65dvh,720px); overflow-y:auto; overscroll-behavior:contain; padding-right:.35rem; }
  .algorithm-studio__error { grid-column: 1 / -1; }
  .algorithm-studio .algorithm-output,
  .algorithm-studio__status,
  .algorithm-studio__loader { grid-column: 2; }
  .algorithm-studio__form { position: sticky; top: 1rem; align-self:start; }
}
</style>

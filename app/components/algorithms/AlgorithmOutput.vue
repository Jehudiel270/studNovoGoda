<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { animationInterval } from '../../utils/algorithms/render-model'
import type { AlgorithmResult } from '../../utils/algorithms/types'
import type { RenderModel } from '../../utils/algorithms/render-model'

const props = withDefaults(defineProps<{
  model: RenderModel
  playbackSpeed?: number
}>(), { playbackSpeed: 1 })

const canvas = ref<HTMLCanvasElement>()
const frameIndex = ref(0)
const visibleLineCount = ref(0)
const playing = ref(false)
const reduceMotion = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
let mediaQuery: MediaQueryList | undefined

const frames = computed(() => {
  if (props.model.kind === 'points' || props.model.kind === 'grid'
    || props.model.kind === 'frames-grid' || props.model.kind === 'frames-image') {
    return props.model.frames
  }
  return []
})

const textLines = computed(() => props.model.kind === 'text' ? props.model.lines : [])
const lineDelay = computed(() => props.model.kind === 'text'
  ? Number(props.model.result.line_delay) || 0
  : 0)
const animated = computed(() => frames.value.length > 1
  || (textLines.value.length > 1 && lineDelay.value > 0))
const frameCount = computed(() => props.model.kind === 'text' ? textLines.value.length : frames.value.length)
const result = computed<AlgorithmResult>(() => props.model.result)
const playbackSpeed = computed(() => Math.max(0.25, Math.min(3, props.playbackSpeed)))
const animationDelay = computed(() => props.model.kind === 'text'
  ? Math.max(30, lineDelay.value / playbackSpeed.value)
  : animationInterval(Number(result.value.fps) * playbackSpeed.value))
const currentFrame = computed(() => frames.value[frameIndex.value])
const imageFrame = computed(() => props.model.kind === 'frames-image'
  ? props.model.frames[frameIndex.value] ?? ''
  : '')
const displayedText = computed(() => textLines.value.slice(0, visibleLineCount.value))
const canvasLabel = computed(() => {
  if (props.model.kind === 'points') return 'Visualisation de points et de leurs connexions'
  if (props.model.kind === 'grid') return 'Visualisation animée d’une grille'
  return 'Visualisation animée des images de l’algorithme'
})

function stopTimer() {
  if (timer) clearInterval(timer)
  timer = undefined
}

function drawCanvas() {
  const element = canvas.value
  if (!element || !currentFrame.value || props.model.kind === 'frames-image' || props.model.kind === 'text' || props.model.kind === 'image') return

  const styles = getComputedStyle(element)
  const themeBackground = styles.getPropertyValue('--gift-background').trim() || '#171a24'
  const themePrimary = styles.getPropertyValue('--gift-primary').trim() || '#d7b778'
  const width = Math.max(1, Number(result.value.width) || 640)
  const height = Math.max(1, Number(result.value.height) || 640)
  const scale = Math.min(2, window.devicePixelRatio || 1)
  element.width = Math.round(width * scale)
  element.height = Math.round(height * scale)
  element.style.aspectRatio = `${width} / ${height}`
  const context = element.getContext('2d')
  if (!context) return
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.clearRect(0, 0, width, height)
  context.fillStyle = themeBackground
  context.fillRect(0, 0, width, height)

  if (props.model.kind === 'points') {
    const pointFrame = currentFrame.value as { points: Array<{ x: number; y: number; r?: number; alpha?: number; color?: string }> }
    const points = pointFrame.points
    const links = Array.isArray(result.value.links) ? result.value.links : []
    context.globalAlpha = Math.max(0, Math.min(1, Number(result.value.link_alpha) || 0.35))
    context.strokeStyle = themePrimary
    context.lineWidth = 1
    for (const link of links) {
      if (!Array.isArray(link) || link.length < 2) continue
      const from = points[Number(link[0])]
      const to = points[Number(link[1])]
      if (!from || !to || !Number.isFinite(from.x) || !Number.isFinite(to.x)) continue
      context.beginPath()
      context.moveTo(from.x, from.y)
      context.lineTo(to.x, to.y)
      context.stroke()
    }
    for (const point of points) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) continue
      context.globalAlpha = Math.max(0, Math.min(1, point.alpha ?? 1))
      context.fillStyle = typeof point.color === 'string' ? point.color : themePrimary
      context.beginPath()
      context.arc(point.x, point.y, Math.max(0.5, Math.min(40, Number(point.r) || 2)), 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = 1
    return
  }

  const grid = currentFrame.value as number[][]
  const rows = grid.length
  const cols = Math.max(0, ...grid.map(row => row.length))
  if (!rows || !cols) return
  const palette = Array.isArray(result.value.palette) ? result.value.palette : []
  const cellWidth = width / cols
  const cellHeight = height / rows
  for (let y = 0; y < rows; y++) {
    const row = grid[y] ?? []
    for (let x = 0; x < row.length; x++) {
      const value = Number(row[x]) || 0
      const colorIndex = Math.max(0, Math.min(palette.length - 1, Math.round(value)))
      context.fillStyle = palette[colorIndex] ?? (value === 0 ? themeBackground : themePrimary)
      context.fillRect(x * cellWidth, y * cellHeight, Math.ceil(cellWidth), Math.ceil(cellHeight))
    }
  }
}

function advance() {
  if (props.model.kind === 'text') {
    if (visibleLineCount.value >= textLines.value.length) {
      if (props.model.result.loop === false) {
        playing.value = false
        stopTimer()
        return
      }
      visibleLineCount.value = 0
    }
    visibleLineCount.value++
    return
  }

  if (frameIndex.value >= frames.value.length - 1) {
    if (props.model.result.loop === false) {
      playing.value = false
      stopTimer()
      return
    }
    frameIndex.value = 0
    return
  }
  frameIndex.value++
}

function syncAnimation() {
  stopTimer()
  frameIndex.value = 0
  visibleLineCount.value = lineDelay.value > 0 ? 0 : textLines.value.length
  playing.value = animated.value && !reduceMotion.value
  if (playing.value) {
    timer = setInterval(advance, animationDelay.value)
  }
}

function toggleAnimation() {
  if (playing.value) {
    playing.value = false
    stopTimer()
    return
  }
  if (props.model.kind === 'text' && visibleLineCount.value >= textLines.value.length) visibleLineCount.value = 0
  if (frameIndex.value >= frames.value.length - 1) frameIndex.value = 0
  playing.value = true
  timer = setInterval(advance, animationDelay.value)
}

onMounted(() => {
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reduceMotion.value = mediaQuery.matches
  mediaQuery.addEventListener('change', onMotionChange)
  syncAnimation()
  drawCanvas()
})

function onMotionChange(event: MediaQueryListEvent) {
  reduceMotion.value = event.matches
  if (event.matches) {
    playing.value = false
    stopTimer()
  }
}

watch([() => props.model, playbackSpeed], syncAnimation)
watch([currentFrame, () => props.model], drawCanvas, { flush: 'post' })

onBeforeUnmount(() => {
  stopTimer()
  mediaQuery?.removeEventListener('change', onMotionChange)
})
</script>

<template>
  <section class="algo-output" aria-label="Résultat de l’algorithme">
    <div v-if="animated" class="algo-output__controls">
      <button
        type="button"
        class="algo-output__toggle"
        :aria-pressed="playing"
        @click="toggleAnimation"
      >
        {{ playing ? 'Mettre en pause' : 'Lire l’animation' }}
      </button>
      <span class="algo-output__counter" aria-live="off">
        {{ model.kind === 'text' ? visibleLineCount : frameIndex + 1 }} / {{ frameCount }}
      </span>
      <span v-if="reduceMotion" class="algo-output__reduced">Animation en pause selon vos préférences.</span>
    </div>

    <canvas
      v-if="model.kind === 'points' || model.kind === 'grid' || model.kind === 'frames-grid'"
      ref="canvas"
      class="algo-output__canvas"
      role="img"
      :aria-label="canvasLabel"
    />

    <img
      v-else-if="model.kind === 'frames-image' && imageFrame"
      class="algo-output__image"
      :src="imageFrame"
      alt="Image animée produite par l’algorithme"
      :width="Number(result.width) || 640"
      :height="Number(result.height) || 640"
    >

    <figure v-else-if="model.kind === 'image' && model.src" class="algo-output__figure">
      <img
        class="algo-output__image"
        :src="model.src"
        alt="Image produite par l’algorithme"
        :width="model.width"
        :height="model.height"
      >
      <figcaption class="algo-output__caption">
        Image {{ model.width }} × {{ model.height }} pixels
      </figcaption>
    </figure>

    <p v-else-if="model.kind === 'image'" class="algo-output__empty" role="status">
      L’algorithme n’a pas fourni d’image PNG valide.
    </p>

    <div v-else-if="model.kind === 'text'" class="algo-output__terminal">
      <pre aria-label="Texte produit par l’algorithme" :style="{ color: String(result.color || '#c4b5fd') }">{{ displayedText.join('\n') }}</pre>
      <dl v-if="result.codes !== undefined || result.bits !== undefined || result.ratio !== undefined" class="algo-output__details">
        <template v-for="name in ['codes', 'bits', 'ratio']" :key="name">
          <template v-if="result[name] !== undefined">
            <dt>{{ name }}</dt>
            <dd>{{ typeof result[name] === 'string' ? result[name] : JSON.stringify(result[name]) }}</dd>
          </template>
        </template>
      </dl>
    </div>

    <p v-else class="algo-output__empty" role="status">Aucune image à afficher.</p>
    <p v-if="result.frames_capped" class="algo-output__note">L’animation a été réduite pour préserver les performances.</p>
  </section>
</template>

<style scoped>
.algo-output { display: grid; justify-items: center; gap: .85rem; width: 100%; }
.algo-output__controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .7rem; width: 100%; color: var(--muted, #a9a9b5); font-size: .82rem; }
.algo-output__toggle { min-height: 2.65rem; padding: .55rem .9rem; border: 1px solid var(--line, rgba(255,255,255,.16)); border-radius: .7rem; background: rgba(255,255,255,.06); cursor: pointer; color: var(--ink, #f8f6fc); }
.algo-output__toggle:hover { background: rgba(255,255,255,.12); }
.algo-output__counter { font-variant-numeric: tabular-nums; }
.algo-output__reduced { flex-basis: 100%; text-align: center; }
.algo-output__canvas { display: block; width: 100%; max-width: 42rem; height: auto; overflow: hidden; border: 1px solid var(--line, rgba(255,255,255,.12)); border-radius: .85rem; background: #171a24; }
.algo-output__figure { width: 100%; margin: 0; text-align: center; }
.algo-output__image { display: block; width: 100%; height: auto; max-height: 70vh; object-fit: contain; border-radius: .85rem; }
.algo-output__caption, .algo-output__note, .algo-output__empty { color: var(--muted, #a9a9b5); font-size: .82rem; }
.algo-output__caption { margin-top: .5rem; }
.algo-output__terminal { width: 100%; overflow-x: auto; padding: clamp(.85rem, 3vw, 1.4rem); border: 1px solid var(--line, rgba(255,255,255,.14)); border-radius: .85rem; background: #12141c; }
.algo-output__terminal pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: .9rem/1.65 ui-monospace, SFMono-Regular, Menlo, monospace; }
.algo-output__details { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: .35rem .75rem; margin: .9rem 0 0; font-size: .78rem; }
.algo-output__details dt { color: var(--muted, #a9a9b5); }
.algo-output__details dd { min-width: 0; margin: 0; overflow-wrap: anywhere; }
.algo-output__note { margin: 0; text-align: center; }
</style>

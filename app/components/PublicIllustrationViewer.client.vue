<script setup lang="ts">
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { getPublicIllustrationCopy } from '#shared/public-illustration-copy'
import { PUBLIC_ILLUSTRATIONS } from '#shared/public-illustrations'

const props = defineProps<{
  initialModel: string
  language: string
  motionEnabled: boolean
}>()

const canvas = ref<HTMLCanvasElement | null>(null)
const selectedIndex = ref(Math.max(0, PUBLIC_ILLUSTRATIONS.findIndex(item => item.model === props.initialModel)))
const isLoading = ref(true)
const unavailable = ref(false)
const isHovering = ref(false)
const isDragging = ref(false)
const prefersReducedMotion = ref(false)
const rotationPaused = ref(false)
const copy = computed(() => getPublicIllustrationCopy(props.language))
const currentIllustration = computed(() => PUBLIC_ILLUSTRATIONS[selectedIndex.value]!)
const counter = computed(() => `${selectedIndex.value + 1} / ${PUBLIC_ILLUSTRATIONS.length}`)

type ThreeModule = typeof THREE
type ThreeRenderer = THREE.WebGLRenderer
type ThreeScene = THREE.Scene
type ThreeCamera = THREE.PerspectiveCamera
type ThreeGroup = THREE.Group

let three: ThreeModule | undefined
let renderer: ThreeRenderer | undefined
let scene: ThreeScene | undefined
let camera: ThreeCamera | undefined
let modelRoot: ThreeGroup | undefined
let activeModel: ThreeGroup | undefined
let loader: GLTFLoader | undefined
let resizeObserver: ResizeObserver | undefined
let motionQuery: MediaQueryList | undefined
let animationFrame = 0
let loadSequence = 0
let activePointer: number | undefined
let previousPointerX = 0
let previousPointerY = 0
let lastFrameTime = 0

const automaticRotationEnabled = computed(() =>
  props.motionEnabled && !prefersReducedMotion.value && !rotationPaused.value
)

function releaseModel(object: THREE.Object3D) {
  if (!three) return
  object.traverse((child) => {
    if (!(child instanceof three!.Mesh)) return
    child.geometry.dispose()
    const materials = Array.isArray(child.material) ? child.material : [child.material]
    for (const material of materials) material.dispose()
  })
}

function showUnavailable(error: unknown) {
  console.error('Impossible d’afficher le modèle 3D.', error)
  unavailable.value = true
  isLoading.value = false
}

async function loadIllustration() {
  if (!loader || !modelRoot) return
  const sequence = ++loadSequence
  const illustration = currentIllustration.value
  isLoading.value = true
  unavailable.value = false

  try {
    const gltf = await loader.loadAsync(`/illustrations/3d-models/${illustration.model}.glb`)
    if (sequence !== loadSequence || !modelRoot || !three) {
      releaseModel(gltf.scene)
      return
    }

    const bounds = new three.Box3().setFromObject(gltf.scene)
    const dimensions = bounds.getSize(new three.Vector3())
    const maximumDimension = Math.max(dimensions.x, dimensions.y, dimensions.z)
    if (!Number.isFinite(maximumDimension) || maximumDimension <= 0) {
      releaseModel(gltf.scene)
      throw new Error(`Le modèle ${illustration.model} ne contient pas de géométrie exploitable.`)
    }

    const center = bounds.getCenter(new three.Vector3())
    gltf.scene.position.sub(center)
    gltf.scene.scale.setScalar(2.25 / maximumDimension)

    if (activeModel) {
      modelRoot.remove(activeModel)
      releaseModel(activeModel)
    }
    activeModel = gltf.scene
    modelRoot.add(activeModel)
    isLoading.value = false
  } catch (error) {
    if (sequence === loadSequence) showUnavailable(error)
  }
}

function resizeScene() {
  if (!canvas.value || !renderer || !camera) return
  const { width, height } = canvas.value.getBoundingClientRect()
  if (width <= 0 || height <= 0) return
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

function animate(now: number) {
  animationFrame = requestAnimationFrame(animate)
  if (!renderer || !scene || !camera) return
  const delta = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0
  lastFrameTime = now

  if (activeModel && automaticRotationEnabled.value && !isDragging.value) {
    activeModel.rotation.y += delta * 0.34
    activeModel.rotation.x = Math.sin(now / 2600) * 0.045
  }
  renderer.render(scene, camera)
}

function onPointerDown(event: PointerEvent) {
  if (!activeModel || !canvas.value) return
  activePointer = event.pointerId
  previousPointerX = event.clientX
  previousPointerY = event.clientY
  isDragging.value = false
  canvas.value.setPointerCapture(event.pointerId)
}

function onPointerMove(event: PointerEvent) {
  isHovering.value = true
  if (event.pointerId !== activePointer || !activeModel) return

  const deltaX = event.clientX - previousPointerX
  const deltaY = event.clientY - previousPointerY
  if (Math.abs(deltaX) + Math.abs(deltaY) > 2) isDragging.value = true
  activeModel.rotation.y += deltaX * 0.009
  activeModel.rotation.x = Math.max(-0.7, Math.min(0.7, activeModel.rotation.x + deltaY * 0.006))
  previousPointerX = event.clientX
  previousPointerY = event.clientY
}

function onPointerUp(event: PointerEvent) {
  if (event.pointerId !== activePointer) return
  activePointer = undefined
  isDragging.value = false
}

function onPointerLeave() {
  isHovering.value = false
}

function selectIllustration(direction: number) {
  selectedIndex.value = (selectedIndex.value + direction + PUBLIC_ILLUSTRATIONS.length) % PUBLIC_ILLUSTRATIONS.length
}

function toggleRotation() {
  rotationPaused.value = !rotationPaused.value
}

function onReducedMotionChange(event: MediaQueryListEvent) {
  prefersReducedMotion.value = event.matches
}

watch(selectedIndex, () => {
  void loadIllustration()
})

watch(() => props.initialModel, (model) => {
  const index = PUBLIC_ILLUSTRATIONS.findIndex(item => item.model === model)
  if (index >= 0) selectedIndex.value = index
})

onMounted(() => {
  const initialize = async () => {
    const canvasElement = canvas.value
    if (!canvasElement) {
      showUnavailable(new Error('La toile 3D n’est pas disponible après le montage.'))
      return
    }

    try {
      three = THREE
      const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
      motionQuery = reducedMotionQuery
      prefersReducedMotion.value = reducedMotionQuery.matches
      reducedMotionQuery.addEventListener('change', onReducedMotionChange)

      loader = new GLTFLoader()
      scene = new three.Scene()
      camera = new three.PerspectiveCamera(34, 1, 0.1, 100)
      camera.position.set(0, 0, 5)
      modelRoot = new three.Group()
      scene.add(modelRoot)

      scene.add(new three.HemisphereLight(0xfff1d5, 0x25213c, 2.2))
      const keyLight = new three.DirectionalLight(0xffffff, 3.2)
      keyLight.position.set(3, 4, 5)
      scene.add(keyLight)
      const accentLight = new three.DirectionalLight(
        getComputedStyle(canvasElement).getPropertyValue('--gift-primary').trim() || '#73a8ff',
        2.4
      )
      accentLight.position.set(-4, 0, 3)
      scene.add(accentLight)

      renderer = new three.WebGLRenderer({ canvas: canvasElement, alpha: true, antialias: true, powerPreference: 'low-power' })
      renderer.outputColorSpace = three.SRGBColorSpace
      renderer.toneMapping = three.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
      resizeScene()

      resizeObserver = new ResizeObserver(resizeScene)
      resizeObserver.observe(canvasElement)
      canvasElement.addEventListener('pointerdown', onPointerDown)
      canvasElement.addEventListener('pointermove', onPointerMove)
      canvasElement.addEventListener('pointerup', onPointerUp)
      canvasElement.addEventListener('pointercancel', onPointerUp)
      canvasElement.addEventListener('pointerleave', onPointerLeave)

      void loadIllustration()
      animationFrame = requestAnimationFrame(animate)
    } catch (error) {
      showUnavailable(error)
    }
  }

  animationFrame = requestAnimationFrame(() => {
    void initialize()
  })
})

onBeforeUnmount(() => {
  loadSequence += 1
  cancelAnimationFrame(animationFrame)
  resizeObserver?.disconnect()
  motionQuery?.removeEventListener('change', onReducedMotionChange)
  canvas.value?.removeEventListener('pointerdown', onPointerDown)
  canvas.value?.removeEventListener('pointermove', onPointerMove)
  canvas.value?.removeEventListener('pointerup', onPointerUp)
  canvas.value?.removeEventListener('pointercancel', onPointerUp)
  canvas.value?.removeEventListener('pointerleave', onPointerLeave)
  if (activeModel) releaseModel(activeModel)
  renderer?.dispose()
})
</script>

<template>
  <section class="public-artwork-3d" role="group" :aria-label="copy.title">
    <div
      class="public-artwork-3d__scene"
      :class="{ 'is-hovered': isHovering, 'is-dragging': isDragging, 'is-loading': isLoading }"
      @pointerenter="isHovering = true"
      @pointerleave="isHovering = false"
    >
      <canvas ref="canvas" class="public-artwork-3d__canvas" aria-hidden="true" />
      <p v-if="isLoading && !unavailable" class="public-artwork-3d__status" role="status">
        <UIcon name="i-lucide-loader-circle" class="is-spinning" />{{ copy.loading }}
      </p>
      <p v-else-if="unavailable" class="public-artwork-3d__status" role="status">
        <UIcon name="i-lucide-cuboid" />{{ copy.unavailable }}
      </p>
    </div>
    <div class="public-artwork-3d__controls" :aria-label="copy.title">
      <button type="button" :aria-label="copy.previous" @click="selectIllustration(-1)">
        <UIcon name="i-lucide-chevron-left" />
      </button>
      <span aria-live="polite" aria-atomic="true">{{ counter }}</span>
      <button
        v-if="props.motionEnabled && !prefersReducedMotion"
        type="button"
        :aria-label="automaticRotationEnabled ? copy.pause : copy.resume"
        :aria-pressed="automaticRotationEnabled"
        @click="toggleRotation"
      >
        <UIcon :name="automaticRotationEnabled ? 'i-lucide-pause' : 'i-lucide-play'" />
      </button>
      <button type="button" :aria-label="copy.next" @click="selectIllustration(1)">
        <UIcon name="i-lucide-chevron-right" />
      </button>
    </div>
    <p class="public-artwork-3d__hint">{{ copy.dragHint }}</p>
  </section>
</template>

<style scoped>
.public-artwork-3d{display:grid;width:min(22rem,100%);justify-items:center;gap:.65rem}
.public-artwork-3d__scene{position:relative;width:min(21rem,75vw);aspect-ratio:1;overflow:hidden;border:1px solid color-mix(in srgb,var(--gift-primary) 42%,transparent);border-radius:50%;background:radial-gradient(circle at 50% 43%,color-mix(in srgb,var(--gift-secondary) 22%,transparent),color-mix(in srgb,var(--gift-background) 86%,transparent) 68%);box-shadow:inset 0 0 2.2rem color-mix(in srgb,var(--gift-primary) 12%,transparent),0 1.2rem 3rem rgba(0,0,0,.22);transition:transform .28s ease,border-color .28s ease,box-shadow .28s ease}
.public-artwork-3d__scene::before,.public-artwork-3d__scene::after{position:absolute;inset:6%;border:1px solid color-mix(in srgb,var(--gift-primary) 20%,transparent);border-radius:50%;pointer-events:none;content:""}
.public-artwork-3d__scene::after{inset:12%;border-style:dashed;opacity:.55}
.public-artwork-3d__scene.is-hovered{transform:translateY(-.3rem) scale(1.025);border-color:color-mix(in srgb,var(--gift-primary) 74%,white);box-shadow:inset 0 0 2.8rem color-mix(in srgb,var(--gift-primary) 20%,transparent),0 1.5rem 3rem color-mix(in srgb,var(--gift-primary) 18%,transparent)}
.public-artwork-3d__scene.is-dragging{cursor:grabbing;transform:scale(1.015)}
.public-artwork-3d__canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y}
.public-artwork-3d__status{position:absolute;right:15%;bottom:15%;left:15%;display:flex;min-height:2rem;align-items:center;justify-content:center;gap:.45rem;margin:0;padding:.5rem .7rem;border:1px solid color-mix(in srgb,var(--gift-primary) 28%,transparent);border-radius:999px;background:color-mix(in srgb,var(--gift-background) 88%,transparent);color:var(--theme-heading);font-size:.62rem;line-height:1.4;text-align:center;backdrop-filter:blur(12px)}
.public-artwork-3d__status :deep(svg){width:.9rem;flex:none;color:var(--gift-primary)}
.public-artwork-3d__controls{display:flex;align-items:center;justify-content:center;gap:.45rem}
.public-artwork-3d__controls button{display:grid;width:2.25rem;height:2.25rem;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 35%,transparent);border-radius:50%;background:color-mix(in srgb,var(--gift-background) 84%,transparent);color:var(--theme-heading);cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease,color .18s ease}
.public-artwork-3d__controls button:hover{transform:translateY(-2px) scale(1.06);border-color:var(--gift-primary);background:color-mix(in srgb,var(--gift-primary) 18%,var(--gift-background));color:var(--gift-primary)}
.public-artwork-3d__controls button:active{transform:scale(.94)}
.public-artwork-3d__controls button:focus-visible{outline:2px solid var(--gift-primary);outline-offset:3px}
.public-artwork-3d__controls button :deep(svg){width:.9rem}
.public-artwork-3d__controls>span{min-width:2.6rem;color:var(--theme-muted-text);font-size:.59rem;font-variant-numeric:tabular-nums;text-align:center}
.public-artwork-3d__hint{margin:0;color:var(--theme-muted-text);font-size:.58rem;text-align:center}
@media(max-width:700px){.public-artwork-3d{width:min(19rem,100%)}.public-artwork-3d__scene{width:min(18rem,72vw)}}
@media(prefers-reduced-motion:reduce){.public-artwork-3d__scene,.public-artwork-3d__controls button{transition:none}}
</style>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  enabled?: boolean
  intensity?: number
  color?: string
}>(), {
  enabled: true,
  intensity: 72,
  color: '#c7dcff'
})

const MAX_VISIBLE = 10
const SPAWN_INTERVAL_MIN = 1400
const SPAWN_INTERVAL_MAX = 2600
const LIFETIME_MIN = 4500
const LIFETIME_MAX = 7800
const FLOAT_DISTANCE_MIN = 14
const FLOAT_DISTANCE_MAX = 55
const SIZE_MIN_PX = 50
const SIZE_MAX_PX = 115

type PoolIcon = {
  type: 'icon' | 'img'
  name?: string
  src?: string
}

const ICON_POOL: PoolIcon[] = [
  { type: 'icon', name: 'i-game-icons-katana' },
  { type: 'icon', name: 'i-game-icons-ninja-mask' },
  { type: 'icon', name: 'i-game-icons-shuriken' },
  { type: 'icon', name: 'i-game-icons-noodles' },
  { type: 'icon', name: 'i-game-icons-shinto-shrine' },
  { type: 'icon', name: 'i-game-icons-yin-yang' },
  { type: 'icon', name: 'i-game-icons-dragon-head' },
  { type: 'icon', name: 'i-game-icons-cherry' },
  { type: 'icon', name: 'i-game-icons-open-book' },
  { type: 'icon', name: 'i-game-icons-samurai-helmet' },
  { type: 'icon', name: 'i-game-icons-japan' },
  { type: 'icon', name: 'i-game-icons-lotus' },
  { type: 'icon', name: 'i-game-icons-scroll-unfurled' },
  { type: 'icon', name: 'i-mdi-star-four-points-outline' },
  { type: 'icon', name: 'i-lucide-sparkles' },
  { type: 'icon', name: 'i-mdi-cat' },
  { type: 'icon', name: 'i-twemoji-crescent-moon' },
  { type: 'icon', name: 'i-twemoji-cherry-blossom' },
  { type: 'icon', name: 'i-lucide-gamepad-2' },
  { type: 'icon', name: 'i-lucide-trophy' },
  { type: 'icon', name: 'i-lucide-joystick' },
  { type: 'img', src: '/img/floating/katana.svg' },
  { type: 'img', src: '/img/floating/shuriken.svg' },
  { type: 'img', src: '/img/floating/mask.svg' },
  { type: 'img', src: '/img/floating/sakura.svg' },
  { type: 'img', src: '/img/floating/moon-star.svg' },
  { type: 'img', src: '/img/floating/speed-lines.svg' }
] as const

const MOTION_KINDS = ['float', 'spin', 'pulse', 'drift', 'orbit'] as const
type MotionKind = typeof MOTION_KINDS[number]

type LiveIcon = {
  key: number
  type: PoolIcon['type']
  name?: string
  src?: string
  top: number
  left: number
  sizePx: number
  kind: MotionKind
  duration: number
  floatDistance: number
  driftX: number
  driftY: number
  rotateAmount: number
  scaleAmount: number
  opacity: number
  born: number
  lifetime: number
}

const liveIcons = ref<LiveIcon[]>([])
const reduceEffects = useState('studio-reduce-effects', () => false)
let uid = 0
let spawnTimeoutId: ReturnType<typeof setTimeout> | null = null
let sweepIntervalId: ReturnType<typeof setInterval> | null = null

function rand(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function randomPick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!
}

function spawnIcon(): LiveIcon {
  const picked = randomPick(ICON_POOL)
  const compact = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768
  const intensity = Math.max(0, Math.min(100, props.intensity)) / 100

  return {
    key: uid++,
    type: picked.type,
    name: picked.type === 'icon' ? picked.name : undefined,
    src: picked.type === 'img' ? picked.src : undefined,
    top: rand(4, 92),
    left: rand(3, 93),
    // Sur téléphone, les affiches et le texte passent devant : le décor doit
    // rester une texture, pas des motifs de 115 px posés sur les cartes.
    sizePx: (compact ? rand(22, 42) : rand(SIZE_MIN_PX, SIZE_MAX_PX)) * (0.55 + intensity * 0.45),
    kind: randomPick(MOTION_KINDS),
    duration: rand(1.4, 3.6),
    floatDistance: rand(FLOAT_DISTANCE_MIN, FLOAT_DISTANCE_MAX),
    driftX: rand(-30, 30),
    driftY: rand(-20, 20),
    rotateAmount: rand(15, 50) * (Math.random() < 0.5 ? -1 : 1),
    scaleAmount: rand(1.2, 1.8),
    opacity: (compact ? rand(0.08, 0.18) : rand(0.14, 0.34)) * intensity,
    born: Date.now(),
    lifetime: rand(LIFETIME_MIN, LIFETIME_MAX)
  }
}

function scheduleNextSpawn(budget = MAX_VISIBLE) {
  spawnTimeoutId = setTimeout(() => {
    if (liveIcons.value.length < budget) liveIcons.value.push(spawnIcon())
    scheduleNextSpawn(budget)
  }, rand(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_MAX))
}

function sweepExpired() {
  const now = Date.now()
  liveIcons.value = liveIcons.value.filter(icon => now - icon.born < icon.lifetime)
}

onMounted(() => {
  // Onglet en arrière-plan : on arrête TOUT. Sans cela, douze icônes
  // restaient animées et un setInterval tournait toutes les 500 ms pendant
  // des heures — de la batterie brûlée pour un décor invisible.
  document.addEventListener('visibilitychange', surVisibilite)
  if (!props.enabled || props.intensity <= 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches || reduceEffects.value) return
  demarrer()
})

watch([reduceEffects, () => props.enabled, () => props.intensity], ([reduced]) => {
  if (!import.meta.client) return
  arreter()
  liveIcons.value = []
  if (!props.enabled || props.intensity <= 0 || reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }
  if (!document.hidden) demarrer()
})

onUnmounted(() => {
  arreter()
  document.removeEventListener('visibilitychange', surVisibilite)
})

function surVisibilite() {
  if (document.hidden) arreter()
  else if (liveIcons.value.length === 0) demarrer()
}

function arreter() {
  if (spawnTimeoutId) {
    clearTimeout(spawnTimeoutId)
    spawnTimeoutId = null
  }
  if (sweepIntervalId) {
    clearInterval(sweepIntervalId)
    sweepIntervalId = null
  }
}

function demarrer() {
  if (spawnTimeoutId || sweepIntervalId || !props.enabled || props.intensity <= 0) return

  // Téléphone : cinq icônes suffisent à donner la texture, et chaque icône
  // animée est un calque de plus à composer à chaque image.
  const intensity = Math.max(0, Math.min(100, props.intensity)) / 100
  const budget = Math.max(1, Math.round(MAX_VISIBLE * (0.3 + intensity * 0.7)))
  const visibleBudget = window.matchMedia('(pointer: coarse)').matches ? Math.min(5, budget) : budget

  for (let index = 0; index < Math.ceil(visibleBudget * 0.6); index++) {
    liveIcons.value.push(spawnIcon())
  }

  scheduleNextSpawn(visibleBudget)
  sweepIntervalId = setInterval(sweepExpired, 500)
}
</script>

<template>
  <ClientOnly>
    <div
      class="floating-icons"
      :style="{ '--floating-icon-color': props.color }"
      aria-hidden="true"
    >
      <TransitionGroup name="floating-icons-fade">
        <div
          v-for="icon in liveIcons"
          :key="icon.key"
          class="floating-icons__icon"
          :class="`floating-icons__icon--${icon.kind}`"
          :style="{
            '--icon-top': `${icon.top}%`,
            '--icon-left': `${icon.left}%`,
            '--icon-size': `${icon.sizePx}px`,
            '--icon-duration': `${icon.duration}s`,
            '--icon-float': `${icon.floatDistance}px`,
            '--icon-drift-x': `${icon.driftX}px`,
            '--icon-drift-y': `${icon.driftY}px`,
            '--icon-rotate': `${icon.rotateAmount}deg`,
            '--icon-scale': icon.scaleAmount,
            '--icon-opacity': icon.opacity
          }"
        >
          <UIcon
            v-if="icon.type === 'icon'"
            :name="icon.name"
            class="floating-icons__visual"
          />
          <img
            v-else
            :src="icon.src"
            alt=""
            class="floating-icons__visual"
          >
        </div>
      </TransitionGroup>
    </div>
  </ClientOnly>
</template>

<style scoped>
.floating-icons {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.floating-icons__icon {
  position: absolute;
  top: var(--icon-top);
  left: var(--icon-left);
  width: var(--icon-size);
  height: var(--icon-size);
  color: var(--floating-icon-color, var(--gold-bright));
  opacity: var(--icon-opacity);
  filter: drop-shadow(0 0 10px rgba(0, 102, 255, 0.2));
  animation-duration: var(--icon-duration);
  animation-iteration-count: infinite;
  animation-direction: alternate;
  animation-timing-function: ease-in-out;
}

.floating-icons__icon--float { animation-name: floating-icons-float; }
.floating-icons__icon--spin { animation-name: floating-icons-spin; }
.floating-icons__icon--pulse { animation-name: floating-icons-pulse; }
.floating-icons__icon--drift { animation-name: floating-icons-drift; }
.floating-icons__icon--orbit { animation-name: floating-icons-orbit; }

.floating-icons__visual {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  color: inherit;
}

:deep(.floating-icons__visual svg),
:deep(.floating-icons__visual > svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.floating-icons-fade-enter-active,
.floating-icons-fade-leave-active { transition: opacity 1s ease; }
.floating-icons-fade-enter-from,
.floating-icons-fade-leave-to { opacity: 0 !important; }

@keyframes floating-icons-float {
  to { transform: translate3d(0, calc(var(--icon-float) * -1), 0); }
}

@keyframes floating-icons-spin {
  to { transform: translate3d(0, calc(var(--icon-float) * -0.3), 0) rotate(var(--icon-rotate)); }
}

@keyframes floating-icons-pulse {
  to { transform: scale(var(--icon-scale)); }
}

@keyframes floating-icons-drift {
  to { transform: translate3d(var(--icon-drift-x), var(--icon-drift-y), 0); }
}

@keyframes floating-icons-orbit {
  to { transform: translate3d(var(--icon-drift-x), calc(var(--icon-float) * -1), 0) rotate(var(--icon-rotate)); }
}
</style>

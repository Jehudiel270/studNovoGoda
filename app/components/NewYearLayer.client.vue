<script setup lang="ts">
import { midnightIn, normalizeNewYear, newYearGreetings } from '~~/shared/new-year'
import { getNewYearExtrasCopy, type NewYearExtraId } from '~~/shared/new-year-extras'
const props = withDefaults(defineProps<{ name: string, language: string, color?: string, themeStyles?: Record<string, string>, code: string, settings?: unknown, timezone: string, photos: string[], externalAction?: NewYearExtraId | '', catalogButton?: boolean }>(), { catalogButton: true })
const emit = defineEmits<{ midnight: [] }>()
const cfg = reactive(normalizeNewYear(props.settings))
watch(() => props.settings, settings => Object.assign(cfg, normalizeNewYear(settings)))
const lang = computed(() => props.language.split('-')[0]!)
const greet = computed(() => newYearGreetings[lang.value] ?? newYearGreetings.en!)
const activitiesCopy = computed(() => getNewYearExtrasCopy(props.language))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const weak = (navigator.hardwareConcurrency || 4) <= 4
const now = ref(Date.now())
const target = computed(() => midnightIn(cfg.date, props.timezone))
const year = computed(() => Number(cfg.date.slice(0, 4)))
const accent = cfg.accent || props.color || '#f2c96d'
const publicThemeStyles = computed(() => ({ ...props.themeStyles, '--ny-accent': accent }))
const zoom = ref('')
const rows = computed(() => { const p = [...props.photos]; const out: string[][] = []; for (let n = 1; p.length && n <= 6; n++) out.push(p.splice(0, n)); return out })
const sealed = ref(false)
const opensAt = computed(() => midnightIn(`${year.value}-12-31`, props.timezone))
const opensLabel = computed(() => new Intl.DateTimeFormat(props.language, { dateStyle: 'long' }).format(opensAt.value))
const left = computed(() => Math.max(0, target.value - now.value))
const countdown = computed(() => (['day', 'hour', 'minute', 'second'] as const).map((unit, i) => {
  const v = Math.floor(left.value / [864e5, 36e5, 6e4, 1e3][i]!) % [999, 24, 60, 60][i]!
  return new Intl.NumberFormat(props.language, { style: 'unit', unit, unitDisplay: 'narrow' }).format(v)
}).join(' '))
const sky = ref<HTMLCanvasElement>()
const stage = ref<HTMLCanvasElement>()
const menu = ref(false)
watch(() => props.catalogButton, enabled => { if (!enabled) menu.value = false })
const mode = ref<'' | 'game' | 'frost' | 'capsule' | 'globe' | 'tree' | 'garland' | 'village'>('')
const score = ref(0)
const activityMessage = ref('')
const capsuleMessage = ref('')
const shareMessage = ref('')
let activityMessageTimer: ReturnType<typeof setTimeout> | undefined
let shareMessageTimer: ReturnType<typeof setTimeout> | undefined
const capsuleKey = `capsule:${props.code}`
const capsule = ref('')
function setActivityMessage(message: string) {
  if (activityMessageTimer) clearTimeout(activityMessageTimer)
  activityMessage.value = message
  if (message) activityMessageTimer = setTimeout(() => { activityMessage.value = '' }, 4500)
}
function clearActivityMessage() {
  if (activityMessageTimer) clearTimeout(activityMessageTimer)
  activityMessage.value = ''
}
function setShareMessage(message: string) {
  if (shareMessageTimer) clearTimeout(shareMessageTimer)
  shareMessage.value = message
  if (message) shareMessageTimer = setTimeout(() => { shareMessage.value = '' }, 4500)
}
function clearShareMessage() {
  if (shareMessageTimer) clearTimeout(shareMessageTimer)
  shareMessage.value = ''
}
const cut = (granularity: 'word' | 'grapheme') => [...new Intl.Segmenter(props.language, { granularity }).segment(props.name)].map(s => s.segment).filter(s => s.trim())
const lanterns = ['ar', 'hi', 'zh', 'ja', 'ko'].includes(lang.value)
const bulbs = cut(lanterns ? 'word' : 'grapheme')
const lit = ref<number[]>([])
function light(i: number) {
  if (lit.value.includes(i)) return
  lit.value.push(i); chime(500 + i * 60)
  if (lit.value.length === bulbs.length) {
    setActivityMessage('La guirlande est allumée !')
    celebrate()
  }
}
const houses = ref<boolean[]>(Array(9).fill(true))
function flip(i: number) {
  houses.value = houses.value.map((on, j) => Math.abs(i % 3 - j % 3) + Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) <= 1 ? !on : on)
}
function openVillage() {
  mode.value = 'village'
  for (let attempt = 0; attempt < 10 && houses.value.every(Boolean); attempt++) {
    for (let k = 0; k < 5; k++) flip(Math.floor(Math.random() * 9))
  }
  if (houses.value.every(Boolean)) flip(4)
}
function tapHouse(i: number) {
  flip(i)
  chime(440 + i * 50)
  if (houses.value.every(Boolean)) {
    setActivityMessage('Le village est illuminé !')
    celebrate()
  }
}
const ghost = cfg.ghost ? (new URLSearchParams(location.search).get('fantome') ?? '').split('.').map(Number).filter(n => n > 0).slice(0, 30) : []
let times: number[] = []
type P = { x: number, y: number, vx: number, vy: number, life: number, c: string }
let sparks: P[] = []
let wind = 0
let raf = 0
const colors = [accent, '#f2c96d', '#c8324a', '#cfe8ff']

function chime(freq = 880) {
  if (!cfg.sound) return
  const a = new AudioContext(), o = a.createOscillator(), g = a.createGain()
  o.frequency.value = freq
  g.gain.setValueAtTime(0.08, a.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.5)
  o.connect(g).connect(a.destination)
  o.start(); o.stop(a.currentTime + 0.5); o.onended = () => a.close()
}
function burst(x: number, y: number) {
  for (let i = 0; i < (weak ? 35 : 80); i++) {
    const t = Math.random() * 6.28, s = Math.random() * 5
    sparks.push({ x, y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, life: 80, c: colors[i % 4]! })
  }
}
// Le prénom écrit en étincelles (toutes écritures, arabe compris)
function writeName() {
  const c = document.createElement('canvas'), w = c.width = Math.min(innerWidth, 800), h = c.height = 160
  const x = c.getContext('2d')!
  x.font = 'bold 90px sans-serif'; x.textAlign = 'center'; x.fillText(props.name, w / 2, 110, w - 20)
  const d = x.getImageData(0, 0, w, h).data
  for (let py = 0; py < h; py += 5) for (let px = 0; px < w; px += 5)
    if (d[(py * w + px) * 4 + 3]! > 128) sparks.push({ x: (innerWidth - w) / 2 + px, y: innerHeight * 0.2 + py, vx: 0, vy: 0, life: 200, c: colors[0]! })
}
function celebrate() { writeName(); for (let i = 1; i < 5; i++) burst(innerWidth * i / 5, innerHeight * 0.55); chime(1320) }

function playGame() { score.value = 0; activityMessage.value = ''; mode.value = 'game' }
function finish(result: number[]) {
  times = result
  score.value = result.length
  setActivityMessage(`Tournée terminée : ${score.value} cadeau${score.value === 1 ? '' : 'x'} distribué${score.value === 1 ? '' : 's'}.`)
  mode.value = ''
  celebrate()
}
function frost() {
  mode.value = 'frost'
  nextTick(() => {
    const c = stage.value!, x = c.getContext('2d')!
    x.fillStyle = 'rgba(207,232,255,.96)'; x.fillRect(0, 0, 360, 480)
    c.onpointermove = (e) => {
      const r = c.getBoundingClientRect()
      x.globalCompositeOperation = 'destination-out'
      x.beginPath(); x.arc((e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 480 / r.height, 28, 0, 7); x.fill()
    }
  })
}
function card() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920
  const x = c.getContext('2d')!
  x.fillStyle = '#0b1e3f'; x.fillRect(0, 0, 1080, 1920)
  for (let i = 0; i < 300; i++) { x.fillStyle = colors[i % 4]!; x.beginPath(); x.arc(Math.random() * 1080, Math.random() * 1920, Math.random() * 5, 0, 7); x.fill() }
  x.textAlign = 'center'; x.fillStyle = '#fff'
  x.font = 'bold 90px sans-serif'; x.fillText(greet.value, 540, 800, 960)
  x.font = 'bold 130px sans-serif'; x.fillStyle = colors[0]!; x.fillText(props.name, 540, 1000, 960); x.fillText(String(year.value), 540, 1180)
  Object.assign(document.createElement('a'), { href: c.toDataURL(), download: `${year.value}.png` }).click()
  setActivityMessage('La carte a été téléchargée.')
}
async function share() {
  const url = new URL(location.href)
  if (times.length) url.searchParams.set('fantome', times.join('.'))
  shareMessage.value = ''
  if (navigator.share) {
    try {
      await navigator.share({ title: `${greet.value} ${props.name}`, url: url.href })
      setShareMessage('Lien partagé.')
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setShareMessage('Le partage a échoué. Réessayez ou copiez le lien.')
      }
    }
    return
  }
  try {
    await navigator.clipboard.writeText(url.href)
    setShareMessage('Lien copié dans le presse-papiers.')
  } catch (error) {
    console.error('Impossible de partager ou copier le lien du cadeau.', error)
    setShareMessage('Partage indisponible sur cet appareil.')
  }
}
function close() { mode.value = '' }
function openCapsule() {
  mode.value = 'capsule'
  capsuleMessage.value = ''
  try {
    capsule.value = localStorage.getItem(capsuleKey) ?? ''
    sealed.value = Boolean(capsule.value) && Date.now() < opensAt.value
  } catch (error) {
    console.error('Le navigateur ne permet pas d’ouvrir la capsule locale.', error)
    capsuleMessage.value = 'Le stockage local est indisponible sur cet appareil.'
  }
}
function openNewYearActivity(id: NewYearExtraId) {
  menu.value = false
  switch (id) {
    case 'globe': mode.value = 'globe'; return
    case 'garland': lit.value = []; mode.value = 'garland'; return
    case 'village': openVillage(); return
    case 'tree': mode.value = 'tree'; return
    case 'game': playGame(); return
    case 'frost': frost(); return
    case 'fireworks': celebrate(); return
    case 'capsule': openCapsule(); return
    case 'card': card(); return
    case 'share': void share(); return
    default:
      console.error('Unexpected local New Year activity action.', id)
  }

  watch(() => props.externalAction, (id) => {
    if (id) openNewYearActivity(id)
  })
}
function saveCapsule() {
  try {
    localStorage.setItem(capsuleKey, capsule.value)
    setActivityMessage('Votre capsule est enregistrée sur cet appareil.')
    close()
  } catch (error) {
    console.error('Impossible d’enregistrer la capsule sur cet appareil.', error)
    capsuleMessage.value = 'La capsule n’a pas pu être enregistrée. Vérifiez le stockage de votre navigateur.'
  }
}

const move = (e: PointerEvent) => { wind = (e.clientX / innerWidth - 0.5) * 2 }
let timer: ReturnType<typeof setInterval>
onMounted(async () => {
  await nextTick() // composant .client : le canvas n’existe qu’au tour suivant
  const c = sky.value!, x = c.getContext('2d')!
  const flakes = Array.from({ length: calm ? 0 : weak ? cfg.snow / 2 : cfg.snow }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2.5 + 1 }))
  const draw = () => {
    if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight }
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#dceeff'
    for (const f of flakes) {
      f.y = (f.y + f.r / 1500) % 1; f.x = (f.x + wind / 1500 + 1) % 1
      x.beginPath(); x.arc(f.x * c.width, f.y * c.height, f.r, 0, 7); x.fill()
    }
    sparks = sparks.filter(p => --p.life > 0)
    for (const p of sparks) { p.x += p.vx; p.y += p.vy; if (p.vx) p.vy += 0.05; x.fillStyle = p.c; x.fillRect(p.x, p.y, 3, 3) }
    raf = requestAnimationFrame(draw)
  }
  draw()
  addEventListener('pointermove', move)
  timer = setInterval(() => {
    const before = left.value
    now.value = Date.now()
    if (before && !left.value) {
      if (cfg.fireworks) celebrate()
      emit('midnight')
    }
  }, 1000)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearInterval(timer)
  removeEventListener('pointermove', move)
  if (activityMessageTimer) clearTimeout(activityMessageTimer)
  if (shareMessageTimer) clearTimeout(shareMessageTimer)
})
</script>

<template>
  <Teleport to="body">
  <canvas ref="sky" class="ny-sky" aria-hidden="true" />
  <button
    v-if="catalogButton"
    class="ny-pill"
    :style="publicThemeStyles"
    :aria-label="`${greet} ${year} · ${activitiesCopy.title}`"
    aria-controls="new-year-activities"
    :aria-expanded="menu"
    :dir="lang === 'ar' ? 'rtl' : 'ltr'"
    @click="menu = !menu"
  >
    <UIcon name="i-lucide-sparkles" aria-hidden="true" />
    {{ left ? (cfg.countdown ? countdown : year) : `${greet} ${year}` }}
  </button>
  <p v-if="!left && cfg.secretMessage" class="ny-secret" :style="publicThemeStyles" dir="auto">💝 {{ cfg.secretMessage }}</p>
  <div v-if="activityMessage" class="ny-toast" :style="publicThemeStyles" role="status"><span>{{ activityMessage }}</span><button type="button" aria-label="Fermer" @click="clearActivityMessage">×</button></div>
  <div v-if="shareMessage" class="ny-toast ny-share-toast" :style="publicThemeStyles" role="status"><span>{{ shareMessage }}</span><button type="button" aria-label="Fermer" @click="clearShareMessage">×</button></div>
  <NewYearExtras
    :cfg="cfg"
    :photos="photos"
    :name="name"
    :year="year"
    :code="code"
    :language="language"
    :timezone="timezone"
    :show="menu"
    :color="accent"
    :theme-styles="publicThemeStyles"
    @burst="burst"
    @chime="chime"
    @pick="menu = false"
    @action="openNewYearActivity"
  />
  <div v-if="mode" class="ny-modal" :style="publicThemeStyles" role="dialog" aria-modal="true">
    <button aria-label="✕" @click="close">✕</button>
    <NewYearGlobe v-if="mode === 'globe'" :name="name" :photos="photos" :color="accent" :flakes="weak ? cfg.globeSnow / 2 : cfg.globeSnow" />
    <div v-else-if="mode === 'tree'" class="ny-tree">
      <span>⭐</span>
      <div v-for="(row, i) in rows" :key="i"><img v-for="u in row" :key="u" :src="u" alt="" @click="zoom = u"></div>
      <img v-if="zoom" class="ny-zoom" :src="zoom" alt="" @click="zoom = ''">
    </div>
    <div v-else-if="mode === 'garland'" class="ny-grid" dir="auto">
      <button v-for="(b, i) in bulbs" :key="i" :class="{ on: lit.includes(i) }" @click="light(i)">{{ lanterns ? '🏮' : '💡' }}<br>{{ b }}</button>
    </div>
    <div v-else-if="mode === 'village'" class="ny-grid ny-village">
      <button v-for="(on, i) in houses" :key="i" :class="{ on }" :aria-pressed="on" :aria-label="`🏠 ${i + 1}`" @click="tapHouse(i)">🏠</button>
    </div>
    <p v-else-if="mode === 'capsule' && sealed">🔒 {{ opensLabel }}</p>
    <template v-else-if="mode === 'capsule'">
      <textarea v-model="capsule" dir="auto" rows="8" :placeholder="`${year} ✨`" />
      <button aria-label="✓" @click="saveCapsule">✓</button>
      <p v-if="capsuleMessage" role="status">{{ capsuleMessage }}</p>
    </template>
    <NewYearRun3D v-else-if="mode === 'game'" :photos="photos" :gifts="cfg.gameGifts" :speed="cfg.gameSpeed" :ghost="ghost" :color="accent" @hit="chime(880)" @done="finish" />
    <div v-else class="ny-stage">
      <p v-if="mode === 'frost'">{{ greet }}<br>{{ name }}</p>
      <canvas ref="stage" :key="mode" width="360" height="480" />
    </div>
  </div>
  </Teleport>
</template>

<style scoped>
.ny-sky { position: fixed; inset: 0; pointer-events: none; z-index: 80; }
.ny-pill { position: fixed; bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); left: .6rem; z-index: 70; display:inline-flex;align-items:center;gap:.45rem;max-width:72vw;min-height:2.8rem;padding:.6rem 1rem;border:1px solid color-mix(in srgb,var(--ny-accent) 55%,transparent);border-radius:2rem;background:var(--theme-panel-solid,#101827);box-shadow:0 .5rem 1.5rem rgba(0,0,0,.22);color:var(--theme-heading,#fff);font:inherit;font-size:.78rem;cursor:pointer; }
.ny-pill :deep(svg){flex:none;color:var(--ny-accent)}
.ny-pill:focus-visible{outline:2px solid var(--ny-accent);outline-offset:3px}
.ny-secret { position: fixed; top: .6rem; inset-inline: .6rem; z-index: 69; padding: .6rem; border:1px solid color-mix(in srgb,var(--ny-accent) 32%,transparent);border-radius: 1rem; background:var(--theme-panel-solid,#101827); color:var(--theme-heading,#fff); text-align: center; }
.ny-toast { position: fixed; bottom: 4.6rem; left: .6rem; z-index: 72; display:flex;align-items:center;gap:.65rem;max-width: min(92vw, 28rem); margin: 0; padding: .65rem .9rem; border:1px solid color-mix(in srgb,var(--ny-accent) 40%,transparent); border-radius: .8rem; background:var(--theme-panel-solid,#101827); color:var(--theme-heading,#fff); }
.ny-toast button{display:grid;width:1.7rem;height:1.7rem;flex:none;place-items:center;border:0;border-radius:50%;background:color-mix(in srgb,var(--ny-accent) 12%,transparent);color:var(--theme-heading,#fff);font:inherit;cursor:pointer}
.ny-share-toast { bottom: 8rem; }
.ny-modal { position: fixed; inset: 0; z-index: 73; display: grid; place-content: center; gap: .6rem; background: color-mix(in srgb,var(--gift-background,#06122a) 78%,transparent); color:var(--theme-heading,#fff);backdrop-filter:blur(10px); }
.ny-modal > button:first-child { position: absolute; top: max(.8rem, env(safe-area-inset-top)); right: max(.8rem, env(safe-area-inset-right)); min-width: 2.75rem; min-height: 2.75rem; border: 1px solid color-mix(in srgb,var(--ny-accent) 50%,transparent); border-radius: 50%; background:var(--theme-panel-solid,#101827); color:var(--theme-heading,#fff); }
.ny-stage { position: relative; width: min(92vw, 360px); }
.ny-stage canvas { position: relative; width: 100%; touch-action: none; border-radius: 1rem; }
.ny-stage p { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; font-size: 2rem; }
textarea { width: min(90vw, 26rem); background: #fff; color: #0b1e3f; padding: 1rem; border-radius: 1rem; }
.ny-tree { display: grid; justify-items: center; gap: .3rem; padding: 1rem; max-height: 80vh; overflow: auto; background: linear-gradient(#12544a, #0a2f29); border-radius: 1rem; }
.ny-tree div { display: flex; gap: .3rem; }
.ny-tree img { width: min(13vw, 3.6rem); aspect-ratio: 1; object-fit: cover; border-radius: 50%; border: 2px solid #f2c96d; cursor: pointer; }
.ny-tree .ny-zoom { position: fixed; inset: 10vh 5vw; width: 90vw; height: 80vh; object-fit: contain; border: 0; border-radius: 0; }
.ny-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; max-width: 92vw; }
.ny-grid button { font-size: 1.6rem; padding: .6rem; border-radius: .8rem; opacity: .35; }
.ny-grid button.on { opacity: 1; background: #f2c96d44; box-shadow: 0 0 1rem #f2c96d; }
.ny-village { display: grid; grid-template-columns: repeat(3, 5rem); }
.ny-modal button { transition: transform .16s ease, filter .16s ease, box-shadow .16s ease; }
.ny-modal button:hover { filter: brightness(1.2); box-shadow: 0 0 .9rem #f2c96d66; }
.ny-modal button:active { transform: scale(.96); }
.ny-modal button:focus-visible, .ny-pill:focus-visible, .dock button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .ny-modal button { transition: none; } }
</style>

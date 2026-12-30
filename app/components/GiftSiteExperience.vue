<script setup lang="ts">
import type { TypographyPreset } from '#shared/typography'
import { DEFAULT_TYPOGRAPHY, isTypographyPreset, typographyStyles } from '#shared/typography'
import { normalizeGiftGameSettings } from '#shared/game-experience'
import { normalizeGalleryLayout, type PublicGiftGalleryItem } from '#shared/gallery-experience'
import { DEFAULT_INTRO_ANIMATION, introAnimationCssVariables, isIntroAnimation } from '#shared/intro-animation'
import { normalizeGiftDesignSettings } from '#shared/gift-design'
import { buildCinematicBootScript, sanitizeCinematicIntroSettings } from '#shared/cinematic-intro'
import { normalizeLetterExperienceStyle, resolveGiftLetterMeanings } from '#shared/letter-experience'
import { normalizeNewYear } from '#shared/new-year'
import type { NewYearExtraId } from '#shared/new-year-extras'
import { DEFAULT_GIFT_NAVIGATION_POSITION, normalizeGiftNavigationPosition } from '#shared/gift-navigation'
import { giftPublicCopy, giftPublicMetaDescription, giftRecipientGreeting } from '#shared/gift-public-copy'
import { richTextLength } from '#shared/rich-text'
import { getPublicIllustrationCopy } from '#shared/public-illustration-copy'
import { getPublicIllustrationForSection, getPublicIllustrationForTheme, PUBLIC_ILLUSTRATIONS } from '#shared/public-illustrations'
import type { PublicGiftTravelStop } from '#shared/travel-experience'

type GiftSection = {
  slug: string
  kind: string
  title: string
  position: number
  content: Record<string, unknown> & {
    galleryItems?: PublicGiftGalleryItem[]
    letterMeanings?: Record<string, string>
    travelStops?: PublicGiftTravelStop[]
  }
}

function contrastTextColor(color: string) {
  const match = /^#([\da-f]{6})$/i.exec(color)
  if (!match) return '#fff'
  const value = match[1]!
  const channels = [0, 2, 4].map(index => Number.parseInt(value.slice(index, index + 2), 16) / 255)
  const linear = channels.map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
  const luminance = .2126 * linear[0]! + .7152 * linear[1]! + .0722 * linear[2]!
  return luminance > .46 ? '#14131a' : '#fff'
}

type PublicMemoryAsset = {
  id: string
  kind: 'image' | 'video'
  url: string
  alt: string
  width: number | null
  height: number | null
  durationSeconds: number | null
}

type GiftSite = {
  code: string
  recipientName: string
  displayName: string
  recipientGender: string
  relationship: string
  language: string
  tone: string
  formality: string
  timezone: string
  theme: string
  typography: string
  introAnimation: string
  newYear?: Record<string, unknown>
  memories: PublicMemoryAsset[]
  sections: GiftSection[]
  music: { url: string, volume: number, startOnOpen: boolean } | null
}

type GiftSiteResponse = { locked: boolean, language?: string, site?: GiftSite }

const route = useRoute()
const AsyncCinematicIntro = defineAsyncComponent(() => import('./CinematicIntro.vue'))
const AsyncNewYearExtras = defineAsyncComponent(() => import('./NewYearExtras.client.vue'))
const AsyncGiftAlgorithmsExperience = defineAsyncComponent(() => import('./GiftAlgorithmsExperience.vue'))
const AsyncGiftGamesExperience = defineAsyncComponent(() => import('./GiftGamesExperience.vue'))
const AsyncPublicIllustrationViewer = defineAsyncComponent(() => import('./PublicIllustrationViewer.client.vue'))
let themeTransitionGeneration = 0
const requestUrl = useRequestURL()
const code = computed(() => String(route.params.code ?? ''))
const metaLogoUrl = computed(() => new URL('/studnovogoda-logo.png?v=20261229', requestUrl.origin).href)
const metaSiteUrl = computed(() => publicSiteUrl(code.value, requestUrl.origin))
const colorMode = ref<'dark' | 'light'>('dark')
watch(colorMode, (value) => {
  if (!import.meta.client) return
  const mode = value === 'light' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-color-mode', mode)
  localStorage.setItem('studio-color-mode', mode)
}, { immediate: true })
onMounted(() => {
  const stored = localStorage.getItem('studio-color-mode')
  if (stored === 'light' || stored === 'dark') colorMode.value = stored
  document.documentElement.setAttribute('data-color-mode', colorMode.value === 'light' ? 'light' : 'dark')
})
const activeSlug = computed(() => typeof route.params.section === 'string' ? route.params.section : 'accueil')
const sitePassword = ref('')
const unlockError = ref('')
const unlocking = ref(false)
const openedSites = useState<Record<string, boolean>>('gift-site-opened-sites', () => ({}))
const opened = computed({
  get: () => openedSites.value[code.value] ?? false,
  set: (value: boolean) => {
    openedSites.value = { ...openedSites.value, [code.value]: value }
  }
})

function changeIllustration(direction: number) {
  illustrationOffset.value = (illustrationOffset.value + direction + PUBLIC_ILLUSTRATIONS.length) % PUBLIC_ILLUSTRATIONS.length
}
const reduceEffects = useState('studio-reduce-effects', () => false)
const effectsOn = computed({
  get: () => !reduceEffects.value,
  set: (enabled: boolean) => { reduceEffects.value = !enabled }
})
const musicElement = ref<HTMLAudioElement | null>(null)
const musicPlaying = ref(false)
const musicVolume = ref(0.6)
const musicError = ref('')
const introAnimationActive = ref(false)
const replyName = ref('')
const replyMessage = ref('')
const replySending = ref(false)
const replyError = ref('')
const replySent = ref(false)
const siteEndpoint = computed(() => `/api/public/sites/${encodeURIComponent(code.value)}?section=${encodeURIComponent(activeSlug.value)}`)
const siteFetch = await useFetch<GiftSiteResponse>(siteEndpoint, {
  key: `gift-site-${code.value}`,
  watch: [code, activeSlug]
})
const response = computed(() => siteFetch.data.value)
const site = computed(() => response.value?.site)
watch(site, value => { musicVolume.value = value?.music?.volume ?? 0.6 }, { immediate: true })
watch(musicVolume, value => {
  if (musicElement.value) musicElement.value.volume = value
})
const siteLanguage = computed(() => site.value?.language ?? response.value?.language ?? 'fr')
const newYearPhotos = computed(() => site.value?.memories.filter(asset => asset.kind === 'image').map(asset => asset.url) ?? [])
const newYearSettings = computed(() => normalizeNewYear(site.value?.newYear))
const newYearYear = computed(() => Number(newYearSettings.value.date.slice(0, 4)))
const newYearExternalAction = ref<NewYearExtraId | ''>('')
const newYearActivitiesOpen = ref(false)
const publicCopy = computed(() => giftPublicCopy(siteLanguage.value))
const metaTitle = computed(() => site.value
  ? `${site.value.displayName} — STUDNOVOGODA`
  : `${publicCopy.value.unavailableTitle} — STUDNOVOGODA`)
const metaDescription = computed(() => site.value
  ? giftPublicMetaDescription(siteLanguage.value, site.value.displayName)
  : publicCopy.value.unavailableText)
const illustrationCopy = computed(() => getPublicIllustrationCopy(siteLanguage.value))
const illustrationOffset = ref(0)
const themeIllustration = computed(() => getPublicIllustrationForTheme(site.value?.theme))
const themeIllustrationIndex = computed(() => Math.max(0, PUBLIC_ILLUSTRATIONS.findIndex(item => item.id === themeIllustration.value.id)))
const selectedIllustrationIndex = computed(() =>
  (themeIllustrationIndex.value + illustrationOffset.value + PUBLIC_ILLUSTRATIONS.length) % PUBLIC_ILLUSTRATIONS.length
)
const selectedIllustration = computed(() => PUBLIC_ILLUSTRATIONS[selectedIllustrationIndex.value]!)
const chapterIllustration = computed(() => getPublicIllustrationForSection(currentSection.value?.kind ?? 'home'))
const recipientGreeting = computed(() => {
  if (!site.value) return ''
  const genderedGreeting = giftRecipientGreeting(site.value.language, site.value.recipientGender)
  return genderedGreeting ?? `${publicCopy.value.welcome},`
})
const sections = computed(() => site.value?.sections ?? [])
const visibleSections = computed(() => sections.value.filter(section => section.kind !== 'music'))
const currentSection = computed(() => visibleSections.value.find(section => section.slug === activeSlug.value)
  ?? visibleSections.value.find(section => section.slug === 'accueil')
  ?? visibleSections.value[0])
const homeSection = computed(() => sections.value.find(section => section.kind === 'home'))
const navigationPosition = computed(() => normalizeGiftNavigationPosition(
  homeSection.value?.content.navigationPosition ?? DEFAULT_GIFT_NAVIGATION_POSITION
))
const letterExperienceStyle = computed(() => normalizeLetterExperienceStyle(currentSection.value?.content.letterExperienceStyle))
const giftNavigationVisible = computed(() => Boolean(site.value && (opened.value || currentSection.value?.kind !== 'home')))
const designSettings = computed(() => normalizeGiftDesignSettings(homeSection.value?.content.designSettings))
const cinematicIntro = computed(() => designSettings.value.cinematicIntro)
const publicCinematicIntroSettings = computed(() => sanitizeCinematicIntroSettings({
  ...cinematicIntro.value,
  text: cinematicIntro.value.text || site.value?.displayName || 'Un mot pour toi'
}))
const siteTypography = computed<TypographyPreset>(() => {
  const value = site.value?.typography
  return typeof value === 'string' && isTypographyPreset(value) ? value : DEFAULT_TYPOGRAPHY
})
const introAnimation = computed(() => {
  const value = site.value?.introAnimation
  if (value && isIntroAnimation(value)) return value
  return DEFAULT_INTRO_ANIMATION
})
const cinematicBootScript = computed(() => site.value
  && currentSection.value?.kind === 'home'
  && introAnimation.value === 'crt-reveal'
  ? buildCinematicBootScript(cinematicIntro.value, code.value)
  : undefined)
useHead(() => ({
  htmlAttrs: {
    lang: siteLanguage.value,
    dir: siteLanguage.value.toLowerCase().startsWith('ar') ? 'rtl' : 'ltr',
    style: `--scrollbar-accent:${designSettings.value.primaryColor};--scrollbar-track:${designSettings.value.backgroundColor}`
  },
  link: site.value ? [{ rel: 'canonical', href: metaSiteUrl.value }] : [],
  script: cinematicBootScript.value
    ? [{ key: `gift-cinematic-intro-${code.value}`, innerHTML: cinematicBootScript.value, tagPosition: 'head' }]
    : []
}))
const introSceneSettings = computed(() => designSettings.value.sceneSettings[introAnimation.value] ?? {})
const gameSettings = computed(() => normalizeGiftGameSettings(currentSection.value?.content.gameSettings))
const letterMeanings = computed(() => resolveGiftLetterMeanings(
  site.value?.recipientName ?? '',
  currentSection.value?.content.letterMeanings,
  {},
  site.value?.language ?? 'fr'
))
const siteStyles = computed(() => ({
  ...typographyStyles(siteTypography.value),
  '--gift-primary': designSettings.value.primaryColor,
  '--gift-secondary': designSettings.value.secondaryColor,
  '--gift-background': colorMode.value === 'light'
    ? `color-mix(in srgb, ${designSettings.value.backgroundColor} 28%, #fff)`
    : designSettings.value.backgroundColor,
  '--primary-color': designSettings.value.primaryColor,
  '--accent-color': designSettings.value.secondaryColor,
  '--primary-color-rgb': colorRgbChannels(designSettings.value.primaryColor),
  '--accent-color-rgb': colorRgbChannels(designSettings.value.secondaryColor),
  '--theme-panel': colorMode.value === 'light'
    ? `color-mix(in srgb, var(--gift-background) 82%, #fff)`
    : `color-mix(in srgb, ${designSettings.value.backgroundColor} 88%, ${designSettings.value.primaryColor})`,
  '--theme-panel-solid': colorMode.value === 'light'
    ? `color-mix(in srgb, var(--gift-background) 88%, #fff)`
    : `color-mix(in srgb, ${designSettings.value.backgroundColor} 93%, ${designSettings.value.primaryColor})`,
  '--theme-heading': colorMode.value === 'light' ? '#28232b' : '#fff8f1',
  '--theme-muted-text': colorMode.value === 'light'
    ? 'color-mix(in srgb, #28232b 72%, var(--gift-background))'
    : 'color-mix(in srgb, #ffffff 72%, var(--gift-background))',
  '--text-color': colorMode.value === 'light' ? '#28232b' : '#fff8f1',
  '--muted-color': colorMode.value === 'light'
    ? 'color-mix(in srgb, #28232b 66%, var(--gift-background))'
    : 'color-mix(in srgb, #ffffff 68%, var(--gift-background))',
  '--theme-soft-primary': colorMode.value === 'light'
    ? `color-mix(in srgb, var(--gift-background) 78%, var(--gift-primary))`
    : `color-mix(in srgb, ${designSettings.value.backgroundColor} 82%, ${designSettings.value.primaryColor})`,
  '--theme-accent-text': 'var(--gift-secondary)',
  '--theme-button-text': contrastTextColor(designSettings.value.primaryColor),
  '--border-color': 'color-mix(in srgb, var(--gift-primary) 28%, transparent)',
  '--bg-color': 'var(--gift-background)',
  '--bg-color-soft': 'var(--theme-panel)',
  '--game-primary': 'var(--gift-primary)',
  '--game-accent': 'var(--gift-secondary)',
  '--game-line': 'var(--border-color)',
  '--game-ink': 'var(--theme-heading)',
  '--ink': colorMode.value === 'light' ? '#28232b' : '#f8f6fc',
  '--muted': colorMode.value === 'light'
    ? 'color-mix(in srgb, #28232b 66%, var(--gift-background))'
    : 'color-mix(in srgb, #ffffff 68%, var(--gift-background))',
  '--line': 'color-mix(in srgb, var(--gift-primary) 28%, transparent)',
  '--panel-solid': colorMode.value === 'light'
    ? `color-mix(in srgb, var(--gift-background) 88%, #fff)`
    : `color-mix(in srgb, ${designSettings.value.backgroundColor} 92%, ${designSettings.value.primaryColor})`,
  '--danger': '#ef8290',
  '--gold': designSettings.value.primaryColor,
  '--gold-bright': designSettings.value.primaryColor,
  '--lab-coral': designSettings.value.secondaryColor,
  '--font-sans': 'var(--font-body)',
  '--font-script': 'Fraunces, cursive',
  '--intro-duration': `${designSettings.value.duration}ms`,
  '--intro-intensity': String(designSettings.value.intensity / 100),
  ...introAnimationCssVariables(introAnimation.value, designSettings.value.sceneSettings)
}))

function colorRgbChannels(color: string) {
  const match = /^#([\da-f]{6})$/i.exec(color)
  if (!match) throw new Error(`Couleur de thème invalide : ${color}`)
  const value = match[1]!
  return [0, 2, 4].map(index => Number.parseInt(value.slice(index, index + 2), 16)).join(', ')
}

const galleryItems = computed(() => currentSection.value?.content.galleryItems ?? [])
const travelStops = computed(() => currentSection.value?.content.travelStops ?? [])
const sectionHtml = computed(() => {
  const html = currentSection.value?.content.html
  return typeof html === 'string' ? html : ''
})
const signature = computed(() => {
  const value = currentSection.value?.content.signature
  return typeof value === 'string' ? value : ''
})
const isLocked = computed(() => Boolean(response.value?.locked))
const sectionUrl = (section: GiftSection) => section.slug === 'accueil'
  ? `/v/${encodeURIComponent(code.value)}`
  : `/v/${encodeURIComponent(code.value)}/${encodeURIComponent(section.slug)}`
const memoriesGalleryLink = computed(() => {
  const gallery = visibleSections.value.find(section => section.kind === 'gallery')
  return gallery ? sectionUrl(gallery) : undefined
})

let introAnimationTimer: ReturnType<typeof setTimeout> | undefined

function stopIntroAnimation() {
  introAnimationActive.value = false
  if (introAnimationTimer) clearTimeout(introAnimationTimer)
  introAnimationTimer = undefined
}

watch(code, () => {
  stopIntroAnimation()
  illustrationOffset.value = 0
  sitePassword.value = ''
  unlockError.value = ''
  replyName.value = ''
  replyMessage.value = ''
  replyError.value = ''
  replySent.value = false
  musicElement.value?.pause()
  musicPlaying.value = false
  musicError.value = ''
})

watch(() => currentSection.value?.kind, (kind) => {
  if (kind !== 'home') stopIntroAnimation()
  if (kind === 'new-year') newYearActivitiesOpen.value = true
}, { immediate: true })

useSeoMeta({
  title: metaTitle,
  description: metaDescription,
  robots: 'noindex, nofollow',
  ogType: 'website',
  ogSiteName: 'STUDNOVOGODA',
  ogTitle: metaTitle,
  ogDescription: metaDescription,
  ogUrl: metaSiteUrl,
  ogImage: metaLogoUrl,
  ogImageSecureUrl: metaLogoUrl,
  ogImageWidth: '1536',
  ogImageHeight: '1024',
  ogImageType: 'image/png',
  ogImageAlt: 'Logo STUDNOVOGODA',
  twitterCard: 'summary_large_image',
  twitterTitle: metaTitle,
  twitterDescription: metaDescription,
  twitterImage: metaLogoUrl,
  twitterImageAlt: 'Logo STUDNOVOGODA'
})

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) reduceEffects.value = true
})

onUnmounted(() => {
  musicElement.value?.pause()
  stopIntroAnimation()
})

async function unlockSite() {
  unlockError.value = ''
  unlocking.value = true
  try {
    await $fetch(`/api/public/sites/${encodeURIComponent(code.value)}/unlock`, {
      method: 'POST',
      body: { password: sitePassword.value }
    })
    sitePassword.value = ''
    await siteFetch.refresh()
  } catch (error) {
    console.error('Impossible d’ouvrir le site-cadeau.', error)
    unlockError.value = 'Le mot de passe est incorrect ou le site n’est plus accessible.'
  } finally {
    unlocking.value = false
  }
}

async function openIntroduction() {
  if (opened.value) return
  opened.value = true
  if (site.value?.music?.startOnOpen && musicElement.value?.paused) void toggleMusic()
  if (introAnimation.value === 'crt-reveal') return
  if (!effectsOn.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  introAnimationActive.value = true
  introAnimationTimer = setTimeout(stopIntroAnimation, designSettings.value.duration)
  const animation = introAnimation.value
  const sceneSettings = introSceneSettings.value
  const particleCount = animation === 'fireworks'
    ? (sceneSettings.burstCount ?? 3) * 42
    : animation === 'stardust'
      ? sceneSettings.starCount ?? 36
      : 0
  if (!particleCount) return
  const { default: confetti } = await import('canvas-confetti')
  if (currentSection.value?.kind !== 'home' || !opened.value || !effectsOn.value) return
  const colors = [designSettings.value.primaryColor, designSettings.value.secondaryColor, '#fff8e8']
  const spread = animation === 'fireworks' ? sceneSettings.sparkSpread ?? 100 : 85
  if (animation === 'fireworks') {
    const firstBurst = Math.ceil(particleCount * 0.65)
    confetti({ particleCount: firstBurst, spread, startVelocity: 48, origin: { y: 0.65 }, colors })
    window.setTimeout(() => confetti({ particleCount: particleCount - firstBurst, spread: Math.min(160, spread + 35), startVelocity: 28, origin: { y: 0.55 }, colors }), 180)
  } else if (animation === 'stardust') {
    confetti({ particleCount, spread: Math.min(110, spread), startVelocity: 18, gravity: 0.7, scalar: 0.8, origin: { y: 0.68 }, colors })
  }
}

async function toggleMusic() {
  const audio = musicElement.value
  if (!audio) return
  musicError.value = ''
  audio.volume = musicVolume.value
  try {
    if (audio.paused) {
      await audio.play()
      musicPlaying.value = true
    } else {
      audio.pause()
      musicPlaying.value = false
    }
  } catch (error) {
    console.error('La lecture de la musique du site a échoué.', error)
    musicError.value = 'La musique n’a pas pu démarrer. Réessayez avec le bouton.'
  }
}

function setMusicVolume(volume: number) {
  musicVolume.value = Math.min(1, Math.max(0, volume))
}

function toggleColorMode(event?: MouseEvent) {
  const nextMode = colorMode.value === 'light' ? 'dark' : 'light'
  const root = document.documentElement
  const clearTransitionStyles = () => {
    root.removeAttribute('data-gift-theme-transition')
    root.style.removeProperty('--gift-theme-origin-x')
    root.style.removeProperty('--gift-theme-origin-y')
    root.style.removeProperty('--gift-theme-transition-glow')
  }
  const applyMode = () => { colorMode.value = nextMode }
  const transitionDocument = document as Document & {
    startViewTransition?: (callback: () => void | Promise<void>) => { finished: Promise<void> }
  }

  if (!transitionDocument.startViewTransition || !effectsOn.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    themeTransitionGeneration += 1
    clearTransitionStyles()
    applyMode()
    return
  }

  const generation = ++themeTransitionGeneration
  const target = event?.currentTarget
  const bounds = target instanceof HTMLElement ? target.getBoundingClientRect() : undefined
  root.style.setProperty('--gift-theme-origin-x', `${bounds ? bounds.left + bounds.width / 2 : window.innerWidth / 2}px`)
  root.style.setProperty('--gift-theme-origin-y', `${bounds ? bounds.top + bounds.height / 2 : window.innerHeight / 2}px`)
  root.style.setProperty('--gift-theme-transition-glow', nextMode === 'light' ? '#d9efff' : '#aaa2ff')
  root.setAttribute('data-gift-theme-transition', '')

  const transition = transitionDocument.startViewTransition(async () => {
    applyMode()
    await nextTick()
  })
  const finishTransition = () => {
    if (generation === themeTransitionGeneration) clearTransitionStyles()
  }
  void transition.finished.then(finishTransition, finishTransition)
}

async function sendReply() {
  replyError.value = ''
  if (richTextLength(replyMessage.value) === 0) {
    replyError.value = 'Écrivez votre message avant de l’envoyer.'
    return
  }

  replySending.value = true
  try {
    await $fetch(`/api/public/sites/${encodeURIComponent(code.value)}/replies`, {
      method: 'POST',
      body: { senderName: replyName.value, message: replyMessage.value }
    })
    replySent.value = true
    replyName.value = ''
    replyMessage.value = ''
  } catch (error) {
    console.error('Impossible d’enregistrer la réponse au site.', error)
    replyError.value = 'Votre réponse n’a pas pu être envoyée. Vérifiez les champs et réessayez.'
  } finally {
    replySending.value = false
  }
}

function openNewYearExtraAction(id: NewYearExtraId) {
  newYearExternalAction.value = ''
  nextTick(() => { newYearExternalAction.value = id })
}

async function refreshNewYearSettings() {
  try {
    await siteFetch.refresh()
    if (siteFetch.error.value) {
      console.error('Impossible d’actualiser les réglages du nouvel an à minuit.', siteFetch.error.value)
    }
  } catch (error) {
    console.error('Impossible d’actualiser les réglages du nouvel an à minuit.', error)
  }
}

async function newYearBurst(x: number, y: number) {
  const { default: confetti } = await import('canvas-confetti')
  confetti({
    particleCount: 45,
    spread: 75,
    origin: { x: Math.min(1, Math.max(0, x / window.innerWidth)), y: Math.min(1, Math.max(0, y / window.innerHeight)) },
    colors: [designSettings.value.primaryColor, designSettings.value.secondaryColor, '#fff8e8']
  })
}

function newYearChime(frequency: number) {
  if (!window.AudioContext) return
  const audio = new AudioContext()
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.07, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.45)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start()
  oscillator.stop(audio.currentTime + 0.45)
  oscillator.onended = () => audio.close()
}
</script>

<template>
  <main v-if="siteFetch.pending.value && !site" class="gift-page gift-page--state">
    <div class="gift-state-card surface" role="status"><UIcon name="i-lucide-loader-circle" class="is-spinning" /><p>{{ publicCopy.loading }}</p></div>
  </main>
  <main v-else-if="siteFetch.error.value" class="gift-page gift-page--state">
    <div class="gift-state-card surface" role="alert"><UIcon name="i-lucide-cloud-alert" /><h1>{{ publicCopy.unavailableTitle }}</h1><p>{{ publicCopy.unavailableText }}</p><NuxtLink to="/" class="quiet-button">{{ publicCopy.home }}</NuxtLink></div>
  </main>
  <main v-else-if="isLocked" class="gift-page gift-page--locked">
    <div class="lock-card surface">
      <NuxtLink to="/" class="gift-brand"><span>✦</span> STUDIO DE VŒUX</NuxtLink>
      <span class="lock-icon"><UIcon name="i-lucide-lock-keyhole" /></span>
      <p class="eyebrow">{{ publicCopy.personalSite }}</p>
      <h1 class="serif">Un mot de passe, <em>puis la surprise.</em></h1>
      <p>Le créateur de ce site vous a transmis un mot de passe séparément du lien.</p>
      <form class="unlock-form" @submit.prevent="unlockSite">
        <label class="field-label">{{ publicCopy.password }}
          <input v-model="sitePassword" class="field-control" type="password" autocomplete="current-password" required>
        </label>
        <p v-if="unlockError" class="form-error" role="alert">{{ unlockError }}</p>
        <button class="primary-button" type="submit" :disabled="unlocking"><UIcon :name="unlocking ? 'i-lucide-loader-circle' : 'i-lucide-unlock-keyhole'" :class="{ 'is-spinning': unlocking }" />{{ unlocking ? publicCopy.loading : publicCopy.open }}</button>
      </form>
      <span class="private-note"><UIcon name="i-lucide-shield-check" />Votre accès reste privé sur cet appareil.</span>
    </div>
  </main>
  <template v-else-if="site">
    <div
      v-if="currentSection?.kind === 'memories'"
      class="gift-memories-page"
      :class="{
        'gift-memories-page--navigation-top': navigationPosition === 'top',
        'gift-memories-page--navigation-bottom': navigationPosition === 'bottom'
      }"
      :style="siteStyles"
    >
      <SouvenirsExperience
        :media="site.memories"
        :home-link="`/v/${site.code}`"
        :gallery-link="memoriesGalleryLink"
        :recipient-name="site.displayName"
        :language="site.language"
        :effects-on="effectsOn"
      />
      <ScrollReveal class="gift-footer-reveal">
        <footer class="gift-footer gift-footer--memories">
          <span>{{ publicCopy.footer }} {{ site.displayName.toLocaleUpperCase(site.language) }}</span>
          <NuxtLink to="/workspace/register" class="gift-footer__cta">
            <UIcon name="i-lucide-user-round-plus" />
            {{ publicCopy.createOwnSite }}
          </NuxtLink>
        </footer>
      </ScrollReveal>
    </div>
  <main
    v-else
    class="gift-page"
    :class="[
      `gift-page--${site.theme}`,
      {
        'gift-page--quiet': !effectsOn,
        'gift-page--no-decor': !designSettings.decorations,
        'gift-page--navigation-top': giftNavigationVisible && navigationPosition === 'top',
        'gift-page--navigation-bottom': giftNavigationVisible && navigationPosition === 'bottom'
      }
    ]"
    :style="siteStyles"
  >
    <FloatingIcons :enabled="designSettings.decorations && effectsOn" :intensity="designSettings.intensity" :color="designSettings.primaryColor" />
    <AsyncCinematicIntro v-if="currentSection?.kind === 'home' && introAnimation === 'crt-reveal'" :key="code" :settings="publicCinematicIntroSettings" :storage-scope="code" :language="site.language" />
    <audio v-if="site.music" ref="musicElement" class="gift-audio" :src="site.music.url" preload="none" loop />
    <header class="gift-header">
      <NuxtLink :to="`/v/${site.code}`" class="gift-brand"><span aria-hidden="true">✦</span><span>STUDIO DE VŒUX</span></NuxtLink>
      <span class="gift-edition"><span aria-hidden="true" />{{ publicCopy.personalSite }} · {{ site.displayName }}</span>
    </header>

    <ScrollReveal v-if="currentSection?.kind === 'home'" class="gift-home-reveal">
    <section class="gift-home" :class="introAnimationActive ? `gift-home--${introAnimation}` : ''">
      <div v-if="introAnimationActive && introAnimation === 'aurora-wave'" class="gift-aurora-wave" aria-hidden="true" />
      <div v-if="introAnimationActive && introAnimation === 'snowfall'" class="gift-snowfall" aria-hidden="true">
        <i v-for="flake in Math.min(64, introSceneSettings.snowCount ?? 28)" :key="flake" :style="{ '--snow-index': flake, '--snow-left': `${(flake * 37) % 100}%`, '--snow-delay': `${(flake * 73) % 900}ms` }" />
      </div>
      <div v-if="introAnimationActive && introAnimation === 'petal-bloom'" class="gift-petals" aria-hidden="true">
        <i v-for="petal in introSceneSettings.petalCount ?? 12" :key="petal" :style="{ '--petal-angle': `${(petal - 1) * 360 / (introSceneSettings.petalCount ?? 12)}deg`, '--particle-index': petal }" />
      </div>
      <div v-if="introAnimationActive && introAnimation === 'heart-orbit'" class="gift-heart-orbit" aria-hidden="true">
        <UIcon v-for="heart in introSceneSettings.orbitCount ?? 6" :key="heart" name="i-lucide-heart" :style="{ '--orbit-angle': `${(heart - 1) * 360 / (introSceneSettings.orbitCount ?? 6)}deg`, '--particle-index': heart }" />
      </div>
      <template v-if="!opened">
        <div class="gift-intro-copy">
          <p class="gift-intro-kicker"><span aria-hidden="true">01</span>{{ publicCopy.personalSite }}</p>
          <h1 class="serif">{{ publicCopy.introTitle }}</h1>
          <p>{{ publicCopy.introText }}</p>
          <p class="gift-intro-recipient">{{ publicCopy.footer }} <strong>{{ site.displayName }}</strong></p>
          <button class="primary-button" type="button" @click="openIntroduction"><UIcon name="i-lucide-sparkles" />{{ publicCopy.discover }}<UIcon name="i-lucide-arrow-right" /></button>
        </div>
        <figure class="gift-seal" :class="{ 'gift-seal--galaxy': site.theme === 'galaxy' }" :aria-label="illustrationCopy.title">
          <div class="gift-seal__art">
            <span class="gift-seal__spark gift-seal__spark--one" aria-hidden="true">✦</span>
            <span class="gift-seal__spark gift-seal__spark--two" aria-hidden="true">✧</span>
            <img :key="selectedIllustration.id" class="gift-seal-art" :src="`/illustrations/2d/${selectedIllustration.id}.png`" alt="" width="256" height="256" fetchpriority="high">
          </div>
          <figcaption class="gift-seal__caption">
            <div class="gift-seal__recipient"><span>{{ publicCopy.personalSite }}</span><strong>{{ site.displayName }}</strong></div>
            <div class="gift-seal-controls">
              <button type="button" :aria-label="illustrationCopy.previous" @click="changeIllustration(-1)"><UIcon name="i-lucide-chevron-left" /></button>
              <span aria-live="polite" aria-atomic="true">{{ selectedIllustrationIndex + 1 }} / {{ PUBLIC_ILLUSTRATIONS.length }}</span>
              <button type="button" :aria-label="illustrationCopy.next" @click="changeIllustration(1)"><UIcon name="i-lucide-chevron-right" /></button>
            </div>
          </figcaption>
        </figure>
      </template>
      <template v-else>
        <div class="gift-opened-message">
          <p class="eyebrow">{{ publicCopy.personalSite }}</p>
          <h1 class="serif">{{ recipientGreeting }} <em>{{ site.displayName }}.</em></h1>
          <p>{{ publicCopy.openedText }}</p>
          <NuxtLink v-if="visibleSections.some(section => section.slug !== 'accueil')" :to="sectionUrl(visibleSections.find(section => section.slug !== 'accueil')!)" class="primary-button"><UIcon name="i-lucide-book-open" />{{ publicCopy.browse }}</NuxtLink>
        </div>
        <AsyncPublicIllustrationViewer
          class="gift-home-illustration"
          :initial-model="selectedIllustration.model"
          :language="siteLanguage"
          :motion-enabled="effectsOn"
        />
      </template>
    </section>
    </ScrollReveal>

    <section v-else-if="currentSection" class="gift-chapter">
      <ScrollReveal class="chapter-reveal">
      <header class="chapter-heading">
        <img class="chapter-artwork" :src="`/illustrations/2d/${chapterIllustration.id}.png`" alt="" aria-hidden="true" width="64" height="64" loading="lazy">
        <p class="eyebrow">POUR {{ site.displayName.toLocaleUpperCase(site.language) }}</p>
        <h1 class="serif">{{ currentSection.title }}<em v-if="currentSection.kind === 'letter'">, avec le cœur.</em></h1>
      </header>
      </ScrollReveal>

      <ScrollReveal v-if="currentSection.kind === 'gallery'" class="chapter-reveal" :delay="90">
        <GalleryExperience :title="currentSection.title" :items="galleryItems" :layout="normalizeGalleryLayout(currentSection?.content.galleryLayout)" :language="site.language" />
      </ScrollReveal>

      <ScrollReveal v-else-if="currentSection.kind === 'letters'" class="chapter-reveal" :delay="90">
        <LettersExperience :name="site.recipientName" :meanings="letterMeanings" :language="site.language" :variant="letterExperienceStyle" :effects-on="effectsOn" />
      </ScrollReveal>

      <ScrollReveal v-else-if="currentSection.kind === 'voyage'" class="chapter-reveal" :delay="90">
        <TravelExperience :title="currentSection.title" :stops="travelStops" :language="site.language" />
      </ScrollReveal>

      <ScrollReveal v-else-if="currentSection.kind === 'games'" class="chapter-reveal" :delay="90">
        <AsyncGiftGamesExperience :enabled-game-ids="gameSettings.enabledGames" :game-settings="gameSettings" :language="site.language" />
      </ScrollReveal>

      <ScrollReveal v-else-if="currentSection.kind === 'algorithms'" class="chapter-reveal" :delay="90">
        <AsyncGiftAlgorithmsExperience :language="site.language" :effects-on="effectsOn" />
      </ScrollReveal>

      <ScrollReveal v-else-if="currentSection.kind === 'reply'" class="chapter-reveal" :delay="90">
      <section class="chapter-content reply-panel surface">
        <template v-if="replySent">
          <UIcon class="reply-success-icon" name="i-lucide-circle-check" />
          <h2 class="serif">Votre réponse a été envoyée.</h2>
          <p>Merci d’avoir pris le temps de laisser un mot.</p>
        </template>
        <form v-else class="reply-form" @submit.prevent="sendReply">
          <h2 class="serif">{{ publicCopy.replyTitle }}</h2>
          <p>{{ publicCopy.replyDescription }}</p>
          <label class="field-label">{{ publicCopy.firstName }}
            <input v-model="replyName" class="field-control" autocomplete="given-name" maxlength="120" required>
          </label>
          <label class="field-label">{{ publicCopy.message }}</label>
          <ClientOnly>
            <RichTextEditor
              v-model="replyMessage"
              :placeholder="publicCopy.message"
              :aria-label="publicCopy.message"
              :max-characters="1200"
              :min-height="190"
              :required="true"
              compact
            />
            <template #fallback><textarea v-model="replyMessage" class="field-control" rows="5" maxlength="1200" required /></template>
          </ClientOnly>
          <small class="reply-count">{{ richTextLength(replyMessage) }} / 1200</small>
          <p v-if="replyError" class="form-error" role="alert">{{ replyError }}</p>
          <button class="primary-button" type="submit" :disabled="replySending"><UIcon :name="replySending ? 'i-lucide-loader-circle' : 'i-lucide-send'" :class="{ 'is-spinning': replySending }" />{{ replySending ? publicCopy.loading : publicCopy.send }}</button>
        </form>
      </section>
      </ScrollReveal>

      <ScrollReveal v-else-if="currentSection.kind === 'new-year'" class="chapter-reveal" :delay="90">
        <AsyncNewYearExtras
          :cfg="newYearSettings"
          :photos="newYearPhotos"
          :name="site.displayName"
          :year="newYearYear"
          :code="site.code"
          :language="site.language"
          :timezone="site.timezone"
          :show="newYearActivitiesOpen"
          presentation="page"
          :color="designSettings.primaryColor"
          :theme-styles="siteStyles"
          @burst="newYearBurst"
          @chime="newYearChime"
          @pick="newYearActivitiesOpen = false"
          @action="openNewYearExtraAction"
        />
      </ScrollReveal>

      <ScrollReveal v-else-if="sectionHtml" class="chapter-reveal" :delay="90">
      <article class="chapter-content surface">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div class="rich-content" v-html="sectionHtml" />
        <!-- eslint-enable vue/no-v-html -->
        <p v-if="signature" class="chapter-signature serif">{{ signature }}</p>
      </article>
      </ScrollReveal>

      <ScrollReveal v-else-if="currentSection.kind !== 'games' && currentSection.kind !== 'reply' && currentSection.kind !== 'algorithms' && currentSection.kind !== 'letters' && currentSection.kind !== 'voyage'" class="chapter-reveal" :delay="90">
      <footer class="chapter-content empty-chapter surface">
        <UIcon name="i-lucide-book-open-check" />
        <p>Ce chapitre n’a pas encore été complété.</p>
      </footer>
      </ScrollReveal>
    </section>

    <ScrollReveal class="gift-footer-reveal">
    <footer class="gift-footer">
      <span>{{ publicCopy.footer }} {{ site.displayName.toLocaleUpperCase(site.language) }}</span>
      <NuxtLink to="/workspace/register" class="gift-footer__cta">
        <UIcon name="i-lucide-user-round-plus" />
        {{ publicCopy.createOwnSite }}
      </NuxtLink>
    </footer>
    </ScrollReveal>
    <p v-if="musicError" class="music-error-toast" role="status">{{ musicError }}</p>
  </main>
    <GiftSiteNavigation
      v-if="giftNavigationVisible"
      :code="site.code"
      :language="site.language"
      :sections="visibleSections"
      :active-slug="currentSection?.slug ?? ''"
      :position="navigationPosition"
      :theme-styles="siteStyles"
    />
    <GiftSiteDock
      v-if="giftNavigationVisible"
      :language="site.language"
      :has-music="Boolean(site.music)"
      :music-playing="musicPlaying"
      :music-volume="musicVolume"
      :effects-on="effectsOn"
      :is-light="colorMode === 'light'"
      :theme-styles="siteStyles"
      @toggle-music="toggleMusic"
      @set-music-volume="setMusicVolume"
      @toggle-effects="effectsOn = !effectsOn"
      @toggle-color-mode="toggleColorMode"
    />
  <NewYearLayer
    v-if="site.newYear?.enabled && (opened || currentSection?.kind !== 'home')"
    :name="site.displayName"
    :language="site.language"
    :color="designSettings.primaryColor"
    :theme-styles="siteStyles"
    :code="site.code"
    :settings="site.newYear"
    :timezone="site.timezone"
    :photos="newYearPhotos"
    :catalog-button="currentSection?.kind !== 'new-year'"
    :external-action="newYearExternalAction"
    @midnight="refreshNewYearSettings"
  />
  </template>
</template>

<style scoped>
.gift-page{position:relative;display:flex;min-height:100vh;flex-direction:column;overflow:hidden;padding:1.25rem clamp(1rem,5vw,4.5rem) 7.5rem;background:radial-gradient(ellipse at 70% 24%,color-mix(in srgb,var(--gift-primary) 14%,transparent),transparent 32rem),radial-gradient(ellipse at 17% 73%,color-mix(in srgb,var(--gift-secondary) 9%,transparent),transparent 26rem),var(--gift-background);font-family:var(--font-body)}
.gift-page::before{position:absolute;inset:0;background-image:linear-gradient(color-mix(in srgb,var(--gift-primary) 8%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--gift-primary) 8%,transparent) 1px,transparent 1px);background-size:52px 52px;mask-image:linear-gradient(to bottom,black,transparent 78%);pointer-events:none;content:""}
.gift-page>:not(.floating-icons){position:relative;z-index:1}
.gift-page--no-decor::before{display:none}
.gift-page.gift-page--navigation-top{padding-top:5.2rem}
.gift-page.gift-page--navigation-bottom{padding-bottom:10rem}
.gift-memories-page--navigation-top :deep(.motion-lab){padding-top:5.2rem}
.gift-memories-page--navigation-bottom :deep(.motion-lab){padding-bottom:10rem}
.gift-page--state,.gift-page--locked{align-items:center;justify-content:center}
.gift-state-card,.lock-card{width:min(30rem,100%);padding:2rem;text-align:center}
.gift-state-card>:deep(svg){width:1.4rem;color:var(--gold)}
.gift-state-card h1{font-size:1.5rem}
.gift-state-card p,.lock-card>p:not(.eyebrow){color:var(--theme-muted-text);font-size:.76rem;line-height:1.65}
.lock-card{display:grid;justify-items:center;gap:.65rem}
.gift-brand{display:flex;align-items:center;gap:.5rem;color:var(--theme-muted-text);font-size:.58rem;font-weight:700;letter-spacing:.16em}
.gift-brand span{color:var(--gold);font-size:.9rem}
.lock-card>.gift-brand{margin-bottom:.8rem}
.lock-icon{display:grid;width:3rem;height:3rem;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 32%,transparent);border-radius:1rem;background:color-mix(in srgb,var(--gift-primary) 10%,transparent);color:var(--gift-primary)}
.lock-icon :deep(svg){width:1.2rem}
.lock-card .eyebrow{margin:.25rem 0 0;font-size:.55rem}
.lock-card h1{margin:.1rem 0;font-size:clamp(1.8rem,5vw,2.5rem);font-weight:500;line-height:1.1}
.lock-card h1 em{color:var(--gold-bright);font-weight:500}
.unlock-form{display:grid;width:100%;gap:.8rem;margin-top:.7rem;text-align:left}
.unlock-form .primary-button{width:100%}
.form-error{margin:0;color:var(--danger);font-size:.63rem;line-height:1.5}
.private-note{display:flex;align-items:center;gap:.35rem;margin-top:.35rem;color:var(--theme-muted-text);font-size:.55rem}
.private-note :deep(svg){width:.8rem;color:var(--gold)}
.gift-header{display:flex;align-items:center;justify-content:space-between;width:min(1240px,100%);min-height:2.5rem;margin:0 auto}
.gift-brand{text-decoration:none}
.gift-brand>span:first-child{display:grid;width:1.8rem;height:1.8rem;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 42%,transparent);border-radius:50%;background:color-mix(in srgb,var(--gift-primary) 8%,transparent);color:var(--gift-primary)}
.gift-edition{display:flex;align-items:center;gap:.55rem;color:var(--theme-muted-text);font-size:.55rem;letter-spacing:.1em;text-transform:uppercase}
.gift-edition>span{width:.38rem;height:.38rem;flex:none;border-radius:50%;background:var(--gift-secondary);box-shadow:0 0 .7rem color-mix(in srgb,var(--gift-secondary) 62%,transparent)}
.gift-home{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(18rem,.8fr);align-items:center;width:min(1160px,100%);min-height:calc(100svh - 9rem);gap:clamp(2rem,7vw,6.5rem);margin:0 auto}
.gift-home-reveal{width:100%}
.gift-home::after{position:absolute;z-index:-1;top:50%;right:-4%;width:min(58%,38rem);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--gift-primary) 12%,transparent),color-mix(in srgb,var(--gift-secondary) 8%,transparent) 38%,transparent 70%);filter:blur(12px);transform:translateY(-50%);pointer-events:none;content:""}
.gift-home--cinematic-seal{animation:cinematic-reveal var(--intro-duration) cubic-bezier(.18,.75,.22,1) both}
.gift-home--fireworks{animation:fireworks-reveal var(--intro-duration) cubic-bezier(.2,.8,.2,1) both}
.gift-home--stardust{animation:stardust-reveal var(--intro-duration) ease-out both}
.gift-home--soft-focus{animation:soft-focus-reveal var(--intro-duration) cubic-bezier(.2,.7,.25,1) both}
.gift-home--snowfall{animation:snowfall-reveal var(--intro-duration) ease-out both}
.gift-home--paper-unfold{transform-origin:top center;animation:paper-unfold var(--intro-duration) cubic-bezier(.18,.75,.22,1) both}
.gift-home--aurora-wave{animation:aurora-intro var(--intro-duration) ease-out both}
.gift-home--petal-bloom .gift-seal{animation:petal-bloom var(--intro-duration) cubic-bezier(.2,.8,.2,1) both}
.gift-home--heart-orbit .gift-seal{animation:heart-orbit var(--intro-duration) cubic-bezier(.2,.8,.2,1) both}
.gift-home--cinematic-seal .gift-seal{scale:var(--scene-seal-scale,1)}
.gift-home--petal-bloom .gift-seal{scale:var(--scene-bloom-scale,1.12)}
.gift-home--soft-focus{--intro-intensity:var(--scene-glow-strength,.54)}
.gift-home--paper-unfold{box-shadow:0 2rem 4rem color-mix(in srgb,var(--gift-primary) var(--scene-paper-depth,48%),transparent)}
.gift-aurora-wave,.gift-petals,.gift-heart-orbit,.gift-snowfall{position:absolute;z-index:0;inset:0;overflow:visible;pointer-events:none}
.gift-aurora-wave{inset-block:-14%;inset-inline:0;width:var(--scene-wave-width,82%);margin:auto;background:linear-gradient(115deg,transparent 22%,color-mix(in srgb,var(--gift-primary) 18%,transparent) 46%,color-mix(in srgb,var(--gift-secondary) 18%,transparent) 56%,transparent 76%);filter:blur(28px) opacity(var(--scene-wave-glow,.62));mix-blend-mode:screen;animation:aurora-drift var(--intro-duration) ease-out both}
.gift-petals i{position:absolute;top:50%;left:50%;width:.68rem;height:1.25rem;margin:-.625rem 0 0 -.34rem;border-radius:75% 15% 75% 15%;background:linear-gradient(145deg,var(--gift-secondary),var(--gift-primary));box-shadow:0 0 1rem color-mix(in srgb,var(--gift-secondary) 36%,transparent);opacity:0;transform:rotate(var(--petal-angle)) translateY(-6rem);animation:petal-spray var(--intro-duration) cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--particle-index) * 25ms)}
.gift-heart-orbit :deep(svg){position:absolute;top:50%;left:50%;width:1.05rem;margin:-.525rem 0 0 -.525rem;color:var(--gift-secondary);fill:color-mix(in srgb,var(--gift-secondary) 24%,transparent);filter:drop-shadow(0 0 8px color-mix(in srgb,var(--gift-primary) 55%,transparent));opacity:0;transform:rotate(var(--orbit-angle)) translateX(var(--scene-orbit-radius,80px));animation:heart-satellite var(--intro-duration) ease-out both;animation-delay:calc(var(--particle-index) * 45ms)}
.gift-snowfall i{position:absolute;top:-1rem;left:var(--snow-left);width:var(--flake-size,.3rem);height:var(--flake-size,.3rem);border-radius:50%;background:#fff;box-shadow:0 0 .75rem color-mix(in srgb,#fff 45%,var(--gift-primary));opacity:0;animation:snowfall-flake 2.6s ease-in infinite;animation-delay:var(--snow-delay)}
.gift-intro-copy,.gift-seal,.gift-home>h1,.gift-home>p,.gift-home>.primary-button{position:relative;z-index:1}
.gift-home--none{animation:none}
.gift-home--snowfall .gift-seal{animation:snow-seal 2.8s ease-in-out infinite alternate}
.gift-intro-copy{max-width:37rem;padding:clamp(1rem,3vw,2rem) 0}
.gift-intro-kicker{display:flex;align-items:center;gap:.7rem;margin:0 0 1.25rem;color:var(--theme-muted-text);font-size:.57rem;font-weight:650;letter-spacing:.16em;text-transform:uppercase}
.gift-intro-kicker>span{display:grid;width:1.7rem;height:1.7rem;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 38%,transparent);border-radius:50%;color:var(--gift-primary);font-size:.52rem;letter-spacing:0}
.chapter-heading .eyebrow{font-size:.57rem}
.gift-intro-copy h1{max-width:10ch;margin:0 0 1rem;font-size:clamp(3.25rem,7vw,6rem);font-weight:500;line-height:.94;letter-spacing:-.055em;text-wrap:balance}
.gift-intro-copy h1 em,.gift-home h1 em{color:var(--gold-bright);font-weight:500}
.gift-intro-copy>p:not(.gift-intro-kicker):not(.gift-intro-recipient),.gift-home>p:not(.eyebrow){max-width:29rem;margin:0;color:var(--theme-muted-text);font-size:.87rem;line-height:1.85}
.gift-intro-recipient{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;margin:1.35rem 0 0;color:var(--theme-muted-text);font-size:.57rem;letter-spacing:.12em}
.gift-intro-recipient strong{color:var(--gift-primary);font-weight:650}
.gift-intro-copy .primary-button{margin-top:1.45rem}
.gift-opened-message{position:relative;z-index:1;max-width:34rem}
.gift-opened-message h1{margin:1rem 0 .85rem;font-size:clamp(3rem,7vw,5.4rem);font-weight:500;line-height:.96;letter-spacing:-.05em}
.gift-opened-message>p:not(.eyebrow){max-width:28rem;margin:.2rem 0 1.25rem;color:var(--theme-muted-text);font-size:.84rem;line-height:1.8}
.gift-home:has(.gift-opened-message){grid-template-columns:minmax(0,1fr) minmax(18rem,.9fr);min-height:calc(100svh - 13rem);gap:clamp(1.5rem,6vw,5rem);text-align:left}
.gift-home:has(.gift-opened-message) .gift-opened-message{max-width:36rem}
.gift-home:has(.gift-opened-message) .gift-home-illustration{justify-self:center}
.gift-seal{position:relative;display:grid;width:min(100%,31rem);min-height:25rem;aspect-ratio:.94;grid-template-rows:minmax(0,1fr) auto;gap:1rem;margin:0;padding:clamp(1.15rem,3vw,2rem);overflow:hidden;border:1px solid color-mix(in srgb,var(--gift-primary) 34%,transparent);border-radius:2rem;background:linear-gradient(145deg,color-mix(in srgb,var(--gift-primary) 7%,var(--gift-background)),color-mix(in srgb,var(--gift-background) 90%,var(--gift-secondary)));box-shadow:0 2rem 5rem rgba(0,0,0,.24),inset 0 1px rgba(255,255,255,.06);transition:transform .3s ease,border-color .3s ease,box-shadow .3s ease}
.gift-seal::before{position:absolute;inset:0;background:linear-gradient(135deg,color-mix(in srgb,var(--gift-primary) 9%,transparent),transparent 38%,color-mix(in srgb,var(--gift-secondary) 8%,transparent));pointer-events:none;content:""}
.gift-seal:hover{transform:translateY(-.3rem);border-color:color-mix(in srgb,var(--gift-primary) 72%,white);box-shadow:0 2.2rem 5.2rem color-mix(in srgb,var(--gift-primary) 14%,transparent),inset 0 1px rgba(255,255,255,.1)}
.gift-seal--galaxy{background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--gift-secondary) 18%,transparent),transparent 54%),linear-gradient(145deg,color-mix(in srgb,var(--gift-primary) 7%,var(--gift-background)),var(--gift-background))}
.gift-seal__art{position:relative;display:grid;min-height:0;place-items:center;isolation:isolate}
.gift-seal__art::before,.gift-seal__art::after{position:absolute;z-index:-1;top:50%;left:50%;width:78%;aspect-ratio:1;border:1px solid color-mix(in srgb,var(--gift-primary) 19%,transparent);border-radius:50%;transform:translate(-50%,-50%);content:""}
.gift-seal__art::after{width:60%;border-style:dashed;opacity:.48;transform:translate(-50%,-50%) rotate(-16deg)}
.gift-seal__spark{position:absolute;color:var(--gift-secondary);font-size:1.35rem;text-shadow:0 0 1rem color-mix(in srgb,var(--gift-secondary) 55%,transparent)}
.gift-seal__spark--one{top:17%;right:17%}
.gift-seal__spark--two{bottom:18%;left:15%;font-size:1rem}
.gift-seal-art{position:relative;z-index:1;width:min(76%,18rem);height:auto;aspect-ratio:1;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 .7rem 1.2rem color-mix(in srgb,var(--gift-primary) 34%,transparent));transition:transform .24s cubic-bezier(.2,.8,.2,1),filter .24s ease;animation:illustration-enter .28s ease both}
.gift-seal:hover .gift-seal-art{transform:translateY(-.12rem) rotate(-4deg) scale(1.08);filter:drop-shadow(0 .8rem 1.25rem color-mix(in srgb,var(--gift-primary) 50%,transparent))}
.gift-seal:active .gift-seal-art{transform:scale(.94) rotate(2deg)}
.gift-seal__caption{position:relative;display:flex;align-items:end;justify-content:space-between;gap:.75rem;padding-top:.9rem;border-top:1px solid color-mix(in srgb,var(--gift-primary) 22%,transparent)}
.gift-seal__recipient{display:grid;min-width:0;gap:.35rem}
.gift-seal__recipient>span{color:var(--theme-muted-text);font-size:.49rem;letter-spacing:.14em;text-transform:uppercase}
.gift-seal__recipient strong{overflow:hidden;color:var(--theme-heading);font-family:var(--font-display);font-size:clamp(1rem,2vw,1.35rem);font-weight:500;text-overflow:ellipsis;white-space:nowrap}
.gift-seal-controls{position:relative;z-index:2;display:flex;align-items:center;gap:.4rem}
.gift-seal-controls button{display:grid;width:1.8rem;height:1.8rem;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 38%,transparent);border-radius:50%;background:color-mix(in srgb,var(--gift-background) 76%,transparent);color:var(--theme-heading);cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease,color .18s ease}
.gift-seal-controls button:hover{transform:translateY(-2px) scale(1.08);border-color:var(--gift-primary);background:color-mix(in srgb,var(--gift-primary) 20%,var(--gift-background));color:var(--gift-primary)}
.gift-seal-controls button:active{transform:scale(.92)}
.gift-seal-controls button:focus-visible{outline:2px solid var(--gift-primary);outline-offset:2px}
.gift-seal-controls button:disabled{cursor:not-allowed;opacity:.45}
.gift-seal-controls button :deep(svg){width:.8rem}
.gift-seal-controls>span{min-width:2.4rem;color:var(--theme-muted-text);font-size:.53rem;font-variant-numeric:tabular-nums;text-align:center}
.chapter-artwork{display:block;width:clamp(3.5rem,8vw,5rem);height:clamp(3.5rem,8vw,5rem);margin:0 auto .55rem;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 .35rem .7rem color-mix(in srgb,var(--gift-primary) 25%,transparent));transition:transform .24s ease,filter .24s ease}
.chapter-heading:hover .chapter-artwork{transform:translateY(-.18rem) rotate(-4deg) scale(1.06);filter:drop-shadow(0 .5rem .9rem color-mix(in srgb,var(--gift-primary) 42%,transparent))}
.gift-home:has(.gift-seal)+.gift-footer{margin-top:auto}
.gift-home:has(.gift-opened-message){justify-content:center;gap:clamp(1.5rem,6vw,5rem)}
.gift-chapter{width:min(1000px,100%);margin:0 auto;padding:4rem 0 2rem}
.chapter-reveal{min-width:0}
.chapter-heading{margin-bottom:1.35rem;text-align:center}
.chapter-heading h1{margin:.65rem 0;font-size:clamp(2.4rem,5.5vw,4rem);font-weight:500;line-height:1.05}
.chapter-heading h1 em{display:block;margin-top:.35rem;color:var(--gold-bright);font-weight:500}
.chapter-content{max-width:48rem;margin:0 auto;padding:clamp(1.4rem,4vw,2.6rem);border-color:color-mix(in srgb,var(--gift-primary) 24%,transparent);background:linear-gradient(145deg,var(--theme-panel),var(--theme-panel-solid))}
.rich-content{color:var(--theme-muted-text);font-size:.97rem;line-height:1.9}
.rich-content :deep(h2),.rich-content :deep(h3){color:var(--theme-heading);font-family:var(--font-display);font-weight:500}
.rich-content :deep(a){color:var(--gift-primary);text-decoration:underline;text-underline-offset:.2em}
.rich-content :deep(img){max-width:100%;height:auto;border-radius:.8rem}
.chapter-signature{margin:1.25rem 0 0;color:var(--theme-heading);font-size:1.2rem}
.chapter-games{display:grid;gap:.8rem}
.game-search{display:grid;gap:.35rem;color:var(--theme-muted-text);font-size:.62rem}.game-search .field-control{min-height:2.45rem;font-size:.62rem}
.game-filters{display:flex;flex-wrap:wrap;gap:.35rem}.game-filters button{min-height:2rem;padding:.35rem .65rem;border:1px solid var(--line);border-radius:99px;background:transparent;color:var(--theme-muted-text);font:inherit;font-size:.55rem;cursor:pointer}.game-filters button.is-active{border-color:color-mix(in srgb,var(--gift-primary) 45%,transparent);background:color-mix(in srgb,var(--gift-primary) 12%,transparent);color:var(--gift-primary)}
.game-picker{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem}
.game-picker__choice{display:flex;min-width:0;min-height:3rem;align-items:center;justify-content:center;gap:.45rem;padding:.55rem .65rem;border:1px solid var(--line);border-radius:.7rem;background:color-mix(in srgb,var(--theme-panel-solid) 90%,transparent);color:var(--theme-muted-text);font:inherit;font-size:.67rem;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease,color .18s ease}
.game-picker__choice :deep(svg){width:.95rem;flex:none;color:var(--gift-primary)}
.game-picker__choice:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--gift-primary) 45%,transparent);background:color-mix(in srgb,var(--gift-primary) 10%,transparent);color:var(--theme-heading)}
.game-picker__choice--active{border-color:color-mix(in srgb,var(--gift-primary) 55%,transparent);background:color-mix(in srgb,var(--gift-primary) 14%,transparent);color:var(--gift-primary)}
.game-picker__choice:focus-visible{outline:2px solid var(--gift-primary);outline-offset:2px}
.game-panel{min-width:0;padding:1.1rem}
.game-empty{margin:0;padding:1.2rem;color:var(--theme-muted-text);font-size:.72rem;text-align:center}
.reply-panel{display:grid;justify-items:center;gap:.65rem;text-align:center}
.reply-success-icon{width:1.4rem;color:var(--gold)}
.reply-panel h2{margin:.15rem 0;color:var(--theme-heading);font-size:1.5rem;font-weight:500}
.reply-panel>p{margin:0 0 .55rem;color:var(--theme-muted-text);font-size:.7rem;line-height:1.6}
.reply-form{display:grid;width:min(32rem,100%);gap:.8rem;text-align:left}
.reply-form h2{text-align:center}
.reply-form>p{text-align:center}
.reply-count{justify-self:end;color:var(--theme-muted-text);font-size:.54rem}
.reply-form textarea{min-height:8rem;resize:vertical}
.gift-page :deep(.primary-button){background:var(--gift-primary);color:var(--theme-button-text,#fff);border-color:color-mix(in srgb,var(--gift-primary) 55%,transparent);box-shadow:0 .65rem 1.6rem color-mix(in srgb,var(--gift-primary) 24%,transparent)}
.gift-page :deep(.primary-button:hover){filter:brightness(1.08);box-shadow:0 .8rem 2rem color-mix(in srgb,var(--gift-primary) 34%,transparent)}
.empty-chapter{display:flex;align-items:center;justify-content:center;gap:.5rem;color:var(--theme-muted-text);font-size:.68rem}
.empty-chapter :deep(svg){width:.9rem;color:var(--gold)}
.gift-footer{display:grid;justify-items:center;gap:.8rem;width:min(1240px,100%);margin:auto auto 0;padding-top:1.1rem;border-top:1px solid var(--line);color:var(--theme-muted-text);font-size:.49rem;letter-spacing:.12em;text-align:center}
.gift-footer-reveal{width:100%;margin-top:auto}
.gift-footer--memories{margin-top:2rem}
.gift-footer__cta{display:inline-flex;min-height:2.7rem;align-items:center;justify-content:center;gap:.45rem;padding:.65rem 1rem;border:1px solid color-mix(in srgb,var(--gift-primary) 45%,transparent);border-radius:99px;background:var(--gift-primary);color:var(--theme-button-text,#fff);font-size:.68rem;font-weight:750;letter-spacing:0;text-decoration:none}
.gift-footer__cta:hover{filter:brightness(1.08);transform:translateY(-2px)}
.gift-footer__cta :deep(svg){width:.95rem}
.gift-audio{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.gift-footer button :deep(svg){width:.8rem;color:var(--gold)}
.music-error-toast{position:fixed;right:1rem;bottom:calc(5.2rem + env(safe-area-inset-bottom));z-index:55;padding:.7rem 1rem;border:1px solid color-mix(in srgb,var(--danger) 40%,transparent);border-radius:.7rem;background:var(--theme-panel-solid);color:var(--danger);font-size:.65rem}
.gift-page--snow{background:radial-gradient(ellipse at 70% 24%,color-mix(in srgb,#8fc9dc 20%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--aurora{background:radial-gradient(ellipse at 70% 24%,color-mix(in srgb,#8ee2bc 20%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--minimal{background:radial-gradient(ellipse at 70% 24%,color-mix(in srgb,var(--gift-primary) 12%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--city-fireworks{background:radial-gradient(ellipse at 58% 10%,color-mix(in srgb,var(--gift-secondary) 23%,transparent),transparent 34rem),var(--gift-background)}
.gift-page--festive{background:radial-gradient(ellipse at 15% 20%,color-mix(in srgb,var(--gift-primary) 19%,transparent),transparent 30rem),radial-gradient(ellipse at 85% 80%,color-mix(in srgb,var(--gift-secondary) 17%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--pixel-retro{background-image:linear-gradient(135deg,color-mix(in srgb,var(--gift-primary) 13%,transparent) 25%,transparent 25%),linear-gradient(225deg,color-mix(in srgb,var(--gift-primary) 13%,transparent) 25%,transparent 25%),radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--gift-secondary) 12%,transparent),transparent 35rem);background-position:0 0,0 0,center;background-size:24px 24px,24px 24px,auto;background-color:var(--gift-background)}
.gift-page--neon{background:radial-gradient(ellipse at 60% 18%,color-mix(in srgb,#9180ff 20%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--galaxy{background:radial-gradient(ellipse at 55% 18%,color-mix(in srgb,var(--gift-secondary) 20%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--art-deco{background:radial-gradient(ellipse at 50% 25%,color-mix(in srgb,var(--gift-primary) 18%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--chalet{background:radial-gradient(ellipse at 50% 15%,color-mix(in srgb,#d59a78 18%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--lanterns{background:radial-gradient(ellipse at 50% 20%,color-mix(in srgb,#e6aa7c 18%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--floral{background:radial-gradient(ellipse at 58% 20%,color-mix(in srgb,#a7c98f 19%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--illustrated{background:radial-gradient(ellipse at 50% 22%,color-mix(in srgb,var(--gift-secondary) 18%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--tropical{background:radial-gradient(ellipse at 50% 20%,color-mix(in srgb,#ecab72 20%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--warm-textile{background:radial-gradient(ellipse at 50% 20%,color-mix(in srgb,#cc8978 18%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--storybook{background:radial-gradient(ellipse at 24% 12%,color-mix(in srgb,#cf9c78 24%,transparent),transparent 28rem),linear-gradient(145deg,color-mix(in srgb,var(--gift-secondary) 9%,var(--gift-background)),var(--gift-background))}
.gift-page--coastal{background:radial-gradient(ellipse at 78% 16%,color-mix(in srgb,#7ac6c4 23%,transparent),transparent 34rem),linear-gradient(155deg,#183240,var(--gift-background))}
.gift-page--cottagecore{background:radial-gradient(ellipse at 25% 12%,color-mix(in srgb,#b9bd82 22%,transparent),transparent 30rem),linear-gradient(145deg,#28352f,var(--gift-background))}
.gift-page--botanical-night{background:radial-gradient(ellipse at 72% 18%,color-mix(in srgb,#638f73 22%,transparent),transparent 32rem),radial-gradient(ellipse at 18% 82%,color-mix(in srgb,var(--gift-primary) 9%,transparent),transparent 28rem),#131d24}
.gift-page--rose-gold{background:radial-gradient(ellipse at 50% 14%,color-mix(in srgb,#d28e83 23%,transparent),transparent 32rem),linear-gradient(150deg,#382831,var(--gift-background))}
.gift-page--sakura{background:radial-gradient(ellipse at 50% 16%,color-mix(in srgb,#e6a6bd 24%,transparent),transparent 32rem),linear-gradient(155deg,#33283b,var(--gift-background))}
.gift-page--celestial{background:radial-gradient(ellipse at 70% 14%,color-mix(in srgb,#8694d3 25%,transparent),transparent 32rem),radial-gradient(ellipse at 16% 78%,color-mix(in srgb,var(--gift-secondary) 12%,transparent),transparent 26rem),#171b31}
.gift-page--deep-ocean{background:radial-gradient(ellipse at 68% 17%,color-mix(in srgb,#438b9c 25%,transparent),transparent 34rem),linear-gradient(150deg,#15354a,var(--gift-background))}
.gift-page--terracotta{background:radial-gradient(ellipse at 25% 16%,color-mix(in srgb,#d8865e 25%,transparent),transparent 32rem),linear-gradient(150deg,#483330,var(--gift-background))}
.gift-page--lavender-mist{background:radial-gradient(ellipse at 60% 15%,color-mix(in srgb,#b3a1d2 24%,transparent),transparent 34rem),linear-gradient(150deg,#39344d,var(--gift-background))}
.gift-page--midnight-blue{background:radial-gradient(ellipse at 70% 12%,color-mix(in srgb,#6685c2 25%,transparent),transparent 32rem),linear-gradient(150deg,#202a45,var(--gift-background))}
.gift-page--candy-pop{background:radial-gradient(ellipse at 18% 18%,color-mix(in srgb,#e58caf 24%,transparent),transparent 29rem),radial-gradient(ellipse at 84% 78%,color-mix(in srgb,#70c9cd 22%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--coffee-paper{background:radial-gradient(ellipse at 58% 16%,color-mix(in srgb,#b48b68 22%,transparent),transparent 30rem),linear-gradient(150deg,#393027,var(--gift-background))}
.gift-page--ink-sketch{background-image:repeating-linear-gradient(135deg,color-mix(in srgb,var(--gift-primary) 4%,transparent) 0 1px,transparent 1px 10px),radial-gradient(ellipse at 55% 18%,color-mix(in srgb,var(--gift-secondary) 12%,transparent),transparent 30rem);background-color:var(--gift-background)}
.gift-page--golden-hour{background:radial-gradient(ellipse at 50% 14%,color-mix(in srgb,#e7ad66 25%,transparent),transparent 34rem),linear-gradient(150deg,#44322e,var(--gift-background))}
.gift-page--watercolor{background:radial-gradient(ellipse at 22% 20%,color-mix(in srgb,#76b4b1 22%,transparent),transparent 27rem),radial-gradient(ellipse at 80% 72%,color-mix(in srgb,#bd8ebd 21%,transparent),transparent 32rem),var(--gift-background)}
.gift-page--quiet :deep(*){animation:none!important;transition:none!important}
.gift-page--quiet .gift-aurora-wave,.gift-page--quiet .gift-petals,.gift-page--quiet .gift-heart-orbit,.gift-page--quiet .gift-snowfall{display:none}
.is-spinning{animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes cinematic-reveal{from{opacity:0;transform:translateY(var(--scene-reveal-distance,24px)) scale(.96);filter:blur(8px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
@keyframes fireworks-reveal{0%{opacity:0;transform:scale(calc(1 - .12 * var(--intro-intensity)))}65%{opacity:1;transform:scale(calc(1 + .035 * var(--intro-intensity)))}100%{transform:scale(1)}}
@keyframes stardust-reveal{from{opacity:0;transform:translateY(calc(1.5rem * var(--intro-intensity)));filter:blur(calc(5px * var(--intro-intensity)))}to{opacity:1;transform:translateY(0);filter:blur(0)}}
@keyframes soft-focus-reveal{from{opacity:0;filter:blur(var(--scene-focus-blur,12px))}to{opacity:1;filter:blur(0)}}
@keyframes snowfall-reveal{from{opacity:0;transform:translateY(calc(-.6rem * var(--intro-intensity)))}to{opacity:1;transform:translateY(0)}}
@keyframes paper-unfold{from{opacity:0;transform:perspective(800px) rotateX(calc(0deg - var(--scene-fold-angle,48deg))) scaleY(.62)}to{opacity:1;transform:none}}
@keyframes aurora-intro{from{opacity:0;filter:blur(12px);transform:translateY(1rem) scale(.96)}to{opacity:1;filter:blur(0);transform:none}}
@keyframes petal-bloom{from{opacity:0;transform:scale(.2) rotate(-24deg)}70%{transform:scale(1.12) rotate(5deg)}to{opacity:1;transform:scale(1)}}
@keyframes heart-orbit{from{opacity:0;transform:rotate(-28deg) scale(.66)}to{opacity:1;transform:rotate(0) scale(1)}}
@keyframes aurora-drift{from{opacity:0;transform:translateX(-18%) scale(.85)}to{opacity:.9;transform:translateX(16%) scale(1.12)}}
@keyframes petal-spray{0%{opacity:0;transform:rotate(var(--petal-angle)) translateY(0) scale(.25)}55%{opacity:.9}100%{opacity:.55;transform:rotate(var(--petal-angle)) translateY(calc(-10rem * var(--intro-intensity))) scale(1)}}
@keyframes heart-satellite{0%{opacity:0;transform:rotate(var(--orbit-angle)) translateX(3rem) scale(.4)}70%{opacity:.9}100%{opacity:.7;transform:rotate(var(--orbit-angle)) translateX(var(--scene-orbit-radius,80px)) scale(1)}}
@keyframes snowfall-flake{0%{opacity:0;transform:translate3d(0,0,0) scale(.5)}20%{opacity:.85}100%{opacity:0;transform:translate3d(var(--scene-wind-direction,12%),110vh,0) scale(1)}}
@keyframes quiet-reveal{from{opacity:.55}to{opacity:1}}
@keyframes illustration-enter{from{opacity:0;transform:scale(.78) rotate(-8deg)}to{opacity:1;transform:scale(1) rotate(0)}}
@keyframes snow-seal{from{box-shadow:inset 0 0 0 1rem rgba(237,211,157,.025),0 30px 80px rgba(0,0,0,.22)}to{box-shadow:inset 0 0 0 1rem rgba(237,211,157,.08),0 30px 80px rgba(178,218,231,.2)}}
@media(max-width:700px){.gift-page{padding:1rem .95rem 7rem}.gift-header{gap:.5rem}.gift-brand,.gift-edition{font-size:.46rem}.gift-edition{max-width:48%;text-align:right;line-height:1.45}.gift-home{grid-template-columns:minmax(0,1fr);min-height:calc(100svh - 8rem);gap:1.3rem;padding:2.3rem 0 1rem;text-align:center}.gift-home::after{top:36%;right:-25%;width:125%}.gift-intro-copy{order:1;margin:auto;padding:.35rem 0}.gift-intro-kicker,.gift-intro-recipient{justify-content:center}.gift-intro-copy h1{max-width:12ch;margin-right:auto;margin-left:auto;font-size:clamp(2.8rem,12vw,4rem)}.gift-intro-copy>p:not(.gift-intro-kicker):not(.gift-intro-recipient){margin-right:auto;margin-left:auto;font-size:.76rem}.gift-intro-copy .primary-button{margin-top:1.1rem}.gift-seal{order:2;width:min(100%,25rem);min-height:clamp(17rem,78vw,22rem);aspect-ratio:1.08;margin:0 auto;padding:1rem}.gift-seal-art{width:min(68%,13rem)}.gift-chapter{padding:2.5rem 0 1rem}.chapter-heading h1{font-size:2.5rem}.game-picker{grid-template-columns:repeat(2,minmax(0,1fr))}.game-picker__choice{justify-content:flex-start}.gift-footer{font-size:.42rem}.music-error-toast{right:.6rem;left:.6rem;text-align:center}}
@media(max-width:700px){.gift-home:has(.gift-opened-message){grid-template-columns:minmax(0,1fr);min-height:auto;gap:1rem;text-align:center}.gift-opened-message h1{font-size:3.25rem}.gift-opened-message>p:not(.eyebrow){margin-right:auto;margin-left:auto;font-size:.76rem}.gift-home:has(.gift-opened-message) .gift-home-illustration{margin:.25rem auto 0}}
@media(prefers-reduced-motion:reduce){.gift-page :deep(*),.gift-page :deep(*::before),.gift-page :deep(*::after){scroll-behavior:auto;animation-duration:.01ms;transition-duration:.01ms}}
html[data-color-mode="light"] .gift-page{background:radial-gradient(ellipse at 70% 24%,color-mix(in srgb,var(--gift-primary) 16%,transparent),transparent 32rem),radial-gradient(ellipse at 17% 73%,color-mix(in srgb,var(--gift-secondary) 12%,transparent),transparent 26rem),var(--gift-background)}
</style>

<script setup lang="ts">
import { giftDockLabels } from '#shared/gift-public-copy'
import type { GiftNavigationPosition } from '#shared/gift-navigation'

type GiftNavigationSection = {
  slug: string
  kind: string
  title: string
}

const props = defineProps<{
  code: string
  language: string
  sections: GiftNavigationSection[]
  activeSlug: string
  position: GiftNavigationPosition
  themeStyles: Record<string, string>
}>()

const navElement = ref<HTMLElement | null>(null)
const labels = computed(() => giftDockLabels(props.language))
const scrolling = ref(false)
let scrollTimer: ReturnType<typeof setTimeout> | undefined

function sectionUrl(section: GiftNavigationSection) {
  return section.slug === 'accueil'
    ? `/v/${encodeURIComponent(props.code)}`
    : `/v/${encodeURIComponent(props.code)}/${encodeURIComponent(section.slug)}`
}

function iconFor(kind: string) {
  switch (kind) {
    case 'home': return 'i-lucide-heart'
    case 'letter': return 'i-lucide-mail'
    case 'letters': return 'i-lucide-spell-check'
    case 'voyage': return 'i-lucide-film'
    case 'gallery': return 'i-lucide-images'
    case 'memories': return 'i-lucide-camera'
    case 'games': return 'i-lucide-gamepad-2'
    case 'music': return 'i-lucide-music-2'
    case 'reply': return 'i-lucide-message-circle'
    case 'algorithms': return 'i-lucide-wand-sparkles'
    default: return 'i-lucide-book-open'
  }
}

function charmFor(kind: string) {
  return ['home', 'gallery', 'reply'].includes(kind) ? 'i-lucide-heart' : 'i-lucide-sparkles'
}

async function scrollActiveLinkIntoView() {
  await nextTick()
  navElement.value?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest'
  })
}

function markScrolling() {
  scrolling.value = true
  if (scrollTimer) clearTimeout(scrollTimer)
  scrollTimer = setTimeout(() => {
    scrolling.value = false
  }, 900)
}

watch(() => props.activeSlug, scrollActiveLinkIntoView)
onMounted(scrollActiveLinkIntoView)
onBeforeUnmount(() => {
  if (scrollTimer) clearTimeout(scrollTimer)
})
</script>

<template>
  <Teleport to="body">
    <nav
      ref="navElement"
      class="gift-site-navigation"
      :class="[`gift-site-navigation--${position}`, { 'gift-site-navigation--scrolling': scrolling }]"
      :style="themeStyles"
      :aria-label="labels.navigation"
      @scroll.passive="markScrolling"
    >
      <NuxtLink
        v-for="section in sections"
        :key="section.slug"
        :to="sectionUrl(section)"
        class="gift-site-navigation__link"
        :class="{ 'gift-site-navigation__link--active': activeSlug === section.slug }"
        :aria-current="activeSlug === section.slug ? 'page' : undefined"
        :aria-label="section.title"
        :title="section.title"
      >
        <UIcon class="gift-site-navigation__icon" :name="iconFor(section.kind)" aria-hidden="true" />
        <span class="gift-site-navigation__charm" aria-hidden="true">
          <UIcon :name="charmFor(section.kind)" />
        </span>
        <span class="gift-site-navigation__label">{{ section.title }}</span>
        <span class="gift-site-navigation__tooltip">{{ section.title }}</span>
      </NuxtLink>
    </nav>
  </Teleport>
</template>

<style scoped>
.gift-site-navigation{position:fixed;z-index:90;left:50%;display:flex;max-width:calc(100vw - 8rem);gap:.25rem;overflow-x:auto;padding:.4rem;border:1px solid var(--border-color,color-mix(in srgb,var(--gift-primary,#0066ff) 28%,transparent));border-radius:9999px;background:color-mix(in srgb,var(--theme-panel-solid,#081225) 90%,transparent);box-shadow:0 .5rem 2rem rgba(0,0,0,.22);transform:translateX(-50%);backdrop-filter:blur(16px);scrollbar-color:transparent transparent;scrollbar-width:thin;overscroll-behavior-x:contain}
.gift-site-navigation--bottom{bottom:max(.75rem,env(safe-area-inset-bottom))}
.gift-site-navigation--top{top:max(.75rem,env(safe-area-inset-top));max-width:min(78rem,calc(100vw - 1rem));border-radius:1rem}
.gift-site-navigation--scrolling{scrollbar-color:var(--gift-primary,#0066ff) transparent}
.gift-site-navigation::-webkit-scrollbar{height:5px}
.gift-site-navigation::-webkit-scrollbar-track{background:transparent}
.gift-site-navigation::-webkit-scrollbar-thumb{border-radius:9999px;background:transparent}
.gift-site-navigation--scrolling::-webkit-scrollbar-thumb{background:var(--gift-primary,#0066ff)}
.gift-site-navigation__link{position:relative;display:grid;width:2.75rem;height:2.75rem;flex:0 0 2.75rem;place-items:center;border-radius:50%;color:var(--muted-color,var(--theme-muted-text,#aeb8c8));text-decoration:none;transition:background-color .2s ease,color .2s ease,transform .2s ease}
.gift-site-navigation__link:hover,.gift-site-navigation__link:focus-visible,.gift-site-navigation__link--active{background:color-mix(in srgb,var(--gift-primary,#0066ff) 12%,transparent);color:var(--gift-primary,#0066ff)}
.gift-site-navigation__link:focus-visible{outline:2px solid var(--gift-primary,#0066ff);outline-offset:2px}
.gift-site-navigation__link:active{transform:scale(.92)}
.gift-site-navigation__icon :deep(svg){width:1.2rem;height:1.2rem}
.gift-site-navigation__charm{position:absolute;top:.12rem;right:.22rem;display:grid;width:.8rem;height:.8rem;place-items:center;color:var(--gift-secondary,#73a8ff);transform:rotate(12deg);transition:transform .2s ease}
.gift-site-navigation__charm :deep(svg){width:.72rem;height:.72rem;fill:color-mix(in srgb,currentColor 16%,transparent)}
.gift-site-navigation__link:hover .gift-site-navigation__charm,.gift-site-navigation__link:focus-visible .gift-site-navigation__charm,.gift-site-navigation__link--active .gift-site-navigation__charm{transform:rotate(-12deg) scale(1.18)}
.gift-site-navigation__label{display:none}
.gift-site-navigation__tooltip{position:absolute;right:50%;bottom:calc(100% + .6rem);padding:.35rem .55rem;border:1px solid var(--border-color,color-mix(in srgb,var(--gift-primary,#0066ff) 28%,transparent));border-radius:.4rem;background:var(--theme-panel-solid,#081225);box-shadow:0 .2rem .8rem rgba(0,0,0,.14);color:var(--theme-heading,#fff);font-size:.75rem;white-space:nowrap;opacity:0;pointer-events:none;transform:translate(50%,.2rem);transition:opacity .16s ease,transform .16s ease}
.gift-site-navigation__link:hover .gift-site-navigation__tooltip,.gift-site-navigation__link:focus-visible .gift-site-navigation__tooltip{opacity:1;transform:translate(50%,0)}
.gift-site-navigation--top .gift-site-navigation__link{display:flex;width:auto;min-width:2.75rem;flex:0 0 auto;align-items:center;justify-content:center;gap:.42rem;padding:0 .7rem;border-radius:.65rem}
.gift-site-navigation--top .gift-site-navigation__label{display:inline;max-width:12rem;overflow:hidden;color:inherit;font-size:.62rem;font-weight:650;text-overflow:ellipsis;white-space:nowrap}
.gift-site-navigation--top .gift-site-navigation__charm{top:.15rem;right:.25rem}
.gift-site-navigation--top .gift-site-navigation__tooltip{top:calc(100% + .5rem);bottom:auto}
@media(max-width:640px){.gift-site-navigation--bottom{max-width:calc(100vw - 8rem)}.gift-site-navigation--top{max-width:calc(100vw - 1rem)}.gift-site-navigation--top .gift-site-navigation__link{gap:.32rem;padding-inline:.55rem}.gift-site-navigation--top .gift-site-navigation__label{font-size:.57rem}}
@media(prefers-reduced-motion:reduce){.gift-site-navigation__link,.gift-site-navigation__charm,.gift-site-navigation__tooltip{transition:none}}
</style>

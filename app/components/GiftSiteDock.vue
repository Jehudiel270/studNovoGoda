<script setup lang="ts">
import { giftDockLabels, giftPublicCopy } from '#shared/gift-public-copy'

type DockSection = {
  slug: string
  kind: string
  title: string
}

const props = defineProps<{
  code: string
  language: string
  sections: DockSection[]
  activeSlug: string
  hasMusic: boolean
  musicPlaying: boolean
  effectsOn: boolean
}>()

const emit = defineEmits<{
  toggleMusic: []
  toggleEffects: []
}>()

const navElement = ref<HTMLElement | null>(null)
const dockLabels = computed(() => giftDockLabels(props.language))
const publicCopy = computed(() => giftPublicCopy(props.language))

const sectionUrl = (section: DockSection) => section.slug === 'accueil'
  ? `/v/${encodeURIComponent(props.code)}`
  : `/v/${encodeURIComponent(props.code)}/${encodeURIComponent(section.slug)}`

async function scrollActiveLinkIntoView() {
  await nextTick()
  navElement.value?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest'
  })
}

watch(() => props.activeSlug, scrollActiveLinkIntoView)
onMounted(scrollActiveLinkIntoView)

function iconFor(kind: string) {
  switch (kind) {
    case 'home': return 'i-lucide-heart'
    case 'letter': return 'i-lucide-spell-check'
    case 'letters': return 'i-lucide-spell-check'
    case 'voyage': return 'i-lucide-film'
    case 'gallery': return 'i-lucide-images'
    case 'memories': return 'i-lucide-film'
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
</script>

<template>
  <Teleport to="body">
    <nav ref="navElement" class="gift-site-dock" :aria-label="dockLabels.navigation">
      <NuxtLink
        v-for="section in sections"
        :key="section.slug"
        :to="sectionUrl(section)"
        class="gift-site-dock__link"
        :class="{ 'gift-site-dock__link--active': activeSlug === section.slug }"
        :aria-current="activeSlug === section.slug ? 'page' : undefined"
        :aria-label="section.title"
        :title="section.title"
      >
        <UIcon class="gift-site-dock__icon" :name="iconFor(section.kind)" aria-hidden="true" />
        <span class="gift-site-dock__charm" aria-hidden="true">
          <UIcon :name="charmFor(section.kind)" />
        </span>
        <span class="gift-site-dock__tooltip">{{ section.title }}</span>
      </NuxtLink>
    </nav>

    <div class="gift-site-dock__controls" role="group" :aria-label="dockLabels.controls">
      <button
        v-if="hasMusic"
        class="gift-site-dock__control"
        :class="{ 'gift-site-dock__control--active': musicPlaying }"
        type="button"
        :aria-pressed="musicPlaying"
        :aria-label="musicPlaying ? publicCopy.pause : publicCopy.listen"
        :title="musicPlaying ? publicCopy.pause : publicCopy.listen"
        @click="emit('toggleMusic')"
      >
        <UIcon :name="musicPlaying ? 'i-lucide-volume-2' : 'i-lucide-volume-x'" aria-hidden="true" />
        <span class="gift-site-dock__tooltip">{{ musicPlaying ? publicCopy.pause : publicCopy.listen }}</span>
      </button>
      <button
        class="gift-site-dock__control"
        :class="{ 'gift-site-dock__control--active': !effectsOn }"
        type="button"
        :aria-pressed="!effectsOn"
        :aria-label="effectsOn ? dockLabels.reduceEffects : dockLabels.restoreEffects"
        :title="effectsOn ? dockLabels.reduceEffects : dockLabels.restoreEffects"
        @click="emit('toggleEffects')"
      >
        <UIcon :name="effectsOn ? 'i-lucide-sparkles' : 'i-lucide-wand-sparkles'" aria-hidden="true" />
        <span class="gift-site-dock__tooltip">{{ effectsOn ? dockLabels.reduceEffects : dockLabels.restoreEffects }}</span>
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.gift-site-dock {
  position: fixed;
  z-index: 100;
  right: 50%;
  bottom: max(.75rem, env(safe-area-inset-bottom));
  display: flex;
  max-width: calc(100vw - 14rem);
  gap: .25rem;
  overflow-x: auto;
  padding: .4rem;
  border: 1px solid rgba(226, 205, 161, .2);
  border-radius: 9999px;
  background: rgba(15, 18, 27, .92);
  box-shadow: 0 .5rem 2rem rgba(0, 0, 0, .38);
  color: #ded8ce;
  transform: translateX(50%);
  backdrop-filter: blur(16px);
  scrollbar-color: var(--scrollbar-accent) transparent;
  scrollbar-width: thin;
  overscroll-behavior-x: contain;
}

.gift-site-dock::-webkit-scrollbar {
  height: 6px;
}

.gift-site-dock::-webkit-scrollbar-track {
  background: transparent;
}

.gift-site-dock::-webkit-scrollbar-thumb {
  border-radius: 9999px;
  background: var(--scrollbar-accent);
}

.gift-site-dock::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, var(--scrollbar-accent) 72%, white);
}

.gift-site-dock__link,
.gift-site-dock__control {
  position: relative;
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: 0 0 2.75rem;
  place-items: center;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  background: transparent;
  color: #b7b7be;
  text-decoration: none;
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease, transform .2s ease, border-color .2s ease;
}

.gift-site-dock__icon :deep(svg),
.gift-site-dock__control > :deep(svg) {
  width: 1.2rem;
  height: 1.2rem;
}

.gift-site-dock__link:hover,
.gift-site-dock__link:focus-visible,
.gift-site-dock__link--active,
.gift-site-dock__control:hover,
.gift-site-dock__control:focus-visible,
.gift-site-dock__control--active {
  border-color: rgba(215, 183, 120, .25);
  background: rgba(215, 183, 120, .1);
  color: #f0d7a4;
}

.gift-site-dock__link:active,
.gift-site-dock__control:active {
  transform: scale(.92);
}

.gift-site-dock__link:focus-visible,
.gift-site-dock__control:focus-visible {
  outline: 2px solid #e4c78f;
  outline-offset: 2px;
}

.gift-site-dock__charm {
  position: absolute;
  top: .12rem;
  right: .22rem;
  display: grid;
  width: .8rem;
  height: .8rem;
  place-items: center;
  color: #e7a5b0;
  transform: rotate(12deg);
  transition: transform .2s ease;
}

.gift-site-dock__charm :deep(svg) {
  width: .72rem;
  height: .72rem;
  fill: color-mix(in srgb, currentColor 16%, transparent);
}

.gift-site-dock__link:hover .gift-site-dock__charm,
.gift-site-dock__link:focus-visible .gift-site-dock__charm,
.gift-site-dock__link--active .gift-site-dock__charm {
  transform: rotate(-12deg) scale(1.18);
}

.gift-site-dock__tooltip {
  position: absolute;
  right: 50%;
  bottom: calc(100% + .6rem);
  padding: .35rem .55rem;
  border: 1px solid rgba(226, 205, 161, .18);
  border-radius: .4rem;
  background: #151720;
  box-shadow: 0 .2rem .8rem rgba(0, 0, 0, .25);
  color: #f0e2c8;
  font-size: .75rem;
  line-height: 1.2;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translate(50%, .2rem);
  transition: opacity .16s ease, transform .16s ease;
}

.gift-site-dock__link:hover .gift-site-dock__tooltip,
.gift-site-dock__link:focus-visible .gift-site-dock__tooltip,
.gift-site-dock__control:hover .gift-site-dock__tooltip,
.gift-site-dock__control:focus-visible .gift-site-dock__tooltip {
  opacity: 1;
  transform: translate(50%, 0);
}

.gift-site-dock__controls {
  position: fixed;
  z-index: 100;
  right: max(1rem, env(safe-area-inset-right));
  bottom: max(.75rem, env(safe-area-inset-bottom));
  display: flex;
  gap: .45rem;
}

.gift-site-dock__control {
  border-color: rgba(226, 205, 161, .2);
  background: rgba(15, 18, 27, .92);
  box-shadow: 0 .5rem 2rem rgba(0, 0, 0, .3);
  backdrop-filter: blur(16px);
}

@media (max-width: 640px) {
  .gift-site-dock {
    max-width: calc(100vw - 1rem);
  }

  .gift-site-dock__controls {
    right: max(.85rem, env(safe-area-inset-right));
    bottom: calc(max(.75rem, env(safe-area-inset-bottom)) + 3.75rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .gift-site-dock__link,
  .gift-site-dock__control,
  .gift-site-dock__charm,
  .gift-site-dock__tooltip {
    transition: none;
  }
}
</style>

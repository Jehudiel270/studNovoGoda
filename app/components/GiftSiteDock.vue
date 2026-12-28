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
  musicVolume: number
  effectsOn: boolean
}>()

const emit = defineEmits<{
  toggleMusic: []
  setMusicVolume: [volume: number]
  toggleEffects: []
}>()

const navElement = ref<HTMLElement | null>(null)
const isOpen = ref(false)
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

function updateMusicVolume(event: Event) {
  const input = event.target as HTMLInputElement
  emit('setMusicVolume', Number(input.value))
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') isOpen.value = false
}

watch(() => props.activeSlug, () => {
  scrollActiveLinkIntoView()
  isOpen.value = false
})
onMounted(() => {
  scrollActiveLinkIntoView()
  window.addEventListener('keydown', closeOnEscape)
})
onUnmounted(() => window.removeEventListener('keydown', closeOnEscape))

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

</script>

<template>
  <Teleport to="body">
    <div class="gift-site-dock" :class="{ 'is-open': isOpen }">
      <Transition name="gift-dock-panel">
        <div v-if="isOpen" id="gift-site-dock-panel" class="gift-site-dock__panel">
          <nav ref="navElement" class="gift-site-dock__nav" :aria-label="dockLabels.navigation">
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
            </button>
            <label v-if="hasMusic" class="gift-site-dock__volume">
              <UIcon name="i-lucide-volume-1" aria-hidden="true" />
              <input type="range" min="0" max="1" step="0.05" :value="musicVolume" :aria-label="dockLabels.volume" @input="updateMusicVolume">
            </label>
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
            </button>
          </div>
        </div>
      </Transition>
      <button
        class="gift-site-dock__trigger"
        type="button"
        :aria-expanded="isOpen"
        aria-controls="gift-site-dock-panel"
        :aria-label="isOpen ? 'Fermer les commandes du site' : 'Ouvrir les commandes du site'"
        @click="isOpen = !isOpen"
      >
        <UIcon :name="isOpen ? 'i-lucide-x' : 'i-lucide-sliders-horizontal'" />
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.gift-site-dock{position:fixed;right:max(.85rem,env(safe-area-inset-right));bottom:max(.85rem,env(safe-area-inset-bottom));z-index:100;display:flex;flex-direction:column;align-items:flex-end;gap:.55rem;pointer-events:none}
.gift-site-dock__panel{display:grid;min-width:min(19rem,calc(100vw - 1.7rem));gap:.55rem;padding:.55rem;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 32%,transparent);border-radius:.9rem;background:color-mix(in srgb,var(--gift-background,#040b18) 94%,transparent);color:var(--theme-heading,#f5f9ff);box-shadow:0 18px 55px rgba(0,0,0,.28);backdrop-filter:blur(18px);pointer-events:auto}
.gift-site-dock__nav,.gift-site-dock__controls{display:flex;align-items:center;gap:.28rem;overflow-x:auto}.gift-site-dock__nav{padding:.18rem}.gift-site-dock__controls{padding:.18rem;border-top:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 18%,transparent)}
.gift-site-dock__link,.gift-site-dock__control,.gift-site-dock__trigger{position:relative;display:grid;width:2.65rem;height:2.65rem;flex:0 0 2.65rem;place-items:center;padding:0;border:1px solid transparent;border-radius:.72rem;background:transparent;color:var(--theme-muted-text,#b7c8df);text-decoration:none;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease,color .18s ease}
.gift-site-dock__link:hover,.gift-site-dock__link:focus-visible,.gift-site-dock__link--active,.gift-site-dock__control:hover,.gift-site-dock__control:focus-visible,.gift-site-dock__control--active{border-color:color-mix(in srgb,var(--gift-primary,#0066ff) 42%,transparent);background:color-mix(in srgb,var(--gift-primary,#0066ff) 14%,transparent);color:var(--gift-secondary,#73a8ff)}
.gift-site-dock__link:focus-visible,.gift-site-dock__control:focus-visible,.gift-site-dock__trigger:focus-visible{outline:2px solid var(--gift-primary,#73a8ff);outline-offset:2px}
.gift-site-dock__icon :deep(svg),.gift-site-dock__control :deep(svg){width:1.12rem;height:1.12rem}
.gift-site-dock__tooltip{position:absolute;right:calc(100% + .55rem);padding:.35rem .55rem;border:1px solid color-mix(in srgb,var(--gift-primary,#73a8ff) 22%,transparent);border-radius:.45rem;background:var(--theme-panel-solid,#081225);color:var(--theme-heading,#f5f9ff);font-size:.58rem;white-space:nowrap;opacity:0;pointer-events:none;transform:translateX(.25rem);transition:.16s ease}.gift-site-dock__link:hover .gift-site-dock__tooltip,.gift-site-dock__link:focus-visible .gift-site-dock__tooltip{opacity:1;transform:translateX(0)}
.gift-site-dock__volume{display:flex;min-width:8.5rem;align-items:center;gap:.45rem;padding:.35rem .55rem;border:1px solid color-mix(in srgb,var(--gift-primary,#73a8ff) 18%,transparent);border-radius:.65rem;background:color-mix(in srgb,var(--gift-primary,#0066ff) 6%,transparent);color:var(--theme-muted-text,#b7c8df)}.gift-site-dock__volume :deep(svg){width:.95rem;flex:none}.gift-site-dock__volume input{width:100%;accent-color:var(--gift-primary,#0066ff)}
.gift-site-dock__trigger{width:3.1rem;height:3.1rem;flex:none;border-color:color-mix(in srgb,var(--gift-primary,#0066ff) 48%,transparent);border-radius:50%;background:linear-gradient(145deg,var(--gift-primary,#0066ff),var(--gift-secondary,#73a8ff));color:var(--theme-heading,#fff);box-shadow:0 12px 32px rgba(0,0,0,.3);pointer-events:auto}.gift-site-dock__trigger:hover{transform:translateY(-2px) scale(1.04)}.gift-site-dock__trigger :deep(svg){width:1.15rem}
.gift-dock-panel-enter-active,.gift-dock-panel-leave-active{transition:opacity .18s ease,transform .18s ease}.gift-dock-panel-enter-from,.gift-dock-panel-leave-to{opacity:0;transform:translateY(.45rem) scale(.96)}
@media(max-width:640px){.gift-site-dock__panel{min-width:min(17rem,calc(100vw - 1.7rem))}.gift-site-dock__nav{max-width:calc(100vw - 2.8rem)}}
@media(prefers-reduced-motion:reduce){.gift-site-dock__link,.gift-site-dock__control,.gift-site-dock__trigger,.gift-dock-panel-enter-active,.gift-dock-panel-leave-active{transition:none}}
</style>

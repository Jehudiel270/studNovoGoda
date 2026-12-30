<script setup lang="ts">
import { giftDockLabels, giftPublicCopy } from '#shared/gift-public-copy'

const props = defineProps<{
  language: string
  hasMusic: boolean
  musicPlaying: boolean
  musicVolume: number
  effectsOn: boolean
  isLight: boolean
  themeStyles: Record<string, string>
}>()

const emit = defineEmits<{
  toggleMusic: []
  setMusicVolume: [volume: number]
  toggleEffects: []
  toggleColorMode: [event?: MouseEvent]
}>()

const isOpen = ref(false)
const activeLabel = ref<'music' | 'effects' | 'theme' | ''>('')
let labelTimer: ReturnType<typeof setTimeout> | undefined
const dockLabels = computed(() => giftDockLabels(props.language))
const publicCopy = computed(() => giftPublicCopy(props.language))

function updateMusicVolume(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  emit('setMusicVolume', Math.min(1, Math.max(0, Number(input.value))))
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') isOpen.value = false
}

function activate(action: 'music' | 'effects' | 'theme', event?: MouseEvent) {
  activeLabel.value = action
  if (labelTimer) clearTimeout(labelTimer)
  labelTimer = setTimeout(() => { activeLabel.value = '' }, 1350)
  if (action === 'music') emit('toggleMusic')
  else if (action === 'effects') emit('toggleEffects')
  else emit('toggleColorMode', event)
}

onMounted(() => window.addEventListener('keydown', closeOnEscape))
onUnmounted(() => {
  window.removeEventListener('keydown', closeOnEscape)
  if (labelTimer) clearTimeout(labelTimer)
})
</script>

<template>
  <Teleport to="body">
    <div class="gift-site-dock" :style="themeStyles">
      <Transition name="gift-dock-panel">
        <section
          v-if="isOpen"
          id="gift-site-dock-panel"
          class="gift-site-dock__panel"
          role="group"
          :aria-label="dockLabels.controls"
        >
          <button
            v-if="hasMusic"
            class="gift-site-dock__control"
            type="button"
            :aria-pressed="musicPlaying"
            :aria-label="musicPlaying ? publicCopy.pause : publicCopy.listen"
            @click="activate('music')"
          >
            <UIcon :name="musicPlaying ? 'i-lucide-volume-2' : 'i-lucide-volume-x'" aria-hidden="true" />
            <span class="gift-site-dock__tooltip" :class="{ 'gift-site-dock__tooltip--visible': activeLabel === 'music' }">{{ musicPlaying ? publicCopy.pause : publicCopy.listen }}</span>
          </button>
          <label v-if="hasMusic" class="gift-site-dock__volume">
            <UIcon name="i-lucide-volume-1" aria-hidden="true" />
            <span class="sr-only">{{ dockLabels.volume }}</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              :value="musicVolume"
              :aria-label="dockLabels.volume"
              @input="updateMusicVolume"
            >
          </label>
          <button
            class="gift-site-dock__control"
            type="button"
            :aria-pressed="!effectsOn"
            :aria-label="effectsOn ? dockLabels.reduceEffects : dockLabels.restoreEffects"
            @click="activate('effects')"
          >
            <UIcon :name="effectsOn ? 'i-lucide-sparkles' : 'i-lucide-wand-sparkles'" aria-hidden="true" />
            <span class="gift-site-dock__tooltip" :class="{ 'gift-site-dock__tooltip--visible': activeLabel === 'effects' }">{{ effectsOn ? dockLabels.reduceEffects : dockLabels.restoreEffects }}</span>
          </button>
          <button
            type="button"
            :aria-pressed="isLight"
            :aria-label="isLight ? dockLabels.switchToDark : dockLabels.switchToLight"
            :title="isLight ? dockLabels.switchToDark : dockLabels.switchToLight"
            class="gift-site-dock__control gift-site-dock__control--icon"
            @click="activate('theme', $event)"
          >
            <UIcon :name="isLight ? 'i-lucide-moon' : 'i-lucide-sun'" aria-hidden="true" />
            <span class="gift-site-dock__tooltip" :class="{ 'gift-site-dock__tooltip--visible': activeLabel === 'theme' }">{{ isLight ? dockLabels.switchToDark : dockLabels.switchToLight }}</span>
          </button>
        </section>
      </Transition>

      <button
        class="gift-site-dock__trigger"
        type="button"
        :aria-expanded="isOpen"
        aria-controls="gift-site-dock-panel"
        :aria-label="isOpen ? dockLabels.closeControls : dockLabels.openControls"
        :title="isOpen ? dockLabels.closeControls : dockLabels.openControls"
        @click="isOpen = !isOpen"
      >
        <UIcon :name="isOpen ? 'i-lucide-x' : 'i-lucide-sliders-horizontal'" aria-hidden="true" />
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.gift-site-dock{position:fixed;z-index:100;right:max(.85rem,env(safe-area-inset-right));bottom:max(.85rem,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:flex-end;gap:.55rem}
.gift-site-dock__panel{display:grid;grid-template-columns:repeat(3,minmax(2.75rem,1fr));min-width:min(11rem,calc(100vw - 1.7rem));gap:.5rem;padding:.65rem;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 32%,transparent);border-radius:.9rem;background:color-mix(in srgb,var(--theme-panel-solid,#081225) 92%,transparent);color:var(--theme-heading,#f5f9ff);box-shadow:0 18px 55px rgba(0,0,0,.28);backdrop-filter:blur(18px)}
.gift-site-dock__control{position:relative;display:flex;min-height:2.45rem;align-items:center;justify-content:center;gap:.55rem;padding:.45rem .6rem;border:1px solid transparent;border-radius:.62rem;background:transparent;color:var(--theme-muted-text,#b7c8df);font:inherit;font-size:.64rem;text-align:left;cursor:pointer;transition:border-color .18s ease,background-color .18s ease,color .18s ease}
.gift-site-dock__control--icon{justify-content:center}
.gift-site-dock__control:hover,.gift-site-dock__control:focus-visible{border-color:color-mix(in srgb,var(--gift-primary,#0066ff) 45%,transparent);background:color-mix(in srgb,var(--gift-primary,#0066ff) 12%,transparent);color:var(--theme-heading,#fff)}
.gift-site-dock__control:focus-visible,.gift-site-dock__trigger:focus-visible{outline:2px solid var(--gift-primary,#0066ff);outline-offset:2px}
.gift-site-dock__control :deep(svg){width:1.05rem;flex:none;color:var(--gift-primary,#0066ff)}
.gift-site-dock__tooltip{position:absolute;right:50%;bottom:calc(100% + .45rem);padding:.35rem .55rem;border:1px solid var(--border-color,color-mix(in srgb,var(--gift-primary,#0066ff) 28%,transparent));border-radius:.42rem;background:var(--theme-panel-solid,#081225);box-shadow:0 .25rem .8rem rgba(0,0,0,.18);color:var(--theme-heading,#fff);font-size:.68rem;white-space:nowrap;opacity:0;pointer-events:none;transform:translate(50%,.2rem);transition:opacity .16s ease,transform .16s ease}
.gift-site-dock__control:hover .gift-site-dock__tooltip,.gift-site-dock__control:focus-visible .gift-site-dock__tooltip,.gift-site-dock__tooltip--visible{opacity:1;transform:translate(50%,0)}
.gift-site-dock__volume{display:flex;grid-column:1/-1;min-height:2.45rem;align-items:center;gap:.55rem;padding:.45rem .6rem;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 18%,transparent);border-radius:.62rem;background:color-mix(in srgb,var(--gift-primary,#0066ff) 5%,transparent);color:var(--theme-muted-text,#b7c8df)}
.gift-site-dock__volume :deep(svg){width:1rem;flex:none;color:var(--gift-primary,#0066ff)}
.gift-site-dock__volume input{appearance:none;width:100%;min-width:0;background:transparent;accent-color:var(--gift-primary,#0066ff)}
.gift-site-dock__volume input::-webkit-slider-runnable-track{height:.28rem;border-radius:999px;background:color-mix(in srgb,var(--gift-primary,#0066ff) 38%,transparent)}
.gift-site-dock__volume input::-webkit-slider-thumb{width:1rem;height:1rem;margin-top:-.36rem;border:2px solid var(--theme-panel-solid,#081225);border-radius:50%;background:var(--gift-primary,#0066ff);appearance:none}
.gift-site-dock__volume input::-moz-range-track{height:.28rem;border-radius:999px;background:color-mix(in srgb,var(--gift-primary,#0066ff) 38%,transparent)}
.gift-site-dock__volume input::-moz-range-thumb{width:1rem;height:1rem;border:2px solid var(--theme-panel-solid,#081225);border-radius:50%;background:var(--gift-primary,#0066ff)}
.gift-site-dock__trigger{display:grid;width:3.15rem;height:3.15rem;place-items:center;padding:0;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 52%,transparent);border-radius:50%;background:linear-gradient(145deg,var(--gift-primary,#0066ff),var(--gift-secondary,#73a8ff));color:var(--theme-heading,#fff);box-shadow:0 12px 32px rgba(0,0,0,.3);cursor:pointer;transition:transform .18s ease,filter .18s ease}
.gift-site-dock__trigger:hover{filter:brightness(1.08);transform:translateY(-2px) scale(1.04)}
.gift-site-dock__trigger :deep(svg){width:1.15rem}
.gift-dock-panel-enter-active,.gift-dock-panel-leave-active{transition:opacity .18s ease,transform .18s ease}
.gift-dock-panel-enter-from,.gift-dock-panel-leave-to{opacity:0;transform:translateY(.45rem) scale(.96)}
@media(max-width:640px){.gift-site-dock{right:max(.75rem,env(safe-area-inset-right));bottom:max(.75rem,env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){.gift-site-dock__control,.gift-site-dock__trigger,.gift-dock-panel-enter-active,.gift-dock-panel-leave-active{transition:none}}
</style>

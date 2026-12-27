<script setup lang="ts">
const isOpen = ref(false)
const reduceEffects = useState('studio-reduce-effects', () => false)
const highContrast = useState('studio-high-contrast', () => false)

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') isOpen.value = false
}

watch(highContrast, (enabled) => {
  if (import.meta.client) document.documentElement.dataset.contrast = enabled ? 'high' : 'normal'
}, { immediate: true })

watch(reduceEffects, (enabled) => {
  if (import.meta.client) document.documentElement.dataset.effects = enabled ? 'reduced' : 'full'
}, { immediate: true })

onMounted(() => window.addEventListener('keydown', closeOnEscape))
onUnmounted(() => window.removeEventListener('keydown', closeOnEscape))
</script>

<template>
  <div id="quick-actions" class="quick-dock" :class="{ 'quick-dock--open': isOpen }">
    <TransitionGroup name="quick-action">
      <button
        v-if="isOpen"
        key="contrast"
        class="quick-action"
        type="button"
        :aria-pressed="highContrast"
        :aria-label="highContrast ? 'Désactiver le contraste renforcé' : 'Activer le contraste renforcé'"
        @click="highContrast = !highContrast"
      >
        <UIcon :name="highContrast ? 'i-lucide-sun' : 'i-lucide-circle-half'" />
        <span class="quick-tooltip">Contraste renforcé</span>
      </button>
      <button
        v-if="isOpen"
        key="motion"
        class="quick-action"
        type="button"
        :aria-pressed="reduceEffects"
        :aria-label="reduceEffects ? 'Réactiver les effets' : 'Réduire les effets'"
        @click="reduceEffects = !reduceEffects"
      >
        <UIcon :name="reduceEffects ? 'i-lucide-sparkles' : 'i-lucide-wand-sparkles'" />
        <span class="quick-tooltip">{{ reduceEffects ? 'Réactiver les effets' : 'Réduire les effets' }}</span>
      </button>
    </TransitionGroup>
    <button
      class="quick-trigger"
      type="button"
      :aria-expanded="isOpen"
      aria-controls="quick-actions"
      :aria-label="isOpen ? 'Fermer les options d’affichage' : 'Ouvrir les options d’affichage'"
      @click="isOpen = !isOpen"
    >
      <UIcon :name="isOpen ? 'i-lucide-x' : 'i-lucide-sliders-horizontal'" />
    </button>
  </div>
</template>

<style scoped>
.quick-dock{position:fixed;right:1.15rem;bottom:1.15rem;z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:.55rem;pointer-events:none}
.quick-trigger,.quick-action{position:relative;display:grid;place-items:center;border:1px solid rgba(215,183,120,.35);border-radius:50%;background:rgba(25,29,41,.93);color:var(--gold-bright);box-shadow:0 12px 32px rgba(0,0,0,.35);backdrop-filter:blur(16px);pointer-events:auto;cursor:pointer;transition:transform .2s ease,background .2s ease}
.quick-trigger{width:3.1rem;height:3.1rem;background:linear-gradient(145deg,#e4c78f,#bf975d);color:#211b13;font-size:1.15rem}
.quick-action{width:2.65rem;height:2.65rem;font-size:1rem}
.quick-trigger:hover,.quick-action:hover{transform:translateY(-2px);background-color:#2b3040}
.quick-trigger:hover{background:linear-gradient(145deg,#f2d9a5,#c6a066)}
.quick-tooltip{position:absolute;right:calc(100% + .65rem);padding:.38rem .58rem;border:1px solid var(--line);border-radius:.5rem;background:var(--panel-solid);color:var(--ink);font-size:.64rem;white-space:nowrap;opacity:0;transform:translateX(.25rem);pointer-events:none;transition:.16s ease}
@media(hover:hover) and (pointer:fine){.quick-action:hover .quick-tooltip{opacity:1;transform:translateX(0)}}
.quick-action-enter-active,.quick-action-leave-active{transition:opacity .15s ease,transform .2s cubic-bezier(.2,1.3,.4,1)}
.quick-action-enter-from,.quick-action-leave-to{opacity:0;transform:translateY(.5rem) scale(.7)}
:global(html[data-contrast="high"]){--ink:#fff;--muted:#d0d2d7;--line:rgba(255,255,255,.32)}
@media(max-width:600px){.quick-dock{right:.8rem;bottom:calc(.8rem + env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){.quick-trigger,.quick-action,.quick-tooltip{transition:none}}
</style>

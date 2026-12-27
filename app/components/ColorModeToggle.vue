<script setup lang="ts">
import { useColorMode } from '@vueuse/core'

const mode = useColorMode({
  attribute: 'data-color-mode',
  initialValue: 'dark',
  modes: { dark: 'dark', light: 'light' },
  storageKey: 'studio-color-mode'
})

const mounted = ref(false)
const isLight = computed(() => mode.value === 'light')

onMounted(() => { mounted.value = true })
</script>

<template>
  <button
    v-if="mounted"
    class="color-mode-toggle"
    type="button"
    :aria-label="isLight ? 'Activer le mode sombre' : 'Activer le mode clair'"
    :aria-pressed="isLight"
    @click="mode = isLight ? 'dark' : 'light'"
  >
    <UIcon :name="isLight ? 'i-lucide-moon' : 'i-lucide-sun'" aria-hidden="true" />
    <span>{{ isLight ? 'Clair' : 'Sombre' }}</span>
  </button>
</template>

<style scoped>
.color-mode-toggle{position:fixed;z-index:59;bottom:5.1rem;left:1rem;display:inline-flex;min-height:2.65rem;align-items:center;gap:.45rem;padding:.55rem .8rem;border:1px solid var(--line);border-radius:999px;background:var(--panel-solid);color:var(--ink);box-shadow:0 .7rem 1.8rem rgba(0,0,0,.18);font-size:.66rem;font-weight:650;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.color-mode-toggle:hover{transform:translateY(-2px);border-color:var(--gold)}
.color-mode-toggle :deep(svg){width:.9rem;color:var(--gold)}
@media(max-width:600px){.color-mode-toggle{bottom:calc(5rem + env(safe-area-inset-bottom));left:.8rem;min-height:2.45rem;padding:.45rem .65rem;font-size:.6rem}}
@media(prefers-reduced-motion:reduce){.color-mode-toggle{transition:none}}
</style>

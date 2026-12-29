<script setup lang="ts">
import { useColorMode } from '@vueuse/core'

const props = defineProps<{ embedded?: boolean }>()

const mode = useColorMode({
  attribute: 'data-color-mode',
  initialValue: 'dark',
  modes: { dark: 'dark', light: 'light' },
  storageKey: 'studio-color-mode'
})

const mounted = ref(false)
const isLight = computed(() => mounted.value && mode.value === 'light')

onMounted(() => { mounted.value = true })
</script>

<template>
  <button
    class="color-mode-toggle"
    :class="{ 'color-mode-toggle--embedded': props.embedded }"
    type="button"
    :aria-label="isLight ? 'Activer le mode sombre' : 'Activer le mode clair'"
    :title="isLight ? 'Activer le mode sombre' : 'Activer le mode clair'"
    :aria-pressed="isLight"
    @click="mode = isLight ? 'dark' : 'light'"
  >
    <UIcon :name="isLight ? 'i-lucide-moon' : 'i-lucide-sun'" aria-hidden="true" />
  </button>
</template>

<style scoped>
.color-mode-toggle{position:fixed;z-index:59;bottom:1rem;left:1rem;display:grid;width:2.65rem;height:2.65rem;place-items:center;padding:.55rem;border:1px solid var(--line);border-radius:999px;background:var(--panel-solid);color:var(--ink);box-shadow:0 .7rem 1.8rem rgba(0,0,0,.18);cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.color-mode-toggle:hover{transform:translateY(-2px);border-color:var(--primary-color,#0066ff)}
.color-mode-toggle :deep(svg){width:.9rem;color:var(--primary-color,#0066ff)}
.color-mode-toggle--embedded{position:static;z-index:auto;width:100%;border-radius:.65rem;box-shadow:none}
.color-mode-toggle--embedded:hover{transform:none}
@media(max-width:600px){.color-mode-toggle{bottom:calc(.8rem + env(safe-area-inset-bottom));left:.8rem;width:2.45rem;height:2.45rem;padding:.45rem}}
@media(prefers-reduced-motion:reduce){.color-mode-toggle{transition:none}}
</style>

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
const isLight = computed(() => mode.value === 'light')

onMounted(() => { mounted.value = true })
</script>

<template>
  <button
    v-if="mounted"
    class="color-mode-toggle"
    :class="{ 'color-mode-toggle--embedded': props.embedded }"
    type="button"
    :aria-label="isLight ? 'Activer le mode sombre' : 'Activer le mode clair'"
    :aria-pressed="isLight"
    @click="mode = isLight ? 'dark' : 'light'"
  >
    <UIcon :name="isLight ? 'i-lucide-moon' : 'i-lucide-sun'" aria-hidden="true" />
  </button>
</template>

<style scoped>
.color-mode-toggle{position:fixed;z-index:59;top:.75rem;right:1rem;display:grid;width:2.35rem;height:2.35rem;place-items:center;border:1px solid var(--line);border-radius:.65rem;background:var(--panel-solid);color:var(--ink);box-shadow:0 .7rem 1.8rem rgba(0,0,0,.18);cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.color-mode-toggle--embedded{position:static;z-index:auto;flex:none;box-shadow:none}
.color-mode-toggle:hover{transform:translateY(-2px);border-color:var(--primary-color);background:var(--panel-raised)}
.color-mode-toggle--embedded:hover{transform:none}
.color-mode-toggle :deep(svg){width:1rem}
@media(max-width:600px){.color-mode-toggle{top:.6rem;right:.65rem;width:2.15rem;height:2.15rem}}
@media(prefers-reduced-motion:reduce){.color-mode-toggle{transition:none}}
</style>

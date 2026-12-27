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
    <span>{{ isLight ? 'Passer au mode sombre' : 'Passer au mode clair' }}</span>
  </button>
</template>

<style scoped>
.color-mode-toggle{position:fixed;z-index:59;top:.75rem;right:4.2rem;display:inline-flex;min-height:2.35rem;align-items:center;padding:.45rem .72rem;border:1px solid var(--line);border-radius:.65rem;background:var(--panel-solid);color:var(--ink);box-shadow:0 .7rem 1.8rem rgba(0,0,0,.18);font-size:.62rem;font-weight:650;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.color-mode-toggle:hover{transform:translateY(-2px);border-color:var(--gold);background:var(--panel-raised)}
@media(max-width:600px){.color-mode-toggle{top:.6rem;right:3.9rem;min-height:2.15rem;padding:.38rem .55rem;font-size:.55rem}}
@media(prefers-reduced-motion:reduce){.color-mode-toggle{transition:none}}
</style>

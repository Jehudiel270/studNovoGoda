<script setup lang="ts">
const props = withDefaults(defineProps<{
  delay?: number
}>(), {
  delay: 0
})

const target = ref<HTMLElement | null>(null)
const ready = ref(false)
const visible = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  const element = target.value
  if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    ready.value = true
    visible.value = true
    return
  }

  observer = new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting)) {
      visible.value = true
      observer?.disconnect()
    }
  }, { threshold: 0 })

  observer.observe(element)
  ready.value = true
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="target"
    class="scroll-reveal"
    :class="{ 'scroll-reveal--visible': visible }"
    :data-ready="ready"
    :style="{ '--reveal-delay': `${props.delay}ms` }"
  >
    <slot />
  </div>
</template>

<style scoped>
.scroll-reveal{opacity:1;transform:none}
.scroll-reveal[data-ready="true"]:not(.scroll-reveal--visible){opacity:0;transform:translate3d(0,22px,0)}
.scroll-reveal[data-ready="true"]{transition:opacity .68s cubic-bezier(.22,.61,.36,1),transform .68s cubic-bezier(.22,.61,.36,1);transition-delay:var(--reveal-delay)}
.scroll-reveal--visible{opacity:1;transform:translate3d(0,0,0)}
@media(prefers-reduced-motion:reduce){.scroll-reveal[data-ready="true"]{transition:none}}
</style>

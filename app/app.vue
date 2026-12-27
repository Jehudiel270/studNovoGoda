<script setup lang="ts">
const route = useRoute()
const showFloatingActionDock = computed(() => !route.path.startsWith('/v/'))
</script>

<template>
  <UApp>
    <NuxtPage />
    <ColorModeToggle />
    <FloatingActionDock v-if="showFloatingActionDock" />
  </UApp>
</template>

<script setup lang="ts">
const route = useRoute()
await navigateTo({
  path: '/workspace',
  query: route.query,
  hash: route.hash
}, { replace: true })
</script>

<template>
  <span hidden aria-hidden="true" />
</template>

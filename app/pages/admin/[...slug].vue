<script setup lang="ts">
const route = useRoute()
const slug = Array.isArray(route.params.slug)
  ? route.params.slug.map(part => String(part)).join('/')
  : String(route.params.slug ?? '')
const workspacePath = `/workspace/${slug.split('/').filter(Boolean).map(part => encodeURIComponent(part)).join('/')}`
await navigateTo({
  path: workspacePath,
  query: route.query,
  hash: route.hash
}, { replace: true })
</script>

<template>
  <span hidden aria-hidden="true" />
</template>

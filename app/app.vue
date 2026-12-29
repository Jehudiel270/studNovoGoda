<script setup lang="ts">
const route = useRoute()
const localePath = useLocalePath()
const showAdminNavigation = computed(() =>
  route.path.startsWith('/admin')
  && route.path !== '/admin/login'
  && route.path !== '/admin/register'
  && !route.path.startsWith('/admin/invite/')
)
const showPublicHomeThemeToggle = computed(() => {
  const currentPath = route.path.length > 1 ? route.path.replace(/\/+$/, '') : route.path
  const homePath = localePath('/')
  const localizedHomePath = homePath.length > 1 ? homePath.replace(/\/+$/, '') : homePath
  return currentPath === localizedHomePath
})
const showGiftSiteControls = computed(() => route.path.split('/').includes('v'))
</script>

<template>
  <UApp>
    <NuxtPage />
    <AdminNavigation v-if="showAdminNavigation" />
    <ColorModeToggle v-if="!showAdminNavigation && !showPublicHomeThemeToggle && !showGiftSiteControls" />
  </UApp>
</template>

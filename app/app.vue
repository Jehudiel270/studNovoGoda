<script setup lang="ts">
const route = useRoute()
const showAdminNavigation = computed(() =>
  route.path.startsWith('/admin')
  && route.path !== '/admin/login'
  && route.path !== '/admin/register'
  && !route.path.startsWith('/admin/invite/')
)
</script>

<template>
  <UApp>
    <NuxtPage />
    <AdminNavigation v-if="showAdminNavigation" />
    <ColorModeToggle v-if="!showAdminNavigation" />
  </UApp>
</template>

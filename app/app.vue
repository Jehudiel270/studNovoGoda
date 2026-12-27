<script setup lang="ts">
const route = useRoute()
const showFloatingActionDock = computed(() => !route.path.startsWith('/v/'))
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
    <ColorModeToggle />
    <FloatingActionDock v-if="showFloatingActionDock" />
  </UApp>
</template>

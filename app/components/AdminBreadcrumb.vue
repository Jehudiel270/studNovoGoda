<script setup lang="ts">
type BreadcrumbItem = { label: string, to?: string }

const route = useRoute()
const dashboard: BreadcrumbItem = { label: 'Tableau de bord', to: '/admin' }
const pageLabels: Record<string, string> = {
  '/admin/replies': 'Réponses',
  '/admin/letters': 'Dictionnaire A–Z',
  '/admin/media': 'Médiathèque',
  '/admin/new-year': 'Nouvel An',
  '/admin/security': 'Sécurité du compte',
  '/admin/invitations': 'Invitations',
  '/admin/privacy-requests': 'Confidentialité'
}

const items = computed<BreadcrumbItem[]>(() => {
  const path = route.path.replace(/\/+$/, '') || '/'

  if (path === '/admin') return [{ label: dashboard.label }]
  if (path === '/admin/sites') return [dashboard, { label: 'Sites' }]
  if (path === '/admin/sites/new') return [dashboard, { label: 'Sites', to: '/admin/sites' }, { label: 'Créer un site' }]
  if (/^\/admin\/sites\/[^/]+\/edit$/.test(path)) {
    return [dashboard, { label: 'Sites', to: '/admin/sites' }, { label: 'Modifier le site' }]
  }

  return [dashboard, { label: pageLabels[path] ?? 'Espace d’administration' }]
})
</script>

<template>
  <nav class="admin-breadcrumb" aria-label="Fil d’Ariane">
    <ol>
      <li v-for="(item, index) in items" :key="item.label">
        <NuxtLink v-if="item.to && index < items.length - 1" :to="item.to">{{ item.label }}</NuxtLink>
        <span v-else aria-current="page">{{ item.label }}</span>
        <UIcon v-if="index < items.length - 1" name="i-lucide-chevron-right" aria-hidden="true" />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.admin-breadcrumb{box-sizing:border-box;width:100%;margin:0 auto;padding:.65rem clamp(1rem,3vw,2.7rem) 0;color:var(--muted);font-size:.65rem}
.admin-breadcrumb ol{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:0;padding:0;list-style:none}
.admin-breadcrumb li{display:flex;align-items:center;gap:.45rem}
.admin-breadcrumb a{color:var(--muted);text-decoration:none}
.admin-breadcrumb a:hover{color:var(--primary-color);text-decoration:underline}
.admin-breadcrumb li>span{color:var(--ink);font-weight:650}
.admin-breadcrumb :deep(svg){width:.8rem;height:.8rem;color:var(--muted)}
</style>

<script setup lang="ts">
import { canCreateGiftSite } from '#shared/site-creation'

const route = useRoute()
const session = useUserSession()
const mobileOpen = ref(false)
const logoutError = ref('')
const isSuperAdmin = computed(() => session.user.value?.role === 'super_admin')
const isAdminAccount = computed(() => isSuperAdmin.value || session.user.value?.role === 'admin')
const roleLabel = computed(() => isSuperAdmin.value
  ? 'Super administrateur'
  : session.user.value?.role === 'admin' ? 'Administrateur' : 'Créateur')
const adminScopes = computed(() => Array.isArray(session.user.value?.adminScopes) ? session.user.value.adminScopes as string[] : [])
const hasScope = (scope: string) => isSuperAdmin.value || adminScopes.value.includes(scope)
const canManageSites = computed(() => canCreateGiftSite(session.user.value?.role, hasScope('sites')))
const isActive = (path: string) => path === '/workspace'
  ? route.path === '/workspace'
  : route.path === path || route.path.startsWith(`${path}/`)

async function signOut() {
  logoutError.value = ''
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await session.clear()
    await navigateTo('/workspace/login')
  } catch (error) {
    console.error('Impossible de fermer la session administrateur.', error)
    logoutError.value = 'La déconnexion a échoué. Réessayez.'
  }
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') mobileOpen.value = false
}

watch(() => route.path, () => {
  mobileOpen.value = false
})

onMounted(() => {
  document.body.dataset.adminRoute = 'true'
  window.addEventListener('keydown', closeOnEscape)
})

onUnmounted(() => {
  delete document.body.dataset.adminRoute
  window.removeEventListener('keydown', closeOnEscape)
})
</script>

<template>
  <aside class="admin-navigation" :class="{ 'is-open': mobileOpen }" :aria-label="isAdminAccount ? 'Navigation de l’administration' : 'Navigation de l’espace de création'">
    <div class="admin-navigation__header">
      <NuxtLink to="/workspace" class="admin-navigation__brand" aria-label="STUDNOVOGODA, tableau de bord">
        <img src="/studnovogoda-logo.png" alt="" width="160" height="107">
        <span class="admin-navigation__brand-copy">
          <strong>STUDNOVOGODA</strong>
          <small>ESPACE DE CRÉATION</small>
        </span>
      </NuxtLink>
      <div class="admin-navigation__header-actions">
        <ColorModeToggle embedded />
        <button
          class="admin-navigation__mobile-button"
          type="button"
          :aria-expanded="mobileOpen"
          aria-controls="admin-navigation-menu"
          :aria-label="mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
          @click="mobileOpen = !mobileOpen"
        >
          <UIcon :name="mobileOpen ? 'i-lucide-x' : 'i-lucide-menu'" />
        </button>
      </div>
    </div>

    <nav id="admin-navigation-menu" class="admin-navigation__nav">
      <NuxtLink to="/workspace" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace') }">
        <UIcon name="i-lucide-layout-dashboard" /><span>Vue d’ensemble</span>
      </NuxtLink>
      <NuxtLink v-if="canManageSites" to="/workspace#sites" class="admin-navigation__item" :class="{ 'is-active': route.path === '/workspace' && route.hash === '#sites' }">
        <UIcon name="i-lucide-panels-top-left" /><span>Mes sites</span>
      </NuxtLink>
      <NuxtLink v-if="hasScope('replies') || session.user.value?.role === 'creator'" to="/workspace/replies" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace/replies') }">
        <UIcon name="i-lucide-message-circle-heart" /><span>Réponses</span>
      </NuxtLink>
      <NuxtLink v-if="hasScope('letters')" to="/workspace/letters" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace/letters') }">
        <UIcon name="i-lucide-type" /><span>Dictionnaire A–Z</span>
      </NuxtLink>
      <NuxtLink v-if="hasScope('media')" to="/workspace/media" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace/media') }">
        <UIcon name="i-lucide-images" /><span>Médiathèque</span>
      </NuxtLink>
      <NuxtLink v-if="hasScope('new-year')" to="/workspace/new-year" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace/new-year') }">
        <UIcon name="i-lucide-sparkles" /><span>Nouvel An</span>
      </NuxtLink>
      <NuxtLink v-if="hasScope('security')" to="/workspace/security" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace/security') }">
        <UIcon name="i-lucide-shield-check" /><span>Sécurité</span>
      </NuxtLink>
      <NuxtLink v-if="hasScope('accounts') || hasScope('sites') || session.user.value?.role === 'creator'" to="/workspace/invitations" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace/invitations') }">
        <UIcon name="i-lucide-user-round-plus" /><span>{{ hasScope('accounts') ? 'Comptes & permissions' : 'Collaborations' }}</span>
      </NuxtLink>
      <NuxtLink v-if="isSuperAdmin" to="/workspace/privacy-requests" class="admin-navigation__item" :class="{ 'is-active': isActive('/workspace/privacy-requests') }">
        <UIcon name="i-lucide-shield" /><span>Confidentialité</span>
      </NuxtLink>
      <p v-if="logoutError" class="admin-navigation__logout-error" role="alert">{{ logoutError }}</p>
      <button class="admin-navigation__item admin-navigation__logout" type="button" @click="signOut">
        <UIcon name="i-lucide-log-out" /><span>Se déconnecter</span>
      </button>
    </nav>

    <div class="admin-navigation__profile">
      <span>{{ session.user.value?.displayName?.slice(0, 1)?.toUpperCase() ?? 'A' }}</span>
      <div><strong>{{ session.user.value?.displayName ?? 'Compte' }}</strong><small>{{ roleLabel }}</small></div>
    </div>
  </aside>
  <button v-if="mobileOpen" class="admin-navigation__backdrop" type="button" aria-label="Fermer le menu" @click="mobileOpen = false" />
</template>

<style scoped>
.admin-navigation{position:fixed;inset:0 auto 0 0;z-index:70;display:flex;width:15.5rem;flex-direction:column;padding:1.15rem .9rem;border-right:1px solid var(--line);background:linear-gradient(180deg,var(--panel-solid),var(--page));box-shadow:18px 0 55px rgba(0,0,0,.12)}
.admin-navigation__header{display:flex;min-width:0;align-items:center;justify-content:space-between;gap:.5rem}
.admin-navigation__header-actions{display:flex;flex:0 0 auto;align-items:center;gap:.45rem}
.admin-navigation__brand{display:flex;min-width:0;flex:1 1 auto;align-items:center;gap:.4rem;padding:.15rem 0 .4rem;color:var(--ink);text-decoration:none}.admin-navigation__brand img{display:block;width:2.55rem;height:1.7rem;flex:0 0 auto;object-fit:contain}.admin-navigation__brand-copy{display:grid;min-width:0;gap:.28rem}.admin-navigation__brand strong{overflow:hidden;font-size:.69rem;line-height:1;letter-spacing:-.025em;text-overflow:ellipsis;white-space:nowrap}.admin-navigation__brand small{overflow:hidden;color:var(--muted);font-size:.42rem;letter-spacing:.11em;text-overflow:ellipsis;white-space:nowrap}
.admin-navigation__mobile-button,.admin-navigation__backdrop{display:none}
.admin-navigation__nav{display:grid;gap:.28rem;margin-top:.65rem}.admin-navigation__item{display:flex;min-height:2.72rem;align-items:center;gap:.62rem;padding:.55rem .65rem;border:1px solid transparent;border-radius:.68rem;color:var(--muted);font-size:.69rem;font-weight:650;text-decoration:none;transition:.18s ease}.admin-navigation__item :deep(svg){width:1rem;flex:none}.admin-navigation__item:hover,.admin-navigation__item.is-active{border-color:rgba(0,102,255,.32);background:rgba(0,102,255,.11);color:var(--ink)}.admin-navigation__item.is-active{box-shadow:inset 3px 0 0 #0066ff}
.admin-navigation__logout{width:100%;background:transparent;font:inherit;text-align:left;cursor:pointer}.admin-navigation__logout-error{margin:.35rem .55rem 0;color:var(--danger);font-size:.58rem}
.admin-navigation__profile{display:flex;align-items:center;gap:.65rem;margin-top:auto;padding:.75rem .55rem;border-top:1px solid var(--line)}.admin-navigation__profile>span{display:grid;width:2.15rem;height:2.15rem;place-items:center;border:1px solid rgba(0,102,255,.32);border-radius:.68rem;background:rgba(0,102,255,.12);color:var(--primary-color);font-weight:750}.admin-navigation__profile div{display:grid;gap:.15rem}.admin-navigation__profile strong{font-size:.64rem}.admin-navigation__profile small{color:var(--muted);font-size:.54rem}
:global(body[data-admin-route] main){margin-left:15.5rem!important;width:calc(100% - 15.5rem)!important}:global(body[data-admin-route] .admin-shell){grid-template-columns:1fr!important}:global(body[data-admin-route] .admin-shell>.sidebar){display:none!important}:global(body[data-admin-route] .admin-shell>.workspace){grid-column:1!important}
@media(max-width:850px){.admin-navigation{inset:0 0 auto 0;width:auto;height:4.25rem;flex-direction:row;align-items:center;padding:.55rem .75rem;border-right:0;border-bottom:1px solid var(--line);box-shadow:0 12px 30px rgba(0,0,0,.12)}.admin-navigation__header{width:100%}.admin-navigation__brand{padding:0}.admin-navigation__brand img{width:3.3rem;height:2.2rem}.admin-navigation__brand-copy{display:none}.admin-navigation__header-actions :deep(.color-mode-toggle--embedded){width:2.35rem;height:2.35rem;flex:none;padding:.55rem}.admin-navigation__mobile-button{display:grid;width:2.35rem;height:2.35rem;place-items:center;border:1px solid var(--line);border-radius:.65rem;background:var(--panel-solid);color:var(--ink);cursor:pointer}.admin-navigation__mobile-button :deep(svg){width:1.05rem}.admin-navigation__nav{position:absolute;top:4.25rem;right:.65rem;left:.65rem;display:grid;max-height:calc(100vh - 5rem);overflow-y:auto;margin:0;padding:.65rem;border:1px solid var(--line);border-radius:.85rem;background:var(--panel-solid);box-shadow:0 18px 55px rgba(0,0,0,.2);opacity:0;visibility:hidden;transform:translateY(-.6rem);transition:.18s ease}.admin-navigation.is-open .admin-navigation__nav{opacity:1;visibility:visible;transform:translateY(0)}.admin-navigation__item{min-height:2.65rem;padding:.55rem .65rem}.admin-navigation__item span{display:inline}.admin-navigation__profile{display:none}.admin-navigation__backdrop{position:fixed;inset:4.25rem 0 0;z-index:69;display:block;border:0;background:rgba(2,8,20,.3);backdrop-filter:blur(2px)}:global(body[data-admin-route] main){margin-top:4.25rem!important;margin-left:0!important;width:100%!important}}
</style>

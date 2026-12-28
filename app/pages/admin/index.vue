<script setup lang="ts">
import { TYPOGRAPHY_CHOICES } from '#shared/typography'
import { SITE_RETENTION_REMINDER_DAYS } from '#shared/site-retention'
import { apiStatusMessage } from '~/utils/api-status-message'

definePageMeta({ middleware: 'admin-auth' })

type DashboardSite = {
  id: string
  code: string
  recipientName: string
  displayName: string
  relationship: string
  language: string
  theme: string
  status: 'draft' | 'published' | 'suspended'
  updatedAt: string
  visitCount: number
  retentionExpiresAt: string | null
  retentionDaysRemaining: number | null
  canExtendRetention: boolean
}

const { locale } = useI18n()
const session = useUserSession()
const search = ref('')
const filter = ref('all')
const sort = ref<'updated-desc' | 'updated-asc' | 'name-asc'>('updated-desc')
const page = ref(1)
const pageSize = 8
const { preset: dashboardTypography, error: typographyError } = useDashboardTypography()
const sites = ref<DashboardSite[]>([])
const loading = ref(true)
const loadError = ref('')
const logoutError = ref('')
const siteActionError = ref('')
const siteActionErrorId = ref('')
const siteActionId = ref('')
const duplicateSiteId = ref('')
const retentionActionId = ref('')
const retentionNotice = ref('')
const runtimeConfig = useRuntimeConfig()
const linkEditingId = ref('')
const linkDraft = ref('')
const linkActionId = ref('')
const linkNoticeId = ref('')
const linkNotice = ref('')
const creatorRegistrationOpen = ref(false)
const creatorAccessLoading = ref(false)
const creatorAccessSaving = ref(false)
const creatorAccessError = ref('')

useSeoMeta({
  title: 'Studio de Vœux — Tableau de bord',
  description: 'Gérez vos sites-cadeaux personnalisés pour la nouvelle année.'
})

const filteredSites = computed(() => {
  const result = sites.value.filter((site) =>
    `${site.recipientName} ${site.displayName}`.toLocaleLowerCase(locale.value).includes(search.value.toLocaleLowerCase(locale.value))
    && (filter.value === 'all' || site.status === filter.value)
  )
  return result.sort((left, right) => sort.value === 'name-asc'
    ? left.displayName.localeCompare(right.displayName, locale.value)
    : sort.value === 'updated-asc'
      ? new Date(left.updatedAt).getTime() - new Date(right.updatedAt).getTime()
      : new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredSites.value.length / pageSize)))
const visibleSites = computed(() => filteredSites.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const firstVisibleSite = computed(() => filteredSites.value.length ? (page.value - 1) * pageSize + 1 : 0)
const lastVisibleSite = computed(() => Math.min(page.value * pageSize, filteredSites.value.length))
const publishedSites = computed(() => sites.value.filter(site => site.status === 'published'))
const draftSites = computed(() => sites.value.filter(site => site.status === 'draft'))
const totalVisits = computed(() => sites.value.reduce((total, site) => total + site.visitCount, 0))
const displayName = computed(() => session.user.value?.displayName || 'Administrateur')
const isSuperAdmin = computed(() => session.user.value?.role === 'super_admin')
const adminScopes = computed(() => Array.isArray(session.user.value?.adminScopes) ? session.user.value.adminScopes as string[] : [])
const hasAdminScope = (scope: string) => isSuperAdmin.value || adminScopes.value.includes(scope)
const canCreateOwnSites = computed(() => isSuperAdmin.value || session.user.value?.canCreateSites !== false)
const initials = computed(() => displayName.value.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join(''))
const dateLabel = computed(() => new Intl.DateTimeFormat(locale.value, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
}).format(new Date()).toLocaleUpperCase(locale.value))

watch([search, filter, sort], () => { page.value = 1 })
watch(pageCount, (count) => {
  if (page.value > count) page.value = count
})

function statusLabel(status: DashboardSite['status']) {
  return status === 'published' ? 'Publiée' : status === 'suspended' ? 'Suspendue' : 'Brouillon'
}

function relationshipLabel(value: string) {
  const labels: Record<string, string> = {
    family: 'Famille',
    friend: 'Ami·e',
    couple: 'En couple',
    colleague: 'Collègue',
    other: 'Autre'
  }
  return labels[value] ?? value
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function siteUrl(site: DashboardSite) {
  try {
    return new URL(`/v/${encodeURIComponent(site.code)}`, runtimeConfig.public.siteUrl).toString()
  } catch {
    return ''
  }
}

function beginLinkEdit(site: DashboardSite) {
  linkEditingId.value = linkEditingId.value === site.id ? '' : site.id
  linkDraft.value = site.code
  siteActionError.value = ''
  siteActionErrorId.value = ''
}

async function saveSiteLink(site: DashboardSite) {
  const code = linkDraft.value.trim()
  if (!/^[a-z0-9][a-z0-9-]{5,31}$/.test(code)) {
    siteActionError.value = 'Le lien doit contenir 6 à 32 caractères, uniquement des minuscules, chiffres et tirets.'
    siteActionErrorId.value = site.id
    return
  }

  linkActionId.value = site.id
  siteActionError.value = ''
  siteActionErrorId.value = ''
  try {
    await $fetch(`/api/admin/sites/${site.id}`, {
      method: 'PATCH',
      body: { action: 'set-link', code }
    })
    linkEditingId.value = ''
    linkNoticeId.value = site.id
    linkNotice.value = 'Lien personnalisé enregistré.'
    await loadSites()
  } catch (error) {
    console.error('Impossible de modifier le lien du site.', error)
    siteActionError.value = apiStatusMessage(error) || 'Le lien n’a pas pu être modifié.'
    siteActionErrorId.value = site.id
  } finally {
    linkActionId.value = ''
  }
}

async function copySiteLink(site: DashboardSite) {
  const url = siteUrl(site)
  if (!url) {
    siteActionError.value = 'L’URL du site n’est pas configurée.'
    siteActionErrorId.value = site.id
    return
  }
  try {
    await navigator.clipboard.writeText(url)
    linkNoticeId.value = site.id
    linkNotice.value = 'Lien copié.'
  } catch (error) {
    console.error('Impossible de copier le lien du site.', error)
    siteActionError.value = 'Le lien n’a pas pu être copié. Copiez-le depuis le lien ouvert.'
    siteActionErrorId.value = site.id
  }
}

function retentionLabel(site: DashboardSite) {
  if (site.retentionExpiresAt === null) return 'Conservation à vie'
  if (site.retentionDaysRemaining === null || site.retentionDaysRemaining <= 0) return 'Échéance dépassée · suppression planifiée'
  if (site.retentionDaysRemaining === 1) return 'Expire dans 1 jour'
  return `Expire dans ${site.retentionDaysRemaining} jours`
}

async function loadSites() {
  loading.value = true
  loadError.value = ''
  try {
    sites.value = await $fetch<DashboardSite[]>('/api/admin/sites')
  } catch (error) {
    console.error('Impossible de charger les sites du dashboard.', error)
    loadError.value = 'Les sites n’ont pas pu être chargés. Réessayez dans un instant.'
  } finally {
    loading.value = false
  }
}

async function extendRetention(site: DashboardSite) {
  retentionNotice.value = ''
  siteActionError.value = ''
  retentionActionId.value = site.id
  try {
    const updated = await $fetch<{ retentionExpiresAt: string }>(`/api/admin/sites/${site.id}/retention`, { method: 'POST' })
    await loadSites()
    retentionNotice.value = `Conservation prolongée jusqu’au ${formatDate(updated.retentionExpiresAt)}.`
  } catch (error) {
    console.error('Impossible de prolonger la conservation du site.', error)
    siteActionError.value = apiStatusMessage(error) || 'La conservation n’a pas pu être prolongée. Réessayez.'
  } finally {
    retentionActionId.value = ''
  }
}

async function loadCreatorAccess() {
  creatorAccessLoading.value = true
  creatorAccessError.value = ''
  try {
    const settings = await $fetch<{ registrationOpen: boolean }>('/api/admin/creator-access')
    creatorRegistrationOpen.value = settings.registrationOpen
  } catch (error) {
    console.error('Impossible de charger le réglage des inscriptions créateur.', error)
    creatorAccessError.value = 'Le réglage d’accès au studio n’a pas pu être chargé.'
  } finally {
    creatorAccessLoading.value = false
  }
}

async function toggleCreatorRegistration() {
  creatorAccessSaving.value = true
  creatorAccessError.value = ''
  try {
    const settings = await $fetch<{ registrationOpen: boolean }>('/api/admin/creator-access', {
      method: 'PATCH',
      body: { registrationOpen: !creatorRegistrationOpen.value }
    })
    creatorRegistrationOpen.value = settings.registrationOpen
  } catch (error) {
    console.error('Impossible de modifier l’ouverture des inscriptions créateur.', error)
    creatorAccessError.value = apiStatusMessage(error) || 'Le réglage des inscriptions n’a pas pu être modifié.'
  } finally {
    creatorAccessSaving.value = false
  }
}

async function signOut() {
  logoutError.value = ''
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await session.clear()
    await navigateTo('/admin/login')
  } catch (error) {
    console.error('Impossible de fermer la session administrateur.', error)
    logoutError.value = 'La déconnexion a échoué. Réessayez.'
  }
}

async function performSiteAction(site: DashboardSite, action: 'publish' | 'suspend' | 'rotate-link') {
  const confirmation = action === 'suspend'
    ? 'Suspendre ce site ? Son lien ne sera plus accessible.'
    : action === 'rotate-link'
      ? 'Renouveler ce lien ? L’ancien lien cessera immédiatement de fonctionner.'
      : ''
  if (confirmation && !window.confirm(confirmation)) return

  siteActionError.value = ''
  siteActionErrorId.value = ''
  siteActionId.value = site.id
  try {
    await $fetch(`/api/admin/sites/${site.id}`, { method: 'PATCH', body: { action } })
    await loadSites()
  } catch (error) {
    console.error(`Impossible d’appliquer l’action « ${action} » au site.`, error)
    siteActionError.value = apiStatusMessage(error)
      || 'Cette action n’a pas pu être appliquée. Réessayez ou vérifiez les réglages du site.'
    siteActionErrorId.value = site.id
  } finally {
    siteActionId.value = ''
  }
}

async function duplicateSite(site: DashboardSite) {
  duplicateSiteId.value = site.id
  siteActionError.value = ''
  siteActionErrorId.value = ''
  try {
    const copy = await $fetch<{ id: string }>(`/api/admin/sites/${site.id}/duplicate`, { method: 'POST' })
    await navigateTo(`/admin/sites/${copy.id}/edit`)
  } catch (error) {
    console.error('Impossible de dupliquer le site.', error)
    siteActionError.value = 'La copie du site n’a pas pu être créée. Réessayez.'
    siteActionErrorId.value = site.id
  } finally {
    duplicateSiteId.value = ''
  }
}

onMounted(() => {
  void loadSites()
  if (isSuperAdmin.value) void loadCreatorAccess()
})
</script>

<template>
  <main class="admin-shell">
    <aside class="sidebar">
      <NuxtLink to="/admin" class="brand-lockup" aria-label="Studio de Vœux, accueil">
        <span class="brand-mark"><UIcon name="i-lucide-sparkles" /></span>
        <span><strong>studio</strong><small>DE VŒUX · 2027</small></span>
      </NuxtLink>

      <p class="nav-caption">ESPACE DE TRAVAIL</p>
      <nav class="side-nav" aria-label="Navigation principale">
        <NuxtLink to="/admin" class="nav-item nav-item--active"><UIcon name="i-lucide-layout-dashboard" />Vue d’ensemble</NuxtLink>
        <NuxtLink v-if="hasAdminScope('sites')" to="/admin/sites" class="nav-item"><UIcon name="i-lucide-panels-top-left" />Mes sites<span class="nav-count">{{ sites.length }}</span></NuxtLink>
        <NuxtLink v-if="hasAdminScope('replies')" to="/admin/replies" class="nav-item"><UIcon name="i-lucide-message-circle-heart" />Réponses</NuxtLink>
        <NuxtLink v-if="hasAdminScope('letters')" to="/admin/letters" class="nav-item"><UIcon name="i-lucide-type" />Dictionnaire A–Z</NuxtLink>
        <NuxtLink v-if="hasAdminScope('media')" to="/admin/media" class="nav-item"><UIcon name="i-lucide-images" />Médiathèque</NuxtLink>
        <NuxtLink v-if="hasAdminScope('new-year')" to="/admin/new-year" class="nav-item"><UIcon name="i-lucide-sparkles" />Expérience nouvel an</NuxtLink>
        <NuxtLink v-if="hasAdminScope('security')" to="/admin/security" class="nav-item"><UIcon name="i-lucide-shield-check" />Sécurité du compte</NuxtLink>
        <NuxtLink v-if="hasAdminScope('accounts')" to="/admin/invitations" class="nav-item"><UIcon name="i-lucide-user-round-plus" />Comptes & permissions</NuxtLink>
        <NuxtLink v-if="isSuperAdmin" to="/admin/privacy-requests" class="nav-item"><UIcon name="i-lucide-shield" />Confidentialité</NuxtLink>
      </nav>

      <div class="sidebar-bottom">
        <div class="season-card">
          <div class="season-stars" aria-hidden="true">✦ · ✧</div>
          <p>Votre espace de création</p>
          <strong>{{ sites.length }} site{{ sites.length > 1 ? 's' : '' }}</strong>
          <span>Vos contenus sont privés.</span>
        </div>
        <button class="profile-button" type="button" aria-label="Se déconnecter" @click="signOut">
          <span class="profile-avatar">{{ initials }}</span>
          <span class="profile-copy"><strong>{{ displayName }}</strong><small>{{ session.user.value?.role === 'super_admin' ? 'Super administrateur' : session.user.value?.role === 'admin' ? 'Administrateur' : 'Créateur' }}</small></span>
          <UIcon name="i-lucide-log-out" />
        </button>
      </div>
    </aside>

    <section class="workspace">
      <header class="topbar">
        <div class="crumb"><span>Espace de travail</span><UIcon name="i-lucide-chevron-right" /><strong>Vue d’ensemble</strong></div>
        <div class="top-actions">
          <label class="typography-control">
            <UIcon name="i-lucide-type" aria-hidden="true" />
            <select v-model="dashboardTypography" aria-label="Typographie du dashboard">
              <option v-for="choice in TYPOGRAPHY_CHOICES" :key="choice.value" :value="choice.value">{{ choice.label }}</option>
            </select>
          </label>
          <button class="quiet-button refresh-button" type="button" :disabled="loading" @click="loadSites">
            <UIcon name="i-lucide-refresh-cw" :class="{ 'is-spinning': loading }" />
            <span>Actualiser</span>
          </button>
          <button class="icon-action" type="button" aria-label="Se déconnecter" @click="signOut"><UIcon name="i-lucide-log-out" /></button>
        </div>
      </header>
      <p v-if="typographyError" class="typography-error" role="status">{{ typographyError }}</p>
      <p v-if="logoutError" class="logout-error" role="alert">{{ logoutError }}</p>
      <p v-if="retentionNotice" class="site-retention-notice" role="status">{{ retentionNotice }}</p>

      <div class="page-content">
        <section class="welcome-row fade-up">
          <div>
            <p class="eyebrow">{{ dateLabel }}</p>
            <h1 class="serif">Bonjour, {{ displayName }} <span>✦</span></h1>
            <p class="welcome-subtitle">Retrouvez vos sites, leurs liens, leurs états et leurs visites.</p>
          </div>
          <img class="welcome-art" src="/illustrations/2d/envelope.png" alt="" width="256" height="256" aria-hidden="true">
          <NuxtLink v-if="canCreateOwnSites && hasAdminScope('sites')" class="primary-button" to="/admin/sites/new"><UIcon name="i-lucide-plus" />Créer un site</NuxtLink>
        </section>

        <section v-if="isSuperAdmin" class="creator-access-card surface" aria-labelledby="creator-access-title">
          <span class="creator-access-icon"><UIcon name="i-lucide-users-round" /></span>
          <div class="creator-access-copy">
            <h2 id="creator-access-title">Inscriptions au studio</h2>
            <p v-if="creatorRegistrationOpen">Les inscriptions sont ouvertes : toute personne peut créer un compte créateur et ses propres sites. Les sites cadeaux restent privés selon leurs réglages.</p>
            <p v-else>Les nouveaux comptes restent sur invitation. Vous pouvez ouvrir les inscriptions pour permettre à une personne de créer son propre espace, sans publier les sites cadeaux existants.</p>
            <p v-if="creatorAccessError" class="creator-access-error" role="alert">{{ creatorAccessError }}</p>
          </div>
          <button
            type="button"
            class="creator-access-toggle"
            :class="{ 'creator-access-toggle--open': creatorRegistrationOpen }"
            :aria-pressed="creatorRegistrationOpen"
            :disabled="creatorAccessLoading || creatorAccessSaving"
            @click="toggleCreatorRegistration"
          >
            <UIcon :name="creatorAccessLoading || creatorAccessSaving ? 'i-lucide-loader-circle' : creatorRegistrationOpen ? 'i-lucide-lock-open' : 'i-lucide-lock-keyhole'" :class="{ 'is-spinning': creatorAccessLoading || creatorAccessSaving }" />
            {{ creatorAccessLoading ? 'Chargement…' : creatorAccessSaving ? 'Mise à jour…' : creatorRegistrationOpen ? 'Fermer les inscriptions' : 'Ouvrir les inscriptions' }}
          </button>
        </section>

        <ScrollReveal class="dashboard-reveal">
        <section class="stats-grid" aria-label="Statistiques des sites">
          <article class="stat-card">
            <span class="stat-icon stat-icon--gold"><UIcon name="i-lucide-mail" /></span>
            <div class="stat-meta"><span>Sites accessibles</span><strong>{{ sites.length }}</strong></div>
            <small>{{ draftSites.length }} brouillon{{ draftSites.length > 1 ? 's' : '' }}</small>
          </article>
          <article class="stat-card">
            <span class="stat-icon stat-icon--green"><UIcon name="i-lucide-send" /></span>
            <div class="stat-meta"><span>Sites publiés</span><strong>{{ publishedSites.length }}</strong></div>
            <small>Liens actuellement actifs</small>
          </article>
          <article class="stat-card">
            <span class="stat-icon stat-icon--rose"><UIcon name="i-lucide-eye" /></span>
            <div class="stat-meta"><span>Visites enregistrées</span><strong>{{ totalVisits }}</strong></div>
            <small>Comptabilisées sur vos sites</small>
          </article>
          <article class="stat-card stat-card--countdown">
            <span class="stat-icon stat-icon--violet"><UIcon name="i-lucide-hourglass" /></span>
            <div class="stat-meta"><span>Sites suspendus</span><strong>{{ sites.filter(site => site.status === 'suspended').length }}</strong></div>
            <small>Liens temporairement désactivés</small>
          </article>
        </section>
        </ScrollReveal>

        <section class="dashboard-grid">
          <ScrollReveal class="dashboard-reveal">
          <div id="sites" class="cards-panel surface">
            <header class="panel-heading">
              <div><h2>Vos sites</h2><p>Recherchez, filtrez et gérez vos expériences.</p></div>
            </header>
            <div class="card-tools">
              <label class="search-control"><UIcon name="i-lucide-search" /><input v-model="search" type="search" placeholder="Rechercher une personne…" aria-label="Rechercher un site"></label>
              <select v-model="filter" class="filter-control" aria-label="Filtrer par statut">
                <option value="all">Tous les statuts</option>
                <option value="draft">Brouillon</option>
                <option value="published">Publiée</option>
                <option value="suspended">Suspendue</option>
              </select>
              <select v-model="sort" class="filter-control sort-control" aria-label="Trier les sites">
                <option value="updated-desc">Plus récents</option>
                <option value="updated-asc">Plus anciens</option>
                <option value="name-asc">Nom A à Z</option>
              </select>
            </div>
            <div class="cards-list">
              <p v-if="loading" class="empty-search" role="status">Chargement de vos sites…</p>
              <div v-else-if="loadError" class="empty-state" role="alert">
                <UIcon name="i-lucide-cloud-alert" />
                <p>{{ loadError }}</p>
                <button class="quiet-button" type="button" @click="loadSites">Réessayer</button>
              </div>
              <div v-else-if="sites.length === 0" class="empty-state">
                <UIcon name="i-lucide-sparkles" />
                <h3>Votre studio commence ici</h3>
                <p>{{ canCreateOwnSites ? 'Aucun site n’est encore associé à votre compte.' : 'Aucun site ne vous a encore été partagé. Demandez à un super-administrateur de vous inviter comme collaborateur.' }}</p>
              </div>
              <template v-else>
                <article v-for="site in visibleSites" :key="site.id" class="person-card">
                  <span class="person-avatar" :class="{ 'person-avatar--green': site.status === 'published', 'person-avatar--rose': site.status === 'suspended' }">{{ site.recipientName.slice(0, 1).toUpperCase() }}<i /></span>
                  <div class="person-details">
                    <strong>{{ site.displayName }}</strong>
                    <small>{{ site.recipientName }} · {{ relationshipLabel(site.relationship) }}</small>
                    <div class="retention-meta" :class="{ 'retention-meta--warning': site.retentionDaysRemaining !== null && site.retentionDaysRemaining <= SITE_RETENTION_REMINDER_DAYS && site.retentionDaysRemaining > 0, 'retention-meta--expired': site.retentionDaysRemaining !== null && site.retentionDaysRemaining <= 0 }">
                      <small>{{ retentionLabel(site) }}</small>
                      <button v-if="site.canExtendRetention && site.retentionDaysRemaining !== null && site.retentionDaysRemaining > 0" type="button" :disabled="retentionActionId === site.id" @click="extendRetention(site)">
                        {{ retentionActionId === site.id ? 'Prolongation…' : '+30 jours' }}
                      </button>
                    </div>
                  </div>
                  <div class="person-style"><span>{{ site.theme }}</span><small>Modifié le {{ formatDate(site.updatedAt) }}</small></div>
                  <span class="status-chip" :class="`status-chip--${site.status}`"><i />{{ statusLabel(site.status) }}</span>
                  <span class="open-count"><UIcon name="i-lucide-eye" />{{ site.visitCount }}</span>
                  <div class="row-actions">
                    <a v-if="site.status !== 'draft'" :href="siteUrl(site)" target="_blank" rel="noopener noreferrer" class="row-menu" :aria-label="`Voir le site de ${site.displayName}`" title="Voir le site"><UIcon name="i-lucide-external-link" /></a>
                    <button type="button" class="row-menu" :aria-label="`Copier le lien du site de ${site.displayName}`" title="Copier le lien" @click="copySiteLink(site)"><UIcon name="i-lucide-copy" /></button>
                    <button type="button" class="row-menu" :aria-label="`Modifier le lien du site de ${site.displayName}`" title="Modifier le lien" @click="beginLinkEdit(site)"><UIcon name="i-lucide-link-2" /></button>
                    <NuxtLink :to="`/admin/sites/${site.id}/edit`" class="row-menu" :aria-label="`Modifier le site de ${site.displayName}`" :title="`Modifier ${site.displayName}`"><UIcon name="i-lucide-pencil-line" /></NuxtLink>
                    <button type="button" class="row-menu" :disabled="duplicateSiteId === site.id" :aria-label="`Dupliquer le site de ${site.displayName}`" title="Dupliquer" @click="duplicateSite(site)"><UIcon :name="duplicateSiteId === site.id ? 'i-lucide-loader-circle' : 'i-lucide-copy-plus'" :class="{ 'is-spinning': duplicateSiteId === site.id }" /></button>
                    <button v-if="site.status === 'draft' || site.status === 'suspended'" type="button" class="row-menu row-menu--primary" :disabled="siteActionId === site.id" :aria-label="site.status === 'draft' ? `Publier le site de ${site.displayName}` : `Réactiver le site de ${site.displayName}`" :title="site.status === 'draft' ? 'Publier' : 'Réactiver'" @click="performSiteAction(site, 'publish')"><UIcon :name="siteActionId === site.id ? 'i-lucide-loader-circle' : 'i-lucide-send'" :class="{ 'is-spinning': siteActionId === site.id }" /></button>
                    <button v-if="site.status === 'published'" type="button" class="row-menu" :disabled="siteActionId === site.id" :aria-label="`Suspendre le site de ${site.displayName}`" title="Suspendre" @click="performSiteAction(site, 'suspend')"><UIcon name="i-lucide-circle-pause" /></button>
                    <button v-if="site.status !== 'draft'" type="button" class="row-menu" :disabled="siteActionId === site.id" :aria-label="`Renouveler le lien de ${site.displayName}`" title="Renouveler le lien" @click="performSiteAction(site, 'rotate-link')"><UIcon name="i-lucide-link-2-off" /></button>
                  </div>
                  <form v-if="linkEditingId === site.id" class="link-editor" @submit.prevent="saveSiteLink(site)">
                    <label>Code personnalisé du lien
                      <input v-model.trim="linkDraft" class="field-control" minlength="6" maxlength="32" autocomplete="off" required>
                    </label>
                    <button type="submit" class="quiet-button" :disabled="linkActionId === site.id">{{ linkActionId === site.id ? 'Enregistrement…' : 'Enregistrer le lien' }}</button>
                    <button type="button" class="quiet-button" :disabled="linkActionId === site.id" @click="linkEditingId = ''">Annuler</button>
                  </form>
                  <p v-if="linkNoticeId === site.id" class="site-link-notice" role="status">{{ linkNotice }}</p>
                  <p v-if="siteActionErrorId === site.id" class="site-action-error" role="alert">{{ siteActionError }}</p>
                </article>
              </template>
              <p v-if="!loading && !loadError && sites.length > 0 && filteredSites.length === 0" class="empty-search">Aucun site ne correspond à ces critères.</p>
            </div>
            <footer v-if="!loading && !loadError && sites.length > 0" class="cards-footer">
              <span>{{ firstVisibleSite }}–{{ lastVisibleSite }} sur {{ filteredSites.length }} résultat{{ filteredSites.length > 1 ? 's' : '' }} · {{ sites.length }} site{{ sites.length > 1 ? 's' : '' }} au total</span>
              <nav v-if="pageCount > 1" class="pagination" aria-label="Pagination des sites">
                <button type="button" class="pagination-button" :disabled="page === 1" aria-label="Page précédente" @click="page--"><UIcon name="i-lucide-chevron-left" /></button>
                <span>Page {{ page }} / {{ pageCount }}</span>
                <button type="button" class="pagination-button" :disabled="page === pageCount" aria-label="Page suivante" @click="page++"><UIcon name="i-lucide-chevron-right" /></button>
              </nav>
            </footer>
          </div>
          </ScrollReveal>
        </section>
      </div>
    </section>
  </main>
</template>

<style scoped>
.admin-shell{min-height:100vh;display:grid;grid-template-columns:252px minmax(0,1fr)}
.sidebar{position:sticky;top:0;display:flex;height:100vh;flex-direction:column;padding:1.55rem 1.15rem 1rem;border-right:1px solid var(--line);background:color-mix(in srgb,var(--panel-solid) 92%,transparent);backdrop-filter:blur(20px)}
.brand-lockup{display:flex;align-items:center;gap:.7rem;padding:.1rem .42rem 2.55rem}
.brand-mark{display:grid;width:2.4rem;height:2.4rem;place-items:center;border:1px solid rgba(0,102,255,.42);border-radius:.85rem;background:linear-gradient(145deg,rgba(0,102,255,.16),rgba(0,102,255,.04));color:var(--gold-bright);font-size:1.05rem}
.brand-lockup strong{display:block;font-family:var(--font-display);font-size:1.18rem;letter-spacing:-.03em}.brand-lockup small{display:block;margin-top:.1rem;color:#9295a1;font-size:.57rem;letter-spacing:.18em}
.nav-caption{margin:0 0 .65rem .6rem;color:#737987;font-size:.59rem;font-weight:750;letter-spacing:.14em}.nav-caption--second{margin-top:2rem}
.side-nav{display:grid;gap:.28rem}.nav-item{display:flex;min-height:2.72rem;align-items:center;gap:.75rem;padding:.6rem .72rem;border:1px solid transparent;border-radius:.72rem;color:#a8abb6;font-size:.79rem;transition:.18s ease}
.nav-item :deep(svg){width:1rem;height:1rem;color:#858b99}.nav-item:hover{background:rgba(255,255,255,.035);color:var(--ink)}.nav-item--active{border-color:rgba(0,102,255,.14);background:linear-gradient(90deg,rgba(0,102,255,.11),rgba(0,102,255,.035));color:var(--gold-bright)}.nav-item--active :deep(svg){color:var(--gold)}
.nav-count{display:grid;min-width:1.35rem;height:1.25rem;margin-left:auto;place-items:center;border-radius:.42rem;background:rgba(0,102,255,.12);color:var(--gold-bright);font-size:.64rem}
.sidebar-bottom{margin-top:auto}.season-card{position:relative;overflow:hidden;padding:.85rem .9rem;border:1px solid rgba(0,102,255,.16);border-radius:.85rem;background:radial-gradient(ellipse at 92% 10%,rgba(0,102,255,.15),transparent 55%),rgba(255,255,255,.018)}
.season-stars{color:var(--gold);font-size:.72rem;letter-spacing:.4em}.season-card p{margin:.65rem 0 .1rem;color:var(--muted);font-size:.7rem}.season-card strong{display:block;font-family:var(--font-display);font-size:1.55rem;font-weight:500;color:var(--gold-bright)}.season-card>span{display:block;margin-top:.1rem;color:var(--muted);font-size:.63rem}
.profile-button{display:flex;width:100%;align-items:center;gap:.65rem;margin-top:.9rem;padding:.75rem .15rem 0;border:0;border-top:1px solid var(--line);background:transparent;text-align:left}
.profile-button{cursor:pointer;transition:opacity .18s ease}.profile-button:hover{opacity:.78}
.profile-avatar{display:grid;width:2.12rem;height:2.12rem;place-items:center;border:1px solid rgba(0,102,255,.3);border-radius:50%;background:#0d1d36;color:var(--gold-bright);font-size:.66rem;font-weight:700}
.profile-copy{display:grid;flex:1;gap:.12rem}.profile-copy strong{font-size:.7rem;font-weight:650}.profile-copy small{color:var(--muted);font-size:.6rem}.profile-button> :deep(svg){color:var(--muted)}
.workspace{min-width:0}.topbar{position:sticky;top:0;z-index:5;display:flex;height:4.15rem;align-items:center;justify-content:space-between;padding:0 clamp(1.25rem,3vw,2.7rem);border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--panel-solid) 92%,transparent);backdrop-filter:blur(18px)}
.crumb,.top-actions{display:flex;align-items:center;gap:.72rem}.crumb{color:var(--muted);font-size:.72rem}.crumb :deep(svg){width:.8rem;color:var(--muted)}.crumb strong{color:var(--ink);font-weight:600}.top-actions{gap:.9rem}.preview-pill{display:flex;align-items:center;gap:.42rem;padding:.38rem .63rem;border:1px solid rgba(0,102,255,.17);border-radius:999px;background:rgba(0,102,255,.06);color:#c7dcff;font-size:.62rem}.preview-pill i,.notification-dot{width:.36rem;height:.36rem;border-radius:50%;background:#a5c78b;box-shadow:0 0 9px rgba(165,199,139,.55)}
.icon-action,.help-action{position:relative;display:flex;align-items:center;justify-content:center;gap:.42rem;border:0;background:transparent;color:#a3a6b0;cursor:pointer}.icon-action{width:2rem;height:2rem}.icon-action :deep(svg){width:1rem}.notification-dot{position:absolute;top:.3rem;right:.28rem;width:.32rem;height:.32rem;background:var(--rose);box-shadow:none}.help-action{font-size:.68rem}
.typography-control{display:flex;align-items:center;gap:.35rem;padding:.3rem .45rem;border:1px solid var(--line);border-radius:.55rem;background:color-mix(in srgb,var(--panel-solid) 72%,transparent);color:var(--muted)}.typography-control :deep(svg){width:.82rem;flex:none}.typography-control select{max-width:11rem;border:0;outline:0;background:transparent;color:var(--ink);font-size:.59rem}.typography-control option{background:var(--panel-solid);color:var(--ink)}.typography-error{margin:.5rem 2.7rem 0;color:var(--danger);font-size:.65rem}
.page-content{width:min(1450px,100%);margin:0 auto;padding:2.15rem clamp(1.25rem,3vw,2.7rem) 2rem}.welcome-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:1.1rem;margin-bottom:1.55rem}.welcome-row .eyebrow{font-size:.59rem}.welcome-row h1{margin:.52rem 0 .25rem;font-size:clamp(1.8rem,3vw,2.42rem);font-weight:500;letter-spacing:-.045em}.welcome-row h1 span{display:inline-block;margin-left:.12rem;color:var(--gold);font-size:.75em}.welcome-subtitle{margin:0;color:var(--muted);font-size:.77rem}.welcome-art{width:5.2rem;height:5.2rem;object-fit:contain;filter:drop-shadow(0 .55rem 1.1rem rgba(0,102,255,.22))}
.creator-access-card{display:grid;grid-template-columns:2.6rem minmax(0,1fr) auto;align-items:center;gap:.85rem;margin:-.45rem 0 1.2rem;padding:1rem 1.1rem}.creator-access-icon{display:grid;width:2.45rem;height:2.45rem;place-items:center;border:1px solid rgba(0,102,255,.2);border-radius:.75rem;background:rgba(0,102,255,.08);color:var(--gold-bright)}.creator-access-icon :deep(svg){width:1.05rem}.creator-access-copy h2{margin:0;color:var(--ink);font-size:.75rem}.creator-access-copy p{margin:.25rem 0 0;color:var(--muted);font-size:.63rem;line-height:1.5}.creator-access-copy .creator-access-error{color:var(--danger)}.creator-access-toggle{display:inline-flex;min-height:2.35rem;align-items:center;justify-content:center;gap:.45rem;padding:.55rem .8rem;border:1px solid rgba(0,102,255,.22);border-radius:.65rem;background:rgba(0,102,255,.06);color:var(--ink);font-size:.61rem;font-weight:650;cursor:pointer}.creator-access-toggle:hover:not(:disabled){background:rgba(0,102,255,.13)}.creator-access-toggle--open{border-color:rgba(0,102,255,.3);background:rgba(0,102,255,.1);color:var(--primary-color)}.creator-access-toggle :deep(svg){width:.85rem}.creator-access-toggle:disabled{opacity:.65;cursor:wait}
.stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.8rem;margin-bottom:1.2rem}.stat-card{position:relative;display:grid;grid-template-columns:2.55rem 1fr;gap:.55rem .75rem;align-items:center;min-height:7.25rem;padding:1rem;border:1px solid var(--line);border-radius:.9rem;background:linear-gradient(145deg,var(--surface-start),var(--surface-end));box-shadow:0 13px 36px rgba(0,0,0,.08);transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease}
.stat-card:hover{transform:translateY(-3px);border-color:rgba(0,102,255,.32);box-shadow:0 18px 42px rgba(0,0,0,.22)}
.stat-icon{display:grid;width:2.5rem;height:2.5rem;grid-row:span 2;place-items:center;border:1px solid currentColor;border-radius:.8rem;font-size:1rem}.stat-icon--gold{border-color:rgba(0,102,255,.18);background:rgba(0,102,255,.09);color:var(--gold)}.stat-icon--green{border-color:rgba(141,167,143,.2);background:rgba(141,167,143,.09);color:#a5bea4}.stat-icon--rose{border-color:rgba(216,138,156,.2);background:rgba(216,138,156,.09);color:#e5a5b3}.stat-icon--violet{border-color:rgba(168,149,201,.2);background:rgba(168,149,201,.09);color:#b7a5d5}
.stat-meta{display:grid;gap:.1rem}.stat-meta>span{color:var(--muted);font-size:.68rem}.stat-meta>strong{font-family:var(--font-display);font-size:1.68rem;font-weight:500;line-height:1.1}.stat-meta>strong small{color:var(--muted);font-family:inherit;font-size:.75rem}.stat-card>small{grid-column:2;color:var(--muted);font-size:.6rem}.trend{color:#a5c78b}
.dashboard-grid{display:grid;grid-template-columns:minmax(0,1.58fr) minmax(17rem,.92fr);align-items:start;gap:1rem}.dashboard-reveal{min-width:0}.cards-panel{min-width:0;padding:1.15rem 1.15rem .8rem}.panel-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem}.panel-heading h2{margin:0;color:var(--ink);font-size:.9rem;font-weight:650;letter-spacing:-.015em}.panel-heading p{margin:.24rem 0 0;color:var(--muted);font-size:.66rem}.activity-link{display:inline-flex;align-items:center;gap:.32rem;border:0;background:none;color:var(--gold);font-size:.66rem;font-weight:650;white-space:nowrap;cursor:pointer}.activity-link :deep(svg){width:.8rem}.card-tools{display:flex;gap:.55rem;margin:1.15rem 0 .45rem}.search-control,.filter-control{display:flex;height:2.45rem;align-items:center;gap:.5rem;padding:0 .7rem;border:1px solid rgba(115,168,255,.1);border-radius:.62rem;background:var(--page-soft);color:var(--muted)}.search-control{flex:1}.search-control :deep(svg){width:.9rem;flex:none}.search-control input{width:100%;border:0;outline:0;background:transparent;color:var(--ink);font-size:.68rem}.search-control input::placeholder{color:var(--muted)}.filter-control{max-width:10.7rem;font-size:.65rem}.filter-control option{background:var(--panel-solid);color:var(--ink)}
.cards-list{display:grid}.person-card{display:grid;grid-template-columns:2.35rem minmax(7rem,1fr) minmax(8rem,1.2fr) 5.3rem 2.2rem minmax(0,10.7rem);align-items:center;gap:.62rem;min-height:4.3rem;border-bottom:1px solid rgba(115,168,255,.075);transition:background .2s ease,border-color .2s ease}
.person-card:hover{background:linear-gradient(90deg,rgba(0,102,255,.055),transparent 82%);border-bottom-color:rgba(0,102,255,.2)}
.person-avatar{position:relative;display:grid;width:2.15rem;height:2.15rem;place-items:center;border:1px solid rgba(255,255,255,.1);border-radius:.72rem;background:#0d1d36;color:#73a8ff;font-family:var(--font-display);font-size:.95rem}.person-avatar--rose{background:#36252e;color:#e1a3b2}.person-avatar--blue{background:#252d3b;color:#b0bfd8}.person-avatar--green{background:#29352f;color:#b1c4a4}.person-avatar i{position:absolute;right:-.14rem;bottom:-.12rem;width:.42rem;height:.42rem;border:2px solid #081225;border-radius:50%;background:#a6c58e}
.person-details,.person-style{display:grid;min-width:0;gap:.22rem}.person-details strong{overflow:hidden;color:var(--ink);font-size:.71rem;font-weight:630;text-overflow:ellipsis;white-space:nowrap}.person-details small,.person-style small{overflow:hidden;color:var(--muted);font-size:.59rem;text-overflow:ellipsis;white-space:nowrap}.person-style>span{overflow:hidden;color:var(--muted);font-size:.64rem;text-overflow:ellipsis;white-space:nowrap}
.retention-meta{display:flex;align-items:center;gap:.35rem;flex-wrap:wrap}.retention-meta>small{color:var(--muted);font-size:.53rem}.retention-meta--warning>small{color:#73a8ff}.retention-meta--expired>small{color:#e5a5b3}.retention-meta button{padding:.1rem .32rem;border:1px solid rgba(0,102,255,.22);border-radius:.3rem;background:rgba(0,102,255,.07);color:#73a8ff;font-size:.51rem;cursor:pointer}.retention-meta button:hover:not(:disabled){background:rgba(0,102,255,.16)}.retention-meta button:disabled{cursor:wait;opacity:.6}
.status-chip{display:inline-flex;align-items:center;gap:.35rem;width:max-content;padding:.3rem .48rem;border:1px solid transparent;border-radius:999px;font-size:.58rem}.status-chip i{width:.32rem;height:.32rem;border-radius:50%;background:currentColor}.status-chip--published{border-color:rgba(141,167,143,.16);background:rgba(141,167,143,.08);color:#a8c1a8}.status-chip--draft{border-color:rgba(0,102,255,.15);background:rgba(0,102,255,.07);color:#73a8ff}
.status-chip--suspended{border-color:rgba(216,138,156,.2);background:rgba(216,138,156,.08);color:#e5a5b3}
.open-count{display:flex;align-items:center;gap:.3rem;color:var(--muted);font-size:.62rem}.open-count :deep(svg){width:.8rem}.row-actions{display:flex;min-width:0;align-items:center;justify-content:flex-end;gap:.12rem;flex-wrap:wrap}.row-menu{display:grid;flex:none;width:1.95rem;height:1.95rem;place-items:center;border:1px solid transparent;border-radius:.55rem;background:transparent;color:var(--muted);cursor:pointer;transition:background .18s ease,border-color .18s ease,color .18s ease,transform .18s ease,box-shadow .18s ease}.row-menu:hover:not(:disabled){transform:translateY(-2px);border-color:rgba(0,102,255,.2);background:rgba(0,102,255,.1);color:#c7dcff;box-shadow:0 5px 14px rgba(0,0,0,.18)}.row-menu:focus-visible{outline:2px solid var(--gold-bright);outline-offset:2px}.row-menu:disabled{cursor:wait;opacity:.55}.row-menu :deep(svg){width:.9rem}.row-menu--primary{color:var(--gold-bright)}.row-menu--primary:hover{background:rgba(0,102,255,.16);color:#fff}.cards-footer{display:flex;align-items:center;justify-content:space-between;padding:.75rem .1rem .15rem;color:var(--muted);font-size:.59rem}.empty-search{padding:1.5rem 0;color:var(--muted);font-size:.72rem;text-align:center}
.empty-state{display:flex;min-height:12rem;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;padding:1.5rem;text-align:center}.empty-state> :deep(svg){width:1.7rem;height:1.7rem;color:var(--gold)}.empty-state h3,.empty-state p{margin:0}.empty-state h3{font-family:var(--font-display);font-size:1.1rem;font-weight:500}.empty-state p{max-width:20rem;color:var(--muted);font-size:.69rem}.empty-state .primary-button{margin-top:.25rem}.logout-error,.site-action-error{margin:.6rem 0 0;color:var(--danger);font-size:.58rem}.person-card>.site-action-error{grid-column:1/-1;margin:.15rem 0 .65rem;padding:.55rem .65rem;border:1px solid color-mix(in srgb,var(--danger) 28%,transparent);border-radius:.55rem;background:color-mix(in srgb,var(--danger) 8%,transparent)}.person-card>.link-editor{grid-column:1/-1;display:grid;grid-template-columns:minmax(12rem,1fr) auto auto;align-items:end;gap:.55rem;margin:.15rem 0 .65rem;padding:.65rem;border:1px solid var(--line);border-radius:.65rem;background:var(--page-soft)}.link-editor label{display:grid;gap:.35rem;color:var(--ink);font-size:.58rem}.link-editor .field-control{min-height:2.25rem}.link-editor .quiet-button{min-height:2.25rem}.person-card>.site-link-notice{grid-column:1/-1;margin:.15rem 0 .65rem;color:#5ed1b7;font-size:.58rem}.site-retention-notice{margin:.6rem 0 0;color:#a8c1a8;font-size:.6rem}
.refresh-button{min-height:2rem;padding:.4rem .65rem;font-size:.63rem}.refresh-button :deep(svg){width:.85rem}.is-spinning{animation:spin 1s linear infinite}.empty-preview-mark{display:grid;min-height:11rem;place-items:center;margin:.9rem 0;color:rgba(0,102,255,.45)}.empty-preview-mark :deep(svg){width:2.1rem;height:2.1rem}.empty-activity{padding:.8rem 0;color:var(--muted);font-size:.63rem}
@keyframes spin{to{transform:rotate(360deg)}}
.right-column{display:grid;gap:1rem}.preview-card,.activity-card{padding:1rem}.panel-heading--compact h2{font-size:.78rem}.panel-heading--compact p{font-size:.62rem}.mini-preview{position:relative;display:grid;min-height:13rem;align-content:center;justify-items:center;overflow:hidden;margin-top:.9rem;padding:1.1rem;border:1px solid rgba(115,168,255,.2);border-radius:.78rem;background:radial-gradient(ellipse at 50% 30%,rgba(0,102,255,.42),transparent 60%),linear-gradient(155deg,#081225,#040b18 59%,#0d1d36);text-align:center;isolation:isolate}
.mini-preview::before,.mini-preview::after{position:absolute;z-index:-1;border:1px solid rgba(115,168,255,.17);border-radius:50%;content:""}.mini-preview::before{width:16rem;height:16rem}.mini-preview::after{width:12rem;height:12rem;border-style:dashed;opacity:.5}
.mini-stars{position:absolute;top:1.2rem;color:#73a8ff;font-family:var(--font-display);font-size:.75rem;letter-spacing:.4em;opacity:.78}.mini-label{color:#73a8ff;font-size:.48rem;font-weight:700;letter-spacing:.2em}.mini-preview>strong{margin-top:.7rem;color:#f5f9ff;font-family:var(--font-display);font-size:1.72rem;font-weight:500;line-height:.98}.mini-seal{position:absolute;right:1rem;bottom:.9rem;display:grid;width:1.8rem;height:1.8rem;place-items:center;border:1px solid rgba(115,168,255,.35);border-radius:50%;color:#73a8ff}
.preview-meta{display:flex;justify-content:space-between;margin:.65rem .1rem;color:#8f95a0;font-size:.61rem}.preview-meta>span:first-child{display:flex;align-items:center;gap:.4rem;color:#aec6a9}.status-led{width:.36rem;height:.36rem;border-radius:50%;background:#a5c78b}.preview-link{width:100%;min-height:2.45rem;font-size:.68rem}
.activity-list{display:grid;margin-top:.75rem}.activity-item{display:flex;gap:.62rem;padding:.66rem 0;border-bottom:1px solid rgba(115,168,255,.07)}.activity-icon{display:grid;width:1.85rem;height:1.85rem;flex:none;place-items:center;border:1px solid currentColor;border-radius:.62rem;font-size:.82rem}.activity-icon--rose{border-color:rgba(216,138,156,.17);background:rgba(216,138,156,.07);color:#dea2b0}.activity-icon--gold{border-color:rgba(0,102,255,.17);background:rgba(0,102,255,.07);color:#0066ff}.activity-item>div{min-width:0}.activity-item strong{display:block;color:var(--ink);font-size:.65rem}.activity-item p{margin:.18rem 0;color:var(--muted);font-size:.59rem;line-height:1.45}.activity-item small{color:var(--muted);font-size:.56rem}.activity-link{margin-top:.8rem;padding:0}
.demo-note{display:flex;align-items:center;gap:.48rem;margin:.9rem .15rem 0;color:var(--muted);font-size:.61rem}.demo-note :deep(svg){width:.86rem;color:#73a8ff}
@media(max-width:1180px){.admin-shell{grid-template-columns:220px minmax(0,1fr)}.sidebar{padding-inline:.9rem}.stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dashboard-grid{grid-template-columns:minmax(0,1.4fr) minmax(16rem,.9fr)}.person-card{grid-template-columns:2.2rem minmax(6rem,1fr) 5rem 2rem 1.5rem}.person-style{display:none}}
@media(max-width:850px){.admin-shell{grid-template-columns:1fr}.sidebar{position:relative;height:auto;padding:.85rem 1rem;border-right:0;border-bottom:1px solid var(--line)}.brand-lockup{padding:.1rem .2rem .8rem}.sidebar .nav-caption,.sidebar-bottom{display:none}.side-nav{display:flex;overflow-x:auto;gap:.3rem}.nav-item{flex:none;min-height:2.45rem;font-size:.7rem}.nav-item--active{border-color:rgba(0,102,255,.14)}.topbar{height:3.55rem}.dashboard-grid{grid-template-columns:1fr}.right-column{grid-template-columns:1fr 1fr}.page-content{padding-top:1.5rem}}
@media(max-width:600px){.topbar{padding:0 1rem}.crumb{font-size:.62rem;gap:.42rem}.top-actions{gap:.35rem}.page-content{padding:1.35rem .85rem 2rem}.welcome-row{grid-template-columns:minmax(0,1fr) auto;align-items:start;margin-bottom:1rem}.welcome-art{width:3.7rem;height:3.7rem}.welcome-row .primary-button{grid-column:1/-1;width:100%}.welcome-subtitle{max-width:26rem;font-size:.7rem}.creator-access-card{grid-template-columns:2.3rem minmax(0,1fr);align-items:start;padding:.8rem}.creator-access-toggle{grid-column:1/-1;width:100%}.stats-grid{gap:.55rem}.stat-card{min-height:6.5rem;padding:.7rem;grid-template-columns:2.1rem 1fr;gap:.45rem .55rem}.stat-icon{width:2rem;height:2rem;font-size:.8rem}.stat-meta>span{font-size:.58rem}.stat-meta>strong{font-size:1.42rem}.stat-card>small{font-size:.53rem}.cards-panel{padding:.9rem .7rem .65rem}.panel-heading{gap:.4rem}.panel-heading h2{font-size:.82rem}.panel-heading p{max-width:14rem;font-size:.6rem}.card-tools{gap:.4rem}.search-control,.filter-control{height:2.25rem;padding-inline:.5rem}.filter-control{max-width:8rem;font-size:.56rem}.search-control input{font-size:.59rem}.person-card{grid-template-columns:2rem minmax(0,1fr) 4.5rem auto;gap:.43rem;min-height:4rem}.person-avatar{width:1.85rem;height:1.85rem}.person-details strong{font-size:.66rem}.person-details small{font-size:.54rem}.status-chip{padding:.28rem .4rem;font-size:.52rem}.open-count{display:none}.row-actions{gap:0}.row-menu{width:1.55rem;height:1.75rem}.cards-footer{font-size:.54rem}.right-column{grid-template-columns:1fr}.mini-preview{min-height:12rem}.refresh-button span{display:none}.refresh-button{width:2.05rem;padding:.4rem;flex:none}.refresh-button :deep(svg){width:.9rem}}
@media(max-width:600px){.typography-control{max-width:8rem}.typography-control select{width:4.5rem;font-size:.52rem}}
@media(max-width:850px){.admin-shell{grid-template-columns:minmax(0,1fr)}.sidebar,.workspace{min-width:0;max-width:100%}.side-nav{min-width:0}}
@media(max-width:600px){.crumb{flex:1;min-width:0;overflow:hidden;white-space:nowrap}.top-actions{min-width:0;flex:none}.help-action{display:none}.typography-control select{width:4.5rem}}
@media(prefers-reduced-motion:reduce){.fade-up{animation:none}.stat-card,.person-card,.row-menu{transition:none}.stat-card:hover,.row-menu:hover:not(:disabled){transform:none}}
@media(prefers-reduced-motion:reduce){.is-spinning{animation:none}}
.dashboard-grid{display:block}
.cards-footer{flex-wrap:wrap}
.pagination{display:flex;align-items:center;gap:.55rem}
.pagination-button{display:grid;width:1.8rem;height:1.8rem;place-items:center;border:1px solid var(--line);border-radius:.5rem;background:var(--panel-solid);color:var(--ink);cursor:pointer}
.pagination-button:disabled{cursor:not-allowed;opacity:.4}
.pagination-button:not(:disabled):hover{border-color:var(--gold);color:var(--gold-bright)}
@media(max-width:600px){.card-tools{flex-wrap:wrap}.search-control{flex-basis:100%}.filter-control{flex:1;max-width:none}.cards-footer{align-items:flex-start;flex-direction:column}.pagination{align-self:flex-end}}
@media(max-width:1400px){
  .person-card{grid-template-columns:2.2rem minmax(0,1fr) 5.3rem minmax(0,10.7rem)}
  .person-style,.open-count{display:none}
  .row-actions{width:100%;justify-self:end}
}
@media(max-width:600px){
  .cards-list{overflow:hidden}
  .person-card{grid-template-columns:2rem minmax(0,1fr) auto;column-gap:.45rem;row-gap:.35rem;padding:.55rem 0}
  .person-details{grid-column:2}
  .status-chip{grid-column:3}
  .row-actions{grid-column:1/-1;width:100%;justify-content:flex-end;padding-top:.15rem}
  .row-menu{width:2.15rem;height:2.15rem}
}
.brand-lockup small,.nav-caption,.nav-item,.nav-item :deep(svg),.crumb,.icon-action,.help-action,.trend,.retention-meta>small,.retention-meta--warning>small,.retention-meta button,.row-menu:hover:not(:disabled),.row-menu--primary,.demo-note :deep(svg){color:var(--muted)}
.preview-pill,.stat-icon--violet,.retention-meta--warning>small,.retention-meta button,.status-chip--draft,.row-menu:hover:not(:disabled),.row-menu--primary,.demo-note :deep(svg){color:var(--primary-color)}
.stat-icon--green,.trend,.status-chip--published,.site-link-notice,.site-retention-notice,.preview-meta>span:first-child{color:var(--green)}
.stat-icon--green{background-color:color-mix(in srgb,var(--green) 12%,transparent)}
.status-led{background-color:var(--green)}
.stat-icon--rose,.status-chip--suspended,.retention-meta--expired>small,.activity-icon--rose{color:var(--danger)}
.status-chip--published,.status-chip--draft,.status-chip--suspended{border-color:color-mix(in srgb,currentColor 25%,transparent);background:color-mix(in srgb,currentColor 8%,transparent)}
.person-avatar,.person-avatar--rose,.person-avatar--blue,.person-avatar--green{border-color:var(--line);background:var(--panel-raised);color:var(--primary-color)}
</style>

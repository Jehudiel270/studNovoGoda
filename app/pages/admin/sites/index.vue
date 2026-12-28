<script setup lang="ts">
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
}

const { locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const sites = ref<DashboardSite[]>([])
const loading = ref(true)
const loadError = ref('')
const search = ref('')
const filter = ref('all')
const sort = ref<'updated-desc' | 'updated-asc' | 'name-asc'>('updated-desc')
const page = ref(1)
const pageSize = 8
const linkEditingId = ref('')
const linkDraft = ref('')
const linkActionId = ref('')
const linkNoticeId = ref('')
const linkNotice = ref('')
const siteActionErrorId = ref('')
const siteActionError = ref('')

useSeoMeta({ title: 'Tous les sites — Studio de Vœux', robots: 'noindex, nofollow' })

const filteredSites = computed(() => {
  const result = sites.value.filter(site =>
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

watch([search, filter, sort], () => { page.value = 1 })
watch(pageCount, count => { if (page.value > count) page.value = count })

function siteUrl(site: DashboardSite) {
  try {
    return new URL(`/v/${encodeURIComponent(site.code)}`, runtimeConfig.public.siteUrl).toString()
  } catch {
    return ''
  }
}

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

async function loadSites() {
  loading.value = true
  loadError.value = ''
  try {
    sites.value = await $fetch<DashboardSite[]>('/api/admin/sites')
  } catch (error) {
    console.error('Impossible de charger tous les sites.', error)
    loadError.value = 'Les sites n’ont pas pu être chargés.'
  } finally {
    loading.value = false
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
    siteActionError.value = 'Le lien n’a pas pu être copié.'
    siteActionErrorId.value = site.id
  }
}

onMounted(() => {
  void loadSites()
})
</script>

<template>
  <main class="all-sites-page">
    <header class="all-sites-header">
      <div><p class="eyebrow">STUDIO · SITES</p><h1>Tous les <em>sites.</em></h1><p>Retrouvez chaque expérience, son état, son lien et ses actions.</p></div>
      <NuxtLink to="/admin/sites/new" class="primary-button"><UIcon name="i-lucide-plus" />Créer un site</NuxtLink>
    </header>

    <section class="all-sites-panel surface">
      <div class="all-sites-tools">
        <label class="search-control"><UIcon name="i-lucide-search" /><input v-model="search" type="search" placeholder="Rechercher un site…" aria-label="Rechercher un site"></label>
        <select v-model="filter" class="filter-control" aria-label="Filtrer par statut">
          <option value="all">Tous les statuts</option>
          <option value="draft">Brouillon</option>
          <option value="published">Publiée</option>
          <option value="suspended">Suspendue</option>
        </select>
        <select v-model="sort" class="filter-control" aria-label="Trier les sites">
          <option value="updated-desc">Plus récents</option>
          <option value="updated-asc">Plus anciens</option>
          <option value="name-asc">Nom A à Z</option>
        </select>
      </div>

      <p v-if="loading" class="state" role="status">Chargement des sites…</p>
      <p v-else-if="loadError" class="state state--error" role="alert">{{ loadError }}</p>
      <p v-else-if="!filteredSites.length" class="state">Aucun site ne correspond à ces critères.</p>

      <article v-for="site in visibleSites" v-else :key="site.id" class="site-row">
        <span class="site-row__mark">{{ site.recipientName.slice(0, 1).toUpperCase() }}</span>
        <div class="site-row__copy"><strong>{{ site.displayName }}</strong><small>{{ site.recipientName }} · {{ relationshipLabel(site.relationship) }} · {{ site.theme }}</small></div>
        <span class="status-chip" :class="`status-chip--${site.status}`">{{ statusLabel(site.status) }}</span>
        <small class="site-row__date">Modifié le {{ formatDate(site.updatedAt) }}</small>
        <div class="site-row__actions">
          <a v-if="site.status !== 'draft'" :href="siteUrl(site)" target="_blank" rel="noopener noreferrer" class="icon-button" :aria-label="`Voir le site de ${site.displayName}`" title="Voir le site"><UIcon name="i-lucide-external-link" /></a>
          <button type="button" class="icon-button" :aria-label="`Copier le lien du site de ${site.displayName}`" title="Copier le lien" @click="copySiteLink(site)"><UIcon name="i-lucide-copy" /></button>
          <button type="button" class="icon-button" :aria-label="`Modifier le lien du site de ${site.displayName}`" title="Modifier le lien" @click="beginLinkEdit(site)"><UIcon name="i-lucide-link-2" /></button>
          <NuxtLink :to="`/admin/sites/${site.id}/edit`" class="icon-button" :aria-label="`Modifier le site de ${site.displayName}`" title="Modifier le site"><UIcon name="i-lucide-pencil-line" /></NuxtLink>
        </div>
        <form v-if="linkEditingId === site.id" class="link-editor" @submit.prevent="saveSiteLink(site)">
          <label>Code personnalisé du lien<input v-model.trim="linkDraft" class="field-control" minlength="6" maxlength="32" autocomplete="off" required></label>
          <button type="submit" class="quiet-button" :disabled="linkActionId === site.id">{{ linkActionId === site.id ? 'Enregistrement…' : 'Enregistrer le lien' }}</button>
          <button type="button" class="quiet-button" :disabled="linkActionId === site.id" @click="linkEditingId = ''">Annuler</button>
        </form>
        <p v-if="linkNoticeId === site.id" class="site-link-notice" role="status">{{ linkNotice }}</p>
        <p v-if="siteActionErrorId === site.id" class="site-action-error" role="alert">{{ siteActionError }}</p>
      </article>

      <footer v-if="filteredSites.length" class="all-sites-footer">
        <span>Page {{ page }} / {{ pageCount }} · {{ filteredSites.length }} résultat{{ filteredSites.length > 1 ? 's' : '' }}</span>
        <nav aria-label="Pagination des sites">
          <button type="button" :disabled="page === 1" @click="page--"><UIcon name="i-lucide-chevron-left" /></button>
          <button type="button" :disabled="page === pageCount" @click="page++"><UIcon name="i-lucide-chevron-right" /></button>
        </nav>
      </footer>
    </section>
  </main>
</template>

<style scoped>
.all-sites-page{min-height:100vh;padding:clamp(2rem,5vw,4rem) clamp(1rem,4vw,3.5rem);background:var(--page);color:var(--ink)}.all-sites-header{display:flex;width:min(74rem,100%);align-items:flex-end;justify-content:space-between;gap:1rem;margin:0 auto 1.2rem}.all-sites-header h1{margin:.45rem 0;font-size:clamp(2.2rem,5vw,3.8rem);font-weight:500}.all-sites-header h1 em{color:var(--gold-bright);font-weight:500}.all-sites-header p{margin:.25rem 0 0;color:var(--muted);font-size:.68rem}.eyebrow{color:var(--gold);font-size:.58rem;font-weight:800;letter-spacing:.16em}.all-sites-panel{width:min(74rem,100%);margin:0 auto;padding:1rem}.all-sites-tools{display:grid;grid-template-columns:minmax(14rem,1fr) 10rem 10rem;gap:.55rem;margin-bottom:.8rem}.search-control,.filter-control{display:flex;min-height:2.45rem;align-items:center;gap:.45rem;padding:.55rem .7rem;border:1px solid var(--line);border-radius:.62rem;background:var(--page-soft);color:var(--ink)}.search-control input{width:100%;border:0;outline:0;background:transparent;color:var(--ink)}.site-row{display:grid;grid-template-columns:2.35rem minmax(9rem,1fr) 5.5rem 8rem minmax(12rem,auto);align-items:center;gap:.65rem;padding:.8rem 0;border-top:1px solid var(--line)}.site-row__mark{display:grid;width:2.15rem;height:2.15rem;place-items:center;border:1px solid rgba(0,102,255,.32);border-radius:.68rem;background:rgba(0,102,255,.12);color:var(--gold-bright);font-weight:750}.site-row__copy{display:grid;gap:.18rem}.site-row__copy strong{font-size:.72rem}.site-row__copy small,.site-row__date{color:var(--muted);font-size:.58rem}.status-chip{width:max-content;padding:.26rem .48rem;border:1px solid var(--line);border-radius:999px;font-size:.56rem}.status-chip--published{color:#5ed1b7}.status-chip--draft{color:var(--gold-bright)}.status-chip--suspended{color:#ef8290}.site-row__actions{display:flex;justify-content:flex-end;gap:.2rem}.icon-button{display:grid;width:2.1rem;height:2.1rem;place-items:center;border:1px solid transparent;border-radius:.52rem;background:transparent;color:var(--muted);cursor:pointer}.icon-button:hover{border-color:rgba(0,102,255,.32);background:rgba(0,102,255,.1);color:var(--gold-bright)}.icon-button :deep(svg){width:.88rem}.link-editor{grid-column:1/-1;display:grid;grid-template-columns:minmax(12rem,1fr) auto auto;align-items:end;gap:.55rem;padding:.65rem;border:1px solid var(--line);border-radius:.65rem;background:var(--page-soft)}.link-editor label{display:grid;gap:.35rem;font-size:.58rem}.field-control{min-height:2.25rem;padding:.55rem .65rem;border:1px solid var(--line);border-radius:.55rem;background:var(--panel-solid);color:var(--ink)}.quiet-button{min-height:2.25rem;padding:.45rem .65rem;border:1px solid var(--line);border-radius:.55rem;background:transparent;color:var(--ink);font-size:.58rem;cursor:pointer}.site-link-notice,.site-action-error{grid-column:1/-1;margin:0;font-size:.58rem}.site-link-notice{color:#5ed1b7}.site-action-error{color:var(--danger)}.state{padding:1.2rem;color:var(--muted);font-size:.68rem}.state--error{color:var(--danger)}.all-sites-footer{display:flex;align-items:center;justify-content:space-between;padding:.75rem 0 0;border-top:1px solid var(--line);color:var(--muted);font-size:.58rem}.all-sites-footer nav{display:flex;gap:.35rem}.all-sites-footer button{display:grid;width:2.1rem;height:2.1rem;place-items:center;border:1px solid var(--line);border-radius:.52rem;background:transparent;color:var(--ink);cursor:pointer}.all-sites-footer button:disabled{opacity:.45;cursor:not-allowed}
@media(max-width:850px){.all-sites-header{align-items:flex-start;flex-direction:column}.all-sites-tools{grid-template-columns:1fr}.site-row{grid-template-columns:2.1rem minmax(0,1fr) auto}.site-row__date{display:none}.site-row__actions{grid-column:1/-1;justify-content:flex-start}.link-editor{grid-template-columns:1fr}.all-sites-footer{align-items:flex-start;flex-direction:column;gap:.6rem}}
</style>

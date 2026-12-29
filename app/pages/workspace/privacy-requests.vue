<script setup lang="ts">
import { apiStatusMessage } from '~/utils/api-status-message'

definePageMeta({ middleware: 'admin-auth' })

type PrivacyRequest = {
  id: string
  email: string
  requestType: 'account' | 'site' | 'content'
  siteCode: string | null
  details: string | null
  status: 'pending' | 'processing' | 'completed'
  createdAt: string
  resolvedAt: string | null
}

const session = useUserSession()
const requests = ref<PrivacyRequest[]>([])
const loading = ref(true)
const errorMessage = ref('')
const notice = ref('')
const updatingId = ref('')

useSeoMeta({ title: 'Demandes de confidentialité — STUDNOVOGODA', robots: 'noindex, nofollow' })

async function loadRequests() {
  loading.value = true
  errorMessage.value = ''
  try {
    requests.value = await $fetch<PrivacyRequest[]>('/api/admin/privacy-requests')
  } catch (error) {
    console.error('Impossible de charger les demandes de confidentialité.', error)
    errorMessage.value = 'Les demandes ne peuvent pas être chargées avec ce compte.'
  } finally {
    loading.value = false
  }
}

async function updateRequest(request: PrivacyRequest, status: 'processing' | 'completed') {
  updatingId.value = request.id
  errorMessage.value = ''
  notice.value = ''
  try {
    await $fetch(`/api/admin/privacy-requests/${request.id}`, { method: 'PATCH', body: { status } })
    notice.value = status === 'completed'
      ? 'Demande marquée comme traitée. Vérifiez que la suppression a réellement été effectuée.'
      : 'Demande prise en charge.'
    await loadRequests()
  } catch (error) {
    console.error('Impossible de modifier cette demande de confidentialité.', error)
    errorMessage.value = apiStatusMessage(error) || 'La demande n’a pas été modifiée.'
  } finally {
    updatingId.value = ''
  }
}

const requestLabel = (type: PrivacyRequest['requestType']) => ({
  account: 'Compte',
  site: 'Site cadeau',
  content: 'Contenu ou média'
})[type]

onMounted(() => {
  if (session.user.value?.role === 'super_admin') void loadRequests()
  else loading.value = false
})
</script>

<template>
  <main class="privacy-admin">
    <AdminBreadcrumb />
    <header class="admin-header">
      <span>ESPACE SUPER-ADMIN</span>
    </header>
    <section class="admin-content">
      <p class="eyebrow">DONNÉES PERSONNELLES</p>
      <h1 class="serif">Demandes de <em>suppression</em></h1>
      <p class="intro">Les demandes ne suppriment rien automatiquement. Vérifiez l’identité et les données concernées, effectuez la suppression dans les comptes/sites concernés, puis marquez la demande traitée.</p>
      <p v-if="errorMessage" class="feedback feedback--error" role="alert">{{ errorMessage }}</p>
      <p v-if="notice" class="feedback feedback--success" role="status">{{ notice }}</p>
      <p v-if="loading" class="state" role="status">Chargement des demandes…</p>
      <p v-else-if="session.user.value?.role !== 'super_admin'" class="state" role="alert">Cette rubrique est réservée au super-administrateur.</p>
      <p v-else-if="!requests.length" class="state surface">Aucune demande reçue.</p>
      <div v-else class="request-list">
        <article v-for="request in requests" :key="request.id" class="request-card surface">
          <header><div><span class="request-kind">{{ requestLabel(request.requestType) }}</span><strong>{{ request.email }}</strong></div><span class="status" :class="`status--${request.status}`">{{ request.status === 'pending' ? 'À vérifier' : request.status === 'processing' ? 'En cours' : 'Traitée' }}</span></header>
          <p v-if="request.siteCode" class="request-meta">Code du site : <code>{{ request.siteCode }}</code></p>
          <p v-if="request.details" class="request-details">{{ request.details }}</p>
          <small>Reçue le {{ new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(request.createdAt)) }}</small>
          <footer v-if="request.status !== 'completed'">
            <button v-if="request.status === 'pending'" type="button" class="quiet-button" :disabled="updatingId === request.id" @click="updateRequest(request, 'processing')">Prendre en charge</button>
            <button type="button" class="primary-button" :disabled="updatingId === request.id" @click="updateRequest(request, 'completed')">Marquer traitée</button>
          </footer>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.privacy-admin{min-height:100vh;background:var(--page);color:var(--ink)}.admin-header{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:.9rem clamp(1rem,5vw,4rem);border-bottom:1px solid var(--line);background:var(--panel-solid)}.admin-header>span{color:var(--gold);font-size:.55rem;letter-spacing:.16em}.back-link{display:inline-flex;align-items:center;gap:.4rem;color:var(--muted);font-size:.63rem}.back-link :deep(svg){width:.85rem}.admin-content{width:min(54rem,100%);margin:0 auto;padding:clamp(1.6rem,5vw,3rem) 1rem}.eyebrow{margin:0;color:var(--gold);font-size:.58rem;font-weight:700;letter-spacing:.16em}h1{margin:.45rem 0;font-size:clamp(2rem,6vw,3.4rem);font-weight:500}h1 em{color:var(--gold-bright)}.intro{max-width:42rem;color:var(--muted);font-size:.69rem;line-height:1.65}.request-list{display:grid;gap:.7rem;margin-top:1.3rem}.request-card{display:grid;gap:.55rem;padding:1rem}.request-card>header{display:flex;align-items:center;justify-content:space-between;gap:.65rem}.request-card>header>div{display:grid;gap:.3rem}.request-kind,.status{width:max-content;padding:.25rem .45rem;border:1px solid var(--line);border-radius:999px;color:var(--muted);font-size:.54rem}.request-card strong{font-size:.72rem}.status--pending{color:var(--gold)}.status--processing{color:#6288a9}.status--completed{color:var(--green)}.request-meta,.request-details{margin:0;color:var(--muted);font-size:.63rem;line-height:1.5}.request-card small{color:var(--muted);font-size:.55rem}.request-card footer{display:flex;justify-content:flex-end;gap:.4rem;flex-wrap:wrap}.primary-button,.quiet-button{min-height:2.3rem;padding:.48rem .7rem;border:1px solid var(--line);border-radius:.6rem;background:var(--gold);color:#18150f;font-size:.6rem;font-weight:650;cursor:pointer}.quiet-button{background:transparent;color:var(--ink)}button:disabled{opacity:.5;cursor:wait}.state{padding:1rem;color:var(--muted);font-size:.68rem}.feedback{padding:.7rem;border:1px solid var(--line);border-radius:.6rem;font-size:.63rem}.feedback--error{color:var(--danger)}.feedback--success{color:var(--green)}
.primary-button{background:var(--primary-color);color:#fff}.status--pending{color:var(--primary-color)}.status--processing{color:var(--muted)}
@media(max-width:600px){.request-card>header{align-items:flex-start}.request-card footer>*{flex:1}}
</style>

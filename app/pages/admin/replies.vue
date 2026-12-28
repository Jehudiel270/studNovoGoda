<script setup lang="ts">
definePageMeta({ middleware: 'admin-auth' })

type ReplyItem = {
  id: string
  siteId: string
  siteCode: string
  siteName: string
  senderName: string
  message: string
  status: 'pending' | 'approved' | 'hidden'
  createdAt: string
  moderatedAt: string | null
}

const replies = ref<ReplyItem[]>([])
const loading = ref(true)
const loadError = ref('')
const actionError = ref('')
const activeAction = ref('')
const filter = ref<'all' | ReplyItem['status']>('pending')

const visibleReplies = computed(() => filter.value === 'all'
  ? replies.value
  : replies.value.filter(reply => reply.status === filter.value))
const pendingCount = computed(() => replies.value.filter(reply => reply.status === 'pending').length)

useSeoMeta({ title: 'Réponses — STUDNOVOGODA' })

async function loadReplies() {
  loading.value = true
  loadError.value = ''
  try {
    replies.value = await $fetch<ReplyItem[]>('/api/admin/replies')
  } catch (error) {
    console.error('Impossible de charger les réponses des sites.', error)
    loadError.value = 'Les réponses n’ont pas pu être chargées. Vérifiez vos droits puis réessayez.'
  } finally {
    loading.value = false
  }
}

async function moderate(reply: ReplyItem, status: ReplyItem['status']) {
  activeAction.value = reply.id
  actionError.value = ''
  try {
    const updated = await $fetch<{ status: ReplyItem['status'] }>(`/api/admin/replies/${reply.id}`, {
      method: 'PATCH',
      body: { status }
    })
    reply.status = updated.status
  } catch (error) {
    console.error('Impossible de modérer la réponse.', error)
    actionError.value = 'Le statut de cette réponse n’a pas pu être modifié.'
  } finally {
    activeAction.value = ''
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

onMounted(loadReplies)
</script>

<template>
  <main class="replies-page">
    <AdminBreadcrumb />
    <header class="replies-topbar">
      <span class="pending-badge"><UIcon name="i-lucide-message-circle-heart" />{{ pendingCount }} en attente</span>
    </header>
    <section class="replies-shell">
      <header class="replies-heading">
        <p class="eyebrow">VOTRE STUDIO · MESSAGES REÇUS</p>
        <h1 class="serif">Les mots <em>en retour.</em></h1>
        <p>Consultez et modérez les réponses laissées sur vos sites-cadeaux.</p>
      </header>
      <div class="reply-toolbar">
        <label class="field-label">Afficher
          <select v-model="filter" class="field-control">
            <option value="pending">En attente</option><option value="approved">Approuvées</option><option value="hidden">Masquées</option><option value="all">Toutes</option>
          </select>
        </label>
        <button type="button" class="quiet-button" :disabled="loading" @click="loadReplies"><UIcon name="i-lucide-refresh-cw" />Actualiser</button>
      </div>
      <p v-if="actionError" class="message-error" role="alert">{{ actionError }}</p>
      <div v-if="loading" class="message-state surface" role="status"><UIcon name="i-lucide-loader-circle" class="spin" />Chargement des réponses…</div>
      <div v-else-if="loadError" class="message-state surface" role="alert"><UIcon name="i-lucide-cloud-alert" /><p>{{ loadError }}</p><button class="quiet-button" type="button" @click="loadReplies">Réessayer</button></div>
      <div v-else-if="visibleReplies.length" class="reply-list">
        <article v-for="reply in visibleReplies" :key="reply.id" class="reply-card surface">
          <header><div><h2>{{ reply.senderName }}</h2><p>Pour {{ reply.siteName }} · {{ formatDate(reply.createdAt) }}</p></div><span class="reply-status" :class="`reply-status--${reply.status}`">{{ reply.status === 'pending' ? 'En attente' : reply.status === 'approved' ? 'Approuvée' : 'Masquée' }}</span></header>
          <p class="reply-message">{{ reply.message }}</p>
          <footer>
            <NuxtLink :to="`/v/${reply.siteCode}`" class="quiet-button" target="_blank"><UIcon name="i-lucide-external-link" />Voir le site</NuxtLink>
            <div>
              <button v-if="reply.status !== 'approved'" type="button" class="quiet-button" :disabled="activeAction === reply.id" @click="moderate(reply, 'approved')"><UIcon name="i-lucide-check" />Approuver</button>
              <button v-if="reply.status !== 'hidden'" type="button" class="quiet-button" :disabled="activeAction === reply.id" @click="moderate(reply, 'hidden')"><UIcon name="i-lucide-eye-off" />Masquer</button>
              <button v-if="reply.status !== 'pending'" type="button" class="quiet-button" :disabled="activeAction === reply.id" @click="moderate(reply, 'pending')">Remettre en attente</button>
            </div>
          </footer>
        </article>
      </div>
      <div v-else class="message-state surface"><UIcon name="i-lucide-inbox" /><h2>Aucune réponse dans cette vue</h2><p>Les réponses envoyées sur vos sites apparaîtront ici.</p></div>
    </section>
  </main>
</template>

<style scoped>
.replies-page{min-height:100vh;background:var(--page);color:var(--ink)}.replies-topbar{position:sticky;z-index:5;top:0;display:flex;height:4rem;align-items:center;justify-content:space-between;padding:0 clamp(1rem,4vw,3rem);border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--panel-solid) 92%,transparent);backdrop-filter:blur(16px)}.back-link{display:inline-flex;align-items:center;gap:.45rem;color:var(--muted);text-decoration:none;font-size:.7rem}.back-link :deep(svg){width:.9rem}.pending-badge{display:flex;align-items:center;gap:.35rem;color:var(--primary-color);font-size:.62rem}.pending-badge :deep(svg){width:.9rem}.replies-shell{width:min(58rem,100%);margin:0 auto;padding:2.6rem 1.2rem 5rem}.replies-heading{margin-bottom:1.6rem}.eyebrow{color:var(--gold);font-size:.58rem;font-weight:700;letter-spacing:.16em}.replies-heading h1{margin:.5rem 0;font-size:clamp(2rem,5vw,3rem);font-weight:500}.replies-heading h1 em{color:var(--gold-bright)}.replies-heading>p:last-child{color:var(--muted);font-size:.75rem}.reply-toolbar{display:flex;align-items:end;justify-content:space-between;gap:.8rem;margin-bottom:1rem}.reply-toolbar .field-label{width:min(14rem,100%)}.field-control{min-height:2.5rem;padding:.55rem .7rem;border:1px solid var(--line);border-radius:.6rem;background:var(--field-background);color:var(--ink);font-size:.68rem}.reply-list{display:grid;gap:.7rem}.reply-card{padding:1rem}.reply-card>header{display:flex;align-items:flex-start;justify-content:space-between;gap:.8rem}.reply-card h2{margin:0;font-size:.82rem}.reply-card header p{margin:.25rem 0 0;color:var(--muted);font-size:.58rem}.reply-status{padding:.3rem .5rem;border:1px solid var(--line);border-radius:999px;color:var(--primary-color);font-size:.54rem}.reply-status--approved{color:#a7c7a6}.reply-status--hidden{color:#e6a1a7}.reply-message{margin:1rem 0;color:var(--ink);font-size:.78rem;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}.reply-card footer,.reply-card footer>div{display:flex;align-items:center;justify-content:space-between;gap:.4rem;flex-wrap:wrap}.reply-card footer{padding-top:.7rem;border-top:1px solid var(--line)}.reply-card .quiet-button{min-height:2.2rem;padding:.45rem .6rem;font-size:.58rem}.message-state{display:flex;align-items:center;gap:.7rem;padding:1rem;color:var(--muted);font-size:.7rem}.message-state h2{margin:0;font-size:.8rem}.message-state p{margin:0;color:var(--muted)}.message-state :deep(svg){width:1rem;flex:none;color:var(--gold)}.message-error{color:#ef9ca4;font-size:.68rem}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(max-width:600px){.reply-card footer,.reply-card footer>div{justify-content:flex-start}.reply-card footer{align-items:flex-start;flex-direction:column}.reply-card footer>div{width:100%}}@media(prefers-reduced-motion:reduce){.spin{animation:none}}
.back-link,.reply-status,.reply-message,.message-state{color:var(--ink)}.pending-badge{color:var(--primary-color)}.field-control{background:var(--field-background)}.reply-status--approved{color:var(--green)}.reply-status--hidden,.message-error{color:var(--danger)}
</style>

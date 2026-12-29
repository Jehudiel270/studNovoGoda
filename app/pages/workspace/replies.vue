<script setup lang="ts">
import { sanitizeHtml } from '#shared/rich-text'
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
const replyHtml = (message: string) => sanitizeHtml(message)

const visibleReplies = computed(() => filter.value === 'all'
  ? replies.value
  : replies.value.filter(reply => reply.status === filter.value))
const pendingCount = computed(() => replies.value.filter(reply => reply.status === 'pending').length)
const statusCounts = computed(() => ({
  pending: replies.value.filter(reply => reply.status === 'pending').length,
  approved: replies.value.filter(reply => reply.status === 'approved').length,
  hidden: replies.value.filter(reply => reply.status === 'hidden').length
}))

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
    const updated = await $fetch<Pick<ReplyItem, 'status' | 'moderatedAt'>>(`/api/admin/replies/${reply.id}`, {
      method: 'PATCH',
      body: { status }
    })
    reply.status = updated.status
    reply.moderatedAt = updated.moderatedAt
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

function statusLabel(status: ReplyItem['status']) {
  return status === 'pending' ? 'À traiter' : status === 'approved' ? 'Traitée' : 'Masquée'
}

onMounted(loadReplies)
</script>

<template>
  <main class="replies-page">
    <AdminBreadcrumb />
    <header class="replies-topbar">
      <span class="pending-badge"><UIcon name="i-lucide-message-circle-heart" />{{ pendingCount }} à traiter</span>
    </header>
    <section class="replies-shell">
      <header class="replies-heading">
        <p class="eyebrow">VOTRE STUDIO · MESSAGES DES DESTINATAIRES</p>
        <h1 class="serif">Leurs réponses, <em>dans votre boîte.</em></h1>
        <p>Retrouvez les messages envoyés depuis le chapitre « Réponse » de vos sites-cadeaux et suivez leur traitement.</p>
      </header>
      <section class="reply-guide surface" aria-labelledby="reply-guide-title">
        <div class="reply-guide__intro">
          <span class="reply-guide__icon"><UIcon name="i-lucide-message-circle-heart" /></span>
          <div>
            <p class="reply-guide__eyebrow">COMMENT ÇA FONCTIONNE</p>
            <h2 id="reply-guide-title">Une boîte de réception privée</h2>
            <p>Le prénom et le message sont transmis aux personnes autorisées à gérer le site concerné. Ils ne sont pas affichés publiquement sur le cadeau.</p>
          </div>
        </div>
        <div class="reply-guide__statuses">
          <article>
            <span class="reply-guide__dot reply-guide__dot--pending" />
            <div><h3>À traiter</h3><p>Le message vient d’arriver; vous ne l’avez pas encore classé.</p></div>
          </article>
          <article>
            <span class="reply-guide__dot reply-guide__dot--approved" />
            <div><h3>Traitée</h3><p>Vous l’avez marquée comme relue. Il reste consultable ici.</p></div>
          </article>
          <article>
            <span class="reply-guide__dot reply-guide__dot--hidden" />
            <div><h3>Masquée</h3><p>Elle sort de la file à traiter, mais reste accessible avec le filtre « Masquées ».</p></div>
          </article>
        </div>
        <p class="reply-guide__note"><UIcon name="i-lucide-info" />Ces actions changent uniquement le statut du message : elles ne le publient pas et ne le suppriment pas.</p>
      </section>
      <div class="reply-toolbar">
        <label class="field-label">Filtrer par état
          <select v-model="filter" class="field-control">
            <option value="pending">À traiter ({{ statusCounts.pending }})</option>
            <option value="approved">Traitées ({{ statusCounts.approved }})</option>
            <option value="hidden">Masquées ({{ statusCounts.hidden }})</option>
            <option value="all">Toutes ({{ replies.length }})</option>
          </select>
        </label>
        <button type="button" class="quiet-button" :disabled="loading" @click="loadReplies"><UIcon name="i-lucide-refresh-cw" />Actualiser les réponses</button>
      </div>
      <p v-if="actionError" class="message-error" role="alert">{{ actionError }}</p>
      <div v-if="loading" class="message-state surface" role="status"><UIcon name="i-lucide-loader-circle" class="spin" />Chargement des réponses…</div>
      <div v-else-if="loadError" class="message-state surface" role="alert"><UIcon name="i-lucide-cloud-alert" /><p>{{ loadError }}</p><button class="quiet-button" type="button" @click="loadReplies">Réessayer</button></div>
      <div v-else-if="visibleReplies.length" class="reply-list">
        <article v-for="reply in visibleReplies" :key="reply.id" class="reply-card surface">
          <header>
            <div>
              <h2>{{ reply.senderName }}</h2>
              <p>Pour le site « {{ reply.siteName }} »</p>
              <p class="reply-card__date"><time :datetime="reply.createdAt">Reçue le {{ formatDate(reply.createdAt) }}</time><span v-if="reply.moderatedAt"> · Statut modifié le {{ formatDate(reply.moderatedAt) }}</span></p>
            </div>
            <span class="reply-status" :class="`reply-status--${reply.status}`">{{ statusLabel(reply.status) }}</span>
          </header>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div class="reply-message" v-html="replyHtml(reply.message)" />
          <!-- eslint-enable vue/no-v-html -->
          <footer>
            <NuxtLink :to="`/v/${reply.siteCode}`" class="quiet-button" target="_blank"><UIcon name="i-lucide-external-link" />Voir le site</NuxtLink>
            <div>
              <button v-if="reply.status !== 'approved'" type="button" class="quiet-button" :disabled="activeAction === reply.id" @click="moderate(reply, 'approved')"><UIcon name="i-lucide-check" />Marquer comme traitée</button>
              <button v-if="reply.status !== 'hidden'" type="button" class="quiet-button" :disabled="activeAction === reply.id" @click="moderate(reply, 'hidden')"><UIcon name="i-lucide-eye-off" />Masquer</button>
              <button v-if="reply.status !== 'pending'" type="button" class="quiet-button" :disabled="activeAction === reply.id" @click="moderate(reply, 'pending')"><UIcon name="i-lucide-undo-2" />Remettre à traiter</button>
            </div>
          </footer>
        </article>
      </div>
      <div v-else class="message-state surface">
        <UIcon name="i-lucide-inbox" />
        <div>
          <h2>{{ replies.length ? 'Aucune réponse dans cette vue' : 'Aucun message reçu pour le moment' }}</h2>
          <p v-if="replies.length">Aucun message ne correspond à cet état. Choisissez un autre filtre pour consulter vos réponses.</p>
          <p v-else>Lorsqu’une personne enverra un message depuis le chapitre « Réponse » d’un site-cadeau, il apparaîtra ici avec son prénom, le site concerné et sa date d’envoi.</p>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.replies-page{min-height:100vh;background:var(--page);color:var(--ink)}
.replies-topbar{position:sticky;z-index:5;top:0;display:flex;height:4rem;align-items:center;justify-content:flex-end;padding:0 clamp(1rem,4vw,3rem);border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--panel-solid) 92%,transparent);backdrop-filter:blur(16px)}
.pending-badge{display:flex;align-items:center;gap:.4rem;color:var(--primary-color);font-size:.68rem;font-weight:700}
.pending-badge :deep(svg){width:.95rem}
.replies-shell{width:min(58rem,100%);margin:0 auto;padding:2.6rem 1.2rem 5rem}
.replies-heading{margin-bottom:1.4rem}
.eyebrow,.reply-guide__eyebrow{color:var(--primary-color);font-size:.58rem;font-weight:700;letter-spacing:.16em}
.replies-heading h1{margin:.5rem 0;font-size:clamp(2rem,5vw,3rem);font-weight:500}
.replies-heading h1 em{color:var(--primary-color)}
.replies-heading>p:last-child{max-width:42rem;color:var(--muted);font-size:.75rem;line-height:1.7}
.reply-guide{display:grid;gap:1rem;margin-bottom:1.25rem;padding:1.1rem}
.reply-guide__intro{display:flex;align-items:flex-start;gap:.75rem}
.reply-guide__icon{display:grid;width:2.3rem;height:2.3rem;flex:none;place-items:center;border:1px solid color-mix(in srgb,var(--primary-color) 28%,transparent);border-radius:.7rem;background:color-mix(in srgb,var(--primary-color) 9%,transparent);color:var(--primary-color)}
.reply-guide__icon :deep(svg){width:1.1rem}
.reply-guide__intro h2{margin:.2rem 0 .35rem;font-size:.92rem}
.reply-guide__intro p:last-child{max-width:48rem;margin:0;color:var(--muted);font-size:.68rem;line-height:1.65}
.reply-guide__eyebrow{margin:0}
.reply-guide__statuses{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem}
.reply-guide__statuses article{display:flex;align-items:flex-start;gap:.5rem;padding:.7rem;border:1px solid var(--line);border-radius:.68rem;background:color-mix(in srgb,var(--panel-solid) 64%,transparent)}
.reply-guide__dot{width:.55rem;height:.55rem;flex:none;margin-top:.18rem;border-radius:50%;background:var(--primary-color);box-shadow:0 0 .7rem color-mix(in srgb,var(--primary-color) 38%,transparent)}
.reply-guide__dot--approved{background:var(--green);box-shadow:0 0 .7rem color-mix(in srgb,var(--green) 34%,transparent)}
.reply-guide__dot--hidden{background:var(--danger);box-shadow:0 0 .7rem color-mix(in srgb,var(--danger) 34%,transparent)}
.reply-guide__statuses h3{margin:0;font-size:.66rem}
.reply-guide__statuses p{margin:.22rem 0 0;color:var(--muted);font-size:.58rem;line-height:1.55}
.reply-guide__note{display:flex;align-items:flex-start;gap:.4rem;margin:0;color:var(--muted);font-size:.6rem;line-height:1.55}
.reply-guide__note :deep(svg){width:.85rem;flex:none;margin-top:.05rem;color:var(--primary-color)}
.reply-toolbar{display:flex;align-items:end;justify-content:space-between;gap:.8rem;margin-bottom:1rem}
.reply-toolbar .field-label{width:min(18rem,100%)}
.field-control{min-height:2.5rem;padding:.55rem .7rem;border:1px solid var(--line);border-radius:.6rem;background:var(--field-background);color:var(--ink);font-size:.68rem}
.reply-list{display:grid;gap:.7rem}
.reply-card{padding:1rem}
.reply-card>header{display:flex;align-items:flex-start;justify-content:space-between;gap:.8rem}
.reply-card h2{margin:0;font-size:.82rem}
.reply-card header p{margin:.25rem 0 0;color:var(--muted);font-size:.58rem}
.reply-card .reply-card__date{font-size:.54rem}
.reply-status{flex:none;padding:.3rem .5rem;border:1px solid var(--line);border-radius:999px;color:var(--primary-color);font-size:.54rem}
.reply-status--approved{color:var(--green)}
.reply-status--hidden{color:var(--danger)}
.reply-message{margin:1rem 0;color:var(--ink);font-size:.78rem;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}
.reply-card footer,.reply-card footer>div{display:flex;align-items:center;justify-content:space-between;gap:.4rem;flex-wrap:wrap}
.reply-card footer{padding-top:.7rem;border-top:1px solid var(--line)}
.reply-card .quiet-button{min-height:2.2rem;padding:.45rem .6rem;font-size:.58rem}
.message-state{display:flex;align-items:flex-start;gap:.7rem;padding:1rem;color:var(--muted);font-size:.7rem}
.message-state h2{margin:0 0 .25rem;color:var(--ink);font-size:.8rem}
.message-state p{max-width:40rem;margin:0;color:var(--muted);line-height:1.6}
.message-state :deep(svg){width:1rem;flex:none;margin-top:.1rem;color:var(--primary-color)}
.message-error{color:var(--danger);font-size:.68rem}
.spin{animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:700px){.replies-shell{padding-top:1.6rem}.reply-guide__statuses{grid-template-columns:1fr}.reply-toolbar{align-items:stretch;flex-direction:column}.reply-toolbar .field-label{width:100%}.reply-toolbar>.quiet-button{align-self:flex-start}}
@media(max-width:600px){.reply-card footer,.reply-card footer>div{justify-content:flex-start}.reply-card footer{align-items:flex-start;flex-direction:column}.reply-card footer>div{width:100%}}
@media(prefers-reduced-motion:reduce){.spin{animation:none}}
.reply-status,.reply-message{color:var(--ink)}
.reply-status--hidden,.message-error{color:var(--danger)}
</style>

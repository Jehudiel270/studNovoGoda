<script setup lang="ts">
import { apiStatusMessage } from '~/utils/api-status-message'

definePageMeta({ middleware: 'admin-auth' })

type AdminMedia = {
  id: string
  siteId: string
  siteName: string
  recipientName: string
  kind: 'image' | 'video' | 'audio'
  secureUrl: string
  format: string
  bytes: number
  width: number | null
  height: number | null
  altText: string | null
  createdAt: string
}

const session = useUserSession()
const media = ref<AdminMedia[]>([])
const search = ref('')
const kind = ref<'all' | AdminMedia['kind']>('all')
const loading = ref(true)
const errorMessage = ref('')
const notice = ref('')
const deletingId = ref('')

useSeoMeta({ title: 'Médiathèque — Studio de Vœux', robots: 'noindex, nofollow' })

const filteredMedia = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  return media.value.filter((asset) =>
    (kind.value === 'all' || asset.kind === kind.value)
    && (!query || `${asset.siteName} ${asset.recipientName} ${asset.altText ?? ''}`.toLocaleLowerCase().includes(query))
  )
})

async function loadMedia() {
  loading.value = true
  errorMessage.value = ''
  try {
    media.value = await $fetch<AdminMedia[]>('/api/admin/media')
  } catch (error) {
    console.error('Impossible de charger la médiathèque globale.', error)
    errorMessage.value = apiStatusMessage(error) || 'La médiathèque n’a pas pu être chargée.'
  } finally {
    loading.value = false
  }
}

async function deleteAsset(asset: AdminMedia) {
  if (!window.confirm(`Supprimer définitivement ce média du site « ${asset.siteName} » ?`)) return
  deletingId.value = asset.id
  errorMessage.value = ''
  notice.value = ''
  try {
    await $fetch(`/api/admin/media/${asset.id}`, { method: 'DELETE' })
    media.value = media.value.filter(item => item.id !== asset.id)
    notice.value = 'Média supprimé.'
  } catch (error) {
    console.error('Impossible de supprimer ce média.', error)
    errorMessage.value = apiStatusMessage(error) || 'La suppression a échoué. Ce média est peut-être encore utilisé.'
  } finally {
    deletingId.value = ''
  }
}

onMounted(() => {
  if (session.user.value?.role === 'super_admin' || session.user.value?.role === 'admin') void loadMedia()
  else loading.value = false
})
</script>

<template>
  <main class="media-admin">
    <header class="media-header">
      <NuxtLink to="/admin" class="back-link"><UIcon name="i-lucide-arrow-left" />Retour au dashboard</NuxtLink>
      <span>MÉDIATHÈQUE</span>
    </header>
    <section class="media-content">
      <p class="eyebrow">GESTION DES FICHIERS</p>
      <h1 class="serif">Médiathèque <em>des sites</em></h1>
      <p class="intro">Retrouvez les images, vidéos et pistes rattachées aux sites accessibles par votre périmètre. Un média utilisé dans un chapitre doit d’abord être retiré de celui-ci.</p>
      <div class="media-toolbar">
        <label><span class="sr-only">Rechercher un média</span><UIcon name="i-lucide-search" /><input v-model="search" type="search" placeholder="Site, destinataire ou description"></label>
        <select v-model="kind" aria-label="Filtrer par type">
          <option value="all">Tous les types</option><option value="image">Images</option><option value="video">Vidéos</option><option value="audio">Audio</option>
        </select>
        <button type="button" class="quiet-button" :disabled="loading" @click="loadMedia"><UIcon name="i-lucide-refresh-cw" />Actualiser</button>
      </div>
      <p v-if="errorMessage" class="feedback feedback--error" role="alert">{{ errorMessage }}</p>
      <p v-if="notice" class="feedback feedback--success" role="status">{{ notice }}</p>
      <p v-if="loading" class="state" role="status">Chargement des médias…</p>
      <p v-else-if="session.user.value?.role !== 'super_admin' && session.user.value?.role !== 'admin'" class="state" role="alert">Cette rubrique est réservée aux comptes administrateurs.</p>
      <p v-else-if="!filteredMedia.length" class="state surface">{{ media.length ? 'Aucun média ne correspond à cette recherche.' : 'Aucun média n’est enregistré.' }}</p>
      <div v-else class="media-grid">
        <article v-for="asset in filteredMedia" :key="asset.id" class="media-card surface">
          <img v-if="asset.kind === 'image'" :src="asset.secureUrl" :alt="asset.altText || ''" loading="lazy">
          <video v-else-if="asset.kind === 'video'" :src="asset.secureUrl" controls playsinline preload="metadata" :aria-label="asset.altText || 'Aperçu vidéo'" />
          <div v-else class="audio-preview"><UIcon name="i-lucide-music-2" /><audio :src="asset.secureUrl" controls preload="none" /></div>
          <div class="media-info">
            <strong>{{ asset.altText || `${asset.kind.toUpperCase()} · ${asset.format.toUpperCase()}` }}</strong>
            <small>{{ asset.siteName }} · {{ asset.recipientName }}</small>
            <small>{{ (asset.bytes / 1024 / 1024).toFixed(1) }} Mio{{ asset.width && asset.height ? ` · ${asset.width} × ${asset.height}` : '' }}</small>
          </div>
          <button type="button" class="delete-button" :disabled="deletingId === asset.id" :aria-label="`Supprimer le média du site ${asset.siteName}`" @click="deleteAsset(asset)"><UIcon :name="deletingId === asset.id ? 'i-lucide-loader-circle' : 'i-lucide-trash-2'" />{{ deletingId === asset.id ? 'Suppression…' : 'Supprimer' }}</button>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.media-admin{min-height:100vh;background:var(--page);color:var(--ink)}.media-header{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:.9rem clamp(1rem,5vw,4rem);border-bottom:1px solid var(--line);background:var(--panel-solid)}.media-header>span{color:var(--gold);font-size:.55rem;letter-spacing:.16em}.back-link{display:inline-flex;align-items:center;gap:.4rem;color:var(--muted);font-size:.63rem}.back-link :deep(svg){width:.85rem}.media-content{width:min(68rem,100%);margin:0 auto;padding:clamp(1.6rem,5vw,3rem) 1rem}.eyebrow{margin:0;color:var(--gold);font-size:.58rem;font-weight:700;letter-spacing:.16em}h1{margin:.45rem 0;font-size:clamp(2rem,6vw,3.4rem);font-weight:500}h1 em{color:var(--gold-bright)}.intro{max-width:45rem;color:var(--muted);font-size:.69rem;line-height:1.65}.media-toolbar{display:flex;align-items:center;gap:.55rem;margin:1.2rem 0}.media-toolbar label{display:flex;min-height:2.5rem;flex:1;align-items:center;gap:.45rem;padding:0 .7rem;border:1px solid var(--line);border-radius:.65rem;background:var(--panel-solid);color:var(--muted)}.media-toolbar label :deep(svg){width:.85rem}.media-toolbar input{width:100%;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:.65rem}.media-toolbar select{min-height:2.5rem;padding:.5rem 2.1rem .5rem .7rem;border:1px solid var(--line);border-radius:.65rem;background:var(--panel-solid);color:var(--ink);font-size:.63rem}.quiet-button,.delete-button{display:inline-flex;min-height:2.45rem;align-items:center;justify-content:center;gap:.4rem;padding:.5rem .72rem;border:1px solid var(--line);border-radius:.62rem;background:transparent;color:var(--ink);font-size:.61rem;cursor:pointer}.quiet-button :deep(svg),.delete-button :deep(svg){width:.8rem}.quiet-button:disabled,.delete-button:disabled{opacity:.5;cursor:wait}.media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,16rem),1fr));gap:.8rem}.media-card{display:grid;min-width:0;gap:.65rem;padding:.7rem}.media-card>img,.media-card>video{width:100%;height:12rem;object-fit:cover;border-radius:.55rem;background:var(--page-soft)}.media-info{display:grid;min-width:0;gap:.18rem}.media-info strong{overflow:hidden;font-size:.66rem;text-overflow:ellipsis;white-space:nowrap}.media-info small{color:var(--muted);font-size:.56rem}.delete-button{justify-self:start;color:var(--danger)}.audio-preview{display:flex;min-height:8rem;align-items:center;justify-content:center;gap:.5rem;border-radius:.55rem;background:var(--page-soft);color:var(--gold)}.audio-preview :deep(svg){width:1.4rem}.audio-preview audio{max-width:75%}.state{padding:1rem;color:var(--muted);font-size:.68rem}.feedback{padding:.7rem;border:1px solid var(--line);border-radius:.6rem;font-size:.63rem}.feedback--error{color:var(--danger)}.feedback--success{color:var(--green)}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(max-width:600px){.media-toolbar{align-items:stretch;flex-wrap:wrap}.media-toolbar label{flex-basis:100%}.media-toolbar select,.media-toolbar button{flex:1}.media-card>img,.media-card>video{height:10rem}}
</style>

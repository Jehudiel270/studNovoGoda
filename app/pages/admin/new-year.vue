<script setup lang="ts">
import { newYearDefaults, newYearRanges, type NewYearSettings } from '~~/shared/new-year'
definePageMeta({ middleware: 'admin-auth' })
const { data: sites } = await useFetch<{ id: string, recipientName?: string, displayName?: string, code?: string }[]>('/api/admin/new-year/sites')
const id = ref(''), message = ref('')
const form = ref<Record<string, string | number | boolean>>({ ...newYearDefaults })
const busy = ref(false)
let siteLoadGeneration = 0
const labels: Record<keyof NewYearSettings, string> = {
  enabled: 'Activer le nouvel an', date: 'Date de la fête (minuit)', accent: 'Couleur (#rrggbb, vide = thème)', snow: 'Neige à l’écran', countdown: 'Compte à rebours',
  fireworks: 'Feux d’artifice', sound: 'Sons', globe: 'Boule à neige 3D', globeSnow: 'Flocons dans la boule', tree: 'Sapin à photos', game: 'Tournée de minuit',
  gameGifts: 'Cadeaux par partie', gameSpeed: 'Vitesse du jeu', frost: 'Vitre givrée', garland: 'Guirlande du prénom', village: 'Village à rallumer', capsule: 'Capsule de vœux', card: 'Carte à télécharger', share: 'Partage', secretMessage: 'Message secret révélé à minuit', ghost: 'Duel contre un fantôme', guestbook: 'Livre d’or (messages modérés)', retro: 'Rétrospective 2026 (une ligne par moment)', aurora: 'Aurore boréale', cities: 'Tour du monde de minuit', fortune: 'Biscuit porte-bonheur', fortunes: 'Prédictions (une par ligne)', wheelOn: 'Roue des résolutions', wheel: 'Résolutions (une par ligne)', lantern: 'Lanterne à vœu', painter: 'Peinture de feux d’artifice', music: 'Carillon', booth: 'Photomaton', boxes: 'Coffrets surprises', toast: 'Trinquer'
}
const entries = ref<{ id: string, author: string, message: string, approved: boolean }[]>([])
watch(id, async (value) => {
  const generation = ++siteLoadGeneration
  if (!value) return
  busy.value = true
  message.value = 'Chargement…'
  try {
    const [settings, guestbook] = await Promise.all([
      $fetch<Record<string, string | number | boolean>>(`/api/admin/sites/${value}/new-year`),
      $fetch<typeof entries.value>(`/api/admin/sites/${value}/guestbook`)
    ])
    if (generation !== siteLoadGeneration) return
    form.value = settings
    entries.value = guestbook
    message.value = ''
  } catch (error) {
    if (generation !== siteLoadGeneration) return
    console.error('Impossible de charger les réglages du nouvel an et le livre d’or.', error)
    message.value = 'Les réglages n’ont pas pu être chargés. Réessayez.'
  } finally {
    if (generation === siteLoadGeneration) busy.value = false
  }
})
async function moderate(entry: string, action: 'approve' | 'delete') {
  busy.value = true
  message.value = ''
  try {
    entries.value = await $fetch(`/api/admin/sites/${id.value}/guestbook`, { method: 'PATCH', body: { entry, action } })
    message.value = action === 'approve' ? 'Message publié.' : 'Message supprimé.'
  } catch (error) {
    console.error('Impossible de modérer ce message du livre d’or.', error)
    message.value = 'La modération a échoué. Réessayez.'
  } finally {
    busy.value = false
  }
}
async function save() {
  busy.value = true
  message.value = ''
  try {
    form.value = await $fetch(`/api/admin/sites/${id.value}/new-year`, { method: 'PUT', body: form.value })
    message.value = 'Enregistré.'
  } catch (error) {
    console.error('Impossible d’enregistrer les réglages du nouvel an.', error)
    message.value = 'Enregistrement refusé. Vérifiez les droits sur ce site et réessayez.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main style="max-width:34rem;margin:2rem auto;padding:1rem;display:grid;gap:.7rem">
    <h1>Réglages nouvel an</h1>
    <select v-model="id" aria-label="Site"><option value="" disabled>Choisir un site</option><option v-for="s in sites" :key="s.id" :value="s.id">{{ s.recipientName || s.displayName || s.code || s.id }}</option></select>
    <template v-if="id">
      <label v-for="(d, k) in newYearDefaults" :key="k" style="display:flex;justify-content:space-between;gap:1rem">
        <span>{{ labels[k] }}</span>
        <input v-if="typeof d === 'boolean'" v-model="form[k]" type="checkbox">
        <span v-else-if="typeof d === 'number'"><input v-model.number="form[k]" type="range" :min="newYearRanges[k]![0]" :max="newYearRanges[k]![1]" :step="newYearRanges[k]![2]"> {{ form[k] }}</span>
        <textarea v-else-if="['secretMessage', 'retro', 'fortunes', 'wheel'].includes(k)" v-model="(form[k] as string)" rows="4" maxlength="2000" />
        <input v-else v-model="form[k]" :type="k === 'date' ? 'date' : 'text'">
      </label>
      <button :disabled="busy" @click="save">{{ busy ? 'Enregistrement…' : 'Enregistrer' }}</button>
      <p v-for="e in entries" :key="e.id">{{ e.approved ? '✓' : '⏳' }} <b>{{ e.author }}</b> : {{ e.message }} <button v-if="!e.approved" :disabled="busy" @click="moderate(e.id, 'approve')">Publier</button> <button :disabled="busy" @click="moderate(e.id, 'delete')">Supprimer</button></p>
      <p role="status">{{ message }}</p>
    </template>
    <NuxtLink to="/admin">Retour au tableau de bord</NuxtLink>
  </main>
</template>

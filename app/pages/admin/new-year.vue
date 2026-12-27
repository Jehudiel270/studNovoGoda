<script setup lang="ts">
import { newYearDefaults, newYearRanges, type NewYearSettings } from '~~/shared/new-year'
definePageMeta({ middleware: 'admin-auth' })
const { data: sites } = await useFetch<{ id: string, recipientName?: string, displayName?: string, code?: string }[]>('/api/admin/new-year/sites')
const id = ref(''), message = ref('')
const form = ref<Record<string, string | number | boolean>>({ ...newYearDefaults })
const busy = ref(false)
let siteLoadGeneration = 0
const settingGroups: { title: string, description: string, keys: (keyof NewYearSettings)[] }[] = [
  { title: 'Activation et date', description: 'Choisissez quand l’expérience devient disponible.', keys: ['enabled', 'date', 'accent'] },
  { title: 'Ambiance de minuit', description: 'Réglez les effets visibles autour du compte à rebours.', keys: ['snow', 'countdown', 'fireworks', 'sound', 'globe', 'globeSnow', 'tree'] },
  { title: 'Jeu de minuit', description: 'Configurez la partie proposée au passage à la nouvelle année.', keys: ['game', 'gameGifts', 'gameSpeed'] },
  { title: 'Surprises et interactions', description: 'Activez uniquement les scènes utiles au destinataire.', keys: ['frost', 'garland', 'village', 'capsule', 'card', 'share', 'ghost', 'guestbook', 'aurora', 'cities', 'fortune', 'lantern', 'painter', 'music', 'booth', 'boxes', 'toast'] },
  { title: 'Contenus personnels', description: 'Ces textes apparaissent uniquement dans les scènes activées.', keys: ['secretMessage', 'retro', 'fortunes', 'wheelOn', 'wheel'] }
]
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

function resetDefaults() {
  form.value = { ...newYearDefaults }
  message.value = 'Valeurs par défaut restaurées. Enregistrez pour appliquer.'
}
</script>

<template>
  <main class="new-year-page">
    <header class="new-year-header">
      <NuxtLink to="/admin" class="back-link"><UIcon name="i-lucide-arrow-left" />Retour au tableau de bord</NuxtLink>
      <span>EXPÉRIENCE NOUVEL AN</span>
    </header>

    <section class="new-year-content">
      <p class="eyebrow">RÉGLAGES DU SITE</p>
      <h1>Préparez <em>le passage à minuit.</em></h1>
      <p class="intro">Choisissez un site, activez les scènes utiles, puis enregistrez. Chaque réglage peut être rétabli aux valeurs par défaut avant la sauvegarde.</p>

      <div class="site-picker surface">
        <label for="new-year-site">Site à régler</label>
        <select id="new-year-site" v-model="id" class="field-control">
          <option value="" disabled>Choisir un site</option>
          <option v-for="site in sites ?? []" :key="site.id" :value="site.id">{{ site.recipientName || site.displayName || site.code || site.id }}</option>
        </select>
      </div>

      <div v-if="id" class="settings-layout">
        <section class="settings-panel surface">
          <header class="settings-panel__heading">
            <div><h2>Scènes et contenus</h2><p>Les sections fermées restent disponibles pour modifier rapidement un réglage.</p></div>
            <button type="button" class="quiet-button" :disabled="busy" @click="resetDefaults"><UIcon name="i-lucide-rotate-ccw" />Valeurs par défaut</button>
          </header>

          <details v-for="(group, groupIndex) in settingGroups" :key="group.title" class="setting-group" :open="groupIndex === 0">
            <summary>
              <span><strong>{{ group.title }}</strong><small>{{ group.description }}</small></span>
              <UIcon name="i-lucide-chevron-down" />
            </summary>
            <div class="setting-group__fields">
              <label v-for="key in group.keys" :key="key" class="setting-row">
                <span class="setting-row__copy"><strong>{{ labels[key] }}</strong><small>{{ key === 'enabled' ? 'Active toute l’expérience sur ce site.' : key === 'date' ? 'Le minuit est calculé dans le fuseau du destinataire.' : key === 'accent' ? 'Laissez vide pour utiliser les couleurs du thème.' : '' }}</small></span>
                <input v-if="typeof newYearDefaults[key] === 'boolean'" v-model="form[key]" type="checkbox">
                <span v-else-if="typeof newYearDefaults[key] === 'number'" class="range-control">
                  <input v-model.number="form[key]" type="range" :min="newYearRanges[key]![0]" :max="newYearRanges[key]![1]" :step="newYearRanges[key]![2]">
                  <output>{{ form[key] }}</output>
                </span>
                <textarea v-else-if="['secretMessage', 'retro', 'fortunes', 'wheel'].includes(key)" v-model="(form[key] as string)" rows="4" maxlength="2000" />
                <input v-else v-model="form[key]" :type="key === 'date' ? 'date' : 'text'" :placeholder="key === 'accent' ? '#0066ff ou vide pour le thème' : undefined">
              </label>
            </div>
          </details>

          <div class="settings-actions">
            <button type="button" class="primary-button" :disabled="busy" @click="save"><UIcon :name="busy ? 'i-lucide-loader-circle' : 'i-lucide-save'" :class="{ 'is-spinning': busy }" />{{ busy ? 'Enregistrement…' : 'Enregistrer les réglages' }}</button>
            <p v-if="message" role="status">{{ message }}</p>
          </div>
        </section>

        <aside class="guestbook-panel surface">
          <header><UIcon name="i-lucide-message-circle-heart" /><div><h2>Livre d’or</h2><p>Publiez ou retirez les messages reçus.</p></div></header>
          <p v-if="!entries.length" class="guestbook-empty">Aucun message en attente.</p>
          <article v-for="entry in entries" :key="entry.id" class="guestbook-entry">
            <div><strong>{{ entry.author }}</strong><span>{{ entry.approved ? 'Publié' : 'À modérer' }}</span></div>
            <p>{{ entry.message }}</p>
            <footer>
              <button v-if="!entry.approved" type="button" class="quiet-button" :disabled="busy" @click="moderate(entry.id, 'approve')">Publier</button>
              <button type="button" class="danger-button" :disabled="busy" @click="moderate(entry.id, 'delete')">Supprimer</button>
            </footer>
          </article>
        </aside>
      </div>

      <p v-else class="empty-selection"><UIcon name="i-lucide-pointer" />Sélectionnez un site pour afficher ses réglages.</p>
    </section>
  </main>
</template>

<style scoped>
.new-year-page{min-height:100vh;background:var(--page);color:var(--ink)}.new-year-page .surface{background:var(--panel-solid);color:var(--ink)}.new-year-header{position:sticky;top:0;z-index:5;display:flex;height:4rem;align-items:center;justify-content:space-between;padding:0 clamp(1rem,5vw,4rem);border-bottom:1px solid var(--line);background:rgba(13,16,24,.92);backdrop-filter:blur(16px)}.new-year-header>span{color:#73a8ff;font-size:.58rem;font-weight:750;letter-spacing:.16em}.back-link{display:inline-flex;align-items:center;gap:.45rem;color:var(--muted);font-size:.68rem}.back-link :deep(svg){width:.9rem}.new-year-content{width:min(72rem,100%);margin:0 auto;padding:clamp(2rem,6vw,4.5rem) 1rem}.eyebrow{margin:0;color:#73a8ff;font-size:.62rem;font-weight:800;letter-spacing:.17em}.new-year-content h1{margin:.55rem 0;font-size:clamp(2.2rem,6vw,4.2rem);font-weight:500;line-height:1}.new-year-content h1 em{color:#73a8ff;font-weight:500}.intro{max-width:44rem;margin:.7rem 0 1.4rem;color:var(--muted);font-size:.72rem;line-height:1.7}.site-picker{display:grid;grid-template-columns:auto minmax(14rem,24rem);align-items:center;gap:1rem;padding:.85rem 1rem}.site-picker label{font-size:.68rem;font-weight:700}.field-control{width:100%;min-height:2.55rem;padding:.6rem .72rem;border:1px solid var(--line);border-radius:.62rem;background:var(--page-soft);color:var(--ink)}.settings-layout{display:grid;grid-template-columns:minmax(0,1fr) 19rem;align-items:start;gap:1rem;margin-top:1rem}.settings-panel,.guestbook-panel{padding:1.1rem}.settings-panel__heading{display:flex;align-items:flex-start;justify-content:space-between;gap:.8rem;margin-bottom:.8rem}.settings-panel__heading h2,.guestbook-panel h2{margin:0;font-size:.86rem}.settings-panel__heading p,.guestbook-panel p{margin:.3rem 0 0;color:var(--muted);font-size:.62rem}.quiet-button,.primary-button,.danger-button{display:inline-flex;min-height:2.35rem;align-items:center;justify-content:center;gap:.45rem;padding:.48rem .7rem;border:1px solid var(--line);border-radius:.62rem;background:transparent;color:var(--ink);font-size:.62rem;font-weight:700;cursor:pointer}.primary-button{border-color:#0066ff;background:#0066ff;color:#fff}.danger-button{border-color:rgba(239,130,144,.28);color:#ef8290}.setting-group{margin-top:.55rem;border:1px solid var(--line);border-radius:.72rem;background:var(--page-soft)}.setting-group summary{display:flex;align-items:center;justify-content:space-between;gap:.7rem;padding:.82rem;cursor:pointer;list-style:none}.setting-group summary::-webkit-details-marker{display:none}.setting-group summary span{display:grid;gap:.22rem}.setting-group summary strong{font-size:.68rem}.setting-group summary small{color:var(--muted);font-size:.56rem}.setting-group summary :deep(svg){width:.9rem;color:#73a8ff;transition:transform .18s ease}.setting-group[open] summary :deep(svg){transform:rotate(180deg)}.setting-group__fields{display:grid;gap:.55rem;padding:.65rem;border-top:1px solid var(--line)}.setting-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(10rem,18rem);align-items:center;gap:.8rem;padding:.55rem}.setting-row__copy{display:grid;gap:.22rem}.setting-row__copy strong{font-size:.64rem}.setting-row__copy small{min-height:.7rem;color:var(--muted);font-size:.54rem}.setting-row input:not([type=checkbox]),.setting-row textarea{width:100%;min-height:2.35rem;padding:.55rem .65rem;border:1px solid var(--line);border-radius:.55rem;background:var(--panel-solid);color:var(--ink)}.setting-row input[type=checkbox]{width:1.15rem;height:1.15rem;accent-color:#0066ff}.setting-row textarea{resize:vertical}.range-control{display:grid;grid-template-columns:1fr 3.2rem;align-items:center;gap:.55rem}.range-control input{accent-color:#0066ff}.range-control output{padding:.28rem;border:1px solid var(--line);border-radius:.45rem;color:#73a8ff;font-size:.58rem;text-align:center}.settings-actions{display:flex;align-items:center;justify-content:flex-end;gap:.75rem;margin-top:.9rem}.settings-actions p{margin:0;color:#73a8ff;font-size:.58rem}.guestbook-panel>header{display:flex;gap:.65rem}.guestbook-panel>header> :deep(svg){width:1.15rem;color:#73a8ff}.guestbook-empty,.empty-selection{margin:1rem 0;color:var(--muted);font-size:.66rem}.guestbook-entry{display:grid;gap:.45rem;margin-top:.75rem;padding:.75rem;border:1px solid var(--line);border-radius:.65rem;background:var(--page-soft)}.guestbook-entry>div{display:flex;justify-content:space-between;gap:.5rem}.guestbook-entry strong{font-size:.62rem}.guestbook-entry span{color:#73a8ff;font-size:.52rem}.guestbook-entry p{margin:0;font-size:.61rem;line-height:1.45}.guestbook-entry footer{display:flex;justify-content:flex-end;gap:.35rem}.empty-selection{display:flex;align-items:center;gap:.45rem;padding:1.2rem;border:1px dashed var(--line);border-radius:.72rem}.empty-selection :deep(svg){width:.9rem;color:#73a8ff}.is-spinning{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(max-width:850px){.settings-layout{grid-template-columns:1fr}.guestbook-panel{order:2}}@media(max-width:600px){.new-year-header{padding-inline:1rem}.new-year-header>span{display:none}.new-year-content{padding-inline:.85rem}.site-picker{grid-template-columns:1fr}.settings-panel__heading{align-items:flex-start;flex-direction:column}.setting-row{grid-template-columns:1fr}.settings-actions{align-items:stretch;flex-direction:column}.settings-actions>*{width:100%}}
</style>

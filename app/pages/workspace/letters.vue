<script setup lang="ts">
definePageMeta({ middleware: 'admin-auth' })

const alphabet = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index))
const languages = [
  ['fr','Français'],['en','English'],['es','Español'],['pt','Português'],['de','Deutsch'],['it','Italiano'],['nl','Nederlands'],['pl','Polski'],['ru','Русский'],['uk','Українська'],['tr','Türkçe'],['ar','العربية'],['hi','हिन्दी'],['zh','简体中文'],['ja','日本語'],['ko','한국어'],['sw','Kiswahili']
] as const
const selectedLanguage = ref('fr')
const meaningsByLanguage = ref<Record<string, Record<string, string>>>({})
const meanings = ref<Record<string, string>>(Object.fromEntries(alphabet.map(letter => [letter, ''])))
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

useSeoMeta({
  title: 'Dictionnaire des lettres — Studio de Vœux',
  description: 'Définissez les significations proposées par défaut dans les chapitres Lettres.'
})

async function loadMeanings() {
  loading.value = true
  errorMessage.value = ''
  try {
    const response = await $fetch<{ meanings: Record<string, string>, meaningsByLanguage: Record<string, Record<string, string>> }>('/api/admin/letters')
    meaningsByLanguage.value = response.meaningsByLanguage
    meanings.value = Object.fromEntries(alphabet.map(letter => [letter, response.meanings[letter] ?? '']))
  } catch (error) {
    console.error('Impossible de charger le dictionnaire des lettres.', error)
    errorMessage.value = 'Le dictionnaire n’a pas pu être chargé. Réessayez.'
  } finally {
    loading.value = false
  }

}

function changeLanguage(language: string) {
  selectedLanguage.value = language
  const selected = meaningsByLanguage.value[language] ?? {}
  meanings.value = Object.fromEntries(alphabet.map(letter => [letter, selected[letter] ?? '']))
}

async function saveMeanings() {
  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''
  try {
    const response = await $fetch<{ meanings: Record<string, string>, meaningsByLanguage: Record<string, Record<string, string>> }>('/api/admin/letters', {
      method: 'PUT',
      body: { language: selectedLanguage.value, meanings: meanings.value }
    })
    meaningsByLanguage.value = response.meaningsByLanguage
    meanings.value = Object.fromEntries(alphabet.map(letter => [letter, response.meanings[letter] ?? '']))
    successMessage.value = 'Le dictionnaire et ses valeurs par défaut sont enregistrés.'
  } catch (error) {
    console.error('Impossible d’enregistrer le dictionnaire des lettres.', error)
    errorMessage.value = 'Le dictionnaire n’a pas été enregistré. Vérifiez les champs et réessayez.'
  } finally {
    saving.value = false
  }
}

onMounted(loadMeanings)
</script>

<template>
  <main class="letters-admin">
    <header class="letters-admin__topbar">
      <NuxtLink to="/workspace" class="letters-admin__back"><UIcon name="i-lucide-arrow-left" />Tableau de bord</NuxtLink>
      <NuxtLink to="/workspace/sites/new" class="primary-button"><UIcon name="i-lucide-plus" />Créer un site</NuxtLink>
    </header>

    <section class="letters-admin__shell">
      <p class="letters-admin__eyebrow">OUTILS DE CRÉATION</p>
      <h1>Votre dictionnaire <em>A–Z</em></h1>
      <p class="letters-admin__intro">Ces propositions sont préremplies dans les chapitres Lettres. Chaque site peut ensuite remplacer librement le texte d’une lettre sans modifier vos valeurs par défaut.</p>
      <label class="letters-admin__language">Langue du dictionnaire
        <select v-model="selectedLanguage" @change="changeLanguage(($event.target as HTMLSelectElement).value)">
          <option v-for="[value, label] in languages" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>

      <p v-if="loading" class="letters-admin__state" role="status"><UIcon name="i-lucide-loader-circle" />Chargement du dictionnaire…</p>
      <form v-else class="letters-admin__form surface" @submit.prevent="saveMeanings">
        <div class="letters-admin__grid">
          <label v-for="letter in alphabet" :key="letter" class="letters-admin__entry">
            <span>{{ letter }}</span>
            <textarea v-model="meanings[letter]" maxlength="800" rows="2" :aria-label="`Signification par défaut de la lettre ${letter}`" :placeholder="`Une qualité qui commence par ${letter}…`" />
            <small>{{ meanings[letter]?.length ?? 0 }}/800</small>
          </label>
        </div>
        <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
        <p v-if="successMessage" class="form-success" role="status"><UIcon name="i-lucide-circle-check" />{{ successMessage }}</p>
        <footer>
          <NuxtLink to="/workspace" class="quiet-button">Retour</NuxtLink>
          <button type="submit" class="primary-button" :disabled="saving"><UIcon :name="saving ? 'i-lucide-loader-circle' : 'i-lucide-save'" :class="{ 'is-spinning': saving }" />{{ saving ? 'Enregistrement…' : 'Enregistrer le dictionnaire' }}</button>
        </footer>
      </form>
    </section>
  </main>
</template>

<style scoped>
.letters-admin{min-height:100vh;background:var(--page,#040b18);color:var(--ink,#f4eee5)}
.letters-admin__topbar{position:sticky;z-index:2;top:0;display:flex;min-height:4rem;align-items:center;justify-content:space-between;gap:.8rem;padding:.6rem clamp(1rem,4vw,3rem);border-bottom:1px solid var(--line,rgba(255,255,255,.1));background:color-mix(in srgb,var(--panel-solid) 92%,transparent);backdrop-filter:blur(16px)}
.letters-admin__topbar :deep(svg){width:.9rem}
.letters-admin__back{display:flex;align-items:center;gap:.4rem;color:var(--muted);font-size:.7rem;text-decoration:none}
.letters-admin__shell{width:min(68rem,100%);margin:0 auto;padding:clamp(1.5rem,5vw,3.5rem) 1rem 5rem}
.letters-admin__eyebrow{margin:0;color:#0066ff;font-size:.58rem;font-weight:700;letter-spacing:.16em}
.letters-admin h1{margin:.5rem 0;font:500 clamp(2rem,5vw,3.4rem)/1.05 var(--font-display,serif)}
.letters-admin h1 em{color:#73a8ff;font-weight:500}
.letters-admin__intro{max-width:48rem;margin:0 0 1.4rem;color:var(--muted);font-size:.75rem;line-height:1.7}
.letters-admin__language{display:grid;max-width:18rem;gap:.35rem;margin-bottom:1rem;color:var(--muted);font-size:.62rem}.letters-admin__language select{min-height:2.45rem;padding:.55rem .65rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background);color:var(--ink);font:inherit}
.letters-admin__form{display:grid;gap:1rem;padding:clamp(.8rem,2.5vw,1.4rem)}
.letters-admin__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem}
.letters-admin__entry{display:grid;grid-template-columns:2rem minmax(0,1fr) auto;align-items:center;gap:.5rem;padding:.5rem;border:1px solid var(--line);border-radius:.7rem;background:var(--panel)}
.letters-admin__entry>span{display:grid;width:1.8rem;height:1.8rem;place-items:center;border:1px solid rgba(0,102,255,.3);border-radius:.55rem;color:#73a8ff;font:600 .85rem var(--font-display,serif)}
.letters-admin__entry textarea{width:100%;min-width:0;min-height:2.4rem;resize:vertical;padding:.45rem;border:1px solid var(--line);border-radius:.45rem;background:var(--field-background);color:var(--ink);font:inherit;font-size:.64rem;line-height:1.45}
.letters-admin__entry textarea:focus{outline:2px solid rgba(0,102,255,.5);outline-offset:1px}
.letters-admin__entry small{align-self:end;color:var(--muted);font-size:.48rem}
.letters-admin__form footer{display:flex;justify-content:flex-end;gap:.6rem}
.letters-admin__state{display:flex;align-items:center;gap:.5rem;color:var(--muted);font-size:.7rem}
.letters-admin__state :deep(svg){width:1rem;animation:spin 1s linear infinite}
.form-error,.form-success{margin:0;font-size:.67rem}.form-error{color:var(--danger)}.form-success{display:flex;align-items:center;gap:.4rem;color:var(--green)}
.form-success :deep(svg){width:.9rem}
.is-spinning{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:600px){.letters-admin__grid{grid-template-columns:1fr}.letters-admin__form footer{flex-direction:column-reverse}.letters-admin__form footer>*{justify-content:center}}
@media(prefers-reduced-motion:reduce){.is-spinning,.letters-admin__state :deep(svg){animation:none}}
</style>

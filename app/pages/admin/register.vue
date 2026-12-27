<script setup lang="ts">
definePageMeta({ middleware: 'admin-auth' })

const displayName = ref('')
const email = ref('')
const password = ref('')
const confirmation = ref('')
const submitting = ref(false)
const errorMessage = ref('')
const { data: registrationStatus, pending: checking, error: statusError } = await useFetch<{ open: boolean }>('/api/auth/registration-status')
const registrationOpen = computed(() => registrationStatus.value?.open === true)

useSeoMeta({
  title: 'Créer un compte — Studio de Vœux',
  description: 'Créez un compte créateur et vos propres sites-cadeaux.',
  robots: 'noindex, nofollow'
})

function messageFromError(error: unknown) {
  if (!error || typeof error !== 'object') return ''
  const fetchError = error as { data?: { statusMessage?: unknown }, statusMessage?: unknown }
  if (typeof fetchError.data?.statusMessage === 'string') return fetchError.data.statusMessage
  if (typeof fetchError.statusMessage === 'string') return fetchError.statusMessage
  return ''
}

async function register() {
  errorMessage.value = ''
  if (password.value !== confirmation.value) {
    errorMessage.value = 'Les deux mots de passe ne correspondent pas.'
    return
  }

  submitting.value = true
  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: { displayName: displayName.value, email: email.value, password: password.value }
    })
    password.value = ''
    confirmation.value = ''
    await navigateTo('/admin/login?created=1', { replace: true })
  } catch (error) {
    console.error('Impossible de créer le compte créateur.', error)
    errorMessage.value = messageFromError(error) || 'Le compte n’a pas pu être créé. Réessayez.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="register-page">
    <section class="register-card surface">
      <NuxtLink to="/admin/login" class="register-brand"><UIcon name="i-lucide-sparkles" />STUDIO DE VŒUX</NuxtLink>
      <template v-if="checking">
        <p class="eyebrow">ACCÈS CRÉATEUR</p>
        <h1 class="serif">Vérification <em>des inscriptions.</em></h1>
      </template>
      <template v-else-if="statusError">
        <UIcon class="state-icon" name="i-lucide-cloud-alert" />
        <p class="eyebrow">INSCRIPTION INDISPONIBLE</p>
        <h1 class="serif">Le studio ne répond <em>pas pour le moment.</em></h1>
        <p>Impossible de vérifier l’ouverture des comptes. Réessayez plus tard ou utilisez votre invitation.</p>
      </template>
      <template v-else-if="!registrationOpen">
        <UIcon class="state-icon" name="i-lucide-lock-keyhole" />
        <p class="eyebrow">ACCÈS SUR INVITATION</p>
        <h1 class="serif">Les inscriptions <em>sont fermées.</em></h1>
        <p>Un super-administrateur peut ouvrir temporairement la création de comptes. Vous pouvez aussi rejoindre le studio avec un lien d’invitation.</p>
      </template>
      <template v-else>
        <p class="eyebrow">CRÉER SES PROPRES SITES</p>
        <h1 class="serif">Votre espace <em>de création.</em></h1>
        <p>Créez un compte pour concevoir, modifier et publier vos propres sites-cadeaux.</p>
        <form class="register-form" @submit.prevent="register">
          <label class="field-label">Nom affiché<input v-model="displayName" class="field-control" autocomplete="name" maxlength="120" required></label>
          <label class="field-label">Adresse e-mail<input v-model="email" class="field-control" type="email" autocomplete="email" maxlength="320" required></label>
          <label class="field-label">Mot de passe<input v-model="password" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" required><small>12 caractères minimum.</small></label>
          <label class="field-label">Confirmer le mot de passe<input v-model="confirmation" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" required></label>
          <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
          <button class="primary-button" type="submit" :disabled="submitting"><UIcon :name="submitting ? 'i-lucide-loader-circle' : 'i-lucide-user-round-plus'" :class="{ 'is-spinning': submitting }" />{{ submitting ? 'Création du compte…' : 'Créer mon compte' }}</button>
        </form>
      </template>
      <NuxtLink to="/admin/login" class="back-link"><UIcon name="i-lucide-arrow-left" />Retour à la connexion</NuxtLink>
    </section>
  </main>
</template>

<style scoped>
.register-page{display:grid;min-height:100vh;place-items:center;padding:1rem;background:radial-gradient(ellipse at 50% 20%,rgba(139,103,135,.16),transparent 34rem),var(--page);color:var(--ink)}.register-card{display:grid;width:min(29rem,100%);justify-items:center;gap:.8rem;padding:clamp(1.3rem,5vw,2.4rem);text-align:center}.register-brand{display:flex;align-items:center;gap:.45rem;margin-bottom:1.1rem;color:#b9b1a3;font-size:.56rem;font-weight:700;letter-spacing:.15em;text-decoration:none}.register-brand :deep(svg){width:.9rem;color:var(--gold)}.eyebrow{margin:0;color:var(--gold);font-size:.56rem;font-weight:700;letter-spacing:.16em}.register-card h1{margin:.05rem 0;font-size:clamp(1.8rem,5vw,2.4rem);font-weight:500}.register-card h1 em{color:var(--gold-bright)}.register-card>p:not(.eyebrow){margin:0;color:var(--muted);font-size:.7rem;line-height:1.6}.state-icon{width:1.8rem;color:var(--gold)}.register-form{display:grid;width:100%;gap:.85rem;margin-top:.35rem;text-align:left}.field-label{display:grid;gap:.35rem;color:#d4d0c8;font-size:.63rem}.field-control{width:100%;min-height:2.55rem;padding:.62rem .72rem;border:1px solid var(--line);border-radius:.62rem;background:rgba(7,9,15,.36);color:var(--ink);font-size:.7rem}.field-label small{color:var(--muted);font-size:.56rem}.form-error{margin:0;color:#ef9ca4;font-size:.63rem}.register-form .primary-button{width:100%;justify-content:center}.back-link{display:inline-flex;align-items:center;gap:.4rem;margin-top:.35rem;color:var(--muted);font-size:.63rem;text-decoration:none}.back-link :deep(svg){width:.8rem}.is-spinning{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.is-spinning{animation:none}}
</style>

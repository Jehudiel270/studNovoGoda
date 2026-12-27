<script setup lang="ts">
definePageMeta({ middleware: 'admin-auth' })

const email = ref('')
const password = ref('')
const code = ref('')
const pending = ref(false)
const errorMessage = ref('')
const registrationOpen = ref(false)
const registrationStatusLoaded = ref(false)
const registrationStatusError = ref('')
const route = useRoute()
const { fetch: refreshSession } = useUserSession()
const accountCreated = computed(() => route.query.created === '1')

useSeoMeta({
  title: 'Connexion — Studio de Vœux',
  description: 'Connectez-vous à votre espace Studio de Vœux.'
})

onMounted(async () => {
  try {
    const status = await $fetch<{ open: boolean }>('/api/auth/registration-status')
    registrationOpen.value = status.open
    registrationStatusLoaded.value = true
  } catch (error) {
    console.error('Impossible de vérifier si les inscriptions au studio sont ouvertes.', error)
    registrationStatusError.value = 'L’état des inscriptions n’a pas pu être vérifié. Réessayez plus tard.'
  }
})

async function signIn() {
  if (pending.value) return

  pending.value = true
  errorMessage.value = ''
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value, code: code.value }
    })
    password.value = ''
    code.value = ''
    await refreshSession()
    await navigateTo('/admin')
  } catch (error) {
    const response = error && typeof error === 'object'
      ? error as { status?: number, statusCode?: number }
      : {}
    const statusCode = response.statusCode ?? response.status
    const details = error && typeof error === 'object'
      ? error as { data?: { statusMessage?: unknown }, statusMessage?: unknown }
      : {}
    const serverMessage = details.data?.statusMessage ?? details.statusMessage
    errorMessage.value = statusCode === 429
      ? 'Trop de tentatives de connexion. Attendez quelques minutes avant de réessayer.'
      : statusCode === 401 && typeof serverMessage === 'string'
        ? serverMessage
        : statusCode === 401
          ? 'Adresse e-mail, mot de passe ou code incorrect.'
          : 'Le service de connexion est momentanément indisponible. Réessayez dans un instant.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-card surface">
      <NuxtLink to="/" class="login-brand">
        <span class="brand-mark"><UIcon name="i-lucide-sparkles" /></span>
        <span><strong>studio</strong><small>DE VŒUX · 2027</small></span>
      </NuxtLink>

      <div class="login-heading">
        <p class="eyebrow">ESPACE ADMINISTRATEUR</p>
        <h1 class="serif">Heureux de vous <em>revoir.</em></h1>
        <p>Connectez-vous pour retrouver vos sites-cadeaux.</p>
      </div>

      <form class="login-form" @submit.prevent="signIn">
        <p v-if="accountCreated" class="login-success" role="status">Votre compte est créé. Connectez-vous pour commencer.</p>
        <label class="field-label">
          Adresse e-mail
          <input v-model="email" class="field-control" type="email" autocomplete="username" required maxlength="320">
        </label>
        <label class="field-label">
          Mot de passe
          <input v-model="password" class="field-control" type="password" autocomplete="current-password" required maxlength="256">
        </label>
        <label class="field-label">
          Code d’authentification ou code de secours <span>(requis si activée)</span>
          <input v-model="code" class="field-control" type="text" autocomplete="one-time-code" maxlength="40">
        </label>
        <p v-if="errorMessage" class="login-error" role="alert">{{ errorMessage }}</p>
        <button class="primary-button login-submit" type="submit" :disabled="pending || !email || !password">
          <UIcon :name="pending ? 'i-lucide-loader-circle' : 'i-lucide-lock-keyhole'" :class="{ 'is-spinning': pending }" />
          {{ pending ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>
      <p v-if="registrationStatusError" class="login-note" role="status">{{ registrationStatusError }}</p>
      <p v-else-if="registrationStatusLoaded" class="login-note">Les inscriptions publiques sont fermées. Demandez au super-administrateur un accès nominatif ou un lien d’invitation. Les cadeaux publiés restent accessibles séparément.</p>
      <p class="login-note"><UIcon name="i-lucide-shield-check" />Connexion sécurisée à votre espace privé.</p>
    </section>
  </main>
</template>

<style scoped>
.login-page{display:grid;grid-template-columns:minmax(0,1fr);min-height:100vh;place-items:center;padding:1.25rem;background:radial-gradient(ellipse at 50% 20%,rgba(139,103,135,.17),transparent 34rem),var(--page)}
.login-card{width:100%;max-width:28rem;min-width:0;padding:clamp(1.4rem,5vw,2.4rem)}
.login-brand{display:flex;align-items:center;gap:.7rem;width:max-content}.brand-mark{display:grid;width:2.4rem;height:2.4rem;place-items:center;border:1px solid rgba(215,183,120,.42);border-radius:.85rem;background:rgba(215,183,120,.08);color:var(--gold-bright)}.login-brand strong{display:block;font-family:var(--font-display);font-size:1.18rem}.login-brand small{display:block;margin-top:.1rem;color:var(--muted);font-size:.57rem;letter-spacing:.18em}
.login-heading{margin:2.1rem 0 1.5rem}.login-heading .eyebrow{font-size:.58rem}.login-heading h1{margin:.6rem 0 .35rem;font-size:clamp(1.6rem,8vw,2.25rem);font-weight:500;letter-spacing:-.04em;line-height:1.1;overflow-wrap:anywhere}.login-heading h1 em{color:var(--gold-bright);font-weight:500}.login-heading>p:last-child{margin:0;color:var(--muted);font-size:.78rem}
.login-form{display:grid;gap:1rem}.login-error{margin:0;color:var(--danger);font-size:.72rem}.login-success{margin:0;color:#a7c7a6;font-size:.7rem}.login-submit{width:100%;margin-top:.3rem}.login-submit :deep(svg){width:.95rem}.register-link{display:flex;min-height:2.6rem;align-items:center;justify-content:center;gap:.45rem;margin-top:.85rem;border:1px solid rgba(215,183,120,.2);border-radius:.7rem;color:var(--gold-bright);font-size:.68rem;text-decoration:none}.register-link:hover{background:rgba(215,183,120,.08)}.register-link :deep(svg){width:.9rem}.is-spinning{animation:spin 1s linear infinite}.login-note{display:flex;align-items:center;justify-content:center;gap:.4rem;margin:1.25rem 0 0;color:var(--muted);font-size:.62rem}.login-note :deep(svg){width:.85rem;color:var(--green)}
@keyframes spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.is-spinning{animation:none}}
</style>

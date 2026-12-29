<script setup lang="ts">
const route = useRoute()
const token = computed(() => String(route.params.token ?? ''))
const displayName = ref('')
const email = ref('')
const temporaryPassword = ref('')
const password = ref('')
const confirmation = ref('')
const submitting = ref(false)
const errorMessage = ref('')
const invitationError = ref('')
const loadingInvitation = ref(true)
const invitation = ref<{
  inviteeName: string | null
  inviteeEmail: string | null
  requiresTemporaryPassword: boolean
  expiresAt: string
  permissions: {
    adminScopes?: string[]
    canCreateSites: boolean
    canEdit: boolean
    canPublish: boolean
    canManageMedia: boolean
  }
  siteName: string | null
} | null>(null)
const complete = ref(route.params.token === 'complete')

const permissionLabels = computed(() => {
  const permissions = invitation.value?.permissions
  if (!permissions) return []
  return [
    permissions.adminScopes !== undefined
      ? (permissions.adminScopes.length >= 8 ? 'Tous les périmètres administratifs' : 'Périmètres administratifs sélectionnés')
      : '',
    permissions.canCreateSites ? 'Créer vos propres sites' : '',
    permissions.canEdit ? 'Modifier le contenu' : '',
    permissions.canPublish ? 'Publier et gérer le lien' : '',
    permissions.canManageMedia ? 'Gérer les médias' : ''
  ].filter(Boolean)
})

useSeoMeta({ title: 'Accepter une invitation — STUDNOVOGODA', robots: 'noindex, nofollow' })
useHead({ meta: [{ name: 'referrer', content: 'no-referrer' }] })

onMounted(async () => {
  if (complete.value) {
    loadingInvitation.value = false
    return
  }
  try {
    const details = await $fetch<typeof invitation.value>(`/api/auth/invitations/${encodeURIComponent(token.value)}`)
    if (!details) throw new Error('Invitation details are empty.')
    invitation.value = details
    if (details.inviteeName) displayName.value = details.inviteeName
    if (details.inviteeEmail) email.value = details.inviteeEmail
  } catch (error) {
    console.error('Impossible de vérifier cette invitation.', error)
    invitationError.value = 'Cette invitation est invalide, déjà utilisée ou expirée. Demandez un nouveau lien à la personne qui vous a invitée.'
  } finally {
    loadingInvitation.value = false
  }
})

async function acceptInvitation() {
  errorMessage.value = ''
  if (password.value !== confirmation.value) {
    errorMessage.value = 'Les deux mots de passe ne correspondent pas.'
    return
  }

  submitting.value = true
  try {
    await $fetch(`/api/auth/invitations/${encodeURIComponent(token.value)}`, {
      method: 'POST',
      body: { displayName: displayName.value, email: email.value, password: password.value, temporaryPassword: temporaryPassword.value }
    })
    complete.value = true
    password.value = ''
    confirmation.value = ''
    temporaryPassword.value = ''
    await navigateTo('/workspace/invite/complete', { replace: true })
  } catch (error) {
    console.error('Impossible d’accepter cette invitation.', error)
    errorMessage.value = 'L’invitation a peut-être été révoquée ou utilisée, ou cette adresse possède déjà un compte.'
  } finally {
    submitting.value = false
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
</script>

<template>
  <main class="accept-page">
    <section class="accept-card surface">
      <NuxtLink to="/" class="brand"><UIcon name="i-lucide-sparkles" />STUDNOVOGODA</NuxtLink>
      <template v-if="complete">
        <UIcon class="success-icon" name="i-lucide-circle-check" />
        <p class="eyebrow">INVITATION ACCEPTÉE</p>
        <h1 class="serif">Bienvenue <em>dans le studio.</em></h1>
        <p>Votre compte administrateur est prêt. Connectez-vous pour accéder uniquement aux périmètres qui vous ont été attribués.</p>
        <NuxtLink to="/workspace/login" class="primary-button">Aller à la connexion<UIcon name="i-lucide-arrow-right" /></NuxtLink>
      </template>
      <template v-else-if="loadingInvitation">
        <UIcon class="loading-icon spin" name="i-lucide-loader-circle" />
        <p class="eyebrow">VÉRIFICATION</p>
        <h1 class="serif">Un instant <em>s’il vous plaît.</em></h1>
        <p role="status">Vérification de l’invitation et des droits associés…</p>
      </template>
      <template v-else-if="invitation">
        <p class="eyebrow">ACCÈS ADMINISTRATEUR PRIVÉ</p>
        <h1 class="serif">Rejoignez <em>le studio.</em></h1>
        <p v-if="invitation.inviteeName" class="addressed-to">Cette invitation est adressée à <strong>{{ invitation.inviteeName }}</strong>.</p>
        <p v-else>Cette invitation vous permet de rejoindre le studio.</p>
        <section class="invitation-details" aria-label="Droits associés à l’invitation">
          <strong>{{ invitation.permissions.adminScopes !== undefined ? 'Compte administrateur' : invitation.permissions.canCreateSites ? 'Accès créateur autonome' : `Accès au site ${invitation.siteName ?? ''}` }}</strong>
          <span v-for="permission in permissionLabels" :key="permission" class="permission-chip">{{ permission }}</span>
          <small>Ce lien expire le {{ formatDate(invitation.expiresAt) }} et ne peut être utilisé qu’une fois.</small>
        </section>
        <form class="accept-form" @submit.prevent="acceptInvitation">
          <label class="field-label">Nom affiché <span class="required">*</span><input v-model.trim="displayName" class="field-control" autocomplete="name" maxlength="120" required></label>
          <label class="field-label">Adresse e-mail <span class="required">*</span><input v-model.trim="email" class="field-control" type="email" autocomplete="email" maxlength="320" :readonly="Boolean(invitation.inviteeEmail)" required></label>
          <label v-if="invitation.requiresTemporaryPassword" class="field-label">Mot de passe temporaire <span class="required">*</span><input v-model="temporaryPassword" class="field-control" type="password" autocomplete="current-password" minlength="12" maxlength="256" required><small>Utilisez le mot de passe transmis séparément par la personne qui vous a invitée.</small></label>
          <label class="field-label">Mot de passe <span class="required">*</span><input v-model="password" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" required><small>12 caractères minimum.</small></label>
          <label class="field-label">Confirmer le mot de passe <span class="required">*</span><input v-model="confirmation" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" required></label>
          <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
          <button class="primary-button" type="submit" :disabled="submitting"><UIcon :name="submitting ? 'i-lucide-loader-circle' : 'i-lucide-user-round-plus'" :class="{ spin: submitting }" />{{ submitting ? 'Création du compte…' : 'Accepter l’invitation' }}</button>
        </form>
      </template>
      <template v-else>
        <UIcon class="error-icon" name="i-lucide-circle-alert" />
        <p class="eyebrow">LIEN INDISPONIBLE</p>
        <h1 class="serif">Invitation <em>non valide.</em></h1>
        <p role="alert">{{ invitationError }}</p>
        <NuxtLink to="/workspace/login" class="quiet-button">Retour à la connexion<UIcon name="i-lucide-arrow-right" /></NuxtLink>
      </template>
    </section>
  </main>
</template>

<style scoped>
.accept-page{display:grid;min-height:100vh;place-items:center;padding:1rem;background:radial-gradient(ellipse at 50% 20%,color-mix(in srgb,var(--rose) 12%,transparent),transparent 34rem),var(--page);color:var(--ink)}
.accept-card{display:grid;width:min(30rem,100%);justify-items:center;gap:.75rem;padding:clamp(1.3rem,5vw,2.4rem);text-align:center}
.brand{display:flex;align-items:center;gap:.45rem;margin-bottom:1.1rem;color:var(--muted);font-size:.56rem;font-weight:700;letter-spacing:.15em;text-decoration:none}.brand :deep(svg){width:.9rem;color:var(--gold)}.eyebrow{margin:0;color:var(--gold);font-size:.56rem;font-weight:700;letter-spacing:.16em}
.accept-card h1{margin:.15rem 0;font-size:clamp(1.8rem,5vw,2.4rem);font-weight:500}.accept-card h1 em{color:var(--gold-bright)}.accept-card>p:not(.eyebrow){margin:0;color:var(--muted);font-size:.7rem;line-height:1.6}.addressed-to strong{color:var(--ink)}.success-icon,.loading-icon,.error-icon{width:2rem}.success-icon{color:var(--green)}.loading-icon{color:var(--gold)}.error-icon{color:var(--danger)}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.invitation-details{display:flex;width:100%;flex-wrap:wrap;justify-content:center;gap:.45rem;padding:.8rem;border:1px solid var(--line);border-radius:.72rem;background:color-mix(in srgb,var(--panel) 65%,transparent)}.invitation-details>strong{width:100%;color:var(--ink);font-size:.66rem}.permission-chip{padding:.28rem .48rem;border:1px solid var(--line);border-radius:999px;color:var(--muted);font-size:.54rem}.invitation-details>small{width:100%;color:var(--muted);font-size:.54rem;line-height:1.5}
.accept-form{display:grid;width:100%;gap:.8rem;margin-top:.5rem;text-align:left}.field-label{display:grid;gap:.35rem;color:var(--ink);font-size:.63rem}.required{color:var(--danger);font-weight:700}.field-control{width:100%;min-height:2.55rem;padding:.62rem .72rem;border:1px solid var(--line);border-radius:.62rem;background:color-mix(in srgb,var(--page) 70%,transparent);color:var(--ink);font:inherit;font-size:.7rem}.field-control:focus-visible{outline:2px solid var(--gold);outline-offset:2px}.field-label small{color:var(--muted);font-size:.56rem}.form-error{margin:0;color:#ef9ca4;font-size:.63rem}.accept-form .primary-button,.accept-card>.primary-button{width:100%;justify-content:center}.primary-button,.quiet-button{display:inline-flex;min-height:2.5rem;align-items:center;justify-content:center;gap:.45rem;padding:.58rem .85rem;border:1px solid transparent;border-radius:.65rem;background:var(--gold);color:var(--ink);font-size:.64rem;font-weight:650;text-decoration:none;cursor:pointer}.primary-button:disabled{opacity:.6;cursor:wait}.quiet-button{border-color:var(--line);background:transparent;color:var(--ink)}.primary-button :deep(svg),.quiet-button :deep(svg){width:.9rem}
@media(prefers-reduced-motion:reduce){.spin{animation:none}}
</style>

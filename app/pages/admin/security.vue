<script setup lang="ts">
definePageMeta({ middleware: 'admin-auth' })

type SecurityStatus = { enabled: boolean, recoveryCodesRemaining: number, setupPending: boolean }
type TotpResponse = { message: string, secret?: string, otpauthUrl?: string, recoveryCodes?: string[] }
type SecurityAction = 'setup' | 'enable' | 'recovery' | 'disable'

const status = ref<SecurityStatus | null>(null)
const password = ref('')
const code = ref('')
const setup = ref<{ secret: string, otpauthUrl: string } | null>(null)
const recoveryCodes = ref<string[]>([])
const busy = ref<SecurityAction | ''>('')
const message = ref('')
const errorMessage = ref('')

async function loadStatus() {
  try {
    status.value = await $fetch<SecurityStatus>('/api/admin/security/totp')
  } catch (error) {
    console.error('Impossible de charger le statut de la double authentification.', error)
    errorMessage.value = 'Le statut de sécurité du compte n’a pas pu être chargé.'
  }
}

onMounted(() => void loadStatus())

function statusMessage(error: unknown) {
  if (!error || typeof error !== 'object') return ''
  const details = error as { data?: { statusMessage?: unknown }, statusMessage?: unknown }
  const candidate = details.data?.statusMessage ?? details.statusMessage
  return typeof candidate === 'string' ? candidate : ''
}

async function run(action: SecurityAction) {
  if (busy.value) return
  busy.value = action
  message.value = ''
  errorMessage.value = ''
  try {
    const result = await $fetch<TotpResponse>('/api/admin/security/totp', {
      method: 'POST',
      body: { action, password: password.value, code: code.value }
    })
    message.value = result.message
    setup.value = result.secret && result.otpauthUrl
      ? { secret: result.secret, otpauthUrl: result.otpauthUrl }
      : null
    recoveryCodes.value = result.recoveryCodes ?? []
    password.value = ''
    code.value = ''
    await loadStatus()
  } catch (error) {
    console.error(`Impossible d’appliquer l’action de sécurité « ${action} ».`, error)
    errorMessage.value = statusMessage(error) || 'Cette action de sécurité a échoué. Réessayez.'
  } finally {
    busy.value = ''
  }
}

async function copyRecoveryCodes() {
  try {
    await navigator.clipboard.writeText(recoveryCodes.value.join('\n'))
    message.value = 'Codes copiés. Conservez-les dans un endroit sûr.'
  } catch (error) {
    console.error('Impossible de copier les codes de secours.', error)
    errorMessage.value = 'La copie a échoué. Sélectionnez les codes pour les enregistrer manuellement.'
  }
}
</script>

<template>
  <main class="security-page">
    <section class="security-card surface">
      <NuxtLink to="/admin" class="security-back">← Tableau de bord</NuxtLink>
      <p class="eyebrow">SÉCURITÉ DU COMPTE</p>
      <h1 class="serif">Double authentification</h1>
      <p v-if="status?.enabled">
        Activée · {{ status.recoveryCodesRemaining }} code{{ status.recoveryCodesRemaining === 1 ? '' : 's' }} de secours disponible{{ status.recoveryCodesRemaining === 1 ? '' : 's' }}.
      </p>
      <p v-else-if="status">Désactivée. Votre mot de passe seul protège actuellement ce compte.</p>
      <p v-else>Chargement du statut…</p>
      <p v-if="status?.setupPending && !setup" class="security-note">
        Une configuration temporaire est en cours. Si vous n’avez pas conservé sa clé, recommencez la configuration.
      </p>

      <label class="field-label">
        Mot de passe actuel
        <input v-model="password" class="field-control" type="password" autocomplete="current-password" maxlength="256">
      </label>
      <label v-if="status?.enabled || setup" class="field-label">
        Code actuel (application ou code de secours)
        <input v-model="code" class="field-control" autocomplete="one-time-code" maxlength="40">
      </label>

      <template v-if="setup">
        <p>Ajoutez cette clé manuellement dans votre application d’authentification :</p>
        <code class="security-secret">{{ setup.secret }}</code>
        <a :href="setup.otpauthUrl" class="secondary-button">Ouvrir l’application d’authentification</a>
        <button class="primary-button" type="button" :disabled="!password || !/^\d{6}$/.test(code) || Boolean(busy)" @click="run('enable')">
          {{ busy === 'enable' ? 'Activation…' : 'Confirmer et activer' }}
        </button>
      </template>
      <button
        v-else-if="!status?.enabled"
        class="primary-button"
        type="button"
        :disabled="!password || Boolean(busy)"
        @click="run('setup')"
      >
        {{ busy === 'setup' ? 'Préparation…' : 'Configurer la double authentification' }}
      </button>

      <template v-if="status?.enabled">
        <button
          class="secondary-button"
          type="button"
          :disabled="!password || !code || Boolean(busy)"
          @click="run('recovery')"
        >
          {{ busy === 'recovery' ? 'Renouvellement…' : 'Renouveler les codes de secours' }}
        </button>
        <button
          class="danger-button"
          type="button"
          :disabled="!password || !code || Boolean(busy)"
          @click="run('disable')"
        >
          {{ busy === 'disable' ? 'Désactivation…' : 'Désactiver la double authentification' }}
        </button>
      </template>

      <section v-if="recoveryCodes.length" class="recovery-codes" aria-labelledby="recovery-title">
        <h2 id="recovery-title">Codes de secours — affichés une seule fois</h2>
        <p>Chaque code ne peut être utilisé qu’une fois. Enregistrez-les dans un endroit sûr.</p>
        <code v-for="recoveryCode in recoveryCodes" :key="recoveryCode">{{ recoveryCode }}</code>
        <button class="secondary-button" type="button" @click="copyRecoveryCodes">Copier les codes</button>
      </section>

      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <p v-if="message" class="security-note" role="status">{{ message }}</p>
    </section>
  </main>
</template>

<style scoped>
.security-page{display:grid;min-height:100vh;place-items:center;padding:1.25rem;background:var(--page)}
.security-card{display:grid;width:min(100%,34rem);gap:.9rem;padding:clamp(1.25rem,5vw,2rem)}
.security-card h1,.security-card p{margin:0}
.security-back{color:var(--gold-bright);font-size:.75rem;text-decoration:none}
.security-secret{overflow-wrap:anywhere;padding:.8rem;border:1px solid var(--line);border-radius:.65rem;color:var(--gold-bright);font-size:.95rem}
.security-note{padding:.75rem;border:1px solid var(--line);border-radius:.65rem;background:rgba(215,183,120,.06)}
.recovery-codes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;padding:.9rem;border:1px solid var(--line);border-radius:.8rem}
.recovery-codes h2,.recovery-codes p{grid-column:1/-1;margin:0}
.recovery-codes h2{font-size:.9rem}
.recovery-codes code{padding:.4rem;border-radius:.4rem;background:rgba(255,255,255,.06);text-align:center}
@media(max-width:420px){.recovery-codes{grid-template-columns:1fr}}
</style>

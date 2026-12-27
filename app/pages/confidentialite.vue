<script setup lang="ts">
import { apiStatusMessage } from '~/utils/api-status-message'

const email = ref('')
const requestType = ref<'account' | 'site' | 'content'>('account')
const siteCode = ref('')
const details = ref('')
const confirmed = ref(false)
const submitting = ref(false)
const requestError = ref('')
const requestSent = ref(false)

useSeoMeta({
  title: 'Confidentialité — Studio de Vœux',
  description: 'Informations sur les données du Studio de Vœux et formulaire de demande de suppression.'
})

async function submitRequest() {
  requestError.value = ''
  requestSent.value = false
  submitting.value = true
  try {
    await $fetch('/api/public/privacy-requests', {
      method: 'POST',
      body: {
        email: email.value,
        requestType: requestType.value,
        siteCode: siteCode.value,
        details: details.value,
        confirm: confirmed.value
      }
    })
    requestSent.value = true
    email.value = ''
    siteCode.value = ''
    details.value = ''
    confirmed.value = false
  } catch (error) {
    console.error('Impossible d’enregistrer la demande de confidentialité.', error)
    requestError.value = apiStatusMessage(error) || 'La demande n’a pas pu être enregistrée. Réessayez plus tard.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="privacy-page">
    <header class="privacy-header">
      <NuxtLink to="/" class="brand"><UIcon name="i-lucide-sparkles" />STUDIO DE VŒUX</NuxtLink>
      <NuxtLink to="/admin/login" class="login-link">Accès administrateur</NuxtLink>
    </header>
    <article class="privacy-content">
      <p class="eyebrow">INFORMATIONS & CONTRÔLE</p>
      <h1 class="serif">Votre vie privée <em>compte.</em></h1>
      <p class="intro">Cette page décrit les données utilisées par le Studio de Vœux et vous permet de demander leur suppression.</p>

      <section class="privacy-section">
        <h2>Données traitées</h2>
        <p>Le studio traite les informations de compte (nom affiché, e-mail, rôle, permissions et données de sécurité), les contenus des sites (noms, textes, réglages et mots de passe de destinataire sous forme hachée), les fichiers médias, les invitations, les réponses et les statistiques de visites.</p>
      </section>
      <section class="privacy-section">
        <h2>Utilisation et stockage</h2>
        <p>Ces données servent à créer et protéger les comptes, afficher les sites, gérer les permissions, héberger les médias, modérer les messages et mesurer les visites. Les contenus sont stockés dans la base de données configurée pour le service; les fichiers images, audio et vidéo sont hébergés sur Cloudinary. Les mots de passe ne sont pas conservés en clair.</p>
      </section>
      <section class="privacy-section">
        <h2>Responsable et contact</h2>
        <p>Le service est exploité par VICE LYNX (VLYNX), nom commercial de l’entreprise individuelle de DOSSOU Sègla Carrel Jéhudiel, établie à Ouidah, Atlantique, Bénin. L’adresse postale exacte est communiquée sur demande écrite. Pour toute question sur vos données : <a href="mailto:dossoucarrel@gmail.com">dossoucarrel@gmail.com</a> ou +229 01 53 17 23 61. Vous pouvez également saisir l’Autorité de protection des données personnelles du Bénin (APDP).</p>
      </section>
      <section class="privacy-section">
        <h2>Conservation et suppression</h2>
        <p>Par défaut, chaque site cadeau est conservé 30 jours à compter de sa création. Les sites déjà présents lors du déploiement de cette règle bénéficient d’un délai de 30 jours à compter de ce déploiement. Avant l’échéance, le propriétaire ou un administrateur autorisé peut ajouter 30 jours; certains comptes peuvent être autorisés par le super-administrateur à choisir une conservation sans échéance. À expiration, le site est bloqué publiquement puis sa base de données et ses médias sont supprimés lors du traitement quotidien. Les comptes et demandes de suppression sont traités après vérification.</p>
        <p>Vous pouvez demander la suppression de votre compte, d’un site ou d’un contenu à l’aide du formulaire. Pour éviter la suppression des données d’une autre personne, l’administration vérifie chaque demande avant de l’exécuter. L’envoi du formulaire ne déclenche donc pas une suppression automatique.</p>
      </section>

      <section class="request-card surface">
        <div class="request-heading">
          <span class="request-icon"><UIcon name="i-lucide-trash-2" /></span>
          <div><p class="eyebrow">VOTRE DEMANDE</p><h2>Demander une suppression</h2></div>
        </div>
        <p>Indiquez l’adresse liée aux données. La demande sera transmise à l’administration du studio pour vérification et traitement.</p>
        <form class="request-form" @submit.prevent="submitRequest">
          <label class="field-label">Adresse e-mail <span aria-hidden="true">*</span>
            <input v-model.trim="email" class="field-control" type="email" autocomplete="email" maxlength="320" required>
          </label>
          <label class="field-label">Données concernées
            <select v-model="requestType" class="field-control">
              <option value="account">Mon compte administrateur/créateur</option>
              <option value="site">Un site cadeau</option>
              <option value="content">Un contenu ou un média précis</option>
            </select>
          </label>
          <label v-if="requestType !== 'account'" class="field-label">Code du site (si connu)
            <input v-model.trim="siteCode" class="field-control" maxlength="32" autocomplete="off">
          </label>
          <label class="field-label">Précisions utiles
            <textarea v-model.trim="details" class="field-control" maxlength="1200" rows="4" placeholder="N’indiquez aucun mot de passe ni donnée sensible." />
          </label>
          <label class="confirm-line"><input v-model="confirmed" type="checkbox" required><span>Je confirme demander la suppression des données indiquées.</span></label>
          <p v-if="requestError" class="request-error" role="alert">{{ requestError }}</p>
          <p v-if="requestSent" class="request-success" role="status">Demande enregistrée. Elle sera vérifiée avant toute suppression.</p>
          <button class="submit-button" type="submit" :disabled="submitting || !confirmed"><UIcon :name="submitting ? 'i-lucide-loader-circle' : 'i-lucide-send'" />{{ submitting ? 'Envoi…' : 'Envoyer la demande' }}</button>
        </form>
      </section>
    </article>
  </main>
</template>

<style scoped>
.privacy-page{min-height:100vh;padding:1rem clamp(1rem,5vw,4rem) 4rem;background:var(--page);color:var(--ink)}
.privacy-header{display:flex;max-width:62rem;align-items:center;justify-content:space-between;margin:0 auto;padding:.6rem 0 1rem;border-bottom:1px solid var(--line)}
.brand,.login-link{display:inline-flex;align-items:center;gap:.45rem;color:var(--muted);font-size:.62rem;font-weight:650;letter-spacing:.08em}.brand :deep(svg){width:.9rem;color:var(--gold)}
.privacy-content{width:min(48rem,100%);margin:0 auto;padding:clamp(2rem,6vw,4rem) 0}
.eyebrow{margin:0;color:var(--gold);font-size:.58rem;font-weight:700;letter-spacing:.16em}
h1{margin:.5rem 0;font-size:clamp(2.2rem,7vw,4rem);font-weight:500;line-height:1.05}h1 em{color:var(--gold-bright);font-weight:500}
.intro{max-width:36rem;color:var(--muted);font-size:.83rem;line-height:1.7}
.privacy-section{margin:1.35rem 0;padding:1rem 0;border-bottom:1px solid var(--line)}
.privacy-section h2,.request-heading h2{margin:0 0 .4rem;font-size:.9rem}.privacy-section p,.request-card>p{margin:0;color:var(--muted);font-size:.69rem;line-height:1.75}
.privacy-section p+p{margin-top:.55rem}.privacy-section a{color:var(--gold-bright);text-underline-offset:.16em}
.request-card{display:grid;gap:.8rem;margin-top:2rem;padding:clamp(1rem,4vw,1.5rem)}
.request-heading{display:flex;align-items:center;gap:.75rem}.request-heading h2{margin:.3rem 0 0}.request-icon{display:grid;width:2.4rem;height:2.4rem;place-items:center;border:1px solid var(--line);border-radius:.75rem;color:var(--gold)}
.request-form{display:grid;gap:.8rem}.field-label{display:grid;gap:.35rem;color:var(--ink);font-size:.64rem}.field-label>span{color:var(--danger)}
.field-control{width:100%;min-height:2.55rem;padding:.62rem .72rem;border:1px solid var(--line);border-radius:.62rem;background:var(--page-soft);color:var(--ink);font:inherit;font-size:.68rem}
textarea.field-control{resize:vertical}.confirm-line{display:flex;align-items:flex-start;gap:.5rem;color:var(--muted);font-size:.62rem;line-height:1.5}.confirm-line input{accent-color:var(--gold)}
.request-error,.request-success{margin:0;font-size:.65rem}.request-error{color:var(--danger)}.request-success{color:var(--green)}
.submit-button{display:inline-flex;min-height:2.6rem;align-items:center;justify-content:center;gap:.45rem;padding:.6rem .8rem;border:0;border-radius:.65rem;background:var(--gold);color:#18150f;font-size:.67rem;font-weight:700;cursor:pointer}.submit-button:disabled{cursor:not-allowed;opacity:.55}
@media(max-width:600px){.privacy-page{padding-inline:.85rem}.privacy-header{gap:.5rem}.brand,.login-link{font-size:.52rem}.request-card{padding:.9rem}}
</style>

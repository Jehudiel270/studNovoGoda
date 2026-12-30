<script setup lang="ts">
definePageMeta({ middleware: 'admin-auth' })

type SiteChoice = { id: string, displayName: string, recipientName: string, canEdit: boolean }
type SiteGrant = {
  siteId: string
  siteName: string
  recipientName: string
  canEdit: boolean
  canPublish: boolean
  canManageMedia: boolean
}

async function copyTemporaryPassword() {
  try {
    await navigator.clipboard.writeText(lastTemporaryPassword.value)
    notice.value = 'Mot de passe temporaire copié. Transmettez-le séparément du lien.'
  } catch (error) {
    console.error('Impossible de copier le mot de passe temporaire.', error)
    actionError.value = 'La copie du mot de passe a échoué. Sélectionnez-le pour le copier manuellement.'
  }
}
type InvitationPermissions = {
  adminScopes?: string[]
  siteId?: string
  canCreateSites: boolean
  canEdit: boolean
  canPublish: boolean
  canManageMedia: boolean
}
type InvitationItem = {
  id: string
  inviteeName: string
  inviteeEmail: string | null
  permissions: InvitationPermissions
  expiresAt: string
  usedAt: string | null
  acceptedByName: string | null
  acceptedByEmail: string | null
  revokedAt: string | null
  createdAt: string
  status: 'pending' | 'accepted' | 'expired' | 'revoked'
}
type CreatorItem = {
  id: string
  displayName: string
  email: string
  role: 'super_admin' | 'admin' | 'creator'
  adminScopes?: string[]
  canCreateSites: boolean
  canCreatePermanentSites: boolean
  isActive: boolean
  createdAt: string
  siteAccess: SiteGrant[]
}
type CreatorPage = { items: CreatorItem[], total: number, page: number, pageSize: number }
type InvitationDraft = {
  id: string
  inviteeName: string
  inviteeEmail: string
  temporaryPassword: string
  type: 'admin' | 'collaborator'
  adminScopes: string[]
  allScopes: boolean
  siteId: string
  canEdit: boolean
  canPublish: boolean
  canManageMedia: boolean
}
type CreatorDraft = {
  canCreateSites: boolean
  canCreatePermanentSites: boolean
  adminScopes: string[]
  isActive: boolean
  siteAccess: SiteGrant[]
  newSiteId: string
  newCanEdit: boolean
  newCanPublish: boolean
  newCanManageMedia: boolean
}

const session = useUserSession()
const isSuperAdmin = computed(() => session.user.value?.role === 'super_admin')
const isAdminAccount = computed(() => isSuperAdmin.value || session.user.value?.role === 'admin')
const canManageAccounts = computed(() => isSuperAdmin.value || (Array.isArray(session.user.value?.adminScopes) && (session.user.value.adminScopes as string[]).includes('accounts')))
const sites = ref<SiteChoice[]>([])
const invitations = ref<InvitationItem[]>([])
const creators = ref<CreatorItem[]>([])
const editableSites = computed(() => sites.value.filter(site => site.canEdit))
const canUseInvitationManagement = computed(() => canManageAccounts.value || session.user.value?.role === 'creator' || editableSites.value.length > 0)
const accountsTotal = ref(0)
const accountPage = ref(1)
const accountPageSize = 10
const accountSearch = ref('')
const accountRoleFilter = ref<'all' | 'super_admin' | 'admin' | 'creator'>('all')
const accountStatusFilter = ref<'all' | 'active' | 'inactive'>('all')
const accountLoading = ref(false)
const accountError = ref('')
const activeTab = ref<'create' | 'invitations' | 'members'>('create')
const loading = ref(true)
const loadingError = ref('')
const actionError = ref('')
const notice = ref('')
const inviteMode = ref<'admin' | 'collaborator'>(canManageAccounts.value ? 'admin' : 'collaborator')
const inviteAdminAllScopes = ref(false)
const inviteAdminScopes = ref<string[]>(['overview', 'sites'])
const inviteeName = ref('')
const inviteeEmail = ref('')
const temporaryPassword = ref('')
const siteId = ref('')
const canEdit = ref(true)
const canPublish = ref(false)
const canManageMedia = ref(false)
const creating = ref(false)
const inviteUrl = ref('')
const expiresAt = ref('')
const lastInviteeName = ref('')
const lastInviteeEmail = ref('')
const lastTemporaryPassword = ref('')
const copied = ref(false)
const invitationDraft = ref<InvitationDraft | null>(null)
const invitationSavingId = ref('')
const invitationRevokingId = ref('')
const editingCreatorId = ref('')
const creatorDraft = ref<CreatorDraft | null>(null)
const creatorSavingId = ref('')
const creatorAccessError = ref('')
let accountSearchTimer: ReturnType<typeof setTimeout> | undefined
let accountRequestId = 0

useSeoMeta({ title: 'Invitations et accès — STUDNOVOGODA', robots: 'noindex, nofollow' })

const availableSites = computed(() => {
  if (!creatorDraft.value) return []
  const grantedSiteIds = new Set(creatorDraft.value.siteAccess.map(grant => grant.siteId))
  return sites.value.filter(site => !grantedSiteIds.has(site.id))
})
const accountPageCount = computed(() => Math.max(1, Math.ceil(accountsTotal.value / accountPageSize)))

async function loadAccounts() {
  const requestId = ++accountRequestId
  accountLoading.value = true
  accountError.value = ''
  try {
    const result = await $fetch<CreatorPage>('/api/admin/creators', {
      query: {
        search: accountSearch.value,
        role: accountRoleFilter.value,
        status: accountStatusFilter.value,
        page: accountPage.value,
        pageSize: accountPageSize
      }
    })
    if (!result || !Array.isArray(result.items) || !Number.isInteger(result.total)) {
      throw new Error('Réponse de la liste des comptes invalide.')
    }
    if (requestId !== accountRequestId) return
    const lastPage = Math.max(1, Math.ceil(result.total / accountPageSize))
    if (accountPage.value > lastPage) {
      accountsTotal.value = result.total
      accountPage.value = lastPage
      return
    }
    creators.value = result.items
    accountsTotal.value = result.total
  } catch (error) {
    if (requestId !== accountRequestId) return
    console.error('Impossible de charger les comptes.', error)
    accountError.value = 'Les comptes n’ont pas pu être chargés. Réessayez.'
  } finally {
    if (requestId === accountRequestId) accountLoading.value = false
  }
}

async function loadManagement() {
  loading.value = true
  loadingError.value = ''
  try {
    const [siteRows, invitationRows] = await Promise.all([
      $fetch<SiteChoice[]>('/api/admin/sites'),
      $fetch<InvitationItem[]>('/api/admin/invitations')
    ])
    sites.value = siteRows
    invitations.value = invitationRows
    if (!editableSites.value.some(site => site.id === siteId.value)) siteId.value = editableSites.value[0]?.id ?? ''
    if (canManageAccounts.value) await loadAccounts()
  } catch (error) {
    console.error('Impossible de charger les invitations et les accès créateurs.', error)
    loadingError.value = 'Les invitations et les accès n’ont pas pu être chargés. Réessayez.'
  } finally {
    loading.value = false
  }
}

watch([accountSearch, accountRoleFilter, accountStatusFilter], () => {
  accountPage.value = 1
  if (accountSearchTimer) clearTimeout(accountSearchTimer)
  accountSearchTimer = setTimeout(() => void loadAccounts(), 250)
})
watch(accountPage, () => void loadAccounts())
onMounted(() => void loadManagement())
onBeforeUnmount(() => {
  if (accountSearchTimer) clearTimeout(accountSearchTimer)
  accountRequestId += 1
})

function clearFeedback() {
  actionError.value = ''
  notice.value = ''
}

async function createInvitation() {
  clearFeedback()
  if (inviteMode.value === 'collaborator' && !siteId.value) return
  creating.value = true
  inviteUrl.value = ''
  copied.value = false
  lastInviteeName.value = inviteeName.value
  lastInviteeEmail.value = inviteeEmail.value
  lastTemporaryPassword.value = temporaryPassword.value
  try {
    const invitation = await $fetch<{ token: string, expiresAt: string }>('/api/admin/invitations', {
      method: 'POST',
      body: inviteMode.value === 'admin'
        ? { type: 'admin', inviteeName: inviteeName.value, inviteeEmail: inviteeEmail.value, temporaryPassword: temporaryPassword.value, allScopes: inviteAdminAllScopes.value, adminScopes: inviteAdminScopes.value }
        : {
            type: 'collaborator',
            inviteeName: inviteeName.value,
            inviteeEmail: inviteeEmail.value,
            temporaryPassword: temporaryPassword.value,
            siteId: siteId.value,
            canEdit: canEdit.value,
            canPublish: canPublish.value,
            canManageMedia: canManageMedia.value
          }
    })
    inviteUrl.value = `${window.location.origin}/workspace/invite/${invitation.token}`
    expiresAt.value = invitation.expiresAt
    inviteeName.value = ''
    inviteeEmail.value = ''
    temporaryPassword.value = ''
    activeTab.value = 'invitations'
    notice.value = 'Invitation créée. Copiez son lien et transmettez-le à la personne indiquée.'
    await loadManagement()
  } catch (error) {
    console.error('Impossible de créer l’invitation.', error)
    actionError.value = 'L’invitation n’a pas pu être créée. Vérifiez le nom, le site et les droits choisis.'
  } finally {
    creating.value = false
  }
}

async function copyInvitation() {
  try {
    await navigator.clipboard.writeText(inviteUrl.value)
    copied.value = true
    notice.value = 'Lien copié dans le presse-papiers.'
  } catch (error) {
    console.error('Impossible de copier le lien d’invitation.', error)
    actionError.value = 'La copie a échoué. Sélectionnez le lien pour le copier manuellement.'
  }
}

function beginInvitationEdit(invitation: InvitationItem) {
  clearFeedback()
  inviteUrl.value = ''
  lastTemporaryPassword.value = ''
  invitationDraft.value = {
    id: invitation.id,
    inviteeName: invitation.inviteeName === 'Personne invitée' ? '' : invitation.inviteeName,
    inviteeEmail: invitation.inviteeEmail ?? '',
    temporaryPassword: '',
    adminScopes: invitation.permissions.adminScopes ?? [],
    allScopes: (invitation.permissions.adminScopes?.length ?? 0) >= 8,
    type: invitation.permissions.adminScopes !== undefined ? 'admin' : 'collaborator',
    siteId: invitation.permissions.siteId ?? sites.value[0]?.id ?? '',
    canEdit: invitation.permissions.canEdit,
    canPublish: invitation.permissions.canPublish,
    canManageMedia: invitation.permissions.canManageMedia
  }
}

async function saveInvitationEdit() {
  const draft = invitationDraft.value
  if (!draft) return
  clearFeedback()
  const changedTemporaryPassword = draft.temporaryPassword
  invitationSavingId.value = draft.id
  try {
    const identity = {
      inviteeName: draft.inviteeName,
      inviteeEmail: draft.inviteeEmail,
      temporaryPassword: draft.temporaryPassword || undefined
    }
    const body = draft.type === 'admin'
      ? { type: 'admin', ...identity, allScopes: draft.allScopes, adminScopes: draft.adminScopes }
      : {
          type: 'collaborator',
          ...identity,
          siteId: draft.siteId,
          canEdit: draft.canEdit,
          canPublish: draft.canPublish,
          canManageMedia: draft.canManageMedia
        }
    await $fetch(`/api/admin/invitations/${draft.id}`, { method: 'PATCH', body })
    invitationDraft.value = null
    if (changedTemporaryPassword) {
      lastTemporaryPassword.value = changedTemporaryPassword
      inviteUrl.value = ''
      notice.value = 'Mot de passe temporaire renouvelé. Le lien initial reste valable; transmettez ce nouveau mot de passe séparément.'
    } else {
      notice.value = 'Les droits de cette invitation ont été mis à jour.'
    }
    await loadManagement()
  } catch (error) {
    console.error('Impossible de modifier les droits de l’invitation.', error)
    actionError.value = 'Les droits n’ont pas été modifiés. Cette invitation a peut-être déjà été utilisée ou expiré.'
  } finally {
    invitationSavingId.value = ''
  }
}

async function revokeInvitation(invitation: InvitationItem) {
  clearFeedback()
  invitationRevokingId.value = invitation.id
  try {
    await $fetch(`/api/admin/invitations/${invitation.id}`, { method: 'DELETE' })
    notice.value = `L’invitation de ${invitation.inviteeName} a été révoquée.`
    await loadManagement()
  } catch (error) {
    console.error('Impossible de révoquer l’invitation.', error)
    actionError.value = 'Cette invitation n’a pas pu être révoquée. Elle a peut-être déjà été utilisée ou expiré.'
  } finally {
    invitationRevokingId.value = ''
  }
}

function beginCreatorEdit(creator: CreatorItem) {
  clearFeedback()
  creatorAccessError.value = ''
  if (editingCreatorId.value === creator.id) {
    editingCreatorId.value = ''
    creatorDraft.value = null
    return
  }
  editingCreatorId.value = creator.id
  creatorDraft.value = {
    canCreateSites: creator.canCreateSites,
    canCreatePermanentSites: creator.canCreatePermanentSites,
    adminScopes: creator.adminScopes ?? [],
    isActive: creator.isActive,
    siteAccess: creator.siteAccess.map(grant => ({ ...grant })),
    newSiteId: sites.value.find(site => !creator.siteAccess.some(grant => grant.siteId === site.id))?.id ?? '',
    newCanEdit: true,
    newCanPublish: false,
    newCanManageMedia: false
  }
}

function addSiteGrant() {
  const draft = creatorDraft.value
  if (!draft || !draft.newSiteId) return
  if (!draft.newCanEdit && !draft.newCanPublish && !draft.newCanManageMedia) {
    creatorAccessError.value = 'Choisissez au moins un droit pour ce site.'
    return
  }
  const site = sites.value.find(item => item.id === draft.newSiteId)
  if (!site) {
    creatorAccessError.value = 'Le site sélectionné n’est plus disponible.'
    return
  }
  draft.siteAccess.push({
    siteId: site.id,
    siteName: site.displayName,
    recipientName: site.recipientName,
    canEdit: draft.newCanEdit,
    canPublish: draft.newCanPublish,
    canManageMedia: draft.newCanManageMedia
  })
  draft.newSiteId = availableSites.value[0]?.id ?? ''
  draft.newCanEdit = true
  draft.newCanPublish = false
  draft.newCanManageMedia = false
  creatorAccessError.value = ''
}

function removeSiteGrant(siteIdToRemove: string) {
  if (!creatorDraft.value) return
  creatorDraft.value.siteAccess = creatorDraft.value.siteAccess.filter(grant => grant.siteId !== siteIdToRemove)
}

async function saveCreatorAccess(creator: CreatorItem) {
  const draft = creatorDraft.value
  if (!draft) return
  clearFeedback()
  creatorAccessError.value = ''
  creatorSavingId.value = creator.id
  try {
    const nextSiteAccess = draft.siteAccess.map(({ siteId: grantSiteId, canEdit: edit, canPublish: publish, canManageMedia: media }) => ({
      siteId: grantSiteId,
      canEdit: edit,
      canPublish: publish,
      canManageMedia: media
    }))
    const siteAccessChanged = nextSiteAccess.length !== creator.siteAccess.length
      || nextSiteAccess.some(next => !creator.siteAccess.some(current =>
        current.siteId === next.siteId
        && current.canEdit === next.canEdit
        && current.canPublish === next.canPublish
        && current.canManageMedia === next.canManageMedia
      ))
    await $fetch(`/api/admin/creators/${creator.id}`, {
      method: 'PATCH',
      body: {
        ...(creator.role === 'super_admin'
          ? { isActive: draft.isActive }
          : {
              canCreateSites: draft.canCreateSites,
              ...(creator.role === 'admin' ? { adminScopes: draft.adminScopes } : {}),
              isActive: draft.isActive,
              ...(isSuperAdmin.value ? { canCreatePermanentSites: draft.canCreatePermanentSites } : {}),
              ...(siteAccessChanged ? { siteAccess: nextSiteAccess } : {})
            })
      }
    })
    editingCreatorId.value = ''
    creatorDraft.value = null
    notice.value = `Les accès de ${creator.displayName} ont été enregistrés.`
    await loadManagement()
  } catch (error) {
    console.error('Impossible d’enregistrer les droits du compte créateur.', error)
    creatorAccessError.value = 'Les accès n’ont pas été modifiés. Vérifiez les sites puis réessayez.'
  } finally {
    creatorSavingId.value = ''
  }
}

function permissionLabels(permissions: { adminScopes?: string[], canCreateSites?: boolean, canEdit: boolean, canPublish: boolean, canManageMedia: boolean }) {
  return [
    permissions.adminScopes !== undefined
      ? (permissions.adminScopes.length >= 8 ? 'Tous les périmètres' : permissions.adminScopes.join(', '))
      : '',
    permissions.canCreateSites ? 'Créer des sites' : '',
    permissions.canEdit ? 'Modifier le contenu' : '',
    permissions.canPublish ? 'Publier et gérer le lien' : '',
    permissions.canManageMedia ? 'Gérer les médias' : ''
  ].filter(Boolean)
}

function invitationSiteName(permissions: InvitationPermissions) {
  const site = sites.value.find(item => item.id === permissions.siteId)
  return site?.displayName ?? site?.recipientName ?? 'Site associé'
}

function invitationStatusLabel(status: InvitationItem['status']) {
  return {
    pending: 'En attente',
    accepted: 'Acceptée',
    expired: 'Expirée',
    revoked: 'Révoquée'
  }[status]
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
</script>

<template>
  <main class="invite-page">
    <AdminBreadcrumb />
    <header class="invite-topbar">
      <span>GESTION DES ACCÈS</span>
    </header>

    <section class="invite-shell">
      <header class="invite-heading">
        <p class="eyebrow">{{ isAdminAccount ? 'ESPACE ADMINISTRATION' : 'MES COLLABORATIONS' }}</p>
        <h1 class="serif">Invitations &amp; <em>accès.</em></h1>
        <p>Invitez une personne par son prénom, suivez l’état de son lien et ajustez ses permissions après son inscription.</p>
      </header>

      <p v-if="loadingError" class="feedback error" role="alert">{{ loadingError }}</p>
      <p v-if="loading" class="loading-state" role="status"><UIcon name="i-lucide-loader-circle" class="spin" /> Chargement des accès…</p>
      <p v-else-if="!canUseInvitationManagement" class="feedback error" role="alert">Vous devez disposer d’un droit de modification sur au moins un site, ou de la permission Comptes &amp; permissions.</p>
      <template v-else>
        <div class="summary-grid" aria-label="Résumé des accès">
          <article class="summary-card"><strong>{{ invitations.filter(item => item.status === 'pending').length }}</strong><span>Invitations en attente</span></article>
          <article class="summary-card"><strong>{{ canManageAccounts ? accountsTotal : invitations.length }}</strong><span>{{ canManageAccounts ? 'Comptes correspondant aux filtres' : 'Invitations accessibles' }}</span></article>
          <article class="summary-card"><strong>{{ editableSites.length }}</strong><span>Sites modifiables</span></article>
        </div>

        <nav class="invite-tabs" aria-label="Gestion des invitations">
          <button type="button" :aria-pressed="activeTab === 'create'" :class="{ selected: activeTab === 'create' }" @click="activeTab = 'create'; clearFeedback()">Nouvelle invitation</button>
          <button type="button" :aria-pressed="activeTab === 'invitations'" :class="{ selected: activeTab === 'invitations' }" @click="activeTab = 'invitations'; clearFeedback()">Invitations <span>{{ invitations.length }}</span></button>
          <button v-if="canManageAccounts" type="button" :aria-pressed="activeTab === 'members'" :class="{ selected: activeTab === 'members' }" @click="activeTab = 'members'; clearFeedback()">Comptes <span>{{ accountsTotal }}</span></button>
        </nav>

        <p v-if="actionError" class="feedback error" role="alert">{{ actionError }}</p>
        <p v-if="notice" class="feedback success" role="status">{{ notice }}</p>
        <form v-if="activeTab === 'create' && !loading" class="invite-card surface" @submit.prevent="createInvitation">
          <div class="card-heading"><div><p class="eyebrow">01 · PERSONNE INVITÉE</p><h2>À qui envoyer l’accès ?</h2></div><UIcon name="i-lucide-user-round-plus" /></div>
          <label class="field-label">Prénom de la personne <span class="required">*</span>
            <input v-model.trim="inviteeName" class="field-control" autocomplete="given-name" maxlength="120" required placeholder="Ex. Camille">
          </label>
          <label class="field-label">Adresse e-mail <span class="required">*</span>
            <input v-model.trim="inviteeEmail" class="field-control" type="email" autocomplete="email" maxlength="320" required placeholder="camille@exemple.fr">
          </label>
          <label class="field-label">Mot de passe temporaire <span class="required">*</span>
            <input v-model="temporaryPassword" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" required>
            <small class="field-help">12 caractères minimum. À transmettre séparément du lien; il sera demandé avant le choix du mot de passe définitif.</small>
          </label>

          <fieldset class="invite-modes">
            <legend>Type d’accès</legend>
            <label v-if="canManageAccounts" class="invite-mode" :class="{ 'invite-mode--active': inviteMode === 'admin' }">
              <input v-model="inviteMode" type="radio" value="admin">
              <span class="mode-icon"><UIcon name="i-lucide-shield-check" /></span>
              <span><strong>Administrateur</strong><small>Accès au dashboard limité à des zones choisies, ou à toutes les zones sauf les réglages globaux réservés au super-admin.</small></span>
            </label>
            <label class="invite-mode" :class="{ 'invite-mode--active': inviteMode === 'collaborator' }">
              <input v-model="inviteMode" type="radio" value="collaborator">
              <span class="mode-icon"><UIcon name="i-lucide-users-round" /></span>
              <span><strong>Collaborer sur un site</strong><small>La personne ne reçoit que les permissions cochées sur le site choisi.</small></span>
            </label>
          </fieldset>

          <template v-if="inviteMode === 'admin'">
            <label class="toggle-line">
              <span><strong>Tout accorder</strong><small>Accès complet aux fonctions administratives. Le compte ne devient pas super-administrateur.</small></span>
              <input v-model="inviteAdminAllScopes" type="checkbox">
            </label>
            <fieldset v-if="!inviteAdminAllScopes" class="permissions">
              <legend>Périmètres accordés</legend>
              <label
                v-for="scope in [
                ['overview','Vue d’ensemble'],
                ['sites','Gestion des sites'],
                ['accounts','Comptes & permissions'],
                ['replies','Réponses'],
                ['letters','Dictionnaire A–Z'],
                ['new-year','Expérience Nouvel An'],
                ['security','Sécurité du compte'],
                ['media','Médiathèque']
                ]"
                :key="scope[0]"
              >
                <input v-model="inviteAdminScopes" type="checkbox" :value="scope[0]">
                <span><strong>{{ scope[1] }}</strong></span>
              </label>
            </fieldset>
          </template>

          <template v-if="inviteMode === 'collaborator'">
            <label class="field-label">Site concerné <span class="required">*</span>
              <select v-model="siteId" class="field-control" required :disabled="!editableSites.length">
                <option v-for="site in editableSites" :key="site.id" :value="site.id">{{ site.displayName }} · {{ site.recipientName }}</option>
              </select>
              <small v-if="!editableSites.length" class="field-help">{{ session.user.value?.role === 'creator' ? 'Créez d’abord un site, puis revenez ici pour inviter un collaborateur.' : 'Aucun site modifiable n’est disponible pour une collaboration.' }}</small>
            </label>
            <fieldset class="permissions">
              <legend>Autorisations accordées <span class="required">*</span></legend>
              <label><input v-model="canEdit" type="checkbox"><span><strong>Modifier le contenu</strong><small>Modifier les détails et chapitres du site.</small></span></label>
              <label><input v-model="canPublish" type="checkbox"><span><strong>Publier et gérer le lien</strong><small>Publier, suspendre ou renouveler l’accès.</small></span></label>
              <label><input v-model="canManageMedia" type="checkbox"><span><strong>Gérer les médias</strong><small>Ajouter et supprimer les médias du site.</small></span></label>
            </fieldset>
            <p v-if="!canEdit && !canPublish && !canManageMedia" class="field-help">Choisissez au moins une autorisation pour activer l’invitation.</p>
          </template>

          <button class="primary-button" type="submit" :disabled="creating || !inviteeName.trim() || !inviteeEmail.trim() || temporaryPassword.length < 12 || (inviteMode === 'admin' && !inviteAdminAllScopes && !inviteAdminScopes.length) || (inviteMode === 'collaborator' && (!siteId || (!canEdit && !canPublish && !canManageMedia)))">
            <UIcon :name="creating ? 'i-lucide-loader-circle' : 'i-lucide-link'" :class="{ spin: creating }" />
            {{ creating ? 'Création…' : inviteMode === 'admin' ? 'Créer l’invitation administrateur' : 'Inviter sur ce site' }}
          </button>
          <p class="form-note">Lien à usage unique valable sept jours. L’adresse est vérifiée à l’acceptation. Le mot de passe temporaire est haché et n’est jamais envoyé par e-mail ni inclus dans le lien.</p>
        </form>

        <section v-else-if="activeTab === 'invitations' && !loading" class="list-section">
          <section v-if="inviteUrl" class="invite-result surface" aria-live="polite">
            <UIcon class="result-icon" name="i-lucide-circle-check" />
            <div class="result-copy">
              <h2>Invitation prête pour {{ lastInviteeName }}</h2>
              <p>Pour {{ lastInviteeEmail }}, transmettez le lien et le mot de passe temporaire par deux canaux séparés. Le destinataire devra choisir son mot de passe personnel.</p>
              <label class="field-label">Lien d’invitation
                <input :value="inviteUrl" class="field-control" readonly @focus="($event.target as HTMLInputElement).select()">
              </label>
              <label class="field-label">Mot de passe temporaire
                <input :value="lastTemporaryPassword" class="field-control" type="text" readonly autocomplete="off" @focus="($event.target as HTMLInputElement).select()">
              </label>
              <small>Expire le {{ formatDate(expiresAt) }}</small>
              <button type="button" class="quiet-button" @click="copyInvitation"><UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-copy'" />{{ copied ? 'Lien copié' : 'Copier le lien' }}</button>
              <button type="button" class="quiet-button" @click="copyTemporaryPassword"><UIcon name="i-lucide-key-round" />Copier le mot de passe temporaire</button>
            </div>
          </section>
          <section v-else-if="lastTemporaryPassword" class="invite-result surface" aria-live="polite">
            <UIcon class="result-icon" name="i-lucide-key-round" />
            <div class="result-copy">
              <h2>Nouveau mot de passe temporaire prêt</h2>
              <p>Le lien initial n’a pas changé. Transmettez ce mot de passe séparément à la personne invitée.</p>
              <label class="field-label">Mot de passe temporaire
                <input :value="lastTemporaryPassword" class="field-control" type="text" readonly autocomplete="off" @focus="($event.target as HTMLInputElement).select()">
              </label>
              <button type="button" class="quiet-button" @click="copyTemporaryPassword"><UIcon name="i-lucide-key-round" />Copier le mot de passe temporaire</button>
            </div>
          </section>
          <header class="section-heading"><div><p class="eyebrow">SUIVI</p><h2>Invitations envoyées</h2></div><span class="count-chip">{{ invitations.length }}</span></header>
          <div v-if="!invitations.length" class="empty-state surface"><UIcon name="i-lucide-mail-plus" /><strong>Aucune invitation pour le moment</strong><span>Les liens créés apparaîtront ici avec leur état et leurs permissions.</span><button type="button" class="quiet-button" @click="activeTab = 'create'">Créer une invitation</button></div>
          <article v-for="invitation in invitations" :key="invitation.id" class="record-card surface">
            <header class="record-heading">
              <div class="person-mark">{{ invitation.inviteeName.slice(0, 1).toLocaleUpperCase('fr-FR') }}</div>
              <div class="person-copy"><strong>{{ invitation.inviteeName }}</strong><small>{{ invitation.inviteeEmail || 'Adresse non renseignée' }} · {{ invitation.permissions.adminScopes !== undefined ? 'Administrateur' : invitation.permissions.canCreateSites ? 'Invitation créateur existante' : `Collaboration · ${invitationSiteName(invitation.permissions)}` }}</small></div>
              <span :class="['status-chip', `status-${invitation.status}`]">{{ invitationStatusLabel(invitation.status) }}</span>
            </header>
            <div class="record-details">
              <span v-for="permission in permissionLabels(invitation.permissions)" :key="permission" class="permission-chip">{{ permission }}</span>
              <span v-if="invitation.status === 'accepted' && invitation.acceptedByName" class="accepted-label">Compte : {{ invitation.acceptedByName }} · {{ invitation.acceptedByEmail }}</span>
              <small v-else-if="invitation.status === 'pending'">Expire le {{ formatDate(invitation.expiresAt) }}</small>
              <small v-else>Créée le {{ formatDate(invitation.createdAt) }}</small>
            </div>
            <div v-if="invitation.status === 'pending'" class="record-actions">
              <button v-if="!invitation.permissions.canCreateSites" type="button" class="quiet-button" @click="beginInvitationEdit(invitation)"><UIcon name="i-lucide-pencil" />Modifier les droits</button>
              <button type="button" class="quiet-button danger-button" :disabled="invitationRevokingId === invitation.id" @click="revokeInvitation(invitation)"><UIcon name="i-lucide-ban" />{{ invitationRevokingId === invitation.id ? 'Révocation…' : 'Révoquer le lien' }}</button>
            </div>
            <form v-if="invitationDraft?.id === invitation.id" class="inline-editor" @submit.prevent="saveInvitationEdit">
              <label class="field-label">Prénom de la personne
                <input v-model.trim="invitationDraft.inviteeName" class="field-control" maxlength="120" required>
              </label>
              <label class="field-label">Adresse e-mail
                <input v-model.trim="invitationDraft.inviteeEmail" class="field-control" type="email" maxlength="320" required>
              </label>
              <label class="field-label">Nouveau mot de passe temporaire
                <input v-model="invitationDraft.temporaryPassword" class="field-control" type="password" minlength="12" maxlength="256" autocomplete="new-password">
                <small class="field-help">Laissez vide pour conserver le mot de passe existant.</small>
              </label>
              <template v-if="invitationDraft.type === 'collaborator'">
                <label class="field-label">Site concerné
                  <select v-model="invitationDraft.siteId" class="field-control" required>
                    <option v-for="site in editableSites" :key="site.id" :value="site.id">{{ site.displayName }} · {{ site.recipientName }}</option>
                  </select>
                </label>
                <fieldset class="permissions compact-permissions">
                  <legend>Permissions</legend>
                  <label><input v-model="invitationDraft.canEdit" type="checkbox"><span><strong>Modifier le contenu</strong></span></label>
                  <label><input v-model="invitationDraft.canPublish" type="checkbox"><span><strong>Publier et gérer le lien</strong></span></label>
                  <label><input v-model="invitationDraft.canManageMedia" type="checkbox"><span><strong>Gérer les médias</strong></span></label>
                </fieldset>
                <p v-if="!invitationDraft.canEdit && !invitationDraft.canPublish && !invitationDraft.canManageMedia" class="field-help">Au moins une permission est nécessaire.</p>
              </template>
              <template v-else-if="invitationDraft.type === 'admin'">
                <label class="toggle-line"><span><strong>Tout accorder</strong><small>Les fonctions administratives disponibles, hors rôle super-admin.</small></span><input v-model="invitationDraft.allScopes" type="checkbox"></label>
                <fieldset v-if="!invitationDraft.allScopes" class="permissions compact-permissions">
                  <legend>Périmètres</legend>
                  <label v-for="scope in [['overview','Vue d’ensemble'],['sites','Sites'],['accounts','Comptes'],['replies','Réponses'],['letters','Lettres'],['new-year','Nouvel An'],['security','Sécurité'],['media','Médiathèque']]" :key="scope[0]">
                    <input v-model="invitationDraft.adminScopes" type="checkbox" :value="scope[0]"><span><strong>{{ scope[1] }}</strong></span>
                  </label>
                </fieldset>
              </template>
              <div class="record-actions">
                <button class="primary-button small-button" type="submit" :disabled="invitationSavingId === invitation.id || (invitationDraft.type === 'admin' && !invitationDraft.allScopes && !invitationDraft.adminScopes.length) || (invitationDraft.type === 'collaborator' && !invitationDraft.canEdit && !invitationDraft.canPublish && !invitationDraft.canManageMedia)"><UIcon name="i-lucide-check" />{{ invitationSavingId === invitation.id ? 'Enregistrement…' : 'Enregistrer les droits' }}</button>
                <button class="quiet-button" type="button" @click="invitationDraft = null">Annuler</button>
              </div>
            </form>
          </article>
        </section>

        <section v-else-if="activeTab === 'members' && !loading" class="list-section">
          <header class="section-heading"><div><p class="eyebrow">COMPTES &amp; PERMISSIONS</p><h2>Comptes</h2><p>Recherchez les comptes, filtrez par rôle ou état, et gérez les accès ou le blocage.</p></div><span class="count-chip">{{ accountsTotal }}</span></header>
          <div class="account-filters">
            <label class="field-label">Recherche
              <input v-model.trim="accountSearch" class="field-control" type="search" autocomplete="off" placeholder="Nom ou adresse e-mail">
            </label>
            <label class="field-label">Rôle
              <select v-model="accountRoleFilter" class="field-control">
                <option value="all">Tous les rôles</option>
                <option value="super_admin">Super-administrateur</option>
                <option value="admin">Administrateur</option>
                <option value="creator">Créateur</option>
              </select>
            </label>
            <label class="field-label">État du compte
              <select v-model="accountStatusFilter" class="field-control">
                <option value="all">Tous les états</option>
                <option value="active">Actif</option>
                <option value="inactive">Bloqué</option>
              </select>
            </label>
          </div>
          <p v-if="accountError" class="feedback error" role="alert">{{ accountError }}</p>
          <p v-if="accountLoading" class="loading-state" role="status"><UIcon name="i-lucide-loader-circle" class="spin" /> Chargement des comptes…</p>
          <div v-if="!accountLoading && !creators.length" class="empty-state surface"><UIcon name="i-lucide-users-round" /><strong>Aucun compte trouvé</strong><span>Modifiez les filtres de recherche ou créez une invitation.</span></div>
          <article v-for="creator in creators" :key="creator.id" class="record-card surface">
            <header class="record-heading">
              <div class="person-mark">{{ creator.displayName.slice(0, 1).toLocaleUpperCase('fr-FR') }}</div>
              <div class="person-copy"><strong>{{ creator.displayName }}</strong><small>{{ creator.email }} · {{ creator.role === 'super_admin' ? 'Super-administrateur' : creator.role === 'admin' ? 'Administrateur' : 'Créateur' }}</small></div>
              <span :class="['status-chip', creator.isActive ? 'status-active' : 'status-revoked']">{{ creator.isActive ? 'Compte actif' : 'Compte bloqué' }}</span>
            </header>
            <div class="record-details">
              <span v-if="creator.role !== 'super_admin' && creator.canCreateSites" class="permission-chip">Créer des sites</span>
              <span v-if="creator.canCreatePermanentSites" class="permission-chip">Sites à vie autorisés</span>
              <span v-if="creator.role === 'admin'" class="permission-chip">{{ (creator.adminScopes?.length ?? 0) >= 8 ? 'Tous les périmètres administratifs' : `Périmètres : ${creator.adminScopes?.join(', ')}` }}</span>
              <span v-for="grant in creator.siteAccess" :key="grant.siteId" class="permission-chip">{{ grant.siteName }} · {{ permissionLabels(grant).join(', ') }}</span>
              <small v-if="creator.role === 'creator' && !creator.canCreateSites && !creator.siteAccess.length">Aucun droit de création ou de collaboration n’est attribué.</small>
            </div>
            <button v-if="creator.role !== 'super_admin' || isSuperAdmin" type="button" class="quiet-button" @click="beginCreatorEdit(creator)"><UIcon :name="editingCreatorId === creator.id ? 'i-lucide-chevron-up' : 'i-lucide-settings-2'" />{{ editingCreatorId === creator.id ? 'Fermer la gestion' : creator.role === 'super_admin' ? 'Gérer le compte' : 'Gérer les accès' }}</button>
            <form v-if="editingCreatorId === creator.id && creatorDraft" class="inline-editor" @submit.prevent="saveCreatorAccess(creator)">
              <label class="toggle-line"><span><strong>Compte actif</strong><small>Désactivé, ce compte ne peut plus se connecter au studio.</small></span><input v-model="creatorDraft.isActive" type="checkbox" :disabled="creator.id === session.user.value?.id"></label>
              <template v-if="creator.role !== 'super_admin'">
              <fieldset v-if="creator.role === 'admin'" class="permissions">
                <legend>Périmètres administratifs</legend>
                <label
                  v-for="scope in [
                  ['overview','Vue d’ensemble'], ['sites','Gestion des sites'], ['accounts','Comptes & permissions'], ['replies','Réponses'], ['letters','Dictionnaire A–Z'], ['new-year','Expérience Nouvel An'], ['security','Sécurité du compte'], ['media','Médiathèque']
                  ]"
                  :key="scope[0]"
                >
                  <input v-model="creatorDraft.adminScopes" type="checkbox" :value="scope[0]">
                  <span><strong>{{ scope[1] }}</strong></span>
                </label>
              </fieldset>
              <label class="toggle-line"><span><strong>Créer de nouveaux sites</strong><small>Autoriser la création de sites indépendamment des droits par site.</small></span><input v-model="creatorDraft.canCreateSites" type="checkbox"></label>
              <label v-if="isSuperAdmin" class="toggle-line"><span><strong>Autoriser les sites à vie</strong><small>Cette personne pourra choisir la conservation sans échéance lors de la création d’un site.</small></span><input v-model="creatorDraft.canCreatePermanentSites" type="checkbox"></label>
              <fieldset class="permissions">
                <legend>Accès par site</legend>
                <article v-for="grant in creatorDraft.siteAccess" :key="grant.siteId" class="grant-editor">
                  <header><strong>{{ grant.siteName }}</strong><button type="button" class="text-action" @click="removeSiteGrant(grant.siteId)">Retirer cet accès</button></header>
                  <label><input v-model="grant.canEdit" type="checkbox"><span>Modifier le contenu</span></label>
                  <label><input v-model="grant.canPublish" type="checkbox"><span>Publier et gérer le lien</span></label>
                  <label><input v-model="grant.canManageMedia" type="checkbox"><span>Gérer les médias</span></label>
                </article>
                <p v-if="!creatorDraft.siteAccess.length" class="field-help">Aucun accès ciblé sur un site.</p>
              </fieldset>
              <div v-if="availableSites.length" class="add-grant">
                <label class="field-label">Ajouter un site
                  <select v-model="creatorDraft.newSiteId" class="field-control">
                    <option v-for="site in availableSites" :key="site.id" :value="site.id">{{ site.displayName }} · {{ site.recipientName }}</option>
                  </select>
                </label>
                <fieldset class="permissions compact-permissions">
                  <legend>Nouveaux droits</legend>
                  <label><input v-model="creatorDraft.newCanEdit" type="checkbox"><span><strong>Modifier le contenu</strong></span></label>
                  <label><input v-model="creatorDraft.newCanPublish" type="checkbox"><span><strong>Publier et gérer le lien</strong></span></label>
                  <label><input v-model="creatorDraft.newCanManageMedia" type="checkbox"><span><strong>Gérer les médias</strong></span></label>
                </fieldset>
                <button class="quiet-button" type="button" :disabled="!creatorDraft.newSiteId" @click="addSiteGrant"><UIcon name="i-lucide-plus" />Ajouter ces droits</button>
              </div>
              </template>
              <p v-if="creatorAccessError" class="feedback error" role="alert">{{ creatorAccessError }}</p>
              <div class="record-actions">
                <button class="primary-button small-button" type="submit" :disabled="creatorSavingId === creator.id"><UIcon name="i-lucide-check" />{{ creatorSavingId === creator.id ? 'Enregistrement…' : 'Enregistrer les accès' }}</button>
                <button class="quiet-button" type="button" @click="editingCreatorId = ''; creatorDraft = null">Annuler</button>
              </div>
            </form>
          </article>
          <nav v-if="accountsTotal > accountPageSize" class="account-pagination" aria-label="Pages des comptes">
            <button type="button" class="quiet-button" :disabled="accountPage <= 1 || accountLoading" @click="accountPage -= 1">Précédent</button>
            <span>Page {{ accountPage }} sur {{ accountPageCount }}</span>
            <button type="button" class="quiet-button" :disabled="accountPage >= accountPageCount || accountLoading" @click="accountPage += 1">Suivant</button>
          </nav>
        </section>
      </template>
    </section>
  </main>
</template>

<style scoped>
.invite-page{min-height:100vh;background:radial-gradient(ellipse at 12% 0,color-mix(in srgb,var(--gold) 8%,transparent),transparent 34rem),var(--page);color:var(--ink)}
.invite-topbar{position:sticky;top:0;z-index:5;display:flex;height:4rem;align-items:center;justify-content:space-between;padding:0 clamp(1rem,4vw,3rem);border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--page) 88%,transparent);backdrop-filter:blur(16px);color:var(--muted);font-size:.55rem;letter-spacing:.14em}
.back-link{display:inline-flex;align-items:center;gap:.45rem;color:var(--ink);text-decoration:none;font-size:.7rem}.back-link :deep(svg){width:.9rem}
.invite-shell{width:min(52rem,100%);margin:0 auto;padding:clamp(1.4rem,4vw,3rem) 1.2rem 4rem}
.invite-heading{margin-bottom:1.35rem}.eyebrow{margin:0;color:var(--gold);font-size:.58rem;font-weight:700;letter-spacing:.16em}.invite-heading h1{margin:.45rem 0;font-size:clamp(2rem,5vw,3rem);font-weight:500}.invite-heading h1 em{color:var(--gold-bright)}.invite-heading>p:last-child{max-width:42rem;color:var(--muted);font-size:.75rem;line-height:1.6}
.summary-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.65rem;margin:1.3rem 0}.summary-card{display:grid;gap:.18rem;padding:.8rem 1rem;border:1px solid var(--line);border-radius:.8rem;background:var(--panel)}.summary-card strong{color:var(--gold-bright);font-size:1.35rem}.summary-card span{color:var(--muted);font-size:.6rem}
.invite-tabs{display:flex;gap:.35rem;overflow-x:auto;margin:1.3rem 0;padding:.3rem;border:1px solid var(--line);border-radius:.8rem;background:color-mix(in srgb,var(--panel) 72%,transparent)}.invite-tabs button{display:flex;min-height:2.5rem;align-items:center;justify-content:center;gap:.45rem;padding:.55rem .8rem;border:1px solid transparent;border-radius:.58rem;background:transparent;color:var(--muted);font:inherit;font-size:.63rem;white-space:nowrap;cursor:pointer}.invite-tabs button:hover{color:var(--ink)}.invite-tabs button.selected{border-color:color-mix(in srgb,var(--gold) 35%,transparent);background:color-mix(in srgb,var(--gold) 10%,transparent);color:var(--gold-bright)}.invite-tabs button span,.count-chip{display:grid;min-width:1.25rem;height:1.25rem;place-items:center;padding:0 .25rem;border:1px solid var(--line);border-radius:999px;color:var(--ink);font-size:.54rem}
.invite-card{display:grid;gap:1.1rem;padding:clamp(1rem,4vw,1.8rem)}.card-heading{display:flex;align-items:center;justify-content:space-between}.card-heading h2,.section-heading h2{margin:.3rem 0 0;font-size:1.05rem;font-weight:550}.card-heading> :deep(svg){width:1.25rem;color:var(--gold)}
.field-label{display:grid;gap:.4rem;color:var(--ink);font-size:.65rem}.field-control{width:100%;min-height:2.65rem;padding:.65rem .75rem;border:1px solid var(--line);border-radius:.65rem;background:color-mix(in srgb,var(--page) 70%,transparent);color:var(--ink);font:inherit;font-size:.7rem}.field-control:focus-visible{outline:2px solid var(--gold);outline-offset:2px}.field-control option{background:var(--panel-solid);color:var(--ink)}.required{color:var(--danger);font-weight:700}.field-help,.form-note{margin:0;color:var(--muted);font-size:.59rem;line-height:1.5}
.invite-modes,.permissions{display:grid;gap:.6rem;margin:0;padding:0;border:0}.invite-modes legend,.permissions legend{margin-bottom:.15rem;color:var(--ink);font-size:.68rem;font-weight:650}.invite-mode{display:grid;grid-template-columns:auto 2.1rem minmax(0,1fr);align-items:start;gap:.65rem;padding:.8rem;border:1px solid var(--line);border-radius:.7rem;background:color-mix(in srgb,var(--page) 35%,transparent);cursor:pointer}.invite-mode--active{border-color:color-mix(in srgb,var(--gold) 58%,transparent);background:color-mix(in srgb,var(--gold) 8%,transparent)}.invite-mode>input,.permissions input,.grant-editor input{margin-top:.2rem;accent-color:var(--gold)}.mode-icon{display:grid;width:2rem;height:2rem;place-items:center;border:1px solid color-mix(in srgb,var(--gold) 30%,transparent);border-radius:.6rem;color:var(--gold)}.mode-icon :deep(svg){width:.95rem}.invite-mode>span:last-child{display:grid;gap:.22rem}.invite-mode strong,.permissions strong{color:var(--ink);font-size:.64rem}.invite-mode small,.permissions small{color:var(--muted);font-size:.58rem;line-height:1.45}
.permissions label{display:flex;align-items:flex-start;gap:.55rem;padding:.68rem;border:1px solid var(--line);border-radius:.6rem;background:color-mix(in srgb,var(--page) 32%,transparent);cursor:pointer}.permissions label span{display:grid;gap:.18rem}.compact-permissions{gap:.35rem}.compact-permissions label{padding:.5rem}.permissions label span>strong{font-size:.6rem}
.primary-button,.quiet-button{display:inline-flex;min-height:2.5rem;align-items:center;justify-content:center;gap:.45rem;padding:.58rem .85rem;border:1px solid transparent;border-radius:.65rem;font:inherit;font-size:.64rem;font-weight:650;text-decoration:none;cursor:pointer;transition:background .16s ease,border-color .16s ease,transform .16s ease}.primary-button{background:var(--primary-color);color:#fff}.primary-button:hover:not(:disabled){background:var(--gold-bright);transform:translateY(-1px)}.primary-button:disabled,.quiet-button:disabled{opacity:.55;cursor:not-allowed}.primary-button :deep(svg),.quiet-button :deep(svg){width:.9rem}.quiet-button{border-color:var(--line);background:color-mix(in srgb,var(--panel) 55%,transparent);color:var(--ink)}.quiet-button:hover:not(:disabled){border-color:color-mix(in srgb,var(--primary-color) 42%,transparent);background:color-mix(in srgb,var(--primary-color) 9%,transparent)}.danger-button{color:#f1a1a8}.small-button{min-height:2.25rem;padding:.45rem .65rem}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.feedback{margin:.7rem 0;padding:.7rem .8rem;border:1px solid var(--line);border-radius:.65rem;font-size:.63rem;line-height:1.5}.feedback.error{border-color:color-mix(in srgb,var(--danger) 35%,transparent);background:color-mix(in srgb,var(--danger) 8%,transparent);color:#f0abb1}.feedback.success{border-color:color-mix(in srgb,var(--green) 36%,transparent);background:color-mix(in srgb,var(--green) 8%,transparent);color:#b9d3b8}.loading-state{display:flex;align-items:center;gap:.5rem;color:var(--muted);font-size:.65rem}.loading-state :deep(svg){width:.9rem}
.list-section{display:grid;gap:.75rem}.section-heading{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin:.6rem 0 .2rem}.section-heading>div>p:last-child{margin:.35rem 0 0;color:var(--muted);font-size:.62rem;line-height:1.5}.section-heading h2{font-size:1rem}.section-heading .count-chip{width:1.8rem;height:1.8rem;font-size:.62rem}
.account-filters{display:grid;grid-template-columns:2fr 1fr 1fr;gap:.65rem;padding:.8rem;border:1px solid var(--line);border-radius:.8rem;background:var(--panel)}.account-pagination{display:flex;align-items:center;justify-content:center;gap:.8rem;color:var(--muted);font-size:.6rem}.account-pagination button{min-height:2.2rem}
.record-card{display:grid;gap:.8rem;padding:1rem}.record-heading{display:flex;align-items:center;gap:.65rem;min-width:0}.person-mark{display:grid;width:2.25rem;height:2.25rem;flex:none;place-items:center;border:1px solid color-mix(in srgb,var(--primary-color) 26%,transparent);border-radius:.72rem;background:color-mix(in srgb,var(--primary-color) 9%,transparent);color:var(--primary-color);font-family:var(--font-display);font-size:.9rem}.person-copy{display:grid;min-width:0;flex:1;gap:.15rem}.person-copy strong{overflow:hidden;color:var(--ink);font-size:.73rem;text-overflow:ellipsis;white-space:nowrap}.person-copy small{overflow:hidden;color:var(--muted);font-size:.58rem;text-overflow:ellipsis;white-space:nowrap}.status-chip{flex:none;padding:.3rem .5rem;border:1px solid var(--line);border-radius:999px;color:var(--muted);font-size:.55rem}.status-pending{border-color:color-mix(in srgb,var(--primary-color) 35%,transparent);color:var(--primary-color)}.status-accepted,.status-active{border-color:color-mix(in srgb,var(--green) 36%,transparent);color:#b8d5b6}.status-expired,.status-revoked{border-color:color-mix(in srgb,var(--danger) 35%,transparent);color:#f0abb1}.record-details{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem}.record-details>small,.accepted-label{color:var(--muted);font-size:.56rem}.permission-chip{padding:.27rem .45rem;border:1px solid var(--line);border-radius:999px;color:var(--muted);font-size:.54rem}.record-actions{display:flex;flex-wrap:wrap;gap:.45rem}.inline-editor{display:grid;gap:.8rem;margin-top:.1rem;padding:.85rem;border:1px solid var(--line);border-radius:.7rem;background:color-mix(in srgb,var(--page) 35%,transparent)}.grant-editor{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45rem;padding:.65rem;border:1px solid var(--line);border-radius:.6rem}.grant-editor header{display:flex;grid-column:1/-1;align-items:center;justify-content:space-between;gap:.5rem}.grant-editor header strong{font-size:.62rem}.grant-editor label{display:flex;align-items:center;gap:.3rem;padding:.25rem;border:0;background:none;color:var(--muted);font-size:.55rem}.grant-editor input{margin:0}.text-action{padding:.2rem;border:0;background:none;color:#f0abb1;font:inherit;font-size:.55rem;cursor:pointer}.add-grant{display:grid;gap:.55rem;padding:.75rem;border:1px dashed var(--line);border-radius:.65rem}.empty-state{display:grid;justify-items:center;gap:.6rem;padding:2rem 1rem;text-align:center}.empty-state :deep(svg){width:1.4rem;color:var(--primary-color)}.empty-state strong{font-size:.72rem}.empty-state span{max-width:25rem;color:var(--muted);font-size:.6rem;line-height:1.5}
.invite-result{display:flex;gap:.8rem;padding:1rem}.result-icon{width:1.2rem;flex:none;color:var(--green)}.result-copy{display:grid;width:100%;gap:.55rem}.result-copy h2{margin:0;font-size:.82rem}.result-copy p{margin:0;color:var(--muted);font-size:.62rem;line-height:1.5}.result-copy small{color:var(--muted);font-size:.55rem}.result-copy .quiet-button{justify-self:start}
.danger-button,.text-action,.feedback.error,.status-expired,.status-revoked{color:var(--danger)}.feedback.success,.status-accepted,.status-active{color:var(--green)}
@media(max-width:600px){.invite-shell{padding:1.35rem .8rem 3rem}.summary-grid{gap:.4rem}.summary-card{padding:.65rem .55rem}.summary-card strong{font-size:1.1rem}.summary-card span{font-size:.52rem}.invite-tabs button{padding:.5rem .55rem;font-size:.57rem}.record-card{padding:.8rem}.record-heading{gap:.45rem}.person-mark{width:1.9rem;height:1.9rem}.person-copy strong{font-size:.65rem}.person-copy small{font-size:.51rem}.status-chip{padding:.25rem .38rem;font-size:.5rem}.grant-editor{grid-template-columns:1fr}.grant-editor header{grid-column:auto}.record-actions>*{flex:1}.account-filters{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.spin{animation:none}.primary-button,.quiet-button{transition:none}}
</style>

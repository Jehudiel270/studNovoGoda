<script setup lang="ts">
import { TYPOGRAPHY_CHOICES, typographyStyles } from '#shared/typography'
import { DEFAULT_INTRO_ANIMATION, isIntroAnimation, type IntroAnimation } from '#shared/intro-animation'
import { DEFAULT_GIFT_DESIGN_SETTINGS, normalizeGiftDesignSettings, type GiftDesignSettings } from '#shared/gift-design'
import { GIFT_THEME_CHOICES } from '#shared/gift-themes'
import { normalizeGiftGameSettings, type GiftGameSettings } from '#shared/game-experience'
import {
  lettersForName,
  normalizeGiftLetterMeanings,
  normalizeLetterExperienceStyle,
  resolveGiftLetterMeanings,
  type LetterExperienceStyle
} from '#shared/letter-experience'
import {
  DEFAULT_GIFT_NAVIGATION_POSITION,
  normalizeGiftNavigationPosition,
  type GiftNavigationPosition
} from '#shared/gift-navigation'
import { normalizeGiftTravelStops, type GiftTravelStop, type PublicGiftTravelStop } from '#shared/travel-experience'
import { validateSiteAudioUpload, validateSiteMediaUpload, validateSiteMediaUploadBatch } from '#shared/site-media-upload'
import { getTimeZoneGroups } from '#shared/time-zones'
import { apiStatusMessage } from '~/utils/api-status-message'
import { publicSiteUrl } from '~/utils/site-url'
import {
  GALLERY_ANIMATION_CHOICES,
  GALLERY_LAYOUT_CHOICES,
  normalizeGalleryLayout,
  normalizeGiftGalleryItems,
  type GalleryLayout,
  type GiftGallerySelection
} from '#shared/gallery-experience'
import { z } from 'zod'

definePageMeta({ middleware: 'admin-auth' })

type EditableSection = {
  id: string
  slug: string
  kind: string
  title: string
  position: number
  enabled: boolean
  content: Record<string, unknown> & {
    html: string
    signature?: string
    gameSettings?: GiftGameSettings
    designSettings?: GiftDesignSettings
    galleryItems?: GiftGallerySelection[]
    letterMeanings?: Record<string, string>
    letterExperienceStyle?: LetterExperienceStyle
    navigationPosition?: GiftNavigationPosition
    travelStops?: GiftTravelStop[]
    galleryLayout?: GalleryLayout
  }
}

async function saveMediaAltText(asset: SiteMedia) {
  const altText = imageAltDraft.value[asset.id]?.trim() ?? ''
  if (altText === (asset.altText ?? '') || mediaActionId.value) return

  mediaActionId.value = asset.id
  mediaError.value = ''
  mediaMessage.value = ''
  try {
    await $fetch(`/api/admin/sites/${encodeURIComponent(id.value)}/media/${encodeURIComponent(asset.id)}`, {
      method: 'PATCH',
      body: { altText: altText || undefined }
    })
    asset.altText = altText || null
    mediaMessage.value = 'La description a été enregistrée.'
  } catch (error) {
    console.error('Impossible d’enregistrer le texte alternatif.', error)
    mediaError.value = 'Le texte alternatif n’a pas été enregistré. Réessayez.'
  } finally {
    mediaActionId.value = ''
  }
}

type EditableSite = {
  id: string
  code: string
  recipientName: string
  displayName: string
  recipientGender: 'female' | 'male' | 'nonbinary' | 'unspecified'
  relationship: string
  language: string
  tone: string
  formality: string
  timezone: string
  theme: string
  typography: string
  introAnimation: IntroAnimation
  status: 'draft' | 'published' | 'suspended'
  sections: EditableSection[]
}

type SiteMedia = {
  id: string
  kind: 'image' | 'video' | 'audio'
  secureUrl: string
  format: string
  bytes: number
  width: number | null
  height: number | null
  durationSeconds?: string | null
  altText: string | null
  createdAt: string
}

type EditableMusic = {
  mediaId: string
  enabled: boolean
  volume: number
  startOnOpen: boolean
  media: {
    id: string
    secureUrl: string
    format: string
    bytes: number
    durationSeconds: number | null
  }
}

const route = useRoute()
const requestUrl = useRequestURL()
const id = computed(() => String(route.params.id ?? ''))
const site = ref<EditableSite | null>(null)
const media = ref<SiteMedia[]>([])
const letterDefaults = ref<Record<string, Record<string, string>>>({})
const letterDefaultsError = ref('')
const mediaViewMode = ref<'grid' | 'list'>('grid')
const mediaSearch = ref('')
const galleryPickerSearch = ref('')
const galleryDrag = ref<{ sectionSlug: string, itemIndex: number } | null>(null)
const selectedSectionToAdd = ref('')
const music = ref<EditableMusic | null>(null)
const activeTab = ref<'identity' | 'design' | 'chapters' | 'music' | 'media'>('identity')
const password = ref('')
const imageFileInput = ref<HTMLInputElement | null>(null)
const selectedImages = ref<File[]>([])
const selectedVideos = ref<File[]>([])
const videoFileInput = ref<HTMLInputElement | null>(null)
const imageAltText = ref('')
const imageDragActive = ref(false)
const videoDragActive = ref(false)
const mediaUploadFileIndex = ref(0)
const mediaUploadFileCount = ref(0)
const videoRetryPending = ref(false)
const videoSelectionWarning = ref('')
const videoAltText = ref('')
const videoPreviewUrl = ref('')
const imageTargetSection = ref('')
const imageAltDraft = ref<Record<string, string>>({})
const galleryAssetSelection = ref<Record<string, string[]>>({})
const selectedAudioFile = ref<File | null>(null)
const audioDragActive = ref(false)
const selectedAudioId = ref('')
const audioPreviewUrl = ref('')
const audioElement = ref<HTMLAudioElement | null>(null)
const audioVolume = ref(0.6)
const audioEnabled = ref(true)
const audioStartOnOpen = ref(true)
const saving = ref(false)
const loading = ref(true)
const mediaLoading = ref(false)
const mediaLibraryReady = ref(false)
const mediaUploading = ref(false)
const mediaUploadProgress = ref(0)
const imageUploadButtonLabel = computed(() => mediaUploading.value
  ? `Image ${mediaUploadFileIndex.value}/${mediaUploadFileCount.value} · ${mediaUploadProgress.value}%…`
  : selectedImages.value.length > 1
    ? `Ajouter ${selectedImages.value.length} images`
    : 'Ajouter à la médiathèque')
const videoUploadButtonLabel = computed(() => mediaUploading.value
  ? `Vidéo ${mediaUploadFileIndex.value}/${mediaUploadFileCount.value} · ${mediaUploadProgress.value}%…`
  : videoRetryPending.value && selectedVideos.value.length > 0
    ? `Réessayer les ${selectedVideos.value.length} vidéo${selectedVideos.value.length === 1 ? '' : 's'} restante${selectedVideos.value.length === 1 ? '' : 's'}`
    : selectedVideos.value.length > 1
    ? `Ajouter ${selectedVideos.value.length} vidéos`
    : 'Ajouter la vidéo à la médiathèque')
const musicLoading = ref(false)
const musicSaving = ref(false)
const musicUploading = ref(false)
const musicUnlinking = ref(false)
const audioUploadProgress = ref(0)
const mediaActionId = ref('')
const loadError = ref('')
const saveError = ref('')
const mediaError = ref('')
const mediaMessage = ref('')
const musicError = ref('')
const musicMessage = ref('')
const audioUploadError = ref('')
const saved = ref(false)
const urlCopied = ref(false)

const sections = computed(() => site.value?.sections ?? [])
const timeZoneGroups = computed(() => {
  const groups = getTimeZoneGroups(site.value?.language ?? 'fr')
  const currentTimeZone = site.value?.timezone
  if (currentTimeZone && !groups.some(group => group.options.some(option => option.value === currentTimeZone))) {
    groups.push({ label: 'Autre (fuseau conservé)', options: [{ value: currentTimeZone, label: currentTimeZone }] })
  }
  return groups
})
const editableChapterChoices = [
  { slug: 'souvenirs', kind: 'memories', title: 'Souvenirs' },
  { slug: 'galerie', kind: 'gallery', title: 'Galerie' },
  { slug: 'voyage', kind: 'voyage', title: 'Voyage' },
  { slug: 'lettre', kind: 'letter', title: 'Lettre' },
  { slug: 'lettres', kind: 'letters', title: 'Lettres du prénom' },
  { slug: 'voeux', kind: 'wishes', title: 'Vœux' },
  { slug: 'jeux', kind: 'games', title: 'Jeux' },
  { slug: 'algorithmes', kind: 'algorithms', title: 'Algorithmes' },
  { slug: 'nouvel-an', kind: 'new-year', title: 'Nouvel An' },
  { slug: 'surprise', kind: 'surprise', title: 'Surprise' },
  { slug: 'reponse', kind: 'reply', title: 'Réponse' }
] as const
const addableSections = computed(() => editableChapterChoices.filter(choice =>
  !sections.value.some(section => section.slug === choice.slug)
))
const homeSection = computed(() => sections.value.find(section => section.kind === 'home'))
const designSettings = computed<GiftDesignSettings>({
  get: () => normalizeGiftDesignSettings(homeSection.value?.content.designSettings),
  set: (value) => {
    if (homeSection.value) homeSection.value.content.designSettings = value
  }
})
const navigationPosition = computed<GiftNavigationPosition>({
  get: () => normalizeGiftNavigationPosition(homeSection.value?.content.navigationPosition ?? DEFAULT_GIFT_NAVIGATION_POSITION),
  set: (value) => {
    if (homeSection.value) homeSection.value.content.navigationPosition = value
  }
})
const gamesSection = computed(() => sections.value.find(section => section.kind === 'games'))
const gameSettings = computed<GiftGameSettings>({
  get: () => normalizeGiftGameSettings(gamesSection.value?.content.gameSettings),
  set: (value) => {
    if (gamesSection.value) gamesSection.value.content.gameSettings = value
  }
})
const codeValidation = computed(() => z.string().regex(/^[a-z0-9][a-z0-9-]{5,31}$/).safeParse(site.value?.code ?? ''))
const recipientUrl = computed(() => {
  if (!site.value || !codeValidation.value.success) return ''
  return publicSiteUrl(site.value.code, requestUrl.origin)
})
const audioLibrary = computed(() => media.value.filter(item => item.kind === 'audio'))
const imageLibrary = computed(() => media.value.filter(item => item.kind === 'image'))
const videoLibrary = computed(() => media.value.filter(item => item.kind === 'video'))
const visualMediaLibrary = computed(() => media.value.filter(
  (item): item is SiteMedia & { kind: 'image' | 'video' } => item.kind === 'image' || item.kind === 'video'
))
const filteredImageLibrary = computed(() => {
  const query = mediaSearch.value.trim().toLocaleLowerCase()
  return query
    ? imageLibrary.value.filter(asset => (asset.altText ?? '').toLocaleLowerCase().includes(query))
    : imageLibrary.value
})
const audioPreviewSource = computed(() => {
  if (audioPreviewUrl.value) return audioPreviewUrl.value
  return audioLibrary.value.find(item => item.id === selectedAudioId.value)?.secureUrl ?? ''
})

onBeforeUnmount(() => {
  if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
  if (videoPreviewUrl.value) URL.revokeObjectURL(videoPreviewUrl.value)
})

useSeoMeta({ title: 'Modifier un site — STUDNOVOGODA' })

watch(site, (current, previous) => {
  if (current && previous) saved.value = false
}, { deep: true })

watch([() => site.value?.recipientName, () => site.value?.language], ([name, language], [oldName, oldLanguage]) => {
  if (!name) return
  for (const section of sections.value.filter(item => item.kind === 'letters')) {
    const meanings = { ...normalizeGiftLetterMeanings(section.content.letterMeanings) }
    for (const letter of lettersForName(name)) {
      const selectedLanguage = language ?? 'fr'
      const selectedDefault = letterDefaults.value[selectedLanguage]?.[letter]
      const oldDefault = oldLanguage ? letterDefaults.value[oldLanguage]?.[letter] : undefined
      if (oldLanguage && oldLanguage !== selectedLanguage && oldDefault && meanings[letter] === oldDefault) {
        meanings[letter] = selectedDefault ?? ''
      }
      if (!(letter in meanings) && selectedDefault) meanings[letter] = selectedDefault
    }
    section.content.letterMeanings = meanings
  }
})

watch(audioVolume, (value) => {
  if (audioElement.value) audioElement.value.volume = value
})

async function loadSite() {
  loading.value = true
  loadError.value = ''
  try {
    const loaded = await $fetch<EditableSite>(`/api/admin/sites/${encodeURIComponent(id.value)}`)
    loaded.introAnimation = isIntroAnimation(loaded.introAnimation) ? loaded.introAnimation : DEFAULT_INTRO_ANIMATION
    loaded.sections = loaded.sections.filter(section => section.kind !== 'music')
    for (const section of loaded.sections) {
      section.content.html = typeof section.content.html === 'string' ? section.content.html : ''
      if (section.kind === 'home') {
        section.content.designSettings = normalizeGiftDesignSettings(section.content.designSettings ?? DEFAULT_GIFT_DESIGN_SETTINGS)
        section.content.navigationPosition = normalizeGiftNavigationPosition(section.content.navigationPosition)
      }
      if (section.kind === 'gallery') {
        section.content.galleryItems = normalizeGiftGalleryItems(section.content.galleryItems)
      }
      if (section.kind === 'letters') {
        section.content.letterExperienceStyle = normalizeLetterExperienceStyle(section.content.letterExperienceStyle)
        section.content.letterMeanings = resolveGiftLetterMeanings(
          loaded.recipientName,
          section.content.letterMeanings,
          letterDefaults.value[loaded.language] ?? {},
          loaded.language
        )
      }
      if (section.kind === 'voyage') {
        section.content.travelStops = normalizeGiftTravelStops(section.content.travelStops)
      }
    }
    site.value = loaded
    imageTargetSection.value = loaded.sections.find(section => section.kind === 'gallery')?.slug
      ?? loaded.sections.find(section => !['home', 'games', 'reply', 'music', 'new-year'].includes(section.kind))?.slug
      ?? ''
    await Promise.all([loadMedia(), loadMusic()])
  } catch (error) {
    console.error('Impossible de charger le site à modifier.', error)
    loadError.value = 'Le site n’a pas pu être chargé. Vérifiez vos droits puis réessayez.'
  } finally {
    loading.value = false
  }
}

async function loadMedia(): Promise<boolean> {
  mediaLoading.value = true
  mediaError.value = ''
  mediaMessage.value = ''
  try {
    media.value = await $fetch<SiteMedia[]>(`/api/admin/sites/${encodeURIComponent(id.value)}/media`)
    imageAltDraft.value = Object.fromEntries(
      media.value
        .filter(item => item.kind === 'image' || item.kind === 'video')
        .map(item => [item.id, item.altText ?? ''])
    )
    mediaLibraryReady.value = true
    return true
  } catch (error) {
    console.error('Impossible de charger la médiathèque du site.', error)
    mediaLibraryReady.value = false
    mediaError.value = 'La médiathèque n’a pas pu être chargée.'
    return false
  } finally {
    mediaLoading.value = false
  }
}

async function loadMusic() {
  musicLoading.value = true
  musicError.value = ''
  try {
    music.value = await $fetch<EditableMusic | null>(`/api/admin/sites/${encodeURIComponent(id.value)}/music`)
    selectedAudioId.value = music.value?.mediaId ?? ''
    audioVolume.value = music.value?.volume ?? 0.6
    audioEnabled.value = music.value?.enabled ?? true
    audioStartOnOpen.value = music.value?.startOnOpen ?? true
  } catch (error) {
    console.error('Impossible de charger les réglages audio du site.', error)
    musicError.value = 'Les réglages audio ne sont pas accessibles avec vos droits actuels.'
  } finally {
    musicLoading.value = false
  }
}

function chooseAudio(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  const file = input.files?.[0]
  input.value = ''
  selectAudioFile(file)
}

function selectAudioFile(file?: File): boolean {
  if (!file) return false
  const validationError = validateSiteAudioUpload({ fileName: file.name, contentType: file.type, bytes: file.size })
  if (validationError === 'type') {
    selectedAudioFile.value = null
    if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
    audioPreviewUrl.value = ''
    audioUploadError.value = 'Choisissez un fichier AAC, M4A, MP3, OGG ou WAV.'
    return false
  }
  if (validationError === 'size') {
    selectedAudioFile.value = null
    if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
    audioPreviewUrl.value = ''
    audioUploadError.value = 'Le fichier ne peut pas dépasser 20 Mo.'
    return false
  }

  if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
  selectedAudioFile.value = file
  audioPreviewUrl.value = URL.createObjectURL(file)
  audioUploadError.value = ''
  musicMessage.value = ''
  return true
}

function handleAudioDrop(event: DragEvent) {
  audioDragActive.value = false
  if (musicUploading.value) return
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (files.length !== 1) {
    audioUploadError.value = 'Déposez un seul fichier audio à la fois.'
    return
  }
  if (selectAudioFile(files[0])) void uploadAudio()
}

function uploadToCloudinary(url: string, payload: FormData, onProgress = (progress: number) => { audioUploadProgress.value = progress }) {
  return new Promise<unknown>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', url)
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    })
    request.addEventListener('error', () => reject(new Error('Cloudinary upload failed due to a network error.')))
    request.addEventListener('load', () => {
      if (request.status < 200 || request.status >= 300) {
        try {
          const response = JSON.parse(request.responseText) as { error?: { message?: string }, message?: string }
          reject(new Error(response.error?.message ?? response.message ?? `Cloudinary upload returned HTTP ${request.status}.`))
        } catch {
          reject(new Error(`Cloudinary upload returned HTTP ${request.status}.`))
        }
        return
      }
      try {
        resolve(JSON.parse(request.responseText))
      } catch (error) {
        reject(error)
      }
    })
    request.send(payload)
  })
}

async function uploadAudio() {
  const file = selectedAudioFile.value
  if (!file || musicUploading.value) return
  if (music.value && !window.confirm('Remplacer la piste active ? Elle ne sera remplacée qu’après vérification du nouveau fichier.')) return

  musicUploading.value = true
  audioUploadProgress.value = 0
  audioUploadError.value = ''
  musicMessage.value = ''
  try {
    const signature = await $fetch<{
      cloudName: string
      apiKey: string
      timestamp: number
      folder: string
      publicId: string
      signature: string
    }>(`/api/admin/sites/${encodeURIComponent(id.value)}/music/sign`, {
      method: 'POST',
      body: { fileName: file.name, contentType: file.type, bytes: file.size }
    })

    const payload = new FormData()
    payload.set('file', file)
    payload.set('api_key', signature.apiKey)
    payload.set('timestamp', String(signature.timestamp))
    payload.set('folder', signature.folder)
    payload.set('public_id', signature.publicId)
    payload.set('signature', signature.signature)

    const cloudinaryResponse = await uploadToCloudinary(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/video/upload`, payload)
    const asset = z.object({
      public_id: z.string(),
      resource_type: z.literal('video')
    }).safeParse(cloudinaryResponse)
    if (!asset.success) throw new Error('Cloudinary returned invalid audio metadata.')

    const completion = await $fetch<{ cleanupPending: boolean }>(`/api/admin/sites/${encodeURIComponent(id.value)}/music/complete`, {
      method: 'POST',
      body: {
        publicId: asset.data.public_id,
        volume: audioVolume.value,
        startOnOpen: audioStartOnOpen.value
      }
    })
    if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
    audioPreviewUrl.value = ''
    selectedAudioFile.value = null
    await Promise.all([loadMedia(), loadMusic()])
    musicMessage.value = completion.cleanupPending
      ? 'La nouvelle piste est active. L’ancien fichier Cloudinary doit être nettoyé.'
      : 'La piste a été vérifiée et activée.'
  } catch (error) {
    console.error('Impossible de remplacer la piste audio.', error)
    audioUploadError.value = apiStatusMessage(error)
      || (error instanceof Error ? error.message : 'Le téléversement ou la vérification a échoué.')
  } finally {
    musicUploading.value = false
  }
}

async function selectAudioFromLibrary() {
  const selected = audioLibrary.value.find(item => item.id === selectedAudioId.value)
  if (!selected) {
    musicError.value = 'Choisissez une piste dans la médiathèque.'
    return
  }
  if (music.value?.mediaId === selected.id) return
  if (music.value && !window.confirm('Activer cette piste à la place de la piste actuelle ? L’ancienne restera dans la médiathèque.')) return

  musicSaving.value = true
  musicError.value = ''
  musicMessage.value = ''
  try {
    await $fetch(`/api/admin/sites/${encodeURIComponent(id.value)}/music/select`, {
      method: 'POST',
      body: { mediaId: selected.id, volume: audioVolume.value, startOnOpen: audioStartOnOpen.value }
    })
    await loadMusic()
    musicMessage.value = 'La piste de la médiathèque est maintenant active.'
  } catch (error) {
    console.error('Impossible de sélectionner cette piste audio.', error)
    musicError.value = 'Cette piste n’a pas pu être activée. La piste actuelle est conservée.'
  } finally {
    musicSaving.value = false
  }
}

async function saveMusicSettings() {
  if (!music.value || musicSaving.value) return
  musicSaving.value = true
  musicError.value = ''
  musicMessage.value = ''
  try {
    await $fetch(`/api/admin/sites/${encodeURIComponent(id.value)}/music`, {
      method: 'PATCH',
      body: { enabled: audioEnabled.value, volume: audioVolume.value, startOnOpen: audioStartOnOpen.value }
    })
    await loadMusic()
    musicMessage.value = 'Réglages audio enregistrés.'
  } catch (error) {
    console.error('Impossible d’enregistrer les réglages audio.', error)
    musicError.value = 'Les réglages audio n’ont pas été enregistrés.'
  } finally {
    musicSaving.value = false
  }
}

async function unlinkMusic() {
  if (!music.value || musicUnlinking.value) return
  if (!window.confirm('Retirer cette piste du site ? Le fichier restera dans la médiathèque et pourra être réactivé.')) return
  musicUnlinking.value = true
  musicError.value = ''
  musicMessage.value = ''
  try {
    await $fetch(`/api/admin/sites/${encodeURIComponent(id.value)}/music`, { method: 'DELETE' })
    await loadMusic()
    musicMessage.value = 'La piste a été retirée du site; le fichier reste dans la médiathèque.'
  } catch (error) {
    console.error('Impossible de retirer la piste audio du site.', error)
    musicError.value = apiStatusMessage(error) || 'La piste n’a pas pu être retirée.'
  } finally {
    musicUnlinking.value = false
  }
}

async function copyRecipientUrl() {
  if (!recipientUrl.value) return
  try {
    await navigator.clipboard.writeText(recipientUrl.value)
    urlCopied.value = true
    window.setTimeout(() => { urlCopied.value = false }, 1800)
  } catch (error) {
    console.error('Impossible de copier le lien destinataire.', error)
    saveError.value = 'La copie du lien a échoué. Sélectionnez l’URL pour la copier manuellement.'
  }
}

function selectImageFiles(files: File[]): boolean {
  if (!files.length) return false
  for (const file of files) {
    const validationError = validateSiteMediaUpload({ fileName: file.name, contentType: file.type, bytes: file.size }, 'image')
    if (validationError === 'type') {
      selectedImages.value = []
      imageAltText.value = ''
      mediaError.value = 'Choisissez uniquement des images JPEG, PNG ou WebP valides.'
      return false
    }
    if (validationError === 'size') {
      selectedImages.value = []
      imageAltText.value = ''
      mediaError.value = `Chaque image doit faire au maximum 5 Mo (${file.name}).`
      return false
    }
  }

  selectedImages.value = files
  imageAltText.value = ''
  mediaError.value = ''
  mediaMessage.value = ''
  return true
}

function chooseImages(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  const files = Array.from(input.files ?? [])
  input.value = ''
  selectImageFiles(files)
}

function handleImageDrop(event: DragEvent) {
  imageDragActive.value = false
  if (mediaUploading.value) return
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (selectImageFiles(files)) void uploadImage()
}

function setVideoPreview(files: File[]) {
  if (videoPreviewUrl.value) URL.revokeObjectURL(videoPreviewUrl.value)
  const firstFile = files[0]
  videoPreviewUrl.value = firstFile ? URL.createObjectURL(firstFile) : ''
}

function selectVideoFiles(files: File[]): boolean {
  if (!files.length) return false
  const { accepted: validFiles, rejected } = validateSiteMediaUploadBatch(files, 'video')
  const rejectedFiles = rejected.map(({ file, error }) => `${file.name} : ${error === 'size' ? 'dépasse la limite de 100 Mo' : 'format non pris en charge'}`)

  selectedVideos.value = validFiles
  videoRetryPending.value = false
  videoSelectionWarning.value = rejectedFiles.length
    ? `Fichiers ignorés : ${rejectedFiles.join(', ')}. Les vidéos valides restent sélectionnées.`
    : ''
  videoAltText.value = ''
  setVideoPreview(validFiles)
  mediaError.value = validFiles.length ? '' : videoSelectionWarning.value
  mediaMessage.value = ''
  return validFiles.length > 0
}

function chooseVideos(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  const files = Array.from(input.files ?? [])
  input.value = ''
  selectVideoFiles(files)
}

function handleVideoDrop(event: DragEvent) {
  videoDragActive.value = false
  if (mediaUploading.value) return
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (selectVideoFiles(files)) void uploadVideo()
}

async function uploadImageFile(file: File, altText?: string) {
  const signature = await $fetch<{
    cloudName: string
    apiKey: string
    timestamp: number
    folder: string
    publicId: string
    signature: string
  }>(`/api/admin/sites/${encodeURIComponent(id.value)}/media/sign`, {
    method: 'POST',
    body: { fileName: file.name, contentType: file.type, bytes: file.size }
  })

  const payload = new FormData()
  payload.set('file', file)
  payload.set('api_key', signature.apiKey)
  payload.set('timestamp', String(signature.timestamp))
  payload.set('folder', signature.folder)
  payload.set('public_id', signature.publicId)
  payload.set('signature', signature.signature)

  const asset = z.object({
    public_id: z.string(),
    resource_type: z.literal('image')
  }).safeParse(await uploadToCloudinary(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
    payload,
    progress => { mediaUploadProgress.value = progress }
  ))
  if (!asset.success) throw new Error('Cloudinary returned invalid image metadata.')

  await $fetch(`/api/admin/sites/${encodeURIComponent(id.value)}/media/complete`, {
    method: 'POST',
    body: { publicId: asset.data.public_id, altText }
  })
}

async function uploadImage() {
  const files = selectedImages.value
  if (!files.length || mediaUploading.value) return

  mediaUploading.value = true
  mediaUploadFileCount.value = files.length
  mediaUploadProgress.value = 0
  mediaError.value = ''
  mediaMessage.value = ''
  const failedFiles: File[] = []
  let firstFailureReason = ''
  try {
    for (const [index, file] of files.entries()) {
      mediaUploadFileIndex.value = index + 1
      mediaUploadProgress.value = 0
      try {
        await uploadImageFile(file, files.length === 1 ? imageAltText.value.trim() || undefined : undefined)
      } catch (error) {
        console.error(`Impossible de téléverser l’image « ${file.name} ».`, error)
        failedFiles.push(file)
        if (!firstFailureReason) firstFailureReason = apiStatusMessage(error) || (error instanceof Error ? error.message : 'Erreur inconnue.')
      }
    }

    const uploadedCount = files.length - failedFiles.length
    if (uploadedCount > 0) await loadMedia()
    selectedImages.value = failedFiles
    imageAltText.value = ''
    if (imageFileInput.value) imageFileInput.value.value = ''
    if (uploadedCount > 0) {
      mediaMessage.value = `${uploadedCount} image${uploadedCount === 1 ? '' : 's'} ajoutée${uploadedCount === 1 ? '' : 's'} à la médiathèque.`
    }
    if (failedFiles.length) {
      mediaError.value = `Échec pour ${failedFiles.map(file => file.name).join(', ')}. ${firstFailureReason}`
    }
  } finally {
    mediaUploading.value = false
  }
}

async function uploadInlineImage(file: File): Promise<string> {
  const signature = await $fetch<{
    cloudName: string
    apiKey: string
    timestamp: number
    folder: string
    publicId: string
    signature: string
  }>(`/api/admin/sites/${encodeURIComponent(id.value)}/media/sign`, {
    method: 'POST',
    body: { fileName: file.name, contentType: file.type, bytes: file.size }
  })
  const payload = new FormData()
  payload.set('file', file)
  payload.set('api_key', signature.apiKey)
  payload.set('timestamp', String(signature.timestamp))
  payload.set('folder', signature.folder)
  payload.set('public_id', signature.publicId)
  payload.set('signature', signature.signature)
  const asset = z.object({
    public_id: z.string(),
    resource_type: z.literal('image')
  }).safeParse(await uploadToCloudinary(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
    payload
  ))
  if (!asset.success) throw new Error('Cloudinary returned invalid image metadata.')
  const completed = await $fetch<{ secureUrl: string }>(`/api/admin/sites/${encodeURIComponent(id.value)}/media/complete`, {
    method: 'POST',
    body: { publicId: asset.data.public_id, altText: file.name }
  })
  await loadMedia()
  return completed.secureUrl
}

async function uploadVideoFile(file: File, altText?: string) {
  const signature = await $fetch<{
    cloudName: string
    apiKey: string
    timestamp: number
    folder: string
    publicId: string
    signature: string
  }>(`/api/admin/sites/${encodeURIComponent(id.value)}/media/sign`, {
    method: 'POST',
    body: { fileName: file.name, contentType: file.type, bytes: file.size, kind: 'video' }
  })

  const payload = new FormData()
  payload.set('file', file)
  payload.set('api_key', signature.apiKey)
  payload.set('timestamp', String(signature.timestamp))
  payload.set('folder', signature.folder)
  payload.set('public_id', signature.publicId)
  payload.set('signature', signature.signature)

  const response = z.object({
    public_id: z.string(),
    resource_type: z.literal('video')
  }).safeParse(await uploadToCloudinary(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/video/upload`,
    payload,
    progress => { mediaUploadProgress.value = progress }
  ))
  if (!response.success) throw new Error('Cloudinary returned invalid video metadata.')

  await $fetch(`/api/admin/sites/${encodeURIComponent(id.value)}/media/complete`, {
    method: 'POST',
    body: { publicId: response.data.public_id, kind: 'video', altText }
  })
}

async function uploadVideo() {
  const files = selectedVideos.value
  if (!files.length || mediaUploading.value) return

  mediaUploading.value = true
  mediaUploadFileCount.value = files.length
  mediaUploadProgress.value = 0
  mediaError.value = ''
  mediaMessage.value = ''
  const failedFiles: File[] = []
  let firstFailureReason = ''
  let libraryRefreshFailed = false
  let uploadedCount = 0
  try {
    for (const [index, file] of files.entries()) {
      mediaUploadFileIndex.value = index + 1
      mediaUploadProgress.value = 0
      try {
        await uploadVideoFile(file, files.length === 1 ? videoAltText.value.trim() || undefined : undefined)
        uploadedCount += 1
        libraryRefreshFailed = !await loadMedia()
      } catch (error) {
        console.error(`Impossible de téléverser la vidéo « ${file.name} ».`, error)
        failedFiles.push(file)
        if (!firstFailureReason) firstFailureReason = apiStatusMessage(error) || (error instanceof Error ? error.message : 'Erreur inconnue.')
      }
    }

    selectedVideos.value = failedFiles
    videoRetryPending.value = failedFiles.length > 0
    videoAltText.value = ''
    if (videoFileInput.value) videoFileInput.value.value = ''
    setVideoPreview(failedFiles)
    if (uploadedCount > 0) {
      mediaMessage.value = `${uploadedCount} vidéo${uploadedCount === 1 ? '' : 's'} ajoutée${uploadedCount === 1 ? '' : 's'} à la médiathèque.`
    }
    if (failedFiles.length) {
      mediaError.value = `Échec pour ${failedFiles.map(file => file.name).join(', ')}. Les vidéos en échec restent sélectionnées : réessayez. ${firstFailureReason}`
    } else if (libraryRefreshFailed) {
      mediaError.value = 'Les vidéos ont été enregistrées, mais la médiathèque n’a pas pu être actualisée. Réessayez son chargement.'
    }
  } finally {
    mediaUploading.value = false
  }
}

function escapeHtmlAttribute(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&#39;'
  })[character]!)
}

function insertImage(asset: SiteMedia) {
  const target = site.value?.sections.find(section => section.slug === imageTargetSection.value)
  if (!target) {
    mediaError.value = 'Choisissez un chapitre avant d’insérer cette image.'
    return
  }
  const secureUrl = asset.secureUrl?.trim()
  if (!secureUrl) {
    mediaError.value = 'Cette image ne possède pas d’URL sécurisée utilisable.'
    return
  }
  const altText = asset.altText?.trim()
  if (target.kind === 'gallery') {
    if (!galleryItems(target).some(item => item.mediaId === asset.id)) {
      target.content.galleryItems = [...galleryItems(target), {
        mediaId: asset.id,
        caption: '',
        animation: 'fade-up'
      }]
    }
  } else {
    target.content.html = `${target.content.html}<p><img src="${escapeHtmlAttribute(secureUrl)}" alt="${escapeHtmlAttribute(altText ?? '')}"></p>`
  }
  mediaError.value = ''
  mediaMessage.value = target.kind === 'gallery'
    ? `L’image a été ajoutée à la galerie « ${target.title} ».`
    : `L’image a été insérée dans « ${target.title} ».`
  saved.value = false
}

function galleryItems(section: EditableSection) {
  return normalizeGiftGalleryItems(section.content.galleryItems)
}

function sectionLetterEntries(section: EditableSection) {
  const meanings = section.content.letterMeanings
  if (!meanings || typeof meanings !== 'object') return []
  return lettersForName(site.value?.recipientName ?? '').map((letter): [string, string] => [
    letter,
    meanings[letter] ?? letterDefaults.value[site.value?.language ?? 'fr']?.[letter] ?? ''
  ])
}

function updateSectionLetterMeaning(section: EditableSection, letter: string, value: string) {
  const previous = section.content.letterMeanings ?? {}
  const meanings = { ...previous, [letter]: value.slice(0, 800) }
  section.content.letterMeanings = meanings
  saved.value = false
}

function travelStops(section: EditableSection) {
  return section.content.travelStops ?? []
}

function addTravelStop(section: EditableSection) {
  if (section.kind !== 'voyage') return
  section.content.travelStops = [...travelStops(section), { title: '', location: '', date: '', html: '', mediaId: undefined, mediaUrl: undefined }]
  saved.value = false
}

function updateTravelStop(section: EditableSection, index: number, patch: Partial<GiftTravelStop>) {
  const stops = [...travelStops(section)]
  const stop = stops[index]
  if (!stop) return
  stops[index] = { ...stop, ...patch }
  section.content.travelStops = stops
  saved.value = false
}

function moveTravelStop(section: EditableSection, index: number, direction: -1 | 1) {
  const stops = [...travelStops(section)]
  const target = index + direction
  if (target < 0 || target >= stops.length) return
  const current = stops[index]
  const next = stops[target]
  if (!current || !next) return
  stops[index] = next
  stops[target] = current
  section.content.travelStops = stops
  saved.value = false
}

function removeTravelStop(section: EditableSection, index: number) {
  section.content.travelStops = travelStops(section).filter((_, stopIndex) => stopIndex !== index)
  saved.value = false
}

function travelPreviewStops(section: EditableSection): PublicGiftTravelStop[] {
  return travelStops(section).map(({ mediaId, mediaUrl, ...stop }) => {
    const asset = visualMediaLibrary.value.find(item => item.id === mediaId)
    return {
      ...stop,
      ...(asset
        ? {
            media: {
              kind: asset.kind,
              url: asset.secureUrl,
              alt: asset.altText?.trim() || (asset.kind === 'video' ? 'Vidéo du voyage' : 'Souvenir du voyage')
            }
          }
        : mediaUrl
          ? { media: { kind: 'image', url: mediaUrl, alt: 'Souvenir du voyage' } }
          : {})
    }
  })
}

function unselectedGalleryMedia(section: EditableSection) {
  const selectedIds = new Set(galleryItems(section).map(item => item.mediaId))
  return visualMediaLibrary.value.filter(asset => !selectedIds.has(asset.id))
}

function galleryAvailableMedia(section: EditableSection) {
  const query = galleryPickerSearch.value.trim().toLocaleLowerCase()
  return unselectedGalleryMedia(section).filter(asset =>
    !query || (asset.altText ?? '').toLocaleLowerCase().includes(query)
  )
}

function toggleGalleryAssetSelection(section: EditableSection, mediaId: string) {
  const selectedIds = galleryAssetSelection.value[section.slug] ?? []
  galleryAssetSelection.value = {
    ...galleryAssetSelection.value,
    [section.slug]: selectedIds.includes(mediaId)
      ? selectedIds.filter(id => id !== mediaId)
      : [...selectedIds, mediaId]
  }
}

function addGalleryMedia(section: EditableSection, assets: SiteMedia[]) {
  if (mediaLoading.value || !mediaLibraryReady.value) {
    mediaError.value = 'La médiathèque doit être disponible pour ajouter un média à la galerie.'
    return
  }
  const availableIds = new Set(unselectedGalleryMedia(section).map(asset => asset.id))
  const assetsToAdd = assets.filter(asset => availableIds.has(asset.id))
  if (section.kind !== 'gallery' || !assetsToAdd.length) {
    mediaError.value = 'Choisissez un média disponible dans la médiathèque.'
    return
  }
  section.content.galleryItems = [
    ...galleryItems(section),
    ...assetsToAdd.map(asset => ({ mediaId: asset.id, caption: '', animation: 'fade-up' as const }))
  ]
  galleryAssetSelection.value = { ...galleryAssetSelection.value, [section.slug]: [] }
  saved.value = false
  mediaError.value = ''
}

function addSelectedGalleryMedia(section: EditableSection) {
  const selectedIds = new Set(galleryAssetSelection.value[section.slug] ?? [])
  addGalleryMedia(section, unselectedGalleryMedia(section).filter(asset => selectedIds.has(asset.id)))
}

function addAllGalleryMedia(section: EditableSection) {
  addGalleryMedia(section, unselectedGalleryMedia(section))
}

function updateGalleryItem(section: EditableSection, index: number, patch: Partial<GiftGallerySelection>) {
  const items = galleryItems(section)
  if (!items[index]) return
  items[index] = { ...items[index]!, ...patch }
  section.content.galleryItems = items
}

function moveGalleryItem(section: EditableSection, index: number, offset: -1 | 1) {
  const items = galleryItems(section)
  const target = index + offset
  if (target < 0 || target >= items.length) return
  const [item] = items.splice(index, 1)
  items.splice(target, 0, item!)
  section.content.galleryItems = items
}

function startGalleryDrag(section: EditableSection, index: number, event: DragEvent) {
  if (!event.dataTransfer) return
  galleryDrag.value = { sectionSlug: section.slug, itemIndex: index }
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', section.slug)
}

function dropGalleryItem(section: EditableSection, index: number) {
  const dragged = galleryDrag.value
  if (!dragged || dragged.sectionSlug !== section.slug || dragged.itemIndex === index) {
    galleryDrag.value = null
    return
  }

  const items = galleryItems(section)
  const [item] = items.splice(dragged.itemIndex, 1)
  if (item) {
    items.splice(Math.min(index, items.length), 0, item)
    section.content.galleryItems = items
    mediaMessage.value = 'Ordre des images mis à jour. Enregistrez les modifications pour le conserver.'
    mediaError.value = ''
    saved.value = false
  }
  galleryDrag.value = null
}

function removeGalleryItem(section: EditableSection, index: number) {
  const items = galleryItems(section)
  items.splice(index, 1)
  section.content.galleryItems = items
}

async function deleteMedia(asset: SiteMedia) {
  const label = asset.kind === 'audio' ? 'cette piste audio' : 'ce média'
  if (!window.confirm(`Supprimer définitivement ${label} de Cloudinary ?`)) return
  mediaActionId.value = asset.id
  mediaError.value = ''
  mediaMessage.value = ''
  try {
    await $fetch(`/api/admin/media/${asset.id}`, { method: 'DELETE' })
    media.value = media.value.filter(item => item.id !== asset.id)
    mediaMessage.value = 'Le média a été supprimé.'
  } catch (error) {
    console.error('Impossible de supprimer ce média.', error)
    mediaError.value = 'La suppression a échoué. Si ce média est encore utilisé ou lié à la musique, retirez-le de son emplacement puis réessayez.'
  } finally {
    mediaActionId.value = ''
  }
}

async function saveSite() {
  if (!site.value || saving.value) return
  if (gamesSection.value?.enabled && gameSettings.value.enabledGames.length === 0) {
    saveError.value = 'Choisissez au moins une activité pour conserver le chapitre Jeux.'
    activeTab.value = 'chapters'
    return
  }
  if (!codeValidation.value.success) {
    saveError.value = 'Le code du lien doit contenir 6 à 32 caractères, commencer par une minuscule ou un chiffre et ne contenir que minuscules, chiffres et tirets.'
    activeTab.value = 'identity'
    return
  }
  saving.value = true
  saved.value = false
  saveError.value = ''
  try {
    const { id: _id, code: _code, status: _status, sections: siteSections, ...details } = site.value
    await $fetch(`/api/admin/sites/${encodeURIComponent(id.value)}`, {
      method: 'PUT',
      body: {
        code: site.value.code,
        ...details,
        ...(password.value ? { password: password.value } : {}),
        sections: siteSections.map(({ id: _sectionId, position: _position, ...section }) => section)
      }
    })
    password.value = ''
    saved.value = true
  } catch (error) {
    console.error('Impossible d’enregistrer les modifications du site.', error)
    const apiMessage = (error as { data?: { statusMessage?: string } }).data?.statusMessage
    saveError.value = apiMessage || 'Les modifications n’ont pas été enregistrées. Vérifiez les champs et réessayez.'
  } finally {
    saving.value = false
  }
}

function moveSection(index: number, offset: -1 | 1) {
  if (!site.value) return
  const target = index + offset
  if (target < 0 || target >= site.value.sections.length) return
  const [section] = site.value.sections.splice(index, 1)
  site.value.sections.splice(target, 0, section!)
}

function addSection() {
  if (!site.value || site.value.sections.length >= 20) return
  const choice = editableChapterChoices.find(item => item.slug === selectedSectionToAdd.value)
  if (!choice || sections.value.some(section => section.slug === choice.slug)) return

  const content: EditableSection['content'] = { html: '' }
  if (choice.kind === 'gallery') {
    content.galleryItems = []
    content.galleryLayout = 'masonry'
  } else if (choice.kind === 'voyage') {
    content.travelStops = []
  } else if (choice.kind === 'letters') {
    content.letterMeanings = resolveGiftLetterMeanings(site.value.recipientName, {}, letterDefaults.value[site.value.language] ?? {}, site.value.language)
  } else if (choice.kind === 'games') {
    content.gameSettings = normalizeGiftGameSettings(undefined)
  }

  site.value.sections.push({
    id: crypto.randomUUID(),
    slug: choice.slug,
    kind: choice.kind,
    title: choice.title,
    position: site.value.sections.length,
    enabled: true,
    content
  })
  selectedSectionToAdd.value = ''
  saved.value = false
}

function removeSection(section: EditableSection) {
  if (!site.value || section.kind === 'home') return
  if (!window.confirm(`Retirer le chapitre « ${section.title} » de ce site ?`)) return
  site.value.sections = site.value.sections.filter(item => item.id !== section.id)
  saved.value = false
}

function setSectionEnabled(section: EditableSection, enabled: boolean) {
  if (section.slug === 'accueil' && !enabled) return
  section.enabled = enabled
}

onMounted(async () => {
  await loadLetterDefaults()
  await loadSite()
})

async function loadLetterDefaults() {
  letterDefaultsError.value = ''
  try {
    const response = await $fetch<{ meaningsByLanguage: Record<string, Record<string, string>> }>('/api/admin/letters')
    letterDefaults.value = response.meaningsByLanguage
  } catch (error) {
    console.error('Impossible de charger les valeurs communes du dictionnaire.', error)
    letterDefaultsError.value = 'Le dictionnaire commun est indisponible ; les valeurs déjà enregistrées restent modifiables.'
  }
}
</script>

<template>
  <main class="edit-page">
    <AdminBreadcrumb />
    <header class="edit-topbar">
    <span v-if="site" class="edit-status" :class="{ 'edit-status--published': site.status === 'published', 'edit-status--suspended': site.status === 'suspended' }"><i />{{ site.status === 'published' ? 'Site publié' : site.status === 'suspended' ? 'Site suspendu' : 'Brouillon' }}</span>
    </header>

    <section class="edit-shell">
      <header class="edit-heading">
        <p class="eyebrow">STUDIO · MODIFIER UN SITE</p>
        <h1 class="serif">Faites-le <em>évoluer.</em></h1>
        <p>Les modifications sont enregistrées ensemble; le site publié reste en ligne pendant l’édition.</p>
      </header>

      <div v-if="loading" class="state-card surface" role="status"><UIcon name="i-lucide-loader-circle" class="spin" />Chargement du site…</div>
      <div v-else-if="loadError" class="state-card surface" role="alert"><UIcon name="i-lucide-cloud-alert" /><p>{{ loadError }}</p><button class="quiet-button" type="button" @click="loadSite">Réessayer</button></div>

      <form v-else-if="site" class="edit-form" @submit.prevent="saveSite">
        <nav class="edit-tabs surface" aria-label="Sections de l’éditeur">
          <button type="button" :class="{ 'is-active': activeTab === 'identity' }" :aria-current="activeTab === 'identity' ? 'step' : undefined" @click="activeTab = 'identity'"><span>01</span>Identité & lien</button>
          <button type="button" :class="{ 'is-active': activeTab === 'design' }" :aria-current="activeTab === 'design' ? 'step' : undefined" @click="activeTab = 'design'"><span>02</span>Design & animation</button>
          <button type="button" :class="{ 'is-active': activeTab === 'chapters' }" :aria-current="activeTab === 'chapters' ? 'step' : undefined" @click="activeTab = 'chapters'"><span>03</span>Chapitres</button>
          <button type="button" :class="{ 'is-active': activeTab === 'music' }" :aria-current="activeTab === 'music' ? 'step' : undefined" @click="activeTab = 'music'"><span>04</span>Musique</button>
          <button type="button" :class="{ 'is-active': activeTab === 'media' }" :aria-current="activeTab === 'media' ? 'step' : undefined" @click="activeTab = 'media'"><span>05</span>Médiathèque</button>
        </nav>
        <p class="edit-save-state" role="status"><UIcon :name="saved ? 'i-lucide-circle-check' : 'i-lucide-pencil-line'" />{{ saved ? 'Modifications générales enregistrées.' : 'Modifications générales en attente d’enregistrement.' }}</p>

        <section v-if="activeTab === 'identity'" class="edit-card surface">
          <header class="card-heading"><span>01</span><div><h2>Destinataire et ambiance</h2><p>Le ton, le thème et la typographie du site.</p></div></header>
          <p class="required-legend"><span aria-hidden="true">*</span> Champ obligatoire</p>
          <div class="field-grid">
            <label class="field-label"><span>Prénom et nom <span class="required-mark" aria-label="Obligatoire">*</span></span><input v-model="site.recipientName" class="field-control" autocomplete="name" required maxlength="120"></label>
            <label class="field-label"><span>Nom affiché <span class="required-mark" aria-label="Obligatoire">*</span></span><input v-model="site.displayName" class="field-control" required maxlength="160"></label>
            <label class="field-label">Genre grammatical
              <select v-model="site.recipientGender" class="field-control"><option value="unspecified">Ne pas préciser</option><option value="female">Féminin</option><option value="male">Masculin</option><option value="nonbinary">Neutre</option></select>
            </label>
            <label class="field-label"><span>Relation <span class="required-mark" aria-label="Obligatoire">*</span></span>
              <select v-model="site.relationship" class="field-control" required><option value="family">Famille</option><option value="friend">Ami·e</option><option value="couple">En couple</option><option value="colleague">Collègue</option><option value="other">Autre</option></select>
            </label>
            <label class="field-label"><span>Langue <span class="required-mark" aria-label="Obligatoire">*</span></span>
              <select v-model="site.language" class="field-control" required><option value="fr">Français</option><option value="en">English</option><option value="es">Español</option><option value="pt">Português</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="nl">Nederlands</option><option value="pl">Polski</option><option value="ru">Русский</option><option value="uk">Українська</option><option value="tr">Türkçe</option><option value="ar">العربية</option><option value="hi">हिन्दी</option><option value="zh">简体中文</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="sw">Kiswahili</option></select>
            </label>
            <label class="field-label">Fuseau horaire du site · passage à minuit
              <select v-model="site.timezone" class="field-control" required>
                <optgroup v-for="group in timeZoneGroups" :key="group.label" :label="group.label">
                  <option v-for="timeZone in group.options" :key="timeZone.value" :value="timeZone.value">{{ timeZone.label }}</option>
                </optgroup>
              </select>
              <small class="field-help">Le compte à rebours et l’événement de minuit suivent ce fuseau horaire.</small>
            </label>
            <label class="field-label"><span>Ton <span class="required-mark" aria-label="Obligatoire">*</span></span>
              <select v-model="site.tone" class="field-control" required><option value="warm">Chaleureux</option><option value="playful">Complice et léger</option><option value="poetic">Poétique</option><option value="formal">Élégant et sobre</option></select>
            </label>
          </div>
          <fieldset class="edit-typography-fieldset">
            <legend>Typographie <span class="required-mark" aria-label="Obligatoire">*</span></legend>
            <div class="edit-typography-grid">
              <label v-for="choice in TYPOGRAPHY_CHOICES" :key="choice.value" class="edit-typography-choice" :class="{ 'is-selected': site.typography === choice.value }">
                <input v-model="site.typography" type="radio" name="site-typography" :value="choice.value" required>
                <strong :style="typographyStyles(choice.value)">STUDNOVOGODA</strong>
                <span>{{ choice.label }}</span>
              </label>
            </div>
          </fieldset>
          <fieldset class="edit-theme-fieldset">
            <legend>Univers visuel</legend>
            <div class="edit-theme-grid">
              <button
                v-for="theme in GIFT_THEME_CHOICES"
                :key="theme.value"
                type="button"
                :class="{ 'is-selected': site.theme === theme.value }"
                :aria-pressed="site.theme === theme.value"
                @click="site.theme = theme.value"
              >
                <span :style="{ background: theme.background }"><UIcon name="i-lucide-sparkles" /><b>Aa</b><i /></span>
                <small>{{ theme.label }}</small>
              </button>
            </div>
            <label class="field-label edit-theme-custom">Identifiant personnalisé (facultatif)<input v-model="site.theme" class="field-control" maxlength="48" aria-describedby="edit-theme-help"></label>
            <small id="edit-theme-help" class="field-help">Choisissez une ambiance ci-dessus, ou saisissez un identifiant de thème personnalisé si vous en avez déjà défini un.</small>
          </fieldset>
          <div class="recipient-link">
            <label class="field-label" for="recipient-code">Code du lien destinataire <span class="required-mark" aria-label="Obligatoire">*</span></label>
            <div class="recipient-link__row">
              <input id="recipient-code" v-model="site.code" class="field-control code-control" type="text" required minlength="6" maxlength="32" pattern="[a-z0-9][a-z0-9-]{5,31}" autocapitalize="off" spellcheck="false" autocomplete="off" aria-describedby="recipient-code-help recipient-code-error">
              <button type="button" class="quiet-button copy-link-button" :disabled="!recipientUrl" @click="copyRecipientUrl"><UIcon :name="urlCopied ? 'i-lucide-check' : 'i-lucide-copy'" />{{ urlCopied ? 'Copié' : 'Copier le lien' }}</button>
            </div>
            <small id="recipient-code-help" class="field-help">6 à 32 caractères, minuscules, chiffres et tirets; le premier caractère doit être une minuscule ou un chiffre.</small>
            <p v-if="!codeValidation.success" id="recipient-code-error" class="form-error" role="alert">Code invalide : vérifiez le format avant d’enregistrer.</p>
            <a v-else-if="recipientUrl" class="recipient-link__preview" :href="recipientUrl" target="_blank" rel="noopener noreferrer">{{ recipientUrl }}</a>
            <p v-else class="field-help">L’URL de prévisualisation nécessite une URL de site configurée.</p>
          </div>
          <label class="field-label password-field">Nouveau mot de passe destinataire (facultatif)
            <input v-model="password" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" placeholder="Laisser vide pour conserver le mot de passe actuel">
            <small class="field-help">12 caractères minimum. Uniquement haché côté serveur.</small>
          </label>
        </section>

        <section v-if="activeTab === 'design'" class="edit-card surface">
          <header class="card-heading"><span>02</span><div><h2>Direction artistique et ouverture</h2><p>Les réglages sont conservés avec l’accueil et appliqués au site publié après enregistrement.</p></div></header>
          <GiftNavigationPositionPicker v-model="navigationPosition" :disabled="saving" />
          <GiftDesignStudio v-model:animation="site.introAnimation" v-model:settings="designSettings" />
        </section>

        <section v-if="activeTab === 'chapters'" class="edit-card surface">
          <header class="card-heading"><span>02</span><div><h2>Menu et chapitres</h2><p>Ajoutez, réordonnez, modifiez ou retirez les pages du site.</p></div></header>
          <div class="section-add">
            <label class="field-label">Ajouter un chapitre
              <select v-model="selectedSectionToAdd" class="field-control" :disabled="!addableSections.length || sections.length >= 20">
                <option value="" disabled>Choisir une page à ajouter</option>
                <option v-for="choice in addableSections" :key="choice.slug" :value="choice.slug">{{ choice.title }}</option>
              </select>
            </label>
            <button type="button" class="primary-button" :disabled="!selectedSectionToAdd || sections.length >= 20" @click="addSection"><UIcon name="i-lucide-plus" />Ajouter</button>
          </div>
          <p v-if="sections.length >= 20" class="field-help">La limite de 20 chapitres est atteinte.</p>
          <article v-for="(section, index) in sections" :key="section.id" class="section-editor">
          <details class="section-editor__details" :open="index === 0 || section.kind === 'games'">
            <summary class="section-summary">
              <span><small>CHAPITRE {{ String(index + 1).padStart(2, '0') }}</small><strong>{{ section.title || section.slug }}</strong></span>
              <span class="section-summary__status">{{ section.enabled ? 'Dans le menu' : 'Masqué' }}<UIcon name="i-lucide-chevron-down" /></span>
            </summary>
            <header class="section-heading">
              <div><small>CHAPITRE {{ String(index + 1).padStart(2, '0') }}</small><strong>{{ section.slug }}</strong></div>
              <div class="section-actions">
                <button type="button" class="icon-button" :disabled="index === 0" :aria-label="`Monter ${section.title}`" @click="moveSection(index, -1)"><UIcon name="i-lucide-arrow-up" /></button>
                <button type="button" class="icon-button" :disabled="index === sections.length - 1" :aria-label="`Descendre ${section.title}`" @click="moveSection(index, 1)"><UIcon name="i-lucide-arrow-down" /></button>
                <label class="enable-toggle"><input :checked="section.enabled" type="checkbox" :disabled="section.slug === 'accueil'" @change="setSectionEnabled(section, ($event.target as HTMLInputElement).checked)"><span>Dans le menu</span></label>
                <button type="button" class="icon-button section-remove" :disabled="section.kind === 'home'" :aria-label="`Retirer le chapitre ${section.title}`" @click="removeSection(section)"><UIcon name="i-lucide-trash-2" /></button>
              </div>
            </header>
            <label class="field-label">Titre du lien du menu<input v-model="section.title" class="field-control" maxlength="160" required></label>
            <ClientOnly v-if="!['home', 'games', 'reply', 'music', 'voyage', 'memories', 'gallery', 'letters', 'algorithms'].includes(section.kind)">
              <RichTextEditor v-model="section.content.html" :label="`Contenu : ${section.title}`" :aria-label="`Contenu du chapitre ${section.title}`" :min-height="160" :max-characters="6000" :on-upload-image="uploadInlineImage" />
              <template #fallback><textarea v-model="section.content.html" class="field-control" rows="7" :aria-label="`Contenu du chapitre ${section.title}`" /></template>
            </ClientOnly>
            <section v-if="section.kind === 'gallery'" class="gallery-editor" :aria-label="`Médias de la galerie ${section.title}`">
              <header><div><h3>Galerie de médias</h3><p>Ajoutez des images ou des vidéos de la médiathèque, puis définissez leur légende et animation.</p></div><span>{{ galleryItems(section).length }} média{{ galleryItems(section).length === 1 ? '' : 's' }}</span></header>
              <label class="field-label">Disposition de la galerie
                <select :value="normalizeGalleryLayout(section.content.galleryLayout)" class="field-control" @change="section.content.galleryLayout = ($event.target as HTMLSelectElement).value as GalleryLayout">
                  <option v-for="choice in GALLERY_LAYOUT_CHOICES" :key="choice.value" :value="choice.value">{{ choice.label }}</option>
                </select>
              </label>
              <p v-if="mediaLoading" class="field-help" role="status">Chargement de la médiathèque…</p>
              <p v-else-if="!mediaLibraryReady" class="form-error" role="alert">La médiathèque est indisponible. Réessayez son chargement avant de modifier la galerie.</p>
              <label v-if="mediaLibraryReady && visualMediaLibrary.length" class="field-label">Rechercher un média
                <input v-model="galleryPickerSearch" class="field-control" type="search" placeholder="Filtrer par texte alternatif">
              </label>
              <div v-if="mediaLibraryReady" class="gallery-picker">
                <button
                  v-for="asset in galleryAvailableMedia(section)"
                  :key="asset.id"
                  type="button"
                  class="gallery-picker__item"
                  :class="{ 'gallery-picker__item--selected': galleryAssetSelection[section.slug]?.includes(asset.id) }"
                  :aria-pressed="galleryAssetSelection[section.slug]?.includes(asset.id) ?? false"
                  @click="toggleGalleryAssetSelection(section, asset.id)"
                >
                  <video v-if="asset.kind === 'video'" :src="asset.secureUrl" muted playsinline preload="metadata" :aria-label="asset.altText || 'Aperçu de la vidéo'" />
                  <img v-else :src="asset.secureUrl" :alt="asset.altText || ''" loading="lazy">
                  <span><strong>{{ asset.altText || (asset.kind === 'video' ? 'Vidéo sans description' : 'Image sans description') }}</strong><small>{{ asset.kind === 'video' ? 'Vidéo' : `${asset.width} × ${asset.height}` }}</small></span>
                  <UIcon v-if="galleryAssetSelection[section.slug]?.includes(asset.id)" name="i-lucide-circle-check" />
                </button>
                <button type="button" class="gallery-picker__add" :disabled="!galleryAssetSelection[section.slug]?.length" @click="addSelectedGalleryMedia(section)">
                  <UIcon name="i-lucide-images" />
                  <strong>Ajouter la sélection</strong>
                  <small>{{ galleryAssetSelection[section.slug]?.length ?? 0 }} média{{ galleryAssetSelection[section.slug]?.length === 1 ? '' : 's' }} sélectionné{{ galleryAssetSelection[section.slug]?.length === 1 ? '' : 's' }}</small>
                </button>
                <button type="button" class="gallery-picker__add gallery-picker__add--all" :disabled="!unselectedGalleryMedia(section).length" @click="addAllGalleryMedia(section)">
                  <UIcon name="i-lucide-list-plus" />
                  <strong>Tout ajouter</strong>
                  <small>{{ unselectedGalleryMedia(section).length }} média{{ unselectedGalleryMedia(section).length === 1 ? '' : 's' }} hors galerie</small>
                </button>
              </div>
              <p v-if="mediaLibraryReady && !visualMediaLibrary.length" class="field-help">Téléversez d’abord des images ou vidéos dans l’onglet Médiathèque.</p>
              <p v-else-if="mediaLibraryReady && visualMediaLibrary.length && !unselectedGalleryMedia(section).length" class="field-help">Tous les médias de la médiathèque sont déjà dans cette galerie.</p>
              <p v-else-if="mediaLibraryReady && unselectedGalleryMedia(section).length && !galleryAvailableMedia(section).length" class="field-help">Aucun média ne correspond à cette recherche.</p>
              <div v-if="galleryItems(section).length" class="gallery-admin-list">
                <article
                  v-for="(item, itemIndex) in galleryItems(section)"
                  :key="item.mediaId"
                  class="gallery-admin-item"
                  :class="{ 'gallery-admin-item--dragging': galleryDrag?.sectionSlug === section.slug && galleryDrag.itemIndex === itemIndex }"
                  @dragover.prevent
                  @drop.prevent="dropGalleryItem(section, itemIndex)"
                >
                  <video
                    v-if="visualMediaLibrary.find(asset => asset.id === item.mediaId)?.kind === 'video'"
                    :src="visualMediaLibrary.find(asset => asset.id === item.mediaId)?.secureUrl"
                    muted
                    playsinline
                    preload="metadata"
                    :aria-label="visualMediaLibrary.find(asset => asset.id === item.mediaId)?.altText || 'Aperçu de la vidéo'"
                  />
                  <img
                    v-else
                    :src="visualMediaLibrary.find(asset => asset.id === item.mediaId)?.secureUrl"
                    :alt="visualMediaLibrary.find(asset => asset.id === item.mediaId)?.altText || ''"
                  >
                  <div class="gallery-admin-fields">
                    <details class="gallery-caption-details">
                      <summary>{{ item.caption ? 'Modifier la légende riche' : 'Ajouter une légende riche' }}</summary>
                      <ClientOnly>
                        <RichTextEditor
                          :model-value="item.caption"
                          :aria-label="`Légende du média ${itemIndex + 1}`"
                          :placeholder="'Racontez ce que ce média représente…'"
                          :min-height="110"
                          :max-characters="800"
                          compact
                          :on-upload-image="uploadInlineImage"
                          @update:model-value="updateGalleryItem(section, itemIndex, { caption: $event })"
                        />
                        <template #fallback><textarea :value="item.caption" class="field-control" rows="4" :aria-label="`Légende de l’image ${itemIndex + 1}`" @input="updateGalleryItem(section, itemIndex, { caption: ($event.target as HTMLTextAreaElement).value })" /></template>
                      </ClientOnly>
                    </details>
                    <label class="field-label">Animation
                      <select :value="item.animation" class="field-control" @change="updateGalleryItem(section, itemIndex, { animation: ($event.target as HTMLSelectElement).value as GiftGallerySelection['animation'] })">
                        <option v-for="choice in GALLERY_ANIMATION_CHOICES" :key="choice.value" :value="choice.value">{{ choice.label }}</option>
                      </select>
                    </label>
                  </div>
                  <div class="gallery-admin-actions">
                    <button type="button" class="icon-button drag-handle" draggable="true" :aria-label="`Déplacer le média ${itemIndex + 1} par glisser-déposer`" title="Glisser pour réorganiser" @dragstart="startGalleryDrag(section, itemIndex, $event)" @dragend="galleryDrag = null"><UIcon name="i-lucide-grip-vertical" /></button>
                    <button type="button" class="icon-button" :disabled="itemIndex === 0" :aria-label="`Monter le média ${itemIndex + 1}`" @click="moveGalleryItem(section, itemIndex, -1)"><UIcon name="i-lucide-arrow-up" /></button>
                    <button type="button" class="icon-button" :disabled="itemIndex === galleryItems(section).length - 1" :aria-label="`Descendre le média ${itemIndex + 1}`" @click="moveGalleryItem(section, itemIndex, 1)"><UIcon name="i-lucide-arrow-down" /></button>
                    <button type="button" class="icon-button" :aria-label="`Retirer le média ${itemIndex + 1} de la galerie`" @click="removeGalleryItem(section, itemIndex)"><UIcon name="i-lucide-trash-2" /></button>
                  </div>
                </article>
              </div>
              <p v-else class="field-help">Aucun média sélectionné. Le contenu riche de ce chapitre reste indépendant de cette galerie.</p>
            </section>
            <label v-if="section.kind === 'letter'" class="field-label">Signature facultative<input v-model="section.content.signature" class="field-control" maxlength="120"></label>
            <section v-if="section.kind === 'letters'" class="section-letter-editor">
              <LetterExperienceStylePicker
                :model-value="normalizeLetterExperienceStyle(section.content.letterExperienceStyle)"
                :disabled="saving"
                @update:model-value="section.content.letterExperienceStyle = $event"
              />
              <header><div><h3>Significations personnalisées</h3><p>Modifiez les valeurs appliquées à ce prénom et ce nom ; le dictionnaire commun reste inchangé.</p></div><span>{{ sectionLetterEntries(section).length }} lettre{{ sectionLetterEntries(section).length === 1 ? '' : 's' }}</span></header>
              <p v-if="letterDefaultsError" class="field-help" role="status">{{ letterDefaultsError }}</p>
              <div class="section-letter-editor__grid">
                <label v-for="[letter, meaning] in sectionLetterEntries(section)" :key="letter" class="field-label">
                  <span>{{ letter }}</span>
                  <textarea :value="meaning" class="field-control" maxlength="800" rows="2" :aria-label="`Signification de ${letter}`" @input="updateSectionLetterMeaning(section, letter, ($event.target as HTMLTextAreaElement).value)" />
                </label>
              </div>
              <LettersExperience
                v-if="site"
                :name="site.recipientName"
                :meanings="(section.content.letterMeanings as Record<string, string>)"
                :variant="normalizeLetterExperienceStyle(section.content.letterExperienceStyle)"
                :style="{
                  '--gift-primary': designSettings.primaryColor,
                  '--gift-secondary': designSettings.secondaryColor,
                  '--gift-background': designSettings.backgroundColor
                }"
              />
              <NuxtLink to="/workspace/letters">Gérer les valeurs communes A–Z</NuxtLink>
            </section>
            <section v-if="section.kind === 'voyage'" class="section-travel-editor">
              <header><div><h3>Itinéraire du voyage</h3><p>Organisez autant d’étapes que voulu, avec un récit riche et une image ou vidéo facultative.</p></div><span>{{ travelStops(section).length }} étape{{ travelStops(section).length === 1 ? '' : 's' }}</span></header>
              <article v-for="(stop, stopIndex) in travelStops(section)" :key="stopIndex" class="section-travel-editor__stop">
                <header><strong>Étape {{ String(stopIndex + 1).padStart(2, '0') }}</strong>
                  <div>
                    <button type="button" class="icon-button" :disabled="stopIndex === 0" :aria-label="`Monter l’étape ${stopIndex + 1}`" @click="moveTravelStop(section, stopIndex, -1)"><UIcon name="i-lucide-arrow-up" /></button>
                    <button type="button" class="icon-button" :disabled="stopIndex === travelStops(section).length - 1" :aria-label="`Descendre l’étape ${stopIndex + 1}`" @click="moveTravelStop(section, stopIndex, 1)"><UIcon name="i-lucide-arrow-down" /></button>
                    <button type="button" class="icon-button section-travel-editor__remove" :aria-label="`Supprimer l’étape ${stopIndex + 1}`" @click="removeTravelStop(section, stopIndex)"><UIcon name="i-lucide-trash-2" /></button>
                  </div>
                </header>
                <div class="field-grid">
                  <label class="field-label"><span>Titre <span class="required-mark" aria-label="Obligatoire">*</span></span><input :value="stop.title" class="field-control" maxlength="120" required @input="updateTravelStop(section, stopIndex, { title: ($event.target as HTMLInputElement).value })"></label>
                  <label class="field-label">Lieu<input :value="stop.location" class="field-control" maxlength="160" placeholder="Ex. Lyon, France" @input="updateTravelStop(section, stopIndex, { location: ($event.target as HTMLInputElement).value })"></label>
                  <label class="field-label">Date ou période<input :value="stop.date" class="field-control" maxlength="48" placeholder="Ex. Juin 2025" @input="updateTravelStop(section, stopIndex, { date: ($event.target as HTMLInputElement).value })"></label>
                  <label class="field-label">Média de l’étape
                    <select :value="stop.mediaId ?? ''" class="field-control" @change="updateTravelStop(section, stopIndex, { mediaId: ($event.target as HTMLSelectElement).value || undefined, mediaUrl: undefined })">
                      <option value="">Aucun média</option>
                      <option v-for="asset in visualMediaLibrary" :key="asset.id" :value="asset.id">{{ asset.kind === 'video' ? 'Vidéo' : 'Image' }} · {{ asset.altText || asset.format.toUpperCase() }}</option>
                    </select>
                  </label>
                  <label class="field-label">Ou lien HTTPS vers une photo
                    <input :value="stop.mediaUrl ?? ''" class="field-control" type="url" inputmode="url" placeholder="https://…" @input="updateTravelStop(section, stopIndex, { mediaUrl: ($event.target as HTMLInputElement).value, mediaId: undefined })">
                  </label>
                </div>
                <ClientOnly>
                  <RichTextEditor
                    :model-value="stop.html"
                    :label="`Récit de l’étape ${stopIndex + 1}`"
                    placeholder="Racontez ce qui rend ce moment précieux…"
                    :min-height="130"
                    :max-characters="6000"
                    compact
                    :on-upload-image="uploadInlineImage"
                    @update:model-value="updateTravelStop(section, stopIndex, { html: $event })"
                  />
                  <template #fallback><textarea :value="stop.html" class="field-control" rows="5" :aria-label="`Récit de l’étape ${stopIndex + 1}`" @input="updateTravelStop(section, stopIndex, { html: ($event.target as HTMLTextAreaElement).value })" /></template>
                </ClientOnly>
              </article>
              <button type="button" class="quiet-button section-travel-editor__add" @click="addTravelStop(section)"><UIcon name="i-lucide-plus" />Ajouter une étape</button>
              <div v-if="travelStops(section).length" class="section-travel-editor__preview" :style="{ '--gift-primary': designSettings.primaryColor, '--gift-secondary': designSettings.secondaryColor, '--gift-background': designSettings.backgroundColor }">
                <p>APERÇU EN DIRECT</p>
                <TravelExperience :title="section.title" :stops="travelPreviewStops(section)" />
              </div>
            </section>
            <GameSettingsEditor v-if="section.kind === 'games'" v-model="gameSettings" :theme-colors="designSettings" />
            <p v-if="section.kind === 'memories'" class="system-section"><UIcon name="i-lucide-film" />La page reprend l’expérience Souvenirs de Réa et utilise automatiquement toutes les photos et vidéos de la médiathèque.</p>
            <p v-if="section.kind === 'games' || section.kind === 'algorithms' || section.kind === 'reply' || section.kind === 'music'" class="system-section"><UIcon name="i-lucide-sparkles" />{{ section.kind === 'algorithms' ? 'La page Algorithmes est intégrée au site et ses activités se règlent directement par le destinataire.' : 'Ce chapitre utilise une expérience interactive intégrée au site.' }}</p>
          </details>
          </article>
        </section>

        <section v-if="activeTab === 'music'" class="edit-card surface">
          <header class="card-heading"><span>03</span><div><h2>Musique du site</h2><p>Choisissez et prévisualisez une piste, puis réglez son volume et son démarrage.</p></div></header>
          <p v-if="musicLoading" class="field-help" role="status">Chargement des réglages audio…</p>
          <div v-if="musicError" class="music-load-error">
            <p class="form-error" role="alert">{{ musicError }}</p>
            <button type="button" class="quiet-button" :disabled="musicLoading" @click="loadMusic">Réessayer</button>
          </div>
          <div v-if="!musicError" class="music-editor">
            <section v-if="audioLibrary.length" class="audio-track-picker" aria-label="Choisir une piste audio">
              <header><h3>Votre bibliothèque</h3><span>{{ audioLibrary.length }} piste{{ audioLibrary.length === 1 ? '' : 's' }}</span></header>
              <button v-for="track in audioLibrary" :key="track.id" type="button" class="audio-track-card" :class="{ 'audio-track-card--selected': selectedAudioId === track.id }" :aria-pressed="selectedAudioId === track.id" :disabled="musicLoading || musicSaving" @click="selectedAudioId = track.id">
                <span class="audio-track-card__icon"><UIcon :name="selectedAudioId === track.id ? 'i-lucide-circle-check' : 'i-lucide-music-2'" /></span>
                <span class="audio-track-card__info"><strong>{{ track.format.toUpperCase() }} · {{ (track.bytes / 1024 / 1024).toFixed(1) }} Mo</strong><small>{{ music?.mediaId === track.id ? 'Lecture active sur le site' : 'Aperçu disponible ci-dessous' }}</small></span>
                <span v-if="music?.mediaId === track.id" class="audio-track-card__active">ACTIVE</span>
              </button>
            </section>
            <p v-else class="field-help">Aucune piste audio dans la médiathèque. Téléversez-en une ci-dessous.</p>
            <audio v-if="audioPreviewSource" ref="audioElement" class="audio-preview" :src="audioPreviewSource" controls preload="metadata" aria-label="Aperçu de la piste audio" @loadedmetadata="audioElement && (audioElement.volume = audioVolume)" />
            <p v-else class="field-help">Sélectionnez une piste existante ou téléversez-en une pour l’écouter ici.</p>
            <div class="music-settings">
              <label class="field-label volume-control">Volume
                <span class="volume-row"><input v-model.number="audioVolume" class="custom-range" type="range" min="0" max="1" step="0.05" :disabled="musicSaving"><output>{{ Math.round(audioVolume * 100) }}%</output></span>
              </label>
              <label class="enable-toggle music-toggle"><input v-model="audioEnabled" class="custom-switch" type="checkbox" :disabled="!music || musicSaving"><span>Activer la musique sur le site</span></label>
              <label class="enable-toggle music-toggle"><input v-model="audioStartOnOpen" class="custom-switch" type="checkbox" :disabled="musicSaving"><span>Démarrer à l’ouverture</span></label>
            </div>
            <div class="music-actions">
              <button v-if="audioLibrary.length" type="button" class="quiet-button" :disabled="!selectedAudioId || musicSaving || musicUploading" @click="selectAudioFromLibrary"><UIcon :name="musicSaving ? 'i-lucide-loader-circle' : 'i-lucide-music-2'" :class="{ spin: musicSaving }" />Utiliser cette piste</button>
              <button v-if="music" type="button" class="quiet-button danger-button" :disabled="musicUnlinking || musicSaving" @click="unlinkMusic"><UIcon :name="musicUnlinking ? 'i-lucide-loader-circle' : 'i-lucide-unlink'" :class="{ spin: musicUnlinking }" />{{ musicUnlinking ? 'Retrait…' : 'Retirer du site' }}</button>
              <button v-if="music" type="button" class="primary-button" :disabled="musicSaving || musicUploading" @click="saveMusicSettings"><UIcon :name="musicSaving ? 'i-lucide-loader-circle' : 'i-lucide-save'" :class="{ spin: musicSaving }" />Enregistrer les réglages</button>
            </div>
            <p v-if="musicMessage" class="save-success" role="status"><UIcon name="i-lucide-circle-check" />{{ musicMessage }}</p>
            <p v-if="mediaError" class="form-error" role="alert">{{ mediaError }}</p>
            <div class="field-label audio-upload-label">
              <span>Téléverser une piste de remplacement (AAC, M4A, MP3, OGG ou WAV)</span>
              <div
                class="audio-dropzone"
                :class="{ 'audio-dropzone--active': audioDragActive }"
                @dragover.prevent.stop="audioDragActive = true"
                @dragleave.prevent="audioDragActive = false"
                @drop.prevent.stop="handleAudioDrop"
              >
                <input id="replacement-audio-file" class="sr-only" type="file" accept=".aac,.m4a,.mp3,.ogg,.wav,audio/*" :disabled="musicUploading" @change="chooseAudio">
                <label for="replacement-audio-file" class="audio-file-picker"><UIcon name="i-lucide-upload" /><span>{{ selectedAudioFile ? selectedAudioFile.name : 'Choisir ou déposer une piste audio' }}</span></label>
                <small class="field-help">Déposez un seul fichier audio ici. Le téléversement démarre dès le dépôt; maximum 20 Mo.</small>
              </div>
              <small class="field-help">La piste actuelle reste active tant que le nouveau fichier n’a pas été vérifié.</small>
            </div>
            <div v-if="selectedAudioFile" class="upload-status">
              <span>{{ selectedAudioFile.name }}</span>
              <button type="button" class="primary-button" :disabled="musicUploading" @click="uploadAudio"><UIcon :name="musicUploading ? 'i-lucide-loader-circle' : 'i-lucide-cloud-upload'" :class="{ spin: musicUploading }" />{{ musicUploading ? `Téléversement ${audioUploadProgress}%…` : 'Téléverser et activer' }}</button>
            </div>
            <progress v-if="musicUploading" class="upload-progress" max="100" :value="audioUploadProgress">{{ audioUploadProgress }}%</progress>
            <p v-if="audioUploadError" class="form-error" role="alert">{{ audioUploadError }}</p>
            <div v-if="audioLibrary.length" class="audio-library">
              <h3>Pistes enregistrées</h3>
              <article v-for="track in audioLibrary" :key="track.id" class="audio-library__item">
                <span><strong>{{ track.format.toUpperCase() }}</strong><small>{{ (track.bytes / 1024 / 1024).toFixed(1) }} Mo{{ music?.mediaId === track.id ? ' · piste active' : '' }}</small></span>
                <button type="button" class="icon-button" :disabled="music?.mediaId === track.id || mediaActionId === track.id" :aria-label="`Supprimer la piste ${track.format}`" @click="deleteMedia(track)"><UIcon name="i-lucide-trash-2" /></button>
              </article>
              <p class="field-help">Une piste active doit d’abord être retirée du site avant suppression.</p>
            </div>
          </div>
        </section>

        <section v-if="activeTab === 'media'" class="edit-card surface">
          <header class="card-heading"><span>04</span><div><h2>Médiathèque</h2><p>Les images et vidéos sont envoyées vers Cloudinary; PostgreSQL conserve leurs métadonnées.</p></div></header>
          <div class="media-upload">
            <div
              class="image-dropzone"
              :class="{ 'image-dropzone--active': imageDragActive }"
              @dragover.prevent.stop="imageDragActive = true"
              @dragleave.prevent="imageDragActive = false"
              @drop.prevent.stop="handleImageDrop"
            >
              <label class="field-label">Images (JPEG, PNG ou WebP)
                <input ref="imageFileInput" class="field-control" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple :disabled="mediaUploading" @change="chooseImages">
                <small class="field-help">Sélectionnez ou déposez plusieurs images. 5 Mo maximum par image.</small>
              </label>
              <p v-if="selectedImages.length" class="field-help" role="status">{{ selectedImages.length }} image{{ selectedImages.length === 1 ? '' : 's' }} sélectionnée{{ selectedImages.length === 1 ? '' : 's' }} : {{ selectedImages.map(file => file.name).join(', ') }}</p>
            </div>
            <label v-if="selectedImages.length <= 1" class="field-label">Texte alternatif
              <input v-model="imageAltText" class="field-control" maxlength="300" placeholder="Facultatif — décrivez brièvement l’image">
            </label>
            <p v-else class="field-help">Les textes alternatifs des images importées ensemble pourront être ajoutés ensuite.</p>
            <button type="button" class="primary-button" :disabled="!selectedImages.length || mediaUploading" @click="uploadImage"><UIcon :name="mediaUploading ? 'i-lucide-loader-circle' : 'i-lucide-cloud-upload'" :class="{ spin: mediaUploading }" />{{ imageUploadButtonLabel }}</button>
            <div
              class="video-dropzone"
              :class="{ 'video-dropzone--active': videoDragActive }"
              @dragover.prevent.stop="videoDragActive = true"
              @dragleave.prevent="videoDragActive = false"
              @drop.prevent.stop="handleVideoDrop"
            >
              <label class="field-label">Vidéos (MP4, WebM ou MOV)
                <input ref="videoFileInput" class="field-control" type="file" accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" multiple :disabled="mediaUploading" @change="chooseVideos">
                <small class="field-help">Sélectionnez ou déposez plusieurs vidéos. 100 Mo et 5 minutes maximum par vidéo.</small>
              </label>
              <p v-if="selectedVideos.length" class="field-help" role="status">{{ selectedVideos.length }} vidéo{{ selectedVideos.length === 1 ? '' : 's' }} sélectionnée{{ selectedVideos.length === 1 ? '' : 's' }} : {{ selectedVideos.map(file => file.name).join(', ') }}</p>
              <p v-if="videoSelectionWarning" class="field-help" role="status">{{ videoSelectionWarning }}</p>
            </div>
            <label v-if="selectedVideos.length <= 1" class="field-label">Description de la vidéo
              <input v-model="videoAltText" class="field-control" maxlength="300" placeholder="Facultatif — décrivez brièvement la vidéo">
            </label>
            <p v-else class="field-help">Les descriptions des vidéos importées ensemble pourront être ajoutées ensuite.</p>
            <video v-if="videoPreviewUrl" class="video-upload-preview" :src="videoPreviewUrl" controls playsinline preload="metadata" aria-label="Aperçu de la vidéo à téléverser" />
            <button v-if="selectedVideos.length" type="button" class="primary-button" :disabled="mediaUploading" @click="uploadVideo"><UIcon :name="mediaUploading ? 'i-lucide-loader-circle' : 'i-lucide-cloud-upload'" :class="{ spin: mediaUploading }" />{{ videoUploadButtonLabel }}</button>
          </div>
          <progress v-if="mediaUploading" class="upload-progress" max="100" :value="mediaUploadProgress">{{ mediaUploadProgress }}%</progress>
          <label v-if="media.some(item => item.kind === 'image')" class="field-label media-target">Destination de l’image
            <select v-model="imageTargetSection" class="field-control"><option v-for="section in sections.filter(item => !['home', 'games', 'reply', 'music'].includes(item.kind))" :key="section.slug" :value="section.slug">{{ section.title }}</option></select>
          </label>
          <p v-if="imageTargetSection && sections.find(section => section.slug === imageTargetSection)?.kind === 'gallery'" class="field-help">Une image insérée ici est ajoutée à la liste de la galerie. Pour un autre chapitre, elle est placée dans son texte.</p>
          <p v-if="mediaError" class="form-error" role="alert">{{ mediaError }}</p>
          <p v-if="mediaMessage" class="save-success" role="status"><UIcon name="i-lucide-circle-check" />{{ mediaMessage }}</p>
          <p v-if="mediaLoading" class="field-help" role="status">Chargement de la médiathèque…</p>
          <button v-if="mediaError && !mediaLibraryReady" type="button" class="quiet-button" :disabled="mediaLoading" @click="loadMedia">Réessayer le chargement</button>
          <div v-else-if="imageLibrary.length" class="media-library">
            <div class="media-library-toolbar">
              <label class="field-label">Rechercher dans les images
                <input v-model="mediaSearch" class="field-control" type="search" placeholder="Filtrer par description">
              </label>
              <div class="media-view-switch" role="group" aria-label="Présentation de la médiathèque">
                <button type="button" :aria-pressed="mediaViewMode === 'grid'" @click="mediaViewMode = 'grid'"><UIcon name="i-lucide-layout-grid" />Grille</button>
                <button type="button" :aria-pressed="mediaViewMode === 'list'" @click="mediaViewMode = 'list'"><UIcon name="i-lucide-list" />Liste</button>
              </div>
              <p class="field-help">{{ filteredImageLibrary.length }} image{{ filteredImageLibrary.length === 1 ? '' : 's' }} affichée{{ filteredImageLibrary.length === 1 ? '' : 's' }} sur {{ imageLibrary.length }}</p>
            </div>
            <div v-if="filteredImageLibrary.length" class="media-grid" :class="`media-grid--${mediaViewMode}`">
            <article v-for="asset in filteredImageLibrary" :key="asset.id" class="media-item">
              <img :src="asset.secureUrl" :alt="asset.altText || ''" loading="lazy">
              <div>
                <strong>{{ asset.altText || 'Image sans description' }}</strong>
                <small>{{ asset.width }} × {{ asset.height }} · {{ (asset.bytes / 1024 / 1024).toFixed(1) }} Mo</small>
                <details class="media-item-details">
                  <summary>Informations et texte alternatif</summary>
                  <label class="field-label media-alt-label">Texte alternatif (facultatif)
                    <input v-model="imageAltDraft[asset.id]" class="field-control" maxlength="300" :aria-label="`Texte alternatif pour ${asset.altText || 'cette image'}`">
                  </label>
                  <button type="button" class="quiet-button media-alt-save" :disabled="imageAltDraft[asset.id]?.trim() === (asset.altText ?? '') || mediaActionId === asset.id" @click="saveMediaAltText(asset)">
                    {{ mediaActionId === asset.id ? 'Enregistrement…' : 'Enregistrer le texte' }}
                  </button>
                  <small>Ajoutée le {{ asset.createdAt.slice(0, 10) }}</small>
                </details>
              </div>
              <footer><button type="button" class="quiet-button" @click="insertImage(asset)"><UIcon name="i-lucide-image-plus" />{{ sections.find(section => section.slug === imageTargetSection)?.kind === 'gallery' ? 'Ajouter à la galerie' : 'Insérer' }}</button><button type="button" class="icon-button" :disabled="mediaActionId === asset.id" :aria-label="`Supprimer ${asset.altText || 'cette image'}`" @click="deleteMedia(asset)"><UIcon name="i-lucide-trash-2" /></button></footer>
            </article>
            </div>
            <p v-else class="field-help">Aucune image ne correspond à cette recherche.</p>
          </div>
          <p v-else-if="!videoLibrary.length" class="field-help">Aucune image ou vidéo enregistrée pour ce site.</p>
          <section v-if="videoLibrary.length" class="video-library">
            <header><h3>Vidéos · {{ videoLibrary.length }}</h3><p>Les vidéos sont accessibles à la page Souvenirs et peuvent être retirées de la médiathèque ici.</p></header>
            <article v-for="asset in videoLibrary" :key="asset.id" class="video-library__item">
              <video :src="asset.secureUrl" controls playsinline preload="metadata" :aria-label="asset.altText || `Vidéo ${asset.format.toUpperCase()}`" />
              <div class="video-library__details">
                <strong>{{ asset.altText || `Vidéo ${asset.format.toUpperCase()}` }}</strong>
                <small>{{ (asset.bytes / 1024 / 1024).toFixed(1) }} Mo{{ asset.durationSeconds ? ` · ${Number(asset.durationSeconds).toFixed(0)} s` : '' }}</small>
                <details class="media-item-details">
                  <summary>Modifier la description</summary>
                  <label class="field-label media-alt-label">Description
                    <input v-model="imageAltDraft[asset.id]" class="field-control" maxlength="300" :aria-label="`Description de la vidéo ${asset.format.toUpperCase()}`">
                  </label>
                  <button type="button" class="quiet-button media-alt-save" :disabled="imageAltDraft[asset.id]?.trim() === (asset.altText ?? '') || mediaActionId === asset.id" @click="saveMediaAltText(asset)">
                    {{ mediaActionId === asset.id ? 'Enregistrement…' : 'Enregistrer la description' }}
                  </button>
                </details>
              </div>
              <button type="button" class="icon-button" :disabled="mediaActionId === asset.id" :aria-label="`Supprimer la vidéo ${asset.format}`" @click="deleteMedia(asset)"><UIcon name="i-lucide-trash-2" /></button>
            </article>
          </section>
        </section>

        <p v-if="saveError" class="form-error" role="alert">{{ saveError }}</p>
        <p v-if="saved" class="save-success" role="status"><UIcon name="i-lucide-circle-check" />Modifications enregistrées.</p>
        <footer class="edit-actions">
          <NuxtLink to="/workspace#sites" class="quiet-button">Annuler</NuxtLink>
          <button type="submit" class="primary-button" :disabled="saving"><UIcon :name="saving ? 'i-lucide-loader-circle' : 'i-lucide-save'" :class="{ spin: saving }" />{{ saving ? 'Enregistrement…' : 'Enregistrer les modifications' }}</button>
        </footer>
      </form>
    </section>
  </main>
</template>

<style scoped>
.edit-page{min-height:100vh;background:var(--page);color:var(--ink)}.edit-topbar{position:sticky;z-index:5;top:0;display:flex;height:4rem;align-items:center;justify-content:space-between;padding:0 clamp(1rem,4vw,3rem);border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--panel-solid) 92%,transparent);backdrop-filter:blur(16px)}.back-link{display:inline-flex;align-items:center;gap:.45rem;color:var(--muted);text-decoration:none;font-size:.7rem}.back-link :deep(svg){width:.9rem}.edit-status{display:flex;align-items:center;gap:.4rem;color:#aab3a4;font-size:.62rem}.edit-status i{width:.42rem;height:.42rem;border-radius:50%;background:#90bb8e;box-shadow:0 0 12px #90bb8e88}.edit-shell{width:min(58rem,100%);margin:0 auto;padding:2.5rem 1.2rem 5rem}.edit-heading{margin-bottom:1.6rem}.eyebrow{color:var(--gold);font-size:.58rem;font-weight:700;letter-spacing:.16em}.edit-heading h1{margin:.5rem 0;font-size:clamp(2rem,5vw,3rem);font-weight:500}.edit-heading h1 em{color:var(--gold-bright)}.edit-heading>p:last-child{color:var(--muted);font-size:.75rem}.edit-form{display:grid;gap:1rem}.edit-card{padding:clamp(1rem,3vw,1.6rem)}.card-heading{display:flex;align-items:flex-start;gap:.8rem;margin-bottom:1.2rem}.card-heading>span{display:grid;width:2rem;height:2rem;flex:none;place-items:center;border:1px solid var(--line);border-radius:.65rem;color:var(--gold);font-size:.66rem}.card-heading h2{margin:0;font-size:.95rem}.card-heading p{margin:.25rem 0 0;color:var(--muted);font-size:.65rem}.field-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.field-label{display:grid;gap:.4rem;color:var(--ink);font-size:.65rem}.field-control{width:100%;min-width:0;min-height:2.6rem;padding:.65rem .75rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background);color:var(--ink);font-size:.72rem}.field-control:focus{outline:2px solid rgba(0,102,255,.5);outline-offset:1px}.field-help{color:var(--muted);font-size:.59rem}.password-field{margin-top:1rem}.section-editor{display:grid;gap:.75rem;padding:1rem 0;border-top:1px solid var(--line)}.section-editor__details{display:grid;gap:.75rem}.section-editor__details>summary{list-style:none}.section-editor__details>summary::-webkit-details-marker{display:none}.section-summary{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.65rem .75rem;border:1px solid var(--line);border-radius:.65rem;background:rgba(0,102,255,.045);cursor:pointer}.section-summary>span:first-child{display:grid;gap:.18rem}.section-summary small{color:#73a8ff;font-size:.48rem;letter-spacing:.13em}.section-summary strong{font-size:.73rem}.section-summary__status{display:flex;align-items:center;gap:.45rem;color:var(--muted);font-size:.55rem}.section-summary__status :deep(svg){width:.85rem;transition:transform .18s ease}.section-editor__details[open] .section-summary__status :deep(svg){transform:rotate(180deg)}.section-heading{display:flex;align-items:center;justify-content:space-between;gap:.6rem}.section-heading>div:first-child{display:grid;gap:.2rem}.section-heading small{color:var(--gold);font-size:.5rem;letter-spacing:.13em}.section-heading strong{font-size:.75rem}.section-actions{display:flex;align-items:center;gap:.35rem}.icon-button{display:grid;width:2rem;height:2rem;place-items:center;border:1px solid var(--line);border-radius:.5rem;background:transparent;color:#d8d1c5;cursor:pointer}.icon-button:disabled{opacity:.35;cursor:not-allowed}.icon-button :deep(svg){width:.85rem}.enable-toggle{display:flex;align-items:center;gap:.35rem;margin-left:.35rem;color:var(--muted);font-size:.58rem}.enable-toggle input{accent-color:var(--gold)}.system-section{display:flex;align-items:center;gap:.4rem;margin:0;color:var(--muted);font-size:.63rem}.system-section :deep(svg){width:.85rem;color:var(--gold)}.state-card{display:flex;align-items:center;gap:.7rem;padding:1rem;color:var(--muted);font-size:.7rem}.state-card p{margin:0}.state-card :deep(svg){width:1rem}.form-error,.save-success{display:flex;align-items:center;gap:.4rem;margin:0;font-size:.68rem}.form-error{color:#ef9ca4}.save-success{color:#a7c7a6}.form-error :deep(svg),.save-success :deep(svg){width:.9rem}.edit-actions{position:sticky;bottom:.6rem;display:flex;justify-content:flex-end;gap:.6rem;padding:.7rem;border:1px solid var(--line);border-radius:.8rem;background:color-mix(in srgb,var(--panel-solid) 94%,transparent);backdrop-filter:blur(14px)}.edit-actions :deep(a),.edit-actions :deep(button){min-height:2.6rem}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(max-width:600px){.field-grid{grid-template-columns:1fr}.section-heading{align-items:flex-start;flex-direction:column}.section-actions{width:100%;justify-content:flex-end}.edit-actions{flex-wrap:wrap}.edit-actions :deep(a),.edit-actions :deep(button){flex:1;justify-content:center}}@media(prefers-reduced-motion:reduce){.spin{animation:none}}
.image-dropzone{display:grid;gap:.45rem;min-width:0;padding:.65rem;border:1px dashed var(--line);border-radius:.7rem;background:var(--field-background);transition:border-color .18s ease,background .18s ease}
.image-dropzone--active{border-color:var(--primary-color);background:rgba(0,102,255,.09)}
.image-dropzone>.field-help{overflow-wrap:anywhere}
.video-dropzone{display:grid;gap:.45rem;min-width:0;padding:.65rem;border:1px dashed var(--line);border-radius:.7rem;background:var(--field-background);transition:border-color .18s ease,background .18s ease}
.video-dropzone--active{border-color:var(--primary-color);background:rgba(0,102,255,.09)}
.video-dropzone>.field-help{overflow-wrap:anywhere}
.media-upload{display:grid;grid-template-columns:1fr 1fr;align-items:end;gap:.8rem}.media-upload>.primary-button{justify-self:end;grid-column:2}.media-target{max-width:22rem;margin-top:1rem}.media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(13rem,1fr));gap:.65rem;margin-top:1rem}.media-item{overflow:hidden;border:1px solid var(--line);border-radius:.75rem;background:var(--field-background)}.media-item>img{display:block;width:100%;height:9rem;object-fit:cover;background:#081225}.media-item>div{display:grid;gap:.2rem;padding:.65rem .7rem}.media-item strong{overflow:hidden;color:var(--ink);font-size:.62rem;text-overflow:ellipsis;white-space:nowrap}.media-item small{color:var(--muted);font-size:.54rem}.media-item>footer{display:flex;justify-content:space-between;padding:0 .6rem .6rem}.media-item .quiet-button{min-height:2rem;padding:.4rem .55rem;font-size:.57rem}.media-item .icon-button{color:#e99da5}@media(max-width:600px){.media-upload{grid-template-columns:1fr}.media-upload>.primary-button{grid-column:1;justify-self:stretch}}
.edit-tabs{position:sticky;z-index:4;top:4.5rem;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.35rem;padding:.45rem;background:color-mix(in srgb,var(--panel-solid) 94%,transparent);backdrop-filter:blur(14px)}
.edit-tabs button{display:flex;min-width:0;min-height:2.7rem;align-items:center;justify-content:center;gap:.45rem;padding:.45rem;border:1px solid transparent;border-radius:.55rem;background:transparent;color:var(--muted);font:inherit;font-size:.62rem;cursor:pointer}
.edit-tabs button span{color:var(--gold);font-size:.52rem}
.edit-tabs button.is-active{border-color:rgba(0,102,255,.35);background:rgba(0,102,255,.1);color:var(--ink)}
.edit-theme-fieldset{display:grid;gap:.65rem;min-width:0;margin:1rem 0;padding:.8rem;border:1px solid var(--line);border-radius:.75rem}
.edit-theme-fieldset legend{padding:0 .35rem;color:var(--ink);font-size:.62rem;font-weight:650}
.edit-typography-fieldset{display:grid;gap:.65rem;min-width:0;margin:1rem 0;padding:.8rem;border:1px solid var(--line);border-radius:.75rem}
.edit-typography-fieldset legend{padding:0 .35rem;color:var(--ink);font-size:.62rem;font-weight:650}
.edit-typography-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.55rem}
.edit-typography-choice{position:relative;display:grid;min-width:0;min-height:5.2rem;align-content:center;gap:.45rem;padding:.65rem;border:1px solid rgba(115,168,255,.12);border-radius:.65rem;background:var(--field-background);cursor:pointer}
.edit-typography-choice.is-selected{border-color:rgba(0,102,255,.52);background:rgba(0,102,255,.06)}
.edit-typography-choice input{position:absolute;top:.45rem;left:.45rem;accent-color:var(--gold)}
.edit-typography-choice strong{overflow:hidden;color:var(--ink);font-family:var(--font-display,serif);font-size:.95rem;font-weight:var(--font-display-weight,500);letter-spacing:.015em;text-overflow:ellipsis;white-space:nowrap}
.edit-typography-choice>span{color:var(--muted);font-size:.52rem;line-height:1.4}
@media(max-width:600px){.edit-typography-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.edit-theme-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem}
.edit-theme-grid button{display:grid;gap:.32rem;min-width:0;padding:.3rem;border:1px solid transparent;border-radius:.55rem;background:transparent;color:var(--muted);text-align:left;cursor:pointer}
.edit-theme-grid button.is-selected{border-color:rgba(0,102,255,.56);background:rgba(0,102,255,.07)}
.edit-theme-grid button>span{display:flex;min-height:2.8rem;align-items:flex-end;justify-content:space-between;padding:.32rem;border:1px solid rgba(255,255,255,.09);border-radius:.38rem;color:#c7dcff}
.edit-theme-grid button>span :deep(svg){width:.7rem;align-self:flex-start;filter:drop-shadow(0 1px 2px #000)}
.edit-theme-grid button>span b{font-family:var(--font-display,serif);font-size:.86rem;font-weight:500;text-shadow:0 1px 3px #0008}
.edit-theme-grid button>span i{width:.8rem;height:.26rem;border:1px solid #fff8;border-radius:99px;background:var(--gold);box-shadow:0 1px 4px #0008}
.edit-theme-grid button small{overflow:hidden;font-size:.5rem;text-overflow:ellipsis;white-space:nowrap}
.edit-theme-custom{margin-top:.3rem}
.edit-save-state{display:flex;align-items:center;gap:.35rem;margin:0;color:var(--muted);font-size:.59rem}
.edit-save-state :deep(svg){width:.8rem;color:var(--gold)}
.section-add{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:.7rem;margin-bottom:1rem;padding:.85rem;border:1px solid var(--line);border-radius:.75rem;background:var(--field-background)}
.section-add .primary-button{min-height:2.65rem}
.section-remove{color:#e99da5}
.required-mark{color:#f27d8a}
.required-legend{margin:-.55rem 0 1rem;color:var(--muted);font-size:.59rem}
.required-legend span{color:#f27d8a;font-weight:700}
.recipient-link{display:grid;gap:.45rem;margin-top:1.2rem;padding:1rem;border:1px solid var(--line);border-radius:.7rem;background:var(--field-background)}
.recipient-link__row{display:flex;align-items:center;gap:.5rem}
.code-control{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.04em}
.copy-link-button{flex:none}
.recipient-link__preview{overflow-wrap:anywhere;color:var(--gold-bright);font-size:.64rem;text-decoration:underline;text-underline-offset:3px}
.music-editor{display:grid;gap:1rem}
.audio-preview{width:100%;height:2.8rem}
.music-settings{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;padding:.85rem;border:1px solid var(--line);border-radius:.7rem;background:var(--field-background)}
.volume-control{grid-column:1/-1}
.volume-row{display:flex;align-items:center;gap:.7rem}
.volume-row input{width:100%;accent-color:var(--gold)}
.volume-row output{min-width:2.6rem;color:#73a8ff;text-align:right}
.music-toggle{margin:0}
.music-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.55rem}
.danger-button{color:#ef9ca4}
.audio-upload-label{padding-top:.9rem;border-top:1px solid var(--line)}
.audio-dropzone{display:grid;gap:.45rem;padding:.65rem;border:1px dashed var(--line);border-radius:.7rem;background:var(--field-background);transition:border-color .18s ease,background .18s ease}
.audio-dropzone--active{border-color:var(--primary-color);background:rgba(0,102,255,.09)}
.audio-dropzone{display:grid;gap:.45rem;padding:.65rem;border:1px dashed var(--line);border-radius:.7rem;background:var(--field-background);transition:border-color .18s ease,background .18s ease}
.audio-dropzone--active{border-color:var(--primary-color);background:rgba(0,102,255,.09)}
.audio-file-picker{display:flex;min-height:2.75rem;align-items:center;justify-content:center;gap:.55rem;padding:.65rem .85rem;border:1px solid rgba(0,102,255,.32);border-radius:.65rem;background:rgba(0,102,255,.08);color:var(--ink);font-size:.62rem;cursor:pointer}.audio-file-picker:hover{border-color:#0066ff;background:rgba(0,102,255,.14)}.audio-file-picker :deep(svg){width:.95rem;color:var(--primary-color)}
.custom-range{appearance:none;width:100%;height:1.35rem;background:transparent}.custom-range::-webkit-slider-runnable-track{height:.28rem;border-radius:999px;background:color-mix(in srgb,var(--primary-color) 38%,transparent)}.custom-range::-webkit-slider-thumb{appearance:none;width:1rem;height:1rem;margin-top:-.36rem;border:2px solid var(--panel-solid);border-radius:50%;background:var(--primary-color)}.custom-range::-moz-range-track{height:.28rem;border-radius:999px;background:color-mix(in srgb,var(--primary-color) 38%,transparent)}.custom-range::-moz-range-thumb{width:1rem;height:1rem;border:2px solid var(--panel-solid);border-radius:50%;background:var(--primary-color)}
.custom-switch{appearance:none;position:relative;width:2.25rem;height:1.25rem;flex:none;margin:0;border:1px solid var(--line);border-radius:999px;background:var(--field-background);cursor:pointer;transition:.18s ease}.custom-switch::after{position:absolute;top:.14rem;left:.15rem;width:.82rem;height:.82rem;border-radius:50%;background:var(--muted);content:"";transition:.18s ease}.custom-switch:checked{border-color:var(--primary-color);background:var(--primary-color)}.custom-switch:checked::after{left:1.18rem;background:#fff}.custom-switch:disabled{cursor:not-allowed;opacity:.55}
.upload-status{display:flex;align-items:center;justify-content:space-between;gap:.7rem;padding:.7rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background);color:var(--muted);font-size:.62rem}
.upload-status>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.upload-progress{width:100%;height:.35rem;accent-color:var(--gold)}
.audio-library{display:grid;gap:.5rem;padding-top:.7rem;border-top:1px solid var(--line)}
.audio-library h3{margin:0;color:var(--ink);font-size:.68rem}
.audio-library__item{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.5rem .65rem;border:1px solid var(--line);border-radius:.6rem}
.audio-library__item>span{display:grid;gap:.15rem}.audio-library__item strong{font-size:.62rem}.audio-library__item small{color:var(--muted);font-size:.55rem}
.audio-track-picker{display:grid;gap:.5rem}
.audio-track-picker>header,.video-library>header{display:flex;align-items:center;justify-content:space-between;gap:.7rem}
.audio-track-picker h3,.video-library h3{margin:0;color:var(--ink);font-size:.72rem}
.audio-track-picker>header>span{color:var(--muted);font-size:.58rem}
.audio-track-card{display:flex;align-items:center;gap:.65rem;width:100%;padding:.7rem;border:1px solid var(--line);border-radius:.7rem;background:var(--field-background);color:var(--ink);text-align:left;cursor:pointer;transition:border-color .18s ease,background .18s ease,transform .18s ease}
.audio-track-card:hover,.audio-track-card--selected{border-color:rgba(0,102,255,.55);background:rgba(0,102,255,.07)}
.audio-track-card:hover{transform:translateY(-1px)}
.audio-track-card:focus-visible{outline:2px solid var(--gold-bright);outline-offset:2px}
.audio-track-card:disabled{cursor:wait}
.audio-track-card__icon{display:grid;place-items:center;width:2rem;height:2rem;flex:none;border:1px solid rgba(0,102,255,.25);border-radius:50%;color:var(--gold)}
.audio-track-card__info{display:grid;gap:.18rem;min-width:0}
.audio-track-card__info strong{font-size:.62rem}
.audio-track-card__info small{color:var(--muted);font-size:.55rem}
.audio-track-card__active{margin-left:auto;color:var(--gold-bright);font-size:.48rem;font-weight:700;letter-spacing:.1em}
.video-upload-preview{width:min(100%,32rem);max-height:20rem;border:1px solid var(--line);border-radius:.75rem;background:var(--page)}
.video-library{display:grid;gap:.65rem;margin-top:1.1rem;padding-top:1rem;border-top:1px solid var(--line)}
.video-library>header{align-items:flex-start}
.video-library>header p{margin:.25rem 0 0;color:var(--muted);font-size:.58rem}
.video-library__item{display:grid;grid-template-columns:minmax(9rem,15rem) minmax(0,1fr) auto;align-items:center;gap:.75rem;padding:.65rem;border:1px solid var(--line);border-radius:.75rem;background:var(--field-background)}
.video-library__item>video{width:100%;max-height:11rem;border-radius:.5rem;background:var(--page)}
.video-library__details{display:grid;gap:.3rem;min-width:0}
.video-library__details>strong{overflow:hidden;color:var(--ink);font-size:.62rem;text-overflow:ellipsis}
.video-library__details>small{color:var(--muted);font-size:.54rem}
.video-library__item>.icon-button{color:#e99da5}
.gallery-editor{display:grid;gap:.75rem;padding:1rem;border:1px solid var(--line);border-radius:.75rem;background:var(--field-background)}
.gallery-editor>header{display:flex;align-items:flex-start;justify-content:space-between;gap:.7rem}
.gallery-editor>header h3{margin:0;color:var(--ink);font-size:.75rem}.gallery-editor>header p{margin:.25rem 0 0;color:var(--muted);font-size:.59rem}
.gallery-editor>header>span{flex:none;color:var(--gold);font-size:.58rem}
.section-letter-editor{display:grid;gap:.7rem;padding:1rem;border:1px solid var(--line);border-radius:.75rem;background:var(--field-background)}
.section-letter-editor>header{display:flex;align-items:flex-start;justify-content:space-between;gap:.7rem}
.section-letter-editor h3{margin:0;color:var(--ink);font-size:.75rem}.section-letter-editor>header p{margin:.25rem 0 0;color:var(--muted);font-size:.59rem}
.section-letter-editor>header>span{flex:none;color:var(--gold);font-size:.58rem}
.section-letter-editor__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
.section-letter-editor>a{width:fit-content;color:var(--gold-bright);font-size:.62rem;text-underline-offset:3px}
.section-letter-editor textarea{resize:vertical}
.section-letter-editor .field-label>span{color:var(--gold-bright);font-weight:700}
.section-travel-editor{display:grid;gap:.7rem;padding:1rem;border:1px solid var(--line);border-radius:.75rem;background:var(--field-background)}
.section-travel-editor>header{display:flex;align-items:flex-start;justify-content:space-between;gap:.7rem}
.section-travel-editor h3{margin:0;color:var(--ink);font-size:.75rem}.section-travel-editor>header p{margin:.25rem 0 0;color:var(--muted);font-size:.59rem}
.section-travel-editor>header>span{flex:none;color:var(--gold);font-size:.58rem}
.section-travel-editor__stop{display:grid;gap:.7rem;padding:.75rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background)}
.section-travel-editor__stop>header{display:flex;align-items:center;justify-content:space-between;gap:.6rem;color:var(--gold-bright);font-size:.62rem}
.section-travel-editor__stop>header>div{display:flex;gap:.25rem}
.section-travel-editor__remove{color:#e99da5}
.section-travel-editor__add{justify-self:start;min-height:2.4rem}
.section-travel-editor__preview{display:grid;gap:.65rem;padding:.9rem;border:1px solid rgba(0,102,255,.2);border-radius:.75rem}
.section-travel-editor__preview>p{margin:0;color:var(--gold);font-size:.5rem;font-weight:700;letter-spacing:.14em}
.gallery-add-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:.6rem}
.gallery-add-row>.quiet-button{min-height:2.6rem}
.gallery-admin-list{display:grid;gap:.55rem}
.gallery-admin-item{display:grid;grid-template-columns:5rem minmax(0,1fr) auto;align-items:center;gap:.7rem;padding:.6rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background)}
.gallery-admin-item>img,.gallery-admin-item>video{width:5rem;height:4.2rem;border-radius:.45rem;object-fit:cover;background:#081225}
.gallery-admin-fields{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}.gallery-admin-fields .field-control{min-height:2.35rem}
.gallery-admin-item--dragging{opacity:.5;border-color:var(--gold)!important;transform:scale(.99)}
.drag-handle{cursor:grab}.drag-handle:active{cursor:grabbing}
.gallery-admin-actions{display:flex;gap:.25rem}.gallery-admin-actions .icon-button:last-child{color:#e99da5}
.edit-status--published i{background:#90bb8e;box-shadow:0 0 12px #90bb8e88}
.edit-status--suspended i{background:#ef9ca4;box-shadow:0 0 12px #ef9ca488}
.edit-status:not(.edit-status--published):not(.edit-status--suspended) i{background:#0066ff;box-shadow:0 0 12px #0066ff88}
.music-load-error{display:flex;flex-wrap:wrap;align-items:center;gap:.65rem}
.media-alt-label{margin-top:.35rem}
.media-alt-save{justify-self:start}
@media(max-width:600px){.edit-tabs{grid-template-columns:repeat(2,minmax(0,1fr));top:4rem}.edit-tabs button{justify-content:flex-start}.recipient-link__row{align-items:stretch;flex-direction:column}.copy-link-button{justify-content:center}.music-settings{grid-template-columns:1fr}.volume-control{grid-column:auto}.music-actions>*{flex:1;justify-content:center}.upload-status{align-items:stretch;flex-direction:column}.upload-status>.primary-button{justify-content:center}.section-add{grid-template-columns:1fr}.section-add>.primary-button{justify-content:center}}
@media(max-width:600px){.gallery-add-row{grid-template-columns:1fr}.gallery-add-row>.quiet-button{justify-content:center}.gallery-admin-item{grid-template-columns:3.8rem minmax(0,1fr)}.gallery-admin-item>img,.gallery-admin-item>video{width:3.8rem;height:3.8rem}.gallery-admin-fields{grid-template-columns:1fr}.gallery-admin-actions{grid-column:1/-1;justify-content:flex-end}}
@media(max-width:600px){.section-letter-editor__grid{grid-template-columns:1fr}.section-letter-editor>header{flex-direction:column}}
@media(max-width:600px){.section-travel-editor>header{flex-direction:column}.section-travel-editor__preview{padding:.65rem}}
@media(max-width:600px){.video-library__item{grid-template-columns:minmax(0,1fr) auto}.video-library__item>video{grid-column:1/-1;max-height:14rem}.video-library>header{display:grid}}
.gallery-picker{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.5rem,1fr));gap:.55rem}
.gallery-picker__item{position:relative;display:grid;overflow:hidden;min-width:0;padding:0;border:1px solid var(--line);border-radius:.72rem;background:var(--field-background);color:var(--ink);text-align:left;cursor:pointer;transition:border-color .18s ease,transform .18s ease,box-shadow .18s ease}
.gallery-picker__item:hover,.gallery-picker__item:focus-visible,.gallery-picker__item--selected{border-color:rgba(0,102,255,.55);transform:translateY(-2px);box-shadow:0 12px 24px rgba(0,0,0,.18)}
.gallery-picker__item:focus-visible{outline:2px solid var(--gold-bright);outline-offset:2px}
.gallery-picker__item>img,.gallery-picker__item>video{display:block;width:100%;height:7.2rem;object-fit:cover;background:#081225}
.gallery-picker__item>span{display:grid;gap:.18rem;min-width:0;padding:.55rem .62rem}
.gallery-picker__item strong{overflow:hidden;font-size:.58rem;text-overflow:ellipsis;white-space:nowrap}
.gallery-picker__item small{color:var(--muted);font-size:.52rem}
.gallery-picker__item>:deep(svg){position:absolute;top:.45rem;right:.45rem;width:1.15rem;height:1.15rem;padding:.12rem;border-radius:50%;background:var(--panel-raised);color:var(--gold-bright)}
.gallery-picker__add{display:grid;min-height:9.5rem;place-content:center;justify-items:center;gap:.35rem;padding:.75rem;border:1px dashed rgba(0,102,255,.32);border-radius:.72rem;background:rgba(0,102,255,.04);color:var(--gold-bright);cursor:pointer}
.gallery-picker__add:disabled{opacity:.38;cursor:not-allowed}
.gallery-picker__add>:deep(svg){width:1.25rem;height:1.25rem}
.gallery-picker__add strong{font-size:.62rem}.gallery-picker__add small{color:var(--muted);font-size:.52rem}
@media(max-width:600px){.gallery-picker{grid-template-columns:repeat(2,minmax(0,1fr))}.gallery-picker__item>img,.gallery-picker__item>video{height:6.2rem}.gallery-picker__add{min-height:8.8rem}}
.media-library{display:grid;gap:.65rem}
.media-library-toolbar{display:grid;grid-template-columns:minmax(12rem,1fr) auto;align-items:end;gap:.5rem .8rem}
.media-library-toolbar>.field-help{grid-column:1/-1;margin:0}
.media-view-switch{display:flex;gap:.25rem;padding:.2rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background)}
.media-view-switch button{display:flex;min-height:2.35rem;align-items:center;gap:.35rem;padding:.4rem .55rem;border:0;border-radius:.45rem;background:transparent;color:var(--muted);font:inherit;font-size:.58rem;cursor:pointer}
.media-view-switch button[aria-pressed=true]{background:rgba(0,102,255,.13);color:var(--ink)}
.media-view-switch :deep(svg){width:.8rem}
.media-grid--list{grid-template-columns:minmax(0,1fr)}
.media-grid--list .media-item{display:grid;grid-template-columns:8rem minmax(0,1fr) auto;align-items:center}
.media-grid--list .media-item>img{width:8rem;height:100%;min-height:6rem;max-height:11rem}
.media-grid--list .media-item>div{gap:.4rem}
.media-grid--list .media-item>footer{align-items:center;gap:.35rem;padding:.5rem}
.media-item-details,.gallery-caption-details{display:grid;gap:.55rem;padding-top:.3rem}
.media-item-details summary,.gallery-caption-details summary{width:fit-content;color:var(--primary-color);font-size:.58rem;cursor:pointer}
.media-item-details>small{color:var(--muted);font-size:.54rem}
.gallery-caption-details{grid-column:1/-1;padding:.6rem;border:1px solid var(--line);border-radius:.6rem;background:var(--field-background)}
.gallery-admin-fields{grid-template-columns:minmax(0,1fr)}
@media(max-width:600px){.media-library-toolbar{grid-template-columns:1fr}.media-library-toolbar>.field-help{grid-column:auto}.media-view-switch{justify-content:stretch}.media-view-switch button{flex:1;justify-content:center}.media-grid--list .media-item{grid-template-columns:4.5rem minmax(0,1fr)}.media-grid--list .media-item>img{width:4.5rem;min-height:4.5rem;max-height:7rem}.media-grid--list .media-item>footer{grid-column:1/-1;justify-content:flex-end}.gallery-admin-fields{grid-column:1/-1}}
</style>

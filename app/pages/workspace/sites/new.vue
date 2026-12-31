<script setup lang="ts">
import { DEFAULT_TYPOGRAPHY, isTypographyPreset, TYPOGRAPHY_CHOICES, typographyStyles, type TypographyPreset } from '#shared/typography'
import { DEFAULT_INTRO_ANIMATION, INTRO_ANIMATION_CHOICES, isIntroAnimation, type IntroAnimation } from '#shared/intro-animation'
import { DEFAULT_GIFT_GAME_SETTINGS, GIFT_GAME_IDS, normalizeGiftGameSettings, type GiftGameSettings } from '#shared/game-experience'
import { GALLERY_LAYOUT_CHOICES, normalizeGalleryLayout, type GalleryLayout } from '#shared/gallery-experience'
import { DEFAULT_GIFT_DESIGN_SETTINGS, normalizeGiftDesignSettings, type GiftDesignSettings } from '#shared/gift-design'
import { GIFT_THEME_CHOICES } from '#shared/gift-themes'
import { htmlToPlainText } from '#shared/rich-text'
import {
  DEFAULT_LETTER_EXPERIENCE_STYLE,
  lettersForName,
  normalizeLetterExperienceStyle,
  resolveGiftLetterMeanings,
  type LetterExperienceStyle
} from '#shared/letter-experience'
import {
  DEFAULT_GIFT_NAVIGATION_POSITION,
  normalizeGiftNavigationPosition,
  type GiftNavigationPosition
} from '#shared/gift-navigation'
import { isSecureGiftImageUrl, normalizeGiftTravelStops, type PublicGiftTravelStop } from '#shared/travel-experience'
import { MAX_SITE_MEDIA_BYTES, validateSiteAudioUpload, validateSiteMediaUpload } from '#shared/site-media-upload'
import { getTimeZoneGroups } from '#shared/time-zones'
import { z } from 'zod'

definePageMeta({ middleware: 'admin-auth' })

const steps = [
  { title: 'Destinataire', description: 'Identité' },
  { title: 'Relation', description: 'Contexte et ton' },
  { title: 'Chapitres', description: 'Pages et contenus' },
  { title: 'Univers', description: 'Thème et polices' },
  { title: 'Ouverture', description: 'Animation et musique' },
  { title: 'Accès', description: 'Sécurité et récapitulatif' }
] as const

const sectionOptions = [
  { slug: 'accueil', kind: 'home', title: 'Accueil', description: 'Une entrée personnelle pour découvrir le site.', icon: 'i-lucide-house' },
  { slug: 'souvenirs', kind: 'memories', title: 'Souvenirs', description: 'Un chapitre pour les moments partagés.', icon: 'i-lucide-heart' },
  { slug: 'galerie', kind: 'gallery', title: 'Galerie', description: 'Un espace pour vos photos.', icon: 'i-lucide-images' },
  { slug: 'voyage', kind: 'voyage', title: 'Voyage', description: 'Les étapes, lieux et souvenirs de votre histoire.', icon: 'i-lucide-map' },
  { slug: 'lettre', kind: 'letter', title: 'Lettre', description: 'Votre message écrit avec vos mots.', icon: 'i-lucide-mail' },
  { slug: 'lettres', kind: 'letters', title: 'Lettres du prénom', description: 'Un mot personnalisé pour chaque lettre du prénom ou du nom.', icon: 'i-lucide-type' },
  { slug: 'voeux', kind: 'wishes', title: 'Vœux', description: 'Des souhaits pour l’année à venir.', icon: 'i-lucide-sparkles' },
  { slug: 'jeux', kind: 'games', title: 'Jeux', description: 'Des activités à découvrir ensemble.', icon: 'i-lucide-gamepad-2' },
  { slug: 'algorithmes', kind: 'algorithms', title: 'Algorithmes', description: 'La collection interactive de Réa, directement sur le site.', icon: 'i-lucide-chart-no-axes-combined' },
  { slug: 'nouvel-an', kind: 'new-year', title: 'Nouvel An', description: 'Une page dédiée aux activités, souvenirs et créations du Nouvel An.', icon: 'i-lucide-sparkles' },
  { slug: 'surprise', kind: 'surprise', title: 'Surprise', description: 'Un dernier chapitre à révéler.', icon: 'i-lucide-gift' },
  { slug: 'reponse', kind: 'reply', title: 'Réponse', description: 'Lui laisser un espace pour répondre.', icon: 'i-lucide-message-circle-heart' }
] as const

const draftKey = 'studio-voeux:create-draft:v1'
const legacyDraftKey = 'studio-voeux:draft:2027'
const currentStep = ref(0)
const errorMessage = ref('')
const draftMessage = ref('')
const creating = ref(false)
const createdSite = ref<{ id: string, code: string } | null>(null)
const createdDraft = ref<{ id: string, code: string } | null>(null)
const showCreatedPassword = ref(false)
const passwordCopyError = ref('')
const selectedAudioFile = ref<File | null>(null)
const audioPreviewUrl = ref('')
const musicEnabled = ref(false)
const musicUploadMessage = ref('')
const musicUploadError = ref('')
const musicUploading = ref(false)
const musicUploadProgress = ref(0)
const musicUploaded = ref(false)
const musicVolume = ref(0.6)
const musicStartOnOpen = ref(true)
const selectedGalleryFiles = ref<File[]>([])
const galleryPreviewUrls = ref<string[]>([])
const galleryAltTexts = ref<string[]>([])
const galleryCaptions = ref<string[]>([])
const galleryInput = ref<HTMLInputElement | null>(null)
const uploadedGalleryMediaIds = ref<Array<string | undefined>>([])
const galleryUploading = ref(false)
const galleryUploadProgress = ref(0)
const galleryUploadMessage = ref('')
const galleryUploadError = ref('')
const galleryUploaded = ref(false)
const galleryLayout = ref<GalleryLayout>('masonry')
const keepForever = ref(false)
const selectedVideoFiles = ref<File[]>([])
const videoPreviewUrls = ref<string[]>([])
const videoAltTexts = ref<string[]>([])
const uploadedVideoMediaIds = ref<Array<string | undefined>>([])
const galleryVideoSelections = ref<boolean[]>([])
const videoUploadError = ref('')
const videoUploadMessage = ref('')
const videoUploadProgress = ref(0)
const videosUploading = ref(false)
const letterDefaults = ref<Record<string, Record<string, string>>>({})
const letterOverrides = ref<Record<string, string>>({})
const letterDefaultsError = ref('')
const letterExperienceStyle = ref<LetterExperienceStyle>(DEFAULT_LETTER_EXPERIENCE_STYLE)
const navigationPosition = ref<GiftNavigationPosition>(DEFAULT_GIFT_NAVIGATION_POSITION)
type TravelStopDraft = { title: string, location: string, date: string, html: string, mediaId?: string, mediaUrl?: string }
const travelStops = ref<TravelStopDraft[]>([{ title: '', location: '', date: '', html: '', mediaUrl: '' }])
const travelMediaSelections = ref<Record<number, string>>({})
const uploadedImageAssets = ref<Array<{ id: string, altText: string, fileName: string, secureUrl: string }>>([])
const pendingInlineImages = ref<Map<string, File>>(new Map())
const designSettings = ref<GiftDesignSettings>(normalizeGiftDesignSettings(DEFAULT_GIFT_DESIGN_SETTINGS))
const hydrated = ref(false)
const password = ref('')
const passwordConfirmation = ref('')
const session = useUserSession()
const canChoosePermanentRetention = computed(() =>
  session.user.value?.role === 'super_admin' || session.user.value?.canCreatePermanentSites === true
)
const gameSettings = ref<GiftGameSettings>(normalizeGiftGameSettings(DEFAULT_GIFT_GAME_SETTINGS))
const activeContentSlug = ref('lettre')
const form = reactive({
  recipientName: '',
  displayName: '',
  recipientGender: 'unspecified' as 'female' | 'male' | 'nonbinary' | 'unspecified',
  relationship: 'family',
  language: 'fr',
  tone: 'warm',
  formality: 'informal',
  timezone: 'Europe/Paris',
  sectionSlugs: ['accueil', 'lettre', 'lettres', 'voeux', 'jeux', 'surprise', 'reponse'],
  message: '',
  signature: '',
  theme: 'midnight-blue',
  typography: DEFAULT_TYPOGRAPHY as TypographyPreset,
  introAnimation: DEFAULT_INTRO_ANIMATION as IntroAnimation
})
const sectionContent = reactive<Record<string, string>>({
  souvenirs: '',
  galerie: '',
  voeux: '',
  surprise: ''
})
const messageText = computed(() => htmlToPlainText(form.message).trim())
const recipientLetters = computed(() => lettersForName(form.recipientName))
const timeZoneGroups = computed(() => getTimeZoneGroups(form.language))
const activeLetterMeanings = computed(() => resolveGiftLetterMeanings(
  form.recipientName,
  letterOverrides.value,
  letterDefaults.value[form.language] ?? {},
  form.language
))
const selectedTextSections = computed(() => sectionOptions.filter(section =>
  ['voeux', 'surprise'].includes(section.slug)
  && form.sectionSlugs.includes(section.slug)
))
const contentEditors = computed(() => [
  ...(form.sectionSlugs.includes('lettre')
    ? [{ slug: 'lettre', title: 'Votre lettre', description: 'Un message écrit avec vos mots.' }]
    : []),
  ...selectedTextSections.value
])
const activeContentEditor = computed(() => contentEditors.value.find(section => section.slug === activeContentSlug.value)
  ?? contentEditors.value[0])
const selectedTheme = computed(() => GIFT_THEME_CHOICES.find(theme => theme.value === form.theme) ?? GIFT_THEME_CHOICES[0])
const selectedIntroAnimation = computed(() => INTRO_ANIMATION_CHOICES.find(choice => choice.value === form.introAnimation) ?? INTRO_ANIMATION_CHOICES[0])
const progress = computed(() => `${((currentStep.value + 1) / steps.length) * 100}%`)
let saveTimer: ReturnType<typeof setTimeout> | undefined

useSeoMeta({
  title: 'Créer un site — STUDNOVOGODA',
  description: 'Créez un site-cadeau personnalisé, étape par étape.'
})

function createLocalInlineImage(file: File): Promise<string> {
  const validationError = validateSiteMediaUpload({ fileName: file.name, contentType: file.type, bytes: file.size }, 'image')
  if (validationError === 'type') return Promise.reject(new Error('Choisissez une image JPEG, PNG ou WebP.'))
  if (validationError === 'size') return Promise.reject(new Error('L’image ne peut pas dépasser 5 Mo.'))
  const objectUrl = URL.createObjectURL(file)
  pendingInlineImages.value.set(objectUrl, file)
  return Promise.resolve(objectUrl)
}

function replacePendingInlineUrls(value: string, replacements: Map<string, string>) {
  let result = value
  for (const [objectUrl, secureUrl] of replacements) result = result.split(objectUrl).join(secureUrl)
  return result
}

async function uploadPendingInlineImages() {
  if (!pendingInlineImages.value.size) return
  const replacements = new Map<string, string>()
  for (const [objectUrl, file] of pendingInlineImages.value) {
    const completed = await uploadSiteMedia(file, 'image', file.name)
    replacements.set(objectUrl, completed.secureUrl)
  }
  form.message = replacePendingInlineUrls(form.message, replacements)
  for (const slug of Object.keys(sectionContent)) {
    sectionContent[slug] = replacePendingInlineUrls(sectionContent[slug] ?? '', replacements)
  }
  galleryCaptions.value = galleryCaptions.value.map(value => replacePendingInlineUrls(value, replacements))
  travelStops.value = travelStops.value.map(stop => ({
    ...stop,
    html: replacePendingInlineUrls(stop.html, replacements)
  }))
  for (const objectUrl of pendingInlineImages.value.keys()) URL.revokeObjectURL(objectUrl)
  pendingInlineImages.value.clear()
}

function setDraft(value: Record<string, unknown>) {
  const fields = [
    'recipientName', 'displayName', 'recipientGender', 'relationship', 'language',
    'tone', 'formality', 'timezone', 'sectionSlugs', 'message', 'signature',
    'theme', 'typography', 'introAnimation'
  ] as const
  for (const field of fields) {
    if (field in value) Object.assign(form, { [field]: value[field] })
  }

  if (!Array.isArray(form.sectionSlugs)) form.sectionSlugs = ['accueil', 'lettre', 'lettres']
  form.sectionSlugs = form.sectionSlugs.filter(slug => sectionOptions.some(section => section.slug === slug))
  if (!form.sectionSlugs.includes('accueil')) form.sectionSlugs.unshift('accueil')
  if (!GIFT_THEME_CHOICES.some(theme => theme.value === form.theme)) form.theme = 'midnight-blue'
  if (!isTypographyPreset(form.typography)) form.typography = DEFAULT_TYPOGRAPHY
  if (!isIntroAnimation(form.introAnimation)) form.introAnimation = DEFAULT_INTRO_ANIMATION
  if ('galleryLayout' in value) galleryLayout.value = normalizeGalleryLayout(value.galleryLayout)
  if ('designSettings' in value) designSettings.value = normalizeGiftDesignSettings(value.designSettings)
}

function restoreDraft() {
  try {
    const stored = localStorage.getItem(draftKey)
    if (stored) {
      const parsed = JSON.parse(stored) as Record<string, unknown>
      const valid = z.object({
        recipientName: z.string(),
        displayName: z.string(),
        recipientGender: z.string(),
        relationship: z.string(),
        language: z.string(),
        tone: z.string(),
        formality: z.string(),
        timezone: z.string(),
        sectionSlugs: z.array(z.string()),
        message: z.string(),
        sectionContent: z.record(z.string(), z.string()).optional(),
        gameSettings: z.unknown().optional(),
        galleryLayout: z.unknown().optional(),
        letterOverrides: z.record(z.string(), z.string()).optional(),
        travelStops: z.array(z.object({
          title: z.string(),
          location: z.string(),
          date: z.string(),
          html: z.string(),
          mediaId: z.string().optional(),
          mediaUrl: z.string().optional()
        })).optional(),
        designSettings: z.unknown().optional(),
        navigationPosition: z.enum(['bottom', 'top']).optional(),
        letterExperienceStyle: z.enum(['annif-rea', 'claude-zip']).optional(),
        signature: z.string(),
        theme: z.string(),
        typography: z.string(),
        introAnimation: z.string().optional(),
        musicEnabled: z.boolean().optional()
      }).safeParse(parsed)
      if (!valid.success) {
        draftMessage.value = 'Le brouillon local est illisible. Il n’a pas été chargé.'
        return
      }
      musicEnabled.value = valid.data.musicEnabled ?? valid.data.sectionSlugs.includes('musique')
      setDraft(valid.data)
      navigationPosition.value = normalizeGiftNavigationPosition(valid.data.navigationPosition)
      letterExperienceStyle.value = normalizeLetterExperienceStyle(valid.data.letterExperienceStyle)
      if (valid.data.sectionContent) Object.assign(sectionContent, valid.data.sectionContent)
      if (valid.data.letterOverrides) letterOverrides.value = valid.data.letterOverrides
      if (valid.data.travelStops) travelStops.value = valid.data.travelStops
      gameSettings.value = normalizeGiftGameSettings(valid.data.gameSettings)
      draftMessage.value = 'Votre progression précédente a été restaurée.'
      return
    }

    const legacy = localStorage.getItem(legacyDraftKey)
    if (!legacy) return
    const parsed = JSON.parse(legacy) as Record<string, unknown>
    if (typeof parsed.recipient === 'string') form.recipientName = parsed.recipient
    if (typeof parsed.nickname === 'string') form.displayName = parsed.nickname
    if (typeof parsed.language === 'string') form.language = parsed.language
    if (typeof parsed.relationship === 'string') form.relationship = parsed.relationship
    if (typeof parsed.message === 'string') {
      form.message = parsed.message
    }
    if (typeof parsed.typography === 'string' && isTypographyPreset(parsed.typography)) form.typography = parsed.typography
    const oldTheme = typeof parsed.style === 'string' ? parsed.style : ''
    form.theme = oldTheme === 'Féerie enneigée' ? 'snow'
      : oldTheme === 'Aurore boréale' ? 'aurora'
        : oldTheme === 'Minimaliste chic' ? 'minimal'
          : 'midnight-blue'
    draftMessage.value = 'Votre ancien brouillon a été importé. Le mot de passe du site devra être saisi à nouveau.'
  } catch {
    draftMessage.value = 'Le brouillon local n’a pas pu être lu.'
  } finally {
    hydrated.value = true
  }
}

function persistDraft() {
  if (!hydrated.value || createdSite.value) return
  draftMessage.value = ''
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(draftKey, JSON.stringify({ ...form, musicEnabled: musicEnabled.value, sectionContent, gameSettings: gameSettings.value, galleryLayout: galleryLayout.value, designSettings: designSettings.value, navigationPosition: navigationPosition.value, letterExperienceStyle: letterExperienceStyle.value, letterOverrides: letterOverrides.value, travelStops: travelStops.value }))
      draftMessage.value = 'Progression enregistrée sur cet appareil. Le mot de passe reste uniquement en mémoire.'
    } catch {
      draftMessage.value = 'La sauvegarde locale a échoué. Vérifiez l’espace disponible puis réessayez.'
    }
  }, 450)
}

watch([() => form, musicEnabled, () => sectionContent, gameSettings, galleryLayout, designSettings, navigationPosition, letterExperienceStyle, letterOverrides, travelStops], persistDraft, { deep: true })

onMounted(() => {
  restoreDraft()
  hydrated.value = true
  void loadLetterDefaults()
})

onBeforeUnmount(() => {
  if (saveTimer) clearTimeout(saveTimer)
  if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
  galleryPreviewUrls.value.forEach(url => URL.revokeObjectURL(url))
  videoPreviewUrls.value.forEach(url => URL.revokeObjectURL(url))
  pendingInlineImages.value.forEach((_file, url) => URL.revokeObjectURL(url))
})

function toggleSection(slug: string) {
  if (slug === 'accueil' || createdDraft.value) return
  const selected = form.sectionSlugs.includes(slug)
  form.sectionSlugs = selected
    ? form.sectionSlugs.filter(section => section !== slug)
    : [...form.sectionSlugs, slug]
  if (!selected && slug === 'jeux') {
    gameSettings.value = {
      ...gameSettings.value,
      enabledGames: [...GIFT_GAME_IDS]
    }
  }
}

async function loadLetterDefaults() {
  try {
    const response = await $fetch<{ meaningsByLanguage: Record<string, Record<string, string>> }>('/api/admin/letters')
    letterDefaults.value = response.meaningsByLanguage
  } catch (error) {
    console.error('Impossible de charger les valeurs par défaut des lettres.', error)
    letterDefaultsError.value = 'Les valeurs par défaut ne sont pas disponibles ; vous pouvez tout de même saisir vos propres textes.'
  }
}

function setLetterOverride(letter: string, value: string) {
  letterOverrides.value = { ...letterOverrides.value, [letter]: value.slice(0, 800) }
}

function useDefaultLetterMeaning(letter: string) {
  letterOverrides.value = Object.fromEntries(
    Object.entries(letterOverrides.value).filter(([currentLetter]) => currentLetter !== letter)
  )
}

function updateSectionContent(slug: string, value: string) {
  sectionContent[slug] = value
}

function addTravelStop() {
  travelStops.value.push({ title: '', location: '', date: '', html: '', mediaUrl: '' })
}

function updateTravelStop(index: number, patch: Partial<TravelStopDraft>) {
  const stop = travelStops.value[index]
  if (stop) Object.assign(stop, patch)
}

function moveTravelStop(index: number, direction: -1 | 1) {
  const target = index + direction
  if (target < 0 || target >= travelStops.value.length) return
  const reordered = [...travelStops.value]
  const current = reordered[index]!
  reordered[index] = reordered[target]!
  reordered[target] = current
  travelStops.value = reordered

  const currentSelection = travelMediaSelections.value[index]
  const targetSelection = travelMediaSelections.value[target]
  const selections = Object.fromEntries(
    Object.entries(travelMediaSelections.value).filter(([stopIndex]) =>
      Number(stopIndex) !== index && Number(stopIndex) !== target
    )
  )
  if (currentSelection !== undefined) selections[target] = currentSelection
  if (targetSelection !== undefined) selections[index] = targetSelection
  travelMediaSelections.value = selections
}

function removeTravelStop(index: number) {
  travelStops.value.splice(index, 1)
  travelMediaSelections.value = Object.fromEntries(
    Object.entries(travelMediaSelections.value).flatMap(([stopIndex, selection]) => {
      const currentIndex = Number(stopIndex)
      if (currentIndex === index) return []
      return [[String(currentIndex > index ? currentIndex - 1 : currentIndex), selection]]
    })
  )
}

function updateActiveSectionContent(value: string) {
  const section = activeContentEditor.value
  if (!section || section.slug === 'lettre') return
  updateSectionContent(section.slug, value)
}

function updateActiveSectionTextarea(event: Event) {
  const target = event.target
  const section = activeContentEditor.value
  if (!(target instanceof HTMLTextAreaElement) || !section || section.slug === 'lettre') return
  updateSectionContent(section.slug, target.value)
}

function validateStep(step: number) {
  errorMessage.value = ''
  if (step === 0 && (!form.recipientName.trim() || !form.displayName.trim())) {
    errorMessage.value = 'Renseignez le prénom et le nom affiché avant de continuer.'
  } else if (step === 2) {
    if (!form.sectionSlugs.length) errorMessage.value = 'Sélectionnez au moins un chapitre.'
    else if (form.sectionSlugs.includes('jeux') && gameSettings.value.enabledGames.length === 0) {
      errorMessage.value = 'Choisissez au moins une activité pour conserver le chapitre Jeux.'
    }
    else if (form.sectionSlugs.includes('lettre') && !messageText.value.trim()) {
      errorMessage.value = 'Rédigez votre lettre, ou désactivez ce chapitre.'
    } else if (form.sectionSlugs.includes('lettres') && recipientLetters.value.some(letter => !activeLetterMeanings.value[letter]?.trim())) {
      errorMessage.value = 'Complétez la signification de chaque lettre affichée, ou désactivez ce chapitre.'
    } else if (form.sectionSlugs.includes('voyage') && (!travelStops.value.length || travelStops.value.some(stop => !stop.title.trim()))) {
      errorMessage.value = 'Ajoutez un titre à chaque étape du voyage, ou désactivez ce chapitre.'
    } else if (form.sectionSlugs.includes('voyage') && travelStops.value.some(stop => stop.mediaUrl?.trim() && !isSecureGiftImageUrl(stop.mediaUrl))) {
      errorMessage.value = 'Chaque lien d’image du voyage doit être une URL HTTPS valide.'
    } else {
      const incompleteSection = selectedTextSections.value.find(section =>
        !htmlToPlainText(sectionContent[section.slug] ?? '').trim()
      )
      if (incompleteSection) errorMessage.value = `Rédigez le contenu du chapitre « ${incompleteSection.title} », ou désactivez-le.`
    }
  } else if (step === 4 && musicEnabled.value && !selectedAudioFile.value && !musicUploaded.value) {
    errorMessage.value = 'Choisissez une piste audio ou désactivez la musique.'
  } else if (step === 5) {
    if (password.value.length < 12) errorMessage.value = 'Choisissez un mot de passe d’au moins 12 caractères.'
    else if (password.value !== passwordConfirmation.value) errorMessage.value = 'Les deux mots de passe ne correspondent pas.'
  }
  return !errorMessage.value
}

function goToStep(step: number) {
  if (step < currentStep.value) {
    currentStep.value = step
    errorMessage.value = ''
    return
  }
  if (step === currentStep.value + 1 && validateStep(currentStep.value)) {
    currentStep.value = step
  }
}

function buildSections(includeMedia: boolean) {
  return form.sectionSlugs.flatMap((slug, position) => {
    const definition = sectionOptions.find(section => section.slug === slug)
    if (!definition) return []

    const stops = travelStops.value.map((stop, index) => {
      const selection = travelMediaSelections.value[index]
      let mediaId: string | undefined
      if (includeMedia) {
        if (selection?.startsWith('pending:')) {
          mediaId = uploadedGalleryMediaIds.value[Number(selection.slice('pending:'.length))]
        } else if (selection?.startsWith('pending-video:')) {
          mediaId = uploadedVideoMediaIds.value[Number(selection.slice('pending-video:'.length))]
        } else if (selection?.startsWith('uploaded:')) {
          mediaId = selection.slice('uploaded:'.length)
        } else {
          mediaId = stop.mediaId
        }
      }
      const stopWithoutMediaId = {
        title: stop.title,
        location: stop.location,
        date: stop.date,
        html: stop.html,
        mediaUrl: stop.mediaUrl
      }
      return {
        ...stopWithoutMediaId,
        ...(mediaId ? { mediaId } : {}),
        ...(stop.mediaUrl?.trim() ? { mediaUrl: stop.mediaUrl.trim() } : {})
      }
    })
    const galleryItems = includeMedia && form.sectionSlugs.includes('galerie')
      ? [
          ...uploadedGalleryMediaIds.value.flatMap((mediaId, index) => mediaId
            ? [{
              mediaId,
              caption: galleryCaptions.value[index] ?? '',
              animation: index % 3 === 0 ? 'fade-up' as const : index % 3 === 1 ? 'zoom-in' as const : 'drift-right' as const
            }]
            : []),
          ...uploadedVideoMediaIds.value.flatMap((mediaId, index) => mediaId && galleryVideoSelections.value[index]
            ? [{ mediaId, caption: '', animation: 'fade-up' as const }]
            : [])
        ]
      : []

    const content: Record<string, unknown> = slug === 'accueil'
      ? { designSettings: designSettings.value, navigationPosition: navigationPosition.value }
      : slug === 'lettre'
        ? { html: form.message, signature: form.signature.trim() }
        : slug === 'lettres'
          ? {
              letterMeanings: activeLetterMeanings.value,
              letterExperienceStyle: letterExperienceStyle.value
            }
          : slug === 'voyage'
            ? { travelStops: normalizeGiftTravelStops(stops) }
            : slug === 'galerie'
              ? {
                  html: sectionContent.galerie ?? '',
                  galleryLayout: galleryLayout.value,
                  galleryItems
                }
              : slug === 'jeux'
                ? { gameSettings: gameSettings.value }
                : slug === 'algorithmes' || slug === 'souvenirs' || slug === 'nouvel-an'
                  ? {}
                  : { html: sectionContent[slug] ?? '' }

    return [{
      slug: definition.slug,
      kind: definition.kind,
      title: definition.title,
      position,
      enabled: true,
      content
    }]
  })
}

async function createDraft() {
  if (!validateStep(5)) return
  creating.value = true
  errorMessage.value = ''

  try {
    const site = createdDraft.value ?? await $fetch<{ id: string, code: string }>('/api/admin/sites', {
      method: 'POST',
      body: {
        recipientName: form.recipientName.trim(),
        displayName: form.displayName.trim(),
        recipientGender: form.recipientGender,
        relationship: form.relationship,
        language: form.language,
        tone: form.tone,
        formality: form.formality,
        timezone: form.timezone,
        theme: form.theme,
        typography: form.typography,
        introAnimation: form.introAnimation,
        keepForever: session.user.value?.role === 'super_admin'
          || (canChoosePermanentRetention.value && keepForever.value),
        password: password.value,
        sections: buildSections(false)
      }
    })
    createdDraft.value = site
    await uploadPendingInlineImages()

    if (!await uploadGalleryImages()) {
      currentStep.value = 2
      errorMessage.value = 'Le brouillon existe déjà. Corrigez ou relancez le téléversement des photos.'
      return
    }
    if (!await uploadVideos()) {
      currentStep.value = 2
      errorMessage.value = 'Le brouillon existe déjà. Relancez le téléversement des vidéos.'
      return
    }
    if (musicEnabled.value && !await uploadMusic()) {
      currentStep.value = 4
      errorMessage.value = 'Le brouillon existe déjà. Relancez le téléversement de la musique.'
      return
    }

    await $fetch(`/api/admin/sites/${site.id}`, {
      method: 'PUT',
      body: {
        code: site.code,
        recipientName: form.recipientName.trim(),
        displayName: form.displayName.trim(),
        recipientGender: form.recipientGender,
        relationship: form.relationship,
        language: form.language,
        tone: form.tone,
        formality: form.formality,
        timezone: form.timezone,
        theme: form.theme,
        typography: form.typography,
        introAnimation: form.introAnimation,
        sections: buildSections(true)
      }
    })

    createdSite.value = site
    passwordConfirmation.value = ''
    localStorage.removeItem(draftKey)
  } catch (error) {
    console.error('Impossible de finaliser le brouillon du site.', error)
    errorMessage.value = createdDraft.value
      ? 'Le brouillon est conservé, mais les chapitres ou médias n’ont pas pu être finalisés. Réessayez.'
      : 'Le site n’a pas pu être créé. Vos informations restent dans le formulaire; réessayez.'
  } finally {
    creating.value = false
  }
}

function selectMusic(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  const file = input.files?.[0]
  if (!file) return

  musicUploadError.value = ''
  musicUploadMessage.value = ''
  const validationError = validateSiteAudioUpload({ fileName: file.name, contentType: file.type, bytes: file.size })
  if (validationError === 'type') {
    selectedAudioFile.value = null
    if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
    audioPreviewUrl.value = ''
    musicUploadError.value = 'Choisissez un fichier AAC, M4A, MP3, OGG ou WAV.'
    input.value = ''
    return
  }
  if (validationError === 'size') {
    selectedAudioFile.value = null
    if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
    audioPreviewUrl.value = ''
    musicUploadError.value = 'Le fichier ne peut pas dépasser 20 Mo.'
    input.value = ''
    return
  }

  if (audioPreviewUrl.value) URL.revokeObjectURL(audioPreviewUrl.value)
  selectedAudioFile.value = file
  audioPreviewUrl.value = URL.createObjectURL(file)
}

function selectGalleryImages(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement) || createdDraft.value) return
  appendGalleryFiles(Array.from(input.files ?? []))
  input.value = ''
}

function appendGalleryFiles(files: File[]) {
  galleryUploadError.value = ''
  galleryUploadMessage.value = ''
  const validFiles: File[] = []
  for (const file of files) {
    const validationError = validateSiteMediaUpload({ fileName: file.name, contentType: file.type, bytes: file.size }, 'image')
    if (validationError === 'type') {
      galleryUploadError.value = 'Une image sélectionnée n’est ni JPEG, PNG ni WebP.'
      continue
    }
    if (validationError === 'size') {
      galleryUploadError.value = 'Chaque image doit peser 5 Mo maximum.'
      continue
    }
    validFiles.push(file)
  }

  selectedGalleryFiles.value = [...selectedGalleryFiles.value, ...validFiles]
  galleryPreviewUrls.value = [...galleryPreviewUrls.value, ...validFiles.map(file => URL.createObjectURL(file))]
  galleryAltTexts.value = [...galleryAltTexts.value, ...validFiles.map(() => '')]
  galleryCaptions.value = [...galleryCaptions.value, ...validFiles.map(() => '')]
}

function selectTravelImageFile(index: number, event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement) || createdDraft.value) return
  const file = input.files?.[0]
  if (!file) return
  const previousCount = selectedGalleryFiles.value.length
  appendGalleryFiles([file])
  if (selectedGalleryFiles.value.length === previousCount + 1) {
    travelMediaSelections.value[index] = `pending:${previousCount}`
    updateTravelStop(index, { mediaUrl: '' })
  }
  input.value = ''
}

function removeGalleryImage(index: number) {
  if (createdDraft.value) return
  URL.revokeObjectURL(galleryPreviewUrls.value[index] ?? '')
  selectedGalleryFiles.value.splice(index, 1)
  galleryPreviewUrls.value.splice(index, 1)
  galleryAltTexts.value.splice(index, 1)
  galleryCaptions.value.splice(index, 1)
  travelMediaSelections.value = Object.fromEntries(
    Object.entries(travelMediaSelections.value).flatMap(([stopIndex, selection]) => {
      if (!selection.startsWith('pending:')) return [[stopIndex, selection]]
      const imageIndex = Number(selection.slice('pending:'.length))
      if (imageIndex === index) return []
      return [[stopIndex, `pending:${imageIndex > index ? imageIndex - 1 : imageIndex}`]]
    })
  )
}

function setTravelImageLink(index: number, value: string) {
  updateTravelStop(index, { mediaUrl: value, mediaId: undefined })
  if (value.trim()) clearTravelImageSelection(index)
}

function clearTravelImageSelection(index: number) {
  travelMediaSelections.value = Object.fromEntries(
    Object.entries(travelMediaSelections.value).filter(([stopIndex]) => Number(stopIndex) !== index)
  )
}

function setTravelImageSelection(index: number, value: string) {
  if (value) {
    travelMediaSelections.value[index] = value
    updateTravelStop(index, { mediaUrl: '', mediaId: undefined })
  } else {
    clearTravelImageSelection(index)
    updateTravelStop(index, { mediaId: undefined })
  }
}

function travelPreviewStops(): PublicGiftTravelStop[] {
  return travelStops.value.map(({ mediaId: _mediaId, mediaUrl, ...stop }, index) => {
    const selection = travelMediaSelections.value[index] ?? ''
    const imageIndex = selection.startsWith('pending:') ? Number(selection.slice('pending:'.length)) : -1
    const videoIndex = selection.startsWith('pending-video:') ? Number(selection.slice('pending-video:'.length)) : -1
    const uploadedImageId = selection.startsWith('uploaded:') ? selection.slice('uploaded:'.length) : ''
    const uploadedImage = uploadedImageAssets.value.find(asset => asset.id === uploadedImageId)
    const media = imageIndex >= 0
      ? { kind: 'image' as const, url: galleryPreviewUrls.value[imageIndex] ?? '', alt: galleryAltTexts.value[imageIndex] || 'Souvenir du voyage' }
      : videoIndex >= 0
        ? { kind: 'video' as const, url: videoPreviewUrls.value[videoIndex] ?? '', alt: videoAltTexts.value[videoIndex] || 'Vidéo du voyage' }
        : uploadedImage
          ? { kind: 'image' as const, url: uploadedImage.secureUrl, alt: uploadedImage.altText || 'Souvenir du voyage' }
          : mediaUrl?.trim()
            ? { kind: 'image' as const, url: mediaUrl.trim(), alt: 'Souvenir du voyage' }
            : undefined

    return { ...stop, ...(media?.url ? { media } : {}) }
  })
}

function selectVideos(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement) || createdDraft.value) return
  videoUploadError.value = ''
  const validFiles: File[] = []
  for (const file of Array.from(input.files ?? [])) {
    const validationError = validateSiteMediaUpload({ fileName: file.name, contentType: file.type, bytes: file.size }, 'video')
    if (validationError === 'type') {
      videoUploadError.value = 'Choisissez des vidéos MP4, WebM ou MOV.'
      continue
    }
    if (validationError === 'size') {
      videoUploadError.value = `Chaque vidéo doit peser ${MAX_SITE_MEDIA_BYTES.video / 1024 / 1024} Mo maximum.`
      continue
    }
    validFiles.push(file)
  }
  selectedVideoFiles.value = [...selectedVideoFiles.value, ...validFiles]
  videoPreviewUrls.value = [...videoPreviewUrls.value, ...validFiles.map(file => URL.createObjectURL(file))]
  videoAltTexts.value = [...videoAltTexts.value, ...validFiles.map(() => '')]
  galleryVideoSelections.value = [...galleryVideoSelections.value, ...validFiles.map(() => false)]
  input.value = ''
}

function removeVideo(index: number) {
  if (createdDraft.value) return
  URL.revokeObjectURL(videoPreviewUrls.value[index] ?? '')
  selectedVideoFiles.value.splice(index, 1)
  videoPreviewUrls.value.splice(index, 1)
  videoAltTexts.value.splice(index, 1)
  galleryVideoSelections.value.splice(index, 1)
  travelMediaSelections.value = Object.fromEntries(
    Object.entries(travelMediaSelections.value).flatMap(([stopIndex, selection]) => {
      if (!selection.startsWith('pending-video:')) return [[stopIndex, selection]]
      const selectedVideoIndex = Number(selection.slice('pending-video:'.length))
      if (selectedVideoIndex === index) return []
      return [[stopIndex, `pending-video:${selectedVideoIndex > index ? selectedVideoIndex - 1 : selectedVideoIndex}`]]
    })
  )
}

async function uploadSiteMedia(
  file: File,
  kind: 'image' | 'video',
  altText: string,
  onProgress?: (progress: number) => void
) {
  const site = createdDraft.value
  if (!site) throw new Error('The site draft must exist before media upload.')

  const signature = await $fetch<{
    cloudName: string
    apiKey: string
    timestamp: number
    folder: string
    publicId: string
    signature: string
  }>(`/api/admin/sites/${site.id}/media/sign`, {
    method: 'POST',
    body: { fileName: file.name, contentType: file.type, bytes: file.size, kind }
  })

  const payload = new FormData()
  payload.set('file', file)
  payload.set('api_key', signature.apiKey)
  payload.set('timestamp', String(signature.timestamp))
  payload.set('folder', signature.folder)
  payload.set('public_id', signature.publicId)
  payload.set('signature', signature.signature)

  const response = await uploadToCloudinary(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/${kind}/upload`,
    payload,
    onProgress
  )
  const asset = z.object({
    public_id: z.string(),
    resource_type: z.literal(kind)
  }).safeParse(response)
  if (!asset.success) throw new Error(`Cloudinary returned invalid ${kind} metadata.`)

  return $fetch<{ id: string, secureUrl: string }>(`/api/admin/sites/${site.id}/media/complete`, {
    method: 'POST',
    body: { publicId: asset.data.public_id, kind, altText: altText.trim() }
  })
}

async function uploadGalleryImages(): Promise<boolean> {
  if (!selectedGalleryFiles.value.length || galleryUploaded.value) return true
  if (!createdDraft.value || galleryUploading.value) return false

  galleryUploading.value = true
  galleryUploadError.value = ''
  galleryUploadMessage.value = ''
  galleryUploadProgress.value = 0

  try {
    for (const [index, file] of selectedGalleryFiles.value.entries()) {
      if (uploadedGalleryMediaIds.value[index]) continue
      const completed = await uploadSiteMedia(file, 'image', galleryAltTexts.value[index] ?? '', (progress) => {
        galleryUploadProgress.value = Math.round(((index + progress / 100) / selectedGalleryFiles.value.length) * 100)
      })
      uploadedGalleryMediaIds.value[index] = completed.id
      if (!uploadedImageAssets.value.some(asset => asset.id === completed.id)) {
        uploadedImageAssets.value.push({
          id: completed.id,
          altText: galleryAltTexts.value[index]?.trim() ?? '',
          fileName: file.name,
          secureUrl: completed.secureUrl
        })
      }
    }

    galleryUploaded.value = true
    galleryUploadProgress.value = 100
    galleryUploadMessage.value = `${uploadedGalleryMediaIds.value.filter(Boolean).length} photo${uploadedGalleryMediaIds.value.filter(Boolean).length === 1 ? '' : 's'} enregistrée${uploadedGalleryMediaIds.value.filter(Boolean).length === 1 ? '' : 's'} pour le site.`
    return true
  } catch (error) {
    console.error('Impossible d’ajouter les images au site.', error)
    galleryUploadError.value = 'Une image n’a pas pu être enregistrée. Les photos déjà vérifiées seront réutilisées si vous réessayez.'
    return false
  } finally {
    galleryUploading.value = false
  }
}

async function uploadVideos(): Promise<boolean> {
  if (!selectedVideoFiles.value.length || videoUploadMessage.value) return true
  if (!createdDraft.value || videosUploading.value) return false

  videosUploading.value = true
  videoUploadError.value = ''
  videoUploadMessage.value = ''
  videoUploadProgress.value = 0
  try {
    for (const [index, file] of selectedVideoFiles.value.entries()) {
      if (uploadedVideoMediaIds.value[index]) continue
      const completed = await uploadSiteMedia(file, 'video', videoAltTexts.value[index] ?? '', (progress) => {
        videoUploadProgress.value = Math.round(((index + progress / 100) / selectedVideoFiles.value.length) * 100)
      })
      uploadedVideoMediaIds.value[index] = completed.id
    }
    videoUploadProgress.value = 100
    videoUploadMessage.value = `${uploadedVideoMediaIds.value.filter(Boolean).length} vidéo${uploadedVideoMediaIds.value.filter(Boolean).length === 1 ? '' : 's'} enregistrée${uploadedVideoMediaIds.value.filter(Boolean).length === 1 ? '' : 's'} pour le site.`
    return true
  } catch (error) {
    console.error('Impossible d’ajouter les vidéos au site.', error)
    videoUploadError.value = 'Une vidéo n’a pas pu être enregistrée. Les fichiers déjà vérifiés seront réutilisés si vous réessayez.'
    return false
  } finally {
    videosUploading.value = false
  }
}

function uploadToCloudinary(url: string, payload: FormData, onProgress?: (progress: number) => void) {
  return new Promise<unknown>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', url)
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        musicUploadProgress.value = Math.round((event.loaded / event.total) * 100)
        onProgress?.(Math.round((event.loaded / event.total) * 100))
      }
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

async function uploadMusic(): Promise<boolean> {
  if (musicUploaded.value) return true
  const file = selectedAudioFile.value
  const site = createdDraft.value
  if (!file || !site || musicUploading.value) return false

  musicUploading.value = true
  musicUploadError.value = ''
  musicUploadMessage.value = ''
  musicUploadProgress.value = 0
  try {
    const signature = await $fetch<{
      cloudName: string
      apiKey: string
      timestamp: number
      folder: string
      publicId: string
      signature: string
    }>(`/api/admin/sites/${site.id}/music/sign`, {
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

    await $fetch(`/api/admin/sites/${site.id}/music/complete`, {
      method: 'POST',
      body: {
        publicId: asset.data.public_id,
        volume: musicVolume.value,
        startOnOpen: musicStartOnOpen.value
      }
    })

    musicUploaded.value = true
    musicUploadMessage.value = 'La musique est stockée dans Cloudinary et liée à ce site.'
    return true
  } catch (error) {
    console.error('Impossible d’ajouter la musique au site.', error)
    musicUploadError.value = 'Le téléversement ou la vérification a échoué.'
    return false
  } finally {
    musicUploading.value = false
  }
}

async function copyRecipientPassword() {
  passwordCopyError.value = ''
  try {
    await navigator.clipboard.writeText(password.value)
  } catch (error) {
    console.error('Impossible de copier le mot de passe du destinataire.', error)
    passwordCopyError.value = 'La copie a échoué. Sélectionnez le mot de passe pour le copier manuellement.'
  }
}
</script>

<template>
  <main class="wizard-page">
    <AdminBreadcrumb />
    <header class="wizard-topbar">
      <div class="draft-indicator"><i />{{ createdSite ? 'Brouillon créé' : createdDraft ? 'Finalisation en cours' : 'Création en cours' }}</div>
    </header>

    <div class="wizard-layout">
      <section class="wizard-main">
        <header class="wizard-heading">
          <p class="eyebrow">NOUVELLE CRÉATION · ÉTAPE {{ currentStep + 1 }} SUR {{ steps.length }}</p>
          <h1 class="serif">Un site, <em>rien que pour cette personne.</em></h1>
          <p>Composez une expérience personnelle, chapitre par chapitre, avec ses médias et ses réglages avant l’enregistrement.</p>
        </header>

        <nav class="stepper" aria-label="Étapes de création">
          <div class="stepper-progress"><span :style="{ width: progress }" /></div>
          <button
            v-for="(step, index) in steps"
            :key="step.title"
            type="button"
            class="stepper-step"
            :class="{ 'stepper-step--active': index === currentStep, 'stepper-step--complete': index < currentStep }"
            :aria-current="index === currentStep ? 'step' : undefined"
            :disabled="index > currentStep"
            @click="goToStep(index)"
          >
            <i>{{ index < currentStep ? '✓' : index + 1 }}</i>
            <span><strong>{{ step.title }}</strong><small>{{ step.description }}</small></span>
          </button>
        </nav>

        <aside class="wizard-summary" aria-label="Résumé du site en cours">
          <strong>Résumé</strong>
          <span>{{ form.displayName || 'Destinataire à définir' }}</span>
          <span>{{ form.sectionSlugs.length }} chapitres</span>
          <span>{{ selectedTheme.label }}</span>
          <span>{{ selectedIntroAnimation.label }}</span>
        </aside>

        <div v-if="createdSite" class="created-state surface" role="status">
          <span class="created-icon"><UIcon name="i-lucide-circle-check" /></span>
          <div>
            <p class="eyebrow">BROUILLON ENREGISTRÉ</p>
            <h2>Votre site est dans le studio.</h2>
            <p>Il est conservé dans votre compte et n’est pas encore publié.</p>
          </div>
          <div class="created-password">
            <label class="field-label">Mot de passe à transmettre séparément
              <input class="field-control" :type="showCreatedPassword ? 'text' : 'password'" :value="password" readonly>
            </label>
            <div>
              <button type="button" class="quiet-button" @click="showCreatedPassword = !showCreatedPassword"><UIcon :name="showCreatedPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'" />{{ showCreatedPassword ? 'Masquer' : 'Afficher' }}</button>
              <button type="button" class="quiet-button" @click="copyRecipientPassword"><UIcon name="i-lucide-copy" />Copier</button>
            </div>
            <p v-if="passwordCopyError" class="form-error" role="alert">{{ passwordCopyError }}</p>
          </div>
          <div class="created-actions">
            <NuxtLink :to="`/workspace/sites/${createdSite.id}/edit`" class="primary-button"><UIcon name="i-lucide-pencil-line" />Modifier les chapitres</NuxtLink>
            <NuxtLink to="/workspace#sites" class="quiet-button"><UIcon name="i-lucide-panels-top-left" />Voir mes sites</NuxtLink>
          </div>
        </div>

        <form v-else class="step-panel surface" @submit.prevent="currentStep === steps.length - 1 ? createDraft() : goToStep(currentStep + 1)">
          <template v-if="currentStep === 0">
            <header class="panel-title">
              <span class="panel-number">01</span>
              <div><h2>À qui s’adresse ce site ?</h2><p>Les détails qui rendent le ton et les mots plus justes.</p></div>
            </header>

            <p class="required-legend"><span aria-hidden="true">*</span> Obligatoire</p>
            <div class="form-grid">
              <label class="field-label"><span class="field-label-title">Prénom et nom <span class="required-mark" aria-label="Obligatoire">*</span></span>
                <input v-model="form.recipientName" class="field-control" autocomplete="name" maxlength="120" placeholder="Ex. Camille Dupont" required>
              </label>
              <label class="field-label"><span class="field-label-title">Nom affiché sur le site <span class="required-mark" aria-label="Obligatoire">*</span></span>
                <input v-model="form.displayName" class="field-control" maxlength="160" placeholder="Ex. ma chère Camille" required>
              </label>
              <label class="field-label">Genre grammatical
                <select v-model="form.recipientGender" class="field-control">
                  <option value="unspecified">Ne pas préciser</option><option value="female">Féminin</option><option value="male">Masculin</option><option value="nonbinary">Neutre</option>
                </select>
              </label>
            </div>
          </template>

          <template v-else-if="currentStep === 1">
            <header class="panel-title">
              <span class="panel-number">02</span>
              <div><h2>Quel est votre lien ?</h2><p>Ces choix guident le ton et la façon de s’adresser à la personne.</p></div>
            </header>
            <div class="form-grid">
              <label class="field-label"><span class="field-label-title">Votre relation <span class="required-mark" aria-label="Obligatoire">*</span></span>
                <select v-model="form.relationship" class="field-control" required>
                  <option value="family">Famille</option><option value="friend">Ami·e</option><option value="couple">En couple</option><option value="colleague">Collègue</option><option value="other">Autre</option>
                </select>
              </label>
              <label class="field-label">Langue du site
                <select v-model="form.language" class="field-control">
                  <option value="fr">Français</option><option value="en">English</option><option value="es">Español</option><option value="pt">Português</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="nl">Nederlands</option><option value="pl">Polski</option><option value="ru">Русский</option><option value="uk">Українська</option><option value="tr">Türkçe</option><option value="ar">العربية</option><option value="hi">हिन्दी</option><option value="zh">简体中文</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="sw">Kiswahili</option>
                </select>
              </label>
              <label class="field-label">Ton souhaité
                <select v-model="form.tone" class="field-control">
                  <option value="warm">Chaleureux</option><option value="playful">Complice et léger</option><option value="poetic">Poétique</option><option value="formal">Élégant et sobre</option>
                </select>
              </label>
              <label class="field-label">Tutoiement ou vouvoiement
                <select v-model="form.formality" class="field-control"><option value="informal">Tutoiement</option><option value="formal">Vouvoiement</option></select>
              </label>
              <label class="field-label">Fuseau horaire du site · passage à minuit
                <select v-model="form.timezone" class="field-control">
                  <optgroup v-for="group in timeZoneGroups" :key="group.label" :label="group.label">
                    <option v-for="timeZone in group.options" :key="timeZone.value" :value="timeZone.value">{{ timeZone.label }}</option>
                  </optgroup>
                </select>
                <small class="field-help">Tous les fuseaux IANA sont proposés; le compte à rebours suivra celui-ci.</small>
              </label>
            </div>
          </template>

          <template v-else-if="currentStep === 2">
            <header class="panel-title">
              <span class="panel-number">03</span>
              <div><h2>Composez les chapitres</h2><p>Choisissez les pages du site et écrivez le message principal.</p></div>
            </header>

            <div class="section-picker" role="group" aria-label="Chapitres du site — au moins un obligatoire" aria-required="true">
              <button
                v-for="section in sectionOptions"
                :key="section.slug"
                type="button"
                class="section-choice"
                :class="{ 'section-choice--selected': form.sectionSlugs.includes(section.slug) }"
                :aria-pressed="form.sectionSlugs.includes(section.slug)"
                :aria-disabled="section.slug === 'accueil'"
                :disabled="Boolean(createdDraft)"
                @click="toggleSection(section.slug)"
              >
                <span class="section-choice-icon"><UIcon :name="section.icon" /></span>
                <span class="section-choice-copy"><strong>{{ section.title }}</strong><small>{{ section.description }}</small></span>
                <UIcon class="section-choice-check" :name="form.sectionSlugs.includes(section.slug) ? 'i-lucide-circle-check' : 'i-lucide-circle'" />
              </button>
            </div>

            <GiftNavigationPositionPicker v-model="navigationPosition" :disabled="Boolean(createdDraft)" />

            <details v-if="form.sectionSlugs.includes('algorithmes')" class="chapter-details chapter-details--notice">
              <summary>Page Algorithmes</summary>
              <p>La page complète de Réa est intégrée au site ; le destinataire choisit et règle ses activités. Aucun algorithme ne s’exécute dans le dashboard.</p>
            </details>

            <details v-if="form.sectionSlugs.includes('galerie')" class="chapter-details">
              <summary>Disposition de la galerie</summary>
              <fieldset class="gallery-layout-fieldset">
                <legend>Choisissez l’agencement des médias</legend>
                <div class="gallery-layout-grid">
                  <label v-for="choice in GALLERY_LAYOUT_CHOICES" :key="choice.value" class="gallery-layout-choice" :class="{ 'gallery-layout-choice--selected': galleryLayout === choice.value }">
                    <input v-model="galleryLayout" type="radio" name="gallery-layout" :value="choice.value">
                    <span class="gallery-layout-preview" :class="`gallery-layout-preview--${choice.value}`" aria-hidden="true">
                      <i /><i /><i />
                    </span>
                    <strong>{{ choice.label }}</strong>
                    <UIcon v-if="galleryLayout === choice.value" name="i-lucide-circle-check" />
                  </label>
                </div>
              </fieldset>
            </details>

            <details v-if="form.sectionSlugs.some(slug => ['galerie', 'voyage', 'souvenirs'].includes(slug))" class="chapter-details">
              <summary>Médiathèque photos · {{ selectedGalleryFiles.length }} sélectionnée{{ selectedGalleryFiles.length === 1 ? '' : 's' }}</summary>
              <section class="gallery-upload-card">
                <header class="panel-title">
                  <span class="panel-number"><UIcon name="i-lucide-images" /></span>
                  <div><h3>Photos du site</h3><p>Chaque photo est facultative. Elle peut alimenter la Galerie, illustrer une étape du Voyage et apparaître dans Souvenirs.</p></div>
                </header>
                <label class="gallery-file-drop" for="gallery-images">
                  <UIcon name="i-lucide-image-plus" />
                  <strong>Choisir des photos</strong>
                  <small>JPEG, PNG ou WebP · 5 Mo par image</small>
                  <input id="gallery-images" ref="galleryInput" class="gallery-file-input" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple :disabled="Boolean(createdDraft) || galleryUploading" @change="selectGalleryImages">
                </label>
                <div v-if="selectedGalleryFiles.length" class="gallery-upload-grid">
                  <article v-for="(file, index) in selectedGalleryFiles" :key="`${file.name}-${index}`" class="gallery-upload-item">
                    <img :src="galleryPreviewUrls[index]" :alt="galleryAltTexts[index] || 'Prévisualisation de la photo'">
                    <div>
                      <strong>{{ file.name }}</strong>
                      <small>{{ (file.size / 1024 / 1024).toFixed(1) }} Mo</small>
                      <label class="field-label">Texte alternatif · facultatif
                        <input v-model="galleryAltTexts[index]" class="field-control" maxlength="300" :disabled="Boolean(createdDraft)" :placeholder="`Décrivez la photo ${index + 1}`">
                      </label>
                      <ClientOnly v-if="form.sectionSlugs.includes('galerie')">
                        <RichTextEditor
                          :model-value="galleryCaptions[index] ?? ''"
                          :label="`Légende de la photo ${index + 1} · facultative`"
                          :placeholder="'Ajoutez un titre ou racontez ce souvenir…'"
                          :min-height="110"
                          :max-characters="800"
                          compact
                          :on-upload-image="createLocalInlineImage"
                          @update:model-value="galleryCaptions[index] = $event"
                        />
                        <template #fallback><textarea v-model="galleryCaptions[index]" class="field-control" rows="4" :aria-label="`Légende de la photo ${index + 1}`" placeholder="Ajoutez une légende riche" /></template>
                      </ClientOnly>
                    </div>
                    <button type="button" class="icon-button" :disabled="Boolean(createdDraft)" :aria-label="`Retirer ${file.name}`" @click="removeGalleryImage(index)"><UIcon name="i-lucide-trash-2" /></button>
                  </article>
                </div>
                <progress v-if="galleryUploading" class="gallery-upload-progress" max="100" :value="galleryUploadProgress">{{ galleryUploadProgress }}%</progress>
                <p v-if="galleryUploadError" class="form-error" role="alert"><UIcon name="i-lucide-circle-alert" />{{ galleryUploadError }}</p>
                <p v-if="galleryUploadMessage" class="draft-feedback" role="status">{{ galleryUploadMessage }}</p>
              </section>
            </details>

            <details v-if="form.sectionSlugs.some(slug => ['galerie', 'voyage', 'souvenirs'].includes(slug))" class="chapter-details">
              <summary>Vidéos du site · {{ selectedVideoFiles.length }} sélectionnée{{ selectedVideoFiles.length === 1 ? '' : 's' }}</summary>
              <section class="gallery-upload-card">
                <header class="panel-title">
                  <span class="panel-number"><UIcon name="i-lucide-film" /></span>
                  <div><h3>Vidéos du site</h3><p>Si le chapitre Souvenirs est activé, il les affichera automatiquement. Vous pourrez aussi les ajouter à la galerie ou aux étapes du voyage.</p></div>
                </header>
                <label class="gallery-file-drop" for="souvenir-videos">
                  <UIcon name="i-lucide-video" />
                  <strong>Choisir des vidéos</strong>
                  <small>MP4, WebM ou MOV · 100 Mo par vidéo · 5 minutes maximum</small>
                  <input id="souvenir-videos" class="gallery-file-input" type="file" accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" multiple :disabled="Boolean(createdDraft) || videosUploading" @change="selectVideos">
                </label>
                <div v-if="selectedVideoFiles.length" class="gallery-upload-grid">
                  <article v-for="(file, index) in selectedVideoFiles" :key="`${file.name}-${index}`" class="gallery-upload-item">
                    <video :src="videoPreviewUrls[index]" controls preload="metadata" :aria-label="`Aperçu de ${file.name}`" />
                    <div>
                      <strong>{{ file.name }}</strong>
                      <small>{{ (file.size / 1024 / 1024).toFixed(1) }} Mo</small>
                      <label class="field-label">Description · facultative
                        <input v-model="videoAltTexts[index]" class="field-control" maxlength="300" :disabled="Boolean(createdDraft)" placeholder="Décrivez brièvement cette vidéo">
                      </label>
                      <label v-if="form.sectionSlugs.includes('galerie')" class="field-label gallery-video-gallery-option">
                        <input v-model="galleryVideoSelections[index]" type="checkbox" :disabled="Boolean(createdDraft)">
                        Ajouter cette vidéo à la galerie
                      </label>
                    </div>
                    <button type="button" class="icon-button" :disabled="Boolean(createdDraft)" :aria-label="`Retirer ${file.name}`" @click="removeVideo(index)"><UIcon name="i-lucide-trash-2" /></button>
                  </article>
                </div>
                <progress v-if="videosUploading" class="gallery-upload-progress" max="100" :value="videoUploadProgress">{{ videoUploadProgress }}%</progress>
                <p v-if="videoUploadError" class="form-error" role="alert"><UIcon name="i-lucide-circle-alert" />{{ videoUploadError }}</p>
                <p v-if="videoUploadMessage" class="draft-feedback" role="status">{{ videoUploadMessage }}</p>
              </section>
            </details>

            <details v-if="form.sectionSlugs.includes('jeux')" class="chapter-details" open>
              <summary>Activités de jeux</summary>
              <p class="field-help">Tous les jeux sont inclus automatiquement. Vous pourrez les modifier plus tard depuis l’édition du site.</p>
            </details>

            <details v-if="contentEditors.length" class="chapter-details">
              <summary>Contenus écrits · {{ contentEditors.length }} chapitre{{ contentEditors.length > 1 ? 's' : '' }}</summary>
            <section class="chapter-content-editor">
              <header class="chapter-content-heading">
                <div><h3>Écrire les chapitres</h3><p>Un seul contenu ouvert à la fois pour garder le formulaire lisible.</p></div>
                <span>{{ contentEditors.length }} contenu{{ contentEditors.length > 1 ? 's' : '' }}</span>
              </header>
              <nav class="chapter-content-tabs" aria-label="Choisir le chapitre à écrire">
                <button
                  v-for="section in contentEditors"
                  :key="section.slug"
                  type="button"
                  :aria-pressed="activeContentEditor?.slug === section.slug"
                  :class="{ 'chapter-content-tab--active': activeContentEditor?.slug === section.slug }"
                  class="chapter-content-tab"
                  @click="activeContentSlug = section.slug"
                >
                  <UIcon :name="section.slug === 'lettre' ? 'i-lucide-mail' : 'i-lucide-book-open-text'" />
                  <span>{{ section.title }}</span>
                  <small>{{ section.slug === 'lettre' ? messageText.length : htmlToPlainText(sectionContent[section.slug] ?? '').trim().length }} caractères</small>
                </button>
              </nav>

              <div v-if="activeContentEditor?.slug === 'lettre'" class="letter-editor">
              <ClientOnly>
                <RichTextEditor
                  v-model="form.message"
                  label="Votre lettre"
                  placeholder="Écrivez un mot sincère, avec vos propres souvenirs et votre ton…"
                  :min-height="220"
                  :max-characters="2400"
                  required
                  hint="Vous pouvez écrire un court message ou une lettre plus longue."
                  :on-upload-image="createLocalInlineImage"
                />
                <template #fallback><textarea v-model="form.message" class="field-control" rows="8" aria-label="Votre lettre" required /></template>
              </ClientOnly>
              <label class="field-label signature-field">Signature facultative
                <input v-model="form.signature" class="field-control" maxlength="120" placeholder="Ex. Avec toute mon affection">
              </label>
              </div>
              <div v-else-if="activeContentEditor" :key="activeContentEditor.slug" class="letter-editor">
              <ClientOnly>
                <RichTextEditor
                  :model-value="sectionContent[activeContentEditor.slug] ?? ''"
                  :label="`Chapitre ${activeContentEditor.title}`"
                  :placeholder="`Écrivez le contenu personnel de « ${activeContentEditor.title} »…`"
                  :min-height="150"
                  :max-characters="1800"
                  required
                  :hint="activeContentEditor.description"
                  :on-upload-image="createLocalInlineImage"
                  @update:model-value="updateActiveSectionContent"
                />
                <template #fallback><textarea class="field-control" rows="6" :value="sectionContent[activeContentEditor.slug] ?? ''" :aria-label="`Chapitre ${activeContentEditor.title}`" required @input="updateActiveSectionTextarea" /></template>
              </ClientOnly>
              </div>
            </section>
            </details>

            <details v-if="form.sectionSlugs.includes('lettres')" class="chapter-details">
              <summary>Composez les lettres · {{ recipientLetters.length }} affichée{{ recipientLetters.length > 1 ? 's' : '' }}</summary>
            <section class="letter-meanings-editor">
              <LetterExperienceStylePicker v-model="letterExperienceStyle" :disabled="Boolean(createdDraft)" />
              <header><div><h3>Composez les lettres</h3><p>Les valeurs du dictionnaire préremplissent chaque lettre ; remplacez-les uniquement pour ce site.</p></div><NuxtLink to="/workspace/letters">Gérer mes valeurs par défaut</NuxtLink></header>
              <p v-if="letterDefaultsError" class="field-help" role="status">{{ letterDefaultsError }}</p>
              <div v-if="recipientLetters.length" class="letter-meanings-grid">
                <article v-for="letter in recipientLetters" :key="letter" class="letter-meaning-card">
                  <span>{{ letter }}</span>
                  <label class="field-label"><span class="field-label-title">Signification pour {{ letter }} <span class="required-mark" aria-label="Obligatoire">*</span></span>
                    <textarea :value="activeLetterMeanings[letter]" class="field-control" maxlength="800" rows="2" required :placeholder="`Un mot doux commençant par ${letter}`" @input="setLetterOverride(letter, ($event.target as HTMLTextAreaElement).value)" />
                  </label>
                  <button v-if="letterDefaults[letter]" type="button" class="quiet-button" @click="useDefaultLetterMeaning(letter)">Reprendre la valeur commune</button>
                </article>
                <section class="letters-live-preview">
                  <p>APERÇU DU CHAPITRE</p>
                  <LettersExperience
                    :name="form.recipientName"
                    :meanings="activeLetterMeanings"
                    :variant="letterExperienceStyle"
                    :style="{
                      ...typographyStyles(form.typography),
                      '--gift-primary': designSettings.primaryColor,
                      '--gift-secondary': designSettings.secondaryColor,
                      '--gift-background': designSettings.backgroundColor
                    }"
                  />
                </section>
              </div>
              <p v-else class="field-help">Saisissez d’abord le prénom et le nom du destinataire pour composer ses lettres.</p>
            </section>
            </details>

            <details v-if="form.sectionSlugs.includes('voyage')" class="chapter-details">
              <summary>Étapes du voyage · {{ travelStops.length }}</summary>
            <section class="travel-editor">
              <header><div><h3>Composez le voyage</h3><p>Ajoutez autant d’étapes que nécessaire, avec leur date, leur lieu et un récit riche.</p></div><span>{{ travelStops.length }} étape{{ travelStops.length > 1 ? 's' : '' }}</span></header>
              <article v-for="(stop, index) in travelStops" :key="index" class="travel-editor__stop">
                <header><strong>Étape {{ String(index + 1).padStart(2, '0') }}</strong>
                  <div>
                    <button type="button" class="icon-button" :disabled="index === 0" :aria-label="`Monter l’étape ${index + 1}`" @click="moveTravelStop(index, -1)"><UIcon name="i-lucide-arrow-up" /></button>
                    <button type="button" class="icon-button" :disabled="index === travelStops.length - 1" :aria-label="`Descendre l’étape ${index + 1}`" @click="moveTravelStop(index, 1)"><UIcon name="i-lucide-arrow-down" /></button>
                    <button type="button" class="icon-button travel-editor__remove" :aria-label="`Supprimer l’étape ${index + 1}`" @click="removeTravelStop(index)"><UIcon name="i-lucide-trash-2" /></button>
                  </div>
                </header>
                <div class="field-grid">
                  <label class="field-label"><span class="field-label-title">Titre de l’étape <span class="required-mark" aria-label="Obligatoire">*</span></span><input :value="stop.title" class="field-control" maxlength="120" required placeholder="Ex. Notre premier voyage" @input="updateTravelStop(index, { title: ($event.target as HTMLInputElement).value })"></label>
                  <label class="field-label">Lieu<input :value="stop.location" class="field-control" maxlength="160" placeholder="Ex. Lyon, France" @input="updateTravelStop(index, { location: ($event.target as HTMLInputElement).value })"></label>
                  <label class="field-label">Date ou période<input :value="stop.date" class="field-control" maxlength="48" placeholder="Ex. Juin 2025" @input="updateTravelStop(index, { date: ($event.target as HTMLInputElement).value })"></label>
                </div>
                <div class="travel-media-fields">
                  <label class="field-label">Média de cette étape
                    <select :value="travelMediaSelections[index] ?? ''" class="field-control" :disabled="creating" @change="setTravelImageSelection(index, ($event.target as HTMLSelectElement).value)">
                      <option value="">Aucun média sélectionné</option>
                      <option v-for="(file, fileIndex) in selectedGalleryFiles" :key="`pending-${fileIndex}`" :value="`pending:${fileIndex}`">Image · {{ file.name }}</option>
                      <option v-for="(file, fileIndex) in selectedVideoFiles" :key="`pending-video-${fileIndex}`" :value="`pending-video:${fileIndex}`">Vidéo · {{ file.name }}</option>
                      <option v-for="asset in uploadedImageAssets" :key="asset.id" :value="`uploaded:${asset.id}`">Image · {{ asset.altText || asset.fileName }}</option>
                    </select>
                    <small class="field-help">Choisissez une image ou une vidéo déjà ajoutée, ou téléversez une image propre à cette étape.</small>
                  </label>
                  <label class="travel-image-upload field-label">Téléverser une photo pour cette étape
                    <input class="field-control" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" :disabled="Boolean(createdDraft) || galleryUploading" @change="selectTravelImageFile(index, $event)">
                  </label>
                  <label class="field-label">Ou coller un lien HTTPS vers une photo
                    <input :value="stop.mediaUrl ?? ''" class="field-control" type="url" inputmode="url" placeholder="https://…" :disabled="creating" @input="setTravelImageLink(index, ($event.target as HTMLInputElement).value)">
                  </label>
                </div>
                <ClientOnly>
                  <RichTextEditor
                    :model-value="stop.html"
                    :label="`Récit de l’étape ${index + 1}`"
                    placeholder="Racontez ce qui rend ce moment précieux…"
                    :min-height="130"
                    :max-characters="6000"
                    compact
                    :on-upload-image="createLocalInlineImage"
                    @update:model-value="updateTravelStop(index, { html: $event })"
                  />
                  <template #fallback><textarea :value="stop.html" class="field-control" rows="5" :aria-label="`Récit de l’étape ${index + 1}`" @input="updateTravelStop(index, { html: ($event.target as HTMLTextAreaElement).value })" /></template>
                </ClientOnly>
              </article>
              <button type="button" class="quiet-button travel-editor__add" @click="addTravelStop"><UIcon name="i-lucide-plus" />Ajouter une étape</button>
              <div class="travel-editor__preview" :style="{ '--gift-primary': designSettings.primaryColor, '--gift-secondary': designSettings.secondaryColor, '--gift-background': designSettings.backgroundColor }">
                <p>APERÇU EN DIRECT</p>
                <TravelExperience title="Voyage" :stops="travelPreviewStops()" />
              </div>
            </section>
            </details>
          </template>

          <template v-else-if="currentStep === 3">
            <header class="panel-title">
              <span class="panel-number">04</span>
              <div><h2>Donnez-lui une ambiance</h2><p>Choisissez un univers et une paire typographique pour ce site.</p></div>
            </header>

            <fieldset class="theme-fieldset">
              <legend>Univers visuel</legend>
              <div class="theme-grid">
                <button
                  v-for="theme in GIFT_THEME_CHOICES"
                  :key="theme.value"
                  type="button"
                  class="theme-choice"
                  :class="{ 'theme-choice--selected': form.theme === theme.value }"
                  :aria-pressed="form.theme === theme.value"
                  @click="form.theme = theme.value"
                >
                  <span class="theme-swatch" :style="{ background: theme.background }"><UIcon name="i-lucide-sparkles" /><b>Aa</b><i /></span>
                  <strong>{{ theme.label }}</strong>
                  <UIcon v-if="form.theme === theme.value" class="theme-check" name="i-lucide-circle-check" />
                </button>
              </div>
            </fieldset>

            <fieldset class="typography-fieldset">
              <legend>Typographie</legend>
              <div class="typography-grid">
                <label v-for="choice in TYPOGRAPHY_CHOICES" :key="choice.value" class="typography-choice" :class="{ 'typography-choice--selected': form.typography === choice.value }">
                  <input v-model="form.typography" type="radio" name="site-typography" :value="choice.value">
                  <strong class="typography-sample" :style="typographyStyles(choice.value)">STUDNOVOGODA</strong>
                  <span>{{ choice.label }}</span>
                  <i aria-hidden="true" />
                </label>
              </div>
            </fieldset>

          </template>

          <template v-else-if="currentStep === 4">
            <header class="panel-title">
              <span class="panel-number">05</span>
              <div><h2>Réalisez votre ouverture</h2><p>Composez une scène cinématique, puis vérifiez son rendu en direct sur ordinateur ou mobile.</p></div>
            </header>
            <GiftDesignStudio v-model:animation="form.introAnimation" v-model:settings="designSettings" />

            <div class="music-setup">
              <label class="music-toggle"><input v-model="musicEnabled" class="custom-switch" type="checkbox" :disabled="Boolean(createdDraft)"><span>Ajouter une musique de fond</span></label>
              <section v-if="musicEnabled" class="music-upload-card">
                <header class="panel-title">
                  <span class="panel-number"><UIcon name="i-lucide-music-2" /></span>
                  <div><h3>Choisir la musique</h3><p>Elle sera téléversée avec les autres médias lors de la création du site.</p></div>
                </header>
                <label class="field-label">Fichier audio <span class="required-mark" aria-label="Obligatoire">*</span>
                  <input id="music-file" class="sr-only" type="file" accept=".aac,.m4a,.mp3,.ogg,.wav,audio/*" :required="!selectedAudioFile && !musicUploaded" :disabled="musicUploading || musicUploaded" @change="selectMusic">
                  <label for="music-file" class="audio-file-picker"><UIcon name="i-lucide-upload" /><span>{{ selectedAudioFile ? selectedAudioFile.name : 'Choisir un fichier audio' }}</span></label>
                  <small class="field-help">AAC, M4A, MP3, OGG ou WAV; 20 Mo maximum. Durée maximale : 10 minutes.</small>
                </label>
                <div v-if="selectedAudioFile" class="audio-preview">
                  <div><strong>{{ selectedAudioFile.name }}</strong><small>{{ (selectedAudioFile.size / 1024 / 1024).toFixed(1) }} Mo</small></div>
                  <audio v-if="audioPreviewUrl" :src="audioPreviewUrl" controls preload="metadata" />
                </div>
                <div class="music-settings">
                  <label class="field-label">Volume de départ <strong>{{ Math.round(musicVolume * 100) }} %</strong>
                    <input v-model.number="musicVolume" class="volume-control custom-range" type="range" min="0" max="1" step="0.05" :disabled="musicUploaded">
                  </label>
                  <label class="music-toggle"><input v-model="musicStartOnOpen" class="custom-switch" type="checkbox" :disabled="musicUploaded"><span>Proposer la lecture après l’ouverture</span></label>
                </div>
                <p v-if="musicUploading" class="music-upload-progress" role="status" aria-live="polite"><progress :value="musicUploadProgress" max="100">{{ musicUploadProgress }}%</progress><span>{{ musicUploadProgress }} % envoyé</span></p>
                <p v-if="musicUploadError" class="form-error" role="alert"><UIcon name="i-lucide-circle-alert" />{{ musicUploadError }}</p>
                <p v-if="musicUploaded" class="music-upload-success" role="status"><UIcon name="i-lucide-circle-check" />{{ musicUploadMessage }}</p>
              </section>
            </div>
          </template>

          <template v-else>
            <header class="panel-title">
              <span class="panel-number">06</span>
              <div><h2>Protégez et vérifiez le site</h2><p>Le lien ne sera accessible au destinataire qu’après publication.</p></div>
            </header>

            <div class="access-card">
              <span class="access-icon"><UIcon name="i-lucide-lock-keyhole" /></span>
              <div><strong>Mot de passe du destinataire</strong><p>Transmettez-le séparément du lien. Il sera haché avant d’être conservé.</p></div>
            </div>
            <p class="required-legend"><span aria-hidden="true">*</span> Obligatoire</p>
            <div class="form-grid password-grid">
              <label class="field-label"><span class="field-label-title">Mot de passe <span class="required-mark" aria-label="Obligatoire">*</span></span>
                <input v-model="password" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" required>
                <small class="field-help">12 caractères minimum. Il ne sera jamais sauvegardé dans le brouillon local.</small>
              </label>
              <label class="field-label"><span class="field-label-title">Confirmer le mot de passe <span class="required-mark" aria-label="Obligatoire">*</span></span>
                <input v-model="passwordConfirmation" class="field-control" type="password" autocomplete="new-password" minlength="12" maxlength="256" required>
              </label>
            </div>

            <div class="review-card">
              <div class="review-heading"><UIcon name="i-lucide-clipboard-check" /><div><strong>Récapitulatif</strong><small>Le site sera créé en brouillon, sans publication automatique.</small></div></div>
              <dl>
                <div><dt>Destinataire</dt><dd>{{ form.displayName || 'À compléter' }}</dd></div>
                <div><dt>Chapitres</dt><dd>{{ form.sectionSlugs.length }} pages sélectionnées</dd></div>
                <div><dt>Ambiance</dt><dd>{{ selectedTheme.label }}</dd></div>
                <div><dt>Ouverture</dt><dd>{{ selectedIntroAnimation.label }}</dd></div>
                <div><dt>Message principal</dt><dd>{{ messageText.length }} caractères</dd></div>
                <div v-if="form.sectionSlugs.includes('jeux')"><dt>Activités</dt><dd>{{ gameSettings.enabledGames.length }} sélectionnée{{ gameSettings.enabledGames.length === 1 ? '' : 's' }}</dd></div>
              </dl>
              <label v-if="canChoosePermanentRetention" class="lifetime-choice">
                <input
                  type="checkbox"
                  :checked="session.user.value?.role === 'super_admin' || keepForever"
                  :disabled="session.user.value?.role === 'super_admin' || Boolean(createdDraft)"
                  @change="keepForever = ($event.target as HTMLInputElement).checked"
                >
                <span>
                  <strong>{{ session.user.value?.role === 'super_admin' ? 'Conservation à vie activée automatiquement' : 'Conserver ce site à vie' }}</strong>
                  <small>{{ session.user.value?.role === 'super_admin' ? 'Tous les sites créés par le super-administrateur sont conservés sans échéance.' : 'Cette décision est appliquée lors de la création et ne peut pas être modifiée ensuite.' }}</small>
                </span>
              </label>
              <p v-else class="retention-note">Le site sera conservé 30 jours. Vous pourrez le prolonger depuis le tableau de bord avant son échéance.</p>
            </div>
          </template>

          <p v-if="errorMessage" class="form-error" role="alert"><UIcon name="i-lucide-circle-alert" />{{ errorMessage }}</p>
          <p v-if="draftMessage" class="draft-feedback" role="status"><UIcon name="i-lucide-cloud-check" />{{ draftMessage }}</p>

          <footer class="wizard-actions">
            <button v-if="currentStep > 0" type="button" class="quiet-button" @click="goToStep(currentStep - 1)"><UIcon name="i-lucide-arrow-left" />Précédent</button>
            <span v-else class="save-state"><UIcon name="i-lucide-shield-check" />Sauvegarde locale sans mot de passe</span>
            <button v-if="currentStep < steps.length - 1" type="submit" class="primary-button"><span>Étape suivante</span><UIcon name="i-lucide-arrow-right" /></button>
            <button v-else type="submit" class="primary-button" :disabled="creating"><UIcon :name="creating ? 'i-lucide-loader-circle' : 'i-lucide-save'" :class="{ 'is-spinning': creating }" /><span>{{ creating ? (createdDraft ? 'Finalisation…' : 'Création du brouillon…') : createdDraft ? 'Terminer la création' : 'Créer le brouillon' }}</span></button>
          </footer>
        </form>

      </section>

    </div>
  </main>
</template>

<style scoped>
.wizard-page{min-height:100vh}
.wizard-topbar{position:sticky;top:0;z-index:10;display:flex;height:3.9rem;align-items:center;justify-content:space-between;padding:0 clamp(1rem,4vw,3rem);border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--panel-solid) 92%,transparent);backdrop-filter:blur(18px)}
.back-link{display:inline-flex;align-items:center;gap:.5rem;color:var(--muted);font-size:.74rem;transition:color .18s ease}
.back-link:hover{color:var(--gold-bright)}
.back-link :deep(svg){width:.95rem;color:var(--gold)}
.draft-indicator{display:flex;align-items:center;gap:.45rem;padding:.4rem .7rem;border:1px solid rgba(0,102,255,.18);border-radius:999px;color:var(--muted);font-size:.62rem}
.draft-indicator i{width:.4rem;height:.4rem;border-radius:50%;background:var(--gold);box-shadow:0 0 10px rgba(0,102,255,.55)}
.wizard-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(1.5rem,4vw,3rem);width:min(1080px,100%);margin:0 auto;padding:2.5rem clamp(1rem,4vw,3rem) 5rem}
.wizard-main{min-width:0}
.wizard-heading .eyebrow{font-size:.6rem}
.wizard-heading h1{max-width:45rem;margin:.7rem 0 .6rem;font-size:clamp(2.1rem,4.6vw,3.5rem);font-weight:500;line-height:1.03;letter-spacing:-.045em}
.wizard-heading h1 em{color:var(--gold-bright);font-weight:500}
.wizard-heading>p:last-child{max-width:38rem;margin:0;color:var(--muted);font-size:.78rem;line-height:1.65}
.stepper{position:relative;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.5rem;margin:2rem 0 1rem}
.stepper-progress{position:absolute;top:1rem;right:8%;left:8%;height:1px;background:rgba(255,255,255,.1)}
.stepper-progress span{display:block;height:100%;background:var(--gold);transition:width .3s ease}
.stepper-step{position:relative;z-index:1;display:flex;align-items:center;gap:.5rem;padding:0;border:0;background:none;color:var(--muted);text-align:left;cursor:default}
.stepper-step:disabled{opacity:.72}
.stepper-step:not(:disabled){cursor:pointer}
.stepper-step>i{display:grid;width:2rem;height:2rem;flex:none;place-items:center;border:1px solid rgba(255,255,255,.15);border-radius:50%;background:#081225;font-size:.66rem;font-style:normal;transition:border-color .18s ease,background .18s ease,color .18s ease}
.stepper-step>span{display:grid;gap:.15rem}
.stepper-step strong{font-size:.64rem;font-weight:650}
.stepper-step small{font-size:.53rem}
.stepper-step--active{color:var(--primary-color)}
.stepper-step--active>i,.stepper-step--complete>i{border-color:rgba(0,102,255,.65);background:rgba(0,102,255,.14);color:var(--gold-bright)}
.wizard-summary{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:0 0 1rem;color:var(--muted);font-size:.56rem}
.wizard-summary strong{color:var(--ink);font-weight:650}
.wizard-summary span{padding:.28rem .5rem;border:1px solid var(--line);border-radius:99px;background:rgba(255,255,255,.025);color:var(--muted)}
.step-panel{padding:clamp(1.1rem,2.5vw,1.8rem)}
.panel-title{display:flex;align-items:flex-start;gap:.8rem;margin-bottom:1.5rem}
.panel-number{display:grid;width:2.2rem;height:2.2rem;flex:none;place-items:center;border:1px solid rgba(0,102,255,.25);border-radius:.7rem;color:var(--gold);font-size:.68rem}
.panel-title h2{margin:.08rem 0 .2rem;font-size:1rem;font-weight:650}
.panel-title p{margin:0;color:var(--muted);font-size:.67rem;line-height:1.55}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.field-label{position:relative}
.field-label>span{color:#e498a6}
.field-label>.field-label-title{display:flex;align-items:center;gap:.45rem;color:var(--ink)}
.required-mark{color:#e99faa;font-size:.57rem;font-weight:650}
.required-legend{margin:-.6rem 0 1rem;color:var(--muted);font-size:.59rem}
.required-legend span{color:#e99faa;font-size:.7rem;font-weight:700}
.field-help{color:var(--muted);font-size:.58rem;font-weight:400;line-height:1.5}
.section-picker{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.62rem}
.lifetime-choice{display:flex;align-items:flex-start;gap:.65rem;margin-top:.9rem;padding:.8rem;border:1px solid rgba(0,102,255,.22);border-radius:.72rem;background:rgba(0,102,255,.05);cursor:pointer}.lifetime-choice input{margin:.18rem 0 0;accent-color:var(--gold)}.lifetime-choice span{display:grid;gap:.22rem}.lifetime-choice strong{color:var(--ink);font-size:.66rem}.lifetime-choice small,.retention-note{color:var(--muted);font-size:.59rem;line-height:1.5}.retention-note{margin:.8rem 0 0}
.section-choice{display:flex;min-height:4.5rem;align-items:center;gap:.65rem;padding:.65rem;border:1px solid rgba(115,168,255,.12);border-radius:.78rem;background:var(--field-background);text-align:left;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.section-choice:hover{transform:translateY(-2px);border-color:rgba(0,102,255,.34)}
.section-choice--selected{border-color:rgba(0,102,255,.42);background:rgba(0,102,255,.055)}
.section-choice-icon{display:grid;width:2.05rem;height:2.05rem;flex:none;place-items:center;border:1px solid var(--line);border-radius:.62rem;color:var(--gold)}
.section-choice-icon :deep(svg){width:1rem}
.section-choice-copy{display:grid;min-width:0;gap:.2rem}
.section-choice-copy strong{font-size:.67rem;font-weight:650}
.section-choice-copy small{color:var(--muted);font-size:.56rem;line-height:1.4}
.section-choice-check{width:.9rem;flex:none;margin-left:auto;color:var(--muted)}
.section-choice--selected .section-choice-check{color:var(--gold-bright)}
.chapter-details{min-width:0;margin-top:.8rem;padding:.8rem;border:1px solid rgba(0,102,255,.18);border-radius:.78rem;background:var(--field-background)}
.chapter-details>summary{display:flex;min-height:1.6rem;align-items:center;gap:.45rem;color:var(--ink);font-size:.66rem;font-weight:650;cursor:pointer;list-style:none}
.chapter-details>summary::-webkit-details-marker{display:none}
.chapter-details>summary::before{display:grid;width:1.2rem;height:1.2rem;flex:none;place-items:center;border:1px solid rgba(0,102,255,.3);border-radius:50%;color:var(--gold);content:"+";font-size:.8rem;line-height:1}
.chapter-details[open]>summary{margin-bottom:.8rem}
.chapter-details[open]>summary::before{content:"−"}
.chapter-details>p{margin:0;color:var(--muted);font-size:.62rem;line-height:1.6}
.chapter-details>.chapter-content-editor,.chapter-details>.letter-meanings-editor,.chapter-details>.travel-editor{margin-top:0}
.letter-editor{display:grid;gap:.85rem;margin-top:1.25rem;padding-top:1.2rem;border-top:1px solid var(--line)}
.chapter-content-editor{min-width:0;margin-top:1.2rem;padding-top:1.1rem;border-top:1px solid var(--line)}
.chapter-content-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:.7rem;margin-bottom:.65rem}
.chapter-content-heading h3{margin:0;color:var(--ink);font-size:.76rem}
.chapter-content-heading p{margin:.2rem 0 0;color:var(--muted);font-size:.56rem}
.chapter-content-heading>span{flex:none;color:var(--muted);font-size:.55rem}
.chapter-content-tabs{display:flex;max-width:100%;gap:.45rem;overflow-x:auto;padding:.1rem .1rem .5rem;scrollbar-width:thin}
.chapter-content-tab{display:grid;min-width:8.5rem;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:.18rem .4rem;padding:.52rem .6rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background);color:var(--muted);text-align:left;cursor:pointer;transition:border-color .18s ease,background .18s ease}
.chapter-content-tab:hover{border-color:rgba(0,102,255,.4)}
.chapter-content-tab--active{border-color:rgba(0,102,255,.62);background:rgba(0,102,255,.08);color:var(--ink)}
.chapter-content-tab>:deep(svg){width:.8rem;grid-row:span 2;color:var(--gold)}
.chapter-content-tab>span{overflow:hidden;font-size:.58rem;font-weight:650;text-overflow:ellipsis;white-space:nowrap}
.chapter-content-tab>small{color:var(--muted);font-size:.49rem}
.signature-field{max-width:30rem}
.theme-fieldset,.typography-fieldset{min-width:0;margin:0;padding:0;border:0}
.theme-fieldset legend,.typography-fieldset legend{margin-bottom:.7rem;color:#ded8cf;font-size:.72rem;font-weight:650}
.theme-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.55rem}
.theme-choice{position:relative;display:grid;justify-items:start;gap:.42rem;min-width:0;padding:.48rem;border:1px solid rgba(115,168,255,.1);border-radius:.72rem;background:var(--field-background);text-align:left;cursor:pointer;transition:transform .18s ease,border-color .18s ease}
.theme-choice:hover{transform:translateY(-2px);border-color:rgba(0,102,255,.35)}
.theme-choice--selected{border-color:rgba(0,102,255,.6);background:rgba(0,102,255,.06)}
.theme-swatch{display:flex;width:100%;height:3.2rem;align-items:flex-end;justify-content:space-between;padding:.4rem;border:1px solid rgba(255,255,255,.12);border-radius:.48rem;color:#ffffff}
.theme-swatch :deep(svg){width:.72rem;align-self:flex-start;filter:drop-shadow(0 1px 2px #000)}
.theme-swatch b{font-family:var(--font-display,serif);font-size:1rem;font-weight:500;text-shadow:0 1px 3px #0008}
.theme-swatch i{width:1.1rem;height:.32rem;border:1px solid #fff8;border-radius:99px;background:var(--gold);box-shadow:0 1px 5px #0008}
.theme-choice strong{max-width:100%;overflow:hidden;color:var(--ink);font-size:.55rem;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
.theme-check{position:absolute;top:.65rem;right:.65rem;width:.9rem;color:var(--ink);filter:drop-shadow(0 1px 2px #000)}
.typography-fieldset{margin-top:1.4rem}
.typography-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem}
.typography-choice{position:relative;display:grid;min-height:6rem;align-content:center;gap:.5rem;padding:.7rem;border:1px solid rgba(115,168,255,.12);border-radius:.7rem;background:var(--field-background);cursor:pointer;transition:border-color .18s ease,background .18s ease}
.typography-choice--selected{border-color:rgba(0,102,255,.52);background:rgba(0,102,255,.06)}
.typography-choice input{position:absolute;inset:.5rem auto auto .5rem;accent-color:var(--gold)}
.typography-sample{overflow:hidden;color:var(--ink);font-family:var(--font-display,serif);font-size:1.1rem;font-weight:var(--font-display-weight,500);letter-spacing:.015em;text-overflow:ellipsis;white-space:nowrap}
.typography-choice>span{color:var(--muted);font-size:.55rem;line-height:1.4}
.music-note{display:flex;gap:.7rem;margin-top:1.25rem;padding:.8rem;border:1px solid rgba(0,102,255,.15);border-radius:.7rem;background:rgba(0,102,255,.04);color:var(--muted)}
.music-note> :deep(svg){width:1rem;flex:none;margin-top:.1rem;color:var(--gold)}
.music-note p{margin:0;font-size:.61rem;line-height:1.6}
.music-note strong{color:var(--ink);font-weight:650}
.animation-fieldset{min-width:0;margin:0;padding:0;border:0}
.animation-fieldset legend{margin-bottom:.7rem;color:#ded8cf;font-size:.72rem;font-weight:650}
.animation-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem}
.animation-choice{position:relative;display:flex;min-height:5rem;align-items:center;gap:.75rem;padding:.75rem;border:1px solid rgba(115,168,255,.12);border-radius:.78rem;background:var(--field-background);color:var(--ink);text-align:left;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.animation-choice:hover{transform:translateY(-2px);border-color:rgba(0,102,255,.38)}
.animation-choice--selected{border-color:rgba(0,102,255,.62);background:rgba(0,102,255,.07)}
.animation-choice-icon{display:grid;width:2.4rem;height:2.4rem;flex:none;place-items:center;border:1px solid rgba(0,102,255,.2);border-radius:.7rem;color:var(--gold-bright);transition:transform .3s ease,box-shadow .3s ease}
.animation-choice:hover .animation-choice-icon{transform:scale(1.06) rotate(-5deg);box-shadow:0 0 1rem rgba(0,102,255,.14)}
.animation-choice-icon :deep(svg){width:1.05rem}
.animation-choice-copy{display:grid;gap:.25rem}
.animation-choice-copy strong{font-size:.66rem;font-weight:650}
.animation-choice-copy small{color:var(--muted);font-size:.57rem;line-height:1.45}
.animation-choice-check{width:.9rem;flex:none;margin-left:auto;color:var(--gold-bright)}
.music-setup{display:grid;gap:.2rem;margin-top:1.25rem;padding-top:1.1rem;border-top:1px solid var(--line)}
.music-setup>.music-toggle{min-height:2.4rem}
.music-upload-card{display:grid;gap:1rem;margin-top:1rem;padding:clamp(1.1rem,2.5vw,1.8rem)}
.music-upload-card>.panel-title{margin:0}
.music-upload-card .field-label>strong{margin-left:auto;color:#73a8ff;font-size:.62rem}
.audio-file-picker{display:flex;min-height:2.75rem;align-items:center;justify-content:center;gap:.55rem;padding:.65rem .85rem;border:1px solid rgba(0,102,255,.32);border-radius:.65rem;background:rgba(0,102,255,.08);color:var(--ink);font-size:.62rem;cursor:pointer}.audio-file-picker:hover{border-color:#0066ff;background:rgba(0,102,255,.14)}.audio-file-picker :deep(svg){width:.95rem;color:var(--primary-color)}
.custom-range{appearance:none;width:100%;height:1.35rem;background:transparent}.custom-range::-webkit-slider-runnable-track{height:.28rem;border-radius:999px;background:color-mix(in srgb,var(--primary-color) 38%,transparent)}.custom-range::-webkit-slider-thumb{appearance:none;width:1rem;height:1rem;margin-top:-.36rem;border:2px solid var(--panel-solid);border-radius:50%;background:var(--primary-color)}.custom-range::-moz-range-track{height:.28rem;border-radius:999px;background:color-mix(in srgb,var(--primary-color) 38%,transparent)}.custom-range::-moz-range-thumb{width:1rem;height:1rem;border:2px solid var(--panel-solid);border-radius:50%;background:var(--primary-color)}
.custom-switch{appearance:none;position:relative;width:2.25rem;height:1.25rem;flex:none;margin:0;border:1px solid var(--line);border-radius:999px;background:var(--field-background);cursor:pointer;transition:.18s ease}.custom-switch::after{position:absolute;top:.14rem;left:.15rem;width:.82rem;height:.82rem;border-radius:50%;background:var(--muted);content:"";transition:.18s ease}.custom-switch:checked{border-color:var(--primary-color);background:var(--primary-color)}.custom-switch:checked::after{left:1.18rem;background:#fff}.custom-switch:disabled{cursor:not-allowed;opacity:.55}
.audio-preview{display:grid;gap:.45rem;padding:.7rem;border:1px solid var(--line);border-radius:.7rem;background:var(--field-background)}
.audio-preview>div{display:flex;justify-content:space-between;gap:.5rem;color:var(--ink);font-size:.6rem}
.audio-preview small{color:var(--muted)}
.audio-preview audio{width:100%;height:2.2rem}
.music-upload-progress{display:flex;align-items:center;gap:.65rem;color:var(--muted);font-size:.6rem}
.music-upload-progress progress{width:100%;height:.45rem;overflow:hidden;border:0;border-radius:999px;background:#102548;accent-color:var(--gold)}
.music-upload-progress progress::-webkit-progress-bar{border-radius:999px;background:#102548}
.music-upload-progress progress::-webkit-progress-value{border-radius:999px;background:linear-gradient(90deg,var(--gold),var(--rose))}
.music-upload-progress progress::-moz-progress-bar{border-radius:999px;background:linear-gradient(90deg,var(--gold),var(--rose))}
.music-settings{display:grid;gap:.75rem}
.music-settings>.field-label{grid-template-columns:1fr auto}
.volume-control{grid-column:1/-1;width:100%;accent-color:var(--gold)}
.music-toggle{display:flex;align-items:center;gap:.5rem;color:var(--muted);font-size:.62rem}
.music-toggle input{accent-color:var(--gold)}
.music-upload-card .primary-button{justify-self:end}
.music-upload-success{display:flex;align-items:center;gap:.45rem;margin:0;color:#a7c7a6;font-size:.68rem}
.music-upload-success :deep(svg){width:.95rem}
.gallery-upload-card{display:grid;gap:1rem;margin-top:1rem;padding:clamp(1.1rem,2.5vw,1.8rem)}
.gallery-upload-card>.panel-title{margin:0}
.gallery-file-drop{display:grid;min-height:8rem;place-content:center;justify-items:center;gap:.45rem;padding:1rem;border:1px dashed rgba(0,102,255,.38);border-radius:.85rem;background:rgba(0,102,255,.035);color:var(--ink);text-align:center;cursor:pointer}
.gallery-file-drop:hover,.gallery-file-drop:focus-within{border-color:rgba(0,102,255,.68);background:rgba(0,102,255,.07)}
.gallery-file-drop>:deep(svg){width:1.35rem;height:1.35rem;color:var(--gold)}
.gallery-file-drop strong{font-size:.72rem}.gallery-file-drop small{color:var(--muted);font-size:.58rem}
.gallery-file-input{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.gallery-upload-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(13rem,1fr));gap:.65rem}
.gallery-upload-item{overflow:hidden;border:1px solid var(--line);border-radius:.75rem;background:var(--field-background)}
.gallery-upload-item>img,.gallery-upload-item>video{display:block;width:100%;height:9rem;object-fit:cover;background:#081225}
.gallery-upload-item>div{display:grid;gap:.35rem;padding:.65rem}
.gallery-upload-item strong{overflow:hidden;font-size:.62rem;text-overflow:ellipsis;white-space:nowrap}.gallery-upload-item small{color:var(--muted);font-size:.54rem}
.gallery-video-gallery-option{display:flex;align-items:center;gap:.5rem}.gallery-video-gallery-option input{width:1rem;height:1rem;accent-color:var(--gold-bright)}
.gallery-upload-progress{width:100%;height:.45rem;accent-color:var(--gold)}
.gallery-upload-success{display:flex;align-items:center;gap:.45rem;margin:0;color:#a7c7a6;font-size:.68rem}.gallery-upload-success>:deep(svg){width:.95rem}
.gallery-upload-button{justify-self:end}
.gallery-layout-fieldset{display:grid;gap:.65rem;margin:0;padding:.8rem;border:1px solid var(--line);border-radius:.78rem;background:var(--field-background)}
.gallery-layout-fieldset legend{padding:0 .35rem;color:var(--ink);font-size:.62rem;font-weight:650}
.gallery-layout-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem}
.gallery-layout-choice{position:relative;display:grid;gap:.45rem;padding:.55rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background);color:var(--muted);cursor:pointer}
.gallery-layout-choice input{position:absolute;opacity:0}
.gallery-layout-choice strong{font-size:.58rem;line-height:1.25}
.gallery-layout-choice>:deep(svg){position:absolute;top:.4rem;right:.4rem;width:.9rem;color:var(--gold)}
.gallery-layout-choice--selected{border-color:rgba(0,102,255,.48);background:rgba(0,102,255,.07)}
.gallery-layout-preview{display:grid;height:4.2rem;gap:.25rem;padding:.35rem;border:1px solid rgba(115,168,255,.12);border-radius:.45rem;background:#081225}
.gallery-layout-preview i{border-radius:.25rem;background:linear-gradient(135deg,#9b7b91,#d6b68b)}
.gallery-layout-preview--single{grid-template-columns:1fr}
.gallery-layout-preview--duo{grid-template-columns:repeat(2,1fr)}
.gallery-layout-preview--trio{grid-template-columns:repeat(3,1fr)}
.gallery-layout-preview--masonry{grid-template-columns:repeat(3,1fr)}
.gallery-layout-preview--masonry i:nth-child(1){grid-row:span 2}.gallery-layout-preview--masonry i:nth-child(2){grid-row:span 1}.gallery-layout-preview--masonry i:nth-child(3){grid-row:span 1}
@media(max-width:720px){.gallery-layout-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.access-card{display:flex;align-items:flex-start;gap:.8rem;padding:.85rem;border:1px solid rgba(0,102,255,.17);border-radius:.75rem;background:rgba(0,102,255,.04)}
.access-icon{display:grid;width:2.1rem;height:2.1rem;flex:none;place-items:center;border:1px solid rgba(0,102,255,.2);border-radius:.62rem;color:var(--gold)}
.access-icon :deep(svg){width:.95rem}
.access-card strong{font-size:.7rem}
.access-card p{margin:.22rem 0 0;color:var(--muted);font-size:.59rem;line-height:1.5}
.password-grid{margin-top:1.1rem}
.review-card{margin-top:1.25rem;padding:1rem;border:1px solid var(--line);border-radius:.78rem;background:var(--field-background)}
.review-heading{display:flex;align-items:center;gap:.65rem}
.review-heading> :deep(svg){width:1rem;color:var(--gold)}
.review-heading>div{display:grid;gap:.16rem}
.review-heading strong{font-size:.68rem}
.review-heading small{color:var(--muted);font-size:.57rem}
.review-card dl{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin:1rem 0 0}
.review-card dl>div{display:grid;gap:.2rem}
.review-card dt{color:var(--muted);font-size:.55rem}
.review-card dd{margin:0;color:var(--ink);font-size:.64rem;font-weight:600}
.form-error,.draft-feedback{display:flex;align-items:flex-start;gap:.4rem;margin:1rem 0 0;font-size:.62rem;line-height:1.5}
.form-error{color:#f1a0a7}
.draft-feedback{color:#a5bea4}
.form-error :deep(svg),.draft-feedback :deep(svg){width:.9rem;flex:none;margin-top:.05rem}
.wizard-actions{position:sticky;bottom:calc(.5rem + env(safe-area-inset-bottom));z-index:8;display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-top:1.35rem;padding:.7rem;border:1px solid var(--line);border-radius:.8rem;background:color-mix(in srgb,var(--panel-solid) 94%,transparent);backdrop-filter:blur(14px)}
.save-state{display:flex;align-items:center;gap:.4rem;color:var(--muted);font-size:.56rem}
.save-state :deep(svg){width:.85rem;color:var(--gold)}
.wizard-actions .primary-button{margin-left:auto}
.created-state{display:flex;align-items:center;gap:1rem;padding:1.4rem}
.created-icon{display:grid;width:2.7rem;height:2.7rem;flex:none;place-items:center;border:1px solid rgba(141,167,143,.35);border-radius:.8rem;background:rgba(141,167,143,.1);color:#afd0ad}
.created-icon :deep(svg){width:1.25rem}
.created-state>div{min-width:0}
.created-state .eyebrow{margin:0;font-size:.55rem}
.created-state h2{margin:.25rem 0;font-size:.92rem}
.created-state p:last-child{margin:0;color:var(--muted);font-size:.62rem}
.created-actions{display:grid;gap:.45rem;margin-left:auto}
.created-actions .primary-button,.created-actions .quiet-button{white-space:nowrap}
.created-password{display:grid;min-width:14rem;flex:1;gap:.45rem}
.created-password>div{display:flex;gap:.4rem}
.created-password .quiet-button{min-height:2.25rem;padding:.45rem .65rem;font-size:.62rem}
.is-spinning{animation:spin .85s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:980px){.stepper-step{gap:.35rem}.stepper-step small{display:none}.theme-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:720px){.wizard-layout{padding-top:1.7rem}.wizard-heading{margin-top:.3rem}.stepper{gap:.2rem;margin:1.4rem 0 1rem}.stepper-step{justify-content:center}.stepper-step>span{display:none}.stepper-progress{right:8%;left:8%}.animation-grid{grid-template-columns:1fr}.created-state{align-items:flex-start;flex-wrap:wrap}.created-state .primary-button{width:100%;margin:0}}
@media(max-width:500px){.wizard-topbar{height:3.45rem}.wizard-heading h1{font-size:2.15rem}.wizard-heading>p:last-child{font-size:.7rem}.step-panel{padding:.95rem}.form-grid,.section-picker{grid-template-columns:1fr}.theme-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem}.theme-choice{padding:.45rem}.theme-swatch{height:3.15rem}.theme-choice strong{font-size:.55rem}.typography-grid{grid-template-columns:1fr}.typography-choice{min-height:4.3rem}.review-card dl{grid-template-columns:1fr}.wizard-actions{align-items:stretch}.wizard-actions .quiet-button,.wizard-actions .primary-button{min-height:2.7rem;padding:.6rem .75rem;font-size:.72rem}.save-state{max-width:8rem;line-height:1.4}.created-password{min-width:0;width:100%}.created-actions{width:100%;margin-left:0}.created-actions>*{width:100%;justify-content:center}.wizard-summary{gap:.35rem}.wizard-summary span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
@media(prefers-reduced-motion:reduce){.wizard-page :deep(*),.wizard-page :deep(*::before),.wizard-page :deep(*::after){scroll-behavior:auto;animation-duration:.01ms;transition-duration:.01ms}.chapter-content-tab{transition:none}}
.letter-meanings-editor{display:grid;gap:.75rem;margin-top:1.1rem;padding:1rem;border:1px solid rgba(0,102,255,.18);border-radius:.78rem;background:var(--field-background)}
.letter-meanings-editor>header{display:flex;align-items:flex-start;justify-content:space-between;gap:.8rem}
.letter-meanings-editor h3{margin:0;color:var(--ink);font-size:.76rem}.letter-meanings-editor header p{margin:.25rem 0 0;color:var(--muted);font-size:.56rem}
.letter-meanings-editor header a{color:#73a8ff;font-size:.56rem;text-decoration:underline;text-underline-offset:3px}
.letter-meanings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
.letter-meaning-card{display:grid;grid-template-columns:2rem minmax(0,1fr);align-items:start;gap:.5rem;padding:.55rem;border:1px solid var(--line);border-radius:.65rem;background:var(--field-background)}
.letter-meaning-card>span{display:grid;width:1.8rem;height:1.8rem;place-items:center;border:1px solid rgba(0,102,255,.3);border-radius:.5rem;color:#73a8ff;font:600 .82rem var(--font-display,serif)}
.letter-meaning-card .field-label{min-width:0}
.letter-meaning-card textarea{min-height:2.4rem;resize:vertical}
.letter-meaning-card .quiet-button{grid-column:2;justify-self:start;min-height:2rem;padding:.35rem .55rem;font-size:.52rem}
.letters-live-preview{grid-column:1/-1;display:grid;gap:.65rem;padding:.9rem;border:1px solid rgba(0,102,255,.2);border-radius:.75rem;background:var(--gift-background,#040b18)}
.letters-live-preview>p{margin:0;color:#0066ff;font-size:.5rem;font-weight:700;letter-spacing:.14em}
.travel-editor{display:grid;gap:.75rem;margin-top:1.1rem;padding:1rem;border:1px solid rgba(0,102,255,.18);border-radius:.78rem;background:var(--field-background)}
.travel-editor>header{display:flex;align-items:flex-start;justify-content:space-between;gap:.7rem}
.travel-editor>header h3{margin:0;color:var(--ink);font-size:.76rem}.travel-editor>header p{margin:.25rem 0 0;color:var(--muted);font-size:.56rem}
.travel-editor>header>span{flex:none;color:#73a8ff;font-size:.58rem}
.travel-editor__stop{display:grid;gap:.7rem;padding:.75rem;border:1px solid rgba(115,168,255,.12);border-radius:.68rem;background:var(--field-background)}
.travel-editor__stop>header{display:flex;align-items:center;justify-content:space-between;gap:.6rem;color:#73a8ff;font-size:.62rem}
.travel-editor__stop>header>div{display:flex;gap:.25rem}
.travel-editor .icon-button{display:grid;width:2rem;height:2rem;place-items:center;border:1px solid rgba(115,168,255,.15);border-radius:.5rem;background:transparent;color:#d8d1c5;cursor:pointer}
.travel-editor .icon-button:disabled{opacity:.35;cursor:not-allowed}
.travel-editor .icon-button :deep(svg){width:.85rem}
.travel-editor__remove{color:#e99da5!important}
.travel-editor__add{justify-self:start;min-height:2.4rem}
.travel-editor__preview{display:grid;gap:.65rem;padding:.9rem;border:1px solid rgba(0,102,255,.2);border-radius:.75rem;background:var(--gift-background,#040b18)}
.travel-editor__preview>p{margin:0;color:#0066ff;font-size:.5rem;font-weight:700;letter-spacing:.14em}
.travel-image-linker{display:grid;gap:.8rem;margin-top:1rem;padding:clamp(1rem,2.5vw,1.5rem)}
.travel-image-linker>.panel-title{margin:0}
.travel-image-linker>.quiet-button{justify-self:start}
@media(max-width:600px){.letter-meanings-grid{grid-template-columns:1fr}.letter-meanings-editor>header{flex-direction:column}}
@media(max-width:600px){.travel-editor>header{flex-direction:column}.travel-editor__preview{padding:.65rem}}
</style>

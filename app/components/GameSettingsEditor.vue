<script setup lang="ts">
import { GIFT_GAME_CATALOG, type GiftGameCategory } from '../data/gift-game-catalog'
import {
  GIFT_GAME_ACTIVITY_SETTING_DEFINITIONS,
  type GiftGameActivitySettings,
  type GiftGameId,
  type GiftGameSettings
} from '#shared/game-experience'

const props = withDefaults(defineProps<{
  modelValue: GiftGameSettings
  themeColors?: { primaryColor: string, secondaryColor: string, backgroundColor: string }
}>(), {
  themeColors: () => ({ primaryColor: '#e6c98d', secondaryColor: '#e8a8b4', backgroundColor: '#171923' })
})
const emit = defineEmits<{ 'update:modelValue': [value: GiftGameSettings] }>()
const search = ref('')
const activeCategory = ref<'all' | GiftGameCategory>('all')
const previewGameId = ref<GiftGameId | null>(null)

const categories: Array<{ value: 'all' | GiftGameCategory, label: string }> = [
  { value: 'all', label: 'Toutes' },
  { value: 'coeur', label: 'Jeux de cœur' },
  { value: 'fete', label: 'Fête' },
  { value: 'geek', label: 'Geek' },
  { value: 'cyber', label: 'Cybersécurité' },
  { value: 'analyste', label: 'Analyste' }
]

const filteredGames = computed(() => {
  const query = search.value.trim().toLocaleLowerCase('fr')
  return GIFT_GAME_CATALOG.filter((game) => {
    const matchesCategory = activeCategory.value === 'all' || game.category === activeCategory.value
    const matchesSearch = !query || `${game.title} ${game.description} ${game.categoryLabel}`.toLocaleLowerCase('fr').includes(query)
    return matchesCategory && matchesSearch
  })
})
const enabledGames = computed(() => GIFT_GAME_CATALOG.filter(game => props.modelValue.enabledGames.includes(game.id)))
const previewSetting = computed(() => {
  const id = previewGameId.value
  if (!id || !(id in GIFT_GAME_ACTIVITY_SETTING_DEFINITIONS)) return null
  return GIFT_GAME_ACTIVITY_SETTING_DEFINITIONS[id as keyof GiftGameActivitySettings]
})
const previewSettingValue = computed(() => {
  const id = previewGameId.value
  if (!id || !(id in GIFT_GAME_ACTIVITY_SETTING_DEFINITIONS)) return ''
  return props.modelValue.activitySettings[id as keyof GiftGameActivitySettings]
})
const previewTheme = computed(() => ({
  '--gift-primary': props.themeColors.primaryColor,
  '--gift-secondary': props.themeColors.secondaryColor,
  '--gift-background': props.themeColors.backgroundColor,
  '--primary-color': props.themeColors.primaryColor,
  '--accent-color': props.themeColors.secondaryColor,
  '--primary-color-rgb': colorRgbChannels(props.themeColors.primaryColor),
  '--accent-color-rgb': colorRgbChannels(props.themeColors.secondaryColor),
  '--theme-panel': `color-mix(in srgb, ${props.themeColors.backgroundColor} 88%, ${props.themeColors.primaryColor})`,
  '--theme-panel-solid': `color-mix(in srgb, ${props.themeColors.backgroundColor} 93%, ${props.themeColors.primaryColor})`,
  '--theme-soft-primary': `color-mix(in srgb, ${props.themeColors.backgroundColor} 82%, ${props.themeColors.primaryColor})`,
  '--theme-heading': '#fff8f1',
  '--theme-muted-text': 'color-mix(in srgb, #ffffff 72%, var(--gift-background))',
  '--theme-accent-text': 'var(--gift-secondary)',
  '--border-color': 'color-mix(in srgb, var(--gift-primary) 28%, transparent)',
  '--bg-color': 'var(--gift-background)',
  '--bg-color-soft': 'var(--theme-panel)',
  '--game-primary': 'var(--gift-primary)',
  '--game-accent': 'var(--gift-secondary)',
  '--game-line': 'var(--border-color)',
  '--game-ink': 'var(--theme-heading)'
}))

watch(enabledGames, (games) => {
  if (!games.some(game => game.id === previewGameId.value)) previewGameId.value = games[0]?.id ?? null
}, { immediate: true })

function toggleGame(id: GiftGameId) {
  const enabledGames = props.modelValue.enabledGames.includes(id)
    ? props.modelValue.enabledGames.filter(game => game !== id)
    : [...props.modelValue.enabledGames, id]
  emit('update:modelValue', { ...props.modelValue, enabledGames })
}

function setActivitySetting(id: keyof GiftGameActivitySettings, event: Event) {
  const target = event.target
  if (!(target instanceof HTMLSelectElement)) return
  const value = target.value
  const activitySettings = { ...props.modelValue.activitySettings }
  const legacySettings: Partial<Pick<GiftGameSettings, 'memoryPairs' | 'puzzleSide' | 'wordSearchSize' | 'wordSearchDifficulty'>> = {}

  switch (id) {
    case 'allume-gateau': activitySettings[id] = value as GiftGameActivitySettings[typeof id]; break
    case 'bougies-binaires': activitySettings[id] = value as GiftGameActivitySettings[typeof id]; break
    case 'casse-coffre': activitySettings[id] = value as GiftGameActivitySettings[typeof id]; break
    case 'memory-cadeaux':
      activitySettings[id] = value as GiftGameActivitySettings[typeof id]
      legacySettings.memoryPairs = Number(value) as GiftGameSettings['memoryPairs']
      break
    case 'mots-meles':
      activitySettings[id] = value as GiftGameActivitySettings[typeof id]
      legacySettings.wordSearchSize = value.startsWith('12') ? 12 : 10
      legacySettings.wordSearchDifficulty = value.endsWith('-easy') ? 'easy' : 'all-directions'
      break
    case 'plus-ou-moins': activitySettings[id] = value as GiftGameActivitySettings[typeof id]; break
    case 'pop-ballons': activitySettings[id] = value as GiftGameActivitySettings[typeof id]; break
    case 'sudoku-couleurs': activitySettings[id] = value as GiftGameActivitySettings[typeof id]; break
    case 'taquin-illustre':
      activitySettings[id] = value as GiftGameActivitySettings[typeof id]
      legacySettings.puzzleSide = Number(value) as GiftGameSettings['puzzleSide']
      break
    case 'tri-couleurs': activitySettings[id] = value as GiftGameActivitySettings[typeof id]; break
  }

  emit('update:modelValue', { ...props.modelValue, activitySettings, ...legacySettings })
}

function colorRgbChannels(color: string) {
  const match = /^#([\da-f]{6})$/i.exec(color)
  if (!match) throw new Error(`Couleur de thème invalide : ${color}`)
  const value = match[1]!
  return [0, 2, 4].map(index => Number.parseInt(value.slice(index, index + 2), 16)).join(', ')
}
</script>

<template>
  <section class="game-settings" aria-labelledby="game-settings-title">
    <header class="game-settings__heading">
      <div>
        <p class="game-settings__eyebrow">PERSONNALISATION</p>
        <h3 id="game-settings-title">Activités du chapitre</h3>
      </div>
      <span>{{ modelValue.enabledGames.length }} sélectionnée{{ modelValue.enabledGames.length === 1 ? '' : 's' }}</span>
    </header>

    <label class="game-settings__search">Rechercher une activité
      <input v-model="search" class="field-control" type="search" placeholder="Ex. memory, puzzle…">
    </label>
    <div class="game-settings__categories" role="group" aria-label="Filtrer les activités">
      <button v-for="category in categories" :key="category.value" type="button" :aria-pressed="activeCategory === category.value" @click="activeCategory = category.value">{{ category.label }}</button>
    </div>
    <div class="game-settings__choices">
      <button
        v-for="game in filteredGames"
        :key="game.id"
        type="button"
        class="game-settings__choice"
        :class="{ 'game-settings__choice--selected': modelValue.enabledGames.includes(game.id) }"
        :aria-pressed="modelValue.enabledGames.includes(game.id)"
        @click="toggleGame(game.id)"
      >
        <UIcon :name="game.icon" aria-hidden="true" />
        <span><strong>{{ game.title }}</strong><small>{{ game.description }}</small></span>
        <UIcon :name="modelValue.enabledGames.includes(game.id) ? 'i-lucide-circle-check' : 'i-lucide-circle'" aria-hidden="true" />
      </button>
    </div>
    <p v-if="!filteredGames.length" class="game-settings__empty">Aucune activité ne correspond à cette recherche.</p>

    <section v-if="enabledGames.length" class="game-settings__preview" aria-label="Aperçu interactif des activités">
      <header><strong>Aperçu interactif</strong><label>Activité
        <select class="field-control" :value="previewGameId ?? ''" @change="previewGameId = ($event.target as HTMLSelectElement).value as GiftGameId">
          <option v-for="game in enabledGames" :key="game.id" :value="game.id">{{ game.title }}</option>
        </select>
      </label></header>
      <label v-if="previewGameId && previewSetting" class="field-label game-settings__activity-setting">
        {{ previewSetting.label }} · {{ GIFT_GAME_CATALOG.find(game => game.id === previewGameId)?.title }}
        <select class="field-control" :value="previewSettingValue" @change="setActivitySetting(previewGameId as keyof GiftGameActivitySettings, $event)">
          <option v-for="option in previewSetting.options" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>
      <p v-else-if="previewGameId" class="game-settings__hint">Ce composant source ne propose pas de réglage spécifique.</p>
      <div class="game-settings__preview-stage" :style="previewTheme">
        <GiftGamesExperience
          v-if="previewGameId"
          :key="`${previewGameId}-${JSON.stringify(modelValue.activitySettings[previewGameId as keyof GiftGameActivitySettings])}`"
          :enabled-game-ids="modelValue.enabledGames"
          :game-settings="modelValue"
          :initial-game-id="previewGameId"
          embedded
          @select-game="previewGameId = $event"
        />
      </div>
    </section>
    <p v-else class="game-settings__empty">Activez au moins une activité pour conserver le chapitre Jeux.</p>
  </section>
</template>

<style scoped>
.game-settings{display:grid;gap:.8rem;margin-top:1rem;padding:1rem;border:1px solid rgba(215,183,120,.18);border-radius:.9rem;background:linear-gradient(145deg,rgba(215,183,120,.055),rgba(7,9,15,.2))}
.game-settings__heading{display:flex;align-items:center;justify-content:space-between;gap:.7rem}
.game-settings__eyebrow{margin:0 0 .2rem;color:var(--gold);font-size:.52rem;font-weight:750;letter-spacing:.14em}
.game-settings__heading h3{margin:0;color:var(--ink);font-size:.82rem}
.game-settings__heading>span{color:var(--muted);font-size:.57rem}
.game-settings__choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;max-height:27rem;overflow:auto}
.game-settings__search{display:grid;gap:.35rem;color:#d4d0c8;font-size:.6rem}
.game-settings__search .field-control{min-height:2.4rem;font-size:.62rem}
.game-settings__categories{display:flex;flex-wrap:wrap;gap:.35rem}
.game-settings__categories button{min-height:2rem;padding:.35rem .6rem;border:1px solid var(--line);border-radius:99px;background:transparent;color:var(--muted);font:inherit;font-size:.55rem;cursor:pointer}
.game-settings__categories button[aria-pressed=true]{border-color:rgba(215,183,120,.45);background:rgba(215,183,120,.1);color:#f0e8d9}
.game-settings__choice{display:flex;min-width:0;min-height:4rem;align-items:center;gap:.55rem;padding:.6rem;border:1px solid var(--line);border-radius:.7rem;background:rgba(7,9,15,.24);text-align:left;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.game-settings__choice:hover{transform:translateY(-1px);border-color:rgba(215,183,120,.42)}
.game-settings__choice--selected{border-color:rgba(215,183,120,.56);background:rgba(215,183,120,.08)}
.game-settings__choice>:deep(svg:first-child){width:1rem;flex:none;color:var(--gold)}
.game-settings__choice>:deep(svg:last-child){width:.85rem;flex:none;margin-left:auto;color:var(--gold-bright)}
.game-settings__choice>span{display:grid;min-width:0;gap:.16rem}
.game-settings__choice strong{font-size:.63rem}
.game-settings__choice small{color:var(--muted);font-size:.52rem;line-height:1.35}
.game-settings__parameters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}
.game-settings__parameters .field-label{font-size:.62rem}
.game-settings__parameters .field-control{min-height:2.55rem;font-size:.62rem}
.game-settings__activity-setting{display:grid;gap:.35rem;font-size:.62rem}
.game-settings__activity-setting .field-control{min-height:2.55rem;font-size:.62rem}
.game-settings__hint{margin:0;color:var(--muted);font-size:.58rem;line-height:1.45}
.game-settings__empty{margin:0;color:#e0b2a1;font-size:.6rem;line-height:1.5}
.game-settings__preview{display:grid;gap:.6rem;padding:.75rem;border:1px solid rgba(215,183,120,.2);border-radius:.75rem;background:rgba(7,9,15,.3)}
.game-settings__preview>header{display:flex;align-items:center;justify-content:space-between;gap:.7rem;color:#e6c98d;font-size:.58rem}
.game-settings__preview>header label{display:flex;align-items:center;gap:.4rem;color:#d4d0c8;font-size:.55rem}
.game-settings__preview>header .field-control{min-width:8rem;min-height:2rem;padding:.35rem;font-size:.56rem}
.game-settings__preview-stage{max-height:34rem;overflow:auto;padding:.6rem;border:1px solid var(--line);border-radius:.65rem;background:rgba(7,9,15,.25)}
.game-settings__preview-stage :deep(.gift-games){max-width:none}
@media(max-width:600px){.game-settings{padding:.75rem}.game-settings__choices,.game-settings__parameters{grid-template-columns:1fr}}
@media(max-width:440px){.game-settings__preview>header{align-items:stretch;flex-direction:column}.game-settings__preview>header label{align-items:stretch;flex-direction:column}}
@media(prefers-reduced-motion:reduce){.game-settings__choice{transition:none}}
</style>

<script setup lang="ts">
import { midnightIn, newYearGreetings, type NewYearSettings } from '~~/shared/new-year'
import {
  getNewYearExtraActivities,
  getNewYearExtrasCopy,
  type NewYearExtraActivity,
  type NewYearExtraCategory,
  type NewYearExtraId
} from '~~/shared/new-year-extras'
import { getTimeZoneGroups } from '#shared/time-zones'

const props = defineProps<{
  cfg: NewYearSettings
  photos: string[]
  name: string
  year: number
  code: string
  language: string
  timezone: string
  show: boolean
  color: string
  themeStyles: Record<string, string>
  presentation?: 'dialog' | 'page'
}>()

const presentation = computed(() => props.presentation ?? 'dialog')
const emit = defineEmits<{
  burst: [x: number, y: number]
  chime: [freq: number]
  pick: []
  action: [id: NewYearExtraId]
}>()

const copy = computed(() => getNewYearExtrasCopy(props.language))
const activities = computed(() => getNewYearExtraActivities(props.cfg, props.photos.length, props.language))
const tab = ref<NewYearExtraId | ''>('')
const lines = (text: string) => text.split('\n').map(line => line.trim()).filter(Boolean)
const externalActivities = new Set<NewYearExtraId>([
  'globe', 'garland', 'village', 'tree', 'game', 'frost', 'fireworks', 'capsule', 'card', 'share'
])

const categories = computed(() => {
  const text = copy.value
  const groups: { id: NewYearExtraCategory, label: string, description: string }[] = [
    { id: 'memories', label: text.memories, description: text.memoriesDescription },
    { id: 'games', label: text.games, description: text.gamesDescription },
    { id: 'creations', label: text.creations, description: text.creationsDescription }
  ]
  return groups
    .map(group => ({ ...group, activities: activities.value.filter(activity => activity.category === group.id) }))
    .filter(group => group.activities.length)
})
const timeZoneSearch = ref('')
const hourFormatter = computed(() => new Intl.NumberFormat(props.language, {
  style: 'unit',
  unit: 'hour',
  unitDisplay: 'narrow'
}))
const zoneTargets = computed(() => getTimeZoneGroups(props.language).map(group => ({
  region: group.label,
  zones: group.options.map(zone => ({
    zone: zone.value,
    target: midnightIn(props.cfg.date, zone.value)
  }))
})))

const search = ref('')
const activeCategory = ref<NewYearExtraCategory | 'all'>('all')
const filteredActivities = computed(() => {
  const query = search.value.trim().toLowerCase()
  return activities.value.filter((activity) => {
    const matchesCategory = activeCategory.value === 'all' || activity.category === activeCategory.value
    const category = categories.value.find(item => item.id === activity.category)
    const searchable = `${activity.label} ${category?.label ?? ''}`.toLowerCase()
    return matchesCategory && (!query || searchable.includes(query))
  })
})
const pageFilterGroups = computed(() => [{
  id: 'category',
  label: copy.value.catalog.filtersLabel,
  active: activeCategory.value,
  filters: [
    { id: 'all', label: copy.value.catalog.all, icon: 'i-lucide-orbit', count: activities.value.length },
    ...categories.value.map(category => ({
      id: category.id,
      label: category.label,
      icon: category.id === 'memories' ? 'i-lucide-book-heart' : category.id === 'games' ? 'i-lucide-gamepad-2' : 'i-lucide-sparkles',
      count: category.activities.length
    }))
  ]
}])
const selectedActivity = computed(() => activities.value.find(activity => activity.id === tab.value))
const selectedDescription = computed(() => {
  const activity = selectedActivity.value
  return activity
    ? categories.value.find(category => category.id === activity.category)?.description ?? copy.value.intro
    : copy.value.intro
})
const fortune = ref('')
const turn = ref(0)
const picked = ref('')
const wish = ref('')
const flying = ref('')
const opened = ref<number[]>([])
const clink = ref(0)
const entries = ref<{ id: string, author: string, message: string }[]>([])
const note = reactive({ author: '', message: '' })
const status = ref('')
const isLoading = ref(false)
const now = ref(Date.now())
const midnightPassed = computed(() => now.value >= midnightIn(props.cfg.date, props.timezone))
const fireworksActivity = computed(() => activities.value.find(activity => activity.id === 'fireworks'))
const zoneRows = computed(() => {
  const query = timeZoneSearch.value.trim().toLowerCase()
  return zoneTargets.value.flatMap(group => group.zones.map(({ zone, target }) => {
    const hours = Math.ceil((target - now.value) / 36e5)
    const name = zone.split('/').at(-1)?.replaceAll('_', ' ') ?? zone
    return {
      zone,
      region: group.region,
      name,
      remaining: hours > 0 ? hourFormatter.value.format(hours) : greeting.value
    }
  })).filter(row => !query || `${row.name} ${row.zone} ${row.region}`.toLowerCase().includes(query))
})
const language = computed(() => props.language.split('-')[0]!)
const greeting = computed(() => newYearGreetings[language.value] ?? newYearGreetings.en!)
const guestbookUrl = `/api/public/sites/${encodeURIComponent(props.code)}/guestbook`

let clock: ReturnType<typeof setInterval> | undefined
let spinTimeout: ReturnType<typeof setTimeout> | undefined
let toastTimeout: ReturnType<typeof setTimeout> | undefined
let lanternTimeout: ReturnType<typeof setTimeout> | undefined
let previousFocus: HTMLElement | null = null

function random(list: string[]) {
  return list[Math.floor(Math.random() * list.length)] ?? ''
}

function close() {
  tab.value = ''
  if (spinTimeout) clearTimeout(spinTimeout)
  if (toastTimeout) clearTimeout(toastTimeout)
  if (lanternTimeout) clearTimeout(lanternTimeout)
  if (presentation.value === 'dialog') emit('pick')
}

function selectPageFilter(groupId: string, filterId: string) {
  if (groupId !== 'category') return
  if (filterId === 'all') activeCategory.value = 'all'
  else {
    const category = categories.value.find(item => item.id === filterId)
    if (category) activeCategory.value = category.id
  }
}

function clearPageFilters() {
  search.value = ''
  activeCategory.value = 'all'
}

function onDialogKeydown(event: KeyboardEvent) {
  if (presentation.value !== 'dialog') return
  if (event.key === 'Escape') {
    event.preventDefault()
    if (tab.value) tab.value = ''
    else close()
    return
  }
  if (event.key !== 'Tab') return

  const dialog = event.currentTarget as HTMLElement
  const focusable = [...dialog.querySelectorAll<HTMLElement>(
    'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [href], select:not(:disabled), [tabindex]:not([tabindex="-1"])'
  )].filter(element => element.offsetParent !== null)
  const first = focusable[0]
  const last = focusable.at(-1)
  if (!first || !last) return
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function choose(activity: NewYearExtraActivity) {
  status.value = ''
  if (externalActivities.has(activity.id)) {
    emit('action', activity.id)
    close()
    return
  }

  tab.value = activity.id
  if (activity.id === 'guestbook') void loadGuestbook()
}

function replayFireworks() {
  if (fireworksActivity.value) choose(fireworksActivity.value)
}

async function loadGuestbook() {
  isLoading.value = true
  status.value = ''
  try {
    entries.value = await $fetch(guestbookUrl)
  } catch (error) {
    console.error('Impossible de charger le livre d’or public.', error)
    status.value = copy.value.loadError
  } finally {
    isLoading.value = false
  }
}

async function sign() {
  status.value = ''
  try {
    await $fetch(guestbookUrl, { method: 'POST', body: note })
    note.message = ''
    status.value = copy.value.moderation
  } catch (error) {
    console.error('Impossible d’envoyer le message au livre d’or.', error)
    status.value = copy.value.sendError
  }
}

function spin() {
  const options = lines(props.cfg.wheel)
  if (!options.length) {
    picked.value = copy.value.empty
    return
  }
  if (spinTimeout) clearTimeout(spinTimeout)
  turn.value += 1440 + Math.floor(Math.random() * 360)
  picked.value = ''
  spinTimeout = setTimeout(() => {
    picked.value = random(options)
    emit('chime', 990)
  }, 2000)
}

function release() {
  flying.value = ''
  nextTick(() => {
    flying.value = wish.value || '✨'
    wish.value = ''
    if (lanternTimeout) clearTimeout(lanternTimeout)
    lanternTimeout = setTimeout(() => { flying.value = '' }, 6000)
  })
}

function toast() {
  clink.value++
  emit('chime', 1568)
  if (toastTimeout) clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => emit('chime', 2093), 120)
}

function openGift(index: number) {
  if (opened.value.includes(index)) return
  opened.value.push(index)
  emit('chime', 500 + index * 60)
}

function drawFirework(event: MouseEvent) {
  emit('burst', event.clientX, event.clientY)
}

function drawWithKeyboard(event: MouseEvent) {
  if (event.detail === 0) emit('burst', window.innerWidth / 2, window.innerHeight * 0.35)
}

function createPhoto(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const imageUrl = URL.createObjectURL(file)
  const image = new Image()
  image.onerror = () => {
    URL.revokeObjectURL(imageUrl)
    status.value = copy.value.photoError
  }
  image.onload = () => {
    try {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      if (!context) {
        status.value = copy.value.photoError
        return
      }
      const side = Math.min(image.width, image.height)
      canvas.width = canvas.height = 1080
      context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 1080, 1080)
      context.strokeStyle = props.color
      context.lineWidth = 40
      context.strokeRect(20, 20, 1040, 1040)
      context.fillStyle = '#101b2dcc'
      context.fillRect(40, 880, 1000, 160)
      context.fillStyle = '#fff'
      context.textAlign = 'center'
      context.font = 'bold 72px sans-serif'
      context.fillText(`${props.name} · ${props.year}`, 540, 980, 960)
      Object.assign(document.createElement('a'), {
        href: canvas.toDataURL('image/jpeg', 0.9),
        download: `${props.year}.jpg`
      }).click()
    } catch (error) {
      console.error('Impossible de créer la photo souvenir.', error)
      status.value = copy.value.photoError
    } finally {
      URL.revokeObjectURL(imageUrl)
      input.value = ''
    }
  }
  image.src = imageUrl
}

watch(() => props.show, async (isVisible) => {
  if (!isVisible) {
    tab.value = ''
    if (previousFocus?.isConnected) previousFocus.focus()
    previousFocus = null
    return
  }
  if (presentation.value !== 'dialog') return
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  await nextTick()
  document.getElementById('new-year-activities-close')?.focus()
})

watch(() => props.language, () => {
  if (tab.value === 'guestbook' && props.show) void loadGuestbook()
})

watch(tab, async (selected) => {
  if (selected !== 'wheel' && spinTimeout) clearTimeout(spinTimeout)
  if (!props.show) return
  await nextTick()
  if (selected) document.querySelector<HTMLElement>('.ny-activities__back')?.focus()
  else document.querySelector<HTMLElement>('.ny-activity')?.focus()
})

onMounted(() => {
  clock = setInterval(() => { now.value = Date.now() }, 1000)
})

onBeforeUnmount(() => {
  if (clock) clearInterval(clock)
  if (spinTimeout) clearTimeout(spinTimeout)
  if (toastTimeout) clearTimeout(toastTimeout)
  if (lanternTimeout) clearTimeout(lanternTimeout)
})
</script>

<template>
  <Teleport to="body" :disabled="presentation === 'page'">
    <section
      v-if="show"
      id="new-year-activities"
      :class="['ny-activities-backdrop', { 'ny-activities-backdrop--page': presentation === 'page' }]"
      :style="{ ...themeStyles, '--ny-accent': color }"
      :role="presentation === 'dialog' ? 'dialog' : undefined"
      :aria-modal="presentation === 'dialog' ? 'true' : undefined"
      :aria-labelledby="presentation === 'dialog' ? 'new-year-activities-title' : undefined"
      :aria-describedby="presentation === 'dialog' ? 'new-year-activities-intro' : undefined"
      dir="auto"
      @keydown="presentation === 'dialog' ? onDialogKeydown($event) : undefined"
      @click.self="presentation === 'dialog' && close()"
    >
      <div :class="['ny-activities', { 'ny-activities--page': presentation === 'page' }]">
      <header v-if="presentation === 'dialog' || selectedActivity" class="ny-activities__header">
        <div>
          <p class="ny-activities__eyebrow">{{ greeting }} · {{ year }}</p>
          <h2 id="new-year-activities-title">
            {{ selectedActivity?.label ?? copy.title }}
          </h2>
          <p id="new-year-activities-intro">
            {{ selectedDescription }}
          </p>
        </div>
        <div class="ny-activities__header-actions">
          <button
            v-if="selectedActivity"
            type="button"
            class="ny-activities__back"
            @click="tab = ''"
          >
            <UIcon name="i-lucide-arrow-left" aria-hidden="true" />
            {{ copy.back }}
          </button>
          <button
            v-if="presentation === 'dialog'"
            id="new-year-activities-close"
            type="button"
            class="ny-activities__close"
            :aria-label="copy.close"
            @click="close"
          >
            <UIcon name="i-lucide-x" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div v-if="!selectedActivity" class="ny-activities__catalog">
        <GiftExperienceCatalog
          v-if="presentation === 'page'"
          v-model:search-value="search"
          :eyebrow="`${greeting} · ${year}`"
          :title="copy.title"
          :description="copy.intro"
          :search-label="copy.catalog.searchLabel"
          :search-placeholder="copy.catalog.searchPlaceholder"
          :filter-groups="pageFilterGroups"
          :result-count="filteredActivities.length"
          :result-text="copy.catalog.resultCount(filteredActivities.length)"
          :empty-text="activities.length ? copy.catalog.noResults : copy.empty"
          :clear-filters-text="copy.catalog.clearFilters"
          @filter="selectPageFilter"
          @clear-filters="clearPageFilters"
        >
          <template #leading>
            <aside class="ny-midnight-notice">
              <UIcon name="i-lucide-party-popper" aria-hidden="true" />
              <p>{{ copy.catalog.midnightNotice(cfg.fireworks, midnightPassed) }}</p>
              <button
                v-if="fireworksActivity"
                type="button"
                @click="replayFireworks"
              >
                <UIcon name="i-lucide-play" aria-hidden="true" />
                {{ midnightPassed ? copy.catalog.replayFireworks : copy.catalog.previewFireworks }}
              </button>
            </aside>
          </template>
          <TransitionGroup
            name="ny-page-card"
            tag="section"
            appear
            :aria-label="copy.title"
            class="ny-activities__grid"
          >
            <button
              v-for="(activity, index) in filteredActivities"
              :key="activity.id"
              type="button"
              class="ny-activity"
              :style="{ '--ny-card-delay': `${Math.min(index * 38, 304)}ms` }"
              @click="choose(activity)"
            >
              <span class="ny-activity__icon" aria-hidden="true">
                <UIcon :name="activity.icon" />
              </span>
              <span class="ny-activity__copy">
                <strong>{{ activity.label }}</strong>
                <span>{{ copy.play }}</span>
              </span>
              <UIcon class="ny-activity__arrow" name="i-lucide-arrow-up-right" aria-hidden="true" />
            </button>
          </TransitionGroup>
        </GiftExperienceCatalog>
        <template v-else>
          <section
            v-for="category in categories"
            :key="category.id"
            class="ny-activities__category"
            :aria-label="category.label"
          >
            <header>
              <h3>{{ category.label }}</h3>
              <p>{{ category.description }}</p>
            </header>
            <div class="ny-activities__grid">
              <button
                v-for="activity in category.activities"
                :key="activity.id"
                type="button"
                class="ny-activity"
                @click="choose(activity)"
              >
                <span class="ny-activity__icon" aria-hidden="true">
                  <UIcon :name="activity.icon" />
                </span>
                <span class="ny-activity__copy">
                  <strong>{{ activity.label }}</strong>
                  <span>{{ copy.play }}</span>
                </span>
                <UIcon class="ny-activity__arrow" name="i-lucide-arrow-up-right" aria-hidden="true" />
              </button>
            </div>
          </section>
        </template>
      </div>

      <section v-else class="ny-activity-detail" :aria-label="selectedActivity?.label ?? copy.title">
        <ol v-if="tab === 'retro'">
          <li v-for="(line, index) in lines(cfg.retro)" :key="index">
            <img v-if="photos[index]" :src="photos[index]" :alt="`${name} · ${index + 1}`">
            <span>{{ line }}</span>
          </li>
        </ol>

        <template v-else-if="tab === 'guestbook'">
          <p v-if="isLoading" role="status" aria-live="polite">{{ copy.loading }}</p>
          <p v-else-if="!entries.length && !status" class="ny-activity-detail__empty">{{ copy.empty }}</p>
          <blockquote v-for="entry in entries" :key="entry.id">
            <p>{{ entry.message }}</p>
            <cite>{{ entry.author }}</cite>
          </blockquote>
          <form class="ny-guestbook-form" @submit.prevent="sign">
            <label>
              {{ copy.author }}
              <input v-model="note.author" maxlength="60" autocomplete="name" required>
            </label>
            <label>
              {{ copy.message }}
              <textarea v-model="note.message" maxlength="400" rows="3" required />
            </label>
            <button type="submit" class="ny-activity-action" :disabled="!note.author.trim() || !note.message.trim()">
              <UIcon name="i-lucide-send" aria-hidden="true" />
              {{ copy.submit }}
            </button>
          </form>
          <p v-if="status" role="status" aria-live="polite">{{ status }}</p>
        </template>

        <template v-else-if="tab === 'cities'">
          <label class="ny-city-search">
            <UIcon name="i-lucide-search" aria-hidden="true" />
            <span class="sr-only">{{ copy.catalog.timeZoneSearchLabel }}</span>
            <input v-model="timeZoneSearch" type="search" :placeholder="copy.catalog.timeZoneSearchPlaceholder">
          </label>
          <p v-if="!zoneRows.length" class="ny-city-list__empty">{{ copy.catalog.noTimeZones }}</p>
          <ul v-else class="ny-city-list">
            <li v-for="city in zoneRows" :key="city.zone">
              <span class="ny-city-list__location"><strong>{{ city.name }}</strong><small>{{ city.region }} · {{ city.zone }}</small></span>
              <strong>{{ city.remaining }}</strong>
            </li>
          </ul>
        </template>

        <template v-else-if="tab === 'fortune'">
          <button type="button" class="ny-activity-action" @click="fortune = random(lines(cfg.fortunes)); emit('chime', 880)">
            <UIcon name="i-lucide-clover" aria-hidden="true" />
            {{ copy.play }}
          </button>
          <p v-if="fortune" class="ny-activity-result">{{ fortune }}</p>
          <p v-else class="ny-activity-detail__empty">{{ copy.empty }}</p>
        </template>

        <template v-else-if="tab === 'wheel'">
          <button
            type="button"
            class="ny-wheel"
            :style="{ transform: `rotate(${turn}deg)` }"
            :aria-label="copy.activities.wheel"
            @click="spin"
          >
            <UIcon name="i-lucide-dices" aria-hidden="true" />
          </button>
          <button type="button" class="ny-activity-action" @click="spin">
            <UIcon name="i-lucide-rotate-cw" aria-hidden="true" />
            {{ copy.play }}
          </button>
          <p v-if="picked" class="ny-activity-result" role="status" aria-live="polite">{{ picked }}</p>
        </template>

        <template v-else-if="tab === 'lantern'">
          <label class="ny-lantern-input">
            {{ copy.wish }}
            <input v-model="wish" maxlength="80" @keydown.enter.prevent="release">
          </label>
          <button type="button" class="ny-activity-action" @click="release">
            <UIcon name="i-lucide-lamp" aria-hidden="true" />
            {{ copy.release }}
          </button>
          <p v-if="flying" class="ny-lantern" role="status">{{ flying }}</p>
        </template>

        <template v-else-if="tab === 'painter'">
          <button type="button" class="ny-sky" @pointerdown="drawFirework" @click="drawWithKeyboard">
            <UIcon name="i-lucide-sparkles" aria-hidden="true" />
            {{ copy.draw }}
          </button>
        </template>

        <div v-else-if="tab === 'music'" class="ny-note-grid" :aria-label="copy.activities.music">
          <button
            v-for="(frequency, index) in [523, 587, 659, 698, 784, 880, 988, 1047]"
            :key="frequency"
            type="button"
            :aria-label="`${copy.note} ${index + 1}`"
            @click="emit('chime', frequency)"
          >
            <UIcon name="i-lucide-bell" aria-hidden="true" />
            <span>{{ copy.note }} {{ index + 1 }}</span>
          </button>
        </div>

        <template v-else-if="tab === 'booth'">
          <label class="ny-photo-input">
            <UIcon name="i-lucide-image-plus" aria-hidden="true" />
            {{ copy.photo }}
            <input type="file" accept="image/*" capture="user" @change="createPhoto">
          </label>
          <p v-if="status" role="status">{{ status }}</p>
        </template>

        <div v-else-if="tab === 'boxes'" class="ny-gift-grid">
          <button
            v-for="index in 9"
            :key="index"
            type="button"
            class="ny-gift-box"
            :disabled="opened.includes(index)"
            :aria-label="`${copy.gift} ${index}`"
            :aria-pressed="opened.includes(index)"
            @click="openGift(index)"
          >
            <img v-if="opened.includes(index) && photos[index - 1]" :src="photos[index - 1]" :alt="`${name} · ${index}`">
            <span v-else-if="opened.includes(index)">{{ lines(cfg.fortunes)[index % Math.max(1, lines(cfg.fortunes).length)] ?? greeting }}</span>
            <UIcon v-else name="i-lucide-gift" aria-hidden="true" />
          </button>
        </div>

        <template v-else-if="tab === 'toast'">
          <button :key="clink" type="button" class="ny-activity-action" @click="toast">
            <UIcon name="i-lucide-glass-water" aria-hidden="true" />
            {{ copy.activities.toast }}
          </button>
        </template>
      </section>
      </div>
    </section>
  </Teleport>
</template>

<style scoped>
.ny-activities-backdrop{position:fixed;inset:0;z-index:110;display:grid;place-items:center;padding:max(.75rem,env(safe-area-inset-top)) max(.75rem,env(safe-area-inset-right)) max(.75rem,env(safe-area-inset-bottom)) max(.75rem,env(safe-area-inset-left));background:rgba(7,12,23,.68);backdrop-filter:blur(12px);color:var(--theme-heading,#f8f7ff)}
.ny-activities-backdrop--page{position:relative;inset:auto;z-index:1;display:block;min-height:0;padding:0;background:transparent;backdrop-filter:none}
.ny-activities{display:grid;width:min(100%,68rem);max-height:min(92dvh,54rem);grid-template-rows:auto minmax(0,1fr);overflow:hidden;border:1px solid color-mix(in srgb,var(--ny-accent) 35%,transparent);border-radius:1.4rem;background:var(--theme-panel-solid,#101827);box-shadow:0 2rem 6rem rgba(0,0,0,.35)}
.ny-activities--page{width:min(100%,78rem);height:auto;max-height:none;grid-template-rows:auto;margin:0 auto;overflow:visible;border:0;border-radius:0;background:transparent;box-shadow:none}
.ny-activities__header{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;padding:clamp(1.1rem,3vw,2rem);border-bottom:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 24%,transparent));background:linear-gradient(120deg,color-mix(in srgb,var(--ny-accent) 10%,transparent),transparent 65%)}
.ny-activities__header h2{margin:.25rem 0;color:var(--theme-heading,#f8f7ff);font-size:clamp(1.35rem,3vw,2rem);font-weight:700;line-height:1.2}
.ny-activities__header p{max-width:48rem;margin:.4rem 0 0;color:var(--theme-muted-text,#bac3d2);font-size:.9rem;line-height:1.6}
.ny-activities__header .ny-activities__eyebrow{color:var(--ny-accent);font-size:.7rem;font-weight:750;letter-spacing:.12em;text-transform:uppercase}
.ny-activities__header-actions{display:flex;flex:none;align-items:center;gap:.5rem}
.ny-activities__close,.ny-activities__back{display:inline-flex;min-height:2.75rem;align-items:center;justify-content:center;gap:.4rem;padding:.55rem .8rem;border:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 32%,transparent));border-radius:.75rem;background:color-mix(in srgb,var(--ny-accent) 8%,var(--theme-panel-solid,#101827));color:var(--theme-heading,#f8f7ff);font:inherit;font-size:.8rem;font-weight:650;cursor:pointer}
.ny-activities__close{width:2.75rem;padding:.55rem}
.ny-activities__close:hover,.ny-activities__back:hover{border-color:var(--ny-accent);background:color-mix(in srgb,var(--ny-accent) 16%,var(--theme-panel-solid,#101827))}
.ny-activities__catalog,.ny-activity-detail{display:grid;align-content:start;gap:1.5rem;overflow:auto;padding:clamp(1rem,3vw,2rem);overscroll-behavior:contain;scrollbar-color:var(--ny-accent) transparent;scrollbar-width:thin}
.ny-activities--page .ny-activities__catalog{gap:0;overflow:visible;padding:0;overscroll-behavior:auto}
.ny-activities--page .ny-activity-detail{overflow:visible;padding:1.25rem 0;overscroll-behavior:auto}
.ny-midnight-notice{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.7rem;margin-bottom:.65rem;padding:.8rem;border:1px solid color-mix(in srgb,var(--ny-accent) 32%,transparent);border-radius:.85rem;background:color-mix(in srgb,var(--ny-accent) 8%,var(--gift-background,#101827))}
.ny-midnight-notice> :deep(svg){width:1.1rem;height:1.1rem;color:var(--ny-accent)}
.ny-midnight-notice p{margin:0;color:var(--theme-heading,#f8f7ff);font-size:.72rem;line-height:1.5}
.ny-midnight-notice button{display:inline-flex;min-height:2.5rem;align-items:center;justify-content:center;gap:.4rem;padding:.45rem .7rem;border:1px solid color-mix(in srgb,var(--ny-accent) 42%,transparent);border-radius:.65rem;background:color-mix(in srgb,var(--ny-accent) 14%,var(--theme-panel-solid,#101827));color:var(--theme-heading,#f8f7ff);font:inherit;font-size:.61rem;font-weight:700;cursor:pointer}
.ny-midnight-notice button :deep(svg){width:.8rem}
.ny-activities__catalog::-webkit-scrollbar,.ny-activity-detail::-webkit-scrollbar{width:10px;height:10px}
.ny-activities__catalog::-webkit-scrollbar-track,.ny-activity-detail::-webkit-scrollbar-track{background:transparent}
.ny-activities__catalog::-webkit-scrollbar-thumb,.ny-activity-detail::-webkit-scrollbar-thumb{border:2px solid transparent;border-radius:999px;background:var(--ny-accent);background-clip:padding-box}
.ny-activities__category{display:grid;gap:.8rem}
.ny-activities__category header h3{margin:0;color:var(--theme-heading,#f8f7ff);font-size:1rem}
.ny-activities__category header p{margin:.25rem 0 0;color:var(--theme-muted-text,#bac3d2);font-size:.78rem;line-height:1.55}
.ny-activities__grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.65rem}
.ny-activity{display:flex;min-width:0;min-height:4.5rem;align-items:center;gap:.75rem;padding:.7rem .8rem;border:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 20%,transparent));border-radius:.9rem;background:color-mix(in srgb,var(--theme-panel-solid,#101827) 91%,var(--ny-accent));color:var(--theme-heading,#f8f7ff);font:inherit;text-align:start;cursor:pointer;transition:transform .18s ease,border-color .18s ease,background .18s ease}
.ny-activity:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--ny-accent) 68%,transparent);background:color-mix(in srgb,var(--theme-panel-solid,#101827) 82%,var(--ny-accent))}
.ny-activity:focus-visible,.ny-activities button:focus-visible,.ny-activities input:focus-visible,.ny-activities textarea:focus-visible{outline:2px solid var(--ny-accent);outline-offset:3px}
.ny-activity__icon{display:grid;width:2.8rem;height:2.8rem;flex:none;place-items:center;border:1px solid color-mix(in srgb,var(--ny-accent) 38%,transparent);border-radius:.8rem;background:color-mix(in srgb,var(--ny-accent) 13%,transparent);color:var(--ny-accent)}
.ny-activity__icon :deep(svg){width:1.2rem;height:1.2rem}
.ny-activity__copy{display:grid;min-width:0;gap:.28rem}
.ny-activity__copy strong{font-size:.82rem;line-height:1.35}
.ny-activity__copy>span{color:var(--theme-muted-text,#bac3d2);font-size:.7rem}
.ny-activity__arrow{width:.95rem;height:.95rem;flex:none;margin-inline-start:auto;color:var(--ny-accent)}
.ny-activity-detail{justify-items:center;text-align:center}
.ny-activity-detail ol,.ny-activity-detail blockquote,.ny-city-list,.ny-guestbook-form{width:min(100%,42rem);margin:0}
.ny-activity-detail ol{display:grid;gap:.6rem;padding-inline-start:1.5rem;text-align:start}
.ny-activity-detail ol li{display:flex;min-height:3rem;align-items:center;gap:.75rem;padding:.65rem;border-inline-start:3px solid var(--ny-accent);border-radius:.5rem;background:color-mix(in srgb,var(--ny-accent) 7%,transparent);color:var(--theme-heading,#f8f7ff)}
.ny-activity-detail ol img,.ny-gift-box img{width:3.5rem;height:3.5rem;object-fit:cover;border-radius:.55rem}
.ny-activity-detail blockquote{padding:1rem;border-inline-start:3px solid var(--ny-accent);border-radius:.7rem;background:color-mix(in srgb,var(--ny-accent) 7%,transparent);text-align:start}
.ny-activity-detail blockquote p{margin:0;line-height:1.6}
.ny-activity-detail blockquote cite{display:block;margin-top:.55rem;color:var(--theme-muted-text,#bac3d2);font-size:.78rem;font-style:normal}
.ny-guestbook-form{display:grid;gap:.85rem;text-align:start}
.ny-guestbook-form label,.ny-lantern-input{display:grid;gap:.4rem;color:var(--theme-heading,#f8f7ff);font-size:.8rem;font-weight:650}
.ny-guestbook-form input,.ny-guestbook-form textarea,.ny-lantern-input input{width:100%;min-height:2.8rem;padding:.65rem .75rem;border:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 26%,transparent));border-radius:.7rem;background:var(--theme-panel-solid,#101827);color:var(--theme-heading,#f8f7ff);font:inherit}
.ny-guestbook-form textarea{resize:vertical}
.ny-activity-action{display:inline-flex;min-height:2.9rem;align-items:center;justify-content:center;gap:.55rem;padding:.7rem 1rem;border:1px solid color-mix(in srgb,var(--ny-accent) 50%,transparent);border-radius:.8rem;background:var(--ny-accent);color:var(--theme-panel-solid,#101827);font:inherit;font-weight:750;cursor:pointer}
.ny-activity-action:disabled{cursor:not-allowed;opacity:.55}
.ny-activity-detail__empty,.ny-activity-detail>[role=status]{max-width:38rem;margin:.3rem auto;color:var(--theme-muted-text,#bac3d2);font-size:.85rem;line-height:1.6}
.ny-city-list{display:grid;max-height:min(58dvh,36rem);gap:.45rem;overflow:auto;padding:0;list-style:none;text-align:start}
.ny-city-search{display:flex;align-items:center;gap:.55rem;padding:.55rem .7rem;border:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 26%,transparent));border-radius:.65rem;background:var(--theme-panel-solid,#101827);color:var(--ny-accent)}
.ny-city-search :deep(svg){width:.9rem;flex:none}
.ny-city-search input{width:100%;min-width:0;min-height:2.2rem;border:0;outline:0;background:transparent;color:var(--theme-heading,#f8f7ff);font:inherit;font-size:.72rem}
.ny-city-search input::placeholder{color:var(--theme-muted-text,#bac3d2)}
.ny-city-list li{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.7rem .85rem;border:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 20%,transparent));border-radius:.65rem}
.ny-city-list__location{display:grid;gap:.2rem;min-width:0}
.ny-city-list__location strong{font-size:.77rem}
.ny-city-list__location small{overflow-wrap:anywhere;color:var(--theme-muted-text,#bac3d2);font-size:.55rem}
.ny-city-list__empty{color:var(--theme-muted-text,#bac3d2);font-size:.74rem}
.ny-city-list strong{color:var(--ny-accent);font-size:.85rem}
.ny-activity-result{max-width:38rem;margin:.4rem auto;padding:1rem 1.2rem;border:1px solid color-mix(in srgb,var(--ny-accent) 30%,transparent);border-radius:.8rem;background:color-mix(in srgb,var(--ny-accent) 9%,transparent);color:var(--theme-heading,#f8f7ff);font-size:1.05rem;font-weight:650}
.ny-wheel{display:grid;width:min(50vw,13rem);aspect-ratio:1;place-items:center;border:6px solid color-mix(in srgb,var(--ny-accent) 55%,transparent);border-radius:50%;background:conic-gradient(color-mix(in srgb,var(--ny-accent) 24%,var(--theme-panel-solid,#101827)) 0 16.6%,var(--theme-panel-solid,#101827) 16.6% 33.2%,color-mix(in srgb,var(--ny-accent) 24%,var(--theme-panel-solid,#101827)) 33.2% 49.8%,var(--theme-panel-solid,#101827) 49.8% 66.4%,color-mix(in srgb,var(--ny-accent) 24%,var(--theme-panel-solid,#101827)) 66.4% 83%,var(--theme-panel-solid,#101827) 83%);color:var(--ny-accent);transition:transform 2s cubic-bezier(.1,.7,.1,1)}
.ny-wheel :deep(svg){width:3.1rem;height:3.1rem}
.ny-lantern{margin:.3rem auto;color:var(--ny-accent);font-size:1.6rem;animation:ny-lantern-rise 5s ease-in forwards}
.ny-sky{display:grid;width:min(100%,38rem);min-height:16rem;place-content:center;justify-items:center;gap:.65rem;border:1px dashed color-mix(in srgb,var(--ny-accent) 64%,transparent);border-radius:1rem;background:radial-gradient(circle,color-mix(in srgb,var(--ny-accent) 14%,transparent),transparent 70%);color:var(--theme-heading,#f8f7ff);font:inherit;font-weight:650;cursor:crosshair;touch-action:manipulation}
.ny-sky :deep(svg){width:2rem;height:2rem;color:var(--ny-accent)}
.ny-note-grid,.ny-gift-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(6rem,1fr));gap:.6rem;width:min(100%,38rem)}
.ny-note-grid button{display:grid;min-height:4rem;place-content:center;justify-items:center;gap:.35rem;border:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 26%,transparent));border-radius:.8rem;background:color-mix(in srgb,var(--ny-accent) 9%,var(--theme-panel-solid,#101827));color:var(--theme-heading,#f8f7ff);font:inherit;cursor:pointer}
.ny-note-grid button :deep(svg){color:var(--ny-accent)}
.ny-note-grid button span{font-size:.75rem}
.ny-photo-input{display:grid;justify-items:center;gap:.7rem;width:min(100%,24rem);padding:1.5rem;border:1px dashed color-mix(in srgb,var(--ny-accent) 52%,transparent);border-radius:1rem;color:var(--theme-heading,#f8f7ff);font-weight:650;cursor:pointer}
.ny-photo-input :deep(svg){width:2rem;height:2rem;color:var(--ny-accent)}
.ny-photo-input input{width:100%;font-size:.8rem}
.ny-gift-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
.ny-gift-box{display:grid;min-height:5.5rem;place-items:center;padding:.45rem;border:1px solid var(--line,color-mix(in srgb,var(--ny-accent) 24%,transparent));border-radius:.75rem;background:color-mix(in srgb,var(--ny-accent) 8%,var(--theme-panel-solid,#101827));color:var(--theme-heading,#f8f7ff);cursor:pointer}
.ny-gift-box :deep(svg){width:1.65rem;height:1.65rem;color:var(--ny-accent)}
.ny-gift-box span{font-size:.72rem}
.ny-gift-box:disabled{cursor:default}
.ny-page-card-enter-active,.ny-page-card-leave-active,.ny-page-card-move{transition:opacity 320ms ease,transform 420ms cubic-bezier(.22,1,.36,1)}
.ny-page-card-enter-active{transition-delay:var(--ny-card-delay,0ms)}
.ny-page-card-enter-from,.ny-page-card-leave-to{transform:translateY(12px) scale(.98);opacity:0}
.ny-page-card-leave-active{position:absolute}
@keyframes ny-lantern-rise{to{transform:translateY(-30vh) scale(.65);opacity:0}}
@media(max-width:600px){.ny-activities-backdrop{padding:0}.ny-activities{width:100%;height:100dvh;max-height:100dvh;border-radius:0}.ny-activities__header{padding:calc(.9rem + env(safe-area-inset-top)) .9rem .9rem}.ny-activities__header p{font-size:.78rem}.ny-activities__back{width:2.75rem;padding:.55rem;font-size:0}.ny-activities__back :deep(svg){width:1rem;height:1rem}.ny-activities__catalog,.ny-activity-detail{gap:1.2rem;padding:1rem .9rem calc(1rem + env(safe-area-inset-bottom))}.ny-activities__grid{grid-template-columns:1fr}.ny-activity{min-height:4rem}.ny-city-list li{align-items:flex-start;flex-direction:column;gap:.25rem}.ny-midnight-notice{grid-template-columns:auto minmax(0,1fr)}.ny-midnight-notice button{grid-column:2;justify-self:start}}
@media(prefers-reduced-motion:reduce){.ny-activity,.ny-wheel,.ny-lantern,.ny-page-card-enter-active,.ny-page-card-leave-active,.ny-page-card-move{transition:none;animation:none}}
</style>

<script setup lang="ts">
const props = defineProps<{
  eyebrow: string
  title: string
  description: string
  searchLabel: string
  searchPlaceholder: string
  searchValue: string
  filterGroups: Array<{
    id: string
    label: string
    active: string
    filters: Array<{ id: string, label: string, icon?: string, count?: number }>
  }>
  resultCount: number
  resultText: string
  emptyText: string
  clearFiltersText: string
}>()

const emit = defineEmits<{
  'update:searchValue': [value: string]
  filter: [groupId: string, filterId: string]
  clearFilters: []
}>()

function updateSearch(event: Event) {
  const input = event.target
  if (input instanceof HTMLInputElement) emit('update:searchValue', input.value)
}
</script>

<template>
  <section class="gift-experience-catalog" :aria-label="props.title">
    <header class="gift-experience-catalog__intro">
      <slot name="leading" />
      <p class="gift-experience-catalog__eyebrow">{{ props.eyebrow }}</p>
      <h2>{{ props.title }}</h2>
      <p class="gift-experience-catalog__description">{{ props.description }}</p>
    </header>

    <section class="gift-experience-catalog__filters-area" :aria-label="props.searchLabel">
      <label class="gift-experience-catalog__search">
        <UIcon name="i-lucide-search" aria-hidden="true" />
        <span class="sr-only">{{ props.searchLabel }}</span>
        <input
          type="search"
          :value="props.searchValue"
          :placeholder="props.searchPlaceholder"
          @input="updateSearch"
        >
      </label>

      <div
        v-for="group in props.filterGroups"
        :key="group.id"
        class="gift-experience-catalog__filters"
        role="group"
        :aria-label="group.label"
      >
        <button
          v-for="filter in group.filters"
          :key="filter.id"
          type="button"
          :aria-pressed="group.active === filter.id"
          :class="{ 'is-active': group.active === filter.id }"
          @click="emit('filter', group.id, filter.id)"
        >
          <UIcon v-if="filter.icon" :name="filter.icon" aria-hidden="true" />
          {{ filter.label }}
          <span v-if="filter.count !== undefined">{{ filter.count }}</span>
        </button>
      </div>
    </section>

    <p class="gift-experience-catalog__count" aria-live="polite">{{ props.resultText }}</p>

    <slot v-if="props.resultCount > 0" />
    <div v-else class="gift-experience-catalog__empty" role="status">
      <UIcon name="i-lucide-search-x" aria-hidden="true" />
      <p>{{ props.emptyText }}</p>
      <button type="button" @click="emit('clearFilters')">{{ props.clearFiltersText }}</button>
    </div>
  </section>
</template>

<style scoped>
.gift-experience-catalog{display:grid;gap:1rem;min-width:0;color:#f5edf5}
.gift-experience-catalog__intro{padding-bottom:1.1rem;border-bottom:1px solid color-mix(in srgb,var(--gift-primary) 20%,transparent);animation:catalog-intro-reveal 760ms cubic-bezier(.22,1,.36,1) both}
.gift-experience-catalog__eyebrow{margin:.8rem 0 .45rem;color:var(--gift-primary);font-size:.56rem;font-weight:750;letter-spacing:.2em;text-transform:uppercase}
.gift-experience-catalog__intro h2{margin:0;color:var(--gift-primary);font-size:clamp(1.55rem,4vw,2.4rem);font-weight:650}
.gift-experience-catalog__description{max-width:42rem;margin:.55rem 0 0;color:color-mix(in srgb,#fff 80%,var(--gift-secondary));font-size:.75rem;line-height:1.6}
.gift-experience-catalog__filters-area{display:grid;gap:1rem;animation:catalog-intro-reveal 760ms cubic-bezier(.22,1,.36,1) 90ms both}
.gift-experience-catalog__search{display:flex;max-width:36rem;align-items:center;gap:.6rem;padding:0 .8rem;border:1px solid color-mix(in srgb,var(--gift-primary) 24%,transparent);border-radius:.75rem;background:color-mix(in srgb,var(--gift-background) 88%,var(--gift-primary));color:var(--gift-secondary)}
.gift-experience-catalog__search :deep(svg){width:1rem;flex:none}
.gift-experience-catalog__search input{width:100%;min-width:0;min-height:2.8rem;border:0;outline:0;background:transparent;color:white;font:inherit;font-size:.72rem}
.gift-experience-catalog__search input::placeholder{color:color-mix(in srgb,var(--gift-secondary) 55%,transparent)}
.gift-experience-catalog__search:focus-within{border-color:var(--gift-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--gift-primary) 18%,transparent)}
.gift-experience-catalog__filters{display:flex;flex-wrap:wrap;gap:.4rem}
.gift-experience-catalog__filters button{display:inline-flex;min-height:2.5rem;align-items:center;gap:.4rem;padding:.45rem .7rem;border:1px solid color-mix(in srgb,var(--gift-primary) 18%,transparent);border-radius:.65rem;background:color-mix(in srgb,var(--gift-background) 93%,var(--gift-primary));color:color-mix(in srgb,#fff 82%,var(--gift-secondary));font:inherit;font-size:.61rem;cursor:pointer;transition:background-color .2s,border-color .2s,color .2s}
.gift-experience-catalog__filters button.is-active,.gift-experience-catalog__filters button:hover{border-color:color-mix(in srgb,var(--gift-primary) 55%,transparent);background:color-mix(in srgb,var(--gift-background) 80%,var(--gift-primary));color:#fff}
.gift-experience-catalog__filters button :deep(svg){width:.85rem}
.gift-experience-catalog__filters button span{color:color-mix(in srgb,var(--gift-secondary) 85%,#fff);font-size:.53rem}
.gift-experience-catalog__count{margin:0;color:color-mix(in srgb,#fff 62%,var(--gift-secondary));font-size:.58rem}
.gift-experience-catalog__empty{display:grid;justify-items:center;gap:.55rem;padding:2rem;border:1px dashed color-mix(in srgb,var(--gift-secondary) 24%,transparent);border-radius:.8rem;color:color-mix(in srgb,#fff 80%,var(--gift-secondary));text-align:center}
.gift-experience-catalog__empty :deep(svg){width:1.4rem;color:var(--gift-primary)}
.gift-experience-catalog__empty p{margin:0;font-size:.75rem}
.gift-experience-catalog__empty button{min-height:2.3rem;padding:.45rem .7rem;border:1px solid color-mix(in srgb,var(--gift-primary) 32%,transparent);border-radius:.6rem;background:color-mix(in srgb,var(--gift-background) 90%,var(--gift-primary));color:var(--gift-primary);font:inherit;font-size:.62rem;cursor:pointer}
@keyframes catalog-intro-reveal{from{opacity:0;transform:translateY(10px);filter:blur(2px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}
@media(prefers-reduced-motion:reduce){.gift-experience-catalog__intro,.gift-experience-catalog__filters-area{animation:none}.gift-experience-catalog__filters button{transition:none}}
</style>

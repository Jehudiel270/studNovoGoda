<script setup lang="ts">
import { computed, inject, unref, type Ref } from 'vue'
import { publicExperienceText } from '#shared/public-experience-copy'

const props = defineProps<{
  title: string
  subtitle?: string
  score?: number
  showScore?: boolean
}>()

const injectedLanguage = inject<Ref<string> | string>('gift-public-language', 'fr')
const language = computed(() => unref(injectedLanguage))
const t = (key: 'games' | 'points' | 'allGames' | 'replayGame') => publicExperienceText(language.value, key)

const emit = defineEmits<{
  (event: 'replay' | 'back'): void
}>()
</script>

<template>
  <div class="rea-game-shell mx-auto max-w-5xl rounded-[32px] border p-4 shadow-[0_18px_45px_rgba(0,0,0,0.24)] backdrop-blur-sm sm:p-6">
    <header class="rea-game-shell__header mb-5 flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p class="rea-game-shell__eyebrow text-[10px] uppercase tracking-[0.32em]">{{ t('games') }}</p>
        <h1 class="rea-game-shell__title mt-2 text-2xl font-semibold sm:text-3xl">{{ props.title }}</h1>
        <p v-if="props.subtitle" class="rea-game-shell__subtitle mt-1 text-sm">{{ props.subtitle }}</p>
      </div>

      <div class="flex items-center gap-2">
        <div v-if="props.showScore" class="rea-game-shell__score rounded-full border px-3 py-1.5 text-sm">
          {{ t('points') }} : {{ props.score ?? 0 }}
        </div>

        <button
          type="button"
          class="rea-game-shell__button rounded-full border px-3 py-1.5 text-sm transition"
          @click="emit('back')"
        >
          {{ t('allGames') }}
        </button>

        <button
          type="button"
          class="rea-game-shell__button rea-game-shell__button--accent rounded-full border px-3 py-1.5 text-sm transition"
          @click="emit('replay')"
        >
          {{ t('replayGame') }}
        </button>
      </div>
    </header>

    <slot />
  </div>
</template>

<style scoped>
.rea-game-shell{border-color:color-mix(in srgb,var(--gift-primary,#d57ea0) 22%,transparent);background:color-mix(in srgb,var(--gift-background,#15131b) 86%,transparent);color:#fff8f1}
.rea-game-shell__header{border-color:color-mix(in srgb,var(--gift-primary,#d57ea0) 18%,transparent)}
.rea-game-shell__eyebrow,.rea-game-shell__title{color:var(--gift-primary,#d57ea0)}
.rea-game-shell__subtitle{color:color-mix(in srgb,#fff 78%,var(--gift-secondary,#a78bda))}
.rea-game-shell__score{border-color:color-mix(in srgb,var(--gift-primary,#d57ea0) 28%,transparent);background:color-mix(in srgb,var(--gift-primary,#d57ea0) 10%,transparent);color:var(--gift-primary,#d57ea0)}
.rea-game-shell__button{border-color:color-mix(in srgb,var(--gift-secondary,#a78bda) 24%,transparent);background:color-mix(in srgb,var(--gift-background,#15131b) 82%,var(--gift-secondary,#a78bda));color:color-mix(in srgb,#fff 86%,var(--gift-secondary,#a78bda))}
.rea-game-shell__button:hover{background:color-mix(in srgb,var(--gift-background,#15131b) 70%,var(--gift-secondary,#a78bda))}
.rea-game-shell__button--accent{border-color:color-mix(in srgb,var(--gift-primary,#d57ea0) 35%,transparent);background:color-mix(in srgb,var(--gift-primary,#d57ea0) 17%,transparent);color:var(--gift-primary,#d57ea0)}
.rea-game-shell__button--accent:hover{background:color-mix(in srgb,var(--gift-primary,#d57ea0) 26%,transparent)}
</style>

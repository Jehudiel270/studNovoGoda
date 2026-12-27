<script setup lang="ts">
import { publicExperienceText, type PublicExperienceCopyKey } from '#shared/public-experience-copy'

const props = withDefaults(defineProps<{
  name: string
  meanings: Record<string, string>
  language?: string
}>(), { language: 'fr' })

const words = computed(() => props.name.trim().split(/\s+/).filter(Boolean).map((word, wordIndex) => {
  const letters = Array.from(word).flatMap((character, index) => {
    const key = character.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleUpperCase('fr')
    return /^[A-Z]$/.test(key)
      ? [{ character: character.toLocaleUpperCase('fr'), key, id: `${key}-${index}` }]
      : []
  })
  return { label: word, index: wordIndex + 1, letters }
}).filter(word => word.letters.length > 0))

const activeWordName = ref(words.value[0]?.label ?? '')
const activeLetterId = ref<string | null>(null)
const t = (key: PublicExperienceCopyKey, ...values: (string | number)[]) => publicExperienceText(props.language, key, ...values)
const titleParts = computed(() => {
  const title = t('letterTitle')
  const index = title.lastIndexOf(' ')
  return index < 0 ? [title, ''] : [title.slice(0, index), title.slice(index + 1)]
})
const activeWord = computed(() => words.value.find(word => word.label === activeWordName.value) ?? words.value[0])
const activeLetter = computed(() => activeWord.value?.letters.find(letter => letter.id === activeLetterId.value) ?? null)

watch(words, (value) => {
  if (!value.some(word => word.label === activeWordName.value)) {
    activeWordName.value = value[0]?.label ?? ''
  }
  if (!activeWord.value?.letters.some(letter => letter.id === activeLetterId.value)) activeLetterId.value = null
})

function selectWord(wordName: string) {
  activeWordName.value = wordName
  activeLetterId.value = null
}

function orbitPosition(index: number, letterCount: number, selected: boolean) {
  if (selected) return { left: '50%', top: '50%' }
  const angle = (Math.PI * 2 * index / letterCount) - Math.PI / 2
  return { left: `${50 + Math.cos(angle) * 34}%`, top: `${50 + Math.sin(angle) * 34}%` }
}
</script>

<template>
  <section class="letters-experience" :aria-label="t('lettersOf', name)">
    <header class="letters-experience__intro surface">
      <span class="letters-experience__ornament"><UIcon name="i-lucide-sparkles" /></span>
      <div><p>{{ t('letterEyebrow') }}</p><h2 class="serif">{{ titleParts[0] }} <em>{{ titleParts[1] }}</em></h2></div>
    </header>
    <nav v-if="words.length > 1" class="letters-experience__switcher" :aria-label="t('chooseName')">
      <button v-for="word in words" :key="`${word.index}-${word.label}`" type="button" :aria-pressed="activeWordName === word.label" :class="{ 'is-active': activeWordName === word.label }" @click="selectWord(word.label)">
        {{ word.label }}<span>{{ t('letterCount', word.letters.length) }}</span>
      </button>
    </nav>
    <div v-if="activeWord" class="letters-experience__stage" :aria-label="t('lettersOf', activeWord.label)">
      <i class="letters-experience__track letters-experience__track--outer" aria-hidden="true" />
      <i class="letters-experience__track letters-experience__track--inner" aria-hidden="true" />
      <button
        v-for="(letter, index) in activeWord.letters"
        :key="`${activeWord.label}-${letter.id}`"
        type="button"
        class="letters-experience__node"
        :class="{ 'letters-experience__node--active': activeLetterId === letter.id }"
        :style="orbitPosition(index, activeWord.letters.length, activeLetterId === letter.id)"
        :aria-label="t('letter', letter.character)"
        :aria-pressed="activeLetterId === letter.id"
        @click="activeLetterId = letter.id"
      >
        {{ letter.character }}
      </button>
    </div>
    <article v-if="activeLetter" class="letters-experience__panel surface" aria-live="polite">
      <span>{{ activeLetter.character }}</span>
      <div><p>{{ t('forLetter', activeLetter.character) }}</p><h3 class="serif">{{ props.meanings[activeLetter.key] || t('chooseMeaning') }}</h3></div>
      <UIcon name="i-lucide-sparkles" />
    </article>
    <article v-else class="letters-experience__panel letters-experience__panel--empty surface" aria-live="polite">
      <span><UIcon name="i-lucide-mouse-pointer-click" /></span>
      <div><p>{{ t('yourTurn') }}</p><h3 class="serif">{{ t('chooseLetter') }}</h3></div>
      <UIcon name="i-lucide-sparkles" />
    </article>
  </section>
</template>

<style scoped>
.letters-experience{display:grid;gap:1.35rem;width:100%}
.letters-experience__intro{display:flex;align-items:center;gap:1rem;padding:clamp(1rem,3vw,1.5rem);border-color:color-mix(in srgb,var(--gift-primary) 28%,transparent);background:radial-gradient(ellipse at 12% 20%,color-mix(in srgb,var(--gift-secondary) 15%,transparent),transparent 65%),color-mix(in srgb,var(--gift-background) 86%,white 3%)}
.letters-experience__ornament{display:grid;width:3rem;height:3rem;flex:none;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 48%,transparent);border-radius:50%;color:var(--gift-primary);box-shadow:0 0 1.8rem color-mix(in srgb,var(--gift-primary) 16%,transparent)}
.letters-experience__ornament :deep(svg){width:1.2rem}
.letters-experience__intro p{margin:0 0 .25rem;color:var(--gift-secondary);font-size:.52rem;letter-spacing:.15em}
.letters-experience__intro h2{margin:0;color:#f5eee4;font-size:clamp(1.2rem,3vw,1.8rem);font-weight:500}
.letters-experience__intro h2 em{color:var(--gift-primary);font-weight:500}
.letters-experience__switcher{display:flex;justify-content:center;flex-wrap:wrap;gap:.45rem}
.letters-experience__switcher button{display:grid;gap:.12rem;min-width:7.5rem;padding:.55rem .85rem;border:1px solid color-mix(in srgb,var(--gift-primary) 20%,transparent);border-radius:.75rem;background:color-mix(in srgb,var(--gift-background) 78%,white 3%);color:#ddd5c8;font:700 .75rem var(--font-body,sans-serif);cursor:pointer}
.letters-experience__switcher button span{color:#9f9da4;font-size:.5rem;font-weight:500}
.letters-experience__switcher button.is-active{border-color:var(--gift-primary);background:color-mix(in srgb,var(--gift-primary) 10%,var(--gift-background));color:var(--gift-primary)}
.letters-experience__stage{position:relative;display:grid;width:min(100%,29rem);aspect-ratio:1;margin:0 auto;place-items:center;overflow:clip}
.letters-experience__track{position:absolute;top:50%;left:50%;aspect-ratio:1;border:1px solid color-mix(in srgb,var(--gift-primary) 20%,transparent);border-radius:50%;transform:translate(-50%,-50%)}
.letters-experience__track--outer{width:80%}.letters-experience__track--inner{width:60%;border-style:dashed;opacity:.45}
.letters-experience__node{position:absolute;display:grid;width:3.25rem;height:3.25rem;place-items:center;padding:0;border:1px solid color-mix(in srgb,var(--gift-primary) 24%,transparent);border-radius:50%;background:color-mix(in srgb,var(--gift-background) 80%,white 5%);color:var(--gift-primary);font:700 1.45rem var(--font-display,serif);cursor:pointer;transform:translate(-50%,-50%);transition:.35s ease}
.letters-experience__node:hover,.letters-experience__node:focus-visible,.letters-experience__node--active{z-index:2;border-color:var(--gift-secondary);background:color-mix(in srgb,var(--gift-primary) 13%,var(--gift-background));box-shadow:0 0 0 .28rem color-mix(in srgb,var(--gift-primary) 8%,transparent),0 0 1.4rem color-mix(in srgb,var(--gift-primary) 22%,transparent);transform:translate(-50%,-50%) scale(1.12)}
.letters-experience__node:focus-visible{outline:2px solid var(--gift-primary);outline-offset:2px}
.letters-experience__panel{position:relative;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.9rem;min-height:8rem;padding:1.1rem 1.25rem;border-color:color-mix(in srgb,var(--gift-primary) 18%,transparent);background:radial-gradient(circle at 88% 12%,color-mix(in srgb,var(--gift-secondary) 14%,transparent),transparent 34%),linear-gradient(120deg,color-mix(in srgb,var(--gift-background) 82%,white 4%),color-mix(in srgb,var(--gift-primary) 7%,var(--gift-background)))}
.letters-experience__panel>span{display:grid;width:3.8rem;height:3.8rem;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary) 22%,transparent);border-radius:.8rem;background:color-mix(in srgb,var(--gift-primary) 8%,var(--gift-background));color:var(--gift-primary);font:700 2.25rem var(--font-display,serif)}
.letters-experience__panel>span :deep(svg){width:1.25rem}
.letters-experience__panel div p{margin:0;color:var(--gift-secondary);font-size:.48rem;font-weight:700;letter-spacing:.12em}
.letters-experience__panel div h3{margin:.25rem 0 0;color:#f2eadf;font-size:clamp(1.05rem,2.5vw,1.35rem);font-weight:500}
.letters-experience__panel>:deep(svg){width:1.15rem;color:var(--gift-secondary)}
@media(max-width:520px){.letters-experience__stage{width:100%}.letters-experience__node{width:2.8rem;height:2.8rem;font-size:1.15rem}.letters-experience__panel{grid-template-columns:auto 1fr;gap:.7rem;padding:.75rem}.letters-experience__panel>span{width:3rem;height:3rem;font-size:1.75rem}.letters-experience__panel>:deep(svg){display:none}}
@media(prefers-reduced-motion:reduce){.letters-experience__node,.letters-experience__switcher button{transition:none}}
</style>

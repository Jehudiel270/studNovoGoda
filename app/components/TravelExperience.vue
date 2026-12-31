<script setup lang="ts">
import type { PublicGiftTravelStop } from '#shared/travel-experience'
import { sanitizeHtml } from '#shared/rich-text'
import { publicExperienceText, type PublicExperienceCopyKey } from '#shared/public-experience-copy'

const props = withDefaults(defineProps<{
  title: string
  stops: PublicGiftTravelStop[]
  language?: string
}>(), { language: 'fr' })

const safeStops = computed(() => props.stops.map(stop => ({ ...stop, html: sanitizeHtml(stop.html) })))
const flippedStops = ref<Record<string, boolean>>({})
const t = (key: PublicExperienceCopyKey, ...values: (string | number)[]) => publicExperienceText(props.language, key, ...values)
const splitHeadline = (text: string) => {
  const index = text.lastIndexOf(' ')
  return index < 0 ? [text, ''] : [text.slice(0, index), text.slice(index + 1)]
}
const travelTitle = computed(() => splitHeadline(t('travelTitle')))
const photoTitle = computed(() => splitHeadline(t('photoKeepsLight')))
const treeTitle = computed(() => splitHeadline(t('memoryBranch')))

function stopKey(stop: PublicGiftTravelStop, index: number) {
  return `${stop.title}-${stop.date}-${index}`
}

function toggleStop(stop: PublicGiftTravelStop, index: number) {
  const key = stopKey(stop, index)
  flippedStops.value = { ...flippedStops.value, [key]: !flippedStops.value[key] }
}
</script>

<template>
  <section class="travel-experience" :aria-label="title">
    <header class="travel-experience__hero">
      <div class="travel-experience__copy">
        <p class="travel-experience__kicker"><span />{{ t('travelKicker') }}</p>
        <h2>{{ travelTitle[0] }} <em>{{ travelTitle[1] }}</em></h2>
        <p>{{ t('travelIntro') }}</p>
      </div>
      <div class="travel-experience__photo-stage" :aria-label="t('tripPhotos')">
        <i class="travel-experience__halo" aria-hidden="true" />
        <figure v-for="(stop, index) in safeStops.slice(0, 3)" :key="stopKey(stop, index)" class="travel-experience__hero-photo" :class="[`travel-experience__hero-photo--${index === 0 ? 'left' : index === 1 ? 'main' : 'right'}`, { 'travel-experience__hero-photo--video': stop.media?.kind === 'video' }]">
          <video v-if="stop.media?.kind === 'video'" :src="stop.media.url" controls playsinline preload="metadata" :aria-label="stop.media.alt" />
          <img v-else-if="stop.media" :src="stop.media.url" :alt="stop.media.alt" loading="lazy">
          <div v-else class="travel-experience__photo-empty"><UIcon name="i-lucide-image" /></div>
          <figcaption>{{ stop.location || stop.title }}<span v-if="stop.date"> · {{ stop.date }}</span></figcaption>
        </figure>
      </div>
    </header>

    <section v-if="safeStops.length" class="travel-experience__chapter">
      <header class="travel-experience__chapter-heading">
        <p class="travel-experience__kicker"><span />{{ t('chapterImages') }}</p>
        <h2>{{ photoTitle[0] }} <em>{{ photoTitle[1] }}</em></h2>
      </header>
      <div class="travel-experience__photos">
        <article v-for="(stop, index) in safeStops.slice(0, 6)" :key="stopKey(stop, index)" class="travel-experience__photo" :class="{ 'is-flipped': flippedStops[stopKey(stop, index)], 'travel-experience__photo--video': stop.media?.kind === 'video' }" :style="{ '--photo-angle': `${(index - 1) * 5}deg`, '--photo-roll': `${(index - 1) * 1.3}deg` }">
          <div class="travel-experience__photo-inner">
            <div class="travel-experience__photo-face travel-experience__photo-face--front">
              <video v-if="stop.media?.kind === 'video'" :src="stop.media.url" controls playsinline preload="metadata" :aria-label="stop.media.alt" />
              <img v-else-if="stop.media" :src="stop.media.url" :alt="stop.media.alt" loading="lazy">
              <div v-else class="travel-experience__photo-empty"><UIcon name="i-lucide-map-pin" /></div>
              <footer><span>{{ t('image', String(index + 1).padStart(2, '0')) }}</span><button type="button" :aria-pressed="Boolean(flippedStops[stopKey(stop, index)])" :aria-label="t('viewStory', index + 1)" @click="toggleStop(stop, index)"><UIcon name="i-lucide-repeat-2" /></button></footer>
            </div>
            <div class="travel-experience__photo-face travel-experience__photo-face--back">
              <UIcon name="i-lucide-heart" />
              <h3 class="serif">{{ stop.title }}</h3>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div v-if="stop.html" class="rich-content" v-html="stop.html" />
              <span>{{ stop.location || t('travelStop') }} · {{ stop.date || String(index + 1).padStart(2, '0') }}</span>
              <button type="button" :aria-label="t('returnImage', index + 1)" @click="toggleStop(stop, index)"><UIcon name="i-lucide-rotate-ccw" />{{ t('viewMemory') }}</button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section v-if="safeStops.length" class="travel-experience__tree">
      <header class="travel-experience__chapter-heading travel-experience__chapter-heading--split">
        <div><p class="travel-experience__kicker"><span />{{ t('chapterTree') }}</p><h2>{{ treeTitle[0] }} <em>{{ treeTitle[1] }}</em></h2></div>
        <p>{{ t('travelDescription') }}</p>
      </header>
      <ol class="travel-experience__timeline">
        <li v-for="(stop, index) in safeStops" :key="stopKey(stop, index)" class="travel-experience__node" :class="`travel-experience__node--${index % 2 === 0 ? 'left' : 'right'}`">
          <article class="travel-experience__branch">
            <div class="travel-experience__branch-media" :class="{ 'travel-experience__branch-media--video': stop.media?.kind === 'video' }">
              <video v-if="stop.media?.kind === 'video'" :src="stop.media.url" controls playsinline preload="metadata" :aria-label="stop.media.alt" />
              <img v-else-if="stop.media" :src="stop.media.url" :alt="stop.media.alt" loading="lazy">
              <div v-else class="travel-experience__photo-empty"><UIcon name="i-lucide-map" /></div>
              <span>{{ t('travelStop') }} {{ String(index + 1).padStart(2, '0') }}</span>
            </div>
            <aside>
              <p class="travel-experience__branch-location">{{ stop.location || t('memory') }}</p>
              <h3 class="serif">{{ stop.title }}</h3>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div v-if="stop.html" class="rich-content" v-html="stop.html" />
              <time v-if="stop.date">{{ stop.date }}</time>
            </aside>
          </article>
          <span class="travel-experience__marker">{{ String(index + 1).padStart(2, '0') }}</span>
        </li>
      </ol>
    </section>
    <p v-else class="travel-experience__empty surface">{{ t('emptyTravel') }}</p>
  </section>
</template>

<style scoped>
.travel-experience{display:grid;gap:1.1rem;width:100%;overflow:clip}
.travel-experience__hero{display:grid;min-height:min(38rem,82svh);grid-template-columns:minmax(15rem,.8fr) minmax(18rem,1.2fr);align-items:center;gap:1.2rem}
.travel-experience__copy{position:relative;z-index:2}
.travel-experience__kicker{display:flex;align-items:center;gap:.55rem;margin:0;color:var(--gift-secondary);font-size:.58rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
.travel-experience__kicker>span{width:1.5rem;height:1px;background:var(--gift-secondary)}
.travel-experience__copy h2,.travel-experience__chapter-heading h2{margin:.75rem 0 0;color:#f5eee4;font:var(--font-display-heavy-weight,600) clamp(2rem,5vw,3.7rem)/1.02 var(--font-display,serif)}
.travel-experience__copy h2 em,.travel-experience__chapter-heading h2 em{color:var(--gift-primary);font-weight:500}
.travel-experience__copy>p:last-child{max-width:26rem;margin:1.1rem 0 0;color:#bfb9af;font-size:.78rem;line-height:1.75}
.travel-experience__photo-stage{position:relative;display:grid;height:31rem;place-items:center;perspective:1200px}
.travel-experience__halo{position:absolute;width:67%;aspect-ratio:1;border:1px solid color-mix(in srgb,var(--gift-primary) 18%,transparent);border-radius:50%;transform:rotateX(68deg) translateZ(-4rem);box-shadow:0 0 0 1.5rem color-mix(in srgb,var(--gift-primary) 3%,transparent),0 0 0 3.5rem color-mix(in srgb,var(--gift-secondary) 3%,transparent)}
.travel-experience__hero-photo{position:absolute;overflow:hidden;margin:0;border:1px solid #ffffff55;border-radius:.75rem;background:var(--gift-background);box-shadow:0 24px 60px -34px #0009}
.travel-experience__hero-photo img,.travel-experience__hero-photo video,.travel-experience__hero-photo .travel-experience__photo-empty{display:block;width:100%;height:100%;object-fit:cover}
.travel-experience__hero-photo--main{z-index:2;width:48%;height:78%}.travel-experience__hero-photo--left{z-index:1;left:3%;width:38%;height:59%;transform:rotateY(18deg) rotateZ(-7deg)}.travel-experience__hero-photo--right{z-index:3;right:1%;width:38%;height:54%;transform:rotateY(-16deg) rotateZ(7deg)}
.travel-experience__hero-photo figcaption{position:absolute;right:.55rem;bottom:.55rem;left:.55rem;padding:.55rem .65rem;border:1px solid #ffffff33;border-radius:.5rem;background:#16151bd1;color:#fff;font-size:.58rem;backdrop-filter:blur(10px)}
.travel-experience__hero-photo--video figcaption{top:.55rem;bottom:auto}
.travel-experience__hero-photo figcaption span{color:#efc8d1}
.travel-experience__photo-empty{display:grid;height:100%;min-height:7rem;place-items:center;background:linear-gradient(145deg,color-mix(in srgb,var(--gift-primary) 10%,var(--gift-background)),var(--gift-background));color:var(--gift-primary)}
.travel-experience__photo-empty :deep(svg){width:1.4rem}
.travel-experience__chapter{padding:4rem 0}
.travel-experience__chapter-heading{max-width:44rem;margin:0 auto 2.2rem}
.travel-experience__chapter-heading h2{font-size:clamp(1.8rem,4vw,3rem)}
.travel-experience__photos{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));align-items:center;gap:1.1rem;perspective:1300px}
.travel-experience__photo{position:relative;grid-column:span 4;aspect-ratio:.74;margin:0;perspective:1100px;transform:rotateY(var(--photo-angle)) rotateZ(var(--photo-roll));transition:.7s}
.travel-experience__photo:nth-child(2){grid-column:5/span 4;transform:translateY(-1.2rem)}
.travel-experience__photo-inner{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .85s cubic-bezier(.2,.75,.2,1)}.travel-experience__photo.is-flipped .travel-experience__photo-inner{transform:rotateY(180deg)}
.travel-experience__photo-face{position:absolute;inset:0;display:flex;overflow:hidden;flex-direction:column;border:1px solid color-mix(in srgb,var(--gift-primary) 16%,transparent);border-radius:.75rem;background:var(--gift-background);box-shadow:0 24px 55px -34px #0009;backface-visibility:hidden}
.travel-experience__photo-face--front img,.travel-experience__photo-face--front video,.travel-experience__photo-face--front>.travel-experience__photo-empty{width:100%;height:100%;object-fit:cover}
.travel-experience__photo-face--front footer{position:absolute;right:.55rem;bottom:.55rem;left:.55rem;display:flex;align-items:center;justify-content:space-between;padding:.55rem .65rem;border:1px solid #ffffff33;border-radius:.5rem;background:#16151bd1;color:#fff;font-size:.58rem;backdrop-filter:blur(10px)}
.travel-experience__photo--video .travel-experience__photo-face--front footer{top:.55rem;bottom:auto}
.travel-experience__photo-face--front footer button{display:grid;width:1.8rem;height:1.8rem;place-items:center;border:1px solid #ffffff33;border-radius:50%;background:#ffffff1f;color:#fff;cursor:pointer}
.travel-experience__photo-face--front footer :deep(svg){width:.75rem}
.travel-experience__photo-face--back{align-items:center;justify-content:center;padding:1rem;background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--gift-secondary) 18%,transparent),transparent 52%),var(--gift-background);text-align:center;transform:rotateY(180deg)}
.travel-experience__photo-face--back>:deep(svg){width:1.25rem;color:var(--gift-secondary)}.travel-experience__photo-face--back h3{margin:.65rem 0 0;color:#f5eee4;font-size:1.25rem}.travel-experience__photo-face--back .rich-content{margin:.5rem 0 0;color:#d4cec3;font-size:.68rem;line-height:1.55}.travel-experience__photo-face--back>span{margin-top:.55rem;color:var(--gift-secondary);font-size:.48rem;text-transform:uppercase}.travel-experience__photo-face--back button{display:inline-flex;align-items:center;gap:.35rem;margin-top:.75rem;padding:.45rem .6rem;border:1px solid color-mix(in srgb,var(--gift-primary) 24%,transparent);border-radius:99px;background:color-mix(in srgb,var(--gift-background) 80%,white 4%);color:var(--gift-primary);font-size:.58rem;cursor:pointer}
.travel-experience__photo-face--back button :deep(svg){width:.75rem}
.travel-experience__chapter-heading--split{display:grid;grid-template-columns:1fr .65fr;align-items:end;gap:2rem;max-width:none}.travel-experience__chapter-heading--split>p:last-child{margin:0 0 .25rem;color:#bfb9af;font-size:.72rem;line-height:1.7}
.travel-experience__timeline{position:relative;display:grid;gap:1.4rem;margin:0;padding:.5rem 0 1.5rem;list-style:none}.travel-experience__timeline::before{position:absolute;top:0;bottom:0;left:50%;width:1px;background:linear-gradient(var(--gift-primary),color-mix(in srgb,var(--gift-secondary) 25%,transparent));content:""}
.travel-experience__node{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 3.2rem minmax(0,1fr);align-items:start}
.travel-experience__branch{display:grid;grid-column:1;grid-template-columns:minmax(0,.78fr) minmax(0,1fr);align-items:center;gap:.75rem;min-width:0}
.travel-experience__node--right .travel-experience__branch{grid-column:3;grid-template-columns:minmax(0,1fr) minmax(0,.78fr)}.travel-experience__node--right .travel-experience__branch-media{order:2}.travel-experience__node--right .travel-experience__branch aside{order:1}
.travel-experience__marker{z-index:2;display:grid;width:2.3rem;height:2.3rem;grid-column:2;place-items:center;justify-self:center;margin-top:1.2rem;border:1px solid color-mix(in srgb,var(--gift-primary) 28%,transparent);border-radius:50%;background:var(--gift-background);box-shadow:0 0 0 .3rem var(--gift-background);color:var(--gift-primary);font-size:.58rem}
.travel-experience__branch-media{position:relative;overflow:hidden;aspect-ratio:1;border:1px solid color-mix(in srgb,var(--gift-primary) 14%,transparent);border-radius:.65rem;background:var(--gift-background)}.travel-experience__branch-media img,.travel-experience__branch-media video,.travel-experience__branch-media>.travel-experience__photo-empty{width:100%;height:100%;object-fit:cover}.travel-experience__branch-media>span{position:absolute;right:.4rem;bottom:.4rem;padding:.35rem .45rem;border-radius:99px;background:#16151bd1;color:#fff;font-size:.45rem}
.travel-experience__branch-media--video>span{top:.4rem;bottom:auto}
.travel-experience__branch aside{min-width:0}.travel-experience__branch-location{margin:0;color:var(--gift-secondary);font-size:.48rem;letter-spacing:.09em;text-transform:uppercase}.travel-experience__branch aside h3{margin:.25rem 0 .35rem;color:#f5eee4;font-size:1rem;font-weight:500}.travel-experience__branch aside .rich-content{color:#cfc8bc;font-size:.62rem;line-height:1.55}.travel-experience__branch aside time{display:block;margin-top:.45rem;color:var(--gift-secondary);font-size:.48rem}
.travel-experience__empty{margin:0;padding:1.2rem;color:#d5cec2;font-size:.72rem}
@media(max-width:720px){.travel-experience__hero{grid-template-columns:1fr;min-height:auto;padding-top:1.5rem}.travel-experience__photo-stage{height:24rem}.travel-experience__chapter{padding:3rem 0}.travel-experience__photos{grid-template-columns:repeat(2,minmax(0,1fr))}.travel-experience__photo,.travel-experience__photo:nth-child(2){grid-column:auto;transform:none}.travel-experience__chapter-heading--split{grid-template-columns:1fr;gap:.5rem}.travel-experience__timeline::before{left:.95rem}.travel-experience__node{grid-template-columns:2rem minmax(0,1fr);gap:.5rem}.travel-experience__marker{position:absolute;left:0;grid-column:1;margin-top:.8rem}.travel-experience__branch,.travel-experience__node--right .travel-experience__branch{grid-column:2;grid-template-columns:minmax(0,.75fr) minmax(0,1fr)}.travel-experience__node--right .travel-experience__branch-media{order:0}.travel-experience__node--right .travel-experience__branch aside{order:0}}
@media(max-width:480px){.travel-experience__photo-stage{height:20rem}.travel-experience__hero-photo--main{width:54%;height:72%}.travel-experience__hero-photo--left{width:37%;height:52%}.travel-experience__hero-photo--right{width:36%;height:49%}.travel-experience__photos{grid-template-columns:1fr}.travel-experience__photo:nth-child(n){grid-column:1}.travel-experience__branch,.travel-experience__node--right .travel-experience__branch{grid-template-columns:1fr}.travel-experience__branch-media{max-height:12rem}}
@media(prefers-reduced-motion:reduce){.travel-experience__photo-inner{transition:none}}
</style>

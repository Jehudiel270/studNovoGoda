<script setup lang="ts">
import type { GalleryLayout, PublicGiftGalleryItem } from '#shared/gallery-experience'
import { htmlToPlainText } from '#shared/rich-text'
import { publicExperienceText, type PublicExperienceCopyKey } from '#shared/public-experience-copy'

const props = withDefaults(defineProps<{
  title: string
  items: PublicGiftGalleryItem[]
  layout?: GalleryLayout
  language?: string
}>(), { language: 'fr' })

const activeIndex = ref<number | null>(null)
const activeFilter = ref<'all' | 'photos' | 'videos'>('all')
const closeButton = ref<HTMLButtonElement | null>(null)
const dialog = ref<HTMLElement | null>(null)
let returnFocus: HTMLElement | null = null
let touchStart: { x: number, y: number } | null = null

const activeItem = computed(() => activeIndex.value === null ? null : photoItems.value[activeIndex.value] ?? null)
const photoItems = computed(() => props.items.filter(item => item.kind === 'image'))
const videoItems = computed(() => props.items.filter(item => item.kind === 'video'))
const displayedItems = computed(() => activeFilter.value === 'photos'
  ? photoItems.value
  : activeFilter.value === 'videos'
    ? videoItems.value
    : props.items)
const t = (key: PublicExperienceCopyKey, ...values: (string | number)[]) => publicExperienceText(props.language, key, ...values)
const photoCountParts = computed(() => {
  const marker = '\uE000'
  const [before = '', after = ''] = t('photoCount', marker).split(marker)
  return { before, after }
})

function plainCaption(item: PublicGiftGalleryItem) {
  return htmlToPlainText(item.caption).trim()
}

function photoPosition(item: PublicGiftGalleryItem) {
  return photoItems.value.findIndex(photo => photo.id === item.id) + 1
}

function openImage(index: number, event: MouseEvent) {
  returnFocus = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  activeIndex.value = index
  nextTick(() => closeButton.value?.focus())
}

function close() {
  activeIndex.value = null
  nextTick(() => returnFocus?.focus())
}

function move(offset: -1 | 1) {
  if (!photoItems.value.length || activeIndex.value === null) return
  activeIndex.value = (activeIndex.value + offset + photoItems.value.length) % photoItems.value.length
}

function onTouchStart(event: TouchEvent) {
  const touch = event.changedTouches[0]
  touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null
}

function onTouchEnd(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (!touch || !touchStart) return
  const deltaX = touch.clientX - touchStart.x
  const deltaY = touch.clientY - touchStart.y
  touchStart = null
  if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return
  move(deltaX < 0 ? 1 : -1)
}

function onDialogKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    move(1)
  } else if (event.key === 'Tab' && dialog.value) {
    const focusable = [...dialog.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    )]
    if (!focusable.length) return
    const first = focusable[0]!
    const last = focusable[focusable.length - 1]!
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

watch(() => photoItems.value.length, (length) => {
  if (activeIndex.value !== null && activeIndex.value >= length) close()
})

watch([() => photoItems.value.length, () => videoItems.value.length], ([photos, videos]) => {
  if ((activeFilter.value === 'photos' && !photos) || (activeFilter.value === 'videos' && !videos)) {
    activeFilter.value = 'all'
  }
})
</script>

<template>
  <section class="gallery-experience" :aria-label="title">
    <header class="gallery-experience__header">
      <p>{{ t('galleryEyebrow') }}</p>
      <h2 class="gallery-title">{{ title }}</h2>
      <p class="gallery-experience__counts"><span>{{ photoCountParts.before }}</span><strong>{{ photoItems.length }}</strong><span>{{ photoCountParts.after }}</span></p>
    </header>
    <div class="gallery-experience__toolbar" role="group" :aria-label="t('filterMedia')">
      <button type="button" :aria-pressed="activeFilter === 'all'" :class="{ 'is-active': activeFilter === 'all' }" @click="activeFilter = 'all'">{{ t('all') }} <span>{{ items.length }}</span></button>
      <button v-if="photoItems.length" type="button" :aria-pressed="activeFilter === 'photos'" :class="{ 'is-active': activeFilter === 'photos' }" @click="activeFilter = 'photos'">{{ t('photos') }} <span>{{ photoItems.length }}</span></button>
      <button v-if="videoItems.length" type="button" :aria-pressed="activeFilter === 'videos'" :class="{ 'is-active': activeFilter === 'videos' }" @click="activeFilter = 'videos'">{{ t('video') }} <span>{{ videoItems.length }}</span></button>
    </div>
    <div v-if="displayedItems.length" class="gallery-grid" :class="`gallery-grid--${props.layout || 'masonry'}`">
      <article
        v-for="item in displayedItems"
        :key="item.id"
        class="gallery-card"
        :class="`gallery-card--${item.animation}`"
      >
        <div v-if="item.kind === 'video'" class="gallery-video">
          <video :src="item.url" controls playsinline preload="metadata" :aria-label="plainCaption(item) || item.alt" />
        </div>
        <button
          v-else
          class="gallery-tile"
          type="button"
          :aria-label="plainCaption(item) ? t('openImage', plainCaption(item)) : t('openNumberedImage', photoPosition(item), photoItems.length)"
          @click="openImage(photoPosition(item) - 1, $event)"
        >
          <img :src="item.url" :alt="item.alt" loading="lazy" decoding="async">
          <span class="gallery-open-hint"><UIcon name="i-lucide-expand" />{{ t('enlarge') }}</span>
        </button>
        <div v-if="plainCaption(item)" class="gallery-caption" v-html="item.caption" />
      </article>
    </div>
    <p v-else class="gallery-empty">{{ t('emptyGallery') }}</p>

    <Teleport to="body">
      <div
        v-if="activeItem"
        class="lightbox-backdrop"
        @click.self="close"
      >
        <section
          ref="dialog"
          class="lightbox"
          role="dialog"
          aria-modal="true"
          :aria-label="activeItem.caption || activeItem.alt || t('imagePreview')"
          tabindex="-1"
          @keydown="onDialogKeydown"
          @touchstart.passive="onTouchStart"
          @touchend.passive="onTouchEnd"
        >
          <button ref="closeButton" class="lightbox-close" type="button" :aria-label="t('closeImage')" @click="close">
            <UIcon name="i-lucide-x" />
          </button>
          <button v-if="photoItems.length > 1" class="lightbox-nav lightbox-nav--previous" type="button" :aria-label="t('previousImage')" @click="move(-1)">
            <UIcon name="i-lucide-chevron-left" />
          </button>
          <figure>
            <img :src="activeItem.url" :alt="activeItem.alt">
            <figcaption v-if="plainCaption(activeItem)" v-html="activeItem.caption" />
          </figure>
          <button v-if="photoItems.length > 1" class="lightbox-nav lightbox-nav--next" type="button" :aria-label="t('nextImage')" @click="move(1)">
            <UIcon name="i-lucide-chevron-right" />
          </button>
          <p class="lightbox-count" aria-live="polite">{{ activeIndex! + 1 }} / {{ photoItems.length }}</p>
        </section>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.gallery-experience{display:grid;gap:1.2rem;width:100%}
.gallery-experience__header{text-align:center}.gallery-experience__header>p:first-child{margin:0;color:var(--gift-secondary,#0066ff);font-size:.58rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
.gallery-experience__counts{display:flex;justify-content:center;gap:.35rem;margin:.7rem 0 0;color:#a7a6aa;font-size:.62rem}.gallery-experience__counts strong{color:var(--gift-primary,#73a8ff)}
.gallery-experience__toolbar{display:flex;justify-content:center;margin-bottom:.15rem}.gallery-experience__toolbar button{display:inline-flex;align-items:center;gap:.4rem;min-height:2.35rem;padding:.35rem .75rem;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 16%,transparent);border-radius:99px;background:color-mix(in srgb,var(--gift-background,#11141c) 88%,white 3%);color:#b6ad9e;font-size:.62rem;cursor:pointer}.gallery-experience__toolbar button+button{margin-left:.35rem}.gallery-experience__toolbar button.is-active{background:var(--gift-primary,#0066ff);color:#17120e}.gallery-experience__toolbar button span{font-size:.52rem;opacity:.75}
.gallery-title{margin:0;color:var(--text-primary,#f5eee4);font:500 clamp(1.5rem,4vw,2.4rem)/1.1 var(--font-display,serif)}
.gallery-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(.65rem,2vw,1.25rem)}
.gallery-grid--single{grid-template-columns:minmax(0,1fr)}
.gallery-grid--single .gallery-card{width:min(100%,46rem);justify-self:center}
.gallery-grid--single .gallery-tile{aspect-ratio:16/10}
.gallery-grid--duo{grid-template-columns:repeat(2,minmax(0,1fr))}
.gallery-grid--trio{grid-template-columns:repeat(3,minmax(0,1fr))}
.gallery-grid--trio .gallery-card:nth-child(1){transform:rotate(-1.2deg)}
.gallery-grid--trio .gallery-card:nth-child(2){transform:translateY(.5rem)}
.gallery-grid--trio .gallery-card:nth-child(3){transform:rotate(1.2deg)}
.gallery-card{min-width:0;overflow:hidden;border:1px solid color-mix(in srgb,var(--gift-primary,#e8c986) 22%,transparent);border-radius:1rem;background:color-mix(in srgb,var(--gift-background,#11141c) 88%,white 4%);box-shadow:0 14px 34px #0002;animation:gallery-enter .7s both}
.gallery-card:nth-child(3n+2){animation-delay:90ms}.gallery-card:nth-child(3n){animation-delay:180ms}
.gallery-grid--masonry .gallery-card:nth-child(5n+1){grid-column:span 2}
.gallery-card--zoom-in{animation-name:gallery-zoom}.gallery-card--drift-left{animation-name:gallery-left}.gallery-card--drift-right{animation-name:gallery-right}
.gallery-tile{position:relative;display:block;width:100%;overflow:hidden;aspect-ratio:4/3;padding:0;border:0;background:#11141c;cursor:zoom-in}
.gallery-video{width:100%;aspect-ratio:4/3;background:#11141c}.gallery-video video{display:block;width:100%;height:100%;object-fit:cover}
.gallery-tile img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .65s cubic-bezier(.2,.7,.2,1),filter .65s}
.gallery-tile:hover img,.gallery-tile:focus-visible img{transform:scale(1.055);filter:saturate(1.08)}
.gallery-tile:focus-visible,.lightbox button:focus-visible{outline:2px solid #e8c986;outline-offset:3px}
.gallery-open-hint{position:absolute;right:.7rem;bottom:.7rem;display:flex;align-items:center;gap:.3rem;padding:.35rem .55rem;border:1px solid #ffffff55;border-radius:99px;background:#10131bcc;color:#fff;font-size:.62rem;opacity:0;transform:translateY(.3rem);transition:opacity .2s,transform .2s}
.gallery-open-hint :deep(svg){width:.75rem}
.gallery-tile:hover .gallery-open-hint,.gallery-tile:focus-visible .gallery-open-hint{opacity:1;transform:translateY(0)}
.gallery-caption{padding:.9rem 1rem 1rem;color:var(--text-primary,#f5eee4);font-size:.82rem;line-height:1.65}
.gallery-caption :deep(p){margin:.2rem 0}.gallery-caption :deep(p:first-child){margin-top:0}.gallery-caption :deep(p:last-child){margin-bottom:0}
.gallery-caption :deep(a){color:var(--gift-primary,#e8c986);text-decoration:underline;text-underline-offset:.2em}
.gallery-empty{color:var(--text-muted,#b6ad9e)}
.lightbox-backdrop{position:fixed;z-index:1000;inset:0;display:grid;place-items:center;padding:clamp(.75rem,4vw,2.5rem);background:rgba(5,7,12,.92);backdrop-filter:blur(12px);animation:backdrop-in .2s ease-out}
.lightbox{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;width:min(100%,1100px);max-height:100%;color:#fff;touch-action:pan-y}
.lightbox figure{grid-column:2;display:grid;justify-items:center;gap:.8rem;margin:0}
.lightbox figure img{display:block;max-width:100%;max-height:min(78vh,900px);object-fit:contain;border-radius:.6rem;box-shadow:0 20px 80px #0008}
.lightbox figcaption{max-width:min(44rem,90vw);color:#f3eadc;line-height:1.65;text-align:center}
.lightbox-close,.lightbox-nav{display:grid;place-items:center;width:2.8rem;height:2.8rem;border:1px solid #ffffff3d;border-radius:50%;background:#151720;color:white;cursor:pointer}
.lightbox-close{position:absolute;z-index:1;top:0;right:0}
.lightbox-nav{margin:0 .7rem}.lightbox-nav--previous{grid-column:1;grid-row:1}.lightbox-nav--next{grid-column:3;grid-row:1}
.lightbox-count{grid-column:1/-1;margin:.75rem 0 0;color:#d8d0c3;font-size:.8rem;text-align:center}
@keyframes gallery-enter{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes gallery-zoom{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}
@keyframes gallery-left{from{opacity:0;transform:translateX(-22px)}to{opacity:1;transform:translateX(0)}}
@keyframes gallery-right{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:translateX(0)}}
@keyframes backdrop-in{from{opacity:0}to{opacity:1}}
@media(max-width:720px){.gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lightbox{grid-template-columns:2.5rem minmax(0,1fr) 2.5rem}.lightbox-nav{width:2.4rem;height:2.4rem;margin:0}.lightbox-close{top:-.3rem;right:-.2rem}}
@media(max-width:720px){.gallery-grid--trio{grid-template-columns:repeat(2,minmax(0,1fr))}.gallery-grid--trio .gallery-card:nth-child(3){grid-column:1/-1}}
@media(max-width:420px){.gallery-grid,.gallery-grid--duo,.gallery-grid--trio{grid-template-columns:1fr}.gallery-grid--trio .gallery-card:nth-child(3){grid-column:auto}.gallery-grid--masonry .gallery-card:nth-child(5n+1){grid-column:auto}.gallery-grid{gap:.5rem}.gallery-card{border-radius:.7rem}.gallery-tile{border-radius:.7rem}.lightbox-backdrop{padding:.5rem}.lightbox-nav{width:2rem;height:2rem}}
@media(prefers-reduced-motion:reduce){.gallery-card,.lightbox-backdrop{animation:none}.gallery-tile img,.gallery-open-hint{transition:none}}
</style>

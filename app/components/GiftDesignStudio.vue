<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  DEFAULT_GIFT_DESIGN_SETTINGS,
  DESIGN_PALETTES,
  normalizeGiftDesignSettings,
  type GiftDesignSettings
} from '#shared/gift-design'
import { DEFAULT_INTRO_ANIMATION, introAnimationCssVariables, INTRO_ANIMATION_CHOICES, INTRO_ANIMATION_CONTROLS, type IntroAnimation, type IntroAnimationControl } from '#shared/intro-animation'
import CinematicIntroSettingsPanel from './CinematicIntroSettingsPanel.vue'

const animation = defineModel<IntroAnimation>('animation', { required: true })
const settings = defineModel<GiftDesignSettings>('settings', { required: true })
const previewKey = ref(0)
const previewDevice = ref<'desktop' | 'mobile'>('desktop')
let previewTimer: ReturnType<typeof setTimeout> | undefined

const selectedAnimation = computed(() =>
  INTRO_ANIMATION_CHOICES.find(choice => choice.value === animation.value) ?? INTRO_ANIMATION_CHOICES[0]
)
const activeControls = computed(() => INTRO_ANIMATION_CONTROLS[animation.value])
const sceneSettings = computed(() => settings.value.sceneSettings[animation.value] ?? {})
const cinematicIntro = computed(() => settings.value.cinematicIntro)
const cinematicPreviewText = computed(() => cinematicIntro.value.text || 'Un mot pour toi')
const previewParticleCount = computed(() => Math.min(18, Math.ceil(
  Number(sceneSettings.value.starCount ?? sceneSettings.value.snowCount ?? 0) / 4
)))
const burstCount = computed(() => Number(sceneSettings.value.burstCount ?? 0))
let previousAnimation: IntroAnimation | undefined

const previewStyle = computed(() => ({
  '--studio-primary': settings.value.primaryColor,
  '--studio-secondary': settings.value.secondaryColor,
  '--studio-background': settings.value.backgroundColor,
  '--studio-duration': `${settings.value.duration}ms`,
  '--studio-intensity': String(settings.value.intensity / 100),
  '--crt-background': cinematicIntro.value.palette.background,
  '--crt-text': cinematicIntro.value.palette.text,
  '--crt-cyan': cinematicIntro.value.palette.cyan,
  '--crt-blue': cinematicIntro.value.palette.blue,
  '--crt-violet': cinematicIntro.value.palette.violet,
  '--crt-split': cinematicIntro.value.palette.split,
  '--crt-glitch': String(cinematicIntro.value.effects.glitch / 100),
  '--crt-rgb-split': `${cinematicIntro.value.effects.rgbSplit / 100 * 8}px`,
  '--crt-scanlines': String(cinematicIntro.value.effects.scanlines / 100),
  '--crt-distortion': String(cinematicIntro.value.effects.distortion / 100),
  '--crt-flash': String(cinematicIntro.value.effects.flash / 100),
  '--crt-letters-ms': `${cinematicIntro.value.durations.lettersMs}ms`,
  '--crt-glitch-ms': `${cinematicIntro.value.durations.glitchMs}ms`,
  '--crt-hold-ms': `${cinematicIntro.value.durations.holdMs}ms`,
  '--crt-outro-ms': `${cinematicIntro.value.durations.outroMs}ms`,
  '--crt-total-ms': `${cinematicIntro.value.durations.lettersMs + cinematicIntro.value.durations.glitchMs + cinematicIntro.value.durations.holdMs + cinematicIntro.value.durations.outroMs}ms`,
  '--crt-font': cinematicIntro.value.fontFamily === 'dm-mono' ? '"DM Mono", monospace' : '"Space Grotesk", sans-serif',
  '--crt-weight': String(cinematicIntro.value.fontWeight),
  ...introAnimationCssVariables(animation.value, settings.value.sceneSettings)
}))

function updateSettings(patch: Partial<GiftDesignSettings>) {
  settings.value = normalizeGiftDesignSettings({ ...settings.value, ...patch })
}

function updateSceneSetting(control: IntroAnimationControl, value: number) {
  updateSettings({
    sceneSettings: {
      ...settings.value.sceneSettings,
      [animation.value]: {
        ...sceneSettings.value,
        [control.key]: value
      }
    }
  })
}

function palettePreviewStyle(palette: typeof DESIGN_PALETTES[number]) {
  return {
    '--mini-primary': palette.primary,
    '--mini-secondary': palette.secondary,
    '--mini-background': palette.background
  }
}

function applyPalette(value: GiftDesignSettings['palette']) {
  const palette = DESIGN_PALETTES.find(choice => choice.value === value)
  if (!palette) return
  updateSettings({
    palette: value,
    primaryColor: palette.primary,
    secondaryColor: palette.secondary,
    backgroundColor: palette.background
  })
}

function replayPreview() {
  previewKey.value++
}

function resetDefaults() {
  settings.value = normalizeGiftDesignSettings(DEFAULT_GIFT_DESIGN_SETTINGS)
  animation.value = DEFAULT_INTRO_ANIMATION
  previewKey.value++
}

watch(
  () => [animation.value, settings.value.duration, settings.value.intensity, settings.value.particleCount, settings.value.primaryColor, settings.value.secondaryColor, settings.value.backgroundColor, settings.value.decorations, JSON.stringify(settings.value.sceneSettings), JSON.stringify(settings.value.cinematicIntro)],
  () => {
    if (!import.meta.client) return
    if (previewTimer) clearTimeout(previewTimer)
    previewTimer = setTimeout(replayPreview, 140)
  }
)

watch(animation, (value) => {
  if (value === 'crt-reveal' && previousAnimation !== 'crt-reveal') {
    settings.value.cinematicIntro.revision = Math.min(9999, settings.value.cinematicIntro.revision + 1)
  }
  previousAnimation = value
})

onBeforeUnmount(() => {
  if (previewTimer) clearTimeout(previewTimer)
})
</script>

<template>
  <section class="gift-design-studio" aria-labelledby="gift-design-heading">
    <header class="gift-design-studio__heading">
      <div>
        <p class="gift-design-studio__eyebrow">DIRECTION ARTISTIQUE</p>
        <h2 id="gift-design-heading">Composez la première scène</h2>
        <p>Réglez le mouvement et la lumière ; l’aperçu se met à jour pendant vos réglages.</p>
      </div>
      <div class="gift-design-studio__heading-actions">
        <button type="button" class="gift-design-studio__reset" @click="resetDefaults"><UIcon name="i-lucide-rotate-ccw" />Rétablir les couleurs par défaut</button>
        <span class="gift-design-studio__count"><UIcon name="i-lucide-sparkles" /> 11 scènes</span>
      </div>
    </header>

    <div class="gift-design-studio__layout">
      <div class="gift-design-studio__controls">
        <fieldset class="gift-design-studio__fieldset">
          <legend>01 · Choisir une mise en scène</legend>
          <div class="gift-design-studio__animations">
            <button
              v-for="choice in INTRO_ANIMATION_CHOICES"
              :key="choice.value"
              type="button"
              class="gift-design-studio__animation"
              :class="{ 'is-selected': animation === choice.value }"
              :aria-pressed="animation === choice.value"
              @click="animation = choice.value"
            >
              <span class="gift-design-studio__animation-icon"><UIcon :name="choice.icon" /></span>
              <span class="gift-design-studio__animation-copy"><strong>{{ choice.label }}</strong><small>{{ choice.description }}</small></span>
              <UIcon v-if="animation === choice.value" class="gift-design-studio__check" name="i-lucide-circle-check" />
            </button>
          </div>
        </fieldset>

        <fieldset class="gift-design-studio__fieldset">
          <legend>02 · Couleurs du thème</legend>
          <div class="gift-design-studio__palettes">
            <button
              v-for="palette in DESIGN_PALETTES"
              :key="palette.value"
              type="button"
              class="gift-design-studio__palette"
              :class="{ 'is-selected': settings.palette === palette.value }"
              :aria-label="`Palette ${palette.label}`"
              :aria-pressed="settings.palette === palette.value"
              @click="applyPalette(palette.value)"
            >
              <span class="gift-design-studio__palette-preview" :style="palettePreviewStyle(palette)">
                <small>UN MOT DOUX</small><strong>Bonheur</strong><i>Découvrir <UIcon name="i-lucide-arrow-right" /></i>
              </span>
              <small>{{ palette.label }}</small>
            </button>
          </div>
          <p class="gift-design-studio__palette-note">L’univers définit l’ambiance générale. Ces couleurs contrôlent les accents et les surfaces du site ; les lumières d’animation se règlent séparément.</p>
          <div class="gift-design-studio__colors">
            <label>Couleur principale<input :value="settings.primaryColor" type="color" @input="updateSettings({ primaryColor: ($event.target as HTMLInputElement).value, palette: 'custom' })"></label>
            <label>Couleur secondaire<input :value="settings.secondaryColor" type="color" @input="updateSettings({ secondaryColor: ($event.target as HTMLInputElement).value, palette: 'custom' })"></label>
            <label>Fond du site<input :value="settings.backgroundColor" type="color" @input="updateSettings({ backgroundColor: ($event.target as HTMLInputElement).value, palette: 'custom' })"></label>
          </div>
        </fieldset>

        <CinematicIntroSettingsPanel
          v-if="animation === 'crt-reveal'"
          v-model="settings.cinematicIntro"
          default-text="Un mot pour toi"
        />
        <fieldset v-else class="gift-design-studio__fieldset gift-design-studio__sliders">
          <legend>03 · Réglages — {{ selectedAnimation.label }}</legend>
            <label v-for="control in activeControls" :key="control.key" class="gift-design-studio__range">
              <span>{{ control.label }} <output>{{ sceneSettings[control.key] ?? control.defaultValue }}{{ control.unit ?? '' }}</output></span>
              <input :value="sceneSettings[control.key] ?? control.defaultValue" type="range" :min="control.min" :max="control.max" :step="control.step" @input="updateSceneSetting(control, Number(($event.target as HTMLInputElement).value))">
              <small>{{ control.description }}</small>
            </label>
            <p v-if="!activeControls.length" class="gift-design-studio__empty-controls">Cette scène privilégie une arrivée sobre ; aucun réglage d’effet n’est nécessaire.</p>
          <label class="gift-design-studio__toggle">
            <input :checked="settings.decorations" type="checkbox" @change="updateSettings({ decorations: ($event.target as HTMLInputElement).checked })">
            <span><strong>Décorations du site</strong><small>Conserver des détails subtils après l’ouverture</small></span>
          </label>
        </fieldset>
        <label v-if="animation === 'crt-reveal'" class="gift-design-studio__toggle">
          <input :checked="settings.decorations" type="checkbox" @change="updateSettings({ decorations: ($event.target as HTMLInputElement).checked })">
          <span><strong>Décorations du site</strong><small>Conserver des détails subtils après l’ouverture</small></span>
        </label>
      </div>

      <aside class="gift-design-studio__preview-wrap" aria-label="Aperçu en direct">
        <div class="gift-design-studio__preview-toolbar">
          <span><UIcon name="i-lucide-eye" /> APERÇU EN DIRECT</span>
          <div>
            <button type="button" :aria-pressed="previewDevice === 'desktop'" aria-label="Aperçu ordinateur" @click="previewDevice = 'desktop'"><UIcon name="i-lucide-monitor" /></button>
            <button type="button" :aria-pressed="previewDevice === 'mobile'" aria-label="Aperçu mobile" @click="previewDevice = 'mobile'"><UIcon name="i-lucide-smartphone" /></button>
            <button type="button" aria-label="Rejouer la scène" @click="replayPreview"><UIcon name="i-lucide-rotate-ccw" /></button>
          </div>
        </div>
        <article
          :key="previewKey"
          class="gift-design-studio__preview"
          :class="[`is-${animation}`, { 'is-mobile': previewDevice === 'mobile', 'has-decorations': settings.decorations, 'is-crt-disabled': animation === 'crt-reveal' && !cinematicIntro.enabled }]"
          :style="previewStyle"
          aria-live="polite"
        >
          <div class="gift-design-studio__preview-glow" aria-hidden="true" />
          <div v-if="settings.decorations && settings.intensity > 0 && animation === 'aurora-wave'" class="gift-design-studio__aurora" aria-hidden="true" />
          <div v-if="settings.decorations && animation === 'petal-bloom'" class="gift-design-studio__petals" aria-hidden="true">
            <i v-for="petal in sceneSettings.petalCount ?? 12" :key="petal" :style="{ '--petal-angle': `${(petal - 1) * 360 / (sceneSettings.petalCount ?? 12)}deg`, '--particle-index': petal }" />
          </div>
          <div v-if="settings.decorations && animation === 'heart-orbit'" class="gift-design-studio__orbit" aria-hidden="true">
            <UIcon v-for="heart in sceneSettings.orbitCount ?? 6" :key="heart" name="i-lucide-heart" :style="{ '--orbit-angle': `${(heart - 1) * 360 / (sceneSettings.orbitCount ?? 6)}deg`, '--particle-index': heart }" />
          </div>
          <div v-if="settings.decorations && animation === 'fireworks'" class="gift-design-studio__bursts" aria-hidden="true">
            <i v-for="burst in burstCount" :key="burst" :style="{ '--burst-index': burst, '--burst-left': `${18 + burst * 64 / (burstCount + 1)}%`, '--burst-top': `${18 + (burst * 31) % 45}%` }" />
          </div>
          <div v-if="settings.decorations && previewParticleCount > 0 && ['stardust', 'snowfall'].includes(animation)" class="gift-design-studio__particles" aria-hidden="true">
            <i
              v-for="particle in previewParticleCount"
              :key="particle"
              :style="{
                '--particle-index': particle,
                '--particle-left': `${8 + particle * 7}%`,
                '--particle-top': `${18 + (particle * 17) % 65}%`
              }"
            />
          </div>
          <div class="gift-design-studio__preview-content">
            <span class="gift-design-studio__preview-mark"><UIcon :name="selectedAnimation.icon" /></span>
            <template v-if="animation === 'crt-reveal'">
              <p class="gift-design-studio__crt-kicker">SIGNAL REÇU</p>
              <h3 class="gift-design-studio__crt-title">{{ cinematicPreviewText }}</h3>
              <p v-if="cinematicIntro.showSubtitle && cinematicIntro.subtitle" class="gift-design-studio__crt-subtitle">{{ cinematicIntro.subtitle }}</p>
            </template>
            <template v-else>
              <p>POUR QUELQU’UN D’UNIQUE</p>
              <h3>Une surprise<br><em>rien que pour toi.</em></h3>
              <span class="gift-design-studio__preview-cta">Découvrir le cadeau <UIcon name="i-lucide-arrow-right" /></span>
            </template>
          </div>
          <span class="gift-design-studio__preview-name">{{ selectedAnimation.label }}</span>
        </article>
        <p class="gift-design-studio__preview-note">Cette prévisualisation est isolée du site réel. Les réglages sont enregistrés avec le chapitre Accueil.</p>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.gift-design-studio{display:grid;gap:1.25rem;color:#eee9df}
.gift-design-studio__heading{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem}
.gift-design-studio__eyebrow{margin:0 0 .35rem;color:#0066ff;font-size:.58rem;font-weight:750;letter-spacing:.16em}
.gift-design-studio__heading h2{margin:0;font-family:var(--font-display,serif);font-size:clamp(1.25rem,3vw,1.8rem);font-weight:500}
.gift-design-studio__heading>div>p:last-child{margin:.35rem 0 0;color:#a7a6aa;font-size:.7rem;line-height:1.55}
.gift-design-studio__count{display:inline-flex;align-items:center;gap:.35rem;flex:none;padding:.45rem .6rem;border:1px solid rgba(0,102,255,.22);border-radius:99px;color:#e8d2a7;font-size:.58rem}
.gift-design-studio__count :deep(svg){width:.75rem}
.gift-design-studio__layout{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(16rem,.88fr);align-items:start;gap:1rem}
.gift-design-studio__controls{display:grid;gap:.85rem;min-width:0}
.gift-design-studio__fieldset{min-width:0;margin:0;padding:.8rem;border:1px solid rgba(115,168,255,.12);border-radius:.85rem;background:rgba(8,10,17,.26)}
.gift-design-studio__fieldset legend{padding:0 .35rem;color:#d9c99e;font-size:.62rem;font-weight:700}
.gift-design-studio__animations{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem}
.gift-design-studio__animation{display:flex;min-width:0;min-height:4.1rem;align-items:center;gap:.55rem;padding:.55rem;border:1px solid rgba(115,168,255,.1);border-radius:.65rem;background:rgba(255,255,255,.018);color:inherit;text-align:left;cursor:pointer;transition:background .18s,border-color .18s,transform .18s}
.gift-design-studio__animation:hover{transform:translateY(-1px);border-color:rgba(0,102,255,.38)}
.gift-design-studio__animation.is-selected{border-color:rgba(0,102,255,.64);background:rgba(0,102,255,.075)}
.gift-design-studio__animation-icon{display:grid;width:1.9rem;height:1.9rem;flex:none;place-items:center;border:1px solid rgba(0,102,255,.22);border-radius:.58rem;color:var(--primary-color)}
.gift-design-studio__animation-icon :deep(svg){width:.9rem}
.gift-design-studio__animation-copy{display:grid;gap:.2rem;min-width:0}
.gift-design-studio__animation-copy strong{font-size:.59rem;font-weight:650}
.gift-design-studio__animation-copy small{display:-webkit-box;overflow:hidden;color:#a3a3aa;font-size:.5rem;line-height:1.4;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.gift-design-studio__check{width:.8rem;flex:none;margin-left:auto;color:var(--primary-color)}
.gift-design-studio__palettes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45rem}
.gift-design-studio__palette{display:grid;gap:.26rem;min-width:0;padding:.28rem;border:1px solid transparent;border-radius:.55rem;background:transparent;color:#bbb7b2;cursor:pointer}
.gift-design-studio__palette.is-selected{border-color:rgba(0,102,255,.58);background:rgba(0,102,255,.055)}
.gift-design-studio__palette-preview{display:grid;min-height:4.2rem;align-content:center;justify-items:start;gap:.18rem;overflow:hidden;padding:.42rem;border:1px solid color-mix(in srgb,var(--mini-primary) 28%,transparent);border-radius:.48rem;background:radial-gradient(ellipse at 80% 10%,color-mix(in srgb,var(--mini-secondary) 28%,transparent),transparent 65%),var(--mini-background);text-align:left}
.gift-design-studio__palette-preview small{color:var(--mini-secondary);font-size:.36rem;letter-spacing:.08em}
.gift-design-studio__palette-preview strong{color:#f4eee5;font-family:var(--font-display,serif);font-size:.7rem;font-weight:500}
.gift-design-studio__palette-preview i{display:flex;align-items:center;gap:.18rem;padding:.15rem .3rem;border-radius:99px;background:var(--mini-primary);color:var(--mini-background);font-size:.38rem;font-style:normal}
.gift-design-studio__palette-preview i :deep(svg){width:.45rem}
.gift-design-studio__palette>small{overflow:hidden;font-size:.48rem;text-overflow:ellipsis;white-space:nowrap}
.gift-design-studio__palette-note{margin:.6rem 0 0;color:#929198;font-size:.52rem;line-height:1.5}
.gift-design-studio__colors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-top:.7rem}
.gift-design-studio__colors label{display:grid;gap:.32rem;color:#b4b1ad;font-size:.52rem}
.gift-design-studio__colors input{width:100%;height:2.2rem;padding:.2rem;border:1px solid rgba(115,168,255,.14);border-radius:.48rem;background:#050b18;cursor:pointer}
.gift-design-studio__sliders{display:grid;gap:.8rem}
.gift-design-studio__crt-settings{display:grid;gap:.55rem}
.gift-design-studio__crt-settings details{min-width:0;padding:.65rem;border:1px solid rgba(115,168,255,.11);border-radius:.62rem;background:rgba(0,0,0,.16)}
.gift-design-studio__crt-settings summary{color:#e9d5a9;font-size:.64rem;font-weight:700;cursor:pointer}
.gift-design-studio__crt-settings details[open] summary{margin-bottom:.7rem}
.gift-design-studio__field{display:grid;gap:.35rem;margin:.55rem 0;color:#d4d0c8;font-size:.62rem}
.gift-design-studio__field small{color:#9998a1;font-size:.55rem;line-height:1.4}
.gift-design-studio__field input,.gift-design-studio__field select{width:100%;min-height:2.25rem;padding:.5rem .6rem;border:1px solid rgba(115,168,255,.17);border-radius:.45rem;background:#081225;color:#eee9df;font:inherit}
.gift-design-studio__field input:focus,.gift-design-studio__field select:focus{outline:2px solid #0066ff;outline-offset:1px}
.gift-design-studio__crt-palette{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-top:.7rem}
.gift-design-studio__crt-palette label{display:flex;min-width:0;align-items:center;justify-content:space-between;gap:.3rem;color:#bcb8b1;font-size:.55rem}
.gift-design-studio__crt-palette input{width:1.75rem;height:1.65rem;padding:0;border:0;background:transparent;cursor:pointer}
.gift-design-studio__heading-actions{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}.gift-design-studio__reset{display:inline-flex;align-items:center;gap:.35rem;padding:.45rem .62rem;border:1px solid rgba(0,102,255,.45);border-radius:.48rem;background:rgba(0,102,255,.08);color:#73a8ff;font-size:.58rem;cursor:pointer}.gift-design-studio__reset:hover{background:rgba(0,102,255,.16)}.gift-design-studio__reset :deep(svg){width:.8rem}
.gift-design-studio__audio{width:100%;height:2.35rem;margin-top:.45rem}
.gift-design-studio__range{display:grid;gap:.28rem}
.gift-design-studio__range>span{display:flex;justify-content:space-between;gap:.5rem;color:#ddd7cb;font-size:.58rem}
.gift-design-studio__range output{color:var(--ink);font-variant-numeric:tabular-nums}
.gift-design-studio__range input{width:100%;accent-color:#0066ff}
.gift-design-studio__range>small,.gift-design-studio__toggle small{color:#929198;font-size:.5rem}
.gift-design-studio__empty-controls{margin:0;color:#aaa7a2;font-size:.58rem;line-height:1.5}
.gift-design-studio__toggle{display:flex;align-items:center;gap:.6rem;padding-top:.7rem;border-top:1px solid rgba(115,168,255,.1);cursor:pointer}
.gift-design-studio__toggle input{width:1rem;height:1rem;accent-color:#0066ff}
.gift-design-studio__toggle span{display:grid;gap:.15rem}
.gift-design-studio__toggle strong{font-size:.57rem;font-weight:650}
.gift-design-studio__preview-wrap{position:sticky;top:1rem;display:grid;gap:.55rem;min-width:0}
.gift-design-studio__preview-toolbar{display:flex;align-items:center;justify-content:space-between;gap:.4rem}
.gift-design-studio__preview-toolbar>span,.gift-design-studio__preview-toolbar>div{display:flex;align-items:center;gap:.35rem}
.gift-design-studio__preview-toolbar>span{color:#a5a3a5;font-size:.5rem;font-weight:700;letter-spacing:.1em}
.gift-design-studio__preview-toolbar>span :deep(svg){width:.72rem;color:var(--primary-color)}
.gift-design-studio__preview-toolbar button{display:grid;width:1.9rem;height:1.9rem;place-items:center;border:1px solid rgba(115,168,255,.13);border-radius:.5rem;background:#050b18;color:#c9c5bd;cursor:pointer}
.gift-design-studio__preview-toolbar button[aria-pressed=true]{border-color:rgba(0,102,255,.5);color:var(--primary-color)}
.gift-design-studio__preview-toolbar button :deep(svg){width:.85rem}
.gift-design-studio__preview{position:relative;display:grid;min-height:24rem;place-items:center;overflow:hidden;padding:1.5rem;border:1px solid color-mix(in srgb,var(--studio-primary) 38%,transparent);border-radius:1rem;background:radial-gradient(ellipse at 50% 43%,color-mix(in srgb,var(--studio-secondary) 15%,transparent),transparent 62%),var(--studio-background);box-shadow:0 20px 60px rgba(0,0,0,.26);isolation:isolate;transition:width .2s,min-height .2s,background-color .2s}
.gift-design-studio__preview.is-mobile{width:min(100%,17rem);min-height:28rem;justify-self:center;border-radius:1.7rem}
.gift-design-studio__preview-glow{position:absolute;z-index:-1;width:75%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--studio-primary) 22%,transparent),transparent 68%);filter:blur(calc(12px + 24px * var(--studio-intensity)));animation:design-glow var(--studio-duration) ease-in-out both}
.gift-design-studio__aurora{position:absolute;inset:-14%;background:linear-gradient(115deg,transparent 22%,color-mix(in srgb,var(--studio-primary) 24%,transparent) 46%,color-mix(in srgb,var(--studio-secondary) 22%,transparent) 56%,transparent 76%);filter:blur(24px);mix-blend-mode:screen;animation:design-aurora var(--studio-duration) ease-out both}
.gift-design-studio__petals i{position:absolute;top:50%;left:50%;width:.68rem;height:1.2rem;margin:-.6rem 0 0 -.34rem;border-radius:75% 15% 75% 15%;background:linear-gradient(145deg,var(--studio-secondary),var(--studio-primary));opacity:0;animation:design-petal var(--studio-duration) cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--particle-index)*25ms)}
.gift-design-studio__orbit :deep(svg){position:absolute;top:50%;left:50%;width:1rem;margin:-.5rem 0 0 -.5rem;color:var(--studio-secondary);fill:color-mix(in srgb,var(--studio-secondary) 24%,transparent);opacity:0;animation:design-orbit-heart var(--studio-duration) ease-out both;animation-delay:calc(var(--particle-index)*45ms)}
.gift-design-studio__preview-content{display:grid;justify-items:center;gap:.8rem;text-align:center;animation:design-intro var(--studio-duration) cubic-bezier(.18,.75,.22,1) both}
.gift-design-studio__preview-mark{display:grid;width:3rem;height:3rem;place-items:center;border:1px solid color-mix(in srgb,var(--studio-primary) 45%,transparent);border-radius:50%;color:var(--studio-primary);box-shadow:0 0 2rem color-mix(in srgb,var(--studio-primary) 20%,transparent)}
.gift-design-studio__preview-mark :deep(svg){width:1.2rem}
.gift-design-studio__preview-content>p{margin:0;color:var(--studio-secondary);font-size:.48rem;letter-spacing:.18em}
.gift-design-studio__preview-content h3{margin:0;color:#f4eee5;font:500 clamp(1.5rem,3vw,2rem)/1.04 var(--font-display,serif);letter-spacing:-.04em}
.gift-design-studio__preview-content h3 em{color:var(--studio-primary);font-weight:500}
.gift-design-studio__preview-cta{display:flex;align-items:center;gap:.35rem;padding:.5rem .75rem;border:1px solid color-mix(in srgb,var(--studio-primary) 35%,transparent);border-radius:99px;color:#f1e5cd;font-size:.52rem}
.gift-design-studio__preview-cta :deep(svg){width:.7rem}
.gift-design-studio__preview-name{position:absolute;right:.7rem;bottom:.65rem;color:rgba(255,255,255,.48);font-size:.48rem;letter-spacing:.08em}
.gift-design-studio__particles{position:absolute;inset:0;pointer-events:none}
.gift-design-studio__particles i{position:absolute;top:var(--particle-top);left:var(--particle-left);width:.22rem;height:.22rem;border-radius:50%;background:var(--studio-primary);box-shadow:0 0 1rem var(--studio-primary);animation:design-particle var(--studio-duration) ease-out both;animation-delay:calc(var(--particle-index)*35ms)}
.gift-design-studio__preview.is-crt-reveal{border-color:color-mix(in srgb,var(--crt-cyan) 45%,transparent);background:radial-gradient(ellipse at 50% 45%,color-mix(in srgb,var(--crt-blue) 16%,transparent),transparent 64%),var(--crt-background);color:var(--crt-text)}
.gift-design-studio__preview.is-crt-reveal::before{position:absolute;inset:0;z-index:2;content:"";pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0 3px,color-mix(in srgb,var(--crt-cyan) 35%,transparent) 4px);mix-blend-mode:screen;opacity:var(--crt-scanlines);animation:design-scan var(--crt-glitch-ms) linear var(--crt-letters-ms) both}
.gift-design-studio__preview.is-crt-reveal::after{position:absolute;inset:0;z-index:2;content:"";pointer-events:none;background:linear-gradient(180deg,var(--crt-text),transparent 65%);mix-blend-mode:screen;opacity:0;animation:design-crt-flash var(--crt-outro-ms) ease-out calc(var(--crt-letters-ms) + var(--crt-glitch-ms) + var(--crt-hold-ms)) both}
.gift-design-studio__preview.is-crt-reveal .gift-design-studio__preview-content{animation:design-crt var(--crt-total-ms) steps(12,end) both}
.gift-design-studio__preview.is-crt-reveal .gift-design-studio__preview-mark{border-color:color-mix(in srgb,var(--crt-cyan) 55%,transparent);color:var(--crt-cyan)}
.gift-design-studio__preview.is-crt-reveal .gift-design-studio__preview-content>p:first-of-type{color:var(--crt-cyan);font-family:var(--crt-font);letter-spacing:.12em}
.gift-design-studio__crt-title{max-width:100%;margin:0;color:var(--crt-text);font-family:var(--crt-font);font-size:clamp(1.1rem,4vw,2rem);font-weight:var(--crt-weight);line-height:1.15;text-wrap:balance;text-shadow:0 0 calc(15px * var(--crt-glitch)) color-mix(in srgb,var(--crt-cyan) 50%,transparent),var(--crt-rgb-split) 0 var(--crt-split),calc(var(--crt-rgb-split) * -1) 0 var(--crt-blue)}
.gift-design-studio__crt-subtitle{max-width:22rem;color:var(--crt-cyan);font-family:var(--crt-font);font-size:.65rem;letter-spacing:.08em}
.gift-design-studio__preview.is-crt-disabled .gift-design-studio__preview-content,.gift-design-studio__preview.is-crt-disabled::before,.gift-design-studio__preview.is-crt-disabled::after{animation:none}
.gift-design-studio__preview.is-paper-unfold .gift-design-studio__preview-content{transform-origin:top;animation:design-unfold var(--studio-duration) cubic-bezier(.18,.75,.22,1) both}
.gift-design-studio__preview.is-paper-unfold .gift-design-studio__preview-content{box-shadow:0 1.2rem 2.4rem color-mix(in srgb,var(--studio-primary) var(--scene-paper-depth,48%),transparent)}
.gift-design-studio__preview.is-aurora-wave{background-image:linear-gradient(125deg,transparent 28%,color-mix(in srgb,var(--studio-secondary) 20%,transparent),transparent 72%),radial-gradient(ellipse at 50% 35%,color-mix(in srgb,var(--studio-primary) 15%,transparent),transparent 62%)}
.gift-design-studio__preview.is-aurora-wave .gift-design-studio__preview-glow{width:var(--scene-wave-width,82%);filter:blur(24px) opacity(var(--scene-wave-glow,.62));animation:design-aurora var(--studio-duration) ease-in-out both}
.gift-design-studio__preview.is-petal-bloom .gift-design-studio__preview-mark{animation:design-bloom var(--studio-duration) cubic-bezier(.2,.8,.2,1) both}
.gift-design-studio__preview.is-petal-bloom .gift-design-studio__preview-mark{scale:var(--scene-bloom-scale,1.12)}
.gift-design-studio__preview.is-heart-orbit .gift-design-studio__preview-mark{animation:design-orbit var(--studio-duration) ease-out both}
.gift-design-studio__preview.is-heart-orbit .gift-design-studio__orbit :deep(svg){animation-name:design-orbit-heart;--studio-intensity:1}
.gift-design-studio__preview.is-fireworks .gift-design-studio__preview-glow{animation:design-fireworks var(--studio-duration) ease-out both}
.gift-design-studio__preview.is-cinematic-seal .gift-design-studio__preview-mark{transform:scale(var(--scene-seal-scale,1))}
.gift-design-studio__preview.is-cinematic-seal .gift-design-studio__preview-content{animation-name:design-seal-reveal}
.gift-design-studio__preview.is-soft-focus .gift-design-studio__preview-content{filter:blur(var(--scene-focus-blur,12px))}
.gift-design-studio__preview.is-soft-focus .gift-design-studio__preview-glow{filter:blur(24px) opacity(var(--scene-glow-strength,.54))}
.gift-design-studio__preview.is-stardust .gift-design-studio__preview-content{animation:design-stardust var(--studio-duration) ease-out both}
.gift-design-studio__preview.is-soft-focus .gift-design-studio__preview-content{animation:design-focus var(--studio-duration) ease-out both}
.gift-design-studio__preview.is-snowfall .gift-design-studio__particles i{animation-name:design-snow}
.gift-design-studio__preview.is-snowfall .gift-design-studio__particles i{transform:translateX(var(--scene-wind-direction,12%))}
.gift-design-studio__preview.is-stardust .gift-design-studio__particles i{animation-name:design-particle;--scene-drift-distance:var(--scene-drift-distance,42px)}
.gift-design-studio__preview.is-fireworks .gift-design-studio__bursts{position:absolute;inset:0;pointer-events:none}
.gift-design-studio__bursts i{position:absolute;top:var(--burst-top);left:var(--burst-left);width:1.1rem;height:1.1rem;border:1px solid color-mix(in srgb,var(--studio-primary) 82%,white);border-radius:50%;box-shadow:0 0 1.6rem var(--studio-primary);animation:design-burst var(--studio-duration) ease-out both;animation-delay:calc(var(--burst-index)*100ms)}
.gift-design-studio__preview.is-none .gift-design-studio__preview-content{animation:none}
.gift-design-studio__preview-note{margin:0;color:#94929a;font-size:.5rem;line-height:1.45}
@keyframes design-intro{from{opacity:0;transform:translateY(calc(18px * var(--studio-intensity))) scale(calc(1 - .06 * var(--studio-intensity)));filter:blur(calc(12px * var(--studio-intensity)))}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes design-seal-reveal{from{opacity:0;transform:translateY(var(--scene-reveal-distance,24px)) scale(.94);filter:blur(10px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
@keyframes design-glow{from{opacity:0;transform:scale(.7)}45%{opacity:1}to{opacity:.45;transform:scale(1)}}
@keyframes design-particle{from{opacity:0;transform:translateY(1.3rem) scale(.4)}40%{opacity:1}to{opacity:0;transform:translateY(var(--scene-drift-distance,-42px)) scale(1.3)}}
@keyframes design-crt{0%{opacity:0;transform:scaleY(.02);filter:brightness(2.2) blur(2px)}12%{opacity:1;transform:scaleY(1.04)}24%{transform:scaleY(.96)}100%{opacity:1;transform:none;filter:none}}
@keyframes design-scan{0%{transform:translateY(-45%);opacity:0}15%,85%{opacity:var(--crt-scanlines)}100%{transform:translateY(45%);opacity:0}}
@keyframes design-crt-flash{0%{opacity:0}18%{opacity:calc(var(--crt-flash) * .36)}100%{opacity:0}}
@keyframes design-unfold{from{opacity:0;transform:perspective(800px) rotateX(calc(0deg - var(--scene-fold-angle,48deg))) scaleY(.55)}to{opacity:1;transform:none}}
@keyframes design-aurora{from{opacity:0;transform:translateX(-30%) scale(.75)}to{opacity:1;transform:translateX(15%) scale(1.15)}}
@keyframes design-bloom{from{opacity:0;transform:scale(.2) rotate(-25deg)}70%{transform:scale(1.14) rotate(5deg)}to{opacity:1;transform:scale(1)}}
@keyframes design-orbit{from{opacity:0;transform:rotate(-35deg) scale(.65)}to{opacity:1;transform:rotate(0) scale(1)}}
@keyframes design-fireworks{0%{opacity:0;transform:scale(.45)}55%{opacity:1;transform:scale(1.18)}100%{opacity:.45;transform:scale(var(--scene-spark-spread,1))}}
@keyframes design-burst{0%{opacity:0;transform:scale(.1)}35%{opacity:.9}100%{opacity:0;transform:scale(var(--scene-spark-spread,1))}}
@keyframes design-stardust{from{opacity:0;transform:translateY(1.5rem);filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes design-focus{from{opacity:.2;filter:blur(var(--scene-focus-blur,12px))}to{opacity:1;filter:blur(0)}}
@keyframes design-snow{from{opacity:0;transform:translateX(var(--scene-wind-direction,12%)) translateY(-1.5rem)}45%{opacity:.9}to{opacity:0;transform:translateX(var(--scene-wind-direction,12%)) translateY(2rem)}}
@keyframes design-petal{0%{opacity:0;transform:rotate(var(--petal-angle)) translateY(0) scale(.25)}55%{opacity:.9}100%{opacity:.55;transform:rotate(var(--petal-angle)) translateY(-8rem) scale(1)}}
@keyframes design-orbit-heart{0%{opacity:0;transform:rotate(var(--orbit-angle)) translateX(3rem) scale(.4)}70%{opacity:.9}100%{opacity:.7;transform:rotate(var(--orbit-angle)) translateX(var(--scene-orbit-radius,80px)) scale(1)}}
@media(max-width:900px){.gift-design-studio__layout{grid-template-columns:1fr}.gift-design-studio__preview-wrap{position:static;grid-row:1}.gift-design-studio__preview{min-height:19rem}}
@media(max-width:560px){.gift-design-studio__heading{flex-direction:column}.gift-design-studio__animations{grid-template-columns:1fr}.gift-design-studio__palettes{grid-template-columns:repeat(2,minmax(0,1fr))}.gift-design-studio__preview.is-mobile{width:min(100%,16rem);min-height:24rem}.gift-design-studio__colors,.gift-design-studio__crt-palette{grid-template-columns:1fr}.gift-design-studio__preview-wrap{width:100%}.gift-design-studio__preview{width:100%;min-width:0}.gift-design-studio__crt-settings{min-width:0}.gift-design-studio__crt-settings details{width:100%}}
@media(prefers-reduced-motion:reduce){.gift-design-studio__preview :deep(*),.gift-design-studio__preview::before{animation-duration:.01ms!important;animation-iteration-count:1!important}}
</style>

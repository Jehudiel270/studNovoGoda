<script setup lang="ts">
/**
 * Dashboard — panneau « Introduction cinématique ».
 * Se branche dans l'onglet Réglages d'admin.vue : <CinematicIntroSettingsPanel v-model="siteSettings.cinematicIntro" />
 * Il modifie l'objet réactif du formulaire ; l'enregistrement reste celui du bouton « Enregistrer les réglages »
 * (PUT /api/admin/settings, protégé par session admin + jeton CSRF).
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import CinematicIntro from './CinematicIntro.vue';
import { buildCinematicTimeline } from '../composables/useCinematicIntro';
import {
  cinematicIntroAudioSources,
  cinematicIntroFonts,
  cinematicIntroFrequencies,
  cinematicIntroLimits as limits,
  cinematicIntroWeights,
  cloneCinematicIntroSettings,
  isValidCinematicIntroAudioPath,
  sanitizeCinematicIntroSettings,
  type CinematicIntroSettings,
} from '#shared/cinematic-intro';

const props = withDefaults(defineProps<{ defaultText?: string }>(), { defaultText: '' });
const model = defineModel<CinematicIntroSettings>({ required: true });

interface NumberField { key: string; label: string; unit: string; min: number; max: number; step: number }
const durationFields: NumberField[] = [
  { key: 'lettersMs', label: 'Apparition des lettres', unit: 'ms', ...limits.lettersMs },
  { key: 'glitchMs', label: 'Glitch numérique', unit: 'ms', ...limits.glitchMs },
  { key: 'holdMs', label: 'Maintien du nom stabilisé', unit: 'ms', ...limits.holdMs },
  { key: 'outroMs', label: 'Transition CRT finale', unit: 'ms', ...limits.outroMs },
];
const effectFields: NumberField[] = [
  { key: 'rgbSplit', label: 'Séparation RVB', unit: '%', ...limits.percent },
  { key: 'distortion', label: 'Distorsions et découpes', unit: '%', ...limits.percent },
  { key: 'scanlines', label: 'Scanlines CRT', unit: '%', ...limits.percent },
  { key: 'flash', label: 'Flashs lumineux (0 = aucun)', unit: '%', ...limits.percent },
];
const paletteFields: { key: keyof CinematicIntroSettings['palette']; label: string }[] = [
  { key: 'background', label: 'Fond' },
  { key: 'text', label: 'Texte' },
  { key: 'cyan', label: 'Cyan' },
  { key: 'blue', label: 'Bleu' },
  { key: 'violet', label: 'Violet' },
  { key: 'split', label: 'Magenta (RVB)' },
];

const durations = computed(() => model.value.durations as unknown as Record<string, number>);
const effects = computed(() => model.value.effects as unknown as Record<string, number>);

/** Borne les valeurs saisies (aucun nombre négatif, aucune durée extrême) — le serveur revalide de toute façon. */
function normalize() {
  const clean = sanitizeCinematicIntroSettings(model.value);
  const { preset, customSrc } = model.value.audio; // le chemin audio reste tel que saisi : l'erreur est affichée, pas masquée
  Object.assign(model.value, { ...clean, text: model.value.text.trim() ? clean.text : '', audio: { ...clean.audio, preset, customSrc } });
}

/* ------------------------------ Résumé de durée ------------------------------ */
const timeline = computed(() => buildCinematicTimeline(sanitizeCinematicIntroSettings(model.value)));
const totalSeconds = computed(() => (timeline.value.totalMs / 1000).toFixed(2).replace('.', ','));
const syncNote = computed(() => {
  if (model.value.audio.preset === 'custom') return 'Fichier personnalisé : repères génériques proportionnels, lecture depuis le début, fondu de sortie à la fin du glitch.';
  const span = cinematicIntroAudioSources[model.value.audio.preset === 'source' ? 'source' : 'short'].spanMs;
  const delta = model.value.durations.glitchMs - span;
  if (Math.abs(delta) <= 80) return `Durée calée sur le son (≈ ${(span / 1000).toFixed(2).replace('.', ',')} s) : le son démarre avec le glitch.`;
  return delta > 0
    ? `Glitch plus long que le son : le son démarre ${delta} ms après le début du glitch (montée visuelle silencieuse) pour que son arrêt net coïncide avec la stabilisation.`
    : `Glitch plus court que le son : les ${-delta} premières ms du fichier sont sautées (jamais d’accélération) pour garder l’arrêt net synchronisé.`;
});

/* ------------------------------------ Audio ------------------------------------ */
const resolvedSrc = computed(() => {
  const { preset, customSrc } = model.value.audio;
  if (preset === 'custom') return isValidCinematicIntroAudioPath(customSrc) ? customSrc : '';
  return cinematicIntroAudioSources[preset === 'source' ? 'source' : 'short'].src;
});
const customError = computed(() => {
  const { preset, customSrc } = model.value.audio;
  if (preset !== 'custom') return '';
  if (!customSrc) return 'Saisis un chemin local, par exemple /audio/mon-son.mp3.';
  return isValidCinematicIntroAudioPath(customSrc) ? '' : 'Chemin invalide : utilise un fichier de public/audio (mp3, ogg, wav, m4a, webm), sans URL externe. À l’enregistrement, la version courte sera utilisée.';
});
const availability = ref<'idle' | 'checking' | 'ok' | 'missing' | 'error'>('idle');
const audioMessage = ref('');
let checkTimer = 0;
async function checkAvailability() {
  const src = resolvedSrc.value;
  if (!src) { availability.value = 'idle'; return; }
  availability.value = 'checking';
  try {
    const response = await fetch(src, { method: 'HEAD', cache: 'no-store' });
    availability.value = response.ok ? 'ok' : 'missing';
  } catch (error) {
    console.error('Impossible de vérifier la disponibilité du fichier audio CRT.', error);
    availability.value = 'error';
  }
}
watch(resolvedSrc, () => { window.clearTimeout(checkTimer); checkTimer = window.setTimeout(checkAvailability, 350); });

let sample: HTMLAudioElement | null = null;
const samplePlaying = ref(false);
function stopSample() {
  if (sample) { sample.pause(); sample.removeAttribute('src'); sample.load(); }
  sample = null;
  samplePlaying.value = false;
}
function toggleSample() {
  if (samplePlaying.value) { stopSample(); return; }
  audioMessage.value = '';
  const src = resolvedSrc.value;
  if (!src) { audioMessage.value = 'Aucun fichier audio valide à écouter.'; return; }
  const audio = new Audio(src);
  audio.volume = Math.min(1, Math.max(0, model.value.audio.volume / 100));
  audio.addEventListener('ended', stopSample, { once: true });
  audio.addEventListener('error', () => { audioMessage.value = `Fichier introuvable ou illisible : ${src}`; stopSample(); }, { once: true });
  sample = audio;
  samplePlaying.value = true;
  audio.play().catch((error: { name?: string }) => {
    audioMessage.value = error?.name === 'NotAllowedError' ? 'Le navigateur a bloqué la lecture : clique de nouveau sur « Écouter ».' : 'Lecture impossible pour ce fichier.';
    stopSample();
  });
}

/* ------------------------------ Actions du panneau ------------------------------ */
const previewing = ref(false);
const previewSettings = ref<CinematicIntroSettings>(cloneCinematicIntroSettings());
function startPreview() {
  stopSample();
  normalize();
  // Capture des valeurs du FORMULAIRE (même non enregistrées). Ne touche ni la fréquence ni la session.
  previewSettings.value = sanitizeCinematicIntroSettings({ ...model.value, text: model.value.text || props.defaultText || 'Un mot pour toi', enabled: true });
  previewing.value = true;
}
const notice = ref('');
function restoreDefaults() {
  if (!window.confirm('Restaurer les valeurs par défaut de l’introduction cinématique ?\n\nTes réglages actuels de l’intro seront remplacés dans le formulaire (ils ne sont enregistrés qu’en cliquant sur « Enregistrer les réglages »).')) return;
  stopSample();
  const revision = model.value.revision; // conserver la révision évite de rejouer l'intro à tout le monde
  Object.assign(model.value, { ...cloneCinematicIntroSettings(), text: '', revision });
  notice.value = 'Valeurs par défaut restaurées dans le formulaire. Pense à enregistrer.';
}
function resetForAllVisitors() {
  model.value.revision = Math.min(limits.revision.max, model.value.revision + 1);
  notice.value = 'Tous les visiteurs reverront l’intro après l’enregistrement des réglages.';
}

onMounted(() => { void checkAvailability(); });
onBeforeUnmount(() => { stopSample(); window.clearTimeout(checkTimer); });
</script>

<template>
  <section class="cinematic-intro-settings" aria-labelledby="cin-set-title">
    <h2 id="cin-set-title">Introduction cinématique du site public</h2>
    <p class="muted">Lettres une à une, glitch numérique synchronisé avec le son, puis extinction CRT. Durée totale actuelle : <strong>≈ {{ totalSeconds }} s</strong>. Jamais affichée dans <code>/admin</code>.</p>

    <!-- Activation et fréquence -->
    <fieldset class="cin-set-group">
      <legend>Activation et fréquence</legend>
      <div class="public-backdrop-controls">
        <label class="backdrop-toggle-option"><input v-model="model.enabled" type="checkbox"><span>Activer l’introduction</span><small>Décochée : le site s’affiche directement, sans overlay.</small></label>
        <label class="backdrop-toggle-option"><input v-model="model.replayButton" type="checkbox"><span>Bouton « Rejouer l’intro »</span><small>Discret, sur le site ; fonctionne aussi quand l’intro automatique est désactivée.</small></label>
      </div>
      <div class="cin-set-fields">
        <div class="field"><label for="cin-frequency">Fréquence d’affichage</label>
          <select id="cin-frequency" v-model="model.frequency"><option v-for="f in cinematicIntroFrequencies" :key="f.value" :value="f.value">{{ f.label }}</option></select>
          <small class="muted">{{ cinematicIntroFrequencies.find((f) => f.value === model.frequency)?.hint }}</small>
        </div>
        <div class="field"><label for="cin-reduced">Si le visiteur demande moins d’animations</label>
          <select id="cin-reduced" v-model="model.reducedMotion"><option value="skip">Révéler le site immédiatement</option><option value="minimal">Afficher le nom en statique, bref</option></select>
        </div>
        <div class="field"><label>Visiteurs ayant déjà vu l’intro</label>
          <button class="button secondary" type="button" @click="resetForAllVisitors"><UIcon name="i-lucide-rotate-ccw" /> Faire revoir l’intro à tous</button>
          <small class="muted">Révision n°{{ model.revision }} — s’applique après l’enregistrement.</small>
        </div>
      </div>
    </fieldset>

    <!-- Identité -->
    <fieldset class="cin-set-group">
      <legend>Identité</legend>
      <div class="cin-set-fields">
        <div class="field full"><label for="cin-text">Texte principal (indépendant du nom de profil)</label>
          <input id="cin-text" v-model="model.text" type="text" :maxlength="limits.text.max" autocomplete="off" @change="normalize">
        </div>
        <div class="field"><label for="cin-font">Police</label>
          <select id="cin-font" v-model="model.fontFamily"><option v-for="f in cinematicIntroFonts" :key="f.value" :value="f.value">{{ f.label }}</option></select>
        </div>
        <div class="field"><label for="cin-weight">Graisse</label>
          <select id="cin-weight" v-model.number="model.fontWeight"><option v-for="w in cinematicIntroWeights" :key="w" :value="w">{{ w }}</option></select>
        </div>
        <label class="backdrop-toggle-option"><input v-model="model.showSubtitle" type="checkbox"><span>Texte secondaire</span><small>Petite ligne technique sous le nom.</small></label>
        <div v-if="model.showSubtitle" class="field"><label for="cin-sub">Texte secondaire</label>
          <input id="cin-sub" v-model="model.subtitle" type="text" :maxlength="limits.subtitle.max" autocomplete="off" @change="normalize">
        </div>
      </div>
    </fieldset>

    <!-- Durées -->
    <fieldset class="cin-set-group">
      <legend>Durées</legend>
      <div class="cin-set-ranges">
        <div v-for="f in durationFields" :key="f.key" class="cin-set-range">
          <label :for="`cin-d-${f.key}`">{{ f.label }}</label>
          <div class="cin-set-range-row">
            <input v-model.number="durations[f.key]" type="range" :min="f.min" :max="f.max" :step="f.step" :aria-label="`${f.label} (curseur)`">
            <span class="cin-set-num"><input :id="`cin-d-${f.key}`" v-model.number="durations[f.key]" type="number" :min="f.min" :max="f.max" :step="f.step" @change="normalize"><em>{{ f.unit }}</em></span>
          </div>
        </div>
      </div>
      <small class="muted cin-set-sync">{{ syncNote }}</small>
    </fieldset>

    <!-- Effets -->
    <fieldset class="cin-set-group">
      <legend>Effets visuels</legend>
      <div class="cin-set-ranges">
        <div class="cin-set-range">
          <label for="cin-e-glitch">Intensité du glitch</label>
          <div class="cin-set-range-row">
            <input v-model.number="model.effects.glitch" type="range" :min="limits.percent.min" :max="limits.percent.max" :step="limits.percent.step" aria-label="Intensité du glitch (curseur)">
            <span class="cin-set-num"><input id="cin-e-glitch" v-model.number="model.effects.glitch" type="number" min="0" max="100" step="5" @change="normalize"><em>%</em></span>
          </div>
        </div>
      </div>
      <details class="cin-set-advanced">
        <summary>Réglages avancés des effets et palette</summary>
        <div class="cin-set-ranges">
          <div v-for="f in effectFields" :key="f.key" class="cin-set-range">
            <label :for="`cin-e-${f.key}`">{{ f.label }}</label>
            <div class="cin-set-range-row">
              <input v-model.number="effects[f.key]" type="range" :min="f.min" :max="f.max" :step="f.step" :aria-label="`${f.label} (curseur)`">
              <span class="cin-set-num"><input :id="`cin-e-${f.key}`" v-model.number="effects[f.key]" type="number" :min="f.min" :max="f.max" :step="f.step" @change="normalize"><em>{{ f.unit }}</em></span>
            </div>
          </div>
        </div>
        <div class="cin-set-palette">
          <label v-for="c in paletteFields" :key="c.key"><span>{{ c.label }}</span><input v-model="model.palette[c.key]" type="color" :aria-label="`Couleur : ${c.label}`"><code>{{ model.palette[c.key] }}</code></label>
        </div>
        <button class="button secondary" type="button" @click="Object.assign(model.palette, cloneCinematicIntroSettings().palette)">Palette du site par défaut</button>
      </details>
    </fieldset>

    <!-- Audio -->
    <fieldset class="cin-set-group">
      <legend>Audio</legend>
      <div class="public-backdrop-controls">
        <label class="backdrop-toggle-option"><input v-model="model.audio.enabled" type="checkbox"><span>Activer le son</span><small>Désactivé : l’animation visuelle reste identique, sans son.</small></label>
        <div class="cin-set-range">
          <label for="cin-volume">Volume</label>
          <div class="cin-set-range-row">
            <input v-model.number="model.audio.volume" type="range" :min="limits.volume.min" :max="limits.volume.max" :step="limits.volume.step" aria-label="Volume (curseur)">
            <span class="cin-set-num"><input id="cin-volume" v-model.number="model.audio.volume" type="number" min="0" max="100" step="5" @change="normalize"><em>%</em></span>
          </div>
        </div>
      </div>
      <div class="cin-set-fields">
        <div class="field"><label for="cin-preset">Fichier audio</label>
          <select id="cin-preset" v-model="model.audio.preset">
            <option value="short">{{ cinematicIntroAudioSources.short.label }}</option>
            <option value="source">{{ cinematicIntroAudioSources.source.label }}</option>
            <option value="custom">Autre fichier de public/audio…</option>
          </select>
        </div>
        <div v-if="model.audio.preset === 'custom'" class="field"><label for="cin-custom">Chemin local du fichier</label>
          <input id="cin-custom" v-model.trim="model.audio.customSrc" type="text" placeholder="/audio/mon-son.mp3" autocomplete="off" spellcheck="false">
          <small v-if="customError" class="cin-set-error" role="alert">{{ customError }}</small>
        </div>
        <div class="field"><label>Aperçu</label>
          <div class="cin-set-inline">
            <button class="button secondary" type="button" :disabled="!resolvedSrc" @click="toggleSample"><UIcon :name="samplePlaying ? 'i-lucide-square' : 'i-lucide-volume-2'" /> {{ samplePlaying ? 'Arrêter' : 'Écouter' }}</button>
            <span class="cin-set-status" :data-state="availability" role="status">
              {{ availability === 'ok' ? 'Fichier disponible' : availability === 'missing' ? 'Fichier introuvable sur le serveur' : availability === 'error' ? 'Vérification impossible' : availability === 'checking' ? 'Vérification…' : '' }}
            </span>
          </div>
          <small v-if="audioMessage" class="cin-set-error" role="alert">{{ audioMessage }}</small>
        </div>
      </div>
    </fieldset>

    <!-- Actions -->
    <div class="cin-set-actions">
      <button class="button" type="button" @click="startPreview"><UIcon name="i-lucide-play" /> Prévisualiser l’introduction</button>
      <button class="button secondary" type="button" @click="restoreDefaults"><UIcon name="i-lucide-rotate-ccw" /> Restaurer les valeurs par défaut</button>
      <span v-if="notice" class="muted" role="status">{{ notice }}</span>
    </div>

    <CinematicIntro v-if="previewing" preview :settings="previewSettings" @done="previewing = false" />
  </section>
</template>

<style scoped>
.cinematic-intro-settings{display:grid;gap:1rem;padding:.9rem;border:1px solid var(--line);border-radius:.8rem;background:var(--panel);color:var(--ink)}
.cinematic-intro-settings h2{margin:0;color:var(--ink);font-size:.95rem;font-weight:650}
.cinematic-intro-settings>p{margin:0;color:var(--muted);font-size:.65rem;line-height:1.55}
.cin-set code{font-family:ui-monospace,Consolas,monospace;color:var(--primary-color)}
.cin-set-group{display:grid;gap:.8rem;min-width:0;margin:0;padding:.75rem;border:1px solid var(--line);border-radius:.65rem}
.cin-set-group>legend{padding:0 .35rem;color:var(--primary-color);font-size:.62rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.cin-set-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:.75rem;align-items:start}
.cin-set-fields .full{grid-column:1/-1}
.cin-set-fields .field{display:grid;gap:.35rem;color:var(--ink);font-size:.62rem}
.cin-set-fields .field input,.cin-set-fields .field select{width:100%;min-height:2.2rem;padding:.45rem .55rem;border:1px solid var(--line);border-radius:.4rem;background:var(--field-background);color:var(--ink);font:inherit}
.cin-set-fields .field small{color:var(--muted);font-size:.56rem;line-height:1.45}
.cin-set-ranges{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:.75rem 1rem}
.cin-set-range{display:grid;gap:.35rem;min-width:0;font-size:.62rem}
.cin-set-range>label{color:var(--muted);font-size:.59rem}
.cin-set-range-row{display:flex;align-items:center;gap:.6rem}
.cin-set-range-row input[type=range]{flex:1;min-width:0;accent-color:var(--primary-color)}
.cin-set-num{display:inline-flex;align-items:center;gap:.2rem}
.cin-set-num input{width:4.2rem;min-height:2rem;padding:.25rem;border:1px solid var(--line);border-radius:.35rem;background:var(--field-background);color:var(--ink);text-align:right}
.cin-set-num em{color:var(--muted);font-size:.55rem;font-style:normal}
.cin-set-sync{color:var(--muted);font-size:.57rem;line-height:1.5}
.cin-set-advanced{display:grid;gap:.7rem;padding-top:.65rem;border-top:1px dashed rgba(115,168,255,.16)}
.cin-set-advanced>summary{color:var(--primary-color);font-size:.6rem;cursor:pointer}
.cin-set-palette{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.5rem}
.cin-set-palette label{display:grid;grid-template-columns:1fr 2rem;align-items:center;gap:.2rem .5rem;color:var(--muted);font-size:.56rem}
.cin-set-palette input[type=color]{width:2rem;height:1.7rem;padding:0;border:0;background:transparent;cursor:pointer}
.cin-set-palette code{grid-column:1/-1;font-size:.55rem}
.cin-set-inline{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem}
.cin-set-status{color:var(--muted);font-size:.58rem}
.cin-set-status[data-state=ok]{color:var(--green)}
.cin-set-status[data-state=missing]{color:var(--danger)}
.cin-set-error{color:var(--danger);font-size:.57rem;line-height:1.5}
.cin-set-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
.cinematic-intro-settings .button{display:inline-flex;align-items:center;gap:.4rem;padding:.5rem .7rem;border:1px solid var(--line);border-radius:.4rem;background:var(--panel-solid);color:var(--ink);font-size:.58rem;cursor:pointer}
.cinematic-intro-settings .button:hover:not(:disabled){border-color:rgba(0,102,255,.65);background:rgba(0,102,255,.08)}
.cinematic-intro-settings .button:disabled{opacity:.45;cursor:not-allowed}
.cinematic-intro-settings .button :deep(svg){width:.75rem}
.cinematic-intro-settings .backdrop-toggle-option{display:grid;grid-template-columns:auto 1fr;gap:.25rem .5rem;align-items:center;color:var(--ink);font-size:.61rem}
.cinematic-intro-settings .backdrop-toggle-option input{accent-color:var(--primary-color)}
.cinematic-intro-settings .backdrop-toggle-option small{grid-column:2;color:var(--muted);font-size:.54rem;line-height:1.4}
@media(max-width:560px){.cinematic-intro-settings{padding:.65rem}.cin-set-group{padding:.6rem}.cin-set-num input{width:3.6rem}}
</style>

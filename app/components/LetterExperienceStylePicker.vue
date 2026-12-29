<script setup lang="ts">
import { LETTER_EXPERIENCE_STYLE_CHOICES, type LetterExperienceStyle } from '#shared/letter-experience'

const model = defineModel<LetterExperienceStyle>({ required: true })
const props = withDefaults(defineProps<{ disabled?: boolean }>(), { disabled: false })
</script>

<template>
  <fieldset class="letter-style-picker" :disabled="props.disabled">
    <legend>Style de la page « Lettres du prénom »</legend>
    <div class="letter-style-picker__choices">
      <label
        v-for="choice in LETTER_EXPERIENCE_STYLE_CHOICES"
        :key="choice.value"
        class="letter-style-picker__choice"
        :class="{ 'is-selected': model === choice.value }"
      >
        <input v-model="model" type="radio" name="letter-experience-style" :value="choice.value">
        <span class="letter-style-picker__preview" :class="`letter-style-picker__preview--${choice.value}`" aria-hidden="true">
          <i class="letter-style-picker__ring" />
          <i class="letter-style-picker__ring letter-style-picker__ring--inner" />
          <span class="letter-style-picker__nodes"><b>A</b><b>M</b><b>R</b></span>
        </span>
        <span class="letter-style-picker__copy">
          <strong>{{ choice.label }}</strong>
          <small>{{ choice.description }}</small>
        </span>
        <UIcon v-if="model === choice.value" name="i-lucide-circle-check" aria-hidden="true" />
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.letter-style-picker{display:grid;gap:.65rem;min-width:0;margin:0;padding:.9rem;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 24%,transparent);border-radius:.85rem;background:color-mix(in srgb,var(--theme-panel,#081225) 88%,transparent)}
.letter-style-picker legend{padding:0 .35rem;color:var(--theme-heading,#f5f7fb);font-size:.7rem;font-weight:700}
.letter-style-picker__choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
.letter-style-picker__choice{position:relative;display:grid;grid-template-columns:1fr auto;gap:.55rem;min-width:0;padding:.7rem;border:1px solid var(--border-color,rgba(115,168,255,.18));border-radius:.7rem;background:var(--theme-panel-solid,#081225);cursor:pointer}
.letter-style-picker__choice.is-selected{border-color:var(--gift-primary,#0066ff);background:color-mix(in srgb,var(--gift-primary,#0066ff) 8%,var(--theme-panel-solid,#081225))}
.letter-style-picker__choice>input{position:absolute;inset:.5rem auto auto .5rem;width:1rem;height:1rem;accent-color:var(--gift-primary,#0066ff)}
.letter-style-picker__choice>svg{width:.95rem;color:var(--gift-primary,#0066ff)}
.letter-style-picker__preview{position:relative;grid-column:1/-1;display:block;aspect-ratio:2.2;overflow:hidden;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 24%,transparent);border-radius:.55rem;background:radial-gradient(circle at center,color-mix(in srgb,var(--gift-secondary,#fff) 12%,transparent),var(--gift-background,#050b18))}
.letter-style-picker__ring{position:absolute;top:50%;left:50%;width:58%;aspect-ratio:1;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 54%,transparent);border-radius:50%;transform:translate(-50%,-50%)}
.letter-style-picker__ring--inner{width:39%;border-style:dashed;opacity:.65}
.letter-style-picker__preview b{position:absolute;display:grid;width:1.15rem;height:1.15rem;place-items:center;border:1px solid color-mix(in srgb,var(--gift-primary,#0066ff) 42%,transparent);border-radius:50%;background:var(--theme-panel-solid,#081225);color:var(--gift-primary,#0066ff);font-size:.55rem}
.letter-style-picker__preview b:nth-of-type(1){top:18%;left:49%}
.letter-style-picker__preview b:nth-of-type(2){top:63%;left:26%}
.letter-style-picker__preview b:nth-of-type(3){top:63%;right:26%}
.letter-style-picker__nodes{position:absolute;inset:0}
.letter-style-picker__preview--annif-rea .letter-style-picker__nodes{animation:letter-style-orbit 12s linear infinite}
.letter-style-picker__preview--annif-rea b{animation:letter-style-counter-orbit 12s linear infinite}
.letter-style-picker__copy{display:grid;gap:.25rem}
.letter-style-picker__copy strong{font-size:.64rem}
.letter-style-picker__copy small{color:var(--theme-muted-text,#abb4c3);font-size:.56rem;line-height:1.5}
.letter-style-picker__choice:focus-within{outline:2px solid var(--gift-primary,#0066ff);outline-offset:2px}
@keyframes letter-style-orbit{to{transform:translate(-50%,-50%) rotate(1turn)}}
@keyframes letter-style-counter-orbit{to{transform:rotate(-1turn)}}
@media(max-width:560px){.letter-style-picker__choices{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.letter-style-picker__preview--annif-rea .letter-style-picker__nodes,.letter-style-picker__preview--annif-rea b{animation:none}}
</style>

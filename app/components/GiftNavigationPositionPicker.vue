<script setup lang="ts">
import { GIFT_NAVIGATION_POSITION_CHOICES, type GiftNavigationPosition } from '#shared/gift-navigation'

const model = defineModel<GiftNavigationPosition>({ required: true })
const props = withDefaults(defineProps<{ disabled?: boolean }>(), { disabled: false })
</script>

<template>
  <fieldset class="gift-navigation-picker" :disabled="props.disabled">
    <legend>Position des liens de pages</legend>
    <div class="gift-navigation-picker__choices">
      <label
        v-for="choice in GIFT_NAVIGATION_POSITION_CHOICES"
        :key="choice.value"
        class="gift-navigation-picker__choice"
        :class="{ 'is-selected': model === choice.value }"
      >
        <input v-model="model" type="radio" name="gift-navigation-position" :value="choice.value">
        <span class="gift-navigation-picker__preview" :class="`gift-navigation-picker__preview--${choice.value}`" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
        <span class="gift-navigation-picker__copy">
          <strong>{{ choice.label }}</strong>
          <small>{{ choice.description }}</small>
        </span>
        <UIcon v-if="model === choice.value" name="i-lucide-circle-check" aria-hidden="true" />
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.gift-navigation-picker{display:grid;gap:.65rem;min-width:0;margin:0;padding:.9rem;border:1px solid color-mix(in srgb,var(--primary-color,#0066ff) 24%,transparent);border-radius:.85rem;background:color-mix(in srgb,var(--panel-solid,#081225) 86%,transparent)}
.gift-navigation-picker legend{padding:0 .35rem;color:var(--ink,#f5f7fb);font-size:.7rem;font-weight:700}
.gift-navigation-picker__choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
.gift-navigation-picker__choice{position:relative;display:grid;grid-template-columns:1fr auto;gap:.55rem;min-width:0;padding:.7rem;border:1px solid var(--line,rgba(115,168,255,.18));border-radius:.7rem;background:var(--field-background,#081225);cursor:pointer}
.gift-navigation-picker__choice.is-selected{border-color:var(--primary-color,#0066ff);background:color-mix(in srgb,var(--primary-color,#0066ff) 8%,var(--field-background,#081225))}
.gift-navigation-picker__choice>input{position:absolute;inset:.5rem auto auto .5rem;width:1rem;height:1rem;accent-color:var(--primary-color,#0066ff)}
.gift-navigation-picker__choice>svg{width:.95rem;color:var(--primary-color,#0066ff)}
.gift-navigation-picker__copy{display:grid;gap:.25rem}
.gift-navigation-picker__copy strong{font-size:.64rem}
.gift-navigation-picker__copy small{color:var(--muted,#abb4c3);font-size:.56rem;line-height:1.5}
.gift-navigation-picker__preview{position:relative;grid-column:1/-1;display:flex;height:3.35rem;align-items:flex-start;justify-content:space-around;padding:.3rem;border:1px solid color-mix(in srgb,var(--primary-color,#0066ff) 25%,transparent);border-radius:.5rem;background:color-mix(in srgb,var(--panel-solid,#081225) 95%,transparent)}
.gift-navigation-picker__preview--bottom{align-items:flex-end}
.gift-navigation-picker__preview i{width:1.45rem;height:.55rem;border:1px solid color-mix(in srgb,var(--primary-color,#0066ff) 50%,transparent);border-radius:99px;background:color-mix(in srgb,var(--primary-color,#0066ff) 12%,transparent)}
.gift-navigation-picker__choice:focus-within{outline:2px solid var(--primary-color,#0066ff);outline-offset:2px}
@media(max-width:560px){.gift-navigation-picker__choices{grid-template-columns:1fr}}
</style>

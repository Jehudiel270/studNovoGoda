import { computed, inject, unref, type Ref } from 'vue'
import { getReaGameCopy, normalizeReaGameLocale } from './rea-game-copy-data'

export { getReaGameCopy, normalizeReaGameLocale, reaGameLocales } from './rea-game-copy-data'

export function useReaGameCopy() {
  const injectedLanguage = inject<Ref<string> | string>('gift-public-language', 'fr')
  const language = computed(() => normalizeReaGameLocale(unref(injectedLanguage)))
  const strings = computed(() => getReaGameCopy(language.value))
  const text = (key: string, values: Record<string, string | number> = {}) => {
    let result = strings.value[key] ?? getReaGameCopy('fr')[key] ?? key
    for (const [name, value] of Object.entries(values)) {
      result = result.replaceAll(`{${name}}`, String(value))
    }
    return result
  }

  return { language, text }
}

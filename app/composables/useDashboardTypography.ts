import { DEFAULT_TYPOGRAPHY, isTypographyPreset, type TypographyPreset } from '#shared/typography'

const storageKey = 'studio-voeux:typography:dashboard'

export function useDashboardTypography() {
  const preset = useState<TypographyPreset>('dashboard-typography', () => DEFAULT_TYPOGRAPHY)
  const error = useState<string>('dashboard-typography-error', () => '')

  onMounted(() => {
    try {
      const stored = localStorage.getItem(storageKey)
      if (isTypographyPreset(stored)) preset.value = stored
      document.documentElement.dataset.dashboardTypography = preset.value
    } catch {
      error.value = 'La préférence typographique n’a pas pu être lue sur cet appareil.'
    }
  })

  watch(preset, (value) => {
    if (!import.meta.client) return

    document.documentElement.dataset.dashboardTypography = value
    try {
      localStorage.setItem(storageKey, value)
      error.value = ''
    } catch {
      error.value = 'La préférence s’applique ici, mais n’a pas pu être enregistrée sur cet appareil.'
    }
  })

  return { preset, error }
}

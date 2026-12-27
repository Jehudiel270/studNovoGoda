import { isTypographyPreset } from '#shared/typography'

export default defineNuxtPlugin(() => {
  try {
    const stored = localStorage.getItem('studio-voeux:typography:dashboard')
    if (isTypographyPreset(stored)) {
      document.documentElement.dataset.dashboardTypography = stored
    }
  } catch (error) {
    console.warn('Could not restore the dashboard typography preference.', error)
  }
})

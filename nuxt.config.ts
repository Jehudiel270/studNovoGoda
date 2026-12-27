export default defineNuxtConfig({
  compatibilityDate: '2026-12-24',
  devtools: { enabled: false },
  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/eslint',
    'nuxt-auth-utils'
  ],
  css: ['~/assets/css/main.css'],
  i18n: {
    defaultLocale: 'fr',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'fr', language: 'fr-FR', name: 'Français' },
      { code: 'en', language: 'en', name: 'English' },
      { code: 'es', language: 'es', name: 'Español' },
      { code: 'pt', language: 'pt', name: 'Português' },
      { code: 'de', language: 'de', name: 'Deutsch' },
      { code: 'it', language: 'it', name: 'Italiano' },
      { code: 'nl', language: 'nl', name: 'Nederlands' },
      { code: 'pl', language: 'pl', name: 'Polski' },
      { code: 'ru', language: 'ru', name: 'Русский' },
      { code: 'uk', language: 'uk', name: 'Українська' },
      { code: 'tr', language: 'tr', name: 'Türkçe' },
      { code: 'ar', language: 'ar', name: 'العربية' },
      { code: 'hi', language: 'hi', name: 'हिन्दी' },
      { code: 'zh', language: 'zh-CN', name: '简体中文' },
      { code: 'ja', language: 'ja', name: '日本語' },
      { code: 'ko', language: 'ko', name: '한국어' },
      { code: 'sw', language: 'sw', name: 'Kiswahili' }
    ]
  },
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || '',
    cronSecret: process.env.CRON_SECRET || '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
    smtpHost: process.env.SMTP_HOST || '',
    smtpPort: process.env.SMTP_PORT || '',
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: process.env.SMTP_USER || '',
    smtpPassword: process.env.SMTP_PASSWORD || '',
    smtpFrom: process.env.SMTP_FROM || '',
    contactFallbackTo: process.env.CONTACT_FALLBACK_TO || '',
    adminEmail: process.env.ADMIN_EMAIL || '',
    adminPassword: process.env.ADMIN_PASSWORD || '',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || ''
    }
  },
  typescript: { strict: true, typeCheck: true }
})

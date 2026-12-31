<script setup lang="ts">
import { getLandingCopy } from '~~/shared/landing-copy'

const { locale } = useI18n()
const route = useRoute()
const requestUrl = useRequestURL()
const copy = computed(() => getLandingCopy(locale.value))
const logoUrl = computed(() => new URL('/social-preview.jpg?v=20261231', requestUrl.origin).href)
const pageUrl = computed(() => new URL(route.path, requestUrl.origin).href)
const pageTitle = computed(() => `STUDNOVOGODA — ${copy.value.title}`)

useSeoMeta({
  title: pageTitle,
  description: () => copy.value.description,
  ogType: 'website',
  ogSiteName: 'STUDNOVOGODA',
  ogTitle: pageTitle,
  ogDescription: () => copy.value.description,
  ogUrl: pageUrl,
  ogImage: logoUrl,
  ogImageSecureUrl: logoUrl,
  ogImageWidth: '1200',
  ogImageHeight: '630',
  ogImageType: 'image/jpeg',
  ogImageAlt: 'Logo STUDNOVOGODA',
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: () => copy.value.description,
  twitterImage: logoUrl,
  twitterImageAlt: 'Logo STUDNOVOGODA'
})

useHead(() => ({
  link: [{ rel: 'canonical', href: pageUrl.value }]
}))
</script>

<template>
  <main class="public-home" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <header class="public-home__header">
      <NuxtLink to="/" class="public-home__brand" aria-label="STUDNOVOGODA, accueil">
        <img src="/studnovogoda-logo.png" alt="" width="120" height="80">
        <span>STUDNOVOGODA</span>
      </NuxtLink>
      <nav class="public-home__header-actions" :aria-label="copy.signIn">
        <NuxtLink to="/workspace/login" class="public-home__header-login">{{ copy.signIn }}</NuxtLink>
        <NuxtLink to="/workspace/register" class="public-home__header-register">{{ copy.createAccount }}</NuxtLink>
      </nav>
    </header>

    <section class="public-home__hero" aria-labelledby="public-home-title">
      <div class="public-home__copy">
        <p class="public-home__eyebrow">STUDNOVOGODA</p>
        <h1 id="public-home-title">{{ copy.title }}</h1>
        <p class="public-home__lead">{{ copy.description }}</p>
        <p class="public-home__open-note">
          <UIcon name="i-lucide-circle-check" aria-hidden="true" />
          {{ copy.openRegistration }}
        </p>
        <div class="public-home__actions">
          <NuxtLink to="/workspace/login" class="public-home__login-cta">
            <UIcon name="i-lucide-log-in" aria-hidden="true" />
            {{ copy.signIn }}
          </NuxtLink>
          <NuxtLink to="/workspace/register" class="public-home__register-cta">
            <UIcon name="i-lucide-user-round-plus" aria-hidden="true" />
            {{ copy.createAccount }}
          </NuxtLink>
        </div>
      </div>

      <div class="public-home__features" :aria-label="copy.title">
        <article class="public-home__feature">
          <span><UIcon name="i-lucide-images" aria-hidden="true" /></span>
          <h2>{{ copy.memoriesTitle }}</h2>
          <p>{{ copy.memoriesDescription }}</p>
        </article>
        <article class="public-home__feature">
          <span><UIcon name="i-lucide-sparkles" aria-hidden="true" /></span>
          <h2>{{ copy.experiencesTitle }}</h2>
          <p>{{ copy.experiencesDescription }}</p>
        </article>
        <article class="public-home__feature">
          <span><UIcon name="i-lucide-link-2" aria-hidden="true" /></span>
          <h2>{{ copy.sharingTitle }}</h2>
          <p>{{ copy.sharingDescription }}</p>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.public-home{min-height:100vh;padding:clamp(.8rem,3vw,1.4rem);background:radial-gradient(ellipse at 78% 30%,color-mix(in srgb,#0066ff 15%,transparent),transparent 38rem),radial-gradient(ellipse at 18% 78%,color-mix(in srgb,#74a8ff 10%,transparent),transparent 30rem),var(--page);color:var(--ink)}
.public-home__header{display:flex;width:min(100%,78rem);min-height:3.6rem;align-items:center;justify-content:space-between;gap:1rem;margin:0 auto}
.public-home__brand{display:flex;min-width:0;align-items:center;gap:.55rem;color:var(--ink);font-size:.78rem;font-weight:800;letter-spacing:.04em;text-decoration:none}
.public-home__brand img{width:3.7rem;height:2.5rem;object-fit:contain}
.public-home__header-actions{display:flex;align-items:center;gap:.55rem}
.public-home__header-login,.public-home__header-register{display:inline-flex;min-height:2.55rem;align-items:center;justify-content:center;padding:.55rem .8rem;border-radius:.7rem;font-size:.7rem;font-weight:700;text-decoration:none}
.public-home__header-login{border:1px solid var(--line);color:var(--ink)}
.public-home__header-register{background:#0066ff;color:#fff}
.public-home__hero{display:grid;width:min(100%,78rem);gap:clamp(2rem,6vw,4.5rem);margin:clamp(3rem,10vh,7rem) auto 2rem}
.public-home__copy{max-width:54rem}
.public-home__eyebrow{max-width:100%;margin:0 0 1rem;color:var(--primary-color,#0066ff);font-size:.68rem;font-weight:800;letter-spacing:.13em;line-height:1.6;text-transform:uppercase}
.public-home h1{max-width:15ch;margin:0;color:var(--ink);font-family:var(--font-display);font-size:clamp(2.5rem,7vw,5.4rem);font-weight:600;line-height:.99;letter-spacing:-.045em}
.public-home__lead{max-width:43rem;margin:1.2rem 0 0;color:var(--muted);font-size:clamp(.9rem,1.5vw,1.08rem);line-height:1.75}
.public-home__open-note{display:flex;align-items:flex-start;gap:.45rem;max-width:44rem;margin:1rem 0 0;color:var(--ink);font-size:.78rem;line-height:1.6}
.public-home__open-note :deep(svg){width:1rem;flex:none;margin-top:.1rem;color:#0066ff}
.public-home__actions{display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.35rem}
.public-home__login-cta,.public-home__register-cta{display:inline-flex;min-height:3rem;align-items:center;justify-content:center;gap:.55rem;padding:.75rem 1.05rem;border:1px solid transparent;border-radius:.8rem;font-size:.78rem;font-weight:750;text-decoration:none;transition:transform .18s ease,background-color .18s ease,border-color .18s ease}
.public-home__login-cta{background:#0066ff;color:#fff;box-shadow:0 .7rem 1.8rem rgba(0,102,255,.24)}
.public-home__register-cta{border-color:var(--line);background:var(--panel-solid);color:var(--ink)}
.public-home__login-cta:hover,.public-home__register-cta:hover{transform:translateY(-2px)}
.public-home__login-cta:focus-visible,.public-home__register-cta:focus-visible,.public-home__header a:focus-visible{outline:2px solid #0066ff;outline-offset:3px}
.public-home__features{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem}
.public-home__feature{min-width:0;padding:1.1rem;border:1px solid var(--line);border-radius:1rem;background:color-mix(in srgb,var(--panel-solid) 88%,transparent)}
.public-home__feature>span{display:grid;width:2.5rem;height:2.5rem;place-items:center;border:1px solid color-mix(in srgb,#0066ff 25%,transparent);border-radius:.75rem;background:color-mix(in srgb,#0066ff 10%,transparent);color:#0066ff}
.public-home__feature>span :deep(svg){width:1.1rem}
.public-home__feature h2{margin:.85rem 0 .35rem;font-size:.9rem;font-weight:750}
.public-home__feature p{margin:0;color:var(--muted);font-size:.72rem;line-height:1.65}
@media(min-width:64rem){.public-home__hero{grid-template-columns:minmax(0,1.2fr) minmax(18rem,.8fr);align-items:center}.public-home__features{grid-template-columns:1fr}}
@media(max-width:600px){.public-home__header{align-items:flex-start}.public-home__brand{font-size:.67rem}.public-home__brand img{width:2.8rem;height:1.9rem}.public-home__header-actions{gap:.35rem}.public-home__header-login,.public-home__header-register{min-height:2.3rem;padding:.45rem .6rem;font-size:.62rem}.public-home__hero{gap:1.7rem;margin-top:3rem}.public-home h1{font-size:clamp(2.35rem,12vw,3.4rem)}.public-home__actions{display:grid;grid-template-columns:1fr}.public-home__features{grid-template-columns:1fr}.public-home__feature{padding:.9rem}}
@media(prefers-reduced-motion:reduce){.public-home__login-cta,.public-home__register-cta{transition:none}}
</style>

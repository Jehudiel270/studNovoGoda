<script setup lang="ts">
useSeoMeta({
  title: 'Studio de Vœux — cadeaux personnalisés',
  description: 'Créez et partagez des expériences de vœux privées, personnalisées et riches en souvenirs.'
})
</script>

<template>
  <main class="public-home">
    <section class="public-home__card surface">
      <p class="eyebrow">STUDIO DE VŒUX</p>
      <h1>Des cadeaux personnels,<em> vraiment mémorables.</em></h1>
      <p class="public-home__lead">Photos, souvenirs, messages et expériences interactives réunis dans un cadeau privé qui garde la main sur son public.</p>
      <div class="public-home__actions">
        <NuxtLink to="/admin/login" class="primary-button"><UIcon name="i-lucide-log-in" />Accès administrateur</NuxtLink>
      </div>
      <p class="public-home__note"><UIcon name="i-lucide-shield-check" />Les invitations et les comptes restent privés.</p>
      <NuxtLink to="/confidentialite" class="privacy-link">Confidentialité et suppression des données</NuxtLink>
    </section>
  </main>
</template>

<style scoped>
.public-home{display:grid;min-height:100vh;place-items:center;padding:1.25rem;background:radial-gradient(ellipse at 50% 20%,rgba(139,103,135,.16),transparent 34rem),var(--page)}
.public-home__card{display:grid;width:min(100%,38rem);gap:1rem;padding:clamp(1.5rem,7vw,3.25rem);text-align:center}
.eyebrow{margin:0;color:var(--gold);font-size:.58rem;font-weight:800;letter-spacing:.18em}
.public-home h1{margin:.25rem 0;font-family:var(--font-display);font-size:clamp(2.2rem,8vw,4.6rem);font-weight:500;line-height:.98;letter-spacing:-.055em}
.public-home h1 em{display:block;color:var(--gold-bright);font-weight:500}
.public-home__lead{max-width:31rem;margin:.25rem auto 0;color:var(--muted);font-size:.82rem;line-height:1.75}
.public-home__actions{display:flex;justify-content:center;margin-top:.5rem}
.primary-button{display:inline-flex;min-height:2.8rem;align-items:center;justify-content:center;gap:.55rem;padding:.65rem 1rem;border-radius:.72rem;background:var(--gold);color:#1a1712;font-size:.72rem;font-weight:750;text-decoration:none}
.primary-button:hover{background:var(--gold-bright)}
.primary-button:focus-visible{outline:2px solid var(--gold-bright);outline-offset:3px}
.public-home__note{display:flex;align-items:center;justify-content:center;gap:.45rem;margin:.25rem 0 0;color:var(--muted);font-size:.62rem}
.public-home__note :deep(svg){width:.9rem;color:var(--green)}
.privacy-link{color:var(--muted);font-size:.58rem;text-decoration:underline;text-underline-offset:.2em}
@media(max-width:600px){.public-home{place-items:start center;padding-top:4.5rem}.public-home h1{font-size:clamp(2.1rem,12vw,3.2rem)}}
@media(prefers-reduced-motion:reduce){.primary-button{transition:none}}
</style>

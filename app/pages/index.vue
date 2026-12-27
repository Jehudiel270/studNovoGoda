<script setup lang="ts">
useSeoMeta({
  title: 'Studio de Vœux — cadeaux personnalisés',
  description: 'Créez et partagez des expériences de vœux privées, personnalisées et riches en souvenirs.'
})
</script>

<template>
  <main class="public-home">
    <header class="public-home__header">
      <NuxtLink to="/" class="public-home__brand"><UIcon name="i-lucide-sparkles" /><strong>STUDIO DE VŒUX</strong></NuxtLink>
      <nav aria-label="Navigation de présentation">
        <a href="#concept">Concept</a>
        <a href="#features">Fonctionnalités</a>
        <NuxtLink to="/confidentialite">Confidentialité</NuxtLink>
      </nav>
      <div class="public-home__header-actions">
        <NuxtLink to="/admin/login" class="public-home__login"><UIcon name="i-lucide-log-in" />Se connecter</NuxtLink>
        <a href="#features" class="public-home__cta">Découvrir <UIcon name="i-lucide-arrow-down" /></a>
      </div>
    </header>

    <section id="concept" class="public-home__hero">
      <div class="public-home__copy">
        <p class="eyebrow">STUDIO DE VŒUX</p>
        <h1>Un cadeau numérique,<em> pensé pour une personne.</em></h1>
        <p class="public-home__lead">Réunissez des photos, des mots, des souvenirs et des expériences interactives dans une page privée, puis partagez-la uniquement avec la personne concernée.</p>
        <p class="public-home__privacy"><UIcon name="i-lucide-shield-check" />La création et les comptes restent réservés aux personnes invitées.</p>
      </div>
      <div class="public-home__visual" aria-hidden="true">
        <span class="public-home__orb public-home__orb--one" />
        <span class="public-home__orb public-home__orb--two" />
        <div class="public-home__preview">
          <span>POUR TOI</span>
          <strong>Une surprise<br><em>rien que pour toi.</em></strong>
          <i><UIcon name="i-lucide-heart" /> Préparez vos souvenirs</i>
        </div>
      </div>
    </section>

    <section id="features" class="public-home__features" aria-label="Ce que permet le Studio de Vœux">
      <article><UIcon name="i-lucide-images" /><div><h2>Vos souvenirs</h2><p>Photos, vidéos et musique réunies dans une histoire qui suit votre rythme.</p></div></article>
      <article><UIcon name="i-lucide-message-circle-heart" /><div><h2>Vos mots</h2><p>Une lettre, des vœux et des messages personnels, sans modèle impersonnel.</p></div></article>
      <article><UIcon name="i-lucide-sparkles" /><div><h2>Votre expérience</h2><p>Des scènes, des jeux et des surprises configurables pour une personne précise.</p></div></article>
    </section>

    <footer class="public-home__footer">
      <span>Une expérience privée, personnalisée et sauvegardée.</span>
      <NuxtLink to="/confidentialite" class="privacy-link">Confidentialité et suppression des données</NuxtLink>
    </footer>
  </main>
</template>

<style scoped>
.public-home{--home-blue:#0066ff;--home-blue-soft:#73a8ff;--home-white:#fff;min-height:100vh;padding:clamp(2.2rem,7vw,5.5rem) clamp(1rem,5vw,4.5rem) 2rem;background:radial-gradient(circle at 78% 16%,rgba(0,102,255,.22),transparent 28rem),radial-gradient(circle at 12% 82%,rgba(115,168,255,.12),transparent 24rem),var(--page);color:var(--ink)}
.public-home__header{position:sticky;top:.75rem;z-index:5;display:flex;width:min(78rem,100%);align-items:center;justify-content:space-between;gap:1rem;margin:0 auto 2.5rem;padding:.65rem .85rem;border:1px solid var(--line);border-radius:.85rem;background:color-mix(in srgb,var(--panel-solid) 88%,transparent);backdrop-filter:blur(18px)}.public-home__brand{display:flex;align-items:center;gap:.45rem;color:var(--ink);font-size:.66rem;letter-spacing:.12em;text-decoration:none}.public-home__brand :deep(svg){width:.95rem;color:#73a8ff}.public-home__header nav{display:flex;align-items:center;gap:1rem}.public-home__header nav a{color:var(--muted);font-size:.63rem;text-decoration:none}.public-home__header nav a:hover{color:var(--ink)}.public-home__header-actions{display:flex;align-items:center;gap:.45rem}.public-home__login,.public-home__cta{display:inline-flex;min-height:2.25rem;align-items:center;gap:.4rem;padding:.45rem .7rem;border-radius:.62rem;font-size:.62rem;font-weight:750;text-decoration:none}.public-home__login{border:1px solid var(--line);background:var(--panel-solid);color:var(--ink)}.public-home__login:hover{border-color:#0066ff;background:rgba(0,102,255,.10)}.public-home__cta{background:#0066ff;color:#fff}.public-home__login :deep(svg),.public-home__cta :deep(svg){width:.85rem}
.public-home__hero{display:grid;width:min(78rem,100%);grid-template-columns:minmax(0,1fr) minmax(18rem,.78fr);align-items:center;gap:clamp(2rem,7vw,6rem);margin:0 auto}
.public-home__copy{max-width:44rem}.eyebrow{margin:0;color:var(--home-blue-soft);font-size:.64rem;font-weight:800;letter-spacing:.19em}.public-home h1{margin:.75rem 0 1rem;font-family:var(--font-display);font-size:clamp(2.8rem,7vw,6.2rem);font-weight:500;line-height:.94;letter-spacing:-.055em}.public-home h1 em{display:block;color:var(--home-blue-soft);font-weight:500}
.public-home__lead{max-width:38rem;margin:0;color:var(--muted);font-size:clamp(.83rem,1.4vw,1rem);line-height:1.75}.public-home__privacy{display:flex;align-items:flex-start;gap:.55rem;margin:1.25rem 0 0;color:var(--muted);font-size:.67rem}.public-home__privacy :deep(svg){width:1rem;flex:none;margin-top:.05rem;color:var(--home-blue-soft)}
.public-home__visual{position:relative;display:grid;min-height:25rem;place-items:center;isolation:isolate}.public-home__orb{position:absolute;border-radius:50%;filter:blur(6px);opacity:.75}.public-home__orb--one{width:17rem;height:17rem;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.9),rgba(0,102,255,.7) 32%,rgba(0,102,255,.08) 69%,transparent 72%);animation:home-pulse 6s ease-in-out infinite}.public-home__orb--two{width:8rem;height:8rem;right:8%;bottom:8%;background:radial-gradient(circle,#fff,rgba(115,168,255,.8) 24%,transparent 68%);animation:home-pulse 4.5s ease-in-out infinite reverse}
.public-home__preview{position:relative;display:grid;width:min(19rem,90%);gap:.8rem;padding:2.2rem;border:1px solid rgba(115,168,255,.28);border-radius:1.4rem;background:linear-gradient(145deg,rgba(10,23,48,.92),rgba(4,10,20,.97));box-shadow:0 28px 90px rgba(0,102,255,.24);text-align:left}.public-home__preview>span{color:#73a8ff;font-size:.58rem;font-weight:800;letter-spacing:.18em}.public-home__preview strong{font-family:var(--font-display);font-size:clamp(1.8rem,4vw,3rem);font-weight:500;line-height:1}.public-home__preview strong em{color:#73a8ff;font-weight:500}.public-home__preview i{display:flex;align-items:center;gap:.45rem;color:#becbea;font-size:.62rem;font-style:normal}.public-home__preview i :deep(svg){width:.85rem;color:#73a8ff}
.public-home__features{display:grid;width:min(78rem,100%);grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem;margin:clamp(2.5rem,8vw,5rem) auto 0}.public-home__features article{display:flex;gap:.8rem;padding:1.1rem;border:1px solid var(--line);border-radius:.95rem;background:rgba(10,23,48,.24)}.public-home__features article> :deep(svg){width:1.25rem;flex:none;color:var(--home-blue-soft)}.public-home__features h2{margin:0;color:var(--ink);font-size:.78rem}.public-home__features p{margin:.35rem 0 0;color:var(--muted);font-size:.64rem;line-height:1.55}
.public-home__footer{display:flex;width:min(78rem,100%);align-items:center;justify-content:space-between;gap:1rem;margin:2.2rem auto 0;padding-top:1.1rem;border-top:1px solid var(--line);color:var(--muted);font-size:.61rem}.privacy-link{color:var(--home-blue-soft);text-decoration:underline;text-underline-offset:.22em}
@keyframes home-pulse{50%{transform:scale(1.08);opacity:.55}}
@media(max-width:760px){.public-home{padding-top:1.2rem}.public-home__header{top:.45rem;align-items:center}.public-home__header nav{display:none}.public-home__header-actions{margin-left:auto}.public-home__cta{display:none}.public-home__login{min-height:2.15rem;padding:.38rem .55rem;font-size:.58rem}.public-home__hero{grid-template-columns:1fr}.public-home__visual{min-height:20rem}.public-home__features{grid-template-columns:1fr}.public-home__footer{align-items:flex-start;flex-direction:column}}
@media(prefers-reduced-motion:reduce){.public-home__orb{animation:none}}
</style>

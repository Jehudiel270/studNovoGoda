# Expérience du Nouvel An

L’expérience est optionnelle, enregistrée par site et désactivée par défaut. La configuration est accessible depuis le tableau de bord à `/admin/new-year`; elle ne modifie pas les animations d’ouverture existantes.

Les visiteurs d’un site publié voient l’expérience seulement après l’ouverture du cadeau (ou en consultant directement un chapitre). Les réglages incluent un compte à rebours dans le fuseau du destinataire, des animations et mini-jeux, une boule à neige 3D, une capsule locale, une carte téléchargeable et un livre d’or. Les messages du livre d’or sont limités par adresse IP, enregistrés comme non approuvés et ne deviennent publics qu’après modération. Les sites protégés restent protégés.

Le message secret n’est pas inclus dans la réponse publique avant le minuit configuré. Les textes fournis par les créateurs sont rendus comme texte, jamais comme HTML.

## Activation et migrations

Appliquer les migrations `0009_new_year.sql`, `0010_guestbook.sql` et `0011_totp.sql` avec `pnpm db:migrate`. Les sites existants conservent l’expérience désactivée.

La 2FA se configure sur `/admin/security`. L’application d’authentification peut être configurée en saisissant la clé affichée ou en ouvrant le lien `otpauth://`. Les codes de secours ne sont affichés qu’à leur création ou leur renouvellement; chaque code n’est utilisable qu’une fois. Le secret TOTP est chiffré au repos avec `NUXT_SESSION_PASSWORD` (prioritaire) ou, à défaut, `NUXT_APP_SECRET`; conserver la même valeur dans l’environnement serveur. En cas de perte simultanée de l’application et des codes de secours, une personne ayant accès à l’environnement local peut réinitialiser la configuration avec `pnpm admin:reset-totp -- adresse@example.com --confirm`; la commande exige une confirmation explicite et ne modifie pas le compte ni son mot de passe. Les tentatives de configuration et les connexions restent limitées par le limiteur partagé en base.

Validation ciblée : `pnpm test:security` et `node --experimental-strip-types --test shared/new-year.test.ts`.

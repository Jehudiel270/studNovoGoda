# STUDNOVOGODA

Application Nuxt 4 destinée à créer et gérer plusieurs sites-cadeaux personnalisés du Nouvel An, un par destinataire. L’inscription est ouverte à tous; les sites sont partagés au moyen d’un lien et, si souhaité, d’un mot de passe. Chaque site est une expérience web à plusieurs sections, pas une carte numérique.

## Démarrer

1. Installer Node.js 24 et pnpm 11.15. Le champ `packageManager` de `package.json` épingle cette version pour Corepack et les déploiements Vercel.
2. Copier `.env.example` vers `.env`, puis renseigner les secrets dans un gestionnaire local. Ne jamais afficher ni versionner `.env`.
3. Installer les paquets : `pnpm install`.
4. Appliquer le schéma : `pnpm db:migrate`.
5. Créer le premier compte administrateur : `pnpm admin:create`.
6. Lancer le serveur : `pnpm dev`.
7. Ouvrir `http://localhost:3000/admin`.

Pour valider le build de production en local, lancer `pnpm build` puis `pnpm preview`. La commande de preview charge le `.env` local; ne lancez pas directement le serveur `.output` sans lui transmettre la configuration serveur.

Le tableau de bord charge les sites et visites depuis PostgreSQL. L’assistant de création en six étapes enregistre des brouillons sur le compte administrateur, protège le mot de passe du destinataire par hachage et conserve séparément une progression locale sans mot de passe. Les sites peuvent ensuite être modifiés ou dupliqués, et leurs chapitres réordonnés. La publication vérifie les chapitres requis; les sites publiés disposent de routes distinctes par chapitre, d’un menu persistant, d’un accès par mot de passe et d’un formulaire de réponse. Les liens peuvent être suspendus ou renouvelés depuis le dashboard. Les réponses entrantes disposent d’une file de modération.

La médiathèque téléverse les images, vidéos et pistes audio vers Cloudinary après signature côté serveur. Les images (JPEG, PNG, WebP, 12 Mio maximum) et vidéos (MP4, WebM, MOV, 100 Mio et 10 minutes maximum) sont vérifiées côté serveur; les métadonnées, descriptions facultatives et durées sont conservées dans PostgreSQL. Les images insérées dans les chapitres Galerie ou Voyage ne peuvent pas être supprimées tant qu’elles sont référencées. Les vidéos sont automatiquement disponibles dans Souvenirs. La musique de fond est un réglage du site, pas un chapitre public; le destinataire la contrôle depuis le dock ou peut la démarrer après l’ouverture si cette option est activée. La galerie accepte des légendes Tiptap et des dispositions configurables; Voyage permet d’ajouter des étapes datées, localisées, illustrées par média ou URL HTTPS et racontées. Le chapitre Lettres utilise un dictionnaire A–Z administrable avec des valeurs personnalisables par site. Les propriétaires et éditeurs peuvent inviter des collaborateurs sur leurs sites, avec des permissions limitées à ces sites.

Le thème est sombre au premier accès; un choix clair/sombre explicite est mémorisé sur l’appareil et s’applique au studio ainsi qu’aux sites cadeaux. Les invitations d’administration associent un prénom, une adresse e-mail et un mot de passe temporaire haché; le destinataire doit vérifier ces deux éléments puis choisir son mot de passe personnel. Le studio ne transmet pas ces secrets par e-mail : le lien et le mot de passe doivent être communiqués séparément. `/confidentialite` décrit les données et reçoit les demandes de suppression, traitées par le super-administrateur après vérification.

Les sites sont conservés 30 jours à partir de leur création. Les sites présents avant le déploiement de la règle reçoivent 30 jours de délai à partir de son application. Le propriétaire ou un administrateur avec le périmètre `Sites` peut ajouter 30 jours avant l’échéance; le dashboard avertit à partir de J-7. Seul le super-administrateur peut autoriser un compte à choisir une conservation à vie lors de la création. Un site expiré n’est plus accessible publiquement et le cron quotidien Vercel supprime ses fichiers Cloudinary puis ses données associées; en cas d’échec, les données restantes sont conservées pour une nouvelle tentative.

La page `/admin/invitations` permet aux propriétaires et éditeurs d’inviter des collaborateurs sur leurs sites. Le super-administrateur et les administrateurs disposant du périmètre `Comptes & permissions` peuvent également inviter des administrateurs avec des scopes réglables, parcourir les comptes avec recherche, filtres et pagination, et gérer leurs accès ou leur état. Une invitation demande un prénom, un e-mail et un mot de passe temporaire haché; le lien et le mot de passe se transmettent séparément. Le lien ne révèle jamais le hash du jeton, et les anciens liens de création restent lisibles pour préserver les invitations déjà émises.

L’inscription est ouverte : toute personne peut créer un compte et ses propres sites sans invitation. Les rôles et l’état actif du compte sont vérifiés à la connexion; l’inscription publique ne donne aucun scope administratif. Les invitations servent aux collaborations limitées à un site ou à l’attribution de scopes d’administration. Les cadeaux publiés sont accessibles par leur lien, sauf s’ils sont protégés par mot de passe.

L’accueil `/` explique le concept et présente les appels à la connexion et à l’inscription. Le tableau de bord et la page `/admin/sites` permettent d’ouvrir les sites publiés, de copier leur lien ou de le personnaliser. Un administrateur peut seulement déléguer les scopes qu’il possède; la gestion globale des comptes reste réservée au super-administrateur et aux comptes dotés du scope correspondant.

L’expérience du Nouvel An est facultative et désactivée par défaut pour préserver les sites existants. `/admin/new-year` permet de l’activer par site, d’en régler les animations et jeux et de modérer les messages du livre d’or avant publication. Le message secret n’est renvoyé par l’API publique qu’à partir du minuit configuré dans le fuseau du destinataire. Voir [docs/nouvel-an.md](./docs/nouvel-an.md).

Quatorze paires typographiques sont embarquées localement et prévisualisées dans les sélecteurs de création, d’édition et du dashboard. Orbitron est un choix facultatif dont les graisses 400 à 900 sont disponibles; il n’est jamais appliqué par défaut. Le catalogue réutilise notamment Cormorant Garamond présent dans la référence Plume d’Ombres. La référence ne contenait pas de fichiers de police source exportables.

Le studio d’ouverture propose onze scènes cinématiques et des contrôles propres à chaque scène. La scène CRT reprend le panneau et le moteur Carrelfolio, avec aperçu rejouable, démarrage automatique sur l’accueil public selon la fréquence choisie, script anti-clignotement avant hydratation, synchronisation audio, durées, effets et palette configurables; son texte vide utilise le prénom du destinataire. L’accueil public est une couverture éditoriale responsive, accordée au thème et personnalisée pour le destinataire. Douze palettes et trois couleurs personnalisables complètent les 32 univers visuels. Les réglages sont validés côté serveur et appliqués au site public. Les catalogues Jeux et Algorithmes proposent recherche, catégories et aperçus interactifs.

L’envoi SMTP n’est pas branché à un formulaire de contact dans cette application. Les tentatives de connexion, déverrouillage et réponse sont limitées dans PostgreSQL de façon atomique et partagée entre instances. Les migrations SQL, dont les dictionnaires A–Z et la liste complète des animations d’ouverture, sont appliquées avec `pnpm db:migrate`. Consultez le [cahier des charges](./docs/cahier-des-charges.md) et [TODO.md](./TODO.md) pour les vérifications visuelles et interactives restantes.

La collection comprend 25 illustrations Aseprite 2D et 25 modèles Blender exportés en GLB, avec leurs aperçus PNG. Sur les sites publics, une illustration 2D liée au thème apparaît sur la couverture et une autre accompagne les chapitres; après ouverture, un modèle GLB est rendu en vrai 3D, tourne, se manipule par glisser-déposer et se parcourt au clavier. Le mouvement automatique respecte le réglage des effets et la préférence de mouvement réduit. Les fichiers sont dans `public/illustrations/2d`, `public/illustrations/3d` et `public/illustrations/3d-models`; les sources natives restent dans le dossier d’art local. Pour régénérer les collections avec les outils installés sur Windows : `.\scripts\artwork\build-illustration-collections.ps1`; les chemins Aseprite, Blender et le dossier source peuvent être passés en paramètres.

## Références et composants réutilisés

- [Cahier des charges](./docs/cahier-des-charges.md) : exigences et périmètre produit.
- [Inventaire des références](./docs/composants-reutilises.md) : origine et décisions de réemploi.
- Éditeur Tiptap et assainisseur HTML issus du projet Otaku; le composant conserve ses contrôles de collage, de liens, de longueur et son interface accessible.
- L’introduction du site destinataire reprend le parcours éditorial du projet anniversaire, sans réutiliser ses photos ni données privées.
- Le dock d’actions reprend l’idée du bouton flottant unique du projet Otaku.
- Les configurations serveur suivent le modèle de séparation client/serveur de Carrelfolio; les secrets restent uniquement dans l’environnement serveur.

## Configuration et sécurité

Les services Cloudinary, SMTP, PostgreSQL et la création du premier administrateur nécessitent des variables locales. Le cron Vercel de rétention nécessite `CRON_SECRET` dans l’environnement de production; ne réutilisez pas `NUXT_APP_SECRET`. Les noms de variables sont documentés dans `.env.example`; ce fichier ne contient volontairement aucune clé réelle. Ne commitez jamais `.env`.

`NUXT_APP_SECRET` doit être un secret aléatoire d’au moins 32 caractères pour sceller les sessions de connexion. Le remplacer invalide les sessions déjà ouvertes.

Les fichiers audio utilisent le type de ressource Cloudinary `video`; les souvenirs vidéo sont aussi stockés en ressource `video`, avec `media_kind = video` après application de la migration `0007_video_media.sql`. PostgreSQL conserve les identifiants Cloudinary, les URLs sécurisées, métadonnées et réglages de lecture. Les mots de passe destinataire sont hachés côté serveur. Les cookies d’accès sont HTTP-only et signés avec le secret applicatif.

La double authentification TOTP est activable compte par compte sur `/admin/security`. Le secret TOTP est chiffré en base, les codes de secours sont hachés et à usage unique, et chaque code TOTP ne peut authentifier qu’une seule fois. Le chiffrement utilise `NUXT_SESSION_PASSWORD` en priorité ou `NUXT_APP_SECRET` en solution de repli; conserver la même valeur pour pouvoir déchiffrer les secrets existants. Les migrations SQL, dont les limitations de tentatives, l’expérience du Nouvel An et la 2FA, s’appliquent avec `pnpm db:migrate`. Vérifiez aussi les secrets propres à l’environnement de déploiement; le `.env` local ne configure pas automatiquement la production.

## Vérification

```powershell
pnpm typecheck
pnpm lint
pnpm test:server
pnpm test:security
node --experimental-strip-types --test shared/new-year.test.ts
node --experimental-strip-types --test shared/site-retention.test.ts
pnpm test:algorithms
pnpm build
```

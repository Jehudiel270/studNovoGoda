# Studio de Vœux 2027

Application Nuxt 4 destinée à créer et gérer plusieurs sites-cadeaux personnalisés du Nouvel An, un par destinataire. Chaque site est une expérience web à plusieurs sections, partagée au moyen d’un lien et d’un mot de passe; ce n’est pas une carte numérique.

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

La médiathèque téléverse les images, vidéos et pistes audio vers Cloudinary après signature côté serveur. Les images (JPEG, PNG, WebP, 12 Mo maximum) et vidéos (MP4, WebM, MOV, 100 Mo et 10 minutes maximum) sont vérifiées côté serveur; les métadonnées, descriptions facultatives et durées sont conservées dans PostgreSQL. Les images insérées dans les chapitres Galerie ou Voyage ne peuvent pas être supprimées tant qu’elles sont référencées. Les vidéos sont automatiquement disponibles dans Souvenirs. La musique de fond est un réglage du site, pas un chapitre public; le destinataire la contrôle depuis le dock ou peut la démarrer après l’ouverture si cette option est activée. La galerie accepte des légendes Tiptap et des dispositions configurables; Voyage permet d’ajouter des étapes datées, localisées, illustrées par média ou URL HTTPS et racontées. Le chapitre Lettres utilise un dictionnaire A–Z administrable avec des valeurs personnalisables par site. Les invitations des créateurs sont à usage unique, expirent après sept jours et portent des permissions par site.

La page `/admin/invitations` permet au super-administrateur de nommer la personne invitée, suivre et modifier les invitations en attente, les révoquer, puis gérer les comptes créateurs : compte actif, création de sites et permissions par site. Le lien ne révèle jamais le hash du jeton; la page d’acceptation affiche le prénom et les droits associés. Ces informations sont ajoutées sans casser les invitations antérieures par la migration `0008_invitation_management.sql`.

Sept paires typographiques sont embarquées localement; le catalogue réutilise notamment Cormorant Garamond présent dans la référence Plume d’Ombres. La référence ne contenait pas de fichiers de police source exportables.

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

Les services Cloudinary, SMTP, PostgreSQL et la création du premier administrateur nécessitent des variables locales. Les noms de variables sont documentés dans `.env.example`; ce fichier ne contient volontairement aucune clé réelle. Ne commitez jamais `.env`.

`NUXT_APP_SECRET` doit être un secret aléatoire d’au moins 32 caractères pour sceller les sessions de connexion. Le remplacer invalide les sessions déjà ouvertes.

Les fichiers audio utilisent le type de ressource Cloudinary `video`; les souvenirs vidéo sont aussi stockés en ressource `video`, avec `media_kind = video` après application de la migration `0007_video_media.sql`. PostgreSQL conserve les identifiants Cloudinary, les URLs sécurisées, métadonnées et réglages de lecture. Les mots de passe destinataire sont hachés côté serveur. Les cookies d’accès sont HTTP-only et signés avec le secret applicatif.

La limitation des tentatives de connexion, déverrouillage et réponse s’appuie sur une table PostgreSQL commune aux instances, à créer via `pnpm db:migrate`. Vérifiez aussi les secrets propres à l’environnement de déploiement; le `.env` local ne configure pas automatiquement la production.

## Vérification

```powershell
pnpm typecheck
pnpm lint
pnpm test:server
pnpm test:algorithms
pnpm build
```

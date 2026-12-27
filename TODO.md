# Refonte Studio de Vœux — todo

Les statuts décrivent l’état réel du travail. Les valeurs secrètes restent uniquement dans le `.env` local et ne doivent jamais être copiées dans ce fichier ou affichées dans les journaux.

## Fondations

- [x] **Auditer les projets de référence** — inventaire des composants et algorithmes repris dans [docs/composants-reutilises.md](./docs/composants-reutilises.md), notamment Tiptap, icônes flottantes, dock d’actions, intro cinématique et moteurs de jeux.
- [x] **Concevoir l’architecture multipage** — routes distinctes `/v/:code` et `/v/:code/:section`, avec menu persistant construit depuis les sections enregistrées; pas de carte ni de page unique.
- [x] **Concevoir le modèle de données** — le schéma couvre sites, sections, médias, musique, accès créateur, invitations, réponses et visites, avec des droits par site.
- [x] **Mettre en place la base et les API** — création, édition, duplication, publication/suspension/rotation, accès destinataire, visites, réponses/modération, médias signés et invitations sont branchés et vérifiés sur Neon. La limitation atomique partagée pour connexion, déverrouillage et réponses est intégrée.
- [x] **Mettre en place l’authentification et les rôles** — connexion admin, hachage des mots de passe, sessions, permissions propriétaire/super-admin et invitations à usage unique avec droits granulaires sont implémentés.

## Sites cadeaux et création

- [x] **Aligner les chapitres sur les références** — Voyage, Lettres et Galerie reprennent les dispositions et interactions de Réa avec les données éditables du studio; Algorithmes n’est qu’un choix d’activation dans le studio et son expérience publique est intégrée sans exécution dans le dashboard.
- [x] **Reprendre le menu inférieur des sites de référence** — navigation capsule persistante inspirée de Marie Christa, état actif évident, zones tactiles, tooltips accessibles, son sélective et sans chevauchement avec les commandes.
- [x] **Reprendre les réglages cinématiques de référence** — le panneau, l’aperçu et le moteur Carrelfolio sont intégrés à la scène CRT, avec réglages et son synchronisé; le composant partagé sert la création, l’édition et le site public.
- [x] **Refaire la galerie publique** — légendes Tiptap assainies, cartes photo avec légendes accessibles sous l’image, agencements sélectionnables et aucune limite arbitraire de 100 photos.
- [x] **Refaire la gestion des médias galerie** — médiathèque avec vues grille/liste, recherche, aperçu, réorganisation, détails repliables et texte alternatif; création et édition gardent leurs flux de téléversement.
- [x] **Finaliser le chapitre Voyage** — chaque étape reçoit sa propre image par téléversement, choix dans la médiathèque ou URL HTTPS; aperçu en direct en création et édition. URLs HTTPS validées et tests ciblés réussis.
- [x] **Ajouter le chapitre Lettres et dictionnaire** — dictionnaire A–Z modifiable au dashboard, valeurs communes préremplies puis personnalisables pour chaque site, aperçu en création, édition et rendu public; migrations appliquées.
- [x] **Brancher les 36 algorithmes réutilisables** — les 24 algorithmes principaux et les 12 algorithmes d’analyste utilisent Pyodide local; formats de sortie et paramètres bornés vérifiés, tests Python principaux et exécution des valeurs par défaut analyste validés.
- [x] **Rendre les réglages de jeux réellement configurables** — catalogue Réa complet de 45 jeux, sélection conservée et réglages propres aux dix mini-jeux qui les exposent; valeurs persistées et réutilisées dans l’aperçu/public. Tests ciblés et typecheck réussis.
- [x] **Alléger l’assistant de création** — remplacer l’aperçu latéral par un récapitulatif discret et structurer les panneaux longs en accordéons accessibles.
- [x] **Permettre de modifier la composition d’un site** — l’édition permet maintenant d’ajouter, modifier, réordonner, désactiver et retirer des chapitres; étapes, galerie, activités et médias restent éditables, avec images du Voyage sélectionnables ou remplaçables par URL.
- [x] **Réparer l’éditeur Tiptap** — styles, barre d’outils, hauteur fixe, saisie, gras, compteur, restauration, annuler/rétablir, limites, collage nettoyé, navigation clavier et identifiants uniques sont vérifiés.
- [x] **Créer le dossier Cloudinary du projet** — `studio-de-voeux` a été créé puis vérifié avec succès; les clés n’ont pas été affichées.
- [x] **Étendre la bibliothèque média aux Souvenirs** — uploads signés d’images et de vidéos, contrôles Cloudinary côté serveur, descriptions facultatives, aperçu et liste des médias. La migration `0007_video_media.sql` est appliquée; Souvenirs récupère automatiquement les photos et vidéos du site.
- [x] **Ajouter la musique par site** — upload signé, sélection, paramètres, volume, lecture explicite, désactivation, détachement et persistance sont vérifiés sur un vrai fichier Cloudinary.
- [x] **Améliorer la sélection de musique et son édition** — cartes de pistes sélectionnables, état actif distinct, aperçu audio, paramètres de lecture et actions de remplacement/détachement/suppression.

## Studio et qualité visuelle

- [x] **Remplacer les données fictives du tableau de bord** — sites, visites, recherche, filtres, création, édition, duplication, publication, suspension, rotation et modération des réponses utilisent les données persistées; états vide/chargement/erreur présents.
- [x] **Supprimer tout contenu et toute action fictifs** — les faux sites, compteurs et activités du dashboard ainsi que le site destinataire de démonstration ont été retirés; les actions affichées appellent désormais l’API.
- [x] **Élargir le catalogue de polices** — sept paires locales sont disponibles et sélectionnables dans la création, l’édition, le dashboard et chaque site avec aperçu cohérent.
- [x] **Étendre les univers visuels** — 32 univers distincts, nommés et illustrés par des aperçus, sélectionnables en création et en édition.
- [x] **Clarifier univers, couleurs et lumières** — l’univers choisit l’ambiance globale; le panneau 02 s’appelle « Couleurs du thème » et les réglages lumineux restent propres à chaque animation.
- [x] **Améliorer les cartes de palette** — aperçu des accents et surfaces actualisé en direct avec les couleurs principale, secondaire et de fond, réglables en création puis en édition.
- [x] **Séparer configuration et expérience Algorithmes** — création limitée à l’activation du chapitre; le destinataire choisit et règle l’expérience publique, sans exécution dans le dashboard.
- [x] **Ajouter animations au scroll et retours d’interaction** — `ScrollReveal` révèle une fois, nettoie l’observateur, respecte la réduction des mouvements, fournit les états hover/focus/pressed et utilise la barre de défilement personnalisée.
- [x] **Vérifier les routes admin responsive en headless** — connexion, dashboard, création et édition vérifiés à 320, 390, 768 et 1024 px sans navigateur visible; aucun débordement horizontal du document. Les onglets Chapitres, Musique et Médiathèque s’ouvrent sans enregistrer de modification. Scrollbar `thin` avec couleurs calculées et règles CSS standard/WebKit confirmées sur le serveur.

## Demandes nouvellement signalées — à traiter avant livraison

- [x] **Associer une image à chaque étape du Voyage** — téléversement, médiathèque ou URL HTTPS, aperçu en direct et remplacement en édition/public.
- [x] **Réorganiser l’ajout des médias pendant la création** — photos par Galerie/Voyage, vidéos par Souvenirs et musique dans l’étape d’ouverture; médias facultatifs et téléversements reprenables.
- [x] **Retirer le chapitre public Musique** — la musique reste un réglage de site, contrôlé depuis le dock ou lancée après l’ouverture; aucune page ou sélection de chapitre Musique n’est nécessaire. Les anciens chapitres Musique sont masqués et retirés lors de l’enregistrement en édition; build et serveur local vérifiés.
- [x] **Rendre les champs de galerie facultatifs quand ils ne sont pas essentiels** — descriptions et légendes Tiptap restent facultatives; le texte alternatif peut être renseigné après upload.
- [x] **Uniformiser les champs obligatoires dans les formulaires concernés** — astérisques rouges et attributs requis pour les données véritablement nécessaires; genre, description, légende et médias non obligatoires.
- [x] **Expliquer les blocages du formulaire de création** — validation des étapes affiche un résumé accessible avant la création; le bouton final reste actif hors téléversement et ses erreurs sont annoncées.
- [x] **Auditer le catalogue public Jeux contre la référence** — 45 identifiants présents, activés par défaut et exposés aux filtres/cartes; tests de catalogue et de compatibilité des anciens IDs réussis.
- [x] **Appliquer la langue enregistrée au socle public** — document, accueil, dock, chapitres, intro, animations Souvenirs, jeux principaux et catalogue public utilisent les copies localisées disponibles pour les 17 locales; les traductions suivent la langue sauvegardée du site plutôt que celle du dashboard.
- [ ] **Localiser complètement les 24 mini-jeux** — métadonnées et libellés communs disponibles pour les 17 locales; règles, questions, données de partie, options, résultats et libellés accessibles doivent encore avoir une traduction propre à chaque locale et être testés, sans retour silencieux au français/anglais.
- [ ] **Localiser complètement les 12 jeux d’analyste** — catégories/métadonnées et quelques libellés communs ont commencé à être traduits; règles, scénarios, données, questions, réponses, explications et labels accessibles doivent encore avoir une traduction propre à chaque locale et être testés, sans retour silencieux au français/anglais.
- [x] **Fiabiliser les téléversements et retours médias** — extensions/formats supportés validés de la même façon côté studio et API, les navigateurs sans MIME ou avec `application/octet-stream` ne bloquent plus les médias admissibles (Cloudinary reste vérifié côté serveur); les aperçus vidéo de création ont une taille cohérente, le même fichier image peut être sélectionné à nouveau après upload et les ajouts/suppressions/descriptions confirment leur résultat visuellement. Tests de validation des formats/limites et Cloudinary réussis; upload Cloudinary réel non rejoué pour éviter de créer des ressources de test.
- [x] **Utiliser le genre choisi pour les accords et suggestions** — le genre reste facultatif; l’accueil utilise un accord genré uniquement lorsque le nom affiché correspond au prénom et que la langue a une forme genrée prise en charge, sinon il reste neutre.
- [x] **Ajouter la page publique Souvenirs de Réa sans refonte** — composant/rendu repris, photos et vidéos du site reliées automatiquement; aucun réglage manuel média par média dans la création.
- [x] **Vérifier les migrations et les parcours complets** — migrations 0004–0007, authentification, accès protégé, déconnexion et accès anonyme (401) vérifiés. Le parcours de création en six étapes, l’ajout facultatif d’images, la signature/complétion média simulée et l’édition d’un chapitre (ajout, modification du titre et sauvegarde) passent avec les écritures réseau interceptées; aucune donnée ni ressource Cloudinary persistante n’a été créée pour les tests.

## Corrections demandées — code intégré, validation visuelle restante

- [x] **Corriger les valeurs par défaut des Lettres** — valeurs A–Z intégrées et résolution override → dictionnaire utilisateur → valeurs intégrées; création, édition et public ne dépendent plus du chargement du dictionnaire.
- [x] **Diagnostiquer les actions de site** — le dashboard expose le message d’erreur API et la publication valide maintenant les chapitres selon leur contenu plutôt que d’exiger du HTML pour tous.
- [x] **Corriger l’icône alphabet indisponible** — remplacée par l’icône Lucide `type` dans le dashboard et la création; le build local ne signale plus d’icône manquante.
- [x] **Localiser l’écran verrouillé des sites protégés** — l’API publique expose uniquement la langue du site avec l’état verrouillé; le document et les libellés de déverrouillage peuvent ainsi suivre cette langue sans révéler de contenu privé.
- [x] **Remplacer l’aperçu latéral** — aperçu encombrant retiré en création au profit d’un récapitulatif discret.
- [x] **Replier les longs formulaires** — chapitres longs de création organisés en accordéons accessibles.
- [x] **Fournir les réglages Carrelfolio exacts du CRT** — panneau et moteur source intégrés, avec aperçu fidèle, contrôle audio local synchronisé, fréquence isolée par site et réglages partagés entre création, édition et public; les autres scènes gardent leurs commandes spécifiques.
- [x] **Valider les corrections** — tests ciblés (11/11), typecheck, lint ciblé, build de production, ressources Pyodide et serveur local port 3000 répondant en HTTP 200; les deux fichiers audio répondent en HTTP 200.

## Comparaison Réa et accès créateurs — reprise

- [x] **Repérer les catalogues de Réa** — la référence déclare 9 jeux principaux, 24 mini-jeux et 12 jeux d’analyste; conserver les pages et composants source comme référence, sans inventer de catalogue de remplacement.
- [x] **Reprendre l’expérience publique Algorithmes de Réa** — catalogue complet, filtres, cartes, recherche, vues de détail, navigation, réglages et code Python reliés au moteur local.
- [x] **Reprendre l’expérience publique Jeux de Réa** — 45 jeux, recherche, filtres, cartes, interactions, navigation et vrais jeux jouables intégrés aux sites cadeaux.
- [x] **Adapter les couleurs au thème** — les accents et rendus canvas des pages reprises suivent les couleurs du site sans remplacer leurs interactions.
- [x] **Harmoniser les chapitres publics** — Voyage, Lettres et Galerie gardent leur contenu configurable tout en reprenant les compositions et interactions des références.
- [x] **Reformuler les textes propres à l’anniversaire** — seuls les textes d’anniversaire ont été rendus neutres; consignes et règles fonctionnelles des jeux restent intactes.
- [x] **Permettre les invitations de créateurs autonomes** — invitation de créateur sans site ciblé; invitations de collaboration toujours limitées à un site.
- [x] **Ajouter l’ouverture globale des inscriptions** — commande super-admin pour les inscriptions créateurs; elle ne rend pas publics les sites privés.
- [x] **Gérer les invitations et les accès après création** — prénom visible et prérempli à l’acceptation; liste avec états en attente/acceptée/expirée/révoquée; modification/révocation des invitations en attente; activation de compte, création de sites et droits par site réservés au super-admin. La migration additive 0008 est appliquée; tests API simulés, typecheck, lint, build et parcours responsive vérifiés sans données de test persistantes.
- [x] **Appliquer la migration d’accès créateur** — migration additive `0006_creator_access.sql` appliquée via le script du projet sans afficher les secrets.
- [x] **Appliquer la migration de suivi des invitations** — `0008_invitation_management.sql` ajoute le prénom, le compte ayant accepté et la révocation sans exposer ni remplacer le hash du jeton.
- [x] **Valider le nouveau parcours côté code et serveur** — typecheck, lint, tests ciblés, build, migration, page admin et ressource analyste du serveur local vérifiés; le parcours authentifié reste à contrôler visuellement sans navigateur.

## Sécurité, documentation et livraison

- [x] **Corriger l’installation Vercel avec pnpm 11.12.0** — épingler pnpm `11.15.0` dans `package.json`; Corepack sélectionne cette version, l’installation `--frozen-lockfile` et le build de production réussissent.
- [x] **Lancer l’introduction cinématique sur l’accueil public** — monter l’intro CRT dès l’arrivée sur l’accueil, exécuter son script de fréquence par site avant l’hydratation pour éviter les clignotements et laisser le bouton « Découvrir » ouvrir normalement le site une fois l’animation terminée.
- [x] **Refaire la couverture publique** — composition éditoriale responsive accordée au thème, hiérarchie plus nette, destinataire affiché, illustration mise en valeur et sélecteur conservé; l’ouverture mène toujours au visualiseur 3D.
- [x] **Valider les correctifs publics et Vercel** — installation verrouillée pnpm 11.15.0, typecheck, lint ciblé, build, tests d’intro/design (11/11), démarrage automatique CRT testé avec une réponse publique interceptée, couverture testée à 1280×800 et 390×844 sans débordement; scrollbar `thin` et personnalisée conservée.
- [x] **Mettre en place une vraie authentification à deux facteurs** — enrôlement manuel TOTP avec lien `otpauth://`, codes de secours hachés et à usage unique, secrets chiffrés AES-GCM, anti-rejeu atomique sous verrou de ligne, limite de tentatives et procédure de réinitialisation locale confirmée; le compte super-admin existant n’est pas modifié par la migration `0011_totp.sql`. Tests RFC 6238 et d’intégrité du chiffrement réussis.
- [x] **Clarifier accès public, invitations et comptes** — inscription créateur fermée par défaut et pilotée par le super-admin; la connexion distingue état fermé et indisponibilité de l’API, les invitations restent acceptables, les sites publiés restent consultables par lien sauf mot de passe, et les droits de créateur restent limités au propriétaire ou aux permissions par site existantes.
- [x] **Séparer l’accueil public et ajouter des administrateurs par périmètres** — `/` devient une interface publique réduite vers la connexion privée, les inscriptions publiques sont fermées, les liens « Ouvrir le site » sont retirés du dashboard et les invitations peuvent créer un administrateur non super-admin avec des scopes modulaires ou un accès complet. Migration `0012_admin_scopes.sql` appliquée.
- [x] **Importer les fonctions utiles de l’archive Claude** — expérience Nouvel An opt-in par site, mini-jeux 2D/3D, capsule, partage avec retour visible, livre d’or modéré et migrations additives 0009–0011 intégrés; corrections cinématiques et gestion des invitations plus récentes conservées. Les fonctions Gemini et la génération de traductions envoyée à un service tiers n’ont pas été reprises.
- [x] **Créer les illustrations originales Aseprite et Blender** — sources éditables et exports ponctuels conservés dans `D:\art\studio-de-voeux`; les couvertures et chapitres publics utilisent désormais la collection de 25 illustrations 2D et le visualiseur GLB interactif.
- [x] **Produire une collection de 25 nouvelles illustrations Aseprite** — 25 PNG RGBA distincts en 256×256 dans `public/illustrations/2d` et 25 sources `.aseprite` éditables dans `D:\art\studio-de-voeux\collection-2d`; script générateur et commande de rendu vérifiés.
- [x] **Produire une collection de 25 nouvelles illustrations Blender** — 25 PNG RGBA distincts en 512×512 dans `public/illustrations/3d`, 25 scènes `.blend` dans `D:\art\studio-de-voeux\collection-3d` et 25 modèles GLB interactifs dans `public/illustrations/3d-models`; scènes exportées avec Blender 4.5.9 LTS.
- [x] **Intégrer les collections d’illustrations aux sites publics** — sélecteur 2D lié au thème sur la couverture, images contextuelles dans les chapitres, puis modèles GLB rendus et manipulables en 3D après ouverture; commandes au clavier, retours visuels, libellés localisés et respect de la réduction des animations.
- [x] **Publier le projet sur GitHub** — dépôt `Jehudiel270/studNovoGoda` initialisé sur `main`, secrets `.env` et ressources Pyodide générées exclus; le commit a été poussé puis comparé au SHA distant. Le worktree est propre et la branche suit `origin/main`.
- [x] **Révoquer et renouveler les secrets exposés** — renouvellement confirmé par l’utilisateur; l’authentification Cloudinary fonctionne avec les valeurs locales actuelles. Garder `.env` ignoré et `.env.example` sans secrets.
- [x] **Configurer les nouveaux secrets locaux** — secrets de base de données, Cloudinary et administration configurés sans exposition; un secret aléatoire de session a été généré localement, et `.env.example` ne contient que les noms de variables. `.env` reste ignoré; SMTP reste optionnel.
- [x] **Documenter stockage et déploiement** — [README.md](./README.md) décrit l’installation, les routes, l’authentification, les limites actuelles et le stockage audio Cloudinary/PostgreSQL.
- [x] **Vérifier le serveur local de production** — le serveur précis du port 3000 a été redémarré après build; la page d’invitations répond en HTTP 200. Scrollbar standard `thin` et WebKit 12 px, couleur calculée et page réellement défilable vérifiées à 1024×768 et 390×600 sans débordement horizontal.
- [x] **Publier le build intégrant les illustrations et les invitations** — TS1117 causé par trois clés de traduction russe répétées corrigé sans modifier les traductions; `pnpm typecheck` et `pnpm build` passent.
- [x] **Revalider le nouvel ensemble** — lint ciblé et tests d’invitation passent; 25 PNG distincts par format, transparence RGBA, dimensions vérifiées, 25 sources Aseprite et 25 scènes Blender confirmées. Le parcours invitation, modification/révocation et gestion des droits créateur a été vérifié avec réponses API interceptées, sans créer de données persistantes.

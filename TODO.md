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
- [x] **Localiser complètement les 24 mini-jeux** — catalogue, règles, questions, données de partie, options, résultats, descriptions et libellés accessibles sont traduits explicitement dans les 17 locales; tests ciblés refusent les fallback français/anglais.
- [x] **Localiser complètement les 12 jeux d’analyste** — catalogue, scénarios, données, questions, réponses, explications, règles, labels et syntaxe SQL sont traduits dans les 17 locales; tests ciblés vérifient les 12 jeux et refusent les fallback.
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

## Reprise demandée — interface, médias et confidentialité

- [x] **Corriger le refus de publication avec des images existantes** — les images enregistrées dans l’ancien HTML sont associées aux médias du site et migrées vers la galerie structurée avant validation; les nouvelles insertions vont directement dans la galerie. Test de régression ciblé ajouté.
- [x] **Simplifier et paginer le dashboard** — panneau « Dernier site publié » et activité supprimés; recherche, filtre d’état, tri, pagination, compteurs, états vides, contrôles clavier et alertes de rétention ajoutés. Dashboard authentifié vérifié à 1280×800 et 390×844 sans débordement, avec scrollbar personnalisée.
- [x] **Clarifier les écrans de création et modification** — destination d’insertion de galerie clarifiée, états et erreurs média améliorés, réorganisation par glisser-déposer HTML natif conservée avec commandes clavier, puis chapitres d’édition regroupés dans des accordéons rétractables. Éditeur, nouvelles scènes, médiathèque et page Nouvel An vérifiés visuellement.
- [x] **Ajouter un thème clair/sombre cohérent** — contrôle persistant, variables globales, sélecteurs et pages authentifiées adaptés. La palette par défaut du site est bleu lumineux/blanc sur fond bleu sombre, sans or; le bouton « Rétablir les couleurs par défaut » restaure cette palette. Modes clair/sombre vérifiés.
- [x] **Uniformiser les sélecteurs et les interactions** — sélecteurs natifs gardés pour le clavier et l’accessibilité, mais flèche, couleurs, options et focus centralisés et liés au thème; les changements de valeur ont été vérifiés dans le navigateur.
- [x] **Corriger la validation Souvenirs** — le chapitre Souvenirs est considéré complet dès qu’une photo ou une vidéo existe dans la médiathèque, sans exiger de texte HTML; l’ancienne erreur est supprimée et testée. Le site de vérification contient Souvenirs sans HTML avec huit images, et la règle accepte ce contenu.
- [x] **Replacer les accents or des interfaces** — les interfaces studio, les pages publiques de présentation, les sélecteurs, les focus, les surfaces sombres et la scrollbar utilisent bleu pur/blanc; les couleurs or restent possibles uniquement dans les thèmes des sites cadeaux.
- [x] **Remplacer le bouton de thème par une icône** — le contrôle clair/sombre est désormais une seule icône soleil/lune, placée en haut à droite, avec changement immédiat et accessible.
- [x] **Créer un menu administrateur persistant** — menu fixe et responsive partagé par toutes les pages authentifiées, état actif, scopes, navigation vers tous les sites, comptes, sécurité, médias, réponses, lettres, Nouvel An et confidentialité. L’ancien menu de dashboard est masqué pour éviter les doublons.
- [ ] **Recréer la page dédiée Tous les sites** — la route `/admin/sites` a été supprimée; le menu pointe temporairement vers la liste « Vos sites » du dashboard (`/admin#sites`). Recréer la page dédiée avec recherche, filtre, tri, pagination et actions.
- [x] **Ajouter un menu et un CTA à l’accueil public** — en-tête sticky avec Concept, Fonctionnalités, Confidentialité et CTA Découvrir, sans texte administrateur. Vérifié sur ordinateur et téléphone.
- [x] **Afficher les erreurs de site près de leur carte** — les erreurs de publication, suspension ou duplication restent dans la carte concernée au lieu d’être affichées dans une zone globale éloignée.
- [x] **Compléter l’invitation des administrateurs** — prénom, e-mail, mot de passe temporaire haché côté serveur et vérifié à l’acceptation; lien et mot de passe à communiquer séparément; scopes minimaux et changement des accès en attente. Aucun secret en clair dans le jeton, la base ou les journaux.
- [x] **Appliquer les scopes d’administration côté serveur** — audit des 38 routes d’administration; gardes des comptes, sites, médias, lettres, réponses et Nouvel An, routage de dashboard et délégation de scopes bornée; accès par site contrôlé. Tests unitaires des refus de scope ajoutés.
- [x] **Fixer une limite explicite pour les vidéos** — même limite centrale de 100 Mo utilisée par l’interface, la signature, la complétion Cloudinary, les tests de frontière et la documentation; durée maximale de 5 minutes documentée.

- [ ] **Réduire les limites média** — images 5 Mo maximum, vidéos 100 Mo maximum et durée vidéo 5 minutes maximum, affichées en français « Mo » et « minutes ».
- [ ] **Autoriser les alias MIME réels** — accepter les variantes JPEG/PNG/WebP/MOV/MP4/WebM que les navigateurs utilisent, tout en refusant les extensions/MIME contradictoires.
- [ ] **Afficher un retour d’échec sûr** — conserver les messages métier utiles dans la création et l’édition, sans exposer les détails internes API/Cloudinary au destinataire.
- [ ] **Retirer les refus de dimensions arbitraires** — ne pas rejeter une image valide de 5 Mo uniquement à cause d’une largeur/hauteur ou d’un nombre de pixels arbitraire; garder seulement les dimensions positives et les limites réellement demandées.
- [x] **Appliquer les migrations de cette reprise** — `0013_invitation_identity.sql` et `0014_privacy_requests.sql` exécutées par le migrateur du projet; les deux migrations sont enregistrées dans la base configurée.
- [x] **Publier une page de confidentialité et traiter les demandes de suppression** — page publique avec responsable, coordonnées, recours APDP, collecte limitée en débit et file réservée au super-administrateur; chaque demande est vérifiée et traitée manuellement, sans suppression automatique à la soumission.
- [x] **Appliquer la rétention confirmée des sites** — migration `0015_site_retention.sql` appliquée; sites existants reçoivent 30 jours à partir de la migration, les nouveaux 30 jours à partir de leur création; prolongation de 30 jours par le propriétaire ou un administrateur autorisé, rappels du dashboard dès J-7 et accès public bloqué à l’échéance.
- [x] **Permettre la conservation à vie par compte** — seul le super-administrateur peut autoriser un compte et le titulaire autorisé choisit explicitement « conserver à vie » lors de la création; l’échéance `NULL` représente l’exception permanente. Les duplications repartent sur 30 jours.
- [x] **Supprimer les sites expirés automatiquement** — cron Vercel quotidien, protégé par `CRON_SECRET`, supprime d’abord les médias Cloudinary puis les relations PostgreSQL sous verrou et peut être rejoué après échec. **À configurer avant déploiement :** définir `CRON_SECRET` dans les variables d’environnement Vercel.
- [x] **Vérifier les traductions automatiques et l’archive Claude** — les 24 mini-jeux et les 12 jeux d’analyste ont été vérifiés dans les 17 locales sans fallback silencieux; les tests ciblés passent. `scripts/translate-games.mjs` reste hors application, aucune chaîne privée/code n’est envoyée à Gemini, et l’archive Claude reste untracked hors du commit.
- [x] **Valider et livrer la reprise** — typecheck, lint pertinent, tests de rétention/design/localisation, migration 0016, build de production et vérification UI responsive/scrollbar réussis; le diff est inspecté, l’archive Claude est exclue, puis le commit est poussé vers `origin/main`.

## Signalement récent — création et menu mobile

- [x] **Autoriser chaque compte créateur à créer ses sites** — le lien « Mes sites » et le CTA ne dépendent plus d’un scope administrateur pour les créateurs; la même règle est appliquée côté API et testée. Les comptes administrateurs restent soumis au scope `sites`.
- [x] **Supprimer la double barre sur téléphone** — la barre d’actions redondante du dashboard est masquée au breakpoint mobile; les actions de navigation et de déconnexion sont disponibles dans le menu persistant.
- [ ] **Valider la capture mobile en production** — comparer le rendu authentifié avec la capture, vérifier le menu, le bouton de thème, l’absence du carré vide, l’ancrage « Mes sites » et le CTA à 390 px et 695 px.
- [ ] **Revalider les expériences cadeaux dans le navigateur** — navigation en haut/bas, lettres animées et variante Claude, chargeur en cœur, commandes adaptées au thème et volume musical.
- [x] **Réparer les contrats manquants du worktree** — rétablissement des imports d’inscription, des schémas Drizzle et des helpers de scope supprimés alors qu’ils restent consommés; les erreurs TypeScript et erreurs Rollup correspondantes disparaissent.
- [x] **Relancer les contrôles de livraison** — typecheck, build de production, tests ciblés, lint et `git diff --check` réussissent; le build avait signalé deux liens retour vers la route `/admin/sites` supprimée, désormais redirigés vers l’ancre réelle du dashboard.
- [ ] **Valider l’accès créateur sur un vrai dashboard** — avec le compte déjà inscrit de l’utilisateur, confirmer le CTA et la création via `/admin/sites/new`, puis tester la liste et le menu à 390 px et 695 px; ne pas demander ni exposer de mot de passe.
- [ ] **Aligner l’accueil sur STUDNOVOGODA** — retirer les mentions obsolètes « Studio de Vœux » et « invitations », afficher le logo, clarifier que l’inscription et la création de sites sont ouvertes, et rendre « Se connecter » visible comme CTA avec un accès distinct à l’inscription.
- [ ] **Ajouter les métadonnées de partage** — fournir titre, description, URL canonique, image absolue du logo et cartes Open Graph/Twitter à l’accueil et aux sites cadeaux; garder les sites cadeaux non indexés si nécessaire à leur confidentialité.
- [ ] **Confirmer le menu Annif Réa comme défaut réel** — comparer l’expérience publique, le réglage par défaut, les positions haut/bas et le dock de commandes; documenter l’absence de variante de navigation Annif Réa dans l’archive Claude avant toute adaptation.
- [x] **Réorganiser les extras du Nouvel An de Claude** — remplacer la grille d’emojis par une page plein écran organisée en souvenirs, jeux et créations; noms et textes localisés dans les 17 langues du site, palette du thème, mise en page responsive, navigation clavier et respect de la réduction des mouvements.
- [ ] **Vérifier les 21 activités du Nouvel An dans le navigateur** — tester les souvenirs, livre d’or, fuseaux horaires, fortune, roue, lanterne, dessin, musique, photobooth, cadeaux, toast, globe, guirlande, village, sapin photo, jeu, givre, feux d’artifice, capsule, carte et partage; contrôler les erreurs réseau et la navigation clavier sur téléphone et ordinateur.
- [ ] **Revalider le chargement des algorithmes** — observer une vraie première initialisation Pyodide puis une exécution, vérifier le cœur visible pendant chaque état occupé et la gestion de réduction des mouvements.
- [ ] **Auditer navigation et commandes de tous les sites cadeaux** — liens par défaut façon Annif Réa, choix haut/bas persistant en création/édition/public; dock unique distinct des liens de chapitres, réglages musique/volume/effets/thème lisibles selon chaque thème.
- [ ] **Vérifier et publier les changements** — inspecter le worktree complet, exclure les archives et secrets, ne committer que les changements demandés, pousser sur la branche suivie puis confirmer le commit distant et le déploiement Vercel avant d’annoncer la mise en ligne.

### Retours UI du 29 décembre 2026

- [ ] **Rendre discrète la barre de défilement du menu cadeau** — la masquer au repos et ne l’afficher que brièvement pendant le défilement, sans bloquer le scroll tactile, clavier ou lecteur d’écran.
- [ ] **Passer le dock de commandes cadeau en icônes** — retirer les libellés permanents; fournir des infobulles au survol et au focus clavier, puis afficher brièvement le libellé après activation.
- [ ] **Rendre les sites cadeaux réellement lisibles en thème clair** — corriger les couleurs de texte, surfaces, contrôles et états de réponse/algorithme avec les tokens du thème, sans régression sombre; vérifier le contraste.
- [ ] **Remplacer uniquement les icônes flottantes** — retrouver le fichier source exact « Club Otaku Remake », reprendre seulement son ensemble d’icônes et ne pas importer ou modifier ses animations, dimensions, opacités ou effets.
- [ ] **Améliorer le chapitre Réponse public** — expliquer clairement l’usage du formulaire, utiliser l’éditeur Tiptap évolué déjà présent dans le projet si son contrat est compatible avec l’API, et harmoniser le bouton d’envoi avec le thème.
- [ ] **Alléger l’affichage des algorithmes** — supprimer la grande surface thématique qui entoure l’expérience algorithme et adopter une présentation cohérente avec le chapitre jeux, tout en conservant le chargeur, les erreurs et les commandes.
- [ ] **Revalider les extras Nouvel An de Claude** — confirmer qu’ils sont une page dédiée, sélectionnable à la création/édition et accessible depuis le site publié, sans réintroduire un dock d’emojis.
- [ ] **Appliquer la translucidité avec mesure** — après recherche sur `backdrop-filter` et contraste WCAG, ne l’utiliser que sur quelques surfaces; conserver un fond suffisamment opaque pour que le texte reste lisible.
- [ ] **Vérifier les captures de bout en bout** — tester thème clair/sombre, survol, focus, clic, fin du délai de libellé, scroll, chapitre réponse et algorithmes sur téléphone et ordinateur; vérifier la scrollbar globale et `git diff --check`.

### Retour final du 29 décembre 2026 — capture et partage

- [ ] **Rendre la scrollbar du menu cadeau invisible au repos** — conserver le scroll tactile/clavier/lecteur d’écran, afficher la thumb uniquement pendant le défilement puis la masquer après un bref délai.
- [ ] **Passer le bouton d’accès aux commandes en icônes seules** — au clic afficher uniquement les icônes; les noms apparaissent au survol/focus et restent visibles brièvement après activation.
- [ ] **Corriger tous les thèmes clairs des sites cadeaux** — textes, surfaces, contrôles, formulaire Réponse, bouton d’envoi, commandes, navigation et états lisibles avec contraste suffisant; conserver les thèmes sombres.
- [ ] **Reprendre exactement les icônes flottantes de Club Otaku Remake** — utiliser le fichier source exact, changer uniquement le pool d’icônes, conserver les animations/dimensions/opacités/effets actuels du projet.
- [ ] **Finaliser le chapitre Réponse** — éditeur riche Tiptap évolué, explication précise qu’un message privé est envoyé au créateur et n’est pas affiché sur le site, bouton d’envoi aligné sur le thème.
- [ ] **Retirer la box thématique des Algorithmes** — reprendre la présentation ouverte du chapitre Jeux, garder chargeur, erreurs, commandes et exécution.
- [ ] **Transformer les extras Claude en page de site** — page dédiée sélectionnable à la création/édition, navigation depuis le site publié, activités organisées et améliorées sans grille d’emojis baclée.
- [ ] **Appliquer la translucidité avec mesure** — recherche officielle sur `backdrop-filter`/contraste, surfaces semi-transparentes limitées, fallback opaque et texte lisible.
- [ ] **Corriger les métadonnées sociales du partage** — vérifier que le logo absolu est réellement présent, accessible et utilisé par Open Graph/Twitter pour l’accueil et les sites cadeaux; conserver `noindex` pour les sites privés si nécessaire.
- [ ] **Vérifier la capture réelle** — test du menu, du dock, du thème clair, du scroll, du logo partagé, du chapitre Réponse, des Algorithmes et des extras sur téléphone/ordinateur.

### Retour du 29 décembre 2026 — thème clair, CRT, responsive et sécurité

- [ ] **Détecter toutes les couleurs fixes du thème clair** — auditer les composants cadeau, les jeux, les panneaux, les états vide/erreur/succès, les boutons et les surfaces; remplacer les valeurs or/noir/blanc fixes par des variables de composant/thème.
- [ ] **Faire fonctionner réellement l’introduction CRT** — vérifier le montage, le script head, la fréquence/session, la révision, le stockage, l’overlay, le son et le passage à la page; incrémenter la révision lors du changement vers CRT afin d’éviter un ancien stockage qui masque l’intro.
- [ ] **Corriger le responsive de création** — tester 320/390/695/768/1024/1280 px, éviter les grilles à quatre colonnes trop petites, les champs qui débordent, les actions collantes cachées et les panneaux CRT trop larges.
- [ ] **Renommer l’espace interne en `/workspace`** — les créateurs ne sont pas des administrateurs; afficher une URL claire d’espace de création, garder `/admin` uniquement comme ancienne route de redirection, conserver les API `/api/admin` internes.
- [ ] **Expliquer et vérifier la sécurité réelle** — distinguer namespace URL, rôle, scope, compte actif, permission par site, session httpOnly, cookies public-site et accès aux APIs; ne pas annoncer « sécurisé » sans vérifier les gardes.

### Retour du 29 décembre 2026 — jeux, suppression, CTA et couleurs

- [ ] **Activer tous les jeux au choix du chapitre Jeux** — le chapitre Jeux doit démarrer avec les 45 jeux actifs, sans exiger une sélection manuelle; conserver la possibilité de désactiver des jeux ensuite.
- [ ] **Afficher la prévisualisation des jeux dans le dashboard** — la création et l’édition doivent ouvrir le vrai `GameSettingsEditor` avec aperçu interactif, choix d’activité et réglages spécifiques.
- [ ] **Ajouter la suppression de site dans chaque dashboard** — action confirmée, suppression DB/Cloudinary, permissions owner/super-admin/scope sites, erreurs visibles près de la carte.
- [ ] **Vérifier le CTA d’inscription sur tous les sites cadeaux** — le footer de chaque site publié doit inviter à créer un compte et son propre site, y compris la page Souvenirs séparée.
- [ ] **Supprimer toute couleur or des interfaces** — remplacer les variables `--gold`, boutons, accents, focus, formulaires, inscriptions, création, édition et dashboard par bleu/blanc ou variables de thème.
- [ ] **Harmoniser le bouton d’entrée des sites cadeaux** — utiliser les couleurs du thème choisi, texte contrasté, focus et hover cohérents en mode clair/sombre.
- [ ] **Conserver le thème choisi en clair/sombre** — les accents, la couleur de fond et les surfaces du thème sélectionné restent les mêmes; seul le contraste texte/surface est adapté.

### Retour du 29 décembre 2026 — captures réelles, partage et accueil

- [ ] **Créer des sites réels et faire les captures** — connecter un compte créateur de test, créer des sites avec thèmes différents, capturer accueil verrouillé, ouverture, thème clair/sombre, menu, dock, Réponse, Algorithmes, Jeux et footer avec CTA d’inscription sur téléphone/ordinateur.
- [ ] **Revoir les thèmes clairs des sites cadeaux** — les captures montrent encore des fonds noirs, des surfaces noires, des textes illisibles et des composants qui ne suivent pas le thème; remplacer les couleurs fixes par des variables composant/thème.
- [ ] **Supprimer toute couleur or restante** — détecter les valeurs or/jaune/beige dans les formulaires, boutons, accents, focus, dashboard, connexion, inscription, création, édition, footer et sites; remplacer par bleu/blanc/variables de thème.
- [ ] **Corriger le bouton d’entrée des sites cadeaux** — l’ouverture utilise un gradient crème/or bleu; utiliser uniquement les couleurs du thème choisi, texte contrasté, hover/focus/disabled cohérents en clair/sombre.
- [ ] **Corriger le partage social** — forcer une URL Open Graph/Twitter absolue du logo avec cache-buster, dimensions 1200×630 ou 1536×1024, type PNG et URL canonique; vérifier le crawler et le cache Vercel.
- [ ] **Améliorer les retours de clic et chargement** — le bouton Se connecter/Créer/CTA doit afficher une attente visible, un état disabled, un spinner et un feedback réussi/erreur; pas de retour faible ou silencieux.
- [ ] **Animer le dashboard au scroll** — ajouter des révélations discrètes aux sections, cartes et listes, avec respect de prefers-reduced-motion, sans ralentir le dashboard.
- [ ] **Revalider l’inscription créateur** — vérifier que `/workspace/register` fonctionne, que l’inscription ouverte est visible, que les nouveaux comptes peuvent créer des sites et que chaque footer cadeau propose le CTA d’inscription.

### Retour du 29 décembre 2026 — upload média

- [ ] **Réduire les limites média** — images 5 Mo maximum, vidéos 100 Mo maximum et durée vidéo 5 minutes maximum, affichées en français « Mo » et « minutes ».
- [ ] **Autoriser les alias MIME réels** — accepter les variantes JPEG/PNG/WebP/MOV/MP4/WebM que les navigateurs utilisent, tout en refusant les extensions/MIME contradictoires.
- [ ] **Afficher un retour d’échec sûr** — conserver les messages métier utiles dans la création et l’édition, sans exposer les détails internes API/Cloudinary au destinataire.
- [ ] **Retirer les refus de dimensions arbitraires** — ne pas rejeter une image valide de 5 Mo uniquement à cause d’une largeur/hauteur ou d’un nombre de pixels arbitraire; garder seulement les dimensions positives et les limites réellement demandées.

### Retour du 29 décembre 2026 — audio, bulle Claude, scroll et suppression

- [ ] **Supprimer définitivement une piste audio depuis la médiathèque** — retirer d’abord la piste du site, puis supprimer le `site_media` correspondant et le fichier Cloudinary; conserver un message sûr si Cloudinary refuse.
- [ ] **Remplacer une piste audio sans laisser l’ancien média** — après activation de la nouvelle piste, supprimer l’ancien `site_media` de PostgreSQL même si Cloudinary refuse la suppression; conserver un état de nettoyage Cloudinary pour réessayer.
- [ ] **Vérifier le CTA d’inscription sur tous les sites cadeaux** — chaque footer public doit proposer « Créer votre propre site » et mener à `/workspace/register`, y compris Souvenirs.
- [ ] **Fermer automatiquement les bulles Claude** — les messages d’activité/partage du bouton Nouvel An doivent disparaître après 4–5 secondes et avoir un bouton de fermeture manuel.
- [ ] **Ajouter des apparitions au scroll** — révéler accueil, footer, chapitres et cartes avec `ScrollReveal`, respecter `prefers-reduced-motion` et garder les animations légères.
- [ ] **Optimiser les sites cadeaux** — charger paresseusement CRT, Nouvel An, jeux, algorithmes et visualiseur 3D; conserver les interactions et la réduction des mouvements.
- [ ] **Vérifier la suppression de site** — bouton visible dans chaque dashboard, propriétaire/super-admin/scope sites autorisés, suppression Cloudinary/PostgreSQL/cascade, message sûr et rechargement de liste.
- [ ] **Pousser tous les changements restants** — commit final, push `main`, vérifier `origin/main`, exclure `logo/` et `zip de claude/`.

### Retour du 30 décembre 2026 — champs texte et sélection des jeux

- [x] **Réduire le minimum des champs texte** — les voeux, la lettre, les surprises et autres champs de contenu acceptent un texte court non vide, sans exigence arbitraire de 20 caractères.
- [x] **Retirer l’aperçu interactif des jeux du dashboard** — l’édition conserve les réglages d’activité, mais aucun jeu n’est exécuté dans un aperçu dashboard.
- [x] **Sélectionner tous les jeux avec le chapitre Jeux** — choisir le chapitre Jeux dans la création active automatiquement tous les jeux, sans liste de sélection ni aperçu.

### Retour du 29 décembre 2026 — onglets créateur et contenus vides

- [x] **Afficher Réponses pour les créateurs** — l’onglet « Réponses » apparaît dans la navigation globale et dans le dashboard des comptes créateurs, même sans scope administrateur.
- [x] **Afficher Collaborations pour les créateurs** — l’onglet « Collaborations » apparaît pour les comptes créateurs; la page charge les invitations créées par ce compte et permet d’inviter sur un site modifiable.
- [x] **Autoriser les créateurs à consulter leurs invitations** — `/api/admin/invitations` retourne les invitations créées par le créateur connecté, sans exposer les invitations des autres comptes.
- [x] **Reconnaître le propriétaire comme modifiable** — `/api/admin/sites` retourne `canEdit` pour les sites possédés ou accordés, afin que le créateur puisse inviter un collaborateur sur son site.
- [x] **Garder des messages vides utiles** — Réponses, Invitations et Collaborations affichent un message explicatif quand il n’y a aucun contenu, avec une action adaptée.

### Retour du 29 décembre 2026 — corrections prioritaires actuelles

- [ ] **Vérifier l’upload/remplacement/suppression de son** — téléverser un son valide, vérifier l’activation, remplacer par un nouveau son, supprimer l’ancien `site_media` de PostgreSQL, supprimer l’ancien fichier Cloudinary si possible, garder un état de nettoyage si Cloudinary refuse, puis supprimer définitivement une piste depuis la médiathèque après retrait du site.
- [ ] **Vérifier le CTA créateur partout** — le footer de chaque route cadeau publiée doit contenir le CTA « Créer votre propre site », mener à `/workspace/register` et rester visible sur la page Souvenirs séparée.
- [ ] **Corriger la bulle du bouton Nouvel An en bas à gauche** — toute action qui affiche une bulle d’activité/partage doit la faire disparaître automatiquement après 4–5 secondes et permettre une fermeture manuelle; aucune bulle ne doit rester bloquée.
- [ ] **Ajouter les apparitions au scroll sur tous les sites cadeaux** — accueil, chapitres, cartes, footer et page Souvenirs doivent apparaître au scroll avec `ScrollReveal`, respect de `prefers-reduced-motion` et animations légères.
- [ ] **Optimiser tous les sites cadeaux** — charger paresseusement CRT, Nouvel An, jeux, algorithmes, visualiseur 3D et composants lourds; conserver les interactions, les thèmes, la réduction des mouvements et les images/sons.
- [ ] **Vérifier la suppression de site par chaque créateur** — le bouton doit être visible dans le dashboard, le propriétaire doit pouvoir supprimer son site, super-admin/scope sites autorisés doivent rester fonctionnels, Cloudinary/PostgreSQL/cascade doivent être supprimés, la liste doit se recharger.
- [ ] **Ne jamais afficher les détails internes API/Cloudinary** — trouver la cause réelle, corriger le comportement, garder seulement un message métier sûr dans l’interface et conserver les détails exacts uniquement dans les logs serveur.
- [ ] **Pousser tous les changements restants** — commit final, push `main`, vérifier `origin/main`, exclure `logo/` et `zip de claude/`.

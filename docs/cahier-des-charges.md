# Cahier des charges — Studio de sites-cadeaux 2027

*Document de référence · 24 décembre 2026 · Nom du projet provisoire · Mise en ligne visée : 31 décembre 2026*

## 1. Présentation

Studio de Vœux est un studio web qui permet de créer et gérer des sites-cadeaux complets, un par destinataire. Chaque site est une expérience web à part entière — avec plusieurs sections, médias et interactions — et non une carte ou un écran unique. Chaque destinataire reçoit un lien distinct et un mot de passe. La première occasion prise en charge est le Nouvel An 2027; les autres occasions ne font pas partie de cette première version.

**Objectifs**

- Offrir à chaque destinataire un site personnel, riche et adapté à son téléphone.
- Permettre au super admin de créer de nombreux sites, de gérer leurs liens et de tout régler sans toucher au code.
- Permettre au super admin d’inviter d’autres créateurs et de limiter leurs actions et leurs données par périmètre.

**Cadre** : projet non monétisé pour l’instant. Toutes les fonctionnalités de ce document font partie de la même livraison.

**Tout est désactivable** : chaque section, animation, son et jeu a son interrupteur, pour chaque site et dans les réglages globaux. Un élément désactivé ne s’affiche pas et ne laisse aucun vide.

## 2. Utilisateurs et droits

| Rôle | Description |
| --- | --- |
| Super admin | Le propriétaire. Seul utilisateur par défaut, accès total. |
| Créateur | Personne invitée par le super admin; ses autorisations et son périmètre sont configurables. |
| Lecteur | Invité qui consulte les sites attribués sans les modifier. |
| Destinataire | Accède à son site avec son lien et le mot de passe du site; aucun compte n’est nécessaire. |

**Périmètres réglables pour chaque invité**

- Sites visibles : les siens, une sélection, ou tous.
- Actions : créer, consulter, modifier, publier, suspendre, renouveler le lien, supprimer, dupliquer.
- Modules : styles, animations, jeux, musiques, traductions, statistiques.
- Limites : nombre de sites, nombre de médias par site, date d’expiration de l’accès au dashboard.

Aucune inscription publique : un créateur entre uniquement par une invitation à usage unique. Les droits sont vérifiés côté serveur à chaque requête. Seul le super admin gère les utilisateurs, les périmètres et les réglages globaux. Le compte super admin est l’unique compte initial.

## 3. Parcours principaux

**Créer un site** : se connecter, choisir « Nouveau site », sélectionner le modèle Nouvel An, renseigner le destinataire et les sections, ajouter textes et médias, vérifier les aperçus mobile et ordinateur, puis enregistrer en brouillon ou publier. Le studio fournit le lien et le mot de passe à transmettre séparément. La création en lot peut préparer plusieurs brouillons à partir d’une liste de destinataires.

**Recevoir un site** : ouvrir le lien personnel, saisir le mot de passe, puis parcourir le site complet : accueil, souvenirs, galerie, lettre, jeux, ambiance sonore activable, surprise et réponse.

## 4. Espace d’administration

- **Accueil** : nombre de sites, brouillons, publiés, visites, réponses reçues, jours avant minuit.
- **Sites** : liste avec recherche et filtres (destinataire, langue, statut, auteur), duplication, archivage, suspension et suppression.
- **Éditeur** : composition du site par sections, aperçu en direct (mobile et ordinateur) et enregistrement automatique en brouillon.
- **Médiathèque** : photos, images, décors et musiques.
- **Styles** : créer, modifier, dupliquer un thème.
- **Langues** : ajouter une langue et corriger les traductions.
- **Utilisateurs** : invitations, rôles, périmètres, suspension.
- **Réglages** : valeurs par défaut, limites, modèles de messages.
- **Journal** : qui a créé, modifié ou supprimé quoi.
- **Apparence du dashboard** : chaque utilisateur choisit son thème, ses couleurs, le mode clair ou sombre et les effets (neige comprise).

## 5. Fiche destinataire

| Groupe | Champs |
| --- | --- |
| Identité | Prénom, surnom affiché, sexe (femme, homme, neutre), lien avec toi (famille, ami, couple, collègue, autre) |
| Langue et ton | Langue, tutoiement ou vouvoiement, fuseau horaire |
| Messages | Message principal, messages secondaires, signature, message secret à débloquer, message vocal ou vidéo facultatif |
| Souvenirs et médias | Zéro ou plusieurs photos, légende par média, ordre, recadrage, photo principale, vidéos et musique facultatives |
| Apparence | Style, couleur principale, couleur secondaire facultative, police, musique |
| Sections et effets | Sections du site activées, animations, intensité, jeux activés |
| Publication et accès | Brouillon ou publié, date d’ouverture, mot de passe obligatoire, lien actif/suspendu, expiration facultative; action de rotation du lien |

Le sexe et le ton servent à accorder les textes automatiques (« Cher » ou « Chère », par exemple). Une section vide ne s’affiche pas : sans photo, le site reste complet et cohérent.

## 6. Site-cadeau du destinataire

Le site est composé de sections navigables; l’ouverture cinématique ou l’enveloppe est une introduction facultative, pas le cadeau à elle seule.

1. **Accueil** : identité visuelle et introduction personnelle.
2. **Souvenirs** : chronologie et textes associés.
3. **Galerie** : carrousel, polaroïds, mosaïque ou livre souvenir, au choix.
4. **Lettre** : message personnel révélé progressivement, avec voix ou vidéo facultative.
5. **Vœux** : souhaits pour 2027 et résolutions facultatives.
6. **Jeux** : jeux choisis pour ce destinataire.
7. **Ambiance sonore** : musique facultative, toujours activée par un geste explicite.
8. **Surprise finale** : message secret ou révélation.
9. **Réponse** : le destinataire envoie un mot ou une réaction, visible dans le dashboard.

L’ordre, le contenu et l’activation des sections sont définis par site. Une navigation adaptée au site permet de parcourir les chapitres.

Commandes accessibles : couper le son, réduire les effets, revenir à l’accueil ou revoir l’introduction si elle est activée.

## 7. Styles et couleurs

Un style définit le fond, les décors, les formes, les transitions, la musique et les particules par défaut. La couleur principale et la couleur secondaire de la personne s’appliquent par-dessus. La typographie est réglable indépendamment pour le dashboard et pour chaque site-cadeau.

**Paires typographiques disponibles**

- Fraunces + Manrope — chaleureux et expressif.
- DM Serif Display + DM Sans — éditorial et contemporain.
- Cormorant Garamond + Plus Jakarta Sans — raffiné et romantique.

La paire par défaut retenue est DM Serif Display + DM Sans. Le dashboard et chaque brouillon de site peuvent choisir indépendamment l’une des trois paires; le choix du site est inclus dans son brouillon et s’applique à son aperçu.

**Styles à livrer**

- Nuit et or
- Féerie enneigée
- Aurore boréale
- Feux d’artifice en ville
- Festif multicolore
- Pixel art rétro
- Néon futuriste
- Galaxie
- Minimaliste chic
- Art déco
- Chalet et bougies
- Lanternes célestes
- Jardin floral
- Conte illustré
- Tropical au coucher du soleil
- Tissus et motifs chaleureux

Le système vérifie le contraste des couleurs choisies et ajuste la couleur du texte pour qu’il reste lisible. Un thème est une configuration : en ajouter un ne demande pas de refaire les pages.

## 8. Animations

| Effet | Réglages |
| --- | --- |
| Neige | densité, taille, vitesse, vent |
| Particules | forme (étoiles, cœurs, bulles, paillettes), quantité, couleur, réaction au doigt |
| Feux d’artifice | fréquence, couleurs, lancement au toucher |
| Confettis | moment de déclenchement, quantité |
| Guirlandes lumineuses | rythme, couleurs |
| Ballons | quantité, vitesse |
| Lanternes volantes | quantité |
| Étoiles filantes et aurore | intensité |
| Traînée sous le doigt | forme, couleur |
| Texte animé | machine à écrire, apparition, scintillement |
| Objets 3D | horloge, cadeau, boule à neige |

Chaque effet a un interrupteur. Des boutons « Tout activer », « Tout couper » et des préréglages (doux, festif, spectaculaire) sont disponibles. Le site réduit les effets sur un appareil lent et respecte le réglage système de réduction des animations.

## 9. Jeux et algorithmes

| Jeu | Principe | Logique |
| --- | --- | --- |
| Memory | Retrouver les paires avec ses photos | mélange de Fisher-Yates |
| Puzzle glissant | Reconstituer une photo | vérification que le puzzle est résoluble |
| Labyrinthe de minuit | Atteindre l’horloge | génération et résolution de labyrinthe |
| Attrape-étincelles | Toucher les feux avant qu’ils s’éteignent | difficulté progressive |
| Quiz | Questions écrites par toi | score |
| Roue 2027 | Tirer une prédiction amusante | tirage pondéré |
| Carte à gratter | Découvrir un vœu | surface grattée calculée |
| Biscuit de vœux | Ouvrir pour lire un message | tirage sans répétition |

Chaque jeu est activable séparément, jouable au doigt, et peut débloquer le message secret. Les jeux à photos sont masqués s’il n’y a pas assez de photos.

## 10. Langues

**Langues de départ** : français, anglais, espagnol, portugais, allemand, italien, néerlandais, polonais, russe, ukrainien, turc, arabe, hindi, chinois simplifié, japonais, coréen, swahili.

- La langue est choisie par site, indépendamment de celle du dashboard.
- Sont traduits : boutons, titres, jeux, vœux prédéfinis et messages d’erreur.
- Les messages personnels s’affichent tels que tu les as écrits.
- Les textes prévoient des variantes selon le sexe et le ton.
- L’arabe s’affiche de droite à gauche ; les écritures non latines ont des polices adaptées.
- Une traduction manquante retombe sur l’anglais et apparaît dans la liste à corriger.
- Les traductions automatiques restent marquées « à relire » jusqu’à validation.

## 11. Architecture technique

| Besoin | Choix |
| --- | --- |
| Framework | Nuxt 4 (dernière version stable ; Nuxt 5 est encore en alpha), TypeScript |
| Interface du dashboard | Nuxt UI et Tailwind CSS |
| Base de données | Neon (PostgreSQL) avec Drizzle ORM |
| Authentification | nuxt-auth-utils, mots de passe hachés |
| Photos et images | Cloudinary avec envois signés, affichage par @nuxt/image |
| Langues | @nuxtjs/i18n |
| Animations | GSAP, canvas-confetti |
| Neige et particules | tsParticles |
| 3D | TresJS (Three.js), modèles glTF |
| Son | Howler.js |
| Validation | Zod |
| Utilitaires | VueUse, Pinia |
| Hébergement | Vercel |

Les versions exactes sont figées dans le fichier de verrouillage à l’installation. La 3D et les jeux sont chargés seulement quand le site les utilise.

## 12. Modèle de données

| Table | Contenu principal |
| --- | --- |
| users | identité, mot de passe haché, rôle, préférences d’apparence |
| permissions | périmètre de chaque invité |
| invitations | jeton, rôle, expiration |
| gift\_sites | auteur, destinataire, langue, thème, couleurs, statut, dates |
| site\_access | empreinte du lien aléatoire, empreinte du mot de passe, état actif/suspendu, dates de rotation et d’expiration |
| site\_sections | sections activées, ordre et contenu spécifique (JSON validé) |
| site\_settings | animations et jeux (JSON) |
| site\_media | identifiant Cloudinary, type (photo, audio, vidéo), légende, ordre |
| site\_messages | type, texte |
| themes | nom, configuration (JSON) |
| musics | fichier, titre, licence |
| languages, translations | codes, clés, textes, état de relecture |
| replies | site, mot, réaction ou résolutions, choix de partage, date |
| events | visite d’un site, jeu joué |
| audit\_log | utilisateur, action, date |

## 13. Pages principales

| Adresse | Rôle |
| --- | --- |
| /login | connexion |
| /invite/\[jeton\] | activation d’un compte invité |
| /admin | accueil |
| /admin/sites, /admin/sites/new et /admin/sites/\[id\] | liste et éditeur par sections |
| /admin/themes, /admin/media, /admin/languages | contenus |
| /admin/users, /admin/settings | super admin |
| /v/\[code\] | site-cadeau du destinataire |

## 14. Sécurité et vie privée

- Chaque site a un lien aléatoire non devinable et un mot de passe obligatoire, transmis séparément; les liens sont exclus des moteurs de recherche.
- Une modification peut rester en brouillon sans changer la version publiée. La publication met à jour le contenu au même lien et conserve la possibilité de préparer un nouveau brouillon.
- Le super admin peut suspendre un lien; il peut aussi le renouveler aléatoirement, ce qui invalide immédiatement l’ancien lien sans supprimer le site.
- Limitation des essais sur la connexion, les mots de passe des sites et les réponses.
- Contrôle du type et de la taille des fichiers envoyés ; suppression des données de localisation des photos.
- Supprimer un site supprime aussi ses médias sur Cloudinary selon la politique de rétention définie.
- Clés secrètes uniquement côté serveur, dans les variables d’environnement.
- Aperçu de lien (WhatsApp, etc.) sans photo personnelle par défaut.
- Accord de la personne ou de ses proches avant de partager des photos sensibles.

## 15. Qualité attendue

- Conçu d’abord pour le téléphone, puis tablette et ordinateur.
- Affichage de l’enveloppe en moins de 3 secondes en 4G.
- Animations fluides sur un téléphone de milieu de gamme.
- Contrastes lisibles, navigation au clavier, textes alternatifs, son jamais imposé.
- Sauvegarde de la base avant la mise en ligne.

## 16. Ressources graphiques et sonores

- **Blender** : horloge, cadeau, boule à neige, chiffres 2027, en modèles légers glTF.
- **Aseprite** : personnages, décors et objets du thème pixel art et des jeux.
- **Musiques et sons** : uniquement libres de droits ou créés par toi, avec la licence notée.
- **Éléments d’autres projets** : à inventorier (composants, authentification, dashboard, jeux) avant d’écrire un équivalent.

## 17. Calendrier cible et ordre de construction

| Date | Travail |
| --- | --- |
| 24 et 25 décembre | Projet, base, connexion, rôles, envoi vers Cloudinary, mise en ligne de test |
| 26 décembre | Éditeur de sites, aperçu, lien et mot de passe |
| 27 décembre | Site multi-sections complet et moteur de styles |
| 28 décembre | Neige, particules, animations, son, 3D |
| 29 décembre | Jeux, langues |
| 30 décembre | Périmètres, sécurité, tests sur vrais téléphones |
| 31 décembre | Corrections, sauvegarde, envoi des liens |

Le site est déployé dès le premier jour et testé après chaque étape. Les sites réels peuvent être préparés dès le 27.

## 18. Critères de validation

- [ ] Seul le super admin peut se connecter tant qu’il n’a invité personne.
- [ ] Un invité ne voit et ne modifie que ce que son périmètre autorise.
- [ ] Plusieurs sites peuvent être créés et publiés sans toucher au code.
- [ ] Un site sans photo reste beau et complet.
- [ ] Chaque site s’affiche dans sa langue, avec les bons accords.
- [ ] Style, couleurs, animations et jeux choisis sont respectés.
- [ ] Le compte à rebours suit le fuseau du destinataire.
- [ ] Un site en brouillon ou suspendu n’affiche aucune donnée personnelle au destinataire.
- [ ] Le renouvellement du lien invalide l’ancienne adresse; le nouveau lien conserve le contenu et le mot de passe du site.
- [ ] Le site fonctionne sur Android et iPhone.
- [ ] La réponse du destinataire arrive dans le dashboard.

* [ ] Chaque fonctionnalité peut être désactivée sans casser la mise en page.

## 19. Fonctionnalités et jeux ajoutés

Ces ajouts font partie de la même livraison. La course vers minuit et les fragments secrets sont retenus. Chaque élément s’active ou se coupe par site.

### Fonctionnalités

| Fonctionnalité | Principe | Date prévue |
| --- | --- | --- |
| Message vocal ou vidéo | Ta voix ou ta vidéo dans le site, stockée sur Cloudinary. Fonction livrée, usage facultatif | 27 décembre |
| Mes résolutions | La personne note ses résolutions pour l’année prochaine, les retrouve sur son site, les télécharge et choisit de les partager ou non | 27 décembre |
| Livre d’or | Des proches ajoutent un mot par un lien de contribution, publié après ta validation | 30 décembre |
| Photomaton festif | Selfie avec un cadre de fête, gardé sur le téléphone | 28 décembre |
| Secouer la boule à neige | Secouer le téléphone ou toucher l’écran déclenche une tempête de neige | 28 décembre |
| Affiche souvenir | Image souvenir du site à télécharger | 28 décembre |
| Alerte d’ouverture | Tu es prévenu quand le site est visité | 30 décembre |
| Création en lot | Importer une liste de destinataires et de langues pour préparer les brouillons de sites | 26 décembre |

### Jeux

| Jeu | Principe |
| --- | --- |
| Course vers minuit | Un personnage en pixel art court et saute jusqu’à 2027 |
| Bataille de boules de neige | Viser des cibles qui apparaissent |
| Feux en rythme | Toucher les fusées en suivant la musique |
| Constellation | Relier les étoiles pour révéler un dessin ou un prénom |
| Vrai ou faux sur nous | Des souvenirs communs à deviner |
| Chasse aux objets | Retrouver des objets cachés dans le site |

### Progression

Chaque jeu réussi donne un fragment du message secret. Les fragments se répartissent entre les jeux activés sur le site. Quand ils sont tous réunis, la surprise finale s’ouvre. Un bouton permet de passer un jeu, pour que personne ne reste bloqué. Sans aucun jeu, le message secret s’affiche directement, ou pas du tout s’il est désactivé.

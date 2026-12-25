# Assets V3 — registre des ressources

## Identité

| Fichier | Usage | État | Notes |
|---|---|---|---|
| `images/v3/brand/ays-mark.svg` | Fichier de référence du monogramme AYS (non chargé par les pages) | Redessiné (phase 2, P2-3) | viewBox 84 × 40, trait 5 en `currentColor`, point `#536BC5` ; 330 o. Les pages utilisent la même forme en SVG en ligne (`app.js`, pied de page). |
| `images/favicon.svg` | Favicon (navigateurs qui lisent le SVG) | Proposition (phase 2, P2-3) | 32 × 32, carré encre `#171D29`, Y du monogramme en ivoire, point `#93A6EC` ; 302 o, sans dégradé. PNG (32, 180, 192, 512, masquables) inchangés (écusson v1) jusqu'à validation de la signature. |
| ~~`images/v3/cyber-atlas.svg`~~ | Ancienne scène de l'accueil | **Supprimé** (phase 2, P2-1) | Remplacé par la carte au trait en SVG en ligne de `v3/cyber-atlas.js`. |
## Assets prévus (plan de la phase 2)

24 décembre 2026. **Registre de travail : aucune image de ce tableau n'est créée par ce document.** « En place » = déjà dessiné dans le code de la branche (SVG en ligne, à revoir en revue visuelle) ; « à faire » = à dessiner ; « à corriger » / « à remplacer » = existe mais ne respecte pas la charte. Format commun, sauf mention : **SVG au trait, en ligne, local**, classes `il-*` (`il-t` encre, `il-d` atténué, `il-a` accent d'univers, `il-f` / `il-ft` secondaire, `il-s` surface, `il-p` aplat d'accent), trait 1,5, couleurs des jetons uniquement (thème clair et sombre automatiques), ni dégradé, ni filtre, ni texte dans l'image ; décoratif (`aria-hidden`) quand le titre est écrit à côté. Charte : `DESIGN-SYSTEM.md` § 8. Dimensions = `viewBox`.

### Accueil

| Asset | Emplacement (route + sélecteur) | Dimensions | Format | Intention | État |
|---|---|---|---|---|---|
| Hero « De la page à l'interface » | `#accueil` `.cc-acc-ill[data-ill="accueil"]` | 520 × 440 | SVG en ligne (`v3/visuels.js`, `ACCUEIL`) | Comprendre, puis pratiquer : une ligne surlignée reliée à un panneau d'interface | en place |
| Cyber Atlas — carte en 4 territoires | `#accueil` `.cc-atlas__scene svg.cc-atlas__art` | 1200 × 800 | SVG en ligne (`v3/cyber-atlas.js`, `T` et `R`), groupes `[data-t="1…4"]`, liaisons `[data-r="1…5"]` (entrée, 1 → 2, 2 → 3, 3 → 4, retour pointillé 4 → 1), classes `at-*` sur les jetons | Carte éditoriale parcourue en 4 séquences, caméra sur le SVG entier ; 1 : porte, badge, téléphone, clé ; 2 : deux feuillets reliés à travers un coffre, base de sauvegarde ; 3 : mur et brèche, message à double fond, triangle d'alerte ; 4 : boucle à quatre repères, copie hors ligne débranchée. ≈ 110 éléments ; module 5,2 Ko gzip (textes FR / EN et contrôleur compris) | en place (phase 2) |
| Cyber Atlas — vignettes mobiles | `#accueil` `.cc-atlas__vignette` dans chaque `li[data-atlas-step]` (< 900 px) | recadrages 520 × 340 (`VB`) | même chaîne SVG que le territoire, autre `viewBox` (pas de `<use>`, pas d'identifiant dupliqué) | Montrer le territoire à côté du texte quand le visuel n'est pas collant ; aucun octet téléchargé en plus | en place (phase 2) |
| Cyber Atlas — repères d'étape | `#accueil` `.cc-atlas__caption` (« Étape n sur 4 » + `.cc-atlas__reperes`) | 4 points de 10 px | HTML + CSS | Progression discrète en 4 étapes nommées (remplace `<progress>`) | en place (phase 2) |
| Vignettes des jeux de l'accueil | `#accueil` `.cc-acc-apercus .cc-card-jeu__decor` (Phishing, Fraude, Mot mystère) | 320 × 180 | SVG en ligne (`DECOR`) | Un décor par jeu : boîte de réception, appel, lettres du mot | en place |
| Vignettes des jeux de détente | `#accueil` `.cc-acc-detente .cc-card-jeu__decor` (les 4 jeux mis en avant, `v3/detente.js`) | 320 × 180 | SVG en ligne (`FUN_DECOR` de `v3/visuels.js`) | Morpion, Serpent, Casse-code, Mémoire ; les 7 autres sont en lignes, sans vignette | en place |

### Identité

| Asset | Emplacement (route + sélecteur) | Dimensions | Format | Intention | État |
|---|---|---|---|---|---|
| Monogramme AYS (en-tête) | — | — | — | Abandonné (P2-3) : l'en-tête ne porte que la marque « Comprendre la cyber » ; une seule signature, dans le pied | retiré |
| Monogramme AYS en ligne (pied) | toutes routes, `#foot-name svg.cc-ays` ; pied des pages statiques | viewBox 84 × 40, affiché 32 px | SVG en ligne, `currentColor` (`--text-2`), point `var(--u-accent)`, trait 5 ; nom accessible « Signature AYS » / « AYS signature » ; styles `v3/coque.css` | Signature discrète qui suit le thème (≥ 3:1 en clair et en sombre) | en place (phase 2) |
| Favicon V3 | `index.html` `<link rel="icon">`, `404.html`, pages statiques | 32 × 32 (SVG) ; PNG 32, 180, 192, 512 et masquables | SVG local ; PNG à dériver | Carré encre, Y du monogramme en ivoire et point bleu | SVG en place (proposition) ; PNG à régénérer après validation de la signature |

### Les deux univers

| Asset | Emplacement (route + sélecteur) | Dimensions | Format | Intention | État |
|---|---|---|---|---|---|
| « Lire entre les lignes » | `#comprendre` `.cc-u-bandeau__ill` | 480 × 360 | SVG en ligne (`v3/comprendre.js`, `ART`) | Trois feuillets, une ligne soulignée renvoyée à une note en marge | en place |
| Illustration « À la une » | `#comprendre` `section[aria-labelledby="u-une"] .cc-card-edito__fig` | 480 × 300 | SVG en ligne (`UNE_ART`) | Accompagner l'article à la une | en place |
| « Banc d'essai » | `#pratiquer` `.cc-u-bandeau__ill` | 480 × 360 | SVG en ligne (`v3/pratiquer.js`, `ART`) | Trois panneaux d'interface superposés : formulaire, réglette, file | en place |

### Couvertures

| Asset | Emplacement (route + sélecteur) | Dimensions | Format | Intention | État |
|---|---|---|---|---|---|
| 16 couvertures d'articles | `#articles` `.cc-bib__couv[data-couv="<slug>"]`, `.cc-bib__vignette[data-couv]` et `#article-<slug>` `[data-couv]` (après l’affichage) | 480 × 300 (emplacement réservé) | SVG en ligne (`v3/couvertures.js`) | Une idée par article (décision V3-26) | en place |
| 6 couvertures de fiches mémo | `#fiches` (cartes de la bibliothèque) et en-tête de `#fiche-<slug>` | 480 × 300 | SVG en ligne (`memo.js`, `MM_ART`) | Une idée par fiche (faux message, mots de passe, double authentification, sauvegardes, compte piraté, assistant IA), sans reprendre la couverture de l'article lié | en place (visuels 2026-12-25) |

### Concepts

| Asset | Emplacement (route + sélecteur) | Dimensions | Format | Intention | État |
|---|---|---|---|---|---|
| 6 pictogrammes de thème (comptes, arnaques, failles, réseaux, risques, IA) | `#comprendre` et `#pratiquer` `.cc-filtres .cc-filtre` ; `#glossaire` filtres par thème | 24 × 24 | SVG en ligne depuis `CY.ICONS` (`app.js`) ; réemploi de 3 icônes existantes (e-mail, document, norme) et ajout de 4 symboles (compte, faille, réseau, IA) ; trait 1,5, `currentColor` | Reconnaître les thèmes d'un coup d'œil, avec le nom conservé à côté ; sans cadenas, bouclier ni capuche | en place |
| 4 glyphes de territoire de l'Atlas | `#accueil` `.cc-atlas__num` (à côté du numéro) | 24 × 24 | SVG en ligne depuis `CY.ICONS` (`app.js`) ; compte, document, faille et cycle de résilience (formes communes réutilisées) | Relier chaque chapitre à son territoire sans remplacer son numéro ni son titre | en place |

### Outils

| Asset | Emplacement (route + sélecteur) | Dimensions | Format | Intention | État |
|---|---|---|---|---|---|
| 12 aperçus d'outil | `#outils` `.cc-card-outil__apercu` et `.cc-o-phare__ap` (`v3/outils.js`, `AP`) ; `#pratiquer` (`APERCU`, `MINI`) | 240 × 96 | SVG en ligne | Représentation fidèle et fictive du résultat de chaque outil | en place |
| Visuel d'en-tête : Vulnérabilités | `#outil-vulns` `#tp .c-t6-hd` | 480 × 240 | SVG en ligne (`v3/outil-art.js`) | File de priorités, niveaux et délai, données fictives | en place (chargement ciblé) |
| Visuel d'en-tête : Score d'hygiène | `#outil-hygiene` `#tp .c-t6-hd` | 480 × 240 | SVG en ligne (`v3/outil-art.js`) | Radar des gestes, mesures et priorités | en place (chargement ciblé) |
| Visuel d'en-tête : Plan de récupération | `#outil-recuperation` `#tp .c-t6-hd` | 480 × 240 | SVG en ligne (`v3/outil-art.js`) | Liste d'étapes et boucle de reprise | en place (chargement ciblé) |

### Environnements des jeux

Surface vert-gris (`--vert-surface`) ; l'élément à trouver ressort par la forme **et** l'accent (charte § 8). Vignette de carte = `.cc-card-jeu__decor` (320 × 180) ; environnement = fond et éléments de la zone de jeu `#g7-zone` (largeur fluide, viewBox indiqué).

| Asset | Emplacement (route + sélecteur) | Dimensions | Format | Intention | État |
|---|---|---|---|---|---|
| Boîte de réception (enquête) | `#jeu-phishing` `#g7-zone` | 960 × 600 (liste + message), version mobile 360 × 640 | SVG en ligne + HTML | Prototype 1 (`GAME-AUDIT.md`) : boîte fictive, zones d'indices, carnet | à faire |
| Salle de veille | `#jeu-triage` `#g7-zone` | 960 × 540 (plan Internet / interne / isolé), mobile 360 × 560 | SVG en ligne | Prototype 2 : plan des zones, jetons de faille, nuit animée | à faire |
| Terrain du serpent | `#jeu-serpent` `#g7-zone` (grille) | 400 × 400 (20 × 20) | SVG en ligne ou canvas aux couleurs des jetons | Prototype 3 : grille au trait, paquets, pare-feu nommés | à faire |
| Plan de la PME | `#jeu-attaque` `.gc-flat` | 360 × 172 aujourd'hui ; 720 × 360 prévu | SVG généré (`svgMap()`) | Repassé en jetons V3 et lisible sur mobile | à corriger |
| Téléphone et journée | `#jeu-verifier` `#vf` | 360 × 640 | SVG en ligne + HTML | File de demandes sur une journée | à faire |
| Journal de l'assistant | `#jeu-ia` `#g7-zone` | 960 × 540 | HTML + pictogrammes 24 px existants | Demande, source, action, journal | à faire |
| Fichier de configuration | `#jeu-config` `.cfg-card` | fluide | HTML + CSS | Revue en deux temps, ligne corrigée en surbrillance | à faire |
| Appel en cours | `#jeu-fraude` `#fd` | 360 × 640 | SVG en ligne + HTML | Écran d'appel, bulles de répliques | à faire |
| Vignette Vérifier avant d'agir | `#jeux`, cartes de jeu `.cc-vg` | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Une décision vérifiée avant l'action | en place |
| Vignette Assistant IA | `#jeux` `.cc-card-jeu__decor.cc-vg` | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Demande, source et action proposée | en place |
| Vignette Erreur de configuration | `#jeux` `.cc-card-jeu__decor.cc-vg` | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Fichier de configuration et ligne à repérer | en place |
| Vignette Trier les failles | `#jeux` `.cc-card-jeu__decor.cc-vg` | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Classement de jetons par priorité | en place |
| Vignette Chaîne d'attaque | `#jeux` `.cc-card-jeu__decor.cc-vg` | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Trajet d'attaque et barrières | en place |
| Vignette Câblage réseau | `#jeux` `.cc-card-jeu__decor.cc-vg` ; `#pratiquer` `#p-detente` en complément | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`, et décor historique `v3/pratiquer.js`) | Vignette disponible dans le catalogue ; son réemploi dans la sélection de détente reste à raccorder | en place dans le catalogue ; raccordement détente à faire |
| Vignette Roue de César | `#pratiquer` `#p-detente`, `#accueil` `.cc-acc-detente` `.cc-card-jeu__decor` | 320 × 180 | SVG en ligne | Deux alphabets concentriques décalés | à faire |
| Vignette Bits à bits | `#jeux` `.cc-card-jeu__decor.cc-vg` ; `#pratiquer` `#p-detente` en complément | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Huit interrupteurs, trois allumés | en place dans le catalogue ; raccordement détente à faire |
| Vignette Mots mêlés | `#jeux` `.cc-card-jeu__decor.cc-vg` ; `#pratiquer` `#p-detente` en complément | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Grille de lettres, un mot tracé | en place dans le catalogue ; raccordement détente à faire |
| Vignette Pixels cachés | `#jeux` `.cc-card-jeu__decor.cc-vg` ; `#pratiquer` `#p-detente` en complément | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Grille à moitié noircie, indices en bord | en place dans le catalogue ; raccordement détente à faire |
| Vignette Pare-feu express | `#jeux` `.cc-card-jeu__decor.cc-vg` ; `#pratiquer` `#p-detente` en complément | 320 × 180 | SVG en ligne (`v3/jeux.js`, `VG`) | Trois voies, une barrière, formes rond / carré / triangle | en place dans le catalogue ; raccordement détente à faire |
| Vignettes Morpion, Serpent, Casse-code, Mémoire | idem | 320 × 180 | SVG en ligne (`FUN_DECOR`) | Une mécanique par vignette | en place |
| Environnements des 11 jeux de détente | `#jeu-<id>` `#g7-zone` | fluide (grille du jeu) | CSS aux jetons V3 + SVG en ligne | Plateaux au trait sur surface vert-gris, remplaçant les styles v1 (`game-*.css`) | à faire |

## Règles

- Héberger les assets dans le dépôt : pas de CDN requis.
- Préférer SVG pour les symboles, schémas et illustrations géométriques ; préférer WebP/AVIF pour les images éditoriales photoréalistes.
- Chaque image informative doit avoir un texte alternatif pertinent ; les images décoratives doivent avoir un attribut alt vide.
- Vérifier le rendu en clair et en sombre, ainsi que les variantes mobile.
- Ne pas remplacer une illustration par un rectangle ou un pictogramme générique en déclarant l'asset terminé.
- Toute nouvelle ressource doit indiquer son usage, sa licence/source, son poids et ses dimensions.

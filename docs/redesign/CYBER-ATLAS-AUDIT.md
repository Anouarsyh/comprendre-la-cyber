# CYBER-ATLAS-AUDIT — audit de la scène d'accueil et du monogramme AYS

24 décembre 2026. Branche `phase2/cyber-atlas-ays-games`. Rôle : Principal Digital Art Director. **Audit : document seulement.** Mise en œuvre : section « État » ci-dessous.

Lu pour cet audit : `images/v3/cyber-atlas.svg`, `v3/cyber-atlas.js`, `v3/cyber-atlas.css`, la section Cyber Atlas de `home()` dans `app.js` (lignes 369 à 418) et sa balise de chargement dans `index.html` (`data-routes="accueil"`), `v3/accueil.css`, `images/v3/brand/ays-mark.svg` et son intégration (`chrome()` d'`app.js`, lignes 109 et 110), `images/favicon.svg`, la page statique `fr/index.html`, `v3/tokens.css`, `docs/redesign/DESIGN-SYSTEM.md` (§ 0, 2, 8, 9, 10, 11), `PHASE2.md`, `PROGRESS.md` (Phase 2).

Les mesures de poids ci-dessous sont faites dans le dépôt (`wc -c`, `gzip -9`). Les contrastes sont calculés avec la formule WCAG 2.x de DESIGN-SYSTEM § 2.4. Aucune capture navigateur n'a été prise : les remarques de rendu viennent du code et du calcul, elles sont à confirmer en revue visuelle.

## État de la mise en œuvre (24 déc. 2026, après l'audit)

L'audit ci-dessous décrit l'état de 9a3b952. Le plan a été mis en œuvre sur la branche (décisions P2-1 à P2-4 de `DECISIONS.md`, suivi dans `PHASE2.md`), avec ces écarts :

| Point du plan | État | Écart ou précision |
|---|---|---|
| § 3.1 carte au trait | fait | dans `v3/cyber-atlas.js` (pas de fichier `atlas-art.js`) ; groupes `[data-t]` et `[data-r]` plutôt que des identifiants (les vignettes reprennent le dessin sans dupliquer d'identifiant) ; ≈ 110 éléments |
| § 3.2 caméra | fait | `transform` du SVG entier, échelle 1,4, panoramique autour de la carte ; pas de bascule de `will-change` (le navigateur promeut le calque pendant la transition) ; surcouche supprimée |
| § 3.3 révélation | fait | territoires à venir .3, vus .72, actif 1 ; liaisons par `stroke-dashoffset` ; tout est dessiné sans script |
| § 3.4 séquençage | fait | IntersectionObserver sur les chapitres, bande `-45% 0px -45% 0px` ; écritures au changement d'étape ; repères en 4 points ; focus clavier suivi |
| § 3.5 transitions | fait | caméra 560 ms, liaisons 320 ms décalées de 120 ms, territoires 200 ms ; chapitres jamais estompés |
| § 3.6 mobile | fait | vignettes recadrées (même chaîne SVG, autre `viewBox`, pas de `<use>`) ; pas de carte d'ensemble sous l'intro |
| § 3.7 mouvement réduit | fait | pas de caméra, états directs |
| § 3.8 pages statiques | fait | aucun état figé ; feuille liée par le sommaire statique |
| § 3.9 textes | fait | dans le module (et non dans `UI.fr` / `UI.en` : ils arrivent avec la scène, à l'approche, pour ne rien ajouter à l'ouverture) ; liens proposés retenus ; **relecture CISO à faire** |
| § 3.10 contrôle | fait | `qa/p2-atlas-check.mjs` ; captures et Core Web Vitals : non faits (pas de navigateur) |
| § 3.11 budget | fait | Cyber Atlas 7,0 Ko gzip ; chargé à l'approche de la section (P2-2), accueil à l'ouverture sous origin/main |
| § 4.3 AYS | fait, ajusté | SVG en ligne, `currentColor`, styles dans `v3/coque.css`, viewBox 84 × 40 (le point final demandait 8 unités de plus), trait 5, S en deux arcs égaux, point détaché ; **pied seulement**, 32 px (pas d'en-tête : une seule occurrence suffit et coûte moins sur chaque page) ; favicon SVG proposé, PNG non régénérés |

## 1. Résumé

La scène tient ses promesses techniques de base (un seul fichier local, ≈ 5,5 Ko gzip au total, un écouteur de défilement passif regroupé sur `requestAnimationFrame`, nettoyage au changement de route, chapitres en HTML lisibles). Mais **l'illustration contredit la charte V3** (globe connecté, dégradés, flous, palette hors jetons, aucun thème sombre), **la révélation narrative ne se voit presque pas** (les routes dorées sont déjà dessinées dans l'image), **la surcouche se décale de l'image quand la « caméra » zoome**, et **le rendu mobile et sans JavaScript affaiblit les chapitres** (texte inactif sous le contraste AA, trois chapitres sur quatre grisés dans la page statique).

Le monogramme AYS est lisible en grand, mais **ses styles ne sont chargés qu'avec l'accueil** : sur toute autre page ouverte directement, il s'affiche à sa taille intrinsèque de 76 × 44 px ; il est **quasi invisible en thème sombre** (1,63:1) et son point d'accent se colle au S aux petites tailles.

## 2. Audit de la scène actuelle

### 2.1 Composition du SVG (`images/v3/cyber-atlas.svg`, viewBox 1200 × 675)

| Élément | Position (unités du viewBox) | Remarque |
|---|---|---|
| Globe | centre (600, 236), r 143 | élément le plus grand ; sa moitié basse est couverte par la ville |
| Île centrale + ville | ellipse 321-879 × 311-514, immeubles de y 149 à 358 | les immeubles montent dans le globe : trois métaphores empilées (planète, ville, archipel) à des échelles incompatibles |
| Anneau doré | ellipse rx 223 ry 39, trait 7 | **l'élément le plus contrasté de la scène est décoratif** |
| Île Identités | x 82-358, y 250-432 | carte d'identité + carte bancaire : lisible en grand |
| Île Données | x 858-1132, y 250-429 | cylindre de base de données : lisible |
| Île Défense | x 139-441, y 457-605 | empilement d'hexagones : **ambigu** (cartons, ruche ?) |
| Île Menaces | x 774-1076, y 438-605 | octogone avec triangle d'alerte : pictogramme générique |
| Routes dorées | 4 courbes de l'île centrale vers chaque île, trait 4, opacité .8 | **déjà toutes visibles** avant toute narration |

Constats :

- **Composition en étoile parfaitement symétrique** (un centre, quatre coins) : c'est le schéma « hub et rayons » des infographies génériques, proche du « hero centré + quatre icônes » que la charte demande d'éviter (DESIGN-SYSTEM § 0). Aucune direction de lecture, aucun parcours : le récit en quatre temps n'est pas inscrit dans l'image.
- **Les cinq îles sont le même tracé copié** (même dégradé, même ombre floue, même socle), seule la taille change : monotonie, et la menace n'est pas plus « dangereuse » que la défense.
- **Aucun libellé dans l'image** : on ne peut pas relier un chapitre à un territoire, sauf par le point qui pulse au bout d'une route (pas sur l'île elle-même).
- **Marges inégales** : 82 unités à gauche, 68 à droite ; les îles du bas et leurs ombres descendent jusqu'à y = 605 sur 675, le haut de la scène (y < 80) est vide à part trois nuages.
- **Code mort** : le dégradé `#sky` est défini et jamais utilisé ; `role="img"`, `<title>` et `<desc>` ne servent pas dans un `<img>` (c'est l'`alt` qui est lu).

### 2.2 Proportions et lisibilité selon la taille d'affichage

L'image est affichée à la largeur de la colonne (`grid-template-columns: minmax(0, 1.15fr) minmax(18rem, .85fr)`), donc environ 600 à 700 px sur un écran de 1280 à 1440 px, et la pleine largeur du conteneur sur mobile (≈ 328 px à 360 px).

| Largeur affichée | Échelle | Trait de 3 unités | Lignes de la carte d'identité (trait 4) | Île latérale |
|---|---|---|---|---|
| 650 px | 0,54 | 1,6 px | 2,2 px | ≈ 150 px |
| 328 px (mobile 360) | 0,27 | **0,8 px** | 1,1 px | ≈ 75 px |

Sur mobile, les détails des îles (lignes de texte de la carte, anneaux du cylindre, triangle d'alerte) descendent sous le pixel : il reste des taches bleu-gris. Les points de pulsation (r 11) font 3 px.

### 2.3 Palette et jetons

- **Aucune couleur de l'image n'est un jeton V3.** Bleus-gris `#8fa9bd`, `#9eb2c1`, `#c7d9e5`, `#829fb8`, `#314b67`, `#6f8da7`, or `#d6b87b` / `#f2d9a3` / `#d6ad6d`, crème `#fffaf0`. La palette de la charte est ivoire `#F7F6F2`, encre `#171D29`, bleu `#536BC5` (Comprendre), vert-gris `#2D6548` (Pratiquer) ; **l'or n'existe pas dans la charte** (la teinte la plus proche est le filet de la couleur de fonction « Alerte », `#E2BF6E`) : relier les territoires en or mélange « connexion » et « alerte ».
- **6 dégradés et 2 flous gaussiens** (`stdDeviation` 12 et 4) : contraires aux principes « aucun dégradé décoratif » et « halos et lueurs à éviter » (DESIGN-SYSTEM § 0) et à la direction d'illustration (§ 8 : « SVG en ligne, au trait (1,5 px), couleurs prises dans les jetons » ; « À éviter : isométrie décorative, globes connectés, lueurs »).
- Contrastes des éléments porteurs de sens sur fond blanc (`--surface`) : routes or `#d6b87b` **1,91:1**, traits bleu-gris `#8fa9bd` **2,45:1**, points `#9eb2c1` **2,19:1**, contour de l'octogone `#d6ad6d` sur `#fffaf0` **2,01:1**. Tous sous le seuil de 3:1 des objets graphiques (WCAG 1.4.11) : l'image est décrite par son `alt`, donc pas bloquant, mais la lecture est molle.
- **Thème sombre non conçu** : l'image est un `<img>`, ses couleurs ne peuvent pas suivre `data-theme`. En sombre, le cadre `.cc-atlas__scene` prend `--surface` `#1A202C` et l'illustration reste pâle (ses aplats clairs, ex. `#c7d6e2`, montent à environ 11:1 contre ce fond) : un rectangle lumineux au milieu d'une page sombre. Seule la surcouche (`--u-accent`, `--warning`) suit le thème.

### 2.4 Contrôleur de défilement (`v3/cyber-atlas.js`, 67 lignes)

Ce qui est bien : un seul écouteur `scroll` passif et un seul `resize`, regroupés sur `requestAnimationFrame` ; montage par `CY.hooks` seulement sur `accueil` ; nettoyage complet au départ de la route ; libellés FR / EN pris dans `CY.LANG` à chaque image ; aucune requête, aucun stockage.

Défauts :

1. **L'étape est déduite d'une fraction globale**, pas du chapitre lu : `p = (scrollY − début) / (hauteur du parcours − hauteur du visuel)`, puis `étape = floor(p × 4)`. Le chapitre actif ne coïncide avec le chapitre au centre de l'écran que pour certaines hauteurs de fenêtre ; sur un écran haut ou une colonne de texte longue (anglais), le décalage peut atteindre un demi-chapitre.
2. **Lectures de mise en page à chaque image** : `matchMedia()` recréé, `getBoundingClientRect()` du parcours et du visuel, `getComputedStyle(visual).top`, `offsetHeight` ; puis **écritures non différenciées** à chaque image (deux `dataset.stage`, quatre `toggleAttribute`, quatre `setAttribute('stroke-dashoffset')`, `textContent` de la légende, `progress.value`) même quand rien ne change. L'image suivante relit après ces écritures : recalcul de style systématique pendant tout le défilement de l'accueil.
3. **Sur mobile (< 900 px), le calcul tourne pour rien** : le visuel n'est plus collant, il sort de l'écran dès qu'on lit le premier chapitre ; l'étape, la légende, les tracés et la barre changent hors de la vue.
4. La barre `<progress>` suit un pourcentage continu (0 à 100) alors que le récit a 4 étapes : précision illusoire.

### 2.5 Synchronisation texte / visuel

- **La « révélation » des connexions est presque invisible** : la surcouche trace une route bleue (`--u-accent`) **par-dessus une route dorée déjà présente dans l'image**, aux mêmes coordonnées (à quelques unités près : départ 505, 368 contre 498, 363 pour la première). Pour l'étape 3, la surcouche est elle-même dorée (`cc-atlas__path--gold`, `--warning`) : tracé d'or sur or, effet nul. Les points de fin (r 11) recouvrent les points dorés de l'image (r 7).
- **Désalignement de la caméra** : le zoom (`transform: scale(1.025 à 1.045)` et `translate`) s'applique à l'`<img>` seule ; la surcouche `<svg class="cc-atlas__overlay">` est sa sœur, en position absolue, **non transformée**. À l'étape 2 (échelle 1,045), le point de la menace (868, 501) se décale d'environ 12 unités horizontalement et 5 verticalement, l'équivalent d'un point de pulsation entier : le point ne tombe plus au bout de la route.
- **Zoom trop faible pour raconter** : 2,5 à 4,5 % d'agrandissement, avec 0,2 à 0,3 % de translation, ne cadre aucun territoire ; il se perçoit comme un tremblement, pas comme un déplacement de caméra.
- **Liens des chapitres** : « Identités et accès » mène au glossaire entier (`#glossaire`) au lieu d'un contenu sur l'identité ; « Données et échanges » mène à l'outil mot de passe (`#outil-mdp`), qui relève de l'identité plutôt que des données. Les deux textes se recouvrent (les mots de passe apparaissent dans « Données »). Propositions de liens en § 3.9 (à faire relire par le CISO).
- **Textes écrits en dur dans `home()`** (deux tableaux FR / EN dans une fonction immédiate), hors des dictionnaires `UI.fr` / `UI.en` : contraire au reste du site et invisible pour la recherche de textes.
- **Hiérarchie** : le titre de section `h2` porte la classe `cc-display` (taille d'affichage, jusqu'à 5,5 rem) : un deuxième titre de la taille du `h1` sur la même page (principe 2 de la charte : une hiérarchie évidente).
- **Légende** : « AYS / DIGITAL WORLDS » en anglais sur la page française, en majuscules mono à 0,68 rem (≈ 10,9 px), et le surtitre « CYBER ATLAS » est écrit en capitales dans le texte (et non par CSS), ce que certains lecteurs d'écran épellent.

### 2.6 Rendu mobile

- Visuel en flux, 16 : 9, pleine largeur : illisible en détail (§ 2.2) et hors écran pendant la lecture des chapitres (§ 2.4, point 3).
- Chapitres de 46 vh (< 900 px) et 38 vh (< 520 px) de hauteur minimale, centrés verticalement : des blancs artificiels entre des paragraphes courts, pour un effet de défilement qui ne se voit pas.
- **Contraste du texte inactif** : les chapitres non actifs passent à `opacity: .54`. Le paragraphe (`--text-2` `#4A5163`) sur `--bg-creux` `#EFEDE6` tombe à **2,44:1** en clair et **3,67:1** en sombre : sous 4,5:1, échec AA (1.4.3). Sur mobile, comme l'étape est calculée hors écran, c'est souvent **le chapitre en cours de lecture** qui est grisé.

### 2.7 Mouvement réduit

- Les durées passent à 0 (`v3/tokens.css`) et la pulsation est coupée. Mais le zoom de l'image et le décalage de 4 px des chapitres **restent appliqués**, en saut instantané à chaque changement d'étape : un sursaut plutôt qu'un repos.
- Le tracé des routes reste lié au défilement (choix défendable : c'est le geste de la personne qui le pilote), mais il double un tracé déjà dessiné.

### 2.8 Clavier et lecteurs d'écran

- Les quatre liens des chapitres sont atteignables ; la tabulation fait défiler la page, l'étape suit. Le focus n'est pas masqué par la barre (marges globales).
- `aria-current="step"` sur le chapitre actif : correct. La barre `<progress>` a un nom ; elle n'est pas annoncée en continu (pas de région vive) : bien.
- Le visuel n'apporte aucune information de plus que les chapitres (l'`alt` décrit l'ensemble) : il pourrait être décoratif (`alt=""`) avec une figure accompagnée d'un texte, ou garder l'`alt` actuel. Aucune perte d'information pour un lecteur d'écran dans l'état actuel.

### 2.9 Sans JavaScript (pages statiques)

La page statique `fr/index.html` a été générée **après** l'exécution du contrôleur : elle fige `data-stage="3"`, les quatre tracés en `stroke-dashoffset="0"`, la légende sur « 04 · Défense et résilience » et `data-active` sur le seul quatrième chapitre. Sans script, **les chapitres 1 à 3 restent grisés** (opacité .54) : contraire au principe 6 (« rien ne dépend d'un script pour exister »). La légende y est aussi « AYS / DIGITAL WORLDS ».

### 2.10 Poids

| Fichier | Octets | gzip -9 |
|---|---|---|
| `images/v3/cyber-atlas.svg` | 7 403 | 2 443 |
| `v3/cyber-atlas.js` | 3 171 | 1 317 |
| `v3/cyber-atlas.css` (inclut les styles AYS) | 6 111 | 1 753 |
| **Total** | 16 685 | **5 513** |

Léger, chargé à la demande sur l'accueil seulement, image en `loading="lazy"` avec `width` / `height` (pas de décalage de mise en page). Les deux flous gaussiens sont coûteux à rastériser sur mobile d'entrée de gamme, et chaque changement d'échelle de l'`<img>` peut provoquer une nouvelle rastérisation.

### 2.11 Les cinq défauts principaux (scène)

1. **Illustration hors charte** : globe connecté, 6 dégradés, 2 flous, palette sans aucun jeton, or qui évoque l'alerte, image figée en clair dans le thème sombre.
2. **Récit invisible** : routes déjà dessinées dans l'image, surcouche qui les double, zoom de 2,5 à 4,5 % qui ne cadre rien, aucun libellé de territoire.
3. **Surcouche désalignée** : le zoom transforme l'image mais pas la surcouche (décalage d'environ 12 unités à l'étape 2).
4. **Synchronisation approximative** : étape calculée sur une fraction globale, travail à chaque image même sans changement, calcul inutile sur mobile où le visuel est hors écran.
5. **Chapitres affaiblis** : texte inactif à 2,44:1, trois chapitres grisés sans JavaScript, textes en dur hors des dictionnaires, liens « Identités » et « Données » mal ciblés.

## 3. Plan de refonte en étapes codables

Principe directeur : **une carte éditoriale au trait, en SVG en ligne, qui se parcourt en quatre séquences**, comme les illustrations des univers et des couvertures (`v3/visuels.js`, `v3/couvertures.js`) : mêmes classes `il-*`, mêmes jetons, thème clair et sombre automatiques. Aucun détournement du défilement : la page défile normalement, la scène réagit au chapitre lu.

### 3.1 Étape 1 — Redessiner la scène (art)

- Nouveau module `v3/atlas-art.js` (ou bloc dans `v3/visuels.js`), qui exporte une chaîne SVG `viewBox="0 0 1200 800"` insérée dans `.cc-atlas__scene` à la place de l'`<img>`.
- **Une carte, pas un globe** : un territoire continu vu de dessus, traversé par **un chemin** qui relie quatre quartiers dans l'ordre du récit, en S de gauche à droite puis de droite à gauche, avec un retour pointillé de la défense vers l'identité (la résilience boucle le cycle).
- Quatre quartiers, une idée chacun, au trait 1,5 (agrandi au besoin par `vector-effect: non-scaling-stroke` pour garder un trait constant au zoom) :
  - **Identités et accès** : une porte avec un badge et une clé posée sur un deuxième facteur (téléphone) ;
  - **Données et échanges** : deux feuillets reliés par un fil pointillé qui traverse un coffre ouvert (chiffrement, sauvegarde) ;
  - **Menaces et vulnérabilités** : un mur de quartier avec une brèche et un message à double fond (enveloppe dont l'adresse diffère du nom) ; aucun crâne, aucune capuche ;
  - **Défense et résilience** : une boucle à quatre repères (découvrir, prioriser, corriger, vérifier) et une copie de sauvegarde hors ligne.
- Groupes nommés : `<g id="atlas-cam">` contenant `#t-identite`, `#t-donnees`, `#t-menaces`, `#t-defense`, le chemin `#atlas-route` découpé en `#r-1` à `#r-4` (`pathLength="1"`), la boucle `#r-retour`.
- Couleurs : `il-t` (encre), `il-d` (encre atténuée), `il-a` (accent d'univers), `il-f` / `il-ft` (bleu secondaire), `il-s` (surface). **Aucun hex, aucun dégradé, aucun filtre.** La menace porte la couleur de fonction « Alerte » **avec** son pictogramme triangle, jamais la couleur seule.
- Libellés : pas de texte SVG (illisible en petit et à traduire) ; les noms des territoires sont dans la légende HTML et dans les chapitres.
- Budget : ≤ 350 éléments, ≤ 6 Ko gzip.

### 3.2 Étape 2 — Caméra

- Cinq cadrages pré-calculés : vue d'ensemble + un par territoire, exprimés en `translate(x, y) scale(s)` (s entre 1,35 et 1,6, pour garder le contexte autour du territoire).
- **Transform sur le `<svg>` entier** (élément HTML dans un cadre `overflow: clip`), pas sur un groupe interne ni sur le `viewBox` : c'est le seul cas qui passe par un calque composité, donc fluide sur mobile. `will-change: transform` posé au début de la transition et retiré à la fin (`transitionend`) pour que le navigateur redessine net à la nouvelle échelle.
- Valeurs portées par CSS : `.cc-atlas__visual[data-stage="1"] .cc-atlas__art { transform: translate(-18%, -6%) scale(1.45); }`, transition 560 ms `--ease-sortie` (jetons existants).
- **La surcouche n'existe plus** : routes et points sont dans le même SVG que les territoires, donc toujours alignés (corrige le défaut 3).

### 3.3 Étape 3 — Révélation des territoires et des connexions

- Au montage, le script pose `data-atlas-pret` sur la section ; **seulement alors** les territoires non atteints passent en `il-d` (opacité .35). Sans script : tout est dessiné et lisible.
- À l'étape n : le territoire n passe à l'état actif (trait d'accent, aplat `il-f`), la route `#r-n` se trace par `stroke-dashoffset` de 1 à 0 en 320 ms (**transition CSS déclenchée par la classe**, plus d'écriture d'attribut à chaque image) ; les territoires déjà vus restent allumés en encre.
- Étape 4 (défense) : la boucle `#r-retour` se trace vers l'identité.
- Retour vers le haut : les étapes se défont dans l'ordre inverse (mêmes transitions).

### 3.4 Étape 4 — Séquençage sans défilement détourné

- Remplacer l'écouteur `scroll` par un **`IntersectionObserver`** sur les quatre `li[data-atlas-step]`, `rootMargin: "-45% 0px -50% 0px"` : le chapitre qui croise la ligne médiane de l'écran est l'étape active. Un deuxième observateur sur l'intro remet la vue d'ensemble (`data-stage="0"` = vue d'ensemble, 1 à 4 = territoires).
- Écritures **seulement quand l'étape change** (un `if (stage !== prev)`).
- Barre de progression : 4 repères discrets (`<ol>` de 4 points, l'actif plein et nommé), à la place du pourcentage continu.
- Nettoyage : `observer.disconnect()` dans `cleanup`, montage seulement si `matchMedia('(min-width: 900px)')` est vrai, avec écoute de son `change` (rotation de tablette).

### 3.5 Étape 5 — Transitions entre séquences

- Une seule chorégraphie par changement : caméra 560 ms, puis route 320 ms décalée de 120 ms, puis territoire (opacité) 200 ms. Durée totale < 700 ms.
- Défilement rapide (plusieurs étapes en une seconde) : les transitions CSS se réorientent d'elles-mêmes vers le dernier état, sans file d'attente ; aucune minuterie.
- Chapitres : fini le grisé à .54 ; le chapitre actif reçoit un filet d'accent à gauche et son numéro en accent, les autres restent à `--text` / `--text-2` pleins (contraste AA garanti).

### 3.6 Étape 6 — Version mobile légère (< 900 px)

- **Aucun contrôleur, aucune caméra** : le script ne monte pas.
- La carte d'ensemble s'affiche une fois sous l'intro, entièrement révélée.
- Chaque chapitre reçoit une **vignette recadrée** de son territoire : `<svg viewBox="<cadrage du territoire>"><use href="#t-identite"/></svg>`, qui réutilise le dessin unique (pas de duplication de poids).
- Chapitres à hauteur naturelle (suppression des `min-block-size` de 46 et 38 vh).

### 3.7 Étape 7 — Mouvement réduit

- Pas de caméra : la vue d'ensemble reste fixe ; l'étape active ne se signale que par l'état actif du territoire (couleur **et** épaisseur de trait) et par le filet du chapitre.
- Routes déjà tracées jusqu'à l'étape active (pas d'interpolation).

### 3.8 Étape 8 — Pages statiques et sans JavaScript

- Le build statique (`tools/static/build.mjs`) doit écrire l'état neutre : ni `data-stage`, ni `data-active`, ni `stroke-dashoffset` ; carte entièrement dessinée, quatre chapitres pleins.
- Contrôle ajouté : la page statique de l'accueil ne contient aucun `data-active` dans `.cc-atlas`.

### 3.9 Étape 9 — Textes, liens, hiérarchie (CISO pour les textes)

- Textes déplacés dans `UI.fr.atlas` / `UI.en.atlas` (même emplacement que les autres textes de l'accueil).
- Surtitre « Cyber Atlas » en casse normale, capitales par CSS (`text-transform`) ; titre `h2` à la taille `h2` (pas `cc-display`).
- Légende localisée : « Étape 2 sur 4 · Données et échanges » ; retrait de « DIGITAL WORLDS ». Signature AYS : hors de la scène (voir § 5).
- Liens proposés (à faire valider) : Identités → `#article-passkeys-mfa` (et `#outil-recuperation`) ; Données → `#article-histoire-chiffrement` (et `#fiche-sauvegardes`) ; Menaces → `#article-reperer-phishing` (et `#jeu-phishing`) ; Défense → `#outil-vulns` (et `#outil-plan`). Les textes des chapitres « Identités » et « Données » sont à réécrire pour ne plus se recouvrir (mots de passe d'un côté, chiffrement et sauvegardes de l'autre).

### 3.10 Étape 10 — Contrôle et mesures

- `qa/v3-atlas-check.mjs` ajouté à `qa/all.sh` : pas d'`<img>` pour la scène ; aucune couleur hexadécimale, aucun `<linearGradient>`, `<radialGradient>` ni `<filter>` dans l'art ; quatre territoires et quatre routes nommés ; étape qui change quand on simule l'intersection d'un chapitre ; état neutre de la page statique ; textes FR et EN présents ; budget de poids.
- Captures réelles (360, 390, 768, 1280, 1440 px ; clair, sombre ; mouvement réduit) et Core Web Vitals de l'accueil (la scène est sous la ligne de flottaison : LCP inchangé attendu ; CLS 0 grâce au cadre de proportion fixe ; INP : plus aucun gestionnaire de défilement).

### 3.11 Budget de poids

| Élément | Aujourd'hui (gzip) | Cible (gzip) |
|---|---|---|
| Art de la scène | 2,4 Ko (fichier `.svg`, requête séparée) | ≤ 6,0 Ko (SVG en ligne, chargé après l'affichage comme `v3/visuels.js`, sans requête d'image) |
| Contrôleur | 1,3 Ko | ≤ 1,2 Ko (IntersectionObserver, sans calcul de position) |
| Styles | 1,8 Ko (dont AYS) | ≤ 1,8 Ko (scène seule ; AYS déplacé dans la coque, § 5) |
| **Total** | **5,5 Ko** | **≤ 9,0 Ko** |

L'accueil reste dans son budget de code de 91,7 Ko gzip au démarrage (ROADMAP, définition de « fini ») : la scène continue d'arriver après l'affichage.

### 3.12 Risques

- **Attente du propriétaire** : la phase 2 décrit « un monde numérique » ; passer du globe à une carte au trait change l'image de départ. À présenter comme proposition, avec un aperçu privé côte à côte.
- **Fluidité de la caméra** : un SVG riche transformé en entier peut saccader sur un téléphone d'entrée de gamme ; atténué par le budget d'éléments, l'absence de filtres, la caméra désactivée sous 900 px, et `will-change` limité à la transition.
- **Netteté au zoom** : un calque composité agrandi est flou jusqu'à sa nouvelle rastérisation ; d'où le retrait de `will-change` en fin de transition. À vérifier dans Safari, qui rastérise différemment.
- **Seuils d'intersection** : fenêtres très basses (paysage mobile au-dessus de 900 px, petits portables) ou chapitres très longs (anglais) ; marge d'observation à régler sur captures.
- **`<use>` et thème** : les vignettes mobiles héritent des classes `il-*` du dessin source ; à vérifier en couleurs forcées.
- **Relecture CISO** des textes et des liens avant toute publication.
- **Périmètre** : aucune publication ni fusion sans validation (PR #1, consigne de la phase 2).

## 4. Le monogramme AYS

### 4.1 État actuel

- `images/v3/brand/ays-mark.svg` : viewBox 76 × 44, trois lettres au trait `#263d59` d'épaisseur 3,1, extrémités rondes ; A et Y en segments droits, S en double courbe libre ; point `#536bc5` (r 2,5) en haut à droite. 480 octets.
- Intégration : `chrome()` d'`app.js` insère `<img class="cc-ays-mark" … width="76" height="44" alt="">` **avant** le nom du site, dans l'en-tête (`#site-name`) et le pied (`#foot-name`).
- Styles : `.cc-ays-mark` (30 px en tête, 44 px en pied) et la mise en ligne de la marque sont **dans `v3/cyber-atlas.css`**, chargée seulement avec la route `accueil`.

### 4.2 Critique

1. **Styles chargés avec l'accueil seulement.** Sur toute page ouverte directement (article, outil, jeu), la feuille n'est pas chargée : l'image prend sa taille intrinsèque de **76 × 44 px** dans l'en-tête et le pied, alignée sur la ligne de base par `align-items: baseline` (`components.css`). Après une visite de l'accueil, la feuille reste chargée et la règle `.v3 .cc-topbar .cc-marque { white-space: nowrap; }` (spécificité plus forte) **annule le retour à la ligne du nom prévu sous 768 px** (`coque.css`) : l'en-tête dépend de l'ordre de navigation.
2. **Invisible en thème sombre.** Le trait `#263d59` est écrit en dur dans un `<img>` : **1,63:1** sur le fond sombre `#12161F`, **1,47:1** sur la surface `#1A202C` (10,25:1 en clair). Le point bleu `#536bc5` fait 3,69:1 en sombre : il reste seul visible.
3. **Lisibilité aux petites tailles.** À 30 px de large (échelle 0,39), le trait fait **1,2 px** et les lettres **11 px** de haut : plus fin que le nom du site (Instrument Serif à 1,125-1,5 rem) qu'il accompagne ; le point (r 2,5) fait **1 px** de rayon et **touche le départ du S** (le S commence en (69, 12) et monte vers y ≈ 7 ; le point est en (68,5 ; 5,5)) : à cette taille, ils fusionnent en une tache.
4. **Proportions et dessin.** Contenu de y = 3 à 36 dans une boîte de 44 : 8 unités vides en bas, la marque paraît flotter au-dessus de la ligne du nom. Espacements inégaux : 4 unités entre A et Y, 1 à 5 entre Y et S (le S remonte sous le bras du Y). A et Y géométriques, S calligraphique à courbure irrégulière : deux familles de dessin dans trois lettres.
5. **Rapport à « Comprendre la cyber ».** Placé **avant** le nom, le monogramme se lit comme le logo du site (« AYS Comprendre la cyber ») alors que la phase 2 le veut discret, « sans remplacer » la marque. Rien n'explique AYS sur le site ; la légende de la scène (« AYS / DIGITAL WORLDS ») ajoute une troisième dénomination, en anglais. La forme définitive de la signature (AYS seul ou avec une accroche) n'est pas encore validée par le propriétaire.
6. **Pages statiques** : l'en-tête statique (`fr/index.html`, `fr/jeu-phishing/index.html`) ne contient pas le monogramme : la signature diffère entre l'application et les pages statiques.
7. **Favicon sans rapport** : `images/favicon.svg` (et ses PNG) reste l'écusson v1 en dégradé violet-cyan avec une coche : ni la palette V3, ni AYS, ni la charte (bouclier et dégradé à éviter, DESIGN-SYSTEM § 0 et § 7).

### 4.3 Corrections précises

1. **SVG en ligne, couleur de la page** : insérer le monogramme en ligne (chaîne SVG dans `chrome()`) avec `stroke="currentColor"` pour les lettres (donc `--text` dans les deux thèmes) et `fill: var(--u-accent)` pour le point, `aria-hidden="true"` (le nom du site est déjà lu). Plus de fichier séparé à charger dans l'en-tête ; `ays-mark.svg` reste pour les usages hors page.
2. **Styles dans la coque** : déplacer `.cc-ays-mark` et la mise en page de `.cc-marque` de `v3/cyber-atlas.css` vers `v3/coque.css` (chargée partout), sans la règle `white-space: nowrap` qui casse le mobile.
3. **Boîte resserrée** : viewBox **76 × 40**, contenu centré verticalement (lettres de y = 6 à 34), pour un alignement optique sur la hauteur des capitales du nom (`align-self: center`).
4. **Épaisseur** : trait de **4,5 unités** pour l'usage en en-tête (≈ 1,8 px à 30 px de large, cohérent avec le serif du nom) ; garder 3,1 pour les grands formats (pied, page À propos) via deux variantes ou `vector-effect: non-scaling-stroke` avec une épaisseur fixée en CSS.
5. **Dessin** : S redessiné en deux arcs de même rayon (même logique géométrique que A et Y), terminaisons horizontales ; espacements égaux de 6 unités entre les lettres (approche optique à vérifier en grand).
6. **Point** : déplacé en **(73, 32), r 3,2**, posé sur la ligne de base après le S, comme un point final (« AYS. ») : il ne touche plus aucune lettre et garde un sens éditorial ; supprimé sous 24 px de large.
7. **Taille et place** : en en-tête, **après** le nom, séparé par un filet de 1 px (`--line-strong`) et en 26-28 px de large, à partir de 1024 px ; **masqué sous 768 px** (le nom passe déjà sur deux lignes, `max-inline-size: 6em`). En pied : 44 px, suivi d'une ligne explicative courte (« Une signature AYS ») à valider par le propriétaire.
8. **Légende de la scène** : retirer « AYS / DIGITAL WORLDS » (§ 3.9) ; la signature vit dans la coque, pas dans le contenu.
9. **Favicon** : nouveau `favicon.svg` V3, carré 32 × 32 à coins arrondis (r 6), fond encre `#171D29`, **Y seul** du monogramme en ivoire `#F7F6F2`, trait 3,2, avec le point final bleu `#93A6EC` (variante sombre du bleu, lisible sur l'encre) ; variante claire par `@media (prefers-color-scheme: dark)` dans le SVG si besoin. Trois lettres ne sont pas lisibles à 16 px : le Y (une bifurcation, un choix) suffit. PNG 32, 180 (`apple-touch-icon`), 192, 512 et masquables régénérés depuis ce SVG, `theme-color` inchangé. **Tant que la signature AYS n'est pas validée**, variante de repli sans AYS : un « c » d'Instrument Serif vectorisé sur le même carré.
10. **Contrôle** : ajouter à `qa/v3-shell-check.mjs` : monogramme présent sur une route ouverte directement (hors accueil) avec une largeur rendue ≤ 32 px en tête, contraste du trait ≥ 3:1 dans les deux thèmes (via `currentColor`), aucune règle `.cc-ays-mark` hors de `coque.css`.

### 4.4 Les cinq défauts principaux (AYS)

1. Styles chargés avec l'accueil seulement : 76 × 44 px sur les autres pages, en-tête mobile qui dépend de l'ordre de navigation.
2. Trait écrit en dur, 1,63:1 en thème sombre.
3. Trop fin et point collé au S aux petites tailles (1,2 px de trait, point de 1 px).
4. Placé avant le nom, il se lit comme le logo du site et n'est expliqué nulle part ; troisième nom en anglais dans la scène.
5. Favicon v1 (écusson en dégradé) sans lien ni avec la V3 ni avec AYS.

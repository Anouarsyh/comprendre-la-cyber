# PROGRESS — refonte V3 « Comprendre la cyber »

Mis à jour le 24 décembre 2026. Branche `redesign/experience-v3`, base `refonte-v2` @ `20d0955`. Plan : [`ROADMAP.md`](ROADMAP.md).

## État

| Lot | État |
|---|---|
| 1. Audit et benchmark | **En cours** : audit technique, cartographie, roadmap et décisions faits (`AUDIT-V3.md`, `ROADMAP.md`, `DECISIONS.md`, ce fichier) ; benchmark livré par l'équipe Recherche (`BENCHMARK.md`) ; reste : réponses du propriétaire aux questions ci-dessous |
| 2. Fondations visuelles | **Livré, en attente de revue visuelle** : jetons, base, composants, mouvement, vitrine `#kit-v3`, charte `DESIGN-SYSTEM.md`, contrôle `qa/v3-tokens-check.mjs`, proposition visuelle privée ; rien n'est encore branché sur les pages (V3-12). Pas « fini » au sens de la ROADMAP : aucune capture réelle ni mesure CWV possible sans navigateur (Q1, Q2) |
| 3. Expérience globale | **Fait sur la branche, en attente de revue visuelle** : coque V3 sur toutes les routes (barre du haut, panneaux d'univers, tiroir, barre du bas, pied), routes `#comprendre` et `#pratiquer` provisoires, `data-univers`, mouvement global, couches v1 et v2 en alias, contrôle `qa/v3-shell-check.mjs`. Pas « fini » au sens de la ROADMAP : aucun rendu vu (Q1, Q2) ; refonte du contenu des 5 pages transverses non faite (voir ci-dessous) |
| 4. Accueil et univers | **Fait sur la branche, en attente de revue visuelle** : accueil refait, pages d'univers `#comprendre` et `#pratiquer` (avec `#pratiquer/simulations`), illustrations V3, 42 SVG morts supprimés, contrôle `qa/v3-accueil-check.mjs`. Pas « fini » au sens de la ROADMAP : aucun rendu vu (Q1, Q2) ; catalogues, Aide et Débuter pas encore refondus (voir ci-dessous) |
| 5. Contenus | **Fait sur la branche, en attente de revue visuelle** : bibliothèque `#articles`, modèle d'article V3 en trois variantes (article, dossier, fiche mémo), feuillets `#fiches`, glossaire A–Z, parcours `#debuter`, corps des articles sortis de `data.js` (un fichier par article et par langue), contrôle `qa/v3-contenus-check.mjs`. Pas « fini » au sens de la ROADMAP : aucun rendu vu, aucune impression réelle (Q1, Q2) |
| 6. Outils | **Fait sur la branche, en attente de revue visuelle** : catalogue `#outils` refait (outil phare, aperçus SVG, filtres, labos à part), gabarit commun `v3/outil.js` sur les 12 outils (intro, mode simple, options avancées, verdict d'abord, visualisation propre à chaque outil, copie, états), calculs et textes inchangés (41 scénarios identiques à 42898e4), contrôle `qa/v3-outils-check.mjs`. Pas « fini » au sens de la ROADMAP : aucun rendu vu |
| 7. Jeux | À faire |
| 8. Finition | À faire |

Lot 3 : toutes les routes ont la coque V3 ; les contenus pédagogiques, les calculs des outils et les mécaniques des jeux sont inchangés. Rien n'est publié.

Lot 2 : aucune page du site ne change de comportement ; `index.html` gagne deux balises à la demande (route `kit-v3`) et perd un commentaire HTML (V3-12). Rien n'est publié (ni `main`, ni `apercu/`).

## Pages terminées en V3

Contenu refait (lot 4, en attente de revue visuelle) : `accueil`, `comprendre`, `pratiquer`. Lot 6 (en attente de revue visuelle) : `outils` et les 12 `outil-*`. Lot 5 (en attente de revue visuelle) : `articles`, les 16 `article-*`, `fiches`, les 6 `fiche-*`, `glossaire`, `debuter`. Les autres routes ont la coque V3 ; leur contenu est refondu aux lots 6 à 8.

## Fonctionnalités préservées

Toutes, puisque rien n'a été modifié. La liste de ce qui doit le rester est dans `AUDIT-V3.md` § 3 : calculs des 12 outils (règle de priorité C-4, CVSS 4.0, estimation des mots de passe, labo, en-têtes, email, radiographie, risques, diagnostic, plan, hygiène, récupération), mécaniques des 18 jeux, 16 articles et leurs quiz, 6 fiches mémo, 65 termes du glossaire, parcours de 8 étapes, FR / EN, thèmes, lecture hors ligne, 29 clés de stockage local et page Confidentialité.

## Tests existants et leur état

Commande : `bash qa/all.sh` sur `20d0955`, lancée le 24 déc. 2026 (fin à 11 h 51 UTC), Node v22.23.5, `jsdom` 26.1.0 (dossier `node_modules` partagé). **Résultat réel : code de sortie 0, « ✓ tous les contrôles passent ».**

| Contrôle | Résultat |
|---|---|
| `qa/run.mjs` (banc jsdom, toutes les routes FR et EN) | ✓ aucun échec, 554 vues, 17,8 s |
| `nocom-check2`, `email-check`, `pc-check`, `quiz-check`, `articles-check`, `pwa-check` | ✓ TOUT OK |
| `r1`, `r3`, `r4`, `r5`, `r5b`, `r6`, `r7`, `r8` | ✓ TOUT OK |
| `f1`, `f2`, `f3`, `f3b`, `f4`, `f5`, `f6`, `f7` | ✓ TOUT OK |
| `apercu-check`, `lot0bis-check`, `lot0-check`, `jeux1`, `jeux2`, `jeux3`, `reseau-check`, `cas-check` | ✓ TOUT OK |
| `tests/cvss4.test.mjs` | ✓ 26/26 |
| `tests/i18n.test.mjs` | ✓ 7/7 |
| `tests/mdp.test.mjs` | ✓ 8/8 |
| `tests/pixels.test.mjs` | ✓ 8 |
| `tests/prio.test.mjs` | ✓ 11/11 |
| `tests/radiographie.test.mjs` | ✓ 22/22 |
| `tests/risques.test.mjs` | ✓ 9/9 |
| `tests/sectest.test.mjs` | ✓ 19/19 |
| `tests/triage.test.mjs` | ✓ 7 |

31 contrôles `qa/` (environ 10 400 lignes) et 9 fichiers de tests unitaires. Non lancé dans ce lot : la vérification de la CI que `node tools/static/build.mjs` ne change aucun fichier (elle écrit dans le dépôt, hors du périmètre de ce lot).

## Problèmes connus

Détail et numéros dans `AUDIT-V3.md` § 8.
1. Couche v1 encore chargée à chaque visite (17,2 Ko gzip de CSS) et employée par 27 feuilles (1 099 alias), avec des noms de variables qui se recouvrent avec la v2 (D1).
2. Deux bibliothèques de composants v2 : le kit F1 n'est chargé que sur `#kit` (D2).
3. Corps des 16 articles dans `data.js` à chaque visite : 27,2 Ko gzip évitables hors articles (D3) ; article à 158,8 Ko gzip, au-dessus de son budget (D11).
4. Contrôles qui figent l'ancien design et la version `202612241900` (D4).
5. Email, diagnostic et plan sans test unitaire du cœur (D5).
6. Pages encore en v1 : À propos, Contact, Mentions légales, Confidentialité, 404, pied de page, bloc d'avis (D10).
7. Précache du service worker plus lourd que l'accueil (D6), `?v=` manuel (D7), `'unsafe-inline'` (D8).
8. 41 illustrations mortes (D9) ; thème Terminal et `theme-color` v1 (D15).
9. Aucune capture réelle ni Core Web Vital mesuré à ce jour (D13).
10. Réserves CISO ouvertes des lots F6 et F7 (D14).

## Lot 6 — Outils, univers Pratiquer (24 déc. 2026)

### Fait
- **Catalogue `#outils`** (`v3/outils.js`, `v3/outils.css`, socle `v3/univers.js`) : bandeau, **outil phare** (Prioriser une vulnérabilité : aperçu, fiche niveau · durée · sortie · format, bouton principal), recherche et filtres par thème et par niveau (compteur annoncé, message si rien ne correspond ; le thème reste partagé avec la bibliothèque et les jeux par la clé existante `cyber-nav`), **9 cartes** avec un aperçu SVG au trait du résultat (matrice, échelle, jauge, radar, chronologie, document, liste ; pas de fausse capture), « Vous obtenez », niveau et durée F3 ; **2 labos** (mots de passe, 3D) en lignes, avec le lien vers `#pratiquer/simulations` (V3-29).
- **Gabarit commun** (`v3/outil.js` + `v3/outil.css`, textes `v3/outil-fr.js` / `v3/outil-en.js`, remplace `v2/outil.js`, supprimé) : en-tête avec intro en trois points (à quoi ça sert, ce que vous obtenez, rien n'est envoyé) ; Essayer en mode simple avec valeurs d'exemple fictives et bouton « Partir d'un exemple fictif » ; options avancées repliées (`details`, ouvertes d'elles-mêmes si elles portent une valeur) pour Vulnérabilités (EPSS ; automatisation et impact), Risques (actif, responsable, action, risque résiduel) et Diagnostic (nom de la structure) ; Résultat avec **verdict d'abord** (région annoncée), visualisation, copie du résultat (presse-papiers, sinon texte sélectionné), détails techniques ; Comprendre ; Que faire maintenant ; contenus liés ; états vide, erreur liée au champ, calcul (`aria-busy`) et succès (V3-28).
- **Modes d'affichage** : matrice (risques), échelle P4→P0 (vulnérabilités), jauge 0-100 bits (mot de passe), échelles F→A+ et F→A (en-têtes, email), radar (diagnostic, hygiène), chronologie (labo, radiographie), document (plan), maquette (3D, toujours chargée au clic, vue simple sans 3D), liste (récupération). Apparition du verdict, jauge, radar, matrice et chronologie en transform / opacity, coupées sous `prefers-reduced-motion`. Dessins, copie et animations dans `v3/outil-plus.js` (≈ 2,5 Ko gzip) chargé après l'affichage, jamais à l'ouverture.
- **Responsive** : dès 1 024 px saisie 7/12 et résultat 5/12 collé (s'il tient en hauteur) ; en dessous, barre d'action collée (désormais aussi pour le labo) et lien « Voir le résultat » ; intro dépliée et en 3 colonnes dès 768 px, repliée en une ligne « À quoi sert cet outil » en dessous ; tableaux défilants avec ombre d'indice ; cibles de 44 px.
- **Calculs et textes relus par le CISO inchangés** : 41 scénarios fixes par langue (12 outils) donnent un verdict, des actions, un résultat et une explication identiques à 42898e4 ; 55 fonctions de calcul et cœurs comparés au texte près ; `calc-prio.js`, `cvss4.js`, `calc-mdp.js`, `lab-worker.js`, `scene3d.js` intacts ; tests unitaires des cœurs email, diagnostic et plan écrits avant la refonte (870702f).
- **Poids** : textes des gros outils déplacés tels quels dans des fichiers par langue ; `v2/vulns.css` et `v2/outils-perso.css` sur les jetons V3 (plus de `v2/tokens.css` sur les outils) ; règles des risques sorties de `style.css` (`outil-risques.css`) ; commentaires d'une ligne retirés des fichiers d'outil.
- **Correctif** : sur l'accueil, la carte de l'outil mot de passe affichait le titre « Pour pratiquer » (clés `pT/pL` en double, renommées `prT/prL`).
- **Pages statiques** : les 12 outils et le catalogue régénérés avec `v3/outil.css` / `v3/outils.css`, lisibles sans JS (intro, mode d'emploi).
- Aucune clé de stockage nouvelle ; service worker inchangé (chaque outil ouvert une fois reste servi hors ligne) ; aucune requête réseau ajoutée ; CSP inchangée.

### Poids à l'ouverture (gzip niveau 9, méthode de `qa/v3-contenus-check.mjs`, 42898e4 → lot 6)
| Page | FR | EN |
|---|---|---|
| Accueil | 62 920 → **62 841** (-79) | 74 698 → **74 450** (-248) |
| `#pratiquer` | 74 482 → **74 017** (-465) | 86 260 → **85 626** (-634) |
| `#outils` | 74 659 → **72 745** (-1914) | 86 268 → **84 354** (-1914) |
| `#outil-risques` | 77 252 → **77 103** (-149) | 89 030 → **88 472** (-558) |
| `#outil-vulns` | 99 212 → **96 316** (-2896) | 110 990 → **107 510** (-3480) |
| `#outil-mdp` | 82 786 → **82 417** (-369) | 94 338 → **93 696** (-642) |
| `#outil-entetes` | 96 894 → **92 756** (-4138) | 108 672 → **103 572** (-5100) |
| `#outil-diagnostic` | 88 992 → **88 680** (-312) | 100 033 → **99 479** (-554) |
| `#outil-email` | 98 203 → **93 036** (-5167) | 109 981 → **103 701** (-6280) |
| `#outil-radiographie` | 99 190 → **97 821** (-1369) | 110 968 → **109 046** (-1922) |
| `#outil-plan` | 88 372 → **88 206** (-166) | 99 357 → **98 946** (-411) |
| `#outil-recuperation` | 77 600 → **77 350** (-250) | 89 378 → **88 881** (-497) |
| `#outil-hygiene` | 79 305 → **79 012** (-293) | 91 083 → **90 543** (-540) |
| `#outil-labo` | 83 472 → **82 950** (-522) | 95 250 → **94 481** (-769) |
| `#outil-3d` | 80 879 → **80 464** (-415) | 92 384 → **91 725** (-659) |

Les 66 routes contrôlées sont toutes au plus à leur poids de 42898e4, en FR et en EN. Marge la plus serrée : `#outil-risques` FR (−149 octets). Compléments `v3/outil-plus.js` + `.css` (≈ 2,5 Ko gzip) chargés après l'affichage, hors mesure.

### Tests du lot 6
`qa/v3-outils-check.mjs` ajouté à `qa/all.sh` (chargement et balises ; catalogue FR et EN ; structure du gabarit sur les 12 outils FR et EN ; mode simple / avancé, exemple fictif, états, copie, visualisations ; 41 scénarios identiques à 42898e4 ; calculs et textes déplacés identiques ; réseau et 3D au clic ; mouvement ; CSS ; poids des 66 routes ; pages statiques ; stockage, hors ligne, mots interdits, erreurs JS). Anciens contrôles adaptés avec une note « lot 6 de la V3 » dans chaque fichier : `r8`, `f3`, `f3b`, `f6`, `lot0bis`, `v3-shell`, `v3-accueil` ; tests unitaires `i18n`, `radiographie`, `risques`. `bash qa/all.sh` : tout vert (36 contrôles et 12 fichiers de tests unitaires).

### Reste à faire (lot 6)
- [ ] À 360 × 740, l'intro repliée et le mode simple font passer la première question du Diagnostic et le premier compte de la Récupération sous le premier écran estimé (`qa/f6-check.mjs`, noté et non exigé ; exigé et vert à 500 × 900). À revoir sur un vrai téléphone.
- [ ] Revue visuelle réelle (360, 390, 768, 1 280, 1 440 px, clair et sombre) des 12 outils et du catalogue, animations, lecteur d'écran : aucun navigateur (Q1, Q2).

### Ce qui n'a pas pu être vérifié
Aucun rendu vu : grille 7/5, résultat collé, aperçus SVG, animations, débordements réels à 360 px. Responsive, cibles et mouvement contrôlés seulement par les règles CSS et jsdom.

## Lot 5 — Contenus, univers Comprendre (24 déc. 2026)

### Fait
- **Bibliothèque `#articles`** (`v3/bibliotheque.js`, `v3/lire.css`) : bandeau (fil d'Ariane, titre « Articles et dossiers », chapô, onglets Articles · Débuter · Fiches · Glossaire avec leurs nombres), **une à la une** (le plus récent) avec grande couverture, **une sélection** de 3 articles de thèmes différents, puis **le sommaire complet** en lignes avec vignette, catégorie discrète (type · thème), chapô, niveau, durée et date. Recherche et filtres par thème et par niveau (fiches F3, socle `v3/univers.js`), thème retenu partagé avec les catalogues (`cyber-nav`, clé existante).
- **Couvertures** (`v3/couvertures.js`, ≈ 4 Ko gzip, chargé à la demande sur `#articles` et après l'affichage d'un article) : 16 illustrations originales au trait, une par article, même grammaire que `v3/visuels.js` (traits et aplats liés aux jetons, clair et sombre, `aria-hidden`).
- **Modèle d'article V3** (`article.js`) : titre fort, chapô, couverture, fiche d'identité (`dl` : type, thème, niveau, temps de lecture, date de publication, mise à jour), « Vous saurez répondre à » (questions du quiz qui se lisent seules), sommaire latéral collant dès 1 200 px et repliable (`details`) en dessous, progression de lecture en CSS seul (`animation-timeline`, absente si non gérée), « L'essentiel », encadrés définition, attention et exemple, sources, quiz, fiche mémo liée, outil ou jeu lié, contenus associés, précédent / suivant. **Variantes** : article d'introduction (niveau F3 débutant : premier paragraphe mis en avant, texte aéré) ; **dossier technique** (niveau F3 intermédiaire ou avancé : texte plus dense, sommaire numéroté, intertitres filetés, arbre « Dans ce thème » en troisième colonne dès 1 280 px) ; **fiche mémo** (une page A4, voir ci-dessous). Texte des articles inchangé (contrôlé contre db25803).
- **Feuillets** : `#fiches` en 6 feuillets légers (fiche n sur 6, thème, résumé, « Une page · à imprimer », article d'origine) ; `#fiche-*` en feuillet V3 (`data-variante="fiche"`) avec fiche d'identité et bouton Imprimer ; impression A4 propre (`@page mm-a4`, `@media print` dans `v3/lire.css`, coque, boutons et décor masqués, noir sur blanc). `pro.css` n'a plus de règle de fiche.
- **Glossaire** (`glossaire.js`) : barre collante (recherche instantanée, filtres par thème, **index A–Z complet** avec lettres inactives grisées, compteur), cartes de termes (définition, exemple quand il existe, « À lire », « En pratique » vers les outils et jeux, « Voir aussi » vers 3 termes liés). La page statique garde l'index A–Z.
- **Parcours `#debuter`** (`parcours.js`) : présentation, fiche d'identité (niveau, durée, étapes, prérequis), objectifs (titres des 8 étapes), suivi collant avec barre en 8 segments (`role="progressbar"`, étape courante marquée), bouton principal « étape suivante », frise des 8 étapes (« À faire maintenant »), bilan, ressources « Pour la suite ». Clé `cyber-parcours` inchangée.
- **Mouvement** : révélations `cc-lit` (transform / opacity, durées des jetons), progression de lecture, ouverture du sommaire ; tout est coupé sous `prefers-reduced-motion`.
- **Poids** : le corps, « L'essentiel » et les sources de chaque article quittent `data.js`, `data-en.js` et `extras.js` (supprimé) pour `articles/<fr|en>/<slug>.js` (≈ 2,8 Ko gzip chacun), chargé par la seule page de l'article (et l'Aide pour les 4 articles qu'elle cite) ; `data.js` passe de 30,6 à 3,7 Ko gzip, `data-en.js` de 36,3 à 11,8 Ko. Le temps de lecture devient un champ `min` (mots ÷ 220). La recherche indexe les corps déjà chargés ; en anglais, les ancres françaises des intertitres sont précalculées (`CORPS.ids`).
- **Hors ligne** : un article lu une fois reste lisible hors ligne (le service worker garde son fichier comme avant) ; un article jamais ouvert affiche hors ligne un message clair au lieu d'une page vide (avant, son texte venait de `data.js`).
- **Pages statiques** (`tools/static/build.mjs`) : bibliothèque, articles, feuillets, fiches, glossaire et parcours rendus avec `v3/lire.css`, sans script ni contrôle, index A–Z conservé.

### Poids à l'ouverture (gzip niveau 9, méthode de `qa/v3-shell-check.mjs`, db25803 → lot 5)
| Page | FR | EN |
|---|---|---|
| Accueil | 89 327 → **62 920** | 125 561 → **74 698** |
| `#comprendre` | 97 282 → **70 835** | 133 516 → **82 613** |
| `#articles` | 101 045 → **82 291** | 137 110 → **94 069** |
| Article (`reperer-phishing`, introduction) | 151 246 → **121 321** | 186 160 → **131 731** |
| Dossier (`cycle-vulnerabilites`) | 151 246 → **121 585** | 186 160 → **132 034** |
| `#fiches` | 114 568 → **86 561** | 150 193 → **97 899** |
| `#fiche-compte-pirate` | 104 746 → **78 352** | 140 540 → **89 690** |
| `#glossaire` | 105 579 → **82 871** | 141 232 → **94 068** |
| `#debuter` | 99 335 → **77 699** | 135 569 → **89 477** |

Les 66 routes contrôlées sont toutes au plus à leur poids de db25803, en FR et en EN. L'article reste au-dessus de son budget de la ROADMAP (≈ 121 Ko) : le reste tient au socle commun (lots 6 à 8).

### Tests du lot 5
`qa/v3-contenus-check.mjs` ajouté à `qa/all.sh` (balises et chargement à la demande ; textes, « L'essentiel », sources et ancres identiques à db25803 ; structure des 16 articles FR et EN et des deux variantes ; sommaire, progression, sources, quiz joué ; bibliothèque, filtres et feuillets ; fiche et impression ; glossaire A–Z et recherche ; parcours et progression locale ; règles CSS (portée, jetons, cibles de 44 px, responsive, mouvement réduit, couleurs forcées, impression) ; budget de poids ; pages statiques ; aucune erreur JS, aucune requête externe, aucun mot interdit, clés de stockage inchangées). Anciens contrôles adaptés avec une note « lot 5 de la V3 » : `quiz`, `articles`, `r4`, `r5b`, `r7`, `f2`, `f3`, `f3b`, `f4`, `f5`, `lot0`, `v3-accueil` ; `tests/i18n` et `tests/risques` ne chargent plus `extras.js`.

### Reste à faire (lot 5)
- [ ] Revue visuelle réelle (360, 390, 768, 1 280, 1 440 px, clair et sombre), impression réelle d'une fiche et d'un article, lecture au lecteur d'écran : aucun navigateur (Q1, Q2).
- [ ] Article encore au-dessus de son budget ROADMAP (socle commun à alléger aux lots suivants).
- [ ] `#aide` encore en v2 sous la coque V3 (lot 6 ou 8).

### Ce qui n'a pas pu être vérifié
Aucun rendu vu : composition des pages, couvertures, sommaire collant, progression de lecture (dépend de `animation-timeline`), impression A4, débordements réels. Débordements, cibles et contrastes contrôlés seulement par les règles CSS et jsdom.

## Lot 4 — Accueil et univers (24 déc. 2026)

### Fait
- **Accueil** (`app.js`, `v3/accueil.css`) : en-tête typographique (surtitre, titre en deux temps en Instrument Serif, chapô, entrée en cascade `.cc-entree`), **un seul bouton principal** (« Commencer le parcours » ou « Reprendre le parcours · étape n sur 8 ») et un lien discret vers l'Aide ; illustration « De la page à l'interface » (une page d'article et une fenêtre d'outil reliées, qui se tracent une fois) ; les deux univers **Comprendre** et **Pratiquer** en grandes portes (promesse, chiffres réels, 3 entrées, lien vers l'univers ; survol : filet d'accent) ; progression en 4 étapes numérotées (Découvrir → Comprendre → Expérimenter → Maîtriser) ; diagnostic « Par où commencer ? » conservé (même table de propositions, aucun formulaire, aucune requête, aucune écriture) et restylé ; sélection éditoriale de 3 articles ; aperçu de 2 outils (Vulnérabilités, hygiène) et de 3 jeux avec badge solo / duo / défi ; pied V3. Pas de carrousel, de compteur animé ni de dégradé.
- **`#comprendre`** (`v3/univers.js` + `v3/comprendre.js`) : page magazine : bandeau illustré (« Lire entre les lignes »), article à la une avec couverture dessinée (lien affiché / adresse réelle), recherche et filtres par thème (fiches F3), puis chaque rubrique selon sa nature : sommaire numéroté des 16 articles, bande du parcours débutant (8 étapes, mis en avant), fiches mémo en feuillets, glossaire en mots.
- **`#pratiquer`** (`v3/univers.js` + `v3/pratiquer.js`) : bandeau illustré (« Banc d'essai »), outils phares Vulnérabilités et score d'hygiène avec aperçu de résultat redessiné, grille des autres outils (aperçus V3 dessinés en ligne, plus d'images F3 chargées), **Simulations et labos** (`#pratiquer/simulations`, ancre de la même page) qui regroupe ce qui existe : Labo de cassage, Défenses en 3D, chaîne d'attaque, salle d'incident, fraude en duo, vérification, IA, configuration ; jeux avec badge solo / duo / défi ; filtres par niveau et par thème, tout en mémoire.
- **Illustrations** (`v3/visuels.js`, `v3/visuels.css`) : 3 SVG originaux au trait (accueil, Comprendre, Pratiquer) + couverture de l'article à la une + aperçus et décors de cartes ; couleurs par classes liées aux jetons (clair et sombre), texte alternatif FR et EN, tracé coupé sous mouvement réduit et en couleurs forcées.
- **Supprimés** (P-2) : les 41 SVG isométriques et `images/accueil.svg`, après recherche dans tout le dépôt (`tools/static`, `qa`, `tests` compris) ; restent `favicon.svg` et `images/resultat/`.
- **Poids** : couches v2 (`v2/tokens.css`, `v2/coque.css`) chargées par les seuls modules qui les emploient ; composants rares sortis dans `v3/components-plus.css` (chargé par la vitrine et à la demande) ; lignes `@contraste` déplacées dans `qa/v3-contrastes.txt` ; code mort retiré (`COVERS`, icônes et textes inutilisés) ; `CY.PLAY` et `LV` dans `app.js`.
- **Pages statiques** : `fr/` et `en/` (sommaire) reprennent l'accueil V3 sans le diagnostic ; nouvelles pages `fr|en/comprendre/` et `fr|en/pratiquer/` ; liens de la coque vers ces pages. Correction : `data-en.js` est chargé après `ui-text.js` dans le build (le jeu « fraude en duo » manquait en EN).

### Poids à l'ouverture (gzip niveau 9, méthode de `qa/v3-shell-check.mjs`, fca0d48 → lot 4)
| Page | FR | EN |
|---|---|---|
| Accueil (avec le module chargé après l'affichage) | 89 582 → **89 320** | 125 785 → **125 554** |
| `#comprendre` | 97 275 (≤ `#articles`) | 133 509 |
| `#pratiquer` | 100 922 (≤ `#outils`) | 137 156 |
| Article (`reperer-phishing`) | 153 506 → 151 239 | — |
| `#outil-vulns` / `#jeu-phishing` | 127 919 → 125 652 / 114 810 → 112 543 | — |

Les 66 routes contrôlées sont toutes au plus à leur poids de fca0d48. Fichiers du lot : `v3/accueil.css` 1,6 Ko, `v3/visuels.js` 3,1 Ko (illustrations, après l'affichage), `v3/visuels.css` 0,9 Ko, `v3/univers.js` 2,4 Ko, `v3/univers.css` 1,7 Ko, `v3/comprendre.js` 3,0 Ko, `v3/pratiquer.js` 3,6 Ko.

### Tests du lot 4
`qa/v3-accueil-check.mjs` ajouté à `qa/all.sh` (structure de l'accueil, un seul bouton principal en tête, deux univers, 4 étapes, diagnostic sans requête ni stockage, sélection, aperçus et durées = fiches F3, `#comprendre` et `#pratiquer` : rubriques, filtres, liens valides, simulations ; illustrations et textes alternatifs ; mouvement réduit ; débordements par règles CSS ; budget de poids ; aucune erreur JS ; pages statiques). Anciens contrôles adaptés avec une note « lot 4 » : `pc`, `quiz`, `articles`, `pwa`, `r5`, `r5b`, `r6`, `r7`, `r8`, `f1`, `f3`, `f4`, `f5`, `v3-tokens`. `tests/i18n` : texte `term` mort retiré. `bash qa/all.sh` relancé le 24 déc. 2026 après tous les changements du lot : **code de sortie 0, « ✓ tous les contrôles passent »** (34 contrôles `qa/`, `run` : 570 vues sans échec, et les 9 fichiers de `tests/`).

### Reste à faire (lot 4)
- [ ] Revue visuelle réelle (360, 390, 768, 1 280, 1 440 px, clair et sombre) et mesure CWV : aucun navigateur (Q1, Q2).
- [ ] Catalogues `#articles`, `#fiches`, `#outils`, `#jeux` et pages Aide, Débuter : encore en v2 sous la coque V3 (ROADMAP lot 4, repris aux lots 5 à 7).
- [ ] Écart à la ROADMAP : l'accueil charge un module **après** son affichage (`v3/visuels.js`, illustrations et aperçus), comme le précédent F2 ; rien ne retarde l'affichage (V3-21).

### Ce qui n'a pas pu être vérifié
Aucun rendu vu : composition des écrans, débordements réels, tracé des illustrations, cascade d'entrée, survol, transitions, lecture au lecteur d'écran. Débordements et cibles contrôlés seulement par les règles CSS.

## Lot 3 — Expérience globale (24 déc. 2026)

### Fait
- **Socle V3 branché partout** (V3-15) : `v3/tokens.css`, `base.css`, `components.css`, nouvelle `v3/coque.css`, `v3/motion.js` chargés par `index.html`, `404.html` et les 120 pages statiques (59 contenus × 2 langues et les deux sommaires). `tokens.css` (v1) et `v2/tokens.css` réduits à des alias sans couleur : les pages pas encore refondues prennent la palette ivoire / encre / bleu et les couleurs d'univers sans être réécrites.
- **Barre du haut** : marque « Comprendre la cyber », boutons d'univers Comprendre et Pratiquer (panneau à 2 colonnes au plus : Articles et dossiers, Parcours, Fiches, Glossaire / Outils, Jeux et défis, Simulations et labos), lien Aide, recherche (palette Ctrl+K restylée), FR | EN toujours visible, réglage d'affichage Clair (défaut) / Sombre / Auto. Clavier : `aria-expanded`, un seul panneau ouvert, Échap rend le focus au bouton, fermeture au clic dehors.
- **Mobile** : en-tête court, tiroir modal (une liste par univers, réglage d'affichage, focus piégé, Échap), barre du bas Accueil / Comprendre / Pratiquer / Recherche / Aide avec l'univers courant marqué, masquée quand un champ a le focus et à partir de 1 024 px.
- **Repères d'univers** : `<html data-univers>` selon la route (V3-18), bouton d'univers marqué, fil d'Ariane qui nomme l'univers. Barre latérale v2 supprimée ; le filtre par thème reste dans les catalogues (clé `cyber-nav`, décrite dans Confidentialité).
- **Routes** `#comprendre` et `#pratiquer` (`v3/univers.js`, à la demande, refondues au lot 4) ; `#pratiquer/simulations` pour « Simulations et labos » ; `#kit` → `#kit-v3`. Anciennes adresses toutes valides.
- **Pied de page V3** : Comprendre, Pratiquer, Ressources, Le site, mentions et confidentialité, LinkedIn, « sans traceur ni cookie » ; ni prix ni service. Bloc d'avis refait (`.v3.vf`).
- **Mouvement** (V3-19) : transitions de page par `CYMotion.transition` (View Transitions ou fondu, transition propre entre les deux univers), panneaux et tiroir par `data-etat`, changement d'affichage sans flash ; tout coupé sous mouvement réduit.
- **Thème** : Terminal retiré, une valeur `terminal` enregistrée devient `dark` (clé réécrite par `theme.js`) ; `theme-color` `#F7F6F2` / `#12161F` ; manifeste et page hors ligne du service worker aux couleurs V3.
- **Retiré** : `v2/nav.js`, `v2/kit.js`, `v2/kit.css`, `v2/composants.css`, `retours.css`, fond décoratif v1, barre de lecture, halo, dégradés violets, sarcelle, règles Terminal ; `pro.css` n'est plus chargé au démarrage ; commentaires des fichiers chargés au démarrage (V3-16).
- **Pages statiques** (`tools/static/build.mjs`) : même coque, lisibles sans JS (liens simples, barre du bas en liens), univers fixé. Build rejoué : aucune différence de sortie après génération.

### Poids à l'ouverture (gzip niveau 9, méthode de `qa/f7-check.mjs`, a1713d8 → lot 3)

| Page | FR | EN |
|---|---|---|
| Accueil | 91 728 → 89 582 | 127 668 → 125 785 |
| Article « Repérer un phishing » | 158 808 → 153 506 | 193 428 → 188 389 |
| Outil Vulnérabilités | 134 621 → 127 919 | 170 561 → 164 122 |
| Jeu Phishing | 121 514 → 114 810 | 155 458 → 149 017 |
| `#outils` / `#jeux` | 109 786 → 103 305 | 145 557 → 139 339 |

Aucune des 66 routes mesurées n'est plus lourde, en FR comme en EN.

### Tests du lot 3
`bash qa/all.sh` le 24 déc. 2026 (Node v22.23.5, jsdom 26.1.0) : 33 contrôles `qa/` (dont le nouveau `v3-shell-check`) et les 9 fichiers de `tests/` verts, sauf `pwa-check` qui attendait encore la couleur F1 du manifeste ; adapté puis relancé seul : TOUT OK. `qa/run.mjs` : 570 vues, aucun échec. `v3-shell-check` : univers des 69 routes en FR et EN, panneau, tiroir, barre du bas, thèmes et migration Terminal, pied, mouvement réduit, 44 px, 360 px (calcul sur les règles), poids, pages statiques, aucune erreur JS. Anciens contrôles adaptés avec une note « lot 3 » dans chaque fichier ; `qa/f1-check.mjs` réécrit (V3-20).

### Reste à faire (lot 3)
- [ ] **Revue visuelle réelle** de la coque (360, 390, 768, 1 280, 1 440 px, clair et sombre, une page de chaque gabarit) : aucun navigateur (Q1, Q2).
- [ ] Refonte du contenu des pages transverses `a-propos`, `contact`, `mentions-legales`, `confidentialite` et page introuvable, et « Contenu suivant » (ROADMAP lot 3) : elles ont la coque et les jetons V3, pas encore leur gabarit V3.
- [ ] Règles Terminal mortes laissées dans les feuilles de jeux (sans effet) : à retirer avec ces feuilles (lot 7).

### Ce qui n'a pas pu être vérifié
Aucun rendu vu : mise en page réelle de la barre et du panneau, absence de débordement à 360 px (seulement calculée sur les règles CSS), transitions View Transitions, absence de flash au changement d'affichage, comportement d'un lecteur d'écran, service worker installé.

## Lot 2 — Fondations visuelles (24 déc. 2026)

### Fait
- **Décisions P-1 à P-5 tranchées par le Maître** et inscrites (`DECISIONS.md`), avec V3-12 (fondations dans `v3/`, branchées au lot 3), V3-13 (révélations au défilement bornées), V3-14 (contrôle du lot) et DA-01 à DA-16 (direction artistique, chacune fondée sur une référence du benchmark).
- **`DESIGN-SYSTEM.md`** : charte complète (rôle, raison, valeurs claires et sombres, à faire / à éviter) : palette, couleurs fonctionnelles, couleurs d'univers, **table des 52 paires de contraste calculées** dans les deux thèmes et les deux univers, typographie (échelle fluide complète), espacements, grilles, rayons, ombres, composants et leurs états, icônes, direction d'illustration avec 3 exemples, mouvement, responsive, accessibilité.
- **Fichiers de fondation** (chargés par aucune page existante) : `v3/tokens.css` (clair, sombre conçu, auto, univers Comprendre / Pratiquer, typographie, espaces, rayons, ombres, mouvement, mouvement réduit, contraste renforcé), `v3/base.css` (reset léger, polices du dépôt, typographie, liens, focus, utilitaires de mise en page, couleurs forcées), `v3/components.css` (boutons par fonction, champs, choix segmenté, 3 natures de cartes, niveau, barre du haut, panneau d'univers, tiroir, menu, modale, infobulle, notifications, toast, onglets, filtres, fil d'Ariane, progression de lecture, étapes, verdict, divulgation, briques d'article, états vides et chargement, tableau, hero, entrées, révélations, transitions de page), `v3/motion.js` (transitions par View Transitions avec repli en fondu, révélation par IntersectionObserver, tout coupé sous mouvement réduit ; expose `CYMotion`).
- **Vitrine `#kit-v3`** (`v3/kit.js`, `v3/kit.css`), FR et EN, chargée à la demande, liée depuis aucun menu : tous les jetons et composants dans un cadre clair et un cadre sombre, valeurs lues dans la feuille et contrastes recalculés dans le navigateur.
- **Proposition visuelle privée** : `/mnt/project-files/equipe-amelioration/refonte-v3/proposition/index.html` (autonome, sans script ni ressource externe ; polices copiées dans `fonts/`). Six écrans (accueil, entrée Comprendre, entrée Pratiquer, article, outil Vulnérabilités, jeu Phishing), cadres ordinateur 1 280 px et mobile 390 px côte à côte, sélecteur d'écran et de thème (clair, sombre, mixte), 4 illustrations originales + décor de jeu, animations du hero et des transitions en CSS, coupées sous mouvement réduit. Poids du dossier : 285 231 octets (index.html 206 498 o, 34,7 Ko gzip ; polices 69 400 o ; licence 9 333 o).
- **Contrôle `qa/v3-tokens-check.mjs`**, ajouté à `qa/all.sh`.

### Poids des fondations (gzip niveau 9)
`v3/tokens.css` 4,5 Ko · `v3/base.css` 3,3 Ko · `v3/components.css` 8,1 Ko, soit **15,9 Ko** pour tout le socle V3, à comparer aux 25,4 Ko de CSS v1 + v2 chargés aujourd'hui à chaque visite (`AUDIT-V3.md` § 5) ; `v3/motion.js` 1,9 Ko. La vitrine (`kit.js` 14,5 Ko, `kit.css` 1,7 Ko) ne sert qu'à `#kit-v3`. Aucune page existante ne charge ces fichiers : poids de toutes les pages inchangé ou plus léger (`index.html` −4 o).

### Polices vérifiées
`inter-latin-var.woff2` 48 368 o, variable `wght` 100-900 ; `instrument-serif-latin-normal.woff2` 21 032 o, statique 400 ; `instrument-serif-latin-italic.woff2` 22 128 o, non chargé. Mono : celle du système.

### Reste à faire (lot 2)
- [ ] **Revue visuelle réelle** de `#kit-v3` et de la proposition (captures 360, 390, 768, 1 280, 1 440 px, clair et sombre) : impossible dans ce lot, aucun navigateur (Q1, Q2).
- [ ] Validation du rendu par le propriétaire sur la proposition (palette, typographie, direction d'illustration).
- [ ] Reporté au lot 3, comme prévu par V3-12 : `theme.js` (Terminal → Sombre), `theme-color` `#F7F6F2` / `#12161F`, `data-space` → `data-univers`, `v2/tokens.css` en alias, réécriture de `qa/f1-check.mjs`, branchement de `CYMotion.transition` dans le routeur.

### Tests du lot 2
`bash qa/all.sh` relancé le 24 déc. 2026 après tous les changements du lot (Node v22.23.5, jsdom 26.1.0) : **code de sortie 0, « ✓ tous les contrôles passent »** : 32 contrôles `qa/` (dont le nouveau `v3-tokens-check` : 312 contrastes AA, mouvement, isolation, `#kit-v3` en FR et EN) et les 9 fichiers de `tests/`. `qa/run.mjs` : 562 vues (554 + `#kit-v3` dans chaque langue et chaque thème), aucun échec ni avertissement sur `#kit-v3`. Build statique rejoué dans une copie : aucune différence de sortie.

### Ce qui n'a pas pu être vérifié
Aucun rendu vu : polices, mise en page, débordements, mouvement, responsive, propriété CSS `zoom` des cadres de la proposition, `animation-timeline` de la progression de lecture. Les contrastes sont calculés, pas mesurés à l'écran. Aucun lecteur d'écran.

## Questions ouvertes (pour le propriétaire du site)

- **Q1.** Aperçu de la V3 : peut-on mettre à jour `/apercu/` sur `main` pour la revue visuelle, ou seulement des pages privées ? (posée le 24 déc., **en attente**). En attendant, les maquettes passent par la proposition visuelle privée.
- **Q2.** Mesures : l'option « installer un navigateur de test en local » est **retirée** (exclue par les règles du projet : aucun paquet ni navigateur installé). Il ne reste que l'**aperçu caché** (`/apercu/`, si Q1 = oui), vu dans le navigateur de l'équipe, pour les captures et les Core Web Vitals. Sans lui, aucun lot ne peut être déclaré « fini ».
- **Q3.** Propositions P-1 à P-5 : **tranchées par le Maître** le 24 déc. (`DECISIONS.md`). Reste au propriétaire : juger le rendu sur la proposition visuelle.

## Tâches restantes du lot 1

- [x] Audit technique et cartographie (`AUDIT-V3.md`)
- [x] Roadmap des 8 lots (`ROADMAP.md`)
- [x] Décisions d'architecture (`DECISIONS.md`)
- [x] État initial et tests (`PROGRESS.md`)
- [x] Benchmark (`BENCHMARK.md`, équipe Recherche)
- [ ] Réponses à Q1, Q2, Q3

## Phase 2 — enrichissement artistique, motion design et jeux

Branche de travail : `phase2/cyber-atlas-ays-games`, basée sur `redesign/experience-v3`. Cette phase est distincte de la branche de refonte principale ; aucun changement n'est publié sur `main`.

### Implémenté dans cette branche

- **Cyber Atlas (accueil)** : séquence narrative de quatre chapitres (identités, données, menaces, défense) ; image locale, visuel sticky sur grand écran, progression et tracés SVG synchronisés au scroll, chapitre actif annoncé, version non-sticky sur mobile.
- **Illustration dédiée** : `images/v3/cyber-atlas.svg` (remplacée ensuite par la carte au trait en SVG en ligne, voir plus bas).
- **Signature AYS** : monogramme vectoriel `images/v3/brand/ays-mark.svg`, ajouté dans la marque d'en-tête et le pied de page sans remplacer le nom « Comprendre la cyber ».
- **Pratiquer** : jeux pédagogiques et jeux de détente désormais séparés en deux sections distinctes ; les quatre jeux de détente possèdent des aperçus vectoriels propres.
- **Contrôleur de mouvement** : `v3/cyber-atlas.js`, chargé à la demande sur l'accueil ; un seul gestionnaire scroll passif et un seul cycle requestAnimationFrame ; nettoyage quand on quitte la route.
- **Documentation** : `docs/redesign/PHASE2.md` et `docs/redesign/ASSETS.md`.

### À faire avant validation

- Revoir l'illustration, les transitions et les étapes à 360, 390, 768, 1280 et 1440 px, en clair et en sombre.
- Vérifier l'activation du contrôleur après navigation vers l'accueil, retour vers d'autres routes et bascule FR/EN.
- Contrôler les liens vers les catalogues pédagogiques et de détente, ainsi que les filtres de recherche.
- Exécuter `bash qa/all.sh` et le build statique ; ajouter des contrôles ciblés pour Cyber Atlas et la séparation pédagogique/détente.
- Vérifier l'annonce des étapes et la progression au lecteur d'écran ; confirmer le comportement `prefers-reduced-motion`.
- Les mécaniques internes des jeux n'ont pas été réécrites dans cette phase : leur refonte qualitative reste un chantier ultérieur.

### Stabilisation et refonte de la scène (24 déc. 2026, ?v=202612242300)

Les tests GitHub de la PR #1 étaient rouges. Corrigé :

- `qa/v3-accueil-check.mjs` : erreur de syntaxe ligne 48 (expression régulière mal échappée) et sélecteurs `$` / `$$` (le contrôle ne tournait plus du tout) ;
- `qa/r5-check.mjs` : le mot « service » venait du chapitre « Menaces » de Cyber Atlas (« un service exposé ») : texte réécrit, aucun service, offre ni prix ;
- `qa/f2-check.mjs` : accueil à 68 211 o gzip à l'ouverture contre 62 020 sur origin/main (+6,2 Ko FR et EN) et `#debuter` +1,7 Ko (textes de la scène écrits dans `app.js`, donc payés par toutes les pages) : la scène et la section détente de l'accueil arrivent maintenant à l'approche (P2-2) ; accueil 61 935 o FR, 73 595 o EN ; aucune page plus lourde qu'origin/main ;
- `qa/run.mjs` : deux échecs de rendu sur `#accueil` (lien `href="undefined"` : la section détente prenait les jeux sans leur adresse) ;
- `qa/f4-check.mjs` : « AYS / DIGITAL WORLDS » dans `app.js` (retiré) ; seule la signature du pied est admise (`f4`, `f5`).

Réalisé (décisions P2-1 à P2-4) :

- **Cyber Atlas** : carte au trait en SVG en ligne (4 territoires, 5 liaisons, jetons clair / sombre), caméra CSS sur le SVG entier pilotée par un IntersectionObserver sur les chapitres (aucun écouteur de défilement), territoires précédents en retrait, liaisons révélées, `aria-current="step"`, focus clavier suivi ; mobile : vignettes recadrées sans script ; mouvement réduit : sans caméra ; sans JavaScript : tout lisible. `images/v3/cyber-atlas.svg` supprimé. 7,0 Ko gzip, à l'approche.
- **Signature AYS** : monogramme redessiné (currentColor, point détaché), dans le pied seulement, 32 px, nom accessible FR / EN, styles dans `v3/coque.css` ; favicon SVG proposé (PNG inchangés).
- **Jeux de détente** : section de l'accueil avec Morpion, Serpent de données, Casse-code, Mémoire sécurité et le lien vers les 11 ; `#pratiquer/p-detente` : les 4 en cartes puis les 7 autres ; entrée « Jeux de détente » dans le panneau, le tiroir et le pied.
- **Contrôle** `qa/p2-atlas-check.mjs` dans `qa/all.sh`.

Tests : `bash qa/all.sh` relancé le 24 déc. 2026 après tous les changements (Node v22.23.5, jsdom 26.1.0) : **code de sortie 0, « ✓ tous les contrôles passent »** : 37 contrôles `qa/` (dont le nouveau `p2-atlas-check`) et les 12 fichiers de `tests/` ; `qa/run.mjs` : 570 vues sans échec. Build statique rejoué : `fr/` et `en/` régénérés (signature dans le pied, scène lisible sans JavaScript).

Non vérifié : aucun rendu vu (pas de navigateur) ; Core Web Vitals non mesurés ; textes des chapitres à faire relire par le CISO.

**Statut : branche stabilisée, en attente de revue visuelle et de la validation du propriétaire.** Ne pas fusionner ni publier sans validation.

### Prototypes de jeux (25 déc. 2026, ?v=202612250100)

- **Phishing ou pas ?** : enquête visuelle avant le verdict (zones = indices `HL`, réponse verrouillée jusqu'à une inspection ou « Je décide sans enquêter », retour repérés / manqués, bilan par type d'indice, vue liste) ; cas, score et défi par lien inchangés.
- **Trier les failles** : plan des trois zones, jetons, outils au toucher ou au glisser, vue liste synchronisée, nuit animée sur le plan, règle de priorité du site (`calc-prio.js`) dans le bilan ; `PatchTriage` inchangé.
- **Serpent de données** : sorti de `games.js` (`game-serpent.js`), boucle rAF, jetons clair / sombre, clavier + glisser + pavé, pause, retours, niveaux, annonces, allure douce en mouvement réduit.
- **Contrôle** `qa/p2-jeux-check.mjs` dans `qa/all.sh` ; anciens contrôles adaptés (notés dans `PHASE2.md`).

Tests : `bash qa/all.sh` relancé le 25 déc. 2026 : **code de sortie 0, « ✓ tous les contrôles passent »** (38 contrôles `qa/` dont `p2-jeux-check`, 12 fichiers de `tests/`, 570 vues sans échec). Non vérifié : rendu réel (pas de navigateur), relecture CISO des textes nouveaux.

**Statut : prototypes sur la branche, en attente de revue visuelle et de la validation du propriétaire.** Ne pas fusionner ni publier sans validation.

## Phase 3 — navigation et catégories de jeux (25 déc. 2026, ?v=202612250300)

Branche `phase3/navigation-jeux`, partie de `main` @ `c05b90c` (en production). Source : schéma validé (`equipe-amelioration/schema-projet/`, parties 1 et 2) et retour du propriétaire (barre à gauche sur ordinateur, jeux difficiles à trouver, deux grandes catégories illustrées, transition propre à chaque thème, vignette qui montre chaque jeu). Décisions P3-01 à P3-10.

### Réalisé

- **Ordinateur (≥ 1 024 px)** : barre latérale fixe de 248 px sous l'en-tête, absente de l'accueil ; Comprendre (4 rubriques), Pratiquer (Outils, Labos, Jeux → Divertissement, Jeux de réflexion → Enquêtes, Décisions, Simulations), Aide ; rubrique active (`aria-current` « page » ou « true »), parents ouverts ; lien « Passer le menu » ; bouton Replier / Déplier (rail de 72 px, choix gardé dans `cyber-menu`, décrite dans Confidentialité). Toute rubrique et toute famille de jeux à 1 clic, tout jeu à 2.
- **Tablette (768-1 023 px)** : rail d'icônes (cibles de 44 × 44), libellés en infobulle au survol et au focus (Échap les masque) ; il remplace la barre du bas hors de l'accueil.
- **Mobile (< 768 px)** : barre du bas Accueil, Comprendre, Pratiquer, Jeux, Aide ; recherche en icône dans l'en-tête, affichage dans le tiroir (P3-03).
- **Jeux** : `#jeux` à deux très grandes tuiles illustrées et index des 18 jeux ; `#jeux-divertissement` (11) et `#jeux-reflexion` (7), une vignette SVG par jeu (animée au survol et au focus), filtres par famille dans l'adresse ; transitions « rebond » et « mise au point » (View Transitions, sinon entrée des cartes ; rien sous mouvement réduit) ; fil d'Ariane et format des jeux par catégorie ; alias de `#jeux-detente`, `#jeux-pedagogiques`, `#pratiquer/p-detente`, `#pratiquer/p-jeux`, `#pratiquer/simulations`.
- **Entrées** : accueil (porte Pratiquer et section « Divertissement »), `#pratiquer` (Outils, Labos, deux entrées de jeux avec leurs listes), panneau Pratiquer, tiroir et pied de page ; pages statiques `jeux/`, `jeux-divertissement/`, `jeux-reflexion/`.

### Poids à l'ouverture (gzip 9, méthode de `qa/p3-nav-check.mjs`, base `c05b90c`)

| Route | FR avant → après | EN avant → après |
|---|---|---|
| accueil | 62 834 → 62 564 o (−0,4 %) | 74 494 → 74 162 o (−0,4 %) |
| `#a-propos` (route la plus légère) | 58 812 → 58 945 o (+0,2 %) | 70 472 → 70 543 o (+0,1 %) |
| `#outils` | 72 748 → 72 980 o (+0,3 %) | 84 408 → 84 578 o (+0,2 %) |
| `#article-reperer-phishing` | 116 860 → 116 997 o (+0,1 %) | 127 152 → 127 227 o (+0,1 %) |
| `#pratiquer` | 74 201 → 73 925 o (−0,4 %) | 85 861 → 85 523 o (−0,4 %) |
| `#jeux` (et chaque catégorie, comparée à `#jeux`) | 74 191 → 73 026 o (−1,6 %) | 85 682 → 84 624 o (−1,2 %) |
| `#jeu-morpion` | 74 970 → 75 107 o (+0,2 %) | 86 630 → 86 705 o (+0,1 %) |

Barre latérale, demandée après l'affichage (hors accueil) : `v3/lateral.js` 2 550 o + `v3/lateral.css` 1 740 o = 4,3 Ko gzip (avec elle, `#a-propos` FR finit à +7,5 %, `#outils` à +6,2 %, un article à +3,8 %). `v3/jeux.js` 7,6 Ko + `v3/jeux.css` 2,1 Ko remplacent `v2/catalogue.js` (supprimé), sa feuille et les couches v2.

### Tests

`bash qa/all.sh > /tmp/p3-nav-all.out` relancé le 25 déc. 2026 après les commits (Node v22.23.5, jsdom 26.1.0) : **code de sortie 0, « ✓ tous les contrôles passent »** : 40 contrôles `qa/` (dont le nouveau `p3-nav-check`) et les 12 fichiers de `tests/` ; `qa/run.mjs` : 570 vues sans échec. Contrôles contredits adaptés : liste dans DECISIONS P3-10 (dont `v3-outils` et `p2-jeux` : `v2/catalogue.js` supprimé, catégories comparées à `#jeux`).

### Non vérifié (pas de navigateur)

Rendu réel à 360, 390, 768, 1 280 et 1 440 px, clair et sombre ; transitions View Transitions et animations des vignettes à l'écran ; infobulles du rail (position, débordement) ; défilement interne de la barre sur un écran bas ; Core Web Vitals (CLS de l'arrivée de la barre attendu nul : place réservée) ; lecteur d'écran réel.

**Statut : sur la branche `phase3/navigation-jeux`, non poussée ;** la vérification en ligne et la mise en production reviennent au Maître (schéma, étapes 7 et 8).

## Phase 3, partie 3 — à quoi sert chaque outil (25 déc. 2026, ?v=202612250500)

Branche `phase3/outils-usages`, partie de `main` @ `d248be2` (en production). Source : schéma validé (partie 3 : gabarit d'outil, tableau « qui s'en sert, quand ») et retour du propriétaire (« on peut traverser l'outil sans savoir où on utilise ça »). Décisions P3-11 à P3-13.

### Réalisé

- **10 outils et 2 labos** : en tête de page, avant l'interface, bloc « À quoi ça sert » : scène SVG originale au trait (jetons du site, clair et sombre, décorative), cas fictif, repères « Qui s'en sert », « Quand », « Ce que vous obtenez ». L'intro détaillée existante reste, repliée (« En détail : l'outil et vos données »).
- **« Essayer avec l'exemple »** : remplit l'outil par ses propres contrôles (exemples existants : vulnérabilités DEMO-2026-0101, en-têtes « moyen », email « faible » sur example.com, radiographie « usurpé » en `.example` ; sinon saisies fictives), descend jusqu'au résultat et y met le focus (sans animation sous mouvement réduit) ; réponses déjà saisies remplacées seulement au deuxième appui (hygiène, récupération, diagnostic, plan enregistré) ; l'exemple des risques n'est jamais ajouté deux fois.
- **Résultat expliqué** : sous le verdict, « Ce que ça veut dire pour vous » (selon le ton du verdict donné par l'outil) et « Et ensuite ? » (1 à 3 gestes et une lecture existante) ; masqué sans verdict, pendant un calcul et sur une erreur.
- **Catalogue `#outils`** : « Pour : public · « situation » » sur les 12 cartes ; tri par situation (message douteux, comptes, site ou serveurs, équipe), combinable avec la recherche et les filtres.
- **Calculs intacts** : aucun fichier d'outil modifié ; 40 fichiers (cœurs, interfaces, textes, exemples, fiches, données) identiques octet pour octet à d248be2 ; chaque exemple donne exactement le résultat des mêmes saisies faites à la main sur d248be2 ; les 41 scénarios de `qa/v3-outils-check.mjs` inchangés.
- **Relecture CISO** : `equipe-amelioration/refonte-2026-12-23/ciso-outils-usages.md` (6 phrases corrigées, dont la phrase du schéma « P0 — urgence, à traiter avant tout le reste », non reprise).

### Poids à l'ouverture (gzip 9, méthode de `qa/v3-outils-check.mjs`, base `d248be2`)

| Route | FR avant → après | EN avant → après |
|---|---|---|
| accueil | 62 564 → 62 812 o (+0,4 %) | 74 162 → 74 410 o (+0,3 %) |
| `#pratiquer` | 73 925 → 74 191 o (+0,4 %) | 85 523 → 85 789 o (+0,3 %) |
| `#outils` | 72 980 → 73 541 o (+0,8 %) | 84 578 → 85 067 o (+0,6 %) |
| `#outil-risques` (hausse la plus forte) | 77 221 → 81 593 o (+5,7 %) | 88 579 → 92 805 o (+4,8 %) |
| `#outil-vulns` | 96 434 → 100 883 o (+4,6 %) | 107 617 → 111 950 o (+4,0 %) |
| `#outil-mdp` | 82 535 → 86 754 o (+5,1 %) | 93 803 → 97 932 o (+4,4 %) |
| `#outil-recuperation` | 77 468 → 81 633 o (+5,4 %) | 88 988 → 93 067 o (+4,6 %) |
| `#outil-radiographie` (hausse la plus faible) | 97 939 → 102 262 o (+4,4 %) | 109 153 → 113 362 o (+3,9 %) |

Budget tenu : pages d'outil au plus +8 % (entre +3,9 et +5,7 %), toutes les autres routes au plus +1 % (+248 o d'`index.html` pour les 24 balises des textes d'outil, qui ne chargent rien hors de leur route). Détail : `v3/outil.js` +2,3 Ko, `v3/outil.css` +0,5 Ko, libellés +0,3 Ko, textes de l'outil ouvert 0,9 à 1,2 Ko.

### Tests

`bash qa/all.sh > /tmp/p3-outils-all.out` relancé le 25 déc. 2026 après les commits (Node v22.23.5, jsdom 26.1.0) : **code de sortie 0, « ✓ tous les contrôles passent »** : 40 contrôles `qa/` (dont le nouveau `p3-outils-check`) et les 12 fichiers de `tests/` ; `qa/run.mjs` : 570 vues sans échec.

### Non vérifié (pas de navigateur)

Rendu réel des scènes et du bloc d'en-tête à 360, 768, 1 280 et 1 440 px, en clair et en sombre ; contrastes à l'écran ; défilement doux et focus sur « Votre résultat » dans le panneau collé (ordinateur) ; lecteur d'écran réel ; Core Web Vitals.

**Statut : sur la branche `phase3/outils-usages`, non poussée ;** la vérification en ligne et la mise en production reviennent au Maître.

## Phase 3, partie 4 — nouveaux jeux (25 déc. 2026, ?v=202612250800)

Branche `phase3/nouveaux-jeux`, base `main` 2ee3674 (en production). Décisions P3-14 à P3-16 ; détail des jeux : GAME-AUDIT.md, « Phase 3, partie 4 ».

### Réalisé

- **Socle 2D** (`game-2d.js`, `game-2d.css`) : jetons relus au changement de thème, boucle à pas fixe arrêtée en pause, onglet caché, jeu hors de l'écran et hors de la route, touches tenues, boutons tactiles multitouches de 64 px, pause (bouton, P, Échap), allure lente, annonces, record validé.
- **Lumi et la tour des relais** (`#jeu-lumi`, Divertissement › Réflexes) : plateforme à défilement horizontal, 3 niveaux dessinés à la main, physique réglée (inertie, saut variable, temps de grâce, saut mémorisé), caméra amortie, parallaxe 3 plans, particules, meilleur temps par niveau (`cyber-lumi`, allure normale).
- **Faisceau** (`#jeu-faisceau`, Divertissement › Réflexes) : serpent libre, ruban lumineux, combos, pare-feu mobiles, bouclier, ralenti, vagues qui resserrent l'arène, record (`cyber-faisceau`).
- **Cellule de crise** (`#jeu-crise`, Jeux de réflexion › Décisions) : rançongiciel fictif chez Transports Belvent, 7 heures × 3 cartes, jauges Activité / Confiance / Preuves, plan des systèmes et légende écrite, événements, bilan et 7 bons réflexes, record (`cyber-crise`). Relecture CISO : `equipe-amelioration/refonte-2026-12-23/ciso-nouveaux-jeux.md`.
- **Intégration** : Divertissement 13, Jeux de réflexion 8 ; vignettes SVG originales animées au survol ; index `#jeux` (21), Pratiquer, recherche, pages statiques FR / EN et plan du site ; trois clés décrites sur Confidentialité. Aucun jeu existant modifié (fichiers identiques octet pour octet à 2ee3674).

### Poids à l'ouverture (gzip 9, méthode de `qa/p3-nav-check.mjs`, base `2ee3674`)

| Route | FR avant → après | EN avant → après |
|---|---|---|
| accueil | 62 812 → 63 122 o (+0,5 %) | 74 410 → 74 902 o (+0,7 %) |
| `#jeux`, `#jeux-divertissement`, `#jeux-reflexion` (hausse la plus forte) | 73 274 → 73 733 o (+0,6 %) | 84 872 → 85 513 o (+0,8 %) |
| `#outils` | 73 541 → 73 885 o (+0,5 %) | 85 067 → 85 593 o (+0,6 %) |
| `#jeu-serpent` | 76 161 → 76 505 o (+0,5 %) | 87 759 → 88 285 o (+0,6 %) |
| `#jeu-lumi` (nouvelle) | — → 85 135 o | — → 96 915 o |
| `#jeu-faisceau` (nouvelle) | — → 81 462 o | — → 93 242 o |
| `#jeu-crise` (nouvelle) | — → 80 275 o | — → 91 662 o |

Code des nouveaux jeux (gzip 9) : Lumi 15,9 Ko (socle 4,6 + jeu 11,3), Faisceau 12,2 Ko (socle + 7,6), Cellule de crise 10,2 Ko (5,3 + textes d'une langue 4,9 / 4,5) ; styles : `game-2d.css` 1,2 Ko, `game-crise.css` 2,0 Ko. Budget tenu : chaque jeu ≤ 25 Ko ; aucune des 69 routes existantes plus lourde de plus de 1 % (FR et EN). Pour y arriver : commentaires détaillés de `v3/jeux.js` retirés (−0,7 Ko gzip, renvoi à DECISIONS), descriptions courtes, anglais de Cellule de crise dans `data-en.js`.

### Tests

`qa/p3-jeux-check.mjs` ajouté à `qa/all.sh` (chargement sur la route seulement, catégories 13 / 8, vignettes, clavier, tactile, pause, records piégés refusés, mouvement réduit, aucune requête, FR et EN, simulations sans affichage, jouabilité calculée des niveaux de Lumi, 2 187 parties de Cellule de crise, budget). **Anciens contrôles contredits, adaptés (commentaires « partie 4 »)** : `p3-nav` (21 jeux, 13 / 8, Réflexes et Décisions à 4, accueil au plus +1 % au lieu de « pas plus lourd » par rapport à c05b90c), `f7` (21 jeux dans les deux catégories), `p2-jeux` § 6 (les trois nouvelles routes, absentes de c0b4c7d, sortent de la comparaison), `p3-outils` § 5 (`v2/fiches.js` et `data-en.js` comparés à d248be2 sans les lignes des trois jeux et les comptes « thirteen / eight ») et § 8 (autres routes au plus +2 % par rapport à d248be2 : +1 % de la partie 3, +1 % de la partie 4), `r7` (clés `cyber-lumi`, `cyber-faisceau`, `cyber-crise`, décrites sur Confidentialité). `bash qa/all.sh > /tmp/p3-jeux-all.out` relancé le 25 déc. 2026 après les commits (Node v22.23.5, jsdom 26.1.0) : **code de sortie 0, « ✓ tous les contrôles passent »** : 41 contrôles `qa/` (dont le nouveau `p3-jeux-check`) et les 12 fichiers de `tests/`.

### Non vérifié (pas de navigateur)

Dessin réel des canevas (lisibilité des sprites, parallaxe, ruban), sensation des sauts et des virages, fluidité à 60 images/s sur un téléphone d'entrée de gamme, multitouche sur un vrai écran, rendu des vignettes et du plan de Cellule de crise à 360 → 1 440 px en clair et en sombre, lecteur d'écran réel, Core Web Vitals.

**Statut : sur la branche `phase3/nouveaux-jeux`, non poussée ;** la revue du propriétaire et la mise en production reviennent au Maître.

## Phase 4 — le « monde animé » (26 déc. 2026, ?v=202612262100)

Branche `phase4/monde-anime`, base `main` 141a0b3f (en production, pictogrammes et illustrations du propriétaire compris). Retour du propriétaire : les images fixes ajoutées partout sont mal vues ; l'animation 3D du « monde attaqué » d'avant la refonte était meilleure et doit servir de base, déclinée pour chaque partie. Décisions P4-01 à P4-08 ; relecture CISO : `equipe-amelioration/phase4/ciso.md`.

### Réalisé

- **Moteur partagé** `v3/monde.js` + `v3/monde.css` : globe en 3D projetée sur canvas 2D (réseau de machines regroupées sur les continents, profondeur, graticule, arcs de signaux au-dessus du globe, halos prérendus, attraction vers le pointeur), 15 réglages par scène interpolés image par image ; une seule boucle `requestAnimationFrame`, rien d'alloué par image ; ≤ 220 nœuds sur ordinateur, ≤ 110 et 30 i/s sur mobile ; netteté haute densité ; arrêt hors écran, onglet caché, changement de route ; Pause commune (WCAG 2.2.2) ; image fixe sous mouvement réduit ; couleurs des jetons V3 (clair, sombre, univers). Chargé à l'approche d'une scène (app.js, `data-need="monde"`), jamais au premier affichage ; boîtes réservées dans `v3/accueil.css` (aucun décalage).
- **Accueil** : le globe devient la scène principale du bandeau (figure carrée jusqu'à 600 px) : signaux, menace qui rougit, faisceau tiré de l'anneau de défense, cage hexagonale, retour au vert ; légende en 4 repères aux formes distinctes, compteur « Menaces isolées (démonstration fictive) », Pause avec libellé. L'illustration « De la page à l'interface » est supprimée.
- **Cyber Atlas** : la carte au trait est retirée ; sur ordinateur, une scène collante dont les réglages glissent d'une séquence à l'autre (identités et accès, flux chiffrés, menaces et vulnérables qui clignotent, défense et reprise), étape donnée par l'IntersectionObserver des chapitres (aucun écouteur de défilement) ; sur mobile, une petite scène par chapitre ; textes et liens des chapitres inchangés.
- **Déclinaisons** : en-têtes animés de `#comprendre` (pages qui s'éclairent), `#pratiquer` et `#outils` (faisceau et instruments en orbite), `#jeux` (globe joueur à particules), tuiles Divertissement et Jeux de réflexion, en-têtes de `#jeux-divertissement` et `#jeux-reflexion` ; illustrations fixes d'en-tête (`ART` de Comprendre et Pratiquer, `ILL_D`, `ILL_R`) et leurs animations de survol supprimées. Pictogrammes, vignettes de cartes et couvertures gardés.

### Poids (gzip 9)

| Élément | Avant (141a0b3f) | Après |
|---|---|---|
| Accueil à l'ouverture, méthode de `qa/p2-atlas-check.mjs` | FR 63 037 o | FR 63 539 o (+502 o, +0,8 %) |
| Accueil à l'ouverture, méthode de `qa/p4-monde-check.mjs` (modules de route comptés) | FR 63 937 o, EN 75 717 o | FR 64 471 o, EN 76 251 o (+534 o) |
| `#comprendre` | FR 72 157 o | FR 73 016 o (+1,2 %) |
| `#outils` (hausse la plus forte) | FR 74 827 o | FR 76 193 o (+1,8 %) |
| `#jeux` | FR 74 548 o | FR 75 178 o (+0,8 %) |
| Moteur, chargé après l'affichage | — | `v3/monde.js` 9 176 o + `v3/monde.css` 603 o |
| Cyber Atlas, chargé à l'approche | 7 171 o (script 5 334 + feuille 1 837) | 5 191 o (script 3 800 + feuille 1 391) |

Budget de la phase tenu : accueil bien sous +6 Ko, aucune autre page plus lourde de plus de 2 %, moteur ≤ 9 Ko.

### Tests

`qa/p4-monde-check.mjs` ajouté à `qa/all.sh` (moteur à la demande, une seule boucle, aucun écouteur de défilement, dessin sans allocation, plafonds de nœuds et 30 i/s, scène de l'accueil, Pause commune, arrêts hors écran, onglet caché et route, mouvement réduit, 4 séquences interpolées de l'Atlas, scènes par chapitre sur mobile, déclinaisons décrites en FR et en EN, pages statiques, budget).

**Contrôles contredits, adaptés (commentaires « phase 4 »)** :
- `qa/p2-atlas-check.mjs` : la carte au trait (territoires, liaisons, caméra, vignettes recadrées) devient le globe : structure de la scène, état transmis, scène par chapitre sur mobile.
- `qa/v3-accueil-check.mjs` : illustrations du héros et des bandeaux → scènes décrites (`.cc-monde__scene[role="img"]`) ; le tracé d'arrivée du héros n'existe plus.
- `qa/p3-nav-check.mjs` : tuiles des jeux décrites par leur scène.

**Échecs déjà présents sur 141a0b3f (ajouts du propriétaire du 25 déc.), corrigés ou adaptés** :
- `?v=` différent entre `index.html` (202612251705) et `404.html` (202612250800) : corrigé (202612262100 partout).
- Budgets de poids mesurés contre des bases anciennes (`qa/v3-outils-check.mjs`, `qa/p2-jeux-check.mjs`, `qa/p3-nav-check.mjs`, `qa/p3-outils-check.mjs`, `qa/p3-jeux-check.mjs`) : les illustrations des fiches et des outils les dépassaient (#fiches +3,9 %, pages d'outil +8,6 %, accueil +1,8 %). Nouveau module `qa/prod-base.mjs` : une route reste admise si elle tient son budget d'origine ou si elle n'est pas plus lourde de plus de 2 % qu'en production (141a0b3f), l'accueil de plus de 6 Ko.
- `qa/p3-jeux-check.mjs` : `v2/jeu.js` et `v2/jeu.css` (pictogrammes du propriétaire) comparés à 141a0b3f plutôt qu'à 2ee3674 ; les règles des jeux restent identiques.
- `qa/jeux2-check.mjs` : le titre des pages statiques des jeux porte désormais un pictogramme ; l'expression du contrôle l'admet.

### Non vérifié (pas de navigateur)

Le globe a été contrôlé par un rendu approché (ordres du canevas enregistrés dans jsdom puis redessinés hors navigateur : cadrage, anneau, arcs, états de l'Atlas, déclinaisons en clair et en sombre), pas dans un vrai navigateur : restent à voir la beauté réelle (dégradés, halos, anti-crénelage), la fluidité à 60 i/s et à 30 i/s sur un téléphone d'entrée de gamme, la netteté sur écran haute densité, les transitions de l'Atlas au défilement, la mise en page des en-têtes de 360 à 1 440 px, le rendu en couleurs forcées, les Core Web Vitals (CLS, INP).

**Statut : sur la branche `phase4/monde-anime`, non poussée ;** la revue du propriétaire et la mise en production reviennent au Maître.

## Phase 4 — outils animés, vignettes et couvertures (26 déc. 2026)

Branche `phase4/outils-anim`, base `d8a2b9fb` (en production : globe animé). Retour du propriétaire : les images fixes ajoutées partout sont mal vues, la version animée d'avant était plus sophistiquée ; outils plus avancés, affichage plus agréable. Décisions P4-09 à P4-14. `?v=202612262300`.

### Fait

- **12 mini-animations « À quoi ça sert »** (10 outils, 2 labos) : la scène raconte le cas fictif en 3,5 à 4,6 s, puis boucle douce (6,4 à 7 s). Dessin dans son état final dans `v3/usages/<outil>-<langue>.js` (`sc`), pas dans `an` ; moteur `v3/scene.js` (Web Animations : transform, opacity, stroke-dashoffset). Pause ronde dans la scène, arrêts hors écran, onglet caché, survol, focus dans le bloc, changement de route ; dessin final et aucun bouton sous mouvement réduit. Textes des outils inchangés.
- **Résultat animé quand il change** (`v3/outil-plus.js`, après l'affichage) : verdict qui bascule, note qui se retourne, barres du mot de passe qui glissent depuis leur valeur précédente, listes qui arrivent une à une ; animations de rendu seulement. Les animations existantes (email, labo, risques, radiographie, en-têtes ; radar, matrice et étapes en CSS) sont gardées.
- **Affichage des outils** : étapes numérotées (1 à 4), grand verdict en Instrument Serif, explication d'une phrase, bord supérieur du résultat à la couleur du ton et ombre légère sur ordinateur, transitions douces ; sur petit écran, le résultat remonte en haut de l'écran après le bouton principal (focus sur « Votre résultat »).
- **Vignettes d'outils** (`#outils`, `#pratiquer`, accueil) : un mouvement au survol ou au focus (jauge, note, radar, trajet, coche, case).
- **Couvertures** (16 articles, 6 fiches, « À la une », dessins d'en-tête des outils Vulnérabilités, Hygiène et Récupération) : un mouvement joué à l'apparition, rejoué au survol, jamais en boucle ; pages statiques au dessin final.
- **Pictogrammes du 25 déc.** (thèmes, filtres, titres d'outils et de jeux) : identiques.
- Relecture CISO : `equipe-amelioration/phase4/ciso-outils.md` (deux corrections d'image : mot de passe court qui tombe à côté de la phrase longue qui résiste ; point du portable volé sur la ligne de probabilité 4).

### Mesures (gzip 9, à l'ouverture, par rapport à `d8a2b9fb`)

| Route | FR | EN |
|---|---|---|
| Accueil | 64 471 → 65 027 o (+0,86 %) | 76 251 → 76 807 o (+0,73 %) |
| `#outils` | 76 193 → 77 097 o (+1,19 %) | 87 901 → 88 805 o (+1,03 %) |
| `#pratiquer` | 75 774 → 76 684 o (+1,20 %) | 87 554 → 88 464 o (+1,04 %) |
| `#comprendre` | 73 016 → 73 884 o (+1,19 %) | 84 796 → 85 664 o (+1,02 %) |
| `#articles` (hausse la plus forte hors outils) | 85 152 → 86 473 o (+1,55 %) | 96 932 → 98 253 o (+1,36 %) |
| `#fiches` | 90 592 → 91 865 o (+1,41 %) | 101 932 → 103 205 o (+1,25 %) |
| Page d'outil, hausse la plus forte (risques) | 84 309 → 87 809 o (+4,15 %) | 95 703 → 99 198 o (+3,65 %) |
| Page d'outil, hausse la plus faible (vulnérabilités) | 104 476 → 107 952 o (+3,33 %) | 115 725 → 119 202 o (+3,00 %) |

Budgets tenus : pages d'outil ≤ +5 %, pages de lecture et catalogues ≤ +3 %, accueil ≤ +1 %. `v3/scene.js` 2,6 Ko gzip (à l'ouverture des pages d'outil) ; `v3/outil-plus.js` 2,6 Ko gzip (après l'affichage, comme avant).

### Tests

`qa/p4-outils-check.mjs` ajouté à `qa/all.sh`. **Contrôles contredits, adaptés (commentaires « phase 4, outils animés »)** :
- `qa/p3-outils-check.mjs` : § 5, `v3/outil-plus.js` comparé à d248be2 sans le bloc « résultat animé » ; § 7, le pouls d'opacité des scènes (`.n`) est remplacé par les mini-animations (contrôlées par `qa/p4-outils-check.mjs`).
- `qa/prod-base.mjs` : seconde référence `d8a2b9fb` ; une route qui tient le budget de ce lot est admise par les budgets plus anciens (`v3-outils`, `p2-jeux`, `p3-nav`, `p3-outils`, `p3-jeux`).
- `qa/p4-monde-check.mjs` § 8 : pages d'outil au plus +5 % (au lieu de +2 %) par rapport à `origin/main`.
- `qa/v3-accueil-check.mjs` § 7 : les `pathLength="1"` des tracés de vignettes (`data-m="w"`) ne comptent pas comme le tracé d'arrivée du héros.
- `qa/v3-contenus-check.mjs` § 9 et `qa/v3-outils-check.mjs` § 8 : les images clés de tracé `cc-m-w` / `cc-m-w2` animent `stroke-dashoffset`.

### Non vérifié (pas de navigateur)

Les Web Animations ont été vérifiées par un enregistreur dans jsdom (images clés, durées, lecture et pause), pas à l'écran : restent à voir le rythme et la lisibilité réels des 12 mini-animations (clair, sombre, couleurs forcées), la fluidité sur un téléphone d'entrée de gamme, le tracé `pathLength` sur les chemins en plusieurs morceaux, la pastille d'étape et le grand verdict de 360 à 1 440 px, la remontée du résultat sur un vrai téléphone.

**Statut : sur la branche `phase4/outils-anim`, non poussée.**

## Phase 4 — jeux avancés (27 déc. 2026, branche `phase4/jeux-avances`, base `f2724e52`, `?v=202612270200`)

Retour du propriétaire (26 déc.) : des jeux « plus avancés », un « affichage plus agréable », l'animé plutôt que les images fixes. Décisions P4-15 à P4-26.

### Fait
- **Priorité 1 — gabarit commun des 21 jeux** : écran-titre animé propre à chaque jeu (`v3/jeu-scene.js` + `v3/jsc/<jeu>.js`), « Jouer » qui centre la zone quand elle tient dans l'écran, HUD unifié (classes et attributs seulement), écran de fin animé (score qui compte, record battu, bons réflexes relus par le CISO, Jeu suivant), vignettes vivantes des catégories. Aucun fichier de jeu modifié par cette priorité.
- **Priorité 2 — Lumi et Faisceau** : décor vivant de Lumi, niveau bonus « Le brouilleur » (mini-boss original, trois terminaux relais) ; ruban, vagues et rendu mobile de Faisceau. Niveaux 1 à 3 et cœur de Faisceau rejoués à l'identique.
- **Priorité 3 — détente et réflexion** : mise en scène des parties (cas qui se retourne, réponse qui glisse ou tremble, case qui réussit, jauges qui glissent) ; Morpion 4 × 4 « alignez 3 », Casse-code à 5 chiffres, Mémoire chrono, chacun avec son record (clés décrites dans Confidentialité). Serpent : pas de mode en plus (P4-25).

### Poids (gzip 9, à l'ouverture, par rapport à `f2724e52`, scène du jeu comprise)
- Pages de jeu : +6,5 % à +11,4 % (budget 12 % ; Lumi +11,4 %, Morpion, Casse-code et Mémoire +11,2 %, Faisceau +9,7 %).
- `#jeux` et catégories : +0,6 % (budget 3 %). Accueil et autres pages : +0,1 % (budget ± 0,5 %).
- À la demande : `v3/jeu-fin.js` + feuille (HUD, fin, mise en scène) et textes d'une seule langue, au clic sur « Jouer », au premier geste dans la zone ou à la fin.

### Tests
- `qa/p4-jeux-check.mjs` (nouveau, dans `qa/all.sh`) : chargement, écran-titre et Pause sur les 21 jeux (FR et EN), « Jouer », arrêts, mouvement réduit, HUD, écran de fin et record, 67 fichiers identiques, une trentaine de parties fixes rejouées sur `f2724e52` et la branche, vignettes, Lumi (données, parties rejouées, niveau 4 atteignable, brouilleur), Faisceau (parties rejouées), modes et records, mise en scène, aucune requête ni erreur, budget.
- Adaptés (commentaires « phase 4, jeux ») : budgets de `f2` § 13, `p2-jeux` § 6, `p3-nav` § 11, `p3-outils` § 8, `p3-jeux` § 7, `v3-outils` § 10, `p4-monde` § 8, `p4-outils` § 12 (les pages de jeu ont le leur) ; fichiers identiques de `p3-jeux` § 0 et `p4-outils` § 6 (trois fichiers de jeu changés, contrôlés par `p4-jeux`) ; `p3-jeux` § 3 (niveau bonus) ; `r7` § 2 et § 9 (trois clés de record).

### Non vérifié (pas de navigateur)
Voir P4-26.

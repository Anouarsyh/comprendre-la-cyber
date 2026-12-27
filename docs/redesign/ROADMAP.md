# ROADMAP — refonte V3 « Comprendre la cyber »

24 décembre 2026. Branche `redesign/experience-v3` (base `refonte-v2` @ `20d0955`, décision V3-01). Huit lots, dans l'ordre de la mission. Le constat de départ est dans [`AUDIT-V3.md`](AUDIT-V3.md), les choix dans [`DECISIONS.md`](DECISIONS.md), l'état dans [`PROGRESS.md`](PROGRESS.md), les références dans [`BENCHMARK.md`](BENCHMARK.md).

Rien n'est fusionné ni publié sans validation du propriétaire (V3-11).

## Définition commune de « fini » (lots 2 à 8)

Un lot n'est fini que si **tout** ce qui suit est vrai et écrit dans `PROGRESS.md` :

1. **Captures réelles** de chaque page du périmètre, prises dans un vrai navigateur (pas jsdom) : mobile (360 × 740 et 390 × 844), tablette (768 × 1024), ordinateur (1280 × 800 et 1440 × 900) ; en **clair et en sombre** ; en français, plus un échantillon en anglais. Chemins des captures notés. Sans navigateur réel, le lot reste « en attente de revue visuelle », jamais « fini ».
2. **WCAG 2.2 AA** : contrastes calculés sur les jetons (texte ≥ 4,5:1, grand texte et composants ≥ 3:1) dans les deux thèmes ; focus visible et non masqué par la barre collante (2.4.11) ; cibles ≥ 24 px (2.5.8 ; le projet vise 44 px, 48 px pour les actions de jeu) ; aucune action qui n'existe qu'en glisser (2.5.7) ; aide au même endroit sur chaque page (3.2.6) ; pas de saisie redondante (3.3.7) ; information jamais portée par la couleur seule ; un seul `h1`, titres sans saut ; navigation complète au clavier ; mouvement réduit respecté ; contrôle au lecteur d'écran sur au moins une page par gabarit.
3. **Core Web Vitals mesurés** (LCP, CLS, INP) sur les pages du périmètre, dans un navigateur réel, avec l'outil, le profil d'appareil et de réseau, et la date ; **aucun chiffre estimé ou inventé** (V3-09). Cible : LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms au profil mobile choisi. Non mesurable = écrit « non mesuré » et le lot n'est pas fini.
4. **Poids** mesurés par la méthode de `qa/f7-check.mjs` (gzip niveau 9), polices et images à part ; aucune page plus lourde à l'ouverture qu'au lot précédent sans raison écrite ; accueil ≤ 91,7 Ko gzip (code, aujourd'hui).
5. **Tests verts** : `bash qa/all.sh` passe, contrôles de forme remplacés selon V3-10 et notés ; nouveau contrôle du lot ajouté à `qa/all.sh`.
6. **Calculs et mécaniques inchangés** : tests unitaires de `tests/` et contrôles d'identité des calculs (`qa/f6-check.mjs`, `qa/lot0-check.mjs`, `qa/cas-check.mjs`…) verts ; aucun cœur de calcul modifié (V3-07).
7. FR et EN complets ; aucune requête hors du site ; CSP inchangée ; toute clé de stockage nouvelle décrite dans Confidentialité.
8. Textes cyber relus par le CISO ; pages statiques régénérées (`node tools/static/build.mjs`) et sortie reproductible.

---

## Lot 1 — Audit et benchmark *(en cours)*

- **Périmètre** : tout le site (67 routes), sans changement de code. Livrables : `AUDIT-V3.md`, `ROADMAP.md`, `PROGRESS.md`, `DECISIONS.md` (ce lot, rôle Architecte / Frontend / QA) et `BENCHMARK.md` (Recherche / Direction artistique).
- **Dépendances** : aucune.
- **Fini quand** : les cinq documents sont sur la branche, `bash qa/all.sh` est vert sur la base, les questions au propriétaire sont posées (`PROGRESS.md`, « Questions ouvertes »).

## Lot 2 — Fondations visuelles

- **Périmètre** :
  - jetons V3 dans `v2/tokens.css` (valeurs remplacées, rôles gardés, V3-05) : palette ivoire / encre / bleu à tester, variante sombre du bleu, accents par univers (Comprendre / Pratiquer) sur le mécanisme `data-space`, statuts, focus ; typographie (P-4), échelle, espacements, rayons, élévations, durées ;
  - thèmes : Clair (défaut), Sombre, Auto ; décision sur Terminal et Contraste élevé (P-1) ; `theme.js` et `theme-color` alignés ;
  - **une seule bibliothèque de composants** (V3-06) : bouton, lien d'action, carte, puce, badge, champ, onglets, accordéon, verdict, états vide / chargement / erreur, fil d'Ariane, pagination « Précédent / Suivant » ;
  - icônes (jeu unique de traits) et style d'illustration ; suppression des illustrations mortes (P-2) ;
  - page `#kit` refaite en vitrine du système ; `DESIGN-SYSTEM.md` ;
  - outillage : moyen de capture et de mesure CWV (Q2), contrôle `qa/v3-l2-check.mjs` (valeurs hors jeton refusées, contrastes des deux thèmes), version lue dans `index.html` par les contrôles (V3-10).
- **Composants touchés** : `v2/tokens.css`, `v2/composants.css`, `v2/kit.js`, `v2/kit.css`, `theme.js`, `app.js` (`TH_COLOR`), `qa/f1-check.mjs`.
- **Dépendances** : lot 1 ; réponses P-1 à P-4.
- **Fini quand** : définition commune, appliquée à `#kit` et à 3 pages témoins non refondues (accueil, un article, un outil) pour vérifier que rien ne casse avec les nouvelles valeurs.
- **Réalisé le 24 déc. 2026** (état et reste : `PROGRESS.md`). Écart décidé (V3-12) : les fondations sont dans `v3/` et la vitrine sur `#kit-v3`, chargées par aucune page ; `v2/tokens.css`, `theme.js`, `app.js` et `qa/f1-check.mjs` basculent au lot 3 avec la coque. Contrôle du lot : `qa/v3-tokens-check.mjs` (V3-14).

## Lot 3 — Expérience globale

- **Périmètre** : la coque et tout ce qui est sur chaque page.
  - barre du haut (univers Comprendre / Pratiquer, Aide, recherche, FR / EN, thème), navigation mobile (tiroir, barre du bas), barre latérale ou filtre par thème (P-5), fil d'Ariane, « Contenu suivant » ;
  - pied de page V3 (remplace `.foot` v1), fond décoratif v1 (`.bg`, `.bg-grid`, `.bg-glow`) et barre de lecture retirés ou refaits, bloc d'avis (`retours.css`) ;
  - palette de recherche (`search.js`, `v2/palette.css`) ;
  - transitions de page (V3-03 : règles `::view-transition-*` sorties de `style.css`) ;
  - pages transverses v1 : `a-propos`, `contact`, `mentions-legales`, `confidentialite`, page introuvable et `404.html` ;
  - même coque sur les pages statiques (`tools/static/build.mjs`, `static.css`).
- **Routes** : toutes (coque) ; refonte complète de `a-propos`, `contact`, `mentions-legales`, `confidentialite`, 404.
- **Dépendances** : lot 2.
- **Fini quand** : définition commune sur ces 5 pages + la coque vue sur une page de chaque gabarit ; adresse de contact toujours au clic (`qa/email-check.mjs`) ; liste des clés de Confidentialité complète.
- **Réalisé sur la branche le 24 déc. 2026, en attente de revue visuelle** (état et reste : `PROGRESS.md`). Coque V3 sur toutes les routes, `#comprendre` et `#pratiquer` provisoires, `data-univers`, mouvement global, v1 et v2 en alias (V3-15 à V3-20). Non fait : refonte du contenu des 5 pages transverses et « Contenu suivant ». Contrôle du lot : `qa/v3-shell-check.mjs`.

## Lot 4 — Accueil et univers

- **Périmètre** :
  - `accueil` refait autour des deux univers (garder la proposition calculée « Par où commencer ? » et « Reprendre le parcours ») ;
  - page d'univers **Comprendre** (articles et dossiers, parcours, fiches, glossaire) et page d'univers **Pratiquer** (outils, jeux et défis, simulations et labos), à partir des fiches F3 (`v2/fiches.js`) ; rangement « simulations et labos » à décider (proposition dans `AUDIT-V3.md` § 2.4) ;
  - catalogues `articles`, `fiches`, `outils`, `jeux` refaits ; `jeux-pedagogiques`, `jeux-detente` gardés comme adresses (V3-08) ; nouvelles routes d'univers si retenues, avec alias ;
  - `aide` (5 situations) et `debuter` alignés.
- **Composants** : `app.js` (`home`), `v2/catalogue.js`, `v2/catalogue.css`, `v2/fiches.js` (éventuel champ « univers » ou « sous-famille »), `aide.js`, `parcours.js`, `v2/nav.js`.
- **Dépendances** : lots 2 et 3.
- **Fini quand** : définition commune ; l'accueil ne charge toujours aucun module à la demande ; poids de l'accueil ≤ 91,7 Ko gzip (code).
- **Réalisé sur la branche le 24 déc. 2026, en attente de revue visuelle** (état et reste : `PROGRESS.md`). Accueil V3, `#comprendre`, `#pratiquer` et `#pratiquer/simulations`, illustrations, suppression des isométriques (V3-21 à V3-23). Écart : les illustrations de l'accueil arrivent par un module chargé après l'affichage. Non fait : catalogues, Aide et Débuter. Contrôle du lot : `qa/v3-accueil-check.mjs`.

## Lot 5 — Contenus (Comprendre)

- **Périmètre** : gabarit d'article (F5 repris : en-tête, sommaire, encadrés, sources, quiz, liens), 16 articles, 6 fiches mémo et leur impression A4, glossaire (65 termes), parcours (8 étapes) ;
  - **corps d'articles sortis de `data.js` et `data-en.js`** (−27,2 Ko gzip sur chaque page hors article ; durées calculées au build, recherche servie autrement) ;
  - quiz et glossaire chargés après l'affichage de l'article (budget « démarrage + 45 Ko » dépassé de 22 Ko aujourd'hui) ;
  - réserves CISO restantes (sources KEV / EPSS à rouvrir, verrouillage du téléphone) ; cohérence des 8 gestes « Compte piraté » gardée.
- **Composants** : `article.js`, `v2/article.css`, `v2/lire.css`, `memo.js`, `v2/fiche.css`, `glossaire.js`, `glossaire-art.js`, `parcours.js`, `data.js`, `data-en.js`, `extras.js`, `quiz.js`, `search.js`, `tools/static/build.mjs`.
- **Dépendances** : lots 2 à 4.
- **Fini quand** : définition commune ; textes identiques aux données (`qa/f5-check.mjs`) ; quiz et sources intacts.

## Lot 6 — Outils (Pratiquer)

- **Périmètre** : gabarit d'outil V3 (repris de `CY.tpage`) et les **12 outils** ; zones intérieures encore v1 refaites sur la bibliothèque V3 : `outil-mdp`, `outil-labo`, `outil-entetes`, `outil-email`, `outil-radiographie`, `outil-risques`, `outil-diagnostic`, `outil-plan`, `outil-3d` (feuilles `outil-mdp.css`, `tool-*.css`, `diagnostic.css`, `outil-3d.css`, `anim-*.css`) ; visuel V3 pour `outil-vulns`, `outil-hygiene`, `outil-recuperation` ; aperçus `images/resultat/`.
- **Préalable** : tests unitaires des cœurs d'`tool-email.js`, `diagnostic.js`, `tool-plan.js` qui figent leurs résultats actuels (V3-07), ajoutés **avant** toute retouche.
- **Dépendances** : lots 2 et 3 (4 pour le catalogue).
- **Fini quand** : définition commune ; résultats identiques sur les jeux d'essai (`tests/*`, `qa/f6-check.mjs` 648 combinaisons, `qa/lot0-check.mjs`) ; 3D toujours au clic.

## Lot 7 — Jeux (Pratiquer)

- **Périmètre** : gabarit de jeu V3 (repris de `CY.gpage` / `CY.gend`) et les **18 jeux** ; zones intérieures v1 refaites (14 feuilles `game-*.css`, `games.js`) ; simulations (`jeu-attaque`, `jeu-triage`, `jeu-fraude`, `jeu-verifier`, `jeu-ia`, `jeu-config`) présentées comme telles ; mots mêlés lisibles sur mobile (EXP-15).
- **Dépendances** : lots 2 et 3 (4 pour le catalogue).
- **Fini quand** : définition commune ; mécaniques inchangées (`tests/triage`, `tests/pixels`, `qa/cas-check.mjs`, `qa/f7-check.mjs` : défi par lien, code de la fraude, mot du jour) ; actions de jeu ≥ 48 px.

## Lot 8 — Finition

- **Périmètre** :
  - retrait de la couche v1 : `tokens.css`, alias de `style.css`, `ui.css`, partie écran de `pro.css` (garder l'impression des fiches) une fois les 27 feuilles migrées ;
  - service worker : précache ≤ accueil, modules mis en cache à la première ouverture, `saveData` respecté (TECH-04) ; noms de fichiers à empreinte si retenu (TECH-21) ;
  - CSP : retrait de `'unsafe-inline'` en `style-src` si les 24 `style=` sont remplacés (TECH-16) ;
  - audit WCAG 2.2 AA complet et CWV mesurés sur toutes les routes ; pages statiques, `sitemap.xml`, flux ; documentation (`ARCHITECTURE.md`, `DESIGN-SYSTEM.md`) ;
  - préparation de la bascule (aperçu puis mise en ligne) **seulement sur validation écrite**.
- **Dépendances** : lots 2 à 7.
- **Fini quand** : définition commune sur les 67 routes ; plus aucune référence aux alias v1 ; `bash qa/all.sh` vert ; retour arrière en une commande documenté.

## Ordre et parallélisme

1 → 2 → 3 → 4, puis 5, 6 et 7 peuvent avancer en parallèle (gabarits indépendants), puis 8. Les tests des cœurs d'email, diagnostic et plan (préalable du lot 6) peuvent être écrits dès le lot 2, car ils ne touchent pas au visuel.

## Phase 3 — navigation et catégories de jeux (25 déc. 2026, branche `phase3/navigation-jeux`, base `c05b90c`)

D'après le schéma validé (parties 1 et 2) et le retour du propriétaire : décisions P3-01 à P3-10.

- **Fait** : barre latérale sur ordinateur (repliable, rail sur tablette, absente de l'accueil) ; barre du bas Accueil, Comprendre, Pratiquer, Jeux, Aide, recherche dans l'en-tête sur mobile ; `#jeux` à deux grandes entrées illustrées, `#jeux-divertissement` (11) et `#jeux-reflexion` (7) avec une vignette dessinée par jeu et des filtres par famille ; transitions propres à chaque thème ; alias des anciennes adresses ; Pratiquer, panneau, tiroir, pied et accueil vers les deux entrées ; contrôle `qa/p3-nav-check.mjs`.
- **Reste (définition de « fini »)** : captures réelles 360 → 1 440 px, clair et sombre ; Core Web Vitals mesurés (CLS de l'arrivée de la barre, attendu nul grâce à la place réservée) ; parcours clavier et lecteur d'écran réels ; retour du propriétaire (« Trouvez-vous n'importe quel jeu ou outil en deux clics ? », puis « Avez-vous envie de cliquer, et savez-vous où vous allez ? »).
- **Suite du schéma** : ~~partie 3 (gabarit « à quoi ça sert » des outils)~~ faite, voir ci-dessous ; ~~partie 4 (nouveaux jeux 2D sur un socle canvas commun)~~ : trois premiers jeux faits, voir ci-dessous. Au lot de finition : barre latérale sous 3 Ko gzip (4,3 aujourd'hui), suppression de `v2/catalogue.css` et des contrôles qui ne lisent plus qu'elle.

## Phase 3, partie 3 du schéma — à quoi sert chaque outil (25 déc. 2026, branche `phase3/outils-usages`, base `d248be2`, `?v=202612250500`)

D'après le schéma validé (partie 3) et le retour du propriétaire (« on peut traverser l'outil sans savoir où on utilise ça ») : décisions P3-11 à P3-13.

- **Fait** : sur les 10 outils et les 2 labos, bloc « À quoi ça sert » (scène SVG, cas fictif, Qui s'en sert / Quand / Ce que vous obtenez), bouton « Essayer avec l'exemple » (remplit l'outil par ses propres contrôles, descend jusqu'au résultat, protège les réponses déjà saisies), résultat expliqué (« Ce que ça veut dire pour vous », « Et ensuite ? » avec gestes et lecture liée) ; catalogue `#outils` : « Pour » sur chaque carte et tri par situation (4 situations). Aucun fichier d'outil modifié (calculs identiques octet pour octet à d248be2). Relecture CISO écrite. `qa/p3-outils-check.mjs`.
- **Reste (définition de « fini »)** : captures réelles 360 → 1 440 px en clair et en sombre (scènes, bloc d'en-tête, résultat expliqué dans le panneau collé) ; parcours clavier et lecteur d'écran réels (focus déplacé sur « Votre résultat ») ; test des testeurs (« Comprenez-vous, en dix secondes, à qui sert chaque outil ? ») ; retour du propriétaire, puis mise en ligne par le Maître.
- **Au lot de finition** : réduire `v3/outil.js` (exemples et explication ≈ 2,2 Ko gzip ajoutés) si le budget se resserre ; envisager le même gabarit pour les jeux de réflexion.

## Phase 3, partie 4 du schéma — nouveaux jeux (25 déc. 2026, branche `phase3/nouveaux-jeux`, base `2ee3674`, `?v=202612250800`)

D'après le schéma validé (partie 4) et le retour du propriétaire (« des jeux plus sophistiqués, inspirés des classiques ») : décisions P3-14 à P3-16.

- **Fait** : socle commun des jeux 2D (`game-2d.js`) ; **Lumi et la tour des relais** (plateforme, 3 niveaux) et **Faisceau** (serpent libre) dans Divertissement (13 jeux), **Cellule de crise** (rançongiciel, 7 heures) dans Jeux de réflexion (8 jeux) ; vignettes, index, Pratiquer, recherche, pages statiques, Confidentialité ; relecture CISO écrite ; aucun jeu existant modifié ; contrôle `qa/p3-jeux-check.mjs`.
- **Reste (définition de « fini »)** : jouer sur de vrais écrans (360 → 1 440 px, clair et sombre, tactile multitouche, 60 images/s sur un téléphone d'entrée de gamme) ; réglage fin des sauts et de la difficulté après essais ; testeurs (Camille sur mobile, Karim sur ordinateur) ; retour du propriétaire sur les prototypes, puis mise en ligne par le Maître.
- **Suite du schéma** : « Filtre à briques » (casse-briques), « Prisme » (puzzle de lumière), « Chronologie d'une intrusion » (enquête sur tableau), sur le même socle, si les trois premiers convainquent ; éventuellement un mode deux joueurs pour Faisceau.

## Phase 4 — le « monde animé » (26 déc. 2026, branche `phase4/monde-anime`, base `141a0b3f`, `?v=202612262100`)

D'après le retour du propriétaire (images fixes mal vues ; l'animation 3D du « monde attaqué » était meilleure, à décliner pour chaque partie) : décisions P4-01 à P4-08.

- **Fait** : moteur partagé `v3/monde.js` (globe 3D projeté sur canvas 2D, chargé à l'approche) ; accueil (globe, signaux, menaces isolées par l'anneau de défense, légende, compteur, Pause) ; Cyber Atlas en 4 séquences interpolées (une scène par chapitre sur mobile) ; en-têtes animés de Comprendre, Pratiquer, Outils, Jeux (et tuiles), Divertissement, Jeux de réflexion ; illustrations fixes d'en-tête et carte au trait supprimées ; relecture CISO des textes (`equipe-amelioration/phase4/ciso.md`).
- **Reste (définition de « fini »)** : voir le globe dans de vrais navigateurs (clair, sombre, couleurs forcées ; 360 → 1 440 px ; écran haute densité ; téléphone d'entrée de gamme) ; mesurer les Core Web Vitals (CLS de la boîte réservée, INP pendant l'animation) ; retour du propriétaire, qui passera partie par partie.
- **Pistes** : silhouette des continents en points discrets ; mode « nuit » plus contrasté ; variantes pour les pages d'outils et de jeux si le propriétaire le souhaite.

## Phase 4 — outils animés, vignettes et couvertures (26 déc. 2026, branche `phase4/outils-anim`, base `d8a2b9fb`, `?v=202612262300`)

D'après le retour du propriétaire (images fixes mal vues, la version animée d'avant était plus sophistiquée ; outils plus avancés, affichage plus agréable) : décisions P4-09 à P4-14.

- **Fait** : 12 mini-animations « À quoi ça sert » qui racontent le cas fictif (`v3/scene.js`, boucle douce, Pause, arrêts hors écran, onglet caché, survol et focus) ; résultat animé quand il change sur tous les outils (sans toucher aux valeurs) ; étapes numérotées, grand verdict, bord de ton du résultat, résultat remonté sur petit écran après le bouton principal ; vignettes d'outils animées au survol et au focus ; couvertures des articles, des fiches, « À la une » et dessins d'en-tête des outils animés une fois à l'apparition ; pictogrammes du 25 déc. gardés ; relecture CISO (`equipe-amelioration/phase4/ciso-outils.md`) ; aucun calcul modifié (79 fichiers identiques) ; contrôle `qa/p4-outils-check.mjs`.
- **Reste (définition de « fini »)** : voir les 12 mini-animations dans de vrais navigateurs (rythme, lisibilité en clair, sombre et couleurs forcées, téléphone d'entrée de gamme) ; vérifier la pastille d'étape et le grand verdict de 360 à 1 440 px ; essayer la remontée du résultat sur un vrai téléphone ; retour du propriétaire partie par partie.
- **Pistes** : mini-animation rejouée avec les valeurs de l'utilisateur après le calcul (par exemple la jauge du mot de passe à sa vraie position) ; vignettes animées aussi pour les deux labos dans le catalogue.

## Phase 4 — jeux avancés (27 déc. 2026, branche `phase4/jeux-avances`, base `f2724e52`, `?v=202612270200`)

D'après le retour du propriétaire (jeux plus avancés, affichage plus agréable, l'animé plutôt que les images fixes) : décisions P4-15 à P4-26.

- **Fait** : écran-titre animé propre à chacun des 21 jeux, « Jouer » qui centre la zone, HUD unifié, écran de fin animé (score qui compte, record battu, bons réflexes relus par le CISO, Jeu suivant), vignettes vivantes des catégories ; Lumi : décor vivant et niveau bonus « Le brouilleur » ; Faisceau : ruban, vagues, rendu mobile ; mise en scène des parties ; Morpion 4 × 4, Casse-code à 5 chiffres, Mémoire chrono avec leurs records. Règles, cas et barèmes inchangés (contrôlé).
- **Reste (définition de « fini »)** : voir les 21 scènes, Lumi et Faisceau dans de vrais navigateurs (clair, sombre, couleurs forcées, téléphone d'entrée de gamme) ; régler la difficulté du brouilleur et de la machine au 4 × 4 après essais réels ; retour du propriétaire jeu par jeu.
- **Pistes** : un mode en plus pour le Serpent ; refontes de mécanique de GAME-AUDIT encore à l'état de proposition (Vérifier, Assistant IA, Fraude) ; sons facultatifs, coupés par défaut, si le propriétaire le souhaite.

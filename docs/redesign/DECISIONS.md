# DECISIONS — refonte V3 « Comprendre la cyber »

Journal des décisions de la refonte intégrale V3 (branche `redesign/experience-v3`). Les décisions antérieures restent dans [`DECISIONS.md`](../../DECISIONS.md) à la racine (D-01 à D-07, C-1 à C-8, R-F6, R-F7) et s'appliquent toujours, sauf mention contraire ici.

Format : identifiant, date, statut (**retenue** = décision technique de l'équipe, prise dans le cadre de la mission ; **à valider** = proposition qui touche au produit et attend le propriétaire du site), décision, raison, conséquences. Source des constats : [`AUDIT-V3.md`](AUDIT-V3.md).

Rappel de la consigne du propriétaire (24 déc. 2026) : **ne pas fusionner ni publier sans validation**. Aucune décision de ce fichier ne vaut accord de publication.

---

## V3-01 · Base de la V3 : `refonte-v2` @ `20d0955` (24 déc. 2026) — retenue
**Décision.** La V3 part de `refonte-v2` @ `20d0955` (lots F1 à F7), pas de `main` (`33f4a7e`) ni d'une page blanche. Le travail v2 est repris et transformé (consigne du 24 déc. 10 h 56 : « réutiliser le travail v2 »).
**Raisons.**
- Chaque page qui existe des deux côtés est plus légère qu'en `main` (accueil 91,7 Ko gzip contre 130,7 ; article 158,8 contre 187,2 ; `AUDIT-V3.md` § 6).
- Les gabarits F5 (article), F6 (`CY.tpage`) et F7 (`CY.gpage`) séparent la structure du visuel : la V3 change l'apparence sans toucher aux modules de calcul ni aux jeux.
- Les fiches descriptives F3 (`v2/fiches.js` : format, thème, niveau, durée pour 52 contenus) sont la donnée qui permet de construire les univers Comprendre et Pratiquer.
- `main` n'a rien que la branche n'ait pas : le Lot 0 « fiabilité » (`22bb453`) est sous la branche, et les 10 cas du 24 déc. (`33f4a7e`) y sont intégrés et contrôlés à l'identique (`qa/cas-check.mjs`, `qa/f7-check.mjs`).
- Les contenus et les outils relus par le CISO (F5, F6, F7) et environ 3 250 lignes de contrôles F1-F7 sont acquis.
**Rejeté.** Repartir de `main` : perdrait F1-F7 et rouvrirait des défauts déjà corrigés. Page blanche : perdrait les contrôles et ferait courir un risque aux calculs.
**Conséquence.** La dette héritée de la v2 (couche v1 encore chargée, deux bibliothèques de composants, contrôles qui figent l'ancien design) est traitée dans les lots 2, 3 et 8 (`ROADMAP.md`).

## V3-02 · Aucun framework ni étape de build obligatoire ajoutés (24 déc. 2026) — retenue
**Décision.** JavaScript et CSS natifs, routeur par hash d'`app.js`, chargement à la demande de `lazy.js`, API `CY`. Pas de React, Vue, Svelte, Astro, Tailwind ni bundler obligatoire.
**Raisons.** Le site tient sur GitHub Pages sans serveur, sous une CSP `'self'` ; il démarre à 91,7 Ko gzip tout compris (code) ; ses contrôles (jsdom) et son build statique supposent ce modèle ; un framework ajouterait du poids, une dépendance à maintenir et obligerait à réécrire des modules de calcul testés. Rien dans la mission V3 (deux univers, nouveau système visuel, WCAG 2.2 AA) ne demande un framework.
**Conséquence.** Les outils de développement restent limités à `jsdom` (déjà présent). Tout nouvel outil de développement (navigateur de mesure, par exemple) demande l'accord du propriétaire avant installation.

## V3-03 · Animations : API View Transitions, CSS et IntersectionObserver, sans bibliothèque (24 déc. 2026) — retenue
**Décision.** Aucune bibliothèque d'animation externe (GSAP, Motion, Lottie, etc.). On utilise :
- l'**API View Transitions** entre deux pages (déjà en place : `document.startViewTransition` dans `app.js`) ; **repli** : sans l'API, la page change directement ;
- des **transitions et animations CSS** courtes, sur des jetons de durée (`--t-court`, `--t-moyen`) ;
- **IntersectionObserver** seulement pour démarrer ou arrêter un travail hors écran (animation de jeu, illustration), **jamais pour faire apparaître du contenu** au défilement ; repli : sans l'API, tout est actif et visible.
Sous `prefers-reduced-motion: reduce`, aucune animation (jetons de durée à 0, transitions de page coupées, comme aujourd'hui).
**Raisons.** Ces API couvrent les besoins (changement de page, ouverture d'un panneau, retour d'un résultat) sans octet de plus ; une bibliothèque coûterait 20 à 70 Ko et une dépendance. L'autocritique du 23 déc. a montré que le contenu qui apparaît au défilement fait croire à une page cassée (défaut n° 2) ; le benchmark (`BENCHMARK.md`, piège n° 2) va dans le même sens.
**Conséquence.** Les règles `::view-transition-*` quittent `style.css` (couche v1) pour la couche V3 au lot 3.

## V3-04 · CSP sans aucune source externe (24 déc. 2026) — retenue
**Décision.** La politique actuelle est gardée (`default-src 'self'`, aucune origine tierce, `connect-src 'self'`, `'none'` sur `404.html` et les pages statiques). Polices, images, scripts restent hébergés sur le site. Objectif au lot 8 : retirer `'unsafe-inline'` de `style-src` (24 lignes de JS posent un `style=`, TECH-16).
**Raisons.** D-01 (ni traceur ni compte), « secure and privacy by design » (15 déc.) ; aucune requête hors du site est contrôlée (`qa/reseau-check.mjs`, `qa/r1-check.mjs`).

## V3-05 · Une seule couche de jetons : les valeurs V3 remplacent celles de la v2 (24 déc. 2026) — retenue
**Décision.** Le lot 2 réécrit les **valeurs** de `v2/tokens.css` (couleurs, polices, rayons si besoin) en gardant les **rôles** (`--bg`, `--surface`, `--text`, `--accent`, `--ok`…) et le mécanisme d'accent par espace (`data-space`). Pas de quatrième jeu de jetons. La couche v1 (`tokens.css`, alias de `style.css`) n'est retirée qu'après migration des 27 feuilles qui l'emploient (lot 8).
**Raisons.** Trois couches coexistent déjà, avec des noms qui se recouvrent (`AUDIT-V3.md` § 5) ; en ajouter une rendrait les zones intérieures encore moins prévisibles. Garder les rôles évite de toucher aux gabarits F5-F7.
**Conséquence.** `qa/f1-check.mjs` (valeurs et contrastes) est réécrit au lot 2 pour la palette V3. Contrainte mesurée : le bleu `#536BC5` donne 4,54:1 sur l'ivoire `#F7F6F2` mais 3,44:1 sur l'encre `#171D29` ; le thème sombre demande une variante plus claire pour le texte.

## V3-06 · Une seule bibliothèque de composants (24 déc. 2026) — retenue
**Décision.** Le lot 2 fusionne le kit F1 (`v2/composants.css`, chargé seulement sur `#kit`) et les classes de pages (`.c-cta`, `.c-cat-*`, `.c-t6-*`, `.c-g7-*`…) en une bibliothèque unique, chargée par les pages qui s'en servent, documentée dans `DESIGN-SYSTEM.md` et montrée sur `#kit`.
**Raison.** Deux bibliothèques v2 parallèles existent (`AUDIT-V3.md` § 5) ; la V3 ne doit pas en créer une troisième.

## V3-07 · Structure et calculs intouchables, visuel remplaçable (24 déc. 2026) — retenue
**Décision.** Aucun lot V3 ne modifie un cœur de calcul (`calc-prio.js`, `cvss4.js`, `calc-mdp.js`, `sectest.js`, `tool-email.js`, `tool-radiographie.js`, `outil-risques.js`, `diagnostic.js`, `tool-plan.js`, `outil-hygiene.js`, `outil-recuperation.js`, `lab.js` / `lab-worker.js`) ni une mécanique de jeu, sauf correction validée par le CISO. Les trois outils sans test unitaire du cœur (email, diagnostic, plan) reçoivent un test qui fige leurs résultats **avant** que leur intérieur soit refait (lot 6).
**Raison.** Un résultat faux détruit la confiance (autocritique, défaut n° 3) ; la V3 est une refonte de l'expérience, pas des règles.

## V3-08 · Les adresses actuelles restent valides (24 déc. 2026) — retenue
**Décision.** Les 67 routes, les sous-adresses (`#article-…/section`, `#aide/aide-…`, `#jeu-phishing/defi-…`) et les 59 × 2 pages statiques restent valides. Les pages d'univers Comprendre et Pratiquer s'ajoutent ; une ancienne adresse remplacée renvoie vers la nouvelle (route alias), jamais vers « Page introuvable ».
**Raison.** Liens partagés (dont les défis par lien), sitemap et flux Atom, référencement.

## V3-09 · Mesures : poids par la méthode F6-F7, Core Web Vitals seulement mesurés (24 déc. 2026) — retenue
**Décision.** Le poids de chaque page est mesuré à chaque lot par la méthode de `qa/f6-check.mjs` / `qa/f7-check.mjs` (gzip niveau 9, modules de la route), polices et images comptées à part ; une page ne s'alourdit pas sans raison écrite. Les Core Web Vitals (LCP, CLS, INP) ne sont donnés **que mesurés** dans un navigateur réel, avec l'outil, l'appareil simulé et la date ; sinon on écrit « non mesuré ». Aucune estimation présentée comme une mesure.
**Raison.** Les positions du premier écran des lots F4-F7 étaient des estimations ; la mission demande des CWV mesurés sans chiffre inventé.
**Conséquence.** Un moyen de mesure doit être choisi au lot 2 (voir question Q2 de `PROGRESS.md`).

## V3-10 · Contrôles : séparer le fond et la forme (24 déc. 2026) — retenue
**Décision.** Les contrôles de **fond** (calculs, mécaniques, contenus et leur cohérence, i18n, CSP, réseau, stockage, pas d'offre, adresse de contact, service worker, pages statiques) sont gardés tels quels. Les contrôles de **forme** qui figent l'ancien design (`r1`, `r3`, `r5`, `r6`, `r7`, parties de `f1` à `f7`) sont remplacés lot par lot par des contrôles V3, en le notant dans chaque fichier. La version `?v=` n'est plus écrite en dur dans les contrôles (`f3` à `f7` figent `202612241900`) : elle est lue dans `index.html`.
**Raison.** Éviter de supprimer un contrôle de fond en même temps qu'un contrôle de forme, et d'avoir à modifier cinq fichiers à chaque publication.

## V3-11 · Publication et aperçu (24 déc. 2026) — retenue
**Décision.** Rien n'est poussé sur `main`, ni dans `apercu/`, sans réponse écrite du propriétaire. Les aperçus passent par une page privée.
**Raison.** Consigne du 24 déc. 2026 (« Ne pas fusionner ou publier sans validation »).

---

## V3-12 · Fondations V3 dans un dossier à part, branchées au lot 3 (24 déc. 2026) — retenue (précise V3-05)
**Décision.** Le lot 2 crée `v3/tokens.css`, `v3/base.css`, `v3/components.css`, `v3/motion.js` et la vitrine `#kit-v3` (`v3/kit.js`, `v3/kit.css`), **chargés par aucune page existante** (consigne du Maître pour ce lot : ne pas toucher aux pages). Tout est sous `.v3`, composants préfixés `cc-`. `v2/tokens.css`, `theme.js`, `app.js` (`TH_COLOR`) et `qa/f1-check.mjs` ne changent pas dans ce lot : ils basculent au lot 3, quand la coque passe en V3 ; à ce moment `v2/tokens.css` devient une couche d'alias vers les jetons V3 puis disparaît avec la couche v1 (lot 8). L'objectif de V3-05 (une seule couche de jetons à la fin) est gardé ; seul le chemin change.
**Raisons.** Une page de référence complète et contrôlée avant de toucher la moindre page ; aucun risque de régression sur les 67 routes ; la vitrine montre les composants dans leur vrai code.
**Conséquences.** Deux balises `text/x-lazy` dans `index.html` (route `kit-v3` seulement), placées après toutes les autres : le précache du service worker (80 premiers fichiers) n'est pas modifié. Pour que leur ajout n'alourdisse aucune page (contrôle de poids de `qa/f7-check.mjs`), le commentaire HTML sur les balises `x-lazy`, déjà documenté dans `lazy.js` et `ARCHITECTURE.md`, est retiré : `index.html` passe de 4 792 à 4 788 octets gzip. Pages statiques régénérées dans une copie : aucune différence.

## V3-13 · Révélation au défilement : permise, bornée (24 déc. 2026) — retenue (précise V3-03)
**Décision.** La mission V3 demande des révélations au défilement par IntersectionObserver ; V3-03 l'interdisait pour faire apparaître du contenu. Règle commune : `v3/motion.js` ne met en attente **que** les blocs `data-reveal` **situés sous l'écran au chargement**, jamais le texte de lecture ni un résultat ; sans script, sans l'API ou sous mouvement réduit, tout est visible ; un bloc qui reçoit le focus ou une impression le révèle aussitôt.
**Raison.** Garder l'effet demandé sans retomber dans le défaut n° 2 de l'autocritique (page qui semble cassée) ni dans le piège n° 2 du benchmark (contenu caché).

## V3-14 · Contrôle du lot 2 : `qa/v3-tokens-check.mjs` (24 déc. 2026) — retenue
**Décision.** Nouveau contrôle ajouté à `qa/all.sh` : 52 paires de contraste déclarées dans `tokens.css` (lignes `@contraste`), calculées en clair, sombre et auto-sombre dans les deux univers (312 calculs) ; jetons de mouvement et mouvement réduit ; aucune URL externe dans `v3/` ; isolation sous `.v3` ; aucune couleur hors jetons ; `#kit-v3` rendu dans jsdom (FR, EN) sans erreur ni requête externe ; l'accueil ne charge rien de `v3/`.

## V3-15 · Lot 3 : le socle V3 devient la couche commune, v1 et v2 réduites à des alias (24 déc. 2026) — retenue (applique V3-05 et V3-12)
**Décision.** `v3/tokens.css`, `base.css`, `components.css`, la nouvelle `v3/coque.css` et `v3/motion.js` sont chargés par `index.html`, `404.html` et les pages statiques. Les jetons V3 sont déclarés sur `:root, .v3` ; `base.css` et `components.css` restent bornés à `.v3` (aucun reset imposé aux pages pas encore refondues). `tokens.css` (v1) et `v2/tokens.css` ne contiennent plus aucune couleur : chaque ancienne variable est un alias d'un jeton V3 (`--primary` → `--u-accent`, `--accent` v2 → `--u-accent-texte`, etc.) ; les noms communs (`--bg`, `--line`, `--surface`, `--focus`, `--r-pill`…) ne sont plus redéclarés. Dégradés violets, sarcelle, halo, fond décoratif (`.bg*`), barre de lecture, règles Terminal et `:root[data-theme=light]` retirés.
**Raison.** Les pages des lots 4 à 8 restent lisibles et cohérentes avec la coque sans être réécrites ; une seule source de couleurs.
**Conséquences.** Fichiers supprimés : `v2/nav.js` (barre latérale), `v2/kit.js`, `v2/kit.css`, `v2/composants.css` (kit F1), `retours.css` (avis refait en `.v3.vf`). `pro.css` n'est plus chargé au démarrage : `pro.js` et `memo.js` le demandent. Styles des pages Aide et Débuter sortis de `v2/coque.css` dans `v2/entrees.css` (chargé par `aide.js` et `parcours.js`). La couche v1 disparaît au lot 8.

## V3-16 · Commentaires retirés des fichiers chargés au démarrage (24 déc. 2026) — retenue
**Décision.** Pour tenir la règle « aucune page plus lourde qu'à a1713d8 » alors que le socle V3 ajoute 15,5 Ko gzip au démarrage (jetons 2,7, base 2,6, composants 6,2, coque 2,6, mouvement 1,5), en plus du retrait de la couche v1 inutile (`pro.css`, `retours.css`, fond décoratif, kit F1), les commentaires sont retirés de `app.js`, `v3/*.css`, `v3/motion.js`, `tokens.css`, `style.css`, `ui.css`, `pro.css`, `lazy.js`, `typo.js`, `pwa.js`, `pro.js`, `ui-text.js` et `v2/palette.css`. Un en-tête court reste dans chaque fichier ; les explications sont dans `DESIGN-SYSTEM.md`, `ARCHITECTURE.md` et les contrôles. Les lignes `@contraste` de `v3/tokens.css` sont gardées (lues par `qa/v3-tokens-check.mjs`).
**Raison.** Aucune étape de build (V3-02) : le commentaire est servi tel quel ; c'est le poste le moins utile au visiteur.

## V3-17 · Coque en zones `display: contents` (24 déc. 2026) — retenue
**Décision.** L'en-tête, le pied, le tiroir et la barre du bas sont dans des enveloppes `<div class="v3 cc-coque">` en `display: contents` : elles portent la portée `.v3` des composants sans créer de boîte, la barre du haut reste collée au défilement de la page. Panneaux, menu d'affichage, tiroir et voile s'ouvrent et se ferment par `data-etat="ouvert|ferme"` (transitions de `visibility`, `opacity`, `transform` sur les jetons de durée, à 0 sous mouvement réduit).

## V3-18 · Univers par route : `data-univers` remplace `data-space` (24 déc. 2026) — retenue (applique P-5)
**Décision.** `<html data-univers>` vaut `comprendre` (`#comprendre`, `#articles`, `#fiches`, `#glossaire`, `#debuter`, `article-*`, `fiche-*`), `pratiquer` (`#pratiquer`, `#outils`, `#jeux`, `#jeux-pedagogiques`, `#jeux-detente`, `outil-*`, `jeu-*`) ou `transverse` (accueil, Aide, pages du site, page introuvable). `theme.js` le pose avant l'affichage, le routeur (`univOf` d'`app.js`) après chaque rendu ; les pages statiques et `404.html` le fixent (`data-statique`). Les zones v2 portent `data-univers` au lieu de `data-space`. Nouvelles routes provisoires `#comprendre` et `#pratiquer` (`v3/univers.js`, à la demande) ; l'entrée « Simulations et labos » du panneau Pratiquer mène à `#pratiquer/simulations` (labo, 3D et jeux de mise en situation), en attendant le lot 4. `#kit` mène à `#kit-v3` (alias du routeur, V3-08). Toutes les anciennes adresses restent valides.

## V3-19 · Mouvement global (24 déc. 2026) — retenue (applique V3-03, DA-11)
**Décision.** Le routeur passe chaque rendu à `CYMotion.transition` : View Transitions si le navigateur les connaît (`data-vt="v3-page"`, et `v3-univers` seulement entre Comprendre et Pratiquer), sinon fondu court ; aucune transition sous `prefers-reduced-motion`. Le changement d'affichage passe par le type `theme` (View Transition sans fondu de repli : bascule nette, sans flash, `theme.js` ayant déjà posé le thème avant le premier affichage). Les anciennes animations d'`app.js` (`stagger`, `reveal`, barre de lecture, halo) sont retirées au profit de `CYMotion.reveal` (V3-13).

## V3-20 · Contrôle du lot 3 et anciens contrôles (24 déc. 2026) — retenue (applique V3-10)
**Décision.** `qa/v3-shell-check.mjs` est ajouté à `qa/all.sh` (12 sections : socle chargé, univers des 69 routes en FR et EN, barre du haut, panneau au clavier, tiroir et barre du bas, affichage et migration Terminal, pied, mouvement et mouvement réduit, CSS de la coque dont 360 px et 44 px, poids comparé à a1713d8, pages statiques, stockage). `qa/v3-env.mjs` résout les jetons vus par une zone v2 (V3 + alias) pour les contrôles de contraste. Les contrôles qui figeaient l'ancien design sont adaptés, chacun avec une note « lot 3 » : `run`, `pc`, `articles`, `jeux1`, `jeux3`, `pwa`, `r1`, `r3` à `r7`, `f2` à `f7`, `apercu`, `v3-tokens` ; `qa/f1-check.mjs` est réécrit (le kit F1 n'existe plus). `f1` compare désormais les lignes ajoutées à a1713d8 : depuis 22bb453 la comparaison dépassait la mémoire tampon et n'était plus faite.

---

## V3-21 · Accueil V3 : squelette au démarrage, illustrations après l'affichage (24 déc. 2026) — retenue (écart à la ROADMAP lot 4)
**Décision.** Le texte de l'accueil (en-tête, deux univers, 4 étapes, diagnostic, sélection) est rendu par `app.js` avec `v3/accueil.css` au démarrage ; l'illustration principale et les aperçus d'outils et de jeux viennent de `v3/visuels.js`, chargé **après** l'affichage (`data-after="accueil"`, précédent F2) et dans des emplacements de taille réservée (`aspect-ratio`) : rien ne bouge ni n'attend. Un seul bouton principal au premier écran ; le diagnostic garde sa table et n'envoie ni n'écrit rien. Durées et niveaux des aperçus copiés des fiches F3, identité contrôlée par `qa/v3-accueil-check.mjs`.
**Raison.** Tenir « accueil sous son poids de fca0d48 » avec une illustration ; un SVG dans le code de démarrage serait payé sur toutes les pages.

## V3-22 · Chaque feuille chargée là où elle sert (24 déc. 2026) — retenue (précise V3-16)
**Décision.** `v2/tokens.css` et `v2/coque.css` quittent le démarrage : ils sont en tête du `data-css` des modules v2 (articles, outils, jeux, catalogues, glossaire, parcours, mémo, aide, recherche, labo). Les composants rares de `v3/components.css` (champ, choix, modale, onglets, verdict, sommaire, tableau…) passent dans `v3/components-plus.css`, chargé par la vitrine. Les lignes `@contraste` sortent de `v3/tokens.css` vers `qa/v3-contrastes.txt`. `lazy.js` ajoute les feuilles dans l'ordre de leur premier chargement, d'où l'ordre `v2/tokens.css v2/coque.css` avant la feuille du module.
**Raison.** Chaque page paie ce qu'elle affiche ; toutes les routes sont au plus à leur poids de fca0d48.

## V3-23 · Pages d'univers et « Simulations et labos » (24 déc. 2026) — retenue (applique AUDIT-V3 § 2.4)
**Décision.** `#comprendre` et `#pratiquer` sont des pages à part entière : socle commun `v3/univers.js` (filtres, recherche, bandeau, listes) et une page par univers (`v3/comprendre.js`, `v3/pratiquer.js`), chacune présentant ses rubriques selon leur nature (sommaire, bande de parcours, feuillets, mots ; phares, grille, bande de simulations, cartes de jeux). « Simulations et labos » est une section de `#pratiquer` (`#pratiquer/simulations`) qui ne liste que des contenus existants. Les aperçus des outils sont redessinés en ligne : `#pratiquer` ne charge ni `v2/fiches-fr.js` ni les images F3. Les 41 isométriques et `images/accueil.svg` sont supprimés (P-2) ; les illustrations V3 sont en SVG en ligne, au trait, colorées par les jetons.

## V3-24 · Un fichier par article, chargé par sa seule page (24 déc. 2026) — retenue (applique AUDIT-V3 D3, D11)
**Décision.** Le corps, « L'essentiel » et les sources de chaque article vivent dans `articles/<fr|en>/<slug>.js` (`globalThis.CORPS`, `globalThis.EXTRAS`), balise `text/x-lazy` avec `data-corps` (route de l'article, et `aide` pour les 4 articles qu'elle cite). `data.js` et `data-en.js` gardent les métadonnées, un champ `min` (mots ÷ 220) et un accesseur `corps` qui lit `CORPS`. `extras.js` est supprimé. En anglais, les ancres françaises des intertitres sont précalculées dans `CORPS.ids` pour garder les mêmes liens. La recherche indexe les corps déjà chargés et se reconstruit quand il en arrive. Un article jamais ouvert, hors ligne, affiche un message clair.
**Raison.** Environ −26 Ko gzip par page en FR et −50 Ko en EN (−15 et −39 Ko sur l'Aide, qui charge 4 corps) ; −30 Ko FR et −54 Ko EN sur un article. Contrepartie acceptée : hors ligne, seuls les articles déjà lus restent lisibles (le précache était déjà borné à 80 fichiers et laissait `article.js` de côté).

## V3-25 · Trois variantes de mise en page selon le niveau F3 (24 déc. 2026) — retenue
**Décision.** Un article de niveau F3 « débutant » prend la variante **introduction** (premier paragraphe mis en avant, texte aéré) ; « intermédiaire » ou « avancé » prend la variante **dossier** (texte dense, sommaire numéroté, arbre « Dans ce thème » quand le thème a plusieurs articles). La fiche mémo est la troisième variante (`data-variante="fiche"`, une page A4). Aucun nouveau champ de données. Les objectifs de lecture sont les questions du quiz qui se lisent seules (filtre sur « Lequel / Laquelle de ces… »), pour ne rien inventer.
**Raison.** Varier la composition sans toucher au texte ni ajouter de métadonnée à maintenir.

## V3-26 · Bibliothèque-magazine et couvertures au trait (24 déc. 2026) — retenue (applique BENCHMARK, décisions MDN et fiche d'identité)
**Décision.** `#articles` et `#fiches` sont rendus par `v3/bibliotheque.js` (la route `articles` de `v2/catalogue.js` est retirée, elle écrasait la bibliothèque) ; `v2/catalogue.js` ne sert plus qu'aux outils et aux jeux. Une à la une = l'article le plus récent ; sélection = 3 articles de thèmes distincts. Les 16 couvertures sont dans `v3/couvertures.js`, chargé sur `#articles` et après l'affichage d'un article (`data-after="article-*"`, joker ajouté à `lazy.js`), dans un emplacement de taille réservée. La catégorie éditoriale `cat` n'est plus affichée : type et thème F3 la remplacent.

## V3-27 · Feuille commune de lecture `v3/lire.css` (24 déc. 2026) — retenue (précise V3-22)
**Décision.** Article, fiche, bibliothèque, glossaire et parcours partagent `v3/lire.css` (≈ 7,4 Ko gzip), qui remplace pour ces pages `v2/tokens.css`, `v2/coque.css`, `v2/lire.css`, `v2/article.css`, `v2/fiche.css`, `v2/entrees.css` et la partie fiche de `pro.css` (retirée). Impression : `@page mm-a4` et `@media print` dans cette feuille. Glossaire : « En pratique » (outils et jeux) et « Voir aussi » (termes qui partagent un lien) s'ajoutent aux cartes ; la page statique garde l'index A–Z.

## V3-28 · Gabarit commun des outils `v3/outil.js` (24 déc. 2026) — retenue (applique DA-15, V3-07)
**Décision.** Les 12 outils passent de `v2/outil.js` (supprimé) au gabarit V3 `v3/outil.js` + `v3/outil.css`, chargés sur les seules routes `outil-*` :
- ordre fixe : en-tête (fil d'Ariane, méta F3, h1, chapô, intro « À quoi ça sert · Ce que vous obtenez · Vos données — rien n'est envoyé », dans un `details` déplié dès 768 px et replié en une ligne en dessous, pour garder la saisie près du haut sur téléphone) ; Essayer (mode simple, bouton « Partir d'un exemple fictif » quand l'outil a des exemples, options avancées dans des `details.cc-outil__avance` ouverts d'eux-mêmes s'ils portent une valeur ou une erreur) ; Résultat (verdict d'abord dans une région `role=status` atomique, visualisation non annoncée, copie, détails techniques repliables) ; Comprendre ; Que faire maintenant (1 à 3 actions) ; Contenus liés ; mention locale ;
- états vide, erreur (message lié au champ par `aria-describedby`, `aria-invalid`), calcul (`aria-busy` sur le résultat) et succès (`data-st` sur le conteneur) ;
- un mode d'affichage par outil (`data-vue`) : matrice (risques), échelle P4→P0 (vulnérabilités), jauge 0-100 bits (mot de passe), échelle F→A+ (en-têtes) et F→A (email), radar (diagnostic, hygiène), chronologie (labo, radiographie), document (plan), maquette (3D), liste (récupération) ;
- ordinateur (≥ 1 024 px) : saisie 7/12 à gauche, résultat 5/12 collé à droite s'il tient en hauteur ; en dessous : barre d'action collée (en-têtes, email, radiographie, plan, labo) et lien « Voir le résultat » ; à 360 px, la première question du Diagnostic et le premier compte de la Récupération passent sous le premier écran estimé (noté dans `qa/f6-check.mjs`, à revoir sur téléphone) ;
- visualisations dessinées, copie et animations dans `v3/outil-plus.js` (≈ 2,5 Ko gzip), chargé par `CYLazy.need` à la première interaction ou 1,5 s après l'affichage, jamais compté à l'ouverture ; animations en transform et opacity, coupées sous `prefers-reduced-motion`.
**Raisons.** Un modèle d'application web reconnaissable d'un outil à l'autre sans répéter un rendu identique ; respect strict du budget de poids (aucune page plus lourde qu'à 42898e4) ; V3-07 gèle les calculs.
**Conséquences.** Aucune fonction de calcul ni texte relu par le CISO n'a changé : 41 scénarios fixes par langue donnent un résultat identique à 42898e4 et les fonctions de calcul sont comparées au texte près (`qa/v3-outils-check.mjs` § 5 et 6) ; tests unitaires ajoutés avant la refonte pour les cœurs email, diagnostic et plan (870702f). Pour tenir le budget : textes des gros outils (vulnérabilités, en-têtes, email, radiographie, risques) déplacés tels quels dans des fichiers par langue (`*-fr.js`, `*-en.js`), feuilles `v2/vulns.css` et `v2/outils-perso.css` sur les jetons V3 (sans `v2/tokens.css`), règles des risques sorties de `style.css` vers `outil-risques.css`, commentaires d'une ligne retirés des fichiers d'outil. Correctif au passage : le titre de l'outil mot de passe sur l'accueil affichait « Pour pratiquer » (clés `pT/pL` en double, renommées `prT/prL`).

## V3-29 · Catalogue `#outils` (24 déc. 2026) — retenue (applique AUDIT-V3 § 2.4, V3-23)
**Décision.** `#outils` quitte `v2/catalogue.js` pour `v3/outils.js` sur le socle des univers : outil phare (Prioriser une vulnérabilité, avec sa fiche niveau, durée, sortie, format), 9 cartes avec un aperçu SVG au trait du résultat (pas de fausse capture), « Vous obtenez », niveau et durée F3, recherche et filtres par thème et niveau (compteur annoncé, message si rien ne correspond), puis les 2 labos (mots de passe, 3D) en lignes avec le lien vers `#pratiquer/simulations`, qui reste le lieu des labos.
**Raisons.** Faire de la page un lieu de découverte : on voit ce qu'on obtient avant d'ouvrir l'outil.
**Conséquence.** Le thème choisi reste partagé avec la bibliothèque et les jeux (clé existante `cyber-nav`). Page plus légère qu'avant (−1,9 Ko gzip FR et EN) ; page statique `fr/outils/` et `en/outils/` régénérée avec le même contenu.


## P2-1 · Cyber Atlas : carte au trait en SVG en ligne, caméra sur le SVG entier (24 déc. 2026) — retenue (applique CYBER-ATLAS-AUDIT § 3)
**Décision.** L'image `images/v3/cyber-atlas.svg` (globe, 6 dégradés, 2 flous, palette hors jetons) est supprimée. `v3/cyber-atlas.js` dessine une carte originale au trait (viewBox 1200 × 800) en SVG en ligne : quatre territoires (Identités et accès : porte, badge, téléphone, clé ; Données et échanges : deux feuillets reliés par un fil qui traverse un coffre, base de sauvegarde ; Menaces et vulnérabilités : mur et brèche, message à double fond, triangle d'alerte en couleur **et** forme ; Défense et résilience : boucle à quatre repères, copie hors ligne débranchée), cinq liaisons (entrée, 1 → 2, 2 → 3, 3 → 4, retour pointillé 4 → 1). Couleurs par classes `at-*` sur les jetons (clair et sombre automatiques), ni dégradé, ni filtre, ni texte dans l'image, ni cadenas, capuche, néon ou matrice. Le visuel est décoratif (`aria-hidden`) : les quatre chapitres HTML portent le sens.
**Ordinateur (≥ 900 px).** Scène collante ; la « caméra » est un `transform` (translate en % + `scale(1.4)`, origine en haut à gauche) du SVG entier, en CSS, 560 ms `--ease-sortie` ; un territoire par étape, en panoramique autour de la carte (haut gauche, haut droite, bas droite, bas gauche) ; territoires à venir à .3, vus à .72, actif à 1 avec sol `--u-surface` et contour d'accent ; liaisons révélées par `stroke-dashoffset` (320 ms, décalées de `--d-micro`). L'étape vient d'**un IntersectionObserver** sur les quatre chapitres (bande médiane `-45% 0px -45% 0px`) : aucun écouteur de défilement, aucune lecture de position, écritures seulement au changement d'étape ; au-dessus du premier chapitre, vue d'ensemble ; le focus clavier dans un chapitre en fait l'étape ; `aria-current="step"` sur le chapitre actif, filet d'accent, chapitres inactifs **pleins** (plus d'opacité .54). Repères : légende « Étape n sur 4 » et 4 points.
**Mobile (< 900 px).** Pas de script de contrôle ni de scène collante : chaque chapitre porte une vignette recadrée du même dessin (même chaîne, autre `viewBox`), chapitres à hauteur naturelle.
**Mouvement réduit.** Pas de caméra (`transform: none`), états affichés sans transition. **Sans JavaScript** (pages statiques) : carte entière, liaisons tracées, quatre chapitres pleins, aucun état figé ; `v3/cyber-atlas.css` liée par le sommaire statique.
**Textes.** Réécrits dans le module (FR et EN) pour que « Identités » (mot de passe, second facteur, clé d'accès) et « Données » (chiffrement, sauvegarde) ne se recouvrent plus ; liens : `#article-passkeys-mfa`, `#article-histoire-chiffrement`, `#article-reperer-phishing`, `#outil-vulns`. Plus de « service exposé » (règle : aucun service ni prix sur le site), plus de légende « AYS / DIGITAL WORLDS ». **À faire relire par le CISO** avant toute publication.

## P2-2 · Le bas de l'accueil arrive à l'approche, pas à l'ouverture (24 déc. 2026) — retenue (règle du propriétaire : « ça ne doit pas être lent »)
**Décision.** `app.js` ne rend plus qu'un emplacement vide (`<section data-cyber-atlas>`). `v3/visuels.js` (déjà chargé après l'affichage) observe cet emplacement et, à un écran de distance (`rootMargin: 0px 0px 100% 0px`), demande `CYLazy.need('accueil-bas')` : `v3/cyber-atlas.js` (+ sa feuille) et `v3/detente.js` (section « Jeux de détente » de l'accueil). Sans IntersectionObserver : chargement immédiat. Si le module manque (hors ligne), l'emplacement est retiré.
**Raisons.** Avant cette correction, la phase 2 alourdissait l'accueil de 6,2 Ko gzip (FR) et toutes les autres pages de 1,9 Ko (textes de la scène écrits dans `app.js`). La scène est sous la ligne de flottaison : la charger à l'approche ne retarde ni le premier affichage, ni l'interaction.
**Conséquences.** Accueil à l'ouverture : 61 935 o gzip FR (origin/main : 62 020), 73 595 o EN (73 798) ; aucune des pages de `qa/f2-check.mjs` plus lourde qu'origin/main, `#pratiquer` compris (−278 o FR). Cyber Atlas : 7,0 Ko gzip (script 5,2 + feuille 1,8), dans le budget de 9 Ko ; section détente : 1,3 Ko (script et feuille). Pour tenir le budget commun, l'en-tête de commentaires de `v3/motion.js` et de `v3/visuels.js` est réduit à une ligne (comme V3-15 ; explications dans DESIGN-SYSTEM § 9 et ASSETS.md) et les règles de la section détente de l'accueil vont dans `v3/detente.css` (chargée avec `v3/detente.js`), la grille à quatre colonnes de `#p-detente` dans `v3/univers.css`.

## P2-3 · Signature AYS : discrète, dans le pied seulement (24 déc. 2026) — retenue (applique CYBER-ATLAS-AUDIT § 4.3, ajusté)
**Décision.** Monogramme redessiné (viewBox 84 × 40, trait 5, extrémités rondes ; S en deux arcs de même rayon ; espaces égaux de 6 ; point final détaché en (79, 32), r 3,2), en SVG en ligne dans le pied de page, après « Comprendre la cyber », à 32 px de large : traits en `currentColor` (`--text-2` : 6,77:1 en clair, 10,00:1 en sombre sur le pied), point en accent (4,19:1 et 8,07:1). Nom accessible : « Signature AYS » / « AYS signature » (`role="img"`). Styles dans `v3/coque.css`, chargée partout (fin de l'affichage en 76 × 44 hors accueil et de la règle `white-space: nowrap` qui cassait l'en-tête mobile). L'en-tête ne porte plus que la marque « Comprendre la cyber ». Pages statiques : même signature dans le pied.
**Raisons.** « Une seule occurrence par zone, pas partout » ; le placement « après le nom ou dans le pied » laissé au choix : le pied suffit à signer sans concurrencer la marque, et coûte le moins de poids sur chaque page (≈ 250 o gzip pour l'en-tête et le pied).
**Favicon.** Proposition `images/favicon.svg` : carré encre arrondi, Y du monogramme en ivoire, point bleu clair (302 o, sans dégradé). Les PNG (favicon-32, apple-touch-icon, icônes PWA et masquables) et le manifeste ne sont **pas** régénérés : ils restent l'écusson v1 tant que le propriétaire n'a pas validé la signature (Q en attente : « AYS seul ou avec l'accroche ? »). `images/v3/brand/ays-mark.svg` : fichier de référence du nouveau dessin (non chargé par les pages).

## P2-4 · Jeux de détente : les quatre jeux cités d'abord (24 déc. 2026) — retenue (mission phase 2)
**Décision.** Accueil : section « Jeux de détente » après les aperçus, avec Morpion, Serpent de données, Casse-code, Mémoire sécurité (vignettes au trait, niveau et durée des fiches F3) et le lien « Les 11 jeux de détente » vers `#pratiquer/p-detente`. `#pratiquer` : les quatre en cartes, en premier, les sept autres en lignes dessous (mêmes filtres) ; nouvelle entrée « Jeux de détente » dans le panneau et le tiroir de l'univers Pratiquer (et dans le pied). Correction : la section détente de l'accueil prenait les jeux sans leur adresse (`href="undefined"`, deux échecs de `qa/run.mjs`).
**Limite connue.** La rubrique « Jeux pédagogiques » de `#pratiquer` ne contient plus qu'un jeu (Phishing) : les autres jeux pédagogiques sont présentés dans « Simulations et labos ». Décision éditoriale à prendre (fusionner les deux rubriques ou y répéter les scénarios).

## P2-5 · Phishing ou pas ? : enquête avant le verdict (25 déc. 2026) — proposition (prototype, applique GAME-AUDIT § Prototypes)
**Décision.** Le message devient un terrain d'enquête : les zones à inspecter sont les indices `HL` existants (posés par `spot()` avant la réponse, sans bulle) plus l'expéditeur, l'objet, les liens fictifs et la pièce jointe, toutes avec le même style neutre. « Légitime » / « Phishing » sont désactivés tant qu'aucune zone n'est inspectée ; « Je décide sans enquêter » les débloque. Après la réponse, la carte n'est plus redessinée : les marques du joueur restent, les indices s'allument comme avant, chaque puce dit « repéré » ou « manqué ».
**Ce qui ne change pas.** Cas (`NEW`, `PHISH`), indices (`HL`), explications, réflexes, score officiel (bonnes réponses), défi par lien (`DEFI`, même validation), « Rejouer mes erreurs », thèmes, niveaux. Les indices repérés sont un bonus affiché à part, avec un bilan par type (Expéditeur, Liens et adresses, Pièce jointe, Contexte, Ton et demande), jamais stocké.
**Écartés.** Action « Signaler / Supprimer / Traiter » à la place du verdict (proposée par l'audit) : elle change la façon de répondre et demande une validation CISO des correspondances ; zones « fausses pistes » comptées en erreur : un endroit hors `HL` (l'expéditeur d'un piège, par exemple) peut être un vrai signal, le compter faux contredirait le contenu relu.
**À relire par le CISO.** Détail de l'expéditeur (« Un nom ou une adresse affichés peuvent être imités : en cas de doute, vérifiez par un autre canal ») et de la pièce jointe.

## P2-6 · Trier les failles : plan des zones, outils au toucher ou au glisser (25 déc. 2026) — proposition (prototype)
**Décision.** Le formulaire devient une « salle de veille » : plan en trois zones (Internet, interne, isolé), failles en jetons sur leur bien, deux outils (correctif ×3, contournement ×1) posés par un toucher (outil choisi puis jeton) ou un glisser (événements pointeur, fantôme hors du jeu) ; la liste à cases à cocher reste dessous (vue liste, synchronisée) ; un choix fait une mise à jour ciblée. La nuit se joue sur le plan (tentatives dans l'ordre du moteur, « bloquée » / « intrusion » / « rebond »), le compte rendu texte reste.
**Règle de priorité.** Le bilan applique `CYPrio.prio()` (`calc-prio.js`, inchangé) aux failles de la semaine, avec ce que l'on savait le dernier jour ; `calc-prio.js` est donc aussi chargé sur `#jeu-triage` (+2,5 Ko gzip, dans les +10,8 % de la route). Les P0 de la règle sont exactement les menaces du jeu : le bilan le dit.
**Ce qui ne change pas.** `PatchTriage` (cœur identique à `c0b4c7d`), semaines, règles du soir, score, record `cyber-triage-record`, textes existants.

## P2-7 · Serpent de données : fichier à part, boucle rAF, allure douce (25 déc. 2026) — proposition (prototype)
**Décision.** `game-serpent.js` + `game-serpent.css`, chargés seulement sur `#jeu-serpent` ; plus rien du serpent dans `games.js` ni `game-memoire.css`. Règles d'origine (140 ms, −3 ms par paquet, plancher 70 ms, un pare-feu tous les 5 paquets) ; niveaux affichés ; boucle `requestAnimationFrame` à pas fixe arrêtée en pause, onglet caché et hors route ; couleurs des jetons V3 relues au changement de thème ; clavier (flèches, ZQSD, WASD), glisser, pavé de 56 px ; retours (anneau, secousse, cause écrite) ; annonces ; touche I ; record `cyber-serpent` (clé existante, déjà listée sur Confidentialité).
**Mouvement réduit.** Allure « douce » (240 ms, −2 ms, plancher 150 ms) choisie d'office, aucun effet ni secousse ; l'allure reste réglable par tous. Le mode « tour par tour » proposé par l'audit est écarté pour ce prototype : il change la nature du jeu ; l'allure douce et la pause suffisent à le rendre jouable.

## P2-8 · Textes anglais de games.js et du serpent dans leur fichier (25 déc. 2026) — retenue (règle du propriétaire : « ça ne doit pas être lent »)
**Décision.** `games-en.js` est supprimé : ses textes sont dans `games.js` ; `game-serpent.js` porte aussi ses textes anglais. Raison : la balise du serpent alourdissait `index.html` (téléchargé par chaque page) de quelques octets gzip ; retirer deux balises ramène toutes les pages au plus au poids de `c0b4c7d`, et morpion, casse-code et mémoire restent plus légers qu'avant même avec l'anglais (`games.js` 7,3 → 6,1 Ko gzip, `game-memoire.css` 1,7 → 1,5 Ko). Le principe « une langue chargée » (lot F7) reste celui des autres jeux. Contrôle adapté : `qa/f7-check.mjs` (liste des fichiers anglais).

## Décisions du Maître sur les propositions P-1 à P-5 (24 déc. 2026)

| # | Décision | Application |
|---|---|---|
| **P-1** | Thème **Terminal retiré** : une valeur `terminal` enregistrée devient `sombre`. Thèmes : **Clair** (défaut), **Sombre**, **Auto**. **Pas** de thème « contraste élevé » séparé : `forced-colors` et `prefers-contrast` sont respectés. | Lot 2 : `tokens.css` lit déjà `[data-theme="terminal"]` comme sombre ; règles `forced-colors` et `prefers-contrast: more` dans `tokens.css`, `base.css`, `components.css`. Lot 3 : `theme.js` (conversion de la valeur enregistrée), menu des thèmes, `theme-color` `#F7F6F2` / `#12161F`. S'écarte de la décision 11 du benchmark (4e thème d'après TU Delft) : une 4e palette à maintenir pour un besoin que les réglages du système couvrent mieux. |
| **P-2** | Les 41 illustrations mortes seront **supprimées au lot 4**, une fois le nouveau style en place. | Rien de supprimé au lot 2 ; style défini (DESIGN-SYSTEM § 8, DA-10). |
| **P-3** | Palette ivoire / encre / bleu **retenue**, valeurs minimales ajustées pour l'AA ; bleu clair pour le sombre ; deux couleurs d'univers discrètes, jamais en dégradé. | DA-02, DA-03 ; 312 contrastes AA. |
| **P-4** | Titres d'affichage en **Instrument Serif**, corps et interface en **Inter**, **mono du système** pour le technique ; fichiers vérifiés ; aucune police externe. | DA-04 ; lecture des tables WOFF2 : Inter variable `wght` 100-900, Instrument Serif statique 400 seulement. |
| **P-5** | Navigation à deux univers **Comprendre / Pratiquer** + **Aide** en accès direct ; recherche ; langue ; thème ; **panneau d'univers sobre à 2 colonnes au plus** ; **tiroir simple** sur mobile. | DA-09 ; composants `cc-topbar`, `cc-nav`, `cc-panneau`, `cc-tiroir`, `cc-menu` ; branchement au lot 3. |

---

## Décisions de direction artistique (lot 2)

Chaque décision cite la référence du benchmark (`BENCHMARK.md`) qui la fonde.

**DA-01 · Minimalisme éditorial, sophistication dans les détails.** La qualité vient de la typographie, de l'espace et de la justesse des transitions, pas des effets. *Raison* : mission ; piège n° 1 (site-vitrine primé). *Fondement* : Linear § 1.12 (retenue, peu de couleurs, accent réduit à l'action) ; contre-exemple Awwwards § 1.13.

**DA-02 · Palette.** Clair : ivoire `#F7F6F2`, encre `#171D29`, bleu `#536BC5` gardé pour les aplats (blanc dessus 4,91:1) et les grands textes, **`#4259B5` pour tout texte bleu** (5,84:1 ; le bleu de départ ne fait que 4,19:1 sur `#EFEDE6`). Sombre **conçu** : fond `#12161F` (dérivé de l'encre, jamais noir), texte ivoire `#EEECE6` (15,32:1), surfaces qui montent d'un cran, bleu éclairci `#93A6EC` (7,68:1) avec texte d'encre sur les aplats. *Raison* : P-3 ; V3-05 avait mesuré le défaut (3,44:1 sur l'encre). *Fondement* : CERN § 1.6 (le pourquoi et le comment de chaque couleur, en texte).

**DA-03 · Couleurs d'univers discrètes.** Comprendre = ivoire et bleu (teinte `#E8EDF7`, surface `#DCE4F3`) ; Pratiquer = vert-gris (`#D9E4D9` de la mission, accent `#2D6548`, 5,23:1 sur sa surface). Jamais de dégradé ; l'univers change l'accent, la teinte de fond et la forme des cartes, pas la police. Vert de succès bleuté (`#166A55`) pour ne pas se confondre avec l'accent de Pratiquer. *Fondement* : décision 1 du benchmark (deux univers au premier niveau) ; TU Delft § 1.3 (étiquette de public discrète) ; mission (« dégradés systématiques » à éviter).

**DA-04 · Typographie.** Instrument Serif 400 (display, H1, H2, titres de cartes éditoriales, grands chiffres), jamais en gras simulé (`font-synthesis: none`) ; Inter variable pour le reste (400 à 700) ; mono du système (0 octet). L'italique d'Instrument Serif (22 Ko) reste non chargé. Échelle fluide (display 44 → 88 px, corps 17 px / 1,65, ligne de 68 caractères). *Fondement* : Linear § 1.12 (grands titres en casse de phrase, titres en deux temps) ; Stanford § 1.1 (hiérarchie H1-H4 propre) ; MDN § 1.5 (apprentissage moins dense que la référence) ; Apple § 1.11 (accroches courtes).

**DA-05 · Espace et grilles asymétriques.** Grille de 8 px, sections séparées de 64 à 128 px, grilles éditoriales 7/5, 4/8, colonne de lecture décalée ; symétrie réservée aux grilles d'outils et de jeux. *Fondement* : Imperial § 1.4 (contenu avant menus) ; mission (« espaces généreux », « même modèle de page partout » à éviter).

**DA-06 · Trois natures de cartes.** Éditoriale **sans boîte** (filet, surtitre, titre serif, chapô, durée) ; outil = **surface d'interface** avec aperçu fidèle et fictif ; jeu = **petit environnement** teinté. Un seul lien par carte. *Fondement* : Stanford § 1.1 (catégorie + titre + phrase + durée) ; Linear § 1.12 (montrer le produit par des maquettes d'interface) ; Apple § 1.11 (anatomie fixe, deux liens au plus) ; mission (« accumulation de cartes et badges » à éviter).

**DA-07 · Niveau et métadonnées en texte.** Le niveau = un mot + trois repères ; les métadonnées en ligne séparée par « · » ; plus de pile de badges colorés. *Fondement* : PortSwigger § 1.7 (niveau sur chaque élément) ; TryHackMe § 1.8 (difficulté et durée sur la même ligne) ; décision 6 du benchmark.

**DA-08 · Boutons définis par leur fonction.** Agir (plein, un seul par vue), Explorer (contour), Continuer (lien d'action fléché), Effacer (rouge, jamais plein), Basculer (état pressé). *Fondement* : Linear § 1.12 (un bouton principal, un secondaire ; contre-exemple des quatre boutons) ; Apple § 1.11 (verbes d'action).

**DA-09 · Navigation (P-5).** Barre pleine (ni flou, ni transparence) : marque serif · Comprendre · Pratiquer · Aide · recherche Ctrl K · langue · thème ; panneau à deux colonnes (intro + 4 entrées titre + ligne + « Tout voir ») ; tiroir à listes simples sous 1 024 px. *Fondement* : TU Delft § 1.3 (premier niveau court, listes simples) ; MDN § 1.5 (groupes à anatomie fixe, lien vers la recherche) ; Imperial § 1.4 (pas de méga-menu sur mobile) ; contre-exemple Awwwards § 1.13 ; décisions 1 et 2 du benchmark.

**DA-10 · Direction d'illustration.** SVG en ligne au trait de 1,5 px, couleurs des jetons (elles suivent le thème) : Comprendre = schémas et compositions abstraites ; Pratiquer = interfaces réalistes et fictives ; jeux = environnements dédiés. Ni cadenas, ni capuche, ni matrice, ni isométrie décorative. Tracé une seule fois à l'arrivée, état final immobile. *Fondement* : Linear § 1.12 (l'interface plutôt que l'illustration) ; Apple § 1.11 (image de départ statique qui porte l'information) ; contre-exemple Brilliant § 1.10 (3D décorative).

**DA-11 · Mouvement.** Durées 120 / 200 / 320 ms, entrée du hero 560 ms par élément décalés de 70 ms, 12 px au plus ; transform et opacity seulement ; View Transitions pour les pages (fondu montant) et les univers (rideau), repli en fondu ; révélations bornées (V3-13) ; aucune animation infinie (chargement arrêté après 6 s) ; tout coupé sous mouvement réduit. *Fondement* : décision 10 du benchmark (120 à 200 ms, d'après `veille-pro.md`) ; Apple et Linear § 1.11-1.12 ; pièges n° 1 et 2.

**DA-12 · Ombres et rayons sobres.** Trois ombres seulement (survol d'outil, éléments flottants, modale), aucune au repos ; quatre rayons par rôle (0 pour l'éditorial, 8 pour les contrôles, 14 pour les surfaces, 20 pour les jeux). *Fondement* : Linear § 1.12 (charte minimale) ; mission (« effets lumineux » à éviter).

**DA-13 · Préférences du système plutôt qu'un 4e thème.** `forced-colors` (bordures `CanvasText`, sélection `Highlight`) et `prefers-contrast: more` (textes secondaires en encre, filets renforcés, ombres retirées). *Fondement* : P-1 ; TU Delft § 1.3 (l'accessibilité visible) adapté.

**DA-14 · Progression de lecture sans script.** Ligne de 2 px liée au défilement par `animation-timeline: scroll()` ; absente si le navigateur ne sait pas. *Fondement* : MDN § 1.5 (sommaire H2 et ancres) ; règle « rien ne dépend d'un script pour exister ».

**DA-15 · Modèle d'article et d'outil.** Article façon MDN (fiche d'identité, « Vous saurez », sommaire H2, « L'essentiel », « Essayez », Précédent / Suivant) ; outil en **mode simple d'abord**, options avancées repliées, **verdict synthétique en premier** (mot, icône, délai, pourquoi). *Fondement* : MDN § 1.5 ; OCW et NetAcad § 1.2, 1.9 (fiche d'identité, objectifs en verbes) ; Brilliant § 1.10 (une question, un geste, un retour).

**DA-16 · Proposition visuelle privée.** Les six écrans sont montrés dans une page autonome hors dépôt (`/mnt/project-files/equipe-amelioration/refonte-v3/proposition/`), sans script ni ressource externe, en attendant la réponse à Q1 (aperçu). Rien n'est publié.

---

## Propositions à valider par le propriétaire du site

Les propositions P-1 à P-5 ont été **tranchées par le Maître** (tableau ci-dessus). Le propriétaire reste juge du rendu : la palette et la typographie lui sont présentées sur la proposition visuelle privée.

| # | Proposition (historique, lot 1) | Statut |
|---|---|---|
| P-1 | Retirer le thème Terminal ; thème « contraste élevé » à décider | Tranché : retiré, pas de 4e thème |
| P-2 | Supprimer les 41 illustrations mortes | Tranché : au lot 4 |
| P-3 | Palette ivoire / encre / bleu | Tranché : retenue, ajustée (DA-02, DA-03) |
| P-4 | Instrument Serif ou tout en Inter | Tranché : Instrument Serif pour l'affichage |
| P-5 | Navigation par univers | Tranché : deux univers + Aide, panneau à 2 colonnes |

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

## Propositions à valider par le propriétaire du site

| # | Proposition | Raison | Lot |
|---|---|---|---|
| P-1 | Retirer le thème **Terminal** (une valeur `terminal` enregistrée devient `sombre`) ; garder Clair (défaut), Sombre, Auto. Le benchmark propose aussi un thème **Contraste élevé** : à décider. | Consigne du 23 déc. : clair par défaut, sombre et Auto ; Terminal est un reste de la v1 | 2 |
| P-2 | Supprimer les 41 illustrations isométriques qui ne sont plus affichées (≈ 600 Ko) une fois le style d'illustration V3 choisi | fichiers morts, style abandonné | 2 |
| P-3 | Palette V3 ivoire / encre / bleu : à valider sur captures réelles, avec la variante sombre du bleu | contrastes mesurés (V3-05) | 2 |
| P-4 | Titres : garder Instrument Serif (21 Ko préchargés) ou tout en Inter | à trancher avec le benchmark | 2 |
| P-5 | Navigation : univers Comprendre / Pratiquer dans la barre du haut, Aide en accès direct, filtre par thème hors de la barre latérale | deux univers de la mission V3 | 3 |

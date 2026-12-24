# PROGRESS — refonte V3 « Comprendre la cyber »

Mis à jour le 24 décembre 2026. Branche `redesign/experience-v3`, base `refonte-v2` @ `20d0955`. Plan : [`ROADMAP.md`](ROADMAP.md).

## État

| Lot | État |
|---|---|
| 1. Audit et benchmark | **En cours** : audit technique, cartographie, roadmap et décisions faits (`AUDIT-V3.md`, `ROADMAP.md`, `DECISIONS.md`, ce fichier) ; benchmark livré par l'équipe Recherche (`BENCHMARK.md`) ; reste : réponses du propriétaire aux questions ci-dessous |
| 2. Fondations visuelles | **Livré, en attente de revue visuelle** : jetons, base, composants, mouvement, vitrine `#kit-v3`, charte `DESIGN-SYSTEM.md`, contrôle `qa/v3-tokens-check.mjs`, proposition visuelle privée ; rien n'est encore branché sur les pages (V3-12). Pas « fini » au sens de la ROADMAP : aucune capture réelle ni mesure CWV possible sans navigateur (Q1, Q2) |
| 3. Expérience globale | **Fait sur la branche, en attente de revue visuelle** : coque V3 sur toutes les routes (barre du haut, panneaux d'univers, tiroir, barre du bas, pied), routes `#comprendre` et `#pratiquer` provisoires, `data-univers`, mouvement global, couches v1 et v2 en alias, contrôle `qa/v3-shell-check.mjs`. Pas « fini » au sens de la ROADMAP : aucun rendu vu (Q1, Q2) ; refonte du contenu des 5 pages transverses non faite (voir ci-dessous) |
| 4. Accueil et univers | À faire |
| 5. Contenus | À faire |
| 6. Outils | À faire |
| 7. Jeux | À faire |
| 8. Finition | À faire |

Lot 3 : toutes les routes ont la coque V3 ; les contenus pédagogiques, les calculs des outils et les mécaniques des jeux sont inchangés. Rien n'est publié.

Lot 2 : aucune page du site ne change de comportement ; `index.html` gagne deux balises à la demande (route `kit-v3`) et perd un commentaire HTML (V3-12). Rien n'est publié (ni `main`, ni `apercu/`).

## Pages terminées en V3

Aucune (0 sur 67 routes) : depuis le lot 3, toutes ont la coque V3, leur contenu est refondu aux lots 4 à 8.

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

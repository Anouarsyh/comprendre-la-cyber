# PROGRESS — refonte V3 « Comprendre la cyber »

Mis à jour le 24 décembre 2026. Branche `redesign/experience-v3`, base `refonte-v2` @ `20d0955`. Plan : [`ROADMAP.md`](ROADMAP.md).

## État

| Lot | État |
|---|---|
| 1. Audit et benchmark | **En cours** : audit technique, cartographie, roadmap et décisions faits (`AUDIT-V3.md`, `ROADMAP.md`, `DECISIONS.md`, ce fichier) ; benchmark livré par l'équipe Recherche (`BENCHMARK.md`) ; reste : réponses du propriétaire aux questions ci-dessous |
| 2. Fondations visuelles | À faire |
| 3. Expérience globale | À faire |
| 4. Accueil et univers | À faire |
| 5. Contenus | À faire |
| 6. Outils | À faire |
| 7. Jeux | À faire |
| 8. Finition | À faire |

Aucun code du site n'a changé depuis `20d0955`. Rien n'est publié (ni `main`, ni `apercu/`).

## Pages terminées en V3

Aucune (0 sur 67 routes).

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

## Questions ouvertes (pour le propriétaire du site)

- **Q1.** Aperçu de la V3 : peut-on mettre à jour `/apercu/` sur `main` pour la revue visuelle, ou seulement des pages privées ? (déjà posée le 24 déc., en attente)
- **Q2.** Mesures : pour les captures et les Core Web Vitals, il faut un navigateur réel. Option A : l'aperçu caché (si Q1 = oui) vu dans le navigateur de l'équipe ; option B : installer un navigateur de test en local (paquet à installer : demande votre accord). Sans l'une des deux, aucun lot ne peut être déclaré « fini ».
- **Q3.** Propositions P-1 à P-5 de `DECISIONS.md` (thème Terminal, illustrations mortes, palette, police des titres, navigation par univers).

## Tâches restantes du lot 1

- [x] Audit technique et cartographie (`AUDIT-V3.md`)
- [x] Roadmap des 8 lots (`ROADMAP.md`)
- [x] Décisions d'architecture (`DECISIONS.md`)
- [x] État initial et tests (`PROGRESS.md`)
- [x] Benchmark (`BENCHMARK.md`, équipe Recherche)
- [ ] Réponses à Q1, Q2, Q3

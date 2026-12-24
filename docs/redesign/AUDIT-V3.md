# AUDIT V3 — audit technique et cartographie (lot 1)

24 décembre 2026. Branche `redesign/experience-v3`, partie de `refonte-v2` @ `20d0955` (lots F1 à F7). Comparaison avec `origin/main` @ `33f4a7e` (site public actuel, plus le dossier `apercu/`, qui contient `refonte-v2` @ `b146974`, lot F6).

Méthode : lecture du code et des documents du dépôt (ARCHITECTURE, DECISIONS, BACKLOG, AUDIT, QA-REPORT, SOURCES), des revues CISO F5 à F7, du plan révisé et de l'autocritique du 23 décembre ; mesures faites dans ce lot avec les commandes indiquées. **Aucun rendu dans un vrai navigateur dans ce lot** : rien ici ne décrit un affichage réel, seulement le code. Les poids sont mesurés ; aucun Core Web Vital n'est mesuré (voir § 9).

Aucun fichier du site n'a été modifié.

---

## 1. Architecture

| Sujet | État au commit `20d0955` | Fichiers |
|---|---|---|
| Cadre | Aucun framework, aucune compilation obligatoire. JavaScript natif (modules en IIFE qui étendent l'objet global `CY`), CSS natif, SVG. Le site publié n'a **aucune dépendance** ; `jsdom` sert seulement aux contrôles et au build statique (`package.json`, `node_modules` hors dépôt). | `app.js`, `package.json` |
| Routeur | Par hash : `#route` ou `#route/section` (`here_()` dans `app.js`). Table `ROUTES` (`accueil`, `a-propos`, clés réservées pour l'ordre) ; chaque module ajoute les siennes par `CY.route(id, view, init)`. `article-*` est résolu dynamiquement (`article(slug)`). Seules les clés propres de la table comptent (`#__proto__` → page introuvable, Lot 0-bis). `render()` attend les modules à la demande, puis `draw()` : `main.innerHTML = view()`, `init()`, crochets `CY.hooks`, coque (rubrique active, barre latérale, accent). Erreur de vue → `failView()`. | `app.js` l. 288-480 |
| Transitions | `document.startViewTransition` déjà employé entre deux pages (sauf premier affichage, défilement conservé ou mouvement réduit, `calm()`), animations `::view-transition-*` dans `style.css` (couche v1), coupées sous `prefers-reduced-motion`. | `app.js` l. 449, `style.css` l. 204-265 |
| Chargement à la demande | `lazy.js` : balises inertes `<script type="text/x-lazy">` dans `index.html` (84 balises), attributs `data-routes` (préfixe `*` admis), `data-css`, `data-ready`, `data-need`, `data-lib`, `data-after`, `data-lang`. Même `?v=` que la balise. Le précache du service worker lit ces balises. | `lazy.js`, `index.html` |
| Service worker | `sw.js?v=` enregistré par `pwa.js`. Pages « réseau d'abord » (60 au plus), fichiers « cache d'abord » (160 au plus, 5 Mo par fichier), deux caches par version, anciens caches effacés, paramètres inconnus jamais gardés, `/apercu/` jamais intercepté. Précache : `index.html` puis jusqu'à 80 fichiers cités, ceux du démarrage d'abord **puis des modules à la demande** (TECH-04 toujours ouvert : précache plus lourd que l'accueil, `saveData` ignoré). Page hors ligne bilingue sans script. | `sw.js`, `pwa.js`, `pwa.css`, `manifest.webmanifest` |
| i18n | FR par défaut, EN au choix (`cyber-lang`). Textes d'interface : `ui-text.js` (FR + EN) et `UI` d'`app.js` ; contenus : `data.js` (FR, **avec les 16 corps d'articles**) + `data-en.js` (EN, chargé en anglais **en plus** de `data.js`). Depuis R5-b et F6-F7, les modules lourds séparent leurs textes par langue (`*-fr.js` / `*-en.js`, `data-lang`) : quiz, glossaire, fiches, mémos, Phishing, Vérifier, diagnostic, plan, 3D, mot de passe, 14 jeux (`game-*-en.js`). Test de parité des clés : `tests/i18n.test.mjs`. | `ui-text.js`, `data*.js`, `*-fr.js`, `*-en.js` |
| Thèmes | `theme.js` (avant affichage, CSP oblige : fichier séparé) lit `cyber-theme` : Clair (défaut, `data-theme="light"` sur `<html>`), Sombre, Auto (résolu au chargement), **Terminal** (thème v1 encore proposé, repris en sombre par les jetons v2). `theme-color` encore aux couleurs v1 (`#f6f4ef`, `#121316`, `#03100a`). Côté v2 : `v2/tokens.css` sous `.v2`, sombre par `[data-theme=dark|terminal] .v2`. | `theme.js`, `tokens.css`, `v2/tokens.css`, `app.js` (`TH_COLOR`) |
| Pages statiques | `node tools/static/build.mjs` (jsdom) : 59 pages par langue sous `fr/` et `en/` (16 articles, 6 fiches, 12 outils, 18 jeux, glossaire, débuter, aide, 4 catalogues) + sommaire `fr/index.html`, `en/index.html`, `sitemap.xml`, `feed.xml`, `feed-en.xml`. Scripts, formulaires et boutons retirés ; `static.css` ; CSP `connect-src 'none'`. Sortie reproductible (vérifiée en CI). Pas de page statique pour À propos, Contact, pages légales, `#kit`. | `tools/static/build.mjs`, `static.css` |
| Aperçu caché | `node tools/apercu.mjs <dir>/apercu --ref <branche>` : copie autonome d'une branche, `noindex, nofollow`, sans canonical, flux, manifeste ni service worker, `apercu.js` préfixe tout le stockage par `apercu:`. Contrôle : `qa/apercu-check.mjs`. Sur `main`, `apercu/` = F6 (`b146974`), **pas F7**. Consigne V3 : rien sur `main`, `apercu/` compris, sans réponse du propriétaire. | `tools/apercu.mjs`, `qa/apercu-check.mjs` |
| CSP | Balise meta de `index.html` : `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`. `404.html` et pages statiques : `connect-src 'none'`. Aucune origine tierce. `'unsafe-inline'` des styles toujours nécessaire (24 lignes de JS avec `style=`, TECH-16). Contrôle des trois politiques : `qa/r1-check.mjs`. | `index.html`, `404.html`, `build.mjs` |
| Stockage local | `localStorage` seulement (ni cookie, ni sessionStorage, ni IndexedDB), via `CY.store` (JSON, erreurs absorbées). 29 clés `cyber-*` décrites dans la page Confidentialité (`pro.js`, FR et EN) ; deux écrites seulement sur choix (`cyber-hygiene`, `cyber-recup`) ; `cyber-vulns-injectees` n'est plus écrite mais reste décrite. Règle : version + lecture validée (modèle `riskMigrate`). | `app.js` (`store`), `pro.js` l. 77-105 et 153+ |
| Dépendances | Aucune à l'exécution, sauf `vendor/three-r187.min.js` (548 507 o, 136,5 Ko gzip ; sous-ensemble de three 0.187.0 construit par `tools/3d/build-three.mjs`, licence MIT jointe, empreinte notée dans ARCHITECTURE § 4), importé seulement au clic « Vue 3D » par `scene3d.js` (jeu-attaque, outil-3d). Polices hébergées sur le site. | `vendor/`, `scene3d.js`, `tools/3d/` |
| Intégration continue | `.github/workflows/tests.yml` (sur `main` et PR) : `npm ci`, `bash qa/all.sh`, build statique, aucune différence attendue. | `.github/workflows/tests.yml` |

### API partagée `CY` (à garder stable pendant toute la V3)
`CY.route`, `CY.hooks`, `CY.store`, `CY.t`, `CY.LANG`, `CY.esc` (obligatoire avant toute insertion HTML), `CY.item`, `CY.addPages`, `CY.typo`, `CY.pager`, `CY.readMin`. Ajoutées par la v2 : `CY.FICHE`, `CY.FICHES`, `CY.REL`, `CY.PLAY`, `CY.THEMES` (`v2/fiches.js`), `CY.NAV` (`v2/nav.js`), `CY.CAT` (`v2/catalogue.js`), `CY.PAL` (`search.js`), `CY.tpage`, `CY.tverdict`, `CY.ttodo`, `CY.tstate`, `CY.tpField` (`v2/outil.js`), `CY.gpage`, `CY.gend` (`v2/jeu.js`), `CY.ARTICLE`, `CY.QUIZ`, `CY.GLOSSARY`, `CY.MEMO`, `CY.PATH`, `CY.AIDE`, `CY.PRO`, `CY.KIT`. Cœurs de calcul exposés hors `CY` et testés sous Node : `CYPrio`, `CYPass`, `CVSS4`, `SecHeaders`, `EmailAuthCore`, `MailXray`, `PixelsCore`, `PatchTriage`.

---

## 2. Cartographie des routes

**67 routes** dans la branche (61 sur `main` ; la v2 a ajouté `aide`, `kit`, `outil-hygiene`, `outil-recuperation`, `jeu-fraude`, `jeu-mot`), plus la page introuvable et des sous-adresses : `#article-<slug>/<section>`, `#aide/aide-<situation>`, `#jeu-phishing/defi-1-<partie>-<score>-<total>`. Toutes sont parcourues par `qa/run.mjs` (554 vues, FR et EN). 59 ont une page statique par langue.

Légende. **Univers** : C = Comprendre, P = Pratiquer, T = transverse. **État v2** : « v2 » = page sur le gabarit et les jetons v2 ; « v2 + intérieur v1 » = gabarit v2 autour d'une zone encore stylée par l'ancienne couche ; « v1 » = page encore entièrement sur l'ancienne couche. **V3** : conserver / refondre / améliorer / supprimer (avec justification). Les tests sont nommés sans chemin (`qa/<nom>-check.mjs`, `tests/<nom>.test.mjs`) ; tous les contrôles F2 à F7 ouvrent en plus une liste de routes sans erreur.

### 2.1 Transverse

| Route | Type | Univ. | Fichiers | Fonctions / données | Tests | État v2 | V3 |
|---|---|---|---|---|---|---|---|
| `accueil` | page d'entrée | T | `app.js` (`home`, `homeInit`, `DOORS`, `QPICK`, `qProp`), `v2/coque.css`, `images/accueil.svg` | promesse, 3 portes Lire / Outils / Jeux, « Par où commencer ? » (3 questions, calcul local), « Reprendre le parcours » (`cyber-parcours`) | f4, f5, r5, pc, run, reseau | v2 (F4), violet, halo dégradé | **Refondre** : deux univers Comprendre / Pratiquer au lieu de trois portes ; garder la proposition calculée et « Reprendre » |
| `aide` | page d'urgence | T | `aide.js`, `v2/aide.css` | 5 situations en `<details>` (`#aide/aide-…`), gestes extraits des articles à l'affichage, recherche | f2, f4, f5 (8 gestes) | v2 (F2, F4) | **Améliorer** : visuel V3, contenu et extraction intacts |
| `a-propos` | page site | T | `app.js` (`about`) | texte neutre (sans nom ni bio, D-02) | r7, email, run | **v1** (`phead`) | **Refondre** (visuel) ; contenu de F8 « méthode et relecture » à valider |
| `contact` | page site | T | `pro.js`, `pro.css` | adresse affichée au clic seulement (`qa/email-check.mjs`), LinkedIn, « Me contacter » neutre | email, nocom2, r7 | **v1** | **Refondre** (visuel) ; aucune offre (D-02) |
| `mentions-legales` | page légale | T | `pro.js` | texte légal | r7, email | **v1** | **Refondre** (visuel), texte inchangé |
| `confidentialite` | page légale | T | `pro.js` (liste des 29 clés FR/EN, bouton « Effacer les données ») | toutes les clés `cyber-*`, clé inconnue = « Autre réglage » | r7, pwa, jeux1-3, f7 | **v1** | **Refondre** (visuel) ; liste des clés à tenir à jour à chaque lot |
| `kit` | page interne (non liée) | T | `v2/kit.js`, `v2/composants.css`, `v2/kit.css` | composants F1 en démonstration | f1, apercu | v2 (F1) | **Refondre** en page du système V3 (seule page qui charge `composants.css` aujourd'hui) ; reste non liée |
| (page introuvable) | erreur | T | `app.js` (`notFound`, `failView`), `404.html` | — | lot0bis, f5, f7 | **v1** | **Refondre** (visuel) |

### 2.2 Comprendre

| Route | Type | Fichiers | Fonctions / données | Tests | État v2 | V3 |
|---|---|---|---|---|---|---|
| `debuter` | parcours (8 étapes) | `parcours.js` (`STEPS`, `CY.PATH`), clé `cyber-parcours` `{v:1, done}` | durées tirées des fiches F3, « Recommencer » si une étape est faite | pc, f4, r7, quiz | v2 (F4) | **Améliorer** : rattacher à Comprendre (« Parcours ») ; étapes et clé inchangées |
| `articles` | catalogue | `v2/catalogue.js`, `v2/catalogue.css`, `v2/fiches.js`, `v2/fiches-fr|en.js`, `v2/nav.js` | filtres par thème (`cyber-nav.sj`), recherche locale, états vides | f3, f3b, r6, articles | v2 (F3) | **Refondre** en page d'univers Comprendre (formats : articles, dossiers, fiches, glossaire, parcours) |
| `fiches` | catalogue | `memo.js` → `CY.CAT.view('fiches')` | 6 fiches | f3, r7 | v2 (F3, F5) | **Améliorer** (dans l'univers Comprendre) |
| `glossaire` | référence | `glossaire.js`, `glossaire-fr|en.js` (65 termes), `v2/lire.css` | recherche, filtres par thème, index A-Z, une carte par terme | r5b, r7, f5, articles | v2 (F5) | **Améliorer** |
| `article-faux-conseiller-bancaire` | article (arnaques, débutant) | `data.js` / `data-en.js` (`ARTICLES[].corps`), `article.js` (`CY.ARTICLE.view`), `extras.js`, `quiz.js` + `quiz-fr|en.js`, `glossaire-art.js`, `parcours.js`, `v2/lire.css`, `v2/article.css` | métadonnées, sommaire, encadrés L'essentiel / Attention / Définition / À essayer, sources, quiz (3 questions), contenus liés `CY.REL`, Précédent / Suivant | articles, quiz, f5, r4, r5b | v2 (F5) | **Améliorer** : gabarit F5 réutilisé, visuel V3, corps sortis de `data.js` |
| `article-mettre-a-jour-ses-appareils` | article (réseaux, débutant) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-wifi-public-vpn` | article (réseaux, débutant) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-questionnaire-securite-client-assureur` | article (risques, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-qui-garde-les-gardiens` | article (risques, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-fraude-president-deepfake` | article (arnaques, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-compte-pirate-premiere-heure` | article (comptes, débutant) | idem ; 8 gestes partagés avec la fiche et l'Aide | idem | idem + f5 § 6 (cohérence des 8 gestes) | v2 (F5) | Améliorer, **8 gestes et préalable inchangés** |
| `article-prompt-injection-ia` | article (IA, avancé) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-passkeys-mfa` | article (comptes, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-sauvegarde-rancongiciel` | article (réseaux, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-cycle-vulnerabilites` | article (failles, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-grc-en-5-minutes` | article (risques, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-reperer-phishing` | article (arnaques, débutant) | idem | idem | idem + cas | v2 (F5) | Améliorer |
| `article-histoire-chiffrement` | article (réseaux, débutant) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-risque-incertitude` | article (risques, interm.) | idem | idem | idem | v2 (F5) | Améliorer |
| `article-mots-de-passe-longs` | article (comptes, débutant) | idem | idem | idem | v2 (F5) | Améliorer |
| `fiche-faux-message` | fiche mémo | `memo.js`, `memo-fr|en.js`, `v2/fiche.css`, impression dans `pro.css` | blocs, préalable `'pre'`, Imprimer | r7, f5 | v2 (F5) | Améliorer ; impression A4 à garder |
| `fiche-mots-de-passe` | fiche mémo | idem | idem | idem | v2 (F5) | Améliorer |
| `fiche-double-authentification` | fiche mémo | idem | idem | idem | v2 (F5) | Améliorer |
| `fiche-sauvegardes` | fiche mémo | idem | idem | idem | v2 (F5) | Améliorer |
| `fiche-compte-pirate` | fiche mémo | idem | 8 gestes + « Avant tout » | idem + f5 § 6 | v2 (F5) | Améliorer, gestes inchangés |
| `fiche-assistant-ia` | fiche mémo | idem | idem | idem | v2 (F5) | Améliorer |

### 2.3 Pratiquer — outils (gabarit `CY.tpage` de `v2/outil.js`, `v2/outil.css`)

| Route | Fichiers | Fonctions / données | Tests | État v2 | V3 |
|---|---|---|---|---|---|
| `outils` | `v2/catalogue.js` | 12 outils, aperçu du résultat `images/resultat/outil-*.svg` | f3, f3b, r6 | v2 (F3) | **Refondre** en page d'univers Pratiquer |
| `outil-vulns` | `outil-vulns.js` (`CY.VULNS`), `v2/vulns.css`, `calc-prio.js` (`CYPrio.prio`), `cvss4.js` (`CVSS4.parse`, `CVSS4.score`) | vecteur CVSS 4.0, KEV / EPSS / exploitation saisis, exposition, criticité, 2 questions inspirées de SSVC, file d'exemple fictive | `tests/prio`, `tests/cvss4`, f6 (648 combinaisons contre `CYPrio`), f7 (étapes), lot0bis, lot0 | v2 (F6, niveau S) | **Améliorer** (visuel) ; calcul intouchable |
| `outil-mdp` | `outil-mdp.js` + `-fr|en.js`, `outil-mdp.css`, `calc-mdp.js` (`CYPass`), `app.js` (`CRACK`, `COMMON`, `dur`, `pwFold`) | estimation, liste courante, phrases de passe | `tests/mdp`, lot0bis, lot0 (« courant » ≠ « conforme ») | v2 + intérieur v1 | **Améliorer** ; zone intérieure à refaire en V3 |
| `outil-labo` | `lab.js` (`LAB_LIST`), `lab-worker.js`, `tool-labo.css`, `anim-outils.js` | 3 étapes (liste, dictionnaire + règles, force brute), Web Worker | lot0 (cohérence MD5 avec l'outil mot de passe), jeux2 | v2 + intérieur v1 | Améliorer ; intérieur à refaire |
| `outil-entetes` | `sectest.js` (`SecHeaders`), `tool-entetes.css`, `anim-pros.js` | lecture et notation des en-têtes, note A+ à F | `tests/sectest`, lot0, jeux3 | v2 + intérieur v1 | Améliorer ; intérieur à refaire |
| `outil-email` | `tool-email.js` (`EmailAuthCore`), `tool-email.css`, `anim-outils.js` | SPF, DKIM, DMARC, note A à F, corrections | lot0 (aucun verdict avant saisie), f6 — **aucun test unitaire du cœur** | v2 + intérieur v1 | Améliorer ; ajouter un test du cœur avant d'y toucher |
| `outil-radiographie` | `tool-radiographie.js` (`MailXray`), `tool-radiographie.css`, `anim-pros.js` | From / enveloppe / signature, résultats SPF-DKIM-DMARC-ARC, trajet, sosies, jamais de feu vert | `tests/radiographie`, lot0, jeux3 | v2 + intérieur v1 | Améliorer ; intérieur à refaire |
| `outil-risques` | `outil-risques.js` (`CY.riskMigrate`), `anim-outils.js` | registre, matrice P×I, risque résiduel, clé `cyber-risques-v1` | `tests/risques`, jeux2 | v2 + intérieur v1 | Améliorer ; matrice à revoir sur mobile |
| `outil-diagnostic` | `diagnostic.js` + `-fr|en.js`, `diagnostic.css` | 20 questions NIST CSF 2.0, 0-4 + « Sans objet », clé `cyber-diag` | f6 (calcul identique), r8 — **aucun test unitaire** | v2 + intérieur v1 | Améliorer (progression par fonction) ; ajouter un test |
| `outil-plan` | `tool-plan.js` + `-fr|en.js`, `tool-plan.css` | 13 questions en 4 étapes, plan d'une page, clé `cyber-plan` (nom d'organisation, téléphones facultatifs) | f6 — **aucun test unitaire** | v2 + intérieur v1 | Améliorer ; ajouter un test |
| `outil-3d` | `outil-3d.js` + `-fr|en.js`, `outil-3d.css`, `scene3d.js`, `vendor/three-r187.min.js` (au clic) | 2 maquettes, vue simple SVG toujours disponible, clé `cyber-3d` | f6, r8 | v2 + intérieur v1 | Améliorer ; 3D toujours au clic (D-03) |
| `outil-hygiene` | `outil-hygiene.js` (`CY.HYGIENE`), `v2/outils-perso.css` | 10 questions (5 domaines × 2), 2/1/0 point, radar SVG, 3 priorités, PNG local, clé `cyber-hygiene` sur choix | f6 | v2 (F6) | Améliorer (visuel) |
| `outil-recuperation` | `outil-recuperation.js` (`CY.RECUP`), `v2/outils-perso.css` | comptes (40 car., refus adresse / numéro / lien), listes fermées, impression, clé `cyber-recup` sur choix | f6 | v2 (F6) | Améliorer (visuel) |

### 2.4 Pratiquer — jeux (gabarit `CY.gpage` / `CY.gend` de `v2/jeu.js`, `v2/jeu.css`)

| Route | Fichiers | Mécanique / données | Tests | État v2 | V3 |
|---|---|---|---|---|---|
| `jeux` | `v2/catalogue.js` | 18 jeux, simulations et détente séparées, filtre par thème | f3, f3b, r6, jeux1-3 | v2 (F3b) | **Refondre** dans l'univers Pratiquer (jeux et défis, simulations) |
| `jeux-pedagogiques` | `v2/catalogue.js` (`fam('edu')`) | `#jeux` ouvert sur la section | r6, f3 | v2 | **Conserver** comme adresse (liens existants), sans page propre |
| `jeux-detente` | `v2/catalogue.js` (`fam('fun')`) | idem | r6, f3b | v2 | Conserver comme adresse |
| `jeu-phishing` | `game-phish.js`, `game-phish-fr|en.js`, `game-phish.css` | 16 messages Débutant, 12 Pro (`qa/cas-check.mjs`), lien fictif révélé, entraînement par thème, « Rejouer mes erreurs », défi par lien en liste blanche | cas, f7, lot0, lot0bis | v2 + intérieur v1 | Améliorer ; défi par lien intouchable |
| `jeu-attaque` | `game-chaine.js` (`CY.CHAINE`) + `-en`, `game-chaine.css`, `data-pratique.js` (`CHAIN`), `scene3d.js` (clic) | 7 étapes Kill Chain, une parade par étape, plan SVG, 3D au clic | jeux1, lot0, lot0bis | v2 + intérieur v1 | Améliorer (simulation) |
| `jeu-config` | `game-config.js` + `-en`, `game-config.css` | 8 configurations, une ligne dangereuse chacune, `cyber-config-record` | jeux1, lot0, lot0bis | v2 + intérieur v1 | Améliorer |
| `jeu-ia` | `game-ia.js` + `-en`, `game-ia.css` | 8 scénarios tirés parmi 14 : autoriser / bloquer / demander, `cyber-ia-record` | f7, nocom2, lot0 | v2 + intérieur v1 | Améliorer |
| `jeu-verifier` | `game-verif.js`, `game-verif-fr|en.js`, `game-ia.css` + `game-verif.css` | 2 niveaux (Vie perso, Travail), 8 tirés parmi 16, procédure notée, erreurs rejouées hors record, `cyber-verifier-record` | cas, jeux1, f7 | v2 + intérieur v1 | Améliorer |
| `jeu-triage` | `game-triage.js` (`PatchTriage`, `CY.TRIAGE`) + `-en`, `game-triage.css` | semaine de 5 jours, 3 corrections + 1 contournement par jour, attaque du soir sur KEV + Internet, EPSS ≥ 50 % → KEV le lendemain | `tests/triage`, jeux3, lot0 | v2 + intérieur v1 | Améliorer (simulation) |
| `jeu-fraude` | `game-fraude.js` (`CY.FRAUDE`) + `-en`, `game-fraude.css` | seul ou duo deux écrans sans connexion, code de 4 signes (23 signes, contrôle), 3 scénarios × 3 répliques, 2/1/0 | f7 | v2 (F7) + intérieur v1 | Améliorer ; code de partie intouchable |
| `jeu-mot` | `game-mot.js` (`CY.MOT.wordOf`) + `-en`, `game-mot.css` | mot du jour = f(date locale), 6 essais, lettres marquées sans la couleur seule, définition chargée en fin | f7 | v2 (F7) + intérieur v1 | Améliorer |
| `jeu-parefeu` | `game-parefeu.js` (`CY.PAREFEU`) + `-en`, `game-parefeu.css` | 3 voies, règle changeante, Chrono (3 vies) / Zen (30 paquets), tour par tour en mouvement réduit | jeux3, f7 | v2 + intérieur v1 | Améliorer |
| `jeu-pixels` | `game-pixels.js` (`PixelsCore`, `CY.PIXELS`) + `-en`, `game-pixels.css` | 12 grilles à solution unique (solveur), clavier, appui long | `tests/pixels`, jeux2 | v2 + intérieur v1 | Améliorer |
| `jeu-mots-meles` | `game-motsmeles.js` (`CY.WORDSEARCH`) + `-en`, `game-motsmeles.css` | 8/10/12 mots du glossaire, directions selon la taille | jeux1, f7 | v2 + intérieur v1 | Améliorer (cases trop petites sur mobile, EXP-15) |
| `jeu-cablage` | `game-cablage.js` + `-en`, `game-cablage.css` | arbre couvrant tiré puis mélangé, 4/5/6, record de coups | lot0, f7 | v2 + intérieur v1 | Améliorer |
| `jeu-cesar` | `game-cesar.js` + `-en`, `game-cesar.css` | manches de 5 messages, moins de tours = plus de points | f7 | v2 + intérieur v1 | Améliorer |
| `jeu-bits` | `game-bits.js` + `-en`, `game-bits.css` | 8 interrupteurs, Zen / Chrono 60 s | lot0, f7 | v2 + intérieur v1 | Améliorer |
| `jeu-morpion` | `games.js` + `games-en.js` | morpion, niveau « Imbattable » (minimax) | lot0, lot0bis, f7 | v2 + intérieur v1 | Améliorer |
| `jeu-serpent` | `games.js` | serpent, record | f7, lot0bis | v2 + intérieur v1 | Améliorer |
| `jeu-code` | `games.js` | casse-code, record | lot0, f7 | v2 + intérieur v1 | Améliorer |
| `jeu-memoire` | `games.js`, `game-memoire.css` | mémoire, record | jeux1, f7 | v2 + intérieur v1 | Améliorer |

Aucune route n'est proposée à la suppression. Univers « simulations et labos » : proposition de rangement à décider au lot 4 (pas de nouvelle donnée dans les fiches avant) : `outil-labo`, `outil-3d`, `jeu-attaque`, `jeu-triage`, `jeu-fraude`, `jeu-verifier`, `jeu-ia`, `jeu-config` (simulations) ; les autres jeux en « jeux et défis ».

---

## 3. Fonctionnalités à préserver absolument

### 3.1 Calculs et règles métier des outils
| Outil | Règle à garder telle quelle | Où | Garde-fous |
|---|---|---|---|
| Vulnérabilités | Score de contexte = CVSS × exposition (1 / 0,75 / 0,5) × criticité (1,2 / 1 / 0,8) + bonus d'exploitation (+1,5 public, +3 actif) ; paliers ≥ 10 P1 (7 j), ≥ 7 P2 (30 j), ≥ 4 P3 (90 j), sinon P4 ; plancher P1 si exploitée ; exploitée + Internet = P0 (24-72 h) ; EPSS ≥ 10 % avance d'un cran sans dépasser P1 ; valeurs manquantes = hypothèse prudente. Règle unique du site (C-4), seuils = politique d'exemple (réserve CISO F6). | `calc-prio.js` | `tests/prio.test.mjs`, `qa/f6-check.mjs` (648 combinaisons), `qa/f7-check.mjs` |
| CVSS 4.0 | Lecture du vecteur et note selon la spécification FIRST (§ 8), écart documenté « Log4Shell variation 1 » | `cvss4.js` | `tests/cvss4.test.mjs` (exemples FIRST + vecteurs de référence) |
| Mot de passe | Estimation qui garde le plus petit des calculs (caractères / phrase de passe `CYPass`), liste courante, temps par algorithme (`CRACK`), « courant » jamais « conforme » | `outil-mdp.js`, `calc-mdp.js`, `app.js` | `tests/mdp.test.mjs`, `qa/lot0-check.mjs`, `qa/lot0bis-check.mjs` |
| Labo | Même ordre de candidats dans le Worker que sur le fil principal (même nombre d'essais) ; MD5 cohérent avec l'outil mot de passe | `lab.js`, `lab-worker.js` | `qa/lot0-check.mjs` |
| En-têtes | Lecture et notation (A+ à F, pas une attestation) | `sectest.js` | `tests/sectest.test.mjs` |
| Email | SPF RFC 7208, DKIM RFC 6376 / 8301 / 8463, DMARC, note A à F, aucun verdict avant saisie, proposition SPF jamais vide | `tool-email.js` | `qa/lot0-check.mjs` ; **pas de test unitaire** |
| Radiographie | Signaux à vérifier, jamais de feu vert | `tool-radiographie.js` | `tests/radiographie.test.mjs` |
| Risques | Matrice, résiduel, lecture des anciens registres (`riskMigrate`, « Transférer » → « Partager ») | `outil-risques.js` | `tests/risques.test.mjs` |
| Diagnostic | 20 questions, 6 fonctions CSF 2.0, 0-4 + « Sans objet », couverture partielle dite (CT-15) | `diagnostic.js` | `qa/f6-check.mjs` (identité du calcul) |
| Plan d'incident | 13 questions, 4 étapes, plan d'une page | `tool-plan.js` | `qa/f6-check.mjs` |
| Hygiène | 10 questions, 2/1/0, 5 domaines, radar, 3 priorités vers le site, aucune comparaison à une population | `outil-hygiene.js` | `qa/f6-check.mjs` |
| Récupération | Aucun secret ; nom de compte refusé s'il ressemble à une adresse, un numéro (≥ 6 chiffres) ou un lien | `outil-recuperation.js` | `qa/f6-check.mjs` |
| 3D | Vue simple toujours disponible ; three.js seulement au clic | `outil-3d.js`, `scene3d.js` | `qa/f6-check.mjs`, `qa/jeux1-check.mjs` (three jamais chargé sans clic) |

### 3.2 Mécaniques des jeux
Voir le tableau § 2.4 : chaque mécanique y est décrite. Points intouchables : défi par lien de Phishing (rien avant `#`, liste blanche, « score non vérifié », jamais sur une partie « erreurs ») ; code de partie de Désamorcez la fraude (aucune connexion) ; mot du jour par date locale ; grilles de Pixels à solution unique ; règle « gravité ≠ priorité » du triage ; aléa rendu déterministe dans les contrôles ; « Rejouer mes erreurs » hors record ; aucun chronomètre dans les notes pédagogiques ; données fictives (D-05, domaines réservés : 56 vérifiés par `qa/cas-check.mjs`).

### 3.3 Contenus
- **16 articles** FR et EN (corps dans `data.js` / `data-en.js`), 16 quiz de 3 questions (`quiz-fr|en.js`), sources sans date inventée.
- **6 fiches mémo** (`memo-fr|en.js`), impression A4.
- **65 termes** du glossaire par langue (`glossaire-fr.js`, `glossaire-en.js`), repérés dans les articles (`glossaire-art.js`), réutilisés par les mots mêlés et le mot mystère.
- **Parcours de 8 étapes** (`parcours.js` : phishing, mdp, mfa, sauvegarde, piratage, fraude, ia, mots).
- Cohérence « Compte piraté » : 8 gestes + préalable « Avant tout : un appareil sain », identiques dans l'article, la fiche et l'Aide (`qa/f5-check.mjs` § 6).
- Fiches descriptives F3 (`v2/fiches.js`) : 52 contenus, 6 thèmes, 3 niveaux, durées ; seule source de l'étiquetage.

### 3.4 Bilinguisme, thèmes, hors ligne, stockage
- FR par défaut, EN complet ; une langue chargée à la fois pour les modules séparés ; parité des clés (`tests/i18n.test.mjs`), cas FR = EN (`qa/cas-check.mjs`).
- Thème appliqué avant l'affichage (sans flash) ; clair par défaut ; sombre et Auto mémorisés.
- Lecture hors ligne des pages déjà ouvertes, page hors ligne, jamais `/apercu/` ni d'autre origine (`qa/pwa-check.mjs`).
- Stockage local seulement, 29 clés décrites, effacement depuis Confidentialité ; toute nouvelle clé : version + lecture validée + ligne dans Confidentialité, dans le même lot.
- Aucune requête hors du site (`qa/reseau-check.mjs`), aucune offre ni prix (`qa/nocom-check2.mjs`), adresse de contact jamais en clair avant le clic (`qa/email-check.mjs`).

---

## 4. Polices, images et illustrations

### Polices (`fonts/`)
| Fichier | Octets | Usage | Chargement |
|---|---|---|---|
| `inter-latin-var.woff2` | 48 368 | interface et lecture | préchargée (`index.html`) |
| `instrument-serif-latin-normal.woff2` | 21 032 | titres (≥ 32 px) | préchargée |
| `instrument-serif-latin-italic.woff2` | 22 128 | aucune page du site : seulement `tools/og/og.html` (rendu de `og.png`) | jamais chargée par le site |
| JetBrains Mono | — | supprimée en v2 (mono du système) | — |

Les polices ne sont pas comptées dans les poids du § 6 (méthode F3-F7) : **+69,4 Ko** à l'accueil pour les deux préchargées (woff2, déjà compressées).

### Images (`images/`, 916 Ko sur disque, 7 PNG et 55 SVG)
- `og.png` (108 777 o) : image d'aperçu des réseaux, une seule pour tout le site.
- Icônes PWA et favicons : `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192/512.png`, `icon-maskable-192/512.png`.
- `accueil.svg` (illustration statique de l'accueil, lot F4, `loading="lazy"`).
- `images/resultat/outil-*.svg` : 12 aperçus de résultat des outils (22 297 o au total), cartes du catalogue Outils.
- **41 illustrations isométriques** (`images/<slug>.svg` d'articles, d'outils et de jeux, 14 à 24 Ko chacune, environ 600 Ko au total) : **plus affichées nulle part dans l'application** depuis F5-F7 (`cover()` d'`app.js` n'a plus d'appelant). Seuls des contrôles les citent encore (`qa/articles-check.mjs` exige leur présence, `qa/pwa-check.mjs` se sert de `jeu-ia.svg`). Le précache ne les prend pas (non citées par `index.html`). À décider au lot 2 : style d'illustration V3, puis suppression des fichiers morts avec adaptation des deux contrôles.

---

## 5. CSS

46 feuilles, 3 couches de jetons qui coexistent :
1. **v1 « Atelier / Fusion »** : `tokens.css` (jetons M0 : `--background`, `--primary`, `--text-primary`…, thèmes light / dark / terminal / auto), chargée à chaque visite ;
2. **alias plus anciens** dans `:root` de `style.css` (`--ink`, `--card`, `--a2`, `--mute`, `--s1…`) : **1 099 emplois dans 27 fichiers** (toutes les feuilles de jeux, d'outils non refaits, `pro.css`, `retours.css`, `static.css`) ;
3. **v2** : `v2/tokens.css`, sous `.v2` seulement (contrôle `qa/f1-check.mjs`).

Les noms se recouvrent (`--bg`, `--line`, `--r`, `--r-pill`, `--ease`, `--accent`, `--surface`, `--danger`, `--focus`) : dans un conteneur `.v2` (zone de jeu, d'outil), `var(--line)` ou `var(--r)` prend la valeur v2 tandis que `var(--card)` ou `var(--a2)` reste v1. Le rendu des zones intérieures dépend donc des deux systèmes à la fois.

### Chargées à chaque visite (Ko gzip, niveau 9)
| Couche | Feuilles | Ko gzip |
|---|---|---|
| v1 | `tokens.css` 1,8 · `ui.css` 3,8 · `style.css` 7,8 · `pro.css` 2,7 · `retours.css` 0,7 · `pwa.css` 0,3 | **17,2** |
| v2 | `v2/tokens.css` 2,9 · `v2/coque.css` 5,3 | **8,2** |

### À la demande (Ko gzip)
v2 : `article.css` 3,4 · `catalogue.css` 2,4 · `lire.css` 2,3 · `outil.css` 2,1 · `palette.css` 1,8 · `vulns.css` 1,7 · `outils-perso.css` 1,6 · `kit.css` 1,4 · `fiche.css` 1,1 · `jeu.css` 1,1 · `aide.css` 1,1 · `composants.css` 4,4.
v1 (intérieurs) : `tool-plan.css` 3,7 · `diagnostic.css` 3,5 · `game-ia.css` 2,9 · `outil-3d.css` 2,1 · `anim-pros.css` 2,0 · 13 feuilles de jeux de 0,8 à 1,9 · `tool-email.css` 1,3 · `tool-entetes.css` 1,3 · `tool-radiographie.css` 1,5 · `anim-outils.css` 1,2 · `outil-mdp.css` 0,8 · `tool-labo.css` 0,6.

### Doublons et incohérences
- **Le kit de composants F1 n'est pas utilisé par les pages** : `v2/composants.css` (`.c-btn`, `.c-card`, `.c-badge`, `.c-chip`, `.c-verdict`, `.c-field`, `.c-tabs`, `.c-empty`, `.c-crumbs`) n'est chargé que sur `#kit`. Les pages ont leurs propres classes parallèles : `.c-cta` / `.c-cta2` (dans `coque.css`, `article.css`, `fiche.css`), `.c-cat-*`, `.c-t6-*`, `.c-g7-*`, `.c-lv` (copie de `.c-level`). Il y a donc deux bibliothèques de composants v2.
- Pied de page (`.foot`), fond décoratif (`.bg`, `.bg-grid`, `.bg-glow`), barre de lecture (`.readbar`), bloc d'avis (`retours.css`) : encore v1, sur toutes les pages.
- Transitions de page dans `style.css` (v1).

---

## 6. JavaScript et poids à l'ouverture

Méthode identique à `qa/f6-check.mjs` et `qa/f7-check.mjs` (§ 10) : gzip niveau 9 de `index.html`, des feuilles et scripts non différés, puis des modules `text/x-lazy` dont `data-routes` correspond à la route (et à la langue), avec leurs `data-css` ; anglais = + `data-en.js`. **Polices et images non comptées.** Ko = 1 000 octets. Script de mesure : `weigh.mjs` hors dépôt (même formule que `opener()` de `qa/f7-check.mjs`).

### Démarrage commun (91,7 Ko gzip)
`index.html` 4,8 · `theme.js` 0,6 · **`data.js` 30,6** · `lazy.js` 2,3 · `ui-text.js` 3,6 · `app.js` 22,0 · `pwa.js` 1,5 · `typo.js` 0,9 · CSS v1 17,2 · CSS v2 8,2.
`data.js` porte les 16 corps d'articles (77 Ko sur 85 Ko de texte) : **sans eux il pèserait 3,4 Ko gzip, soit −27,2 Ko sur chaque page qui n'est pas un article** (TECH-08). En anglais, `data-en.js` (36,0 Ko) s'ajoute à `data.js` : sans corps, 11,4 Ko.

### Par page (Ko gzip, hors polices et images)
| Route | FR | EN | `main` FR |
|---|---|---|---|
| `accueil` | **91,7** | 127,7 | 130,7 |
| `debuter` | 106,9 | 142,9 | 130,7 |
| `aide` | 105,3 | 141,3 | — |
| `articles` | 109,8 | 145,6 | 137,7 |
| `article-reperer-phishing` (et tout article) | **158,8** | 193,4 | 187,2 |
| `fiches` | 121,0 | 156,4 | 141,1 |
| `fiche-compte-pirate` | 111,4 | 146,9 | 141,1 |
| `glossaire` | 114,5 | 149,9 | 144,2 |
| `outils` | 109,8 | 145,6 | 130,7 |
| `outil-vulns` | 134,6 | 170,6 | 166,3 |
| `outil-mdp` | 118,2 | 153,9 | 147,3 |
| `outil-labo` | 118,9 | 154,8 | 158,6 |
| `outil-entetes` | 132,3 | 168,2 | 169,3 |
| `outil-email` | 133,6 | 169,6 | 176,0 |
| `outil-radiographie` | 134,6 | 170,5 | 171,6 |
| `outil-risques` | 112,7 | 148,6 | 145,3 |
| `outil-diagnostic` | 124,4 | 159,6 | 154,2 |
| `outil-plan` | 123,8 | 158,9 | 152,5 |
| `outil-3d` (sans 3D) | 116,3 | 152,0 | 143,7 |
| `outil-hygiene` | 114,7 | 150,7 | — |
| `outil-recuperation` | 113,0 | 149,0 | — |
| `jeux` | 109,8 | 145,6 | 130,7 |
| `jeu-phishing` | 121,5 | 155,5 | 150,2 |
| `jeu-attaque` (sans 3D) | 113,9 | 147,6 | 138,6 |
| `jeu-config` | 110,2 | 149,1 | 139,8 |
| `jeu-ia` | 117,8 | 160,3 | 150,6 |
| `jeu-verifier` | 121,7 | 156,9 | 156,0 |
| `jeu-triage` | 117,7 | 157,0 | 147,6 |
| `jeu-fraude` | 110,7 | 149,8 | — |
| `jeu-mot` | 107,6 | 144,4 | — |
| `jeu-parefeu` | 113,0 | 150,8 | 141,6 |
| `jeu-pixels` | 112,8 | 150,6 | 141,4 |
| `jeu-mots-meles` | 111,1 | 149,3 | 139,9 |
| `jeu-cablage` | 110,2 | 147,0 | 138,1 |
| `jeu-cesar` | 110,6 | 147,7 | 138,9 |
| `jeu-bits` | 108,7 | 145,5 | 136,5 |
| `jeu-morpion`, `-serpent`, `-code`, `-memoire` | 112,4 | 149,7 | 140,3 |
| `a-propos` | 91,7 | 127,7 | 130,7 |
| `contact`, `confidentialite`, `mentions-legales` | 103,9 | 139,9 | 142,6 |
| `kit` | 108,8 | 144,8 | — |

Vue 3D (au clic) : `scene3d.js` 6,3 + three.js 136,5 = **142,8 Ko**. Polices préchargées : +69,4 Ko sur la première page visitée. La v2 est plus légère que `main` sur **chaque** page qui existe des deux côtés (accueil −39,0 Ko, article −28,4 Ko, `debuter` −23,8 Ko) ; `aide`, `kit`, `outil-hygiene`, `outil-recuperation`, `jeu-fraude` et `jeu-mot` n'existent pas sur `main`.

Article (158,8 Ko) = démarrage 91,7 + `article.js` 6,8 + `extras.js` 10,8 + `quiz.js` 3,6 + `quiz-fr.js` 10,3 + `glossaire.js` 5,6 + `glossaire-fr.js` 6,5 + `glossaire-art.js` 2,9 + `parcours.js` 6,7 + `v2/fiches.js` 3,9 + `v2/nav.js` 4,5 + `v2/lire.css` 2,3 + `v2/article.css` 3,4. Budget d'ARCHITECTURE § 7 (« démarrage + ≤ 45 Ko ») : +67,1 Ko, **dépassé** ; quiz et glossaire pourraient arriver après l'affichage (`data-after`).

---

## 7. Ce que la v2 apporte à la V3, et ce qui la contredit

### À réutiliser
- **Mécanique des jetons** (`v2/tokens.css`) : une seule source, 9 tailles, grille de 8 px, rayons 12 / 8, 4 élévations, focus distinct, mouvement réduit, contrôle `qa/f1-check.mjs` qui refuse toute valeur hors jeton et calcule les contrastes ; mécanisme d'accent par espace `data-space` (réutilisable tel quel pour Comprendre / Pratiquer).
- **Fiches descriptives F3** (`v2/fiches.js`) : format, thème, niveau, durée, repères ; catalogues générés, liens croisés `CY.REL`, `CY.pager`. C'est la donnée qui permet les deux univers.
- **Gabarits uniques** : article (F5), outil `CY.tpage` (F6, verdict en premier, mot + icône, 1 à 3 actions), jeu `CY.gpage` / `CY.gend` (F7, « Jouer », fin de partie, « Rejouer mes erreurs »). Ils séparent la structure du visuel : la V3 peut changer le visuel sans toucher aux modules.
- **Palette de recherche** (`search.js`, Ctrl+K, synonymes, commandes), **Aide** (5 situations), **coque** (barre du haut, tiroir, barre du bas, FR/EN visible), **thème sans flash**.
- **Performance** : accueil 91,7 Ko contre 130,7 sur `main`, modules par langue, `data-after`, aucune animation au défilement.
- **Outils neufs** de niveau S (Vulnérabilités, Hygiène, Récupération), deux nouveaux jeux, contrôles F1-F7 (environ 3 250 lignes) et `tools/apercu.mjs`.

### À changer
- **Couleurs** : violet `#7C3AED` → indigo en dégradé (marque, bouton principal, halo) et sarcelle pour Outils / Jeux. La V3 part d'une palette ivoire `#F7F6F2`, encre `#171D29`, bleu `#536BC5` à tester. Mesure : bleu sur ivoire **4,54:1** (AA texte normal, marge quasi nulle), bleu sur blanc 4,91:1, **bleu sur encre 3,44:1 (insuffisant pour du texte en sombre : il faudra une variante claire du bleu)**, encre sur ivoire 15,6:1.
- **Dégradés** (`--grad-violet`, `--halo`, `.c-cta` en dégradé) : à remplacer par des aplats si la V3 le décide.
- **Accent par rubrique** (violet partout, sarcelle sur Outils et Jeux) : à remplacer par l'accent par univers, avec les mêmes `data-space`.
- **Barre latérale** de 256 px avec « Sujet » et rail sur les rubriques : la V3 réorganise par univers ; à revoir au lot 3 (garder le filtre par thème, peut-être hors barre latérale).
- **Trois portes** Lire / Outils / Jeux de l'accueil et rubriques Débuter / Lire / Outils / Jeux / Aide : remplacées par Comprendre / Pratiquer (+ Aide transverse).
- **Thème Terminal** encore proposé : hors de la consigne « clair, sombre, Auto ».
- **Instrument Serif** pour les titres : à confirmer par le benchmark (21 Ko préchargés).
- **Deux bibliothèques de composants v2** (kit F1 inutilisé, classes de pages) : une seule en V3.

---

## 8. Dette et risques

| # | Constat | Risque | Lot V3 |
|---|---|---|---|
| D1 | Couche v1 chargée partout : 17,2 Ko gzip de CSS v1 au démarrage, 1 099 emplois d'alias v1 dans 27 feuilles, recouvrement de noms de variables avec la v2 | rendu incohérent des zones intérieures, impossible de retirer la v1 sans refaire 27 feuilles | 2 (jetons), 6-7 (intérieurs), 8 (retrait) |
| D2 | Kit F1 (`composants.css`) inutilisé, composants dupliqués dans les feuilles de pages | la V3 construirait une troisième bibliothèque | 2 |
| D3 | Corps d'articles dans `data.js` à chaque visite (27,2 Ko gzip évitables), EN paie FR + EN | budget de l'accueil et des catalogues ; les durées (`CY.readMin`) et la recherche lisent les corps | 5 (sortie des corps, durées calculées au build) |
| D4 | Contrôles qui figent l'ancien design : `r1`, `r3`, `r5`, `r6`, `r7` (couche Fusion, en-tête, accueil R5, pages-carrefours) ; `f1` (valeurs violet / sarcelle et contrastes) ; `f2` à `f7` (structure de la coque, classes, nombre de routes) ; `f3`, `f3b`, `f4`, `f5`, `f6`, `f7` **figent la version `202612241900`** et des commits de base | chaque lot V3 devra adapter ou retirer ces contrôles ; risque de supprimer un contrôle de fond (calcul, CSP, réseau) en même temps qu'un contrôle de forme | 2 et chaque lot : séparer contrôles de fond (à garder) et de forme (à remplacer) |
| D5 | Trois outils sans test unitaire du cœur : email, diagnostic, plan | régression silencieuse quand l'intérieur sera refait | 6 (avant toute retouche) |
| D6 | Service worker : précache jusqu'à 80 fichiers dont des modules à la demande, `saveData` ignoré (TECH-04) | données consommées à la première visite | 8 |
| D7 | `?v=` unique à changer dans `index.html` et `404.html`, mélange de versions possible (TECH-21) | page cassée juste après une publication | 8 |
| D8 | `'unsafe-inline'` en `style-src` (TECH-16) | CSP moins stricte | 8 |
| D9 | 41 illustrations mortes (≈ 600 Ko), encore exigées par deux contrôles | poids du dépôt, confusion sur le style | 2 |
| D10 | Pages v1 entières : À propos, Contact, Mentions, Confidentialité, 404, pied de page, bloc d'avis GitHub | incohérence visuelle | 3 |
| D11 | Article au-dessus de son budget (+67,1 Ko pour + 45) | LCP mobile | 5 |
| D12 | `apercu/` de `main` = F6, pas F7 ; aucun aperçu de la V3 sans réponse du propriétaire | revue visuelle sans vrai navigateur | 1 (question ouverte) |
| D13 | Aucune mesure de Core Web Vitals ni capture réelle à ce jour (les positions du premier écran des lots F4-F7 sont des **estimations**) | « fini » non démontré | 2 (outillage de mesure) |
| D14 | Réserves CISO ouvertes : sources KEV / EPSS non rouvertes (F6), service de signalement non cité dans la fraude (F7), homonymes fictifs non recherchés (F7), verrouillage du téléphone sans contenu dédié (F6) | crédibilité | 5 |
| D15 | `theme-color` et `theme.js` encore aux couleurs v1 ; Terminal | barre du navigateur hors palette | 2 |

## 9. Ce qui n'a pas été vu dans ce lot
- Aucun rendu dans un navigateur réel, aucune capture, aucun lecteur d'écran.
- Aucun Core Web Vital mesuré (LCP, INP, CLS) : il faut un navigateur réel ou Lighthouse en local ; aucun chiffre n'est avancé ici.
- Les 13 sites de référence : voir `BENCHMARK.md` (autre agent).

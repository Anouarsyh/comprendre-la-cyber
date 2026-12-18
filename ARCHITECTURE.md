# ARCHITECTURE — « Comprendre la cyber »

État au 18 décembre 2026 (`main` `653a837`). Source principale : audit technique du Lot 0 ([AUDIT.md](AUDIT.md), points 1, 10, 11, 12, 13, 16). Décisions associées : [DECISIONS.md](DECISIONS.md).

## 1. Principes

- **Site statique** servi par GitHub Pages, sans serveur applicatif, sans compilation obligatoire pour fonctionner.
- **Application à une seule page** : `index.html` charge un petit socle, puis chaque route (`#articles`, `#jeu-phishing`, `#outil-vulns`…) est dessinée en JavaScript.
- **Pages statiques** générées pour le référencement et la lecture sans JavaScript (`fr/`, `en/`, `sitemap.xml`, `feed.xml`, `feed-en.xml`).
- **Tout vient du site lui-même** : scripts, styles, polices, images, three.js. Aucun CDN, aucun script tiers, aucun traceur.
- **Bilingue** : français par défaut, anglais chargé à la demande.
- **Aucune bibliothèque** sauf un sous-ensemble de three.js hébergé localement, importé seulement au clic « Vue 3D ».

## 2. Carte des modules

### Chargés à chaque visite (ordre de `index.html`)

| Fichier | Rôle | Ko gzip |
|---|---|---|
| `theme.js` | Thème (Nuit, Jour, Terminal, automatique) appliqué avant l'affichage | 0,5 |
| `data.js` | Métadonnées **et corps** des 16 articles FR (TECH-08 : corps à sortir) | 34,5 |
| `config.js` | Paramètres Supabase (adresse du projet et clé publique) | — |
| `lazy.js` | Chargeur à la demande | 2,6 |
| `ui-text.js` | Textes d'interface FR + EN | 14,2 |
| `app.js` | Routeur, accueil, rubriques, et 3 outils (Risques, Vulnérabilités, Mot de passe) à sortir (TECH-09) | 46,2 |
| `db.js` | Accès Supabase (TECH-02 : à ne charger que pour un classement) | 1,0 |
| `parcours.js` | Parcours « Débuter » | 6,4 |
| `search.js` | Recherche | 6,3 |
| `hero.js` | Animation du haut de l'accueil | 8,1 |
| `pwa.js` | Enregistrement du service worker | 1,7 |
| `typo.js` | Typographie (espaces insécables) | 0,9 |
| CSS : `style.css`, `pro.css`, `retours.css`, `pwa.css` | Styles de base et couche Atelier | 22,4 + 13,0 + 1,0 + 0,4 |

Total code de l'accueil : 163,6 Ko gzip (avec `index.html`).

### Chargés à la demande (`type="text/x-lazy"`)

| Module | Routes ou déclencheur | Ko gzip |
|---|---|---|
| `data-en.js` | langue anglaise | 31,3 |
| `extras.js`, `quiz.js`, `memo.js`, `article.js`, `glossaire.js` | `article-*` (glossaire aussi sur `articles` et `glossaire` ; fiches sur `fiches`, `fiche-*`) | 65,1 ensemble sur un article |
| `cvss4.js` | bibliothèque (`data-lib="cvss4"`), appelée par l'outil Vulnérabilités | 9,4 |
| `games.js` + `game-memoire.css` | morpion, serpent, casse-code, mémoire | 9,5 |
| `game-phish`, `-chaine`, `-config`, `-ia`, `-verif`, `-cablage`, `-cesar`, `-bits`, `-motsmeles`, `-pixels`, `-triage`, `-parefeu` | un jeu chacun | 5,8 à 23,3 |
| `lab.js` (+ `lab-worker.js` en Worker) | `outil-labo` | 12,2 |
| `sectest.js`, `diagnostic.js`, `tool-email.js`, `tool-plan.js`, `tool-radiographie.js`, `outil-3d.js` | un outil chacun | 13,0 à 29,0 |
| `anim-outils.js` | `outil-email`, `outil-vulns`, `outil-labo`, `outil-risques` | 14,1 |
| `anim-pros.js` | `outil-radiographie`, `outil-entetes` | 9,1 |
| `pro.js` | `contact`, `mentions-legales`, `confidentialite` | 12,5 |
| `scene3d.js` + `vendor/three-r187.min.js` | `import()` au clic « Vue 3D » (`jeu-attaque`, `outil-3d`) | 143,7 |

Fichiers non cités par `index.html` mais utilisés : `lab-worker.js` (Worker), `scene3d.js` (import dynamique), `static.css` (pages statiques), `sw.js` (enregistré par `pwa.js`). Aucun fichier mort.

## 3. Conventions

### API `CY` (exposée par `app.js`)
- `CY.route(id, view, init)` : enregistre une route. `view()` renvoie le HTML, `init()` branche les événements après rendu.
- `CY.hooks.push(fn)` : fonction appelée après chaque rendu, avec la route ; les crochets sont triés selon l'ordre des scripts.
- `CY.store.get(clé, défaut)` / `CY.store.set(clé, valeur)` : localStorage en JSON, erreurs absorbées.
- `CY.t(clé)` : texte d'interface dans la langue courante ; `CY.LANG` vaut `fr` ou `en`.
- `CY.esc(texte)` : échappement HTML, **obligatoire** pour toute donnée insérée dans le HTML (y compris une valeur lue dans le stockage).
- `CY.item(id)` : élément du catalogue (article, outil, jeu).
- `CY.addPages(fn)` : un module ajoute ses entrées à la recherche.
- `CY.typo` : typographie partagée (à utiliser au lieu d'une copie locale).
- Modèles à suivre pour un nouveau module : `glossaire.js`, `parcours.js`.

### Chargement à la demande (`lazy.js`)
Une balise inerte dans `index.html` déclare le module :
`<script src="module.js?v=…" type="text/x-lazy" data-routes="…" data-css="…" data-ready="…" data-need="…" data-lib="…" data-lang="…">`
- `data-routes` : routes exactes, ou préfixe terminé par `*` (`article-*`). Une route déclarée reçoit une vue d'attente jusqu'au chargement.
- `data-css` : feuilles de style chargées avec le module.
- `data-ready` : ce que le module crée en s'exécutant (`CY.QUIZ`…) ; s'il existe déjà, rien n'est rechargé.
- `data-need` : besoin hors route (`search` = chargé à l'ouverture de la recherche).
- `data-lib` : bibliothèque appelée par un autre module (`cvss4`).
- `data-lang` : données d'une langue (`en`).

### Version et cache (`?v=`)
- Toutes les balises portent le même `?v=AAAAMMJJHHMM`, à changer à **chaque** publication dans `index.html` et `404.html` (le cache de GitHub Pages dure environ 10 minutes).
- `lazy.js` réutilise le `?v` de la balise pour le module et ses feuilles.
- Limite connue (TECH-21) : GitHub Pages ignore la requête ; une page ouverte avant une publication peut mélanger deux versions. Évolution prévue : noms de fichiers avec empreinte générés par le build (Lot 5).

### Build statique
- `node tools/static/build.mjs` régénère 51 contenus × 2 langues, les sommaires, `sitemap.xml` et les deux flux Atom. À relancer après chaque changement de contenu. Sortie reproductible : relancer sans changement ne modifie aucun fichier.
- Il exige `jsdom` (non déclaré aujourd'hui, TECH-05 : `package.json` de développement prévu au Lot 1).
- Il retire des pages statiques les scripts, formulaires et boutons. Un nouveau module doit vérifier qu'il ne laisse pas de morceaux cassés (ajouter ses classes à la liste de retrait si besoin).

### Stockage local
- Toutes les clés commencent par `cyber-` (27 aujourd'hui), toutes décrites dans la page Confidentialité (`pro.js`). Une clé inconnue au préfixe `cyber-` y apparaît comme « Autre réglage ».
- Pas de cookie, pas de sessionStorage, pas d'IndexedDB.
- Règle pour toute nouvelle clé : un numéro de version et une **fonction de lecture qui valide** (modèle : `riskMigrate`). Une valeur inattendue ne doit jamais casser une page (TECH-17) ni être injectée en HTML (TECH-14).
- Une nouvelle clé est ajoutée à la liste de la page Confidentialité dans le même lot.
- Données personnelles possibles, facultatives et locales : nom d'organisation (`cyber-diag`, `cyber-plan`) et numéros de téléphone (`cyber-plan`).

## 4. Sécurité front-end et CSP

CSP de `index.html` (balise meta) :
`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: <projet Supabase>; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self' <projet Supabase>; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`

- `404.html` et pages statiques : `connect-src 'none'`.
- `'unsafe-inline'` pour les styles reste nécessaire (72 attributs `style=` générés) ; objectif à terme : `el.style.setProperty` (TECH-16).
- `frame-ancestors` est impossible en balise meta.
- Toute nouvelle source doit être ajoutée à la CSP de `index.html` ; la règle du projet est de n'en ajouter aucune hors du site.
- Supabase sera retiré de `img-src` quand l'appel inutile sera supprimé (TECH-02).
- Règles de code : `esc()` partout, aucun `eval`, `new Function` ni `document.write`, aucun `target="_blank"`, liens externes en `rel="noopener"`.
- Vérifié au Lot 0 : aucun secret dans le code ni dans l'historique ; fuzz sans injection (102 routes, 216 saisies, 940 clics).

### three.js
- `vendor/three-r187.min.js` : sous-ensemble construit par `tools/3d/build-three.mjs` (three 0.187.0 et esbuild 0.28.2 épinglés, 25 classes listées dans `three-subset.js`), licence MIT jointe.
- Empreinte SHA-256 du fichier publié : `453d648a45341b688a495209e1e084e7e44c4c858460bb8163931f8fe87f3f00`. À recalculer et comparer en intégration continue (TECH-24).
- Importé seulement au clic « Vue 3D » ; une vue simple (plan SVG) reste toujours disponible.

## 5. PWA et service worker

- `manifest.webmanifest` : icônes 192 / 512 et masquables, `id`, `scope`, `start_url` relatifs.
- `sw.js` : caches `cyber-pages-<version>` (pages, « réseau d'abord », 60 au plus) et `cyber-files-<version>` (fichiers, « cache d'abord », 160 au plus, 5 Mo par fichier). Page hors ligne bilingue sans script. Paramètres inconnus (utm…) jamais gardés. Supabase jamais mis en cache. Anciens caches supprimés à chaque nouvelle version.
- Défaut à corriger au Lot 1 (TECH-04) : le précache prend toutes les balises de `index.html`, y compris les modules à la demande (≈ 652 Ko gzip à chaque publication). Cible : précache ≤ poids de l'accueil ; les modules entrent en cache à leur première ouverture ; respect de `saveData`.
- Les fichiers `.json` ne sont pas couverts par le filtre de fichiers du service worker : c'est une raison de livrer les scénarios des jeux en fichiers `.js`.

## 6. Supabase (description seulement, rien n'est modifié)

- **Usage** : classements publics de trois jeux (serpent, casse-code, mémoire) et une table d'images d'articles (`article_images`) que le site n'utilise pas (couvertures en SVG locaux).
- **Accès** : `config.js` contient l'adresse du projet et la clé publique, publique par conception et protégée par les règles RLS ; un commentaire interdit d'y mettre la clé secrète. `db.js` fait les appels.
- **Schéma** : `supabase/schema.sql` (tables, règle d'insertion ouverte, aucune purge).
- **Protection préparée, non appliquée** : `supabase/protection.sql` (plages de scores plausibles, filtre de liens, limites d'envoi, purge des scores de plus de 90 jours via `pg_cron`).
- **Constats** : appel à chaque visite (TECH-02), promesse de purge non tenue (TECH-01), classements falsifiables (TECH-03).
- **Règle** : la base n'est jamais modifiée par l'équipe. Le code peut cesser l'appel inutile, sur oui du propriétaire du site. Pour les classements, deux options lui sont soumises (voir [BACKLOG.md](BACKLOG.md), A-01).

## 7. Budget de performance (octets transférés, gzip)

Règle : **un lot qui dépasse son budget est refusé.** La mesure compte le code, les polices et les images.

### Poids réel de l'accueil aujourd'hui
| Part | Ko gzip |
|---|---|
| Code (HTML + JS + CSS) | 163,6 |
| Polices : Inter variable 48,4 + Instrument Serif italique 22,1 (préchargées) + JetBrains Mono variable 40,4 (non préchargée) | 110,9 |
| Images | 12,3 |
| **Total** | **≈ 287** |

### Budget retenu (décision 5)
| Type de page | Budget |
|---|---|
| Accueil, tout compris | **≤ 290 Ko aujourd'hui**, objectif **≤ 250 Ko** après nettoyage (TECH-08, 09, 10, 12, 13) |
| Accueil, code seul (cible technique) | ≤ 165 Ko tant que TECH-08 et TECH-09 ne sont pas faits, puis ≤ 130 Ko |
| Article | démarrage + ≤ 45 Ko |
| Jeu simple | démarrage + ≤ 25 Ko |
| **Jeu avancé** | démarrage + moteur ≤ 12 + kit ≤ 6 + scénario ≤ 15 (une seule langue) = **≤ +35 Ko** |
| Outil | démarrage + ≤ 40 Ko |
| Vue 3D | ≤ 150 Ko, **seulement au clic**, jamais au chargement |
| Service worker, première visite | ≤ poids de l'accueil |
| Anglais | 0 Ko de plus que le français (données par langue), cible |
| Image de carte (SVG) | ≤ 15 Ko, `loading="lazy"` |

## 8. Architecture retenue pour les jeux et outils avancés

**Approche A du rapport technique** (décision 3) : un moteur de scénario commun, des scénarios déclaratifs par langue et une boîte à composants partagée, tous chargés à la demande.

- **`scen-engine.js` (≤ 12 Ko)** : machine à états. Un scénario = des nœuds (situation, pièces à examiner : journaux, alertes, email, ticket), des choix, des effets sur des jauges qualitatives, des points par **axe de raisonnement** (priorisation, communication, préservation des preuves, conformité), une explication et des références par choix, des indices progressifs, des fins conditionnelles. Aléa à graine : rejouable et testable. **Aucun chronomètre dans la note.**
- **`kit.js` + `kit.css` (≤ 6 Ko)** : carte de décision, pièce à examiner, HUD, indice, bilan par axe, « recommencer », niveaux, tutoriel facultatif, records validés, mouvement réduit, clavier ; mêmes classes partout.
- **Scénarios en fichiers JS par langue** (`scen-incident-fr.js`, `scen-incident-en.js`) qui appellent `CY.SCEN.add({...})` : chargés par `lazy.js` et mis en cache par le service worker sans changement. Les données réelles (références, dates) portent une date de vérification.
- **Outils** : `tool-kit.js` (assistant en étapes, stockage versionné, export JSON/CSV protégé contre l'injection de formules, impression, copie, effacement confirmé, annonce `aria-live`) et **cœurs de calcul purs** `calc-*.js` testables sous Node, sur le modèle de `cvss4.js` : `calc-prio.js` partagé par l'outil Vulnérabilités, le jeu « Trier les failles » et l'Advanced Triage ; `calc-eol.js` sur un jeu de données statique daté, sans API externe.
- **Tests** : `tests/scenarios.test.mjs` (nœuds atteignables, aucune impasse, chaque choix a une explication et des points, références en https avec date, structure FR = EN, note maximale calculable, aucune note liée au temps). Ces fichiers servent aussi de support de validation au CISO.
- **Ordre** : le moteur est construit **avec Incident Room**, premier jeu avancé. Les jeux existants (`game-ia.js`, `game-verif.js`) n'y migrent **qu'ensuite, sous tests de non-régression**.
- **Comparaison** : l'approche B (jeux autonomes + aides partagées) est plus rapide pour le premier jeu, mais reproduit la duplication constatée (TECH-11), mélange contenu et code (validation CISO et traduction plus lentes) et charge les deux langues. Elle n'est pas retenue.
- **Contraintes** : DOM natif, `<dialog>`, CSS, SVG ; aucune bibliothèque externe ; la 3D reste facultative et au clic.

## 9. Tests

- Aujourd'hui : banc jsdom et contrôles par lot hors dépôt, 7 tests unitaires dans `tests/` (voir [QA-REPORT.md](QA-REPORT.md)).
- Prévu : banc versionné dans `tests/qa/` (Lot 1), tests de calcul par outil (Lot 5), intégration continue GitHub Actions (en attente du propriétaire du site).

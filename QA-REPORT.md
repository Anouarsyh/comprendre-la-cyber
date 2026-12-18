# QA-REPORT — « Comprendre la cyber »

Rapport des tests et contrôles au 18 décembre 2026. Ne figure ici que ce qui a réellement été lancé ou observé.

## 1. Suite de tests (lancée sur la copie de `main` `bd02f7f`, 18 déc. 2026)

### Banc et contrôles par lot (scripts hors dépôt, jsdom)

| Contrôle | Résultat |
|---|---|
| `run.mjs` (banc complet) | ✓ SUCCÈS, aucun échec : **502 vues** (62 routes × 2 langues × 4 thèmes) en 15,4 s ; 4 avertissements non bloquants (faux positifs : import dynamique de `scene3d.js`, `sw.js` enregistré par `pwa.js`, deux `import()` dynamiques) |
| `nocom-check2` (absence de contenu commercial) | TOUT OK (17 ✓) |
| `email-check` | aucune erreur (adresse non affichée en clair, LinkedIn en `rel=noopener noreferrer`) |
| `pc-check` | TOUT OK (47 ✓) |
| `quiz-check` | TOUT OK (65 ✓) |
| `articles-check` | ✓ TOUT OK (109 ✓) |
| `pwa-check` | TOUT OK (86 ✓) |
| `jeux3-check` | TOUT OK (126 ✓) |
| `gl-check`, `memo-check`, `radio-check`, `ux-check` | TOUT OK |

### Tests unitaires versionnés (`tests/`)

| Test | Résultat |
|---|---|
| `cvss4.test.mjs` | 25/25 |
| `i18n.test.mjs` (parité FR/EN de `UI_TEXT`) | 7/7 |
| `sectest.test.mjs` | 19/19 |
| `radiographie.test.mjs` | 22/22 |
| `risques.test.mjs` | 9/9 |
| `triage.test.mjs` | 7 OK |
| `pixels.test.mjs` | 8 OK |

### Build statique
Refait dans une copie temporaire : `fr/`, `en/`, `sitemap.xml`, `feed.xml`, `feed-en.xml` **identiques** aux fichiers publiés (51 contenus × 2 langues).

### Vérifications propres aux audits du Lot 0
- **Navigation** : 61 routes FR et 61 EN sans erreur JS ; 0 lien interne mort ; tout contenu à 2 clics au plus ; 104 pages statiques sans lien mort.
- **Sécurité** : fuzz XSS de 102 passages de route, 216 saisies et 940 clics : aucune injection, 0 `alert()`. Records piégés dans le stockage local : injection sur 4 jeux (TECH-14). Recherche de motifs de secrets dans le code et tout l'historique git : rien.
- **Calculs** : CVSS 4.0 conforme aux exemples du FIRST (15 exemples du test, cas limites) ; estimateur de mot de passe : défaut sur les phrases (CT-01) ; formule de priorité de l'outil Vulnérabilités : 413 combinaisons « exploitée + interne ou isolée » sur 606 en P3 ou P4 (CT-05).
- **Quiz** : bonne réponse = la plus longue dans 41 questions sur 48 (CT-04).
- **Accessibilité** (jsdom et calculs) : 66 contrôles de contraste sur 71 conformes dans les 3 thèmes ; verdict du jeu Phishing non annoncé (EXP-01).
- **Service worker** (vrai `sw.js` exécuté en machine virtuelle) : précache de 52 fichiers ≈ 652 Ko gzip (TECH-04).
- **Réseau au démarrage** : une requête vers Supabase sur chaque page testée (TECH-02).

## 2. Contrôles en ligne par le Maître après publication (18 déc. 2026)

Publication contrôlée : jeux lots 2 et 3 (`bd02f7f`), puis correctif `653a837`.

| Contrôle | Langue et appareil | Résultat |
|---|---|---|
| « Trier les failles » | FR, mobile | Contrôlé, aucun défaut signalé |
| « Pare-feu express » | EN, ordinateur | Contrôlé, aucun défaut signalé |
| « Pixels cachés » | EN, ordinateur | **Défaut trouvé** : indices des lignes et colonnes collés (« 1 1 1 » affiché « 111 ») |
| Outil Vulnérabilités animé | FR, mobile | Contrôlé, aucun défaut signalé |
| Correctif de « Pixels cachés » (`653a837`) | — | Corrigé, publié et **revérifié en ligne** |
| File d'exemple de l'outil Vulnérabilités | — | Confirme CT-05 : « Élévation de privilèges sur les postes, exploitée activement, réseau interne, actif important » classée « P2 · sous 30 jours » |

Cause du défaut de « Pixels cachés » : une règle CSS plus spécifique (`.px-row > span{display:block}`) annulait l'affichage en ligne des en-têtes.

## 3. Ce qui n'est pas testable ici

- **WebGL et vue 3D** : pas de WebGL dans l'environnement ; dans jsdom, l'`import()` dynamique échoue par construction du banc, pas du site.
- **Vrais navigateurs** : temps d'affichage (LCP, interactivité), coût des animations et des observateurs, service worker et hors ligne réels, débordements à 360 px, rendu de la 404.
- **Lecteurs d'écran réels** (NVDA, VoiceOver, TalkBack), zoom 200 %, gestes tactiles, couleurs forcées.
- **Supabase** : état réel de la base (appels interdits).
- **GitHub Pages** : en-têtes réels et durée de cache.
- **Aperçus de partage** sur réseaux et messageries ; indexation.
- Les erreurs « showModal », « createObjectURL », « getContext » vues pendant le fuzz viennent des limites de jsdom, pas du site.

## 4. Plan de tests à venir

| Étape | Contenu | Lot |
|---|---|---|
| Banc dans le dépôt | Scripts versionnés dans `tests/qa/`, chemins relatifs, racine en argument ; `package.json` avec jsdom épinglé en dépendance de développement ; scripts obsolètes retirés | Lot 1 |
| Budget mesuré | Script de poids par route versionné, polices et images comprises ; contrôle « précache ≤ poids de l'accueil » | Lot 1 |
| Règle de priorisation | Tests unitaires de `calc-prio.js` avec cas validés par le CISO (plancher pour toute faille exploitée) | Lot 0-bis |
| Robustesse | Tests de `vulnMigrate()`, des records validés et du routeur (`#constructor`) | Lot 0-bis |
| Scénarios | `tests/scenarios.test.mjs` : nœuds atteignables, aucune impasse, explication et points par choix, références datées, parité FR/EN, aucune note liée au temps | Lot 2 |
| Calculs | Un test par outil et par barème (cœurs purs exposés) ; parité des clés FR/EN de tous les modules | Lot 5 |
| Sécurité | Fuzz XSS et records piégés dans le banc ; contrôle des motifs de secrets ; empreinte de three.js | Lot 5 |
| Quiz et sources | Règle « la plus longue réponse n'est la bonne que dans 50 % des cas au plus » ; échec si une source d'article n'a pas d'URL | Lot 5 |
| Intégration continue | Workflow GitHub Actions à chaque push et PR : syntaxe, tests unitaires, banc jsdom, build à jour (`git diff --exit-code`) | En attente du propriétaire du site |
| Après chaque publication | Contrôle en ligne dans les 15 minutes (QA visuelle), FR et EN, mobile et ordinateur ; testeuse débutante et testeur professionnel avant publication | Tous les lots |

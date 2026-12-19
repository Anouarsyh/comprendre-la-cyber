# AUDIT — « Comprendre la cyber » (Lot 0)

Date : 18 décembre 2026. Base auditée : `main` au commit `bd02f7f` (le commit suivant, `653a837`, ne corrige qu'un affichage de « Pixels cachés »).
Ce document consolide les quatre audits du Lot 0 : technique (Architecte et Ingénieur Front), contenus (CISO, Rédacteur en chef, Relecteur anglais), expérience (Designer, QA visuelle et accessibilité, Analyste visiteurs) et veille (Agent de veille, Agent de recherche).
Rien n'est inventé ici : chaque constat garde l'identifiant de son audit d'origine (`TECH-xx`, `CT-xx`, `EXP-xx`).
Les décisions prises après l'audit sont dans [DECISIONS.md](DECISIONS.md), le plan dans [ROADMAP.md](ROADMAP.md) et [BACKLOG.md](BACKLOG.md).

## Résumé (une page)

**Ce qui va bien.**
- 61 routes en français et 61 en anglais s'affichent sans erreur JavaScript. Aucun lien interne n'est mort.
- La CSP est stricte pour les scripts (`script-src 'self'`, aucun `eval`). Un fuzz de 102 passages de route, 216 saisies et 940 clics n'a trouvé aucune injection.
- Aucun secret dans le code ni dans l'historique git.
- Toute la suite de tests est verte (502 vues contrôlées, contrôles par lot, tests unitaires).
- Le lecteur CVSS 4.0 donne les mêmes notes que les exemples du FIRST.
- L'auto-diagnostic NIST CSF 2.0 utilise des identifiants exacts et dit honnêtement ce qu'il est.
- Les données des jeux sont fictives et présentées comme telles (identifiants DEMO, domaines `.example`).
- Le français et l'anglais sont presque parfaitement à égalité.

**Ce qui est grave (P0).**
- TECH-01 : la page Confidentialité promet un effacement automatique des scores qui dépend d'un script de base de données non appliqué.
- CT-01 : le testeur de mot de passe juge une citation connue « incassable ».
- CT-02 : une date fausse dans un article (Colossus).
- Côté outils, deux règles de priorisation des vulnérabilités se contredisent (TECH-07), et une faille exploitée mais interne peut tomber à « 90 jours » (CT-05, classé P1 par l'audit, traité comme urgent par le cadrage).

**Les gros manques au regard de la mission.**
- Les cartes de jeux et d'outils n'ont ni niveau, ni durée, ni type (EXP-02).
- La recherche ne trouve pas « quiz », « jeu », « EPSS » (EXP-03).
- Les sources des articles n'ont ni lien ni date (CT-03).
- Les quiz se devinent : la bonne réponse est la plus longue 41 fois sur 48 (CT-04).
- La progression est dispersée et ne s'exporte pas (EXP-18).

**Les points techniques importants.**
- Une requête part vers Supabase à chaque visite, pour une fonction inutilisée (TECH-02).
- Le service worker télécharge tous les modules à chaque publication, environ 652 Ko gzip (TECH-04).
- Les tests sont hors dépôt et sans intégration continue (TECH-05).
- Du code de jeu est dupliqué (TECH-11).
- Le poids réel de l'accueil est d'environ 287 Ko gzip avec les polices, et non 163 Ko (TECH-12).

**Ce que la veille apporte.**
- 54 pages ouvertes sur 47 sites ou organismes. Le gratuit est surtout offensif ou demande un compte.
- Un site défensif, centré sur la décision, gratuit, bilingue et sans compte occupe une vraie place libre.
- Dix idées retenues : elles sont réparties dans le [BACKLOG](BACKLOG.md).

### Décompte par priorité

| Audit | P0 | P1 | P2 | P3 | Total |
|---|---|---|---|---|---|
| Technique (TECH) | 1 | 5 | 11 | 10 | 27 |
| Contenus (CT) | 2 | 4 | 7 | 7 | 20 |
| Expérience (EXP) | 0 | 6 | 13 | 6 | 25 |
| **Total** | **3** | **15** | **31** | **23** | **72** |

Les 72 constats comprennent des constats positifs (à garder sous test) : TECH-15, TECH-18, TECH-22, TECH-23, TECH-24, TECH-25, et des parties positives dans plusieurs autres.

Légende. Priorité : P0 grave, à corriger tout de suite ; P1 important ; P2 utile ; P3 finition. Complexité : S (petite), M (moyenne), L (grande).

---

## 1. Architecture et organisation des fichiers

**État.** Architecture statique simple et cohérente : un routeur (`CY.route`), des crochets après rendu (`CY.hooks`), un chargeur à la demande (`lazy.js`). 30 modules sont chargés à la demande ; chaque jeu pèse au plus 23 Ko gzip. Aucun fichier mort. Points faibles : code dupliqué, deux règles de priorisation, `app.js` trop chargé, documentation en retard.

#### TECH-07 · Deux règles de priorisation différentes pour les vulnérabilités
Priorité P2 · Complexité M · Points 1 et 5
- **État** : l'outil Vulnérabilités calcule `cvss × exposition × criticité + exploitation` avec des paliers 10/7/4 (app.js:782-792). Le jeu « Trier les failles » a son propre barème (game-triage.js:33, 127, 139). L'animation des outils redessine la file à partir des données stockées.
- **Problème** : le visiteur peut recevoir deux priorités différentes pour une même faille selon la page. Le futur « Advanced Vulnerability Triage » en ajouterait une troisième.
- **Impact** : confusion pédagogique.
- **Risque** : incohérence technique, maintenance en triple.
- **Solution** : un module unique `calc-prio.js`, règle validée par le CISO et testée, utilisé par l'outil, le jeu et le futur outil de triage.
- **Preuve** : lecture de app.js:782-792 et game-triage.js:33, 127, 139.

#### TECH-09 · app.js embarque trois outils et leurs textes au démarrage
Priorité P2 · Complexité M · Points 1 et 10
- **État** : app.js (1 331 lignes, 46 Ko gzip) contient le routeur et l'accueil, mais aussi les outils Risques, Vulnérabilités et Mot de passe (l. 635-1118) et leurs textes FR/EN (l. 26-112).
- **Problème** : environ 15,7 Ko gzip de code d'outils chargés sur toutes les pages ; fichier difficile à relire (36 lignes de plus de 300 caractères).
- **Impact** : accueil plus lourd que nécessaire.
- **Risque** : conflits de fusion fréquents, car tous les lots touchent app.js.
- **Solution** : extraire `tool-risques.js`, `tool-vulns.js`, `tool-mdp.js` en modules à la demande, en gardant `CY.riskMigrate` exposé pour les tests.
- **Preuve** : `sed -n 635,1118p app.js | gzip -9 | wc -c` → 15 747 o.

#### TECH-10 · pro.css : près de la moitié est du style d'anciennes pages retirées, chargé partout
Priorité P2 · Complexité M · Points 1 et 10
- **État** : pro.css (61,8 Ko, chargé au démarrage) contient encore les styles de pages retirées du site, les styles du glossaire, du quiz et des fiches (modules à la demande), et la couche « Atelier » qui redéfinit des sélecteurs de style.css.
- **Problème** : 108 classes sur 293 ne sont citées nulle part ; environ 27 Ko bruts de règles mortes. 5 sélecteurs sont définis à la fois dans style.css et pro.css : la cascade dépend de l'ordre des fichiers.
- **Impact** : environ 4,4 Ko gzip inutiles sur chaque page.
- **Risque** : réapparition accidentelle d'un style retiré ; cascade difficile à maintenir.
- **Solution** : supprimer les blocs morts ; déplacer les styles du glossaire, du quiz et des fiches dans les feuilles de leurs modules ; fondre la couche Atelier dans style.css, une seule définition par sélecteur.
- **Preuve** : `css-audit.mjs` → 293 classes, 108 jamais citées, 5 sélecteurs en double ; `css-mort.mjs` → gain d'environ 4 360 o gzip.

#### TECH-11 · Moteur « scénario + décision » copié entre deux jeux, aides recopiées partout
Priorité P2 · Complexité M · Point 1
- **État** : 54 lignes identiques dans plusieurs fichiers. game-verif.js reprend de game-ia.js l'en-tête de jeu, la série, le bonus, le rendu des choix et le bilan. `calm()` est redéfini dans 13 fichiers, `typo()` dans 9 (alors que `CY.typo` existe), `shuffle` dans 3, `records()/best()` dans 7. La glue 3D est copiée entre game-chaine.js et outil-3d.js. 28 blocs CSS identiques entre feuilles.
- **Problème** : une correction (accessibilité, barème) doit être faite plusieurs fois.
- **Impact** : comportements qui divergent d'un jeu à l'autre.
- **Risque** : dette croissante avec les jeux avancés.
- **Solution** : un petit kit partagé (`CY.kit` : calm, shuffle, records validés, icône, HUD, bilan, confirmation) chargé à la demande ; classes utilitaires communes ; une fonction 3D commune. Première migration : game-ia et game-verif vers le moteur commun.
- **Preuve** : `js-dupes.mjs` et `css-audit.mjs` (28 blocs identiques).

#### TECH-19 · `#constructor`, `#toString`, `#__proto__` affichent la page d'erreur au lieu de « Page introuvable »
Priorité P3 · Complexité S · Point 1
- **État** : la table des routes est un objet ordinaire ; `ROUTES['constructor']` existe (app.js:1193).
- **Problème** : ces adresses déclenchent une exception et la vue « Cette page n'a pas pu s'afficher ».
- **Impact** : très faible (adresse fantaisiste).
- **Risque** : même défaut possible dans d'autres tables indexées par la route.
- **Solution** : `Object.hasOwn(ROUTES, h)` (ou `Object.create(null)` / `Map`) dans le routeur et les modules concernés.
- **Preuve** : `#constructor` → « TypeError: r[0] is not a function » ; `#__proto__` → erreur aussi dans anim-outils.js.

#### TECH-23 · Les fichiers générés ne sont pas vérifiés automatiquement, mais sont à jour (constat positif)
Priorité P3 · Complexité S · Points 1 et 17
- **État** : `node tools/static/build.mjs` régénère 51 contenus × 2 langues, le plan du site et les flux ; le résultat est identique au dépôt.
- **Problème** : seul un humain pense à relancer le build ; sa dépendance jsdom n'est pas déclarée.
- **Impact** : aucun aujourd'hui.
- **Risque** : pages statiques en retard sur l'application.
- **Solution** : une étape « build puis `git diff --exit-code` » dans l'intégration continue.
- **Preuve** : build refait dans une copie temporaire, `diff -rq` → tout identique.

#### TECH-26 · Documentation technique en retard ; ARCHITECTURE.md absent
Priorité P2 · Complexité S · Point 1
- **État** : le README décrit encore `pro.js` avec des pages retirées ; les conventions (`CY.route`, `CY.hooks`, `data-routes`, `data-ready`, `data-need`, préfixe `cyber-`, `?v=`) sont dispersées dans des commentaires.
- **Problème** : un nouvel agent doit lire le code pour connaître les règles.
- **Impact** : aucun direct.
- **Risque** : erreurs de conception dans les lots jeux et outils.
- **Solution** : [ARCHITECTURE.md](ARCHITECTURE.md) (fait dans ce lot) et correction de la ligne `pro.js` du README.
- **Preuve** : README.md ; `ls *.md` → README.md et A-COMPLETER.md seulement.

---

## 2. Pages et navigation

**État.** 61 routes par langue, tout contenu à 2 clics au plus, aucune page orpheline, fil d'Ariane partout sauf l'accueil, menu « Plus » maniable au clavier, menu mobile de 23 liens. Les manques : métadonnées des cartes, recherche, pied de page mobile, regroupement des pages Outils et Jeux.

#### EXP-02 · Cartes sans objectif, niveau, durée ni type, et aucune donnée pour filtrer
Priorité P1 · Complexité M (données et carte), puis M (filtres) · Points 2 et 8
- **État** : une carte de jeu ou d'outil affiche une image, une icône, un titre, une description de 11 à 31 mots et « Ouvrir ». Les données n'ont aucun champ niveau, durée, domaine ou type. Seule la page Articles a un filtre (catégorie), et 11 articles sur 16 sont dans « Cybersécurité ».
- **Problème** : la mission (7.B et 7.F) demande de filtrer par catégorie, niveau, durée, type et domaine.
- **Impact** : le débutant ne sait pas quel jeu est pour lui, le professionnel ne voit pas ce qui est avancé.
- **Risque** : chaque futur jeu avancé ajoute une carte dans une grille indifférenciée.
- **Solution** : un modèle de carte commun et une table de métadonnées par identifiant (`catalogue.js`), d'abord remplie pour l'existant ; descriptions de 14 mots au plus ; filtres seulement une fois les données remplies.
- **Preuve** : `cards.mjs` → 16 cartes de jeux, 10 d'outils, 16 d'articles, aucune métadonnée de niveau ou de durée.

#### EXP-03 · Recherche : quiz, types, termes du glossaire, contenu des outils et synonymes manquent
Priorité P1 · Complexité M · Point 2
- **État** : search.js indexe les articles, les outils et les jeux (titre et description), et quelques pages. Le champ de mots-clés est vide pour les outils et les jeux. Le glossaire entier est une seule entrée.
- **Problème** (testé en FR et EN) : « quiz » → 0 résultat ; « jeu » → aucun jeu ; « EPSS », « SOC », « ISO 27001 » → la page du glossaire entière ; « PCI DSS » → seulement « Mentions légales » ; « firewall » et « triage » en français → 0 ; « sms bank » en anglais → 0.
- **Impact** : la recherche ne sert ni à retrouver un jeu ou un quiz, ni à aller à une définition.
- **Risque** : elle couvrira mal les futurs jeux.
- **Solution** : indexer chaque terme du glossaire vers `#glossaire/<terme>` ; mettre le type et le domaine dans les mots-clés ; indexer les quiz ; une petite liste de synonymes FR↔EN validée par le CISO ; indexer le chapô de tous les outils et jeux.
- **Preuve** : `search-test.mjs` (FR et EN).

#### EXP-13 · Pied de page mobile : 54 liens dépliés
Priorité P2 · Complexité S · Points 2 et 6
- **État** : le pied de page reprend toutes les listes, soit 54 liens d'environ 31 px de haut sur mobile.
- **Problème** : on fait défiler un long plan du site sous chaque page.
- **Impact** : impression d'un site « chargé », contraire à Atelier.
- **Risque** : aucun.
- **Solution** : sous 600 px, colonnes repliées (`<details>` par rubrique).
- **Preuve** : `crawl.json` → 54 liens dans le pied de page.

#### EXP-19 · Page Outils : 6 groupes pour 10 outils ; page Jeux : 6 pédagogiques contre 10 de détente
Priorité P2 · Complexité S · Points 2 et 8
- **État** : `#outils` montre 6 sections de 1 ou 2 cartes ; `#jeux` montre « Pédagogiques » (6) puis « Détente » (10).
- **Problème** : beaucoup de titres pour peu de contenu ; la détente pèse plus que l'apprentissage.
- **Impact** : il faut faire défiler 6 en-têtes pour voir 10 outils.
- **Risque** : l'arrivée des jeux et outils avancés aggravera la situation.
- **Solution** : outils en 3 groupes ; jeux en 3 familles (« Simulations », « Réflexes », « Détente » repliée en bas) ; puis filtres.
- **Preuve** : `cards.mjs` (liste des groupes).

---

## 3. Articles et qualité des contenus

**État.** 16 articles dans chaque langue, justes sur le fond ; les 21 corrections des revues CISO précédentes sont en ligne. Les chiffres de NIST SP 800-63B rév. 4 (15 caractères pour un mot de passe seul, 8 avec un second facteur) sont conformes. Manquent : liens et dates des sources, quelques sources de chiffres, structure éditoriale complète, alignement de textes après les corrections.

#### CT-02 · Article « histoire du chiffrement » : Colossus « construit en 1944 »
Priorité P0 (contenu faux, correction en 5 minutes) · Complexité S · Points 3 et 14
- **État** : data.js:577 « construit en 1944 Colossus » ; data-en.js:555 « built … in 1944 ».
- **Problème** : la machine a été construite en 1943 et mise en service début 1944. Le quiz, corrigé, dit « entre en service en 1944 » : le quiz et l'article se contredisent.
- **Impact** : une date fausse et deux versions sur le même site.
- **Risque** : crédibilité.
- **Solution** : « Colossus, mis en service en 1944 à Bletchley Park, … », et l'équivalent en anglais.
- **Preuve** : `grep` dans data.js (l. 577) et quiz.js.

#### CT-03 · Les sources des articles n'ont ni lien ni date de consultation
Priorité P1 · Complexité L · Point 3
- **État** : 61 sources en FR (autant en EN), 3 à 5 par article, en texte simple. Aucun article n'a de date « vérifié le ». Le site ne montre que 4 adresses externes au total.
- **Problème** : la mission (section 11) demande titre, organisme, date et lien direct. Certaines sources sont vagues (rapport annuel sans édition ni chiffre repris).
- **Impact** : impossible d'aller lire la source promise par « Sources et pour aller plus loin ».
- **Risque** : contenu invérifiable ; chiffres datés qui vieillissent sans signal.
- **Solution** : chaque source sous la forme `{t, org, date, url, vu}`, affichée comme un lien sans traceur ; un champ `maj` par article ; liens recherchés par l'Agent de recherche, validés par le CISO ; une source dont la page n'a pas été ouverte est retirée ; un contrôle fait échouer le banc si une source n'a pas d'URL.
- **Preuve** : `articles-inv.mjs` → 0 URL pour les 16 articles.

#### CT-06 · Statistiques et faits sans source
Priorité P1 · Complexité S · Point 3
- **État** : « plus de 40 000 [CVE] rien qu'en 2024 » sans source ; « plusieurs grandes entreprises ont été compromises ainsi en 2023 » sans source ; la source Verizon DBIR n'appuie aucune phrase.
- **Problème** : la mission interdit les statistiques non sourcées. La page officielle des métriques du programme CVE ne s'affiche pas sans JavaScript : le chiffre n'a pas pu être confirmé à la source.
- **Impact** : affirmations invérifiables.
- **Risque** : crédibilité.
- **Solution** : source officielle datée pour le chiffre des CVE ; avis officiel ouvert pour 2023, sinon retirer la phrase ; retirer Verizon ou citer une édition et un chiffre.
- **Preuve** : data.js:490 et 436 (et data-en.js) ; page cve.org/about/Metrics ouverte le 18/12/2026, sans chiffre lisible.

#### CT-07 · Structure éditoriale incomplète et articles anciens courts
Priorité P2 · Complexité L · Point 3
- **État** : les articles récents font 752 à 1 058 mots ; 6 articles anciens font 337 à 488 mots. « L'essentiel en 3 points » joue le rôle de « À retenir ».
- **Problème** : aucun article n'a toutes les rubriques de la mission ; « Erreurs fréquentes » n'apparaît qu'une fois, en une phrase.
- **Impact** : articles anciens un peu minces ; pas d'encadré « erreurs fréquentes », très utile aux débutants.
- **Risque** : faible.
- **Solution** : un encadré « Erreurs fréquentes » (3 puces) dans chaque article, d'abord les 6 courts ; enrichir les courts vers 700 à 900 mots sans remplissage ; contrôle automatique du champ.
- **Preuve** : `articles-inv.mjs` (mots et intertitres).

#### CT-08 · Incohérences entre articles, glossaire et fiches après les corrections CISO
Priorité P2 · Complexité S · Point 3
- **État** : l'article sur le phishing dit « Coordonnées bancaires données ? Appelez votre banque », la fiche corrigée ajoute « faites opposition » ; le glossaire (règle 3-2-1) dit « hors ligne ou hors site », la fiche corrigée dit « hors de chez vous, et si possible débranchée » ; le glossaire (TLS) parle encore du « cadenas du navigateur ».
- **Problème** : deux conseils différents pour la même situation.
- **Impact** : le conseil le plus faible reste en ligne.
- **Risque** : faible.
- **Solution** : aligner ces textes sur les formulations validées (FR et EN) ; après chaque correction CISO, un `grep` sur tout le site.
- **Preuve** : data.js:558, glossaire.js:118 et 169.

#### CT-09 · Glossaire « Hachage » : empreinte « unique », stockage des mots de passe simplifié à l'excès
Priorité P2 · Complexité S · Point 3
- **État** : « Calculer une empreinte courte et unique […] Les sites sérieux stockent l'empreinte de votre mot de passe ».
- **Problème** : une empreinte n'est pas unique (collisions possibles, impossibles à provoquer en pratique avec une bonne fonction) ; pour les mots de passe, l'empreinte doit être salée et lente (OWASP : Argon2id d'abord).
- **Impact** : idée fausse « haché = protégé ».
- **Risque** : faible.
- **Solution** : « … une empreinte courte, pratiquement unique, … Les sites sérieux stockent une empreinte salée et volontairement lente à calculer, jamais le mot de passe lui-même. »
- **Preuve** : glossaire.js:172 ; OWASP Password Storage Cheat Sheet (voir [SOURCES.md](SOURCES.md)).

#### CT-11 · Article sauvegarde : obligation RGPD des 72 heures sans sa condition
Priorité P2 · Complexité S · Point 3
- **État** : « le RGPD impose en Europe de prévenir l'autorité de protection des données sous 72 heures ».
- **Problème** : l'article 33 ne l'impose que si la violation présente un risque pour les personnes, et le délai court à partir du moment où l'on en a connaissance. L'outil Plan de réponse le dit correctement.
- **Impact** : obligation présentée trop largement.
- **Risque** : faible.
- **Solution** : reprendre la formulation de l'outil Plan.
- **Preuve** : data.js:477, comparé à tool-plan.js:133.

#### CT-13 · Glossaire : il manque les mots dont les futurs jeux et outils auront besoin
Priorité P2 · Complexité M · Point 3
- **État** : 65 termes, contrôle vert.
- **Problème** : SSVC, EDR, SIEM, indicateur de compromission, faux positif, confinement, éradication, fin de support, support étendu, RTO/RPO, TTP/ATT&CK sont absents. Le mini-glossaire de « Trier les failles » n'est pas relié au glossaire du site.
- **Impact** : des mots inexpliqués dans les nouveaux jeux et outils.
- **Risque** : faible.
- **Solution** : ajouter ces termes (FR et EN, validés CISO) avant le Lot 2 ; relier les mini-glossaires des jeux au glossaire.
- **Preuve** : `gloss.mjs` → 65 termes.

#### CT-17 · Parcours : « les huit emails du jeu » n'est plus exact
Priorité P3 · Complexité S · Points 3 et 4
- **État** : parcours.js:27 et 30. Le niveau Débutant de « Phishing ou pas ? » contient maintenant 13 messages (emails, SMS, QR code, notification de double authentification).
- **Problème** : texte périmé.
- **Impact** : léger.
- **Risque** : aucun.
- **Solution** : « entraînez-vous sur les messages du niveau Débutant ».
- **Preuve** : game-phish.js:278.

---

## 4. Jeux existants et leurs mécanismes

**État.** 16 jeux : 6 pédagogiques (Phishing ou pas, Arrêtez la chaîne d'attaque, Trouvez l'erreur de configuration, Assistant IA sûr ou piégé, Vérifier avant d'agir, Trier les failles) et 10 de détente. La justesse des scénarios est bonne : les 14 scénarios de « Vérifier avant d'agir », les 8 configurations et les 14 scénarios d'« IA piégée » ont été lus en entier, sans erreur. « Trier les failles » est très bien construit (données fictives annoncées, règles simplifiées affichées, comparaison avec un tri par CVSS, tests verts).

#### CT-04 · Quiz : la bonne réponse est presque toujours la plus longue
Priorité P1 · Complexité M · Point 4
- **État** : 16 articles × 3 questions × 3 réponses ; positions des bonnes réponses bien réparties (16/16/16).
- **Problème** : la bonne réponse est la plus longue dans 41 questions sur 48 (85 %).
- **Impact** : le score ne mesure plus la compréhension ; le « 3 sur 3 » qui valide une étape du parcours est faussé.
- **Risque** : faible pour la sécurité, fort pour la pédagogie.
- **Solution** : équilibrer les longueurs ; règle automatique « la plus longue est la bonne dans 50 % des questions au maximum » ; réécriture par le Rédacteur en chef, validation CISO.
- **Preuve** : `quiz.mjs` → 41 / 48.

#### CT-10 · Deux jeux pédagogiques sans référence affichée
Priorité P2 · Complexité S · Point 4
- **État** : « Trier les failles », « Vérifier avant d'agir », « Phishing ou pas ? », « Arrêtez la chaîne d'attaque » et « Pare-feu express » citent leurs sources.
- **Problème** : « IA piégée » et « Trouvez l'erreur de configuration » n'en affichent aucune.
- **Impact** : le joueur ne peut pas aller plus loin.
- **Risque** : faible.
- **Solution** : jeu IA : OWASP Top 10 for LLM Applications et ANSSI (déjà cités dans l'article sur l'injection de prompt) ; jeu de configuration : NIST SP 800-41, RFC 7208 et guides ANSSI. Liens à ouvrir et dater.
- **Preuve** : `grep` dans game-ia.js et game-config.js → aucune ligne de source.

#### CT-18 · Quiz Wi-Fi : « ce que garantit le https… et c'est tout »
Priorité P3 · Complexité S · Point 4
- **État** : quiz.js:84, bonne réponse « personne sur le réseau ne peut lire l'échange », expliquée par « et c'est tout ».
- **Problème** : HTTPS garantit aussi que le site a prouvé son nom ; le nom du site visité reste visible sur le réseau.
- **Impact** : une nuance perdue.
- **Risque** : faible.
- **Solution** : « Que l'échange est chiffré et que le site a prouvé son nom de domaine. Il ne dit pas que le site est honnête. »
- **Preuve** : quiz.js:84 comparé à glossaire.js:169.

#### CT-19 · « Trier les failles » : une faille KEV a toujours une EPSS d'au moins 20 %
Priorité P3 · Complexité S · Point 4
- **État** : le générateur donne aux failles KEV une EPSS de 40 à 97 % ou de 20 à 90 % selon le type.
- **Problème** : le joueur peut croire que KEV et EPSS haute vont toujours ensemble. Le FIRST les présente comme deux signaux à combiner.
- **Impact** : un raccourci mental.
- **Risque** : faible.
- **Solution** : au niveau avancé, au moins une faille KEV à EPSS basse, avec l'explication « déjà exploitée : l'EPSS ne remplace pas le KEV ».
- **Preuve** : game-triage.js:55 et 59 ; page EPSS du FIRST.

---

## 5. Outils existants et leurs calculs

**État.** 10 outils. Vérifiés justes : CVSS 4.0 (exemples du FIRST, cas limites, nomenclature CVSS-B/BT/BE/BTE, échelle qualitative), registre des risques (tests 9/9), Plan de réponse express (RGPD articles 33 et 34 avec la condition de risque, avertissement « pas un avis juridique »), Radiographie d'un email et labo de cassage (références RFC correctes, aucune requête réseau). L'analyseur d'en-têtes suit l'OWASP. L'outil SPF/DKIM/DMARC a un cœur solide. Défauts : estimation des phrases de passe, plancher des failles exploitées, formulations qui peuvent passer pour une attestation.

#### CT-01 · Testeur de mot de passe : une citation connue ou une phrase grammaticale est jugée très forte
Priorité P0 · Complexité M · Point 5
- **État** : à partir de 4 mots d'au moins 3 lettres, le calcul compte chaque mot comme tiré au hasard (Diceware) ; sinon il compte par caractère.
- **Problème** : « je pense donc je suis » repasse au calcul par caractère (mots de 2 lettres) : 123,5 bits, « plus que l'âge de l'univers ». « mon chien adore jouer » vaut 51,7 bits, comme 4 mots tirés au hasard. Les citations et phrases courantes sont parmi les premières choses testées par les logiciels de cassage.
- **Impact** : un débutant peut choisir une citation célèbre en croyant avoir un mot de passe incassable.
- **Risque** : conseil de sécurité faux sur l'outil de l'étape 2 du parcours Débuter.
- **Solution** : compter une phrase par mots dès qu'elle contient des espaces, sans retour au calcul par caractère ; pour une phrase grammaticale, borne basse et avertissement ; quelques citations courantes dans la liste locale.
- **Preuve** : `pwd.mjs` → « je pense donc je suis » 123,5 bits ; « mon chien adore jouer » 51,7 bits.

#### CT-05 · Outil Vulnérabilités : une faille exploitée mais interne peut tomber à « sous 90 jours » ou « à la prochaine maintenance »
Priorité P1 · Complexité S · Point 5
- **État** : `prio()` (app.js:788) calcule CVSS × exposition (internet 1, interne 0,75, isolé 0,5) × criticité, plus un bonus d'exploitation. Seule une faille « exploitée activement + Internet » passe en urgence.
- **Problème** : sur 606 combinaisons « exploitée activement + interne ou isolé », 413 tombent en P3 (90 jours) ou P4 (prochaine maintenance). Cela contredit le jeu « Trier les failles » du même site et la CISA : la BOD 22-01 impose aux agences fédérales américaines de corriger les failles du KEV en deux semaines, sans distinguer Internet et interne.
- **Impact** : un professionnel peut repartir avec une politique qui laisse une faille exploitée en attente pendant 90 jours.
- **Risque** : recommandation contraire aux référentiels.
- **Solution** : plancher « exploitée activement » jamais sous P1 (7 jours), Internet reste P0 ; l'expliquer dans le texte de politique ; test unitaire ; corriger avant de construire l'Advanced Triage.
- **Preuve** : `prio.mjs` → `[5,"interne","important","actif"] => P3` ; 413 / 606. Pages CISA BOD 22-01 et KEV consultées le 18/12/2026.
- **Vérifié en ligne par le Maître le 18 déc. 2026** : sur le site publié, la file d'exemple de l'outil Vulnérabilités classe « Élévation de privilèges sur les postes, exploitée activement, réseau interne, actif important » en « P2 · sous 30 jours ».

#### CT-12 · Analyseur d'en-têtes : la note A+ peut passer pour une attestation, sans référence OWASP affichée
Priorité P2 · Complexité S · Point 5
- **État** : règles conformes à l'OWASP HTTP Headers Cheat Sheet ; en-têtes non évalués annoncés.
- **Problème** : le résumé A+ dit « toutes les protections essentielles sont en place » sans rappeler que la note ne porte que sur les en-têtes collés ; aucune référence affichée. La mission (section 10) interdit de laisser penser qu'un outil certifie.
- **Impact** : un visiteur peut conclure que son site est sûr.
- **Risque** : moyen.
- **Solution** : sous la note, « Cette note ne porte que sur les en-têtes collés. Elle ne dit rien des failles de l'application, du serveur ou des comptes. » ; citer l'OWASP HTTP Headers Cheat Sheet et l'OWASP Secure Headers Project.
- **Preuve** : sectest.js:460 ; `grep -c OWASP sectest.js` → 0.

#### CT-14 · Testeur et labo de mots de passe : « bcrypt (recommandé) » et vitesses de 2022
Priorité P3 · Complexité S · Point 5
- **État** : hypothèses affichées et datées (vol de la base, attaque hors ligne, une carte graphique, mesures de décembre 2022) ; calculs vérifiés ; motifs bien détectés (« P@ssw0rd! » → 15,9 bits).
- **Problème** : « bcrypt, coût 10 (recommandé) » alors que l'OWASP place Argon2id en premier ; vitesses vieilles de 4 ans.
- **Impact** : faible, les ordres de grandeur restent pédagogiques.
- **Risque** : faible.
- **Solution** : « bcrypt, coût 10 (acceptable ; l'OWASP conseille d'abord Argon2id) » ; revoir les vitesses une fois par an avec une mesure publique datée.
- **Preuve** : ui-text.js:74 ; `pwd.mjs`.

#### CT-15 · Auto-diagnostic CSF 2.0 : 4 catégories sur 22 non couvertes, sans que ce soit dit
Priorité P3 · Complexité S · Point 5
- **État** : 18 identifiants exacts (comparés aux 6 fonctions et 22 catégories de NIST CSWP 29) ; avertissements exemplaires.
- **Problème** : GV.OC, GV.OV, PR.IR et RS.AN n'ont pas de question ; le visiteur peut croire que tout le CSF est couvert.
- **Impact** : faible.
- **Risque** : faible.
- **Solution** : « 20 questions couvrent 18 des 22 catégories du CSF 2.0 » ; éventuellement une question RS.AN plus tard.
- **Preuve** : `ref:` de diagnostic.js ; NIST CSWP 29.

#### CT-20 · Outil email : la proposition SPF peut n'autoriser aucun serveur
Priorité P3 · Complexité S · Point 5
- **État** : cœur solide (« +all » en échec, plus de 10 recherches DNS en échec selon la RFC 7208, ptr déconseillé, p=none et pct signalés).
- **Problème** : pour `v=spf1 ptr ~all`, la proposition est `v=spf1 ~all`, qui n'autorise aucun serveur.
- **Impact** : un visiteur pourrait publier la proposition telle quelle et voir ses emails échouer.
- **Risque** : faible.
- **Solution** : quand un mécanisme est retiré sans remplaçant, insérer un marqueur visible (`ip4:VOTRE_ADRESSE`).
- **Preuve** : `email.mjs` → `"suggest":"v=spf1 ~all"`.

---

## 6. Responsive design

**État.** Tableaux transformés en cartes sur mobile, cibles de l'en-tête élargies au toucher, champs en 16 px sur iPhone, sphère masquée sous 600 px. Deux défauts calculés à partir du CSS (à confirmer visuellement).

#### EXP-14 · Titres en chasse fixe à 34 px sur mobile : jusqu'à 6 lignes
Priorité P2 · Complexité S · Points 6 et 7
- **État** : Atelier met `h1` et `h2` en JetBrains Mono, `h1` à `clamp(34px,5vw,60px)`.
- **Problème** : à 360 px, environ 16 caractères par ligne ; titres d'articles de 4 lignes en médiane, 6 au plus.
- **Impact** : l'écran d'ouverture d'un article n'est qu'un titre.
- **Risque** : aucun.
- **Solution** : sous 600 px, `h1` d'article à 26-28 px, ou titres d'articles en Inter.
- **Preuve** : estimation par script (16 caractères par ligne, 6 lignes au plus, médiane 4). À confirmer visuellement.

#### EXP-15 · « Mots mêlés » en 12 × 12 sur téléphone : cases d'environ 23 px, lettres en 11 px
Priorité P2 · Complexité S · Points 6 et 9
- **État** : grille de 12 colonnes, 4 px d'écart, police `clamp(11px,1.9vw,17px)`.
- **Problème** : environ 23,3 px par case à 360 px ; passe de justesse WCAG 2.5.8, loin des 44 px confortables.
- **Impact** : erreurs de toucher en grand format.
- **Risque** : faible.
- **Solution** : sous 480 px, seulement 8 × 8 et 10 × 10, ou 12 × 12 en pleine largeur avec des lettres d'au moins 13 px.
- **Preuve** : calcul à partir de game-motsmeles.css.

---

## 7. Identité visuelle

**État.** L'identité Atelier (encre et une couleur signal, angles vifs) est en ligne avec les thèmes Nuit, Jour et Terminal et le mode automatique. Mais les jeux et outils gardent leurs propres arrondis et blocs de résultat, et des restes de l'ancienne palette survivent.

#### EXP-08 · Badge « Jeu de détente » sous 4,5:1 en Jour, et le rose de l'ancienne palette survit
Priorité P2 · Complexité S · Points 7 et 9
- **État** : `--fam-fun` mélange l'ancien rose `--a3` (jamais redéfini par Atelier) et l'encre ; `.card.fun` garde un halo rose.
- **Problème** : en Jour, le badge (11 px, capitales) est à 4,49:1 ; le rose contredit la palette Atelier.
- **Impact** : étiquette pâle ; la page Jeux a deux identités.
- **Risque** : aucun.
- **Solution** : redéfinir `--a3` dans le bloc Atelier, puis recalculer.
- **Preuve** : `contrast.mjs` → 4,49 pour 4,5 attendu.

#### EXP-12 · Jeux et outils gardent leurs propres arrondis et leurs propres blocs de résultat
Priorité P2 · Complexité L · Point 7
- **État** : Atelier fixe les arrondis par jetons (4 à 10 px), mais les feuilles des jeux et outils écrivent 30 arrondis en dur de 10 à 29 px, et style.css 32 encore. Une quinzaine de composants de résultat et autant de familles de boutons de décision. 30 seuils `@media` différents.
- **Problème** : coins ronds dans un site à angles vifs ; chaque outil présente sa note à sa façon.
- **Impact** : sentiment de « plusieurs sites ».
- **Risque** : dette qui grossit avec les jeux et outils prévus.
- **Solution** : un socle commun avant les jeux avancés (arrondis par jetons, composants « résultat », « décision », « explication ») ; migration au fil des lots ; bloc Atelier fondu dans style.css ; 4 seuils (480, 600, 960, 1180).
- **Preuve** : comptages `grep` par fichier.

#### EXP-17 · Texte alternatif des couvertures d'article générique ; « Pixels cachés » sans illustration
Priorité P2 · Complexité S · Points 7 et 9
- **État** : 16 SVG sur 16, mais l'`alt` vaut « Illustration de l'article : <titre> », soit la répétition du `h1`. « Pixels cachés » est la seule carte de jeu sans image.
- **Problème** : le titre est entendu deux fois, l'image n'est pas décrite (la mission demande des textes alternatifs descriptifs).
- **Impact** : faible, mais visible.
- **Risque** : aucun.
- **Solution** : un `alt` court et descriptif par article écrit par l'Illustrateur (ou `alt=""` si l'image est décorative) ; une illustration pour « Pixels cachés ».
- **Preuve** : pages statiques des articles ; `cards.mjs`.

#### EXP-25 · Textes morts dans l'interface
Priorité P3 · Complexité S · Point 7
- **État** : les textes `paths` (« Je débute / Je protège une entreprise / Je pilote la sécurité ») ne sont plus lus depuis Atelier.
- **Problème** : dette et confusion possible pour les agents.
- **Impact** : aucun.
- **Risque** : reprise à tort.
- **Solution** : les retirer, ou les réutiliser pour le hub des parcours.
- **Preuve** : `grep -n "t('paths')" *.js` → aucun résultat.

---

## 8. Expérience utilisateur

**État.** Le menu mobile s'ouvre sur « Débuter », le bandeau « Débuter » est juste après le haut de page, les ancres de section sont partageables. Mais l'accueil hésite entre deux boutons principaux, le parcours Débuter a une étape trop technique, les quiz et la progression restent cachés.

#### EXP-04 · Les 16 quiz sont invisibles hors du bas de chaque article
Priorité P1 · Complexité S · Points 8 et 2
- **État** : un quiz par article, meilleur score gardé (`cyber-quiz`).
- **Problème** : aucune page ne liste les quiz, aucune carte ne montre « quiz réussi », la recherche ne les trouve pas, l'accueil n'a pas l'appel « Tester mes connaissances ».
- **Impact** : une fonction pédagogique complète reste cachée.
- **Risque** : construire un « nouveau » quiz alors qu'il existe.
- **Solution** : « Quiz · 3 questions » (et « réussi 3/3 ») sur la carte d'article ; filtre Type = Quiz ; lien « Tester mes connaissances » dans la porte « M'entraîner ».
- **Preuve** : quiz.js (16 articles) ; `search-test.mjs` (« quiz » → 0).

#### EXP-05 · Accueil : un bandeau « Nouveau » obscur, deux boutons principaux concurrents, rien pour le profil pro
Priorité P1 · Complexité S · Point 8
- **État** : badge « Nouveau » vers `#jeu-config` avec une phrase technique ; deux boutons pleins orange qui se suivent ; la porte « Me protéger » met en avant l'article passkeys, où la testeuse débutante a décroché ; aucune porte pour le profil professionnel.
- **Problème** : le débutant hésite dès le premier écran ; le pro ne voit pas les outils qui l'intéressent.
- **Impact** : premier écran moins efficace.
- **Risque** : faible ; tout se règle dans les textes et l'ordre.
- **Solution** : un seul bouton plein « Commencer à apprendre » ; badge sur le vrai dernier contenu ou retiré ; fiche « Double authentification et passkeys » à la place de l'article (après avis CISO) ; une ligne discrète « Vous êtes du métier ? Outils pros → ».
- **Preuve** : `dump.mjs` (ordre et libellés de l'accueil) ; retours des testeurs du 18 déc.

#### EXP-06 · Parcours « Débuter » : étape 3 trop technique, textes qui ne suivent plus le jeu
Priorité P1 · Complexité S · Point 8
- **État** : l'étape 3 n'a qu'une ressource, l'article passkeys ; l'étape 1 parle des « huit emails » (13 messages en réalité) ; le jeu affiche « Email 1 sur 13 » même sur un SMS.
- **Problème** : le parcours promet « sans jargon » et mène au contenu le plus technique.
- **Impact** : décrochage à l'étape 3, petite perte de confiance.
- **Risque** : aucun.
- **Solution** : fiche « double-authentification » en première ressource de l'étape 3, article passkeys « pour aller plus loin » ; « les messages du jeu » ; « Message 1 sur 13 ». Validation CISO et Rédacteur.
- **Preuve** : `phish-n.mjs` → « Email 1 sur 13 » ; parcours.js:38 ; memo.js:129.

#### EXP-11 · Le bouton de thème garde l'icône de palette de peinture
Priorité P2 · Complexité S · Point 8
- **État** : icône palette dans index.html:59-61.
- **Problème** : la testeuse débutante ne devinait pas que c'est là qu'on passe du sombre au clair.
- **Impact** : réglage Nuit / Jour / Auto peu trouvé.
- **Risque** : aucun.
- **Solution** : icône clair / sombre dans index.html et 404.html.
- **Preuve** : index.html:59-61 ; retours des testeurs.

#### EXP-18 · Progression dispersée : 3 mécanismes, aucune vue d'ensemble ni export
Priorité P2 · Complexité M · Point 8
- **État** : cases du parcours (`cyber-parcours`), meilleurs scores de quiz (`cyber-quiz`), une quinzaine de records de jeux ; effacement global dans Confidentialité.
- **Problème** : le visiteur ne voit ni ce qu'il a fait ni quoi faire ensuite (mission 7.D).
- **Impact** : pas de sentiment de progression hors du parcours.
- **Risque** : construire un système neuf au lieu de lire les clés existantes.
- **Solution** : une page qui lit les clés existantes, un export JSON, une remise à zéro par catégorie, sans nouvelle collecte.
- **Preuve** : 27 clés `cyber-*` ; pro.js:182-184.

#### EXP-21 · Les 16 articles portent tous « Nouveau »
Priorité P3 · Complexité S · Point 8
- **État** : « Nouveau » = publié il y a moins de 30 jours ; tous datent du 15 au 18 déc.
- **Problème** : une étiquette partout ne signale plus rien.
- **Impact** : faible ; disparaît seul mi-janvier.
- **Risque** : aucun.
- **Solution** : « Nouveau » sur les 3 plus récents, ou une fenêtre de 7 jours.
- **Preuve** : `cards.mjs`.

---

## 9. Accessibilité

**État.** Lien d'évitement, focus sur le `h1` à chaque page, titre d'onglet et `lang` à jour, un seul `h1` par vue, aucun champ sans libellé, aucune image sans `alt`, menu des thèmes au clavier, `prefers-reduced-motion` respecté en CSS et en JS. 25 jeux et outils sur 25 utilisent des boutons natifs ; aucun glisser-déposer obligatoire. Contrastes de texte, liens, boutons et focus conformes dans les 3 thèmes (66 contrôles sur 71). Défauts ci-dessous.

#### EXP-01 · Jeu « Phishing ou pas ? » : le verdict n'est pas annoncé aux lecteurs d'écran
Priorité P1 · Complexité S · Point 9
- **État** : après une réponse, le verdict est inséré dans `#p-fb` et le focus va sur « Email suivant ».
- **Problème** : `#p-fb` n'est pas une région `aria-live` et le bouton n'a pas d'`aria-describedby` (WCAG 4.1.3).
- **Impact** : une personne aveugle n'entend pas si sa réponse était juste. C'est l'étape 1 du parcours Débuter.
- **Risque** : échec d'accessibilité sur la page la plus mise en avant pour les débutants.
- **Solution** : `role="status"` sur `#p-fb` ou `aria-describedby="p-fb"` sur `#p-next` ; vérifier le même schéma dans les autres jeux à décisions.
- **Preuve** : `phish-fb.mjs` → focus sur `p-next`, `aria-describedby: null`, `#p-fb` hors région live.

#### EXP-07 · Thème Terminal : bord des champs à 1,3:1
Priorité P2 · Complexité S · Point 9
- **État** : bords de champs visibles en Nuit (5,43:1) et Jour (3,70:1), mais pas en Terminal.
- **Problème** : 1,31:1, sous le seuil de 3:1 (WCAG 1.4.11).
- **Impact** : dans les outils en Terminal, on devine à peine où taper.
- **Risque** : limité à ce thème.
- **Solution** : une règle de bord pour les champs en Terminal, puis recalcul.
- **Preuve** : `contrast.mjs` → 1,31 ÉCHEC.

#### EXP-09 · Animation du haut de l'accueil sans bouton pause
Priorité P2 · Complexité S · Point 9
- **État** : au-delà de 600 px, le canevas tourne en boucle ; il s'arrête hors écran, onglet caché ou « réduire les animations ».
- **Problème** : sans ce réglage, aucun moyen d'arrêter un mouvement de plus de 5 s (WCAG 2.2.2, niveau A).
- **Impact** : gêne pour les personnes sensibles au mouvement.
- **Risque** : faible.
- **Solution** : un bouton « Mettre en pause / Reprendre » dans la barre de la scène.
- **Preuve** : `grep -n -i pause hero.js` → aucun contrôle.

#### EXP-10 · Glossaire sur mobile : en-tête et index des lettres collés en haut prennent environ 190 px
Priorité P2 · Complexité S · Points 9 et 6
- **État** : en-tête collé (60 px) et index des lettres collé (environ 130 px sur 3 lignes à 360 px).
- **Problème** : 30 % d'un écran de 640 px ; un terme focalisé au clavier peut passer dessous (WCAG 2.4.11).
- **Impact** : glossaire lu dans une fenêtre étroite.
- **Risque** : moyen pour l'accessibilité.
- **Solution** : sous 600 px, index sur une ligne qui défile, ou non collé ; `scroll-padding-top` ajusté.
- **Preuve** : calcul à partir de pro.css (19 lettres en FR, 21 en EN).

#### EXP-20 · Niveaux de titres sautés (h1 → h3)
Priorité P3 · Complexité S · Point 9
- **État** : cartes en `h3` sans `h2` au-dessus sur 8 routes (FR et EN).
- **Problème** : la navigation par titres saute un niveau.
- **Impact** : faible.
- **Risque** : aucun.
- **Solution** : un `h2` visuellement masqué, ou des cartes en `h2`.
- **Preuve** : `crawl.json`.

#### EXP-23 · Mode contraste élevé (couleurs forcées) non prévu
Priorité P3 · Complexité S · Point 9
- **État** : aucune règle `forced-colors` ; rubrique en cours et filtre choisi signalés par ombre ou fond plein.
- **Problème** : en couleurs forcées, ces états deviennent invisibles.
- **Impact** : pour les utilisateurs du contraste élevé.
- **Risque** : aucun.
- **Solution** : `@media (forced-colors: active)` avec soulignement ou contour.
- **Preuve** : `grep -l forced-colors *.css` → aucun fichier. Déduit, non observé.

#### EXP-24 · « Serpent de données » : score et fin de partie non annoncés
Priorité P3 · Complexité S · Point 9
- **État** : canevas étiqueté, pavé de flèches, raccourcis clavier, aucune région `aria-live`.
- **Problème** : l'issue de la partie n'est pas annoncée.
- **Impact** : faible.
- **Risque** : aucun.
- **Solution** : `role="status"` sur la zone de fin et de score.
- **Preuve** : `crawl.json` → aucune région live.

---

## 10. Performances

**État.** 30 modules à la demande, 3D seulement au clic, chaque jeu au plus 23 Ko gzip. Mais le chiffre suivi par l'équipe (environ 163 Ko) ne compte ni les polices ni le service worker. Poids réel de l'accueil : 163,6 Ko de code + 110,9 Ko de polices + 12,3 Ko d'images ≈ 287 Ko gzip.

#### TECH-08 · Le corps des 16 articles est chargé sur toutes les pages
Priorité P2 · Complexité M · Points 10 et 1
- **État** : data.js (démarrage) contient les 16 articles complets ; data-en.js aussi.
- **Problème** : 27,7 Ko gzip sur 34,5 sont des corps d'articles ; en anglais on télécharge les deux langues.
- **Impact** : environ 17 % du code de l'accueil est du texte non lu.
- **Risque** : chaque nouvel article alourdit l'accueil.
- **Solution** : métadonnées dans data.js ; corps dans `articles-fr.js` / `articles-en.js` chargés sur `article-*` et à l'ouverture de la recherche.
- **Preuve** : `part-data.mjs` → corps FR 27 678 o gzip sur 34 457.

#### TECH-12 · Les polices pèsent 40 % de l'accueil et ne sont pas dans le budget suivi
Priorité P2 · Complexité S (mesure), M (sous-ensemble) · Point 10
- **État** : Inter variable 48,4 Ko et Instrument Serif italique 22,1 Ko préchargées ; JetBrains Mono 40,4 Ko non préchargée, découverte tard, utilisée pour de petits libellés.
- **Problème** : budget incomplet ; changement de police visible.
- **Impact** : environ 111 Ko de plus à la première visite.
- **Risque** : décisions prises sur un chiffre partiel.
- **Solution** : compter les polices dans la mesure ; sous-ensemble de JetBrains Mono ou pile système pour les libellés.
- **Preuve** : `poids-routes.mjs` → accueil 163 596 o de code, 110 900 o de polices, 286 777 o au total.

#### TECH-13 · Une page d'article charge 65 Ko de modules, dont les quiz et fiches de tous les articles
Priorité P2 · Complexité M · Point 10
- **État** : sur `article-*`, 5 modules contiennent les données de tous les articles, en FR et en EN ; le glossaire (17,5 Ko) est aussi chargé sur la liste des articles.
- **Problème** : 65,1 Ko gzip par article (environ 365 Ko au total avec les polices), dont environ la moitié dans l'autre langue.
- **Impact** : page la plus lourde du site.
- **Risque** : croît avec chaque article et chaque quiz.
- **Solution** : données découpées par langue (et par article si le volume le justifie).
- **Preuve** : `poids-routes.mjs`.

#### TECH-20 · Deux observateurs de mutations parcourent la page à chaque changement
Priorité P3 · Complexité S · Point 10
- **État** : app.js:1301 relance un `querySelectorAll` sur tout le document à chaque lot de mutations ; typo.js parcourt chaque nœud ajouté.
- **Problème** : travail répété pendant les animations.
- **Impact** : possible saccade sur mobile d'entrée de gamme.
- **Risque** : faible.
- **Solution** : limiter aux nœuds ajoutés ; zones de jeu en `data-notypo` ; mesurer en navigateur réel.
- **Preuve** : lecture du code. Non mesuré.

#### TECH-27 · Le chiffre « poids de l'accueil » suivi par l'équipe et le budget réel
Priorité P2 · Complexité S · Point 10
- **État** : la mesure suivie (environ 163 Ko) ne compte ni polices, ni images, ni service worker ; vue 3D 143,7 Ko à la demande ; anglais +31,3 Ko sur toute page.
- **Problème** : pas de budget par type de page.
- **Impact** : —
- **Risque** : accepter ou refuser un lot sur un indicateur incomplet.
- **Solution** : budget par type de page (voir [ARCHITECTURE.md](ARCHITECTURE.md)), mesuré par un script versionné dans le banc.
- **Preuve** : `poids.sh` → 163 017 o ; `poids-routes.mjs`.

---

## 11. Sécurité front-end

**État.** Bonne base : échappement systématique, aucun `eval`, CSP stricte, three.js hébergé localement, aucun secret. Un seul vrai défaut : des records relus sans échappement.

#### TECH-14 · Des records gardés dans le navigateur sont réinjectés en HTML sans échappement
Priorité P2 · Complexité S · Points 11 et 12
- **État** : games.js (morpion, serpent, casse-code, mémoire) et game-config.js affichent des records lus dans localStorage sans validation.
- **Problème** : une valeur stockée modifiée devient du HTML exécuté. Sur GitHub Pages, tous les sites de projet d'un même compte partagent la même origine, donc le même localStorage.
- **Impact** : aucun en usage normal.
- **Risque** : faible (XSS stockée dépendant d'un autre défaut) ; défense en profondeur à combler.
- **Solution** : lire chaque record avec une validation numérique (kit commun) ou `esc()`.
- **Preuve** : `xss-stockee.mjs` → injections sur jeu-morpion, jeu-code, jeu-memoire, jeu-config (FR et EN) ; aucune autre route sur 47 × 2.

#### TECH-15 · Aucune injection par les champs, l'adresse ou la recherche (constat positif, à garder sous test)
Priorité P2 · Complexité S · Point 11
- **État** : `esc()` utilisé partout ; aucun `eval`, `new Function`, `document.write` ; aucun `target="_blank"` ; liens externes en `rel="noopener"`.
- **Problème** : ce fuzz n'est pas dans le banc.
- **Impact** : aucun.
- **Risque** : régression lors des lots jeux et outils (beaucoup de saisie libre à venir).
- **Solution** : verser `xss-fuzz.mjs` et `xss-stockee.mjs` dans le banc versionné.
- **Preuve** : 102 passages de route, 216 saisies, 940 clics, 0 `alert()`, aucun élément injecté.

#### TECH-16 · CSP : solide pour les scripts, à documenter pour le reste
Priorité P3 · Complexité M · Point 11
- **État** : `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'`, Supabase autorisé en `img-src` et `connect-src` ; pages statiques et 404 en `connect-src 'none'` ; pas de `frame-ancestors` (impossible en balise meta).
- **Problème** : `'unsafe-inline'` pour les styles (72 attributs `style=` générés) ; le site peut être affiché dans un cadre (enjeu faible).
- **Impact** : faible.
- **Risque** : faible.
- **Solution** : garder ; à terme `el.style.setProperty` pour retirer `'unsafe-inline'` ; retirer Supabase de `img-src` si TECH-02 est appliqué.
- **Preuve** : index.html:6 ; 404.html:6 ; 72 `style="`.

#### TECH-24 · three.js hébergé localement : bon choix, empreinte à conserver
Priorité P3 · Complexité S · Points 11 et 1
- **État** : `vendor/three-r187.min.js` (136 Ko gzip), sous-ensemble construit par `tools/3d/build-three.mjs` (versions épinglées, licence MIT jointe), importé seulement au clic « Vue 3D ».
- **Problème** : l'empreinte SHA-256 n'était notée nulle part.
- **Impact** : aucun.
- **Risque** : faible (chaîne d'approvisionnement).
- **Solution** : noter version, commande et empreinte (fait dans [ARCHITECTURE.md](ARCHITECTURE.md)) ; la CI recalcule et compare.
- **Preuve** : `sha256sum vendor/three-r187.min.js`.

#### TECH-25 · config.js ne contient que la clé publique Supabase (constat positif)
Priorité P3 · Complexité S · Point 11
- **État** : adresse du projet et clé publique (publique par conception, protégée par les règles RLS) ; un commentaire interdit la clé secrète. Recherche de motifs de secrets dans le code et tout l'historique git : rien.
- **Problème** : aucun.
- **Impact** : aucun.
- **Risque** : nul aujourd'hui.
- **Solution** : ajouter ce contrôle de motifs à la CI.
- **Preuve** : `git log --all -p | grep` des motifs de secrets → aucune ligne.

---

## 12. Gestion du stockage local

**État.** 27 clés, toutes préfixées `cyber-`, toutes décrites dans la page Confidentialité ; bouton d'effacement avec confirmation ; aucun cookie, sessionStorage ni IndexedDB.

#### TECH-17 · Une donnée stockée d'ancien format peut rendre l'outil Vulnérabilités inutilisable
Priorité P3 · Complexité S · Point 12
- **État** : les failles injectées (`cyber-vulns-injectees`) sont relues sans validation des valeurs.
- **Problème** : une valeur de criticité inconnue fait planter toute la page tant que le visiteur n'efface pas ses données.
- **Impact** : outil cassé chez ceux qui ont des données anciennes.
- **Risque** : moyen lors d'une évolution du bac à sable.
- **Solution** : `vulnMigrate()` testée sur le modèle de `riskMigrate` ; règle générale : chaque clé a un numéro de version et une fonction de lecture qui valide.
- **Preuve** : `vulns-stock.mjs` → « Cette page n'a pas pu s'afficher » (TypeError).

#### TECH-18 · Stockage local : inventaire complet et effaçable (constat positif) ; deux précisions manquent
Priorité P3 · Complexité S · Point 12
- **État** : 27 clés décrites ; données personnelles possibles : nom d'organisation (`cyber-diag`, `cyber-plan`) et numéros de téléphone facultatifs (`cyber-plan`).
- **Problème** : la description de `cyber-plan` ne signale pas les numéros de téléphone ; le bouton n'efface pas la copie hors ligne (caches `cyber-*`).
- **Impact** : information incomplète.
- **Risque** : faible.
- **Solution** : compléter la ligne `cyber-plan` ; supprimer aussi les caches `cyber-*` au clic sur « Effacer ».
- **Preuve** : `grep` des clés ; pro.js:250-292.

---

## 13. Supabase et protection des classements

**État.** Supabase sert à deux choses : les classements publics de trois jeux (serpent, casse-code, mémoire) et une table d'images d'articles. Le script de protection `supabase/protection.sql` est préparé mais, d'après l'équipe, non appliqué. L'état réel de la base n'a pas été vérifié : il est interdit d'appeler le projet.

#### TECH-01 · La page Confidentialité promet un effacement automatique des scores qui n'est pas en place
Priorité P0 · Complexité S · Points 13 et 12
- **État** : pro.js:67 (FR) et 140 (EN) annoncent un nettoyage chaque nuit (scores de plus de 90 jours supprimés, 100 meilleurs gardés). Ce nettoyage n'existe que dans `supabase/protection.sql`, non appliqué ; `schema.sql` seul ne supprime rien.
- **Problème** : la politique de confidentialité décrit une durée de conservation qui n'est pas appliquée.
- **Impact** : un visiteur qui publie un pseudo croit qu'il disparaîtra au bout de 90 jours ; il reste.
- **Risque** : information inexacte dans un document légal (durée de conservation au sens du RGPD) ; perte de confiance.
- **Solution** : décision du propriétaire du site, car la base n'est pas modifiée sans lui : appliquer `protection.sql`, ou corriger le texte tout de suite (« supprimés sur demande »), voire retirer les classements publics (TECH-03).
- **Preuve** : pro.js:67 et 140 ; schema.sql (aucune purge) ; protection.sql §3.

#### TECH-02 · Une requête vers Supabase part à chaque visite, sur chaque page
Priorité P1 · Complexité S · Points 13, 11 et 10
- **État** : db.js est chargé au démarrage et interroge aussitôt la table `article_images`, quelle que soit la page. Les couvertures du site sont des SVG locaux : la table ne sert pas.
- **Problème** : l'adresse IP, le navigateur et l'origine de chaque visiteur partent chez un tiers (Supabase, États-Unis) sans action de sa part. L'en-tête `apikey` ajoute une requête de pré-vérification CORS.
- **Impact** : connexion tierce invisible ; la page Confidentialité dit seulement « il peut aussi se connecter ».
- **Risque** : vie privée (transfert d'IP hors UE à chaque visite) ; dépendance à un service gratuit mis en pause après une semaine d'inactivité.
- **Solution** : supprimer l'appel `article_images` ; ne charger db.js qu'à l'ouverture d'un classement ; reformuler la page Confidentialité ; retirer Supabase de `img-src`. Le changement de code se fait sur oui du propriétaire du site (décision 6 du cadrage).
- **Preuve** : `db-appels.mjs` → une requête `GET …/article_images` sur l'accueil, la Confidentialité, un article, un jeu et un outil.

#### TECH-03 · Classements publics falsifiables et non modérés
Priorité P1 · Complexité S (retrait), M (protection) · Point 13
- **État** : règle d'insertion ouverte ; score calculé dans le navigateur et envoyé tel quel. Sans protection.sql : score de 0 à 10 000 accepté, pseudo libre de 1 à 20 caractères ; un score 0 envoyé à la main est premier à vie pour casse-code et mémoire. Avec protection.sql : plages plausibles, filtre de liens, limites d'envoi.
- **Problème** : même protégé, un score « parfait » reste indiscernable d'un vrai, la limite par pseudo se contourne, un script peut bloquer les vrais joueurs, aucun filtre de mots injurieux.
- **Impact** : classement pollué ou injurieux sur un site pédagogique.
- **Risque** : image du site, modération manuelle permanente, contenu illicite sous le nom du site.
- **Solution** : par ordre de préférence : (1) retirer le classement public et garder les records locaux (règle aussi TECH-01 et TECH-02) ; (2) sinon appliquer protection.sql, pseudos tirés d'une liste fixe, classement affiché seulement à la demande. Décision du propriétaire du site.
- **Preuve** : schema.sql ; db.js:14-16 ; protection.sql §1-2 (lecture). Non testé contre la base.

---

## 14. Version française et version anglaise

**État.** Très bonne égalité : 16 articles dans chaque langue, mêmes slugs et dates, 3 points et autant de sources par article, 48 questions de quiz avec la bonne réponse à la même position, 29 blocs de textes d'interface identiques clé par clé (sauf deux écarts voulus : noms anglais du CSF affichés en FR, et adaptation internationale du Plan de réponse). Traduction bonne, sans calque relevé. La date de Colossus (CT-02) est fausse dans les deux langues.

#### CT-16 · Anglais : orthographe américaine et britannique mélangée
Priorité P3 · Complexité S · Point 14
- **État** : articles surtout en orthographe américaine (organization ×14, behavior) ; interface en britannique (organisation ×56, recognise, defence, analyse, catalogue).
- **Problème** : manque de cohérence.
- **Impact** : léger manque de finition.
- **Risque** : aucun.
- **Solution** : le Relecteur anglais choisit l'orthographe britannique (majoritaire) et harmonise data-en.js, quiz.js et glossaire.js.
- **Preuve** : comptages `grep`.

---

## 15. SEO et partage des contenus

**État.** 104 pages statiques avec `title`, `description`, `canonical`, `hreflang` fr/en/x-default et Open Graph, sans doublon ; plan du site de 105 adresses ; 404 en `noindex`. Pas de `robots.txt`, ce qui est normal pour un site de projet GitHub Pages.

#### EXP-16 · Partage : même image d'aperçu pour 104 pages ; données structurées incomplètes
Priorité P2 · Complexité M · Point 15
- **État** : toutes les pages statiques pointent vers `images/og.png`. JSON-LD présent sur les articles, jeux et outils, absent de 20 pages (accueils statiques, debuter, fiches, glossaire). Pas de `dateModified`.
- **Problème** : un article partagé montre toujours la même vignette.
- **Impact** : partages peu engageants ; pages moins bien comprises par les moteurs.
- **Risque** : aucun (pas de tiers).
- **Solution** : une image 1200 × 630 par article, produite sans moteur de rendu tiers (sinon dessinée par l'Illustrateur) ; JSON-LD complété (`dateModified`, `BreadcrumbList`, `DefinedTermSet`) ; commentaire d'article.js corrigé.
- **Preuve** : `seo.mjs` → une seule image pour 104 pages ; 20 pages sans JSON-LD.

#### EXP-22 · Flux et métadonnées : petits écarts
Priorité P3 · Complexité S · Point 15
- **État** : le sous-titre de feed.xml annonce « les articles, les outils et les jeux », le flux ne contient que les 16 articles ; 25 titres de plus de 65 caractères, 40 descriptions de plus de 170.
- **Problème** : promesse non tenue, extraits tronqués.
- **Impact** : faible.
- **Risque** : aucun.
- **Solution** : corriger le sous-titre ou ajouter les outils et jeux ; descriptions de 160 caractères.
- **Preuve** : `grep -c "<entry>"` → 16 ; `seo.mjs`.

---

## 16. PWA et fonctionnement hors ligne

**État.** Manifeste complet (icônes, `id`, `scope`, `start_url` relatifs), pages en « réseau d'abord » avec page hors ligne bilingue, fichiers en « cache d'abord », caches bornés, Supabase jamais mis en cache, anciens caches supprimés. Défaut principal : le préchargement.

#### TECH-04 · Le service worker télécharge tous les modules « à la demande » à chaque nouvelle version
Priorité P1 · Complexité S (filtre), M (empreintes) · Points 16 et 10
- **État** : `precache()` (sw.js:94-106) met en cache tout `src`/`href` d'index.html, y compris les balises `text/x-lazy`.
- **Problème** : à la première visite puis à chaque publication, 52 fichiers ≈ 652 Ko gzip, dont 30 scripts à la demande ≈ 407 Ko. À l'inverse, les 19 feuilles `data-css`, deux polices et les images ne sont pas préchargées : hors ligne, un jeu jamais ouvert a son script mais pas son style.
- **Impact** : forfait mobile consommé en arrière-plan (8 à 9 publications le 18 déc.) ; jeu sans style hors ligne.
- **Risque** : le budget de performance n'est respecté qu'en apparence.
- **Solution** : précharger seulement ce que l'accueil charge ; laisser les modules entrer en cache à leur première ouverture ; ne plus tout effacer à chaque version (noms avec empreinte, TECH-21) ; respecter `saveData` ; contrôle « précache ≤ poids de l'accueil ».
- **Preuve** : `sw-sim.mjs` (vrai sw.js exécuté en VM) → 52 fichiers ≈ 652 446 o gzip ; `sw-precache.mjs` → 30 scripts ≈ 407 106 o. Non mesuré dans un vrai navigateur.

#### TECH-21 · Versionnage par `?v=` : risque de mélange d'anciennes et nouvelles versions
Priorité P3 · Complexité M · Point 16
- **État** : tous les fichiers gardent leur nom, la version est dans `?v=` ; GitHub Pages ignore la requête ; le service worker prend la main tout de suite.
- **Problème** : une page ouverte avant une publication peut charger un module neuf avec un app.js ancien. Chaque publication invalide tout le cache.
- **Impact** : erreur rare juste après une publication.
- **Risque** : faible à moyen avec de nombreuses publications par jour.
- **Solution** : noms de fichiers avec empreinte générés par le build ; à défaut, regrouper les publications.
- **Preuve** : lazy.js:32-44 ; sw.js:15-17 et 108-119. Non testé en conditions réelles.

#### TECH-22 · PWA et hors ligne : base correcte (constat positif) avec deux manques
Priorité P3 · Complexité S · Point 16
- **État** : voir l'état ci-dessus ; message « hors ligne » prévu pour la 3D.
- **Problème** : précache (TECH-04) ; 404.html ne charge que style.css, sans la couche Atelier (rendu non vérifié) ; manifeste en français seulement.
- **Impact** : faible.
- **Risque** : faible.
- **Solution** : après la fusion d'Atelier dans style.css (TECH-10), la 404 hérite du nouveau style.
- **Preuve** : manifest.webmanifest ; sw.js ; 404.html:16 ; pwa-check « TOUT OK (86 ✓) ».

---

## 17. Tests existants et couverture des fonctionnalités

**État.** Toute la suite est verte (détail dans [QA-REPORT.md](QA-REPORT.md)). Mais le banc est hors dépôt, sans intégration continue, et beaucoup de calculs n'ont pas de test unitaire.

#### TECH-05 · Tests hors dépôt, sans intégration continue, dépendances non déclarées
Priorité P1 · Complexité M · Point 17
- **État** : les 27 scripts QA sont hors dépôt et importent jsdom par un chemin codé en dur ; le build statique exige jsdom, mais le dépôt n'a ni `package.json` ni `.github/` ; seuls les 7 tests unitaires de `tests/` sont versionnés.
- **Problème** : la qualité repose sur un environnement de travail éphémère ; aucun contrôle automatique avant une publication. Des scripts sont obsolètes (liés à des pages retirées) ou en double.
- **Impact** : indirect : une régression peut partir en production si l'environnement est perdu.
- **Risque** : perte du filet de sécurité.
- **Solution** : versionner le banc dans `tests/qa/` (chemins relatifs) ; `package.json` avec jsdom épinglé en dépendance de développement (non servi aux visiteurs) ; un workflow GitHub Actions (vérification de syntaxe, tests unitaires, banc jsdom, build statique à jour) à chaque push et PR ; supprimer les scripts obsolètes. La mise en place de la CI attend une décision du propriétaire du site.
- **Preuve** : pas de dossier `.github` ; build sans jsdom → « Cannot find module 'jsdom' ».

#### TECH-06 · Des calculs d'outils et de jeux n'ont aucun test
Priorité P1 · Complexité L · Point 17
- **État** : tests unitaires pour cvss4, sectest, radiographie, pixels, triage, migration des risques, parité FR/EN de `UI_TEXT`.
- **Problème** : pas de test de calcul pour la priorité de l'outil Vulnérabilités, le score de risque, la force du mot de passe, le labo, l'analyse SPF/DKIM/DMARC (fonctions non exportées), le score CSF, le plan d'incident, les barèmes de 9 jeux ; outil-3d n'a aucun contrôle propre ; les dictionnaires FR/EN des modules ne sont pas comparés.
- **Impact** : un calcul faux passe inaperçu (critère « aucun calcul non vérifié »).
- **Risque** : erreur technique publiée.
- **Solution** : exposer le cœur pur de chaque outil (comme cvss4.js) et écrire un test par outil avec des cas validés par le CISO ; un test générique de parité des clés FR/EN.
- **Preuve** : `grep` des routes dans les scripts QA ; tool-email.js n'exporte rien.

---

## Ce que l'audit n'a pas pu vérifier

- **Navigateur réel** : temps d'affichage, coût des animations et des observateurs, rendu de la 404, service worker réel, débordements à 360 px, hauteurs et coupures de lignes (estimations calculées).
- **WebGL et vue 3D** : pas de WebGL dans l'environnement de test.
- **Lecteurs d'écran réels** (NVDA, VoiceOver, TalkBack), zoom 200 %, gestes tactiles, couleurs forcées.
- **Supabase** : état réel de la base (règles, protection appliquée ou non, contenu de la table d'images, scores présents) ; appels interdits.
- **GitHub Pages** : en-têtes réels, durée de cache, pré-vérification CORS effective.
- **Normes payantes** (ISO/IEC 27005:2022 et 27001:2022) : définition du risque résiduel, options de traitement, nombre de mesures de l'annexe A.
- **NIS 2, article 23** : le texte n'a pas pu être ouvert ; les délais ne doivent pas être affichés en attendant.
- **Chiffres non rouverts un à un** : statistiques de cybermalveillance.gouv.fr 2025, IC3 2025, Gartner (seul le chiffre de 41 % a été confirmé par recherche).
- **Date du guide SSVC de la CISA** et **liste du catalogue KEV** (page en erreur).
- **Aperçus réels** sur réseaux et messageries ; indexation.

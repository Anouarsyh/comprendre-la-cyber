# BACKLOG — « Comprendre la cyber »

Mis à jour le 18 décembre 2026 (Lot 0). Ordre des lots fixé par le cadrage du Maître : voir [ROADMAP.md](ROADMAP.md) et [DECISIONS.md](DECISIONS.md).
Chaque constat d'audit cité (`TECH-xx`, `CT-xx`, `EXP-xx`) est détaillé dans [AUDIT.md](AUDIT.md). « V1 » à « V10 » renvoient aux 10 meilleures idées de la veille (liste en fin de document).

**Légende**
- Valeur : profils concernés. **D** débutant, **E** étudiant ou passionné, **P** professionnel IT ou cybersécurité.
- Priorité : P0 grave · P1 important · P2 utile · P3 finition.
- Complexité : S petite · M moyenne · L grande · XL très grande (en plusieurs étapes).
- Statut : À faire · En cours · Fait · En attente du propriétaire du site.
- Toute ligne qui touche un contenu de cybersécurité passe par la chaîne de validation éditoriale et le feu vert écrit du CISO (décision 7).

---

## Déjà fait (en ligne avant le Lot 0)

| ID | Titre | Source | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|
| F-01 | Maquette « Atelier » : accueil allégé (Débuter, 3 portes, à la une), menu regroupé sous « Plus », palette encre + signal (`c31b969`) | Revue design | D E P | — | L | Fait |
| F-02 | Jeux lot 1 : « Vérifier avant d'agir », « Mots mêlés cyber », chaîne d'attaque en plan SVG + vue 3D au clic, flip du Mémoire (`d2e3998`) | Proposition jeux | D E | — | L | Fait |
| F-03 | Jeux lots 2 et 3 : outils réactifs, « Pixels cachés », « Trier les failles », « Pare-feu express », trajet animé de la Radiographie, Confidentialité complétée (`bd02f7f`) | Proposition jeux | D E P | — | L | Fait |
| F-04 | Correctif en ligne : indices « 1 1 1 » collés dans « Pixels cachés » (`653a837`, revérifié en ligne) | Contrôle après publication | D | — | S | Fait |
| F-05 | Lot 0 : audit, feuille de route, backlog, architecture, décisions, rapport QA et sources (ce lot) | Mission §4, §16 | — | — | M | Fait |

---

## Lot 0-bis — Corrections urgentes

Préparé sur une branche, publié sur oui du propriétaire du site (décision 1).

| ID | Titre | Source | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|
| 0B-01 | Corriger la page Confidentialité : ne plus promettre un effacement automatique des scores non appliqué | TECH-01 | D E P | P0 | S | En cours |
| 0B-02 | Arrêter l'appel Supabase à chaque visite (db.js chargé seulement pour un classement), reformuler la Confidentialité (code publié sur oui du propriétaire, décision 6) | TECH-02 | D E P | P1 | S | En cours |
| 0B-03 | Testeur de mot de passe : phrases comptées par mots, avertissement « phrase qui a un sens ou citation », citations courantes ajoutées | CT-01 | D E | P0 | M | En cours |
| 0B-04 | Colossus « mis en service en 1944 » (FR et EN) | CT-02 | D E | P0 | S | En cours |
| 0B-05 | Une seule règle de priorisation `calc-prio.js`, validée CISO et testée, pour l'outil et le jeu | TECH-07, décision 4 | E P | P2 (urgent par décision) | M | En cours |
| 0B-06 | Plancher : une faille exploitée activement ne descend jamais sous P1, quelle que soit l'exposition ; texte de politique expliqué ; test unitaire | CT-05 | P | P1 | S | En cours |
| 0B-07 | « Trier les failles » : au moins une faille KEV à EPSS basse au niveau avancé, avec explication | CT-19 | E P | P3 | S | En cours |
| 0B-08 | Sources ou retrait des statistiques non sourcées (CVE 2024, compromissions 2023, Verizon) | CT-06 | D E P | P1 | S | En cours |
| 0B-09 | Aligner articles, glossaire et fiches sur les formulations validées (opposition bancaire, 3-2-1 débranchée, cadenas) | CT-08 | D | P2 | S | En cours |
| 0B-10 | RGPD 72 h avec sa condition dans l'article sauvegarde | CT-11 | D E | P2 | S | En cours |
| 0B-11 | Parcours : « les messages du niveau Débutant » au lieu de « huit emails » | CT-17 | D | P3 | S | En cours |
| 0B-12 | Quiz Wi-Fi : HTTPS chiffre et prouve le nom du site, ne dit pas que le site est honnête | CT-18 | D | P3 | S | En cours |
| 0B-13 | Outil email : marqueur visible quand la proposition SPF n'autorise plus aucun serveur | CT-20 | P | P3 | S | En cours |
| 0B-14 | Records locaux validés avant affichage (morpion, serpent, casse-code, mémoire, configuration) | TECH-14 | D | P2 | S | En cours |
| 0B-15 | `vulnMigrate()` testée : une donnée stockée d'ancien format ne casse plus l'outil | TECH-17 | P | P3 | S | En cours |
| 0B-16 | Routeur : `Object.hasOwn` pour `#constructor`, `#__proto__`… | TECH-19 | — | P3 | S | En cours |
| 0B-17 | « Phishing ou pas ? » : verdict annoncé aux lecteurs d'écran ; même contrôle sur les autres jeux à décisions | EXP-01 | D | P1 | S | En cours |

---

## Lot 1 — Expérience et fondations techniques

| ID | Titre | Source | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|
| L1-01 | Table de métadonnées `catalogue.js` (type, domaine, niveau, durée, interaction, objectif, prérequis) remplie pour l'existant | EXP-02, mission §7.F | D E P | P1 | M | À faire |
| L1-02 | Modèle de carte commun (4 lignes : type · domaine, titre, une phrase, niveau · durée · interaction + état local) | EXP-02, idée « carte normalisée » de la veille | D E P | P1 | M | À faire |
| L1-03 | Filtres repliés (niveau, durée, interaction, domaine, Type = Quiz), une fois les données remplies | EXP-02, mission §7.B | D E P | P1 | M | À faire |
| L1-04 | Recherche : termes du glossaire, types, quiz, chapôs de tous les outils et jeux, synonymes FR↔EN validés CISO | EXP-03 | D E P | P1 | M | À faire |
| L1-05 | Quiz visibles : mention sur la carte d'article, lien « Tester mes connaissances » dans « M'entraîner » | EXP-04, mission §7.A | D E | P1 | S | À faire |
| L1-06 | Accueil : un seul bouton plein « Commencer à apprendre », badge sur le vrai dernier contenu, ligne discrète pour les pros | EXP-05, mission §7.A | D P | P1 | S | À faire |
| L1-07 | Parcours Débuter : fiche double authentification à l'étape 3, « Message 1 sur 13 » | EXP-06 | D | P1 | S | À faire |
| L1-08 | Pages Outils (3 groupes) et Jeux (Simulations, Réflexes, Détente repliée) | EXP-19 | D E P | P2 | S | À faire |
| L1-09 | Moteur de parcours et hub `#parcours` (Je découvre, J'apprends, Je pratique au travail ; un parcours n'apparaît qu'avec au moins 4 étapes réelles) | Mission §7.C, proposition UX, idée « parcours par métier » de la veille | D E P | P2 | M | À faire |
| L1-10 | Socle visuel commun : arrondis par jetons, composants « résultat », « décision », « explication » | EXP-12 | D E P | P2 | L | À faire |
| L1-11 | Pied de page mobile replié par rubrique | EXP-13 | D | P2 | S | À faire |
| L1-12 | Icône clair / sombre pour le bouton de thème | EXP-11 | D | P2 | S | À faire |
| L1-13 | « Nouveau » réservé aux 3 contenus les plus récents | EXP-21 | D | P3 | S | À faire |
| L1-14 | Retirer ou réutiliser les textes `paths` morts | EXP-25 | — | P3 | S | À faire |
| L1-15 | Glossaire complété pour les jeux et outils à venir (SSVC, EDR, SIEM, IOC, faux positif, confinement, éradication, EOL/EOS, support étendu, RTO/RPO, TTP/ATT&CK) | CT-13 | D E P | P2 | M | À faire |
| L1-16 | Service worker : précharger seulement l'accueil, modules en cache à la première ouverture, respect de `saveData`, contrôle « précache ≤ accueil » | TECH-04 | D E P | P1 | S | À faire |
| L1-17 | Banc de tests versionné dans `tests/qa/`, chemins relatifs, `package.json` avec jsdom épinglé (développement seulement) ; scripts obsolètes retirés | TECH-05 | — | P1 | M | À faire |
| L1-18 | Budget de performance mesuré par un script versionné, polices et images comprises | TECH-27, TECH-12 (mesure), décision 5 | D E P | P2 | S | À faire |
| L1-19 | Documentation : ARCHITECTURE.md (fait au Lot 0), ligne `pro.js` du README à corriger | TECH-26 | — | P2 | S | En cours |

---

## Lot 2 — Jeux avancés

Architecture : approche A, moteur de scénario commun construit avec Incident Room (décision 3).

| ID | Titre | Source | Existant à faire évoluer (ne pas reconstruire) | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|---|
| L2-01 | Moteur de scénario `scen-engine.js` + kit `kit.js` / `kit.css` (carte de décision, pièce à examiner, HUD, bilan par axe, recommencer, niveaux, tutoriel facultatif, records validés, mouvement réduit, clavier) + `tests/scenarios.test.mjs` | TECH-11, rapport technique (approche A) | Logique « scénario + choix + explication + bilan » de game-ia.js et game-verif.js ; génération à graine de game-triage.js | D E P | P1 | M | À faire |
| L2-02 | Indices à paliers (où regarder, quoi comparer, réponse expliquée) et premier passage guidé facultatif, dans le kit | V6, mission §5 règles communes | Mini-glossaire et explications de « Trier les failles » | D E P | P1 | M | À faire |
| L2-03 | Entreprise fictive « fil rouge » : une PME inventée, une dizaine d'actifs avec responsables (fonctions, jamais de noms réels), fiche « l'entreprise en une page » | V4 | Données fictives de game-triage.js (actifs, identifiants DEMO) | D E P | P1 | M | À faire |
| L2-04 | **Jeu 1 — Cyber Incident Room** : cellule de crise, 10 phases regroupées en 4 actes, budget d'heures, vérifications à choisir, événements à graine, 3 jauges qualitatives (continuité, preuves, confiance), bilan RETEX imprimable. Étape A : moteur + scénario rançongiciel. Étape B : compte privilégié compromis, fuite de données, mode animateur | Mission §5 jeu 1, V1 | tool-plan.js (qui prévenir, points faibles, impression) ; article sauvegarde « La première heure d'un incident » ; outil-3d.js (6 étapes du rançongiciel validées) ; game-chaine.js (lien étape → parade) | D E P | P1 | XL | À faire |
| L2-05 | **Jeu 2 — SOC Analyst** : file d'alertes, dossier de 3 à 4 mini-tables fictives filtrables, décision justifiée par les lignes cochées, escalade qui coûte de la « disponibilité N2 », niveaux Débutant / Intermédiaire / Avancé, aucun bonus de vitesse | Mission §5 jeu 2, V2 | tool-radiographie.js (email suspect = alerte classique) ; moteur de game-ia / game-verif ; niveaux Débutant / Pro de game-phish.js | D E P | P1 | L | À faire |
| L2-06 | **Jeu 3 — Vulnerability Management Challenge** : mode « portefeuille » de « Trier les failles » (15 failles DEMO sur l'entreprise fil rouge, classement comparé à une référence argumentée ligne par ligne), arbre de décision pédagogique inspiré de SSVC, 3 cartes « piège » | Mission §5 jeu 3, V5, décision 2 | game-triage.js (générateur déterministe, simulation, stratégies, tests) ; cvss4.js ; `calc-prio.js` du Lot 0-bis | E P | P1 | L | À faire |

---

## Lot 3 — Outils professionnels

| ID | Titre | Source | Existant à faire évoluer (ne pas reconstruire) | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|---|
| L3-01 | Kit d'outil `tool-kit.js` : assistant en étapes, stockage versionné avec lecture qui valide, export JSON/CSV (protégé contre l'injection de formules), impression, copie, effacement confirmé, annonce `aria-live` | Rapport technique (approche A) | Fonctions recopiées de tool-plan.js et diagnostic.js ; export CSV du registre des risques | P | P1 | M | À faire |
| L3-02 | **Outil 1 — Advanced Vulnerability Triage** : saisie CVE, CVSS (avec nomenclature), EPSS avec sa date, KEV, exposition, criticité, environnement, correctif ; même arbre que le jeu ; import CSV local ; export ; « modèle du site, pas une note officielle » | Mission §6 outil 1, V5, décision 2 | L'outil Vulnérabilités actuel (calculateur, lecture de vecteur CVSS, parcours d'une faille, file d'attente) devient l'Advanced Triage | P | P1 | M | À faire |
| L3-03 | **Outil 2 — EOL / EOS Lifecycle Analyzer** : terme de l'éditeur puis catégorie neutre du site ; support étendu jamais présenté comme standard ; petit jeu de données daté vérifié sur les pages des éditeurs ; aucun appel d'API | Mission §6 outil 2, idée « cycle de vie » de la veille | Article « mettre à jour ses appareils » ; question pr3 de l'auto-diagnostic ; registre des risques pour inscrire le risque d'obsolescence | P | P1 | M | À faire |
| L3-04 | **Outil 3 — Incident Response Playbook Builder** : choix du type d'incident (rançongiciel, compte piraté, fuite, fraude au virement), premières actions, rôles par fonction, confinement défensif, plan exportable ; kit d'exercice de table d'une heure (scénario, 3 modules, questions, fiche de retour d'expérience) | Mission §6 outil 3, V7, décision 2 | tool-plan.js presque entièrement (champs, tableau « qui prévenir », points faibles, impression, version EN internationale) ; articles compte piraté, fraude au président, sauvegarde, faux conseiller bancaire | D P | P1 | M | À faire |

---

## Lot 4 — Progression locale et gamification

| ID | Titre | Source | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|
| L4-01 | Page « Mon carnet » qui lit les clés existantes (parcours, quiz, records) : contenus faits, jeux réussis, prochaine étape suggérée, un seul bouton « Continuer » | EXP-18, V3, mission §7.D | D E P | P2 | M | À faire |
| L4-02 | Export et import JSON avec numéro de schéma et validation stricte ; remise à zéro par catégorie ; rien n'est envoyé | V3, décision 8 | D E P | P2 | M | À faire |
| L4-03 | Badges de compétence à critère visible (« sait distinguer gravité et urgence ») et badges de persévérance (« a refait un scénario après une erreur ») ; ni points sans signification, ni classement | Veille §D, mission §7.D | D E | P2 | S | À faire |
| L4-04 | Parcours adaptatifs : prochaine étape suggérée selon ce qui est fait ; « Lu » seulement par une action du visiteur | Mission §14 lot 4, proposition UX | D E P | P2 | M | À faire |
| L4-05 | Micro-exercice du jour choisi par la date locale (aucun appel réseau), banque de 30 situations, compteur de jours pratiqués sans série culpabilisante | V8 | D E P | P3 | S (mécanique) + M (banque) | À faire |
| L4-06 | Confidentialité : signaler les numéros de téléphone facultatifs de `cyber-plan` ; « Effacer » supprime aussi les caches `cyber-*` | TECH-18 | D E P | P3 | S | À faire |

---

## Lot 5 — Qualité et optimisation

| ID | Titre | Source | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|
| L5-01 | Sources des articles avec titre, organisme, date, lien et « vérifié le » ; date `maj` par article ; contrôle automatique | CT-03 | D E P | P1 | L | À faire |
| L5-02 | Quiz rééquilibrés (la plus longue réponse n'est la bonne que dans 50 % des cas au plus) ; règle ajoutée au contrôle des quiz | CT-04 | D E | P1 | M | À faire |
| L5-03 | Tests de calcul pour chaque outil et barème (cœurs purs exposés, cas validés CISO) ; test générique de parité des clés FR/EN | TECH-06 | — | P1 | L | À faire |
| L5-04 | Encadré « Erreurs fréquentes » dans chaque article ; articles anciens enrichis vers 700 à 900 mots | CT-07 | D E | P2 | L | À faire |
| L5-05 | Glossaire « Hachage » : empreinte pratiquement unique, salée et lente | CT-09 | D E | P2 | S | À faire |
| L5-06 | Références affichées dans « IA piégée » et « Trouvez l'erreur de configuration » | CT-10 | E P | P2 | S | À faire |
| L5-07 | Analyseur d'en-têtes : « cette note ne porte que sur les en-têtes collés » + références OWASP | CT-12 | P | P2 | S | À faire |
| L5-08 | Libellé bcrypt (« acceptable ; l'OWASP conseille d'abord Argon2id ») et revue annuelle des vitesses | CT-14 | E P | P3 | S | À faire |
| L5-09 | Auto-diagnostic : « 20 questions couvrent 18 des 22 catégories du CSF 2.0 » | CT-15 | P | P3 | S | À faire |
| L5-10 | Anglais : orthographe britannique partout | CT-16 | D E P | P3 | S | À faire |
| L5-11 | Accessibilité : bord des champs en Terminal (EXP-07), badge détente et rose résiduel (EXP-08), bouton pause de l'animation (EXP-09), index du glossaire sur mobile (EXP-10), titres sautés (EXP-20), couleurs forcées (EXP-23), annonce du Serpent (EXP-24) | EXP-07, 08, 09, 10, 20, 23, 24 | D E P | P2 / P3 | S chacun | À faire |
| L5-12 | Responsive : titres d'articles sur mobile (EXP-14), grille 12 × 12 des Mots mêlés (EXP-15) | EXP-14, EXP-15 | D | P2 | S | À faire |
| L5-13 | Illustrations : `alt` descriptifs des couvertures, illustration de « Pixels cachés » | EXP-17 | D | P2 | S | À faire |
| L5-14 | Partage et SEO : image d'aperçu par article, JSON-LD complété (EXP-16) ; flux et longueurs de descriptions (EXP-22) | EXP-16, EXP-22 | D E P | P2 / P3 | M | À faire |
| L5-15 | Poids : corps d'articles hors de data.js (TECH-08), outils sortis d'app.js (TECH-09), CSS morte retirée et Atelier fondu dans style.css (TECH-10), sous-ensemble de police mono (TECH-12), données d'article par langue (TECH-13) ; objectif accueil ≤ 250 Ko gzip tout compris | TECH-08, 09, 10, 12, 13, décision 5 | D E P | P2 | M chacun | À faire |
| L5-16 | Migration de game-ia et game-verif sur le moteur commun, sous tests de non-régression | TECH-11, décision 3 | D E | P2 | M | À faire |
| L5-17 | Fuzz XSS (`xss-fuzz`, `xss-stockee`) et contrôle des motifs de secrets dans le banc versionné | TECH-15, TECH-25 | — | P2 / P3 | S | À faire |
| L5-18 | CSP : documenter, puis viser le retrait de `'unsafe-inline'` pour les styles ; retirer Supabase de `img-src` après 0B-02 | TECH-16 | — | P3 | M | À faire |
| L5-19 | Observateurs de mutations limités aux nœuds ajoutés ; zones de jeu en `data-notypo` | TECH-20 | D | P3 | S | À faire |
| L5-20 | Noms de fichiers avec empreinte générés par le build (fin du mélange de versions et du cache vidé à chaque publication) | TECH-21 | D E P | P3 | M | À faire |
| L5-21 | 404 au style Atelier (après fusion d'Atelier dans style.css) ; manifeste | TECH-22 | D | P3 | S | À faire |
| L5-22 | Contrôle « build à jour » (`git diff --exit-code` sur `fr/`, `en/`, plan du site, flux) | TECH-23 | — | P3 | S | À faire |
| L5-23 | Empreinte de three.js recalculée et comparée automatiquement (notée dans ARCHITECTURE.md au Lot 0) | TECH-24 | — | P3 | S | En cours |

---

## Lot 6 — Enrichissement

Rien n'entre dans ce lot sans une valeur claire pour le visiteur ; les jeux sont construits un par un (mission §5).

| ID | Titre | Source | Existant à faire évoluer (ne pas reconstruire) | Valeur | Priorité | Complexité | Statut |
|---|---|---|---|---|---|---|---|
| L6-01 | **Jeu 4 — Cloud Security Detective** : carte d'infrastructure fictive, une mauvaise configuration à corriger par niveau, le niveau suivant explique le précédent | Mission §5 jeu 4, veille §A | `jeu-config` (Trouvez l'erreur de configuration) devient la base | E P | P2 | L | À faire |
| L6-02 | **Jeu 5 — Digital Forensics Challenge** : frise à reconstituer (souris et clavier), chaque conclusion étiquetée « fait » ou « hypothèse » avec ses pièces, pièce contradictoire en cours de route | Mission §5 jeu 5, veille §A | Moteur et kit du Lot 2 ; journaux fictifs du jeu SOC | E P | P2 | L | À faire |
| L6-03 | **Jeu 6 — IAM & Access Control** : quatre trimestres, arrivées, mobilités, départs, prestataires ; approuver, retirer, demander une justification ; conséquence au trimestre suivant ; politique d'accès inventée par le site | Mission §5 jeu 6, V9 | Entreprise fil rouge ; moteur du Lot 2 | D E P | P2 | L | À faire |
| L6-04 | **Jeu 7 — PCI DSS Scope Challenge** : stocke / traite / transmet, connecté, hors périmètre ; segmentation qui fait grossir ou fondre le périmètre ; « ne certifie rien » | Mission §5 jeu 7, veille §A (plus tard) | Carte d'infrastructure du Cloud Detective | P | P3 | M-L | À faire |
| L6-05 | **Jeu 8 — Cyber Continuity Challenge** : graphe de dépendances, RTO / RPO, équipe limitée, ordre de restauration, sauvegarde jamais testée | Mission §5 jeu 8, veille §A (après le jeu 1) | Moteur d'Incident Room ; entreprise fil rouge | E P | P3 | L | À faire |
| L6-06 | **Outil 4 — Security Risk Register Pro** : actif, menace, vulnérabilité, risque inhérent et résiduel, traitement, responsable, échéance, statut, vues, filtres, exports | Mission §6 outil 4 | Registre et matrice des risques actuels (risque résiduel, propriétaire et date de revue déjà là, tests 9/9) | E P | P2 | M | À faire |
| L6-07 | **Outil 5 — NIST CSF 2.0 Action Planner** : écart profil actuel → profil cible, actions par écart, priorités, rapport imprimable, séparé de toute évaluation officielle | Mission §6 outil 5, veille §B, décision 2 | L'auto-diagnostic actuel devient l'Action Planner (identifiants exacts, avertissements déjà justes, voir CT-15) | P | P2 | M | À faire |
| L6-08 | **Outil 6 — Security Headers Analyzer Pro** : explication, risque, importance, exemples, erreurs fréquentes, restitution débutant et pro ; analyse locale, aucun scan réseau | Mission §6 outil 6 | Analyseur d'en-têtes actuel (règles conformes à l'OWASP, sectest.js testé ; voir CT-12) | E P | P2 | M | À faire |
| L6-09 | **Outil 7 — Threat Modeling Workbench** : schéma SVG d'un système fictif, cartes STRIDE écrites par le site posées sur un élément ou un flux, registre de menaces exportable, puis mode libre | Mission §6 outil 7, V10 | Kit d'outil du Lot 3 | E P | P2 | L | À faire |
| L6-10 | **Outil 8 — PCI DSS Card Data Discovery Simulator** : infrastructure fictive, repérer les données de carte fictives, composants concernés, segmentation | Mission §6 outil 8 | Carte d'infrastructure des jeux 4 et 7 | P | P3 | M | À faire |
| L6-11 | Nouveaux parcours par activité (SOC, gestion des vulnérabilités, GRC / ISO 27001, Cloud, PCI DSS), seulement avec au moins 4 étapes réelles | Mission §7.C, veille §C | Moteur de parcours du Lot 1 | E P | P2 | M | À faire |
| L6-12 | Nouveaux articles réguliers, chacun avec illustration originale et sources datées | Mission §11 | Structure d'article et contrôle articles-check | D E P | P2 | M par article | À faire |
| L6-13 | Mini-jeu « trouver la ligne, puis choisir le correctif » (web et API) | Veille §A | Kit du Lot 2 | E P | P3 | M | À faire |
| L6-14 | Jeu d'inoculation « dans la peau du fraudeur » par leviers abstraits, jamais un texte réutilisable (sous condition CISO) | Veille §A | « Phishing ou pas ? » et fiches | D | P3 | M | À faire |
| L6-15 | Carte « Que m'arrive-t-il ? » qui renvoie vers le dispositif officiel d'assistance aux victimes, avec trois réflexes immédiats | Veille §B | Fiches mémo | D | P3 | S | À faire |
| L6-16 | Idées « plus tard » de la veille, à réévaluer : relier un comportement à ATT&CK et à une défense, atelier de décodage pour analystes, fiche BIA interactive, récapitulatif de parcours imprimable (relecture juridique) | Veille §A, §B, §D | — | E P | P3 | M | À faire |

---

## Les 10 meilleures idées de la veille et leur place

| Rang | Idée | Lot |
|---|---|---|
| V1 | Salle d'incident à injections, bilan RETEX et mode animateur | Lot 2 (L2-04) |
| V2 | File d'alertes SOC justifiée par indices | Lot 2 (L2-05) |
| V3 | Carnet de bord local avec export et import | Lot 4 (L4-01, L4-02) |
| V4 | Une entreprise fictive « fil rouge » pour tous les jeux pros | Lot 2 (L2-03) |
| V5 | « Trier les failles » au niveau portefeuille, avec arbre de décision | Lot 2 (L2-06) et Lot 3 (L3-02) |
| V6 | Indices à paliers et tutoriel facultatif, en composant commun | Lot 2 (L2-02) |
| V7 | Générateur de kit d'exercice de table | Lot 3 (L3-04) |
| V8 | Micro-exercice du jour, sans serveur | Lot 4 (L4-05) |
| V9 | Revue des habilitations « arrivées, mobilités, départs » | Lot 6 (L6-03) |
| V10 | Atelier de modélisation par cartes STRIDE | Lot 6 (L6-09) |

Idées écartées par la veille : classements publics, séries quotidiennes culpabilisantes, mondes 3D pour enfants, copie d'un calculateur SSVC officiel (le lier suffit).

---

## En attente d'une décision du propriétaire du site

| ID | Sujet | Options | Source | Statut |
|---|---|---|---|---|
| A-01 | Classements publics | (1) appliquer `supabase/protection.sql` (avec pg_cron) ; ou (2) retirer les classements publics et garder les records locaux, ce qui règle aussi TECH-01 et TECH-02. L'équipe recommande l'option 2. La base n'est pas modifiée sans lui. | TECH-01, TECH-03, décision 6 | En attente du propriétaire du site |
| A-02 | Intégration continue GitHub Actions | Workflow qui lance la vérification de syntaxe, les tests unitaires, le banc jsdom et le contrôle du build à chaque push et PR. N'affecte pas GitHub Pages. | TECH-05, TECH-23 | En attente du propriétaire du site |
| A-03 | Délais NIS 2 | Aucun délai NIS 2 affiché tant que le texte de l'article 23 n'a pas été ouvert et daté par le CISO. Sources CISO en attente. | Audit contenus (NIS 2 non vérifié) | En attente du propriétaire du site |

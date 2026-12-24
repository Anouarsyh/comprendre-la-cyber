# DECISIONS — « Comprendre la cyber »

Registre des décisions structurantes. Une décision ne change que par une nouvelle entrée datée qui la remplace.
Le Maître tranche dans son mandat ; tout ce qui touche à la base Supabase, aux dépenses externes, aux publications sur `main` ou au positionnement du site revient au propriétaire du site.

| N° | Date | Décision | Statut |
|---|---|---|---|
| D-01 | 15 déc. 2026 | Site sans traceur ni compte | En vigueur |
| D-02 | 16 déc. 2026 | Aucune présentation commerciale sur le site ; seulement un « Me contacter » neutre | En vigueur |
| D-03 | 18 déc. 2026 | 3D chargée seulement au clic, avec une vue simple toujours disponible | En vigueur |
| D-04 | 18 déc. 2026 | Identité Atelier ; thèmes Nuit, Jour, Terminal et automatique conservés | En vigueur |
| D-05 | 18 déc. 2026 | Données fictives dans les jeux (identifiants DEMO) | En vigueur |
| C-1 à C-8 | 18 déc. 2026, réunion de cadrage | Les 8 décisions du Maître après l'audit du Lot 0 | En vigueur (C-6 complétée par D-06) |
| D-06 | 19 déc. 2026 | Classements publics retirés du site ; la base n'est pas modifiée par l'équipe | En vigueur |
| D-07 | 19 déc. 2026 | Contrôles versionnés dans `qa/` et lancés par GitHub Actions à chaque push et pull request | En vigueur |

---

## Décisions prises avant le Lot 0

### D-01 · Site sans traceur ni compte (15 déc. 2026)
- **Décision** : aucun traceur publicitaire ou de mesure d'audience, aucun cookie, aucun script ni aucune police de tiers, aucun compte obligatoire. Les données des visiteurs restent dans leur navigateur. Mentions légales et page Confidentialité publiées.
- **Justification** : protection de la vie privée dès la conception ; un site qui apprend la cybersécurité doit montrer l'exemple ; GitHub Pages permet un site entièrement statique.
- **Conséquences** : CSP `'self'` ; progression locale seulement (voir C-8) ; l'Analyste visiteurs travaille sans collecte ; l'appel Supabase à chaque visite est un écart à corriger (TECH-02).

### D-02 · Aucune présentation commerciale ; « Me contacter » neutre (16 déc. 2026)
- **Décision** : le site ne présente ni offre, ni service, ni prix. La page Contact reste un simple « Me contacter » (adresse affichée au clic, lien LinkedIn). Aucun lot n'ajoute de contenu commercial sans l'accord écrit du propriétaire du site.
- **Justification** : le site est un projet pédagogique ; il doit rester neutre et centré sur l'apprentissage.
- **Conséquences** : un contrôle automatique vérifie l'absence de contenu commercial sur toutes les vues ; les styles morts d'anciennes pages sont à retirer (TECH-10).

### D-03 · 3D seulement au clic, avec une vue simple (18 déc. 2026)
- **Décision** : three.js (sous-ensemble hébergé localement) n'est importé qu'au clic sur « Vue 3D ». Chaque fonctionnalité en 3D garde une vue simple (plan SVG) toujours disponible, et un message clair hors ligne ou sans WebGL.
- **Justification** : budget de performance strict (la vue 3D pèse environ 144 Ko gzip) ; accessibilité ; appareils sans WebGL.
- **Conséquences** : budget « Vue 3D ≤ 150 Ko, seulement au clic » (C-5).

### D-04 · Identité Atelier ; thèmes Nuit, Jour, Terminal et automatique (18 déc. 2026)
- **Décision** : la piste « Atelier » (encre et une couleur signal, angles vifs, accueil allégé en 4 parties, menu regroupé sous « Plus ») est retenue et publiée (`c31b969`). Les trois thèmes et le mode automatique selon les préférences du système sont conservés.
- **Justification** : structure jugée trop chargée auparavant ; besoin d'une interface plus claire, plus regroupée, accessible aux débutants.
- **Conséquences** : les jeux et outils doivent rejoindre cette identité (socle visuel commun, EXP-12) ; le contraste se vérifie dans les trois thèmes.

### D-05 · Données fictives dans les jeux (identifiants DEMO) (en vigueur au 18 déc. 2026)
- **Décision** : les jeux et exemples utilisent des organisations, personnes, domaines (`.example`), adresses IP de documentation (RFC 5737) et failles (identifiants DEMO) inventés et présentés comme tels. Aucune vraie famille de rançongiciel présentée comme impliquée, aucun indicateur réel de logiciel malveillant, aucune donnée bancaire réelle.
- **Justification** : éviter de présenter un score pédagogique comme une donnée officielle ; éviter des chiffres réels qui changent chaque jour (EPSS) ; rester défensif.
- **Conséquences** : si une donnée réelle est un jour utilisée, elle est datée et revue par le CISO (instantané EPSS daté, date d'entrée au KEV, note CVSS avec sa nomenclature et sa source).

---

## Décisions de la réunion de cadrage (18 déc. 2026)

Présents : Maître, Architecte, CISO, Designer, Ingénieur Front, QA, Veille. Base : `main` `653a837` et les 4 audits du Lot 0.

### C-1 · Corrections urgentes avant tout nouveau jeu (Lot 0-bis)
- **Décision** : un Lot 0-bis corrige d'abord les P0 et les P1 rapides. Il est préparé sur une branche et publié sur oui du propriétaire du site.
- **Justification** : l'audit a trouvé des contenus faux (mot de passe, Colossus), une promesse inexacte dans la page Confidentialité et une règle de priorisation contraire aux référentiels. Ajouter des jeux par-dessus aggraverait l'écart.

### C-2 · Ce qui existe évolue au lieu d'être refait
- **Décision** : « Trier les failles » devient le Vulnerability Management Challenge ; l'outil Vulnérabilités devient l'Advanced Triage ; le Plan de réponse express devient le Playbook Builder ; l'auto-diagnostic devient l'Action Planner.
- **Justification** : ces briques existent, sont testées et validées sur le fond (audit contenus, veille) ; la mission demande d'améliorer l'existant plutôt que de le reconstruire ; deux outils concurrents embrouilleraient le visiteur.

### C-3 · Architecture des jeux avancés : moteur commun, construit avec Incident Room
- **Décision** : un moteur de scénario commun, des scénarios en données par langue et des composants partagés (carte, indices, bilan), chargés à la demande (approche A du rapport technique). On le construit avec le premier jeu avancé (Incident Room) ; les jeux existants n'y migrent qu'ensuite, sous test.
- **Justification** : un seul moteur évite la duplication constatée (TECH-11) ; le contenu en données est lisible par le CISO et testable (parité FR/EN, aucune impasse) ; une seule langue chargée tient le budget de +35 Ko. Construire avec un vrai jeu évite un moteur théorique ; migrer après évite de casser l'existant.
- **Détail** : [ARCHITECTURE.md](ARCHITECTURE.md), section 8.

### C-4 · Une seule règle de priorisation des vulnérabilités pour tout le site
- **Décision** : un module unique, validé par le CISO (KEV et BOD 22-01, EPSS selon le FIRST, esprit SSVC) et testé, utilisé par l'outil, le jeu et le futur Advanced Triage. Une faille exploitée activement ne descend jamais sous P1.
- **Justification** : deux règles donnent deux priorités pour la même faille (TECH-07) ; l'outil actuel laisse une faille exploitée interne à 90 jours (CT-05), ce que contredit la CISA. Le score reste présenté comme un modèle du site, jamais comme une note officielle.

### C-5 · Budget de performance réel, polices comprises
- **Décision** : accueil ≤ 290 Ko gzip tout compris aujourd'hui, objectif ≤ 250 Ko après nettoyage ; jeu avancé ≤ +35 Ko ; 3D seulement au clic.
- **Justification** : le chiffre suivi jusqu'ici (environ 163 Ko) omettait 111 Ko de polices et le préchargement du service worker (TECH-12, TECH-04, TECH-27). Un budget incomplet laisse passer des lots plus lents.
- **Détail** : [ARCHITECTURE.md](ARCHITECTURE.md), section 7.

### C-6 · Supabase : on ne touche pas à la base
- **Décision** : l'équipe ne modifie pas la base. Le code peut arrêter l'appel inutile à chaque visite (`db.js`), sur oui du propriétaire du site. Pour les classements publics, deux options lui sont soumises : appliquer `protection.sql`, ou retirer les classements publics.
- **Justification** : un changement de base est hors du mandat de l'équipe ; l'appel actuel envoie l'adresse IP de chaque visiteur à un tiers pour une fonction inutilisée (TECH-02) ; la promesse de purge n'est pas tenue (TECH-01) ; les classements sont falsifiables (TECH-03).

### C-7 · Chaîne de validation éditoriale obligatoire
- **Décision** : chaque contenu technique passe par Rédacteur → Rédacteur en chef → Relecteur anglais → Relecteur juridique → CISO. Pas de publication sans feu vert CISO écrit.
- **Justification** : le site est pédagogique ; une erreur de sécurité publiée (CT-01, CT-05) coûte plus cher qu'un délai. Aucune CVE, note, statistique, exigence réglementaire ou référence inventée ; norme officielle, recommandation, modèle pédagogique et hypothèse fictive clairement distingués.

### C-8 · Pas de compte, pas de traceur, pas d'offre : progression locale
- **Décision** : la progression reste dans le navigateur : un carnet de bord qui lit les données existantes, avec export et import JSON, et remise à zéro.
- **Justification** : cohérent avec D-01 et D-02 ; la veille montre que le compte obligatoire est un frein et que les classements publics poussent la vitesse au détriment du raisonnement.

---

## Décisions du propriétaire du site (19 déc. 2026)

### D-06 · Classements publics retirés du site ; la base n'est pas modifiée par l'équipe (19 déc. 2026)
- **Décision** : le propriétaire du site retient l'option 2 de la question A-01 : les classements publics des jeux Serpent de données, Casse-code et Mémoire sont retirés du site. Les jeux gardent leur record local. `db.js` et `config.js` sont supprimés, la CSP n'autorise plus aucun domaine tiers. La base Supabase n'est pas modifiée par l'équipe : les scores publiés avant le retrait y restent, et la page Confidentialité le dit, avec la possibilité d'en demander le retrait par la page Contact.
- **Justification** : règle d'un coup TECH-01 (promesse de purge non tenue), TECH-02 (connexion à un tiers) et TECH-03 (classements falsifiables, non modérés) ; cohérent avec D-01 (aucun service tiers) et C-8 (progression locale) ; la veille montre que les classements publics poussent la vitesse au détriment du raisonnement.
- **Conséquences** : complète C-6 (l'équipe ne touche toujours pas à la base ; la décision sur les anciens scores revient au propriétaire du site). Le dossier `supabase/` reste dans le dépôt comme référence. Les contrôles vérifient l'absence de classement et de toute requête réseau.

### D-07 · Contrôles automatiques versionnés et lancés par GitHub Actions (19 déc. 2026)
- **Décision** : le propriétaire du site retient la question A-02 : les contrôles utiles sont versionnés dans `qa/`, jsdom est déclaré en dépendance de développement (version exacte, `package-lock.json`), et le workflow `.github/workflows/tests.yml` lance à chaque push sur `main` et à chaque pull request les contrôles, les tests unitaires, le build statique et la vérification que le build ne change rien.
- **Justification** : TECH-05 (la qualité reposait sur un environnement de travail éphémère) ; un contrôle automatique avant chaque publication.
- **Conséquences** : droits du workflow en lecture seule, aucune action tierce hors `actions/checkout` et `actions/setup-node`, épinglées par empreinte de commit ; aucun secret, aucun service tiers ; GitHub Pages n'est pas affecté (`node_modules/` ignoré). Un lot qui casse un contrôle doit le corriger, ou adapter le contrôle en le justifiant.

---

## Décisions de la refonte (lot F6, 24 déc. 2026)

### R-F6 · Un seul gabarit pour les outils ; l'outil Vulnérabilités applique la règle C-4 sans la changer
- **Décision** : les 12 outils suivent le même ordre (contexte, Essayer, Résultat avec le verdict en premier, Interprétation, Que faire maintenant, Contenus liés, « dans votre navigateur ») ; le verdict est toujours un mot et une icône. L'outil Vulnérabilités refait lit un vecteur CVSS 4.0, reçoit l'EPSS et la présence au KEV saisis à la main (aucune requête vers le FIRST ou la CISA), et calcule par `calc-prio.js` (C-4), sans le modifier ; ses questions de décision sont « inspirées de » SSVC, jamais présentées comme l'arbre officiel. Deux outils pour débutants s'ajoutent (Score d'hygiène, Plan de récupération), sans comparaison à une population, sans secret enregistré, avec un stockage local seulement sur choix.
- **Justification** : un parcours prévisible d'un outil à l'autre ; aucune deuxième règle de priorité (TECH-07) ; aucune donnée envoyée (C-8). Revue CISO : `equipe-amelioration/refonte-2026-12-23/ciso-f6.md`.
- **Conséquences** : `outil.js` et `outil.css` (lot R8) supprimés ; l'anneau animé et l'injection de failles de l'ancien outil Vulnérabilités retirés (la clé `cyber-vulns-injectees` n'est plus écrite) ; contrôles adaptés et notés (ARCHITECTURE, section 9).

---

## Décisions de la refonte (lot F7, 24 déc. 2026)

### R-F7 · Un seul gabarit pour les jeux ; jouer à deux sans aucune connexion
- **Décision** : les 18 jeux suivent le même ordre (règle en 1 ou 2 phrases et « Jouer », zone de jeu, fin de partie, contenus liés) ; leurs règles et leurs données ne changent pas. Le multijoueur reste sans serveur et sans WebRTC : défi par lien (état après le `#`, ni nom ni pseudo, score non vérifié) et duo sur deux écrans relié seulement par un code dit à voix haute. Le mot du jour ne dépend que de la date locale. Les textes anglais des jeux ne sont plus chargés en français.
- **Justification** : un parcours prévisible d'un jeu à l'autre ; aucune donnée qui circule (C-8, D-01) ; budget de vitesse tenu sans retirer de contenu. Revue CISO : `equipe-amelioration/refonte-2026-12-23/ciso-f7.md`.
- **Conséquences** : l'illustration et le surtitre des anciennes pages de jeu, la fonction `related` et les icônes de pages d'`app.js` sont retirés ; les pages de jeu en anglais chargent un fichier de plus ; contrôles adaptés et notés (ARCHITECTURE, section 9).

---

## Ordre des lots retenu

0-bis corrections urgentes → 1 expérience (cartes, recherche, parcours, fondations techniques) → 2 jeux avancés (Incident Room, SOC Analyst, Vulnerability Management Challenge) → 3 outils (Triage avancé, EOL/EOS, Playbook) → 4 progression locale → 5 qualité (sources, quiz, accessibilité, SEO, performance) → 6 enrichissement.

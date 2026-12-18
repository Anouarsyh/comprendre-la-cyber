# ROADMAP — « Comprendre la cyber »

Plan d'évolution fixé par le cadrage du 18 décembre 2026. Détail des tâches : [BACKLOG.md](BACKLOG.md). Raisons des choix : [DECISIONS.md](DECISIONS.md).
Un lot à la fois ; chaque lot laisse un compte rendu (objectif, agents, fichiers, sources, tests, retours des testeurs, validation CISO, risques résiduels, statut de publication).

## Chaîne de validation commune (mission §13)

1. **Cadrage** : Maître + Architecte (besoin, périmètre, fichiers, dépendances, critères d'acceptation).
2. **Conception** : agents spécialisés (contenus, scénarios, sources, maquettes).
3. **Validation éditoriale**, dans cet ordre : Rédacteur → Rédacteur en chef → Relecteur anglais → Relecteur juridique → **CISO** (feu vert écrit obligatoire pour tout contenu technique).
4. **Développement** : Designer, Illustrateur, Ingénieur Front, sur une branche.
5. **Contrôle qualité** : QA automatique, QA visuelle, testeuse débutante (mobile), testeur professionnel IT, traductions, cohérence, sécurité, budget de performance.
6. **Décision** du Maître ; publication sur `main` seulement avec le oui écrit du propriétaire du site.
7. **Contrôle en ligne** dans les 15 minutes ; si défaut bloquant : alerte, correction ou retour à la version stable, nouveau contrôle.

Abrégé dans les tableaux : « chaîne complète » = étapes 1 à 7 ; « chaîne technique » = étapes 1, 2, 4 à 7 (pas de contenu de cybersécurité nouveau).

---

| Lot | Objectif | Contenu | Critères d'acceptation | Dépendances | Agents mobilisés | Validation |
|---|---|---|---|---|---|---|
| **0 — Audit et fondations** (fait) | Comprendre l'existant avant de toucher au code | 4 audits (technique, contenus, expérience, veille), 72 constats testés, 47 sites étudiés ; 7 livrables documentaires | Chaque constat a état, problème, impact, risque, solution, priorité, complexité, preuve ; backlog priorisé ; aucun fichier du site modifié | — | Maître, Architecte, CISO, Designer, Ingénieur Front, QA, Veille, Recherche, Analyste visiteurs | Revue du Maître |
| **0-bis — Corrections urgentes** | Ne laisser en ligne aucun contenu faux ni promesse inexacte avant d'ajouter quoi que ce soit | P0 et P1 rapides : Confidentialité, appel Supabase à chaque visite, testeur de mot de passe, Colossus, règle de priorisation unique avec plancher KEV, statistiques sans source, alignements de textes, verdict accessible du jeu Phishing, robustesse du stockage et du routeur | Aucun P0 restant ; `calc-prio.js` couvert par des tests validés CISO ; une faille exploitée ne descend jamais sous P1 ; plus aucune requête tierce au chargement d'une page ; suite verte ; poids de l'accueil sans hausse | Oui du propriétaire du site pour l'appel Supabase (décision 6) | Ingénieur Front, CISO, Rédacteur en chef, Relecteur anglais, QA, Analyste visiteurs | Chaîne complète |
| **1 — Expérience et fondations** | Que le visiteur sache tout de suite quoi faire et comment progresser ; préparer le terrain technique | Métadonnées et carte commune, filtres, recherche élargie, quiz visibles, accueil à un seul appel principal, parcours Débuter corrigé, hub des parcours, pages Outils et Jeux regroupées, socle visuel commun, glossaire complété ; service worker allégé, banc de tests versionné, budget mesuré polices comprises | « quiz », « jeu », « EPSS », « PCI DSS » trouvent la bonne cible en FR et EN ; chaque carte montre niveau, durée, type ; précache ≤ poids de l'accueil ; banc lancé depuis le dépôt ; testeurs : parcours Débuter compris sans aide | Lot 0-bis publié | Designer, Illustrateur, Ingénieur Front, Architecte, Analyste visiteurs, CISO (glossaire, synonymes), QA, testeurs | Chaîne complète |
| **2 — Jeux avancés** | Faire résoudre de vraies situations défensives, pas répondre à un quiz | Moteur de scénario commun + kit + indices à paliers ; entreprise fictive fil rouge ; Cyber Incident Room (en deux étapes) ; SOC Analyst ; Vulnerability Management Challenge (évolution de « Trier les failles ») | Chaque jeu : introduction, objectifs, niveaux, tutoriel facultatif, indices, explication après chaque décision, bilan, recommencer, articles liés, références vérifiées, mobile et clavier, mouvement réduit ; note du raisonnement, jamais de la vitesse ; `tests/scenarios.test.mjs` vert ; ≤ +35 Ko gzip par jeu | Lot 1 (carte, glossaire, banc versionné) ; `calc-prio.js` du Lot 0-bis | Architecte, Ingénieur Front, CISO (scénarios), Rédacteur en chef, Relecteur anglais, Relecteur juridique, Designer, Illustrateur, QA, testeurs | Chaîne complète, un jeu par publication |
| **3 — Outils professionnels** | Des outils utiles même à un professionnel, sans jamais certifier | Kit d'outil ; Advanced Vulnerability Triage (évolution de l'outil Vulnérabilités) ; EOL / EOS Lifecycle Analyzer ; Incident Response Playbook Builder (évolution du Plan de réponse express, avec kit d'exercice de table) | Cœur de calcul pur et testé pour chaque outil ; données locales par défaut ; aucun appel d'API ; import et export locaux, protégés contre l'injection de formules ; dates des sources éditeurs affichées ; mention « modèle pédagogique » | Lot 2 (moteur, fil rouge) ; Lot 0-bis (règle de priorisation) | Architecte, Ingénieur Front, CISO, Agent de recherche, Relecteur juridique, Designer, QA, testeurs | Chaîne complète |
| **4 — Progression locale** | Montrer au visiteur ce qu'il a fait et la prochaine étape, sans compte | Page « Mon carnet » qui lit les clés existantes, export / import JSON versionné, remise à zéro par catégorie, badges à critère visible, parcours adaptatifs, micro-exercice du jour | Aucune nouvelle collecte ; rien n'est envoyé ; import qui refuse un format invalide ; page Confidentialité à jour | Lots 1 à 3 (contenus à suivre) | Ingénieur Front, Designer, Analyste visiteurs, Relecteur juridique, QA, testeurs | Chaîne technique (+ CISO pour la banque d'exercices) |
| **5 — Qualité et optimisation** | Fiabilité, accessibilité, performance et sources au niveau de la mission | Sources datées et liées, quiz rééquilibrés, tests de calcul, rubriques « erreurs fréquentes », corrections d'accessibilité et de responsive, SEO et partage, allègement du code (objectif accueil ≤ 250 Ko gzip tout compris), migration des anciens jeux à décisions sur le moteur, empreintes de fichiers | Chaque source a un lien et une date ; aucune bonne réponse de quiz devinable par sa longueur ; WCAG 2.2 AA visé sur les points relevés ; aucun calcul sans test ; aucune régression | Peut commencer en parallèle des lots 2 à 4 pour les tâches sans conflit | Tous les agents | Chaîne complète |
| **6 — Enrichissement** | Étendre sans faire du volume | Jeux 4 à 8, outils 4 à 8, nouveaux parcours par activité, nouveaux articles, idées de veille retenues | Même exigence que les lots 2 et 3 ; un parcours n'apparaît qu'avec au moins 4 étapes réelles ; chaque ajout justifié par sa valeur | Lots 2 à 5 | Tous les agents | Chaîne complète |

## Règles qui valent pour tous les lots

- Pas de compte, pas de traceur, pas de présentation commerciale ; progression locale seulement.
- La base Supabase n'est jamais modifiée sans le propriétaire du site.
- Budget de performance (voir [ARCHITECTURE.md](ARCHITECTURE.md)) : un lot plus lent est refusé.
- Aucun délai NIS 2 affiché tant que le CISO n'a pas ouvert et daté le texte.
- Une fonctionnalité existante évolue ; elle n'est pas reconstruite à côté.

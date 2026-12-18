# SOURCES — « Comprendre la cyber »

Références réellement ouvertes par l'équipe pendant le Lot 0 (audit contenus par le CISO, veille et recherche), toutes consultées le **18 décembre 2026**.
Aucun lien n'est ajouté ici s'il ne figure pas dans les rapports d'audit. « Copie » signifie que la page a été servie depuis une copie en cache par l'outil de lecture : son contenu peut dater de quelques jours ou semaines.
Règles d'usage (mission §11, décision C-7) : titre, organisme, date et lien direct ; date de vérification pour ce qui évolue ; distinguer norme officielle, recommandation, modèle pédagogique et hypothèse fictive ; ne jamais inventer une référence.

## 1. Normes, référentiels et sources officielles

| Titre | Organisme | Lien | Consulté | Sert à |
|---|---|---|---|---|
| CVSS v4.0 Specification | FIRST | https://www.first.org/cvss/v4.0/specification-document | 18/12/2026 | Lecteur CVSS 4.0 (nomenclature CVSS-B/BT/BE/BTE, Exploit Maturity non défini compté comme « Attacked ») ; jeu 3 et outil 1 |
| CVSS v4.0 Examples | FIRST | https://www.first.org/cvss/v4.0/examples | 18/12/2026 | Vérification des notes de `cvss4.js` (exemples, écart documenté de « Log4Shell variation 1 ») |
| EPSS | FIRST | https://www.first.org/epss/ | 18/12/2026 | Probabilité d'exploitation sur 30 jours, publiée chaque jour, à combiner avec CVSS et KEV (CT-19, C-4) |
| Using EPSS | FIRST | https://www.first.org/epss/using-epss | 18/12/2026 | Probabilité contre centile, ne pas multiplier EPSS × CVSS, KEV récent d'abord (veille, idée V5) |
| Known Exploited Vulnerabilities | CISA | https://cisa.gov/known-exploited-vulnerabilities | 18/12/2026 | Critères d'entrée au catalogue ; plancher des failles exploitées (CT-05, C-4) |
| KEV, version imprimable du catalogue | CISA | https://www.cisa.gov/known-exploited-vulnerabilities-catalog-print | 18/12/2026 (copie, structure seulement) | Champs du catalogue (date d'ajout, échéance, action requise, usage par rançongiciel) |
| Binding Operational Directive 22-01 | CISA | https://cisa.gov/binding-operational-directive-22-01 | 18/12/2026 | Correction des failles du KEV sous deux semaines, sans distinction Internet / interne (CT-05) |
| Stakeholder-Specific Vulnerability Categorization (SSVC) | CISA | https://www.cisa.gov/stakeholder-specific-vulnerability-categorization-ssvc | 18/12/2026 | Issues Track, Track*, Attend, Act ; 5 points de décision (date du guide non affichée) |
| SSVC (page courte) | CISA | https://cisa.gov/ssvc | 18/12/2026 (copie) | Arbre de décision pédagogique « inspiré de SSVC » (jeu 3, outil 1) |
| NIST SP 800-61 rév. 3 | NIST | https://csrc.nist.gov/pubs/sp/800/61/r3/final | 18/12/2026 | Réponse à incident comme profil du CSF 2.0 (avril 2025) ; jeu 1 et outil 3 |
| NIST revises SP 800-61 (annonce) | NIST | https://csrc.nist.gov/News/2025/nist-revises-sp-800-61 | 18/12/2026 | La rév. 3 remplace la rév. 2 de 2012 : ne pas présenter l'ancien cycle en 4 phases comme la position actuelle |
| The NIST Cybersecurity Framework 2.0 (CSWP 29, février 2024) | NIST | https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf | 18/12/2026 | 6 fonctions et 22 catégories ; contrôle de l'auto-diagnostic (CT-15) |
| MITRE ATT&CK | MITRE | https://attack.mitre.org/ | 18/12/2026 | Nommer la technique illustrée par une alerte du jeu SOC ; version et date à figer au moment de construire |
| D3FEND | MITRE | https://d3fend.mitre.org/about | 18/12/2026 | Lien entre techniques et contre-mesures (idée « plus tard ») |
| NICE Framework | NIST, via CISA NICCS | https://niccs.cisa.gov/workforce-development/nice-framework | 18/12/2026 (copie) | Vocabulaire des domaines de compétence pour nommer les parcours par activité |
| Lifecycle terms and definitions | Microsoft Learn | https://learn.microsoft.com/en-us/lifecycle/definitions | 18/12/2026 | Mainstream, Extended Support, End of Support, ESU : distinctions de l'outil EOL / EOS |

## 2. Recommandations et guides

| Titre | Organisme | Lien | Consulté | Sert à |
|---|---|---|---|---|
| Password Storage Cheat Sheet | OWASP | https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html | 18/12/2026 | Argon2id en premier choix, bcrypt « legacy » (CT-09, CT-14) |
| HTTP Headers Cheat Sheet | OWASP | https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html | 18/12/2026 | Règles de l'analyseur d'en-têtes (CT-12) |
| CSF 2.0 Quick-Start Guides | NIST | https://nist.gov/cyberframework/quick-start-guides | 18/12/2026 (copie) | Profils actuel / cible pour l'Action Planner |
| CISA Tabletop Exercise Package, fiche de présentation | CISA | https://www.cisa.gov/sites/default/files/2023-02/ctep_fact_sheet_v._11_16_2021_final.pdf | 18/12/2026 (copie) | Structure d'un exercice de table (modules, questions, retour d'expérience) : jeu 1, kit d'exercice |
| Helping cyber defenders decide to use MITRE ATT&CK (Decider) | CISA | https://www.cisa.gov/news-events/news/helping-cyber-defenders-decide-use-mitre-attck | 18/12/2026 (copie) | Questions en langage simple vers ATT&CK (idée « plus tard ») |
| Exercise in a Box | NCSC (Royaume-Uni) | https://www.ncsc.gov.uk/section/exercise-in-a-box/overview | 18/12/2026 | Exercices rejouables sans expert : jeu 1, kit d'exercice |
| Exercise in a Box, micro-exercices | NCSC (Royaume-Uni) | https://www.ncsc.gov.uk/section/exercise-in-a-box/micro-exercises | 18/12/2026 (copie) | Micro-exercice du jour |
| Awareness Raising in a Box | ENISA | https://tools.enisa.europa.eu/topics/cybersecurity-education/awareness-raising-in-a-box | 18/12/2026 (copie) | Kit de sensibilisation (quiz, jeu, communication de crise) |
| Access reviews overview | Microsoft Learn (Entra) | https://learn.microsoft.com/en-us/entra/id-governance/access-reviews-overview | 18/12/2026 (copie) | Situations du jeu IAM (invités, rôles à privilèges, mobilités) |
| Information supplement : PCI DSS Scoping and Segmentation for Modern Network Architectures (9 sept. 2024) | PCI Security Standards Council (blog) | https://blog.pcisecuritystandards.org/new-information-supplement-pci-dss-scoping-and-segmentation-guidance-for-modern-network-architectures | 18/12/2026 (copie) | Jeu 7 et outil 8 (périmètre, segmentation, inventaire d'actifs éphémères) |
| Planning (continuité, BIA) | Ready.gov | https://www.ready.gov/planning | 18/12/2026 (copie) | Jeu 8 et fiche BIA |
| CVE Metrics | Programme CVE | https://www.cve.org/about/Metrics | 18/12/2026 | Ouverte pour CT-06 : ne s'affiche qu'avec JavaScript, aucun chiffre lisible ; ne peut pas servir de source en l'état |

### Pages tentées sans succès (à rouvrir)
- CISA, catalogue KEV : https://www.cisa.gov/known-exploited-vulnerabilities-catalog (erreur du site).
- CISA, Tabletop Exercise Packages : https://www.cisa.gov/cisa-tabletop-exercises-packages (erreur du site).
- CISA, alerte KEV du 16 déc. 2026 : https://www.cisa.gov/news-events/alerts/2026/12/16/cisa-adds-22-known-exploited-vulnerabilities-catalog (erreur du site).
- EUR-Lex, directive NIS 2 : métadonnées seulement, texte des articles 21 et 23 non obtenu. **Aucun délai NIS 2 ne doit être affiché** tant que ce texte n'a pas été ouvert et daté.

### Cités par le site, à rouvrir et dater avant réemploi
NIST SP 800-40 rév. 4, NIST SP 800-41, RFC 7208 (SPF), RFC 9989 (trouvée par recherche, page non ouverte), OWASP Top 10 for LLM Applications, guide CISA #StopRansomware, guides ANSSI cités dans les articles. Les 61 sources des articles (par langue) n'ont pas encore de lien ni de date : voir CT-03 dans [AUDIT.md](AUDIT.md).

### Non vérifiés à la source
Normes payantes ISO/IEC 27005:2022 et 27001:2022 ; chiffres de cybermalveillance.gouv.fr 2025, IC3 2025 et Gartner (seuls l'existence du communiqué Gartner et le chiffre de 41 % ont été vus en résultats de recherche).

## 3. Sites pédagogiques étudiés (veille : idées seulement)

Aucun texte, aucune illustration, aucun nom de jeu ni aucune identité graphique n'est repris. Ces pages ont servi à repérer des mécaniques et des pièges.

| Ressource | Organisme | Lien | Consulté | Idée retenue ou leçon |
|---|---|---|---|---|
| Backdoors & Breaches | Black Hills Information Security | https://www.blackhillsinfosec.com/tools/backdoorsandbreaches/classic/ | 18/12/2026 | Chaîne d'attaque cachée, détections à choisir, événements imprévus (V1) |
| Guide de jeu Backdoors & Breaches | Datadog Security Labs | https://securitylabs.datadoghq.com/articles/backdoors-and-breaches-gameplay-guide/ | 18/12/2026 | Rôles capitaine d'incident / défenseurs (V1) |
| OWASP Cornucopia | OWASP | https://owasp.org/projects/cornucopia?tab=how-to-play | 18/12/2026 | Cartes de menaces par domaine (V10) |
| OWASP Developer Guide, Cornucopia | OWASP | https://owasp.org/www-project-developer-guide/draft/design/threat_modeling/cornucopia | 18/12/2026 (copie) | Consigner chaque menace retenue (V10) |
| Elevation of Privilege | Microsoft (archive TechNet) | https://learn.microsoft.com/en-us/archive/technet-wiki/285.elevation-of-privilege-the-game | 18/12/2026 (copie) | Couleurs = catégories STRIDE (V10) |
| OWASP Threat Dragon | OWASP | https://owasp.github.io/www-project-threat-dragon/docs-2/threats/ | 18/12/2026 | Documentation migrée, rien d'exploitable |
| SOC Simulator | TryHackMe | https://tryhackme.com/resources/blog/soc-simulator-launch | 18/12/2026 | File d'alertes, vrai / faux positif (V2) |
| Advent of Cyber 2025 | TryHackMe | https://tryhackme.com/resources/blog/advent-of-cyber-2025-learn-give-back-build-real-cyber-skills | 18/12/2026 | Un défi par jour ; piège du contenu saisonnier (V8) |
| Alertes SIEM simulées | LetsDefend | https://letsdefend.io/blog/how-we-generate-simulated-siem-alerts | 18/12/2026 | Rapport de référence par alerte, notes N1 pour N2 (V2) |
| KC7 | KC7 | https://kc7cyber.com/ | 18/12/2026 | Enquête sur des tables de journaux fictives dans le navigateur (V2, V4) |
| Blue Team Labs | CyberDefenders | https://cyberdefenders.org/blue-team-labs | 18/12/2026 | Catégories forensique, réseau, cloud ; badges |
| Blue Team Labs Online | Blue Team Labs Online | https://securityblueteam.helpscoutdocs.com/article/18-blue-team-labs-online | 18/12/2026 (copie) | Enquêtes et classements (classements écartés) |
| Modules et parcours | Hack The Box Academy | https://help.hackthebox.com/en/articles/5297528-introduction-to-modules-paths | 18/12/2026 (copie) | Un parcours actif, bouton « Continuer » (V3) |
| Juice Shop, tableau des défis | OWASP | https://pwning.owasp-juice.shop/companion-guide/latest/part1/challenges.html | 18/12/2026 (copie) | Indices successifs, tutoriel, sauvegarde JSON versionnée (V3, V6) |
| Holiday Hack 2025 | SANS | https://www.sans.org/press/announcements/holiday-hack-challenge-world-turns-ten-with-bite-size-challenges | 18/12/2026 | Micro-défis, indices sans divulgâcher, mode sans récit (V6) |
| picoCTF, picoGym | picoCTF | https://picoctf.com/get_started.html | 18/12/2026 (copie) | Entraînement non compétitif |
| CyberStart | CyberStart | https://cyberstart.com/game | 18/12/2026 | Décor fictif stable ; plateforme arrêtée en 2024 (dépendance à éviter) |
| Secure Code Game | GitHub Security Lab | https://securitylab.github.com/secure-code-game/ | 18/12/2026 (copie) | Trouver puis corriger du code vulnérable |
| Hacksplaining | Hacksplaining | https://hacksplaining.com/lessons | 18/12/2026 | Filtres par référentiel (OWASP Top 10, PCI DSS, LLM) |
| WebGoat (ancienne page) | OWASP | https://archive.owasp.org/index.php/WebGoat_User_Guide_Introduction | 18/12/2026 | Peu utile |
| flaws.cloud (compte rendu) | dev.to (source secondaire) | https://dev.to/nawras_lateef/flaws-aws-walkthrough-part-1-fpf | 18/12/2026 (copie) | Chaque niveau explique la faille du précédent (Cloud Detective) |
| The Big IAM Challenge | Wiz | https://www.wiz.io/blog/the-big-iam-challenge | 18/12/2026 (copie) | Apprendre en lisant une politique d'accès (V9) |
| Cyber Crisis Simulator (article) | Help Net Security | https://www.helpnetsecurity.com/2020/07/22/immersive-labs-cyber-crisis-simulator/ | 18/12/2026 | Décisions et jauges de conséquences ; piège des jauges trop précises (V1) |
| CyberFirst | NCSC (Royaume-Uni) | https://www.ncsc.gov.uk/cyberfirst/courses | 18/12/2026 | Rien de précis |
| Be Internet Awesome World | Google | https://blog.google/technology/safety-security/be-internet-awesome-roblox/ | 18/12/2026 | Un sujet par mini-jeu (déjà couvert par le site) |
| Quiz phishing de Jigsaw (presse) | Engadget | https://www.engadget.com/2019-01-22-alphabet-google-jigsaw-phishing-scam-quiz.html | 18/12/2026 (copie) | Expliquer la technique après une erreur |
| NOVA Cybersecurity Lab | PBS | https://www.pbs.org/wgbh/nova/labs/about-cyber-lab | 18/12/2026 (copie) | Faire grandir une entreprise en achetant des défenses (méta-jeu « plus tard ») |
| Bad News, jeu d'« inoculation » | Université de Cambridge | https://www.cam.ac.uk/research/news/fake-news-vaccine-works-pre-bunk-game-reduces-susceptibility-to-disinformation | 18/12/2026 (copie) | Jouer le manipulateur pour s'en protéger (idée sous condition CISO) |
| Can gamification help to teach cybersecurity? | Université de York (White Rose eprints) | https://eprints.whiterose.ac.uk/id/eprint/192928/7/Can_gamification_help_to_teach_Cybersecurity_%281%29.pdf | 18/12/2026 (copie) | Badges appréciés, récit répétitif critiqué, réponses au hasard : noter le raisonnement (preuve de concept, 9 participants) |
| endoflife.date | Projet communautaire | https://www.endoflife.date | 18/12/2026 | Index pour trouver les pages des éditeurs ; **pas une source officielle** |
| CyberChef (README) | GCHQ | https://raw.githubusercontent.com/gchq/CyberChef/master/README.md | 18/12/2026 (copie) | Enchaîner des opérations locales (atelier de décodage « plus tard ») |
| SecNumacadémie | ANSSI | https://cyber.gouv.fr/le-mooc-secnumacademie | 18/12/2026 | Fermé pour refonte : liens externes à dater et revérifier |
| SenCy-Crise | COMCYBER-MI et Cybermalveillance.gouv.fr | https://www.gendarmerie.interieur.gouv.fr/gendinfo/actualites/2024/le-commandement-du-ministere-de-l-interieur-dans-le-cyberespace-comcyber-mi-en-collaboration-avec-cybermalveillance.gouv.fr-lance-sency-crise | 18/12/2026 | Découpage avant / pendant / après la crise (V1) |
| SensCyber | INC | https://www.inc-conso.fr/content/senscyber-pour-tout-savoir-sur-les-risques-numeriques | 18/12/2026 (copie) | Compte obligatoire : piège à éviter |
| Module de diagnostic de Cybermalveillance (article) | Next | https://next.ink/brief_article/cybermalveillance-gouv-fr-lance-un-module-de-diagnostic-et-dassistance-en-ligne/ | 18/12/2026 | Renvoyer vers le dispositif officiel plutôt que le refaire |
| L'Atelier RGPD | CNIL | https://www.cnil.fr/fr/comprendre-le-rgpd/le-mooc-de-la-cnil | 18/12/2026 (copie) | Mises en situation professionnelles (protection des données, « plus tard ») |
| Cyber Aces | SANS | https://cyberaces.org/courses.html | 18/12/2026 (copie) | Modules gratuits courts |

Une page de forum (recréation d'un jeu par des fans) a été ouverte puis écartée comme source non fiable ; elle n'est pas listée.

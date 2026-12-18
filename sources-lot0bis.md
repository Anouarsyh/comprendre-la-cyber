# Lot 0-bis — corrections urgentes : chaîne de validation

Ce fichier accompagne le lot 0-bis (0B-01 à 0B-17). Pour chaque correction de contenu : texte avant / après (FR et EN), relecture du Rédacteur en chef, relecture anglaise, alerte juridique éventuelle, avis du CISO.
Les pages citées ont été ouvertes le 18 décembre 2026 ; quand une page n'a pas pu être lue, c'est écrit.

## Pages ouvertes pour ce lot (18/12/2026)

| Page | Ce qu'elle dit (résumé, pas de citation longue) | Sert à |
|---|---|---|
| FIRST, EPSS FAQ — https://www.first.org/epss/faq | EPSS estime la probabilité d'exploitation dans les 30 prochains jours ; multiplier l'EPSS par le CVSS « n'est jamais une bonne idée » ; une EPSS basse sur une faille du KEV « n'est pas une contradiction », suivre le KEV ; EPSS n'est pas un score de risque complet. | 0B-05, 0B-06, 0B-07 |
| FIRST, EPSS User Guide — https://www.first.org/epss/user-guide | Probabilité entre 0 et 1 ; à combiner avec le CVSS ; « ne doit jamais être traitée comme un score de risque ». | 0B-05 |
| CISA, BOD 22-01 — https://www.cisa.gov/binding-operational-directive-22-01 | Directive du 3 novembre 2021 pour les agences fédérales américaines : failles du catalogue KEV corrigées en deux semaines (six mois pour les CVE d'avant 2021), sans distinction Internet / interne. | 0B-06 |
| CISA, catalogue KEV — https://www.cisa.gov/known-exploited-vulnerabilities | La CISA recommande à toutes les organisations de suivre le catalogue et d'en prioriser la correction. | 0B-06 |
| FBI et CISA, avis AA23-320A « Scattered Spider » — https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a | Avis conjoint du 16 novembre 2023 (mis à jour le 21) : le groupe vise de grandes entreprises et leur support informatique, et convainc le support de réinitialiser mots de passe et jetons MFA. | 0B-08 |
| FTC, « How To Recognize and Avoid Phishing Scams » — https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams | Signes d'un message piégé (problème de compte, demande d'informations, faux remboursement…), vérification par un numéro ou un site déjà connu, signalement. | 0B-08 (remplace Verizon) |
| « Linguistic Properties of Multi-word Passphrases », USEC 2012 — https://passwordresearch.com/papers/paper243.html (page de résumé) | Les phrases choisies par les utilisateurs sont prévisibles ; des listes de titres et d'expressions suffisent à en deviner une partie ; loin d'être assez aléatoires contre une attaque hors ligne. | 0B-03 |
| cve.org, Metrics — https://www.cve.org/about/Metrics | **Page illisible sans JavaScript** : aucun chiffre lu. | 0B-08 (chiffre retiré) |
| CISA, « Vulnerability Review FY 2024/2025 » (PDF) | **Page refusée** (erreur côté site) : non lue, non citée. | 0B-08 |

---

## 0B-01 — Confidentialité : plus de promesse d'effacement automatique

Constat (TECH-01) : la page promettait un nettoyage chaque nuit (scores de plus de 90 jours supprimés, 100 meilleurs gardés). Ce nettoyage n'existe que dans un script de base de données préparé mais non appliqué. La base n'a été ni consultée ni modifiée.

**Conservation — FR**
- Avant : « Conservation : la configuration de la base prévoit un nettoyage automatique chaque nuit ; les scores de plus de 90 jours sont supprimés, et seuls les 100 meilleurs scores de chaque jeu sont gardés. Base légale : votre choix de publier. »
- Après : « Conservation : aucun effacement automatique des scores n'est en place pour le moment. Un score publié reste donc affiché sans limite de durée, jusqu'à ce que vous demandiez son retrait (voir « Vos droits » ci-dessous). Base légale : votre choix de publier. »

**Conservation — EN**
- Before: “Retention: the database is set up for an automatic clean-up every night; scores older than 90 days are deleted, and only the top 100 scores per game are kept. Legal basis: your choice to publish.”
- After: “Retention: no automatic deletion of scores is in place at the moment. A published score therefore stays on display with no time limit, until you ask for it to be removed (see “Your rights” below). Legal basis: your choice to publish.”

**Vos droits, sans adresse renseignée — FR**
- Avant : « … lorsqu'elle est renseignée ; dans tous les cas, les scores sont effacés automatiquement après 90 jours. »
- Après : « … lorsqu'elle est renseignée, en indiquant le jeu, le pseudo et la date approximative. »

**Your rights, no address provided — EN**
- Before: “… when one is provided; in any case, scores are deleted automatically after 90 days.”
- After: “… when one is provided, with the game, the nickname and the approximate date.”

Aucune coordonnée nouvelle : la page renvoyait déjà vers la page Contact et prévoyait déjà la demande de retrait par email.

**Hébergement — FR / EN** : « …Supabase (Supabase, Inc.), qui peut aussi héberger certaines images d'articles. » → « …Supabase (Supabase, Inc.). » ; “…which may also host some article images.” → retiré (l'appel aux images est supprimé, voir 0B-02).

- Rédacteur en chef : phrases courtes, ton factuel, aucune promesse. Validé.
- Relecture anglaise : “stays on display with no time limit” plus clair que “is kept indefinitely”. Validé.
- **Alerte juridique** : une politique de confidentialité doit indiquer la durée de conservation ou le critère qui la fixe. Le nouveau texte donne le critère réel (jusqu'à une demande de retrait). Il est exact, mais une conservation sans limite n'est pas une bonne pratique : la décision A-01 (appliquer le nettoyage ou retirer le classement public) reste à prendre par le propriétaire du site, puis ce paragraphe sera mis à jour. À faire relire par le propriétaire avant publication.
- CISO : **feu vert**. Motif : le texte décrit ce qui est réellement fait aujourd'hui ; il ne dépend plus d'un script non appliqué.

## 0B-02 — Plus aucun appel à Supabase au chargement d'une page

Constat (TECH-02) : db.js, chargé à chaque visite, appelait la table des images d'articles sur chaque page.
Code : db.js ne fait plus aucune requête en se chargeant (lecture des images retirée : les couvertures sont les SVG du site) et devient une balise inerte (data-need="db"). Dans les jeux Serpent, Casse-code et Mémoire, le classement public n'est plus lu à l'ouverture : un bouton « Afficher le classement » le charge ; publier un score le charge aussi. La CSP n'est pas modifiée (le retrait de Supabase de img-src est prévu au lot 5, L5-18).

**Connexions techniques — FR**
- Avant : « …pour lire le classement et certaines images, il peut aussi se connecter à la base Supabase du site. »
- Après : « Il ne se connecte à la base Supabase du site que si vous affichez le classement public d'un jeu (bouton « Afficher le classement ») ou publiez un score : l'ouverture d'une page n'y envoie rien. »

**Technical connections — EN**
- Before: “…to read the leaderboard and some images, it may also connect to the site's Supabase database.”
- After: “It only connects to the site's Supabase database if you show a game's public leaderboard (the “Show the leaderboard” button) or publish a score: opening a page sends nothing there.”

**Résumé en tête de page** : « Seulement si vous publiez un score : un pseudo, un score, un jeu, une date. » → « Rien ne part vers la base tant que vous n'affichez pas le classement ou ne publiez pas de score. » / “Only if you publish a score: a nickname, a score, a game, a date.” → “Nothing goes to the database until you show the leaderboard or publish a score.”

**Nouveau texte dans les jeux** : « Le classement public est hébergé par un service externe (Supabase) : il ne se charge que si vous le demandez. » / “The public leaderboard is hosted by an outside service (Supabase): it only loads if you ask for it.”

- Rédacteur en chef : validé. Relecture anglaise : validé.
- Alerte juridique : aucune ; le texte décrit le comportement vérifié par le test (aucune requête au chargement de l'accueil, d'un article, de la Confidentialité ni d'un jeu).
- CISO : **feu vert**. Motif : minimisation (plus de transfert d'adresse IP sans action du visiteur).

## 0B-03 — Testeur de mot de passe : phrases et citations

Constat (CT-01) : « je pense donc je suis » obtenait 123,5 bits (« plus que l'âge de l'univers ») ; « mon chien adore jouer » était compté comme quatre mots tirés au hasard.

Règle (calc-mdp.js, modèle pédagogique du site) :
- dès qu'il y a au moins deux mots séparés, on compte par mots, jamais par caractères ;
- mots tirés au hasard : environ 12,9 bits par mot (liste de 7 776 mots) ;
- phrase qui a un sens (présence de petits mots de liaison) : borne basse de 7 bits par mot plein, 2 bits par petit mot ;
- citation ou expression connue (liste locale d'une cinquantaine d'entrées FR et EN) : environ 11 bits ;
- le résultat affiché reste le plus petit des calculs.

Résultats : « je pense donc je suis » 11 bits ; « to be or not to be » 11 bits ; « mon chien adore jouer » 23 bits ; cinq mots tirés au hasard 65 bits ; « Az9!k » 33 bits (inchangé).

**Nouveaux messages — FR**
- « Citation ou expression connue (« … ») : c'est l'une des premières choses qu'essaie un logiciel de cassage. Y ajouter un mot ou un chiffre ne suffit pas. »
- « Phrase qui a un sens : elle vaut beaucoup moins que des mots tirés au hasard, car les logiciels de cassage essaient d'abord les phrases et expressions courantes. L'estimation retient une borne basse (environ 7 bits par mot, 2 pour un petit mot comme « le » ou « de »). »
- « Seulement N mots : visez 5 ou 6 mots tirés au hasard. »

**New messages — EN**
- “Well-known quote or saying (“…”): it is one of the first things cracking software tries. Adding a word or a number is not enough.”
- “A phrase that makes sense: it is worth much less than words picked at random, because cracking software tries common phrases and sayings first. The estimate uses a lower bound (about 7 bits per word, 2 for a small word like “the” or “of”).”
- “Only N words: aim for 5 or 6 words picked at random.”

- Rédacteur en chef : avertissement clair, sans jargon. Validé.
- Relecture anglaise : “saying” pour « expression » ; validé.
- CISO : **feu vert**. Motif : les phrases choisies par des humains sont prévisibles (article « Linguistic Properties of Multi-word Passphrases », USEC 2012, page de résumé ouverte) ; les valeurs 7 et 2 bits sont une borne basse choisie par le site, présentée comme telle, et non une mesure. La liste de citations est volontairement courte : elle illustre, elle ne prétend pas être complète.

## 0B-04 — Colossus

- FR avant : « C'est aussi pour Bletchley Park qu'est construit en 1944 Colossus, l'un des premiers calculateurs électroniques, destiné à casser un autre chiffre allemand. »
- FR après : « C'est aussi à Bletchley Park qu'est mis en service, en 1944, Colossus, l'un des premiers calculateurs électroniques, destiné à casser un autre chiffre allemand. »
- EN before: “Colossus, one of the first electronic computers, was also built for Bletchley Park in 1944, to break a different German cipher.”
- EN after: “Colossus, one of the first electronic computers, also went into service at Bletchley Park in 1944, to break a different German cipher.”
- Rédacteur en chef : aligné sur le quiz (« entre en service en 1944 »). Validé. Relecture anglaise : validé.
- CISO : **feu vert**. Motif : reprend la formulation déjà validée pour le quiz lors de la revue précédente ; l'article et le quiz ne se contredisent plus.

## 0B-05 / 0B-06 — Une seule règle de priorisation, avec plancher

Constat (TECH-07, CT-05) : 413 des 606 combinaisons « exploitée activement + interne ou isolée » tombaient en P3 (90 jours) ou P4.
Règle unique dans calc-prio.js, utilisée par l'outil Vulnérabilités (calculateur, file de traitement, bac à sable) :
1. score de contexte = CVSS × exposition × criticité + bonus d'exploitation (inchangé) ;
2. paliers inchangés (≥ 10 P1, ≥ 7 P2, ≥ 4 P3, sinon P4) — vérifié par test sur toutes les combinaisons non exploitées ;
3. **plancher : une faille exploitée activement (KEV) ne descend jamais sous P1, quelle que soit l'exposition** ; exploitée et exposée sur Internet : P0 ;
4. **EPSS est une probabilité, pas un multiplicateur du CVSS** (règle du FIRST) : elle ne change jamais le score ; une EPSS de 10 % ou plus avance d'un cran sans dépasser P1 ; une EPSS basse ne fait jamais descendre une faille exploitée ;
5. valeur manquante : hypothèse prudente, signalée.

Pourquoi « Trier les failles » garde son propre moteur : le jeu ne calcule pas une priorité P0-P4 mais simule une semaine (trois corrections par jour, attaques le soir, entrée au KEV le lendemain pour une EPSS haute) ; son générateur vérifie l'équilibre de chaque semaine à partir de sa stratégie de référence. Le brancher sur calc-prio.js changerait les semaines et leur équilibre sans gain pour le joueur. Le jeu suit déjà le même principe : une faille KEV interne y est visée dès la première intrusion (« rebond ») et sa stratégie de référence ne trie jamais par CVSS seul ni ne multiplie l'EPSS. Le futur outil « Advanced Vulnerability Triage » (L3-02) s'appuiera sur calc-prio.js.

**Texte de politique — FR**
- Avant : « Exemple de politique, à adapter : score = CVSS × exposition × criticité + bonus d'exploitation. Une faille exploitée activement (par exemple inscrite au catalogue KEV de la CISA) et exposée sur Internet passe en urgence : mesure de contournement tout de suite, correctif sous 24 à 72 h. C'est l'esprit de la décision « Act » de l'arbre SSVC de la CISA (2022), qui recommande de corriger ces failles le plus vite possible. »
- Après : « Modèle pédagogique du site, pas une norme : score = CVSS × exposition × criticité + bonus d'exploitation. Une faille exploitée activement (par exemple inscrite au catalogue KEV de la CISA) ne descend jamais sous la priorité 1 (7 jours), même sur le réseau interne : un attaquant déjà entré s'en sert pour rebondir. La CISA impose d'ailleurs aux agences fédérales américaines de corriger les failles du catalogue en deux semaines, sans distinguer Internet et réseau interne. Exploitée et exposée sur Internet, elle passe en urgence : contournement tout de suite, correctif sous 24 à 72 h, dans l'esprit de la décision « Act » de l'arbre SSVC de la CISA. Chaque organisation fixe ses propres délais. »

**Policy text — EN**
- Before: “Sample policy, to adapt: score = CVSS × exposure × criticality + exploitation bonus. A flaw that is actively exploited (for example listed in CISA's KEV catalogue) and exposed to the Internet becomes urgent: a workaround right away, a fix within 24 to 72 hours. This follows the spirit of the “Act” decision in CISA's SSVC decision tree (2022), which recommends fixing such flaws as soon as possible.”
- After: “The site's teaching model, not a standard: score = CVSS × exposure × criticality + exploitation bonus. An actively exploited flaw (for example listed in CISA's KEV catalogue) never drops below priority 1 (7 days), even on the internal network: an attacker who is already inside uses it to move further. CISA requires US federal agencies to fix catalogue flaws within two weeks, with no distinction between the Internet and the internal network. If it is exploited and exposed to the Internet, it becomes urgent: a workaround right away, a fix within 24 to 72 hours, in the spirit of the “Act” decision in CISA's SSVC tree. Each organisation sets its own deadlines.”

**Nouvelles explications sous le résultat — FR / EN**
- « Faille exploitée activement : jamais moins que P1, même si elle n'est pas exposée sur Internet. Un attaquant déjà entré par une autre porte s'en sert pour rebondir. » / “Actively exploited flaw: never lower than P1, even if it is not exposed to the Internet. An attacker who got in through another door uses it to move further.”
- « EPSS de 10 % ou plus : la priorité avance d'un cran. L'EPSS est une probabilité, elle ne multiplie pas le score. » / “EPSS of 10% or more: the priority moves up one step. EPSS is a probability; it does not multiply the score.” (affiché seulement quand une EPSS est fournie ; le calculateur actuel n'en demande pas)
- « Valeur manquante : l'hypothèse la plus prudente a été retenue, à confirmer. » / “Missing value: the most cautious assumption was used, to be confirmed.”

- Rédacteur en chef : « modèle pédagogique, pas une norme » en tête ; validé.
- Relecture anglaise : “move further” plutôt que “pivot” pour un public débutant ; orthographe britannique (“organisation”, “catalogue”) gardée. Validé.
- CISO : **feu vert**. Motifs : (1) la BOD 22-01 (ouverte) fixe deux semaines pour les failles du KEV sans distinguer Internet et interne, et la page KEV recommande à toutes les organisations d'en prioriser la correction : un plancher P1 (7 jours) est cohérent et plus strict ; (2) la FAQ EPSS du FIRST (ouverte) dit que multiplier EPSS et CVSS n'a pas de sens et que la preuve d'exploitation l'emporte sur une EPSS basse ; (3) le texte affiché précise que c'est un modèle pédagogique et que chaque organisation fixe ses délais. Tests : tests/prio.test.mjs (10 tests, dont 909 combinaisons exploitées toutes ≤ P1).

## 0B-07 — « Trier les failles » : une faille KEV à EPSS basse

Le jeu n'a pas de « niveau avancé » (une seule semaine de cinq jours) : la faille KEV interne du **jour guidé** a désormais toujours une EPSS basse (0,5 à 6 %), avec l'explication ; les autres jours, une KEV interne peut avoir une EPSS de 1 à 90 %. Même nombre de tirages : les semaines restent déterministes ; l'EPSS d'une KEV interne n'entre dans aucune stratégie.

- Jour guidé FR, ajout : « Son EPSS est basse, et pourtant elle est déjà exploitée : l'EPSS est une prévision, elle ne remplace pas le KEV. »
- Guided day EN, added: “Its EPSS is low, yet it is already exploited: EPSS is a forecast, it does not replace KEV.”
- Leçon FR, ajout : « Une EPSS basse ne rassure pas sur une faille déjà au catalogue KEV : la preuve d'exploitation l'emporte. »
- Lesson EN, added: “A low EPSS is no comfort for a vulnerability already in the KEV catalogue: proof of exploitation wins.”
- Rédacteur en chef : validé. Relecture anglaise : validé.
- CISO : **feu vert**. Motif : FAQ EPSS du FIRST (ouverte) : une EPSS basse sur une faille du KEV n'est pas une contradiction ; suivre le KEV.

## 0B-08 — Statistiques non sourcées

**CVE 2024**
- FR avant : « …publiées sous un identifiant CVE : plus de 40 000 rien qu'en 2024. Aucune équipe… » → après : « …publiées sous un identifiant CVE. Aucune équipe… »
- EN before: “…under a CVE identifier: more than 40,000 in 2024 alone. No team…” → after: “…under a CVE identifier. No team…”
- Motif : la page officielle des métriques (cve.org) ne s'affiche pas sans JavaScript et le rapport CISA a été refusé ; aucune source officielle lue. « Des dizaines de milliers chaque année » reste, sans chiffre précis.

**Récupération de compte, 2023**
- FR avant : « …l'attaquant passera par là : plusieurs grandes entreprises ont été compromises ainsi en 2023. »
- FR après : « …l'attaquant passera par là : en novembre 2023, le FBI et la CISA ont décrit un groupe d'attaquants qui visait de grandes entreprises en convainquant leur support informatique de réinitialiser mots de passe et doubles authentifications. »
- EN before: “…that is the way attackers will go: several large companies were breached exactly like this in 2023.”
- EN after: “…that is the way attackers will go: in November 2023, the FBI and CISA described a group of attackers who targeted large companies by talking their IT help desks into resetting passwords and multi-factor authentication.”
- Source ajoutée (FR / EN) : « FBI et CISA, avis conjoint AA23-320A « Scattered Spider » (novembre 2023)… » / “FBI and CISA, joint advisory AA23-320A “Scattered Spider” (November 2023)…”

**Verizon DBIR** (source de « Repérer un faux message » qui n'appuyait aucune phrase) → remplacée par « FTC (autorité américaine de protection des consommateurs), « How To Recognize and Avoid Phishing Scams » : les signes d'un message piégé et la vérification par un canal connu. » / “FTC (US consumer protection agency), “How To Recognize and Avoid Phishing Scams”: the signs of a phishing message and checking through a channel you know.” (l'article garde 3 sources, minimum du contrôle).

- Rédacteur en chef : validé. Relecture anglaise : validé.
- CISO : **feu vert**. Motifs : chiffre non vérifiable retiré ; phrase 2023 reformulée pour dire exactement ce que dit l'avis ouvert (aucun nom d'entreprise, aucun chiffre) ; source FTC ouverte et en rapport avec l'article.

## 0B-09 — Alignement sur les formulations validées

**Article « Repérer un faux message »**
- FR avant : « Mot de passe saisi ? Changez-le tout de suite, partout où il est réutilisé, … Coordonnées bancaires données ? Appelez votre banque. »
- FR après : « Mot de passe saisi ? Changez-le tout de suite, sur le vrai site et partout où il est réutilisé, … Numéro de carte ou code donné ? Appelez votre banque sans attendre et faites opposition. »
- EN before: “Entered a password? Change it right away, everywhere you reuse it, … Gave out bank details? Call your bank.”
- EN after: “Entered a password? Change it right away, on the real site and everywhere you reuse it, … Gave out a card number or a code? Call your bank without waiting and have the card blocked.”

**Glossaire, règle 3-2-1**
- FR avant : « …dont une hors ligne ou hors site. C'est elle qui permet de repartir après un rançongiciel. »
- FR après : « …dont une à l'écart : hors de chez vous, et si possible débranchée. Une copie restée branchée ou synchronisée peut être chiffrée elle aussi par un rançongiciel. »
- EN before: “…with one offline or off-site. It is what lets you recover after ransomware.”
- EN after: “…with one kept apart: away from home, and unplugged if possible. A copy that stays connected or synced can be encrypted by ransomware too.”

**Glossaire, HTTPS et TLS**
- FR avant : « Le cadenas du navigateur : … Attention, un site d'hameçonnage peut aussi avoir un cadenas. »
- FR après : « Le « https » au début de l'adresse (certains navigateurs n'affichent plus de cadenas) : … Attention, un site d'hameçonnage peut aussi être en https. »
- EN before: “The browser padlock: … Beware: a phishing site can have a padlock too.”
- EN after: “The “https” at the start of the address (some browsers no longer show a padlock): … Beware: a phishing site can use https too.”

- Rédacteur en chef : reprend mot pour mot la fiche mémo, le quiz et l'article Wi-Fi déjà validés. Validé. Relecture anglaise : validé.
- CISO : **feu vert**. Motif : le conseil le plus faible disparaît ; corrections CISO précédentes intactes (contrôle par recherche sur tout le site).

## 0B-10 — RGPD, 72 heures avec sa condition (article sauvegarde)

- FR avant : « …le RGPD impose en Europe de prévenir l'autorité de protection des données sous 72 heures. »
- FR après : « …le RGPD impose en Europe de prévenir l'autorité de protection des données dans les 72 heures après en avoir eu connaissance, sauf si la violation ne présente pas de risque pour les personnes. »
- EN before: “…the GDPR requires notifying the data protection authority within 72 hours.”
- EN after: “…the GDPR requires notifying the data protection authority within 72 hours of becoming aware of the breach, unless it is unlikely to result in a risk to people.”
- Rédacteur en chef : reprend la formulation de l'outil Plan de réponse. Validé. Relecture anglaise : reprend le texte anglais de l'outil Plan. Validé.
- Alerte juridique : aucune (formulation déjà publiée dans l'outil Plan).
- CISO : **feu vert**. Motif : même formulation que l'outil Plan et l'article compte piraté, déjà validés.

## 0B-11 — Parcours « Débuter »

- FR avant : « Lisez l'article, puis entraînez-vous sur les huit emails du jeu. » → après : « Lisez l'article, puis entraînez-vous sur les messages du niveau Débutant du jeu. »
- EN before: “Read the article, then practise on the eight emails in the game.” → after: “Read the article, then practise on the messages in the game's Beginner level.”
- Rédacteur en chef : validé. Relecture anglaise : validé. CISO : **feu vert** (texte exact : le niveau compte maintenant des emails, des SMS, un QR code et une notification).

## 0B-12 — Quiz Wi-Fi : ce que garantit le HTTPS

- FR avant : réponse « Que personne sur le réseau ne peut lire l'échange entre vous et le site. » ; explication « Oui, et c'est tout. Il ne dit pas que le site est honnête : un faux site de banque peut avoir son cadenas. »
- FR après : réponse « Que l'échange est chiffré et que le site a prouvé son nom de domaine. » ; explication « Oui : personne sur le réseau ne peut lire l'échange. Mais il ne dit pas que le site est honnête : un faux site de banque peut avoir son cadenas. »
- EN before: answer “That nobody on the network can read the exchange between you and the website.”; explanation “Yes, and that's all. It doesn't say the website is honest: a fake banking site can have a padlock.”
- EN after: answer “That the exchange is encrypted and the website has proved its domain name.”; explanation “Yes: nobody on the network can read the exchange. But it doesn't say the website is honest: a fake banking site can have a padlock.”
- Rédacteur en chef : validé. Relecture anglaise : validé.
- CISO : **feu vert**. Motif : cohérent avec le glossaire (chiffrement + nom prouvé) ; la nuance « pas honnête pour autant » est gardée.

## 0B-13 — Outil email : proposition SPF qui n'autoriserait aucun serveur

Pour `v=spf1 ptr ~all`, la proposition devient `v=spf1 ip4:IP_ADDRESS ~all` (avant : `v=spf1 ~all`), avec une note en gras :
- FR : « Remplacez IP_ADDRESS par l'adresse de votre serveur d'envoi, ou par les include de vos services d'envoi : sans cela, cet enregistrement n'autorise aucun serveur et vos propres emails échoueraient au contrôle. »
- EN: “Replace IP_ADDRESS with your sending server's address, or with the includes of your sending services: without it, this record authorises no server and your own emails would fail the check.”
- Les autres propositions sont inchangées (`v=spf1 -all`, domaine qui n'envoie pas d'email, reste « bon » sans proposition).
- Rédacteur en chef : validé. Relecture anglaise : “authorises” (britannique). Validé.
- CISO : **feu vert**. Motif : même principe que le marqueur DOMAIN déjà présent ; empêche de publier tel quel un enregistrement qui bloquerait ses propres emails.

## Corrections techniques sans texte visible (pour mémoire)

- 0B-14 : records des jeux (morpion, serpent, casse-code, mémoire, configuration) validés avant affichage (entier positif, sinon valeur par défaut).
- 0B-15 : lecture validée des failles injectées (migration dans calc-prio.js), testée.
- 0B-16 : le routeur et l'animation des outils n'acceptent que leurs propres routes (#constructor, #__proto__… : « Page introuvable »).
- 0B-17 : « Phishing ou pas ? », « Chaîne d'attaque » et « Trouvez l'erreur de configuration » : le bouton « Suivant », qui reçoit le focus, lit le verdict et son explication (aria-describedby). Les jeux « IA piégée », « Vérifier avant d'agir », « Trier les failles », « Pare-feu express », « Roue de César », « Pixels cachés », « Mots mêlés » ont une zone d'annonce qui reste en place : rien à changer. Le quiz des articles place le focus sur le message lui-même : rien à changer.
- CISO : sans objet (pas de contenu de sécurité nouveau).

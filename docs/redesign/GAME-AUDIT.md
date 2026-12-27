# GAME-AUDIT — audit des 18 jeux et propositions de refonte

24 décembre 2026. Branche `phase2/cyber-atlas-ays-games`. Rôle : Game UX & Interaction Designer. Audit : document seulement. **Mise à jour du 25 décembre 2026 : les trois prototypes recommandés sont réalisés en code (Phishing ou pas ?, Trier les failles, Serpent de données) ; voir « Prototypes réalisés » en fin de document. Mise à jour du 27 décembre 2026 : gabarit animé commun, Lumi et Faisceau enrichis, modes en plus ; voir « Phase 4 : jeux avancés ».**

Lu pour cet audit : `games.js`, `v2/jeu.js` (gabarit `CY.gpage` / `CY.gend`), chaque `game-*.js` avec ses fichiers `-fr` / `-en` et sa feuille `.css`, `v2/fiches.js` (format, thème, niveau, durée), `data-pratique.js` (`CHAIN`), `v3/pratiquer.js`, `v3/visuels.js`, `v3/univers.js` (liste `SIM`), `docs/redesign/AUDIT-V3.md` § 2.4 et § 3.2.

## Règles qui encadrent toutes les propositions

- **Aucun jeu supprimé.** Les 18 routes `#jeu-*` restent, ainsi que `#jeux`, `#jeux-pedagogiques` et `#jeux-detente` (V3-08).
- **Règles pédagogiques inchangées.** Les cas, les bonnes réponses, les barèmes (2 / 1 / 0, 100 / 50 / 0, etc.), les explications et les sources restent ceux des fichiers actuels. Une nouvelle mécanique **réorganise** ces données ; toute modification de texte cyber passe par le CISO.
- **Tout reste local** : aucun compte, aucun envoi, aucun classement en ligne (retiré au lot R2). Records dans `CY.store` sous les clés existantes ; toute clé nouvelle est ajoutée à la liste de Confidentialité.
- **Cœurs testés intouchables** : `PatchTriage` (`tests/triage`), `PixelsCore` (`tests/pixels`), code de partie de la fraude (`CY.FRAUDE`), défi par lien du phishing (`DEFI`, liste blanche), mot du jour (`CY.MOT.wordOf`), contrôles `qa/cas-check.mjs` et `qa/f7-check.mjs`.
- **Gabarit commun gardé** : en-tête, « Jouer », zone de jeu, fin de partie, « Rejouer mes erreurs », contenus liés (`v2/jeu.js`). La refonte porte sur l'intérieur de `#g7-zone`.
- Cibles de jeu ≥ 48 px (`--cible-jeu`), aucune action qui n'existe qu'en glisser (WCAG 2.5.7), information jamais portée par la couleur seule, `prefers-reduced-motion` respecté, jetons V3 seulement (les 14 feuilles `game-*.css` emploient encore les alias v1 `--card`, `--a1`, `--a2`, `--ink` : AUDIT-V3 § 4).

## Classement

Le site range aujourd'hui les jeux en deux formats (`v2/fiches.js` : `p` jeu pédagogique, `d` jeu de détente) et place six d'entre eux dans « Simulations et labos » (`SIM` de `v3/univers.js`). Pour la refonte, la catégorie est donnée **d'après la mécanique** :

- **pédagogique** : une situation, une décision, une explication (5 jeux) ;
- **simulation** : un système avec un état qui évolue et des conséquences entre les tours (2 jeux) ;
- **détente** : un jeu de logique, de mémoire ou de réflexe, avec un rappel cyber facultatif (11 jeux).

Le rangement actuel est noté dans chaque bloc. Constat transversal : `docs/redesign/PHASE2.md` parle de « quatre jeux de détente » (Morpion, Serpent, Casse-code, Mémoire), alors que la catégorie en compte **onze** (`FUN()` d'`app.js`) ; seuls ces quatre ont une vignette propre (`FUN_DECOR` de `v3/visuels.js`), le Mot mystère reprend son décor de l'accueil (`DECOR`), les six autres (Câblage, César, Bits, Mots mêlés, Pixels, Pare-feu) affichent le décor de repli commun `FUN_GEN`. Autre constat : dans `#pratiquer`, la grille mise en avant `JEUX = ['jeu-phishing', 'jeu-mot', 'jeu-cablage']` est filtrée sur les jeux pédagogiques : seul Phishing s'y affiche et le décor `CABLAGE` de `v3/pratiquer.js` n'est jamais montré.

---

## A. Jeux pédagogiques

### 1. Phishing ou pas ?

- **Route** : `#jeu-phishing` (sous-adresse `#jeu-phishing/defi-1-<partie>-<score>-<total>`)
- **Objectif** : reconnaître un message piégé (email, SMS, messagerie, QR code, demande MFA, consentement OAuth, fausse page) et savoir pourquoi.
- **Catégorie** : pédagogique (enquête) — rangement actuel : jeu pédagogique, niveau 1, 10 min, « Solo ou défi ».
- **Mécanique actuelle** : une carte par message (`card()`), deux boutons de même poids « Légitime » / « Phishing ». Niveau Débutant : 8 emails `PHISH` + 8 messages intercalés aux positions 1, 3, 5, 8, 10 (16 cas) ; niveau Pro : 12 cas. Entraînement par thème (`TH` : mail, sms, qr, mfa, page), puisé dans les deux niveaux. Un lien fictif `.fake` survolé, touché ou activé au clavier révèle son adresse dans `#p-dest` sans jamais l'ouvrir. Après la réponse : verdict, raisons (`why`), conseil (`tip`), et **indices numérotés allumés dans la carte** (`lightClues()` : `HL` relie chaque raison à un endroit du message : `@de`, `@url`, `@pj`, `@subj`, ou un extrait de texte). Score = bonnes réponses ; « Rejouer mes erreurs » ; défi par lien lu en liste blanche, score non vérifié, rien envoyé.
- **Public** : grand public (Débutant), salariés (Pro).
- **Difficulté** : 1 à 2.
- **Expérience actuelle (forces)** : contenus riches et sourcés (Cybermalveillance, CISA), sept types de messages, lien révélé sans risque, indices localisés dans la carte après coup, accessibilité soignée (focus sur « Suivant », `aria-describedby` sur le verdict), défi entre amis sans serveur.
- **Limites** : c'est un **quiz binaire déguisé** : on peut répondre sans rien inspecter, à pile ou face ; l'inspection (lien, expéditeur, pièce jointe) n'est récompensée nulle part ; les indices n'apparaissent qu'**après** la réponse, donc on lit au lieu de chercher ; aucune conséquence (cliquer sur un faux lien n'a pas de suite) ; aucune action réaliste (signaler, supprimer, vérifier par un autre canal) ; progression limitée à une barre `.prog` ; feedback textuel long sur mobile (la carte puis la liste des raisons) ; styles intérieurs v1 (`game-phish.css`).
- **Proposition de refonte — « Boîte de réception, mode enquête »** :
  - L'écran devient une boîte de réception fictive (liste à gauche ou en haut sur mobile, message ouvert dessous). Chaque message est une **enquête courte** : le joueur touche les zones suspectes du message (expéditeur, adresse du lien révélée, pièce jointe, ton d'urgence, demande inhabituelle). Ces zones sont **exactement les cibles `HL` existantes** : chaque indice trouvé est marqué d'une pastille numérotée et ajouté à un carnet d'indices.
  - Puis une **action** au lieu d'un verdict : « Signaler », « Supprimer », « Vérifier par un autre canal », « Traiter normalement ». Correspondance sans changement de règle : piège → signaler (meilleur) ou supprimer (accepté) ; légitime → traiter. Le barème de base reste « bonne nature / mauvaise nature » ; les indices trouvés donnent un **bonus d'enquête** affiché à part (le score officiel et le défi par lien restent le nombre de bonnes réponses).
  - Conséquence visible et sobre : un faux message traité « normalement » ouvre une page de **débrief** « ce qui se serait passé » (texte déjà présent dans `why` / `tip`), jamais une fausse page de saisie.
  - Indices non trouvés révélés en fin de message (comportement actuel), « Rejouer mes erreurs » gardé, thèmes gardés comme « dossiers » de la boîte.
  - Mobile : un message à la fois, carnet d'indices en tiroir bas, zones de toucher ≥ 48 px (padding autour des extraits).
  - Données : `PHISH`, `NEW`, `HL` inchangés ; un champ facultatif « action conseillée » n'est **pas** nécessaire (déduit de `piege`).
- **Effort estimé** : L (nouvelle interface, cibles tactiles autour d'extraits de texte, tests `qa/cas-check.mjs` à étendre aux zones).
- **État** : **prototype** (25 déc. 2026) : enquête visuelle avant le verdict, zones = indices `HL`, retour repérés / manqués, bilan par type d'indice ; cas, score, défi par lien inchangés. Voir « Prototypes réalisés ».

### 2. Vérifier avant d'agir

- **Route** : `#jeu-verifier`
- **Objectif** : appliquer la bonne procédure de vérification devant une demande de virement, de code ou de changement de RIB.
- **Catégorie** : pédagogique (décision) — rangement actuel : jeu pédagogique, placé dans « Simulations et labos ».
- **Mécanique actuelle** : 2 niveaux (Vie perso, Travail), 16 scénarios par niveau, **8 tirés** par partie avec un tirage équilibré (`draw8()` : 2 légitimes, au moins un « rappeler », un « signaler », un « double validation »). Une carte par canal (SMS, appel, visio, email, messagerie, application, fenêtre surgissante) et 4 décisions (`run` exécuter, `call` rappeler, `dual` double validation, `report` signaler), raccourcis 1 à 4. Barème : meilleure procédure 100, prudente acceptée 50, sinon 0, bonus de série 20 × (série − 1) plafonné à 100. Record par niveau (`cyber-verifier-record`), erreurs rejouées hors record.
- **Public** : grand public et salariés.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : barème qui récompense la procédure et non le flair (vérifier une demande légitime rapporte quand même) ; tirage équilibré ; icônes de canal ; raccourcis clavier ; leçon courte à chaque manche.
- **Limites** : succession de cartes sans fil conducteur (aucune journée, aucune personne qui revient) ; quatre boutons toujours identiques : la mécanique est un QCM à 4 choix ; aucune conséquence entre les manches (un virement exécuté à tort n'a pas de suite) ; la série est le seul ressort ; sur mobile, les 4 boutons avec titre et sous-titre poussent la carte hors de l'écran.
- **Proposition de refonte — « Une journée au téléphone »** :
  - Les 8 scénarios tirés deviennent **une journée** : une file de notifications qui arrivent (matin, midi, après-midi) sur un téléphone ou un poste fictif. Le joueur ouvre chaque demande, puis choisit la procédure par **gestes concrets** : « Raccrocher et rappeler » ouvre un annuaire fictif où il doit choisir le numéro **déjà connu** (pas celui du message), « Double validation » l'envoie chercher une collègue fictive, « Signaler » ouvre le bouton de signalement.
  - Les 4 décisions et le barème 100 / 50 / 0 restent identiques ; le geste ne fait que les **mettre en scène**. Une jauge « argent de l'entreprise » (Travail) ou « compte personnel » (Vie perso) descend si une fraude est exécutée : conséquence visible, recalculée seulement à partir des choix (aucune nouvelle règle).
  - Bilan de journée : chronologie des 8 demandes, la procédure attendue, les sommes « sauvées ».
  - Mobile : décisions dans une barre collée en bas (DESIGN-SYSTEM § 10), carte au-dessus.
- **Effort estimé** : M.
- **État** : à faire.

### 3. Assistant IA : sûr ou piégé ?

- **Route** : `#jeu-ia`
- **Objectif** : superviser un assistant IA qui lit des contenus et propose d'agir : repérer l'injection de consignes, la fuite de données, l'action non demandée.
- **Catégorie** : pédagogique (décision) — rangement actuel : jeu pédagogique, « Simulations et labos ».
- **Mécanique actuelle** : 14 scénarios par langue, 8 tirés (3 à bloquer, 2 à autoriser, 2 à confier à l'humain, 1 au hasard). Trois blocs : la demande de la personne, la source lue par l'assistant (email, document, page, liste ; `src.x` = ligne injectée), l'action proposée (`act.x` = paramètre fautif). Trois décisions : autoriser, bloquer, demander à l'humain. Barème 100 / 40 / 0 (« demander » est toujours prudent, « bloquer » au lieu de « demander » aussi), bonus de série, record `cyber-ia-record`.
- **Public** : salariés, curieux de l'IA.
- **Difficulté** : 2.
- **Expérience actuelle (forces)** : scénarios réalistes et variés (texte blanc en taille 1, image qui exfiltre par son adresse, paiement), structure demande / source / action très claire, ligne fautive marquée après coup.
- **Limites** : on peut décider sans lire la source ; la ligne injectée et le paramètre fautif (`x`) ne servent qu'à l'explication, jamais au jeu ; trois boutons = QCM ; aucune conséquence (l'email part ou pas, rien ne se voit) ; long à faire défiler sur mobile (trois blocs empilés).
- **Proposition de refonte — « Le journal de l'assistant »** :
  - Le joueur est le **garde-fou** : l'action proposée s'affiche comme une demande d'autorisation ; avant de décider, il peut **pointer** la ligne de la source qui l'inquiète et le paramètre de l'action qui ne correspond pas à la demande (les index `src.x` et `act.x` existants deviennent des cibles). Trouver la bonne ligne donne un bonus d'analyse affiché à part du score officiel.
  - Les trois décisions et le barème 100 / 40 / 0 restent ; seule la mise en scène change. Conséquence : un journal d'activité fictif montre ce que l'assistant a fait (« 10 emails transférés à … ») ou ce qui a été évité.
  - Mobile : onglets « Demande / Ce qu'il a lu / Ce qu'il veut faire » au lieu de trois blocs empilés, décision en barre basse.
- **Effort estimé** : M.
- **État** : à faire.

### 4. Trouvez l'erreur de configuration

- **Route** : `#jeu-config`
- **Objectif** : repérer la ligne dangereuse d'une configuration (pare-feu, partage en ligne, mots de passe, routeur, sauvegardes, départ d'une salariée…) et connaître le réglage sûr.
- **Catégorie** : pédagogique (enquête) — rangement actuel : jeu pédagogique, niveau 3, « Simulations et labos ».
- **Mécanique actuelle** : 8 configurations fixes, dans un ordre fixe ; chaque fichier fictif affiche 4 à 6 lignes, une seule est fautive (`k`). Le joueur touche une ligne ; verdict, raison (`why`), réglage sûr (`fix`). Navigation par flèches entre les lignes. Score sur 8, record `cyber-config-record`, résumé final des 8 lignes fautives.
- **Public** : informaticiens débutants, responsables de petite structure.
- **Difficulté** : 3 (fiche), en pratique 2.
- **Expérience actuelle (forces)** : fichiers crédibles (`perimetre.regles`, `partage-compta.cfg`), une seule réponse par fichier, explication et correctif concrets, clavier soigné.
- **Limites** : une seule tentative par fichier, ordre toujours identique : **rejouabilité nulle** ; on choisit une ligne, on ne corrige rien ; aucune conséquence ; les autres lignes (souvent de bons réglages, comme « chiffrement activé ») ne sont jamais expliquées, alors qu'elles enseignent aussi ; pas de « Rejouer mes erreurs » (le gabarit le permet) ; police mono en petite taille sur mobile.
- **Proposition de refonte — « Revue de configuration »** :
  - Chaque fichier devient une **revue** en deux temps : (1) repérer la ligne dangereuse (règle actuelle, inchangée, seule notée) ; (2) **choisir le correctif** parmi trois réglages proposés, dont le `fix` existant (les deux autres sont des distracteurs à écrire et à faire valider par le CISO : non noté tant qu'ils ne sont pas validés). Le fichier se réécrit alors avec la ligne corrigée en surbrillance : la conséquence est le fichier sain.
  - Ordre des 8 fichiers mélangé à chaque partie, « Rejouer mes erreurs » branché sur `CY.gend` (paramètres `errs` et `replay`).
  - En fin de partie : « ce qui était déjà bien » (les bonnes lignes repérées comme telles) en lecture seule, sans barème.
  - Mobile : lignes en pleine largeur, numéro de ligne visible, retour à la ligne des valeurs longues.
- **Effort estimé** : S (étape 1 et mélange) puis M (étape 2, après validation CISO des distracteurs).
- **État** : à faire.

### 5. Désamorcez la fraude

- **Route** : `#jeu-fraude`
- **Objectif** : savoir répondre à un faux appel (faux président, faux conseiller bancaire, faux fournisseur) : raccrocher, rappeler sur un numéro connu, double validation, ne jamais agir sous la pression.
- **Catégorie** : pédagogique (décision, jeu de rôle) — rangement actuel : jeu pédagogique, « Solo ou duo », « Simulations et labos ».
- **Mécanique actuelle** : 3 scénarios × 3 variantes de montant, 3 répliques par scénario, 3 réponses par réplique notées 2 (procédure qui protège), 1 (prudent, insuffisant) ou 0 ; score sur 6. Mode solo (la réplique s'affiche) ou duo sur deux appareils **sans aucune connexion** : l'appelant reçoit un code de 4 signes (23 signes sans ambiguïté, signe de contrôle), le dit à voix haute, la cible le saisit et obtient le même scénario ; l'appelant lit ses répliques, la cible choisit ses réponses. Fin : récapitulatif et « la procédure en 4 gestes ».
- **Public** : salariés, comptabilité, grand public.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : idée originale (jeu de rôle oral sans réseau), répliques de pression génériques relues par le CISO, procédure claire, code robuste aux fautes de frappe.
- **Limites** : solo très court (3 choix) et identique d'une partie à l'autre à la variante près ; la pression (urgence, autorité) n'est que du texte : rien ne presse le joueur ; en duo, l'appelant n'a aucun retour sur ce que fait la cible ; pas de « Rejouer mes erreurs » ; le choix « 1 point » est parfois difficile à distinguer du « 2 points » sans relire.
- **Proposition de refonte — « L'appel »** :
  - Mise en scène d'un **appel en cours** : écran de téléphone fictif, nom affiché, durée qui défile (purement visuelle, **sans** limite de temps notée, pour ne pas punir la lecture ; en mouvement réduit, durée fixe). Chaque réplique arrive comme une bulle, les trois réponses comme des choix de dialogue.
  - Conséquence sur la suite **sans nouvelle règle** : après une réponse à 2 points qui raccroche, l'appel se termine (« vous avez raccroché ») et les répliques restantes sont montrées en « ce que l'escroc aurait dit » ; le score reste calculé sur les 3 répliques comme aujourd'hui (les répliques non jouées sont comptées comme le choix protecteur déjà fait, règle à valider par le CISO avant d'être activée ; à défaut, l'appel continue comme aujourd'hui).
  - Duo : l'appelant voit, après le script, la grille « ce qu'elle devait faire » (existante) et un champ local pour noter le score que la cible lui annonce, rien n'est transmis. Code de partie intouchable.
  - « Rejouer mes erreurs » : rejouer la même variante.
- **Effort estimé** : M.
- **État** : à faire.

---

## B. Simulations

### 6. Trier les failles

- **Route** : `#jeu-triage`
- **Objectif** : comprendre que la gravité (CVSS) n'est pas la priorité : exploitation réelle (KEV), probabilité d'exploitation (EPSS), exposition et importance du bien comptent davantage.
- **Catégorie** : simulation — rangement actuel : jeu pédagogique, niveau 3, « Simulations et labos ».
- **Mécanique actuelle** : une semaine fictive de 5 jours générée par graine (`PatchTriage.generate`, mulberry32, semaines vérifiées par `check()`) ; chaque matin des failles `DEMO-2026-…` arrivent avec CVSS, EPSS, KEV, exposition (Internet, interne, isolé) et criticité. Le joueur coche **3 corrections** et **1 contournement** par jour (cases à cocher), trie la liste (arrivée, CVSS, EPSS), puis « Terminer la journée ». Le soir, une tentative d'exploitation vise les failles KEV exposées sur Internet (une KEV interne seulement après une première intrusion, coût 100) ; EPSS ≥ 50 % → KEV le lendemain, 10 à 50 % → parfois deux jours plus tard ; un contournement protège deux nuits. Jour 1 guidé (questions le matin, explication le soir). Score : menaces bloquées pondérées par la criticité ; bilan comparé à une stratégie « CVSS d'abord » et à la stratégie de référence ; même semaine rejouable ; record `cyber-triage-record`.
- **Public** : informaticiens, gestion des vulnérabilités, curieux avancés.
- **Difficulté** : 3.
- **Expérience actuelle (forces)** : **seul vrai système** du site : un état qui évolue, des conséquences le soir, une comparaison chiffrée qui démontre la leçon ; cœur déterministe testé (`tests/triage.test.mjs`) ; jour guidé ; glossaire et règles repliables ; FR / EN gardés en cours de partie.
- **Limites** : l'interface est un **formulaire** (cartes et cases à cocher) qui cache la simulation : on ne voit ni le réseau, ni le trajet des attaques, ni la menace qui monte ; la nuit est un compte rendu texte ; chaque case cochée redessine tout le tableau (`render(null)` puis restauration du focus et du défilement) ; sur mobile, une longue liste de cartes avec 5 étiquettes chacune ; les étiquettes CVSS / EPSS / KEV se ressemblent ; le bilan est riche mais très textuel.
- **Proposition de refonte — « Salle de veille »** :
  - **Plan de l'entreprise** en trois zones (Internet, interne, isolé) au trait : chaque faille est un jeton posé sur le bien touché (taille = criticité, pictogramme + mot pour KEV, barre EPSS). Le joueur attribue ses **3 jetons « correctif »** et son **jeton « contournement »** par un toucher ou une touche (jamais en glisser seulement) ; la file à droite reste disponible comme vue liste accessible et pour le tri.
  - **Nuit animée** courte : les tentatives partent d'Internet vers les failles visées ; bloquées (bouclier + mot « bloquée ») ou réussies (mot « intrusion »), puis rebond vers l'interne si `pivot`. En mouvement réduit : état final directement, même texte.
  - Matin suivant : les failles promues au KEV changent de forme sur le plan (signal visuel + annonce `aria-live` existante).
  - Bilan : chronologie de la semaine (5 colonnes jour / nuit) avec, pour chaque menace, le jour où elle a été traitée ; comparaison aux deux stratégies conservée.
  - **`PatchTriage` n'est pas modifié** : l'interface lit `Core.open`, `Core.news`, `Core.endDay`, `Core.score` comme aujourd'hui.
  - Performance : mise à jour ciblée du jeton touché au lieu de redessiner tout le tableau.
- **Effort estimé** : L.
- **État** : **prototype** (25 déc. 2026) : plan des trois zones, jetons, outils posés au toucher ou au glisser, nuit sur le plan, règle de priorité du site dans le bilan ; `PatchTriage` inchangé. Voir « Prototypes réalisés ».

### 7. Arrêtez la chaîne d'attaque

- **Route** : `#jeu-attaque`
- **Objectif** : connaître les 7 étapes d'une attaque (Cyber Kill Chain) et la défense qui agit à chacune.
- **Catégorie** : simulation (aujourd'hui surtout un quiz) — rangement actuel : jeu pédagogique, niveau 2, « Simulations et labos ».
- **Mécanique actuelle** : 7 étapes (`CHAIN` de `data-pratique.js`), un scénario et 3 parades par étape, une seule bonne (`ok`) ; l'étape « Armement » a pour bonne réponse « rien de direct » (`stop: false`, ne dresse pas de mur). Chaque bonne parade dresse un mur sur un **plan SVG** de la PME (`svgMap()` : zones Internet, zone exposée, bureaux, serveurs ; trajet en 7 sauts) ; l'attaque s'arrête au premier mur. Vue 3D au clic (`scene3d.js` + three.js hébergé, ≈ 140 Ko, jamais chargé sans clic). Pas de record.
- **Public** : grand public curieux, débutants en sécurité.
- **Difficulté** : 2.
- **Expérience actuelle (forces)** : explications excellentes (double extorsion, contre-attaque illégale), plan qui montre où agit chaque défense, 3D facultative et sobre, mouvement réduit respecté.
- **Limites** : **quiz déguisé** : chaque étape est un QCM indépendant ; dès la première bonne parade l'attaque est « arrêtée », mais le jeu continue les 7 étapes sans que cela change quoi que ce soit : la conséquence affichée et le déroulé se contredisent ; l'ordre et les choix sont toujours les mêmes ; aucun score mémorisé ; sur mobile le plan (360 × 172) passe sous les choix et ses libellés deviennent minuscules ; styles en ligne (`style="font-size:19px"`).
- **Proposition de refonte — « Défense en profondeur »** :
  - Le joueur dispose d'un **budget de 4 défenses** à placer **avant** que l'attaque ne démarre, parmi les parades correctes et incorrectes des 7 étapes (mêmes textes). Puis l'attaque se déroule étape par étape sur le plan : elle s'arrête au premier mur efficace, **et la leçon de chaque étape traversée s'affiche quand l'attaque y passe**. Rejouer avec un autre jeu de défenses montre qu'aucune défense seule ne suffit (défense en profondeur).
  - Mode « Apprendre » = la mécanique actuelle, inchangée, pour qui veut les 7 explications dans l'ordre. Les bonnes réponses et `stop: false` ne changent pas ; le nombre 4 est un paramètre d'interface à valider par le CISO.
  - Plan au trait V3 (jetons, il-*), plan au-dessus des choix sur mobile, mêmes données pour la 3D.
  - Record local nouveau : étape la plus tôt où l'attaque a été stoppée (clé à ajouter à Confidentialité).
- **Effort estimé** : M.
- **État** : à faire.

---

## C. Jeux de détente

Constat commun : records seulement (jamais de progression, de niveaux débloqués ou d'objectifs) ; aucun son ni retour haptique (à garder ainsi par défaut : un retour sonore éventuel serait facultatif et coupé par défaut) ; zones intérieures v1 ; six jeux sans vignette propre.

### 8. Morpion contre la machine

- **Route** : `#jeu-morpion`
- **Objectif** : se détendre ; clin d'œil à l'IA qui « calcule tous les coups ».
- **Catégorie** : détente — rangement : jeu de détente, thème IA, sans contenu lié (`ap`).
- **Mécanique actuelle** : grille 3 × 3 de boutons, 3 niveaux (Facile : 25 % de coups optimaux, Moyen : gagne ou bloque puis centre, Imbattable : minimax), choix de qui commence, la machine joue après 380 ms, bilan victoires / nuls / défaites gardé (`cyber-morpion`).
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : immédiat, accessible (chaque case dit sa position et son contenu), niveau Imbattable honnête.
- **Limites** : aucune ambiance (grille nue), menus déroulants pour les réglages, aucune animation du coup gagnant à part une classe `win`, pas de série ni d'objectif, le lien avec l'IA reste dans le texte d'intro.
- **Proposition de refonte** :
  - *Ambiance* : plateau au trait sur la surface vert-gris, ✕ et ◯ tracés (stroke-dashoffset) en 200 ms.
  - *Commandes* : niveaux et « qui commence » en choix segmentés (boutons) au lieu de `<select>` ; clavier 1 à 9 (pavé numérique).
  - *Retours* : ligne gagnante tracée ; au niveau Imbattable, une phrase « la machine a examiné N positions » (compteur réel du minimax).
  - *Score / progression* : défi « 5 nuls d'affilée contre l'Imbattable » (série locale), bilan par niveau.
  - *Rejouabilité* : mode « deux joueurs sur le même écran ».
  - *Mobile* : cases ≥ 88 px, réglages repliés sous la grille.
- **Effort estimé** : S.
- **État** : à faire.

### 9. Serpent de données

- **Route** : `#jeu-serpent`
- **Objectif** : réflexes ; métaphore des paquets et des pare-feu.
- **Catégorie** : détente — rangement : jeu de détente, thème réseaux.
- **Mécanique actuelle** : canvas 400 × 400, grille 20 × 20, boucle `setTimeout` à 140 ms qui accélère de 3 ms par paquet (minimum 70 ms) ; tous les 5 paquets un pare-feu (obstacle) apparaît ; collisions bords / queue / pare-feu ; flèches, ZQSD / WASD, Espace pour la pause, pavé de 4 boutons, balayage sur le canvas ; couleurs lues dans les alias v1 (`--a1`, `--a2`, `--red`) ; record `cyber-serpent`.
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : contrôles multiples (clavier, pavé, balayage), pause, arrêt au changement de route.
- **Limites** : canvas sans équivalent accessible (aucun texte sur la position, aucun score annoncé) ; `prefers-reduced-motion` ignoré ; boucle `setTimeout` qui continue onglet caché ; couleurs v1 lues une fois par image (`getComputedStyle` à chaque dessin) ; aucune progression ni niveau ; mort brutale sans retour ; pavé directionnel sous le canvas, loin du pouce ; ombre `shadowBlur` (lueur, contraire à la charte).
- **Proposition de refonte — « Routage »** :
  - *Ambiance* : grille au trait, serpent = trajet de paquets (segments reliés), pare-feu = murs au trait avec le mot « pare-feu » au survol ; palette V3.
  - *Commandes* : boucle `requestAnimationFrame` à pas fixe, pause automatique onglet caché ou hors écran ; pavé en croix superposé en bas à droite sur mobile (cibles 56 px), balayage gardé.
  - *Retours* : paquet ramassé = +1 qui monte de 8 px ; collision = ralenti de 300 ms et cause écrite (« Vous avez touché un pare-feu »).
  - *Score / progression* : **niveaux** de 10 paquets (vitesse, puis pare-feu mobiles au niveau 3), record par niveau atteint.
  - *Rejouabilité* : mode Zen (pas de mort sur les bords : le terrain boucle) et mode Classique.
  - *Mobile et accessibilité* : mode « tour par tour » en mouvement réduit (le serpent avance d'une case par commande), score et événements annoncés en `aria-live`, description texte de la tête et du paquet le plus proche à la demande (touche I).
- **Effort estimé** : M.
- **État** : **prototype** (25 déc. 2026) : fichier à part, boucle rAF, jetons clair / sombre, pavé au pouce et glisser, pause, retours, niveaux, allure douce sous mouvement réduit. Voir « Prototypes réalisés ».

### 10. Casse-code

- **Route** : `#jeu-code`
- **Objectif** : logique ; rappel qu'un vrai système ne doit jamais dire « presque » (force brute guidée).
- **Catégorie** : détente — rangement : jeu de détente, thème comptes.
- **Mécanique actuelle** : code de 4 chiffres tous différents, 8 essais, retour « bien placés / mal placés » (Mastermind), champ texte + pavé numérique, historique, record du plus petit nombre d'essais (`cyber-cassecode`).
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : règle connue, pavé utilisable au doigt, astuce pédagogique juste.
- **Limites** : champ et pavé font double emploi ; historique en pastilles texte peu lisible ; aucune aide pour raisonner (on ne peut pas marquer un chiffre exclu) ; une seule difficulté ; pas d'animation de validation.
- **Proposition de refonte — « Coffre à code »** :
  - *Ambiance* : un cadran de coffre au trait, 4 molettes.
  - *Commandes* : molettes (boutons + / − et pavé) ; **carnet** de 10 chiffres à marquer « exclu / possible » (aide au raisonnement).
  - *Retours* : chaque essai devient une ligne avec pions pleins (bien placés) et creux (mal placés) **et** leur nombre écrit.
  - *Score / progression* : 3 difficultés (3 chiffres / 8 essais, 4 / 8, 5 / 10) ; record par difficulté.
  - *Rejouabilité* : « code du jour » facultatif, calculé sur la date locale comme le mot du jour.
  - *Mobile* : pavé collé en bas, historique au-dessus.
- **Effort estimé** : S.
- **État** : à faire.

### 11. Mémoire sécurité

- **Route** : `#jeu-memoire`
- **Objectif** : mémoire visuelle ; familiarité avec les symboles du site.
- **Catégorie** : détente — rangement : jeu de détente, thème comptes, sans contenu lié.
- **Mécanique actuelle** : 16 cartes (8 paires d'icônes du site avec leur nom), deux cartes retournées par coup, 800 ms avant de recacher, chronomètre, record du plus petit nombre de coups (`cyber-memoire`).
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : simple, cartes nommées pour le lecteur d'écran, nom affiché sous l'icône.
- **Limites** : une seule taille ; symboles sans lien avec un apprentissage ; retournement 3D v1 ; aucune progression ; le chronomètre (`setTimeout` 500 ms) tourne en continu.
- **Proposition de refonte — « Paires de notions »** :
  - *Ambiance* : cartes au trait V3, dos sobre.
  - *Mécanique* : mode Classique (icône ↔ même icône, actuel) et mode **Notions** (terme ↔ pictogramme, termes et définitions courtes tirés du glossaire existant ; aucune définition nouvelle).
  - *Retours* : paire trouvée = la définition courte s'affiche 2 s sous la grille.
  - *Score / progression* : 3 tailles (12, 16, 20 cartes), record par taille.
  - *Mobile* : 4 colonnes, cartes ≥ 64 px ; mouvement réduit = changement de face sans rotation.
- **Effort estimé** : S.
- **État** : à faire.

### 12. Câblage réseau

- **Route** : `#jeu-cablage`
- **Objectif** : logique spatiale ; rappel sur la segmentation réseau.
- **Catégorie** : détente — rangement : jeu de détente, thème réseaux (mis en avant dans Pratiquer).
- **Mécanique actuelle** : grille 4, 5 ou 6 de tuiles (embout, droit, coude, T, croisement) ; chaque grille est un arbre couvrant tiré depuis le routeur puis mélangé (toujours soluble) ; toucher = quart de tour ; clavier : flèches + Entrée / Espace ; câbles alimentés en surbrillance ; coups, temps, appareils reliés ; record de coups par taille (`cyber-cablage-<n>`).
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : générateur garanti soluble, accessibilité poussée (chaque tuile décrit sa forme, ses ouvertures et son état), statut texte.
- **Limites** : aucune notion d'optimal (record de coups sans référence), tuiles abstraites, pas de niveaux enchaînés, l'astuce sur la segmentation n'est pas jouée.
- **Proposition de refonte** :
  - *Ambiance* : salle serveur au trait, câbles qui s'allument du routeur vers les appareils.
  - *Commandes* : inchangées (toucher / clavier) ; tourner dans l'autre sens par appui long ou Maj + Entrée.
  - *Retours* : chaque appareil relié s'allume avec son nom ; nombre minimal de quarts de tour calculé (somme des rotations du mélange) et affiché en fin : « 23 coups, optimal 17 ».
  - *Progression* : **parcours** de 12 grilles enchaînées de difficulté croissante, et, au-delà, des grilles avec une zone « invités » qui ne doit pas joindre le serveur (la segmentation devient une règle de jeu ; libellé à faire relire par le CISO).
  - *Mobile* : tuiles ≥ 48 px jusqu'à 6 × 6 sur 360 px (grille pleine largeur).
- **Effort estimé** : M.
- **État** : à faire.

### 13. Roue de César

- **Route** : `#jeu-cesar`
- **Objectif** : comprendre le chiffrement par décalage et pourquoi il est trop faible (25 clés).
- **Catégorie** : détente (à forte valeur pédagogique) — rangement : jeu de détente, thème réseaux.
- **Mécanique actuelle** : manches de 5 messages tirés parmi 15 conseils par langue ; deux alphabets concentriques, roue intérieure tournée au glisser (pointeur), par boutons ou flèches ; « C'est lisible ! » valide (−15 si faux), indice −30, jusqu'à 100 points par message moins les tours superflus ; record `cyber-cesar`.
- **Public** : tous, scolaires.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : objet manipulable (roue), alternatives au glisser, message pédagogique final juste.
- **Limites** : la vérification est une auto-déclaration (« c'est lisible ») ; le texte en clair partiel ne guide pas assez (on tourne au hasard) ; pas de progression vers d'autres chiffrements ; roue petite sur mobile.
- **Proposition de refonte** :
  - *Retours* : le texte obtenu se lit en direct sous la roue, les mots du dictionnaire courant qui apparaissent sont soulignés (indice naturel, sans règle nouvelle).
  - *Progression* : chapitres « César » (actuel), « César sans espaces », puis « force brute » : le joueur voit les 25 décalages défiler et choisit le lisible, ce qui **joue** la leçon « 25 clés » (texte existant `edu`).
  - *Commandes* : roue plus grande (≥ 280 px sur mobile), boutons ⟲ ⟳ de 48 px de part et d'autre.
  - *Score* : inchangé (100 moins pénalités), record par chapitre.
- **Effort estimé** : M.
- **État** : à faire.

### 14. Bits à bits

- **Route** : `#jeu-bits`
- **Objectif** : écrire un nombre en binaire (octet, lien avec les adresses IPv4 et l'hexadécimal).
- **Catégorie** : détente — rangement : jeu de détente, thème réseaux.
- **Mécanique actuelle** : 8 interrupteurs (128 à 1) ; mode Zen (cibles de 1 à 255) ou Chrono (60 s, cibles sur 4 bits puis 5, 6, 7, 8 tous les 3 trouvés) ; touches 1 à 8 ; valeur décimale, binaire et hexadécimale affichées ; record chrono `cyber-bits`.
- **Public** : tous, scolaires.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : progression intégrée au chrono, affichage décimal / binaire / hexadécimal, clavier.
- **Limites** : un seul sens (décimal → binaire) ; le lien IPv4 reste une phrase ; pas d'objectif en mode Zen.
- **Proposition de refonte** :
  - *Mécanique* : trois modes : « Écrire » (actuel), « Lire » (binaire → décimal, réponse sur pavé), « Adresse » (écrire les 4 octets d'une adresse IPv4 fictive, ex. 192.0.2.10, réservée à la documentation).
  - *Retours* : chaque bit allumé fait monter une colonne de valeur ; la somme se construit visiblement.
  - *Score / progression* : série en Zen, record par mode.
  - *Mobile* : interrupteurs en 2 rangées de 4 sous 400 px.
- **Effort estimé** : S.
- **État** : à faire.

### 15. Mots mêlés cyber

- **Route** : `#jeu-mots-meles`
- **Objectif** : vocabulaire du glossaire.
- **Catégorie** : détente — rangement : jeu de détente, thème arnaques, sans contenu lié.
- **Mécanique actuelle** : grilles 8, 10 ou 12 (8, 10 ou 12 mots parmi 28 par langue, directions selon la taille) ; on touche la première puis la dernière lettre ; un mot trouvé affiche sa définition courte et un lien vers le glossaire ; record de temps `cyber-motsmeles`.
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : mots et définitions tirés du glossaire, sélection en deux touches (pas de glisser obligatoire), clavier.
- **Limites** : **cellules trop petites sur mobile** (grille 12 : environ 25 px à 360 px, sous les 48 px du projet ; AUDIT-V3 EXP-15) ; aucune prévisualisation de la sélection entre les deux touches ; liste des définitions longue sous la grille.
- **Proposition de refonte** :
  - *Commandes* : après la première lettre, les directions possibles s'éclairent ; la deuxième touche confirme. Sur mobile, grille 12 jouable en **loupe** (zone de 6 × 6 agrandie qui suit la sélection) ou limitée à 10 sous 400 px.
  - *Retours* : mot trouvé barré dans la liste et tracé dans la grille ; définition dans un bandeau bas qui se referme.
  - *Progression* : grilles thématiques (6 thèmes F3) en plus du tirage au hasard.
  - *Score* : temps et nombre d'indices (une lettre révélée).
- **Effort estimé** : M.
- **État** : à faire.

### 16. Pixels cachés

- **Route** : `#jeu-pixels`
- **Objectif** : logique (nonogramme) ; l'icône révélée renvoie vers un contenu du site.
- **Catégorie** : détente — rangement : jeu de détente, thème comptes, sans contenu lié.
- **Mécanique actuelle** : 12 grilles dessinées à la main (4 en 5 × 5, 4 en 8 × 8, 4 en 10 × 10), solution unique vérifiée par le solveur (`PixelsCore`, `tests/pixels`) ; toucher = noircir, appui long ou outil « Croix » = croix, clic droit, clavier (flèches, Espace, X) ; record de temps par grille (`cyber-pixels`).
- **Public** : amateurs de logique.
- **Difficulté** : 1 à 2.
- **Expérience actuelle (forces)** : contenu soigné, unicité garantie, trois modes de saisie.
- **Limites** : indices non barrés quand une ligne est complète ; pas d'annulation ; grilles 10 × 10 serrées sur mobile ; pas de parcours entre les grilles ; l'icône finale apparaît sans moment de récompense.
- **Proposition de refonte** :
  - *Retours* : indices de ligne et de colonne barrés quand ils sont satisfaits ; erreurs non signalées par défaut, option « vérifier ».
  - *Commandes* : annuler / rétablir ; remplissage d'une suite de cases par deux touches (début, fin), jamais en glisser seulement.
  - *Progression* : carte des 12 grilles, chacune révélée en vignette une fois résolue ; la révélation trace l'icône au trait puis propose le contenu lié.
  - *Mobile* : mode zoom pour 10 × 10 (cases ≥ 44 px), indices collés aux bords lors du défilement.
- **Effort estimé** : M.
- **État** : à faire.

### 17. Pare-feu express

- **Route** : `#jeu-parefeu`
- **Objectif** : réflexes ; idée qu'un pare-feu applique une règle et bloque par défaut.
- **Catégorie** : détente — rangement : jeu de détente, thème réseaux.
- **Mécanique actuelle** : paquets sur 3 voies (formes rond, carré, triangle + étiquettes WEB, MAIL, ADMIN, jamais la couleur seule) ; une règle (« laisser passer les ronds WEB, bloquer le reste ») change toutes les 20 s ; « Laisser passer » / « Bloquer » le paquet le plus proche ; un paquet sans décision est bloqué par défaut. Chrono : 3 vies, accélération, 3 min au plus. Zen : sans vies, les paquets attendent, 30 paquets ; en mouvement réduit, tour par tour. Flèches, A / B, P ; balayage vertical ; boucle arrêtée hors écran et onglet caché ; série ; record par mode (`cyber-parefeu`).
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : **le jeu de détente le mieux conçu** : formes et mots, mouvement réduit pensé, boucle économe, « Le saviez-vous ? » sourcé NIST.
- **Limites** : changement de règle peu signalé hors du bandeau ; pas de progression entre parties ; le pare-feu n'a aucune présence visuelle ; mobile : boutons sous le terrain.
- **Proposition de refonte** :
  - *Ambiance* : terrain au trait, pare-feu dessiné comme une barrière qui s'ouvre (passer) ou se ferme (bloquer).
  - *Retours* : nouvelle règle = bandeau qui se déroule + 1 s de pause en Chrono (désactivable) ; erreur = paquet marqué « aurait dû être bloqué ».
  - *Progression* : 5 niveaux en Chrono (règles à deux critères, puis exceptions « sauf ADMIN »), record par niveau.
  - *Commandes mobile* : deux grands boutons (passer en haut, bloquer en bas) de part et d'autre du terrain, à portée de pouce.
- **Effort estimé** : S.
- **État** : à faire.

### 18. Mot mystère du jour

- **Route** : `#jeu-mot`
- **Objectif** : vocabulaire cyber, rituel quotidien.
- **Catégorie** : détente — rangement : jeu de détente, thème comptes, sans contenu lié.
- **Mécanique actuelle** : un mot de 5 à 7 lettres (liste fixe de 10 par langue tirée du glossaire), 6 essais, lettres bien placées / mal placées / absentes (mot et couleur), mot du jour = date locale, définition du glossaire chargée en fin, résultat à copier sans le mot ; aucune série enregistrée.
- **Public** : tous.
- **Difficulté** : 1.
- **Expérience actuelle (forces)** : rituel simple, partage sans le mot, aucune donnée gardée (choix assumé).
- **Limites** : **10 mots seulement** : le même mot revient tous les 10 jours ; pas de clavier visuel des lettres déjà essayées ; saisie par champ texte.
- **Proposition de refonte** :
  - *Commandes* : clavier AZERTY / QWERTY visuel avec l'état des lettres (mot + forme, pas la couleur seule), saisie physique gardée.
  - *Rejouabilité* : liste élargie aux termes du glossaire de 5 à 7 lettres (65 termes par langue ; contrôle `qa/f7-check.mjs` à étendre), toujours calculée sur la date locale ; mode « entraînement » illimité qui n'affecte pas le mot du jour.
  - *Retours* : lettres révélées une à une (120 ms, rien en mouvement réduit).
  - *Progression* : aucune série enregistrée par défaut (choix actuel) ; une série locale facultative, désactivée par défaut, déclarée dans Confidentialité si elle est ajoutée.
- **Effort estimé** : S.
- **État** : à faire.

---

## Synthèse

| # | Jeu | Route | Catégorie | Limite principale | Refonte proposée | Effort | État |
|---|---|---|---|---|---|---|---|
| 1 | Phishing ou pas ? | `#jeu-phishing` | pédagogique (enquête) | quiz binaire, inspection non récompensée | boîte de réception en mode enquête, indices `HL` à trouver, action au lieu d'un verdict | L | prototype |
| 2 | Vérifier avant d'agir | `#jeu-verifier` | pédagogique | QCM à 4 choix sans fil conducteur | une journée de demandes, procédures jouées par gestes, jauge de pertes | M | à faire |
| 3 | Assistant IA : sûr ou piégé ? | `#jeu-ia` | pédagogique | on décide sans lire la source | garde-fou : pointer la ligne injectée et le paramètre fautif, journal des actions | M | à faire |
| 4 | Trouvez l'erreur de configuration | `#jeu-config` | pédagogique (enquête) | ordre fixe, une tentative, pas de correction | revue en deux temps (repérer, corriger), ordre mélangé, erreurs rejouées | S puis M | à faire |
| 5 | Désamorcez la fraude | `#jeu-fraude` | pédagogique (jeu de rôle) | solo court, pression seulement textuelle | appel en cours mis en scène, fin d'appel quand on raccroche | M | à faire |
| 6 | Trier les failles | `#jeu-triage` | simulation | la simulation est cachée derrière un formulaire | salle de veille : plan des zones, jetons, nuit animée, chronologie | L | prototype |
| 7 | Arrêtez la chaîne d'attaque | `#jeu-attaque` | simulation | 7 QCM indépendants, conséquence contredite | budget de défenses placé avant l'attaque, déroulé avec leçons | M | à faire |
| 8 | Morpion contre la machine | `#jeu-morpion` | détente | aucune ambiance ni objectif | plateau tracé, choix segmentés, défi « 5 nuls », mode à deux | S | à faire |
| 9 | Serpent de données | `#jeu-serpent` | détente | canvas inaccessible, mouvement réduit ignoré | niveaux, boucle rAF, pavé au pouce, tour par tour | M | prototype |
| 10 | Casse-code | `#jeu-code` | détente | aucune aide au raisonnement | coffre à molettes, carnet de chiffres, 3 difficultés | S | à faire |
| 11 | Mémoire sécurité | `#jeu-memoire` | détente | une taille, symboles sans sens | mode Notions (terme ↔ pictogramme), 3 tailles | S | à faire |
| 12 | Câblage réseau | `#jeu-cablage` | détente | pas d'optimal ni de parcours | optimal affiché, parcours de 12 grilles, zone invités | M | à faire |
| 13 | Roue de César | `#jeu-cesar` | détente | validation auto-déclarée, on tourne au hasard | lecture en direct, chapitre « force brute » | M | à faire |
| 14 | Bits à bits | `#jeu-bits` | détente | un seul sens de conversion | modes Écrire, Lire, Adresse IPv4 | S | à faire |
| 15 | Mots mêlés cyber | `#jeu-mots-meles` | détente | cellules de 25 px sur mobile | loupe ou grille réduite, directions éclairées, grilles par thème | M | à faire |
| 16 | Pixels cachés | `#jeu-pixels` | détente | indices non barrés, pas d'annulation | indices barrés, annuler, carte des 12 grilles, zoom | M | à faire |
| 17 | Pare-feu express | `#jeu-parefeu` | détente | changement de règle peu signalé | barrière visible, niveaux, boutons au pouce | S | à faire |
| 18 | Mot mystère du jour | `#jeu-mot` | détente | 10 mots seulement | glossaire complet, clavier visuel, entraînement | S | à faire |

Totaux : **18 jeux** — 5 pédagogiques, 2 simulations, 11 de détente. Efforts : 7 S (dont config, compté pour sa première étape), 9 M, 2 L.

## Les trois prototypes recommandés

Anouar demande trois prototypes : un jeu pédagogique d'enquête, une simulation technique, un jeu de détente. Chaque choix est le jeu **le plus représentatif** de sa catégorie, c'est-à-dire celui dont le prototype fixe un modèle réutilisable par les autres.

### 1. Enquête : **Phishing ou pas ?** (`#jeu-phishing`)

- **Le plus joué et le plus exposé** : porte d'entrée de « Par où commencer ? » (`QPICK.easy`), mis en avant sur l'accueil et dans Pratiquer, défi par lien.
- **Le cas d'école du quiz déguisé** : deux boutons, aucune inspection récompensée. Le transformer en enquête démontre la différence entre « répondre » et « enquêter ».
- **Les données d'enquête existent déjà** : `HL` relie chaque raison à un endroit précis du message. La refonte n'ajoute aucun cas ni aucune règle : elle change **le moment** où les indices servent (avant la réponse, à trouver, au lieu d'après, à lire). Risque pédagogique minimal, validation CISO légère.
- **Modèle réutilisable** : « zones à inspecter + carnet d'indices + action » servira ensuite à `#jeu-config` (lignes), `#jeu-ia` (`src.x`, `act.x`) et `#jeu-verifier` (canal, expéditeur).
- Ce qui ne bouge pas : `PHISH`, `NEW`, `HL`, `DEFI`, score officiel, « Rejouer mes erreurs », thèmes.

### 2. Simulation technique : **Trier les failles** (`#jeu-triage`)

- **Le seul vrai système du site** : état qui évolue jour après jour, conséquences le soir, promotion au KEV, rebond interne, comparaison chiffrée avec deux stratégies. C'est la simulation technique par excellence, et le sujet est au cœur du site (outil Vulnérabilités, article sur le cycle des vulnérabilités).
- **Le plus grand écart entre le moteur et l'écran** : un cœur riche et testé, une interface de cases à cocher. Le prototype prouve qu'on peut rendre une simulation lisible sans toucher au moteur (`PatchTriage` inchangé, `tests/triage` verts).
- **Modèle réutilisable** : plan au trait des zones, jetons, phase jour / nuit, chronologie de bilan, mise à jour ciblée. `#jeu-attaque` (plan de la PME, budget de défenses) reprendra le même plan et la même phase « l'attaque se déroule ».
- Pourquoi pas `#jeu-attaque` en premier : sa mécanique doit d'abord changer (budget de défenses, paramètre à valider par le CISO), alors que celle du triage est déjà bonne et validée.

### 3. Détente : **Serpent de données** (`#jeu-serpent`)

- **Le seul jeu en temps réel des quatre jeux de détente retenus par la phase 2** (Morpion, Serpent, Casse-code, Mémoire) : c'est là que l'ambiance, les commandes, les retours, la progression et le mobile comptent le plus, donc là qu'un prototype apprend le plus.
- **Le plus en retard sur la charte et l'accessibilité** : canvas sans équivalent texte, mouvement réduit ignoré, boucle qui tourne onglet caché, couleurs v1, lueur `shadowBlur`, aucune progression.
- **Modèle réutilisable** : boucle `requestAnimationFrame` à pas fixe avec pause automatique, niveaux, pavé au pouce, mode tour par tour en mouvement réduit, annonces `aria-live` d'événements. Ce socle « arcade » servira à `#jeu-parefeu` (niveaux), `#jeu-bits` (chrono) et à tout futur jeu en temps réel.
- Variante plus prudente si l'on veut un premier prototype très court : **Mémoire sécurité** (tour par tour, effort S), qui teste le mode « Notions » relié au glossaire, mais n'éprouve ni la boucle de jeu ni les commandes mobiles.

### Pour chaque prototype

Sur une branche dédiée, présenté comme proposition (pas de fusion sans validation) ; captures réelles 360 / 390 / 768 / 1280 / 1440 px en clair et en sombre ; contrôle de mécanique (tests existants verts, résultats identiques sur les jeux d'essai) ; poids mesuré par la méthode de `qa/f7-check.mjs` sans dépasser le poids actuel de la page de plus de 10 Ko gzip sans raison écrite ; textes cyber nouveaux relus par le CISO.

## Prototypes réalisés (25 décembre 2026)

Sur la branche `phase2/cyber-atlas-ays-games` (PR #1), présentés comme **proposition** : rien n'est fusionné ni publié. Décisions : `DECISIONS.md` P2-5 à P2-8. Contrôle : `qa/p2-jeux-check.mjs` (dans `qa/all.sh`).

### 1. Phishing ou pas ? : enquête visuelle

- **Avant de trancher**, le message est un terrain d'enquête. Les zones à inspecter sont **les indices `HL` existants** (une zone par puce d'explication, posée par la même fonction `spot()` qu'avant), plus l'expéditeur, l'objet, les liens fictifs et la pièce jointe. Toutes ont le même soulignement pointillé neutre : aucune couleur ne trahit un indice (le `<mark>` n'a plus le fond jaune du navigateur).
- Toucher, cliquer ou Entrée / Espace **inspecte** une zone : elle est marquée (fond teinté, trait plein, repère) et, pour l'expéditeur, un lien ou la pièce jointe, le détail s'affiche dans la zone `#p-dest` (adresse et partie après « @ », destination du lien comme avant, type de fichier), sans rien ouvrir.
- **Réponse verrouillée** : « Légitime » / « Phishing » restent désactivés tant qu'aucune zone n'a été inspectée ; « Je décide sans enquêter » les débloque aussitôt (choix assumé, compté dans le bilan).
- **Retour** : la carte reste en place avec les marques du joueur ; les indices numérotés s'allument comme avant ; chaque puce dit « repéré » ou « manqué » (mot + style, pas seulement la couleur) ; une ligne « Indices repérés : 2 sur 3 ». Un indice est repéré si sa zone est marquée, ou une zone qui le contient (sauf le corps entier) ou qu'il contient.
- **Progression et bilan** : « indices repérés x sur y » dans la ligne de progression ; en fin de partie, un tableau par type d'indice (Expéditeur, Liens et adresses, Pièce jointe, Contexte, Ton et demande) et le nombre de messages tranchés sans enquête. **Le score officiel reste le nombre de bonnes réponses** (fin de partie, défi par lien) ; les indices repérés sont un bonus à part.
- **Vue simple accessible** : la liste repliable « Éléments à inspecter (n), en liste » donne chaque zone en bouton de 48 px (type + extrait), synchronisée avec la carte. Au clavier, une zone qui en contient une autre n'est pas un bouton (pas de bouton dans un bouton) : la liste la rend accessible.
- **Conservés** : niveaux Débutant / Pro, entraînement par thème, défi par lien (même `DEFI`, même validation), « Rejouer mes erreurs », liens révélés au survol, sources, phrase honnête de fin.
- **Inchangé, vérifié** : `NEW`, `HL`, `PHISH` et tous les textes existants identiques à `c0b4c7d` en FR et EN (seuls des textes d'enquête sont ajoutés).

### 2. Trier les failles : salle de veille

- **Plan de l'entreprise** en trois zones au trait (Internet, réseau interne, isolé) : chaque faille ouverte est un jeton posé sur son bien (nom du composant), avec CVSS, EPSS (barre), KEV (pictogramme + mot), importance du bien (bordure + mot) et son état en mots (« correctif posé », « visée ce soir », « entrée au KEV ce matin », « compromise »).
- **Budget** : deux outils, « Correctif (3 restants) » et « Contournement (1 restant) » ; on choisit l'outil puis on **touche** un jeton (retoucher retire), ou on **glisse** l'outil sur le jeton (pointeur : souris, doigt, stylet ; le fantôme suit en `transform`). Mêmes règles qu'avant : 3 correctifs, 1 contournement, jamais les deux sur la même faille.
- **Vue liste** (la file d'avant, cases à cocher et tri) repliable sous le plan, ouverte d'office sur grand écran, **synchronisée** ; **mise à jour ciblée** : un choix met à jour classes, états et compteurs, sans redessiner (avant : tout le tableau à chaque case).
- **Nuit** : le plan s'assombrit, une tentative part d'Internet vers chaque faille visée, dans l'ordre du moteur, puis le résultat se pose (« bloquée » / « intrusion » / « rebond ») ; en mouvement réduit, état final directement. Le compte rendu texte d'avant reste dessous (le plan de nuit est `aria-hidden`).
- **Bilan** : comparaison aux deux stratégies, récapitulatif (avec le jour de correction) et, nouveau, **la règle de priorité du site appliquée à chaque faille de la semaine** : `CYPrio.prio()` de `calc-prio.js` (fichier inchangé, chargé aussi sur `#jeu-triage`), avec le palier, le délai, la raison (mêmes phrases que l'outil Vulnérabilités) et ce que le joueur en a fait. Les P0 sont exactement les menaces que le jeu attaque.
- **`PatchTriage` inchangé** (cœur identique octet pour octet à `c0b4c7d`) ; 12 parties fixes (4 graines × référence, CVSS d'abord, hasard) jouées par l'interface donnent les mêmes résultats que le cœur seul.

### 3. Serpent de données : détente soignée

- **Fichier à part** `game-serpent.js` + `game-serpent.css`, chargés seulement sur `#jeu-serpent` ; `games.js` (morpion, casse-code, mémoire) perd tout le code du serpent.
- **Règles d'origine gardées** : grille 20 × 20, 140 ms par pas, −3 ms par paquet (plancher 70 ms), un pare-feu tous les 5 paquets, fin sur un bord, la queue ou un pare-feu ; **niveaux** affichés (un par pare-feu).
- **Ambiance** : terrain, paquets (enveloppes), pare-feu (briques), trajet du serpent relié et tête marquée, couleurs lues dans les jetons V3 (clair / sombre, relues au changement de thème), plus de lueur `shadowBlur`.
- **Commandes** : flèches, ZQSD, WASD ; glisser sur le terrain (un virage dès 24 px, plusieurs dans un même geste) ; pavé en croix de 56 px avec pause au centre ; file de 3 virages, demi-tour refusé.
- **Retours** : anneau au ramassage (canvas), annonce « Paquet ramassé. Score n. » et du niveau ; collision : secousse courte (`transform`), tête en couleur d'erreur, **cause écrite** (bord, queue, pare-feu), focus sur « Rejouer ».
- **Boucle** `requestAnimationFrame` à pas fixe, arrêtée en pause, onglet caché (pause automatique annoncée) et hors de la route. **Pause** : bouton, Espace, P.
- **Mouvement réduit** : allure « douce » (240 ms, −2 ms, plancher 150 ms) choisie d'office, aucun effet animé, pas de secousse ; l'allure reste réglable par tous.
- **Accessibilité** : consignes, terrain nommé, annonces `aria-live`, touche I / bouton « Où est le serpent ? » qui décrit la tête et le paquet en cases.
- **Record** : clé existante `cyber-serpent` (déjà décrite sur la page Confidentialité), valeur lue validée (une valeur piégée affiche 0).

### Poids à l'ouverture (gzip 9, méthode de `qa/f7-check.mjs`, base `c0b4c7d`)

| Route | FR avant → après | EN avant → après | Raison |
|---|---|---|---|
| `#jeu-phishing` | 85 622 → 89 980 o (+5,1 %) | 95 286 → 99 599 o (+4,5 %) | enquête, vue liste, bilan |
| `#jeu-triage` | 81 767 → 90 568 o (+10,8 %) | 96 853 → 106 494 o (+10,0 %) | plan, outils, nuit, et `calc-prio.js` (2,5 Ko) pour la règle du bilan |
| `#jeu-serpent` | 76 470 → 75 777 o (−0,9 %) | 89 505 → 87 437 o (−2,3 %) | serpent sorti de `games.js` |

Toutes les autres routes sont **au plus aussi lourdes** qu'à `c0b4c7d` (FR et EN) : `index.html` perd les balises `games-en.js` et `game-serpent-en.js` (textes anglais remis dans `games.js` et `game-serpent.js`) pour compenser la balise du serpent ; morpion, casse-code et mémoire s'allègent (`games.js` 7,3 → 6,1 Ko avec l'anglais, `game-memoire.css` 1,7 → 1,5 Ko).

### Non vérifié (pas de navigateur)

Rendu réel à 360, 390, 768, 1280, 1440 px, clair et sombre ; glisser au doigt sur un vrai écran ; fluidité de la boucle du serpent et netteté du canvas (densité de pixels) ; lecteur d'écran (zones dans le texte, annonces) ; Core Web Vitals. Textes cyber nouveaux à faire relire par le CISO : détail de l'expéditeur et de la pièce jointe (Phishing), libellés des zones et du bilan de priorité (Triage).

## Rangement de la phase 3 (25 déc. 2026)

Le classement par mécanique de cet audit (pédagogique 5, simulation 2, détente 11) devient deux catégories visibles, selon le schéma validé (DECISIONS P3-06) : les jeux pédagogiques et les simulations forment **Jeux de réflexion** (7), les jeux de détente **Divertissement** (11). Rien ne change dans les règles, les données, les scores ni les records des jeux.

| Catégorie | Famille (filtre) | Jeux | Vignette (ce qu'elle montre) |
|---|---|---|---|
| Divertissement | Réflexes | Serpent de données, Pare-feu express | tracé du serpent sur sa grille ; file de paquets devant le pare-feu, un paquet bloqué |
| Divertissement | Logique | Morpion, Casse-code, Câblage réseau, Pixels cachés, Roue de César, Bits à bits | grille de morpion ; code à 4 chiffres et indices ; réseau à câbler ; grille et nombres ; roue A / D ; 8 interrupteurs (= 170) |
| Divertissement | Mémoire et mots | Mémoire sécurité, Mots mêlés cyber, Mot mystère du jour | cartes dont une paire trouvée ; grille de lettres, mot trouvé ; tuiles du mot |
| Jeux de réflexion | Enquêtes | Phishing ou pas ?, Trouvez l'erreur de configuration | message et ses indices 1, 2, 3 ; ligne `0.0.0.0/0` signalée |
| Jeux de réflexion | Décisions | Vérifier avant d'agir, Assistant IA : sûr ou piégé ?, Désamorcez la fraude | SMS puis rappel par un autre canal ; assistant et ses trois choix ; faux appel et contre-appel |
| Jeux de réflexion | Simulations | Trier les failles, Arrêtez la chaîne d'attaque | plan des trois zones et faille P0 ; chaîne d'attaque coupée |

Les vignettes sont dans `v3/jeux.js` (`CY.JEUX.VG`) ; chacune a un groupe qui s'anime une fois au survol ou au focus de sa carte, fixe sous mouvement réduit. Les décors de l'accueil (quatre jeux de détente) sont dans `v3/detente.js`.

## Phase 3, partie 4 : trois nouveaux jeux (25 déc. 2026)

Demande du propriétaire : des jeux « plus sophistiqués », 2D ou 3D, inspirés des classiques de son enfance, refaits sans copyright. Règle tenue : **genres et mécaniques inspirés seulement** ; personnages, décors, noms, niveaux, objets et visuels inventés pour le site, dessinés en code aux jetons (clair et sombre), aucun son. Décisions P3-14 à P3-16 ; relecture CISO : `equipe-amelioration/refonte-2026-12-23/ciso-nouveaux-jeux.md`.

| Jeu | Catégorie, famille | Ce qui est inspiré | Ce qui est inventé |
|---|---|---|---|
| **Lumi et la tour des relais** (`#jeu-lumi`) | Divertissement, Réflexes | le genre « plateforme à défilement horizontal » des années 90 : courir, sauter, ramasser, éviter, écraser d'un saut, checkpoints | Lumi (sonde lumineuse à antenne), la tour de relais radio, les clés de session (losanges), les parasites (bestioles électriques à pointes), les terminaux pare-feu, les arcs électriques, les ressorts, interrupteurs et portes, l'antenne d'arrivée ; trois niveaux dessinés pour le site (« Le pied de la tour », « Les passerelles », « Le sommet ») |
| **Faisceau** (`#jeu-faisceau`) | Divertissement, Réflexes | le principe du serpent qui s'allonge en mangeant | déplacement libre sans grille, ruban lumineux, combos, pare-feu mobiles, bonus bouclier et ralenti, arène qui se resserre par vagues |
| **Cellule de crise** (`#jeu-crise`) | Jeux de réflexion, Décisions | la gestion au tour par tour (cartes de décision et jauges) | l'entreprise fictive Transports Belvent, ses sept systèmes sur un plan, les 21 cartes, les événements, le bilan et les bons réflexes relus par le CISO |

**Socle commun** (`game-2d.js`, P3-14) : jetons relus au changement de thème, canevas net (densité ≤ 2), boucle `requestAnimationFrame` à pas fixe arrêtée en pause, onglet caché, jeu hors de l'écran et hors de la route, touches tenues, boutons tactiles multitouches de 64 px, pause (bouton, P, Échap), allure lente proposée sous mouvement réduit, annonces, record validé.

**Accessibilité.** Consignes écrites sous chaque jeu ; scène nommée, focus visible ; annonces `aria-live` (clés, parasites, pare-feu, vies, combos, vagues, bonus, fin) ; tout se joue au clavier (Lumi : flèches, ZQSD, WASD, Espace ; Faisceau : flèches, Q / A, D, Espace, I pour décrire la position ; Cellule de crise : Tab et Entrée ou 1, 2, 3) ; allure lente pour tous ; sous `prefers-reduced-motion` : allure lente cochée d'office, un tiers des particules, aucun écrasement ni secousse, aucune pulsation.

**Lumi, réglages de jeu.** Vitesse 190 px/s, accélération 1 500 px/s² au sol (950 en l'air), freinage 1 800 ; gravité 1 500 (× 1,35 en chute, × 1,7 bouton relâché) ; saut à 500 px/s (3,4 cases), coupé à 190 px/s au relâchement (1 case) ; temps de grâce 0,1 s ; saut mémorisé 0,12 s ; ressort 700 px/s (6,8 cases) ; parasite écrasé : rebond, plus haut si le saut est tenu. Jouabilité vérifiée par calcul (sauts ≤ 3 cases vers le haut, ≤ 4 de côté) : antenne et 5 clés atteignables à chaque niveau.

**Ce qui n'a pas pu être vu** (pas de navigateur) : le dessin réel du canevas, la sensation des sauts, la fluidité à 60 images/s sur un téléphone d'entrée de gamme, le toucher multitouche sur un vrai écran, la lisibilité des vignettes à l'écran. Prochaine étape du schéma : prototype montré au propriétaire, version complète si le prototype convainc ; « Filtre à briques », « Prisme » et « Chronologie d'une intrusion » restent à faire.

## Phase 4 : jeux avancés (27 déc. 2026)

Retour du propriétaire : des jeux « plus avancés », un affichage « plus agréable », l'animé plutôt que les images fixes. Règle tenue : **aucune règle, donnée de cas, indice, bonne réponse ni calcul de score modifié** ; tout ce qui est nouveau est soit du rendu, soit un niveau ou un mode **en plus**, avec son propre record. Décisions P4-15 à P4-26.

| Ce qui change | Où | Ce qui reste identique (contrôlé) |
|---|---|---|
| Écran-titre animé propre à chaque jeu, « Jouer » qui centre la zone, HUD unifié, écran de fin animé (score qui compte, record battu, bons réflexes, Jeu suivant), vignettes vivantes au survol | 21 jeux (`v3/jeu-scene.js`, `v3/jsc/`, `v3/jeu-fin.js`) | les 67 fichiers des jeux à la priorité 1 ; une trentaine de parties fixes rejouées sur `f2724e52` |
| Mise en scène : cas qui se retourne, réponse qui glisse ou tremble, case qui réussit, jauges qui glissent | jeux de réflexion et jeux au tour par tour | textes, ordre et contenu des cas |
| Décor vivant (ciel en dégradé, antennes, câbles, lueur, étincelles) ; niveau bonus « Le brouilleur » (mini-boss, trois terminaux relais, porte de la tour) | Lumi | niveaux 1 à 3, physique, barème, fin du niveau 3 ; parties rejouées à l'identique |
| Ruban effilé en trois couches, vague annoncée dans l'arène, pare-feu qui se matérialisent, traits épaissis sur petit écran | Faisceau | cœur `make` / `step` ; trois parties de 60 s rejouées |
| Morpion 4 × 4 « alignez 3 », Casse-code à 5 chiffres, Mémoire chrono, chacun avec son record | `games.js` | mode d'origine de chacun, son tirage et son record |

**Originalité.** Le brouilleur, les terminaux relais et la porte de la tour sont inventés pour le site (aucun personnage ni objet repris d'un jeu existant). Le morpion 4 × 4 « alignez 3 » et le code à 5 chiffres sont des variantes classiques du domaine public.

**Restent à faire** (pistes) : un mode en plus pour le Serpent qui ait du sens sans changer sa règle ; les refontes de mécanique proposées plus haut (boîte de réception du phishing complète, journée de Vérifier, journal de l'assistant IA) restent des propositions ; le tout est à regarder dans de vrais navigateurs (P4-26).

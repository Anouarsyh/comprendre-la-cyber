# Brief de refonte — Direction artistique & expérience utilisateur

- **Projet :** Comprendre la cyber
- **Date :** 24 décembre 2026
- **Dépôt :** `Anouarsyh/comprendre-la-cyber`
- **Branche de cadrage :** `coordination/refonte-ux-ui-2026-12-24`
- **Périmètre :** design UI, direction artistique, ergonomie, navigation, affichage, animations et responsive.
- **Hors périmètre de cette mission :** réécriture éditoriale des articles, ajout de fonctionnalités cyber ou modification des règles métier des outils.

---

## 1. Pourquoi cette refonte

Le propriétaire estime aujourd'hui le volet design / UI / UX à **2/10**. Son problème n'est pas le manque de fonctionnalités : c'est la façon dont elles sont montrées et organisées.

Le site paraît trop dense, trop découpé en boîtes, visuellement banal et parfois compliqué. La page d'accueil explique et expose trop de choses en même temps. Les articles ressemblent davantage à un catalogue ou à une bibliothèque qu'à une publication éditoriale. Les outils peuvent être riches, mais leur présentation n'est pas assez accueillante. Les jeux sont jugés trop basiques, datés et insuffisamment immersifs.

**La mission est une refonte visuelle et expérientielle forte, pas un simple polissage du CSS.**

Le résultat doit évoquer un produit numérique contemporain, soigné, artistique, intuitif et cohérent. Le visiteur doit avoir envie d'explorer avant même de connaître le détail des fonctionnalités.

## 2. Principes de conception non négociables

1. **Moins d'informations au premier écran.** Afficher l'essentiel d'abord ; révéler les détails au bon moment.
2. **Une hiérarchie visible.** Le visiteur doit distinguer immédiatement titre, introduction, action principale, contenu secondaire et métadonnées.
3. **Moins de boîtes génériques.** Éviter la succession de cartes identiques, chacune avec une icône, un titre et un paragraphe.
4. **Une identité artistique cohérente.** Les formes, les couleurs, les images, les animations et la typographie doivent appartenir au même univers.
5. **Des univers visuels différenciés.** Comprendre, Pratiquer, Lire, Outils et Jeux ne doivent pas sembler être des variantes du même catalogue.
6. **Progressive disclosure.** Ne pas montrer tous les paramètres, filtres ou explications dès l'arrivée.
7. **Mobile pensé comme une expérience à part entière.** Ne pas simplement réduire les compositions desktop.
8. **L'usage avant la décoration.** Toute animation, illustration ou interaction doit servir l'orientation, la compréhension ou le plaisir d'explorer.

## 3. Architecture principale : deux univers au premier niveau

Le premier niveau de navigation doit présenter deux grandes portes d'entrée :

### Univers A — COMPRENDRE
- Articles et dossiers
- Parcours d'apprentissage
- Fiches / mémos
- Glossaire et notions

### Univers B — PRATIQUER
- Outils interactifs
- Jeux et défis
- Simulations / laboratoires (présents ou futurs)

Le visiteur choisit d'abord un univers. Il découvre ensuite une navigation secondaire adaptée à cet univers.

**Ne pas** présenter Articles, Outils, Jeux, Fiches, Glossaire et toutes les autres rubriques comme six destinations principales de même importance.

La séparation en deux univers doit être perceptible visuellement et dans l'interaction : composition, ambiance, visuels, animation de transition et navigation contextuelle. Elle ne doit pas se réduire à deux gros rectangles contenant des liens.

Pistes à explorer : portes/scènes immersives, paysage ou carte interactive, compositions éditoriales asymétriques, architecture abstraite, chemins ou niveaux d'exploration. Éviter l'esthétique « hacker néon » cliché et les effets spectaculaires gratuits.

## 4. Page d'accueil : alléger radicalement

La page d'accueil n'est pas un inventaire du site.

Objectif : en quelques secondes, le visiteur comprend la promesse et choisit une expérience.

Structure cible indicative :
1. **En-tête sobre** : marque, accès Comprendre / Pratiquer, recherche et commandes secondaires (langue, thème) bien hiérarchisées.
2. **Hero éditorial fort** : un titre mémorable, une phrase courte, une composition visuelle avec une vraie personnalité.
3. **Deux portes d'entrée artistiques** : Comprendre et Pratiquer, chacune avec une identité visuelle, un aperçu du contenu et une interaction élégante.
4. **Une seule zone secondaire** au choix : à la une, reprendre son parcours localement, ou une découverte du moment.

Ne pas remettre sur l'accueil toutes les catégories, tous les outils, tous les jeux et tous les articles sous forme de longues rangées de cartes. Le détail doit se trouver dans les univers correspondants.

## 5. Direction artistique : à redéfinir

Ne pas considérer la palette, les formes ou la direction « Atelier » actuelle comme intouchables. Le propriétaire souhaite pouvoir changer radicalement le style.

Explorer au moins **deux pistes artistiques réellement différentes**, puis recommander la plus pertinente. Pour chaque piste, montrer :
- palette principale et couleurs d'accent ;
- fond, surfaces, bordures, contrastes et états interactifs ;
- styles d'illustrations et de visuels ;
- typographies et hiérarchie des tailles ;
- formes, géométrie, densité et rythme des espaces ;
- apparence de la navbar, des boutons, des menus, des cartes et des panneaux ;
- exemples desktop et mobile.

Piste de départ possible, non imposée : « cyber editorial / digital culture » — mélange d'une mise en page éditoriale forte, d'une interface numérique contemporaine et d'illustrations conceptuelles propres au sujet. Ne pas la traduire automatiquement en beige + bleu + cartes arrondies : proposer une vraie recherche visuelle.

### Typographie et lecture
- Limiter les familles de polices et leur attribuer des rôles clairs.
- Donner une vraie présence aux grands titres sans sacrifier la lisibilité.
- Construire une échelle typographique cohérente : titre de page, titre de section, titre de carte, introduction, corps, légende, métadonnée.
- Le corps de texte doit rester confortable (en général 16–18 px desktop, à ajuster selon la police).
- Régler largeur des lignes, interlignage, longueur des paragraphes et espaces verticaux.
- Éviter les titres géants partout et les textes secondaires trop petits ou trop gris.

### Couleurs
- Construire une palette avec des rôles précis : fond, surface, texte principal, texte secondaire, action, accent, succès, avertissement, erreur.
- Les couleurs doivent être harmonieuses et suffisamment contrastées.
- Ne pas multiplier les couleurs d'accent sans logique.
- Les thèmes clair/sombre doivent être conçus comme deux expériences abouties, pas comme une inversion automatique des couleurs.
- Le thème Terminal peut rester secondaire s'il nuit à la cohérence globale ; proposer une recommandation argumentée avant de le retirer ou de le transformer.

## 6. Repenser chaque famille de pages

### 6.1 Articles : publication éditoriale, pas bibliothèque de vignettes

Le catalogue d'articles doit ressembler à un magazine ou à une publication numérique.

Attentes :
- un article principal mis en scène ;
- des compositions variées, pas une grille monotone ;
- des couvertures illustrées ou photographiques adaptées au sujet ;
- des illustrations originales qui expliquent ou racontent le sujet, pas de petites icônes génériques utilisées comme images ;
- titres, introductions, catégories, niveau et temps de lecture clairement hiérarchisés ;
- filtres présents mais discrets ;
- page de lecture avec colonne de texte confortable, sommaire discret et illustrations intégrées au récit.

Un article sur le phishing, un article sur le risque et un article sur la cryptographie doivent avoir des visuels qui leur sont propres. Ne pas réutiliser la même illustration abstraite pour tout.

### 6.2 Outils : un vrai produit interactif, accessible aux non-experts

Les outils existants peuvent être riches ; il faut rendre leur usage plus évident.

Attentes :
- page d'entrée présentant les outils par objectif / besoin, et non seulement une liste technique ;
- chaque outil commence par une explication courte : à quoi sert-il, pour qui, que faut-il préparer ?
- interface simple par défaut ;
- paramètres avancés masqués dans une zone explicite ;
- étapes guidées lorsque cela aide ;
- résultats visuels, lisibles et contextualisés ;
- explication de la décision / du résultat, pas seulement un chiffre ;
- actions principales faciles à repérer ;
- états vides, erreurs, chargement, validation et réinitialisation soignés.

Ne pas transformer tous les outils en formulaires multipages : choisir le bon modèle selon l'usage de chaque outil. Conserver le fonctionnement métier et les calculs existants.

### 6.3 Jeux : expériences modernes, pas quiz habillés

Le catalogue des jeux doit donner envie d'entrer dans une expérience.

Chaque jeu important doit avoir :
- une présentation immersive avant de commencer ;
- un objectif clair et un contexte ;
- une interface dédiée à sa mécanique (pas un gabarit identique pour tous) ;
- un tutoriel facultatif ou une première action évidente ;
- des retours visuels immédiats ;
- des animations utiles et maîtrisées ;
- une progression, des niveaux ou des missions quand cela s'y prête ;
- un bilan qui explique les décisions et les apprentissages ;
- un bouton recommencer et une sortie claire.

Ne pas simplement agrandir les quiz existants ou ajouter des effets visuels à des mécaniques pauvres. Privilégier des scénarios et des décisions qui ont des conséquences. Les jeux stratégiques, enquête, triage ou gestion d'incident doivent avoir des interfaces adaptées à leur gameplay.

Pour cette première livraison, ne pas réécrire toutes les mécaniques de jeu : établir le langage visuel, le catalogue et un prototype de jeu représentatif.

## 7. Navigation et interactions

- Navbar légère, claire et cohérente.
- Comprendre / Pratiquer comme choix du premier niveau.
- Navigation secondaire contextuelle à l'intérieur de chaque univers.
- Position de l'utilisateur toujours compréhensible ; retour simple vers l'univers et l'accueil.
- Recherche, langue et thème accessibles mais visuellement secondaires.
- États actif, survol, focus clavier, désactivé et chargement clairement définis.
- Éviter les menus imbriqués difficiles à utiliser.
- Sur mobile : navigation adaptée au toucher, pas de dépendance au hover.

## 8. Animations et mouvement

Les animations doivent renforcer la continuité entre les pages et la sensation de qualité :
- transitions entre l'accueil et les deux univers ;
- apparition progressive et discrète des contenus ;
- feedback au survol et au clic ;
- micro-interactions des boutons et commandes ;
- transitions entre les états d'un outil ou d'un jeu.

Privilégier la fluidité et la sobriété. Les animations ordinaires doivent rester courtes et réactives ; réserver les mouvements plus longs aux transitions de scène. Respecter systématiquement `prefers-reduced-motion`. Ne pas créer d'animation décorative permanente qui détourne l'attention ou consomme inutilement les ressources.

## 9. Responsive, accessibilité et performance

Vérifier au minimum :
- mobile : 390 × 844 et 360 × 800 ;
- tablette : 768 × 1024 ;
- desktop : 1440 × 900 et 1920 × 1080.

Exigences :
- pas de débordement horizontal ;
- zones tactiles confortables ;
- hiérarchie conservée sur petits écrans ;
- navigation clavier complète et focus visible ;
- contrastes WCAG AA visés ;
- textes alternatifs pertinents pour les images utiles ;
- respect de `prefers-reduced-motion` ;
- éviter les gros médias ou scripts chargés sans nécessité ;
- conserver le fonctionnement hors ligne / local existant là où il est prévu.

## 10. Contraintes du projet à préserver

Lire et respecter les décisions du dépôt, notamment `DECISIONS.md`, `README.md` et `ROADMAP.md`.

Sauf décision explicite ultérieure du propriétaire :
- conserver les contenus français et anglais avec une parité correcte ;
- ne pas ajouter de compte obligatoire, tracker ou collecte d'audience ;
- ne pas ajouter de services tiers ou de polices externes ;
- ne pas modifier les calculs, règles métier ou contenus techniques dans une mission purement visuelle ;
- ne pas retirer une fonctionnalité existante au seul motif qu'elle est complexe à designer ;
- préserver les liens, routes, favoris locaux et comportements existants ;
- ne jamais publier directement sur `main`.

Le dépôt possède déjà une prévisualisation `apercu/` et des composants `apercu/v2/`. Les examiner, réutiliser ce qui est pertinent, mais ne pas supposer que la direction actuelle est approuvée. Éviter d'écraser cette prévisualisation avant d'avoir compris son fonctionnement.

## 11. Périmètre de la première livraison

Ne pas refaire tout le site d'un coup.

### Lot A — Fondation visuelle et prototype
1. Examiner la page actuelle, la prévisualisation existante, les feuilles de style, les composants et les décisions.
2. Identifier les composants réutilisables et les conflits éventuels avec la prévisualisation actuelle.
3. Proposer deux directions artistiques documentées avec exemples concrets.
4. Recommander une direction et expliquer les compromis.
5. Développer un prototype haute fidélité de la **page d'accueil** avec :
   - nouvelle navbar ;
   - nouveau hero ;
   - deux portes d'entrée Comprendre / Pratiquer ;
   - animations et transitions de base ;
   - première déclinaison desktop et mobile ;
   - palette et typographies de la direction recommandée.
6. Fournir des captures d'écran ou un aperçu visuel vérifiable.
7. Rédiger un compte rendu des fichiers changés, tests exécutés, points non résolus et prochaine étape.

### Lot B — Après validation explicite du propriétaire
- généraliser le design system ;
- construire les pages d'accueil des deux univers ;
- refaire le catalogue éditorial ;
- refaire le hub des outils ;
- refaire le hub des jeux ;
- ensuite seulement, adapter les expériences internes des outils et jeux par lots.

**Ne pas lancer le Lot B avant validation du prototype du Lot A.**

## 12. Critères d'acceptation du Lot A

Le Lot A est accepté si :
- la page d'accueil ne ressemble plus à un inventaire de fonctionnalités ;
- les deux univers sont les choix les plus évidents et les plus désirables ;
- la composition possède une vraie direction artistique, pas seulement une palette différente ;
- les titres, textes, espaces et métadonnées ont une hiérarchie nette ;
- la navbar est immédiatement compréhensible ;
- les animations ont un sens et ne gênent pas la lecture ;
- les versions mobile et desktop paraissent conçues, pas simplement redimensionnées ;
- le rendu est vérifiable par captures d'écran ou aperçu ;
- les fonctionnalités, routes et thèmes existants ne sont pas cassés ;
- les contrôles QA du dépôt passent ou les écarts sont précisément expliqués.

---

# Prompt d'exécution à transmettre à Claude

Tu es le Lead Product Designer et Lead Frontend Developer de « Comprendre la cyber ». Le propriétaire du site t'a confié une refonte majeure de l'UI/UX. Le cahier des charges complet est dans `docs/refonte-ux-ui/BRIEF-DIRECTION-ARTISTIQUE.md`. Lis-le intégralement avant toute action.

**Ta mission maintenant est le Lot A uniquement : fondation visuelle et prototype haute fidélité de la nouvelle page d'accueil.**

1. Pars de la branche `coordination/refonte-ux-ui-2026-12-24`, qui contient ce brief, et travaille sur une branche de réalisation dédiée, par exemple `redesign/lot-a-home`.
2. Analyse d'abord `README.md`, `DECISIONS.md`, `ROADMAP.md`, `apercu/`, `apercu/v2/`, `index.html`, `tokens.css`, `ui.css` et `style.css`. Vérifie ce qui existe réellement avant de coder.
3. Ne modifie pas `main`. Ne publie rien. Ne fusionne aucune Pull Request.
4. Propose deux directions artistiques distinctes, puis recommande-en une en fonction du public, de la lisibilité et du caractère du projet.
5. Implémente le prototype de l'accueil sur une route de prévisualisation isolée. Ne casse ni ne remplace silencieusement l'actuel `apercu/`.
6. Le prototype doit être un vrai rendu HTML/CSS/JS fonctionnel, pas une simple description ou une image statique. Il doit permettre de juger la navbar, le hero, les deux portes d'entrée, les interactions, les animations et les déclinaisons mobile / desktop.
7. Conserve les fonctions existantes, les routes, FR/EN, les thèmes et les principes de confidentialité. Ne touche pas aux règles métier cyber.
8. Exécute les tests disponibles, le build statique et les contrôles pertinents. Corrige les régressions introduites par tes changements.
9. Dans ta réponse finale, fournis : branche, fichiers modifiés, liens de prévisualisation disponibles, captures desktop/mobile, tests exécutés et résultats, écarts connus, et les décisions qui attendent le propriétaire.

**Règle de qualité :** ne confonds pas « moderne » avec des dégradés néon, des cartes arrondies ou des animations gratuites. Cherche une identité éditoriale et numérique distinctive, une composition maîtrisée et une navigation évidente.

Si ton intégration Claude.ai/GitHub ne permet pas de créer une branche ou d'écrire dans le dépôt, ne prétends pas avoir effectué les modifications : indique cette limite et fournis un patch complet ou les fichiers à appliquer. Ne demande aucun secret ou token au propriétaire.

À la fin du Lot A, arrête-toi et attends la validation du propriétaire avant d'étendre la refonte aux autres pages.

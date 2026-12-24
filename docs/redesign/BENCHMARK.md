# BENCHMARK V3 : « minimalisme éditorial + sophistication digitale »

Lot 1 de la mission V3 (refonte intégrale). Rôles : Recherche, Creative Director, Senior UI/UX Designer.
**Date de consultation : 24 décembre 2026.** Aucun code du site n'a été touché. On étudie des idées : ni texte, ni code, ni visuel, ni mise en page n'est copié.

## Méthode et limites (à lire avant tout)

- **Lecture en texte seulement**, avec WebFetch et WebSearch. Aucun rendu n'a été vu : pas de capture, pas de mesure en pixels, pas d'animation observée. Tout ce qui touche au rendu visuel, au responsive et au motion est donc noté « n. o. » (non observé), sauf quand la source l'écrit elle-même.
- **Copies en cache.** L'outil a servi plusieurs pages depuis une copie stockée, datée du 21 octobre au 24 décembre 2026 (indiqué page par page ci-dessous). La structure lue peut avoir changé depuis.
- Aucun compte, aucun formulaire, aucun lab ni défi lancé. Aucune consigne trouvée dans une page n'a été suivie.
- Pour ne pas refaire le travail : les 21 sites de `veille-pro.md` (23 déc.), les 18 de `designer.md` et les 16 d'`architecture-parcours.md` ne sont pas repris. Leurs conclusions qui recoupent ce benchmark sont citées par leur nom de fichier.
- Palette de départ à tester (mission V3) : ivoire `#F7F6F2`, encre `#171D29`, bleu `#536BC5`. Ce benchmark ne la valide pas : il n'a rien observé qui la contredise ni qui la confirme.

### Pages effectivement lues

| Référence | Pages lues | Statut |
|---|---|---|
| Stanford | stanford.edu (accueil, copie du 23/12) | Lu |
| MIT OCW | ocw.mit.edu (accueil, copie du 20/12, 100 000 premiers caractères sur 120 000) ; une page de cours, section « Lecture Notes » de 6.003 (copie du 22/12) | Lu (pied de page de l'accueil non lu) |
| TU Delft | tudelft.nl/en (copie du 23/12) | Lu |
| Imperial | imperial.ac.uk (accueil, contenu partiel : la navigation et le pied de page n'ont pas été extraits) ; page interne « website redesign / design phase » | **Partiellement lisible** |
| MDN | accueil ; article « Using the Fetch API » (copie du 24/12) ; hub « Core learning modules » (copie du 24/12) ; guide de rédaction « Learning content » (copie du 15/12) | Lu |
| CERN Design Guidelines | accueil ; Colours ; Logo ; Technical recommendations | Lu, mais les valeurs (couleurs, polices) sont dans des images non lisibles |
| PortSwigger Web Security Academy | /web-security (copie du 24/12) ; topic « SQL injection » (structure seulement, copie du 23/12) ; /learning-paths (copie du 23/12) ; parcours « Server-side vulnerabilities, Apprentice » (copie du 21/10) ; /all-labs (copie du 24/12) ; billet de blog « New learning paths » (copie du 26/10) | Lu ; la liste des labs et les niveaux ne s'affichent pas en texte |
| TryHackMe | accueil (copie du 23/12) ; une salle d'introduction « beginnerpathintro » (en-tête et liste de tâches seulement) | Lu ; l'essentiel de l'interactif est rendu en JavaScript |
| NetAcad (Cisco) | netacad.com : **illisible** (page vide sans JavaScript, seules les métadonnées). Une page de cours « Introduction to Cybersecurity » lue sur un miroir de pré-production (`prelogin-test.netacad.com`), à confirmer sur le site officiel | **Non lisible** sur le domaine officiel |
| Brilliant | brilliant.org (accueil) ; page d'aide « What are learning paths » (copie du 23/12) ; fichier public de présentation `llms.txt` (copie du 24/12). La page Notion « About Brilliant lessons » est **illisible** (JavaScript) | Lu |
| Apple | apple.com (accueil) | Lu (texte et balisage) ; aucune animation observée |
| Linear | linear.app (copie du 24/12) ; /method (copie du 23/12) ; /brand (copie du 24/12) | Lu |
| Awwwards | awwwards.com (copie du 23/12) ; /about-evaluation | Lu |

---

## 1. Références, une par une

Chaque fiche suit les 7 rubriques demandées : **1** réussi · **2** choix de design · **3** bonnes pratiques UX · **4** interactions · **5** animations · **6** idées pour Comprendre la cyber · **7** à ne pas reprendre.

### 1.1 Stanford University (stanford.edu)
1. **Réussi.** Un récit de page en sections thématiques, chacune construite de la même façon : intertitre H2, courte introduction, un lien texte, une photo, puis des sous-sections. Les cartes d'actualité portent la catégorie, le titre, une phrase, **le temps de lecture et la date**.
2. **Design.** Titres en casse de phrase, hiérarchie H1 → H4 propre, petites étiquettes de catégorie en capitales, citations en `blockquote`. Hero : un nom, une accroche courte, un paragraphe de mission, une seule grande photo.
3. **UX.** Lien d'évitement « aller au contenu ». Un bloc « Information pour… » (candidats, personnels, familles, anciens) répété dans chaque menu : l'entrée par **public**.
4. **Interactions.** Menu principal à 7 entrées avec sous-menus (méga-menu probable, non vu). Des contrôles « révéler le contenu » replient une partie de la page.
5. **Animations.** Un bloc de 4 chiffres affichés à zéro dans le texte : probablement des compteurs animés. Non observé.
6. **Pour nous.**
   - Sur les cartes d'article de COMPRENDRE : catégorie + titre + une phrase + **durée de lecture**, rien d'autre.
   - Gabarit de section de l'accueil répétable (H2 + 2 lignes + un lien « Tout voir ») pour les deux univers.
7. **À ne pas reprendre.**
   - Compteurs animés : à zéro sans JavaScript, ils affichent une donnée fausse.
   - Liens dont le libellé ne correspond pas à la destination, liens en double, images d'actualité sans texte alternatif (relevés dans la lecture).
   - La recherche absente de l'en-tête, reléguée au pied de page.

### 1.2 MIT OpenCourseWare (ocw.mit.edu)
1. **Réussi.** La **fiche d'identité du cours**, dans un ordre fixe : enseignant, département, semestre, niveau, sujets (hiérarchisés du large au précis), types de ressources (chacun avec une icône). On sait en 5 secondes ce qu'on a devant soi.
2. **Design.** Une ligne d'identification au-dessus du titre (« numéro | semestre | niveau »). Les cartes de cours montrent le niveau, le titre, l'enseignant et des **étiquettes de sujet cliquables** qui mènent à la recherche.
3. **UX.**
   - Recherche au centre du hero, avec deux portes : « nouveau visiteur » et « enseignant ».
   - Dans un cours, un menu gauche court et toujours le même (Syllabus, Calendrier, Lectures, Notes, Vidéos, Exercices, Examens), qui devient un tiroir sur mobile.
   - Ressources en tableau (n° de séance → ressource), avec **format et poids** du fichier (« PDF - 2 Mo »).
   - Un avertissement « vous quittez le site » avant un lien externe, avec « Rester » / « Continuer ».
4. **Interactions.** Carrousels (promotions, cours à la une, nouveaux cours, témoignages) ; tiroir de menu de cours.
5. **Animations.** n. o.
6. **Pour nous.**
   - **Fiche d'identité** en tête de chaque parcours et de chaque outil : niveau, durée, thème, ce qu'on obtient, « fonctionne hors ligne / rien n'est envoyé ».
   - Les **étiquettes de thème cliquables** sur toutes les cartes des deux univers, qui ouvrent le catalogue filtré.
   - Dans un parcours, le même menu court à gauche à chaque étape (le plan du parcours).
   - L'avertissement de sortie pour les liens vers les sites officiels (signalement), utile pour un site de cybersécurité.
7. **À ne pas reprendre.**
   - L'accueil empilé de carrousels : contenu caché, défilement automatique, et le même carrousel dupliqué dans le balisage pour chaque taille d'écran.
   - La page d'accueil ne montre aucun filtre ni parcours : on dépend de la recherche.

### 1.3 TU Delft (tudelft.nl/en)
1. **Réussi.** L'accessibilité est mise en avant dès le haut de page : lien d'évitement, **bascule « contraste élevé »**, et un assistant de lecture dans le pied de page.
2. **Design.** Motifs géométriques de marque et images vives. Cartes « histoire » avec une étiquette de catégorie, un titre, une phrase et « Lire la suite ». Cartes d'événement avec la date et une **étiquette de public** (« Pour tous », « Pour les doctorants »).
3. **UX.** 5 rubriques de premier niveau seulement, chacune avec 4 à 11 liens. Sous-menus en simples listes, pas en méga-menu à colonnes. Recherche et changement de langue dans l'en-tête.
4. **Interactions.** Menus dépliants par rubrique sur mobile ; carrousels (impact, actualités, événements) avec boutons précédent / suivant.
5. **Animations.** n. o.
6. **Pour nous.**
   - Un 4e choix « **Contraste élevé** » dans le sélecteur de thème (déjà suggéré dans `veille-pro.md` d'après Microsoft Learn : TU Delft le confirme).
   - L'étiquette de **public** sur les cartes de PRATIQUER (« Pour tous », « Au travail », « Du métier »), en plus du niveau.
   - Premier niveau très court : 2 univers + Aide, pas plus.
7. **À ne pas reprendre.**
   - Fuites de langue : du néerlandais dans la version anglaise (sous-titre, texte alternatif, libellé du sélecteur). Chez nous, tout libellé FR présent en EN doit faire échouer un test.
   - Liens en double dans une même section ; navigation répétée en entier dans le pied de page.

### 1.4 Imperial College London (imperial.ac.uk), partiellement lisible
1. **Réussi.** Un flux vertical de cartes, **une action claire par carte**, avec des verbes simples (« Lire la suite », « Lire notre stratégie »).
2. **Design.** Hero en image pleine largeur ; une bande de 4 preuves chiffrées en grands numéraux. Le reste (navigation, typographie) n'a pas été extrait.
3. **UX.** Leur page interne de refonte (design phase) pose un principe : **le contenu passe avant les menus**, parce que la moitié des visites viennent du mobile (chiffre donné par Imperial).
4. **Interactions.** n. o.
5. **Animations.** n. o.
6. **Pour nous.**
   - Une seule action par carte, toujours un verbe (« Lire », « Essayer », « Jouer »).
   - Le principe « contenu avant menus » sur mobile : pas de méga-menu sur petit écran.
7. **À ne pas reprendre.** Un accueil qui mélange les publics (prestige, boutique, recherche, dons) sans hiérarchie : chez nous, l'accueil sert d'abord à choisir entre COMPRENDRE et PRATIQUER.

### 1.5 MDN Web Docs (developer.mozilla.org), priorité
1. **Réussi.** Le **gabarit d'article de documentation**, le plus abouti de ce benchmark :
   - fil d'Ariane au-dessus du H1 ;
   - barre latérale à deux étages : navigation globale en haut, **arbre de la section courante** en bas, regroupé par nature (Guides / Interfaces / Méthodes), page courante marquée ;
   - sommaire « Dans cet article » à droite, **H2 seulement** ;
   - chaque titre est une ancre stable ;
   - « Voir aussi » en fin d'article ;
   - pied d'article avec **date de dernière modification**, lien vers la source et « Signaler un problème » (qui ouvre un ticket prérempli avec l'adresse et la date).
2. **Design.** Méga-menu par technologie, chaque groupe ayant la même anatomie (Référence / Guides / « Tout voir… »). Exemples de code courts et autonomes, étiquetés par langage, avec des commentaires qui disent le résultat attendu.
3. **UX.**
   - Deux liens d'évitement : « aller au contenu » **et « aller à la recherche »**.
   - Côté apprentissage (« Learn ») : un **hub** qui liste les modules dans un ordre logique, chacun en titre + un paragraphe orienté problème ; une barre latérale **numérotée** qui sert de plan du cursus.
   - Dans le cursus, des pages préfixées « **Test :** » (autoévaluation courte) et « **Challenge :** » (exercice appliqué), faciles à repérer dans la barre latérale.
   - Guide de rédaction : chaque tutoriel s'ouvre sur ses **objectifs d'apprentissage**, reste volontairement moins dense que la référence, et insère des encadrés « Essayez ».
4. **Interactions.** Méga-menu ; arbre de section ; « Signaler un problème » prérempli. La bascule de thème, le bouton « copier » et le tableau de compatibilité sont rendus en JavaScript : non vus dans la lecture.
5. **Animations.** n. o.
6. **Pour nous.** Le modèle d'article de COMPRENDRE :
   - en tête : fil d'Ariane, H1, une phrase de promesse, **encadré « Vous saurez… » (3 objectifs) + durée + niveau** ;
   - à gauche, l'arbre du dossier en cours (pas tout le site), groupé par format : Articles / Fiches / Glossaire ;
   - à droite, sommaire H2 seulement ;
   - dans le corps, des encadrés « **Essayez** » qui renvoient vers l'outil ou le jeu de PRATIQUER correspondant ;
   - en fin d'article, « **Testez-vous** » (3 questions) puis « Voir aussi » (1 contenu de chaque univers) ;
   - pied d'article : « Mis à jour le », « Sources », « Signaler une erreur » par lien `mailto:` prérempli (aucun service tiers, conforme à la règle « privacy by design »).
   - Les préfixes « Test : » / « Défi : » dans la navigation des parcours.
7. **À ne pas reprendre.**
   - La densité de la référence (MDN dit lui-même qu'il faut l'alléger pour apprendre).
   - Les encarts partenaires et la publicité.
   - Une barre latérale qui empile navigation globale et locale sur un même écran : sur mobile, garder la seule navigation locale dans le tiroir.

### 1.6 CERN Design Guidelines (design-guidelines.web.cern.ch)
1. **Réussi.** Une identité traitée comme un **service** : chaque règle a sa page (logo, couleurs, présentations, signalétique, vidéo…), avec des téléchargements et une page « mauvais usages » illustrée.
2. **Design.** La page Couleurs explique **le pourquoi** (le bleu choisi pour ce qu'il évoque) et **le comment** (une valeur par support : écran, impression, nuancier). Le logo n'a que deux versions, avec interdiction de le déformer ou de le séparer. Les valeurs exactes (couleurs, polices) sont dans des images, **non lisibles** ici.
3. **UX.** Navigation répétée en haut et sur le côté ; page d'accueil en 6 cartes-portes ; FAQ et contact visibles.
4. **Interactions.** n. o.
5. **Animations.** n. o.
6. **Pour nous.**
   - Le `DESIGN-SYSTEM.md` du lot 2 suit ce modèle : pour chaque jeton, **le rôle, la raison, la valeur claire et sombre, un « à faire / à éviter »**.
   - Une page « mauvais usages » interne (couleur d'accent en fond de paragraphe, deux boutons pleins côte à côte…) testée par la QA.
7. **À ne pas reprendre.** Des valeurs données en image (ni copiables ni lisibles par un lecteur d'écran). Chez nous, toute valeur est en texte.

### 1.7 PortSwigger Web Security Academy (portswigger.net/web-security), priorité
1. **Réussi.** Le passage **théorie → pratique** :
   - un parcours (« learning path ») est une suite ordonnée de **courtes pages à un seul sujet** (« Qu'est-ce que… ? »), chaque lab placé juste **après** la théorie qu'il exerce, préfixé « Lab : » ;
   - un compteur « 0 sur N » par module et pour tout le parcours, et un seul bouton « Commencer » ;
   - un niveau affiché sur chaque élément (« APPRENTICE » sur le parcours lu) ;
   - leur blog explique pourquoi : les débutants ne savaient pas par où commencer devant le nombre de sujets.
2. **Design.** Topic : fil d'Ariane, H1, **liste de ce que couvre la page**, schémas, une vidéo de synthèse, encadrés « Labs », « Lire la suite » et « Attention ». Barre latérale gauche avec le plan du sujet, « Retour à tous les sujets », lien vers la fiche-mémo (cheat sheet) et vers tous les labs du sujet.
3. **UX.**
   - Trois entrées complémentaires : catalogue de tous les sujets, parcours guidés, catalogue de tous les labs classé par sujet.
   - Un « **lab mystère** » : un lab au hasard, titre et énoncé cachés, pour s'entraîner à reconnaître le problème.
   - Le reste (progression, classement) demande un compte.
4. **Interactions.** Groupes repliables dans la barre latérale ; compteurs de progression. Les labs eux-mêmes n'ont pas été lancés (consigne).
5. **Animations.** n. o.
6. **Pour nous.**
   - **Parcours de COMPRENDRE façon PortSwigger** : 5 à 8 étapes courtes, chacune suivie de son « Essayez » dans PRATIQUER ; compteur « 2 sur 7 » stocké en local (pas de compte) ; un seul bouton « Commencer / Reprendre ».
   - Sur chaque page de thème : « Ce que couvre cette page » (3 à 5 puces), la **fiche-mémo** liée et « Tous les exercices de ce thème ».
   - Un **défi mystère** dans PRATIQUER : un cas tiré au hasard dans « Phishing ou pas ? » / « Vérifier avant d'agir », sans titre, pour s'entraîner à reconnaître l'arnaque.
   - Trois niveaux nommés **sur chaque élément** (et pas seulement en filtre).
7. **À ne pas reprendre.**
   - Le catalogue « Tous les sujets » en liste plate d'une trentaine d'entrées, sans regroupement visible.
   - Pas de « suivant / précédent » entre les pages d'un parcours : chez nous, il en faut un.
   - Progression liée à un compte et classement public : hors de notre modèle (pas de compte, pas de donnée envoyée).
   - Tout contenu offensif : nos outils restent pédagogiques et défensifs.

### 1.8 TryHackMe (tryhackme.com)
1. **Réussi.** Le **« trouveur de parcours »** en tête d'accueil : deux rangées d'onglets, par **expérience** (je pars de zéro / je connais les bases / je me perfectionne) et par **métier**. On se reconnaît avant de choisir un contenu.
2. **Design.** Cartes de parcours : icône, difficulté (facile / intermédiaire / difficile), titre, un bouton. Page de salle : titre, une ligne de description, **difficulté et durée** (« facile », « 45 min »), puis des **tâches numérotées**, chacune terminée par « Répondez aux questions ci-dessous ».
3. **UX.** Contenu découpé en tâches courtes, questions juste après la lecture ; ton encourageant.
4. **Interactions.** Onglets de filtrage ; tuiles vidéo « Lecture ». Les champs de réponse et les machines demandent un compte (non vus).
5. **Animations.** n. o.
6. **Pour nous.**
   - Sur l'accueil, un **sélecteur « Je suis… »** en onglets (« Je découvre », « Je connais les bases », « C'est mon métier ») qui filtre les parcours des deux univers. Pas de compte : le choix reste dans l'adresse et en local.
   - En-tête de chaque jeu et outil : **niveau + durée** sur la même ligne, comme une salle.
   - Fin de chaque étape de parcours : « Vérifiez » avec 1 à 3 questions, réponse immédiate.
7. **À ne pas reprendre.**
   - Les appels à l'inscription répétés à chaque section.
   - Le mur de logos et les chiffres d'audience répétés et **incohérents entre eux** sur la même page (« 1 000+ » puis « 1 400+ » labs).
   - Les traceurs publicitaires et le captcha relevés dans le balisage : à l'opposé de notre règle « aucun traceur ».

### 1.9 Cisco Networking Academy (netacad.com), non lisible sur le domaine officiel
1. **Réussi (d'après le miroir de pré-production, à confirmer).** Un **panneau d'information** de cours court : durée (15 h), coût, niveau (« Débutant »), format (autonome ou avec formateur), récompense (badge).
2. **Design.** Objectifs en 4 puces commençant **toutes par un verbe d'action**. Le reste n'a pas pu être vu.
3. **UX.** Prérequis cités dans le corps (« aucun ») plutôt que dans le panneau.
4. **Interactions.** n. o.
5. **Animations.** n. o.
6. **Pour nous.** Le panneau de fiche d'identité (voir OCW) avec des objectifs en verbes d'action : « Reconnaître… », « Vérifier… », « Réagir… ». Les prérequis **dans** le panneau, pas dans le texte.
7. **À ne pas reprendre.** Un site entièrement rendu en JavaScript : sans script, la page est vide. Chez nous, tout contenu doit rester lisible sans JavaScript (déjà la règle du site statique).

### 1.10 Brilliant (brilliant.org)
1. **Réussi.** L'apprentissage **par le problème** : on manipule un modèle visuel, on reçoit un retour immédiat, on est guidé par des questions au lieu de recevoir la réponse. Structure claire en 4 niveaux : parcours → sujets → concepts → contrôles de compétence ; un **diagnostic de départ** recommande le point d'entrée.
2. **Design.** Thème clair uniquement (déclaré). Catalogue de sujets en **onglets**, chaque onglet listant les sujets couverts et un compteur « + N autres ». Niveaux nommés « Fondamental / Intermédiaire / Avancé » ou par tranche.
3. **UX.**
   - Une bifurcation dès le hero : « J'apprends » ou « J'accompagne (parent / enseignant) ».
   - Contrôles après chaque concept, et contrôles d'unité qui reprennent les notions antérieures (révision espacée, entremêlement, nommés par la source).
   - Les sujets peuvent se faire dans n'importe quel ordre : le parcours conseille, il n'enferme pas.
   - Une bibliothèque d'exercices gratuite **sans compte** (côté primaire).
4. **Interactions.** Onglets ; bascule Math / Code ; un éditeur de code avec bouton « Exécuter ». Les problèmes interactifs n'ont pas été vus (rendu JavaScript).
5. **Animations.** Une vidéo en boucle en fond de section, des images d'appareils inclinés en 3D. Non observées.
6. **Pour nous.** Les **laboratoires de PRATIQUER façon Brilliant** :
   - un écran = **une question, un geste, un retour** (« Vrai », « Pas tout à fait, regardez ici… ») avant l'explication ;
   - indice en deux temps (« Un indice ? » puis « Voir l'explication ») ;
   - un **mini-diagnostic de 5 questions** dans DÉCOUVRIR qui recommande un parcours (stocké en local, rien n'est envoyé) ;
   - un « contrôle de fin de parcours » qui reprend 1 question de chaque étape précédente (MAÎTRISER).
7. **À ne pas reprendre.**
   - Vidéo de fond en boucle et maquettes 3D décoratives : coût de performance sans gain pédagogique.
   - L'assistant IA, les limites quotidiennes et l'abonnement : hors modèle.
   - Les bandeaux de témoignages dupliqués.

### 1.11 Apple (apple.com)
1. **Réussi.** La **discipline du gabarit** : chaque tuile suit la même anatomie (image, nom, une ligne d'accroche, **deux liens au plus** : « En savoir plus » + une action). Accroches très courtes qui finissent par un point.
2. **Design.** H1 masqué visuellement (pour les lecteurs d'écran), H2 en phrases courtes, H3 pour les noms. Des notes de bas de page numérotées pour toute affirmation, regroupées avant le pied de page.
3. **UX.** Pied de page en groupes titrés (H3) ; liens d'action nommés par un verbe (« Écouter », « Regarder »).
4. **Interactions.** Sous-menus probables dans la barre globale (non vus) ; galerie à éléments numérotés (carrousel probable).
5. **Animations.** Des noms de fichiers « animated » et « startframe » suggèrent des vidéos en boucle avec une **image de départ fixe**. Non observé.
6. **Pour nous.**
   - Les cartes-portes de l'accueil : titre + une ligne + **deux liens au plus** (« Découvrir » + « Commencer »).
   - Des **notes de source numérotées** en fin d'article pour toute affirmation chiffrée (cohérent avec la règle « pas de chiffre sans source »).
   - Toute animation a une **image de départ statique** qui porte l'information seule (affichée sous `prefers-reduced-motion`).
7. **À ne pas reprendre.**
   - Les liens-images sans texte et les éléments de galerie nommés « Élément 1 à 9 » (relevés dans le balisage).
   - Les paramètres de suivi dans les adresses.
   - Le récit au défilement à base de vidéo lourde.

### 1.12 Linear (linear.app)
1. **Réussi.** La **retenue** :
   - titres de section en deux temps (une affirmation forte, puis une phrase plus courte qui précise) ;
   - le produit est montré par des **maquettes d'interface** plutôt que par des illustrations ;
   - une page « Method » organisée comme un **manuel numéroté** (2.1, 3.4…) avec un sommaire latéral permanent ;
   - une page de marque minimale (deux couleurs monochromes nommées, de l'espace autour des éléments, pas de déformation).
2. **Design.** Grands titres en casse de phrase ; thème sombre déclaré (couleur de thème quasi noire). Un parcours produit en **4 étapes numérotées** (recevoir → planifier → construire → relire). `veille-pro.md` avait déjà lu leur refonte : peu de variables de couleur, accent réduit à l'action.
3. **UX.** Lien d'évitement ; une étiquette « Nouveau » discrète en tête de hero ; un seul bouton principal et un secondaire.
4. **Interactions.** Menus déroulants « Produit » et « Ressources » ; témoignages tournants. La lecture ne montre pas d'animation explicite.
5. **Animations.** n. o. (aucune trace dans le texte lu).
6. **Pour nous.**
   - La **progression DÉCOUVRIR → COMPRENDRE → EXPÉRIMENTER → MAÎTRISER** affichée comme Linear affiche son flux : 4 étapes numérotées, une phrase chacune, sur l'accueil et en tête de chaque parcours.
   - Titres de hero en deux temps (déjà retenu dans `veille-pro.md` d'après Stripe ; Linear le confirme).
   - Les numéros de chapitre (1.2, 2.3) dans les **dossiers** longs de COMPRENDRE, avec sommaire latéral.
   - Montrer les outils par une **vraie capture d'écran de l'outil** (en SVG ou image légère), pas par une illustration.
7. **À ne pas reprendre.**
   - Le sombre par défaut : la consigne du propriétaire est un clair par défaut.
   - L'accumulation de logos clients et de chiffres d'audience.
   - Quatre boutons dans le bloc final : un seul suffit.

### 1.13 Awwwards (awwwards.com)
1. **Réussi.** Une **grille d'évaluation publique et pondérée** : design 40 %, ergonomie 30 %, créativité 20 %, contenu 10 % ; au moins 18 jurés, les 3 notes les plus éloignées de la moyenne retirées.
2. **Design.** Vitrine par grandes images ; tendances visibles : animation, défilement, 3D/WebGL, typographie, dégradés, parallaxe.
3. **UX.** Méga-menu « Explorer » très chargé ; filtres par catégorie, technologie et tendance.
4. **Interactions.** Vote des visiteurs sur les nominés.
5. **Animations.** Ce sont les sites primés, pas Awwwards lui-même, qui portent le motion : non observé ici.
6. **Pour nous.**
   - Reprendre l'**idée** d'une grille pondérée pour nos revues de lot, mais avec **nos** poids : pédagogie et accessibilité en tête, ce que la grille d'Awwwards ne mesure pas (elle ne cite ni le mobile ni l'accessibilité).
   - Retirer la note la plus éloignée quand plusieurs agents notent un lot.
7. **À ne pas reprendre.**
   - Les effets primés pour eux-mêmes : défilement détourné, parallaxe, WebGL plein écran, curseurs personnalisés, chargements d'intro. Tous nuisent à la lecture, au budget de performance et à `prefers-reduced-motion`.
   - Un méga-menu à plus de 30 entrées.

---

## 2. Grille de notation (1 à 5)

Notes données **seulement sur ce qui a été lu** (structure, textes, balisage décrit). « n. o. » = non observé : rendu, responsive et motion n'ont été vus nulle part, puisque aucune page n'a été affichée. Ce sont des notes d'équipe, pas des mesures.

| Référence | Design et identité | Ergonomie | Navigation | Qualité éditoriale | Interactivité | Pédagogie | Responsive | Motion design |
|---|---|---|---|---|---|---|---|---|
| Stanford | n. o. | 3 | 3 | 4 | n. o. | n. o. | n. o. | n. o. |
| MIT OCW | n. o. | 4 | 4 | 4 | 2 | 4 | n. o. | n. o. |
| TU Delft | n. o. | 4 | 4 | 3 | n. o. | n. o. | n. o. | n. o. |
| Imperial | n. o. | n. o. | n. o. | 3 | n. o. | n. o. | n. o. | n. o. |
| MDN | n. o. | 5 | 5 | 5 | 3 | 4 | n. o. | n. o. |
| CERN Guidelines | 4 | 3 | 3 | 3 | n. o. | n. o. | n. o. | n. o. |
| PortSwigger Academy | n. o. | 4 | 4 | 4 | 4 | 5 | n. o. | n. o. |
| TryHackMe | n. o. | 4 | 4 | 3 | 4 | 4 | n. o. | n. o. |
| NetAcad | n. o. | n. o. | n. o. | 3 (miroir) | n. o. | 3 (miroir) | n. o. | n. o. |
| Brilliant | n. o. | 4 | 3 | 4 | 5 (décrit, non vu) | 5 | n. o. | n. o. |
| Apple | n. o. | 4 | 4 | 5 | n. o. | n. o. | n. o. | n. o. |
| Linear | 4 | 4 | 4 | 5 | n. o. | n. o. | n. o. | n. o. |
| Awwwards | n. o. | 3 | 2 | 3 | 3 | n. o. | n. o. | n. o. |

Notes de lecture :
- « Design et identité » n'est noté que là où une charte a été lue (CERN, Linear).
- L'interactivité de Brilliant est notée sur sa description par la source elle-même, faute d'avoir vu un problème.
- Responsive et motion : à observer dans un vrai navigateur au lot 8 (finition), sur 3 sites au plus (Linear, Apple, MDN), à 1280 et 500 px, avec `prefers-reduced-motion` activé et désactivé.

---

## 3. Synthèse : 12 décisions de conception pour la V3

1. **Deux univers au premier niveau, plus une porte d'urgence.** Barre du haut : logo · **Comprendre** · **Pratiquer** · (espace) · **Aide** · recherche · FR/EN · thème. Les rubriques du site actuel (Lire, Outils, Jeux, Débuter) passent au second niveau. *Fondement : TU Delft (5 entrées courtes), Imperial (contenu avant menus), PortSwigger (théorie et labs, deux entrées complémentaires) ; la porte Aide vient d'`architecture-parcours.md`.*
2. **Pas de méga-menu à colonnes : un panneau sobre à deux colonnes au plus, sur ordinateur seulement.** Chaque univers ouvre 3 ou 4 entrées (titre + une ligne) et un « Tout voir ». Sur mobile, un tiroir à listes simples. *Fondement : MDN (groupes à anatomie fixe : Référence / Guides / Tout voir), TU Delft (listes simples) ; contre-exemple Awwwards (méga-menu surchargé).*
3. **Modèle d'article de COMPRENDRE façon MDN.** Fil d'Ariane, H1, promesse, encadré « Vous saurez… » + niveau + durée ; arbre du dossier à gauche ; sommaire H2 à droite ; titres ancrés ; encadrés « Essayez » vers PRATIQUER ; « Testez-vous » ; « Voir aussi » ; pied « Mis à jour le · Sources · Signaler une erreur (mailto) ». *Fondement : MDN (article, Learn, guide de rédaction).*
4. **Parcours façon PortSwigger + OCW.** Suite de 5 à 8 étapes courtes à un seul sujet, l'exercice juste après la théorie, compteur « 2 sur 7 » en local, un seul bouton « Commencer / Reprendre », **suivant / précédent** en bas de chaque étape, et le plan du parcours à gauche, toujours le même. *Fondement : PortSwigger (learning paths), OCW (menu de cours fixe), MDN (cursus numéroté).*
5. **Fiche d'identité normalisée en tête de chaque contenu.** Niveau · durée · thème · public · prérequis · ce qu'on obtient · « rien n'est envoyé ». Objectifs en verbes d'action. *Fondement : OCW (Course Info), NetAcad (panneau, à confirmer), TryHackMe (difficulté + durée).*
6. **Trois niveaux nommés par public, visibles sur chaque élément.** « Je découvre / Je connais les bases / C'est mon métier », à la fois en étiquette sur la carte et en filtre. *Fondement : TryHackMe (expérience), PortSwigger (niveau par élément), TU Delft (étiquette de public), Brilliant (Fondamental / Intermédiaire / Avancé).*
7. **Labs de PRATIQUER façon Brilliant.** Un écran = une question, un geste, un retour immédiat avant l'explication ; indice en deux temps ; contrôle de fin qui reprend les étapes précédentes. Tout en local. *Fondement : Brilliant.*
8. **La progression DÉCOUVRIR → COMPRENDRE → EXPÉRIMENTER → MAÎTRISER affichée en 4 étapes numérotées.** Sur l'accueil et en tête de chaque parcours ; DÉCOUVRIR = mini-diagnostic de 5 questions qui recommande un parcours ; MAÎTRISER = contrôle de fin + défi mystère. *Fondement : Linear (flux en 4 étapes numérotées), Brilliant (diagnostic de départ), PortSwigger (lab mystère).*
9. **Accueil éditorial sobre.** Titre en deux temps, une phrase, le sélecteur « Je suis… », deux grandes portes (Comprendre / Pratiquer) avec deux liens chacune au plus, puis la porte Aide. Ni carrousel, ni compteur animé, ni mur de logos. *Fondement : Apple (gabarit de tuile), Linear (titres en deux temps), TryHackMe (trouveur de parcours) ; contre-exemples OCW et Stanford.*
10. **Motion façon Linear / Apple : rare, court, porteur de sens.** Transitions d'état seulement (ouverture d'un panneau, retour d'une réponse, avancée du compteur), 120 à 200 ms (valeurs déjà fixées dans `veille-pro.md`) ; toute animation a un état de départ statique complet ; rien ne dépend du défilement ; tout est coupé sous `prefers-reduced-motion`. *Fondement : Apple (image de départ des animations), Linear (retenue) ; contre-exemple Awwwards.*
11. **Accessibilité visible dans l'interface.** Deux liens d'évitement (contenu, recherche) ; sélecteur de thème à 4 choix : Clair (par défaut) · Sombre · Auto · **Contraste élevé** ; tout libellé dans la mauvaise langue fait échouer un test. *Fondement : MDN (lien vers la recherche), TU Delft (contraste élevé ; contre-exemple sur les fuites de langue).*
12. **Système de design documenté comme une charte, et revues de lot notées.** Chaque jeton du `DESIGN-SYSTEM.md` a un rôle, une raison, ses valeurs claire et sombre, un « à faire / à éviter », en texte (jamais en image). Chaque lot est noté sur une grille pondérée à nous : pédagogie 25 %, accessibilité 20 %, ergonomie 20 %, performance 15 %, design 15 %, motion 5 % (pondération proposée, à valider par le Master). *Fondement : CERN (règles par élément, page « mauvais usages »), Linear (charte minimale), Awwwards (idée de grille pondérée publique).*

## 4. Cinq pièges à éviter

1. **Le site-vitrine primé.** Défilement détourné, parallaxe, WebGL, vidéo de fond, écran d'intro : ils coûtent la lecture, le budget de performance et l'accessibilité (Awwwards, Brilliant, Apple). La « sophistication » V3 passe par la typographie, l'espace et la justesse des transitions, pas par les effets.
2. **Le contenu caché.** Carrousels, compteurs qui partent de zéro, sections « révéler », contenu rendu seulement en JavaScript : sans script ou en lecture rapide, l'information disparaît ou devient fausse (OCW, Stanford, NetAcad).
3. **La liste plate interminable.** Une trentaine de sujets sans regroupement (PortSwigger « Tous les sujets ») ou un méga-menu de 30 liens (Awwwards). Au-delà d'une douzaine d'éléments, on groupe ou on filtre.
4. **La pression d'inscription et la preuve sociale.** Appels répétés à créer un compte, murs de logos, chiffres d'audience incohérents, classements publics (TryHackMe, Linear, PortSwigger). Notre site n'a ni compte ni donnée envoyée : la progression reste locale et privée.
5. **Les détails qui trahissent l'amateurisme.** Liens dont le texte ne dit pas la destination, doublons, textes alternatifs vides ou génériques, mots dans la mauvaise langue (Stanford, Apple, TU Delft). Chacun doit être couvert par un test automatique de la QA.

---

*Ce qui reste à vérifier dans un vrai navigateur (lot 8) : rendu, responsive à 1280 et 500 px, motion réel de Linear, Apple et MDN, bascule de thème et bouton « copier » de MDN, affichage des niveaux et du statut « résolu » dans le catalogue des labs de PortSwigger, et la page officielle de NetAcad.*

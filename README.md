# Comprendre la cyber

Site statique (HTML, CSS, JavaScript), sans étape de compilation, publié avec GitHub Pages : https://anouarsyh.github.io/comprendre-la-cyber/

Trois thèmes visuels au choix (bouton palette en haut à droite) : Nuit, Jour et Terminal, plus « Auto (système) » qui suit le réglage clair ou sombre de l'appareil (Nuit par défaut). Le site est en français et en anglais : le bouton FR / EN en haut change la langue. Les deux choix sont retenus.

- `index.html` : la structure commune (menu, pied de page, lien d'évitement pour le clavier)
- `style.css` : l'apparence et les trois thèmes (jetons de couleurs, d'espacements et de mouvement en tête de fichier, puis un composant par section)
- `fonts/` : les polices (Inter, Instrument Serif ; le texte mono utilise la police du système depuis le lot F1), hébergées sur le site pour qu'aucune requête ne parte vers un tiers ; leurs licences libres sont dans `fonts/LICENCES.txt`
- `data.js` : tes informations (bloc SITE) et tous les contenus en français (articles, cycle, jeux pédagogiques)
- `data-en.js` : les mêmes contenus en anglais
- `extras.js` : pour chaque article, « L'essentiel en 3 points » et les sources (français et anglais)
- `images/` : l'illustration de chaque article, outil et jeu (dessins originaux en SVG) (`<id>.svg` ; une image d'article est remplaçable par un .jpg ou .png du même nom en changeant l'extension dans `app.js`, fonction `cover`)
- `app.js` : les pages, les outils (risques, vulnérabilités avec bac à sable, mot de passe et normes) et les jeux pédagogiques
- `games.js` : les jeux de détente (morpion, serpent de données, casse-code, mémoire)
- `game-config.js` : le jeu pédagogique « Trouvez l’erreur de configuration » (huit configurations fictives, record gardé dans le navigateur)
- `game-ia.js` et `game-ia.css` : le jeu pédagogique « Assistant IA : sûr ou piégé ? » (huit scénarios tirés parmi quatorze : autoriser, bloquer ou demander à l’humain l’action proposée par un assistant IA fictif ; record gardé dans le navigateur)
- `game-phish.js` et `game-phish.css` : le jeu « Phishing ou pas ? » (niveau Débutant, seize messages : emails, SMS, QR code piégé, fatigue MFA, faux CAPTCHA ; niveau Pro, douze messages : consentement d’application, faux support, fournisseur, rappel téléphonique, faux portail de paie, faux recruteur ; cas comptés par qa/cas-check.mjs), chargé à la demande ; scénarios fictifs, domaines réservés (example)
- `game-verif.js` et `game-verif.css` : le jeu pédagogique « Vérifier avant d’agir » (niveaux Vie perso et Travail, huit scénarios tirés parmi seize : exécuter, rappeler sur un numéro connu, double validation ou signaler ; réutilise les styles de `game-ia.css`), chargé à la demande ; personnes, marques et domaines fictifs (example), aucun numéro de téléphone
- `game-motsmeles.js` et `game-motsmeles.css` : le jeu de détente « Mots mêlés cyber » (mots du glossaire, grilles 8 × 8 à 12 × 12, jouable au doigt et au clavier, record de temps gardé dans le navigateur), chargé à la demande
- `game-triage.js` et `game-triage.css` : le jeu pédagogique « Trier les failles » (une semaine fictive de 5 jours, failles DEMO-2026-… avec CVSS, EPSS, catalogue KEV, exposition et importance du bien ; 3 correctifs et 1 contournement par jour, tentative d'exploitation chaque soir ; générateur de semaine déterministe et équilibré testé par `tests/triage.test.mjs`), chargé à la demande ; aucune vraie CVE
- `game-parefeu.js` et `game-parefeu.css` : le jeu de détente « Pare-feu express » (paquets WEB / MAIL / ADMIN en formes distinctes sur trois voies, règle qui change toutes les 20 s, modes Chrono et Zen, tour par tour en mouvement réduit, boucle arrêtée hors écran et onglet caché, record gardé dans le navigateur), chargé à la demande
- `anim-pros.js` et `anim-pros.css` : animations des outils pros, chargées à la demande sur `outil-radiographie` (trajet des serveurs en ligne de temps, un saut par en-tête Received, délai entre deux sauts, changement de domaine mis en évidence) et `outil-entetes` (fenêtre de navigateur entourée d'un bouclier par en-tête ; retirer un bouclier dit en une phrase quelle catégorie d'attaque passe) ; les outils restent utilisables sans
- `game-chaine.js` et `game-chaine.css` : le jeu « Arrêtez la chaîne d’attaque » et le plan de la PME (schéma SVG par défaut, vue 3D sur demande avec `scene3d.js` et `vendor/three-r187.min.js`), chargés à la demande
- Lot F7 (refonte) : `v2/jeu.js` et `v2/jeu.css`, le gabarit commun des 18 jeux (règle, « Jouer », zone de jeu, fin de partie, contenus liés) ; textes anglais de chaque jeu dans `game-…-en.js` (sauf `games.js` et `game-serpent.js`, qui gardent leurs textes anglais depuis les prototypes de la phase 2), chargés seulement en anglais ; textes et cas de « Phishing ou pas ? » et « Vérifier avant d’agir » dans `game-phish-fr.js` / `game-phish-en.js` et `game-verif-fr.js` / `game-verif-en.js` (une langue à la fois) ; `game-fraude.js` et `game-fraude.css` : « Désamorcez la fraude » (seul, ou à deux sur deux écrans reliés par un code de partie dit à voix haute, sans connexion) ; `game-mot.js` et `game-mot.css` : « Mot mystère du jour » (mot du glossaire choisi d’après la date locale, rien d’enregistré)
- `game-memoire.css` : les cartes du jeu Mémoire, retournées en 3D CSS (pas de rotation si l’appareil demande moins de mouvement), chargé avec `games.js`
- `cvss4.js` : le moteur de calcul CVSS 4.0 (spécification FIRST, tables sous licence BSD-2-Clause rappelée en tête du fichier), chargé à la demande par l’outil vulnérabilités ; son test se lance avec `node tests/cvss4.test.mjs`
- `lab.js` : le labo de cassage de mots de passe (tout en local), avec la mesure d’un hachage lent (PBKDF2, Web Crypto) face à un hachage rapide
- `sectest.js` : l’analyseur d’en-têtes de sécurité (il lit seulement les en-têtes collés, aucune requête réseau) ; son test se lance avec `node tests/sectest.test.mjs`
- `diagnostic.js` et `diagnostic.css` : l’auto-diagnostic NIST CSF 2.0 (vingt questions, score par fonction, radar et trois priorités) ; les réponses restent dans le navigateur (clé `cyber-diag`), l’export JSON et le rapport imprimable sont produits dans la page, sans requête réseau
- `pro.js` et `pro.css` : la page « Services » pour les professionnels (offres, déroulé, engagements, questions fréquentes), le bandeau de l’accueil, le formulaire « Demande de devis » de la page Contact (il prépare un email avec un lien mailto:, rien n’est envoyé ni enregistré ; il n’apparaît que si `email` est rempli dans `data.js`) et les pages « Mentions légales » et « Confidentialité ». Le tarif, le nom et l’email ne s’affichent que s’ils sont renseignés
- `search.js` : la recherche rapide sur tout le site (bouton loupe, touche « / », Ctrl+K ou Cmd+K) ; l'index est construit dans le navigateur à partir des contenus, rien n'est envoyé
- `article.js` : les compléments des pages d'articles (temps de lecture, sommaire construit à partir des intertitres, boutons « Copier le lien » et « Partager » sans service tiers)
- `supabase/schema.sql`, `supabase/protection.sql`, `supabase/nettoyage.sql` : scripts de l'ancienne base du classement public, retiré du site le 19 décembre 2026 (voir plus bas)
- `qa/`, `tests/`, `package.json`, `.github/workflows/tests.yml` : les contrôles automatiques (voir « Tests automatiques » plus bas) ; ils ne sont jamais chargés par le site
- `theme.js` : applique le thème choisi avant l'affichage, pour éviter un éclair de couleur au chargement
- `lazy.js` : charge à la demande les scripts propres à un outil ou à un jeu, et `data-en.js` seulement pour l'anglais. Dans `index.html`, ces fichiers sont dans des balises `<script … type="text/x-lazy" data-routes="…" data-css="…">` que le navigateur ne télécharge pas : un nouvel outil ou jeu lourd s'ajoute de la même façon (ses routes dans `data-routes`, sa feuille de style dans `data-css`). Depuis le lot « vitesse », le quiz, le glossaire, les fiches mémo, les compléments et outils des articles (`extras.js`, `article.js`) et les pages contact et légales (`pro.js`) sont aussi chargés à la demande : `data-routes` accepte un préfixe (`article-*`), `data-ready` nomme ce que le module crée (`CY.QUIZ`…) pour savoir s'il est déjà là, `data-need="search"` le charge à l'ouverture de la recherche. Depuis le lot R5-b, les questions du quiz et les termes du glossaire sont séparés par langue (`quiz-fr.js`, `quiz-en.js`, `glossaire-fr.js`, `glossaire-en.js`, balises `data-lang`) : seule la langue affichée est chargée, l'autre l'est au changement de langue. Les modules ajoutent leurs pages de recherche avec `CY.addPages(fn)` ; leurs `CY.hooks` gardent l'ordre des balises de `index.html`
- `images/og.png` : l'image affichée quand un lien du site est partagé (1200 × 630) ; `images/favicon.svg`, `images/favicon-32.png` et `images/apple-touch-icon.png` : les icônes d'onglet et d'écran d'accueil. Les images PNG se refont depuis leurs sources dans `tools/og/` avec `node tools/og/render.mjs` (mode d'emploi en tête du script)
- `404.html` : la page affichée par GitHub Pages pour une adresse qui n'existe pas (elle pointe vers `/comprendre-la-cyber/` : à changer si le dépôt est renommé ou si le site passe sur un nom de domaine à toi)
- `.nojekyll` : indique à GitHub Pages de publier les fichiers tels quels

## Mettre le site en ligne sur GitHub Pages

1. Connecte-toi sur github.com (ou crée un compte).
2. Clique sur « New repository ». Nomme-le `TONPSEUDO.github.io` (remplace TONPSEUDO par ton nom d'utilisateur GitHub) pour avoir l'adresse https://TONPSEUDO.github.io. Choisis « Public » : avec un compte gratuit, GitHub Pages ne publie que les dépôts publics. Clique sur « Create repository ».
3. Sur la page du dépôt, clique sur « uploading an existing file » (ou « Add file » puis « Upload files »). Glisse tous les fichiers du dossier, y compris `.nojekyll`, pour que `index.html` soit à la racine. Clique sur « Commit changes ».
4. Va dans « Settings » puis « Pages ». Dans « Build and deployment », choisis « Deploy from a branch », branche `main`, dossier `/ (root)`, puis « Save ».
5. Attends une à deux minutes : l'adresse du site s'affiche en haut de la page « Pages ».

Astuce : le fichier `.nojekyll` est caché sur certains ordinateurs. S'il ne part pas, crée-le directement sur GitHub avec « Add file » puis « Create new file », nommé `.nojekyll`, vide.

## Ajouter un article

Dans `data.js`, copie un bloc de la liste `ARTICLES`, change `slug` (sans espaces ni accents), `cat`, `titre`, `chapo` et `corps`. Fais pareil dans `data-en.js` (liste `EN.ARTICLES`) avec le texte anglais et le même `slug`.

Le nouvel article apparaît tout seul dans le menu, le pied de page et la rubrique. Pour le relier à des outils et des jeux (bloc « Pour aller plus loin »), ajoute une ligne dans `REL` dans `app.js`. Les trois parcours de l'accueil se règlent dans `paths`, dans le même fichier.


## Base de données : ancien classement (retiré du site)

Depuis le 19 décembre 2026, le site n'utilise plus aucune base de données : le classement public des jeux (Serpent de données, Casse-code, Mémoire) a été retiré, `config.js` et `db.js` ont été supprimés, et chaque jeu garde seulement son record dans le navigateur du visiteur. Le site est 100 % statique ; son seul hébergeur est GitHub Pages (limites : dépôt conseillé sous 1 Go, environ 100 Go de trafic par mois, fichiers de moins de 100 Mo).

Les scores publiés avant ce changement restent dans la base Supabase de l'ancien classement : l'équipe ne modifie pas cette base. Le dossier `supabase/` garde les scripts SQL d'origine pour le propriétaire du site :
- `supabase/schema.sql` : tables `article_images` et `scores` et leurs règles de sécurité ;
- `supabase/protection.sql` : contrôles, limites d'envoi et nettoyage automatique (préparé, non appliqué) ;
- `supabase/nettoyage.sql` : requêtes prêtes pour supprimer des scores (par exemple ceux d'un pseudo, sur demande de retrait).

Pour retirer un score à la main : Supabase > Table Editor > table `scores`, coche les lignes, puis Delete.

## Tests automatiques

Les contrôles du site sont dans `qa/` et les tests unitaires dans `tests/`. Ils ne sont jamais chargés par le site.

1. Installer Node.js 22, puis, à la racine du dépôt : `npm ci` (installe jsdom à la version exacte de `package-lock.json`, dans `node_modules/`, qui n'est pas publié).
2. Tout lancer : `bash qa/all.sh` (ou un seul contrôle : `node qa/run.mjs`). Un dossier peut être donné en argument ; par défaut, la racine du dépôt.
3. Après un changement de contenu : `node tools/static/build.mjs`, puis vérifier que `git status` ne montre que les changements voulus.

GitHub Actions lance les mêmes commandes à chaque push sur `main` et à chaque pull request (`.github/workflows/tests.yml`), en lecture seule, sans secret ni service tiers. Le résultat s'affiche dans l'onglet « Actions » du dépôt.

## Sécurité du site

`index.html` déclare une politique de sécurité du contenu (CSP, balise `<meta http-equiv="Content-Security-Policy">`). Elle n'autorise que les fichiers du site lui-même (`'self'`) : aucune autre adresse. Aucun script écrit directement dans le HTML ne s'exécute : tout le code est dans des fichiers `.js`.

Si tu ajoutes une ressource venue d'ailleurs, ajoute son adresse dans la bonne règle, sinon le navigateur la bloque :
- une image hébergée ailleurs : `img-src` ;
- un autre service appelé par le code : `connect-src`.

Le site n'en a besoin d'aucun : ajouter un service tiers demande aussi de mettre à jour la page Confidentialité (`pro.js`).

GitHub Pages ne permet pas d'envoyer des en-têtes de sécurité : la balise est la seule façon de poser cette politique. La règle `frame-ancestors` (interdire l'affichage du site dans un cadre) ne fonctionne qu'en en-tête, elle n'est donc pas posée.

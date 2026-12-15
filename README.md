# Comprendre la cyber

Site statique (HTML, CSS, JavaScript), sans étape de compilation, publié avec GitHub Pages : https://anouarsyh.github.io/comprendre-la-cyber/

Trois thèmes visuels au choix (bouton palette en haut à droite) : Nuit, Jour et Terminal. Le site est en français et en anglais : le bouton FR / EN en haut change la langue. Les deux choix sont retenus.

- `index.html` : la structure commune (menu, pied de page)
- `style.css` : l'apparence et les trois thèmes
- `data.js` : tes informations (bloc SITE) et tous les contenus en français (articles, cycle, jeux pédagogiques)
- `data-en.js` : les mêmes contenus en anglais
- `extras.js` : pour chaque article, « L'essentiel en 3 points » et les sources (français et anglais)
- `images/` : l'image de couverture de chaque article (`<slug>.svg`, remplaçable par un .jpg ou .png du même nom en changeant l'extension dans `app.js`, fonction `cover`)
- `app.js` : les pages, les outils (risques, vulnérabilités avec bac à sable, mot de passe et normes) et les jeux pédagogiques
- `games.js` : les jeux de détente (morpion, serpent de données, casse-code, mémoire)
- `lab.js` : le labo de cassage de mots de passe (tout en local)
- `config.js`, `db.js`, `supabase/schema.sql` : la base de données gratuite, facultative (voir plus bas)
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


## Base de données gratuite (facultative)

Deux niveaux, tous deux gratuits :

1. **Sans rien faire** : GitHub Pages héberge déjà les fichiers du dépôt. Les images vont dans `images/`, les records des jeux sont gardés dans le navigateur de chaque visiteur. Limites de GitHub Pages : dépôt conseillé sous 1 Go, environ 100 Go de trafic par mois, fichiers de moins de 100 Mo.
2. **Avec Supabase** (base PostgreSQL hébergée, offre gratuite) : images des articles stockées en ligne et modifiables sans toucher au code, classement public des meilleurs scores des jeux. Limites de l'offre gratuite au moment de l'écriture : 500 Mo de base, 1 Go de stockage de fichiers, 2 projets ; un projet sans activité pendant une semaine est mis en pause (on le relance d'un clic). Vérifie les chiffres à jour sur leur page de tarifs.

Pour brancher Supabase : suis les 4 étapes en haut du fichier `config.js`. Le fichier `supabase/schema.sql` crée les tables `article_images` et `scores` avec leurs règles de sécurité (lecture publique ; les visiteurs peuvent seulement ajouter un score, jamais modifier ni supprimer).

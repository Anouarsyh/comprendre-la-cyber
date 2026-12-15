# Comprendre la cyber

Site statique (HTML, CSS, JavaScript), sans étape de compilation, publié avec GitHub Pages : https://anouarsyh.github.io/comprendre-la-cyber/

Design sombre par défaut, avec un bouton en haut à droite pour passer au thème clair. Le site est en français et en anglais : le bouton FR / EN en haut change la langue, et le choix est retenu.

- `index.html` : la structure commune (menu, pied de page)
- `style.css` : l'apparence
- `data.js` : tes informations (bloc SITE) et tous les contenus en français (articles, cycle, jeux)
- `data-en.js` : les mêmes contenus en anglais
- `app.js` : les pages, les outils et les jeux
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

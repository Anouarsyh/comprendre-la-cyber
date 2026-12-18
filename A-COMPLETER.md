# Ce que je dois compléter sur le site

Tout se remplit dans le bloc `SITE` en haut du fichier `data.js`. Tant qu’une ligne est vide, elle est simplement masquée sur le site.

1. `nom` : ton nom tel qu'il doit apparaître.
2. `titre` : ton titre professionnel (ex. : Consultant en cybersécurité et GRC).
3. `ville` : ta ville (ex. : Casablanca, Maroc).
4. `photo` : une photo (format JPG ou PNG), placée à côté de index.html, avec son nom de fichier ici.
5. `experience` : ton expérience en une ligne.
6. `certifications` : la liste de tes certifications.
7. `bio` : ta présentation en 2 ou 3 phrases.
8. `email` : une adresse de contact publique (idéalement une adresse dédiée au site), entre apostrophes, par exemple `email: 'contact@example.com',`. Dès qu’elle est remplie : la page Contact affiche un bouton « Afficher l’adresse email » (l’adresse n’est assemblée qu’au clic, avec un bouton « Copier »), le formulaire « Demande de devis » apparaît, et les boutons « Parler de ce besoin » de la page Services y mènent. Tant qu’elle est vide, ces boutons deviennent « Commencer par l’outil gratuit » et la page Contact oriente vers les outils gratuits. Limite à connaître : l’adresse reste lisible dans `data.js` ; le bouton freine seulement les robots qui lisent les pages.
9. `linkedin` et `github` : les liens complets vers tes profils, par exemple `linkedin: 'https://www.linkedin.com/in/ton-profil/',` et `github: 'https://github.com/ton-compte',`. Le lien LinkedIn n’est affiché que s’il commence par `https://www.linkedin.com/` ou `https://linkedin.com/`, le lien GitHub que s’il commence par `https://github.com/` ; sinon la ligne reste masquée.
10. `tarif` : ton tarif ou ta formule (ex. : Session d'une heure : 10 $).
11. `nomSite` : garde « Comprendre la cyber » ou choisis un autre nom.

À vérifier aussi : la liste des « Domaines » et des « Formats » dans la page À propos (fichier app.js, fonction `about`), pour qu'elle corresponde exactement à ce que tu proposes.

À relire aussi : la page « Services » (offres, formats, engagements, questions fréquentes) et les pages « Mentions légales » et « Confidentialité », toutes dans `pro.js`. Elles décrivent le fonctionnement réel du site au 15 décembre 2026 (hébergement GitHub Pages, aucun cookie, stockage local, classement Supabase) : vérifie-les et complète-les si besoin (par exemple si tu ajoutes un service tiers). L’éditeur affiché vient de `nom`, `ville` et `email`.

Version anglaise : dans le même bloc `SITE`, les lignes qui finissent par `_en` (`titre_en`, `ville_en`, `experience_en`, `bio_en`, `tarif_en`, `nomSite_en`). Si une ligne `_en` reste vide, le site affiche le texte français à la place.

## Base de données (facultatif)

Le site marche sans. Pour activer les images en ligne et le classement public des jeux :

1. Créer un compte gratuit sur supabase.com, puis un projet.
2. SQL Editor : coller le contenu de `supabase/schema.sql`, puis Run.
3. Project Settings > API : copier « Project URL » et la clé « anon public » dans `config.js`.
4. Pour une image d'article : Storage > créer un dossier public `images`, y déposer l'image, puis ajouter une ligne dans la table `article_images` (slug de l'article + adresse publique de l'image).

Ne jamais mettre la clé « service_role » dans `config.js` : elle donne tous les droits sur la base.

# ARCHITECTURE — « Comprendre la cyber »

État au 18 décembre 2026 (`main` `653a837`), mis à jour pour la refonte (branche `refonte-v2`, lots F1 à F7). Source principale : audit technique du Lot 0 ([AUDIT.md](AUDIT.md), points 1, 10, 11, 12, 13, 16). Décisions associées : [DECISIONS.md](DECISIONS.md).

## 1. Principes

- **Site statique** servi par GitHub Pages, sans serveur applicatif, sans compilation obligatoire pour fonctionner.
- **Application à une seule page** : `index.html` charge un petit socle, puis chaque route (`#articles`, `#jeu-phishing`, `#outil-vulns`…) est dessinée en JavaScript.
- **Pages statiques** générées pour le référencement et la lecture sans JavaScript (`fr/`, `en/`, `sitemap.xml`, `feed.xml`, `feed-en.xml`).
- **Tout vient du site lui-même** : scripts, styles, polices, images, three.js. Aucun CDN, aucun script tiers, aucun traceur.
- **Bilingue** : français par défaut, anglais chargé à la demande.
- **Aucune bibliothèque** sauf un sous-ensemble de three.js hébergé localement, importé seulement au clic « Vue 3D ».

## 2. Carte des modules

### Chargés à chaque visite (ordre de `index.html`)

| Fichier | Rôle | Ko gzip |
|---|---|---|
| `theme.js` | Thème (Clair par défaut, Sombre, Auto, Terminal) et barre latérale repliée (lot F2), appliqués avant l'affichage | 0,6 |
| `data.js` | Métadonnées **et corps** des 16 articles FR (TECH-08 : corps à sortir) ; lot F3 : les données des pages de pratique en sont sorties (`data-pratique.js`) | 29,9 |
| `lazy.js` | Chargeur à la demande | 2,5 |
| `ui-text.js` | Textes d'interface FR + EN | 14,2 |
| `app.js` | Routeur, accueil (lot F4 : promesse, portes, « Par où commencer ? »), coque, pages d'article, d'outil et de jeu ; lot F3 : registre des risques sorti (`outil-risques.js`), pages-carrefours et table `REL` remplacées par les catalogues v2 | 26,8 |
| `v2/tokens.css`, `v2/coque.css` (lot F2) | Jetons du nouveau système et coque de toutes les pages : barre du haut, barre latérale et rail, tiroir, barre du bas ; lot F4 : styles de l'accueil et de #debuter | 2,9 + 5,3 |
| `pwa.js` | Enregistrement du service worker | 1,7 |
| `typo.js` | Typographie (espaces insécables) | 0,9 |
| CSS : `style.css`, `pro.css`, `retours.css`, `pwa.css` | Styles de base et couche Atelier | 22,4 + 13,0 + 1,0 + 0,4 |

Total code de l'accueil : 163,6 Ko gzip (avec `index.html`).

Lot F7 (24 déc. 2026) : gabarit des jeux et deux nouveaux jeux ; accueil 91,7 Ko gzip contre 94,5 en b146974 (icônes des pages, fonction `related` et règles CSS mortes retirées d'`app.js`, `style.css` et `ui.css` ; cartes « contenus liés » de l'ancien gabarit dans `static.css`) ; chacun des 16 jeux existants plus léger à l'ouverture en français, nouveaux cas du 24 déc. compris (textes anglais sortis dans `*-en.js`) ; en anglais, les jeux pèsent de 0,1 à 1,6 Ko de plus (fichier anglais en plus du module), sauf Vérifier avant d'agir (−5,1). Mesure : `qa/f7-check.mjs`, section 10.

Lot F5 (24 déc. 2026) : page d'article 167,9 Ko gzip contre 173,7 en 07e77b5 (`labo.css` et `memo.js` plus chargés sur les articles, gabarit d'article sorti d'`app.js`) ; accueil 100,9 contre 102,3 ; #fiches et chaque fiche −0,2 (textes des fiches par langue, `memo-fr.js` / `memo-en.js`) ; #glossaire −0,3 (fonctions d'article dans `glossaire-art.js`) ; aucune page plus lourde. Mesure : `qa/f5-check.mjs`, section 10.

Lot F4 (24 déc. 2026) : accueil 102,2 Ko gzip contre 117,2 en cb80988 (animation `hero.js` remplacée par une illustration statique, `parcours.js` chargé à la demande, ancien CSS de l'accueil et du parcours supprimé) ; #aide 115,2 contre 130,2 (`memo.js` plus chargé) ; #debuter 117,2 contre 117,5 ; aucune autre page plus lourde. Mesure : `qa/f4-check.mjs`, section 9.

Lot F3 (24 déc. 2026) : accueil 117,6 Ko gzip contre 130,3 en 348bb8f ; chaque page mesurée est plus légère qu'au lot F2 (#outils et #jeux 127,5 contre 127,6 ; article 175,2 contre 184,2 ; outil Vulnérabilités 159,3 contre 163,1). Mesure : `qa/f3-check.mjs`, section 10.

Lot F2 (24 déc. 2026) : la recherche (`search.js`) n'est plus chargée d'emblée, l'animation de l'accueil (`hero.js`) arrive juste après l'affichage de l'accueil et plus du tout ailleurs ; accueil 130,3 Ko gzip (animation comprise) contre 130,7 sur `main`, et chaque page existante est plus légère qu'avant (de 0,4 à 8 Ko). Mesure et comparaison : `qa/f2-check.mjs`, section 13.

### Chargés à la demande (`type="text/x-lazy"`)

| Module | Routes ou déclencheur | Ko gzip |
|---|---|---|
| `data-en.js` | langue anglaise | 31,3 |
| `extras.js`, `quiz.js` + `quiz-fr.js` ou `quiz-en.js`, `article.js` + `v2/lire.css` + `v2/article.css`, `glossaire.js` + `glossaire-fr.js` ou `glossaire-en.js`, `glossaire-art.js` (lot F5) | `article-*` (glossaire.js aussi sur `glossaire` avec `v2/lire.css`, ses termes sur `glossaire` et à l'ouverture de la recherche ; lot F5 : `memo.js` + `memo-fr.js` ou `memo-en.js` + `v2/lire.css` + `v2/fiche.css` sur `fiches`, `fiche-*` seulement, plus sur les articles) | 56,5 ensemble sur un article en français, 55,2 en anglais (lot R5-b : questions du quiz et termes du glossaire séparés par langue, seule celle du visiteur est chargée, l'autre au changement de langue ; −13,0 Ko par article ; lot R4 : dont 4,5 de `labo.css`) |
| `cvss4.js` | bibliothèque (`data-lib="cvss4"`), chargée avec l'outil Vulnérabilités (`outil-vulns`) | 9,4 |
| `v2/jeu.js` + `v2/jeu.css` (lot F7) | gabarit unique des 18 jeux (`jeu-*`) : voir « Page de jeu (lot F7) » | 2,0 + 1,1 |
| `games.js` + `game-memoire.css` | morpion, casse-code, mémoire (textes FR et EN ; phase 2) | 7,6 |
| `game-serpent.js` + `game-serpent.css` | serpent de données (prototype phase 2, textes FR et EN) | 8,4 |
| `game-phish`, `-chaine`, `-config`, `-ia`, `-verif`, `-cablage`, `-cesar`, `-bits`, `-motsmeles`, `-pixels`, `-triage`, `-parefeu`, `-fraude`, `-mot` (lot F7) | un jeu chacun ; lot F7 : leurs textes anglais dans `game-…-en.js`, `data-lang="en"`, le module reprend le français s'ils manquent ; Phishing et Vérifier : textes et cas dans `-fr.js` et `-en.js`, une langue à la fois | 3,6 à 12,3 (FR) |
| `lab.js` (+ `lab-worker.js` en Worker) | `outil-labo` | 12,2 |
| `sectest.js`, `diagnostic.js`, `tool-email.js`, `tool-plan.js`, `tool-radiographie.js`, `outil-3d.js` | un outil chacun (lot F6 : textes de `diagnostic`, `tool-plan` et `outil-3d` dans `*-fr.js` et `*-en.js`, une langue à la fois) | 5,8 à 27,7 |
| `v2/outil.js` + `v2/outil.css` (lot F6, remplace `outil.js` + `outil.css` du lot R8) | gabarit unique des 12 outils (`outil-*`) : voir « Page d'outil (lot F6) » | 2,9 + 2,1 |
| `outil-vulns.js` + `v2/vulns.css` (lot F6, outil refait) ; `outil-mdp.js` + `outil-mdp.css` (lot R8) et ses textes `outil-mdp-fr.js` / `outil-mdp-en.js` (lot F6) | `outil-vulns`, `outil-mdp` | 15,4 + 1,6 ; 6,0 |
| `outil-hygiene.js`, `outil-recuperation.js` + `v2/outils-perso.css` (lot F6) | `outil-hygiene`, `outil-recuperation` | 7,9 ; 6,3 ; 1,2 |
| `anim-outils.js` | `data-need="anim-outils"` : demandé par `v2/outil.js` après l'affichage de `outil-email`, `outil-labo`, `outil-risques` (repère visible ou 1,5 s), lot F6 | 10,9 |
| `anim-pros.js` | `data-need="anim-pros"` : demandé de même pour `outil-radiographie` et `outil-entetes` (lot F6) | 9,1 |
| `pro.js` | `contact`, `mentions-legales`, `confidentialite` | 12,5 |
| `v2/nav.js` (lot F2) | barre latérale, tiroir, « Sujet » et rail : routes des rubriques (Débuter, Lire, Outils, Jeux, Aide), premier appui sur ☰, ouverture de la palette (`data-need="nav palette"`) ; thèmes des contenus : `v2/fiches.js` depuis le lot F3 | 5,1 |
| `search.js` + `v2/palette.css` (lot F2) | palette de recherche : bouton de la barre du haut, Ctrl+K, ⌘K, « / » (`data-need="palette"`) ; synonymes FR/EN, commandes, groupes Aide / Lire / Outils / Jeux | 8,7 + 1,7 |
| `aide.js` + `v2/aide.css` (lots F2, F4) | `aide` (5 situations urgentes, gestes repris des articles, recherche), et l'index de la recherche | 3,7 + 0,9 |
| `parcours.js` (lot F4 : à la demande) | `debuter`, encadré des articles du parcours (`article-*`), recherche ; `CY.PATH` | 6,4 |
| `v2/fiches.js` (lot F3) | fiche descriptive de chaque contenu : format, thème, niveau, durée, repères de proximité ; titres des fiches mémo ; liens croisés (`CY.REL`), onglets de Lire ; mêmes routes que `v2/nav.js` (chargé avant lui) et palette | 4,2 |
| `v2/fiches-fr.js`, `v2/fiches-en.js` (lot F3) | part de chaque langue des fiches (mots-clés, résultat obtenu d'un outil, texte de son aperçu) et textes des catalogues ; catalogues et palette, dans la langue affichée (`data-lang`) | 3,1 / 3,0 |
| `v3/jeux.js` + `v3/jeux.css` (phase 3, remplace `v2/catalogue.js`, supprimé ; `v2/catalogue.css` n'est plus chargée) | `jeux` (deux grandes entrées, index des 18 jeux), `jeux-divertissement`, `jeux-reflexion` (vignette SVG par jeu, filtres par famille dans l'adresse, transitions « rebond » et « mise au point ») ; anciennes adresses en alias dans `app.js` (`ALIAS`) | 7,6 + 2,1 |
| `v3/lateral.js` + `v3/lateral.css` (phase 3) | barre latérale (≥ 1 024 px, repliable, clé `cyber-menu`) et rail (768-1 023 px) : `data-need="lat"`, demandé par `app.js` après l'affichage de toute route sauf l'accueil ; place réservée par `v3/coque.css` (`data-lat`) | 2,5 + 1,7 |
| `images/resultat/outil-*.svg` (lot F3) | aperçu du résultat type de chaque outil (données fictives), sur ses cartes, `loading="lazy"` | 0,5 à 0,7 chacun |
| `outil-risques.js` (lot F3) | `outil-risques` (registre et matrice, code et textes sortis tels quels d'`app.js` et d'`ui-text.js`) | 6,8 |
| `data-pratique.js` (lot F3) | `jeu-attaque` (lot F7 : les emails de Phishing sont dans `game-phish-fr.js`), en français (`CYCLE`, `BACKLOG`, `PHISH`, `CHAIN`, sortis tels quels de `data.js` ; en anglais : `data-en.js`) | 5,0 |
| `images/accueil.svg` (lot F4) | illustration statique de l'accueil (ordinateur), `loading="lazy"` ; remplace l'animation `hero.js` (7,8 Ko, supprimée) | 0,4 |
| `scene3d.js` + `vendor/three-r187.min.js` | `import()` au clic « Vue 3D » (`jeu-attaque`, `outil-3d`) | 143,7 |

Fichiers non cités par `index.html` mais utilisés : `lab-worker.js` (Worker), `scene3d.js` (import dynamique), `static.css` (pages statiques), `sw.js` (enregistré par `pwa.js`). Aucun fichier mort.

### Lire (lot F5 : page d'article, fiches mémo, glossaire)

Le gabarit de lecture du lot R4 (`labo.css`, `encadres.css`) est remplacé par le modèle v2 ; les deux feuilles sont supprimées.
- **Page d'article** (`article.js`, `CY.ARTICLE.view`, appelée par `app.js`) : fil d'Ariane ; puces format · catégorie héritée (`cat`), thème F3, niveau, durée (mots ÷ 220) ; titre en Instrument Serif, chapô ; « Publié le » (`pub`) et « Mis à jour le » seulement quand l'article a un champ `maj` (aucun aujourd'hui) ; sommaire `<details>` avant le texte (colonne collante à droite à partir de 1200 px, replié en dessous) ; corps en Inter 17 px / 28 px sur 34 em, soit 70 à 74 caractères par ligne d'après les chasses d'Inter (`qa/f5-check.mjs`, section 2) ; encadrés `.c-co` : L'essentiel (`extras.js`), Attention (section dont l'intertitre commence par « Attention » / « Beware », texte inchangé), Définition (premier terme du glossaire repéré dans le corps, `glossaire-art.js`), À essayer (`outil`, **la seule action principale** de la page) ; sources (une source peut être `{t, url, vu}` : lien et « consultée le » seulement quand ils sont connus ; aujourd'hui toutes sont du texte, rien n'est inventé) ; quiz (`quiz.js`) ; encadré du parcours (`parcours.js`) ; fiche mémo de l'article (`CY.ficheOf`, `v2/fiches.js`) ; partage ; contenus liés F3 (`CY.REL`) en cartes ; Précédent / Suivant dans le thème. L'avis (lien GitHub) reste sous la page. Plus d'illustration en tête d'article (le fichier sert toujours d'aperçu). Aucune police mono dans l'en-tête ni le corps.
- **Fiches mémo** (`memo.js`, textes dans `memo-fr.js` / `memo-en.js`, une langue à la fois) : même en-tête v2 (Fiche mémo, thème, niveau, durée), une seule action principale (Imprimer), blocs en cartes ; un bloc `'pre'` est un préalable non numéroté (« Avant tout »). Impression A4 : `pro.css` (« Impression »), seules règles de fiche qui y restent.
- **Glossaire** (`glossaire.js` : termes, page ; `glossaire-art.js` : repérage dans les articles, bulle, encadré Définition) : en-tête v2, onglets de Lire, recherche, filtres par thème (thème d'un terme = celui du premier contenu lié qui a une fiche F3), index A-Z, une carte par terme.
- **Feuilles** : `v2/lire.css` (en-tête de lecture commun, page du glossaire), `v2/article.css` (gabarit d'article), `v2/fiche.css` (fiche à l'écran) ; jetons v2 seulement, tout sous `.v2` (`qa/f1-check.mjs`).
- **Cohérence « Compte piraté »** (CISO, `equipe-amelioration/refonte-2026-12-23/ciso-f5.md`) : l'article, la fiche et l'Aide donnent les mêmes 8 gestes, précédés du même préalable « Avant tout : un appareil sain » ; contrôlé par `qa/f5-check.mjs`, section 6.

### Page d'outil (lot F6)

Gabarit unique `CY.tpage(id, titre, contexte, [aide, saisie, analyse, résultat, interprétation, compléments], {todo, dyn})` de `v2/outil.js`, accent sarcelle (`data-space="pratique"`), appliqué aux 12 outils. Ordre fixe des blocs :
1. en-tête : fil d'Ariane, puces (Outil, thème, niveau, durée de la fiche F3), titre, **contexte en 1 ou 2 phrases** (`#t6-ctx`) ;
2. **Essayer** (`#t6-in`) : la saisie, puis « Mode d'emploi et explications » repliable ; l'action principale porte `data-t6-main` (sur mobile, un outil à coller ou un formulaire la met dans une barre collée `.c-t6-bar`, au-dessus de la barre du bas) ;
3. **Résultat** (`#t6-res`) : le **verdict en premier** (`#t6-v`, région annoncée), un mot + une icône par sorte (`ok`, `warn`, `bad`, `info`, `vide` en pointillés), la couleur n'étant qu'un renfort ; puis le résultat détaillé et l'analyse ;
4. **Interprétation** (`#t6-int`) ; 5. **Que faire maintenant** (`#t6-do`, 1 à 3 actions, `data-dyn` quand elles dépendent du résultat) ; 6. **Contenus liés** (`#t6-rel` : cartes `CY.REL` du thème, puis Précédent / Contenu suivant de `CY.pager`) ; 7. « Tout se passe dans votre navigateur » (`#t6-loc`).
API : `CY.tverdict(sorte, mot, phrase)`, `CY.ttodo([[texte, '#route', libellé]])`, `CY.tstate('vide' | 'erreur' | …)`, `CY.tpField(champ, idMessage, enErreur)` (aria-invalid, aria-describedby), `CY.tpAlert`, `CY.tpEmpty`. Les calculs des outils restent dans leurs modules (aucun changement au lot F6, sauf l'outil Vulnérabilités refait). Pages statiques : en-tête, mode d'emploi, interprétation et actions fixes, sans saisie ni verdict (`tools/static/build.mjs`). Animations : demandées après l'affichage (`data-need`). Contrôle : `qa/f6-check.mjs`.
- **Vulnérabilités** (`outil-vulns.js`, `CY.VULNS`) : vecteur CVSS 4.0 collé ou construit (`cvss4.js`), ou note publiée seule ; exploitation, KEV et EPSS saisis à la main (aucune requête), exposition, criticité, deux questions « inspirées de » l'arbre SSVC de la CISA ; priorité et délai par la **règle unique** `CYPrio.prio` (`calc-prio.js`, inchangée), justification ligne par ligne, comparaison CVSS / EPSS / KEV, vecteur et résumé copiables, file d'exemple fictive ; rien n'est enregistré. Revue : `equipe-amelioration/refonte-2026-12-23/ciso-f6.md`.
- **Score d'hygiène** (`outil-hygiene.js`, `CY.HYGIENE`) : 10 questions (5 domaines × 2), réponses à 2, 1 ou 0 point, radar SVG et liste, 3 priorités vers des contenus du site, aucune comparaison à une population ; image PNG dessinée dans le navigateur et téléchargée par le visiteur ; clé `cyber-hygiene` `{v:1, a}` seulement si la case est cochée.
- **Plan de récupération** (`outil-recuperation.js`, `CY.RECUP`) : comptes (nom de 40 caractères au plus, refusé s'il ressemble à une adresse, un numéro ou un lien), listes fermées, trois cases générales, version imprimable ; aucun secret ; clé `cyber-recup` `{v:1, acc, trust, legacy, hour}` seulement si la case est cochée, bouton d'effacement.

### Page de jeu (lot F7)

Gabarit unique `CY.gpage(id, titre, règle, zone)` de `v2/jeu.js`, accent sarcelle (`data-space="pratique"`), appliqué aux 18 jeux, sans changer leurs règles ni leurs données :
1. en-tête : fil d'Ariane, puces (format, thème, niveau, durée de la fiche F3, puis **Solo**, **Solo ou duo** ou **Solo ou défi** d'après `CY.PLAY`, dans `v2/fiches.js`), titre, **règle en 1 ou 2 phrases** (`#g7-rule`, le texte d'introduction de chaque jeu, raccourci), puis **« Jouer »**, seule action principale (`[data-g7-play]` : focus et défilement vers la zone) ;
2. zone de jeu (`#g7-zone`) : le jeu tel qu'avant (le conteneur `.wrap` y perd ses marges) ;
3. **Fin de partie** (`#g7-end`, caché au début) : `CY.gend({s, n, msg, again, errs, replay})`, appelé par chaque jeu à la fin d'une partie ; score, une phrase, « Rejouer » (fonction du jeu ou sélecteur de son propre bouton) et **« Rejouer mes erreurs »** quand le jeu le permet (Phishing, Vérifier avant d'agir : seulement les messages ou scénarios manqués, sans toucher au record) ; reste affiché jusqu'à la partie suivante ;
4. **Contenus liés** : liste `CY.REL` du thème (texte, sans carte), « Tous les jeux », Précédent / Contenu suivant (`CY.pager`) ; 5. « Tout se passe dans votre navigateur ».
- **Phishing ou pas ?** : un lien fictif (`.fake`, jamais un `<a>`) touché, survolé ou activé au clavier montre sa destination (`#p-dest`, domaine en gras) ; entraînement par thème (emails, SMS et messageries, QR codes, validations et accès, pages web ; messages des deux niveaux) ; **défi par lien** `#jeu-phishing/defi-1-<partie>-<score>-<total>` : rien avant le `#`, ni nom ni pseudo, lu par liste blanche (total = taille de la partie de cette version), « score non vérifié », copie à la demande du joueur ; jamais sur une partie « erreurs ».
- **Désamorcez la fraude** (`game-fraude.js`) : seul (répliques affichées), ou à deux sur deux écrans **sans aucune connexion** : l'appelant reçoit un code de 4 signes (23 signes sans ambiguïté, 3 de partie + 1 de contrôle, qui refuse un signe changé ou deux signes inversés), le dit à voix haute, la cible le saisit ; le code fixe le même scénario et la même variante sur les deux appareils (`CY.FRAUDE.read`). Pas de chronomètre. 3 scénarios fictifs × 3 répliques, réponses notées 2 / 1 / 0 avec explication ; procédure en 4 gestes.
- **Mot mystère du jour** (`game-mot.js`) : mot de 5 à 7 lettres d'une liste fixe tirée des noms et synonymes du glossaire (10 en français, 12 en anglais) ; mot = f(date LOCALE de l'appareil) seulement (`CY.MOT.wordOf`) ; lettres bien placées (cadre plein), mal placées (pointillé), absentes (barrées) : jamais la couleur seule ; définition du glossaire chargée en fin de partie (`data-need="mot"` sur `glossaire-fr.js` / `-en.js`) ; résultat à copier en carrés, sans le mot ; rien d'enregistré, pas de série.
- 3D : la chaîne d'attaque garde la vue simple par défaut, three.js seulement au clic « Vue 3D » ; aucune nouvelle 3D.
- Pages statiques : en-tête du gabarit avec la règle, lien « Lancer le jeu », contenus liés, `v2/jeu.css` ; ni « Jouer » ni zone de jeu (`tools/static/build.mjs`).
- Contrôle : `qa/f7-check.mjs`. Revue CISO : `equipe-amelioration/refonte-2026-12-23/ciso-f7.md`.

## 3. Conventions

### API `CY` (exposée par `app.js`)
- `CY.route(id, view, init)` : enregistre une route. `view()` renvoie le HTML, `init()` branche les événements après rendu.
- `CY.hooks.push(fn)` : fonction appelée après chaque rendu, avec la route ; les crochets sont triés selon l'ordre des scripts.
- `CY.store.get(clé, défaut)` / `CY.store.set(clé, valeur)` : localStorage en JSON, erreurs absorbées.
- `CY.t(clé)` : texte d'interface dans la langue courante ; `CY.LANG` vaut `fr` ou `en`.
- `CY.esc(texte)` : échappement HTML, **obligatoire** pour toute donnée insérée dans le HTML (y compris une valeur lue dans le stockage).
- `CY.item(id)` : élément du catalogue (article, outil, jeu).
- `CY.addPages(fn)` : un module ajoute ses entrées à la recherche.
- `CY.typo` : typographie partagée (à utiliser au lieu d'une copie locale).
- Modèles à suivre pour un nouveau module : `glossaire.js`, `parcours.js`.

### Fiches descriptives (lot F3)
- Une ligne par contenu dans `v2/fiches.js` : `id format thème niveau durée repères [ap]`. Formats : `a` article, `f` fiche mémo, `o` outil, `p` jeu pédagogique, `d` jeu de détente. Thèmes : `comptes`, `arnaques`, `failles`, `reseaux`, `risques`, `ia`. Niveaux : 1 Débutant, 2 Intermédiaire, 3 Avancé.
- Durée : `0` pour les articles et les fiches mémo (calculée sur le texte affiché, mots ÷ 220, `CY.readMin`, la même formule qu'`article.js`) ; sinon une estimation prudente en minutes, affichée « environ ». Quand les corps d'articles sortiront de `data.js` (lot F5), garder ce calcul (par exemple au build).
- Mots-clés et résultat obtenu : `v2/fiches-fr.js` et `v2/fiches-en.js` (`fKw`, `fRes`), qui servent aussi la palette de recherche (plus de table `TKW` dans `search.js`).
- Liens croisés : `CY.REL(id)`, même thème seulement ; un format après l'autre selon le format de départ, le plus proche d'abord (repères communs) ; moins de 3 cases plutôt qu'un lien hors thème. `ap` : jeu de détente rangé dans un thème d'appoint, jamais proposé.
- Un nouveau contenu : sa ligne dans `v2/fiches.js`, ses mots-clés (et son résultat pour un outil, plus `cAlt` et `images/resultat/<outil>.svg`) dans les deux fichiers de langue ; `qa/f3-check.mjs` refuse un contenu sans fiche.

### Jetons v2 (`v2/tokens.css`, lot F1)
- Seule source des valeurs du nouveau système : couleurs, polices, tailles, espaces, rayons, élévations, durées. Les fichiers v2 n'emploient que `var(--…)` ; `qa/f1-check.mjs` refuse toute autre valeur.
- Portée : la classe `.v2`, posée sur un conteneur (jamais sur `<html>` tant que l'ancien CSS existe : les anciens jetons de `tokens.css` portent parfois les mêmes noms). Chargé à chaque visite depuis le lot F2.
- Thèmes : clair par défaut ; sombre quand `<html data-theme="dark">` (ou `terminal`, qui reprend le sombre v2) ; Auto est résolu par `theme.js` et `app.js`. Un conteneur peut forcer son thème : `<div class="v2" data-theme="dark">`.
- Espaces : `data-space="pratique"` (Outils, Jeux) passe l'accent en sarcelle ; `data-space="principal"` (défaut) en violet. Contrastes : `qa/f1-check.mjs`, section 1.

### Navigation v2 (`v2/nav.js`, lots F2, F3, F3b)
- Barre latérale (ordinateur), tiroir (mobile), sélecteur « Sujet » et rail. Chargé à la demande : pages des rubriques (Débuter, Lire, Outils, Jeux, Aide), premier appui sur ☰, palette de recherche. L'accueil et les pages du site n'ont pas de barre latérale. Expose `CY.NAV` (`draw`, `drawer`, `sj`, `setSj`). Thèmes et leurs noms : `v2/fiches.js`.
- Lot F3b : la barre latérale d'Outils range les outils par thème (un groupe repliable par thème qui a des outils, même ordre que les filtres de `#outils`), au lieu des anciennes familles Vérifier / Évaluer / Préparer / Expérimenter.

### Catalogues (`v2/catalogue.js`, lots F3, F3b)
- `#articles`, `#fiches`, `#outils`, `#jeux` (et `#jeux-pedagogiques`, `#jeux-detente`) générés depuis les fiches : carte unique (format, titre seul lien, une phrase, thème · niveau · durée ; aperçu et résultat pour un outil, « Solo » pour un jeu), filtres par thème avec compteurs, recherche locale, états vides avec une sortie.
- Lot F3b : un thème sans contenu dans un catalogue n'y a pas de bouton (plus de « IA 0 ») ; choisi dans le « Sujet », il mène à un état vide qui renvoie aux autres catalogues où ce thème a des contenus.
- Thème partagé (décision du lot F3b) : le thème choisi reste choisi d'une rubrique à l'autre (même réglage que le « Sujet », clé `cyber-nav`), mais il est toujours annoncé en tête du catalogue, « Thème : … Il reste choisi dans Lire, Outils et Jeux. », avec « Tout afficher » pour l'effacer. Raison : un débutant qui choisit « Comptes et mots de passe » dans Outils s'attend à le retrouver dans Jeux ; l'annonce explique pourquoi la liste est réduite et donne la sortie, même quand ce thème n'a pas de bouton dans ce catalogue.
- `#jeux` : le compteur sépare simulations et jeux de détente (« 0 simulation · 3 jeux de détente ») ; sans simulation sur le thème choisi, un message le dit et « Pause détente » s'ouvre.
- Mobile (< 768 px) : les filtres forment une rangée qui défile horizontalement, d'un bord à l'autre de l'écran, chaque bouton à sa largeur naturelle (`flex: 0 0 auto`, `min-width: max-content`, car `style.css` pose `min-width: 0` sur tout) ; un fondu à droite et le bouton coupé au bord montrent qu'il y en a d'autres.
- Les listes du catalogue (`ul`) sont remises à zéro dans `v2/catalogue.css` : `v2/composants.css` n'est pas chargé sur ces pages, et le retrait par défaut des listes (40 px) décalait la grille par rapport au titre.

### Pages d'entrée (lot F4 : accueil, `#aide`, `#debuter`)
- Une seule action principale par page : `.c-cta` (dégradé de l'espace), les autres en `.c-cta2` ou en lien. Accueil : « Commencer le parcours », ou « Reprendre le parcours · étape n sur 8 » quand `cyber-parcours` a des étapes faites (lecture validée, identifiants `PC_IDS` d'`app.js` = étapes de `parcours.js`, contrôlé). « Ça m'arrive maintenant » est un lien vers `#aide`.
- Accueil (`app.js`, styles `v2/coque.css`) : promesse en une phrase, trois portes Lire / Outils / Jeux (2 ou 3 contenus de niveau Débutant d'après leur fiche F3, compteurs calculés), puis « Par où commencer ? » : 3 questions en boutons radio, proposition calculée dans la page (`qProp`), sans formulaire, sans requête ni écriture dans le stockage. Rien n'apparaît au défilement (ni `.rv` ni animation) ; illustration statique `images/accueil.svg` sur ordinateur, avec le halo (2e et dernier dégradé de la page). L'accueil ne charge aucun module à la demande : il s'affiche sans attente.
- `#aide` (`aide.js` + `v2/aide.css`) : 5 situations urgentes dans l'ordre (compte piraté, lien cliqué, code ou carte donnés, faux conseiller, rançon), en `<details>` natifs (lisibles sans JavaScript, ouverts par `#aide/aide-…`). Les gestes sont extraits à l'affichage d'une section d'article (liste de la section, ou paires « question ? réponse. » d'un paragraphe), en français et en anglais : aucun texte nouveau. Puis la recherche (ouvre la palette avec les mots tapés, `CY.PAL.open(q)`), puis les fiches mémo (titres de `v2/fiches.js`).
- `#debuter` (`parcours.js`, chargé à la demande) : étapes numérotées ; durée d'une étape = la sienne ou, si elle est plus longue, la somme des durées de ses ressources (fiches F3) ; format et durée de chaque ressource tirés de sa fiche ; « Recommencer » seulement quand une étape est faite.
- Pages statiques : le sommaire `fr/` et `en/` reprend la promesse, l'action principale et les portes (titre en paragraphe) ; `aide/` garde les repliables et les gestes (sans le formulaire) ; `index.html` sans JavaScript renvoie vers ces pages.

### Chargement à la demande (`lazy.js`)
Une balise inerte dans `index.html` déclare le module :
`<script src="module.js?v=…" type="text/x-lazy" data-routes="…" data-css="…" data-ready="…" data-need="…" data-lib="…" data-lang="…">`
- `data-routes` : routes exactes, ou préfixe terminé par `*` (`article-*`). Une route déclarée reçoit une vue d'attente jusqu'au chargement.
- `data-css` : feuilles de style chargées avec le module.
- `data-ready` : ce que le module crée en s'exécutant (`CY.QUIZ`…) ; s'il existe déjà, rien n'est rechargé.
- `data-need` : besoin hors route (`search` = chargé à l'ouverture de la recherche).
- `data-lib` : bibliothèque appelée par un autre module (`cvss4`).
- `data-after` (lot F2) : module d'agrément d'une route (animation de l'accueil), chargé après son affichage sans le retarder ; ses crochets tournent alors pour la page affichée (`CYLazy.after`, appelé par `app.js`).
- `data-lang` : données d'une seule langue, chargées seulement quand le site est dans cette langue (`data-en.js` : `en()` avant l'affichage en anglais ; avec `data-routes` ou `data-need` : `quiz-fr.js`, `quiz-en.js`, `glossaire-fr.js`, `glossaire-en.js`, chargés avec leur route dans la langue affichée, et pour la page ouverte au changement de langue). Le module garde le code ; ses textes vont dans `module-fr.js` et `module-en.js` (`CY.QZ.fr`, `CY.GL.en`…), placés après lui dans `index.html` avec leur `data-ready`.

### Version et cache (`?v=`)
- Toutes les balises portent le même `?v=AAAAMMJJHHMM`, à changer à **chaque** publication dans `index.html` et `404.html` (le cache de GitHub Pages dure environ 10 minutes).
- `lazy.js` réutilise le `?v` de la balise pour le module et ses feuilles.
- Limite connue (TECH-21) : GitHub Pages ignore la requête ; une page ouverte avant une publication peut mélanger deux versions. Évolution prévue : noms de fichiers avec empreinte générés par le build (Lot 5).

### Build statique
- `node tools/static/build.mjs` régénère 51 contenus × 2 langues, les sommaires, `sitemap.xml` et les deux flux Atom. À relancer après chaque changement de contenu. Sortie reproductible : relancer sans changement ne modifie aucun fichier.
- Il exige `jsdom`, déclaré en dépendance de développement dans `package.json` (version exacte, `package-lock.json`) : `npm ci` puis `node tools/static/build.mjs`. `node_modules/` n'est pas versionné (`.gitignore`) ; le site publié n'en dépend pas.
- Il retire des pages statiques les scripts, formulaires et boutons. Un nouveau module doit vérifier qu'il ne laisse pas de morceaux cassés (ajouter ses classes à la liste de retrait si besoin).

### Stockage local
- Toutes les clés commencent par `cyber-` (30 aujourd'hui ; lot F6 : `cyber-hygiene` et `cyber-recup`, écrites seulement si le visiteur coche « Garder », `cyber-vulns-injectees` n'est plus écrite ; lot F2 : `cyber-nav` = `{v:1, rail, sj}`, barre latérale repliée et sujet choisi, relue par `navGet` dans `v2/nav.js` et par `theme.js`), toutes décrites dans la page Confidentialité (`pro.js`). Une clé inconnue au préfixe `cyber-` y apparaît comme « Autre réglage ».
- Pas de cookie, pas de sessionStorage, pas d'IndexedDB.
- Règle pour toute nouvelle clé : un numéro de version et une **fonction de lecture qui valide** (modèle : `riskMigrate`). Une valeur inattendue ne doit jamais casser une page (TECH-17) ni être injectée en HTML (TECH-14).
- Une nouvelle clé est ajoutée à la liste de la page Confidentialité dans le même lot.
- Données personnelles possibles, facultatives et locales : nom d'organisation (`cyber-diag`, `cyber-plan`) et numéros de téléphone (`cyber-plan`).

## 4. Sécurité front-end et CSP

CSP de `index.html` (balise meta) :
`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`

- `404.html` et pages statiques : `connect-src 'none'`.
- `'unsafe-inline'` pour les styles reste nécessaire (72 attributs `style=` générés) ; objectif à terme : `el.style.setProperty` (TECH-16).
- `frame-ancestors` est impossible en balise meta.
- Toute nouvelle source doit être ajoutée à la CSP de `index.html` ; la règle du projet est de n'en ajouter aucune hors du site.
- Depuis le lot R2 (19 déc. 2026) : aucun domaine tiers, ni en `img-src` ni en `connect-src` (classement public retiré). Le contrôle `qa/r1-check.mjs` compare les trois politiques (index, 404, pages statiques) à leur valeur attendue.
- Règles de code : `esc()` partout, aucun `eval`, `new Function` ni `document.write`, aucun `target="_blank"`, liens externes en `rel="noopener"`.
- Vérifié au Lot 0 : aucun secret dans le code ni dans l'historique ; fuzz sans injection (102 routes, 216 saisies, 940 clics).

### three.js
- `vendor/three-r187.min.js` : sous-ensemble construit par `tools/3d/build-three.mjs` (three 0.187.0 et esbuild 0.28.2 épinglés, 25 classes listées dans `three-subset.js`), licence MIT jointe.
- Empreinte SHA-256 du fichier publié : `453d648a45341b688a495209e1e084e7e44c4c858460bb8163931f8fe87f3f00`. À recalculer et comparer en intégration continue (TECH-24).
- Importé seulement au clic « Vue 3D » ; une vue simple (plan SVG) reste toujours disponible.

## 5. PWA et service worker

- `manifest.webmanifest` : icônes 192 / 512 et masquables, `id`, `scope`, `start_url` relatifs.
- `sw.js` : caches `cyber-pages-<version>` (pages, « réseau d'abord », 60 au plus) et `cyber-files-<version>` (fichiers, « cache d'abord », 160 au plus, 5 Mo par fichier). Page hors ligne bilingue sans script. Paramètres inconnus (utm…) jamais gardés. Aucune autre origine mise en cache. Anciens caches supprimés à chaque nouvelle version.
- Défaut à corriger au Lot 1 (TECH-04) : le précache prend toutes les balises de `index.html`, y compris les modules à la demande (≈ 652 Ko gzip à chaque publication). Cible : précache ≤ poids de l'accueil ; les modules entrent en cache à leur première ouverture ; respect de `saveData`.
- Lot F6 : le précache (80 fichiers au plus) prend d'abord les fichiers chargés à chaque visite, puis les modules à la demande ; sans cela, l'ajout de balises inertes repoussait `pwa.js` hors de la limite.
- Les fichiers `.json` ne sont pas couverts par le filtre de fichiers du service worker : c'est une raison de livrer les scénarios des jeux en fichiers `.js`.

## 6. Ancienne base Supabase (classement public retiré le 19 déc. 2026)

- **État du site** : plus aucune connexion à Supabase ni à aucun autre service. Le classement public des jeux (serpent, casse-code, mémoire) est retiré (décision D-06) ; `config.js` et `db.js` sont supprimés ; chaque jeu garde seulement son record local (`cyber-serpent`, `cyber-cassecode`, `cyber-memoire`). La CSP n'autorise plus aucun domaine tiers.
- **Base** : non modifiée par l'équipe. Les scores publiés avant le retrait y restent ; la page Confidentialité le dit et indique que leur retrait se demande par la page Contact.
- **Scripts conservés pour le propriétaire du site** : `supabase/schema.sql` (tables, règle d'insertion ouverte, aucune purge), `supabase/protection.sql` (préparé, non appliqué), `supabase/nettoyage.sql` (requêtes de suppression, par exemple les scores d'un pseudo).
- **Constats de l'audit réglés par le retrait** : TECH-01 (promesse de purge), TECH-02 (connexion à un tiers), TECH-03 (classements falsifiables).

## 7. Budget de performance (octets transférés, gzip)

Règle : **un lot qui dépasse son budget est refusé.** La mesure compte le code, les polices et les images.

### Poids réel de l'accueil aujourd'hui
| Part | Ko gzip |
|---|---|
| Code (HTML + JS + CSS) | 163,6 |
| Polices : Inter variable 48,4 + Instrument Serif italique 22,1 (préchargées) + JetBrains Mono variable 40,4 (non préchargée) | 110,9 |
| Images | 12,3 |
| **Total** | **≈ 287** |

### Budget retenu (décision 5)
| Type de page | Budget |
|---|---|
| Accueil, tout compris | **≤ 290 Ko aujourd'hui**, objectif **≤ 250 Ko** après nettoyage (TECH-08, 09, 10, 12, 13) |
| Accueil, code seul (cible technique) | ≤ 165 Ko tant que TECH-08 et TECH-09 ne sont pas faits, puis ≤ 130 Ko |
| Article | démarrage + ≤ 45 Ko |
| Jeu simple | démarrage + ≤ 25 Ko |
| **Jeu avancé** | démarrage + moteur ≤ 12 + kit ≤ 6 + scénario ≤ 15 (une seule langue) = **≤ +35 Ko** |
| Outil | démarrage + ≤ 40 Ko |
| Vue 3D | ≤ 150 Ko, **seulement au clic**, jamais au chargement |
| Service worker, première visite | ≤ poids de l'accueil |
| Anglais | 0 Ko de plus que le français (données par langue), cible |
| Image de carte (SVG) | ≤ 15 Ko, `loading="lazy"` |

## 8. Architecture retenue pour les jeux et outils avancés

**Approche A du rapport technique** (décision 3) : un moteur de scénario commun, des scénarios déclaratifs par langue et une boîte à composants partagée, tous chargés à la demande.

- **`scen-engine.js` (≤ 12 Ko)** : machine à états. Un scénario = des nœuds (situation, pièces à examiner : journaux, alertes, email, ticket), des choix, des effets sur des jauges qualitatives, des points par **axe de raisonnement** (priorisation, communication, préservation des preuves, conformité), une explication et des références par choix, des indices progressifs, des fins conditionnelles. Aléa à graine : rejouable et testable. **Aucun chronomètre dans la note.**
- **`kit.js` + `kit.css` (≤ 6 Ko)** : carte de décision, pièce à examiner, HUD, indice, bilan par axe, « recommencer », niveaux, tutoriel facultatif, records validés, mouvement réduit, clavier ; mêmes classes partout.
- **Scénarios en fichiers JS par langue** (`scen-incident-fr.js`, `scen-incident-en.js`) qui appellent `CY.SCEN.add({...})` : chargés par `lazy.js` et mis en cache par le service worker sans changement. Les données réelles (références, dates) portent une date de vérification.
- **Outils** : `tool-kit.js` (assistant en étapes, stockage versionné, export JSON/CSV protégé contre l'injection de formules, impression, copie, effacement confirmé, annonce `aria-live`) et **cœurs de calcul purs** `calc-*.js` testables sous Node, sur le modèle de `cvss4.js` : `calc-prio.js` partagé par l'outil Vulnérabilités, le jeu « Trier les failles » et l'Advanced Triage ; `calc-eol.js` sur un jeu de données statique daté, sans API externe.
- **Tests** : `tests/scenarios.test.mjs` (nœuds atteignables, aucune impasse, chaque choix a une explication et des points, références en https avec date, structure FR = EN, note maximale calculable, aucune note liée au temps). Ces fichiers servent aussi de support de validation au CISO.
- **Ordre** : le moteur est construit **avec Incident Room**, premier jeu avancé. Les jeux existants (`game-ia.js`, `game-verif.js`) n'y migrent **qu'ensuite, sous tests de non-régression**.
- **Comparaison** : l'approche B (jeux autonomes + aides partagées) est plus rapide pour le premier jeu, mais reproduit la duplication constatée (TECH-11), mélange contenu et code (validation CISO et traduction plus lentes) et charge les deux langues. Elle n'est pas retenue.
- **Contraintes** : DOM natif, `<dialog>`, CSS, SVG ; aucune bibliothèque externe ; la 3D reste facultative et au clic.

## 9. Tests

- **Versionnés** (lot R2, 19 déc. 2026, décision D-07) : `qa/` (banc jsdom `run.mjs` et 12 contrôles : offres et prix, adresse de contact, pages, quiz, articles, PWA, design system et contrastes, Lot 0-bis et retrait du classement, jeux lots 1 à 3, aucune requête réseau sur toutes les pages, quiz et glossaire chargés dans la seule langue affichée `r5b-check`), lancés par `bash qa/all.sh [dossier]` (par défaut la racine du dépôt), et les tests unitaires de `tests/`. Aucun chemin de machine, aucune adresse écrite en dur : l'adresse publique est lue dans `index.html` (og:url), l'adresse de contact dans `data.js`. Les tirages au hasard des jeux sont rendus déterministes (graine fixe).
- **Intégration continue** : `.github/workflows/tests.yml`, à chaque push sur `main` et à chaque pull request : `npm ci`, `bash qa/all.sh`, build statique, puis vérification que le build ne change aucun fichier. Droits en lecture seule, actions officielles épinglées par empreinte de commit, aucun secret, aucun service tiers. N'affecte pas GitHub Pages.
- Prévu : tests de calcul par outil (Lot 5).
- Lot F7 : `qa/f7-check.mjs` (chargement à la demande et textes anglais séparés ; gabarit sur les 18 jeux FR et EN, « Jouer » au premier écran mobile estimé ; nouveaux cas du 24 déc. identiques à `origin/main` 33f4a7e ; Phishing : liens révélés, « Rejouer mes erreurs », thèmes, défi par lien et liens piégés refusés ; Vérifier : erreurs rejouées hors record ; Fraude : codes, même scénario sur deux « appareils », aucune connexion, script sans numéro ni technique ; Mot mystère : mot du jour par date locale, mots du glossaire, notation, partage sans le mot ; catalogue et fiches ; pages statiques ; accessibilité ; Vulnérabilités : étapes du calcul ; poids comparé à b146974 ; routes, réseau, stockage, version, CSP). Intégration des 10 cas de `main` (33f4a7e) : `qa/cas-check.mjs` ajouté. Contrôles contredits adaptés (commentaires « lot F7 ») : `cas-check` (données découpées par langue, catalogue à une phrase, copie du lien de défi), `jeux1` (scénarios de Vérifier lus dans les deux fichiers, format en puce), `lot0` (data-pratique.js chargé avec la chaîne d'attaque), `lot0bis` (textes anglais de Trier les failles), `r4` (emails français de Phishing sortis de data-pratique.js), `r5b` (glossaire demandé par le Mot mystère), `f3` (data-pratique.js), `f6` (cœur de Trier les failles comparé au lieu du fichier), `f3`, `f3b`, `f4`, `f5`, `f6` (version 202612241900), `tests/i18n.test.mjs` (data-en.js chargé après app.js, comme dans le navigateur).
- Lot F6 : `qa/f6-check.mjs` (gabarit des 12 outils FR et EN : ordre des blocs, verdict en premier, mot + icône, 1 à 3 actions, contenus liés, étiquettes ; premier écran mobile estimé à 500 × 900 et 360 × 740 ; Vulnérabilités : exemples fictifs, formule recalculée, 648 combinaisons contre `CYPrio`, vecteurs du FIRST, erreurs annoncées, cohérence avec « Trier les failles » ; calculs des autres outils identiques au lot F5 ; Score d'hygiène et Plan de récupération : questions, radar, priorités, stockage seulement sur choix, effacement, aucun champ de secret ; catalogue, pages statiques, contrastes des verdicts, poids FR, 36 routes). Anciens contrôles adaptés au lot F6 (notés dans chaque fichier) : `r4` (data-en.js complété à la fin), `r7` (deux clés déclarées), `r8` (gabarit R8 supprimé : contrôles repris par f6), `f3` (12 outils, data-pratique.js), `jeux2` et `jeux3` (animations après l'affichage, anneau retiré), `lot0bis` et `lot0` (nouvel outil Vulnérabilités, zones du gabarit), `run.mjs` (libellés anglais arrivés avec data-en.js), `tests/i18n.test.mjs` (libellés du gabarit).
- Lot F5 : `qa/f5-check.mjs` (16 articles FR et EN : en-tête et métadonnées, dates, sommaire, encadrés, une seule action principale, sources sans date inventée, quiz, liens, texte identique aux données ; largeur de lecture estimée avec les chasses d'Inter ; aucune police mono dans l'en-tête (cascade) ; fiches et glossaire v2 ; cohérence des 8 gestes de « Compte piraté » ; icônes et durées des portes de l'accueil ; pages statiques ; contrastes, cibles, mouvement ; poids comparé à 07e77b5 ; 33 routes ; version, CSP). Contrôles contredits adaptés (commentaires « lot F5 ») : r4 (gabarit R4 remplacé : restent textes inchangés, labo.css supprimée, ancres statiques, poids), articles (sélecteurs v2, plus d'illustration en tête), quiz (v2/article.css), r5b (contenu comparé au lieu du balisage ; index de recherche : glossaire et articles), r7 (glossaire et fiches v2 ; « !important » gardé par le moteur CSS), lot0 (repère « ! » des fiches), f2 (« Mis à jour le » dans l'en-tête, « Suivant »), f3 (cartes liées v2), f3, f3b et f4 (version 202612241300).
- Lot F4 : `qa/f4-check.mjs` (accueil : un seul bouton principal, dans l'en-tête, estimation du premier écran à 500 × 900 et 360 × 740, trois portes de niveau Débutant, questionnaire sur toutes ses combinaisons sans requête ni écriture, « Reprendre » ; `#aide` : 5 situations dans l'ordre, gestes repris mot pour mot des articles, sections visées présentes, recherche ; `#debuter` : étapes, durées cohérentes avec les fiches, une seule action principale, progression ; pages statiques ; cibles, contrastes sur les jetons et sur le fond de la coque, mouvement ; poids comparé à cb80988 ; 31 routes ; version, CSP). Contrôles contredits adaptés (commentaires « lot F4 ») : r5 (accueil R5 remplacé : ses sections propres renvoient à f4), r1 (portes, bandeau et barre du parcours retirés du gabarit de contraste), r3 (Instrument Serif admise dans la section F4 de `v2/coque.css`), r6 et lot0 (portes `.c-door`), r7 (#debuter v2 : textes des étapes comparés, en-tête v2), pc et quiz (action principale de l'accueil ; `parcours.js` à la demande), f2 (5 situations, plus de `hero.js` ni de `memo.js` sur #aide), f3 et f3b (version 202612241100). Ancien CSS supprimé avec l'accueil R5 : héros, animation, portes, à la une, sommaire, bandeau et page du parcours, `.band`, `.cover`, `.hc` ; `countUp` (compteurs `.stats`, plus employés) retiré d'`app.js`.
- Lot F3b : `qa/f3b-check.mjs` (filtres à largeur naturelle et rangée défilante sur mobile, aucun bouton de thème à 0 et état vide vers les autres catalogues, simulations et détente séparées dans `#jeux`, listes remises à zéro (alignement), barre latérale d'Outils par thème, annonce du thème gardé avec « Tout afficher », contraste de l'annonce, poids comparé à a42ef6b). Contrôles contredits adaptés (commentaires « lot F3b ») : f2 (5 groupes de thème dans Outils), f3 (boutons des seuls thèmes présents, état vide par le « Sujet », version). En-têtes de `v2/tokens.css`, `v2/nav.js` et `v2/catalogue.js` raccourcis : leur contenu est dans ce fichier (« Jetons v2 », « Navigation v2 », « Catalogues »).
- Lot F3 : `qa/f3-check.mjs` (fiches complètes et cohérentes, au moins 3 contenus par thème, catalogues et filtres au clavier, synchronisation avec le « Sujet », états vides, liens croisés jamais hors thème, aperçus des outils, pages statiques, cibles et contrastes, poids comparé à 348bb8f, 31 routes sans erreur). Contrôles contredits adaptés (commentaires « lot F3 ») : r4, r5b, r6 (sections 1 à 7 retirées : pages-carrefours remplacées), r7 (#fiches), r8, articles, jeux1, jeux3, lot0, f2 ; `tests/risques.test.mjs` charge `outil-risques.js`.
- Lot F2 : `qa/f2-check.mjs` (coque, navigation au clavier, palette et synonymes, page #aide, pages statiques, 30 routes sans erreur, contrastes et cibles de la coque, poids de l'accueil et de chaque page). Les contrôles des lots R3, R5 à R8, R5-b et F1 contredits par la nouvelle coque ont été adaptés (commentaires « lot F2 » dans chaque fichier).

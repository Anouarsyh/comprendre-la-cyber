# Phase 2 — enrichissement artistique, motion design et jeux

Branche : `phase2/cyber-atlas-ays-games` (PR #1)
Base : `redesign/experience-v3`
Périmètre : consolider la V3 sans recommencer les lots déjà réalisés. **Rien n'est fusionné ni publié** sans validation du propriétaire.

## Objectifs de cette branche

1. **Accueil — Cyber Atlas** : scène éditoriale qui raconte quatre territoires du monde numérique. Sur ordinateur, la carte reste ancrée pendant que les quatre chapitres défilent et une « caméra » cadre le territoire lu. Sur mobile, des vignettes dans le flux.
2. **Illustration** : carte originale au trait, en SVG en ligne, aux couleurs des jetons (clair et sombre), sans requête externe.
3. **Signature AYS** : monogramme discret dans le pied de page, après le nom du site, sans remplacer la marque « Comprendre la cyber ».
4. **Jeux de détente** : accès direct depuis l'accueil et depuis Pratiquer (ancre `#pratiquer/p-detente`, entrée de navigation) ; Morpion, Serpent de données, Casse-code et Mémoire sécurité mis en avant en premier, les 7 autres dessous.
5. **Accessibilité** : chapitres toujours lisibles, état actif exposé, progression discrète, clavier utilisable, mouvement réduit respecté, lisible sans JavaScript.
6. **Performance** : aucune page plus lourde à l'ouverture qu'`origin/main` (règle du propriétaire : « ça ne doit pas être lent »).

Décisions : `DECISIONS.md` P2-1 à P2-8. Audits de départ : `CYBER-ATLAS-AUDIT.md`, `GAME-AUDIT.md`.

7. **Trois prototypes de jeux** (25 déc. 2026) : Phishing ou pas ? en enquête, Trier les failles en salle de veille, Serpent de données refait (voir plus bas et `GAME-AUDIT.md`, « Prototypes réalisés »).

## État (24 déc. 2026 : stabilisation, refonte de la scène, signature, accès détente)

### Fichiers

| Fichier | Rôle | Chargement |
|---|---|---|
| `app.js` | emplacement vide `<section data-cyber-atlas>` dans `home()` ; signature dans le pied (`chrome()`) ; entrée « Jeux de détente » de l'univers Pratiquer | au démarrage |
| `v3/visuels.js` | aperçus de l'accueil ; vignettes et liste des 4 jeux mis en avant (`FEAT`, `FUN_DECOR`) ; observe l'emplacement de Cyber Atlas et demande le bas de l'accueil à un écran de distance | après l'affichage de l'accueil ; avec `#pratiquer` |
| `v3/cyber-atlas.js` + `v3/cyber-atlas.css` | carte, textes FR / EN des 4 chapitres, contrôleur (IntersectionObserver) | `data-need="accueil-bas"` : à l'approche de la section |
| `v3/detente.js` + `v3/detente.css` | section « Jeux de détente » de l'accueil | `data-need="accueil-bas"` |
| `v3/pratiquer.js` | `#p-detente` : 4 cartes puis 7 lignes | avec `#pratiquer` |
| `v3/coque.css` | styles de la signature (`.cc-ays`) | partout |
| `images/favicon.svg` | proposition de favicon (Y du monogramme) | partout |

### Comportement de Cyber Atlas

- **Ordinateur (≥ 900 px)** : carte collante ; `data-stage` 0 (vue d'ensemble) à 4 ; caméra = `transform` du SVG entier (CSS, 560 ms, courbe des jetons) ; territoire actif en accent, précédents visibles en retrait, à venir estompés ; liaisons tracées par `stroke-dashoffset` ; étape donnée par un IntersectionObserver sur les chapitres (bande médiane de l'écran), jamais par un calcul du défilement ; aucun détournement du défilement ; `aria-current="step"` ; le focus clavier suit.
- **Mobile (< 900 px)** : aucune scène collante, aucun contrôleur ; une vignette recadrée du même dessin dans chaque chapitre.
- **Mouvement réduit** : pas de caméra, états affichés directement.
- **Sans JavaScript** : pages statiques `fr/` et `en/` avec la carte entière, les liaisons, les vignettes et les quatre chapitres pleins.

### Poids (gzip niveau 9, méthode de `qa/f2-check.mjs`)

| | Avant la correction (9a3b952) | Après | origin/main |
|---|---|---|---|
| Accueil à l'ouverture, FR | 68 211 o | 61 935 o | 62 020 o |
| Accueil à l'ouverture, EN | 79 820 o | 73 595 o | 73 798 o |
| `#debuter`, FR | origin + 1 679 o | origin − 483 o | — |
| Cyber Atlas (script + feuille) | 3,0 Ko (+ 2,4 Ko d'image) | 7,0 Ko, à l'approche | — |
| Section détente de l'accueil | dans `v3/visuels.js` | 1,3 Ko, à l'approche | — |

Aucune page plus lourde qu'`origin/main` à l'ouverture (les 30 pages de `qa/f2-check.mjs`, `#pratiquer` compris : −278 o FR).

### Contrôles

`qa/p2-atlas-check.mjs` (ajouté à `qa/all.sh`) : chargement à la demande, sources (SVG sans couleur en dur, IntersectionObserver, aucun écouteur de défilement), CSS (caméra, mouvement réduit, mobile, chapitres jamais estompés), séquence simulée dans jsdom (étapes, retour, clavier, écritures au changement seulement, nettoyage, bascule de langue), mobile, mouvement réduit, pages statiques, signature (styles, contrastes), favicon, `#pratiquer/p-detente`, poids. Anciens contrôles adaptés : `qa/v3-accueil-check.mjs` (erreur de syntaxe ligne 48, sélecteurs `$` / `$$`), `qa/v3-shell-check.mjs` (4 entrées Pratiquer), `qa/f4-check.mjs` et `qa/f5-check.mjs` (seule la signature AYS du pied est admise).

## Points à valider dans un navigateur

Aucun rendu n'a été vu (pas de navigateur dans l'environnement de travail) :

- caméra : fluidité, netteté du trait après le zoom (Safari compris), cadrage des quatre territoires, défilement lent, rapide, retour vers le haut ;
- seuils de la bande médiane sur fenêtres basses (paysage) et chapitres longs (anglais) ;
- vignettes mobiles à 360 et 390 px ; clair, sombre, couleurs forcées ;
- dessin des territoires (lisibilité des pictogrammes au trait) ;
- signature dans le pied (alignement sur la ligne de base du nom) ; favicon à 16 et 32 px ;
- Core Web Vitals de l'accueil (CLS attendu nul : la section se remplit hors écran).

## Limites connues

- Textes des quatre chapitres réécrits : **relecture CISO** à faire avant toute publication.
- La rubrique « Jeux pédagogiques » de `#pratiquer` ne contient qu'un jeu (Phishing) ; les autres jeux pédagogiques sont dans « Simulations et labos » : décision éditoriale à prendre.
- Favicon : seul le SVG est proposé ; PNG et icônes PWA restent l'écusson v1 tant que la signature n'est pas validée.
- Seuls trois jeux ont une mécanique réécrite (prototypes ci-dessous) ; les quinze autres restent tels quels (propositions dans `GAME-AUDIT.md`).

## Prototypes de jeux (25 déc. 2026, ?v=202612250100)

Trois prototypes en code réel, présentés comme proposition (décisions P2-5 à P2-8, détail dans `GAME-AUDIT.md`, « Prototypes réalisés ») :

| Jeu | Prototype | Fichiers | Ce qui ne change pas |
|---|---|---|---|
| Phishing ou pas ? (`#jeu-phishing`) | enquête : zones = indices `HL` + expéditeur, objet, liens, pièce jointe ; réponse débloquée par une inspection ou « Je décide sans enquêter » ; retour repérés / manqués ; bilan par type d'indice ; vue liste des zones | `game-phish.js`, `game-phish.css`, textes ajoutés dans `game-phish-fr.js` / `-en.js` | cas, indices, explications, score (bonnes réponses), défi par lien, rejouer mes erreurs, thèmes, niveaux |
| Trier les failles (`#jeu-triage`) | plan des 3 zones, jetons sur les biens, outils au toucher ou au glisser, vue liste synchronisée, nuit sur le plan, règle de priorité du site dans le bilan | interface de `game-triage.js`, `game-triage.css`, `game-triage-en.js` ; `calc-prio.js` aussi chargé sur la route | cœur `PatchTriage`, `calc-prio.js`, règles, score, record |
| Serpent de données (`#jeu-serpent`) | fichier à part, boucle rAF, jetons clair / sombre, clavier + glisser + pavé, pause, retours, niveaux, annonces, allure douce sous mouvement réduit | `game-serpent.js`, `game-serpent.css` (sortis de `games.js` et `game-memoire.css`) | règles (vitesse, pare-feu, collisions), record `cyber-serpent` |

Poids à l'ouverture (gzip 9, base `c0b4c7d`) : `#jeu-phishing` +5,1 % FR / +4,5 % EN ; `#jeu-triage` +10,8 % / +10,0 % ; `#jeu-serpent` −0,9 % / −2,3 % ; toutes les autres routes au plus égales (FR et EN). Contrôle : `qa/p2-jeux-check.mjs` dans `qa/all.sh` ; anciens contrôles adaptés et notés : `qa/f7-check.mjs`, `qa/jeux2-check.mjs`, `qa/lot0bis-check.mjs` (réponse débloquée par « Je décide sans enquêter » ; liste des fichiers anglais ; `calc-prio.js` aussi sur `#jeu-triage`), `qa/f2-check.mjs` et `qa/v3-outils-check.mjs` (routes des prototypes plafonnées par le nouveau contrôle), `qa/p2-atlas-check.mjs` (version `?v=`).

Tests : `bash qa/all.sh > /tmp/p2-jeux-all.out` relancé le 25 déc. 2026 après tous les changements (Node v22.23.5, jsdom 26.1.0, 12 min) : **code de sortie 0, « ✓ tous les contrôles passent »** : 38 contrôles `qa/` (dont le nouveau `p2-jeux-check`, 127 vérifications) et les 12 fichiers de `tests/` ; `qa/run.mjs` : 570 vues sans échec. Un passage précédent avait vu échouer une fois le scénario « exemple » d'`outil-labo` dans `qa/v3-outils-check.mjs` (attente du calcul en tâche de fond sous charge), vert seul et au passage suivant : sans lien avec les jeux.

À voir dans un navigateur : rendu à 360 / 390 / 768 / 1280 / 1440 px, clair et sombre ; glisser au doigt (triage, serpent) ; fluidité et netteté du serpent ; lecteur d'écran sur les zones d'enquête ; relecture CISO des textes nouveaux (détail de l'expéditeur et de la pièce jointe, bilan de priorité).

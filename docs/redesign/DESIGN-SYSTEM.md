# DESIGN-SYSTEM — refonte V3 « Comprendre la cyber »

Charte du lot 2 (fondations visuelles), 24 décembre 2026. Branche `redesign/experience-v3`.
Fichiers : [`v3/tokens.css`](../../v3/tokens.css) (seule source des valeurs), [`v3/base.css`](../../v3/base.css), [`v3/components.css`](../../v3/components.css), [`v3/motion.js`](../../v3/motion.js), vitrine `#kit-v3` ([`v3/kit.js`](../../v3/kit.js), [`v3/kit.css`](../../v3/kit.css)). Composants rares : [`v3/components-plus.css`](../../v3/components-plus.css) (lot 4, V3-22). Paires de contraste : [`qa/v3-contrastes.txt`](../../qa/v3-contrastes.txt). Illustrations réalisées : [`v3/visuels.js`](../../v3/visuels.js) (lot 4). Contrôle : [`qa/v3-tokens-check.mjs`](../../qa/v3-tokens-check.mjs). Décisions et références : [`DECISIONS.md`](DECISIONS.md) (V3-12 à V3-14, DA-01 à DA-16).

Comme la charte du CERN (`BENCHMARK.md` § 1.6), chaque élément est décrit par son **rôle**, sa **raison**, ses **valeurs** (en texte, jamais en image) et un **à faire / à éviter**.

**Ce qui n'a pas été vu.** Aucune de ces règles n'a été regardée dans un vrai navigateur pendant le lot 2 (aucun navigateur n'est installé ni lancé, consigne du projet). Les contrastes sont **calculés** ; le rendu, les polices, le mouvement et le responsive sont **à vérifier** sur captures réelles (définition de « fini » de `ROADMAP.md`).

## 0. Principes

| # | Principe | Ce qu'il veut dire ici |
|---|---|---|
| 1 | **La typographie porte la page** | Un titre serif fort, un chapô, de l'espace. Pas d'illustration pour remplir, pas d'effet pour impressionner. |
| 2 | **Une hiérarchie évidente** | Une seule action pleine par vue ; un seul `h1` ; les métadonnées en ligne de texte, pas en badges. |
| 3 | **Une palette limitée** | Ivoire, encre, bleu (Comprendre), vert-gris (Pratiquer). Quatre couleurs de fonction, toujours avec un mot ou une icône. Aucun dégradé décoratif. |
| 4 | **Deux univers, une base** | Mêmes jetons, mêmes composants ; l'univers change l'accent et la teinte de fond, et la *forme* des cartes selon la nature du contenu. |
| 5 | **Un mouvement qui explique** | Il montre d'où vient une chose et où elle va (ouverture, résultat, changement de page). Court, une fois, transform et opacity. Rien sous « mouvement réduit ». |
| 6 | **Rien ne dépend d'un script pour exister** | Sans JavaScript, tout est visible ; les révélations et transitions ne sont qu'un supplément. |
| 7 | **Accessible d'abord** | WCAG 2.2 AA calculé sur chaque paire, cibles de 44 px, focus jamais masqué, couleurs forcées respectées. |

**À éviter partout** : néons, cadenas, capuches, pluie de caractères, halos et lueurs, dégradés systématiques, cartes et badges empilés, modèle SaaS générique (hero centré + trois colonnes d'icônes), même gabarit pour toutes les pages, parallaxe, animations infinies, défilement détourné.

## 1. Portée et règles d'emploi

- Tout est déclaré sous la classe **`.v3`** (une page V3 a un seul conteneur `.v3`). Les composants portent le préfixe **`cc-`** (« Comprendre la cyber ») ; la vitrine, `kit3-`. Ainsi aucune règle V3 ne touche les pages actuelles, même quand les feuilles restent chargées après une visite de `#kit-v3` (contrôle `qa/v3-tokens-check.mjs` § 5).
- Thème : attribut `data-theme` de `<html>` (`light` par défaut, `dark`, `auto`) ou d'un conteneur `.v3` (cadres du kit). `terminal` encore enregistré est lu comme `dark` (P-1).
- Univers : attribut **`data-univers="comprendre"`** (défaut) ou **`"pratiquer"`** sur le conteneur ou n'importe quel bloc. Il remplace l'ancien `data-space` de la v2 (correspondance au lot 3 : `principal` → `comprendre`, `pratique` → `pratiquer`).
- Aucune valeur écrite en dur dans `base.css`, `components.css` ou `kit.css` : couleurs, tailles, espaces, rayons, ombres, durées viennent de `tokens.css` (contrôlé pour les couleurs ; impression et couleurs forcées exceptées).

## 2. Couleurs

### 2.1 Palette

**Rôle.** Donner à chaque surface et à chaque texte une valeur unique, nommée par son rôle (pas par sa teinte, sauf pour les deux couleurs d'univers).
**Raison.** La mission fixe une palette de départ à tester (ivoire `#F7F6F2`, texte `#171D29`, bleu `#536BC5`, bleu secondaire `#B9C8E8`, surface `#D9E4D9`). Elle est **gardée telle quelle** ; seules des valeurs complémentaires sont ajoutées là où l'AA l'exige (P-3). Le bleu de départ fait 4,54:1 sur l'ivoire : assez pour un aplat sous du texte blanc (4,91:1) et pour un grand titre, mais trop juste pour des liens sur toutes les surfaces (4,19:1 sur `--bg-creux`). D'où **`--bleu-texte` `#4259B5`** pour tout texte bleu.

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `--bg` | Fond de page | `#F7F6F2` ivoire | `#12161F` encre bleutée profonde |
| `--bg-creux` | Sections alternées, code, piste de champ | `#EFEDE6` | `#0D1017` |
| `--surface` | Cartes d'outil, champs, panneaux | `#FFFFFF` | `#1A202C` |
| `--surface-haute` | Menus, modales (séparés par l'ombre) | `#FFFFFF` | `#212838` |
| `--line` | Filet décoratif (aucun contraste exigé) | `#DEDBD2` | `#2A3142` |
| `--line-strong` | Bordure de champ, de bouton secondaire, de case (≥ 3:1) | `#737A89` | `#737A8B` |
| `--text` | Texte principal | `#171D29` | `#EEECE6` ivoire |
| `--text-2` | Chapô, texte secondaire | `#4A5163` | `#B7BCC7` |
| `--text-3` | Métadonnées, légendes | `#596072` | `#959BA8` |
| `--text-inverse` | Texte sur aplat d'encre (toast, puce choisie) | `#F7F6F2` | `#12161F` |
| `--bleu` | Aplat Comprendre, grand texte, trait d'illustration | `#536BC5` | `#93A6EC` |
| `--bleu-texte` | Liens et texte d'accent Comprendre | `#4259B5` | `#93A6EC` |
| `--bleu-fort` | Survol, bouton appuyé | `#3B51A8` | `#B4C3F5` |
| `--bleu-2` | Bleu secondaire : aplat d'illustration, sélection, **jamais du texte** | `#B9C8E8` | `#34406A` |
| `--bleu-teinte` | Fond de l'univers Comprendre | `#E8EDF7` | `#171E2E` |
| `--bleu-surface` | Encadré « Vous saurez », parcours | `#DCE4F3` | `#1D263B` |
| `--vert` / `--vert-texte` | Aplat et texte d'accent Pratiquer | `#2D6548` | `#8DC5A3` |
| `--vert-fort` | Survol, bouton appuyé | `#24553C` | `#A9D6BA` |
| `--vert-2` | Trait d'illustration secondaire | `#B5CBB8` | `#2F4A3B` |
| `--vert-teinte` | Fond de l'univers Pratiquer | `#E7EEE7` | `#151F1B` |
| `--vert-surface` | Surface vert-gris de la mission : environnements de jeu, « Essayez » | `#D9E4D9` | `#1B2A23` |
| `--on-accent` | Texte sur un aplat d'accent | `#FFFFFF` | `#12161F` |
| `--focus` | Anneau de focus | `#3B51A8` | `#B4C3F5` |

**Le thème sombre est conçu, pas inversé.** Le fond n'est pas noir mais une encre bleutée (`#12161F`, dérivée de `#171D29`) ; le texte n'est pas blanc mais l'ivoire de la page claire (`#EEECE6`), ce qui garde la chaleur du papier ; les surfaces *montent* d'un cran (`#1A202C`, `#212838`) au lieu de descendre ; les accents sont éclaircis (`#93A6EC`, `#8DC5A3`) et le texte posé dessus redevient de l'encre ; les ombres sont plus denses et doublées d'un filet. Le bleu secondaire et la surface vert-gris deviennent des teintes sourdes (`#34406A`, `#1B2A23`) pour ne pas briller.

**À faire** : nommer une couleur par son rôle ; poser le texte bleu avec `--bleu-texte` ; réserver `--bleu-2` et `--vert-2` aux illustrations et aux fonds de sélection.
**À éviter** : `--bleu` en texte de paragraphe ; une couleur d'accent en fond de paragraphe ; du blanc pur ou du noir pur en sombre ; un dégradé entre les deux univers.

### 2.2 Couleurs fonctionnelles

**Rôle.** Dire un état (correct, à surveiller, critique, information). **Raison.** Règle déjà acquise en v2 (F1, F6) : la couleur seule ne porte jamais le sens (WCAG 1.4.1). Chaque emploi a **un mot** (« Critique », « Priorité 2 ») **et une icône** (cercle barré, triangle, coche, i).

| Fonction | Texte / icône | Fond | Filet | Sombre (texte · fond · filet) | Mot et icône |
|---|---|---|---|---|---|
| Succès | `#166A55` | `#E3F0EC` | `#8CC2B0` | `#7BCF9C` · `#15281E` · `#2F6B4A` | « Correct », coche cerclée |
| Alerte | `#7D5200` | `#FBF0D9` | `#E2BF6E` | `#E8B85A` · `#2A2213` · `#6E5524` | « À surveiller », triangle |
| Erreur | `#B3261E` | `#FBE7E5` | `#EAA39C` | `#F2938A` · `#2D1817` · `#7A3A35` | « Critique », cercle barré |
| Info | `#3B51A8` | `#E8EDF7` | `#A9B8E4` | `#9DB0F0` · `#1B2337` · `#3F4E80` | « Information », i cerclé |

Le vert de succès (`#166A55`, bleuté) est volontairement distinct du vert-gris de Pratiquer (`#2D6548`) : un verdict vert ne doit pas se confondre avec un simple accent d'univers.
**À faire** : verdict = mot + icône + couleur ; le mot en gras dans la couleur de fonction, le reste en `--text`. **À éviter** : un fond rouge pour attirer l'œil sans erreur ; un bouton vert « Valider ».

### 2.3 Couleurs d'univers

**Rôle.** Dire où l'on est, sans le crier. **Raison.** Deux univers, une base (mission) ; décision P-3 : couleurs discrètes dérivées, jamais en dégradé.

| | Comprendre | Pratiquer |
|---|---|---|
| Ambiance | éditoriale : lecture, curiosité | interactive : technique, essai |
| Accent (`--u-accent`, `--u-accent-texte`) | bleu `#536BC5` / `#4259B5` | vert-gris profond `#2D6548` |
| Teinte de fond (`--u-teinte`) | `#E8EDF7` | `#E7EEE7` |
| Surface (`--u-surface`) | `#DCE4F3` | `#D9E4D9` (couleur de la mission) |
| Formes de prédilection | filets, serif, colonnes de lecture | surfaces d'interface, champs, environnements de jeu |

Les jetons `--u-*` prennent la valeur de l'univers le plus proche (`data-univers`). Un encadré « Essayez » dans un article de Comprendre est toujours vert-gris : c'est une porte vers Pratiquer.
**À éviter** : colorer tout un écran de l'accent ; changer de police entre les univers ; un univers sans ivoire.

### 2.4 Contrastes calculés

**Méthode.** Rapport de contraste WCAG 2.x : luminance relative L = 0,2126 R + 0,7152 G + 0,0722 B, chaque canal sRGB linéarisé (c / 12,92 si c ≤ 0,04045, sinon ((c + 0,055) / 1,055)^2,4) ; ratio = (L₁ + 0,05) / (L₂ + 0,05). Les valeurs sont **lues dans `v3/tokens.css`** (var() résolues ; une couleur translucide serait composée sur `--bg`) par `qa/v3-tokens-check.mjs`, qui calcule **les 52 paires déclarées** (lignes `@contraste`, dans `qa/v3-contrastes.txt` depuis le lot 4) dans **3 thèmes** (clair, sombre, auto-sombre, ce dernier identique au sombre jeton par jeton) × **2 univers**, soit 312 calculs. Seuils : 4,5:1 pour tout texte (WCAG 1.4.3, même les grands titres, par prudence) ; 3:1 pour les bordures de contrôle, le focus et les aplats d'accent (1.4.11). La page `#kit-v3` refait le calcul dans le navigateur à partir des couleurs réellement appliquées.

**Résultat : 312 sur 312 au seuil AA.** Marge la plus faible : `--text-3` sur `--u-surface` en Pratiquer clair, 4,80:1 (seuil × 1,07).

Repère : la palette de départ telle quelle donne bleu `#536BC5` sur ivoire **4,54:1**, sur `#EFEDE6` 4,19:1 et sur l'encre **3,44:1** (`AUDIT-V3.md` V3-05) ; d'où `--bleu-texte` en clair et `#93A6EC` (7,68:1) en sombre.

| Texte ou élément | Fond | Seuil | Clair · Comprendre | Clair · Pratiquer | Sombre · Comprendre | Sombre · Pratiquer | Verdict |
|---|---|---|---|---|---|---|---|
| `--text` | `--bg` | 4,50:1 | 15,61 (#171D29 / #F7F6F2) | 15,61 (#171D29 / #F7F6F2) | 15,32 (#EEECE6 / #12161F) | 15,32 (#EEECE6 / #12161F) | AA |
| `--text` | `--bg-creux` | 4,50:1 | 14,41 (#171D29 / #EFEDE6) | 14,41 (#171D29 / #EFEDE6) | 16,11 (#EEECE6 / #0D1017) | 16,11 (#EEECE6 / #0D1017) | AA |
| `--text` | `--surface` | 4,50:1 | 16,88 (#171D29 / #FFFFFF) | 16,88 (#171D29 / #FFFFFF) | 13,81 (#EEECE6 / #1A202C) | 13,81 (#EEECE6 / #1A202C) | AA |
| `--text` | `--surface-haute` | 4,50:1 | 16,88 (#171D29 / #FFFFFF) | 16,88 (#171D29 / #FFFFFF) | 12,47 (#EEECE6 / #212838) | 12,47 (#EEECE6 / #212838) | AA |
| `--text` | `--u-teinte` | 4,50:1 | 14,38 (#171D29 / #E8EDF7) | 14,29 (#171D29 / #E7EEE7) | 14,09 (#EEECE6 / #171E2E) | 14,29 (#EEECE6 / #151F1B) | AA |
| `--text` | `--u-surface` | 4,50:1 | 13,21 (#171D29 / #DCE4F3) | 12,90 (#171D29 / #D9E4D9) | 12,76 (#EEECE6 / #1D263B) | 12,68 (#EEECE6 / #1B2A23) | AA |
| `--text-2` | `--bg` | 4,50:1 | 7,33 (#4A5163 / #F7F6F2) | 7,33 (#4A5163 / #F7F6F2) | 9,51 (#B7BCC7 / #12161F) | 9,51 (#B7BCC7 / #12161F) | AA |
| `--text-2` | `--bg-creux` | 4,50:1 | 6,77 (#4A5163 / #EFEDE6) | 6,77 (#4A5163 / #EFEDE6) | 10,00 (#B7BCC7 / #0D1017) | 10,00 (#B7BCC7 / #0D1017) | AA |
| `--text-2` | `--surface` | 4,50:1 | 7,93 (#4A5163 / #FFFFFF) | 7,93 (#4A5163 / #FFFFFF) | 8,57 (#B7BCC7 / #1A202C) | 8,57 (#B7BCC7 / #1A202C) | AA |
| `--text-2` | `--u-teinte` | 4,50:1 | 6,75 (#4A5163 / #E8EDF7) | 6,71 (#4A5163 / #E7EEE7) | 8,74 (#B7BCC7 / #171E2E) | 8,87 (#B7BCC7 / #151F1B) | AA |
| `--text-2` | `--u-surface` | 4,50:1 | 6,21 (#4A5163 / #DCE4F3) | 6,06 (#4A5163 / #D9E4D9) | 7,92 (#B7BCC7 / #1D263B) | 7,87 (#B7BCC7 / #1B2A23) | AA |
| `--text-3` | `--bg` | 4,50:1 | 5,81 (#596072 / #F7F6F2) | 5,81 (#596072 / #F7F6F2) | 6,49 (#959BA8 / #12161F) | 6,49 (#959BA8 / #12161F) | AA |
| `--text-3` | `--bg-creux` | 4,50:1 | 5,37 (#596072 / #EFEDE6) | 5,37 (#596072 / #EFEDE6) | 6,82 (#959BA8 / #0D1017) | 6,82 (#959BA8 / #0D1017) | AA |
| `--text-3` | `--surface` | 4,50:1 | 6,29 (#596072 / #FFFFFF) | 6,29 (#596072 / #FFFFFF) | 5,85 (#959BA8 / #1A202C) | 5,85 (#959BA8 / #1A202C) | AA |
| `--text-3` | `--u-teinte` | 4,50:1 | 5,35 (#596072 / #E8EDF7) | 5,32 (#596072 / #E7EEE7) | 5,97 (#959BA8 / #171E2E) | 6,06 (#959BA8 / #151F1B) | AA |
| `--text-3` | `--u-surface` | 4,50:1 | 4,92 (#596072 / #DCE4F3) | 4,80 (#596072 / #D9E4D9) | 5,41 (#959BA8 / #1D263B) | 5,37 (#959BA8 / #1B2A23) | AA |
| `--u-accent-texte` | `--bg` | 4,50:1 | 5,84 (#4259B5 / #F7F6F2) | 6,33 (#2D6548 / #F7F6F2) | 7,68 (#93A6EC / #12161F) | 9,18 (#8DC5A3 / #12161F) | AA |
| `--u-accent-texte` | `--bg-creux` | 4,50:1 | 5,39 (#4259B5 / #EFEDE6) | 5,85 (#2D6548 / #EFEDE6) | 8,07 (#93A6EC / #0D1017) | 9,65 (#8DC5A3 / #0D1017) | AA |
| `--u-accent-texte` | `--surface` | 4,50:1 | 6,31 (#4259B5 / #FFFFFF) | 6,85 (#2D6548 / #FFFFFF) | 6,92 (#93A6EC / #1A202C) | 8,27 (#8DC5A3 / #1A202C) | AA |
| `--u-accent-texte` | `--u-teinte` | 4,50:1 | 5,38 (#4259B5 / #E8EDF7) | 5,80 (#2D6548 / #E7EEE7) | 7,06 (#93A6EC / #171E2E) | 8,56 (#8DC5A3 / #151F1B) | AA |
| `--u-accent-texte` | `--u-surface` | 4,50:1 | 4,94 (#4259B5 / #DCE4F3) | 5,23 (#2D6548 / #D9E4D9) | 6,40 (#93A6EC / #1D263B) | 7,59 (#8DC5A3 / #1B2A23) | AA |
| `--u-accent-fort` | `--bg` | 4,50:1 | 6,63 (#3B51A8 / #F7F6F2) | 7,96 (#24553C / #F7F6F2) | 10,40 (#B4C3F5 / #12161F) | 11,22 (#A9D6BA / #12161F) | AA |
| `--u-accent-fort` | `--surface` | 4,50:1 | 7,17 (#3B51A8 / #FFFFFF) | 8,61 (#24553C / #FFFFFF) | 9,38 (#B4C3F5 / #1A202C) | 10,11 (#A9D6BA / #1A202C) | AA |
| `--on-accent` | `--u-accent` | 4,50:1 | 4,91 (#FFFFFF / #536BC5) | 6,85 (#FFFFFF / #2D6548) | 7,68 (#12161F / #93A6EC) | 9,18 (#12161F / #8DC5A3) | AA |
| `--on-accent` | `--u-accent-fort` | 4,50:1 | 7,17 (#FFFFFF / #3B51A8) | 8,61 (#FFFFFF / #24553C) | 10,40 (#12161F / #B4C3F5) | 11,22 (#12161F / #A9D6BA) | AA |
| `--u-accent` | `--bg` | 3,00:1 | 4,54 (#536BC5 / #F7F6F2) | 6,33 (#2D6548 / #F7F6F2) | 7,68 (#93A6EC / #12161F) | 9,18 (#8DC5A3 / #12161F) | AA (non-texte, grand texte) |
| `--u-accent` | `--surface` | 3,00:1 | 4,91 (#536BC5 / #FFFFFF) | 6,85 (#2D6548 / #FFFFFF) | 6,92 (#93A6EC / #1A202C) | 8,27 (#8DC5A3 / #1A202C) | AA (non-texte, grand texte) |
| `--line-strong` | `--bg` | 3,00:1 | 3,98 (#737A89 / #F7F6F2) | 3,98 (#737A89 / #F7F6F2) | 4,21 (#737A8B / #12161F) | 4,21 (#737A8B / #12161F) | AA (non-texte, grand texte) |
| `--line-strong` | `--surface` | 3,00:1 | 4,31 (#737A89 / #FFFFFF) | 4,31 (#737A89 / #FFFFFF) | 3,80 (#737A8B / #1A202C) | 3,80 (#737A8B / #1A202C) | AA (non-texte, grand texte) |
| `--line-strong` | `--bg-creux` | 3,00:1 | 3,68 (#737A89 / #EFEDE6) | 3,68 (#737A89 / #EFEDE6) | 4,43 (#737A8B / #0D1017) | 4,43 (#737A8B / #0D1017) | AA (non-texte, grand texte) |
| `--focus` | `--bg` | 3,00:1 | 6,63 (#3B51A8 / #F7F6F2) | 6,63 (#3B51A8 / #F7F6F2) | 10,40 (#B4C3F5 / #12161F) | 10,40 (#B4C3F5 / #12161F) | AA (non-texte, grand texte) |
| `--focus` | `--surface` | 3,00:1 | 7,17 (#3B51A8 / #FFFFFF) | 7,17 (#3B51A8 / #FFFFFF) | 9,38 (#B4C3F5 / #1A202C) | 9,38 (#B4C3F5 / #1A202C) | AA (non-texte, grand texte) |
| `--focus` | `--bg-creux` | 3,00:1 | 6,12 (#3B51A8 / #EFEDE6) | 6,12 (#3B51A8 / #EFEDE6) | 10,93 (#B4C3F5 / #0D1017) | 10,93 (#B4C3F5 / #0D1017) | AA (non-texte, grand texte) |
| `--focus` | `--u-teinte` | 3,00:1 | 6,11 (#3B51A8 / #E8EDF7) | 6,07 (#3B51A8 / #E7EEE7) | 9,56 (#B4C3F5 / #171E2E) | 9,70 (#B4C3F5 / #151F1B) | AA (non-texte, grand texte) |
| `--focus` | `--u-surface` | 3,00:1 | 5,61 (#3B51A8 / #DCE4F3) | 5,48 (#3B51A8 / #D9E4D9) | 8,66 (#B4C3F5 / #1D263B) | 8,61 (#B4C3F5 / #1B2A23) | AA (non-texte, grand texte) |
| `--succes` | `--succes-bg` | 4,50:1 | 5,56 (#166A55 / #E3F0EC) | 5,56 (#166A55 / #E3F0EC) | 8,31 (#7BCF9C / #15281E) | 8,31 (#7BCF9C / #15281E) | AA |
| `--succes` | `--bg` | 4,50:1 | 6,02 (#166A55 / #F7F6F2) | 6,02 (#166A55 / #F7F6F2) | 9,69 (#7BCF9C / #12161F) | 9,69 (#7BCF9C / #12161F) | AA |
| `--succes` | `--surface` | 4,50:1 | 6,51 (#166A55 / #FFFFFF) | 6,51 (#166A55 / #FFFFFF) | 8,74 (#7BCF9C / #1A202C) | 8,74 (#7BCF9C / #1A202C) | AA |
| `--alerte` | `--alerte-bg` | 4,50:1 | 6,03 (#7D5200 / #FBF0D9) | 6,03 (#7D5200 / #FBF0D9) | 8,55 (#E8B85A / #2A2213) | 8,55 (#E8B85A / #2A2213) | AA |
| `--alerte` | `--bg` | 4,50:1 | 6,31 (#7D5200 / #F7F6F2) | 6,31 (#7D5200 / #F7F6F2) | 9,86 (#E8B85A / #12161F) | 9,86 (#E8B85A / #12161F) | AA |
| `--alerte` | `--surface` | 4,50:1 | 6,82 (#7D5200 / #FFFFFF) | 6,82 (#7D5200 / #FFFFFF) | 8,89 (#E8B85A / #1A202C) | 8,89 (#E8B85A / #1A202C) | AA |
| `--erreur` | `--erreur-bg` | 4,50:1 | 5,50 (#B3261E / #FBE7E5) | 5,50 (#B3261E / #FBE7E5) | 7,43 (#F2938A / #2D1817) | 7,43 (#F2938A / #2D1817) | AA |
| `--erreur` | `--bg` | 4,50:1 | 6,04 (#B3261E / #F7F6F2) | 6,04 (#B3261E / #F7F6F2) | 8,03 (#F2938A / #12161F) | 8,03 (#F2938A / #12161F) | AA |
| `--erreur` | `--surface` | 4,50:1 | 6,54 (#B3261E / #FFFFFF) | 6,54 (#B3261E / #FFFFFF) | 7,24 (#F2938A / #1A202C) | 7,24 (#F2938A / #1A202C) | AA |
| `--info` | `--info-bg` | 4,50:1 | 6,11 (#3B51A8 / #E8EDF7) | 6,11 (#3B51A8 / #E8EDF7) | 7,38 (#9DB0F0 / #1B2337) | 7,38 (#9DB0F0 / #1B2337) | AA |
| `--info` | `--bg` | 4,50:1 | 6,63 (#3B51A8 / #F7F6F2) | 6,63 (#3B51A8 / #F7F6F2) | 8,53 (#9DB0F0 / #12161F) | 8,53 (#9DB0F0 / #12161F) | AA |
| `--info` | `--surface` | 4,50:1 | 7,17 (#3B51A8 / #FFFFFF) | 7,17 (#3B51A8 / #FFFFFF) | 7,69 (#9DB0F0 / #1A202C) | 7,69 (#9DB0F0 / #1A202C) | AA |
| `--text` | `--succes-bg` | 4,50:1 | 14,42 (#171D29 / #E3F0EC) | 14,42 (#171D29 / #E3F0EC) | 13,13 (#EEECE6 / #15281E) | 13,13 (#EEECE6 / #15281E) | AA |
| `--text` | `--alerte-bg` | 4,50:1 | 14,92 (#171D29 / #FBF0D9) | 14,92 (#171D29 / #FBF0D9) | 13,30 (#EEECE6 / #2A2213) | 13,30 (#EEECE6 / #2A2213) | AA |
| `--text` | `--erreur-bg` | 4,50:1 | 14,20 (#171D29 / #FBE7E5) | 14,20 (#171D29 / #FBE7E5) | 14,17 (#EEECE6 / #2D1817) | 14,17 (#EEECE6 / #2D1817) | AA |
| `--text` | `--info-bg` | 4,50:1 | 14,38 (#171D29 / #E8EDF7) | 14,38 (#171D29 / #E8EDF7) | 13,24 (#EEECE6 / #1B2337) | 13,24 (#EEECE6 / #1B2337) | AA |
| `--text-inverse` | `--text` | 4,50:1 | 15,61 (#F7F6F2 / #171D29) | 15,61 (#F7F6F2 / #171D29) | 15,32 (#12161F / #EEECE6) | 15,32 (#12161F / #EEECE6) | AA |

## 3. Typographie

**Rôle.** Porter la hiérarchie et la voix du site. **Raison.** P-4 : deux familles au plus, une mono seulement pour le technique, aucune police externe. Les fichiers du dépôt ont été **ouverts et vérifiés** (lecture des tables WOFF2) :

| Fichier | Octets | Contenu réel | Emploi V3 |
|---|---|---|---|
| `fonts/inter-latin-var.woff2` | 48 368 | variable, axe `wght` 100 à 900 (défaut 400), latin | corps, interface, H3, cartes d'outil et de jeu ; graisses 400, 500, 600, 700 |
| `fonts/instrument-serif-latin-normal.woff2` | 21 032 | statique, **400 seulement**, latin | display, H1, H2, titres de cartes éditoriales, grands chiffres |
| `fonts/instrument-serif-latin-italic.woff2` | 22 128 | statique 400 italique | **non chargé** (pas de besoin ; reste pour `tools/og/`) |
| mono | 0 | `ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, "Liberation Mono", monospace` | vecteurs CVSS, en-têtes, extraits de code |

Instrument Serif n'existant qu'en 400, **`font-synthesis: none`** interdit tout gras ou italique simulé sur les titres. Poids au premier affichage : 69,4 Ko pour les deux fichiers (inchangé par rapport à aujourd'hui).

### Échelle (fluide de 360 à 1440 px)

| Niveau | Jeton | Police | Taille | Interligne | Approche | Longueur |
|---|---|---|---|---|---|---|
| Display (hero de l'accueil) | `--fs-display` | Instrument Serif 400 | `clamp(2.75rem, 1.6rem + 4.9vw, 5.5rem)` : 44 → 88 px | 1,02 | −0,018 em | 14 caractères |
| H1 | `--fs-h1` | Instrument Serif 400 | `clamp(2.25rem, 1.75rem + 2.2vw, 3.5rem)` : 36 → 56 px | 1,1 | −0,012 em | 20 caractères |
| H2 | `--fs-h2` | Instrument Serif 400 | `clamp(1.75rem, 1.5rem + 1.1vw, 2.5rem)` : 28 → 40 px | 1,1 | −0,012 em | libre |
| H3 | `--fs-h3` | Inter 600 | `clamp(1.25rem, 1.18rem + .3vw, 1.5rem)` : 20 → 24 px | 1,3 | −0,008 em | libre |
| Titre de carte éditoriale | `--fs-carte-edito` | Instrument Serif 400 | `clamp(1.5rem, 1.38rem + .5vw, 1.875rem)` : 24 → 30 px | 1,15 | −0,012 em | équilibré (`text-wrap: balance`) |
| Titre de carte d'outil / de jeu | `--fs-carte` / `--fs-h3` | Inter 600 / 700 | 18 → 20 px / 20 → 24 px | 1,3 | −0,008 em | — |
| Chapô | `--fs-chapo` | Inter 400, `--text-2` | `clamp(1.125rem, 1.06rem + .3vw, 1.3125rem)` : 18 → 21 px | 1,5 | 0 | 56 caractères |
| Corps de lecture | `--fs-corps` | Inter 400 | 17 px | 1,65 (≈ 28 px) | 0 | **68 caractères** (`--mesure`) |
| Interface, champs | `--fs-ui` | Inter 400 à 600 | 16 px (jamais moins dans un champ : pas de zoom forcé sur iOS) | 1,45 | 0 | — |
| Métadonnées, fil d'Ariane, aide | `--fs-meta` | Inter 400, `--text-3`, chiffres tabulaires | 14 px | 1,45 | 0 | — |
| Légende | `--fs-legende` | Inter 400 | 13 px | 1,45 | 0 | — |
| Surtitre (catégorie, univers) | `--fs-label` | Inter 600, capitales | 12 px | 1,3 | +0,08 em | — |
| Code, données techniques | `--fs-code` | mono du système | 15 px | 1,45 | ligatures coupées | coupe autorisée (`overflow-wrap: anywhere`) |

**À faire** : titres en casse de phrase (Linear, Stanford) ; titre en deux temps pour les héros (« La cybersécurité, / en toute clarté. ») ; `text-wrap: balance` sur les titres, `pretty` sur les paragraphes ; chiffres tabulaires dans les compteurs.
**À éviter** : Instrument Serif sous 20 px ou en gras ; plus de trois niveaux de titres dans une carte ; texte justifié ; capitales hors surtitres.

## 4. Espacements, grilles et conteneurs

**Rôle.** Un rythme vertical régulier et des espaces généreux. **Raison.** « Espaces généreux » (mission) ; grille de 8 px héritée de la v2 et contrôlée.

| Jeton | Valeur | Emploi |
|---|---|---|
| `--sp-05` | 4 px | demi-pas, **seulement dans un composant** (icône et texte, repères de niveau) |
| `--sp-1` · `--sp-2` · `--sp-3` · `--sp-4` · `--sp-5` | 8 · 16 · 24 · 32 · 40 px | composants, piles, grappes |
| `--sp-6` · `--sp-8` · `--sp-10` · `--sp-12` · `--sp-16` | 48 · 64 · 80 · 96 · 128 px | sections, héros |
| `--sp-section` | `clamp(64px, 4rem + 4vw, 128px)` | entre deux sections d'une page |
| `--sp-bloc` | `clamp(32px, 1.5rem + 2vw, 48px)` | entre deux blocs d'une section |
| `--gouttiere` | `clamp(16px, 1rem + 2vw, 40px)` | marges latérales |

**Conteneurs.** `--w-page` 1 200 px (contenu courant) ; `--w-large` 1 360 px (héros, bandeaux d'univers) ; `--w-texte` 680 px (colonne de lecture, ≈ 68 caractères en 17 px) ; `--w-etroit` 560 px (formulaires courts, modales) ; `--w-toc` 232 px (sommaire) ; `--w-nav` 248 px (arbre de dossier). Classes : `.cc-container`, `--large`, `--texte`.

**Grilles.** 12 colonnes (`.cc-grid--12`), écart `--col-gap` (16 → 32 px). Grilles **éditoriales asymétriques** : `7/5`, `5/7`, `4/8`, `8/4` ; colonne de lecture décalée (`.cc-col-marge` colonnes 1-3 pour le titre et la méta, `.cc-col-texte` colonnes 4-10) ; `.cc-col-pleine` et `.cc-bleed` pour la pleine largeur (bandeaux d'univers, figures). Sous 1 024 px tout passe à une colonne, dans l'ordre de lecture. Piles (`.cc-stack`, un seul réglage d'écart) et grappes (`.cc-cluster`).

**À faire** : une respiration de `--sp-section` entre sections ; asymétrie pour les récits, symétrie pour les grilles d'outils. **À éviter** : deux moitiés égales pour un récit ; une marge hors jeton ; du contenu de lecture plus large que `--mesure`.

## 5. Rayons, bordures, ombres

| Jeton | Valeur | Rôle | Raison |
|---|---|---|---|
| `--r-0` | 0 | cartes éditoriales, citations | l'éditorial n'a pas de boîte |
| `--r-ctl` | 8 px | boutons, champs, onglets, puces | contrôle précis, net |
| `--r-surface` | 14 px | cartes d'outil, panneaux, modales | surface d'interface |
| `--r-jeu` | 20 px | environnements de jeu | plus doux, plus « objet » |
| `--r-pill` | 999 px | interrupteur, filtres, bouton « Jouer » | forme de pastille, rare |
| `--trait` / `--trait-fort` | 1 / 2 px | filets, bordures / soulignés actifs, filet d'essentiel | — |
| `--ombre-1` | `0 1px 2px` + `0 2px 8px -4px`, encre 6-8 % | carte d'outil **au survol** seulement | profondeur discrète |
| `--ombre-2` | `0 12px 32px -12px`, encre 20 % | menus, panneau d'univers, infobulle | ce qui flotte au-dessus |
| `--ombre-3` | `0 28px 64px -20px`, encre 30 % | modale, palette de recherche | ce qui interrompt |

En sombre, les ombres passent sur noir 40-70 % et sont toujours accompagnées d'un filet (`--line`), car une ombre seule ne se voit pas sur un fond sombre. Sous `prefers-contrast: more`, ombres retirées, filets renforcés.
**À éviter** : une ombre sur une carte au repos ; une lueur colorée ; deux rayons différents sur un même composant.

## 6. Composants

Tous dans `v3/components.css`, montrés sur `#kit-v3` dans les deux thèmes. **États communs** (même rendu partout) :

| État | Déclencheur | Rendu |
|---|---|---|
| Survol | `:hover` | fond `--bg-creux` ou accent `-fort`, souligné épaissi ; 120 ms |
| Focus | `:focus-visible` | anneau `--focus` de 3 px, décalé de 2 px ; jamais retiré ; `scroll-margin` sous la barre collante (2.4.11) |
| Appui | `:active` | descente de 1 px (`transform`) |
| Sélection | `aria-pressed`, `aria-selected`, `aria-current`, `:checked` | aplat d'encre et texte inversé, ou trait de 2 px ; **plus une coche ou un trait**, jamais la couleur seule |
| Désactivé | `disabled`, `aria-disabled` | fond creux, texte `--text-3` (4,5:1 gardé), curseur interdit |
| Chargement | `aria-busy="true"` | libellé masqué à l'écran mais lu, cercle qui tourne **au plus 6 s** (8 tours), statique sous mouvement réduit |
| Erreur | `aria-invalid="true"` | bordure et halo de 1 px `--erreur`, message avec icône relié par `aria-describedby` |
| Succès | `.cc-field__ok`, `.cc-verdict--succes` | coche cerclée + mot |

### 6.1 Boutons — la variante dit la fonction
| Classe | Fonction | Rendu | À faire / à éviter |
|---|---|---|---|
| `.cc-btn--primaire` | **Agir** : l'action principale de la vue | aplat d'accent d'univers, texte `--on-accent` | une seule par vue (Linear) ; jamais deux pleins côte à côte |
| `.cc-btn--secondaire` | **Explorer** : une autre voie | contour `--line-strong` (3:1) | — |
| `.cc-btn--discret` | **Continuer** : avancer dans un récit | texte d'accent, flèche qui glisse de 3 px | pour « Lire l'article », « Tout voir » |
| `.cc-btn--danger` | **Effacer** : action destructrice | contour et texte rouges, **jamais plein** | toujours une confirmation |
| `[aria-pressed]` | **Basculer** | aplat d'encre quand actif | libellé stable (« Afficher le vecteur ») |
| `--icone`, `--grand`, `--jeu`, `--bloc-mobile` | formes | 44 × 44, 52 px, 48 px en pastille, pleine largeur sous 768 px | une icône seule a un `aria-label` |

### 6.2 Champs
`.cc-field` (étiquette au-dessus, aide en `--text-3`, message d'erreur ou de succès avec icône), `.cc-input` (44 px, bordure 3:1, 16 px, variante `--mono` pour les vecteurs), `select`, `textarea`, `.cc-choix` (case ou radio natives de 20 px, `accent-color` d'univers, étiquette de 44 px), `.cc-segment` (choix segmenté de 2 à 5 options courtes, utilisé par l'outil Vulnérabilités en mode simple). **À éviter** : l'indication dans le seul `placeholder` ; une erreur avant la première saisie.

### 6.3 Cartes — trois natures, volontairement différentes
| Carte | Univers | Anatomie | Pourquoi |
|---|---|---|---|
| `.cc-card-edito` | Comprendre | **pas de boîte** : un filet d'encre en haut, surtitre (format · thème), titre en serif, chapô sur 3 lignes, ligne de méta (niveau, durée) ; figure facultative ; variante `--une` (figure à côté, titre en H2) | une table des matières de magazine, pas un mur de tuiles (Stanford : catégorie + titre + phrase + durée) |
| `.cc-card-outil` | Pratiquer | **surface d'interface** : aperçu fidèle et fictif de l'outil en tête (teinte d'univers), nom, ce qu'on obtient, pied « niveau · Rien n'est envoyé · Ouvrir → » | montrer l'outil plutôt qu'une métaphore (Linear) |
| `.cc-card-jeu` | Pratiquer | **petit environnement** : fond vert-gris, décor en 16/9, titre en Inter 700, méta (niveau, durée, joueurs), pastille « Jouer » | un jeu est un lieu où l'on entre |

Une carte = un seul lien (toute la surface cliquable, un seul nom lu), focus sur la carte entière. **À éviter** : plus de deux liens par carte (Apple), un badge par information, la même carte pour un article et un outil.

### 6.4 Niveau et métadonnées
`.cc-niveau` : le mot (« Débutant », « Intermédiaire », « Avancé ») et trois repères (1, 2 ou 3 pleins). `.cc-meta` : éléments séparés par « · » en `--text-3`. Ordre fixe : format, thème, niveau, durée, joueurs. **À éviter** : la pile de puces colorées de la v2.

### 6.5 Navigation (P-5)
- **Barre du haut** `.cc-topbar` (64 px, collante, fond `--bg` plein, filet en bas ; aucun flou ni transparence) : marque en Instrument Serif · **Comprendre** · **Pratiquer** · **Aide** · (espace) · recherche `Ctrl K` · langue · thème. L'univers courant est souligné de son accent (`aria-current="page"`).
- **Panneau d'univers** `.cc-panneau` : sous la barre, **deux colonnes au plus** (à gauche le nom de l'univers, une phrase et « Tout voir » ; à droite 4 entrées en grille 2 × 2, chacune titre + une ligne). S'ouvre en 200 ms (glissé de 8 px + fondu), se ferme à Échap et au clic dehors, focus rendu au bouton.
- **Tiroir mobile** `.cc-tiroir` (sous 1 024 px) : listes simples par univers, Aide en bas, voile `--voile`.
- **Menu** `.cc-menu` (thème, langue) : `menuitemradio`, choix marqué d'une coche et d'un gras.
- **Fil d'Ariane** `.cc-ariane` : barres obliques en `--line-strong`, page courante en `--text` avec `aria-current`.
**À éviter** : méga-menu à colonnes multiples, recherche reléguée au pied de page (Stanford), barre transparente sur une image.

### 6.6 Modale, infobulle, notifications
- **Modale** `.cc-modale` (élément `dialog`, 560 px au plus, en-tête, corps, pied ; voile `--voile`) : pour une confirmation destructrice ou un détail court. Entrée : fondu + 8 px + échelle 0,98 en 200 ms.
- **Infobulle** `.cc-tip` : au survol **et** au focus, 240 px au plus, jamais seule porteuse d'une information nécessaire.
- **Notification en ligne** `.cc-notice` (info, succès, alerte, erreur) : filet de 4 px à gauche, icône, **mot en gras** puis phrase.
- **Toast** `.cc-toast` dans une zone `role="status"` en bas : confirmation d'une action (« Résumé copié »), sans bouton dedans.

### 6.7 Onglets, filtres, divulgation
- **Onglets** `.cc-tabs` : soulignement de 2 px qui s'étend (200 ms), flèches gauche/droite, Début, Fin ; panneaux `tabpanel`.
- **Filtres** `.cc-filtre` : pastilles à bascule (`aria-pressed`) avec compteur ; choisi = aplat d'encre **et** coche.
- **Divulgation** `.cc-details` (`details/summary`) : « + » qui tourne en « × » ; pour les options avancées et les réponses.

### 6.8 Briques d'article (modèle façon MDN)
Fiche d'identité `.cc-fiche` (niveau, durée, thème, mise à jour) ; objectifs `.cc-objectifs` (« Vous saurez », verbes d'action, surface d'univers) ; sommaire `.cc-toc` (H2 seulement, collant, section courante marquée d'un trait d'accent) ; **progression de lecture** `.cc-lecture` (ligne de 2 px liée au défilement en CSS seul, `animation-timeline: scroll()` ; absente si le navigateur ne sait pas) ; étapes de parcours `.cc-etapes` (« Étape 2 sur 7 » écrit + segments) ; barre déterminée `.cc-barre` ; « L'essentiel » `.cc-essentiel` (filet d'accent, pas de boîte) ; « Essayez » `.cc-essayez` (surface vert-gris, un bouton vers Pratiquer) ; Précédent / Suivant `.cc-pager`.

### 6.9 Verdict, états vides, chargement, tableau
`.cc-verdict` : le **mot** d'abord (« Urgence », 20-24 px, 700), l'icône, puis le délai, puis le pourquoi (filet de 6 px à gauche). `.cc-vide` (cadre pointillé, une phrase, une action). `.cc-chargement` (texte + cercle borné). `.cc-table` (chiffres tabulaires, filets).

## 7. Icônes

**Une seule famille**, dessinée pour le site : grille de 24, **trait de 1,5**, extrémités et angles arrondis, aucun remplissage ; **20 px** dans l'interface (`--icone`), 24 px pour les verdicts (`--icone-lg`), couleur `currentColor`. Jeu de base dans `v3/kit.js` : flèches, bas, loupe, menu, fermer, coche, info, alerte, erreur, succès, soleil, lune, auto, langue, livre, réglages (outil), sablier (jeu), horloge, aide.
**À faire** : toujours avec un libellé visible, ou un `aria-label` si l'icône est seule ; `aria-hidden="true"` sinon. **À éviter** : cadenas, bouclier, capuche, crâne, code binaire ; mélanger trait et plein ; une icône décorative devant chaque titre.

## 8. Direction d'illustration

**Rôle.** Expliquer ou situer, jamais décorer. **Raison.** La mission demande des illustrations originales ; les 41 isométriques v1 ne sont plus affichées (P-2 : supprimées au lot 4). SVG en ligne, au trait (1,5 px), couleurs prises dans les jetons (`--text`, `--u-accent`, `--u-2`, `--surface`) : **elles changent de thème avec la page** et pèsent quelques kilo-octets.

| Univers | Langage | Règles |
|---|---|---|
| Comprendre | **schémas et compositions abstraites au trait** : feuillets, lignes de texte, soulignés, fils pointillés, cercles d'annotation | une idée par image ; un seul accent ; jamais de personnage générique |
| Pratiquer | **représentations d'interface réalistes et fictives** : champs, choix segmentés, réglettes, listes, verdicts | fidèles à l'outil réel ; données fictives (`.example`) ; pas de faux navigateur ni de terminal vert |
| Jeux | **environnements dédiés** : un décor par jeu (boîte de réception, salle d'incident, réseau à câbler…) sur la surface vert-gris | lisible en petit ; l'élément à trouver ressort par la forme **et** l'accent |

**Trois exemples (réalisés dans la proposition visuelle).**
1. **« De la page à l'interface »** (hero de l'accueil) : une page de texte dont une ligne est surlignée de bleu secondaire ; un fil pointillé part de cette ligne et rejoint un petit panneau d'interface (champ, choix segmenté, coche cerclée). Il dit la promesse du site : comprendre, puis pratiquer. Les traits se dessinent une fois à l'arrivée.
2. **« Lire entre les lignes »** (entrée Comprendre) : trois feuillets légèrement décalés, une ligne soulignée de bleu renvoie par un fil pointillé à une note en marge (un point d'interrogation cerclé). Il dit la lecture attentive.
3. **« Banc d'essai »** (entrée Pratiquer) : trois panneaux d'interface superposés — un formulaire avec choix segmenté, une réglette de priorité dont le curseur est posé, une file dont une ligne ressort par un fond et un point d'accent. Il dit l'outil, pas une métaphore.
(Plus un schéma d'article : « le lien affiché et l'adresse réelle », avec l'adresse fictive révélée au survol.)

**À éviter** : isométrie décorative, personnages en capuche, cadenas, globes connectés, pluie de code, lueurs, 3D décorative.

## 9. Mouvement

**Rôle.** Montrer une relation (d'où vient ce qui s'ouvre, ce qui vient de changer, où l'on va). **Raison.** Mission : motion fonctionnel, transform et opacity, View Transitions avec repli, IntersectionObserver, `prefers-reduced-motion`, durées courtes, ni parallaxe ni animation infinie. Benchmark : Linear et Apple (retenue, image de départ statique), piège n° 1 (le site-vitrine primé).

### 9.1 Durées et courbes
| Jeton | Valeur | Emploi |
|---|---|---|
| `--d-micro` | 120 ms | survol, appui, couleur |
| `--d-court` | 200 ms | menus, panneau d'univers, onglets, tiroir, accordéon, modale |
| `--d-moyen` | 320 ms | transition de page, révélation, arrivée d'un verdict |
| `--d-entree` | 560 ms | durée d'**un** élément de l'entrée du hero |
| `--d-decalage` | 70 ms | décalage entre deux éléments d'une entrée |
| `--ease-sortie` | `cubic-bezier(.2, .7, .2, 1)` | entrées, ouvertures (décélère) |
| `--ease-entree` | `cubic-bezier(.4, 0, 1, 1)` | sorties, fermetures (accélère) |
| `--ease-standard` | `cubic-bezier(.4, 0, .2, 1)` | changements d'état |
| `--deplacement` | 12 px | amplitude maximale d'une entrée |

Propriétés animées : **`transform` et `opacity`** seulement (plus `stroke-dashoffset` pour le tracé d'une illustration et `clip-path` pour le rideau d'univers), vérifié par le contrôle. Aucune durée au-delà de 600 ms ; aucune animation infinie (le cercle de chargement s'arrête après 8 tours).

### 9.2 Chorégraphie d'entrée du hero (accueil)
Une seule fois, au premier affichage : 0 ms surtitre → 70 ms première ligne du titre → 140 ms seconde ligne (en accent) → 210 ms chapô → 280 ms boutons ; chaque élément monte de 12 px et apparaît en 560 ms (`.cc-entree`, variable `--i`). En parallèle, l'illustration **se trace** (`.cc-trace`, 1 120 ms, traits décalés), puis reste immobile. Fin complète avant 1,4 s. L'état final est l'état sans animation : rien n'est caché si l'animation ne joue pas.

### 9.3 Transitions de page et entre univers
`v3/motion.js`, `CYMotion.transition(miseAJour, {type})` :
- **API View Transitions** si `document.startViewTransition` existe : l'attribut `html[data-vt="v3-page"]` (ou `"v3-univers"`) active les règles `::view-transition-*` de `components.css` — page : l'ancienne vue s'efface en 160 ms, la nouvelle monte de 8 px en 320 ms ; **univers** (Comprendre ↔ Pratiquer) : la nouvelle vue s'ouvre en **rideau** de haut en bas en 400 ms. L'attribut est retiré à la fin : les transitions actuelles du site (`style.css`) ne sont pas touchées.
- **Repli** sans l'API : la vue change, puis un fondu de 320 ms sur la zone principale (`.cc-fondu`).
- **Mouvement réduit** : la vue change, rien d'autre.
Branchement dans le routeur d'`app.js` au lot 3 (aujourd'hui `draw()` appelle déjà `startViewTransition`).

### 9.4 Révélations au défilement
`CYMotion.reveal(racine)` : seuls les blocs marqués `data-reveal` **situés sous l'écran au chargement** sont mis en attente (`.cc-reveal-attente`), puis révélés en 320 ms (fondu + 12 px) quand ils entrent (IntersectionObserver, marge −8 %). Garde-fous : sans script, sans l'API ou sous mouvement réduit, **tout est visible** ; un bloc qui reçoit le focus est révélé tout de suite ; tout est révélé avant impression ; **jamais sur le texte de lecture ni sur un résultat** (seulement des groupes de cartes, des figures, des bandeaux). Cette règle précise V3-03 (voir V3-13).

### 9.5 Micro-interactions
Flèche des liens d'action qui glisse de 3 px ; soulignement d'onglet qui s'étend ; « + » de divulgation qui tourne ; chevron du panneau qui pivote ; carte de jeu dont le décor monte de 2 px ; verdict neuf qui arrive en 320 ms ; barre déterminée qui se remplit (`scaleX`).

### 9.6 `prefers-reduced-motion: reduce`
Toutes les durées valent 0 et le déplacement 0 (`tokens.css`) ; `base.css` force `animation-duration` et `transition-duration` à 0 dans `.v3` ; `components.css` coupe entrées, tracés, panneaux, toasts, verdicts, transitions de page et met les blocs en attente dans leur état final ; `motion.js` ne lance ni View Transition, ni fondu, ni révélation, et révèle tout si la préférence change en cours de visite.
**À éviter** : parallaxe, défilement détourné, compteurs animés depuis zéro (Stanford), vidéo de fond, curseur personnalisé, écran d'intro.

## 10. Responsive

| Point | Largeur | Recomposition |
|---|---|---|
| Mobile | < 768 px (cible 360-430) | une colonne dans l'ordre de lecture ; barre : marque, recherche (icône), langue, thème, menu ; tiroir ; boutons principaux en pleine largeur possible ; verdict d'outil **au-dessus** des questions ; décisions de jeu collées en bas |
| Tablette | 768-1 023 px | grilles à 2 colonnes (cartes, portes d'univers) ; toujours le tiroir ; sommaire d'article replié dans « Dans cet article » |
| Ordinateur | 1 024-1 279 px | barre complète avec Comprendre / Pratiquer / Aide ; panneau d'univers ; grilles 12 colonnes et asymétries 7/5 ; article à trois colonnes (arbre 232, lecture 680, sommaire 232) |
| Grand écran | ≥ 1 280 px (1 440) | mêmes compositions, conteneur `--w-large` 1 360 px pour les héros, marges qui grandissent ; jamais de ligne de lecture plus longue |

Les tailles de texte et les espaces de section sont **fluides** (clamp) entre 360 et 1 440 px : pas de saut brutal aux points de rupture. Les cibles restent de 44 px à toutes les tailles.

## 11. Accessibilité (WCAG 2.2 AA)

- **Contrastes** : 312 calculs, tous AA (§ 2.4) ; texte jamais sous 4,5:1, contrôles et focus jamais sous 3:1.
- **Focus visible** (2.4.7) : anneau de 3 px `--focus`, décalé de 2 px, jamais `outline: none` sans remplacement ; **jamais masqué** par la barre collante (2.4.11) : `scroll-margin-block-start` = hauteur de barre + 24 px sur toute cible.
- **Cibles** (2.5.8) : 44 px minimum partout, 48 px pour les actions de jeu ; l'étiquette d'une case ou d'un radio fait la cible.
- **Ordre de lecture** : le DOM suit l'ordre visuel ; les asymétries et la remontée du verdict sur mobile passent par la grille (`order` seulement pour le verdict, qui reste annoncé dans une région `aria-live` au lot 6) ; un seul `h1`, pas de saut de niveau.
- **Couleur jamais seule** (1.4.1) : mot + icône pour chaque état ; sélection = aplat **et** coche ou trait.
- **Couleurs forcées** (`forced-colors: active`) : bordures `CanvasText` sur tout composant dont la forme venait de la couleur, sélection en `Highlight`, focus en `Highlight`, liens en `LinkText`.
- **Contraste renforcé** (`prefers-contrast: more`) : textes secondaires passés à `--text`, filets à `--line-strong`, ombres retirées, bordures de 2 px. Pas de quatrième thème « contraste élevé » (P-1).
- **Mouvement** : § 9.6. **Sans script** : tout le contenu reste visible.
- **Lien d'évitement** `.cc-skip` (contenu, et recherche au lot 3) ; `.cc-sr` pour le texte réservé aux lecteurs d'écran.

## 12. Ce qui reste à faire (lots suivants)

Brancher les jetons V3 dans la coque et `theme.js` (thème Terminal → Sombre, couleurs de barre du navigateur `#F7F6F2` et `#12161F`), retirer `data-space` au profit de `data-univers`, remplacer `qa/f1-check.mjs` (lot 3) ; illustrations définitives et suppression des 41 isométriques (lot 4) ; captures réelles, lecteur d'écran et Core Web Vitals (définition de « fini »).

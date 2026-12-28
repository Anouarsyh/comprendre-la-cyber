#!/usr/bin/env bash
# Lance tous les contrôles de qa/ puis les tests unitaires de tests/.
# Phase 2 (25 déc. 2026) : p2-jeux-check.mjs (trois prototypes de jeux) ajouté.
# Phase 3 (25 déc. 2026) : p3-nav-check.mjs (barre latérale, barre du bas, deux catégories de jeux, vignettes, alias, poids) ajouté.
# Phase 3, partie 3 (25 déc. 2026) : p3-outils-check.mjs (à quoi sert chaque outil, exemple, résultat expliqué, tri par situation, poids) ajouté.
# Phase 3, partie 4 (25 déc. 2026) : p3-jeux-check.mjs (Lumi, Faisceau, Cellule de crise : chargement, catégories, clavier, tactile, pause, records, simulations, poids) ajouté.
# Phase 4 (26 déc. 2026) : p4-monde-check.mjs (globe animé de l'accueil, Cyber Atlas en 4 séquences, déclinaisons des en-têtes, moteur, budget) ajouté.
# Phase 4, outils animés (26 déc. 2026) : p4-outils-check.mjs (mini-animations des outils, résultat animé, affichage, vignettes, couvertures, calculs identiques, budget) ajouté.
# Phase 4, jeux avancés (27 déc. 2026) : p4-jeux-check.mjs (écrans-titres animés, « Jouer », HUD unifié, écran de fin, vignettes vivantes, règles et données intactes, budget) ajouté.
# Phase 5, vignettes animées (27 déc. 2026) : p5-outils-check.mjs et p5-jeux-check.mjs (une illustration animée par outil et par jeu, poids, mouvement réduit, aucune source externe) ajoutés.
# Phase 7, couvertures animées (27 déc. 2026) : p7-couvertures-check.mjs (une couverture animée par article et par fiche, branchement FR et EN, textes intacts, poids) ajouté.
# Phase 8, cohérence (27 déc. 2026) : p8-coherence-check.mjs (thème avant rendu, coque et marquage sur toutes les routes, pictogrammes du menu, page introuvable et 404, couverture sur téléphone, feuilles sans effet de bord, libellés, poids) ajouté.
# Phase 9, en-têtes (27 déc. 2026) : p9-entetes-check.mjs (en-tête V3 de À propos, Contact, Mentions légales, Confidentialité, page introuvable et 404.html ; textes identiques à b917e541 ; feuilles ; poids) ajouté.
# Phase 6, maison (27 déc. 2026) : p6-maison-check.mjs (nouveau jeu « Ma maison numérique » : branchement FR et EN, partie jouée par un robot, clavier, mouvement réduit, record, vignette, pages statiques dans une copie jetable, poids) ajouté.
# Phase 6, renforts (27 déc. 2026) : p6-renforts-check.mjs (histogramme de fréquence de la Roue de César, exercice « Masque de sous-réseau » de Bits à bits, règles d'origine rejouées, stockage déclaré, poids) ajouté.
# Usage : bash qa/all.sh [dossier du site]   (par défaut : la racine du dépôt)
# Prérequis : `npm ci` à la racine du dépôt (jsdom, version exacte de package-lock.json).
# Code de sortie : 0 si tout passe, 1 sinon. Aucune requête réseau : les pages sont rendues dans jsdom, hors ligne.
set -u
REPO="$(cd "$(dirname "$0")/.." && pwd)"
SITE="$(cd "${1:-$REPO}" && pwd)"
fail=0
for t in run nocom-check2 email-check pc-check quiz-check articles-check pwa-check r1-check r3-check r4-check r5-check r5b-check r6-check r7-check r8-check f1-check f2-check f3-check f3b-check f4-check f5-check f6-check apercu-check lot0bis-check jeux1-check jeux2-check jeux3-check reseau-check lot0-check cas-check f7-check v3-tokens-check v3-shell-check v3-accueil-check v3-contenus-check v3-outils-check p2-atlas-check p2-jeux-check p3-nav-check p3-outils-check p3-jeux-check p4-monde-check p4-outils-check p4-jeux-check p5-outils-check p5-jeux-check p7-couvertures-check p8-coherence-check p9-entetes-check p6-maison-check p6-renforts-check; do
  out="$(node "$REPO/qa/$t.mjs" "$SITE" 2>&1)"; rc=$?
  echo "$t (rc=$rc) : $(printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -1)"
  if [ "$rc" -ne 0 ]; then fail=1; printf '%s\n' "$out" | grep -E '^(✗|.*Error)' | head -20; fi
done
for f in "$SITE"/tests/*.test.mjs; do
  out="$(cd "$SITE" && node "$f" 2>&1)"; rc=$?
  echo "$(basename "$f") (rc=$rc) : $(printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -1)"
  if [ "$rc" -ne 0 ]; then fail=1; printf '%s\n' "$out" | tail -20; fi
done
if [ "$fail" -ne 0 ]; then echo "✗ au moins un contrôle a échoué"; exit 1; fi
echo "✓ tous les contrôles passent"

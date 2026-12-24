# Phase 2 — enrichissement artistique, motion design et jeux

Branche : `phase2/cyber-atlas-ays-games`
Base : `redesign/experience-v3`
Périmètre : consolider la V3 sans recommencer les lots déjà réalisés.

## Objectifs de cette branche

1. **Accueil — Cyber Atlas** : scène éditoriale illustrée qui raconte quatre territoires du monde numérique. Sur desktop, le visuel reste ancré pendant que les quatre chapitres défilent. Le tracé des connexions et la progression s'adaptent à la position de défilement. Sur mobile, la scène redevient un visuel intégré au flux.
2. **Illustration locale** : illustration vectorielle originale dans `images/v3/cyber-atlas.svg`, sans requête externe.
3. **Signature AYS** : monogramme SVG dans l'en-tête et le pied de page, à côté du nom du site, sans remplacer la marque « Comprendre la cyber ».
4. **Jeux de détente** : accès direct depuis l'accueil et section indépendante dans Pratiquer, avec les quatre jeux de détente existants (Morpion, Serpent de données, Casse-code et Mémoire sécurité). Ils ne doivent plus être perdus dans une longue liste.
5. **Accessibilité** : chapitres toujours lisibles, état actif exposé, progression discrète, clavier utilisable et mouvement réduit respecté.
6. **Partage des assets** : les illustrations de détente sont centralisées dans `v3/visuels.js` pour garder le même langage graphique sur l'accueil et dans Pratiquer.

## Décisions de conception

- Pas de GSAP, Lottie ou Three.js ajouté pour cette scène.
- Le mouvement est piloté par un seul écouteur de scroll passif, regroupé sur `requestAnimationFrame`.
- Les traits SVG utilisent `stroke-dashoffset`; le scroll ne modifie pas la mise en page.
- L'illustration est un SVG local : pas de CDN, de tracker ou de requête vers un service tiers.
- La scène est une seule séquence narrative, pas une succession de cartes animées.
- Le mobile ne force pas une mise en page sticky difficile à utiliser.
- Les jeux de détente conservent leurs mécaniques et leurs données ; la phase 2 améliore d'abord leur visibilité et leur présentation.

## Points à valider dans un navigateur

- Défilement lent, rapide et retour vers le haut.
- Chargement direct de `#accueil`, puis navigation vers une autre route et retour.
- Changement FR / EN pendant que l'accueil est ouvert.
- Écran 360, 390, 768, 1280 et 1440 px.
- Clair et sombre.
- `prefers-reduced-motion: reduce`.
- Pas de clignotement ni de contenu masqué.
- Vérifier que les quatre jeux de détente sont visibles sans devoir parcourir les jeux pédagogiques.

## Limites connues

Ce lot ne transforme pas encore les mécaniques des quatre jeux. Il rend leur catégorie distincte et prépare une refonte de leur expérience. Les trois lots suivants restent à travailler : refonte individuelle des jeux, refonte individuelle des outils, revue visuelle navigateur et Core Web Vitals.

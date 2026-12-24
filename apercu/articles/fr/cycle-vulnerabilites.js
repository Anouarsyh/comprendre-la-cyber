/* articles/fr/cycle-vulnerabilites.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['cycle-vulnerabilites'] = `
<p>Une vulnérabilité est une faiblesse dans un logiciel, une configuration ou un processus, qu’un attaquant peut exploiter. Chaque année, des dizaines de milliers de nouvelles vulnérabilités sont publiées sous un identifiant CVE. Aucune équipe ne peut tout corriger tout de suite. La vraie question n’est donc pas « avons-nous des failles ? » mais « corrigeons-nous les bonnes, assez vite ? ». La réponse tient en une boucle de six étapes.</p>
<h2>1. Inventaire : on ne protège pas ce qu’on ne connaît pas</h2>
<p>Tout commence par la liste des actifs : serveurs, postes de travail, applications, équipements réseau, services cloud. Pour chacun, on note qui en est responsable et à quel point il est critique pour l’activité. Un serveur oublié, jamais mis à jour, est souvent la porte d’entrée d’une attaque.</p>
<h2>2. Découverte : trouver les failles</h2>
<p>Scanners de vulnérabilités, bulletins de sécurité des éditeurs, tests d’intrusion, signalements de chercheurs : toutes ces sources alimentent une liste unique, sans doublons. L’objectif est d’avoir une vue régulière, pas une photo une fois par an.</p>
<h2>3. Priorisation : la vraie compétence</h2>
<p>Le score CVSS, noté de 0 à 10 (version 4.0 depuis fin 2023), mesure la gravité technique d’une faille, pas le risque pour <em>votre</em> organisation. Pour prioriser, on ajoute trois questions :</p>
<ul>
<li><strong>Est-elle exploitée ?</strong> Le catalogue KEV (<em>Known Exploited Vulnerabilities</em>) de l’agence américaine CISA recense les failles dont l’exploitation réelle est avérée. Le score EPSS, publié par le FIRST, estime la probabilité qu’une faille soit exploitée dans les 30 prochains jours.</li>
<li><strong>Est-elle exposée ?</strong> Une faille sur un service accessible depuis Internet passe avant la même faille sur un serveur isolé.</li>
<li><strong>L’actif est-il critique ?</strong> Le serveur de paie n’a pas le même poids que la machine de test.</li>
</ul>
<h2>4. Remédiation : corriger, contourner ou assumer</h2>
<p>On applique le correctif quand c’est possible. Sinon, on réduit le risque autrement : désactiver un service, filtrer un accès, isoler une machine. Si l’on décide de ne rien faire, la décision est écrite, signée par le responsable de l’actif et revue à date fixe : c’est une acceptation du risque, pas un oubli.</p>
<h2>5. Vérification : faire confiance, mais contrôler</h2>
<p>Un ticket fermé ne prouve pas qu’une faille a disparu : le correctif a pu échouer, ou ne s’appliquer qu’à une partie des machines. On relance un scan ou un test ciblé pour le confirmer.</p>
<h2>6. Pilotage : apprendre de la boucle</h2>
<p>Quelques indicateurs suffisent : délai moyen de correction par niveau de priorité, part des failles corrigées dans les délais, nombre de failles critiques ouvertes depuis plus de 30 jours. Ils montrent où la boucle coince et nourrissent le tour suivant.</p>
<blockquote>Erreur fréquente : traiter toutes les failles « critiques » au score CVSS de la même façon. Une faille notée 9 sur un serveur isolé peut passer après ; une faille notée 7, exploitée et exposée sur Internet, non.</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['cycle-vulnerabilites'] = {"pts":["On ne protège que ce qu’on connaît : tout commence par un inventaire à jour des actifs et de leurs responsables.","La note CVSS ne suffit pas : l’exploitation réelle, l’exposition et la criticité de l’actif décident de la vraie priorité.","Une faille n’est fermée que lorsqu’un nouveau scan prouve qu’elle a disparu, et le délai réel se mesure chaque mois."],"src":["NIST SP 800-40 rév. 4 (2022) : guide de planification de la gestion des correctifs en entreprise.","FIRST, spécification CVSS v4.0 (2023) : comment se calcule la note de gravité.","CISA, catalogue « Known Exploited Vulnerabilities » (KEV) : les failles dont l’exploitation est avérée.","FIRST, modèle EPSS : la probabilité qu’une faille soit exploitée dans les 30 jours."]};

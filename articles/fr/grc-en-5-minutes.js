/* articles/fr/grc-en-5-minutes.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['grc-en-5-minutes'] = `
<p>Derrière le sigle GRC se cachent trois questions que toute organisation, même une petite entreprise de dix personnes, doit savoir trancher : qui décide, qu’est-ce qui peut mal tourner, et quelles règles faut-il respecter ?</p>
<h2>Gouvernance : qui décide ?</h2>
<p>La gouvernance fixe le cadre : qui est responsable de la sécurité, avec quel budget, quelles politiques (mots de passe, sauvegardes, accès, usage des outils d’IA), et comment la direction suit le sujet. Sans gouvernance, la sécurité reste l’affaire d’une seule personne technique, qui n’a pas le pouvoir d’arbitrer.</p>
<h2>Risque : qu’est-ce qui peut mal tourner ?</h2>
<p>Un risque se décrit en une phrase : <em>une menace</em> exploite <em>une faiblesse</em> sur <em>un actif</em>, avec <em>un impact</em>. Exemple : « un rançongiciel chiffre le serveur de fichiers faute de sauvegarde hors ligne, et l’activité s’arrête une semaine ».</p>
<p>On l’évalue souvent en multipliant la probabilité par l’impact, chacun noté de 1 à 5. Puis on choisit l’une des quatre options classiques de traitement, issues de la norme ISO/IEC 27005 :</p>
<ul>
<li><strong>Réduire</strong> : ajouter une mesure (sauvegardes, authentification forte…).</li>
<li><strong>Transférer</strong> : assurance, clause contractuelle avec un prestataire. Attention : on partage les conséquences financières, mais la responsabilité reste chez vous.</li>
<li><strong>Éviter</strong> : arrêter l’activité ou le service à l’origine du risque.</li>
<li><strong>Accepter</strong> : en connaissance de cause, par écrit.</li>
</ul>
<h2>Conformité : quelles règles s’appliquent ?</h2>
<p>Ce sont les obligations légales, réglementaires et contractuelles ; elles varient selon le pays et le secteur. Au Maroc, par exemple, deux textes reviennent souvent : la loi 09-08 sur la protection des données personnelles, dont le respect est contrôlé par la CNDP, et la loi 05-20 relative à la cybersécurité, dont l’autorité nationale est la DGSSI. Le RGPD européen s’applique aussi hors de l’Union, à toute organisation qui propose ses services à des personnes qui s’y trouvent ou suit leur comportement.</p>
<p>À côté des lois, des référentiels internationaux servent de cadre : ISO/IEC 27001:2022 pour le système de management de la sécurité de l’information (93 mesures de sécurité en annexe), et le NIST Cybersecurity Framework 2.0, organisé en six fonctions : gouverner, identifier, protéger, détecter, répondre, rétablir.</p>
<h2>L’outil central : le registre des risques</h2>
<p>Un simple tableau suffit pour commencer : le risque, l’actif concerné, la probabilité, l’impact, le score, le traitement choisi, le responsable et l’action prévue. Revu chaque trimestre, il devient le tableau de bord de la sécurité.</p>
<blockquote>Conformité ne veut pas dire sécurité. On peut cocher toutes les cases d’un audit et rester vulnérable. La conformité est un plancher, pas un plafond.</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['grc-en-5-minutes'] = {"pts":["La gouvernance fixe le cap et les responsabilités, la gestion des risques choisit où agir, la conformité prouve qu’on fait ce qu’on dit.","Un risque se décrit par un scénario, une probabilité, un impact et un propriétaire, pas par une impression.","Les référentiels (ISO 27001, NIST CSF) servent de carte : on les adapte à sa taille, on ne les recopie pas."],"src":["ISO/IEC 27001:2022 : exigences d’un système de management de la sécurité de l’information.","ISO/IEC 27005:2022 : recommandations pour la gestion des risques de sécurité de l’information.","NIST Cybersecurity Framework 2.0 (2024) : la fonction « Gouverner » rejoint les cinq fonctions historiques."]};

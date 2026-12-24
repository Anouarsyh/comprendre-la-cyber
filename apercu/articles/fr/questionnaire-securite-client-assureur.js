/* articles/fr/questionnaire-securite-client-assureur.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['questionnaire-securite-client-assureur'] = `
<p>De plus en plus de petites structures reçoivent ces questionnaires. Un donneur d’ordre doit vérifier la sécurité de ses fournisseurs avant de signer ou de renouveler un contrat. Un assureur veut mesurer le risque avant de couvrir les cyberattaques. La bonne nouvelle : d’un questionnaire à l’autre, ce sont presque toujours les mêmes thèmes.</p>
<h2>Pourquoi on vous le demande</h2>
<p>Votre client a ses propres obligations. La norme ISO/IEC 27001 lui demande de maîtriser la sécurité dans ses relations avec ses fournisseurs, et en Europe la directive NIS 2 range la sécurité de la chaîne d’approvisionnement parmi les mesures que les entités concernées doivent prendre. Vous faites partie de sa chaîne : votre faille peut devenir la sienne.</p>
<p>L’assureur, lui, s’en sert pour décider s’il vous couvre, à quel prix, avec quelle franchise et quelles exclusions. Vos réponses font partie du contrat.</p>
<h2>Les thèmes qui reviennent presque toujours</h2>
<ul>
<li><strong>Double authentification</strong> sur la messagerie, les accès à distance et les comptes administrateurs.</li>
<li><strong>Sauvegardes</strong> : leur fréquence, une copie hors ligne, des identifiants séparés, des restaurations testées et le temps qu’il faudrait pour tout remettre en route.</li>
<li><strong>Mises à jour</strong> : la rapidité d’application des correctifs critiques, et les systèmes que l’éditeur ne maintient plus.</li>
<li><strong>Protection des postes</strong> : antivirus ou EDR, pare-feu.</li>
<li><strong>Comptes et accès</strong> : qui est administrateur, et comment on retire les accès quand quelqu’un part.</li>
<li><strong>Plan de réponse à incident</strong> : existe-t-il, et a-t-il été testé dans les douze derniers mois ?</li>
<li><strong>Données</strong> : lesquelles vous traitez, en quelle quantité, et si elles sont chiffrées.</li>
<li><strong>Prestataires</strong> : ce qui est confié à des tiers, et comment vous les avez choisis.</li>
<li><strong>Incidents passés</strong> : avez-vous déjà subi une cyberattaque ?</li>
</ul>
<p>La liste type publiée par l’association des assureurs britanniques (ABI) reprend exactement ces thèmes : c’est un bon moyen de vous préparer avant même de recevoir le formulaire.</p>
<h2>La méthode en six étapes</h2>
<ol class="steps">
<li><div><strong>Lire tout, puis trier.</strong> Trois piles : ce que vous savez, ce qu’il faut vérifier, ce qui ne vous concerne pas.</div></li>
<li><div><strong>Trouver qui sait.</strong> Pour chaque thème, la bonne personne : votre prestataire informatique pour les sauvegardes, la personne qui gère la messagerie pour la double authentification. Ne répondez pas de mémoire.</div></li>
<li><div><strong>Vérifier avant de cocher.</strong> Ouvrez la console, regardez les réglages, testez une restauration. « Oui » veut dire : en place aujourd’hui, pour tous les comptes ou toutes les machines concernés.</div></li>
<li><div><strong>Répondre précisément.</strong> Oui, partiel, non ou non applicable, avec une phrase de contexte. Par exemple : « Partiel : double authentification active sur la messagerie, pas encore sur le logiciel de comptabilité. »</div></li>
<li><div><strong>Joindre des preuves sans exposer de secret.</strong> Une politique d’une page, une capture d’écran d’un réglage, une attestation de votre prestataire. Jamais de mot de passe, d’export complet de configuration ni de schéma détaillé de votre réseau.</div></li>
<li><div><strong>Garder une copie datée.</strong> Vos réponses et les pièces jointes, rangées au même endroit : elles serviront au prochain questionnaire et au renouvellement.</div></li>
</ol>
<h2>Ne jamais enjoliver</h2>
<p>Face à un assureur, vos déclarations vous engagent. En France, par exemple, le Code des assurances oblige à répondre exactement aux questions posées : une fausse déclaration intentionnelle peut entraîner la nullité du contrat, et une inexactitude involontaire peut réduire l’indemnité. Les règles sont proches dans beaucoup de pays. Le jour d’un sinistre, l’expert vérifiera si la double authentification était bien active.</p>
<p>Face à un client, une réponse peut devenir une clause du contrat. Si un audit montre plus tard un écart, c’est la confiance qui en pâtit, bien plus qu’un « non » honnête.</p>
<h2>Un « non » bien présenté</h2>
<p>Un « non » accompagné d’une date et d’un responsable vaut mieux qu’un faux « oui » : « Non. Déploiement prévu d’ici le 31 mars, sous la responsabilité de la direction. » Beaucoup de clients et d’assureurs acceptent un plan d’action crédible.</p>
<p>Trois mesures débloquent le plus souvent la situation, et une petite structure peut souvent les mettre en place en quelques semaines :</p>
<ul>
<li>la double authentification sur la messagerie et les accès à distance ;</li>
<li>une sauvegarde hors ligne, avec une restauration testée ;</li>
<li>des correctifs critiques appliqués rapidement, et un plan pour les systèmes qui ne sont plus maintenus.</li>
</ul>
<h2>Préparer le prochain questionnaire</h2>
<p>Constituez un dossier réutilisable : une page qui présente votre sécurité, vos réponses types, vos preuves datées, relus tous les six mois. Il existe aussi des questionnaires standards, comme le CAIQ de la Cloud Security Alliance (261 questions fermées dans sa version 4, pensé pour les fournisseurs de services cloud) ou le SIG de Shared Assessments. Savoir qu’ils existent aide à reconnaître les questions, même quand le client a fabriqué son propre formulaire.</p>
<blockquote>Un questionnaire n’est pas un examen à réussir : c’est une photo honnête de votre sécurité, et la liste de ce qu’il reste à faire.</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['questionnaire-securite-client-assureur'] = {"pts":["Clients et assureurs posent presque toujours les mêmes questions : double authentification, sauvegardes hors ligne testées, correctifs, plan d’incident, prestataires.","Vérifiez avant de cocher et joignez des preuves sans secret : un « oui » engage, surtout devant un assureur.","Un « non » avec une date et un responsable vaut mieux qu’un faux « oui », et devient votre plan d’action."],"src":["Association of British Insurers (ABI), « Buying cyber insurance » : liste type des questions posées par les assureurs avant de couvrir le risque cyber.","Directive (UE) 2022/2555 (NIS 2), article 21, paragraphe 2, point d) : sécurité de la chaîne d’approvisionnement.","ISO/IEC 27001:2022, annexe A, mesures 5.19 à 5.22 : sécurité de l’information dans les relations avec les fournisseurs.","Code des assurances (France), articles L113-2, L113-8 et L113-9 : obligation de déclaration exacte, fausse déclaration intentionnelle et inexactitude non intentionnelle.","Cloud Security Alliance, « What is CAIQ? » : le questionnaire CAIQ v4, 261 questions liées à la Cloud Controls Matrix."]};

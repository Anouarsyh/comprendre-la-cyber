/* articles/fr/reperer-phishing.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['reperer-phishing'] = `
<p>Le phishing (ou hameçonnage) consiste à se faire passer pour quelqu’un de confiance (banque, transporteur, collègue) pour obtenir un mot de passe, un paiement ou l’ouverture d’un fichier piégé. Il arrive par email, mais aussi par SMS, messagerie ou QR code. Voici la routine avant de cliquer.</p>
<h2>Les six vérifications</h2>
<ol class="steps">
<li><div><strong>L’expéditeur.</strong> Regardez l’adresse complète, pas seulement le nom affiché. Une lettre changée (« entreprlse » au lieu d’« entreprise ») ou un domaine rallongé (« banque-verification… ») doit alerter.</div></li>
<li><div><strong>L’urgence.</strong> « Votre compte sera suspendu dans 24 h », « réponse immédiate exigée » : la pression sert à vous empêcher de réfléchir.</div></li>
<li><div><strong>Le lien.</strong> Survolez-le (ou faites un appui long sur mobile) pour voir la vraie adresse. Un QR code n’est qu’un lien caché. Dans le doute, passez par l’application ou le site que vous connaissez déjà.</div></li>
<li><div><strong>La pièce jointe.</strong> Une facture inattendue, un fichier .html, .zip ou .iso, ou un document qui demande d’« activer le contenu » sont des signaux classiques.</div></li>
<li><div><strong>La demande.</strong> Mot de passe, code reçu par SMS, virement urgent et confidentiel, changement de coordonnées bancaires : aucune organisation sérieuse ne vous les demande par email.</div></li>
<li><div><strong>La vérification.</strong> En cas de doute, contactez la personne par un autre canal, avec un numéro que vous avez déjà, pas celui du message.</div></li>
</ol>
<h2>Et les fautes d’orthographe ?</h2>
<p>C’était un bon indice. Avec les outils d’IA, les messages frauduleux sont désormais souvent bien écrits, parfois personnalisés avec votre nom. Fiez-vous plutôt à la demande et au contexte.</p>
<h2>J’ai cliqué, que faire ?</h2>
<p>Pas de panique, mais pas de silence non plus. Mot de passe saisi ? Changez-le tout de suite, sur le vrai site et partout où il est réutilisé, et activez la double authentification. Pièce jointe ouverte ? Déconnectez l’appareil du réseau. Numéro de carte ou code donné ? Appelez votre banque sans attendre et faites opposition. Et prévenez votre service informatique : plus l’alerte est rapide, plus les dégâts sont limités.</p>
<blockquote>Le bon réflexe n’est pas de tout deviner, mais de ralentir : un message qui vous presse mérite toujours une vérification par un autre canal.</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['reperer-phishing'] = {"pts":["Un email piégé joue presque toujours sur l’urgence, la peur ou l’appât du gain.","L’adresse réelle de l’expéditeur et la destination du lien comptent plus que le logo et la mise en page.","En cas de doute, on vérifie par un autre canal connu, et on signale le message plutôt que de le supprimer en silence."],"src":["Cybermalveillance.gouv.fr : fiche réflexe sur l’hameçonnage.","CISA, NSA, FBI et MS-ISAC, « Phishing Guidance: Stopping the Attack Cycle at Phase One » (2023).","FTC (autorité américaine de protection des consommateurs), « How To Recognize and Avoid Phishing Scams » : les signes d’un message piégé et la vérification par un canal connu."]};

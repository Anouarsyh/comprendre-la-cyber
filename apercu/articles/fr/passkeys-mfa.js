/* articles/fr/passkeys-mfa.js · corps de l'article, « L'essentiel » et sources (textes inchangés), sortis de data.js et extras.js au lot 5 de la V3 (V3-24) ; chargé avec sa route ou par la recherche (lazy.js). */
(globalThis.CORPS = globalThis.CORPS || {fr: {}, en: {}, ids: {}}).fr['passkeys-mfa'] = `
<p>La double authentification (MFA, pour authentification multifacteur) a fait reculer le vol de comptes : un mot de passe seul ne suffit plus. Mais les attaquants se sont adaptés. Les kits de phishing les plus répandus ne volent plus seulement le mot de passe : ils récupèrent aussi le code à usage unique, et même la session déjà ouverte.</p>
<h2>Comment un code à usage unique se fait voler</h2>
<p>Le scénario porte un nom : le relais en temps réel, ou attaque de l’intercepteur (<em>adversary-in-the-middle</em>). Vu du côté de la victime, tout semble normal :</p>
<ol class="steps">
<li><div><strong>Le lien.</strong> Un message renvoie vers une page de connexion parfaitement imitée, à une adresse qui ressemble à la vraie.</div></li>
<li><div><strong>Le mot de passe.</strong> La fausse page le transmet aussitôt au vrai site, qui demande alors le second facteur.</div></li>
<li><div><strong>Le code.</strong> Vous recevez un vrai code par SMS ou dans votre application, vous le tapez sur la fausse page, qui le relaie dans la seconde.</div></li>
<li><div><strong>La session.</strong> L’attaquant est connecté à votre place et garde souvent le cookie de session, qui lui évite de recommencer.</div></li>
</ol>
<p>Le problème n’est pas le code lui-même : c’est qu’il ne sait pas <em>où</em> il est tapé. Un humain peut se tromper de site ; le code, lui, ne vérifie rien. Les notifications « Approuver / Refuser » ont un autre point faible, la « fatigue MFA » : des demandes envoyées en rafale jusqu’à ce que la personne finisse par accepter. Et le SMS ajoute un risque de plus : le détournement du numéro de téléphone vers une autre carte SIM.</p>
<h2>Ce que change une passkey</h2>
<p>Une passkey (clé d’accès, en français) repose sur les normes FIDO2 et WebAuthn, publiées par la FIDO Alliance et le W3C. À l’inscription, votre appareil crée une paire de clés propre à ce site : la clé privée reste chez vous (dans le téléphone, l’ordinateur, une clé de sécurité ou un gestionnaire de mots de passe), le site ne garde que la clé publique. À chaque connexion, le site envoie un défi, que l’appareil signe après que vous l’avez déverrouillé par empreinte, visage ou code PIN.</p>
<ul>
<li><strong>Liée au vrai site.</strong> Le navigateur indique à l’appareil le domaine réel de la page. Une passkey créée pour banque.example ne répondra jamais à banque-verification.example. Il n’y a rien à taper, donc rien à relayer.</li>
<li><strong>Rien d’utile à voler chez le site.</strong> Une fuite de sa base ne livre que des clés publiques, inutiles pour se connecter.</li>
<li><strong>Une clé par site.</strong> Pas de réutilisation possible d’un service à l’autre.</li>
<li><strong>La biométrie reste locale.</strong> Votre empreinte ou votre visage déverrouillent l’appareil ; ils ne sont jamais envoyés au site.</li>
</ul>
<p>Les passkeys synchronisées entre vos appareils sont pratiques et résistent au phishing. Pour les comptes les plus sensibles, comme ceux des administrateurs, on préfère une clé liée à un seul appareil, par exemple une clé de sécurité physique.</p>
<h2>Toutes les MFA ne se valent pas</h2>
<ul>
<li><strong>SMS ou appel vocal :</strong> bien mieux que rien, mais exposé au relais en temps réel et au détournement du numéro.</li>
<li><strong>Code d’une application :</strong> plus de risque lié au numéro, mais toujours relayable par un faux site.</li>
<li><strong>Notification à approuver :</strong> pratique, exposée à la fatigue MFA ; nettement meilleure quand il faut recopier un nombre affiché à l’écran.</li>
<li><strong>Passkey, clé de sécurité FIDO2 ou carte à puce :</strong> résistantes au phishing, car liées au site ou à l’échange lui-même.</li>
</ul>
<h2>Déployer sans casser le quotidien</h2>
<ul>
<li><strong>Commencer par ce qui compte le plus :</strong> administrateurs, messagerie, finance, accès à distance et fournisseur d’identité.</li>
<li><strong>Proposer, accompagner, puis exiger :</strong> un atelier de dix minutes pour enregistrer sa passkey, puis une obligation groupe par groupe.</li>
<li><strong>Fermer les portes de derrière :</strong> si le SMS reste accepté en secours, c’est lui que l’attaquant choisira. On retire peu à peu les méthodes faibles, et les anciens protocoles qui contournent la MFA.</li>
<li><strong>Deux authentificateurs par personne :</strong> par exemple le téléphone et une clé de sécurité, pour qu’une perte ne bloque personne.</li>
</ul>
<h2>Le vrai point faible : la récupération</h2>
<p>Une connexion résistante au phishing ne vaut que ce que vaut la procédure « j’ai perdu mon téléphone ». Si un appel au support suffit, avec une date de naissance trouvée sur les réseaux sociaux, pour ajouter un nouvel appareil, l’attaquant passera par là : en novembre 2023, le FBI et la CISA ont décrit un groupe d’attaquants qui visait de grandes entreprises en convainquant leur support informatique de réinitialiser mots de passe et doubles authentifications. Les parades : des codes de secours imprimés et rangés, une vérification d’identité par un canal connu (rappel sur le numéro de l’annuaire, validation du responsable), une notification à chaque ajout d’authentificateur, et un délai avant que le nouvel appareil ait tous les droits.</p>
<blockquote>Un code se recopie sur n’importe quelle page ; une passkey ne répond qu’au vrai site. C’est toute la différence entre « difficile à voler » et « inutile à voler ».</blockquote>
`;
(globalThis.EXTRAS = globalThis.EXTRAS || {fr: {}, en: {}}).fr['passkeys-mfa'] = {"pts":["Un code reçu par SMS ou dans une application peut être relayé en direct par un faux site : la MFA classique n’arrête pas le phishing moderne.","Une passkey est liée au domaine du vrai site : sur une imitation, elle ne répond tout simplement pas.","La sécurité d’un compte se joue aussi à la récupération : deux authentificateurs, et un support qui vérifie vraiment l’identité."],"src":["W3C, recommandation « Web Authentication » (WebAuthn), et spécifications FIDO2 de la FIDO Alliance.","CISA, « Implementing Phishing-Resistant MFA » (2022).","NIST SP 800-63B, révision 4 (2025) : authentificateurs résistants au phishing et passkeys synchronisées.","ANSSI, recommandations relatives à l’authentification multifacteur et aux mots de passe (2021).","FBI et CISA, avis conjoint AA23-320A « Scattered Spider » (novembre 2023) : le support informatique de grandes entreprises poussé à réinitialiser mots de passe et double authentification."]};

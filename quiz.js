/* =========================================================
   Quiz de fin d’article.
   - trois questions par article, trois réponses chacune, en français et en anglais ;
   - on choisit une réponse puis on valide : chaque réponse, juste ou fausse, est expliquée ;
   - score à la fin (« 2 sur 3 ») et bouton « Recommencer » ;
   - rien n’est envoyé : seul le meilleur score par article reste dans ce navigateur (localStorage) ;
   - si l’article est une étape du parcours « Débuter en cyber », un 3 sur 3 propose
     de marquer l’étape comme faite (jamais automatiquement).
   La section se place juste avant l’encadré du parcours s’il existe, sinon avant le partage.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, store} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const KEY = 'cyber-quiz';

/* ---------- les questions ----------
   [question, index de la bonne réponse, [réponse, explication] × 3] */
const Q = {
'faux-conseiller-bancaire': {
 fr: [
  ['Le numéro de votre agence s’affiche et l’appelant connaît votre nom. Est-ce la preuve que c’est votre banque ?', 2,
   ['Oui, car un numéro de téléphone ne peut pas être imité.', 'Faux : l’usurpation de numéro (spoofing) fait apparaître un autre numéro. Malgré l’authentification des appels en France, les escrocs passent par des mobiles ou des applications de messagerie.'],
   ['Oui, s’il connaît aussi les derniers chiffres de votre carte.', 'Ces détails viennent souvent d’un SMS piégé, d’une fuite de données ou d’un compte piraté : ils servent justement à gagner votre confiance.'],
   ['Non : un numéro familier ou un nom connu ne prouvent jamais l’identité de l’appelant.', 'Oui : pour en être sûr, raccrochez et rappelez vous-même votre banque.']],
  ['Le « conseiller » vous demande de lui lire le code reçu par SMS pour annuler l’opération. À quoi sert vraiment ce code ?', 0,
   ['À autoriser un paiement ou un nouveau bénéficiaire.', 'Oui : le donner, c’est laisser quelqu’un valider l’opération à votre place. Votre banque ne vous le demandera jamais.'],
   ['À prouver votre identité au conseiller.', 'Non : un code de validation ne sert pas à vous identifier auprès d’un conseiller.'],
   ['À annuler l’opération suspecte.', 'C’est le piège : vous croyez bloquer la fraude, alors que vous la validez vous-même.']],
  ['Quel est le bon réflexe face à un appel de ce genre ?', 1,
   ['Rappeler le numéro que le conseiller vous donne.', 'Non : ce numéro peut mener tout droit au fraudeur. N’utilisez qu’un numéro que vous trouvez vous-même.'],
   ['Raccrocher, puis rappeler votre banque au numéro inscrit au dos de votre carte ou dans votre application.', 'Oui : si l’alerte était vraie, votre banque vous le confirmera, et ces quelques minutes ne mettent pas votre argent en danger.'],
   ['Mettre vite votre argent à l’abri sur le « compte de sécurité » qu’il propose.', 'Jamais : une vraie banque ne vous demandera pas de déplacer votre argent pour le protéger. Ce compte appartient au fraudeur.']]
 ],
 en: [
  ['Your branch’s number shows on screen and the caller knows your name. Does that prove it’s your bank?', 2,
   ['Yes, because a phone number can’t be faked.', 'Wrong: caller ID spoofing makes another number appear. Even with call authentication in France, scammers switch to mobile numbers or messaging apps.'],
   ['Yes, if they also know the last digits of your card.', 'These details often come from a rigged text message, a data leak or a hacked account: they are used precisely to win your trust.'],
   ['No: a familiar number or a known name never proves who is calling.', 'Yes: to be sure, hang up and call your bank back yourself.']],
  ['The “adviser” asks you to read out the code you received by text to cancel the transaction. What is that code really for?', 0,
   ['Authorising a payment or a new payee.', 'Yes: giving it away lets someone approve the transaction in your place. Your bank will never ask you for it.'],
   ['Proving your identity to the adviser.', 'No: a verification code does not identify you to an adviser.'],
   ['Cancelling the suspicious transaction.', 'That’s the trap: you think you are stopping the fraud, while you are actually approving it yourself.']],
  ['What is the right reflex with a call like this?', 1,
   ['Call back the number the adviser gives you.', 'No: that number may lead straight to the fraudster. Only use a number you find yourself.'],
   ['Hang up, then call your bank on the number on the back of your card or in your app.', 'Yes: if the alert was real, your bank will confirm it, and those few minutes don’t put your money at risk.'],
   ['Quickly move your money to the “safe account” they suggest.', 'Never: a real bank will not ask you to move your money to protect it. That account belongs to the fraudster.']]
 ]
},
'mettre-a-jour-ses-appareils': {
 fr: [
  ['Pourquoi installer une mise à jour de sécurité sans attendre ?', 1,
   ['Parce qu’elle rend toujours l’appareil plus rapide.', 'Pas forcément : elle apporte parfois de nouvelles fonctions, mais son rôle de sécurité est de refermer des failles.'],
   ['Parce que la publication du correctif fait aussi connaître la faille aux attaquants.', 'Oui : ils étudient ce qui a été réparé, puis cherchent les appareils pas encore à jour. La CISA conseille d’installer les mises à jour critiques dès que possible.'],
   ['Parce qu’un appareil non mis à jour cesse de fonctionner.', 'Non : il continue souvent de fonctionner normalement, et c’est bien le piège : ses failles connues restent ouvertes.']],
  ['Lequel de ces appareils devez-vous vérifier vous-même, parce qu’il ne vous rappelle pas de le mettre à jour ?', 2,
   ['Votre téléphone.', 'Il vous prévient lui-même quand une mise à jour est disponible : activez simplement l’automatique.'],
   ['Votre ordinateur.', 'Son service de mise à jour vous prévient lui aussi : laissez-le activé.'],
   ['Un routeur que vous avez acheté vous-même.', 'Oui : ouvrez de temps en temps son interface d’administration pour vérifier la version et activer la mise à jour automatique si elle existe.']],
  ['Une fenêtre surgit sur un site : « Votre navigateur est périmé, installez la nouvelle version ». Que faire ?', 0,
   ['La fermer, et passer par les réglages de l’appareil, le magasin officiel ou le site de l’éditeur.', 'Oui : c’est un piège classique pour installer un programme malveillant. Les vraies mises à jour passent par ces canaux.'],
   ['Cliquer : mieux vaut une mise à jour de trop.', 'Non : ces fausses mises à jour servent justement à installer un programme malveillant.'],
   ['Cliquer, mais seulement si la fenêtre affiche le logo du navigateur.', 'Un logo se copie en un clic : il ne prouve rien.']]
 ],
 en: [
  ['Why install a security update without waiting?', 1,
   ['Because it always makes the device faster.', 'Not necessarily: it sometimes brings new features, but its security job is to close flaws.'],
   ['Because publishing the fix also reveals the flaw to attackers.', 'Yes: they study what was repaired, then look for devices not yet updated. CISA advises installing critical updates as soon as possible.'],
   ['Because a device that isn’t updated stops working.', 'No: it often keeps working normally, and that’s the trap: its known flaws stay open.']],
  ['Which of these devices do you need to check yourself, because it doesn’t remind you to update?', 2,
   ['Your phone.', 'It tells you itself when an update is available: just turn on automatic updates.'],
   ['Your computer.', 'Its update service tells you too: leave it turned on.'],
   ['A router you bought yourself.', 'Yes: open its admin page now and then to check the version and turn on automatic updates if they exist.']],
  ['A window pops up on a website: “Your browser is out of date, install the new version.” What do you do?', 0,
   ['Close it and update through the device’s settings, the official store or the vendor’s website.', 'Yes: it’s a classic trap for installing malicious software. Real updates come through those channels.'],
   ['Click: better one update too many.', 'No: these fake updates exist precisely to install malicious software.'],
   ['Click, but only if the window shows the browser’s logo.', 'A logo can be copied in one click: it proves nothing.']]
 ]
},
'wifi-public-vpn': {
 fr: [
  ['Sur un Wi-Fi public, que garantit le « https » ou le cadenas ?', 0,
   ['Que l’échange est chiffré et que le site a prouvé son nom de domaine.', 'Oui : personne sur le réseau ne peut lire l’échange. Mais il ne dit pas que le site est honnête : un faux site de banque peut avoir son cadenas.'],
   ['Que le site est honnête et sans danger.', 'Non : comme le rappelle la FTC, un faux site de banque peut très bien avoir son cadenas. Vérifiez l’adresse avant de taper un identifiant.'],
   ['Que le réseau Wi-Fi est bien celui de l’établissement.', 'Non : le cadenas concerne le site, pas le réseau. Pour le réseau, demandez son nom exact à l’établissement.']],
  ['Au café, deux réseaux portent un nom proche de celui de l’établissement. Que faire ?', 1,
   ['Choisir celui qui a le meilleur signal.', 'Le signal ne dit rien de qui a créé le réseau : n’importe qui peut créer un réseau au nom du café d’en face.'],
   ['Demander le nom exact du réseau à l’établissement.', 'Oui, comme le conseille la CNIL. Et en cas de doute, le partage de connexion de votre téléphone est souvent le meilleur choix.'],
   ['Choisir celui qui ne demande pas de mot de passe.', 'Un réseau ouvert n’est pas plus fiable : un faux point d’accès peut lui aussi être sans mot de passe, et chercher à vous envoyer vers de fausses pages.']],
  ['Que fait vraiment un VPN sur un Wi-Fi public ?', 2,
   ['Il vous rend anonyme sur internet.', 'Non : le fournisseur du VPN voit à son tour ce que voyait le réseau. C’est à lui que vous faites confiance.'],
   ['Il protège aussi des faux sites et des pièces jointes piégées.', 'Non : il ne protège ni d’un faux site, ni d’une pièce jointe piégée, ni d’un mot de passe réutilisé.'],
   ['Il ajoute une couche de protection, sans être indispensable sur des sites en HTTPS.', 'Oui : le HTTPS protège déjà le contenu. Le VPN reste utile pour accéder aux outils de votre organisation, avec celui que fournit votre employeur.']]
 ],
 en: [
  ['On public Wi-Fi, what does “https” or the padlock guarantee?', 0,
   ['That the exchange is encrypted and the website has proved its domain name.', 'Yes: nobody on the network can read the exchange. But it doesn’t say the website is honest: a fake banking site can have a padlock.'],
   ['That the website is honest and safe.', 'No: as the FTC points out, a fake banking site can perfectly well have a padlock. Check the address before typing a login.'],
   ['That the Wi-Fi network really belongs to the venue.', 'No: the padlock is about the website, not the network. For the network, ask the venue for its exact name.']],
  ['At a café, two networks have names close to the café’s. What do you do?', 1,
   ['Pick the one with the best signal.', 'Signal strength says nothing about who created the network: anyone can name a network after the café across the street.'],
   ['Ask the staff for the exact network name.', 'Yes, as France’s CNIL advises. And if in doubt, your phone’s hotspot is often the best choice.'],
   ['Pick the one with no password.', 'An open network is no more trustworthy: a fake hotspot can have no password too, and try to send you to fake pages.']],
  ['What does a VPN really do on public Wi-Fi?', 2,
   ['It makes you anonymous online.', 'No: the VPN provider now sees what the network used to see. You are trusting it instead.'],
   ['It also protects you from fake websites and rigged attachments.', 'No: it protects you neither from a fake website, nor from a rigged attachment, nor from a reused password.'],
   ['It adds a layer of protection, but isn’t essential on HTTPS websites.', 'Yes: HTTPS already protects the content. A VPN is still useful for reaching your organisation’s tools, using the one your employer provides.']]
 ]
},
'questionnaire-securite-client-assureur': {
 fr: [
  ['Dans un questionnaire sécurité, que veut dire répondre « Oui » ?', 1,
   ['Que la mesure est prévue pour bientôt.', 'Une mesure seulement prévue se déclare « Non » ou « Partiel », avec une date et un responsable.'],
   ['Qu’elle est en place aujourd’hui, pour tous les comptes ou toutes les machines concernés.', 'C’est bien cela : on vérifie dans la console ou les réglages avant de cocher, on ne répond pas de mémoire.'],
   ['Qu’elle existe au moins sur un poste.', 'Si elle ne couvre qu’une partie des comptes ou des machines, la bonne réponse est « Partiel », avec une phrase de contexte.']],
  ['La double authentification n’est pas encore active sur votre messagerie. Que répondre ?', 2,
   ['« Oui », puisque vous allez l’activer.', 'Face à un assureur, une fausse déclaration peut annuler le contrat ou réduire l’indemnité. Face à un client, elle abîme la confiance.'],
   ['Rien : on laisse la question vide.', 'Une question sans réponse inquiète plus qu’un « non » expliqué, et elle reviendra.'],
   ['« Non », avec une date de mise en place et un responsable.', 'Un « non » accompagné d’un plan crédible vaut mieux qu’un faux « oui », et beaucoup de clients et d’assureurs l’acceptent.']],
  ['Quelle pièce pouvez-vous joindre comme preuve ?', 0,
   ['Une capture d’écran du réglage de double authentification.', 'Oui : elle montre que la mesure est en place sans dévoiler de secret.'],
   ['L’export complet de la configuration de votre pare-feu.', 'Trop détaillé : un export complet en dit beaucoup trop sur votre réseau à quelqu’un qui ne devrait pas le savoir.'],
   ['La liste des mots de passe administrateurs.', 'Jamais : un mot de passe n’a rien à faire dans une réponse à un questionnaire.']]
 ],
 en: [
  ['In a security questionnaire, what does answering “Yes” mean?', 1,
   ['That the measure is planned for soon.', 'A measure that is only planned is declared as “No” or “Partial”, with a date and an owner.'],
   ['That it is in place today, for every account or machine concerned.', 'Exactly: you check the console or the settings before ticking the box, you don’t answer from memory.'],
   ['That it exists on at least one computer.', 'If it covers only some accounts or machines, the right answer is “Partial”, with one sentence of context.']],
  ['Two-factor authentication is not yet on for your email. What do you answer?', 2,
   ['“Yes”, since you are going to turn it on.', 'With an insurer, a false statement can void the policy or reduce the payout. With a client, it damages trust.'],
   ['Nothing: you leave the question blank.', 'An unanswered question worries people more than an explained “no”, and it will come back.'],
   ['“No”, with a date for setting it up and an owner.', 'A “no” with a credible plan is better than a false “yes”, and many clients and insurers accept it.']],
  ['Which document can you attach as evidence?', 0,
   ['A screenshot of the two-factor authentication setting.', 'Yes: it shows the measure is in place without revealing any secret.'],
   ['The full configuration export of your firewall.', 'Too detailed: a full export tells far too much about your network to someone who shouldn’t know it.'],
   ['The list of administrator passwords.', 'Never: a password has no place in a questionnaire answer.']]
 ]
},
'qui-garde-les-gardiens': {
 fr: [
  ['Pourquoi un administrateur utilise-t-il un compte distinct pour administrer ?', 0,
   ['Pour que ses droits élevés ne servent pas à lire ses emails ou à naviguer sur le web.', 'C’est le moindre privilège : un piège reçu par email ou sur le web tombe alors sur un compte ordinaire, pas sur les clés de la maison.'],
   ['Pour avoir deux boîtes mail au lieu d’une.', 'Le but n’est pas le confort : c’est de limiter ce qu’un piège ou un vol de compte peut atteindre.'],
   ['Parce que la loi interdit d’avoir un seul compte.', 'Ce n’est pas une interdiction générale : c’est une bonne pratique, recommandée notamment par l’ANSSI et le NIST.']],
  ['Que demande le principe des « quatre yeux » ?', 1,
   ['Que l’on surveille l’écran de chaque employé.', 'Non : il ne s’agit pas de surveiller tout le monde, mais de ne pas laisser une seule personne faire seule les actions les plus lourdes.'],
   ['Qu’une seconde personne valide les actions les plus lourdes.', 'Oui : par exemple créer un compte administrateur, supprimer des sauvegardes ou désactiver une protection.'],
   ['Que l’on ajoute un deuxième code à la double authentification.', 'Non : c’est la validation d’une autre personne, pas un facteur de connexion de plus.']],
  ['Les alertes de connexion des comptes administrateurs doivent arriver chez qui ?', 2,
   ['Chez l’administrateur seulement.', 'Un gardien qui reçoit seul ses propres alertes peut les ignorer, et si son compte est volé, l’attaquant les verra en premier.'],
   ['Chez personne, pour éviter le bruit.', 'Sans alerte, un abus ou un compte volé passe inaperçu. On peut limiter les alertes aux comptes administrateurs.'],
   ['Chez une autre personne que l’administrateur, par exemple le dirigeant.', 'Oui : c’est le croisement des regards. Quelqu’un d’autre peut remarquer ce qui cloche.']]
 ],
 en: [
  ['Why does an administrator use a separate account for admin work?', 0,
   ['So their high privileges aren’t used to read email or browse the web.', 'That’s least privilege: a trap received by email or on the web then lands on an ordinary account, not on the keys to the house.'],
   ['To have two mailboxes instead of one.', 'The point isn’t convenience: it’s to limit what a trap or a stolen account can reach.'],
   ['Because the law forbids having only one account.', 'It isn’t a general ban: it’s a good practice, recommended by France’s ANSSI and the US NIST among others.']],
  ['What does the “four-eyes” principle require?', 1,
   ['Watching every employee’s screen.', 'No: it isn’t about watching everyone, but about not letting one person carry out the heaviest actions alone.'],
   ['A second person approving the heaviest actions.', 'Yes: for example creating an admin account, deleting backups or switching off a protection.'],
   ['Adding a second code to two-factor authentication.', 'No: it is another person’s approval, not one more sign-in factor.']],
  ['Who should receive sign-in alerts for admin accounts?', 2,
   ['The administrator only.', 'A guardian who alone receives their own alerts can ignore them, and if their account is stolen, the attacker sees them first.'],
   ['Nobody, to avoid noise.', 'Without alerts, misuse or a stolen account goes unnoticed. You can limit alerts to admin accounts.'],
   ['Someone other than the administrator, for example the manager.', 'Yes: that’s cross-checking. Someone else can notice when something is off.']]
 ]
},
'fraude-president-deepfake': {
 fr: [
  ['Le « directeur » vous appelle, avec sa voix, pour un virement urgent. Quel est le bon réflexe ?', 1,
   ['Vous fier à sa voix, que vous connaissez bien.', 'Avec l’IA, une voix s’imite : « j’ai reconnu sa voix » ne prouve plus rien.'],
   ['Raccrocher et le rappeler sur le numéro de l’annuaire interne.', 'Oui : on vérifie par un canal que l’on connaissait avant la demande.'],
   ['Le rappeler sur le numéro qui vient de s’afficher.', 'L’escroc peut contrôler le numéro affiché. On ne vérifie jamais une demande avec les moyens fournis par cette demande.']],
  ['Sur quoi repose surtout l’arnaque au président ?', 0,
   ['Sur la pression : l’urgence, le secret, l’autorité.', 'Oui : ces ressorts fonctionnaient déjà avec un simple email. C’est la demande qui doit alerter.'],
   ['Sur une faille technique de la banque.', 'Non : l’escroc ne pirate rien, il pousse une personne à faire le virement elle-même.'],
   ['Sur la perfection de l’imitation.', 'Non : même une imitation maladroite marche si la pression est forte. D’où l’intérêt d’une vérification qui ne dépend pas de l’imitation.']],
  ['Le virement frauduleux est parti. Que faire en premier ?', 2,
   ['Attendre quelques jours pour voir si l’argent revient.', 'Le temps joue contre vous : plus la banque est prévenue tard, moins on a de chances de bloquer les fonds.'],
   ['Supprimer les emails et les messages de l’escroc.', 'Au contraire : gardez-les, ce sont des preuves pour la banque et pour la plainte.'],
   ['Appeler la banque tout de suite pour demander le retour des fonds.', 'Oui : c’est la première chose à faire. Ensuite, gardez les preuves et portez plainte au plus vite.']]
 ],
 en: [
  ['The “CEO” calls you, in their own voice, asking for an urgent transfer. What is the right reflex?', 1,
   ['Trust the voice, since you know it well.', 'With AI, a voice can be imitated: “I recognized the voice” no longer proves anything.'],
   ['Hang up and call back on the number in the internal directory.', 'Yes: you check through a channel you already knew before the request.'],
   ['Call back the number that just appeared on screen.', 'The fraudster can control the displayed number. Never check a request using the means that came with it.']],
  ['What does CEO fraud mainly rely on?', 0,
   ['Pressure: urgency, secrecy, authority.', 'Yes: these levers already worked with a plain email. It’s the request that should raise the alarm.'],
   ['A technical flaw at the bank.', 'No: the fraudster hacks nothing, they push a person into making the transfer themselves.'],
   ['A perfect imitation.', 'No: even a clumsy imitation works if the pressure is strong. That’s why the check must not depend on spotting the fake.']],
  ['The fraudulent transfer has gone out. What do you do first?', 2,
   ['Wait a few days to see if the money comes back.', 'Time is against you: the later the bank hears about it, the lower the chance of freezing the funds.'],
   ['Delete the fraudster’s emails and messages.', 'On the contrary: keep them, they are evidence for the bank and for the police report.'],
   ['Call the bank right away and ask for the funds to be returned.', 'Yes: that comes first. Then keep the evidence and report it to the police as soon as possible.']]
 ]
},
'compte-pirate-premiere-heure': {
 fr: [
  ['Vous soupçonnez un logiciel espion sur votre ordinateur. D’où changer le mot de passe ?', 0,
   ['Depuis un autre appareil à jour, par exemple votre téléphone.', 'Oui : vous vous occuperez de l’ordinateur suspect ensuite.'],
   ['Depuis cet ordinateur, c’est plus rapide.', 'Si un logiciel espion y est installé, vous lui donneriez le nouveau mot de passe une seconde fois.'],
   ['Nulle part tant que l’ordinateur n’est pas réinstallé.', 'Attendre laisse le champ libre à l’attaquant : on reprend la main tout de suite, depuis un appareil sain.']],
  ['Pourquoi déconnecter toutes les sessions après avoir changé le mot de passe ?', 1,
   ['Pour libérer de la place sur le compte.', 'Ce n’est pas une question de place : c’est l’accès de l’attaquant qu’on coupe.'],
   ['Parce qu’un attaquant déjà connecté peut le rester après le changement.', 'Oui : le nouveau mot de passe ne ferme pas une session déjà ouverte. « Se déconnecter partout » la ferme.'],
   ['C’est inutile : le nouveau mot de passe suffit.', 'Non : une session déjà ouverte peut survivre au changement de mot de passe.']],
  ['Sur une messagerie piratée, que faut-il vérifier en plus ?', 2,
   ['Le nombre d’emails non lus.', 'Il ne dit rien de ce que l’attaquant a pu modifier pour garder un accès.'],
   ['Rien d’autre une fois le mot de passe changé.', 'L’attaquant a pu changer le numéro de récupération ou créer une règle de transfert : il reviendrait par là.'],
   ['Les règles de transfert automatique et les filtres.', 'Oui : une règle qui recopie vos emails vers une adresse inconnue lui permet de continuer à lire en silence.']]
 ],
 en: [
  ['You suspect spyware on your computer. Where should you change the password from?', 0,
   ['From another up-to-date device, for example your phone.', 'Yes: you’ll deal with the suspect computer afterwards.'],
   ['From that computer, it’s quicker.', 'If spyware is installed on it, you would hand over the new password a second time.'],
   ['Nowhere until the computer has been reinstalled.', 'Waiting leaves the field open to the attacker: take back control right away, from a clean device.']],
  ['Why sign out every session after changing the password?', 1,
   ['To free up space on the account.', 'It’s not about space: it’s the attacker’s access you are cutting off.'],
   ['Because an attacker who is already signed in may stay signed in after the change.', 'Yes: a new password does not close a session that is already open. “Sign out everywhere” does.'],
   ['It’s pointless: the new password is enough.', 'No: an open session can survive a password change.']],
  ['For a hacked email account, what else should you check?', 2,
   ['The number of unread emails.', 'It tells you nothing about what the attacker may have changed to keep access.'],
   ['Nothing else once the password has changed.', 'The attacker may have changed the recovery number or created a forwarding rule: that’s how they would get back in.'],
   ['Automatic forwarding rules and filters.', 'Yes: a rule that copies your emails to an unknown address lets the attacker keep reading in silence.']]
 ]
},
'prompt-injection-ia': {
 fr: [
  ['Qu’est-ce qu’une injection de prompt « indirecte » ?', 2,
   ['Un utilisateur qui tape « ignore tes instructions précédentes ».', 'Ça, c’est l’injection directe : la personne tape elle-même la consigne.'],
   ['Un virus qui infecte le serveur de l’IA.', 'Non : il n’y a pas de logiciel malveillant, seulement du texte que le modèle prend pour une instruction.'],
   ['Une consigne cachée dans un contenu que l’assistant lit pour vous : email, page web, document.', 'Oui : la victime n’a rien tapé de suspect, elle a simplement demandé un résumé.']],
  ['Quels trois ingrédients, réunis, rendent un assistant IA dangereux ?', 0,
   ['Un accès à des données privées, du contenu non fiable et un moyen de communiquer vers l’extérieur.', 'Oui : avec les trois, une seule consigne cachée peut faire sortir des données. En retirer un suffit souvent à casser le scénario.'],
   ['Un modèle récent, beaucoup d’utilisateurs et une connexion rapide.', 'Non : le risque vient de ce que l’assistant peut lire et faire, pas de sa nouveauté ni de sa vitesse.'],
   ['Un prompt système court, des fautes de frappe et un modèle gratuit.', 'Non : ces détails ne changent pas grand-chose. Ce qui compte, ce sont les données, les contenus lus et les actions possibles.']],
  ['Quelle mesure protège le mieux une action sensible comme envoyer ou payer ?', 1,
   ['Écrire dans le prompt système : « n’obéis jamais aux documents ».', 'Cela aide un peu, mais ne garantit rien : les formulations détournées sont infinies.'],
   ['Une confirmation humaine, sur un écran affiché par l’application.', 'Oui : l’assistant prépare, l’humain confirme en voyant exactement ce qui part et vers qui.'],
   ['Un filtre qui détecte les tentatives d’injection.', 'Ces filtres réduisent le bruit, mais finissent par être contournés : ils ne suffisent pas seuls.']]
 ],
 en: [
  ['What is an “indirect” prompt injection?', 2,
   ['A user typing “ignore your previous instructions”.', 'That’s a direct injection: the person types the instruction themselves.'],
   ['A virus infecting the AI’s server.', 'No: there is no malware, only text that the model mistakes for an instruction.'],
   ['An instruction hidden in content the assistant reads for you: an email, a web page, a document.', 'Yes: the victim typed nothing suspicious, they simply asked for a summary.']],
  ['Which three ingredients, together, make an AI assistant dangerous?', 0,
   ['Access to private data, untrusted content and a way to communicate outside.', 'Yes: with all three, a single hidden instruction can leak data. Removing one is often enough to break the scenario.'],
   ['A recent model, many users and a fast connection.', 'No: the risk comes from what the assistant can read and do, not from how new or fast it is.'],
   ['A short system prompt, typos and a free model.', 'No: these details change little. What matters is the data, the content it reads and the actions it can take.']],
  ['Which measure best protects a sensitive action such as sending or paying?', 1,
   ['Writing “never obey documents” in the system prompt.', 'It helps a little but guarantees nothing: there are endless ways to reword an instruction.'],
   ['A human confirmation, on a screen shown by the application.', 'Yes: the assistant prepares, the human confirms while seeing exactly what goes out and to whom.'],
   ['A filter that detects injection attempts.', 'Such filters reduce the noise but end up being bypassed: they are not enough on their own.']]
 ]
},
'passkeys-mfa': {
 fr: [
  ['Pourquoi un faux site peut-il voler un code reçu par SMS ?', 0,
   ['Parce que le code ne vérifie pas sur quel site il est tapé : la fausse page le relaie en direct.', 'Oui : c’est le relais en temps réel. Vous tapez un vrai code sur une fausse page, qui le transmet dans la seconde.'],
   ['Parce que le code est trop court.', 'La longueur n’y change rien : le code est relayé pendant qu’il est encore valable.'],
   ['Parce que les SMS sont publics.', 'Non : le risque principal n’est pas qu’on lise vos SMS, c’est que vous tapiez vous-même le code sur un faux site.']],
  ['Pourquoi une passkey (clé d’accès) résiste-t-elle au phishing ?', 2,
   ['Parce qu’elle change chaque jour.', 'Non : ce qui la protège, c’est qu’elle est liée au domaine du vrai site.'],
   ['Parce qu’elle envoie votre empreinte au site pour vous reconnaître.', 'Non : votre empreinte ou votre visage déverrouillent seulement l’appareil ; ils ne quittent jamais celui-ci.'],
   ['Parce qu’elle est liée au vrai site et ne répond pas à une adresse imitée.', 'Oui : il n’y a rien à taper, donc rien à relayer.']],
  ['Où se trouve souvent le vrai point faible d’une connexion résistante au phishing ?', 1,
   ['Dans la clé publique gardée par le site.', 'Une clé publique ne permet pas de se connecter : la voler ne sert à rien.'],
   ['Dans la procédure de récupération « j’ai perdu mon téléphone ».', 'Oui : si un simple appel au support suffit pour ajouter un appareil, l’attaquant passera par là.'],
   ['Dans l’empreinte digitale de l’utilisateur.', 'Elle reste sur l’appareil et n’est jamais envoyée au site.']]
 ],
 en: [
  ['Why can a fake site steal a code sent by text message?', 0,
   ['Because the code doesn’t check which site it is typed into: the fake page relays it in real time.', 'Yes: that’s the real-time relay. You type a genuine code into a fake page, which passes it on within a second.'],
   ['Because the code is too short.', 'Length makes no difference: the code is relayed while it is still valid.'],
   ['Because text messages are public.', 'No: the main risk isn’t someone reading your texts, it’s you typing the code into a fake site yourself.']],
  ['Why does a passkey resist phishing?', 2,
   ['Because it changes every day.', 'No: what protects it is that it is tied to the real site’s domain.'],
   ['Because it sends your fingerprint to the site to recognize you.', 'No: your fingerprint or face only unlock the device; they never leave it.'],
   ['Because it is tied to the real site and won’t answer a look-alike address.', 'Yes: there is nothing to type, so nothing to relay.']],
  ['Where is the real weak spot of phishing-resistant sign-in often found?', 1,
   ['In the public key kept by the site.', 'A public key can’t be used to sign in: stealing it is useless.'],
   ['In the “I lost my phone” recovery process.', 'Yes: if a simple call to support is enough to add a device, that’s the way the attacker will go.'],
   ['In the user’s fingerprint.', 'It stays on the device and is never sent to the site.']]
 ]
},
'sauvegarde-rancongiciel': {
 fr: [
  ['Un dossier synchronisé dans le cloud, est-ce une sauvegarde ?', 1,
   ['Oui, puisqu’il est hors du bâtiment.', 'Être ailleurs ne suffit pas : la synchronisation recopie aussi les fichiers chiffrés par le rançongiciel.'],
   ['Non : il recopie tout, y compris les fichiers chiffrés par le rançongiciel.', 'Oui : une vraie sauvegarde est une copie indépendante et datée, que l’on peut restaurer à un instant choisi.'],
   ['Oui, s’il est synchronisé toutes les minutes.', 'C’est même pire : plus la synchronisation est rapide, plus vite les fichiers chiffrés remplacent les bons.']],
  ['Dans la règle 3-2-1-1-0, que veut dire le « 0 » ?', 0,
   ['Zéro erreur : des sauvegardes vérifiées et des restaurations réellement testées.', 'Oui : une sauvegarde n’existe vraiment que le jour où l’on a réussi à la restaurer.'],
   ['Zéro copie dans le cloud.', 'Non : le cloud peut être l’un des supports, ou la copie hors site.'],
   ['Zéro euro dépensé.', 'Non : il s’agit des erreurs, pas du budget.']],
  ['Un rançongiciel touche des machines. Que faire d’abord avec elles ?', 2,
   ['Les éteindre tout de suite.', 'Mieux vaut les laisser allumées : leur mémoire contient des traces utiles à l’enquête. On ne les éteint que si l’on ne parvient pas à les isoler du réseau.'],
   ['Payer la rançon pour redémarrer vite.', 'Payer ne garantit ni le retour des données ni leur non-publication, et finance l’attaque suivante.'],
   ['Les débrancher du réseau en les laissant allumées.', 'Oui : on isole sans éteindre, puis on protège les sauvegardes.']]
 ],
 en: [
  ['Is a folder synced to the cloud a backup?', 1,
   ['Yes, since it’s outside the building.', 'Being elsewhere isn’t enough: syncing also copies the files encrypted by the ransomware.'],
   ['No: it copies everything, including the files encrypted by ransomware.', 'Yes: a real backup is an independent, dated copy that you can restore to a chosen point in time.'],
   ['Yes, if it syncs every minute.', 'That’s even worse: the faster it syncs, the faster encrypted files replace the good ones.']],
  ['In the 3-2-1-1-0 rule, what does the “0” stand for?', 0,
   ['Zero errors: backups that are checked and restores that are actually tested.', 'Yes: a backup only truly exists on the day you have managed to restore it.'],
   ['Zero copies in the cloud.', 'No: the cloud can be one of the media, or the off-site copy.'],
   ['Zero money spent.', 'No: it’s about errors, not budget.']],
  ['Ransomware hits some machines. What do you do with them first?', 2,
   ['Switch them off right away.', 'Better to leave them on: their memory holds traces that help the investigation. Only switch them off if you cannot cut them off from the network.'],
   ['Pay the ransom to restart quickly.', 'Paying guarantees neither getting the data back nor that it won’t be published, and it funds the next attack.'],
   ['Disconnect them from the network but leave them on.', 'Yes: isolate, don’t switch off, then protect the backups.']]
 ]
},
'cycle-vulnerabilites': {
 fr: [
  ['Par quoi commence le cycle de gestion des vulnérabilités ?', 1,
   ['Par un scan de vulnérabilités.', 'C’est la deuxième étape : on ne peut pas scanner correctement ce qu’on ne sait pas posséder.'],
   ['Par l’inventaire de ce que l’on possède.', 'Oui : on ne protège pas ce qu’on ne connaît pas. Un serveur oublié est souvent la porte d’entrée.'],
   ['Par la correction des failles critiques.', 'Impossible sans savoir quelles failles existent, et sur quelles machines.']],
  ['Que mesure le score CVSS, noté de 0 à 10 ?', 2,
   ['Le risque pour votre organisation.', 'Non : il ne connaît ni votre exposition ni l’importance de la machine pour votre activité.'],
   ['La probabilité qu’une faille soit exploitée dans les 30 jours.', 'Ça, c’est le score EPSS. Le CVSS ne dit pas si la faille est réellement attaquée.'],
   ['La gravité technique d’une faille.', 'Oui : pour prioriser, on ajoute trois questions : est-elle exploitée, exposée, et l’actif est-il critique ?']],
  ['Laquelle corriger en premier ?', 0,
   ['Une faille notée 7, exploitée et exposée sur Internet.', 'Oui : elle est attaquée pour de vrai et joignable par tous, elle passe devant.'],
   ['Une faille notée 9 sur un serveur isolé.', 'Elle peut passer après : sans exposition ni exploitation connue, le risque réel est plus faible.'],
   ['Aucune différence : on suit l’ordre d’arrivée.', 'C’est l’erreur fréquente : toutes les failles « critiques » ne se valent pas.']]
 ],
 en: [
  ['What does the vulnerability management lifecycle start with?', 1,
   ['A vulnerability scan.', 'That’s the second step: you can’t properly scan what you don’t know you own.'],
   ['An inventory of what you own.', 'Yes: you can’t protect what you don’t know about. A forgotten server is often the way in.'],
   ['Fixing the critical flaws.', 'Impossible without knowing which flaws exist, and on which machines.']],
  ['What does the CVSS score, rated from 0 to 10, measure?', 2,
   ['The risk to your organization.', 'No: it knows nothing about your exposure or how important the machine is to your business.'],
   ['The probability that a flaw will be exploited in the next 30 days.', 'That’s the EPSS score. CVSS doesn’t say whether the flaw is actually being attacked.'],
   ['How technically severe a flaw is.', 'Yes: to prioritize, ask three more questions: is it exploited, is it exposed, and is the asset critical?']],
  ['Which one do you fix first?', 0,
   ['A flaw rated 7, exploited and exposed to the internet.', 'Yes: it is really being attacked and anyone can reach it, so it goes first.'],
   ['A flaw rated 9 on an isolated server.', 'It can wait: with no exposure and no known exploitation, the real risk is lower.'],
   ['No difference: you follow the order they came in.', 'That’s the common mistake: not all “critical” flaws are equal.']]
 ]
},
'grc-en-5-minutes': {
 fr: [
  ['Que veut dire « transférer » un risque, par exemple avec une assurance ?', 1,
   ['Que le risque n’est plus votre problème.', 'Non : vous partagez les conséquences financières, mais la responsabilité reste chez vous.'],
   ['Partager les conséquences financières, la responsabilité restant chez vous.', 'Oui : l’assureur paie une partie des dégâts, mais c’est toujours vous qui répondez de la sécurité.'],
   ['Arrêter l’activité qui crée le risque.', 'Ça, c’est « éviter » le risque, l’une des trois autres options.']],
  ['Comment décrire un risque en une phrase ?', 0,
   ['Une menace exploite une faiblesse sur un actif, avec un impact.', 'Oui : par exemple, un rançongiciel chiffre le serveur faute de sauvegarde hors ligne, et l’activité s’arrête une semaine.'],
   ['Avec un seul mot, comme « virus ».', 'Trop vague : on ne sait ni ce qui est touché, ni par quelle faiblesse, ni avec quelles conséquences.'],
   ['Avec la liste des logiciels installés.', 'C’est un inventaire, utile, mais ce n’est pas un risque.']],
  ['Une organisation qui coche toutes les cases d’un audit est-elle forcément en sécurité ?', 2,
   ['Oui, l’audit le prouve.', 'Non : un audit vérifie des exigences, il ne garantit pas que tout est protégé.'],
   ['Oui, si l’audit porte sur la norme ISO 27001.', 'Même avec un référentiel reconnu, on peut cocher toutes les cases et rester vulnérable.'],
   ['Non : la conformité est un plancher, pas un plafond.', 'Oui : conformité ne veut pas dire sécurité.']]
 ],
 en: [
  ['What does it mean to “transfer” a risk, for example with insurance?', 1,
   ['The risk is no longer your problem.', 'No: you share the financial consequences, but the accountability stays with you.'],
   ['Sharing the financial consequences, while the accountability stays with you.', 'Yes: the insurer pays for part of the damage, but you still answer for security.'],
   ['Stopping the activity that creates the risk.', 'That’s “avoiding” the risk, one of the other three options.']],
  ['How do you describe a risk in one sentence?', 0,
   ['A threat exploits a weakness in an asset, with an impact.', 'Yes: for example, ransomware encrypts the server because there is no offline backup, and the business stops for a week.'],
   ['With a single word, such as “virus”.', 'Too vague: you know neither what is affected, nor through which weakness, nor with what consequences.'],
   ['With the list of installed software.', 'That’s an inventory, which is useful, but it isn’t a risk.']],
  ['Is an organization that ticks every box in an audit necessarily secure?', 2,
   ['Yes, the audit proves it.', 'No: an audit checks requirements, it doesn’t guarantee everything is protected.'],
   ['Yes, if the audit covers ISO 27001.', 'Even with a recognized standard, you can tick every box and still be vulnerable.'],
   ['No: compliance is a floor, not a ceiling.', 'Yes: compliance is not the same as security.']]
 ]
},
'reperer-phishing': {
 fr: [
  ['Pour vérifier l’expéditeur d’un email, que faut-il regarder ?', 1,
   ['Le nom affiché.', 'Il s’imite en deux secondes : n’importe qui peut s’afficher « Votre banque ».'],
   ['L’adresse complète.', 'Oui : une lettre changée ou un domaine rallongé (« banque-verification… ») doit alerter.'],
   ['Le logo dans le message.', 'Un logo se copie en un clic : il ne prouve rien.']],
  ['Un message sans aucune faute d’orthographe est-il fiable ?', 2,
   ['Oui : les escrocs font toujours des fautes.', 'Plus maintenant : avec les outils d’IA, les messages frauduleux sont souvent bien écrits.'],
   ['Oui, s’il contient votre nom.', 'Un message piégé peut être personnalisé avec votre nom : ce n’est pas une preuve.'],
   ['Pas forcément : fiez-vous plutôt à la demande et au contexte.', 'Oui : mot de passe, code, virement urgent… c’est ce qu’on vous demande qui doit alerter.']],
  ['Vous avez tapé votre mot de passe sur une fausse page. Que faire ?', 0,
   ['Le changer tout de suite, sur le vrai site et partout où il sert, et activer la double authentification.', 'Oui, et prévenez votre service informatique : plus l’alerte est rapide, plus les dégâts sont limités.'],
   ['Attendre de voir s’il se passe quelque chose.', 'Attendre laisse du temps à l’attaquant : il essaiera votre mot de passe sans prévenir.'],
   ['Supprimer l’email et ne rien dire.', 'Pas de silence : changer le mot de passe et prévenir permet de limiter les dégâts.']]
 ],
 en: [
  ['To check who sent an email, what should you look at?', 1,
   ['The display name.', 'It can be faked in two seconds: anyone can show up as “Your bank”.'],
   ['The full address.', 'Yes: a swapped letter or a padded domain (“bank-verification…”) is a red flag.'],
   ['The logo in the message.', 'A logo can be copied in one click: it proves nothing.']],
  ['Is a message without a single spelling mistake trustworthy?', 2,
   ['Yes: scammers always make mistakes.', 'Not any more: with AI tools, fraudulent messages are often well written.'],
   ['Yes, if it includes your name.', 'A malicious message can be personalized with your name: that’s no proof.'],
   ['Not necessarily: rely on the request and the context instead.', 'Yes: a password, a code, an urgent transfer… it’s what you are asked for that should raise the alarm.']],
  ['You typed your password into a fake page. What do you do?', 0,
   ['Change it right away, on the real site and everywhere you use it, and turn on two-factor authentication.', 'Yes, and tell your IT team: the faster the alert, the less damage.'],
   ['Wait to see if anything happens.', 'Waiting gives the attacker time: they will try your password without warning.'],
   ['Delete the email and say nothing.', 'Don’t stay silent: changing the password and raising the alert limits the damage.']]
 ]
},
'histoire-chiffrement': {
 fr: [
  ['Comment Jules César chiffrait-il ses messages ?', 2,
   ['Avec une machine à rotors.', 'Ça, c’est Enigma, au XXe siècle.'],
   ['En changeant de décalage à chaque lettre selon un mot-clé.', 'Ça, c’est le chiffre dit de Vigenère, au XVIe siècle.'],
   ['En décalant chaque lettre de trois rangs dans l’alphabet.', 'Oui : A devient D, B devient E. Efficace tant que l’adversaire ignore la méthode.']],
  ['Quelle idée décisive décrit Al-Kindi au IXe siècle ?', 0,
   ['L’analyse fréquentielle : compter les symboles pour retrouver les lettres cachées.', 'Oui : certaines lettres reviennent plus souvent que d’autres, ce qui trahit les chiffres à simple substitution.'],
   ['La clé publique.', 'Elle arrive bien plus tard, en 1976, avec Diffie et Hellman.'],
   ['Le premier calculateur électronique.', 'Colossus entre en service en 1944, à Bletchley Park.']],
  ['Selon Kerckhoffs, sur quoi doit reposer la sécurité d’un système de chiffrement ?', 1,
   ['Sur le secret de la méthode.', 'Non : une méthode finit toujours par être connue, comme le montre toute cette histoire.'],
   ['Sur le secret de la clé.', 'Oui : la méthode peut être publique, comme AES ; seule la clé doit rester secrète.'],
   ['Sur la longueur du message.', 'Non : un message long ou court doit être protégé de la même façon, par la clé.']]
 ],
 en: [
  ['How did Julius Caesar encrypt his messages?', 2,
   ['With a rotor machine.', 'That’s Enigma, in the 20th century.'],
   ['By changing the shift for each letter according to a keyword.', 'That’s the so-called Vigenère cipher, in the 16th century.'],
   ['By shifting each letter three places down the alphabet.', 'Yes: A becomes D, B becomes E. Effective as long as the enemy doesn’t know the method.']],
  ['What decisive idea did Al-Kindi describe in the 9th century?', 0,
   ['Frequency analysis: counting symbols to work out the hidden letters.', 'Yes: some letters appear more often than others, which gives away simple substitution ciphers.'],
   ['Public-key cryptography.', 'That came much later, in 1976, with Diffie and Hellman.'],
   ['The first electronic computer.', 'Colossus went into service in 1944, at Bletchley Park.']],
  ['According to Kerckhoffs, what should an encryption system’s security rest on?', 1,
   ['Keeping the method secret.', 'No: a method always ends up being known, as this whole history shows.'],
   ['Keeping the key secret.', 'Yes: the method can be public, like AES; only the key must stay secret.'],
   ['The length of the message.', 'No: a long or short message must be protected the same way, by the key.']]
 ]
},
'risque-incertitude': {
 fr: [
  ['Selon Frank Knight, quelle différence entre risque et incertitude ?', 0,
   ['Le risque : on connaît les issues et leurs probabilités. L’incertitude : on ne les connaît pas.', 'Oui : un jeu de dés relève du risque. La plupart des menaces cyber relèvent plutôt de l’incertitude.'],
   ['Le risque est grave, l’incertitude est bénigne.', 'Non : la différence porte sur ce que l’on sait, pas sur la gravité.'],
   ['Ce sont deux mots pour la même chose.', 'Justement non : c’est toute l’idée de Knight de les distinguer.']],
  ['Dans une matrice de risques notée de 1 à 5, un score de 12 vaut-il « deux fois » un score de 6 ?', 1,
   ['Oui, c’est une simple multiplication.', 'Les notes de 1 à 5 sont des rangs, pas des mesures : le calcul ne donne pas un rapport réel.'],
   ['Non : les notes sont des rangs, la matrice sert à comparer et à décider.', 'Oui : on l’utilise comme une conversation, pas comme une vérité.'],
   ['Oui, si l’impact est financier.', 'Même en argent, une note de 1 à 5 reste un rang : elle ne dit pas « combien ».']],
  ['Qu’est-ce qu’un « cygne noir » ?', 2,
   ['Un attaquant particulièrement discret.', 'Non : l’idée de Taleb concerne un type d’événement, pas un type d’attaquant.'],
   ['Une faille connue mais pas encore corrigée.', 'Non : une faille connue est justement prévisible. Un cygne noir ne l’est pas.'],
   ['Un événement rare, à fort impact, que tout le monde juge évident après coup.', 'Oui : nos tableaux ne le voient pas venir. D’où l’intérêt de préparer l’imprévu plutôt que de le prédire.']]
 ],
 en: [
  ['According to Frank Knight, what is the difference between risk and uncertainty?', 0,
   ['Risk: you know the possible outcomes and their odds. Uncertainty: you don’t.', 'Yes: a game of dice is risk. Most cyber threats are closer to uncertainty.'],
   ['Risk is serious, uncertainty is harmless.', 'No: the difference is about what you know, not how serious it is.'],
   ['They are two words for the same thing.', 'Quite the opposite: telling them apart is Knight’s whole point.']],
  ['In a risk matrix rated 1 to 5, is a score of 12 “twice” a score of 6?', 1,
   ['Yes, it’s simple multiplication.', 'Ratings from 1 to 5 are ranks, not measurements: the arithmetic doesn’t give a real ratio.'],
   ['No: the ratings are ranks, and the matrix is for comparing and deciding.', 'Yes: use it as a conversation, not as the truth.'],
   ['Yes, if the impact is financial.', 'Even in money terms, a 1-to-5 rating is still a rank: it doesn’t say “how much”.']],
  ['What is a “black swan”?', 2,
   ['A particularly stealthy attacker.', 'No: Taleb’s idea is about a kind of event, not a kind of attacker.'],
   ['A known flaw that hasn’t been fixed yet.', 'No: a known flaw is predictable. A black swan isn’t.'],
   ['A rare, high-impact event that everyone finds obvious in hindsight.', 'Yes: our spreadsheets don’t see it coming. Hence preparing for the unexpected rather than predicting it.']]
 ]
},
'mots-de-passe-longs': {
 fr: [
  ['Tirés au hasard, lequel de ces mots de passe est le plus fort ?', 1,
   ['8 caractères parmi les 94 du clavier.', 'Environ 52 bits : la variété des symboles compte moins que la longueur.'],
   ['12 lettres minuscules.', 'Oui : environ 56 bits. Chaque caractère ajouté pèse plus que des symboles en plus.'],
   ['« P@ssw0rd! »', 'Il n’est pas tiré au hasard : il suit des règles que les logiciels de cassage connaissent par cœur.']],
  ['Pourquoi « P@ssw0rd! » est-il faible malgré majuscule, chiffre et symbole ?', 0,
   ['Il suit des règles bien connues : un mot du dictionnaire, des substitutions évidentes, un symbole à la fin.', 'Oui : les logiciels de cassage essaient ces variantes en premier.'],
   ['Il est trop long.', 'Au contraire : la longueur est une force. Ici, c’est la prévisibilité qui pose problème.'],
   ['Le point d’exclamation est interdit par les sites.', 'Non : les symboles sont acceptés. Le souci, c’est qu’il est facile à deviner.']],
  ['Que recommande aujourd’hui le guide du NIST pour un mot de passe utilisé seul ?', 2,
   ['Le changer tous les trois mois.', 'Plus maintenant : pas de changement forcé sans signe de compromission.'],
   ['Imposer au moins une majuscule, un chiffre et un symbole.', 'Non : le NIST demande de ne plus imposer de règle de composition.'],
   ['Au moins 15 caractères, sans règle de composition imposée.', 'Oui : la longueur d’abord, et l’acceptation des gestionnaires de mots de passe.']]
 ],
 en: [
  ['If chosen at random, which of these passwords is the strongest?', 1,
   ['8 characters from the 94 on the keyboard.', 'About 52 bits: the variety of symbols counts for less than length.'],
   ['12 lowercase letters.', 'Yes: about 56 bits. Each extra character weighs more than adding symbols.'],
   ['“P@ssw0rd!”', 'It isn’t random: it follows rules that cracking software knows by heart.']],
  ['Why is “P@ssw0rd!” weak despite a capital, a digit and a symbol?', 0,
   ['It follows well-known rules: a dictionary word, obvious substitutions, a symbol at the end.', 'Yes: cracking software tries these variants first.'],
   ['It is too long.', 'On the contrary: length is a strength. The problem here is how predictable it is.'],
   ['Sites don’t allow exclamation marks.', 'No: symbols are accepted. The issue is that it’s easy to guess.']],
  ['What does NIST’s guideline now recommend for a password used on its own?', 2,
   ['Changing it every three months.', 'Not any more: no forced changes without a sign of compromise.'],
   ['Requiring at least one capital, one digit and one symbol.', 'No: NIST asks services to stop imposing composition rules.'],
   ['At least 15 characters, with no imposed composition rules.', 'Yes: length first, and password managers must be accepted.']]
 ]
}
};

/* ---------- textes de l’interface ---------- */
const TX = {
 fr: {
  k: 'Quiz', t: 'Avez-vous retenu l’essentiel ?',
  l: 'Trois questions pour vérifier. Choisissez une réponse puis validez : chaque réponse est expliquée. Rien n’est envoyé, seul votre meilleur score reste dans ce navigateur.',
  qn: (i, n) => `Question ${i} sur ${n}`, check: 'Valider', pick: 'Choisissez d’abord une réponse.',
  right: 'Juste !', wrong: 'Pas tout à fait.', good: 'La bonne réponse :', yours: 'Votre réponse', theGood: 'Bonne réponse',
  score: (s, n) => `${s} sur ${n}`, scoreL: 'Votre score :', best: (s, n) => `Votre meilleur score sur ce quiz : ${s} sur ${n}.`,
  m3: 'Parfait : vous avez retenu l’essentiel.', m2: 'Presque : relisez l’explication de la question manquée.', m1: 'Relisez l’article à votre rythme, puis réessayez.',
  again: 'Recommencer',
  pcAsk: 'Cet article est une étape du parcours « Débuter en cyber ». Voulez-vous la marquer comme faite ?', pcMark: 'Marquer l’étape comme faite',
  pcOk: 'Étape marquée comme faite dans le parcours.', pcSee: 'Voir le parcours'
 },
 en: {
  k: 'Quiz', t: 'Did you get the key points?',
  l: 'Three questions to check. Choose an answer, then check it: every answer is explained. Nothing is sent; only your best score stays in this browser.',
  qn: (i, n) => `Question ${i} of ${n}`, check: 'Check answer', pick: 'Choose an answer first.',
  right: 'Correct!', wrong: 'Not quite.', good: 'The right answer:', yours: 'Your answer', theGood: 'Right answer',
  score: (s, n) => `${s} out of ${n}`, scoreL: 'Your score:', best: (s, n) => `Your best score on this quiz: ${s} out of ${n}.`,
  m3: 'Perfect: you got the key points.', m2: 'Almost: read the explanation for the question you missed.', m1: 'Read the article again at your own pace, then try again.',
  again: 'Start again',
  pcAsk: 'This article is a step in the “Getting started in cyber” path. Would you like to mark it as done?', pcMark: 'Mark the step as done',
  pcOk: 'Step marked as done in the path.', pcSee: 'See the path'
 }
};
const tx = k => TX[L()][k];

/* ---------- meilleur score (dans ce navigateur seulement) ---------- */
function getBest(slug){
  const v = store.get(KEY, null), b = v && v.best && typeof v.best === 'object' ? v.best[slug] : null;
  return Number.isInteger(b) && b >= 0 && b <= 3 ? b : null;
}
function setBest(slug, s){
  const v = store.get(KEY, null), best = v && v.best && typeof v.best === 'object' ? Object.assign({}, v.best) : {};
  if (!Number.isInteger(best[slug]) || s > best[slug]) best[slug] = s;
  for (const k of Object.keys(best)) if (!Q[k]) delete best[k];
  store.set(KEY, {v: 1, best});
}

/* ---------- rendu ---------- */
function body(slug){
  const qs = Q[slug][L()], n = qs.length, b = getBest(slug);
  return `<p class="kicker" id="qz-k">${esc(tx('k'))}</p>
   <h2 id="qz-h" tabindex="-1">${esc(tx('t'))}</h2>
   <p class="qz-lead">${esc(tx('l'))}</p>
   <p class="qz-best"${b === null ? ' hidden' : ''}>${b === null ? '' : esc(tx('best')(b, n))}</p>
   ${qs.map((q, i) => `<fieldset class="qz-q" data-q="${i}">
    <legend><span class="qz-n">${esc(tx('qn')(i + 1, n))}</span><span class="qz-t">${esc(q[0])}</span></legend>
    <div class="qz-opts">${q.slice(2).map((o, j) => `<label class="qz-o"><input type="radio" name="qz-a${i}" value="${j}"><span class="qz-ot">${esc(o[0])}</span></label>`).join('')}</div>
    <p class="qz-act"><button type="button" class="btn alt qz-go">${esc(tx('check'))}</button></p>
    <p class="qz-fb" id="qz-fb${i}" tabindex="-1" hidden></p>
   </fieldset>`).join('')}
   <div class="qz-res" role="status" aria-live="polite"></div>
   <div class="qz-end" hidden></div>`;
}

function mount(sec, slug){
  sec.innerHTML = body(slug);
  const qs = Q[slug][L()], n = qs.length, answers = new Array(n).fill(null);
  sec.querySelectorAll('.qz-q').forEach(fs => {
    const i = +fs.dataset.q, q = qs[i], fb = fs.querySelector('.qz-fb'), go = fs.querySelector('.qz-go');
    fs.addEventListener('change', () => { if (answers[i] === null){ fb.hidden = true; fb.textContent = ''; } });
    go.addEventListener('click', () => {
      const r = fs.querySelector('input:checked');
      if (!r){ fb.className = 'qz-fb is-hint'; fb.textContent = tx('pick'); fb.hidden = false; fb.focus(); return; }
      const j = +r.value, ok = q[1], good = j === ok, opts = q.slice(2);
      answers[i] = good;
      fs.classList.add('is-done', good ? 'is-ok' : 'is-ko');
      fs.querySelectorAll('.qz-o').forEach((lab, k) => {
        lab.querySelector('input').disabled = true;
        if (k === ok) lab.classList.add('is-good');
        if (k === j && !good) lab.classList.add('is-bad');
        const tags = [k === j ? tx('yours') : '', k === ok ? tx('theGood') : ''].filter(Boolean);
        if (tags.length) lab.insertAdjacentHTML('beforeend', `<span class="qz-tag">${esc(tags.join(' · '))}</span>`);
      });
      go.parentNode.remove();
      fb.className = 'qz-fb ' + (good ? 'is-ok' : 'is-ko');
      fb.innerHTML = good
        ? `<b>${esc(tx('right'))}</b> ${esc(opts[j][1])}`
        : `<b>${esc(tx('wrong'))}</b> ${esc(opts[j][1])}<span class="qz-fix"><b>${esc(tx('good'))}</b> ${esc(opts[ok][0])} ${esc(opts[ok][1])}</span>`;
      fb.hidden = false;
      if (answers.every(a => a !== null)) finish(sec, slug, answers.filter(Boolean).length, n);
      else fb.focus();
    });
  });
}

function finish(sec, slug, s, n){
  setBest(slug, s);
  const res = sec.querySelector('.qz-res'), end = sec.querySelector('.qz-end');
  res.innerHTML = `<p class="qz-score">${esc(tx('scoreL'))} <b>${esc(tx('score')(s, n))}</b></p><p>${esc(s === n ? tx('m3') : s === n - 1 ? tx('m2') : tx('m1'))}</p>`;
  res.classList.add('is-on', s === n ? 'is-ok' : 'is-ko');
  const best = sec.querySelector('.qz-best'), b = getBest(slug);
  best.textContent = tx('best')(b, n); best.hidden = false;
  /* parcours : proposer, sans le faire, de marquer l’étape comme faite */
  const mark = CY.PATH && s === n && document.querySelector('#main .pc-art .pc-mark');
  const offer = mark && mark.getAttribute('aria-pressed') !== 'true';
  end.innerHTML = (offer ? `<div class="qz-pc"><p>${esc(tx('pcAsk'))}</p><p class="qz-pc-a"><button type="button" class="btn alt qz-pc-go">${esc(tx('pcMark'))}</button></p></div>` : '') +
    `<p class="qz-again-p"><button type="button" class="btn alt qz-again">${esc(tx('again'))}</button></p>`;
  end.hidden = false;
  if (offer){
    const pc = end.querySelector('.qz-pc');
    pc.querySelector('.qz-pc-go').addEventListener('click', () => {
      const m = document.querySelector('#main .pc-art .pc-mark');
      if (m && m.getAttribute('aria-pressed') !== 'true') m.click();
      pc.innerHTML = `<p tabindex="-1" class="qz-pc-ok">${esc(tx('pcOk'))} <a class="link-arrow" href="#debuter">${esc(tx('pcSee'))} <span class="arrow" aria-hidden="true">→</span></a></p>`;
      pc.querySelector('.qz-pc-ok').focus();
    });
  }
  end.querySelector('.qz-again').addEventListener('click', () => {
    mount(sec, slug);
    const first = sec.querySelector('input[type=radio]'); if (first) first.focus();
  });
  res.tabIndex = -1; res.focus();
}

function inArticle(h){
  const slug = h.slice(8); if (!Q[slug]) return;
  const art = document.querySelector('#main .art'); if (!art || art.querySelector('.qz')) return;
  const sec = document.createElement('section');
  sec.className = 'qz'; sec.setAttribute('aria-labelledby', 'qz-h');
  const anchor = art.querySelector('.pc-art') || art.querySelector('.art-share');
  anchor ? anchor.before(sec) : art.append(sec);
  mount(sec, slug);
}

CY.hooks.push(h => { if (h.startsWith('article-')) inArticle(h); });

CY.QUIZ = {slugs: () => Object.keys(Q), count: slug => Q[slug] ? Q[slug][L()].length : 0};
})();

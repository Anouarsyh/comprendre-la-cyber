/* =========================================================
   Jeu pédagogique « Phishing ou pas ? » (chargé à la demande, route jeu-phishing).
   Deux niveaux :
   - Débutant (vie personnelle) : les huit emails de data.js / data-en.js (PHISH), plus des SMS piégés
     (smishing), un QR code piégé (quishing) et une fausse demande de validation de double authentification
     (fatigue MFA), mêlés à des messages légitimes.
   - Pro (travail) : consentement d’application (OAuth), bombardement de notifications MFA avec faux support,
     QR code de « réactivation », changement de coordonnées bancaires d’un fournisseur, rappel téléphonique
     d’une fausse facture, SMS au nom de la DSI, et des messages légitimes.
   - 24 déc. 2026 : impôts, livraison attendue, faux CAPTCHA (commande jamais montrée) ; paie, faux recruteur, accès approuvé.
   Tout est fictif : marques inventées, domaines réservés (.example, example.com, example.net : RFC 2606),
   aucun vrai numéro (les numéros sont masqués). Les QR codes dessinés sont décoratifs : ils n’encodent rien.
   Sources vérifiées le 18 décembre 2026 :
   - Cybermalveillance.gouv.fr, « L’hameçonnage par SMS (smishing) » (mis à jour le 23/11/2026) : signaler au 33700 ;
   - Cybermalveillance.gouv.fr, « Le quishing : l’hameçonnage par QR code » (mis à jour le 10/08/2026) : faux QR codes
     collés sur des parcmètres, faux avis de passage, faux QR de confirmation de connexion, vérifier l’adresse avant d’ouvrir ;
   - CISA, « Implementing Number Matching in MFA Applications » (octobre 2022) : « MFA fatigue » ou « push bombing » ;
   - CISA, NSA, FBI, MS-ISAC, « Phishing Guidance: Stopping the Attack Cycle at Phase One » (octobre 2023).
   Rien n’est envoyé ni enregistré : le score reste dans la page.
   ========================================================= */
(function(){
'use strict';
const {$, esc, head, t, D} = CY;
const L = () => CY.LANG;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Les deux réponses ont le même style : seule une icône de couleur douce les distingue (aucune ne paraît « proposée ») */
const PH_ICO = {
  ok: '<svg class="ph-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>',
  ph: '<svg class="ph-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.4v.1"/></svg>'
};

/* ---------- textes propres au jeu ---------- */
const TX = {
 fr: {
  modeL:'Niveau', modes:{deb:'Débutant', pro:'Pro'},
  modeD:{deb:'Vie de tous les jours : emails, SMS, QR codes et demandes de validation sur votre téléphone.', pro:'Au travail : consentement d’application, notifications de double authentification, fournisseurs, faux support et faux rappels.'},
  kind:{mail:'Email', sms:'SMS', qr:'QR code', mfa:'Notification de double authentification', oauth:'Demande d’accès d’une application', chat:'Message instantané', page:'Page web'},
  smsFrom:'SMS de', qrSees:'En le scannant, votre téléphone propose d’ouvrir :', ctx:'Contexte :',
  mfaTitle:'Demande de connexion', mfaQ:'Est-ce vous qui essayez de vous connecter ?', mfaOk:'Approuver', mfaNo:'Refuser',
  oaTitle:'Une application demande l’accès à votre compte', oaPub:'Éditeur', oaWants:'Elle pourra :', oaAllow:'Accepter', oaDeny:'Annuler',
  fakeBtn:'(image : les boutons ne sont pas cliquables)',
  wasPh:'c’était un piège', tip:'Bon réflexe :', clueSr:n => `Indice ${n}, surligné dans le message :`,
  good:'Bon score. Relisez les explications des messages manqués.', end:n => `${n} messages, dont des SMS, un QR code et une demande de validation : les pièges ne passent pas que par l’email.`,
  toPro:'Passer au niveau Pro', toDeb:'Revenir au niveau Débutant', xray:'Radiographier un email suspect',
  src:'Sources : Cybermalveillance.gouv.fr (smishing, quishing), CISA (fatigue MFA, 2022 ; guide contre l’hameçonnage, 2023).'
 },
 en: {
  modeL:'Level', modes:{deb:'Beginner', pro:'Pro'},
  modeD:{deb:'Everyday life: emails, text messages, QR codes and approval requests on your phone.', pro:'At work: app consent, two-factor notifications, suppliers, fake support and fake call-backs.'},
  kind:{mail:'Email', sms:'Text message', qr:'QR code', mfa:'Two-factor notification', oauth:'App access request', chat:'Instant message', page:'Web page'},
  smsFrom:'Text from', qrSees:'When you scan it, your phone offers to open:', ctx:'Context:',
  mfaTitle:'Sign-in request', mfaQ:'Are you trying to sign in?', mfaOk:'Approve', mfaNo:'Deny',
  oaTitle:'An app is asking for access to your account', oaPub:'Publisher', oaWants:'It will be able to:', oaAllow:'Accept', oaDeny:'Cancel',
  fakeBtn:'(picture: the buttons cannot be clicked)',
  wasPh:'it was a trap', tip:'Good habit:', clueSr:n => `Clue ${n}, highlighted in the message:`,
  good:'Good score. Reread the explanations for the messages you missed.', end:n => `${n} messages, including texts, a QR code and an approval request: traps don’t only come by email.`,
  toPro:'Try the Pro level', toDeb:'Back to the Beginner level', xray:'X-ray a suspicious email',
  src:'Sources: Cybermalveillance.gouv.fr (smishing, quishing), CISA (MFA fatigue, 2022; phishing guidance, 2023).'
 }
};
const x = k => TX[L()][k];

/* ---------- nouveaux scénarios (mêmes entrées, dans le même ordre, en FR et en EN) ---------- */
const NEW = {
 fr: {
  deb: [
   {kind:'sms', de:'06 •• •• •• •• (numéro inconnu)', objet:'SMS reçu à 08:14', corps:'Livraison : votre colis n’a pas pu être remis. Des frais de réexpédition de 1,99 € sont à régler avant ce soir : <span class="fake">livraison-suivi.example.com/xk2</span>', piege:true,
    why:['Un petit montant à payer par lien : le but est de récupérer votre numéro de carte, pas 1,99 €.','Le message vient d’un numéro de portable inconnu, sans nom de transporteur précis.','Un transporteur ne réclame pas de frais par SMS avec un lien raccourci ou inconnu : suivez le colis depuis le site ou l’application que vous connaissez.'],
    tip:'En France, transférez ce SMS au 33700 (service gratuit), puis supprimez-le.'},
   {kind:'qr', de:'Autocollant sur un parcmètre', objet:'« Payez sans monnaie : scannez ici »', corps:'Un autocollant « Paiement rapide » est collé sur le parcmètre, par-dessus les instructions habituelles.', url:'stationnement-paiement.example.net/ville', piege:true,
    why:['De faux QR codes sont collés sur des parcmètres et des bornes de recharge pour mener à un faux site de paiement.','L’autocollant recouvre les instructions officielles : signe qu’il a été ajouté.','L’adresse affichée n’est pas celle de la commune ni de l’application de stationnement officielle.'],
    tip:'Lisez l’adresse proposée avant de l’ouvrir. Au moindre doute, payez à la machine ou dans l’application officielle.'},
   {kind:'mfa', de:'Application d’authentification CloudNote', objet:'Notification à 02:47', meta:[['Compte','vous@exemple.example'],['Lieu','Pays inconnu'],['Appareil','Navigateur inconnu'],['Demande','4e demande en 3 minutes']],
    ctx:'Vous dormiez : vous n’avez essayé de vous connecter nulle part.', piege:true,
    why:['Si vous n’êtes pas en train de vous connecter, la demande vient de quelqu’un d’autre : il a sans doute déjà votre mot de passe.','Plusieurs demandes à la suite, c’est la « fatigue MFA » : l’attaquant espère un « Approuver » par erreur ou par lassitude.','Refusez, puis changez votre mot de passe depuis l’application ou le site habituel.'],
    tip:'Activez si possible la saisie d’un nombre affiché à l’écran (« number matching ») ou une clé d’accès : un simple « Approuver » ne suffit plus.'},
   {kind:'sms', de:'Banque Atlas', objet:'SMS reçu à 19:02', corps:'Banque Atlas : un paiement de 849,00 € est en cours sur votre carte. Si vous n’en êtes pas à l’origine, appelez immédiatement notre service fraude au 0X XX XX XX XX (numéro masqué dans ce jeu).', piege:true,
    why:['C’est le scénario du « faux conseiller » : le numéro mène à un escroc qui vous fera « annuler » la fraude… en validant ses opérations.','Le nom affiché d’un SMS peut être usurpé : il ne prouve pas que la banque l’a envoyé.','La peur d’une grosse dépense pousse à appeler sans vérifier.'],
    tip:'Appelez le numéro au dos de votre carte ou passez par l’application de la banque. Votre banque ne vous demandera jamais de valider une opération pour en « annuler » une autre.'},
   {kind:'sms', de:'CloudNote', objet:'SMS reçu à 10:31', corps:'CloudNote : votre code de connexion est 482913. Il expire dans 10 minutes. Ne le communiquez à personne : nous ne vous le demanderons jamais.', ctx:'Vous venez de taper votre mot de passe sur le site CloudNote, que vous avez ouvert vous-même.', piege:false,
    why:['Vous attendiez ce code : vous venez de demander à vous connecter.','Il n’y a aucun lien, aucune demande d’argent, et le message rappelle de ne pas partager le code.','Si un jour vous recevez ce code sans l’avoir demandé, quelqu’un a votre mot de passe : changez-le.'],
    tip:'Ne donnez jamais ce code à quelqu’un qui vous appelle ou vous écrit, même s’il se présente comme le service client.'}
  , {kind:'mail', de:'Impôts, remboursements <remboursement@remboursement-impot.example.net>', objet:'Votre remboursement d’impôt', corps:'Bonjour,\n\nVous avez droit à un remboursement d’impôt. Pour le recevoir, indiquez votre numéro de carte bancaire ici : <span class="fake">remboursement-impot.example.net/formulaire</span>\n\nSans réponse avant le 31 décembre, il sera annulé.', piege:true,
    why:['Personne n’a besoin de votre carte pour vous verser de l’argent : c’est elle que le formulaire veut voler.','Le domaine n’est pas celui de l’administration.','Bonne nouvelle, délai, menace de perte : tout pousse à agir sans vérifier.'],
    tip:'Tapez vous-même l’adresse officielle du site des impôts pour vérifier.'},
   {kind:'sms', de:'RapidoColis', objet:'SMS reçu à 11:20', corps:'RapidoColis : votre colis de Librairie du Port arrive demain entre 9 h et 13 h. Rien à payer. Suivi : <span class="fake">rapidocolis.example/suivi</span>', ctx:'Hier, vous avez commandé un livre chez Librairie du Port ; son email de confirmation annonce RapidoColis et ce site de suivi.', piege:false,
    why:['Vous attendez ce colis, de ce transporteur.','Ni paiement, ni code, ni urgence.','Le site de suivi est celui donné par la boutique.'],
    tip:'Dans le doute, suivez le colis depuis votre compte sur le site de la boutique.'},
   {kind:'page', de:'pdf-convertir-gratuit.example (site trouvé par une recherche)', objet:'Êtes-vous un humain ?', corps:'Après la case « Je ne suis pas un robot », la page affiche :\n« Pour finir la vérification : 1. Touche Windows + R. 2. Ctrl + V (le code a été copié pour vous). 3. Entrée. »\n\n[commande masquée dans ce jeu]', piege:true,
    why:['Aucun vrai contrôle anti-robot ne fait ouvrir la fenêtre Exécuter de votre ordinateur.','Le « code » copié est une commande : la coller puis valider lance vous-même le programme de l’attaquant.','Un site inconnu, trouvé par une recherche.'],
    tip:'Fermez l’onglet sans rien coller. Si c’est fait : débranchez l’appareil d’internet, prévenez le support, changez vos mots de passe depuis un autre appareil.'}
  ],
  pro: [
   {kind:'oauth', de:'Page ouverte depuis un email « Document à signer »', objet:'PDF Signature Express', pub:'Éditeur non vérifié', perms:['Lire, modifier et envoyer vos emails','Lire vos contacts','Garder l’accès quand vous n’êtes pas connecté'],
    ctx:'Vous avez cliqué sur « Ouvrir le document » dans un email d’un expéditeur externe. La page de connexion était la vraie, celle de votre entreprise ; puis cette demande est apparue.', piege:true,
    why:['C’est un « hameçonnage par consentement » : pas besoin de voler votre mot de passe, l’application demande elle-même un accès durable à votre messagerie.','Un outil de signature n’a aucune raison de lire et d’envoyer vos emails ni de garder l’accès hors connexion.','« Éditeur non vérifié » et un lien arrivé par email externe : deux signaux d’alerte.'],
    tip:'Annulez et prévenez l’équipe sécurité. Côté administration : limiter le consentement des utilisateurs aux éditeurs vérifiés et faire valider les autres demandes.'},
   {kind:'chat', de:'« Support IT » (compte externe)', objet:'Message instantané à 06:14', corps:'Bonjour, ici le support informatique. Nous migrons votre compte ce matin : vous allez recevoir plusieurs demandes de validation sur votre téléphone. Merci d’approuver la prochaine pour terminer la migration.', ctx:'Votre téléphone vient d’afficher cinq demandes de connexion de suite, alors que vous ne vous connectiez à rien.', piege:true,
    why:['Bombardement de notifications puis faux support qui demande d’approuver : c’est la fatigue MFA, avec une touche d’ingénierie sociale.','Le support ne vous demande jamais d’approuver une connexion que vous n’avez pas lancée.','Le message vient d’un compte externe à l’entreprise, à une heure inhabituelle.'],
    tip:'Refusez toutes les demandes, signalez-les à l’équipe sécurité par un canal connu, et changez votre mot de passe : il est probablement compromis.'},
   {kind:'mfa', de:'Application d’authentification de l’entreprise', objet:'Notification à 09:03', meta:[['Compte','vous@entreprise.example'],['Lieu','Votre ville, réseau de l’entreprise'],['Application','Intranet'],['Nombre à saisir','Celui affiché sur votre écran : 47']],
    ctx:'Vous venez d’ouvrir l’intranet vous-même et de taper votre mot de passe ; l’écran de connexion affiche le nombre 47.', piege:false,
    why:['Vous êtes à l’origine de la connexion, à l’instant, depuis votre poste.','Le lieu et l’application correspondent à ce que vous faites.','La saisie du nombre affiché à l’écran (« number matching ») empêche d’approuver la connexion de quelqu’un d’autre par réflexe.'],
    tip:'Le bon réflexe reste le même : n’approuvez que ce que vous venez de lancer vous-même.'},
   {kind:'qr', de:'Email de « Sécurité des comptes » <securite@comptes-entreprise.example.net>', objet:'Votre double authentification expire aujourd’hui', corps:'Pour éviter le blocage de votre compte, scannez ce QR code avec votre téléphone et confirmez votre identité avant 17 h.', url:'mfa-reactivation.example.net/login', piege:true,
    why:['Un QR code dans un email sert souvent à contourner les filtres : le lien n’est pas lisible par la passerelle de messagerie, et le téléphone personnel est moins protégé.','Le domaine de l’expéditeur et celui du QR code ne sont pas ceux de l’entreprise.','L’urgence (« aujourd’hui », « blocage ») est un levier classique.'],
    tip:'Ne scannez pas un QR code reçu par email pour vous connecter. Signalez le message avec le bouton de votre messagerie.'},
   {kind:'mail', de:'Comptabilité Bureautique Plus <compta@bureautique-plus.example>', objet:'Changement de nos coordonnées bancaires', corps:'Bonjour,\n\nSuite à un changement de banque, merci d’utiliser à partir d’aujourd’hui nos nouvelles coordonnées bancaires (ci-jointes) pour le règlement de la facture F-2026-118 de 14 380 €, qui arrive à échéance vendredi.\n\nCordialement,\nService comptable', pj:'Nouvelles_coordonnees.pdf', ctx:'Ce fournisseur est réel et l’adresse est bien la sienne, déjà utilisée dans vos échanges.', piege:true,
    why:['C’est la fraude au changement de coordonnées bancaires : la boîte du fournisseur peut avoir été piratée, l’adresse exacte ne prouve donc rien.','La demande arrive juste avant une échéance, avec un montant élevé.','Ce genre de changement se vérifie toujours par téléphone, avec un numéro déjà connu (pas celui du message), et passe par une double validation.'],
    tip:'Procédure : rappel du fournisseur sur un numéro de référence, validation par une deuxième personne, et attention renforcée sur le premier virement.'},
   {kind:'mail', de:'GéoSécurité Plus <facturation@geosecurite-plus.example.com>', objet:'Confirmation de renouvellement : 399,99 €', corps:'Votre abonnement annuel GéoSécurité Plus a été renouvelé automatiquement. Montant prélevé : 399,99 €.\n\nSi vous n’êtes pas à l’origine de ce renouvellement, appelez notre service d’annulation sous 24 h au 0X XX XX XX XX (numéro masqué dans ce jeu).', ctx:'Votre entreprise n’a jamais utilisé ce service.', piege:true,
    why:['C’est un « rappel piégé » : pas de lien ni de pièce jointe à bloquer, seulement un numéro. Au téléphone, un faux conseiller vous fera installer un outil de prise en main à distance.','Un abonnement que personne ne connaît, avec un délai court pour réagir.','Le but est de vous faire appeler vous-même, ce qui inspire confiance.'],
    tip:'N’appelez pas. Vérifiez auprès de la comptabilité et signalez le message à l’équipe sécurité.'},
   {kind:'sms', de:'DSI-INFO', objet:'SMS reçu à 07:55', corps:'DSI : votre accès VPN sera désactivé ce soir suite à la mise à jour de sécurité. Reconnectez-vous ici pour le conserver : <span class="fake">vpn-entreprise-maj.example.com</span>', piege:true,
    why:['Le nom affiché d’un SMS (« DSI-INFO ») se falsifie facilement.','Le lien n’est pas un domaine de l’entreprise, et le service informatique ne demande pas de se reconnecter par SMS.','La menace de coupure le soir même pousse à agir vite.'],
    tip:'Ne cliquez pas, et vérifiez sur l’intranet ou auprès du support par un canal connu.'},
   {kind:'mail', de:'Direction des systèmes d’information <dsi@entreprise.example>', objet:'Maintenance de la messagerie samedi de 8 h à 12 h', corps:'Bonjour,\n\nUne maintenance de la messagerie aura lieu samedi de 8 h à 12 h. Le service pourra être interrompu quelques minutes.\n\nVous n’avez rien à faire. Le détail est publié sur l’intranet, rubrique Informatique.\n\nLa DSI', ctx:'Cette maintenance a été annoncée à la dernière réunion d’équipe.', piege:false,
    why:['L’expéditeur est le domaine habituel de l’entreprise et le contenu confirme une annonce déjà faite.','Aucun lien, aucune pièce jointe, aucune action demandée.','Il renvoie vers l’intranet que vous connaissez, sans adresse à taper.'],
    tip:'Même légitime, un message n’a jamais à vous demander votre mot de passe.'},
   {kind:'mail', de:'Inès, chef de projet <ines.projet@entreprise.example>', objet:'Compte rendu de la réunion d’hier', corps:'Bonjour à tous,\n\nComme convenu hier, voici le compte rendu de la réunion de lancement. Il est rangé dans l’espace partagé du projet, sur l’intranet : <span class="fake">intranet.entreprise.example/projets/lancement</span>\n\nBonne journée,\nInès', ctx:'Inès avait annoncé ce compte rendu en fin de réunion.', piege:false,
    why:['Message attendu, d’une collègue identifiée, depuis le domaine de l’entreprise.','Le lien mène à l’intranet habituel, sans page de connexion inattendue.','Aucune urgence, aucun montant, aucune pièce jointe exécutable.'],
    tip:'En cas de doute sur un lien, passez par vos favoris ou l’intranet plutôt que par l’email.'}
  , {kind:'mail', de:'Paie <paie@rh-portail-salaries.example.com>', objet:'Clôture de la paie ce soir', corps:'Bonjour,\n\nPour que votre salaire soit versé à temps, connectez-vous au portail avant ce soir et confirmez votre RIB : <span class="fake">rh-portail-salaries.example.com/connexion</span>', ctx:'Votre entreprise utilise entreprise.example ; la paie se gère dans l’intranet.', piege:true,
    why:['Le domaine n’est pas celui de l’entreprise.','Le faux portail vole votre mot de passe, puis votre RIB est remplacé pour détourner le salaire.','Une urgence de fin de mois, crédible.'],
    tip:'Ouvrez le portail RH depuis l’intranet ou vos favoris, et signalez le message.'},
   {kind:'chat', de:'Recruteuse « Quarvelle » (compte récent)', objet:'Réseau professionnel, 21:40', corps:'Bonjour ! Poste d’ingénieur sécurité bien payé chez Quarvelle. Petit test technique : téléchargez le projet et lancez-le sur votre poste de travail. <span class="fake">quarvelle-recrutement.example.net/test.zip</span>', ctx:'Vous n’avez postulé nulle part.', piege:true,
    why:['Lancer le projet d’un inconnu, c’est exécuter son code : vol de mots de passe, de sessions, d’accès.','Compte récent, proposition flatteuse non demandée : le scénario des faux recrutements de profils techniques.','Le poste de travail est celui qui a le plus d’accès.'],
    tip:'Ne lancez jamais le code d’un inconnu. Vérifiez l’entreprise par son site officiel et signalez le compte.'},
   {kind:'mail', de:'Support informatique <support@entreprise.example>', objet:'Ticket INC-4821 : accès approuvé', corps:'Bonjour,\n\nVotre demande d’accès à l’outil de comptabilité (ticket INC-4821, créé ce matin) est approuvée. L’outil apparaît dans votre portail d’applications habituel. Rien d’autre à faire.', ctx:'Vous avez ouvert ce ticket vous-même ce matin.', piege:false,
    why:['Il répond à votre propre demande, avec le bon numéro.','Domaine de l’entreprise ; ni lien, ni pièce jointe, ni mot de passe.','Il renvoie vers un portail connu.'],
    tip:'Un « accès approuvé » que vous n’avez pas demandé, ou avec un lien de connexion : signalez-le.'}
  ]
 },
 en: {
  deb: [
   {kind:'sms', de:'07•• ••• ••• (unknown number)', objet:'Text received at 08:14', corps:'Delivery: your parcel could not be delivered. A redelivery fee of €1.99 must be paid before tonight: <span class="fake">delivery-tracking.example.com/xk2</span>', piege:true,
    why:['A small amount to pay through a link: the goal is your card number, not €1.99.','The message comes from an unknown mobile number, with no specific carrier name.','A carrier does not ask for fees by text with a shortened or unknown link: track the parcel from the website or app you know.'],
    tip:'In France, forward the text to 33700 (a free service); many countries have a similar reporting number. Then delete it.'},
   {kind:'qr', de:'Sticker on a parking meter', objet:'“Pay without coins: scan here”', corps:'A “Quick payment” sticker has been stuck on the parking meter, over the usual instructions.', url:'parking-payment.example.net/city', piege:true,
    why:['Fake QR codes are stuck on parking meters and charging stations to lead to a fake payment site.','The sticker covers the official instructions: a sign that it was added.','The address shown is neither the town’s nor the official parking app’s.'],
    tip:'Read the address offered before opening it. If in doubt, pay at the machine or in the official app.'},
   {kind:'mfa', de:'CloudNote authenticator app', objet:'Notification at 02:47', meta:[['Account','you@example.example'],['Location','Unknown country'],['Device','Unknown browser'],['Request','4th request in 3 minutes']],
    ctx:'You were asleep: you weren’t trying to sign in anywhere.', piege:true,
    why:['If you aren’t signing in, the request comes from someone else: they probably already have your password.','Several requests in a row is “MFA fatigue”: the attacker hopes for an “Approve” by mistake or out of weariness.','Deny, then change your password from the usual app or website.'],
    tip:'If you can, turn on entering a number shown on screen (“number matching”) or a passkey: a simple “Approve” is no longer enough.'},
   {kind:'sms', de:'Atlas Bank', objet:'Text received at 19:02', corps:'Atlas Bank: a payment of €849.00 is in progress on your card. If you did not make it, call our fraud team immediately on 0X XX XX XX XX (number hidden in this game).', piege:true,
    why:['This is the “fake bank adviser” scam: the number leads to a fraudster who will have you “cancel” the fraud… by approving their transactions.','The sender name of a text can be spoofed: it does not prove that the bank sent it.','Fear of a large payment pushes you to call without checking.'],
    tip:'Call the number on the back of your card or use your bank’s app. Your bank will never ask you to approve a transaction to “cancel” another one.'},
   {kind:'sms', de:'CloudNote', objet:'Text received at 10:31', corps:'CloudNote: your sign-in code is 482913. It expires in 10 minutes. Don’t share it with anyone: we will never ask you for it.', ctx:'You have just typed your password on the CloudNote website, which you opened yourself.', piege:false,
    why:['You were expecting this code: you have just asked to sign in.','There is no link, no request for money, and the message reminds you not to share the code.','If you ever get this code without asking for it, someone has your password: change it.'],
    tip:'Never give this code to anyone who calls or writes to you, even if they say they are customer service.'}
  , {kind:'mail', de:'Tax Office <refunds@tax-refund-online.example.net>', objet:'Your tax refund', corps:'Hello,\n\nYou are entitled to a tax refund. To receive it, enter your card number here: <span class="fake">tax-refund-online.example.net/form</span>\n\nWithout a reply by 31 December, it will be cancelled.', piege:true,
    why:['Nobody needs your card to pay you money: the form wants to steal it.','The domain is not the tax office’s.','Good news, a deadline, a threat of loss: all to make you act without checking.'],
    tip:'Type the official tax website address yourself to check.'},
   {kind:'sms', de:'RapidoParcel', objet:'Text received at 11:20', corps:'RapidoParcel: your parcel from Harbour Books arrives tomorrow between 9 am and 1 pm. Nothing to pay. Tracking: <span class="fake">rapidoparcel.example/track</span>', ctx:'Yesterday you ordered a book from Harbour Books; its confirmation email names RapidoParcel and this tracking site.', piege:false,
    why:['You are expecting this parcel, from this carrier.','No payment, no code, no urgency.','The tracking site is the one the shop gave.'],
    tip:'If in doubt, track the parcel from your account on the shop’s website.'},
   {kind:'page', de:'free-pdf-convert.example (site found through a search)', objet:'Are you human?', corps:'After the “I’m not a robot” box, the page shows:\n“To finish verifying: 1. Windows key + R. 2. Ctrl + V (the code has been copied for you). 3. Enter.”\n\n[command hidden in this game]', piege:true,
    why:['No real anti-robot check makes you open your computer’s Run window.','The copied “code” is a command: pasting it and pressing Enter runs the attacker’s program yourself.','An unknown site, found through a search.'],
    tip:'Close the tab without pasting anything. If it’s done: disconnect the device from the internet, tell IT support, change your passwords from another device.'}
  ],
  pro: [
   {kind:'oauth', de:'Page opened from a “Document to sign” email', objet:'PDF Signature Express', pub:'Unverified publisher', perms:['Read, change and send your emails','Read your contacts','Keep access when you are not signed in'],
    ctx:'You clicked “Open the document” in an email from an external sender. The sign-in page was the real one, your company’s; then this request appeared.', piege:true,
    why:['This is “consent phishing”: no need to steal your password, the app itself asks for lasting access to your mailbox.','A signing tool has no reason to read and send your emails or keep access while you are signed out.','“Unverified publisher” and a link that came in an external email: two warning signs.'],
    tip:'Cancel and tell the security team. For admins: limit user consent to verified publishers and have other requests approved.'},
   {kind:'chat', de:'“IT Support” (external account)', objet:'Instant message at 06:14', corps:'Hello, IT support here. We are migrating your account this morning: you will get several approval requests on your phone. Please approve the next one to finish the migration.', ctx:'Your phone has just shown five sign-in requests in a row, while you weren’t signing in to anything.', piege:true,
    why:['A flood of notifications, then fake support asking you to approve: this is MFA fatigue with a touch of social engineering.','Support never asks you to approve a sign-in you didn’t start.','The message comes from an account outside the company, at an unusual time.'],
    tip:'Deny every request, report them to the security team through a known channel, and change your password: it is probably compromised.'},
   {kind:'mfa', de:'Company authenticator app', objet:'Notification at 09:03', meta:[['Account','you@company.example'],['Location','Your town, company network'],['Application','Intranet'],['Number to enter','The one on your screen: 47']],
    ctx:'You have just opened the intranet yourself and typed your password; the sign-in screen shows the number 47.', piege:false,
    why:['You started the sign-in, just now, from your computer.','The location and the application match what you are doing.','Entering the number shown on screen (“number matching”) stops you approving someone else’s sign-in by reflex.'],
    tip:'The habit stays the same: only approve what you have just started yourself.'},
   {kind:'qr', de:'“Account Security” email <security@company-accounts.example.net>', objet:'Your two-factor authentication expires today', corps:'To avoid your account being locked, scan this QR code with your phone and confirm your identity before 5 pm.', url:'mfa-reactivation.example.net/login', piege:true,
    why:['A QR code in an email is often used to get past filters: the email gateway cannot read the link, and a personal phone is less protected.','The sender’s domain and the QR code’s domain are not the company’s.','The urgency (“today”, “locked”) is a classic lever.'],
    tip:'Don’t scan a QR code received by email to sign in. Report the message with your email’s report button.'},
   {kind:'mail', de:'Office Supplies Plus Accounts <accounts@officesupplies-plus.example>', objet:'Change of our bank details', corps:'Hello,\n\nFollowing a change of bank, please use our new bank details (attached) from today to pay invoice F-2026-118 for €14,380, due on Friday.\n\nKind regards,\nAccounts team', pj:'New_bank_details.pdf', ctx:'This supplier is real and the address is theirs, already used in your exchanges.', piege:true,
    why:['This is bank-detail change fraud: the supplier’s mailbox may have been hacked, so the exact address proves nothing.','The request comes just before a due date, for a large amount.','Such a change is always checked by phone, on a number you already know (not the one in the message), and goes through a second approval.'],
    tip:'Procedure: call the supplier back on a reference number, have a second person approve, and take extra care with the first transfer.'},
   {kind:'mail', de:'GeoSecurity Plus <billing@geosecurity-plus.example.com>', objet:'Renewal confirmation: €399.99', corps:'Your annual GeoSecurity Plus subscription has been renewed automatically. Amount charged: €399.99.\n\nIf you did not make this renewal, call our cancellation team within 24 hours on 0X XX XX XX XX (number hidden in this game).', ctx:'Your company has never used this service.', piege:true,
    why:['This is “call-back phishing”: no link or attachment to block, only a phone number. On the phone, a fake adviser will have you install a remote-access tool.','A subscription nobody knows about, with a short deadline to react.','The goal is to make you call yourself, which builds trust.'],
    tip:'Don’t call. Check with accounts and report the message to the security team.'},
   {kind:'sms', de:'IT-INFO', objet:'Text received at 07:55', corps:'IT: your VPN access will be disabled tonight following the security update. Sign in again here to keep it: <span class="fake">company-vpn-update.example.com</span>', piege:true,
    why:['The sender name of a text (“IT-INFO”) is easy to fake.','The link is not a company domain, and IT does not ask you to sign in again by text.','The threat of being cut off tonight pushes you to act fast.'],
    tip:'Don’t click, and check on the intranet or with support through a known channel.'},
   {kind:'mail', de:'IT Department <it@company.example>', objet:'Email maintenance on Saturday, 8 am to noon', corps:'Hello,\n\nEmail maintenance will take place on Saturday from 8 am to noon. The service may be interrupted for a few minutes.\n\nYou don’t need to do anything. Details are on the intranet, under IT.\n\nThe IT team', ctx:'This maintenance was announced at the last team meeting.', piege:false,
    why:['The sender uses the company’s usual domain and the content confirms an announcement already made.','No link, no attachment, no action requested.','It points to the intranet you know, without an address to type.'],
    tip:'Even a legitimate message never needs to ask for your password.'},
   {kind:'mail', de:'Ines, project manager <ines.project@company.example>', objet:'Minutes of yesterday’s meeting', corps:'Hello all,\n\nAs agreed yesterday, here are the minutes of the kick-off meeting. They are in the project’s shared space on the intranet: <span class="fake">intranet.company.example/projects/kickoff</span>\n\nHave a good day,\nInes', ctx:'Ines announced these minutes at the end of the meeting.', piege:false,
    why:['An expected message from a known colleague, on the company domain.','The link goes to the usual intranet, with no unexpected sign-in page.','No urgency, no amount, no executable attachment.'],
    tip:'If in doubt about a link, use your bookmarks or the intranet rather than the email.'}
  , {kind:'mail', de:'Payroll <payroll@hr-staff-portal.example.com>', objet:'Payroll closes tonight', corps:'Hello,\n\nTo make sure your salary is paid on time, sign in to the portal before tonight and confirm your bank details: <span class="fake">hr-staff-portal.example.com/sign-in</span>', ctx:'Your company uses company.example; payroll is handled in the intranet.', piege:true,
    why:['The domain is not the company’s.','The fake portal steals your password, then your bank details are replaced to divert your salary.','A believable end-of-month urgency.'],
    tip:'Open the HR portal from the intranet or your bookmarks, and report the message.'},
   {kind:'chat', de:'Recruiter “Quarvelle” (recent account)', objet:'Professional network, 21:40', corps:'Hi! Well-paid security engineer role at Quarvelle. Short technical test: download the project and run it on your work computer. <span class="fake">quarvelle-hiring.example.net/test.zip</span>', ctx:'You haven’t applied anywhere.', piege:true,
    why:['Running a stranger’s project means running their code: stolen passwords, sessions, access.','Recent account, flattering pitch you didn’t ask for: the fake recruitment scenario aimed at technical profiles.','Your work computer is the one with the most access.'],
    tip:'Never run a stranger’s code. Check the company through its official website and report the account.'},
   {kind:'mail', de:'IT Department <support@company.example>', objet:'Ticket INC-4821: access approved', corps:'Hello,\n\nYour request for access to the accounting tool (ticket INC-4821, opened this morning) is approved. The tool appears in your usual app portal. Nothing else to do.', ctx:'You opened this ticket yourself this morning.', piege:false,
    why:['It answers your own request, with the right number.','Company domain; no link, no attachment, no password.','It points to a portal you know.'],
    tip:'An “access approved” you didn’t ask for, or with a sign-in link: report it.'}
  ]
 }
};

/* Lot jeux 2 : après la réponse, les indices s’allument dans le message. Pour chaque puce de l’explication (why), dans le même
   ordre, l’endroit du message qu’elle désigne : un extrait exact du texte affiché, ou un repère (@de expéditeur, @subj objet,
   @url adresse affichée, @pj pièce jointe, @ctx contexte, @perms droits demandés, @btns boutons, @body le message entier).
   mail : les huit emails de data.js / data-en.js (PHISH), deb et pro : les scénarios NEW ci-dessus, dans le même ordre. */
const HL = {
 fr: {
  mail: [
   ['-verification', 'dans les 24 heures', 'confirmez vos identifiants'],
   ['rh@entreprise.example', '@body', 'l’intranet habituel'],
   ['12,90 €', 'Votre colis n°', 'colisexpress-livraison.example.info'],
   ['Urgent et confidentiel', 'mail-perso.example', 'effectues un virement'],
   ['Si c’est vous, vous n’avez rien à faire.', 'ouvrez l’application CloudNote', 'comptes.cloudnote.example'],
   ['@pj', 'Un document a été partagé avec vous.', 'docs-cloudnote-share.example.com'],
   ['entreprlse', 'Validez votre compte', 'Les nouveaux messages seront refusés.'],
   ['vous êtes inscrit à notre club', '@body', 'lien de désinscription']
  ],
  deb: [
   ['1,99 €', '@de', '@url'],
   ['@de', 'par-dessus les instructions habituelles', '@url'],
   ['@ctx', '4e demande en 3 minutes', '@btns'],
   ['appelez immédiatement notre service fraude', '@de', '849,00 €'],
   ['@ctx', 'Ne le communiquez à personne', 'votre code de connexion est 482913']
  , ['numéro de carte bancaire', '@url', 'il sera annulé'],
   ['@ctx', 'Rien à payer.', '@url'],
   ['Touche Windows + R.', 'le code a été copié pour vous', '@de']
  ],
  pro: [
   ['@perms', '@subj', 'Éditeur non vérifié'],
   ['@ctx', 'Merci d’approuver la prochaine', '@de'],
   ['@ctx', 'Votre ville, réseau de l’entreprise', 'Celui affiché sur votre écran'],
   ['scannez ce QR code', 'comptes-entreprise.example.net', 'avant 17 h'],
   ['nos nouvelles coordonnées bancaires', 'qui arrive à échéance vendredi', '@pj'],
   ['appelez notre service d’annulation', '@ctx', '0X XX XX XX XX'],
   ['@de', '@url', 'sera désactivé ce soir'],
   ['dsi@entreprise.example', 'Vous n’avez rien à faire.', 'publié sur l’intranet'],
   ['ines.projet@entreprise.example', '@url', '@body']
  , ['@de', 'confirmez votre RIB', 'avant ce soir'],
   ['téléchargez le projet et lancez-le', '@de', 'sur votre poste de travail'],
   ['ticket INC-4821, créé ce matin', 'support@entreprise.example', 'votre portail d’applications habituel']
  ]
 },
 en: {
  mail: [
   ['-verification', 'within 24 hours.', 'confirm your login details'],
   ['hr@company.example', '@body', 'the usual intranet'],
   ['€12.90', 'Your parcel no.', 'parcelexpress-delivery.example.info'],
   ['Urgent and confidential', 'personal-mail.example', 'make a transfer'],
   ['If this was you, you don’t need to do anything.', 'open the CloudNote app', 'accounts.cloudnote.example'],
   ['@pj', 'A document has been shared with you.', 'docs-cloudnote-share.example.com'],
   ['cornpany', 'Validate your account', 'New messages will be rejected.'],
   ['because you joined our club', '@body', 'unsubscribe link']
  ],
  deb: [
   ['€1.99', '@de', '@url'],
   ['@de', 'over the usual instructions', '@url'],
   ['@ctx', '4th request in 3 minutes', '@btns'],
   ['call our fraud team immediately', '@de', '€849.00'],
   ['@ctx', 'Don’t share it with anyone', 'your sign-in code is 482913']
  , ['card number', '@url', 'it will be cancelled'],
   ['@ctx', 'Nothing to pay.', '@url'],
   ['Windows key + R.', 'the code has been copied for you', '@de']
  ],
  pro: [
   ['@perms', '@subj', 'Unverified publisher'],
   ['@ctx', 'Please approve the next one', '@de'],
   ['@ctx', 'Your town, company network', 'The one on your screen'],
   ['scan this QR code', 'company-accounts.example.net', 'before 5 pm'],
   ['our new bank details', 'due on Friday', '@pj'],
   ['call our cancellation team', '@ctx', '0X XX XX XX XX'],
   ['@de', '@url', 'will be disabled tonight'],
   ['it@company.example', 'You don’t need to do anything.', 'Details are on the intranet'],
   ['ines.project@company.example', '@url', '@body']
  , ['@de', 'confirm your bank details', 'before tonight'],
   ['download the project and run it', '@de', 'on your work computer'],
   ['ticket INC-4821, opened this morning', 'support@company.example', 'your usual app portal']
  ]
 }
};
const SPOT = {'@subj': '#p-subj', '@url': '.fake', '@pj': '.att', '@ctx': '.ph-ctx', '@perms': '.ph-notif ul', '@btns': '.ph-fakebtns', '@body': '.mail-b'};
const flat = v => String(v).replace(/[\u00a0\u202f]/g, ' ');
const bubble = n => `<span class="ph-n" aria-hidden="true">${n}</span>`;
/* Allume l’indice n dans la carte : renvoie true si l’endroit a été trouvé */
function spot(box, what, n){
  const tag = el => { el.classList.add('ph-hl'); el.dataset.n = n; el.insertAdjacentHTML('afterbegin', bubble(n)); return true; };
  if (what === '@de'){ const h = box.querySelector('.mail-h > span:not(.ph-kind)'); return h ? tag(h) : false; }
  if (SPOT[what]){ const el = box.querySelector(SPOT[what]); return el ? tag(el) : false; }
  const want = flat(what), walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, {acceptNode: t => t.parentNode.closest('.ph-n') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  let node;
  while ((node = walk.nextNode())){
    const i = flat(node.nodeValue).indexOf(want);
    if (i < 0) continue;
    const mid = node.splitText(i); mid.splitText(want.length);
    const m = document.createElement('mark'); m.className = 'ph-hl'; m.dataset.n = n;
    mid.parentNode.replaceChild(m, mid); m.appendChild(mid); m.insertAdjacentHTML('afterbegin', bubble(n));
    return true;
  }
  return false;
}
/* Relie chaque puce à son indice : numéro, survol et focus allument les deux */
function lightClues(e){
  const box = $('#p-mail'), fb = $('#p-fb'); if (!box || !fb || !e.hl) return 0;
  box.classList.add('ph-lit', e.piege ? 'ph-trap' : 'ph-safe'); fb.classList.add(e.piege ? 'ph-trap' : 'ph-safe');
  let n = 0;
  fb.querySelectorAll('.fb li').forEach((li, i) => {
    const what = e.hl[i]; if (!what || !spot(box, what, i + 1)) return;
    n++;
    li.classList.add('ph-cl'); li.dataset.n = i + 1; li.tabIndex = 0;
    li.insertAdjacentHTML('afterbegin', bubble(i + 1) + `<span class="vp-sr">${x('clueSr')(i + 1)} </span>`);
  });
  const hot = (k, on) => document.querySelectorAll(`#pg [data-n="${k}"]`).forEach(el => el.classList.toggle('hot', on));
  ['mouseover', 'focusin'].forEach(ev => fb.addEventListener(ev, v => { const li = v.target.closest('.ph-cl'); if (li) hot(li.dataset.n, true); }));
  ['mouseout', 'focusout'].forEach(ev => fb.addEventListener(ev, v => { const li = v.target.closest('.ph-cl'); if (li) hot(li.dataset.n, false); }));
  box.addEventListener('mouseover', v => { const m = v.target.closest('.ph-hl'); if (m) hot(m.dataset.n, true); });
  box.addEventListener('mouseout', v => { const m = v.target.closest('.ph-hl'); if (m) hot(m.dataset.n, false); });
  return n;
}

/* Niveau débutant : les emails de data.js, avec les nouveaux messages intercalés (le premier reste un email) */
function deck(mode){
  const n = NEW[L()] || NEW.fr, H = HL[L()] || HL.fr;
  if (mode === 'pro') return n.pro.map((e, i) => ({...e, hl: H.pro[i]}));
  const mails = D().PHISH.map((e, i) => ({kind:'mail', ...e, hl: H.mail[i]})), add = n.deb.map((e, i) => ({...e, hl: H.deb[i]})), out = [];
  const at = [1, 3, 5, 8, 10];   // positions des nouveaux messages dans la partie
  let m = 0, a = 0;
  while (m < mails.length || a < add.length){
    if (a < add.length && out.length === at[a]) out.push(add[a++]);
    else if (m < mails.length) out.push(mails[m++]);
    else out.push(add[a++]);
  }
  return out;
}

/* QR code décoratif : finders aux trois coins et motif pseudo-aléatoire fixe. Il n’encode rien et ne peut pas être scanné. */
function qrSvg(seed){
  const N = 21; let r = seed || 7, cells = '';
  const rnd = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const finder = (x, y) => x < 8 && y < 8 || x > N - 9 && y < 8 || x < 8 && y > N - 9;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > 0.52) cells += `M${x} ${y}h1v1h-1z`;
  const fp = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return `<svg class="ph-qr" viewBox="-1 -1 ${N + 2} ${N + 2}" aria-hidden="true" focusable="false"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" class="ph-qr-bg"/><path fill-rule="evenodd" d="${fp(0, 0)}${fp(N - 7, 0)}${fp(0, N - 7)}${cells}"/></svg>`;
}

/* Corps de la carte selon le type de message. Les textes des scénarios sont des données de confiance (écrites ici) ;
   seuls les éléments <span class="fake"> y sont utilisés, jamais de lien cliquable. */
function card(e, i){
  const K = x('kind'), kind = e.kind || 'mail';
  const ctx = e.ctx ? `<p class="ph-ctx"><strong>${x('ctx')}</strong> ${esc(e.ctx)}</p>` : '';
  const top = (who, subj) => `<div class="mail-h"><span class="ph-kind">${K[kind]}</span><span><span class="muted">${who}</span> ${esc(e.de)}</span><b id="p-subj">${esc(subj)}</b></div>`;
  let body;
  if (kind === 'sms' || kind === 'chat') body = `${top(kind === 'sms' ? x('smsFrom') : t('from'), e.objet)}<div class="mail-b ph-phone">${ctx}<div class="ph-bubble">${e.corps}</div></div>`;
  else if (kind === 'qr') body = `${top(t('from'), e.objet)}<div class="mail-b">${ctx}${e.corps}<div class="ph-qr-row">${qrSvg(i * 97 + 13)}<p>${x('qrSees')}<br><span class="fake">${esc(e.url)}</span></p></div></div>`;
  else if (kind === 'mfa') body = `${top('', e.objet)}<div class="mail-b ph-phone">${ctx}<div class="ph-notif"><b>${x('mfaTitle')}</b><dl>${e.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p>${x('mfaQ')}</p><div class="ph-fakebtns" aria-hidden="true"><span>${x('mfaNo')}</span><span>${x('mfaOk')}</span></div><p class="note">${x('fakeBtn')}</p></div></div>`;
  else if (kind === 'oauth') body = `${top('', e.objet)}<div class="mail-b">${ctx}<div class="ph-notif"><b>${x('oaTitle')}</b><p><strong>${esc(e.objet)}</strong> · ${x('oaPub')} : ${esc(e.pub)}</p><p>${x('oaWants')}</p><ul>${e.perms.map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="ph-fakebtns" aria-hidden="true"><span>${x('oaDeny')}</span><span>${x('oaAllow')}</span></div><p class="note">${x('fakeBtn')}</p></div></div>`;
  else body = `${top(t('from'), e.objet)}<div class="mail-b">${ctx}${e.corps}${e.pj ? `\n<span class="att">${t('att')} ${esc(e.pj)}</span>` : ''}</div>`;
  return `<div class="mail ph-${kind}" id="p-mail" tabindex="-1" role="group" aria-labelledby="p-of p-subj">${body}</div>`;
}

/* ---------- partie ---------- */
let mode = 'deb', P = [], pIdx = 0, pScore = 0, pDone = false;
function view(){
  return head(t('phK'), t('phT'), t('phL'), 'jeu-phishing') + `<div class="wrap" style="padding-bottom:48px">
  <div class="ph-mode" role="group" aria-label="${x('modeL')}">${['deb', 'pro'].map(m => `<button type="button" class="alt" data-mode="${m}" aria-pressed="${m === mode}">${x('modes')[m]}</button>`).join('')}</div>
  <p class="note" id="ph-mode-d">${x('modeD')[mode]}</p><div id="pg"></div></div>`;
}
function draw(){
  const g = $('#pg');
  if (pIdx >= P.length){
    const ratio = pScore / P.length, m = pScore === P.length ? t('phPerfect') : ratio >= 0.75 ? x('good') : t('phLow');
    g.innerHTML = `<div class="result"><div class="big">${pScore} / ${P.length}</div><div>${m}</div></div><p>${x('end')(P.length)}</p>
    <div class="btns" style="margin-top:16px"><button type="button" id="p-again">${t('again')}</button><button type="button" class="alt" id="p-switch">${mode === 'deb' ? x('toPro') : x('toDeb')}</button><a class="btn alt" href="#article-reperer-phishing">${t('readArticle')}</a><a class="btn alt" href="#outil-radiographie">${x('xray')}</a></div><p class="note">${x('src')}</p>`;
    return;
  }
  const e = P[pIdx];
  g.innerHTML = `<p class="small muted" id="p-of">${t('phOf')(pIdx + 1, P.length, pScore)}</p><div class="prog"><div style="width:${pIdx / P.length * 100}%"></div></div>
  ${card(e, pIdx)}
  ${pDone ? '' : `<div class="btns ph-ans" style="margin-top:16px"><button type="button" class="alt" data-a="0">${PH_ICO.ok}${t('legit')}</button><button type="button" class="alt" data-a="1">${PH_ICO.ph}${t('phish')}</button></div>`}<div id="p-fb"></div>`;
}
/* Lot 0-bis (accessibilité) : le focus va sur « Suivant » ; aria-describedby lui fait lire le verdict et ses raisons */
function feedback(good){
  const e = P[pIdx];
  $('#p-fb').innerHTML = `<div class="fb${good ? '' : ' bad'}"><strong id="p-fb-v">${good ? t('right') : t('wrong')}${t('sep')}${e.piege ? x('wasPh') : t('wasOk')}.</strong><ul id="p-fb-w">${e.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>${e.tip ? `<p><strong>${x('tip')}</strong> ${esc(e.tip)}</p>` : ''}<button type="button" id="p-next" aria-describedby="p-fb-v p-fb-w">${pIdx + 1 < P.length ? t('nextMail') : t('myScore')}</button></div>`;
  lightClues(e);
}
function restart(m){
  if (m) mode = m;
  P = deck(mode); pIdx = 0; pScore = 0; pDone = false;
  document.querySelectorAll('.ph-mode [data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  const d = $('#ph-mode-d'); if (d) d.textContent = x('modeD')[mode];
  draw();
}
function init(){
  restart();
  document.querySelector('.ph-mode').addEventListener('click', ev => {
    const b = ev.target.closest('[data-mode]'); if (!b || b.dataset.mode === mode) return;
    restart(b.dataset.mode);
  });
  $('#pg').addEventListener('click', ev => {
    if (ev.target.id === 'p-again'){ restart(); return; }
    if (ev.target.id === 'p-switch'){ restart(mode === 'deb' ? 'pro' : 'deb'); const m = $('#p-mail'); if (m) m.focus({preventScroll: true}); return; }
    if (ev.target.id === 'p-next'){
      pIdx++; pDone = false; draw();
      /* nouveau message : on remonte en haut de sa carte (l’expéditeur est le premier indice) et on y place le focus */
      const m = $('#p-mail') || $('#pg .result');
      if (m){ if (m.scrollIntoView) m.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'}); if (!m.hasAttribute('tabindex')) m.tabIndex = -1; m.focus({preventScroll: true}); }
      return;
    }
    const b = ev.target.closest('[data-a]'); if (!b || pDone) return;
    const e = P[pIdx], good = (b.dataset.a === '1') === e.piege;
    if (good) pScore++;
    pDone = true; draw(); feedback(good);
    $('#p-next').focus();
  });
}
CY.route('jeu-phishing', view, init);
/* pour les tests : les deux paquets de la langue en cours */
CY.phish = {deck, NEW, HL};
})();

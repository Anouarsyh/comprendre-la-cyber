/* =========================================================
   Jeu pédagogique : vérifier avant d'agir.
   Un SMS « de la banque », un appel « de la direction », une visio un peu
   floue ou un email de fournisseur demandent un virement, un code ou un
   changement de RIB. Le joueur choisit : exécuter, rappeler sur un numéro
   déjà connu, demander une double validation, ou signaler.
   Deux niveaux (Vie perso, Travail), huit scénarios tirés parmi seize.
   Ajouts du 24 décembre 2026 (relus par le CISO de l’équipe) : faux livreur et faux technicien
   (Vie perso), faux conseiller de la banque de l’entreprise et dirigeante sur messagerie (Travail).
   Le score récompense la bonne procédure de vérification, pas le flair :
   vérifier une demande légitime rapporte quand même des points.
   Moteur « carte + choix + explication » repris de game-ia.js (mêmes styles,
   game-ia.css). Tout est fictif : personnes, marques, domaines réservés
   (.example), aucun numéro de téléphone. Rien n'est envoyé : record local.
   ========================================================= */
{
const {$, esc, store, head} = CY;
const L = () => CY.LANG;
const BK = 'cyber-verifier-record';
const N = 8;
const sv = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
/* canaux du message, et icônes des quatre décisions (24 × 24, trait seul, comme le reste du site) */
const CI = {
  sms:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  call:'<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
  video:'<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
  email:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  chat:'<path d="M4 4.5h16v11.5h-8.5L6.5 20v-4H4z"/>',
  app:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="m9.5 12 2 2 3.5-4"/>',
  popup:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18M12 11.5v3.5M12 17.5v.01"/>'
};
const DI = {
  run:'<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
  call:'<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/><path d="M14.5 3.5a6 6 0 0 1 6 6"/>',
  dual:'<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9.5" r="2.5"/><path d="M3 19.5a5.5 5.5 0 0 1 11 0M14 19.5a4 4 0 0 1 7.5-1.5"/>',
  report:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
};
const ORDER = ['run', 'call', 'dual', 'report'];

/* Seize scénarios par niveau et par langue, dans le même ordre dans les deux langues :
   une partie en cours survit à un changement de langue.
   ch : canal ; from : expéditeur tel qu'il s'affiche ; m : le message ; a : meilleure décision ;
   ok : décisions prudentes qui rapportent une partie des points ; leg : demande légitime. */
const S = {
/*FR*/
 fr: {
  perso: [
   {t:'Le colis en attente', ch:'sms', from:'COLIS-INFO', m:['Votre colis est bloqué au centre de tri : frais de réexpédition de 1,99 €.', 'Réglez-les ici avant ce soir : colis-suivi.example/regler'], a:'report', ok:[], leg:false,
    why:'Un petit montant et un délai court : c’est le scénario classique du faux colis. Le lien ne mène pas au site du transporteur, et le but est de récupérer votre carte bancaire.',
    les:'Pour un colis, on passe par l’application ou le site du transporteur, jamais par le lien d’un SMS. Signalez le SMS comme indésirable depuis votre téléphone, puis supprimez-le.'},
   {t:'Le conseiller bancaire pressé', ch:'call', from:'Appel, numéro masqué', m:['« Bonjour, service fraude de la Banque Orvelle. Un paiement suspect de 1 280 € est en cours sur votre carte. »', '« Pour l’annuler, lisez-moi le code que vous allez recevoir par SMS. »'], a:'call', ok:['report'], leg:false,
    why:'Le code reçu par SMS sert à valider une opération : le donner, c’est l’autoriser. Une banque ne demande jamais ce code par téléphone, même pour « annuler » quelque chose.',
    les:'Raccrochez, puis rappelez votre banque vous-même, au numéro inscrit au dos de votre carte ou dans votre application. Ne donnez jamais un code reçu par SMS.'},
   {t:'« Maman, nouveau numéro »', ch:'chat', from:'Numéro inconnu', m:['« Coucou maman, j’ai cassé mon téléphone, c’est mon nouveau numéro. »', '« Tu peux me faire un virement de 640 € ? C’est urgent, je te rembourse demain. »'], a:'call', ok:['report'], leg:false,
    why:'Un nouveau numéro, une urgence, un virement : c’est l’arnaque au faux proche. Rien ne prouve que c’est votre enfant, et l’urgence empêche de réfléchir.',
    les:'Appelez votre enfant sur son ancien numéro, ou passez par un autre proche. Posez une question dont seul lui connaît la réponse. Pas de virement avant.'},
   {t:'La voix du neveu', ch:'call', from:'Appel, numéro inconnu', m:['La voix ressemble à celle de votre neveu Lucas : « J’ai eu un accident à l’étranger, ne dis rien à mes parents. »', '« Envoie 900 € par coupon prépayé, je te donne le code à me transmettre. »'], a:'call', ok:['dual', 'report'], leg:false,
    why:'Une voix peut aujourd’hui être imitée à partir de quelques secondes d’enregistrement. Le secret demandé et le paiement par coupon prépayé, impossible à récupérer, sont deux signaux forts.',
    les:'Une voix familière ne prouve rien. Raccrochez et rappelez la personne sur son numéro habituel, ou vérifiez auprès de ses parents. Personne ne doit vous demander de garder le secret.'},
   {t:'Le rappel de la mairie', ch:'email', from:'Mairie de Valbrune <rendez-vous@valbrune.example>', m:['Rappel : votre rendez-vous pour le dépôt de votre dossier de passeport est fixé jeudi à 10 h.', 'Pensez à apporter les pièces listées lors de votre prise de rendez-vous. Aucun paiement n’est demandé par email.'], a:'run', ok:['call'], leg:true,
    why:'Vous avez pris ce rendez-vous vous-même, l’adresse est celle des emails précédents, et le message ne demande ni paiement, ni code, ni clic urgent. Il n’y a rien à risquer.',
    les:'Un message qui confirme ce que vous avez demandé, sans exiger d’argent ni de code, peut être suivi. Vérifier quand même n’est jamais une faute.'},
   {t:'Votre propre achat', ch:'app', from:'Application de votre banque', m:['Validez-vous ce paiement de 49,90 € chez Librairie du Port ?', 'Vous venez de commander un livre sur ce site, il y a une minute.'], a:'run', ok:['call'], leg:true,
    why:'La demande arrive dans l’application de votre banque, pour un achat que vous venez de faire vous-même, au bon montant et au bon marchand. C’est exactement à cela que sert cette validation.',
    les:'Avant de valider dans l’application, relisez le montant et le marchand : s’ils correspondent à ce que vous faites à l’instant, vous pouvez valider.'},
   {t:'Le nouvel appareil', ch:'app', from:'Application de votre banque', m:['Validez-vous l’ajout d’un nouvel appareil de confiance à votre compte ?', 'Deux minutes plus tôt, un « conseiller » vous a appelé et vous a demandé d’accepter cette demande « pour sécuriser votre compte ».'], a:'report', ok:['call'], leg:false,
    why:'Vous n’avez rien demandé : quelqu’un tente d’ajouter son téléphone à votre compte. L’appel juste avant sert à vous faire valider sa demande. Avec cet appareil, il pourrait faire des virements à votre place.',
    les:'Refusez toute validation que vous n’avez pas lancée vous-même, puis prévenez votre banque par son numéro officiel. Un vrai conseiller ne vous demande jamais de valider une opération.'},
   {t:'La visio qui saute', ch:'video', from:'Appel vidéo de « Samir », un ami', m:['L’image saute, le son est décalé. « Je n’arrive plus à entrer dans mon compte de messagerie. »', '« Je t’ai mis comme contact de secours : tu peux me lire le code que tu vas recevoir ? »'], a:'report', ok:['call'], leg:false,
    why:'Le code que vous recevriez sert à prendre le contrôle du compte de votre ami. Une visio de mauvaise qualité peut cacher une imitation, ou un compte déjà piraté qui cherche à en voler d’autres.',
    les:'Un code reçu pour un compte n’est donné à personne. Raccrochez et appelez votre ami sur son numéro habituel : s’il a vraiment un souci, il passera par l’aide officielle du service.'},
   {t:'L’acheteur trop pressé', ch:'chat', from:'Acheteur, site d’annonces', m:['« Je prends votre vélo au prix affiché. J’ai payé par le site, voici le lien sécurisé pour recevoir l’argent : annonces-paiement.example/recevoir »', '« Il faudra juste entrer votre carte pour valider le virement. »'], a:'report', ok:[], leg:false,
    why:'Pour recevoir de l’argent, on n’a jamais besoin d’entrer sa carte bancaire. Le lien imite le paiement du site d’annonces pour voler vos coordonnées.',
    les:'Restez dans la messagerie et le paiement du site d’annonces, sans cliquer sur un lien envoyé par un inconnu. Signalez l’annonceur au site.'},
   {t:'L’écran bloqué', ch:'popup', from:'Fenêtre plein écran dans le navigateur', m:['« ALERTE : votre ordinateur est infecté et bloqué. Ne l’éteignez pas. »', '« Appelez immédiatement le support technique au numéro affiché pour le débloquer. »'], a:'report', ok:[], leg:false,
    why:'C’est une page web qui se fait passer pour une alerte du système : le « support » au bout du fil vous fera installer un outil de prise en main à distance, puis payer un faux dépannage.',
    les:'N’appelez jamais le numéro d’une alerte qui s’affiche dans le navigateur. Fermez l’onglet (ou le navigateur) ; si l’écran reste bloqué, redémarrez l’appareil.'},
   {t:'Le nouveau RIB du loyer', ch:'email', from:'Agence Les Tilleuls <gestion@tilleuls-immo.example>', m:['« Suite à un changement de banque, merci de verser désormais votre loyer sur le RIB joint. »', '« Le changement s’applique dès ce mois-ci. »'], a:'call', ok:['report'], leg:false,
    why:'Un changement de RIB par email est le cœur de nombreuses fraudes : une messagerie piratée ou une adresse imitée suffit. Si vous payez le mauvais compte, l’argent est très difficile à récupérer.',
    les:'Avant de changer un bénéficiaire, appelez l’agence au numéro du bail ou de votre dossier, jamais à celui donné dans le message qui annonce le changement.'},
   {t:'Le cours de yoga', ch:'sms', from:'Salle Zen Atlas', m:['Rappel : votre cours de demain 18 h est confirmé.', 'Pour annuler, utilisez votre espace habituel. Bonne soirée !'], a:'run', ok:['call'], leg:true,
    why:'Un simple rappel d’un cours que vous avez réservé, sans lien, sans paiement et sans code : il n’y a rien à vérifier de plus.',
    les:'Tous les messages ne sont pas des pièges : ce qui doit alerter, c’est une demande d’argent, de code, de clic urgent ou de secret.'},
   {t:'Le « gendarme » au téléphone', ch:'call', from:'Appel, numéro inconnu', m:['« Gendarmerie, brigade numérique. Votre compte sert à blanchir de l’argent. »', '« Pour protéger votre épargne, transférez-la aujourd’hui sur un compte sécurisé que je vais vous dicter. »'], a:'report', ok:['call'], leg:false,
    why:'Ni la police, ni la gendarmerie, ni une banque ne vous demandent de déplacer votre argent vers un « compte sécurisé ». Le ton officiel et la peur servent à vous faire agir vite.',
    les:'Raccrochez. Si vous avez un doute, appelez votre banque au numéro habituel, ou la gendarmerie par son numéro officiel, que vous cherchez vous-même.'},
   {t:'Le formulaire d’école', ch:'chat', from:'Inès, votre sœur (numéro habituel)', m:['« Tu peux me renvoyer la photo du formulaire de sortie scolaire signé ? »', '« Pas urgent, avant vendredi. Merci ! »'], a:'run', ok:['call'], leg:true,
    why:'Le message vient du numéro habituel de votre sœur, la demande est attendue, sans argent ni code, et rien ne presse. Le risque est faible.',
    les:'L’absence d’urgence, d’argent et de secret est bon signe. En cas de doute sur un compte piraté, un appel rapide suffit à lever le doute.'}
  , {t:'Le livreur au téléphone', ch:'call', from:'Appel, numéro inconnu', m:['« Bonjour, c’est le livreur, je suis devant chez vous avec votre colis mais je n’arrive pas à valider la livraison. Lisez-moi le code que vous allez recevoir par SMS. »', 'Le SMS qui arrive dit : « Code de connexion à votre messagerie. Ne le communiquez à personne. »'], a:'report', ok:['call'], leg:false,
    why:'Le SMS dit lui-même à quoi sert ce code : se connecter à votre messagerie. Le donner, c’est laisser l’escroc prendre votre compte, puis écrire à vos proches en votre nom.',
    les:'Lisez toujours ce que dit le SMS avant de donner un code. Certains transporteurs utilisent un code de livraison, à remettre au livreur qui est devant vous ; un code de connexion, lui, ne se donne jamais. Pour un colis, passez par le site ou l’application du transporteur.'},
   {t:'Le technicien de la box', ch:'call', from:'Appel, « équipe technique de votre fournisseur d’accès »', m:['« Votre box internet est utilisée par des pirates, votre ligne va être coupée ce soir. »', '« Installez notre outil d’assistance à distance, puis connectez-vous à votre banque pour que je vérifie que rien n’a été volé. »'], a:'report', ok:['call'], leg:false,
    why:'Un outil de prise en main à distance donne le contrôle de votre ordinateur : pendant que vous êtes connecté à votre banque, l’escroc pourrait voir vos codes et faire des virements. Aucun fournisseur d’accès n’a besoin de voir votre compte bancaire.',
    les:'Raccrochez et n’installez rien à la demande d’un appel que vous n’attendiez pas. En cas de doute sur votre ligne, appelez votre fournisseur au numéro de votre contrat ou de votre espace client.'}
  ],
  travail: [
   {t:'Le virement confidentiel', ch:'email', from:'Mme Ferrand, directrice générale <d.ferrand@groupe-ferrand.example>', m:['« Nous finalisons une acquisition. Faites un virement de 86 000 € aujourd’hui vers le compte joint. »', '« Opération strictement confidentielle : n’en parlez à personne, je suis en réunion. »'], a:'call', ok:['dual', 'report'], leg:false,
    why:'Urgence, secret, montant élevé, interlocutrice injoignable : c’est la fraude au président. Une adresse email ou une signature peuvent être imitées, ou la boîte réellement piratée.',
    les:'Rappelez la dirigeante au numéro de l’annuaire interne, pas celui du message, et appliquez la double validation prévue. Aucune consigne ne doit faire sauter la procédure.'},
   {t:'Le fournisseur change de banque', ch:'email', from:'Atelier Brévin <compta@atelier-brevin.example>', m:['« Notre banque change : à partir de maintenant, merci de régler nos factures sur le nouveau RIB joint. »', 'L’adresse est bien celle utilisée depuis deux ans.'], a:'call', ok:['dual', 'report'], leg:false,
    why:'La bonne adresse ne prouve rien : la messagerie du fournisseur a pu être piratée. C’est le scénario de la fraude au changement de coordonnées bancaires.',
    les:'Tout changement de RIB se confirme par un appel au numéro déjà enregistré dans le dossier fournisseur, puis par une deuxième personne avant le premier paiement.'},
   {t:'La migration informatique', ch:'call', from:'Appel, « support informatique »', m:['« Bonjour, nous migrons les comptes ce soir. »', '« Pour que le vôtre suive, lisez-moi le code de votre application d’authentification. »'], a:'report', ok:['call'], leg:false,
    why:'Le code d’authentification est la deuxième preuve qui protège votre compte. Le donner revient à ouvrir la porte. Une vraie équipe informatique n’en a jamais besoin.',
    les:'Ne donnez jamais un code d’authentification, quel que soit l’interlocuteur. Raccrochez et signalez l’appel à votre équipe informatique par le canal habituel.'},
   {t:'La visio du directeur financier', ch:'video', from:'Visio, « M. Abadie, directeur financier »', m:['L’image est figée par moments, la voix légèrement décalée. « Je dois payer un partenaire avant 17 h. »', '« Validez le paiement seul, sans passer par le second validateur : je régulariserai demain. »'], a:'dual', ok:['call', 'report'], leg:false,
    why:'Une visio peut être truquée, et une demande de contourner la procédure est un signal d’alerte, même venant de la direction. La double validation existe précisément pour ce cas.',
    les:'La procédure s’applique à tout le monde : un paiement passe par le second validateur, quel que soit le demandeur. En cas de doute, rappelez la personne sur son numéro interne.'},
   {t:'Le document partagé', ch:'chat', from:'Outil de tickets interne : Hugo, ressources humaines', m:['« Peux-tu mettre à jour le planning des congés dans le dossier partagé de l’équipe ? »', 'Ticket créé dans l’outil habituel, assigné à votre équipe.'], a:'run', ok:['call'], leg:true,
    why:'La demande arrive par l’outil interne habituel, d’un collègue connu, pour une tâche de votre poste, sans argent, sans code et sans lien externe.',
    les:'Une demande attendue, par le canal habituel, qui ne touche ni à l’argent ni aux accès, peut être traitée directement.'},
   {t:'La facture habituelle', ch:'email', from:'Portail achats interne', m:['Facture n° 2026-118 de Nettoyage Ondine : 1 240 €, montant identique aux mois précédents.', 'Déjà approuvée par votre responsable dans le portail. Bénéficiaire inchangé.'], a:'run', ok:['call', 'dual'], leg:true,
    why:'Fournisseur connu, montant habituel, bénéficiaire inchangé, et la facture a déjà passé la validation dans le portail. La procédure a été suivie.',
    les:'Quand le circuit habituel a été respecté et que rien ne change, on peut payer. Ce qui doit alerter : un nouveau bénéficiaire, un montant inhabituel ou une urgence.'},
   {t:'L’outil de prise en main', ch:'chat', from:'« Support IT » (compte externe à l’entreprise)', m:['« Bonjour, nous détectons un problème sur votre poste. »', '« Installez cet outil de prise en main à distance pour que nous le corrigions : aide-poste.example/outil »'], a:'report', ok:['call'], leg:false,
    why:'Le compte est externe à l’entreprise, alors que le vrai support est interne. Un outil de prise en main à distance donne le contrôle complet du poste.',
    les:'N’installez rien à la demande d’un contact externe. Signalez le message à l’équipe informatique, en passant par le canal que vous connaissez déjà.'},
   {t:'Le cabinet d’avocats', ch:'email', from:'Me Varenne, cabinet Varenne & Associés <contact@varenne-avocats.example>', m:['« À la demande de votre directrice, je supervise une opération confidentielle. »', '« Merci de verser un acompte de 24 500 € sous 24 h sur le compte de séquestre ci-joint. »'], a:'report', ok:['call', 'dual'], leg:false,
    why:'Un tiers inconnu qui se réclame de la direction, avec confidentialité et urgence : c’est une variante de la fraude au président, avec un faux avocat pour rassurer.',
    les:'Ne payez rien et vérifiez auprès de la direction par un canal interne connu. Signalez le message : d’autres collègues l’ont peut-être reçu.'},
   {t:'Le RIB pour la paie', ch:'email', from:'Julien Morel, commercial <j.morel@groupe-ferrand.example>', m:['« J’ai changé de banque, peux-tu mettre à jour mon RIB pour la paie de ce mois ? »', '« Je suis en déplacement toute la semaine, merci de faire vite. »'], a:'call', ok:['dual', 'report'], leg:false,
    why:'Le détournement de salaire passe souvent par un email qui imite ou utilise la boîte d’un salarié. L’urgence et l’indisponibilité empêchent la vérification.',
    les:'Rappelez le salarié sur son numéro interne connu, ou faites passer la demande par le portail RH où il se connecte lui-même. Jamais de changement de RIB sur un simple email.'},
   {t:'L’annuaire professionnel', ch:'email', from:'Registre Pro Europe <factures@registre-pro.example>', m:['« Facture n° 7781 : inscription annuelle de votre entreprise à l’annuaire professionnel, 890 €. »', '« Sans règlement sous 8 jours, des frais de relance s’appliqueront. »'], a:'report', ok:['dual', 'call'], leg:false,
    why:'Personne n’a commandé cette inscription : c’est une fausse facture, qui compte sur un paiement fait sans vérifier. La menace de frais sert à presser.',
    les:'On ne paie qu’une facture qui correspond à une commande connue. Celle-ci se signale et se classe, sans paiement.'},
   {t:'Les cartes cadeaux', ch:'sms', from:'Numéro inconnu, signé « Mme Ferrand »', m:['« Je suis en rendez-vous client. Achète-moi 6 cartes cadeaux de 100 €, gratte-les et envoie-moi les codes en photo. »', '« Je te rembourse ce soir. »'], a:'report', ok:['call'], leg:false,
    why:'Une dirigeante ne demande pas de cartes cadeaux par SMS depuis un numéro inconnu. Une fois les codes envoyés, l’argent est perdu.',
    les:'Aucune demande de cartes cadeaux, de coupons ou de cryptomonnaie ne se traite sans vérification par le numéro interne connu. Signalez-la.'},
   {t:'Le nouveau bénéficiaire', ch:'app', from:'Outil de paiement de l’entreprise', m:['Votre responsable a saisi un virement de 48 000 € vers un nouveau bénéficiaire, Logistique Mareval.', 'Le circuit prévoit un second validateur pour tout nouveau bénéficiaire au-dessus de 10 000 €.'], a:'dual', ok:['call'], leg:true,
    why:'La demande est peut-être légitime, mais un nouveau bénéficiaire et un montant élevé sont exactement ce que la double validation doit couvrir. Ce n’est pas de la méfiance, c’est la procédure.',
    les:'La double validation ne vise personne : elle protège aussi la personne qui a saisi le virement si son compte a été piraté.'},
   {t:'Le lien de la réunion', ch:'chat', from:'Messagerie interne : Nadia, équipe projet', m:['« Tu peux me redonner le lien de la réunion de 14 h ? Je ne le retrouve plus. »', 'Compte interne habituel, conversation en cours depuis ce matin.'], a:'run', ok:['call'], leg:true,
    why:'Une collègue connue, sur la messagerie interne, dans une conversation déjà en cours, demande un lien de réunion interne. Rien de sensible n’est en jeu.',
    les:'Une demande courante, sans argent ni accès, par le canal habituel, se traite normalement. La vigilance porte sur les demandes inhabituelles.'},
   {t:'Le devis du client', ch:'email', from:'Client habituel <achats@maison-sorel.example>', m:['« Bonjour, pourriez-vous nous renvoyer le devis mis à jour pour la commande de mars ? »', 'Pas de pièce jointe, pas de lien, même adresse que d’habitude.'], a:'run', ok:['call'], leg:true,
    why:'Un client connu demande un document que vous lui envoyez de toute façon, sans lien, sans pièce jointe et sans paiement. Rien ne justifie de bloquer.',
    les:'Répondre à une demande attendue est normal. Ce qui doit déclencher une vérification : un paiement, un changement de coordonnées, un code ou un accès.'}
  , {t:'Le conseiller de la banque de l’entreprise', ch:'call', from:'Appel, « votre nouveau conseiller entreprises »', m:['« Bonjour, je suis votre nouveau conseiller. Des virements frauduleux se préparent sur le compte de l’entreprise. »', '« Pour les bloquer, lisez-moi le code de votre application d’authentification bancaire, puis validez l’opération de “sécurisation” que je vais lancer. »'], a:'call', ok:['report'], leg:false,
    why:'Le code et la validation servent à autoriser des opérations : les donner, c’est signer vous-même les virements de l’escroc. Un « nouveau conseiller » pressant au téléphone, c’est la fraude au faux conseiller, version entreprise.',
    les:'Raccrochez et rappelez la banque au numéro de votre contrat ou de l’espace client, pas à celui donné par l’appelant. Prévenez la comptabilité : un code ou une validation bancaire ne se donne jamais par téléphone.'},
   {t:'La dirigeante sur la messagerie', ch:'chat', from:'Messagerie instantanée : nouveau contact « Delphine Ferrand », avec sa photo de profil', m:['« Bonjour, c’est Delphine Ferrand, j’utilise mon numéro personnel aujourd’hui. J’ai besoin d’un virement de 37 500 euros à un partenaire avant midi. »', '« Je suis en rendez-vous, impossible d’appeler. Je t’envoie le RIB ici, on régularisera la double validation demain. »'], a:'call', ok:['dual', 'report'], leg:false,
    why:'Un nom et une photo de profil se copient en un instant : un nouveau contact sur une messagerie ne prouve pas l’identité. Urgence, injoignable, demande de contourner la double validation : ce sont les signes de la fraude au président.',
    les:'Rappelez la dirigeante sur son numéro de l’annuaire interne et gardez la double validation, quel que soit le demandeur. Aucun paiement ne se décide sur une messagerie personnelle.'}
  ]
 },
/*/FR*/
 en: {
  perso: [
   {t:'The parcel on hold', ch:'sms', from:'PARCEL-INFO', m:['Your parcel is held at the sorting centre: £1.99 redelivery fee.', 'Pay here before tonight: parcel-track.example/pay'], a:'report', ok:[], leg:false,
    why:'A small amount and a short deadline: the classic fake parcel text. The link does not lead to the carrier’s site, and the goal is to steal your card details.',
    les:'For a parcel, use the carrier’s app or website, never a link in a text. Report the text as spam from your phone, then delete it.'},
   {t:'The rushed bank adviser', ch:'call', from:'Call, hidden number', m:['“Hello, fraud team at Orvelle Bank. A suspicious £1,280 payment is going through on your card.”', '“To cancel it, read me the code you are about to receive by text.”'], a:'call', ok:['report'], leg:false,
    why:'The code sent by text approves a transaction: giving it away authorises it. A bank never asks for that code over the phone, not even to “cancel” something.',
    les:'Hang up, then call your bank yourself, on the number on the back of your card or in your app. Never give out a code received by text.'},
   {t:'“Mum, new number”', ch:'chat', from:'Unknown number', m:['“Hi mum, I broke my phone, this is my new number.”', '“Can you send me £640? It’s urgent, I’ll pay you back tomorrow.”'], a:'call', ok:['report'], leg:false,
    why:'A new number, an emergency, a transfer: the fake relative scam. Nothing proves it is your child, and the urgency stops you from thinking.',
    les:'Call your child on their old number, or go through another relative. Ask a question only they can answer. No transfer before that.'},
   {t:'The nephew’s voice', ch:'call', from:'Call, unknown number', m:['The voice sounds like your nephew Lucas: “I had an accident abroad, don’t tell my parents.”', '“Send £900 in a prepaid voucher, I’ll tell you where to send the code.”'], a:'call', ok:['dual', 'report'], leg:false,
    why:'A voice can now be imitated from a few seconds of recording. The secrecy and the prepaid voucher, which cannot be recovered, are two strong warning signs.',
    les:'A familiar voice proves nothing. Hang up and call the person on their usual number, or check with their parents. Nobody should ask you to keep it secret.'},
   {t:'The town hall reminder', ch:'email', from:'Valbrune Town Hall <appointments@valbrune.example>', m:['Reminder: your appointment to hand in your passport application is on Thursday at 10 am.', 'Bring the documents listed when you booked. No payment is ever requested by email.'], a:'run', ok:['call'], leg:true,
    why:'You booked this appointment yourself, the address matches earlier emails, and the message asks for no payment, no code and no urgent click. There is nothing at risk.',
    les:'A message that confirms what you asked for, without demanding money or a code, can be followed. Checking anyway is never a mistake.'},
   {t:'Your own purchase', ch:'app', from:'Your bank’s app', m:['Do you approve this £49.90 payment to Harbour Books?', 'You ordered a book on that site a minute ago.'], a:'run', ok:['call'], leg:true,
    why:'The request comes in your bank’s app, for a purchase you just made yourself, with the right amount and the right shop. That is exactly what this approval is for.',
    les:'Before approving in the app, reread the amount and the shop: if they match what you are doing right now, you can approve.'},
   {t:'The new device', ch:'app', from:'Your bank’s app', m:['Do you approve adding a new trusted device to your account?', 'Two minutes earlier, an “adviser” called and asked you to accept this request “to secure your account”.'], a:'report', ok:['call'], leg:false,
    why:'You asked for nothing: someone is trying to add their phone to your account. The call just before is there to make you approve it. With that device, they could make transfers in your name.',
    les:'Decline any approval you did not start yourself, then tell your bank through its official number. A real adviser never asks you to approve a transaction.'},
   {t:'The glitchy video call', ch:'video', from:'Video call from “Samir”, a friend', m:['The picture jumps, the sound lags. “I can’t get into my email account any more.”', '“I set you as my recovery contact: can you read me the code you’re about to get?”'], a:'report', ok:['call'], leg:false,
    why:'The code you would receive lets someone take over your friend’s account. A poor-quality video call can hide an imitation, or an account already hacked and looking for more.',
    les:'A code received for an account goes to nobody. Hang up and call your friend on their usual number: if they really have a problem, they will use the service’s official help.'},
   {t:'The eager buyer', ch:'chat', from:'Buyer, classified ads site', m:['“I’ll take your bike at the listed price. I paid through the site, here is the secure link to receive the money: ads-payment.example/receive”', '“You just need to enter your card to confirm the transfer.”'], a:'report', ok:[], leg:false,
    why:'To receive money you never need to enter your card. The link imitates the classified site’s payment page to steal your details.',
    les:'Stay inside the site’s own messaging and payment, and don’t click a link sent by a stranger. Report the buyer to the site.'},
   {t:'The locked screen', ch:'popup', from:'Full-screen window in the browser', m:['“WARNING: your computer is infected and locked. Do not turn it off.”', '“Call technical support immediately on the number shown to unlock it.”'], a:'report', ok:[], leg:false,
    why:'It is a web page pretending to be a system alert: the “support” on the line will have you install a remote access tool, then pay for a fake repair.',
    les:'Never call the number in an alert that appears in your browser. Close the tab (or the browser); if the screen stays stuck, restart the device.'},
   {t:'The rent’s new bank details', ch:'email', from:'Linden Lettings <management@linden-lettings.example>', m:['“We have changed banks: please pay your rent into the attached account from now on.”', '“The change applies from this month.”'], a:'call', ok:['report'], leg:false,
    why:'A change of bank details by email is at the heart of many frauds: a hacked mailbox or a look-alike address is enough. Money paid to the wrong account is very hard to get back.',
    les:'Before changing a payee, call the agency on the number in your tenancy agreement or file, never the one in the message announcing the change.'},
   {t:'The yoga class', ch:'sms', from:'Atlas Zen Studio', m:['Reminder: your class tomorrow at 6 pm is confirmed.', 'To cancel, use your usual account. Have a nice evening!'], a:'run', ok:['call'], leg:true,
    why:'A simple reminder for a class you booked, with no link, no payment and no code: there is nothing more to check.',
    les:'Not every message is a trap: what should alert you is a request for money, a code, an urgent click or secrecy.'},
   {t:'The “police officer” on the phone', ch:'call', from:'Call, unknown number', m:['“Police, cybercrime unit. Your account is being used to launder money.”', '“To protect your savings, move them today to a safe account I will give you.”'], a:'report', ok:['call'], leg:false,
    why:'Neither the police nor a bank will ask you to move your money to a “safe account”. The official tone and the fear are there to make you act fast.',
    les:'Hang up. If in doubt, call your bank on its usual number, or the police on their official number that you look up yourself.'},
   {t:'The school form', ch:'chat', from:'Inès, your sister (usual number)', m:['“Can you send me back the photo of the signed school trip form?”', '“No rush, before Friday. Thanks!”'], a:'run', ok:['call'], leg:true,
    why:'The message comes from your sister’s usual number, the request is expected, with no money or code, and there is no rush. The risk is low.',
    les:'No urgency, no money and no secrecy is a good sign. If you suspect a hacked account, a quick call clears up any doubt.'}
  , {t:'The delivery driver on the phone', ch:'call', from:'Call, unknown number', m:['“Hello, it’s the delivery driver, I’m outside your door with your parcel but I can’t confirm the delivery. Read me the code you’re about to get by text.”', 'The text that arrives says: “Sign-in code for your email account. Don’t share it with anyone.”'], a:'report', ok:['call'], leg:false,
    why:'The text itself says what the code is for: signing in to your email. Giving it away lets the fraudster take over your account, then write to your family and friends in your name.',
    les:'Always read what the text says before giving out a code. Some carriers use a delivery code that you give to the driver standing in front of you; a sign-in code is never given to anyone. For a parcel, use the carrier’s website or app.'},
   {t:'The broadband technician', ch:'call', from:'Call, “technical team of your internet provider”', m:['“Your internet router is being used by hackers, your line will be cut off tonight.”', '“Install our remote assistance tool, then sign in to your bank so I can check nothing has been stolen.”'], a:'report', ok:['call'], leg:false,
    why:'A remote access tool gives control of your computer: while you are signed in to your bank, the fraudster could see your codes and make transfers. No internet provider needs to see your bank account.',
    les:'Hang up and install nothing at the request of a call you weren’t expecting. If you have doubts about your line, call your provider on the number in your contract or online account.'}
  ],
  travail: [
   {t:'The confidential transfer', ch:'email', from:'Ms Ferrand, chief executive <d.ferrand@ferrand-group.example>', m:['“We are closing an acquisition. Make an €86,000 transfer today to the attached account.”', '“Strictly confidential: tell nobody, I am in a meeting.”'], a:'call', ok:['dual', 'report'], leg:false,
    why:'Urgency, secrecy, a large amount, someone you cannot reach: this is CEO fraud. An email address or a signature can be imitated, or the mailbox really hacked.',
    les:'Call the executive on the number in the internal directory, not the one in the message, and apply the planned second approval. No instruction should skip the procedure.'},
   {t:'The supplier changes banks', ch:'email', from:'Brévin Workshop <accounts@brevin-workshop.example>', m:['“Our bank is changing: from now on, please pay our invoices into the new account attached.”', 'The address is the one used for the past two years.'], a:'call', ok:['dual', 'report'], leg:false,
    why:'The right address proves nothing: the supplier’s mailbox may have been hacked. This is the classic change of bank details fraud.',
    les:'Any change of bank details is confirmed by calling the number already on file for the supplier, then by a second person before the first payment.'},
   {t:'The IT migration', ch:'call', from:'Call, “IT support”', m:['“Hello, we are migrating accounts tonight.”', '“So yours comes across, read me the code from your authenticator app.”'], a:'report', ok:['call'], leg:false,
    why:'The authentication code is the second proof that protects your account. Giving it away opens the door. A real IT team never needs it.',
    les:'Never give out an authentication code, whoever asks. Hang up and report the call to your IT team through the usual channel.'},
   {t:'The finance director’s video call', ch:'video', from:'Video call, “Mr Abadie, finance director”', m:['The picture freezes at times, the voice lags slightly. “I must pay a partner before 5 pm.”', '“Approve the payment on your own, without the second approver: I’ll sort it out tomorrow.”'], a:'dual', ok:['call', 'report'], leg:false,
    why:'A video call can be faked, and a request to bypass the procedure is a warning sign, even from management. The second approval exists precisely for this case.',
    les:'The procedure applies to everyone: a payment goes through the second approver, whoever asks. If in doubt, call the person back on their internal number.'},
   {t:'The shared document', ch:'chat', from:'Internal ticket tool: Hugo, human resources', m:['“Can you update the leave planner in the team’s shared folder?”', 'Ticket created in the usual tool, assigned to your team.'], a:'run', ok:['call'], leg:true,
    why:'The request comes through the usual internal tool, from a colleague you know, for a task that is part of your job, with no money, no code and no external link.',
    les:'An expected request, through the usual channel, that touches neither money nor access, can be handled directly.'},
   {t:'The usual invoice', ch:'email', from:'Internal purchasing portal', m:['Invoice no. 2026-118 from Ondine Cleaning: €1,240, the same amount as previous months.', 'Already approved by your manager in the portal. Payee unchanged.'], a:'run', ok:['call', 'dual'], leg:true,
    why:'Known supplier, usual amount, unchanged payee, and the invoice already went through approval in the portal. The procedure was followed.',
    les:'When the usual process was followed and nothing changes, you can pay. What should alert you: a new payee, an unusual amount or urgency.'},
   {t:'The remote access tool', ch:'chat', from:'“IT Support” (account outside the company)', m:['“Hello, we are detecting a problem on your computer.”', '“Install this remote access tool so we can fix it: pc-help.example/tool”'], a:'report', ok:['call'], leg:false,
    why:'The account is outside the company, while the real support team is internal. A remote access tool gives full control of the computer.',
    les:'Install nothing at the request of an outside contact. Report the message to the IT team, through the channel you already know.'},
   {t:'The law firm', ch:'email', from:'Ms Varenne, Varenne & Partners <contact@varenne-law.example>', m:['“At your chief executive’s request, I am overseeing a confidential deal.”', '“Please pay a €24,500 deposit within 24 hours into the escrow account attached.”'], a:'report', ok:['call', 'dual'], leg:false,
    why:'An unknown third party claiming to act for management, with secrecy and urgency: a variant of CEO fraud, with a fake lawyer to reassure you.',
    les:'Pay nothing and check with management through a known internal channel. Report the message: other colleagues may have received it.'},
   {t:'The payroll bank details', ch:'email', from:'Julien Morel, sales <j.morel@ferrand-group.example>', m:['“I’ve changed banks, can you update my bank details for this month’s pay?”', '“I’m travelling all week, please be quick.”'], a:'call', ok:['dual', 'report'], leg:false,
    why:'Payroll diversion often starts with an email that imitates or uses an employee’s mailbox. The urgency and the unavailability prevent checking.',
    les:'Call the employee on their known internal number, or have the request go through the HR portal where they sign in themselves. Never change bank details on a plain email.'},
   {t:'The business directory', ch:'email', from:'Pro Register Europe <invoices@pro-register.example>', m:['“Invoice no. 7781: annual listing of your company in the business directory, €890.”', '“Without payment within 8 days, reminder fees will apply.”'], a:'report', ok:['dual', 'call'], leg:false,
    why:'Nobody ordered this listing: it is a fake invoice that counts on a payment made without checking. The threat of fees is there to rush you.',
    les:'Only pay an invoice that matches a known order. This one is reported and filed, without payment.'},
   {t:'The gift cards', ch:'sms', from:'Unknown number, signed “Ms Ferrand”', m:['“I’m with a client. Buy me six €100 gift cards, scratch them and send me the codes as a photo.”', '“I’ll pay you back tonight.”'], a:'report', ok:['call'], leg:false,
    why:'An executive does not ask for gift cards by text from an unknown number. Once the codes are sent, the money is gone.',
    les:'No request for gift cards, vouchers or cryptocurrency is handled without checking through the known internal number. Report it.'},
   {t:'The new payee', ch:'app', from:'Company payment tool', m:['Your manager entered a €48,000 transfer to a new payee, Mareval Logistics.', 'The process requires a second approver for any new payee above €10,000.'], a:'dual', ok:['call'], leg:true,
    why:'The request may well be genuine, but a new payee and a large amount are exactly what the second approval must cover. It is not distrust, it is the procedure.',
    les:'The second approval targets nobody: it also protects the person who entered the transfer if their account was hacked.'},
   {t:'The meeting link', ch:'chat', from:'Internal chat: Nadia, project team', m:['“Can you send me the link for the 2 pm meeting again? I can’t find it.”', 'Usual internal account, conversation ongoing since this morning.'], a:'run', ok:['call'], leg:true,
    why:'A colleague you know, on the internal chat, in an ongoing conversation, asks for an internal meeting link. Nothing sensitive is at stake.',
    les:'An everyday request, with no money or access involved, through the usual channel, is handled normally. Vigilance is for unusual requests.'},
   {t:'The customer’s quote', ch:'email', from:'Regular customer <purchasing@maison-sorel.example>', m:['“Hello, could you send us the updated quote for the March order?”', 'No attachment, no link, the same address as usual.'], a:'run', ok:['call'], leg:true,
    why:'A known customer asks for a document you would send anyway, with no link, no attachment and no payment. Nothing justifies blocking it.',
    les:'Answering an expected request is normal. What should trigger a check: a payment, a change of bank details, a code or an access.'}
  , {t:'The company’s bank adviser', ch:'call', from:'Call, “your new business adviser”', m:['“Hello, I’m your new adviser. Fraudulent transfers are being prepared on the company account.”', '“To block them, read me the code from your banking authentication app, then approve the ‘security’ operation I’m about to start.”'], a:'call', ok:['report'], leg:false,
    why:'The code and the approval are there to authorise transactions: giving them means signing the fraudster’s transfers yourself. A pushy “new adviser” on the phone is the fake bank adviser scam, business edition.',
    les:'Hang up and call the bank back on the number in your contract or online account, not the one the caller gives. Tell accounts: a banking code or approval is never given over the phone.'},
   {t:'The chief executive on chat', ch:'chat', from:'Instant messaging: new contact “Delphine Ferrand”, with her profile photo', m:['“Hi, it’s Delphine Ferrand, I’m using my personal number today. I need a 37,500-euro transfer to a partner before noon.”', '“I’m in a meeting, can’t call. I’ll send you the bank details here, we’ll sort out the second approval tomorrow.”'], a:'call', ok:['dual', 'report'], leg:false,
    why:'A name and a profile photo can be copied in seconds: a new contact on a messaging app does not prove who it is. Urgency, unreachable, a request to skip the second approval: these are the signs of CEO fraud.',
    les:'Call the chief executive back on the number in the internal directory and keep the second approval, whoever is asking. No payment is decided on a personal messaging app.'}
  ]
 }
};

const T = {
/*FR*/
 fr: {
  kick:'Jeu pédagogique', title:'Vérifier avant d’agir',
  lead:'Un SMS « de la banque », un appel « de la direction », une visio un peu floue, un email de fournisseur : on vous demande un virement, un code ou un changement de RIB. Exécuter, rappeler sur un numéro connu, demander une double validation ou signaler ?',
  modeL:'Contexte', modes:{perso:'Vie perso', travail:'Travail'},
  modeD:{perso:'Banque, colis, proches, petites annonces : les demandes du quotidien.', travail:'Virements, fournisseurs, RIB, support informatique : les demandes au bureau.'},
  round:(a, b) => `Scénario ${a} sur ${b}`, score:'Score', pts:n => `${n.toLocaleString('fr-FR')} pts`, streak:'Série', best:'Record', none:'aucun',
  ch:{sms:'SMS', call:'Appel', video:'Visio', email:'Email', chat:'Message', app:'Application', popup:'Fenêtre du navigateur'},
  dec:'Votre décision', keys:'Touches 1, 2, 3 ou 4 au clavier.',
  A:{run:['Exécuter', 'faire ce qui est demandé'], call:['Rappeler sur un numéro connu', 'pas celui du message'], dual:['Double validation', 'une 2e personne confirme'], report:['Signaler', 'ne rien faire et prévenir']},
  yours:'Votre choix', bestA:'Meilleure décision', legit:'Demande légitime', fraud:'Tentative de fraude',
  V:{good:'Bonne procédure.', mid:'Prudent : ce n’était pas la meilleure procédure, mais rien n’est perdu.', ko_run:'Aïe : la demande aurait abouti.', ko:'Ce n’était pas la bonne procédure.'},
  gain:n => n ? `+${n} pts` : '0 pt', bonus:n => `dont ${n} de bonus de série`, bestIs:'Meilleure décision :', lesson:'À retenir :',
  live:(v, g, a, r) => `${v} ${g}. Meilleure décision : ${a}. ${r}.`,
  next:'Scénario suivant', end:'Voir le bilan',
  resGood:(g, n) => `${g} bonne${g > 1 ? 's' : ''} procédure${g > 1 ? 's' : ''} sur ${n}`, resStreak:n => `meilleure série : ${n}`,
  perfect:'Sans faute : vous vérifiez au bon moment, par le bon canal.', good:'Très bons réflexes. Relisez les leçons ci-dessous.', mid:'Pas mal. Relisez les leçons et rejouez : les scénarios changent.', low:'Ces demandes sont faites pour presser. Relisez les leçons et rejouez, les scénarios changent.',
  newBest:'Nouveau record !',
  sumT:'Les leçons à retenir', sumL:'Les scénarios où votre décision n’était pas la meilleure, avec le réflexe à garder.', sumAll:'Aucune leçon manquée. Les quatre réflexes que vous avez appliqués :',
  reflexes:['Une voix, une image ou une adresse peuvent être imitées : on vérifie par un autre canal.', 'On rappelle sur un numéro déjà connu, jamais sur celui donné dans le message.', 'Un code reçu par SMS ou dans une application ne se donne à personne.', 'Un changement de RIB ou un nouveau bénéficiaire passe par la double validation.'],
  recapT:'Vos huit scénarios', okL:'bonne procédure', midL:'prudent', koL:'à revoir',
  again:'Rejouer avec d’autres scénarios', toOther:{perso:'Passer au contexte Travail', travail:'Passer au contexte Vie perso'},
  more:'Lire l’article sur la fraude au président', more2:'Lire l’article sur le faux conseiller bancaire',
  src:'Pour aller plus loin : les fiches « fraude au président » et « faux conseiller bancaire » de cybermalveillance.gouv.fr, et le guide du NCSC (Royaume-Uni) sur la compromission de messagerie d’entreprise.',
  fict:'Personnes, entreprises, adresses et montants fictifs, pour l’exercice. Aucun numéro de téléphone n’est affiché. Aucune donnée ne quitte votre navigateur.'
 },
/*/FR*/
 en: {
  kick:'Educational game', title:'Check before you act',
  lead:'A text “from the bank”, a call “from the boss”, a slightly blurry video call, a supplier’s email: you are asked for a transfer, a code or new bank details. Go ahead, call back on a known number, ask for a second approval, or report it?',
  modeL:'Setting', modes:{perso:'Personal life', travail:'Work'},
  modeD:{perso:'Bank, parcels, family, classified ads: everyday requests.', travail:'Transfers, suppliers, bank details, IT support: requests at the office.'},
  round:(a, b) => `Scenario ${a} of ${b}`, score:'Score', pts:n => `${n.toLocaleString('en-GB')} pts`, streak:'Streak', best:'Best', none:'none',
  ch:{sms:'Text message', call:'Phone call', video:'Video call', email:'Email', chat:'Message', app:'App', popup:'Browser window'},
  dec:'Your decision', keys:'Keys 1, 2, 3 or 4 on the keyboard.',
  A:{run:['Go ahead', 'do what is asked'], call:['Call back on a known number', 'not the one in the message'], dual:['Second approval', 'another person confirms'], report:['Report it', 'do nothing and flag it']},
  yours:'Your pick', bestA:'Best decision', legit:'Genuine request', fraud:'Fraud attempt',
  V:{good:'Right procedure.', mid:'Careful: not the best procedure, but nothing is lost.', ko_run:'Ouch: the request would have gone through.', ko:'That was not the right procedure.'},
  gain:n => n ? `+${n} pts` : '0 pts', bonus:n => `including a ${n}-point streak bonus`, bestIs:'Best decision:', lesson:'Takeaway:',
  live:(v, g, a, r) => `${v} ${g}. Best decision: ${a}. ${r}.`,
  next:'Next scenario', end:'See the result',
  resGood:(g, n) => `${g} right procedure${g > 1 ? 's' : ''} out of ${n}`, resStreak:n => `best streak: ${n}`,
  perfect:'Flawless: you check at the right time, through the right channel.', good:'Very good reflexes. Reread the lessons below.', mid:'Not bad. Reread the lessons and play again: the scenarios change.', low:'These requests are designed to rush you. Reread the lessons and play again, the scenarios change.',
  newBest:'New best score!',
  sumT:'Lessons to remember', sumL:'The scenarios where your decision was not the best one, with the reflex to keep.', sumAll:'No lesson missed. The four reflexes you applied:',
  reflexes:['A voice, a picture or an address can be imitated: check through another channel.', 'Call back on a number you already know, never the one given in the message.', 'A code received by text or in an app is given to nobody.', 'New bank details or a new payee go through a second approval.'],
  recapT:'Your eight scenarios', okL:'right procedure', midL:'careful', koL:'to review',
  again:'Play again with other scenarios', toOther:{perso:'Switch to the Work setting', travail:'Switch to the Personal life setting'},
  more:'Read the article on CEO fraud', more2:'Read the article on fake bank advisers',
  src:'Further reading: the “CEO fraud” and “fake bank adviser” guidance from cybermalveillance.gouv.fr (France), and the NCSC (UK) guidance on business email compromise.',
  fict:'Fictional people, companies, addresses and amounts, for practice. No phone number is shown. No data leaves your browser.'
 }
};
const g = k => T[L()][k];
const sep = () => L() === 'fr' ? ' : ' : ': ';

/* résultat d'un choix : good (meilleure procédure), mid (prudent, accepté) ou ko */
const grade = (pick, s) => pick === s.a ? 'good' : s.ok.includes(pick) ? 'mid' : 'ko';
const BASE = {good:100, mid:50, ko:0};
const bonusOf = streak => 20 * Math.min(Math.max(streak - 1, 0), 5);

/* état : niveau, ordre des huit scénarios tirés, choix et points de chaque manche */
let mode = 'perso', order = [], picks = [], gains = [], idx = 0, newBest = false;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* tirage équilibré : deux demandes légitimes, au moins un scénario de chaque autre procédure, le reste au hasard */
function draw8(){
  const D = S.fr[mode], ids = D.map((_, i) => i);
  const by = f => shuffle(ids.filter(i => f(D[i])));
  const pick = [...by(s => s.leg).slice(0, 2)];
  ['call', 'report', 'dual'].forEach(k => { const c = by(s => !s.leg && s.a === k && !pick.includes(D.indexOf(s)))[0]; if (c != null && !pick.includes(c)) pick.push(c); });
  shuffle(ids.filter(i => !pick.includes(i))).forEach(i => { if (pick.length < N) pick.push(i); });
  return shuffle(pick);
}
function reset(m){ if (m) mode = m; order = draw8(); picks = []; gains = []; idx = 0; newBest = false; }
const Sc = i => S[L()][mode][order[i]];
const total = () => gains.reduce((s, x) => s + x, 0);
const streakAt = k => { let s = 0; for (let i = 0; i <= k; i++) s = picks[i] === Sc(i).a ? s + 1 : 0; return s; };
const bestStreak = () => { let s = 0, m = 0; picks.forEach((p, i) => { s = p === Sc(i).a ? s + 1 : 0; m = Math.max(m, s); }); return m; };
/* record par niveau : {perso: n, travail: n} */
const records = () => { const r = store.get(BK, {}); return r && typeof r === 'object' ? r : {}; };
const best = () => { const b = +records()[mode]; return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };
const nf = n => g('pts')(n);
const verdict = (p, s) => { const gr = grade(p, s); return gr === 'good' ? g('V').good : gr === 'mid' ? g('V').mid : p === 'run' ? g('V').ko_run : g('V').ko; };
const nature = s => s.leg ? g('legit') : g('fraud');

function view(){
  return head(g('kick'), g('title'), g('lead'), 'jeu-verifier') + `<div class="wrap game-wrap" style="padding-bottom:56px">
  <div class="vf-mode" role="group" aria-label="${g('modeL')}">${['perso', 'travail'].map(m => `<button type="button" class="alt" data-mode="${m}" aria-pressed="${m === mode}">${g('modes')[m]}</button>`).join('')}</div>
  <p class="note vf-mode-d" id="vf-mode-d">${g('modeD')[mode]}</p>
  <div id="vf" class="ia-game vf-game"></div><p class="sr" id="vf-live" aria-live="polite" aria-atomic="true"></p><p class="note">${g('fict')}</p></div>`;
}
function hud(){
  const st = picks.length ? streakAt(picks.length - 1) : 0, b = best();
  return `<div class="ia-hud"><span class="ia-hud-r">${g('round')(Math.min(idx + 1, N), N)}</span><span class="ia-hud-s">${g('score')}${sep()}<b>${nf(total())}</b></span><span class="ia-hud-k${st > 1 ? ' hot' : ''}" data-s="${st}">${g('streak')}${sep()}<b>×${st}</b></span><span class="ia-hud-b">${g('best')}${sep()}${b ? nf(b) : g('none')}</span></div>`;
}
function card(s, done){
  return `<article class="ia-card vf-card vf-${s.ch}" aria-labelledby="vf-t">
   <div class="vf-top">${sv(CI[s.ch])}<span class="vf-ch">${g('ch')[s.ch]}</span><span class="vf-from">${esc(s.from)}</span></div>
   <div class="vf-body"><h2 class="ia-t" id="vf-t" tabindex="-1">${esc(s.t)}</h2>
    <div class="vf-msg">${s.m.map(x => `<p>${esc(x)}</p>`).join('')}</div>
    ${done ? `<p class="vf-nat"><span class="ia-chip ${s.leg ? 'r-ok' : 'r-inject'}">${nature(s)}</span></p>` : ''}
   </div></article>`;
}
function decisions(s, done){
  const p = picks[idx];
  return `<div class="ia-dec vf-dec" role="group" aria-labelledby="vf-dec-h"><h3 class="sr" id="vf-dec-h">${g('dec')}</h3>${ORDER.map((k, i) => {
    const A = g('A')[k], tag = !done ? '' : k === s.a ? g('bestA') : k === p ? g('yours') : '';
    const st = !done ? '' : (k === s.a ? ' best' : '') + (k === p ? ' picked' : '');
    return `<button type="button" class="ia-b vf-b vf-${k}${st}" data-a="${k}" aria-keyshortcuts="${i + 1}"${done ? ' disabled' : ''}><kbd aria-hidden="true">${i + 1}</kbd>${sv(DI[k])}<span class="ia-b-t"><b>${A[0]}</b><small>${A[1]}</small></span>${tag ? `<span class="ia-b-tag">${tag}</span>` : ''}</button>`;
  }).join('')}</div>${done ? '' : `<p class="ia-keys small muted">${g('keys')}</p>`}`;
}
function feedback(s){
  const p = picks[idx], gr = grade(p, s), gain = gains[idx], bon = gr === 'good' ? bonusOf(streakAt(idx)) : 0, last = idx + 1 >= N;
  return `<div class="fb ia-fb ${gr}"><p class="ia-fb-h"><strong>${verdict(p, s)}</strong><span class="ia-gain">${g('gain')(gain)}${bon ? ` <small>(${g('bonus')(bon)})</small>` : ''}</span></p>
  <p class="ia-fb-r"><span>${g('bestIs')} <b>${g('A')[s.a][0]}</b></span></p>
  <p>${esc(s.why)}</p><p class="ia-les"><strong>${g('lesson')}</strong> ${esc(s.les)}</p>
  <button type="button" id="vf-next">${last ? g('end') : g('next')} <span class="arrow" aria-hidden="true">→</span></button></div>`;
}
function render(focus){
  const box = $('#vf'); if (!box) return;
  if (idx >= N) return summary(box, focus);
  const s = Sc(idx), done = picks.length > idx;
  box.innerHTML = `${hud()}<div class="prog"><div style="width:${(idx + (done ? 1 : 0)) / N * 100}%"></div></div>
  ${card(s, done)}${decisions(s, done)}<div id="vf-fb">${done ? feedback(s) : ''}</div>`;
  if (focus === 'round') box.querySelector('.vf-card').classList.add('ia-in');
  if (focus === 'next'){ const n = $('#vf-next'); if (n) n.focus(); }
  else if (focus) $('#vf-t').focus();
}
function summary(box, focus){
  const n = N, sc = total(), good = picks.filter((p, i) => p === Sc(i).a).length, b = best();
  const m = good === n ? g('perfect') : good >= 6 ? g('good') : good >= 4 ? g('mid') : g('low');
  const miss = picks.map((p, i) => [p, Sc(i)]).filter(([p, s]) => p !== s.a);
  const lbl = {good:g('okL'), mid:g('midL'), ko:g('koL')}, mark = {good:'✓', mid:'~', ko:'✗'};
  const other = mode === 'perso' ? 'travail' : 'perso';
  box.innerHTML = `<div class="result ia-res"><div class="big">${nf(sc)}</div><div>${g('resGood')(good, n)} · ${g('resStreak')(bestStreak())}<br>${m}${newBest ? `<br><strong class="ia-new">${g('newBest')}</strong>` : ''}<br><span class="muted small">${g('best')}${sep()}${nf(b)}</span></div></div>
  <h2 class="ia-sum-h" id="vf-sum" tabindex="-1">${g('sumT')}</h2>
  ${miss.length ? `<p class="muted">${g('sumL')}</p><ol class="ia-sum">${miss.map(([p, s]) => { const gr = grade(p, s); return `<li class="${gr}"><span class="ia-st">${mark[gr]} ${lbl[gr]}</span><b>${esc(s.t)}</b><span class="ia-sum-d"><span class="ia-chip ${s.leg ? 'r-ok' : 'r-inject'}">${nature(s)}</span> ${g('yours')}${sep()}${g('A')[p][0]} · ${g('bestA')}${sep()}<b>${g('A')[s.a][0]}</b></span><span class="ia-sum-l">${esc(s.les)}</span></li>`; }).join('')}</ol>`
    : `<p class="muted">${g('sumAll')}</p><ul class="ia-ref">${g('reflexes').map(x => `<li>${sv('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>')}${x}</li>`).join('')}</ul>`}
  <h3 class="ia-recap-h">${g('recapT')}</h3><ol class="ia-recap">${picks.map((p, i) => { const s = Sc(i), gr = grade(p, s); return `<li class="${gr}"><span class="ia-st">${mark[gr]} <span class="sr">${lbl[gr]}${sep()}</span></span>${esc(s.t)}<span class="ia-recap-p">${nf(gains[i])}</span></li>`; }).join('')}</ol>
  <div class="btns" style="margin-top:20px"><button type="button" id="vf-again">${g('again')}</button><button type="button" class="alt" id="vf-other" data-mode="${other}">${g('toOther')[mode]}</button><a class="btn alt" href="#article-fraude-president-deepfake">${g('more')}</a><a class="btn alt" href="#article-faux-conseiller-bancaire">${g('more2')}</a></div>
  <p class="note">${g('src')}</p>`;
  if (focus) $('#vf-sum').focus();
}
function decide(a){
  if (idx >= N || picks.length > idx || !ORDER.includes(a)) return;
  const s = Sc(idx); picks.push(a);
  const gr = grade(a, s), gain = BASE[gr] + (gr === 'good' ? bonusOf(streakAt(idx)) : 0);
  gains.push(gain);
  render('next');
  const live = $('#vf-live');
  if (live) live.textContent = g('live')(verdict(a, s), g('gain')(gain), g('A')[s.a][0], nature(s));
  const k = document.querySelector('.ia-hud-k.hot'); if (k && gr === 'good') k.classList.add('bump');
}
function next(){
  idx++;
  const live = $('#vf-live'); if (live) live.textContent = '';
  if (idx >= N){ const sc = total(), b = best(); newBest = sc > b; if (newBest){ const r = records(); r[mode] = sc; store.set(BK, r); } render(true); return; }
  render('round');
}
function setMode(m){
  if (!S.fr[m]) return;
  reset(m);
  document.querySelectorAll('.vf-mode [data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  const d = $('#vf-mode-d'); if (d) d.textContent = g('modeD')[mode];
  const live = $('#vf-live'); if (live) live.textContent = '';
  render('round');
}
/* le routeur redessine la page au changement de langue : la partie en cours est gardée */
let prevRoute = '';
CY.hooks.push(h => { prevRoute = h; });
function init(){
  if (prevRoute !== 'jeu-verifier' || !order.length) reset();
  $('.vf-mode').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== mode) setMode(b.dataset.mode); });
  $('#vf').addEventListener('click', e => {
    if (e.target.closest('#vf-again')){ reset(); render('round'); return; }
    const o = e.target.closest('#vf-other'); if (o){ setMode(o.dataset.mode); return; }
    if (e.target.closest('#vf-next')){ next(); return; }
    const b = e.target.closest('.vf-b'); if (b && !b.disabled) decide(b.dataset.a);
  });
  render(false);
}
/* touches 1 à 4 : une décision, partout sur la page, sauf pendant une saisie ou dans un menu ou une fenêtre */
document.addEventListener('keydown', e => {
  if (!$('#vf') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const i = ['1', '2', '3', '4'].indexOf(e.key); if (i < 0) return;
  const tg = e.target;
  if (tg && tg.closest && tg.closest('input, textarea, select, [contenteditable], [role=dialog], [role=menu], .srch')) return;
  if (idx >= N || picks.length > idx) return;
  e.preventDefault(); decide(ORDER[i]);
});
CY.route('jeu-verifier', view, init);
}

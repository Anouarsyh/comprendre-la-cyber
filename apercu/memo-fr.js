/* memo-fr.js · textes français des fiches mémo (memo.js) : {t, sub, intro, blocks: [[titre, [réflexes], 'warn' | 'pre']], key} par fiche.
   Lot F5 : une seule langue chargée à la fois (lazy.js, data-lang), comme quiz-fr.js et glossaire-fr.js ; l'autre au changement de langue. */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
(CY.MM = CY.MM || {}).fr = {
 'faux-message': {t: 'Repérer un faux message', sub: 'Email, SMS, appel',
  intro: 'La plupart des arnaques commencent par un message qui imite une source de confiance : banque, livreur, administration, collègue. Quelques secondes de vérification suffisent à en déjouer la plupart.',
  blocks: [
   ['Les signaux qui doivent alerter', [
    'Une urgence ou une menace : « compte suspendu », « dernier délai », « colis bloqué ».',
    'Une demande sensible : mot de passe, code reçu par SMS, coordonnées bancaires, virement.',
    'Un expéditeur ou un lien qui ne colle pas : une lettre changée, un domaine rallongé.',
    'Une pièce jointe inattendue, surtout un fichier .html ou .zip, ou un document qui demande d’« activer le contenu ».'], 'warn'],
   ['Avant de cliquer ou de répondre', [
    'Lisez la vraie adresse du lien (survol, ou appui long sur mobile). Un QR code est un lien caché.',
    'Passez par l’application ou le site que vous connaissez déjà, jamais par le lien reçu.',
    'Au téléphone, raccrochez et rappelez sur un numéro que vous avez déjà : le numéro affiché peut être imité.',
    'Ne vous fiez ni à l’orthographe ni à la voix : l’IA rend les faux messages bien écrits et les voix crédibles.']],
   ['Si vous avez cliqué', [
    'Mot de passe saisi : changez-le tout de suite, partout où il servait, et activez la double authentification.',
    'Numéro de carte ou code donné : appelez votre banque sans attendre et faites opposition. Au travail, prévenez le service informatique.']]
  ],
  key: 'Un message qui vous presse mérite toujours une vérification par un autre canal.'},
 'mots-de-passe': {t: 'Mots de passe et gestionnaire', sub: 'Un seul secret à retenir',
  intro: 'Un bon mot de passe est long, tiré au hasard et différent pour chaque site. Un gestionnaire s’occupe du reste, pour que vous n’ayez plus qu’un seul secret à retenir.',
  blocks: [
   ['Ce qui rend un mot de passe solide', [
    'La longueur compte plus que les symboles : visez au moins 15 caractères.',
    'Une phrase de passe de plusieurs mots tirés au hasard est solide et facile à retenir.',
    'Évitez les variantes prévisibles comme « Soleil2024! » : les logiciels de cassage les essaient en premier.',
    'Un mot de passe différent par site : une fuite ne doit ouvrir qu’un seul compte.']],
   ['Le gestionnaire de mots de passe', [
    'Il crée et retient un mot de passe unique pour chaque site, dans un espace chiffré.',
    'Protégez-le par une longue phrase de passe et par la double authentification.',
    'Il ne remplit le mot de passe que sur le site enregistré : s’il ne propose rien, vérifiez l’adresse de la page avant de taper quoi que ce soit.']],
   ['Les bonnes habitudes', [
    'Commencez par la messagerie : elle sert à récupérer tous vos autres comptes.',
    'Changez un mot de passe s’il a fuité ou au moindre doute, inutile de le faire tous les trois mois.']]
  ],
  key: 'Long, aléatoire, unique : le gestionnaire s’en charge, vous ne retenez qu’une phrase de passe.'},
 'double-authentification': {t: 'Double authentification et passkeys', sub: 'Un mot de passe volé ne suffit plus',
  intro: 'Avec un deuxième facteur, un mot de passe volé ne suffit plus à entrer dans votre compte. Et une clé d’accès (passkey) ne fonctionne que sur le vrai site.',
  blocks: [
   ['Activer la double authentification', [
    'Commencez par la messagerie, puis la banque, les réseaux sociaux et les sites d’achat.',
    'Préférez une application d’authentification au SMS, qui reste bien mieux que rien.',
    'Notez les codes de secours et rangez-les en lieu sûr, ailleurs que dans le téléphone.']],
   ['Passer aux passkeys', [
    'Une passkey remplace le mot de passe : vous déverrouillez votre appareil par code, empreinte ou visage.',
    'Elle est liée au vrai site : une fausse page ne peut rien en tirer, et il n’y a aucun code à recopier.',
    'Votre empreinte ou votre visage restent sur l’appareil : ils ne sont jamais envoyés au site.',
    'Gardez deux moyens de connexion, par exemple le téléphone et une clé de sécurité, pour ne pas rester bloqué en cas de perte.']],
   ['Les pièges à éviter', [
    'Ne donnez jamais un code reçu, ni au téléphone ni par message : un vrai service ne le demande pas.',
    'Refusez une demande de validation que vous n’avez pas lancée, même si elle revient en boucle, puis changez votre mot de passe : quelqu’un le connaît.'], 'warn']
  ],
  key: 'Un code peut être recopié sur une fausse page ; une passkey, elle, ne répond qu’au vrai site.'},
 'sauvegardes': {t: 'Sauvegardes : la règle simple qui sauve', sub: 'La règle 3-2-1',
  intro: 'Une panne, un vol ou un rançongiciel ne sont graves que si l’on n’a pas de copie. La règle 3-2-1 tient en une ligne et protège l’essentiel.',
  blocks: [
   ['La règle 3-2-1', [
    '3 copies de vos fichiers importants : l’original et deux sauvegardes.',
    '2 supports différents, par exemple un disque externe et un service en ligne.',
    '1 copie à l’écart : hors de chez vous, et si possible débranchée, pour qu’un vol, un incendie ou un rançongiciel ne touche pas toutes les copies.']],
   ['Bien sauvegarder', [
    'Synchroniser n’est pas sauvegarder : un dossier synchronisé recopie aussi les fichiers chiffrés ou effacés.',
    'Débranchez le disque de sauvegarde une fois la copie terminée.',
    'Gardez plusieurs versions dans le temps, pas seulement la dernière.',
    'Programmez la sauvegarde, ou un rappel, pour ne pas dépendre de votre mémoire.']],
   ['Vérifier que ça marche', [
    'Restaurez un fichier de temps en temps : c’est la seule preuve que la sauvegarde fonctionne.',
    'Protégez le compte du service de sauvegarde par la double authentification.']]
  ],
  key: 'Une sauvegarde ne vaut que le jour où l’on réussit à la restaurer : testez-la.'},
 'compte-pirate': {t: 'Compte piraté : les 8 gestes dans l’ordre', sub: 'La première heure',
  intro: 'Mot de passe refusé, messages envoyés en votre nom, connexion inconnue : l’ordre des gestes compte autant que les gestes eux-mêmes.',
  /* lot F5 (CISO, equipe-amelioration/refonte-2026-12-23/ciso-f5.md) : mêmes 8 gestes que l'article, précédés du même « Avant tout » */
  blocks: [
   ['Avant tout', [
    'Au moindre doute sur votre appareil habituel, agissez depuis un autre appareil, sain et à jour.'], 'pre'],
   ['Reprendre la main', [
    'Connectez-vous, ou lancez la récupération depuis l’application ou le site officiel, jamais par un lien reçu.',
    'Changez le mot de passe pour un mot de passe long et unique. Changez-le aussi partout où vous utilisiez le même : l’attaquant va l’essayer ailleurs.']],
   ['Fermer les portes', [
    'Faites une capture d’écran de la liste des sessions, puis déconnectez-les toutes et retirez les appareils et applications que vous ne reconnaissez pas.',
    'Vérifiez le téléphone et l’adresse de récupération, ainsi que les règles de transfert de la messagerie.',
    'Activez la double authentification, ou mieux une passkey, et rangez les codes de secours.']],
   ['Prévenir et signaler', [
    'Demandez à vos contacts, par un autre canal, d’ignorer les messages récents envoyés en votre nom.',
    'Gardez les preuves : captures d’écran datées des alertes, des sessions et des messages, avant de supprimer quoi que ce soit.',
    'Prévenez votre banque si un moyen de paiement était enregistré, et portez plainte en cas de perte d’argent ou d’usurpation. En France, 17Cyber vous oriente.']]
  ],
  key: 'D’abord fermer les portes, dans l’ordre ; ensuite chercher la cause, pour que cela ne recommence pas.'},
 'assistant-ia': {t: 'Utiliser un assistant IA sans risque', sub: 'Ce qu’on lui confie, ce qu’on le laisse faire',
  intro: 'Un assistant IA lit tout ce qu’on lui donne, y compris des consignes cachées dans une page ou un email. Quelques réflexes évitent qu’il travaille contre vous.',
  blocks: [
   ['Ce que vous lui confiez', [
    'Ne collez ni mots de passe, ni données bancaires, ni documents confidentiels dans un assistant public.',
    'Au travail, utilisez l’outil prévu par votre organisation et suivez ses règles.',
    'Regardez les réglages : historique, partage, et utilisation de vos conversations pour entraîner le modèle.']],
   ['Ce que vous le laissez faire', [
    'Donnez-lui le minimum d’accès : la lecture plutôt que l’écriture, un dossier plutôt que tout.',
    'Gardez la main sur les actions sensibles : envoyer, payer, supprimer ou partager passe par votre validation.',
    'Méfiez-vous des contenus extérieurs qu’il lit pour vous (page web, email, document) : ils peuvent cacher des consignes.']],
   ['Ce qu’il vous répond', [
    'Vérifiez les faits, les chiffres et les sources : il peut se tromper avec assurance.',
    'N’ouvrez pas un lien qu’il propose sans lire l’adresse, et ne lancez pas une commande que vous ne comprenez pas.']]
  ],
  key: 'Partez du principe qu’il peut être trompé, et limitez ce qu’il peut faire s’il l’est.'}
};
})();

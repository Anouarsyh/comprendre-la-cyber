/* outil-3d-fr.js · lot F6 : textes français de l'outil « Défenses en 3D » (outil-3d.js), chargés seulement en français
   (balise data-lang="fr" de index.html) : la page anglaise ne les télécharge pas. */
(window.CY_TX = window.CY_TX || {})['d3Fr'] = {
  T: 'Défenses en 3D',
  Lead: 'Faites tourner deux maquettes en 3D pour voir comment les protections s’empilent, et ce qui se passe quand on en retire une.',
  tabs: 'Choisir la maquette', tDid: 'Défense en profondeur', tNet: 'Réseau segmenté',
  view: 'Affichage', v3d: 'Vue 3D', v2d: 'Vue simple', pause: 'Mettre en pause', offline: 'La vue 3D n’est pas disponible hors ligne : la vue simple montre la même chose.',
  load: 'Afficher la vue 3D', loadNote: n => `Environ ${n} Ko à télécharger, une seule fois.`, loading: 'Chargement de la vue 3D…',
  no3d: 'Votre navigateur n’affiche pas la 3D : la vue simple montre la même chose.', fail: 'La vue 3D n’a pas pu démarrer : la vue simple montre la même chose.',
  help: 'Faites glisser pour tourner. Au clavier, sélectionnez la maquette puis utilisez les flèches.',
  sceneLbl: 'Maquette en 3D, décrite par la liste à côté',
  illus: 'Scénarios fictifs et simplifiés, à but pédagogique : aucune protection n’est parfaite, et ces proportions ne sont pas des statistiques.',
  didH: 'Six couches autour de vos données', didLead: 'Chaque attaque fictive s’arrête à la première couche active capable de la stopper ou d’en limiter les dégâts. Désactivez une couche pour voir ce qui passe.',
  core: 'Vos données', layersH: 'Les couches, de l’extérieur vers le centre', threatsH: 'Huit attaques fictives',
  on: 'Active', off: 'Retirée', allOn: 'Tout activer',
  stopBy: n => `Arrêtée par la couche ${n}`, reach: 'Atteint vos données',
  score: (k, n) => k === 0 ? `Aucune des ${n} attaques n’atteint vos données.` : `${k} attaque${k > 1 ? 's' : ''} sur ${n} ${k > 1 ? 'atteignent' : 'atteint'} vos données.`,
  layers: [
    ['Personnes', 'Savoir reconnaître un message piégé et le signaler tout de suite, sans crainte d’être blâmé.'],
    ['Identités', 'Double authentification, de préférence résistante au phishing (clé de sécurité, passkey), et le moins de droits possible pour chaque compte.'],
    ['Réseau', 'Pare-feu, aucun service exposé à Internet sans raison, et des zones séparées pour qu’un appareil infecté ne voie pas tout.'],
    ['Appareils', 'Mises à jour appliquées vite, réglages durcis et un outil de détection sur les postes et les serveurs.'],
    ['Applications', 'Logiciels à jour, configuration sûre, et tout ce qu’un formulaire reçoit traité comme de simples données (requêtes préparées) et vérifié.'],
    ['Données', 'Chiffrement des disques et des fichiers sensibles, et au moins une sauvegarde hors ligne, testée régulièrement.']
  ],
  threats: [
    ['Faux lien de connexion', 'Un email imite votre messagerie pour voler un mot de passe. Le repérer l’arrête ; sinon, une double authentification résistante au phishing rend le mot de passe volé inutilisable.'],
    ['Pièce jointe piégée', 'Un document infecté arrive par email. Ne pas l’ouvrir et le signaler l’arrête ; sinon, l’outil de détection et les mises à jour du poste peuvent le bloquer.'],
    ['Mot de passe déjà fuité', 'Un mot de passe réutilisé circule après la fuite d’un autre site. La double authentification l’empêche de suffire.'],
    ['Faille connue sur un service exposé', 'Un service visible depuis Internet a une faille publiée. Ne pas l’exposer l’arrête ; sinon, le correctif la ferme.'],
    ['Injection dans un formulaire', 'Un formulaire du site transmet du code à la base de données. Une application qui traite ces saisies comme de simples données (requêtes préparées) l’arrête.'],
    ['Rançongiciel qui se propage', 'Un logiciel malveillant passe d’une machine à l’autre. Des comptes sans droits d’administration et des zones séparées le freinent ; un outil de détection peut l’arrêter sur l’appareil.'],
    ['Ordinateur portable volé', 'Un portable est oublié dans un train. Si son disque est chiffré et l’appareil verrouillé, ses données restent illisibles.'],
    ['Données chiffrées par une attaque', 'Vos fichiers sont rendus illisibles. Une sauvegarde hors ligne et testée permet de les restaurer tels qu’ils étaient lors de cette sauvegarde.']
  ],
  netH: 'Une attaque type rançongiciel', netLead: 'Suivez l’attaque d’une étape à l’autre. Activez une mesure pour voir où elle s’arrête.',
  meas: 'Mesures', stepsH: 'Les étapes de l’attaque',
  m: [['priv', 'Double authentification et moindre privilège', 'Les comptes du quotidien n’ont pas de droits d’administration, et les accès sensibles demandent une double authentification.'],
      ['seg', 'Segmentation du réseau', 'Un pare-feu sépare les postes de travail des serveurs : seuls les échanges nécessaires passent.'],
      ['bak', 'Sauvegarde hors ligne', 'Une copie des données est déconnectée du réseau ou ne peut pas être modifiée, ses accès ne passent pas par l’annuaire des comptes, et sa restauration est testée.']],
  zones: {inet: 'Internet', dmz: 'Zone exposée', off: 'Postes de travail', srv: 'Serveurs', bk: 'Sauvegardes'},
  nodes: {inet: 'Attaquant', mail: 'Messagerie', web: 'Site web', pc1: 'Poste A', pc2: 'Poste B', pc3: 'Poste C', ad: 'Annuaire des comptes', files: 'Fichiers partagés', bak: 'Sauvegardes'},
  steps: [
    'Un email piégé arrive dans la messagerie.',
    'Une personne ouvre la pièce jointe : le poste A est infecté.',
    'L’attaquant vole des identifiants sur le poste A et passe sur le poste B.',
    'Depuis le poste B, il atteint les serveurs et prend la main sur l’annuaire des comptes.',
    'Il chiffre les fichiers partagés.',
    'Il efface ou chiffre les sauvegardes encore reliées au réseau.'
  ],
  stepBlock: {2: 'Bloqué : sans droits d’administration et avec la double authentification, les identifiants volés ne suffisent pas.', 3: 'Bloqué : le pare-feu entre les postes et les serveurs ne laisse pas passer.', 5: 'Bloqué : la sauvegarde hors ligne reste hors d’atteinte.'},
  done: 'Réussie', blocked: 'Bloquée', notReached: 'Pas atteinte',
  out: [
    'L’attaque reste sur le poste A : un seul appareil à nettoyer.',
    'L’attaque reste dans les postes de travail : l’annuaire des comptes et les serveurs sont intacts.',
    'Les fichiers sont chiffrés, mais la sauvegarde hors ligne est intacte : vous pouvez restaurer.',
    'Fichiers et sauvegardes perdus : c’est le pire cas.'
  ],
  netNote: 'Aucune de ces mesures ne rend une attaque impossible : elles la ralentissent et limitent les dégâts. Même arrêtée tôt, l’attaque peut chiffrer les dossiers partagés que le compte piégé peut modifier. La détection, un plan de réponse et la sauvegarde restent indispensables.',
  none: 'Aucune attaque n’atteint vos données', did: (k, n) => `${k} attaque${k > 1 ? 's' : ''} sur ${n} ${k > 1 ? 'atteignent' : 'atteint'} vos données`,
  didS: k => k ? 'Réactivez les couches retirées : chaque attaque s’arrête à la première couche capable de la stopper.' : 'Toutes les couches sont utiles : retirez-en une pour voir ce qui passe.',
  net: ['Attaque contenue sur un poste', 'Attaque contenue dans les postes', 'Restauration possible', 'Pire cas : fichiers et sauvegardes perdus'],
  todo: [['Gardez une sauvegarde hors ligne et testez une restauration : c’est elle qui sauve quand tout le reste a échoué.', '#fiche-sauvegardes', 'Fiche mémo : sauvegardes'], ['Activez la double authentification sur les comptes importants.', '#article-passkeys-mfa', 'Lire : passkeys et double authentification'], ['Préparez la première heure d’une attaque.', '#outil-plan', 'Plan de réponse à incident express']],
};

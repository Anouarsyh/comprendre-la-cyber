/* outil-risques-fr.js · textes français et registre d'exemple de outil-risques.js (lot 6 de la V3) */
if (window.CY) Object.assign(CY.UI.fr, {
  rIntro: ['Recenser vos risques, les noter en probabilité et en impact, puis suivre leur traitement et le risque qui reste.', 'Une matrice 5 × 5, un registre trié et un export CSV.', 'Le registre reste enregistré dans ce navigateur ; rien n’est envoyé.'],
  rNew:'Nouveau risque', rName:'Risque', rPh:'Ex. : rançongiciel sur le serveur de fichiers', rAsset:'Actif concerné', rOwner:'Responsable', rP:'Probabilité (1 à 5)', rI:'Impact (1 à 5)', rTreat:'Traitement', rAct:'Action prévue', rAdd:'Ajouter', rCancel:'Annuler', rSave:'Enregistrer', rEdit:'Modifier',
  rMatrix:'Matrice', rScore:'Score = probabilité × impact. Faible 1 à 4, modéré 5 à 9, élevé 10 à 16, critique 17 à 25.', rReg:'Registre', rSearch:'Rechercher', rSearchA:'Rechercher un risque', rUndo:'Annuler la suppression', rCsv:'Copier en CSV', rReset:'Recharger l’exemple',
  rNote:'Les six risques de départ sont des exemples. Pour modifier un risque, utilisez son bouton « Modifier » (ou cliquez sur sa ligne). Traitements selon ISO/IEC 27005:2022 : réduire (modifier), partager (assurance, contrat : on ne transfère jamais toute la responsabilité), éviter, accepter (conserver). Les seuils de couleur sont un exemple à adapter ; pour aller plus loin, la méthode EBIOS Risk Manager de l’ANSSI.', rCsvA:'Registre au format CSV', rProbAxis:'Probabilité →', rCellT:(p,i)=>`Probabilité ${p}, impact ${i}`,
  rCols:['N°','Risque','Actif','Score','Résiduel','Traitement','Responsable','Action','Revue',''], rDel:'Supprimer', rNone:'Aucun risque ne correspond.', rCopied:'Copié', rCopyBelow:'Copiez le texte ci-dessous',
  rCsvHead:'N°;Risque;Actif;Probabilité;Impact;Score;Niveau;Traitement;Responsable;Action;Score résiduel;Niveau résiduel;Accepté par;Date de revue',
  treat:{'Réduire':'Réduire (modifier)','Partager':'Partager','Éviter':'Éviter','Accepter':'Accepter (conserver)','Transférer':'Partager'},
  rRes:'Après traitement (risque résiduel)', rResH:'Le risque qui reste une fois l’action faite (ISO/IEC 27005:2022, § 3.1.17). Le propriétaire du risque l’accepte, et une date de revue évite qu’il vieillisse sans qu’on le voie.',
  rResNone:'Non évalué', rRev:'Date de revue', rAcc:'Risque résiduel accepté par', rAccPh:'Ex. : Direction', rAccBy:a => `Accepté par ${a}`, rDue:'revue à faire'
});
(window.CY_TX = window.CY_TX || {}).risquesFr = [
  {id:1, nom:'Rançongiciel sur le serveur de fichiers', actif:'Serveur de fichiers', p:3, i:5, t:'Réduire', own:'Responsable IT', act:'Sauvegardes hors ligne testées chaque mois', rp:2, ri:3, revIn:90},
  {id:2, nom:'Fuite de données clients par email', actif:'Messagerie', p:3, i:4, t:'Réduire', own:'Délégué à la protection des données', act:'Chiffrement des envois sensibles', rp:2, ri:4, revIn:180},
  {id:3, nom:'Panne prolongée du fournisseur cloud', actif:'Application de facturation', p:2, i:4, t:'Partager', own:'Direction', act:'Clause de disponibilité et plan de continuité', rp:2, ri:3, revIn:365, acc:'Direction'},
  {id:4, nom:'Mot de passe faible sur le VPN', actif:'Accès VPN', p:4, i:4, t:'Réduire', own:'Responsable IT', act:'Activer la double authentification', rp:2, ri:4, revIn:-10},
  {id:5, nom:'Vol d’un ordinateur portable', actif:'Postes nomades', p:3, i:2, t:'Réduire', own:'Responsable IT', act:'Chiffrement des disques', rp:3, ri:1, revIn:180},
  {id:6, nom:'Défiguration du site vitrine', actif:'Site web', p:2, i:2, t:'Accepter', own:'Communication', act:'Revue annuelle', rp:2, ri:2, revIn:365, acc:'Direction'}
 ];

/* outil-mdp-fr.js · lot F6 : textes français de l'outil « Force d'un mot de passe » (outil-mdp.js), chargés seulement en français
   (balise data-lang="fr" de index.html) : la page anglaise ne les télécharge pas. */
if (window.CY) Object.assign(CY.UI.fr, {
  pIntro: ['Estimer la résistance d’un mot de passe ou d’une phrase de passe face à une attaque hors ligne.', 'Un verdict, l’entropie estimée et le temps moyen pour le deviner selon la façon dont il est stocké.', 'Rien n’est envoyé ni enregistré : le mot de passe ne quitte pas cette page.'],
  labLink:'Tester la résistance de ce mot de passe au labo',
  pCmp:'Comparaison',
  pCommon:'Ce mot de passe figure parmi les plus courants : il serait deviné immédiatement.',
  pHyp:'Hypothèse : la base du site a été volée et l’attaquant teste les combinaisons hors ligne avec une seule carte graphique haut de gamme (mêmes vitesses que le labo, mesures publiques hashcat de décembre 2022). Le temps dépend surtout de la façon dont le site stocke les mots de passe. C’est un temps moyen (la moitié des combinaisons) et la formule suppose un tirage au hasard : un mot de passe inventé par un humain est souvent bien plus faible. L’estimation retire donc ce que valent les motifs repérés (mot courant, année…), comme un attaquant avec un dictionnaire ; le labo montre ces étapes.',
  pInfo:(l,p)=>`${l} caractères, alphabet de ${p} symboles`,
  pLabel:'Mot de passe à tester',
  pPattern:'Mot suivi de chiffres et d’un symbole : un schéma très prévisible.',
  pReadMore:'Lire l’explication',
  pShow:'Afficher',
  pType:'Tapez un mot de passe.',
  pYou:'Votre mot de passe',
  pf:{
    commonSub:w => `C’est « ${w} », un mot de passe très courant, à peine déguisé par des substitutions : les outils de cassage testent ces variantes en premier.`,
    word:w => `Contient « ${w} », un mot très courant : les dictionnaires des attaquants l’essaient en premier.`,
    site:w => `Contient « ${w} », un mot lié à ce site ou à son sujet : c’est l’un des premiers essais d’un attaquant qui vise un site précis.`,
    leetWord:w => `« ${w} » ressemble à un mot ordinaire déguisé : les outils de cassage disposent de dictionnaires de centaines de milliers de mots et appliquent ces substitutions automatiquement.`,
    subs:l => `Substitutions courantes (${l}) : elles font partie des règles de base de tout outil de cassage et n’ajoutent presque rien.`,
    walk:w => `« ${w} » suit les touches du clavier (AZERTY ou QWERTY) : ces suites sont dans toutes les listes.`,
    repeat:w => `« ${w} » répète le même caractère ou le même bloc : c’est presque gratuit à deviner.`,
    seq:w => `« ${w} » est une suite (alphabet ou chiffres, à l’endroit ou à l’envers).`,
    year:w => `« ${w} » ressemble à une année (naissance, mariage, année en cours) : il n’y en a qu’une centaine à essayer.`,
    date:w => `« ${w} » ressemble à une date : quelques dizaines de milliers de possibilités, et souvent une date facile à trouver sur vous.`,
    digits:'Des lettres puis des chiffres à la fin : un schéma très prévisible.',
    phrase:n => `Structure de phrase de passe (${n} mots) : si les mots sont tirés au hasard, chacun ajoute environ 13 bits. L’estimation retient ce cas, plus prudent que le simple comptage des caractères.`
  },
  pfNone:'Aucun motif courant repéré. La liste intégrée reste courte : un vrai outil de cassage en compte des millions.',
  pfRaw:b => `sans les motifs : ${b} bits`,
  pfSev:{high:'Élevée', med:'Moyenne', low:'Faible', ok:'Bon point'},
  pfSevLbl:'Gravité',
  pfT:'Ce que l’analyse a repéré',
  pVd:'Verdict', pVdL:['Très faible','Faible','Moyen','Bon','Très bon'],
  pfTip:'Plutôt qu’un mot déguisé, choisissez une phrase de passe : 5 ou 6 mots tirés au hasard (avec des dés ou un gestionnaire de mots de passe), sans citation ni paroles de chanson, séparés par des espaces ou des tirets. Elle est longue, facile à retenir, et un gestionnaire peut s’occuper de tous les autres comptes.',
  refs:['8 caractères aléatoires','12 minuscules aléatoires','4 mots Diceware','6 mots Diceware','16 caractères aléatoires'],
  stdCols:['Référentiel','Exigence','Votre mot de passe'],
  stdKo:'non conforme',
  stdL:'Les exigences de longueur et de contenu viennent de référentiels publics. Voici où se situe le mot de passe saisi.',
  stdNotes:[
    '<strong>NIST SP 800-63B</strong> (États-Unis) : ne plus imposer de mélange de types de caractères, ne plus forcer un changement périodique sans raison, accepter au moins 64 caractères et vérifier chaque nouveau mot de passe contre une liste de mots de passe compromis.',
    '<strong>OWASP ASVS 5.0</strong> (mai 2025) : le standard de vérification des applications web, utilisé pour auditer un formulaire de connexion. Il reprend la logique du NIST : la longueur avant la complexité, aucune règle de composition imposée, au moins 64 caractères acceptés, pas de changement périodique forcé, et un contrôle contre les mots de passe divulgués.',
    '<strong>PCI DSS v4.0.1</strong> (révision limitée de juin 2024, qui remplace la v4.0 retirée fin 2024) : obligatoire pour qui traite des cartes bancaires. Quand le mot de passe est le seul facteur d’authentification, il faut le changer au moins tous les 90 jours, ou analyser en continu la sécurité du compte pour décider des accès (exigence 8.3.9).',
    '<strong>ISO/IEC 27002:2022</strong> (mesure 5.17) et <strong>ANSSI</strong> (France) : pas de longueur imposée dans la norme ISO, mais une politique de gestion des secrets ; l’ANSSI raisonne en entropie et recommande la double authentification.'
  ],
  stdOk:'conforme',
  stdRows:[
    ['NIST SP 800-63B (rév. 4)','Au moins 15 caractères si le mot de passe est le seul facteur','len15'],
    ['NIST SP 800-63B (rév. 4)','Au moins 8 caractères s’il est combiné à une double authentification','len8'],
    ['NIST SP 800-63B (rév. 4)','Absent des listes de mots de passe courants ou déjà divulgués','nolist'],
    ['OWASP ASVS 5.0.0 (V6.2.1, mai 2025)','Au moins 8 caractères (15 fortement recommandés)','len8'],
    ['PCI DSS v4.0.1 (exigence 8.3.6, juin 2024)','Au moins 12 caractères, avec des lettres et des chiffres','pci']
  ],
  stdT:'Ce que disent les normes'
});

/* =========================================================================
   v3/kit.js · page « Kit V3 » (#kit-v3), refonte V3, lot 2 « Fondations visuelles » (24 déc. 2026)
   Vitrine du système V3 : jetons (v3/tokens.css) et composants (v3/components.css), dans un cadre clair et un cadre
   sombre (data-theme forcé sur chaque cadre), FR et EN. Chargé à la demande (balise x-lazy de index.html, route kit-v3
   seulement) avec v3/motion.js ; liée depuis aucun menu. Aucune requête réseau, aucune clé de stockage, aucun style
   en ligne : couleurs, tailles et espaces viennent des classes et des jetons. Les valeurs affichées sont LUES dans la
   feuille par le navigateur (getComputedStyle), jamais recopiées ici ; les contrastes sont calculés à partir d'elles.
   ========================================================================= */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const esc = CY.esc;

/* ---------- Icônes V3 : une seule famille, grille 24, trait 1,5 ---------- */
const P = {
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  bas: '<path d="m6 9 6 6 6-6"/>',
  loupe: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  fermer: '<path d="M6 6l12 12M18 6 6 18"/>',
  coche: '<path d="M5 12.5 10 17 19 7"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  alerte: '<path d="M12 4 3 19.5h18z"/><path d="M12 10v4M12 17h.01"/>',
  erreur: '<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>',
  succes: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  soleil: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  lune: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17A8.5 8.5 0 0 0 12 3.5z"/>',
  langue: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>',
  livre: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',
  outil: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  jeu: '<path d="M8 4h8v5l-4 3-4-3z"/><path d="M8 20h8v-5l-4-3-4 3z"/>',
  horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  aide: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.5M12 17h.01"/>'
};
const ic = (k, x = '') => `<svg class="cc-i${x ? ' ' + x : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[k]}</svg>`;

/* Petites illustrations au trait, nouvelle direction (aucun cadenas, aucune capuche) */
const ILL = {
  edito: '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M28 34h74M28 46h96M28 58h60M28 70h88M28 82h52"/><path class="kit3-trait-2" d="M28 62h60" stroke-width="5" opacity=".35"/><circle cx="112" cy="66" r="18"/><path d="m125 79 12 12"/></g></svg>',
  outil: '<svg viewBox="0 0 240 110" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="12" y="10" width="216" height="90" rx="8"/><rect x="26" y="26" width="120" height="14" rx="4"/><rect x="26" y="50" width="56" height="14" rx="7"/><rect x="88" y="50" width="56" height="14" rx="7"/><rect x="160" y="26" width="54" height="58" rx="6"/></g><path d="M170 44h34M170 56h22" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M30 33h40" stroke="currentColor" stroke-width="1.5" opacity=".6"/></svg>',
  jeu: '<svg viewBox="0 0 320 180" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="40" y="30" width="240" height="30" rx="6"/><rect x="40" y="70" width="240" height="30" rx="6" stroke-width="2.5"/><rect x="40" y="110" width="240" height="30" rx="6"/><circle cx="58" cy="45" r="6"/><circle cx="58" cy="85" r="6"/><circle cx="58" cy="125" r="6"/><path d="M74 45h90M74 85h120M74 125h70"/><path d="m250 78 10 14M260 78l-10 14" stroke-width="2.5" stroke-linecap="round"/></g></svg>'
};

/* ---------- Textes ---------- */
const TX = {
 fr: {
  crumbHome: 'Accueil', title: 'Système de design V3',
  lead: 'Les jetons et les composants de la refonte V3, montrés dans un cadre clair puis dans un cadre sombre. Chaque valeur affichée est lue dans la feuille de style par votre navigateur.',
  note: 'Page de travail de la refonte V3 : liée depuis aucun menu, elle ne change rien au site actuel.',
  frames: { light: 'Thème clair', dark: 'Thème sombre' },
  frameLead: { light: 'Le thème par défaut : fond ivoire, texte encre, bleu pour Comprendre, vert-gris pour Pratiquer.', dark: 'Un sombre conçu, pas une inversion : encre bleutée profonde, texte ivoire, accents éclaircis pour garder le contraste.' },
  s: { couleurs: 'Couleurs', contrastes: 'Contrastes calculés', type: 'Typographie', espaces: 'Espaces, rayons et ombres', motion: 'Mouvement', boutons: 'Boutons', champs: 'Champs', cartes: 'Cartes', nav: 'Navigation', retours: 'Verdicts, notifications, infobulle', onglets: 'Onglets, filtres, divulgation', article: 'Briques d’article', etats: 'États vides et chargement', icones: 'Icônes' },
  groups: [['Matières', ['bg', 'bg-creux', 'surface', 'line', 'line-strong']], ['Encre', ['text', 'text-2', 'text-3']], ['Comprendre (bleu)', ['bleu', 'bleu-texte', 'bleu-2', 'bleu-teinte', 'bleu-surface']], ['Pratiquer (vert-gris)', ['vert', 'vert-texte', 'vert-2', 'vert-teinte', 'vert-surface']], ['Fonctions', ['succes', 'alerte', 'erreur', 'info', 'focus']]],
  role: { bg: 'Fond de page', 'bg-creux': 'Sections alternées, code', surface: 'Cartes d’outil, champs', line: 'Filet décoratif', 'line-strong': 'Bordure de champ (3:1)', text: 'Texte principal', 'text-2': 'Chapô, texte secondaire', 'text-3': 'Métadonnées', bleu: 'Aplat, grand texte', 'bleu-texte': 'Liens, texte d’accent', 'bleu-2': 'Illustration, sélection', 'bleu-teinte': 'Fond d’univers', 'bleu-surface': 'Encadré « Vous saurez »', vert: 'Aplat, grand texte', 'vert-texte': 'Liens, texte d’accent', 'vert-2': 'Illustration', 'vert-teinte': 'Fond d’univers', 'vert-surface': 'Surface vert-gris', succes: 'Correct (avec icône)', alerte: 'À surveiller (avec icône)', erreur: 'Critique (avec icône)', info: 'Information (avec icône)', focus: 'Anneau de focus' },
  crHead: ['Paire', 'Ratio', 'Verdict'], crNote: 'Ratio WCAG 2.x calculé ici à partir des couleurs lues dans ce cadre. Seuils : 4,5:1 pour le texte, 3:1 pour les bordures, le focus et les grands titres.',
  crPairs: [['text', 'bg', 'Texte sur fond', 4.5], ['text-2', 'bg', 'Chapô sur fond', 4.5], ['text-3', 'bg-creux', 'Méta sur section creuse', 4.5], ['bleu-texte', 'bg', 'Lien bleu sur fond', 4.5], ['vert-texte', 'vert-surface', 'Lien vert sur surface vert-gris', 4.5], ['on-accent', 'bleu', 'Bouton principal Comprendre', 4.5], ['on-accent', 'vert', 'Bouton principal Pratiquer', 4.5], ['line-strong', 'surface', 'Bordure de champ', 3], ['focus', 'bg', 'Anneau de focus', 3], ['erreur', 'erreur-bg', 'Mot « Critique » sur son fond', 4.5], ['alerte', 'alerte-bg', 'Mot « À surveiller » sur son fond', 4.5], ['succes', 'succes-bg', 'Mot « Correct » sur son fond', 4.5]],
  crOk: 'AA', crLarge: 'AA (3:1)', crKo: 'Insuffisant', crNone: 'Lu par le navigateur',
  type: [['cc-display', 'Display · Instrument Serif', 'La cybersécurité, en toute clarté.'], ['cc-h1', 'H1 · Instrument Serif', 'Repérer un email de phishing'], ['cc-h2', 'H2 · Instrument Serif', 'Les six vérifications'], ['cc-h3', 'H3 · Inter 600', 'Et les fautes d’orthographe ?'], ['kit3-t-edito', 'Titre de carte éditoriale · serif', 'Qui garde les gardiens ?'], ['kit3-t-outil', 'Titre de carte d’outil · Inter 600', 'Quelle faille corriger en premier ?'], ['cc-chapo', 'Chapô · Inter 400', 'Beaucoup d’attaques commencent par un simple message. Six vérifications rapides suffisent à en déjouer la plupart.'], ['cc-prose', 'Corps · 17 px, interligne 1,65', 'Le phishing consiste à se faire passer pour quelqu’un de confiance pour obtenir un mot de passe, un paiement ou l’ouverture d’un fichier piégé. Voici la routine avant de cliquer.'], ['cc-meta', 'Métadonnées · 14 px', '<span>Article</span><span>Débutant</span><span>6 min</span>'], ['cc-label', 'Surtitre · 12 px capitales', 'Comprendre'], ['cc-legende', 'Légende · 13 px', 'Schéma : le lien affiché et l’adresse réelle.'], ['kit3-t-code', 'Code · mono du système', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N']],
  spaces: 'Grille de 8 px', radii: [['r-ctl', 'Contrôles'], ['r-surface', 'Surfaces'], ['r-jeu', 'Jeux'], ['r-pill', 'Niveau']], shadows: [['ombre-1', 'Carte d’outil au survol'], ['ombre-2', 'Menu, panneau, infobulle'], ['ombre-3', 'Modale']],
  motion: [['d-micro', '120 ms', 'Survol, appui'], ['d-court', '200 ms', 'Menus, onglets, tiroir'], ['d-moyen', '320 ms', 'Page, révélation, verdict'], ['d-entree', '560 ms', 'Entrée du hero (par élément)'], ['d-decalage', '70 ms', 'Décalage entre deux éléments']],
  motionNote: 'Seulement transform et opacity. Sous « mouvement réduit », toutes ces durées valent 0 et chaque élément est affiché dans son état final.',
  replay: 'Rejouer l’entrée', heroA: 'La cybersécurité,', heroB: 'en toute clarté.', heroL: 'Comprendre les risques, puis s’entraîner à les déjouer.',
  btn: { primaire: 'Commencer le parcours', secondaire: 'Voir les outils', discret: 'Lire l’article', danger: 'Effacer mes réponses', bascule: 'Afficher le vecteur', desactive: 'Indisponible', charge: 'Calcul en cours', icone: 'Rechercher', jeu: 'Jouer', pratiquer: 'Ouvrir l’outil' },
  btnNote: 'La variante dit la fonction : agir (plein, un seul par vue), explorer (contour), continuer (lien d’action), effacer (rouge, jamais plein), basculer (état pressé).',
  f: { url: ['Adresse du site', 'exemple.fr', 'Seule l’adresse est lue, rien n’est envoyé.'], cvss: ['Note CVSS publiée', '11', 'La note va de 0 à 10.', 'Saisissez une note entre 0 et 10.'], ok: ['Vecteur CVSS 4.0', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N', 'Vecteur lu : 9,3 sur 10.'], expo: ['Où est exposé l’actif ?', ['Internet', 'Réseau interne', 'Isolé', 'Je ne sais pas']], theme: ['Thème', ['Tous les thèmes', 'Comptes et mots de passe', 'Arnaques et e-mails', 'Failles et sites web']], check: 'Garder mes réponses dans ce navigateur' },
  cards: { edito: ['Article', 'Arnaques', 'Repérer un email de phishing en 30 secondes', 'Beaucoup d’attaques commencent par un simple message. Six vérifications rapides suffisent à en déjouer la plupart.', '6 min'], outil: ['Quelle faille corriger en premier ?', 'Une priorité et un délai, avec la justification ligne par ligne.', 'Rien n’est envoyé', 'Ouvrir'], jeu: ['Phishing ou pas ?', '10 min', '1 joueur', 'Jouer'] },
  lvl: ['Débutant', 'Intermédiaire', 'Avancé'],
  cardNote: 'Trois natures, trois formes : l’éditoriale n’a pas de boîte (un filet, un titre en serif), l’outil est une surface d’interface, le jeu un petit environnement teinté.',
  nav: { brand: 'Comprendre la cyber', c: 'Comprendre', p: 'Pratiquer', aide: 'Aide', search: 'Rechercher', lang: 'Langue', theme: 'Thème', menu: 'Menu', close: 'Fermer',
    panelC: ['Comprendre', 'Lire, relier, retenir : des contenus courts et sourcés.', [['#articles', 'Articles et dossiers', '16 articles, du débutant au métier'], ['#debuter', 'Parcours', '8 étapes pour bien démarrer'], ['#fiches', 'Fiches mémo', 'L’essentiel sur une page, à imprimer'], ['#glossaire', 'Glossaire', '65 termes expliqués simplement']], ['#articles', 'Tout Comprendre']],
    panelP: ['Pratiquer', 'Des outils et des jeux, tout fonctionne dans votre navigateur.', [['#outils', 'Outils', '12 outils, rien n’est envoyé'], ['#jeux', 'Jeux et défis', 'Quelques minutes pour les bons réflexes'], ['#jeu-attaque', 'Simulations', 'Une attaque fictive, à arrêter étape par étape'], ['#jeu-phishing', 'Phishing ou pas ?', 'Le jeu le plus joué']], ['#outils', 'Tout Pratiquer']],
    themes: [['Clair', 'soleil', true], ['Sombre', 'lune', false], ['Auto', 'auto', false]] },
  navNote: 'Deux univers et l’Aide au premier niveau ; un panneau à deux colonnes au plus sur ordinateur, un tiroir à listes simples sur mobile.',
  verdicts: [['erreur', 'erreur', 'Urgence', 'Corriger sous 24 à 72 h, avec contournement immédiat.'], ['alerte', 'alerte', 'Priorité 2', 'Corriger sous 30 jours.'], ['succes', 'succes', 'Priorité 4', 'À la prochaine maintenance.'], ['info', 'info', 'Donnée manquante', 'Hypothèse prudente retenue, à confirmer.']],
  notices: [['info', 'info', 'Information', 'Les entreprises et adresses des messages sont fictives.'], ['succes', 'succes', 'Enregistré', 'Vos réponses restent dans ce navigateur.'], ['alerte', 'alerte', 'Attention', 'Une note CVSS 3.1 et une note 4.0 ne se comparent pas.'], ['erreur', 'erreur', 'Erreur', 'Ce vecteur ne peut pas être lu.']],
  toast: 'Résumé copié dans le presse-papiers.', tipBtn: 'Qu’est-ce que l’EPSS ?', tip: 'Probabilité de tentatives d’exploitation dans les 30 jours.',
  modalBtn: 'Ouvrir la modale', modalT: 'Effacer vos réponses ?', modalP: 'Les réponses de cet outil seront retirées de ce navigateur. Le reste du site n’est pas touché.', cancel: 'Annuler',
  tabs: ['Débutant', 'Pro', 'Entraînement'], tabP: ['16 messages courants : colis, banque, réseaux sociaux.', '12 messages plus fins : faux fournisseurs, validations, QR codes.', 'Rejouez seulement un thème ou vos erreurs.'],
  filters: [['Tous', 18], ['Arnaques', 5], ['Comptes', 3], ['Failles', 4]], filtersLbl: 'Filtrer par thème',
  details: ['Options avancées', 'Construisez le vecteur critère par critère, ou saisissez seulement la note publiée.'],
  fiche: [['Niveau', 'Débutant'], ['Durée', '6 min'], ['Thème', 'Arnaques et e-mails'], ['Mis à jour', '15 déc. 2026']],
  objT: 'Vous saurez', obj: ['Reconnaître les six signaux d’un message piégé', 'Vérifier un lien sans cliquer', 'Réagir si vous avez déjà cliqué'],
  essT: 'L’essentiel', ess: 'Un message qui vous presse mérite toujours une vérification par un autre canal.',
  tryT: 'Essayez', tryP: 'Dix messages, une décision par message : légitime ou phishing ?', tryA: 'Jouer à « Phishing ou pas ? »',
  tocT: 'Dans cet article', toc: ['Les six vérifications', 'Et les fautes d’orthographe ?', 'J’ai cliqué, que faire ?'],
  steps: n => `Étape ${n} sur 7`, prog: 'Lecture de l’article',
  prev: ['Précédent', 'Mots de passe longs'], next: ['Suivant', 'Passkeys et MFA'],
  empty: ['Aucun contenu pour ce filtre.', 'Retirer les filtres'], loading: 'Chargement…',
  iconsNote: 'Une seule famille : trait de 1,5 sur une grille de 24, extrémités arrondies, 20 px dans l’interface. Toujours avec un libellé, sauf l’icône seule nommée (aria-label).'
 },
 en: {
  crumbHome: 'Home', title: 'V3 design system',
  lead: 'The tokens and components of the V3 redesign, shown in a light frame and then in a dark frame. Every value shown here is read from the stylesheet by your browser.',
  note: 'Working page for the V3 redesign: it is linked from no menu and changes nothing on the current site.',
  frames: { light: 'Light theme', dark: 'Dark theme' },
  frameLead: { light: 'The default theme: ivory background, ink text, blue for Understand, grey-green for Practise.', dark: 'A designed dark theme, not an inversion: deep blue ink, ivory text, lighter accents to keep the contrast.' },
  s: { couleurs: 'Colours', contrastes: 'Computed contrast', type: 'Typography', espaces: 'Spacing, radii and shadows', motion: 'Motion', boutons: 'Buttons', champs: 'Fields', cartes: 'Cards', nav: 'Navigation', retours: 'Verdicts, notifications, tooltip', onglets: 'Tabs, filters, disclosure', article: 'Article blocks', etats: 'Empty and loading states', icones: 'Icons' },
  groups: [['Materials', ['bg', 'bg-creux', 'surface', 'line', 'line-strong']], ['Ink', ['text', 'text-2', 'text-3']], ['Understand (blue)', ['bleu', 'bleu-texte', 'bleu-2', 'bleu-teinte', 'bleu-surface']], ['Practise (grey-green)', ['vert', 'vert-texte', 'vert-2', 'vert-teinte', 'vert-surface']], ['Functions', ['succes', 'alerte', 'erreur', 'info', 'focus']]],
  role: { bg: 'Page background', 'bg-creux': 'Alternate sections, code', surface: 'Tool cards, fields', line: 'Decorative rule', 'line-strong': 'Field border (3:1)', text: 'Main text', 'text-2': 'Standfirst, secondary text', 'text-3': 'Metadata', bleu: 'Fill, large text', 'bleu-texte': 'Links, accent text', 'bleu-2': 'Illustration, selection', 'bleu-teinte': 'Area background', 'bleu-surface': '“You will learn” box', vert: 'Fill, large text', 'vert-texte': 'Links, accent text', 'vert-2': 'Illustration', 'vert-teinte': 'Area background', 'vert-surface': 'Grey-green surface', succes: 'Fine (with an icon)', alerte: 'Watch (with an icon)', erreur: 'Critical (with an icon)', info: 'Information (with an icon)', focus: 'Focus ring' },
  crHead: ['Pair', 'Ratio', 'Verdict'], crNote: 'WCAG 2.x ratio computed here from the colours read in this frame. Thresholds: 4.5:1 for text, 3:1 for borders, focus and large headings.',
  crPairs: [['text', 'bg', 'Text on background', 4.5], ['text-2', 'bg', 'Standfirst on background', 4.5], ['text-3', 'bg-creux', 'Metadata on a recessed section', 4.5], ['bleu-texte', 'bg', 'Blue link on background', 4.5], ['vert-texte', 'vert-surface', 'Green link on the grey-green surface', 4.5], ['on-accent', 'bleu', 'Main button, Understand', 4.5], ['on-accent', 'vert', 'Main button, Practise', 4.5], ['line-strong', 'surface', 'Field border', 3], ['focus', 'bg', 'Focus ring', 3], ['erreur', 'erreur-bg', 'The word “Critical” on its background', 4.5], ['alerte', 'alerte-bg', 'The word “Watch” on its background', 4.5], ['succes', 'succes-bg', 'The word “Fine” on its background', 4.5]],
  crOk: 'AA', crLarge: 'AA (3:1)', crKo: 'Too low', crNone: 'Read by the browser',
  type: [['cc-display', 'Display · Instrument Serif', 'Cybersecurity, made clear.'], ['cc-h1', 'H1 · Instrument Serif', 'Spot a phishing email'], ['cc-h2', 'H2 · Instrument Serif', 'The six checks'], ['cc-h3', 'H3 · Inter 600', 'What about spelling mistakes?'], ['kit3-t-edito', 'Editorial card title · serif', 'Who guards the guardians?'], ['kit3-t-outil', 'Tool card title · Inter 600', 'Which flaw should you fix first?'], ['cc-chapo', 'Standfirst · Inter 400', 'Many attacks start with a simple message. Six quick checks are enough to defeat most of them.'], ['cc-prose', 'Body · 17 px, line height 1.65', 'Phishing means pretending to be someone you trust in order to get a password, a payment or the opening of a booby-trapped file. Here is the routine before you click.'], ['cc-meta', 'Metadata · 14 px', '<span>Article</span><span>Beginner</span><span>6 min</span>'], ['cc-label', 'Overline · 12 px capitals', 'Understand'], ['cc-legende', 'Caption · 13 px', 'Diagram: the link shown and the real address.'], ['kit3-t-code', 'Code · system mono', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N']],
  spaces: '8 px grid', radii: [['r-ctl', 'Controls'], ['r-surface', 'Surfaces'], ['r-jeu', 'Games'], ['r-pill', 'Level']], shadows: [['ombre-1', 'Tool card on hover'], ['ombre-2', 'Menu, panel, tooltip'], ['ombre-3', 'Modal']],
  motion: [['d-micro', '120 ms', 'Hover, press'], ['d-court', '200 ms', 'Menus, tabs, drawer'], ['d-moyen', '320 ms', 'Page, reveal, verdict'], ['d-entree', '560 ms', 'Hero entrance (per element)'], ['d-decalage', '70 ms', 'Delay between two elements']],
  motionNote: 'Only transform and opacity. With “reduced motion”, all these durations are 0 and every element is shown in its final state.',
  replay: 'Replay the entrance', heroA: 'Cybersecurity,', heroB: 'made clear.', heroL: 'Understand the risks, then practise defeating them.',
  btn: { primaire: 'Start the path', secondaire: 'See the tools', discret: 'Read the article', danger: 'Clear my answers', bascule: 'Show the vector', desactive: 'Unavailable', charge: 'Computing', icone: 'Search', jeu: 'Play', pratiquer: 'Open the tool' },
  btnNote: 'The variant says the function: act (filled, one per view), explore (outline), continue (action link), clear (red, never filled), toggle (pressed state).',
  f: { url: ['Site address', 'example.org', 'Only the address is read, nothing is sent.'], cvss: ['Published CVSS score', '11', 'The score goes from 0 to 10.', 'Enter a score between 0 and 10.'], ok: ['CVSS 4.0 vector', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N', 'Vector read: 9.3 out of 10.'], expo: ['Where is the asset exposed?', ['Internet', 'Internal network', 'Isolated', 'I don’t know']], theme: ['Topic', ['All topics', 'Accounts and passwords', 'Scams and emails', 'Flaws and websites']], check: 'Keep my answers in this browser' },
  cards: { edito: ['Article', 'Scams', 'Spot a phishing email in 30 seconds', 'Many attacks start with a simple message. Six quick checks are enough to defeat most of them.', '6 min'], outil: ['Which flaw should you fix first?', 'A priority and a deadline, with the reasoning line by line.', 'Nothing is sent', 'Open'], jeu: ['Phishing or not?', '10 min', '1 player', 'Play'] },
  lvl: ['Beginner', 'Intermediate', 'Advanced'],
  cardNote: 'Three kinds, three shapes: the editorial card has no box (a rule, a serif title), the tool card is an interface surface, the game card a small tinted setting.',
  nav: { brand: 'Comprendre la cyber', c: 'Understand', p: 'Practise', aide: 'Help', search: 'Search', lang: 'Language', theme: 'Theme', menu: 'Menu', close: 'Close',
    panelC: ['Understand', 'Read, connect, remember: short, sourced content.', [['#articles', 'Articles and series', '16 articles, from beginner to professional'], ['#debuter', 'Path', '8 steps to get started'], ['#fiches', 'Cheat sheets', 'The essentials on one printable page'], ['#glossaire', 'Glossary', '65 terms explained simply']], ['#articles', 'All of Understand']],
    panelP: ['Practise', 'Tools and games, all running in your browser.', [['#outils', 'Tools', '12 tools, nothing is sent'], ['#jeux', 'Games and challenges', 'A few minutes for the right reflexes'], ['#jeu-attaque', 'Simulations', 'A fictional attack to stop step by step'], ['#jeu-phishing', 'Phishing or not?', 'The most played game']], ['#outils', 'All of Practise']],
    themes: [['Light', 'soleil', true], ['Dark', 'lune', false], ['Auto', 'auto', false]] },
  navNote: 'Two areas and Help at the top level; a panel with two columns at most on a computer, a drawer with simple lists on mobile.',
  verdicts: [['erreur', 'erreur', 'Emergency', 'Fix within 24 to 72 h, with an immediate workaround.'], ['alerte', 'alerte', 'Priority 2', 'Fix within 30 days.'], ['succes', 'succes', 'Priority 4', 'At the next maintenance window.'], ['info', 'info', 'Missing data', 'The most careful assumption was used, to be confirmed.']],
  notices: [['info', 'info', 'Information', 'The companies and addresses in the messages are fictional.'], ['succes', 'succes', 'Saved', 'Your answers stay in this browser.'], ['alerte', 'alerte', 'Careful', 'A CVSS 3.1 score and a 4.0 score cannot be compared.'], ['erreur', 'erreur', 'Error', 'This vector cannot be read.']],
  toast: 'Summary copied to the clipboard.', tipBtn: 'What is EPSS?', tip: 'Probability of exploitation attempts in the next 30 days.',
  modalBtn: 'Open the modal', modalT: 'Clear your answers?', modalP: 'This tool’s answers will be removed from this browser. The rest of the site is not touched.', cancel: 'Cancel',
  tabs: ['Beginner', 'Pro', 'Training'], tabP: ['16 everyday messages: parcels, banks, social networks.', '12 subtler messages: fake suppliers, approvals, QR codes.', 'Replay a single topic or your mistakes only.'],
  filters: [['All', 18], ['Scams', 5], ['Accounts', 3], ['Flaws', 4]], filtersLbl: 'Filter by topic',
  details: ['Advanced options', 'Build the vector criterion by criterion, or enter the published score only.'],
  fiche: [['Level', 'Beginner'], ['Time', '6 min'], ['Topic', 'Scams and emails'], ['Updated', '15 Dec 2026']],
  objT: 'You will learn to', obj: ['Recognise the six signs of a booby-trapped message', 'Check a link without clicking it', 'React if you have already clicked'],
  essT: 'Key point', ess: 'A message that rushes you always deserves a check through another channel.',
  tryT: 'Try it', tryP: 'Ten messages, one decision for each: genuine or phishing?', tryA: 'Play “Phishing or not?”',
  tocT: 'In this article', toc: ['The six checks', 'What about spelling mistakes?', 'I clicked, what now?'],
  steps: n => `Step ${n} of 7`, prog: 'Reading the article',
  prev: ['Previous', 'Long passwords'], next: ['Next', 'Passkeys and MFA'],
  empty: ['Nothing matches this filter.', 'Clear the filters'], loading: 'Loading…',
  iconsNote: 'One family only: 1.5 stroke on a 24 grid, rounded ends, 20 px in the interface. Always with a label, except a named standalone icon (aria-label).'
 }
};
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const T = () => TX[L()];
const sec = (p, k, body) => `<section class="kit3-sec" aria-labelledby="${p}-${k}"><h3 id="${p}-${k}" class="kit3-sec-t">${esc(T().s[k])}</h3>${body}</section>`;
const note = s => `<p class="kit3-note cc-meta">${esc(s)}</p>`;

/* ---------- Sections ---------- */
function colours(p) {
  const t = T();
  return sec(p, 'couleurs', t.groups.map(([g, ks]) => `<div class="kit3-group"><p class="cc-label">${esc(g)}</p><ul class="kit3-sws">${ks.map(k => `<li class="kit3-sw" data-t="${k}"><span class="kit3-sw__c" aria-hidden="true"></span><span class="kit3-sw__n"><code>--${k}</code><span>${esc(t.role[k])}</span><span class="kit3-v" data-v="${k}"></span></span></li>`).join('')}</ul></div>`).join(''));
}
function contrasts(p) {
  const t = T();
  return sec(p, 'contrastes', `<table class="cc-table kit3-cr"><thead><tr>${t.crHead.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.crPairs.map(([f, b, lbl, min]) => `<tr data-f="${f}" data-b="${b}" data-min="${min}"><td>${esc(lbl)} <code class="cc-legende">--${f} / --${b}</code></td><td class="kit3-cr-r"></td><td class="kit3-cr-v"></td></tr>`).join('')}</tbody></table>${note(t.crNote)}`);
}
function typo(p) {
  const t = T();
  return sec(p, 'type', `<ul class="kit3-type">${t.type.map(([cls, lbl, s]) => `<li><p class="cc-label">${esc(lbl)}</p><p class="${cls}">${cls === 'cc-meta' ? s : esc(s)}</p></li>`).join('')}</ul>`);
}
function spacing(p) {
  const t = T();
  const sp = ['sp-05', 'sp-1', 'sp-2', 'sp-3', 'sp-4', 'sp-6', 'sp-8', 'sp-12', 'sp-16'];
  return sec(p, 'espaces', `<p class="cc-label">${esc(t.spaces)}</p><ul class="kit3-sp">${sp.map(k => `<li data-t="${k}"><code>--${k}</code><i aria-hidden="true"></i></li>`).join('')}</ul>
<div class="kit3-boxes">${t.radii.map(([k, l]) => `<div class="kit3-box" data-r="${k}"><code>--${k}</code><span>${esc(l)}</span></div>`).join('')}</div>
<div class="kit3-boxes">${t.shadows.map(([k, l]) => `<div class="kit3-box kit3-box--ombre" data-o="${k}"><code>--${k}</code><span>${esc(l)}</span></div>`).join('')}</div>`);
}
function motion(p) {
  const t = T();
  return sec(p, 'motion', `<table class="cc-table"><tbody>${t.motion.map(([k, v, l]) => `<tr><td><code>--${k}</code></td><td>${esc(v)}</td><td>${esc(l)}</td></tr>`).join('')}</tbody></table>${note(t.motionNote)}
<div class="kit3-hero" data-kit3-hero><p class="cc-display"><span class="cc-entree kit3-i0">${esc(t.heroA)}</span> <span class="cc-entree kit3-i1 kit3-accent">${esc(t.heroB)}</span></p><p class="cc-chapo cc-entree kit3-i2">${esc(t.heroL)}</p></div>
<button type="button" class="cc-btn cc-btn--secondaire" data-kit3-replay>${esc(t.replay)}</button>`);
}
function buttons(p) {
  const b = T().btn;
  return sec(p, 'boutons', `<div class="cc-cluster cc-cluster--2" data-univers="comprendre"><button type="button" class="cc-btn cc-btn--primaire">${esc(b.primaire)}</button><button type="button" class="cc-btn cc-btn--secondaire">${esc(b.secondaire)}</button><a class="cc-btn cc-btn--discret" href="#article-reperer-phishing">${esc(b.discret)} ${ic('fleche')}</a></div>
<div class="cc-cluster cc-cluster--2" data-univers="pratiquer"><button type="button" class="cc-btn cc-btn--primaire">${esc(b.pratiquer)}</button><button type="button" class="cc-btn cc-btn--secondaire" aria-pressed="true">${esc(b.bascule)}</button><button type="button" class="cc-btn cc-btn--danger">${esc(b.danger)}</button></div>
<div class="cc-cluster cc-cluster--2"><button type="button" class="cc-btn cc-btn--secondaire" disabled>${esc(b.desactive)}</button><button type="button" class="cc-btn cc-btn--primaire" aria-busy="true">${esc(b.charge)}</button><button type="button" class="cc-btn cc-btn--secondaire cc-btn--icone" aria-label="${esc(b.icone)}">${ic('loupe')}</button><span data-univers="pratiquer"><button type="button" class="cc-btn cc-btn--primaire cc-btn--jeu">${esc(b.jeu)}</button></span></div>${note(T().btnNote)}`);
}
function fields(p) {
  const f = T().f;
  return sec(p, 'champs', `<div class="kit3-fields">
<div class="cc-field"><label class="cc-field__label" for="${p}-f1">${esc(f.url[0])}</label><input class="cc-input" id="${p}-f1" type="text" placeholder="${esc(f.url[1])}" aria-describedby="${p}-f1h"><p class="cc-field__aide" id="${p}-f1h">${esc(f.url[2])}</p></div>
<div class="cc-field"><label class="cc-field__label" for="${p}-f2">${esc(f.cvss[0])}</label><input class="cc-input" id="${p}-f2" type="text" inputmode="decimal" value="${esc(f.cvss[1])}" aria-invalid="true" aria-describedby="${p}-f2h ${p}-f2e"><p class="cc-field__aide" id="${p}-f2h">${esc(f.cvss[2])}</p><p class="cc-field__erreur" id="${p}-f2e">${ic('erreur')}<span>${esc(f.cvss[3])}</span></p></div>
<div class="cc-field"><label class="cc-field__label" for="${p}-f3">${esc(f.ok[0])}</label><input class="cc-input cc-input--mono" id="${p}-f3" type="text" value="${esc(f.ok[1])}" aria-describedby="${p}-f3o" spellcheck="false"><p class="cc-field__ok" id="${p}-f3o">${ic('succes')}<span>${esc(f.ok[2])}</span></p></div>
<div class="cc-field"><label class="cc-field__label" for="${p}-f4">${esc(f.theme[0])}</label><select class="cc-input" id="${p}-f4">${f.theme[1].map(o => `<option>${esc(o)}</option>`).join('')}</select></div>
<fieldset class="cc-field kit3-fs"><legend class="cc-field__label">${esc(f.expo[0])}</legend><div class="cc-segment">${f.expo[1].map((o, i) => `<label><input type="radio" name="${p}-expo" value="${i}"${i === 0 ? ' checked' : ''}>${esc(o)}</label>`).join('')}</div></fieldset>
<label class="cc-choix"><input type="checkbox" checked> ${esc(f.check)}</label></div>`);
}
function level(n) {
  const l = T().lvl[n - 1];
  return `<span class="cc-niveau" data-n="${n}"><span class="cc-niveau__reperes" aria-hidden="true"><i></i><i></i><i></i></span>${esc(l)}</span>`;
}
function cards(p) {
  const c = T().cards;
  return sec(p, 'cartes', `<div class="kit3-cards">
<article class="cc-card-edito" data-univers="comprendre"><div class="cc-card-edito__fig">${ILL.edito}</div><p class="cc-label cc-label--univers">${esc(c.edito[0])} · ${esc(c.edito[1])}</p><h4 class="cc-card-edito__titre"><a href="#article-reperer-phishing">${esc(c.edito[2])}</a></h4><p class="cc-card-edito__chapo">${esc(c.edito[3])}</p><p class="cc-meta">${level(1)}<span>${esc(c.edito[4])}</span></p></article>
<article class="cc-card-outil" data-univers="pratiquer"><div class="cc-card-outil__apercu">${ILL.outil}</div><div class="cc-card-outil__corps"><h4 class="cc-card-outil__titre"><a href="#outil-vulns">${esc(c.outil[0])}</a></h4><p class="cc-card-outil__desc">${esc(c.outil[1])}</p></div><div class="cc-card-outil__pied"><span>${level(2)}</span><span>${esc(c.outil[2])}</span><span class="cc-card-outil__action" aria-hidden="true">${esc(c.outil[3])} →</span></div></article>
<article class="cc-card-jeu" data-univers="pratiquer"><div class="cc-card-jeu__decor">${ILL.jeu}</div><h4 class="cc-card-jeu__titre"><a href="#jeu-phishing">${esc(c.jeu[0])}</a></h4><div class="cc-card-jeu__pied"><p class="cc-meta">${level(1)}<span>${esc(c.jeu[1])}</span><span>${esc(c.jeu[2])}</span></p><span class="cc-card-jeu__jouer" aria-hidden="true">${esc(c.jeu[3])} ${ic('fleche')}</span></div></article>
</div>${note(T().cardNote)}`);
}
function nav(p) {
  const n = T().nav;
  const panel = ([h, l, items, all], u) => `<div class="cc-panneau kit3-statique" data-univers="${u}"><div class="cc-panneau__in kit3-panneau-in"><div class="cc-panneau__intro"><p class="cc-label cc-label--univers">${esc(h)}</p><p class="cc-chapo">${esc(l)}</p><a class="cc-btn cc-btn--discret" href="${all[0]}">${esc(all[1])} ${ic('fleche')}</a></div><ul class="cc-panneau__liste">${items.map(([href, tt, d]) => `<li><a class="cc-panneau__item" href="${href}"><strong>${esc(tt)}</strong><span>${esc(d)}</span></a></li>`).join('')}</ul></div></div>`;
  return sec(p, 'nav', `<div class="cc-topbar kit3-statique"><div class="cc-topbar__in kit3-topbar-in"><a class="cc-marque" href="#accueil">${esc(n.brand)}</a>
<nav class="cc-nav" aria-label="${esc(n.c)} / ${esc(n.p)}"><button type="button" class="cc-nav__univers" data-univers="comprendre" aria-expanded="true">${esc(n.c)} ${ic('bas')}</button><button type="button" class="cc-nav__univers" data-univers="pratiquer" aria-expanded="false">${esc(n.p)} ${ic('bas')}</button><a class="cc-nav__univers" href="#aide">${esc(n.aide)}</a></nav>
<div class="cc-topbar__outils"><button type="button" class="cc-recherche" aria-label="${esc(n.search)}">${ic('loupe')}<span class="cc-recherche__texte">${esc(n.search)}</span><kbd>Ctrl K</kbd></button><button type="button" class="cc-btn cc-btn--icone" aria-label="${esc(n.lang)}">${ic('langue')}</button><button type="button" class="cc-btn cc-btn--icone" aria-label="${esc(n.theme)}">${ic('soleil')}</button><button type="button" class="cc-btn cc-btn--icone cc-topbar__menu" aria-label="${esc(n.menu)}">${ic('menu')}</button></div></div>
${panel(n.panelC, 'comprendre')}</div>
${panel(n.panelP, 'pratiquer')}
<div class="kit3-row"><div class="cc-menu kit3-statique" role="menu" aria-label="${esc(n.theme)}">${n.themes.map(([l, i, on]) => `<button type="button" role="menuitemradio" aria-checked="${on}">${ic(i)}${esc(l)}<svg class="cc-i cc-coche" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P.coche}</svg></button>`).join('')}</div>
<div class="cc-tiroir kit3-statique" role="group" aria-label="${esc(n.menu)}"><div class="cc-tiroir__hd"><span class="cc-marque">${esc(n.brand)}</span><button type="button" class="cc-btn cc-btn--icone" aria-label="${esc(n.close)}">${ic('fermer')}</button></div><div class="cc-tiroir__corps">${[[n.panelC, 'comprendre'], [n.panelP, 'pratiquer']].map(([[h, , items], u]) => `<div class="cc-tiroir__groupe" data-univers="${u}"><p class="cc-label cc-label--univers">${esc(h)}</p>${items.map(([href, tt]) => `<a href="${href}">${esc(tt)}</a>`).join('')}</div>`).join('')}<div class="cc-tiroir__groupe"><a href="#aide">${ic('aide')}&nbsp;${esc(n.aide)}</a></div></div></div></div>${note(T().navNote)}`);
}
function feedback(p) {
  const t = T();
  return sec(p, 'retours', `<div class="kit3-cards">${t.verdicts.map(([k, i, w, d]) => `<div class="cc-verdict cc-verdict--${k}">${ic(i)}<p class="cc-verdict__mot">${esc(w)}</p><p class="cc-verdict__detail">${esc(d)}</p></div>`).join('')}</div>
<div class="cc-stack">${t.notices.map(([k, i, w, d]) => `<div class="cc-notice cc-notice--${k}">${ic(i)}<p><span class="cc-notice__mot">${esc(w)}.</span> ${esc(d)}</p></div>`).join('')}</div>
<div class="cc-cluster cc-cluster--2"><div class="cc-toast kit3-statique" role="status">${ic('coche')}${esc(t.toast)}</div>
<span class="cc-tip"><button type="button" class="cc-btn cc-btn--secondaire" aria-describedby="${p}-tip">${ic('info')}${esc(t.tipBtn)}</button><span class="cc-tip__bulle" role="tooltip" id="${p}-tip">${esc(t.tip)}</span></span>
<button type="button" class="cc-btn cc-btn--secondaire" data-kit3-modal>${esc(t.modalBtn)}</button></div>
<div class="cc-modale kit3-statique kit3-modale" role="group" aria-labelledby="${p}-mt"><div class="cc-modale__hd"><h4 class="kit3-mt" id="${p}-mt">${esc(t.modalT)}</h4><button type="button" class="cc-btn cc-btn--icone" aria-label="${esc(t.nav.close)}">${ic('fermer')}</button></div><div class="cc-modale__corps"><p>${esc(t.modalP)}</p></div><div class="cc-modale__pied"><button type="button" class="cc-btn cc-btn--secondaire">${esc(t.cancel)}</button><button type="button" class="cc-btn cc-btn--danger">${esc(t.btn.danger)}</button></div></div>`);
}
function tabs(p) {
  const t = T();
  return sec(p, 'onglets', `<div class="cc-tabs" role="tablist" aria-label="${esc(t.s.onglets)}">${t.tabs.map((x, i) => `<button type="button" role="tab" id="${p}-tab${i}" aria-controls="${p}-pan${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(x)}</button>`).join('')}</div>${t.tabP.map((x, i) => `<div class="cc-tabpanel" role="tabpanel" id="${p}-pan${i}" aria-labelledby="${p}-tab${i}" tabindex="0"${i ? ' hidden' : ''}><p>${esc(x)}</p></div>`).join('')}
<div class="cc-filtres" role="group" aria-label="${esc(t.filtersLbl)}">${t.filters.map(([x, n], i) => `<button type="button" class="cc-filtre" aria-pressed="${i === 1}">${esc(x)} <span class="cc-filtre__n">${n}</span></button>`).join('')}</div>
<details class="cc-details"><summary>${esc(t.details[0])}</summary><div class="cc-details__corps"><p>${esc(t.details[1])}</p></div></details>`);
}
function article(p) {
  const t = T();
  return sec(p, 'article', `<nav class="cc-ariane" aria-label="${L() === 'en' ? 'Breadcrumb' : 'Fil d’Ariane'}"><ol><li><a href="#accueil">${esc(t.crumbHome)}</a></li><li><a href="#articles">${esc(t.nav.c)}</a></li><li><span aria-current="page">${esc(t.cards.edito[2])}</span></li></ol></nav>
<div class="cc-lecture kit3-statique kit3-lecture" role="img" aria-label="${esc(t.prog)}"></div>
<dl class="cc-fiche">${t.fiche.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<div class="kit3-cards"><div class="cc-objectifs" data-univers="comprendre"><h4>${esc(t.objT)}</h4><ul>${t.obj.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
<nav class="cc-toc kit3-statique" aria-labelledby="${p}-toc"><p class="cc-label" id="${p}-toc">${esc(t.tocT)}</p><ol>${t.toc.map((x, i) => `<li><a href="#kit-v3/${p}-art"${i === 0 ? ' aria-current="true"' : ''}>${esc(x)}</a></li>`).join('')}</ol></nav></div>
<div class="cc-essentiel"><p class="cc-essentiel__titre">${esc(t.essT)}</p><p>${esc(t.ess)}</p></div>
<div class="cc-essayez"><div><p class="cc-essayez__label">${esc(t.tryT)}</p><p>${esc(t.tryP)}</p></div><a class="cc-btn cc-btn--primaire" href="#jeu-phishing">${esc(t.tryA)}</a></div>
<div class="cc-etapes" data-univers="comprendre"><p class="cc-etapes__texte">${esc(t.steps(2))}</p><div class="cc-etapes__barre" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i${i < 2 ? ' data-fait' : ''}${i === 2 ? ' aria-current="step"' : ''}></i>`).join('')}</div></div>
<nav class="cc-pager" aria-label="${esc(t.prev[0])} / ${esc(t.next[0])}"><a href="#article-mots-de-passe-longs" rel="prev"><span>← ${esc(t.prev[0])}</span><strong>${esc(t.prev[1])}</strong></a><a href="#article-passkeys-mfa" rel="next"><span>${esc(t.next[0])} →</span><strong>${esc(t.next[1])}</strong></a></nav>`);
}
function states(p) {
  const t = T();
  return sec(p, 'etats', `<div class="cc-vide"><p>${esc(t.empty[0])}</p><button type="button" class="cc-btn cc-btn--secondaire">${esc(t.empty[1])}</button></div><p class="cc-chargement" role="status">${esc(t.loading)}</p>`);
}
function icons(p) {
  return sec(p, 'icones', `<ul class="kit3-icons">${Object.keys(P).map(k => `<li>${ic(k, 'cc-i--lg')}<code>${k}</code></li>`).join('')}</ul>${note(T().iconsNote)}`);
}
function frame(th) {
  const t = T(), p = 'k3' + th[0];
  return `<section class="v3 kit3-cadre" data-theme="${th}" data-univers="comprendre" aria-labelledby="${p}-h"><div class="kit3-cadre-in">
<header class="kit3-cadre-hd"><h2 id="${p}-h">${esc(t.frames[th])}</h2><p class="cc-chapo">${esc(t.frameLead[th])}</p></header>
${colours(p)}${contrasts(p)}${typo(p)}${spacing(p)}${motion(p)}${buttons(p)}${fields(p)}${cards(p)}${nav(p)}${feedback(p)}${tabs(p)}<div id="${p}-art">${article(p)}</div>${states(p)}${icons(p)}
</div></section>`;
}
function view() {
  const t = T();
  return `<div class="v3 kit3" id="kit3" data-univers="comprendre"><header class="cc-container kit3-hd">
<nav class="cc-ariane" aria-label="${L() === 'en' ? 'Breadcrumb' : 'Fil d’Ariane'}"><ol><li><a href="#accueil">${esc(t.crumbHome)}</a></li><li><span aria-current="page">${esc(t.title)}</span></li></ol></nav>
<p class="cc-label cc-label--univers">V3</p><h1>${esc(t.title)}</h1><p class="cc-chapo">${esc(t.lead)}</p><p class="cc-meta">${esc(t.note)}</p></header>
<div class="cc-container kit3-cadres">${frame('light')}${frame('dark')}</div></div>`;
}

/* ---------- Valeurs lues dans la feuille, contrastes calculés ---------- */
function rgbOf(s) {
  s = String(s || '').trim();
  let m = /^#([0-9a-f]{6})$/i.exec(s);
  if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
  m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) return [...m[1]].map(c => parseInt(c + c, 16));
  m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(s);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
function lum(c) { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function ratio(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function values(root) {
  const t = T(), fmt = n => L() === 'en' ? n.toFixed(2) : n.toFixed(2).replace('.', ',');
  root.querySelectorAll('.kit3-cadre').forEach(fr => {
    let cs = null; try { cs = getComputedStyle(fr); } catch (e) {}
    const get = k => cs ? String(cs.getPropertyValue('--' + k) || '').trim() : '';
    fr.querySelectorAll('.kit3-v[data-v]').forEach(s => { const v = get(s.dataset.v); s.textContent = /^#[0-9a-f]{3,8}$/i.test(v) ? v.toUpperCase() : ''; });
    fr.querySelectorAll('.kit3-cr tr[data-f]').forEach(tr => {
      const a = rgbOf(get(tr.dataset.f)), b = rgbOf(get(tr.dataset.b)), min = +tr.dataset.min;
      const r = tr.querySelector('.kit3-cr-r'), v = tr.querySelector('.kit3-cr-v');
      if (!a || !b) { r.textContent = '—'; v.textContent = t.crNone; return; }
      const x = ratio(a, b);
      r.textContent = fmt(x) + ':1';
      v.textContent = x >= min ? (min < 4.5 ? t.crLarge : t.crOk) : t.crKo;
      v.dataset.ok = String(x >= min);
    });
  });
}
function selectTab(tab, focus) {
  tab.parentElement.querySelectorAll('[role="tab"]').forEach(x => {
    const on = x === tab; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
    const pnl = document.getElementById(x.getAttribute('aria-controls')); if (pnl) pnl.hidden = !on;
  });
  if (focus) tab.focus();
}
function init() {
  const root = document.getElementById('kit3'); if (!root) return;
  values(root);
  if (window.CYMotion) CYMotion.reveal(root);
  root.addEventListener('click', e => {
    const f = e.target.closest('.cc-filtre'); if (f) { f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true')); return; }
    const tab = e.target.closest('[role="tab"]'); if (tab) { selectTab(tab, false); return; }
    const rp = e.target.closest('[data-kit3-replay]');
    if (rp) {
      const hero = rp.parentElement.querySelector('[data-kit3-hero]'); if (!hero) return;
      const items = hero.querySelectorAll('.cc-entree');
      items.forEach(el => el.classList.remove('cc-entree')); void hero.offsetWidth; items.forEach(el => el.classList.add('cc-entree'));
      return;
    }
    const md = e.target.closest('[data-kit3-modal]');
    if (md) { const m = md.closest('.kit3-sec').querySelector('.kit3-modale'); if (m) { m.classList.remove('cc-entree'); void m.offsetWidth; m.classList.add('cc-entree'); } }
  });
  root.addEventListener('keydown', e => {
    const tab = e.target.closest && e.target.closest('[role="tab"]'); if (!tab) return;
    const all = [...tab.parentElement.querySelectorAll('[role="tab"]')], i = all.indexOf(tab);
    const to = { ArrowRight: (i + 1) % all.length, ArrowLeft: (i + all.length - 1) % all.length, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); selectTab(all[to], true);
  });
}

CY.route('kit-v3', view, init);
CY.KIT3 = { view, TX, ratio, rgbOf };
})();

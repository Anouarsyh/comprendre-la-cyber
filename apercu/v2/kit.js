/* =========================================================
   v2/kit.js · page « Kit de design » (#kit), lot F1 de la refonte (23 déc. 2026).
   Montre les jetons (v2/tokens.css) et les composants (v2/composants.css) dans les deux thèmes : un cadre clair et un cadre
   sombre (data-theme forcé sur chaque cadre), plus le réglage du thème du site (Clair / Sombre / Auto, et Terminal),
   mémorisé dans la clé existante cyber-theme. Chargé à la demande (balise x-lazy de index.html), jamais sur l'accueil.
   Non liée depuis la navigation pour l'instant. Aucune requête réseau, aucune nouvelle clé de stockage, aucun style en ligne.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const esc = CY.esc;

/* ---------- icônes (24 × 24, trait seul) ---------- */
const P = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  warn: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  danger: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  game: '<rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13h.01"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  inbox: '<path d="M3 13h5l1.5 3h5l1.5-3h5"/><path d="M5.5 5h13L21 13v6H3v-6z"/>',
  retry: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  auto: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  term: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>'
};
const ic = (k, cls = '') => `<svg class="c-i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[k]}</svg>`;

/* ---------- textes ---------- */
const TX = {
 fr: {
  crumbHome: 'Accueil', title: 'Kit de design',
  lead: 'Les jetons et les composants du nouveau site, au même endroit. Chaque page de la refonte sera construite avec eux, et seulement avec eux.',
  note: 'Page de travail de la refonte : elle n’est liée depuis aucun menu pour l’instant.',
  siteTheme: 'Thème du site', siteThemeHelp: 'Votre choix est gardé dans ce navigateur. Sans choix, le site s’ouvre en clair. Auto suit le réglage de l’appareil.',
  themes: [['light', 'Clair', 'sun'], ['dark', 'Sombre', 'moon'], ['auto', 'Auto', 'auto'], ['terminal', 'Terminal', 'term']],
  frames: { light: 'Thème clair', dark: 'Thème sombre' },
  frameLead: { light: 'Le thème par défaut : fond blanc, texte encre, violet pour la marque.', dark: 'Fond violet très sombre (jamais noir pur), surfaces un cran plus claires, accents éclaircis.' },
  jump: 'Sections du cadre',
  secs: [['couleurs', 'Couleurs'], ['type', 'Typographie'], ['espaces', 'Espaces, rayons, élévations'], ['boutons', 'Boutons'], ['cartes', 'Cartes'], ['badges', 'Badges et puces'], ['champs', 'Champs'], ['verdicts', 'Verdicts'], ['onglets', 'Onglets et accordéon'], ['ariane', 'Fil d’Ariane'], ['etats', 'États'], ['regles', 'Règles']],
  colLead: 'La pastille prend la valeur du jeton dans ce cadre. Violet : site principal. Sarcelle : Outils et Jeux. Vert, jaune et rouge : seulement pour les résultats, toujours avec un mot et une icône.',
  sw: [['bg', 'Fond de page'], ['bg-2', 'Barre latérale, encadrés'], ['bg-3', 'Survol, piste de champ'], ['surface', 'Carte'], ['line', 'Filet'], ['line-2', 'Bordure au survol'], ['line-field', 'Bordure de champ (3:1)'],
       ['text', 'Texte principal'], ['text-2', 'Texte secondaire'], ['text-3', 'Méta'], ['violet-text', 'Violet : texte et liens'], ['violet-soft', 'Violet : fond doux'], ['teal-text', 'Sarcelle : texte et liens'], ['teal-soft', 'Sarcelle : fond doux'],
       ['grad-violet', 'Dégradé violet (bouton principal)'], ['grad-teal', 'Dégradé sarcelle (Outils, Jeux)'], ['ok', 'Statut : correct'], ['warn', 'Statut : à surveiller'], ['danger', 'Statut : critique'], ['neutral', 'Statut : neutre'], ['focus', 'Anneau de focus']],
  grad: 'Le dégradé n’a que trois places : le halo de l’accueil, le bouton principal et le filet de la carte mise en avant. Jamais derrière un paragraphe. Sans dégradé, le navigateur affiche la couleur unie de secours.',
  halo: 'Halo de l’accueil (20 % en clair, 12 % en sombre)',
  typeLead: 'Inter pour l’interface et la lecture, Instrument Serif pour le display et le H1 seulement, police mono du système pour les données techniques (0 Ko à télécharger).',
  fs: [['48', 'Display · accueil (ordinateur)', 1], ['32', 'H1 · display sur mobile', 1], ['24', 'H2 · H1 sur mobile', 0], ['20', 'H3 · titre de carte', 0], ['17', 'Corps de lecture, interligne 28 px', 0], ['16', 'Interface, champs', 0], ['14', 'Barre latérale, boutons', 0], ['13', 'Fil d’Ariane, aide', 0], ['12', 'Badges, étiquettes', 0]],
  sample: 'Comprendre la cyber', sampleTxt: 'Un mot de passe long vaut mieux qu’un mot de passe compliqué.',
  grid: 'Grille de 8 px', radius: 'Rayons', radii: [['r', '12 px · surfaces'], ['r-ctl', '8 px · boutons, champs'], ['r-pill', 'Pilule · badges']],
  radiusNote: 'Un seul rayon possible : la ligne --r-ctl de v2/tokens.css passe à var(--r).',
  elev: 'Quatre élévations', elevs: [['', 'Page : aucune ombre'], ['survol', 'Carte au survol'], ['menu', 'Menu, infobulle'], ['fenetre', 'Fenêtre, palette Ctrl K']],
  btnPrimary: 'Commencer', btnSecondary: 'Voir l’exemple', btnGhost: 'En savoir plus', btnDisabled: 'Indisponible', btnLarge: 'Grand bouton', btnIcon: 'Rechercher',
  btnPratique: 'Lancer l’outil', btnPratiqueGhost: 'Voir les sources',
  btnNote: 'Un seul bouton plein (dégradé) par écran. 40 px de haut sur ordinateur, 48 px sur mobile. Bouton secondaire : bordure de 3:1. Discret : texte d’accent.',
  spacePrincipal: 'Espace principal (violet)', spacePratique: 'Espace Outils et Jeux (sarcelle)',
  card1: ['Les mots de passe sans prise de tête', 'Longueur, phrase de passe, gestionnaire : l’essentiel en une page.'],
  card2: ['Vulnérabilités : qui corriger en premier ?', 'Saisissez une faille fictive, l’outil donne une priorité et un délai.'],
  card3: ['Phishing : vrai ou faux ?', 'Dix messages, une décision par message.'],
  cardNote: 'Une carte, trois variantes : standard (avec aperçu), mise en avant (filet dégradé, une par page), ligne dense.',
  badges: { article: 'Article', outil: 'Outil', jeu: 'Jeu', theme: 'Comptes et mots de passe', theme2: 'Failles et sites web', niveau: 'Débutant', niveau3: 'Avancé', duree: '5 min', multi: '2 à 6 joueurs', soon: 'Bientôt' },
  chips: [['Tous', 8], ['Comptes et mots de passe', 2], ['Arnaques et e-mails', 3], ['IA', 1]],
  chipsLbl: 'Filtrer par thème', badgeNote: 'Ordre fixe sur une carte : format, thème, niveau, durée, multijoueur. Puce choisie : neutre inversé, l’accent reste à la marque.',
  f1: ['Adresse du site', 'exemple.fr', 'Seule l’adresse est analysée, rien n’est envoyé.'],
  f2: ['Score CVSS', '11', 'Le score va de 0 à 10.'],
  f3: ['Thème', ['Tous les thèmes', 'Comptes et mots de passe', 'Arnaques et e-mails', 'Failles et sites web', 'Réseaux et appareils', 'Risques et gouvernance', 'IA']],
  f4: ['Exposition', [['A', 'Accessible depuis Internet'], ['B', 'Réseau interne seulement'], ['C', 'Aucun accès réseau']]],
  verdicts: [['danger', 'danger', 'Critique', 'À corriger maintenant', 'Faille exploitée et exposée sur Internet : délai de 24 heures.'],
             ['warn', 'warn', 'À surveiller', 'À corriger ce mois-ci', 'Score élevé, mais aucun accès depuis Internet.'],
             ['ok', 'check', 'Correct', 'Rien d’urgent', 'Mettez à jour au prochain cycle habituel.'],
             ['neutral', 'info', 'Donnée manquante', 'Score CVSS absent', 'Hypothèse prudente : la faille est traitée comme prioritaire.']],
  verdictNote: 'Toujours un mot et une icône : la couleur seule ne porte jamais le sens.',
  status: [['danger', 'danger', 'Critique'], ['warn', 'warn', 'Moyen'], ['ok', 'check', 'Faible'], ['', 'info', 'Inconnu']],
  tabsLbl: 'Exemple d’onglets', tabs: [['Résultat', 'Le verdict et sa raison, en premier.'], ['Pourquoi', 'Les critères qui expliquent le verdict.'], ['Sources', 'Les références datées et cliquables.']],
  acc: [['Que fait cet outil de mes données ?', 'Rien ne quitte votre navigateur : le calcul se fait sur votre appareil.'], ['D’où viennent les délais ?', 'Des pratiques courantes de gestion des vulnérabilités, citées dans les sources.']],
  tabsNote: 'Onglets : flèches gauche et droite, Début et Fin. Accordéon : élément details natif, utilisable sans script.',
  crumbs: [['#accueil', 'Accueil'], ['#outils', 'Outils'], ['', 'Vulnérabilités']], crumbsLbl: 'Fil d’Ariane', updated: 'Mis à jour le 23 décembre 2026',
  empty: ['Aucun résultat', 'Aucun contenu ne correspond à ces filtres. Retirez un filtre pour voir plus de contenus.', 'Retirer les filtres'],
  loading: ['Chargement de l’exemple', 'Chargement…'],
  error: ['Impossible d’afficher ce contenu', 'Le fichier n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.', 'Réessayer'],
  stateNote: 'Trois états prévus pour chaque liste et chaque outil : vide, chargement (squelette, sans animation si le mouvement est réduit), erreur (mot, icône et action).',
  rules: ['Une valeur hors jeton est refusée par test : couleur, taille de police, rayon, ombre, marge.', 'Bordure d’abord, ombre seulement au survol ou pour ce qui flotte.', 'Un seul bouton plein par écran.', 'Cibles tactiles d’au moins 44 px (48 px pour les jeux).', 'Animations de 120 à 200 ms, coupées si le mouvement est réduit.', 'Textes à 4,5:1 au moins, bordures de champ et focus à 3:1 au moins, dans les deux thèmes.']
 },
 en: {
  crumbHome: 'Home', title: 'Design kit',
  lead: 'The tokens and components of the new site, in one place. Every page of the redesign will be built with them, and only with them.',
  note: 'Working page for the redesign: no menu links to it yet.',
  siteTheme: 'Site theme', siteThemeHelp: 'Your choice is kept in this browser. With no choice, the site opens in light. Auto follows your device setting.',
  themes: [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['auto', 'Auto', 'auto'], ['terminal', 'Terminal', 'term']],
  frames: { light: 'Light theme', dark: 'Dark theme' },
  frameLead: { light: 'The default theme: white background, ink text, purple for the brand.', dark: 'A very dark purple background (never pure black), surfaces one step lighter, lighter accents.' },
  jump: 'Sections of this frame',
  secs: [['couleurs', 'Colours'], ['type', 'Typography'], ['espaces', 'Spacing, radii, elevation'], ['boutons', 'Buttons'], ['cartes', 'Cards'], ['badges', 'Badges and chips'], ['champs', 'Fields'], ['verdicts', 'Verdicts'], ['onglets', 'Tabs and accordion'], ['ariane', 'Breadcrumb'], ['etats', 'States'], ['regles', 'Rules']],
  colLead: 'Each swatch takes the token value in this frame. Purple: main site. Teal: Tools and Games. Green, yellow and red: results only, always with a word and an icon.',
  sw: [['bg', 'Page background'], ['bg-2', 'Sidebar, callouts'], ['bg-3', 'Hover, field track'], ['surface', 'Card'], ['line', 'Divider'], ['line-2', 'Hover border'], ['line-field', 'Field border (3:1)'],
       ['text', 'Main text'], ['text-2', 'Secondary text'], ['text-3', 'Meta'], ['violet-text', 'Purple: text and links'], ['violet-soft', 'Purple: soft background'], ['teal-text', 'Teal: text and links'], ['teal-soft', 'Teal: soft background'],
       ['grad-violet', 'Purple gradient (main button)'], ['grad-teal', 'Teal gradient (Tools, Games)'], ['ok', 'Status: fine'], ['warn', 'Status: watch'], ['danger', 'Status: critical'], ['neutral', 'Status: neutral'], ['focus', 'Focus ring']],
  grad: 'The gradient has only three places: the home page glow, the main button and the top line of the featured card. Never behind a paragraph. Without gradients, the browser shows the solid fallback colour.',
  halo: 'Home page glow (20% in light, 12% in dark)',
  typeLead: 'Inter for the interface and reading, Instrument Serif for display and H1 only, the system monospace font for technical data (nothing to download).',
  fs: [['48', 'Display · home page (desktop)', 1], ['32', 'H1 · display on mobile', 1], ['24', 'H2 · H1 on mobile', 0], ['20', 'H3 · card title', 0], ['17', 'Reading text, 28 px line height', 0], ['16', 'Interface, fields', 0], ['14', 'Sidebar, buttons', 0], ['13', 'Breadcrumb, help', 0], ['12', 'Badges, labels', 0]],
  sample: 'Understanding cyber', sampleTxt: 'A long password beats a complicated one.',
  grid: '8 px grid', radius: 'Radii', radii: [['r', '12 px · surfaces'], ['r-ctl', '8 px · buttons, fields'], ['r-pill', 'Pill · badges']],
  radiusNote: 'Single radius option: the --r-ctl line of v2/tokens.css becomes var(--r).',
  elev: 'Four elevations', elevs: [['', 'Page: no shadow'], ['survol', 'Card on hover'], ['menu', 'Menu, tooltip'], ['fenetre', 'Dialog, Ctrl K palette']],
  btnPrimary: 'Get started', btnSecondary: 'See the example', btnGhost: 'Learn more', btnDisabled: 'Unavailable', btnLarge: 'Large button', btnIcon: 'Search',
  btnPratique: 'Open the tool', btnPratiqueGhost: 'See the sources',
  btnNote: 'Only one solid (gradient) button per screen. 40 px tall on desktop, 48 px on mobile. Secondary button: 3:1 border. Quiet button: accent text.',
  spacePrincipal: 'Main space (purple)', spacePratique: 'Tools and Games space (teal)',
  card1: ['Passwords without the headache', 'Length, passphrases, password managers: the essentials on one page.'],
  card2: ['Vulnerabilities: what to fix first?', 'Enter a fictional flaw and the tool gives a priority and a deadline.'],
  card3: ['Phishing: real or fake?', 'Ten messages, one decision per message.'],
  cardNote: 'One card, three variants: standard (with a preview), featured (gradient top line, one per page), dense row.',
  badges: { article: 'Article', outil: 'Tool', jeu: 'Game', theme: 'Accounts and passwords', theme2: 'Flaws and websites', niveau: 'Beginner', niveau3: 'Advanced', duree: '5 min', multi: '2 to 6 players', soon: 'Coming soon' },
  chips: [['All', 8], ['Accounts and passwords', 2], ['Scams and emails', 3], ['AI', 1]],
  chipsLbl: 'Filter by topic', badgeNote: 'Fixed order on a card: format, topic, level, duration, multiplayer. Selected chip: inverted neutral, the accent stays with the brand.',
  f1: ['Site address', 'example.com', 'Only the address is analysed; nothing is sent.'],
  f2: ['CVSS score', '11', 'The score goes from 0 to 10.'],
  f3: ['Topic', ['All topics', 'Accounts and passwords', 'Scams and emails', 'Flaws and websites', 'Networks and devices', 'Risk and governance', 'AI']],
  f4: ['Exposure', [['A', 'Reachable from the Internet'], ['B', 'Internal network only'], ['C', 'No network access']]],
  verdicts: [['danger', 'danger', 'Critical', 'Fix it now', 'Exploited flaw exposed on the Internet: 24-hour deadline.'],
             ['warn', 'warn', 'Watch', 'Fix it this month', 'High score, but no access from the Internet.'],
             ['ok', 'check', 'Fine', 'Nothing urgent', 'Update during your usual next cycle.'],
             ['neutral', 'info', 'Missing data', 'No CVSS score', 'Cautious assumption: the flaw is handled as a priority.']],
  verdictNote: 'Always a word and an icon: colour alone never carries the meaning.',
  status: [['danger', 'danger', 'Critical'], ['warn', 'warn', 'Medium'], ['ok', 'check', 'Low'], ['', 'info', 'Unknown']],
  tabsLbl: 'Tabs example', tabs: [['Result', 'The verdict and its reason, first.'], ['Why', 'The criteria that explain the verdict.'], ['Sources', 'Dated references you can click.']],
  acc: [['What does this tool do with my data?', 'Nothing leaves your browser: the calculation runs on your device.'], ['Where do the deadlines come from?', 'From common vulnerability management practice, cited in the sources.']],
  tabsNote: 'Tabs: left and right arrows, Home and End. Accordion: a native details element that works without scripts.',
  crumbs: [['#accueil', 'Home'], ['#outils', 'Tools'], ['', 'Vulnerabilities']], crumbsLbl: 'Breadcrumb', updated: 'Updated on 23 December 2026',
  empty: ['No results', 'No content matches these filters. Remove a filter to see more content.', 'Clear the filters'],
  loading: ['Loading the example', 'Loading…'],
  error: ['This content cannot be shown', 'The file could not be loaded. Check your connection, then try again.', 'Try again'],
  stateNote: 'Three planned states for every list and tool: empty, loading (skeleton, still when motion is reduced), error (word, icon and action).',
  rules: ['Any value outside the tokens is rejected by a test: colour, font size, radius, shadow, margin.', 'Border first; a shadow only on hover or for what floats.', 'Only one solid button per screen.', 'Touch targets of at least 44 px (48 px for games).', 'Animations of 120 to 200 ms, turned off when motion is reduced.', 'Text at 4.5:1 or more, field borders and focus at 3:1 or more, in both themes.']
 }
};
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const T = k => TX[L()][k];

/* ---------- morceaux ---------- */
const sec = (p, id, title, body, lead) => `<section class="kit-sec" id="${p}-${id}" aria-labelledby="${p}-${id}-h"><h3 class="c-h3" id="${p}-${id}-h">${esc(title)}</h3>${lead ? `<p class="c-small">${esc(lead)}</p>` : ''}${body}</section>`;
const secTitle = id => T('secs').find(s => s[0] === id)[1];

function colours(p){
  const sw = T('sw').map(([k, role]) => `<div class="kit-swatch"><span class="kit-c" data-t="${k}" aria-hidden="true"></span><code>--${esc(k)}</code><span class="c-small">${esc(role)}</span><span class="kit-v" data-v="${k}"></span></div>`).join('');
  return sec(p, 'couleurs', secTitle('couleurs'), `<div class="kit-sw">${sw}</div><div class="c-panel c-stack"><div class="kit-halo" aria-hidden="true"></div><p class="c-small">${esc(T('halo'))}</p><p class="c-small">${esc(T('grad'))}</p></div>`, T('colLead'));
}
function type(p){
  const rows = T('fs').map(([n, role, serif]) => `<div class="kit-fs"><span class="c-mono">${n} px</span><span class="kit-fs-s${serif ? ' kit-serif' : ''}" data-fs="${n}">${esc(+n >= 20 ? T('sample') : T('sampleTxt'))}</span><span class="c-meta">${esc(role)}</span></div>`).join('');
  return sec(p, 'type', secTitle('type'), `<div class="c-panel">${rows}</div><p class="c-mono">ui-monospace · CVE-2026-0001 · 9.8</p>`, T('typeLead'));
}
function spacing(p){
  const bars = [8, 16, 24, 32, 48, 64].map(n => `<div class="kit-bar-row"><span class="c-mono">${n}</span><span class="kit-bar" data-w="${n}" aria-hidden="true"></span></div>`).join('');
  const radii = T('radii').map(([k, l]) => `<div class="c-stack"><span class="kit-r" data-r="${k}">--${esc(k)}</span><span class="c-meta">${esc(l)}</span></div>`).join('');
  const elev = T('elevs').map(([k, l]) => `<span${k ? ` data-e="${k}"` : ''}>${esc(l)}${k ? ` · <code>--e-${k}</code>` : ''}</span>`).join('');
  return sec(p, 'espaces', secTitle('espaces'), `<div class="c-grid">
    <div class="c-panel c-stack"><p class="c-overline">${esc(T('grid'))}</p><div class="kit-bars">${bars}</div></div>
    <div class="c-panel c-stack"><p class="c-overline">${esc(T('radius'))}</p><div class="c-row-16">${radii}</div><p class="c-meta">${esc(T('radiusNote'))}</p></div>
    <div class="c-panel c-stack"><p class="c-overline">${esc(T('elev'))}</p><div class="kit-e">${elev}</div></div></div>`);
}
function buttons(p){
  const set = (prim, ghost) => `<div class="c-row-16"><button class="c-btn c-btn-primary" type="button">${esc(prim)}${ic('arrow', 'c-i-16')}</button><button class="c-btn c-btn-secondary" type="button">${esc(T('btnSecondary'))}</button><button class="c-btn c-btn-ghost" type="button">${esc(ghost)}</button></div>`;
  return sec(p, 'boutons', secTitle('boutons'), `<div class="c-panel c-stack-24">
    <div class="c-stack"><p class="c-overline">${esc(T('spacePrincipal'))}</p>${set(T('btnPrimary'), T('btnGhost'))}
      <div class="c-row-16"><button class="c-btn c-btn-secondary c-btn-lg" type="button">${esc(T('btnLarge'))}</button><button class="c-btn c-btn-secondary" type="button" disabled>${esc(T('btnDisabled'))}</button><button class="c-btn c-btn-secondary c-btn-icon" type="button" aria-label="${esc(T('btnIcon'))}">${ic('search')}</button></div></div>
    <div class="c-stack" data-space="pratique"><p class="c-overline">${esc(T('spacePratique'))}</p>${set(T('btnPratique'), T('btnPratiqueGhost'))}</div>
    <p class="c-meta">${esc(T('btnNote'))}</p></div>`);
}
const badgeRow = (fmt, fmtIco, th = 'theme') => { const b = T('badges'); return `<div class="c-card-meta"><span class="c-badge c-badge-format">${ic(fmtIco)}${esc(b[fmt])}</span><span class="c-badge"><span class="c-dot" aria-hidden="true"></span>${esc(b[th])}</span><span class="c-badge"><span class="c-level" data-n="1" aria-hidden="true"><i></i><i></i><i></i></span>${esc(b.niveau)}</span><span class="c-badge">${ic('clock')}${esc(b.duree)}</span></div>`; };
function cards(p){
  const [a1, a2] = T('card1'), [b1, b2] = T('card2'), [c1, c2] = T('card3'), b = T('badges');
  return sec(p, 'cartes', secTitle('cartes'), `<div class="c-grid">
    <article class="c-card"><div class="c-card-prev" aria-hidden="true"><div class="c-pv-doc"><i></i><i></i><i></i></div></div><div class="c-card-body"><h4 class="c-card-title"><a href="#articles">${esc(a1)}</a></h4><p class="c-card-desc">${esc(a2)}</p>${badgeRow('article', 'doc')}</div></article>
    <div data-space="pratique"><article class="c-card c-card-une"><div class="c-card-prev" aria-hidden="true"><div class="c-row"><span class="c-status c-status-danger">${ic('danger')}${esc(T('status')[0][2])}</span><span class="c-status c-status-ok">${ic('check')}${esc(T('status')[2][2])}</span></div></div><div class="c-card-body"><h4 class="c-card-title"><a href="#outils">${esc(b1)}</a></h4><p class="c-card-desc">${esc(b2)}</p>${badgeRow('outil', 'tool', 'theme2')}</div></article></div>
    <div class="c-stack" data-space="pratique"><article class="c-card c-card-row"><span class="c-card-ico" aria-hidden="true">${ic('game', 'c-i-24')}</span><div class="c-card-body"><h4 class="c-card-title"><a href="#jeux">${esc(c1)}</a></h4><p class="c-card-desc">${esc(c2)}</p></div><span class="c-arrow" aria-hidden="true">${ic('arrow')}</span></article>
      <article class="c-card c-card-row"><span class="c-card-ico" aria-hidden="true">${ic('users', 'c-i-24')}</span><div class="c-card-body"><h4 class="c-card-title"><a href="#jeux">${esc(b.multi)}</a></h4><p class="c-card-desc"><span class="c-badge c-badge-multi">${ic('users')}${esc(b.multi)}</span></p></div><span class="c-arrow" aria-hidden="true">${ic('arrow')}</span></article></div>
  </div><p class="c-meta">${esc(T('cardNote'))}</p>`);
}
function badges(p){
  const b = T('badges');
  const chips = T('chips').map(([l, n], i) => `<button class="c-chip" type="button" data-kit-pick aria-pressed="${i === 0}">${esc(l)} <span class="c-n">${n}</span></button>`).join('');
  return sec(p, 'badges', secTitle('badges'), `<div class="c-panel c-stack-24">
    <div class="c-row"><span class="c-badge c-badge-format">${ic('doc')}${esc(b.article)}</span><span class="c-badge c-badge-format" data-space="pratique">${ic('tool')}${esc(b.outil)}</span><span class="c-badge c-badge-format" data-space="pratique">${ic('game')}${esc(b.jeu)}</span>
      <span class="c-badge"><span class="c-dot" aria-hidden="true"></span>${esc(b.theme)}</span><span class="c-badge"><span class="c-level" data-n="1" aria-hidden="true"><i></i><i></i><i></i></span>${esc(b.niveau)}</span><span class="c-badge"><span class="c-level" data-n="3" aria-hidden="true"><i></i><i></i><i></i></span>${esc(b.niveau3)}</span>
      <span class="c-badge">${ic('clock')}${esc(b.duree)}</span><span class="c-badge c-badge-multi" data-space="pratique">${ic('users')}${esc(b.multi)}</span><span class="c-badge c-badge-soon">${esc(b.soon)}</span></div>
    <div class="c-row" role="group" aria-label="${esc(T('chipsLbl'))}">${chips}</div>
    <div class="c-row">${T('status').map(([k, i, l]) => `<span class="c-status${k ? ' c-status-' + k : ''}">${ic(i)}${esc(l)}</span>`).join('')}</div>
    <p class="c-meta">${esc(T('badgeNote'))}</p></div>`);
}
function fields(p){
  const [l1, ph1, h1] = T('f1'), [l2, v2, h2] = T('f2'), [l3, o3] = T('f3'), [l4, o4] = T('f4');
  return sec(p, 'champs', secTitle('champs'), `<div class="c-grid">
    <div class="c-panel c-stack-24">
      <div class="c-field"><label class="c-label" for="${p}-f1">${esc(l1)}</label><input class="c-input" id="${p}-f1" type="text" placeholder="${esc(ph1)}" aria-describedby="${p}-f1-h" autocomplete="off"><p class="c-help" id="${p}-f1-h">${esc(h1)}</p></div>
      <div class="c-field"><label class="c-label" for="${p}-f2">${esc(l2)}</label><input class="c-input" id="${p}-f2" type="text" inputmode="decimal" value="${esc(v2)}" aria-invalid="true" aria-describedby="${p}-f2-e" autocomplete="off"><p class="c-help-err" id="${p}-f2-e">${ic('danger', 'c-i-16')}${esc(h2)}</p></div>
    </div>
    <div class="c-panel c-stack-24">
      <div class="c-field"><label class="c-label" for="${p}-f3">${esc(l3)}</label><div class="c-select"><select id="${p}-f3">${o3.map(o => `<option>${esc(o)}</option>`).join('')}</select>${ic('down')}</div></div>
      <div class="c-field"><p class="c-label" id="${p}-f4">${esc(l4)}</p><div class="c-choice" role="group" aria-labelledby="${p}-f4">${o4.map(([k, o], i) => `<button type="button" data-kit-pick aria-pressed="${i === 0}"><span class="c-mono" aria-hidden="true">${k}</span> ${esc(o)}</button>`).join('')}</div></div>
    </div></div>`);
}
function verdicts(p){
  const v = T('verdicts').map(([k, i, w, s, b]) => `<div class="c-verdict c-verdict-${k}"><div class="c-verdict-head"><span class="c-verdict-ico" aria-hidden="true">${ic(i, 'c-i-24')}</span><div><p class="c-verdict-word">${esc(w)}</p><p class="c-verdict-sub">${esc(s)}</p></div></div><p class="c-verdict-body">${esc(b)}</p></div>`).join('');
  return sec(p, 'verdicts', secTitle('verdicts'), `<div class="c-grid">${v}</div><p class="c-meta">${esc(T('verdictNote'))}</p>`);
}
function tabs(p){
  const t = T('tabs');
  const list = t.map(([l], i) => `<button class="c-tab" type="button" role="tab" id="${p}-tab${i}" aria-controls="${p}-tp${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(l)}</button>`).join('');
  const panels = t.map(([, b], i) => `<div class="kit-tabpanel" role="tabpanel" id="${p}-tp${i}" aria-labelledby="${p}-tab${i}" tabindex="0"${i ? ' hidden' : ''}><p>${esc(b)}</p></div>`).join('');
  const acc = T('acc').map(([q, a], i) => `<details class="c-acc"${i === 0 ? ' open' : ''}><summary>${esc(q)}${ic('down')}</summary><div class="c-acc-body"><p>${esc(a)}</p></div></details>`).join('');
  return sec(p, 'onglets', secTitle('onglets'), `<div class="c-grid"><div class="c-panel"><div class="c-tabs" role="tablist" aria-label="${esc(T('tabsLbl'))}">${list}</div>${panels}</div><div>${acc}</div></div><p class="c-meta">${esc(T('tabsNote'))}</p>`);
}
function crumbs(p){
  const c = T('crumbs');
  return sec(p, 'ariane', secTitle('ariane'), `<div class="c-panel"><nav class="c-crumbs" aria-label="${esc(T('crumbsLbl'))}"><ol>${c.map(([h, l]) => `<li${h ? '' : ' aria-current="page"'}>${h ? `<a href="${h}">${esc(l)}</a>` : esc(l)}</li>`).join('')}</ol><span>${esc(T('updated'))}</span></nav></div>`);
}
function states(p){
  const [e1, e2, e3] = T('empty'), [l1, l2] = T('loading'), [r1, r2, r3] = T('error');
  return sec(p, 'etats', secTitle('etats'), `<div class="c-grid">
    <div class="c-empty"><span class="c-empty-ico" aria-hidden="true">${ic('inbox', 'c-i-24')}</span><h4 class="c-h4">${esc(e1)}</h4><p>${esc(e2)}</p><button class="c-btn c-btn-secondary" type="button">${esc(e3)}</button></div>
    <div class="c-loading" aria-busy="true" aria-label="${esc(l1)}"><span class="c-sr">${esc(l2)}</span><span class="c-skel c-skel-s"></span><span class="c-skel c-skel-l"></span><span class="c-skel c-skel-m"></span><span class="c-skel"></span></div>
    <div class="c-error"><p class="c-error-t">${ic('warn')}${esc(r1)}</p><p>${esc(r2)}</p><button class="c-btn c-btn-secondary" type="button">${ic('retry', 'c-i-16')}${esc(r3)}</button></div>
  </div><p class="c-meta">${esc(T('stateNote'))}</p>`);
}
function rules(p){
  return sec(p, 'regles', secTitle('regles'), `<ul class="kit-rules c-small">${T('rules').map(r => `<li>${esc(r)}</li>`).join('')}</ul>`);
}
function frame(th){
  const p = th === 'light' ? 'kl' : 'kd';
  const jump = T('secs').map(([id, l]) => `<a class="c-chip" href="#kit/${p}-${id}">${esc(l)}</a>`).join('');
  return `<section class="v2 kit-frame" data-theme="${th}" id="${p}" aria-labelledby="${p}-h">
  <div class="kit-frame-head"><div class="c-stack"><h2 class="c-h2" id="${p}-h">${esc(T('frames')[th])}</h2><p class="c-small">${esc(T('frameLead')[th])}</p></div></div>
  <nav class="kit-jump" aria-label="${esc(T('jump'))} : ${esc(T('frames')[th])}">${jump}</nav>
  ${colours(p)}${type(p)}${spacing(p)}${buttons(p)}${cards(p)}${badges(p)}${fields(p)}${verdicts(p)}${tabs(p)}${crumbs(p)}${states(p)}${rules(p)}
</section>`;
}
function view(){
  const seg = T('themes').map(([k, l, i]) => `<button type="button" data-kit-theme="${k}" aria-pressed="false">${ic(i, 'c-i-16')}${esc(l)}</button>`).join('');
  return `<div class="v2 c-page" id="kit">
  <nav class="c-crumbs" aria-label="${esc(T('crumbsLbl'))}"><ol><li><a href="#accueil">${esc(T('crumbHome'))}</a></li><li aria-current="page">${esc(T('title'))}</li></ol><span class="c-meta">v2/tokens.css · v2/composants.css</span></nav>
  <header class="kit-top"><h1 class="c-h1">${esc(T('title'))}</h1><p class="c-lead">${esc(T('lead'))}</p><p class="c-meta">${esc(T('note'))}</p>
    <div class="c-field"><p class="c-label" id="kit-th-l">${esc(T('siteTheme'))}</p><div class="c-seg" role="group" aria-labelledby="kit-th-l" aria-describedby="kit-th-h">${seg}</div><p class="c-help" id="kit-th-h">${esc(T('siteThemeHelp'))}</p></div>
  </header>
  <div class="kit-frames">${frame('light')}${frame('dark')}</div>
</div>`;
}

/* ---------- comportements ---------- */
function syncTheme(root){
  const cur = CY.THEME;
  root.querySelectorAll('[data-kit-theme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kitTheme === cur)));
}
/* Valeur affichée sous chaque pastille : lue dans la feuille (jamais recopiée ici), dans le thème du cadre */
function values(root){
  root.querySelectorAll('.kit-frame').forEach(fr => {
    let cs = null; try { cs = getComputedStyle(fr); } catch (e) {}
    fr.querySelectorAll('.kit-v[data-v]').forEach(s => {
      const v = cs ? String(cs.getPropertyValue('--' + s.dataset.v) || '').trim().replace(/\s+/g, ' ') : '';
      s.textContent = /^(#[0-9a-f]{3,8}|rgba?\([^)]*\))$/i.test(v) ? v.toUpperCase().replace(/^RGB/, 'rgb') : '';
    });
  });
}
let obs = null;
function init(){
  const root = document.getElementById('kit'); if (!root) return;
  syncTheme(root); values(root);
  if (obs) obs.disconnect();
  if (window.MutationObserver){
    obs = new MutationObserver(() => { const r = document.getElementById('kit'); if (r) syncTheme(r); else { obs.disconnect(); obs = null; } });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  root.addEventListener('click', e => {
    const th = e.target.closest('[data-kit-theme]');
    if (th){ CY.theme(th.dataset.kitTheme); syncTheme(root); return; }
    const pick = e.target.closest('[data-kit-pick]');
    if (pick){ pick.parentElement.querySelectorAll('[data-kit-pick]').forEach(x => x.setAttribute('aria-pressed', String(x === pick))); return; }
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab, false);
  });
  root.addEventListener('keydown', e => {
    const tab = e.target.closest && e.target.closest('[role="tab"]'); if (!tab) return;
    const all = [...tab.parentElement.querySelectorAll('[role="tab"]')], i = all.indexOf(tab);
    const to = { ArrowRight: (i + 1) % all.length, ArrowLeft: (i + all.length - 1) % all.length, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); selectTab(all[to], true);
  });
}
function selectTab(tab, focus){
  tab.parentElement.querySelectorAll('[role="tab"]').forEach(x => {
    const on = x === tab; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
    const pnl = document.getElementById(x.getAttribute('aria-controls')); if (pnl) pnl.hidden = !on;
  });
  if (focus) tab.focus();
}

CY.route('kit', view, init);
CY.KIT = { view, TX };
})();

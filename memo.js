/* =========================================================
   Fiches mémo imprimables (#fiches, #fiche-<slug>).
   - six fiches d’une page qui résument les bons réflexes, en français et en anglais ;
   - chaque fiche a sa propre adresse et un bouton « Imprimer ou enregistrer en PDF »
     qui ouvre simplement la fenêtre d’impression du navigateur (window.print) :
     aucun fichier n’est créé ni envoyé par le site ;
   - à l’impression, la fiche tient sur une page A4, avec le nom du site et son adresse,
     sans menu ni pied de page (voir le bloc « Fiches » de pro.css) ;
   - sous les articles concernés, un lien mène à la fiche correspondante.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, head, ICONS, svgi} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';

Object.assign(ICONS, {
  fiches: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5v2h6v-2"/><path d="m8.5 11 1.5 1.5 3-3M8.5 16.5h7"/>',
  'mm-print': '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>'
});

/* ---------- textes de l’interface ---------- */
const TX = {
 fr: {
  k: 'Fiches mémo', t: 'Fiches mémo à garder',
  l: 'Six fiches d’une page qui résument les bons réflexes. Lisez-les à l’écran, ou imprimez-les pour les garder près de l’ordinateur ou les donner à un proche.',
  nav: 'Fiches mémo', kick: (n, m) => `Fiche mémo ${n} sur ${m}`, count: n => `${n} réflexes`,
  open: 'Ouvrir la fiche', print: 'Imprimer ou enregistrer en PDF', all: 'Toutes les fiches',
  key: 'À retenir', more: 'Pour aller plus loin', fromArt: 'Fiche mémo de cet article',
  fromArtL: 'L’essentiel de cet article sur une page, à garder ou à imprimer.',
  how: 'Chaque fiche tient sur une page A4. Pour la garder, imprimez-la ou enregistrez-la en PDF depuis votre navigateur : le fichier est créé sur votre appareil, rien n’est envoyé.',
  printFoot: 'Fiche pédagogique. Les conseils sont généraux : en cas de doute, demandez de l’aide à une personne de confiance.',
  typ: {article: 'Article', tool: 'Outil', game: 'Jeu'}
 },
 en: {
  k: 'Cheat sheets', t: 'Cheat sheets to keep',
  l: 'Six one-page sheets that sum up the right habits. Read them on screen, or print them to keep next to your computer or give to someone close to you.',
  nav: 'Cheat sheets', kick: (n, m) => `Cheat sheet ${n} of ${m}`, count: n => `${n} habits`,
  open: 'Open the sheet', print: 'Print or save as PDF', all: 'All the sheets',
  key: 'Remember', more: 'Go further', fromArt: 'Cheat sheet for this article',
  fromArtL: 'The essentials of this article on one page, to keep or print.',
  how: 'Each sheet fits on one A4 page. To keep it, print it or save it as a PDF from your browser: the file is created on your device and nothing is sent.',
  printFoot: 'A learning sheet. The advice is general: when in doubt, ask someone you trust for help.',
  typ: {article: 'Article', tool: 'Tool', game: 'Game'}
 }
};
/* typographie française : espace insécable avant « : », espace fine avant « ; ! ? », espaces insécables dans les guillemets */
const typo = v => L() !== 'fr' || typeof v !== 'string' ? v : v.replace(/ :/g, '\u00a0:').replace(/ ([;!?])/g, '\u202f$1').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»');
const tx = k => { const v = TX[L()][k]; return typeof v === 'function' ? (...a) => typo(v(...a)) : typo(v); };

/* ---------- les fiches ----------
   [slug, article associé (lien « Fiche mémo de cet article »), liens, numérotée,
    fr: {t, sub, intro, blocks: [[titre, [réflexes]]], key}, en: {…}] */
const SHEETS = [
 ['faux-message', 'article-reperer-phishing', ['article-reperer-phishing', 'jeu-phishing', 'article-fraude-president-deepfake'], false,
  {t: 'Repérer un faux message', sub: 'Email, SMS, appel',
   intro: 'La plupart des arnaques commencent par un message qui imite une source de confiance : banque, livreur, administration, collègue. Quelques secondes de vérification suffisent à en déjouer la plupart.',
   blocks: [
    ['Les signaux qui doivent alerter', [
     'Une urgence ou une menace : « compte suspendu », « dernier délai », « colis bloqué ».',
     'Une demande sensible : mot de passe, code reçu par SMS, coordonnées bancaires, virement.',
     'Un expéditeur ou un lien qui ne colle pas : une lettre changée, un domaine rallongé.',
     'Une pièce jointe inattendue, surtout un fichier .html ou .zip, ou un document qui demande d’« activer le contenu ».']],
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
  {t: 'Spot a fake message', sub: 'Email, text, call',
   intro: 'Most scams start with a message that imitates a source you trust: a bank, a delivery company, a public service, a colleague. A few seconds of checking are enough to defeat most of them.',
   blocks: [
    ['Warning signs', [
     'Urgency or a threat: “account suspended”, “final notice”, “parcel on hold”.',
     'A sensitive request: a password, a code sent by text, bank details, a transfer.',
     'A sender or a link that doesn’t fit: one letter changed, a stretched domain name.',
     'An unexpected attachment, especially an .html or .zip file, or a document that asks you to “enable content”.']],
    ['Before you click or reply', [
     'Read the real address behind the link (hover, or long-press on mobile). A QR code is a hidden link.',
     'Go through the app or the website you already know, never through the link you received.',
     'On the phone, hang up and call back on a number you already have: the number shown can be faked.',
     'Trust neither the spelling nor the voice: AI makes fake messages well written and voices believable.']],
    ['If you clicked', [
     'You typed a password: change it right away, everywhere you used it, and turn on two-step verification.',
     'You gave a card number or a code: call your bank without waiting and have the card blocked. At work, tell your IT team.']]
   ],
   key: 'A message that rushes you always deserves a check through another channel.'}],

 ['mots-de-passe', 'article-mots-de-passe-longs', ['article-mots-de-passe-longs', 'outil-mdp'], false,
  {t: 'Mots de passe et gestionnaire', sub: 'Un seul secret à retenir',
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
  {t: 'Passwords and password managers', sub: 'Only one secret to remember',
   intro: 'A good password is long, random and different for every site. A password manager handles the rest, so you only have one secret left to remember.',
   blocks: [
    ['What makes a password strong', [
     'Length matters more than symbols: aim for at least 15 characters.',
     'A passphrase made of several randomly chosen words is strong and easy to remember.',
     'Avoid predictable variants such as “Summer2024!”: cracking software tries them first.',
     'A different password for every site: one leak should open only one account.']],
    ['The password manager', [
     'It creates and remembers a unique password for each site, in an encrypted vault.',
     'Protect it with a long passphrase and with two-step verification.',
     'It only fills in the password on the site it was saved for: if it suggests nothing, check the page’s address before typing anything.']],
    ['Good habits', [
     'Start with your email account: it is the key to recovering all your other accounts.',
     'Change a password if it has leaked or at the slightest doubt; there is no need to do it every three months.']]
   ],
   key: 'Long, random, unique: the manager takes care of it, and you only remember one passphrase.'}],

 ['double-authentification', 'article-passkeys-mfa', ['article-passkeys-mfa', 'jeu-phishing'], false,
  {t: 'Double authentification et passkeys', sub: 'Un mot de passe volé ne suffit plus',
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
     'Refusez une demande de validation que vous n’avez pas lancée, même si elle revient en boucle, puis changez votre mot de passe : quelqu’un le connaît.']]
   ],
   key: 'Un code peut être recopié sur une fausse page ; une passkey, elle, ne répond qu’au vrai site.'},
  {t: 'Two-step verification and passkeys', sub: 'A stolen password is no longer enough',
   intro: 'With a second factor, a stolen password is no longer enough to get into your account. And a passkey only works on the real site.',
   blocks: [
    ['Turn on two-step verification', [
     'Start with your email, then your bank, social networks and shopping sites.',
     'Prefer an authenticator app to text messages, which are still far better than nothing.',
     'Write down the backup codes and keep them somewhere safe, not on the phone.']],
    ['Switch to passkeys', [
     'A passkey replaces the password: you unlock your device with a PIN, fingerprint or face.',
     'It is tied to the real site: a fake page gets nothing out of it, and there is no code to copy.',
     'Your fingerprint or face stays on the device: it is never sent to the site.',
     'Keep two ways to sign in, for example your phone and a security key, so a loss does not lock you out.']],
    ['Traps to avoid', [
     'Never give out a code you received, on the phone or by message: a genuine service never asks for it.',
     'Reject any approval request you did not start, even if it keeps coming back, then change your password: someone knows it.']]
   ],
   key: 'A code can be copied into a fake page; a passkey only answers the real site.'}],

 ['sauvegardes', 'article-sauvegarde-rancongiciel', ['article-sauvegarde-rancongiciel'], false,
  {t: 'Sauvegardes : la règle simple qui sauve', sub: 'La règle 3-2-1',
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
  {t: 'Backups: the simple rule that saves you', sub: 'The 3-2-1 rule',
   intro: 'A breakdown, a theft or ransomware only hurts if you have no copy. The 3-2-1 rule fits in one line and protects what matters.',
   blocks: [
    ['The 3-2-1 rule', [
     '3 copies of your important files: the original and two backups.',
     '2 different media, for example an external drive and an online service.',
     '1 copy kept apart: away from home, and unplugged if possible, so that a theft, a fire or ransomware cannot reach every copy.']],
    ['Back up properly', [
     'Syncing is not backing up: a synced folder also copies encrypted or deleted files.',
     'Unplug the backup drive once the copy is done.',
     'Keep several versions over time, not just the latest one.',
     'Schedule the backup, or a reminder, so it does not depend on your memory.']],
    ['Check that it works', [
     'Restore a file from time to time: it is the only proof that the backup works.',
     'Protect the backup service account with two-step verification.']]
   ],
   key: 'A backup is only worth something on the day you manage to restore it: test it.'}],

 ['compte-pirate', 'article-compte-pirate-premiere-heure', ['article-compte-pirate-premiere-heure', 'outil-mdp'], true,
  {t: 'Compte piraté : les 10 gestes dans l’ordre', sub: 'La première heure',
   intro: 'Mot de passe refusé, messages envoyés en votre nom, connexion inconnue : l’ordre des gestes compte autant que les gestes eux-mêmes.',
   blocks: [
    ['Reprendre la main', [
     'Au moindre doute sur votre appareil habituel, agissez depuis un autre appareil, sain et à jour.',
     'Connectez-vous, ou lancez la récupération depuis l’application ou le site officiel, jamais par un lien reçu.',
     'Changez le mot de passe pour un mot de passe long et unique.',
     'Changez-le aussi partout où vous utilisiez le même : l’attaquant va l’essayer ailleurs.']],
    ['Fermer les portes', [
     'Déconnectez toutes les sessions et retirez les appareils et applications que vous ne reconnaissez pas.',
     'Vérifiez le téléphone et l’adresse de récupération, ainsi que les règles de transfert de la messagerie.',
     'Activez la double authentification, ou mieux une passkey, et rangez les codes de secours.']],
    ['Prévenir et signaler', [
     'Demandez à vos contacts, par un autre canal, d’ignorer les messages récents envoyés en votre nom.',
     'Gardez les preuves : captures d’écran datées des alertes, des sessions et des messages, avant de supprimer quoi que ce soit.',
     'Prévenez votre banque si un moyen de paiement était enregistré, et portez plainte en cas de perte d’argent ou d’usurpation. En France, 17Cyber vous oriente.']]
   ],
   key: 'D’abord fermer les portes, dans l’ordre ; ensuite chercher la cause, pour que cela ne recommence pas.'},
  {t: 'Hacked account: the 10 steps in order', sub: 'The first hour',
   intro: 'Password refused, messages sent in your name, an unknown sign-in: the order of the steps matters as much as the steps themselves.',
   blocks: [
    ['Take back control', [
     'If you have any doubt about your usual device, act from another device that is clean and up to date.',
     'Sign in, or start the recovery from the official app or website, never through a link you received.',
     'Change the password to a long and unique one.',
     'Change it everywhere else you used the same one: the attacker will try it there.']],
    ['Close the doors', [
     'Sign out of every session and remove the devices and apps you do not recognise.',
     'Check the recovery phone and email address, and the forwarding rules of your mailbox.',
     'Turn on two-step verification, or better still a passkey, and store the backup codes safely.']],
    ['Warn and report', [
     'Ask your contacts, through another channel, to ignore recent messages sent in your name.',
     'Keep the evidence: dated screenshots of the alerts, sessions and messages, before deleting anything.',
     'Tell your bank if a payment method was saved, and report it to the police if you lost money or your identity was used.']]
   ],
   key: 'First close the doors, in order; then look for the cause, so it does not happen again.'}],

 ['assistant-ia', 'article-prompt-injection-ia', ['article-prompt-injection-ia', 'jeu-ia'], false,
  {t: 'Utiliser un assistant IA sans risque', sub: 'Ce qu’on lui confie, ce qu’on le laisse faire',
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
   key: 'Partez du principe qu’il peut être trompé, et limitez ce qu’il peut faire s’il l’est.'},
  {t: 'Using an AI assistant safely', sub: 'What you give it, what you let it do',
   intro: 'An AI assistant reads everything you give it, including instructions hidden in a page or an email. A few habits keep it from working against you.',
   blocks: [
    ['What you give it', [
     'Do not paste passwords, bank details or confidential documents into a public assistant.',
     'At work, use the tool your organisation provides and follow its rules.',
     'Check the settings: history, sharing, and whether your conversations are used to train the model.']],
    ['What you let it do', [
     'Give it the least access possible: read rather than write, one folder rather than everything.',
     'Keep control of sensitive actions: sending, paying, deleting or sharing needs your approval.',
     'Be wary of outside content it reads for you (a web page, an email, a document): it can hide instructions.']],
    ['What it tells you', [
     'Check facts, figures and sources: it can be wrong with great confidence.',
     'Do not open a link it suggests without reading the address, and do not run a command you do not understand.']]
   ],
   key: 'Assume it can be tricked, and limit what it can do if it is.'}]
];
const sheet = s => { const [slug, art, links, ordered, fr, en] = s; return Object.assign({slug, id: 'fiche-' + slug, art, links, ordered}, L() === 'en' ? en : fr); };
const nItems = x => x.blocks.reduce((n, b) => n + b[1].length, 0);

/* adresse lisible de la fiche (sa page statique), pour l’en-tête imprimé */
const base = () => location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
const pageUrl = id => base() + L() + '/' + id + '/';
const shortUrl = u => u.replace(/^https?:\/\//, '');

function crumbs(here){
  return `<nav class="crumbs fade-up" aria-label="${esc(CY.t('crumbLbl'))}"><ol><li><a href="#accueil">${esc(CY.t('crumbHome'))}</a></li>${here ? `<li><a href="#fiches">${esc(tx('nav'))}</a></li><li><span aria-current="page">${esc(here)}</span></li>` : `<li><span aria-current="page">${esc(tx('nav'))}</span></li>`}</ol></nav>`;
}

/* ---------- la liste des fiches ---------- */
function listView(){
  const S = SHEETS.map(sheet);
  return head(tx('k'), tx('t'), tx('l'), 'fiches') +
  `<div class="wrap mm-list-w">
   <ol class="mm-list">${S.map((x, k) => `<li><a class="card mm-card" href="#${x.id}">
     <span class="mm-n" aria-hidden="true">${String(k + 1).padStart(2, '0')}</span>
     <span class="ico">${svgi('fiches')}</span>
     <h2>${esc(typo(x.t))}</h2>
     <p>${esc(typo(x.intro))}</p>
     <span class="mm-meta">${esc(typo(x.sub))} · ${tx('count')(nItems(x))}</span>
     <span class="go">${tx('open')}</span></a></li>`).join('')}</ol>
   <p class="note mm-how">${svgi('mm-print')}<span>${tx('how')}</span></p>
  </div>`;
}

/* ---------- une fiche ---------- */
function sheetView(slug){
  const k = SHEETS.findIndex(s => s[0] === slug), x = sheet(SHEETS[k]), id = x.id;
  const links = x.links.map(i => CY.item && CY.item(i)).filter(Boolean);
  let n = 0;
  const list = items => x.ordered
    ? `<ol class="mm-items" start="${n + 1}">${items.map(v => `<li><span class="mm-no" aria-hidden="true">${++n}</span>${esc(typo(v))}</li>`).join('')}</ol>`
    : `<ul class="mm-items">${items.map(v => `<li>${esc(typo(v))}</li>`).join('')}</ul>`;
  const u = pageUrl(id);
  return `<div class="wrap mm-wrap">${crumbs(typo(x.t))}
  <article class="mm-fiche${x.ordered ? ' is-ordered' : ''}" aria-labelledby="mm-title">
   <p class="mm-ph"><strong>${esc(CY.S('nomSite'))}</strong><span>${esc(shortUrl(u))}</span></p>
   <header class="mm-top">
    <span class="kicker">${svgi('fiches')}${tx('kick')(k + 1, SHEETS.length)}</span>
    <h1 id="mm-title">${esc(typo(x.t))}</h1>
    <p class="mm-sub">${esc(typo(x.sub))}</p>
    <p class="lead mm-intro">${esc(typo(x.intro))}</p>
    <p class="mm-act"><button type="button" class="btn glow mm-print">${svgi('mm-print')}<span>${tx('print')}</span></button><a class="link-arrow" href="#fiches">${tx('all')} <span class="arrow">→</span></a></p>
   </header>
   <div class="mm-blocks">${x.blocks.map(([h, items], b) => `<section class="mm-b" aria-labelledby="mm-b${b}"><h2 id="mm-b${b}">${esc(typo(h))}</h2>${list(items)}</section>`).join('')}</div>
   <p class="mm-key"><b>${tx('key')}</b><span>${esc(typo(x.key))}</span></p>
   ${links.length ? `<aside class="mm-more" aria-labelledby="mm-more-h"><h2 id="mm-more-h">${tx('more')}</h2><ul>${links.map(r => `<li><a href="${r.href}">${svgi(r.ic)}<span><small>${TX[L()].typ[r.type] || ''}</small>${esc(r.t)}</span></a><span class="mm-u">${esc(shortUrl(pageUrl(r.id)))}</span></li>`).join('')}</ul></aside>` : ''}
   <p class="mm-pf">${tx('printFoot')}</p>
  </article>
  </div>`;
}
function sheetInit(){
  const b = document.querySelector('#main .mm-print'); if (!b) return;
  b.addEventListener('click', () => { if (typeof window.print === 'function') window.print(); });
}

CY.route('fiches', listView);
SHEETS.forEach(s => { const id = 'fiche-' + s[0]; CY.route(id, () => sheetView(s[0]), sheetInit); });

/* ---------- lien sous les articles concernés ---------- */
function inArticle(h){
  const s = SHEETS.find(x => x[1] === h); if (!s) return;
  const art = document.querySelector('#main article'); if (!art || art.querySelector('.mm-art')) return;
  const x = sheet(s);
  const box = document.createElement('aside');
  box.className = 'mm-art'; box.setAttribute('aria-label', tx('fromArt'));
  box.innerHTML = `<span class="ico">${svgi('fiches')}</span><div><p class="mm-art-k">${tx('fromArt')}</p><p>${tx('fromArtL')}</p></div><a class="link-arrow" href="#${x.id}">${esc(typo(x.t))} <span class="arrow">→</span></a>`;
  const before = art.querySelector('aside.pc-art') || art.querySelector('.art-share');
  before ? before.before(box) : art.append(box);
}
CY.hooks.push(h => { if (h.startsWith('article-')) inArticle(h); });

/* ---------- recherche du site ---------- */
const prevPages = CY.PAGES;
CY.PAGES = () => [...(prevPages ? prevPages() : []),
  ['fiches', tx('t'), tx('l'), SHEETS.map(sheet).map(x => x.t).join(' ')],
  ...SHEETS.map(sheet).map(x => [x.id, typo(x.t), typo(x.intro), x.blocks.map(b => b[0] + ' ' + b[1].join(' ')).join(' ') + ' ' + x.key])];

CY.MEMO = {label: () => tx('nav'), ids: () => SHEETS.map(s => 'fiche-' + s[0])};
})();

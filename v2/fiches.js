/* v2/fiches.js · lot F3 : fiche descriptive de chaque contenu, seule source de l'étiquetage (règles : ARCHITECTURE.md, « Fiches
   descriptives » ; contrôles : qa/f3-check.mjs). Ligne : id, format, thème, niveau, durée (0 : calculée sur le texte), repères, « ap ». */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {UI, ICONS} = CY;
const THEMES = ['comptes', 'arnaques', 'failles', 'reseaux', 'risques', 'ia'];
Object.assign(UI.fr, {
  TH:{comptes:'Comptes et mots de passe', arnaques:'Arnaques et e-mails', failles:'Failles et sites web', reseaux:'Réseaux et appareils', risques:'Risques et gouvernance', ia:'IA'},
  FMT:{a:'Article', f:'Fiche mémo', o:'Outil', p:'Jeu pédagogique', d:'Jeu de détente'}, LV:['Débutant', 'Intermédiaire', 'Avancé'],
  dMin:n => `${n} min`, dAbout:n => `environ ${n} min`, cTabs:['Articles', 'Fiches mémo', 'Glossaire'], cTabsL:'Formats à lire'
});
Object.assign(UI.en, {
  TH:{comptes:'Accounts and passwords', arnaques:'Scams and emails', failles:'Flaws and websites', reseaux:'Networks and devices', risques:'Risk and governance', ia:'AI'},
  FMT:{a:'Article', f:'Cheat sheet', o:'Tool', p:'Educational game', d:'Just for fun'}, LV:['Beginner', 'Intermediate', 'Advanced'],
  dMin:n => `${n} min`, dAbout:n => `about ${n} min`, cTabs:['Articles', 'Cheat sheets', 'Glossary'], cTabsL:'Formats to read'
});
ICONS.fiches = ICONS.fiches || '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5v2h6v-2"/><path d="m8.5 11 1.5 1.5 3-3M8.5 16.5h7"/>';
const F = {};
`
article-faux-conseiller-bancaire a arnaques 1 0 appel,banque,virement
article-mettre-a-jour-ses-appareils a reseaux 1 0 maj,correctif
article-wifi-public-vpn a reseaux 1 0 wifi,vpn,https
article-questionnaire-securite-client-assureur a risques 2 0 preuve,conformite
article-qui-garde-les-gardiens a risques 2 0 admin,gouvernance
article-fraude-president-deepfake a arnaques 2 0 virement,deepfake,appel
article-compte-pirate-premiere-heure a comptes 1 0 compte,mdp
article-prompt-injection-ia a ia 3 0 llm,agent
article-passkeys-mfa a comptes 2 0 mfa,phish
article-sauvegarde-rancongiciel a reseaux 2 0 sauvegarde,ranc
article-cycle-vulnerabilites a failles 2 0 cvss,correctif
article-grc-en-5-minutes a risques 2 0 gouvernance,conformite,risque
article-reperer-phishing a arnaques 1 0 phish,email,lien
article-histoire-chiffrement a reseaux 1 0 chiffr,https
article-risque-incertitude a risques 2 0 risque,decision
article-mots-de-passe-longs a comptes 1 0 mdp,force
fiche-faux-message f arnaques 1 0 phish,email,lien,appel
fiche-mots-de-passe f comptes 1 0 mdp,force
fiche-double-authentification f comptes 1 0 mfa
fiche-sauvegardes f reseaux 1 0 sauvegarde,ranc
fiche-compte-pirate f comptes 1 0 compte,mdp
fiche-assistant-ia f ia 1 0 llm
outil-risques o risques 2 10 risque,gouvernance
outil-vulns o failles 3 5 cvss,correctif
outil-mdp o comptes 1 2 mdp,force
outil-labo o comptes 2 5 mdp,hash,force
outil-entetes o failles 3 5 https,web
outil-diagnostic o risques 2 15 gouvernance,conformite
outil-email o arnaques 3 5 email,dns
outil-radiographie o arnaques 2 5 email,phish
outil-plan o risques 2 15 incident,ranc
outil-3d o reseaux 1 5 segmentation,ranc
outil-hygiene o comptes 1 5 mdp,mfa,maj,sauvegarde
outil-recuperation o comptes 1 10 compte,mfa,mdp
jeu-phishing p arnaques 1 10 phish,email
jeu-attaque p reseaux 2 5 segmentation,ranc,sauvegarde,maj
jeu-config p failles 3 10 web,config
jeu-ia p ia 2 8 llm,agent
jeu-verifier p arnaques 1 8 appel,virement
jeu-triage p failles 3 10 cvss,correctif
jeu-morpion d ia 1 3 - ap
jeu-serpent d reseaux 1 3 reseau
jeu-code d comptes 1 5 mdp
jeu-memoire d comptes 1 3 - ap
jeu-cablage d reseaux 1 5 reseau
jeu-cesar d reseaux 1 3 chiffr
jeu-bits d reseaux 1 3 binaire
jeu-mots-meles d arnaques 1 5 - ap
jeu-pixels d comptes 1 5 - ap
jeu-parefeu d reseaux 1 3 reseau
jeu-fraude p arnaques 1 5 appel,virement
jeu-mot d comptes 1 3 - ap
`.trim().split('\n').forEach(l => { const [id, f, th, lv, min, tg, ap] = l.split(' '); F[id] = {f, th, lv: +lv, min: +min, tg: tg === '-' ? [] : tg.split(','), ap: ap === 'ap'}; });
/* fiches mémo : [titre, sous-titre] FR et EN, repris de memo.js ; ART : article dont la fiche reprend l'essentiel (lien « Fiche mémo de cet article », lot F5) */
const MEMO = {
  'fiche-faux-message':[['Repérer un faux message', 'Email, SMS, appel'], ['Spot a fake message', 'Email, text, call']],
  'fiche-mots-de-passe':[['Mots de passe et gestionnaire', 'Un seul secret à retenir'], ['Passwords and password managers', 'Only one secret to remember']],
  'fiche-double-authentification':[['Double authentification et passkeys', 'Un mot de passe volé ne suffit plus'], ['Two-step verification and passkeys', 'A stolen password is no longer enough']],
  'fiche-sauvegardes':[['Sauvegardes : la règle simple qui sauve', 'La règle 3-2-1'], ['Backups: the simple rule that saves you', 'The 3-2-1 rule']],
  'fiche-compte-pirate':[['Compte piraté : les 8 gestes dans l’ordre', 'La première heure'], ['Hacked account: the 8 steps in order', 'The first hour']],
  'fiche-assistant-ia':[['Utiliser un assistant IA sans risque', 'Ce qu’on lui confie, ce qu’on le laisse faire'], ['Using an AI assistant safely', 'What you give it, what you let it do']]
};
const ART = {'fiche-faux-message':'article-reperer-phishing', 'fiche-mots-de-passe':'article-mots-de-passe-longs', 'fiche-double-authentification':'article-passkeys-mfa', 'fiche-sauvegardes':'article-sauvegarde-rancongiciel', 'fiche-compte-pirate':'article-compte-pirate-premiere-heure', 'fiche-assistant-ia':'article-prompt-injection-ia'};
const IDS = Object.keys(F), en = () => CY.LANG === 'en';
const U = l => CY.UI[l] || {}, part = (l, k, id) => (U(l)[k] || {})[id] || '';
const fiche = id => {
  const x = F[id]; if (!x) return null;
  const l = en() ? 'en' : 'fr', m = MEMO[id] && MEMO[id][l === 'en' ? 1 : 0];
  return Object.assign({id, k: part(l, 'fKw', id), kfr: part('fr', 'fKw', id), ken: part('en', 'fKw', id), r: part(l, 'fRes', id), t: m ? m[0] : '', d: m ? m[1] : ''}, x);
};
const themeOf = id => (F[id] || F['article-' + id] || {}).th || '';
const t = k => CY.t(k);
/* durée : {n, about} ; null si le texte n'est pas chargé */
function minOf(id){
  const x = F[id]; if (!x) return null;
  if (x.min) return {n: x.min, about: true};
  if (x.f === 'a'){ const a = CY.D().ARTICLES.find(y => 'article-' + y.slug === id); return a ? {n: CY.readMin(a.corps), about: false} : null; }
  const s = CY.MEMO && CY.MEMO.sheet && CY.MEMO.sheet(id);
  return s ? {n: CY.readMin([s.t, s.sub, s.intro, ...s.blocks.map(b => b[0] + ' ' + b[1].join(' ')), s.key].join(' ')), about: false} : null;
}
/* liens croisés : même thème seulement ; un format après l'autre, le plus proche d'abord ; jamais un « ap » */
const PREF = {a: 'fopad', f: 'aopd', o: 'afpod', p: 'faopd', d: 'fapod'};
function REL(id, n = 3){
  const x = F[id]; if (!x || x.ap) return [];
  const near = j => F[j].tg.filter(g => x.tg.includes(g)).length;
  const C = IDS.filter(j => j !== id && F[j].th === x.th && !F[j].ap && (!CY.item || CY.item(j)));
  const of = f => C.filter(j => F[j].f === f).sort((p, q) => near(q) - near(p) || IDS.indexOf(p) - IDS.indexOf(q));
  const out = [], order = PREF[x.f].split(''), add = c => { if (c && out.length < n && !out.includes(c)) out.push(c); };
  order.forEach(f => add(of(f).find(c => near(c) > 0)));
  order.forEach(f => { if (!out.some(c => F[c].f === f)) add(of(f)[0]); });
  order.forEach(f => of(f).forEach(add));
  return out;
}
CY.FICHES = IDS;
CY.FICHE = fiche;
CY.themeOf = themeOf;
CY.THEMES = THEMES;
CY.FMT = id => (F[id] ? t('FMT')[F[id].f] : '');
CY.LV = n => t('LV')[n - 1] || '';
CY.minOf = minOf;
CY.durTxt = id => { const m = minOf(id); return m ? t(m.about ? 'dAbout' : 'dMin')(m.n) : ''; };
CY.REL = REL;
/* lot F7 : jeux à deux (duo, deux écrans) ou en défi par lien ; sinon solo */
CY.PLAY = {'jeu-fraude': 'duo', 'jeu-phishing': 'defi'};
/* fiche mémo d'un article (lot F5 : memo.js n'est plus chargé sur les articles) */
CY.ficheOf = id => Object.keys(ART).find(k => ART[k] === id) || '';
/* onglets de Lire (styles : v2/coque.css) */
CY.lireTabs = cur => `<nav class="c-tabl" aria-label="${CY.esc(t('cTabsL'))}">${[['articles', CY.D().ARTICLES.length], ['fiches', Object.keys(MEMO).length], ['glossaire']].map(([r, n], i) => `<a href="#${r}"${r === cur ? ' aria-current="page"' : ''}>${CY.esc(t('cTabs')[i])}${n ? ` <span>${n}</span>` : ''}</a>`).join('')}</nav>`;

CY.hooks.push(h => {
  const hd = h === 'glossaire' && document.querySelector('#main .page-h'); if (!hd || document.querySelector('#main .c-tabl')) return;
  hd.insertAdjacentHTML('afterend', `<div class="v2 c-tabw" data-univers="comprendre">${CY.lireTabs('glossaire')}</div>`);
});
})();

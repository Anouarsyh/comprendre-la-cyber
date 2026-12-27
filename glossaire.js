/* =========================================================
   Glossaire de la cyber (#glossaire).
   - une page qui explique en une ou deux phrases les mots de la cybersécurité,
     avec un filtre, un index A–Z et des liens vers les articles, outils et jeux du site ;
   - dans les articles, la première apparition de chaque terme devient un bouton discret :
     un clic affiche la définition dans une petite bulle, sans quitter la lecture.
   Rien n’est envoyé ni enregistré : tout se passe dans la page.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, ICONS} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';

Object.assign(ICONS, {
  glossaire: '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5z"/><path d="M4.5 20.5A2.5 2.5 0 0 0 7 23h12.5v-5"/><path d="M9 8h6.5M9 11.5h4.5"/>'
});

/* ---------- textes de l’interface ---------- */
const TX = {
 fr: {
  k: 'Lexique', t: 'Glossaire de la cyber',
  l: 'Les mots de la cybersécurité expliqués simplement, en une ou deux phrases, avec un lien vers l’article, l’outil ou le jeu qui va plus loin.',
  filter: 'Chercher un terme', filterPh: 'Ex. : MFA, phishing, sauvegarde…', idx: 'Index alphabétique',
  count: n => n === 1 ? '1 terme' : `${n} termes`, none: 'Aucun terme ne correspond. Essayez un autre mot, ou un sigle comme MFA ou CVE.',
  also: 'Aussi appelé :', more: 'Pour aller plus loin :', see: 'Voir dans le glossaire', close: 'Fermer la définition',
  def: 'Définition', navGl: 'Glossaire', thL: 'Filtrer par thème', allTh: 'Tous',
  note: 'Les définitions sont volontairement courtes. Elles donnent l’idée générale ; les articles et les sources citées précisent le détail.',
  lire: 'À lire :', voir: 'En pratique :', vois: 'Voir aussi :'
 },
 en: {
  k: 'Lexicon', t: 'Cyber glossary',
  l: 'Cybersecurity words explained simply, in one or two sentences, with a link to the article, tool or game that goes further.',
  filter: 'Find a term', filterPh: 'E.g. MFA, phishing, backup…', idx: 'Alphabetical index',
  count: n => n === 1 ? '1 term' : `${n} terms`, none: 'No term matches. Try another word, or an acronym such as MFA or CVE.',
  also: 'Also called:', more: 'Go further:', see: 'See in the glossary', close: 'Close the definition',
  def: 'Definition', navGl: 'Glossary', thL: 'Filter by theme', allTh: 'All',
  note: 'The definitions are short on purpose. They give the general idea; the articles and the sources they cite give the detail.',
  lire: 'Read:', voir: 'In practice:', vois: 'See also:'
 }
};
/* typographie française : espace insécable avant « : », espace fine avant « ; ! ? », espaces insécables dans les guillemets */
const typo = v => L() !== 'fr' || typeof v !== 'string' ? v : v.replace(/ :/g, () => '\u00a0:').replace(/ ([;!?])/g, (m, c) => '\u202f' + c).replace(/« /g, () => '«\u00a0').replace(/ »/g, () => '\u00a0»');
const tx = k => typo(TX[L()][k]);

/* ---------- termes ----------
   [id, liens, options] ; options : n = pas de repérage automatique dans les articles (mot trop courant).
   Les textes sont dans glossaire-fr.js et glossaire-en.js (CY.GL.fr, CY.GL.en : id → [nom, autres noms
   (aussi repérés dans les articles), définition]) ; lazy.js ne charge que ceux de la langue affichée,
   et ceux de l’autre langue au changement de langue (balises data-lang de index.html). */
const A = s => 'article-' + s;
const TERMS = [
 ['mfa', [A('passkeys-mfa'), A('compte-pirate-premiere-heure')]],
 ['passkey', [A('passkeys-mfa')]],
 ['otp', [A('passkeys-mfa')]],
 ['gestionnaire', [A('mots-de-passe-longs'), 'outil-mdp']],
 ['phrase-passe', [A('mots-de-passe-longs'), 'outil-mdp']],
 ['entropie', ['outil-mdp', A('mots-de-passe-longs')]],
 ['force-brute', ['outil-mdp', A('mots-de-passe-longs')]],
 ['dictionnaire', ['outil-mdp']],
 ['bourrage', [A('compte-pirate-premiere-heure'), A('mots-de-passe-longs')]],
 ['phishing', [A('reperer-phishing'), 'jeu-phishing', 'outil-radiographie', 'outil-email']],
 ['harponnage', [A('reperer-phishing'), A('fraude-president-deepfake')]],
 ['smishing', [A('reperer-phishing')]],
 ['ingenierie-sociale', [A('fraude-president-deepfake'), A('reperer-phishing')]],
 ['fraude-president', [A('fraude-president-deepfake'), 'jeu-verifier']],
 ['deepfake', [A('fraude-president-deepfake'), 'jeu-verifier']],
 ['usurpation', ['outil-radiographie', 'outil-email', A('reperer-phishing'), A('faux-conseiller-bancaire')]],
 ['spf', ['outil-email']],
 ['dkim', ['outil-email']],
 ['dmarc', ['outil-email', 'outil-radiographie']],
 ['malware', [A('sauvegarde-rancongiciel')]],
 ['troie', []],
 ['rancongiciel', [A('sauvegarde-rancongiciel'), 'outil-plan']],
 ['regle-321', [A('sauvegarde-rancongiciel'), 'jeu-maison']],
 ['botnet', []],
 ['ddos', []],
 ['vuln', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['cve', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['cvss', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['epss', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['kev', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['correctif', [A('cycle-vulnerabilites'), 'outil-vulns', A('mettre-a-jour-ses-appareils'), 'jeu-maison']],
 ['zero-day', [A('cycle-vulnerabilites')]],
 ['exploit', [A('cycle-vulnerabilites')], 'n'],
 ['surface', [A('cycle-vulnerabilites'), 'outil-diagnostic']],
 ['mauvaise-config', ['jeu-config', 'outil-entetes']],
 ['pare-feu', ['jeu-config']],
 ['vpn', [A('wifi-public-vpn')]],
 ['chiffrement', [A('histoire-chiffrement'), 'jeu-cesar']],
 ['bout-en-bout', [A('histoire-chiffrement')]],
 ['tls', ['outil-entetes', A('histoire-chiffrement'), A('wifi-public-vpn')]],
 ['hachage', [A('mots-de-passe-longs'), A('histoire-chiffrement')]],
 ['cesar', ['jeu-cesar', A('histoire-chiffrement')]],
 ['en-tetes', ['outil-entetes']],
 ['csp', ['outil-entetes']],
 ['hsts', ['outil-entetes']],
 ['cookie', ['outil-entetes'], 'n'],
 ['injection-prompt', [A('prompt-injection-ia'), 'jeu-ia']],
 ['grc', [A('grc-en-5-minutes')]],
 ['risque', [A('risque-incertitude'), 'outil-risques'], 'n'],
 ['registre', ['outil-risques', A('grc-en-5-minutes')]],
 ['iso27001', [A('grc-en-5-minutes')]],
 ['nist-csf', [A('grc-en-5-minutes')]],
 ['rgpd', []],
 ['incident', ['outil-plan', A('compte-pirate-premiere-heure')]],
 ['plan-reponse', ['outil-plan', A('compte-pirate-premiere-heure')]],
 ['moindre-privilege', [A('qui-garde-les-gardiens')]],
 ['admin', [A('qui-garde-les-gardiens')]],
 ['defense-profondeur', ['jeu-attaque']],
 ['chaine-attaque', ['jeu-attaque']],
 ['soc', []],
 ['journalisation', ['outil-plan']],
 ['sensibilisation', [A('reperer-phishing'), 'jeu-phishing']],
 ['questionnaire', [A('questionnaire-securite-client-assureur')]],
 ['tiers', [A('questionnaire-securite-client-assureur'), A('grc-en-5-minutes')]],
 ['shadow-ia', [A('prompt-injection-ia'), 'jeu-ia'], 'n']
];

/* ---------- utilitaires ---------- */
const strip = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const letter = n => { const c = strip(n).replace(/^[^a-z0-9]+/, '').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '0-9'; };
const norm = v => strip(v).split(/[^a-z0-9]+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/[sx]$/, '') : w).join(' ');
/* formes grammaticales repérées dans les articles mais inutiles à afficher comme « autre nom » */
const FORMS = new Set(['chevaux de troie', 'hache', 'haches', 'hashed', 'encrypted', 'misconfigured', 'spoofed', 'patches', 'vulnerabilities', 'exploit code']);
const key = c => c === '0-9' ? 'num' : c.toLowerCase();
/* termes de la langue affichée (aucun si ses textes ne sont pas encore chargés) */
const items = () => { const T = (CY.GL && CY.GL[L()]) || {}; return TERMS.filter(([id]) => T[id]).map(([id, links, opt]) => { const x = T[id]; return {id, links, name: x[0], alias: x[1], def: typo(x[2]), auto: opt !== 'n'}; })
  .sort((a, b) => strip(a.name).localeCompare(strip(b.name))); };
const byId = id => items().find(x => x.id === id);
/* titre d’un article, d’un outil ou d’un jeu du site (le lien est ignoré si la page n’existe pas) */
function title(id){
  if (id.startsWith('article-')){ const a = CY.D().ARTICLES.find(x => x.slug === id.slice(8)); return a ? a.titre : ''; }
  if (!CY.ROUTES[id]) return '';
  const x = [...CY.t('tools'), ...CY.t('games'), ...(CY.t('fun') || [])].find(y => y[0] === id);
  return x ? x[1] : '';
}
const linksHtml = ids => { const l = ids.map(id => [id, title(id)]).filter(x => x[1]); return l.length ? `<p class="gl-more"><span>${tx('more')}</span> ${l.map(([id, tt]) => `<a href="#${id}">${esc(tt)}</a>`).join('<span aria-hidden="true"> · </span>')}</p>` : ''; };

/* ---------- page #glossaire (lot 5 de la V3 : exploration ; styles : v3/lire.css) ----------
   Index A–Z complet (lettres sans terme inactives), recherche instantanée, filtres par thème (le thème d'un terme est celui du premier
   contenu lié qui a une fiche F3 : rien d'inventé), cartes de termes : définition, autres noms, « À lire » (articles), « En pratique »
   (l'outil ou le jeu où l'on voit le terme à l'œuvre : l'exemple), « Voir aussi » (termes qui renvoient aux mêmes contenus).
   Aucun texte nouveau : définitions et liens viennent de glossaire-fr.js / glossaire-en.js et de TERMS. Lisible sans JavaScript (page statique). */
const thOf = x => { for (const id of x.links){ const t = CY.themeOf ? CY.themeOf(id) : ''; if (t) return t; } return ''; };
const THEME_ICONS = {comptes: 'comptes', arnaques: 'email', failles: 'failles', reseaux: 'reseaux', risques: 'norme', ia: 'ia'};
const themeSvg = k => { const p = CY.ICONS && CY.ICONS[THEME_ICONS[k]]; return p ? '<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p + '</svg>' : ''; };
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
/* termes voisins : ceux qui partagent le plus de contenus liés, puis l'ordre alphabétique ; trois au plus */
const near = (x, all) => all.filter(y => y.id !== x.id).map(y => [y, y.links.filter(l => x.links.includes(l)).length]).filter(p => p[1] > 0).sort((p, q) => q[1] - p[1]).slice(0, 3).map(p => p[0]);
const lnk = ids => ids.map(id => [id, title(id)]).filter(x => x[1]).map(([id, tt]) => `<a href="#${id}">${esc(tt)}</a>`).join('<span aria-hidden="true"> · </span>');
function view(){
  const all = items(), groups = new Map(), TH = CY.t('TH') || {};
  all.forEach(x => { const c = letter(x.name); if (!groups.has(c)) groups.set(c, []); groups.get(c).push(x); });
  const letters = [...groups.keys()], ths = (CY.THEMES || []).map(k => [k, all.filter(x => thOf(x) === k).length]).filter(x => x[1]);
  const az = [...AZ, ...letters.filter(c => !AZ.includes(c))];
  return `<div class="v3 c-gl cc-gl" data-univers="comprendre"><header class="c-ar-hd c-gl-hd cc-gl__tete"><div class="cc-container cc-container--large cc-stack cc-stack--3">${CY.crumbs(tx('t'))}<p class="cc-label cc-label--univers c-ar-k">${tx('k')}</p><h1 class="c-ar-h1">${tx('t')}</h1><p class="c-ar-chapo cc-chapo">${tx('l')}</p>${CY.lireTabs ? CY.lireTabs('glossaire') : ''}</div></header>
   <div class="cc-gl__outils"><div class="cc-container cc-container--large c-gl-f gl-tools">
    <label class="c-gl-q cc-gl__q" for="gl-q"><span>${tx('filter')}</span><input type="search" id="gl-q" placeholder="${esc(tx('filterPh'))}" autocomplete="off" spellcheck="false"></label>
    ${ths.length ? `<div class="c-gl-chips cc-filtres" role="group" aria-label="${esc(tx('thL'))}"><button type="button" class="c-gl-chip cc-filtre" data-th="all" aria-pressed="true">${tx('allTh')} <span class="c-gl-c cc-filtre__n">${all.length}</span></button>${ths.map(([k, n]) => `<button type="button" class="c-gl-chip cc-filtre" data-th="${k}" aria-pressed="false">${themeSvg(k)}<span>${esc(TH[k] || k)}</span><span class="c-gl-c cc-filtre__n">${n}</span></button>`).join('')}</div>` : ''}
    <nav class="c-gl-idx gl-idx cc-az" aria-label="${tx('idx')}"><ul>${az.map(c => groups.has(c) ? `<li><a href="#gl-l-${key(c)}" data-gl-l="${key(c)}">${c}</a></li>` : `<li><span class="cc-az__vide" aria-hidden="true">${c}</span></li>`).join('')}</ul></nav>
    <p class="c-gl-n gl-count" id="gl-count" role="status" aria-live="polite">${tx('count')(all.length)}</p>
   </div></div>
   <div class="cc-container cc-container--large cc-gl__corps">
   <p class="c-gl-none gl-none cc-u-vide" id="gl-none" hidden>${tx('none')}</p>
   ${letters.map(c => `<section class="c-gl-g gl-g cc-gl__g" id="gl-l-${key(c)}" aria-labelledby="gl-h-${key(c)}"><h2 id="gl-h-${key(c)}" class="c-gl-l">${c}</h2><dl class="c-gl-dl">${groups.get(c).map(x => {
      /* autres noms vraiment différents (pas un simple pluriel ni un nom déjà dans le titre) */
      const nm = norm(x.name), seen = new Set(), also = x.alias.filter(a => { const k = norm(a); if (!k || seen.has(k) || FORMS.has(strip(a)) || (' ' + nm + ' ').includes(' ' + k + ' ')) return false; seen.add(k); return true; });
      const th = thOf(x), lire = lnk(x.links.filter(id => id.startsWith('article-'))), voir = lnk(x.links.filter(id => !id.startsWith('article-'))), vois = near(x, all);
      return `<div class="c-gl-e gl-e cc-terme" id="gl-${x.id}" data-k="${esc(strip([x.name, ...x.alias].join(' ')))}" data-th="${th}"><dt>${esc(x.name)}</dt><dd>${th && TH[th] ? `<p class="c-gl-th cc-label">${esc(TH[th])}</p>` : ''}<p class="cc-terme__def">${esc(x.def)}</p>${also.length ? `<p class="gl-also"><span>${tx('also')}</span> ${also.map(esc).join(', ')}</p>` : ''}${lire ? `<p class="gl-more gl-lire"><span>${tx('lire')}</span> ${lire}</p>` : ''}${voir ? `<p class="gl-more gl-voir"><span>${tx('voir')}</span> ${voir}</p>` : ''}${vois.length ? `<p class="gl-vois"><span>${tx('vois')}</span> ${vois.map(y => `<a href="#glossaire/gl-${y.id}">${esc(y.name)}</a>`).join('<span aria-hidden="true"> · </span>')}</p>` : ''}</dd></div>`; }).join('')}</dl></section>`).join('')}
   <p class="c-gl-note gl-note">${tx('note')}</p>
  </div></div>`;
}
let pending = '';
function init(){
  const main = document.querySelector('#main'), q = main.querySelector('#gl-q');
  const entries = [...main.querySelectorAll('.gl-e')], groups = [...main.querySelectorAll('.gl-g')];
  const idx = [...main.querySelectorAll('.gl-idx a')], count = main.querySelector('#gl-count'), none = main.querySelector('#gl-none');
  const chips = [...main.querySelectorAll('.c-gl-chip')];
  let th = 'all';
  chips.forEach(b => b.addEventListener('click', () => { th = b.dataset.th; chips.forEach(c => c.setAttribute('aria-pressed', String(c === b))); apply(); }));
  const apply = () => {
    const v = strip(q.value.trim());
    let n = 0;
    entries.forEach(e => { const ok = (!v || e.dataset.k.includes(v)) && (th === 'all' || e.dataset.th === th); e.hidden = !ok; if (ok) n++; });
    groups.forEach(g => { g.hidden = !g.querySelector('.gl-e:not([hidden])'); });
    idx.forEach(a => { const g = main.querySelector('#gl-l-' + a.dataset.glL); const off = !g || g.hidden; a.classList.toggle('off', off); off ? a.setAttribute('aria-disabled', 'true') : a.removeAttribute('aria-disabled'); });
    count.textContent = tx('count')(n);
    none.hidden = n > 0;
  };
  q.addEventListener('input', apply);
  /* le routeur utilise le # : les lettres de l’index font défiler la page sans changer d’adresse */
  idx.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const g = main.querySelector('#gl-l-' + a.dataset.glL); if (!g || g.hidden) return;
    const h = g.querySelector('h2'); h.tabIndex = -1;
    g.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    h.focus({preventScroll: true});
  }));
  if (pending){
    const id = pending; pending = '';
    setTimeout(() => {
      const e = main.querySelector('#gl-' + CSS.escape(id)); if (!e) return;
      e.classList.add('gl-hit'); e.tabIndex = -1;
      e.scrollIntoView({block: 'center'}); e.focus({preventScroll: true});
      setTimeout(() => e.classList.remove('gl-hit'), 2400);
    }, 60);
  }
}
CY.route('glossaire', view, init);

/* termes dans les articles (repérage, bulle, encadré « Définition ») : glossaire-art.js (lot F5), chargé avec les articles */

/* ---------- recherche du site ---------- */
CY.addPages(() => [['glossaire', tx('t'), tx('l'), items().map(x => x.name + ' ' + x.alias.join(' ') + ' ' + x.def).join(' ')]]);

/* lot F5 : glossaire-art.js s'en sert (termes de la langue affichée, textes, lien vers une définition) */
CY.GLOSSARY = {label: () => tx('navGl'), count: () => TERMS.length, items, byId, tx, go: id => { pending = id; }};
})();

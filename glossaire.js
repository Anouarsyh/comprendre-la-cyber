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
const {esc, head, ICONS, svgi} = CY;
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
  def: 'Définition', band: 'Un mot vous échappe pendant la lecture ? Les termes soulignés en pointillés s’expliquent d’un clic, et le glossaire les rassemble tous.',
  bandGo: 'Ouvrir le glossaire', navGl: 'Glossaire',
  note: 'Les définitions sont volontairement courtes. Elles donnent l’idée générale ; les articles et les sources citées précisent le détail.'
 },
 en: {
  k: 'Lexicon', t: 'Cyber glossary',
  l: 'Cybersecurity words explained simply, in one or two sentences, with a link to the article, tool or game that goes further.',
  filter: 'Find a term', filterPh: 'E.g. MFA, phishing, backup…', idx: 'Alphabetical index',
  count: n => n === 1 ? '1 term' : `${n} terms`, none: 'No term matches. Try another word, or an acronym such as MFA or CVE.',
  also: 'Also called:', more: 'Go further:', see: 'See in the glossary', close: 'Close the definition',
  def: 'Definition', band: 'Stuck on a word while reading? Terms with a dotted underline explain themselves in one click, and the glossary gathers them all.',
  bandGo: 'Open the glossary', navGl: 'Glossary',
  note: 'The definitions are short on purpose. They give the general idea; the articles and the sources they cite give the detail.'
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
 ['regle-321', [A('sauvegarde-rancongiciel')]],
 ['botnet', []],
 ['ddos', []],
 ['vuln', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['cve', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['cvss', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['epss', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['kev', [A('cycle-vulnerabilites'), 'outil-vulns']],
 ['correctif', [A('cycle-vulnerabilites'), 'outil-vulns', A('mettre-a-jour-ses-appareils')]],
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

/* ---------- page #glossaire ---------- */
function view(){
  const all = items(), groups = new Map();
  all.forEach(x => { const c = letter(x.name); if (!groups.has(c)) groups.set(c, []); groups.get(c).push(x); });
  const letters = [...groups.keys()];
  return head(tx('k'), tx('t'), tx('l'), 'glossaire') +
  `<div class="wrap gl-page">
   <div class="gl-tools">
    <label class="gl-search"><span>${tx('filter')}</span><input type="search" id="gl-q" placeholder="${esc(tx('filterPh'))}" autocomplete="off" spellcheck="false"></label>
    <p class="gl-count" id="gl-count" role="status" aria-live="polite">${tx('count')(all.length)}</p>
   </div>
   <nav class="gl-idx" aria-label="${tx('idx')}"><ul>${letters.map(c => `<li><a href="#gl-l-${key(c)}" data-gl-l="${key(c)}">${c}</a></li>`).join('')}</ul></nav>
   <p class="gl-none" id="gl-none" hidden>${tx('none')}</p>
   ${letters.map(c => `<section class="gl-g" id="gl-l-${key(c)}" aria-labelledby="gl-h-${key(c)}"><h2 id="gl-h-${key(c)}" class="gl-letter">${c}</h2><dl>${groups.get(c).map(x => {
      /* autres noms vraiment différents (pas un simple pluriel ni un nom déjà dans le titre) */
      const nm = norm(x.name), seen = new Set(), also = x.alias.filter(a => { const k = norm(a); if (!k || seen.has(k) || FORMS.has(strip(a)) || (' ' + nm + ' ').includes(' ' + k + ' ')) return false; seen.add(k); return true; });
      return `<div class="gl-e" id="gl-${x.id}" data-k="${esc(strip([x.name, ...x.alias].join(' ')))}"><dt>${esc(x.name)}</dt><dd><p>${esc(x.def)}</p>${also.length ? `<p class="gl-also"><span>${tx('also')}</span> ${also.map(esc).join(', ')}</p>` : ''}${linksHtml(x.links)}</dd></div>`; }).join('')}</dl></section>`).join('')}
   <p class="note gl-note">${tx('note')}</p>
  </div>`;
}
let pending = '';
function init(){
  const main = document.querySelector('#main'), q = main.querySelector('#gl-q');
  const entries = [...main.querySelectorAll('.gl-e')], groups = [...main.querySelectorAll('.gl-g')];
  const idx = [...main.querySelectorAll('.gl-idx a')], count = main.querySelector('#gl-count'), none = main.querySelector('#gl-none');
  const apply = () => {
    const v = strip(q.value.trim());
    let n = 0;
    entries.forEach(e => { const ok = !v || e.dataset.k.includes(v); e.hidden = !ok; if (ok) n++; });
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

/* ---------- définitions au clic dans les articles ---------- */
const SKIP = 'h1, h2, h3, h4, a, button, code, pre, kbd, figure, .meta, .crumbs, .sources, .kicker, .art-share, .gl-term, script, style';
const MAX = 12;
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, '[\'’]').replace(/\s+/g, '[\\s\\u00a0\\u202f]+').replace(/-/g, '[-\\u2011]');
function pattern(x){
  return x.alias.concat(x.name.replace(/\s*\(.*\)$/, '')).filter((v, i, a) => v && a.indexOf(v) === i)
    .sort((a, b) => b.length - a.length)
    .map(a => ({re: new RegExp('(?<![\\p{L}\\p{N}_-])' + rx(a) + '(?![\\p{L}\\p{N}_-])', /^[A-Z0-9/ -]+$/.test(a) && /[A-Z]{2}/.test(a) ? 'u' : 'iu')}));
}
function enhance(){
  const art = document.querySelector('#main article.art'); if (!art) return;
  const list = items().filter(x => x.auto).map(x => ({x, ps: pattern(x)}));
  const used = new Set(); let n = 0;
  const walker = document.createTreeWalker(art, NodeFilter.SHOW_TEXT, {acceptNode: t => t.nodeValue.trim().length > 2 && !t.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT});
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes){
    if (n >= MAX) break;
    let best = null;
    for (const {x, ps} of list){
      if (used.has(x.id)) continue;
      for (const {re} of ps){ const m = re.exec(node.nodeValue); if (m && (!best || m.index < best.i)) best = {i: m.index, len: m[0].length, x}; }
    }
    if (!best) continue;
    used.add(best.x.id); n++;
    const after = node.splitText(best.i); const rest = after.splitText(best.len);
    /* un <span role="button"> et non un <button> : un bouton reste un bloc insécable (inline-block) et
       repousse le terme à la ligne suivante, ce qui laissait des lignes très courtes sur mobile.
       Le span se coupe comme le texte ; clavier : Tab, Entrée et Espace (voir plus bas). */
    const b = document.createElement('span');
    b.className = 'gl-term'; b.dataset.gl = best.x.id;
    b.setAttribute('role', 'button'); b.tabIndex = 0;
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'dialog');
    b.textContent = after.nodeValue;
    after.replaceWith(b);
    nodes.splice(nodes.indexOf(node) + 1, 0, rest); /* le reste du texte peut contenir d’autres termes */
  }
}
let pop = null, opener = null;
function closePop(back){
  if (!pop) return;
  pop.remove(); pop = null;
  if (opener){ opener.setAttribute('aria-expanded', 'false'); if (back) opener.focus(); opener = null; }
}
function openPop(b){
  const x = byId(b.dataset.gl); if (!x) return;
  closePop(false);
  opener = b; b.setAttribute('aria-expanded', 'true');
  pop = document.createElement('div');
  pop.className = 'gl-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', tx('def') + ' : ' + x.name);
  pop.innerHTML = `<div class="gl-pop-h"><strong>${esc(x.name)}</strong><button type="button" class="gl-x" aria-label="${esc(tx('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><p>${esc(x.def)}</p><a class="link-arrow" href="#glossaire" data-gl-go="${x.id}">${tx('see')} <span class="arrow">→</span></a>`;
  document.body.appendChild(pop);
  const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 16;
  let left = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), innerWidth - w - m);
  let top = r.bottom + 8; if (top + h > innerHeight - m && r.top - h - 8 > m) top = r.top - h - 8;
  pop.style.left = (left + scrollX) + 'px'; pop.style.top = (top + scrollY) + 'px';
  pop.querySelector('.gl-x').addEventListener('click', () => closePop(true));
  pop.querySelector('[data-gl-go]').addEventListener('click', () => { pending = x.id; closePop(false); });
  pop.querySelector('.gl-x').focus();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.gl-term[data-gl]');
  if (b){ e.preventDefault(); b === opener ? closePop(true) : openPop(b); return; }
  if (pop && !pop.contains(e.target)) closePop(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && pop){ e.preventDefault(); closePop(true); return; }
  /* Entrée et Espace sur un terme : comme un clic (comportement d’un bouton) */
  const b = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.gl-term[data-gl]');
  if (b){ e.preventDefault(); b.click(); }
});
addEventListener('resize', () => closePop(false));

/* ---------- bandeau sous l’en-tête des articles ---------- */
function band(){
  const ph = document.querySelector('#main .page-h'); if (!ph || document.querySelector('#main .gl-band')) return;
  ph.insertAdjacentHTML('afterend', `<div class="wrap"><aside class="gl-band" aria-label="${esc(tx('navGl'))}"><span class="ico">${svgi('glossaire')}</span><p>${tx('band')}</p><a class="link-arrow" href="#glossaire">${tx('bandGo')} <span class="arrow">→</span></a></aside></div>`);
}

CY.hooks.push(h => {
  closePop(false);
  if (h.startsWith('article-')) enhance();
  else if (h === 'articles') band();
});

/* ---------- recherche du site ---------- */
CY.addPages(() => [['glossaire', tx('t'), tx('l'), items().map(x => x.name + ' ' + x.alias.join(' ') + ' ' + x.def).join(' ')]]);

CY.GLOSSARY = {label: () => tx('navGl'), count: () => TERMS.length};
})();

/* =========================================================
   Page Aide (#aide, lots F2, F4) : le point d'entrée « j'ai un problème ».
   Lot F4 : les cinq situations urgentes en tête, dans cet ordre (compte piraté, lien cliqué, code ou carte donnés, faux conseiller,
   rançon), chacune avec ses gestes dans l'ordre, puis la recherche, puis les fiches mémo.
   Aucun conseil nouveau ici : les gestes sont repris tels quels d'une section d'article du site (liste de la section, ou
   « question ? réponse. » d'un paragraphe), en français et en anglais (relecture CISO prévue avant la bascule).
   Repliables natifs (<details>) : les cinq titres tiennent dans le premier écran mobile, et la page marche sans JavaScript
   (page statique). Chargé à la demande (lazy.js) : sur #aide, et à l'ouverture de la recherche (situations indexées).
   Styles : v2/coque.css (section « Aide »).
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const TX = {
  fr: {k: 'Aide', t: 'Ça m’arrive : que faire maintenant ?', l: 'Choisissez votre situation : les gestes s’affichent dans l’ordre, repris des articles du site.',
       n: n => `${n} gestes`, fiche: 'Fiche mémo', art: 'Article', src: 'Pour la suite', sheets: 'Toutes les fiches mémo',
       qT: 'Autre chose ?', qL: 'Décrivez ce qui se passe', qH: 'La recherche comprend les mots courants : « piraté », « arnaque », « rançon »…', qB: 'Rechercher',
       msg: 'Un message vous semble suspect, sans avoir cliqué ?'},
  en: {k: 'Help', t: 'It’s happening to me: what do I do now?', l: 'Pick your situation: the steps appear in order, taken from the site’s articles.',
       n: n => `${n} steps`, fiche: 'Cheat sheet', art: 'Article', src: 'What next', sheets: 'All the cheat sheets',
       qT: 'Something else?', qL: 'Describe what is happening', qH: 'Search understands everyday words: “hacked”, “scam”, “ransom”…', qB: 'Search',
       msg: 'A message looks suspicious, and you have not clicked?'}
};
const tx = k => TX[L()][k];
/* [id, titre FR, titre EN, fiche mémo, article, rang de l'intertitre (2e niveau) dont les gestes sont repris,
    préalable facultatif : [rang de l'intertitre, rang de la phrase de son premier paragraphe]] — dans l'ordre d'urgence.
   Lot F5 (CISO, ciso-f5.md) : « Mon compte est piraté » reprend aussi le préalable de l'article (« Avant tout : un appareil
   sain »), que l'article et la fiche mémo placent avant les 8 gestes. */
const SIT = [
  ['aide-compte', 'Mon compte est piraté', 'My account has been hacked', 'fiche-compte-pirate', 'compte-pirate-premiere-heure', 1, [0, 1]],
  ['aide-lien', 'J’ai cliqué sur un lien', 'I clicked a link', 'fiche-faux-message', 'reperer-phishing', 2],
  ['aide-code', 'J’ai donné mon code ou ma carte', 'I gave away a code or my card details', 'fiche-faux-message', 'faux-conseiller-bancaire', 5],
  ['aide-appel', 'Un faux conseiller m’appelle', 'A fake adviser is calling me', 'fiche-faux-message', 'faux-conseiller-bancaire', 4],
  ['aide-rancon', 'Mes fichiers sont bloqués, on demande une rançon', 'My files are locked and someone wants a ransom', 'fiche-sauvegardes', 'sauvegarde-rancongiciel', 5]
];
const slugId = s => 's-' + (String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'section');
/* section k (2e niveau) d'un article : son intertitre et ce qui la suit jusqu'au prochain intertitre */
function section(a, k){
  if (!a) return null;
  const tp = document.createElement('template'); tp.innerHTML = a.corps;
  const H = [...tp.content.children].filter(x => x.tagName === 'H2'), h = H[k]; if (!h) return null;
  const body = []; for (let x = h.nextElementSibling; x && x.tagName !== 'H2'; x = x.nextElementSibling) body.push(x);
  return {h: h.textContent, body};
}
const clean = s => String(s).replace(/\s+/g, ' ').trim();
/* lot 5 de la V3 : en anglais, le corps français n'est plus chargé ; ancres des sections françaises (articles/en/<slug>.js) */
const ID = slug => ((globalThis.CORPS || {}).ids || {})[slug] || [];
/* gestes : [début en gras, suite] ; la suite garde son espace (ou sa ponctuation) de tête, comme dans l'article.
   Les éléments de la liste de la section (début en gras s'il l'est dans l'article),
   sinon les paires « question ? réponse. » du premier paragraphe (une phrase qui suit la dernière réponse compte aussi) */
function gestures(sec){
  if (!sec) return [];
  const list = sec.body.find(x => /^(OL|UL)$/.test(x.tagName));
  if (list) return [...list.children].filter(li => li.tagName === 'LI').map(li => { const b = li.querySelector('strong, b'), all = clean(li.textContent), lead = b ? clean(b.textContent) : ''; return lead && all.startsWith(lead) ? [lead, all.slice(lead.length).replace(/\s+$/, '')] : ['', all]; });
  const p = sec.body.find(x => x.tagName === 'P'); if (!p) return [];
  const S = sentences(p), out = [];
  for (let i = 0; i < S.length; i++){
    if (/\?$/.test(S[i]) && S[i + 1]) { out.push([S[i], ' ' + S[i + 1]]); i++; }
    else if (out.length) out.push(['', S[i]]);
  }
  return out;
}
const sentences = p => clean(p.textContent).split(/(?<=[.?!])\s+(?=[A-ZÀ-ÖØ-Þ])/);
/* préalable : intertitre de la section et une phrase de son premier paragraphe, mot pour mot */
function pre(a, P){
  if (!P) return null;
  const sec = section(a, P[0]), p = sec && sec.body.find(x => x.tagName === 'P'), S = p ? sentences(p) : [];
  return S[P[1]] ? [clean(sec.h), S[P[1]]] : null;
}
function sit(S){
  const [id, fr, en, fid, slug, k, P] = S, a = CY.D().ARTICLES.find(x => x.slug === slug);
  const afr = typeof ARTICLES !== 'undefined' ? ARTICLES.find(x => x.slug === slug) : a;
  const sec = section(a, k), sfr = section(afr, k), f = CY.FICHE ? CY.FICHE(fid) : null;
  return {id, t: L() === 'en' ? en : fr, g: gestures(sec), pre: pre(a, P), f: f && f.t ? {href: '#' + fid, t: f.t} : null,
    a: a && {href: '#article-' + slug + (sec && sfr ? '/' + slugId(sfr.h) : sec && ID(slug)[k] ? '/' + ID(slug)[k] : ''), t: a.titre + (sec ? ' › ' + sec.h : '')}};
}
const link = (k, x) => x ? `<li><a href="${x.href}"><small>${tx(k)}</small> ${esc(x.t)} <span aria-hidden="true">→</span></a></li>` : '';
const FICHES = () => (CY.FICHES || []).filter(id => id.startsWith('fiche-')).map(id => [id, (CY.FICHE(id) || {}).t]).filter(x => x[1]);
function view(){
  const S = SIT.map(sit), F = FICHES(), fm = CY.FICHE ? (CY.FICHE('fiche-faux-message') || {}).t : '';
  return `<div class="v2 c-ai" data-univers="comprendre"><header class="c-ai-hd">${CY.crumbs(tx('t'))}<p class="c-ai-k">${esc(tx('k'))}</p><h1 class="c-ai-h1">${esc(tx('t'))}</h1><p class="c-ai-l">${esc(tx('l'))}</p></header>
   <ol class="c-ai-list">${S.map(x => `<li><details class="c-ai-s" id="${x.id}"><summary><h2 class="c-ai-t">${esc(x.t)}</h2><span class="c-ai-n">${esc(tx('n')(x.g.length))}</span></summary>
    <div class="c-ai-b">${x.pre ? `<p class="c-ai-pre"><b>${esc(x.pre[0])}</b> ${esc(x.pre[1])}</p>` : ''}<ol class="c-ai-g">${x.g.map(([b, r]) => `<li>${b ? `<b>${esc(b)}</b>` : ''}${esc(r)}</li>`).join('')}</ol>
    <p class="c-ai-src">${esc(tx('src'))}</p><ul class="c-ai-go">${link('fiche', x.f)}${link('art', x.a)}</ul></div></details></li>`).join('')}</ol>
   <section class="c-ai-q" aria-labelledby="ai-qh"><h2 class="c-ai-h2" id="ai-qh">${esc(tx('qT'))}</h2><form class="c-ai-f" role="search"><label for="ai-q">${esc(tx('qL'))}</label><span class="c-ai-in"><input type="search" id="ai-q" autocomplete="off" aria-describedby="ai-qd"><button type="submit" class="c-cta2">${esc(tx('qB'))}</button></span><small id="ai-qd">${esc(tx('qH'))}</small></form>
    ${fm ? `<p class="c-ai-msg">${esc(tx('msg'))} <a href="#fiche-faux-message">${esc(fm)}</a></p>` : ''}</section>
   ${F.length ? `<section class="c-ai-fs" aria-labelledby="ai-fh"><h2 class="c-ai-h2" id="ai-fh">${esc(tx('sheets'))}</h2><ul class="c-ai-go">${F.map(([id, t]) => `<li><a href="#${id}">${esc(t)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul></section>` : ''}
  </div>`;
}
/* lien direct vers une situation (#aide/aide-compte, recherche) : elle s'ouvre */
const openSit = () => { const d = document.getElementById(CY.anchor()); if (d && d.matches('details.c-ai-s')) d.open = true; };
function init(){
  openSit();
  const f = document.querySelector('#main .c-ai-f'); if (!f) return;
  /* la recherche du site (palette), ouverte avec les mots tapés ; rien n'est envoyé */
  f.addEventListener('submit', e => {
    e.preventDefault();
    const q = f.querySelector('input').value.trim(), need = window.CYLazy && CYLazy.need ? CYLazy.need('palette').catch(() => 0) : Promise.resolve();
    need.then(() => { if (CY.PAL) CY.PAL.open(q); });
  });
}
addEventListener('hashchange', () => { if (CY.here() === 'aide') openSit(); });
CY.route('aide', view, init);
CY.addPages(() => { const S = SIT.map(sit); return [['aide', tx('t'), tx('l'), S.map(x => x.t).join(' ')], ...S.map(x => ['aide/' + x.id, x.t, x.g.length ? x.g[0].join('').trim() : '', [x.f && x.f.t, x.a && x.a.t].filter(Boolean).join(' ')])]; });
CY.AIDE = {list: () => SIT.map(s => [s[0], L() === 'en' ? s[2] : s[1]])};
})();

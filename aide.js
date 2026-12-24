/* =========================================================
   Page Aide (#aide, lot F2) : « J'ai un problème », six situations qui mènent aux fiches mémo et aux articles EXISTANTS.
   Aucun conseil nouveau ici : la phrase de chaque situation est reprise mot pour mot d'une fiche mémo (memo.js),
   et les liens mènent à la fiche et à la section d'article qui traitent le cas (relecture CISO prévue au lot F4).
   Chargé à la demande (lazy.js) : sur #aide, et à l'ouverture de la recherche (ses situations y sont indexées).
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, phead} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const TX = {
  fr: {k: 'Aide', t: 'J’ai un problème', l: 'Choisissez ce qui vous arrive : chaque situation mène à la fiche mémo et à l’article du site qui en parlent.',
       fiche: 'Fiche mémo', art: 'Article', sheets: 'Toutes les fiches mémo', sit: 'Situations'},
  en: {k: 'Help', t: 'Something has happened', l: 'Pick what is happening to you: each situation leads to the site’s cheat sheet and article about it.',
       fiche: 'Cheat sheet', art: 'Article', sheets: 'All the cheat sheets', sit: 'Situations'}
};
const tx = k => TX[L()][k];
/* [id, libellé FR, libellé EN, fiche, [article, rang de l'intertitre visé ou -1 pour tout l'article], phrase reprise de la fiche : [bloc, réflexe] ou null (chapô de la fiche)] */
const SIT = [
  ['aide-message', 'SMS ou e-mail suspect', 'Suspicious text or email', 'fiche-faux-message', ['reperer-phishing', -1], [0, 0]],
  ['aide-appel', 'Appel d’un faux conseiller', 'A call from a fake adviser', 'fiche-faux-message', ['faux-conseiller-bancaire', 4], [1, 2]],
  ['aide-compte', 'Compte piraté (Instagram, WhatsApp, e-mail…)', 'Hacked account (Instagram, WhatsApp, email…)', 'fiche-compte-pirate', ['compte-pirate-premiere-heure', 1], null],
  ['aide-code', 'J’ai donné mon code ou ma carte', 'I gave away a code or my card details', 'fiche-faux-message', ['faux-conseiller-bancaire', 5], [2, 1]],
  ['aide-rancon', 'Fichiers bloqués, rançon', 'Locked files, ransom demand', 'fiche-sauvegardes', ['sauvegarde-rancongiciel', 5], null],
  ['aide-lien', 'J’ai cliqué sur un lien', 'I clicked a link', 'fiche-faux-message', ['reperer-phishing', 2], [2, 0]]
];
/* intertitres d'un article (2e niveau) ; l'id de section est celui que pose article.js, tiré de l'intertitre français */
const heads = a => { if (!a) return []; const tp = document.createElement('template'); tp.innerHTML = a.corps; return [...tp.content.children].filter(x => x.tagName === 'H2').map(x => x.textContent); };
const slugId = s => 's-' + (String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'section');
function sit(S){
  const [id, fr, en, fid, [slug, h], q] = S, f = CY.MEMO && CY.MEMO.sheet ? CY.MEMO.sheet(fid) : null;
  const a = CY.D().ARTICLES.find(x => x.slug === slug), afr = typeof ARTICLES !== 'undefined' ? ARTICLES.find(x => x.slug === slug) : a;
  const hs = heads(a), hf = heads(afr), sec = h >= 0 && hs[h] && hf[h] ? {t: hs[h], id: slugId(hf[h])} : null;
  const lead = f ? (q && f.blocks[q[0]] && f.blocks[q[0]][1][q[1]]) || f.intro : '';
  return {id, t: L() === 'en' ? en : fr, lead: CY.MEMO && CY.MEMO.typo ? CY.MEMO.typo(lead) : lead, f: f && {href: '#' + fid, t: CY.MEMO.typo ? CY.MEMO.typo(f.t) : f.t},
    a: a && {href: '#article-' + slug + (sec ? '/' + sec.id : ''), t: a.titre + (sec ? ' › ' + sec.t : '')}};
}
const link = (k, x) => x ? `<li><a class="link-arrow" href="${x.href}"><small>${tx(k)}</small> ${esc(x.t)} <span class="arrow" aria-hidden="true">→</span></a></li>` : '';
function view(){
  const S = SIT.map(sit), F = CY.MEMO && CY.MEMO.list ? CY.MEMO.list() : [];
  return phead(0, tx('k'), tx('t'), tx('l')) +
  `<div class="wrap pg-b aide">
   <h2 class="sr">${tx('sit')}</h2>
   <ol class="cards aide-l">${S.map(x => `<li class="card hc o" data-o="decouvrir" id="${x.id}" tabindex="-1"><h3>${esc(x.t)}</h3>${x.lead ? `<p>${esc(x.lead)}</p>` : ''}<ul class="v2 c-aide-go">${link('fiche', x.f)}${link('art', x.a)}</ul></li>`).join('')}</ol>
   ${F.length ? `<section class="aide-f" aria-labelledby="aide-fh"><h2 id="aide-fh">${tx('sheets')}</h2><ul class="nf-links">${F.map(([id, t]) => `<li><a href="#${id}"><b>${esc(t)}</b></a></li>`).join('')}</ul></section>` : ''}
  </div>`;
}
CY.route('aide', view);
CY.addPages(() => { const S = SIT.map(sit); return [['aide', tx('t'), tx('l'), S.map(x => x.t).join(' ')], ...S.map(x => ['aide/' + x.id, x.t, x.lead, [x.f && x.f.t, x.a && x.a.t].filter(Boolean).join(' ')])]; });
CY.AIDE = {list: () => SIT.map(s => [s[0], L() === 'en' ? s[2] : s[1]])};
})();

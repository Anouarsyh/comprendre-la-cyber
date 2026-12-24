/* v2/outil.js · lot F6 : gabarit unique des pages d'outil. Règles et ordre des blocs : ARCHITECTURE.md, « Page d'outil (lot F6) ». */
(() => {
if (!window.CY) return;
const {$, esc, t} = CY;
Object.assign(CY.UI.fr, {t6S:{in:'Essayer', res:'Résultat', int:'Interprétation', do:'Que faire maintenant', rel:'Contenus liés', aide:'Mode d’emploi et explications'}, t6Meta:'Description de l’outil', t6Lvl:'Niveau', t6All:'Tous les outils', t6Loc:'Tout se passe dans votre navigateur : rien n’est envoyé.', t6Wait:['En attente', 'Le verdict apparaîtra ici dès que la saisie sera complète.'], t6Fix:'Saisie à corriger', tpE:['Le résultat apparaîtra ici.', 'Remplissez la saisie, puis lancez l’analyse.'], tpErr:'Erreur', tpMiss:'Donnée manquante'});
const svg = (p, c) => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;
const VI = {ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>', warn:'<path d="M12 3.5 2.5 20.5h19z"/><path d="M12 10v4.5m0 3v.01"/>', bad:'<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2z"/><path d="m9.5 9.5 5 5m0-5-5 5"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5m0-9v.01"/>', vide:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'};
const vh = (k, w, s) => `<span class="c-t6-vi">${svg(VI[k], 'c-t6-vsvg')}</span><div class="c-t6-vt"><p class="c-t6-vw">${w}</p>${s ? `<p class="c-t6-vs">${s}</p>` : ''}</div>`;
function card(id){
  const x = CY.item(id), f = CY.FICHE && CY.FICHE(id); if (!x || !f) return '';
  const d = CY.durTxt(id);
  return `<li class="c-t6-card"><p><span class="c-t6-fmt">${esc(CY.FMT(id))}</span></p><h3 class="c-t6-ct"><a href="${x.href}">${esc(x.t)}</a></h3><p class="c-t6-cd">${esc(x.d || '')}</p><p class="c-t6-cm"><span>${esc(t('TH')[f.th])}</span><span>${esc(CY.LV(f.lv))}</span>${d ? `<span>${esc(d)}</span>` : ''}</p></li>`;
}
const li = a => `<li>${a[0]}${a[1] && /^#[a-z0-9-]+$/.test(a[1]) ? ` <a class="c-t6-lnk" href="${a[1]}">${a[2]} <span aria-hidden="true">→</span></a>` : ''}</li>`;
function tpage(id, tt, lead, b, o = {}){
  const f = CY.FICHE && CY.FICHE(id), S = t('t6S'), d = CY.durTxt ? CY.durTxt(id) : '', rel = (CY.REL ? CY.REL(id) : []).map(card).filter(Boolean), pg = CY.pager ? CY.pager(id) : '';
  const sec = (k, body, c = '') => `<section class="c-t6-s c-t6-${k}${c}" id="t6-${k}" aria-labelledby="t6-h-${k}"><h2 class="c-t6-h2" id="t6-h-${k}" tabindex="-1">${S[k]}</h2>${body}</section>`;
  return `<div class="v2 c-t6" data-univers="pratiquer" data-tool="${id}" id="tp" data-st="vide">
  <header class="c-t6-hd page-h">${CY.crumbs(tt)}<ul class="c-t6-meta" aria-label="${t('t6Meta')}"><li class="c-t6-fmt">${esc(CY.FMT ? CY.FMT(id) : t('typ').tool)}</li>${f ? `<li>${esc(t('TH')[f.th])}</li><li><span class="sr">${t('t6Lvl')}${t('sep')}</span>${esc(CY.LV(f.lv))}</li>` : ''}${d ? `<li>${esc(d)}</li>` : ''}</ul><h1 class="c-t6-h1">${tt}</h1><p class="c-t6-ctx lead" id="t6-ctx">${lead}</p></header>
  ${sec('in', (b[1] || '') + (b[0] ? `<details class="c-t6-aide" id="t6-aide"><summary>${S.aide}</summary><div class="c-t6-aide-b">${b[0]}</div></details>` : ''))}
  ${sec('res', `<div class="c-t6-v c-t6-v-vide" id="t6-v" data-v="vide" role="status" aria-live="polite" aria-atomic="true">${vh('vide', ...t('t6Wait'))}</div>${b[3] || ''}${b[2] || ''}`)}
  ${sec('int', (b[4] || '') + (b[5] || ''))}
  ${sec('do', `<ol class="c-t6-todo" id="t6-todo"${o.dyn ? ' data-dyn' : ''}>${(o.todo || []).slice(0, 3).map(li).join('')}</ol>`)}
  ${rel.length || pg ? sec('rel', (rel.length ? `<ul class="c-t6-cards">${rel.join('')}</ul><p><a class="c-t6-lnk" href="#outils">${t('t6All')} <span aria-hidden="true">→</span></a></p>` : '') + pg, ' related') : ''}
  <p class="c-t6-loc" id="t6-loc">${svg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>', 'c-t6-i')}<span>${t('t6Loc')}</span></p></div>`;
}
/* verdict (k : ok, warn, bad, info, vide), action [texte, #lien, libellé] : textes du site ou échappés */
function tverdict(k, w, s){
  const el = $('#t6-v'); if (!el) return;
  if (!VI[k]) k = 'info';
  if (k === 'vide' && !w) [w, s] = t('t6Wait');
  el.className = 'c-t6-v c-t6-v-' + k; el.dataset.v = k; el.innerHTML = vh(k, w, s || '');
}
function ttodo(L){ const el = $('#t6-todo'); if (el && L && L.length) el.innerHTML = L.slice(0, 3).map(li).join(''); }
const tpEmpty = () => `<div class="empty"><b>${t('tpE')[0]}</b><span>${t('tpE')[1]}</span></div>`;
const tpAlert = (k, id, x, ti) => `<div class="alert ${k}" id="${id}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${VI[k === 'err' ? 'bad' : 'warn']}</svg><span class="t">${ti || t(k === 'err' ? 'tpErr' : 'tpMiss')}</span><p>${x}</p></div>`;
function tstate(st){
  const tp = $('#tp'); if (!tp) return;
  tp.dataset.st = st;
  if (st === 'vide') tverdict('vide'); else if (st === 'erreur') tverdict('warn', t('t6Fix'));
}
function tpField(el, id, on){
  if (!el) return;
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== id);
  if (on){ el.setAttribute('aria-invalid', 'true'); ids.push(id); } else el.removeAttribute('aria-invalid');
  ids.length ? el.setAttribute('aria-describedby', ids.join(' ')) : el.removeAttribute('aria-describedby');
}
Object.assign(CY, {tpage, tverdict, ttodo, tpEmpty, tpAlert, tstate, tpField});
/* animations d'agrément (data-need) : chargées après l'affichage, quand leur repère est visible ou 1,5 s plus tard */
const AG = {'outil-email': ['anim-outils', '#ao-slot'], 'outil-labo': ['anim-outils', '#lb-slow-out'], 'outil-risques': ['anim-outils', '#heat'], 'outil-radiographie': ['anim-pros', '#rx-out'], 'outil-entetes': ['anim-pros', '#se-an']};
CY.hooks.push(h => {
  const a = AG[h], el = a && $(a[1]); if (!el || !window.CYLazy) return;
  let io = null, tm = 0;
  const go = () => { clearTimeout(tm); if (io) io.disconnect(); if (CY.here() === h) CYLazy.need(a[0]); };
  if ('IntersectionObserver' in window){ io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) go(); }, {rootMargin: '200px'}); io.observe(el); }
  tm = setTimeout(go, 1500);
});
})();

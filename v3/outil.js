/* v3/outil.js · lot 6 de la V3 : gabarit commun des outils (remplace v2/outil.js, même interface ; en plus CY.tvue, CY.tavance).
   Calculs dans le fichier de chaque outil (V3-07) ; textes : v3/outil-fr.js, v3/outil-en.js ; styles : v3/outil.css ; visualisation,
   copie et animations d'agrément : v3/outil-plus.js (à la demande) ; décision V3-28. */
(() => {
if (!window.CY) return;
const {$, esc, t} = CY;
const VUE = {'outil-risques':'matrice', 'outil-vulns':'echelle', 'outil-mdp':'jauge', 'outil-labo':'chronologie', 'outil-entetes':'echelle', 'outil-diagnostic':'radar', 'outil-email':'echelle', 'outil-radiographie':'chronologie', 'outil-plan':'document', 'outil-3d':'maquette', 'outil-hygiene':'radar', 'outil-recuperation':'liste'};
const svg = (p, c) => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const VI = {ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>', warn:'<path d="M12 3.5 2.5 20.5h19z"/><path d="M12 10v4.5m0 3v.01"/>', bad:'<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2z"/><path d="m9.5 9.5 5 5m0-5-5 5"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5m0-9v.01"/>', vide:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'};
const vh = (k, w, s) => `<span class="c-t6-vi">${svg(VI[k], 'c-t6-vsvg')}</span><div class="c-t6-vt"><p class="c-t6-vw">${w}</p>${s ? `<p class="c-t6-vs">${s}</p>` : ''}</div>`;
const ARR = '<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
function card(id){
  const x = CY.item(id), f = CY.FICHE && CY.FICHE(id); if (!x || !f) return '';
  const d = CY.durTxt(id);
  return `<li class="c-t6-card"><p class="cc-label cc-label--univers c-t6-fmt">${esc(CY.FMT(id))}</p><h3 class="c-t6-ct"><a href="${x.href}">${esc(x.t)}</a></h3><p class="c-t6-cd">${esc(x.d || '')}</p><p class="cc-meta c-t6-cm"><span>${esc(t('TH')[f.th])}</span>${CY.lvl ? CY.lvl(f.lv) : `<span>${esc(CY.LV(f.lv))}</span>`}${d ? `<span>${esc(d)}</span>` : ''}</p></li>`;
}
const li = a => `<li>${a[0]}${a[1] && /^#[a-z0-9-]+$/.test(a[1]) ? ` <a class="c-t6-lnk" href="${a[1]}">${a[2]} ${ARR}</a>` : ''}</li>`;
const tavance = (html, sub) => `<details class="cc-outil__avance"><summary>${t('t6Adv')}${sub ? t('sep') + sub : ''}</summary><div class="cc-outil__avance-b">${html}</div></details>`;
function avance(){
  document.querySelectorAll('#tp details.cc-outil__avance:not([open]):not([data-vu])').forEach(d => {
    if (d.querySelector('[aria-invalid="true"], [role="alert"]') || [...d.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]), textarea')].some(i => i.value.trim())){ d.open = true; d.dataset.vu = ''; }
  });
}
function tpage(id, tt, lead, b, o = {}){
  const f = CY.FICHE && CY.FICHE(id), S = t('t6S'), d = CY.durTxt ? CY.durTxt(id) : '', rel = (CY.REL ? CY.REL(id) : []).map(card).filter(Boolean), pg = CY.pager ? CY.pager(id) : '';
  const I = o.intro || [], IT = t('t6I'), adv = /cc-outil__avance/.test(b[1] || '');
  const sec = (k, body, c = '') => `<section class="${k === 'do' || k === 'rel' ? 'v3 ' : ''}c-t6-s c-t6-${k}${c}" id="t6-${k}" aria-labelledby="t6-h-${k}"><h2 class="c-t6-h2" id="t6-h-${k}" tabindex="-1">${S[k]}</h2>${body}</section>`;
  const intro = [I[0], I[1], I[2] || t('t6Data')].map((x, i) => x ? `<div><dt>${IT[i]}</dt><dd>${x}</dd></div>` : '').join('');
  return `<div class="v2 cc-outil c-t6" data-univers="pratiquer" data-tool="${id}" data-vue="${VUE[id] || 'liste'}" id="tp" data-st="vide">
  <header class="v3 cc-outil__tete c-t6-hd page-h">${CY.crumbs(tt)}<ul class="cc-meta c-t6-meta" aria-label="${t('t6Meta')}"><li class="c-t6-fmt">${esc(CY.FMT ? CY.FMT(id) : t('typ').tool)}</li>${f ? `<li>${esc(t('TH')[f.th])}</li><li><span class="sr">${t('t6Lvl')}${t('sep')}</span>${CY.lvl ? CY.lvl(f.lv) : esc(CY.LV(f.lv))}</li>` : ''}${d ? `<li>${esc(d)}</li>` : ''}</ul><h1 class="c-t6-h1">${tt}</h1><p class="cc-chapo c-t6-ctx lead" id="t6-ctx">${lead}</p>${intro ? `<details class="cc-outil__intro-d"${matchMedia('(min-width: 768px)').matches ? ' open' : ''}><summary data-cc>${t('t6IS')}</summary><dl class="cc-outil__intro" id="t6-intro">${intro}</dl></details>` : ''}</header>
  ${sec('in', `<div class="v3 cc-outil__mode" data-cc><p><b class="cc-label cc-label--univers">${t('t6Simple')}</b> ${adv ? t('t6SimpleL') : ''}</p><button type="button" class="cc-btn cc-btn--secondaire" id="t6-ex" hidden>${t('t6Ex')}</button></div>` + (b[1] || '') + `<p class="v3 cc-outil__aller" data-cc><a class="c-t6-lnk" href="#${id}/t6-res">${t('t6Go')} ${ARR}</a></p>` + (b[0] ? `<details class="c-t6-aide" id="t6-aide"><summary>${S.aide}</summary><div class="c-t6-aide-b">${b[0]}</div></details>` : ''))}
  ${sec('res', `<div class="c-t6-v c-t6-v-vide" id="t6-v" data-v="vide" role="status" aria-live="polite" aria-atomic="true">${vh('vide', ...t('t6Wait'))}</div><div class="cc-outil__vis" id="t6-vis" data-cc hidden></div><div class="v3 cc-outil__copie" data-cc><button type="button" class="cc-btn cc-btn--secondaire" id="t6-copy" disabled>${svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>', 'cc-i')}<span>${t('t6Copy')}</span></button><p class="cc-outil__copie-st" id="t6-copy-st" role="status"></p><textarea id="t6-copy-ta" rows="4" readonly hidden aria-label="${t('t6CopyA')}"></textarea></div>${b[3] || ''}${b[2] ? `<details class="cc-outil__details" id="t6-det"${o.det ? ' open' : ''}><summary data-cc>${t('t6Det')}</summary><div class="cc-outil__details-b">${b[2]}</div></details>` : ''}`)}
  ${sec('int', (b[4] || '') + (b[5] || ''))}
  ${sec('do', `<ol class="c-t6-todo" id="t6-todo"${o.dyn ? ' data-dyn' : ''}>${(o.todo || []).slice(0, 3).map(li).join('')}</ol>`)}
  ${rel.length || pg ? sec('rel', (rel.length ? `<ul class="c-t6-cards">${rel.join('')}</ul><p><a class="c-t6-lnk" href="#outils">${t('t6All')} ${ARR}</a></p>` : '') + pg, ' related') : ''}
  <p class="c-t6-loc" id="t6-loc">${svg('<path d="M12 3.5 5 6.5v5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9v-5z"/><path d="m9 12 2 2 4-4.5"/>', 'c-t6-i')}<span>${t('t6Loc')}</span></p></div>`;
}
function tverdict(k, w, s){
  const el = $('#t6-v'); if (!el) return;
  if (!VI[k]) k = 'info';
  if (k === 'vide' && !w) [w, s] = t('t6Wait');
  const html = vh(k, w, s || ''), neuf = el.dataset.v !== k || el.querySelector('.c-t6-vw').innerHTML !== w;
  el.className = 'c-t6-v c-t6-v-' + k; el.dataset.v = k; el.innerHTML = html;
  if (neuf && k !== 'vide'){ el.removeAttribute('data-neuf'); void el.offsetWidth; el.setAttribute('data-neuf', ''); }
  if (k === 'vide') tvue(null);
  const c = $('#t6-copy'); if (c) c.disabled = k === 'vide';
  avance();
  const st = $('#t6-copy-st'); if (st) st.textContent = '';
}
function ttodo(L){ const el = $('#t6-todo'); if (el && L && L.length) el.innerHTML = L.slice(0, 3).map(li).join(''); }
const tpEmpty = () => `<div class="empty cc-outil__vide"><b>${t('tpE')[0]}</b><span>${t('tpE')[1]}</span></div>`;
const tpAlert = (k, id, x, ti) => `<div class="alert ${k}" id="${id}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${VI[k === 'err' ? 'bad' : 'warn']}</svg><span class="t">${ti || t(k === 'err' ? 'tpErr' : 'tpMiss')}</span><p>${x}</p></div>`;
function tstate(st){
  const tp = $('#tp'); if (!tp) return;
  tp.dataset.st = st;
  const r = $('#t6-res'); if (r) st === 'calcul' ? r.setAttribute('aria-busy', 'true') : r.removeAttribute('aria-busy');
  if (st === 'vide') tverdict('vide'); else if (st === 'erreur') tverdict('warn', t('t6Fix')); else if (st === 'calcul') tverdict('vide', ...t('t6Calc'));
}
function tpField(el, id, on){
  if (!el) return;
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== id);
  if (on){ el.setAttribute('aria-invalid', 'true'); ids.push(id); } else el.removeAttribute('aria-invalid');
  ids.length ? el.setAttribute('aria-describedby', ids.join(' ')) : el.removeAttribute('aria-describedby');
}
function tvue(V){
  const el = $('#t6-vis'); if (!el) return;
  CY.tvueV = V;
  if (!V){ el.hidden = true; el.innerHTML = ''; return; }
  if (CY.tvueDraw) CY.tvueDraw(V); else plus().then(() => { if (CY.tvueDraw && CY.tvueV) CY.tvueDraw(CY.tvueV); });
}
const plus = () => window.CYLazy ? CYLazy.need('outil-plus') : Promise.resolve();
Object.assign(CY, {tpage, tverdict, ttodo, tpEmpty, tpAlert, tstate, tpField, tvue, tavance});
CY.hooks.push(h => {
  const tp = $('#tp'); if (!tp || !/^outil-/.test(h)) return;
  const ex = tp.querySelector('#t6-in [data-ex], #t6-in [data-demo]'), b = $('#t6-ex');
  if (ex && b){ b.hidden = false; b.addEventListener('click', () => { ex.click(); const m = tp.querySelector('#t6-in button[data-t6-main]'); if (ex.hasAttribute('data-ex') && m) m.click(); const r = $('#t6-res'); if (r && matchMedia('(max-width: 1023px)').matches) r.scrollIntoView({block: 'start'}); }); }
  const c = $('#t6-copy'); if (c) c.addEventListener('click', () => plus().then(() => CY.tcopier && CY.tcopier()));
  /* module d'agrément (visualisation, copie, animations) : à la première interaction ou 1,5 s après l'affichage */
  const go = () => { tp.removeEventListener('pointerdown', go); tp.removeEventListener('focusin', go); plus(); };
  tp.addEventListener('pointerdown', go); tp.addEventListener('focusin', go); setTimeout(() => { if (CY.here() === h) go(); }, 1500);
  avance(); tp.addEventListener('click', () => setTimeout(avance, 0));
});
})();

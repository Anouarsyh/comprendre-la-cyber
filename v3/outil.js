/* v3/outil.js · lot 6 de la V3 : gabarit commun des outils (remplace v2/outil.js, même interface ; en plus CY.tvue, CY.tavance).
   Calculs dans le fichier de chaque outil (V3-07) ; textes : v3/outil-fr.js, v3/outil-en.js ; styles : v3/outil.css ; visualisation,
   copie et animations d'agrément : v3/outil-plus.js (à la demande) ; décision V3-28 ; phase 3 : bloc « À quoi ça sert », exemple, résultat expliqué (P3-11). */
(() => {
if (!window.CY) return;
const {$, esc, t} = CY;
const VUE = {'outil-risques':'matrice', 'outil-vulns':'echelle', 'outil-mdp':'jauge', 'outil-labo':'chronologie', 'outil-entetes':'echelle', 'outil-diagnostic':'radar', 'outil-email':'echelle', 'outil-radiographie':'chronologie', 'outil-plan':'document', 'outil-3d':'maquette', 'outil-hygiene':'radar', 'outil-recuperation':'liste'};

const TOOL_ICON = {'outil-risques':'risques','outil-vulns':'failles','outil-mdp':'outil-mdp','outil-labo':'outil-labo','outil-entetes':'bouclier','outil-diagnostic':'verification','outil-email':'email','outil-radiographie':'reperer-phishing','outil-plan':'atlas-resilience','outil-3d':'reseaux','outil-hygiene':'priorite','outil-recuperation':'recuperation'};
const TOOL_ART = {
 'outil-vulns':'<rect class="il-s il-t" x="28" y="34" width="268" height="152" rx="10"/><path class="il-t il-d" d="M52 70h214M52 94h170M52 118h190"/><rect class="il-f" x="52" y="142" width="42" height="24" rx="5"/><rect class="il-a" x="104" y="142" width="42" height="24" rx="5"/><rect class="il-s il-t" x="156" y="142" width="42" height="24" rx="5"/><path class="il-a" stroke-width="3" d="M310 154h46l20-24 24 12 32-66"/><circle class="il-p" cx="310" cy="154" r="6"/><circle class="il-p" cx="376" cy="130" r="6"/><circle class="il-p" cx="432" cy="76" r="7"/><path class="il-t il-d" d="M310 184h120"/>',
 'outil-hygiene':'<path class="il-t il-d" d="M132 28 224 62v96l-92 34-92-34V62zM132 60l60 22v62l-60 22-60-22V82zM132 92l29 11v30l-29 11-29-11v-30z"/><path class="il-a" stroke-width="3" d="m132 44 68 42-18 72-86 10-40-68z"/><circle class="il-p" cx="132" cy="44" r="6"/><circle class="il-p" cx="200" cy="86" r="6"/><circle class="il-p" cx="182" cy="158" r="6"/><circle class="il-p" cx="96" cy="168" r="6"/><circle class="il-p" cx="56" cy="100" r="6"/><path class="il-t" d="M276 54h154M276 88h126M276 122h142M276 156h110"/><circle class="il-p" cx="276" cy="54" r="5"/><circle class="il-p" cx="276" cy="88" r="5"/><circle class="il-p" cx="276" cy="122" r="5"/>',
 'outil-recuperation':'<rect class="il-s il-t" x="36" y="34" width="264" height="168" rx="10"/><path class="il-t il-d" d="M60 66h210M60 92h176M60 118h190M60 144h160M60 170h130"/><g class="il-a" stroke-width="3"><path d="m70 92 7 7 13-15M70 144l7 7 13-15"/></g><rect class="il-f" x="60" y="168" width="14" height="14" rx="3"/><circle class="il-s il-a" cx="378" cy="118" r="62"/><path class="il-a" stroke-width="4" d="M378 72v48l28 18"/><path class="il-t" d="M378 26v-12m-54 104h-12m120 0h12"/>'
};
const toolArt = id => TOOL_ART[id] ? `<svg class="cc-ill c-t6-art" viewBox="0 0 480 220" aria-hidden="true" focusable="false">${TOOL_ART[id]}</svg>` : '';

const svg = (p, c) => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const VI = {ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>', warn:'<path d="M12 3.5 2.5 20.5h19z"/><path d="M12 10v4.5m0 3v.01"/>', bad:'<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2z"/><path d="m9.5 9.5 5 5m0-5-5 5"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5m0-9v.01"/>', vide:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'};
const vh = (k, w, s) => `<span class="c-t6-vi">${svg(VI[k], 'c-t6-vsvg')}</span><div class="c-t6-vt"><p class="c-t6-vw">${w}</p>${s ? `<p class="c-t6-vs">${s}</p>` : ''}</div>`;
const ARR = '<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
/* phase 3 (outils, usages, P3-11) : scène (SVG 200 × 120 au trait, jetons du site), repères, cas fictif et résultat expliqué de chaque outil dans
   v3/usages/<outil>-<langue>.js (CY.T6U), chargé sur sa seule route ; ici : lecture conseillée et exemple prérempli. Les exemples remplissent l'outil par ses propres contrôles (clic, saisie) : aucun calcul ni aucune donnée d'outil n'est touché. */
const LIRE = {'outil-vulns':'article-cycle-vulnerabilites', 'outil-mdp':'fiche-mots-de-passe', 'outil-risques':'article-grc-en-5-minutes', 'outil-labo':'article-mots-de-passe-longs', 'outil-entetes':'article-cycle-vulnerabilites', 'outil-email':'article-reperer-phishing', 'outil-radiographie':'fiche-faux-message', 'outil-plan':'article-sauvegarde-rancongiciel', 'outil-diagnostic':'article-grc-en-5-minutes', 'outil-3d':'fiche-sauvegardes', 'outil-hygiene':'article-mettre-a-jour-ses-appareils', 'outil-recuperation':'fiche-double-authentification'};
const q1 = s => document.querySelector('#tp ' + s), qa = s => [...document.querySelectorAll('#tp ' + s)];
const tap = s => { const e = typeof s === 'string' ? q1(s) : s; if (e) e.click(); };
const put = (s, v) => { const e = q1(s); if (!e) return; e.value = v; ['input', 'change'].forEach(k => e.dispatchEvent(new Event(k, {bubbles: true}))); };
const en = () => CY.LANG === 'en';
const T6 = id => ((window.CY && CY.T6U || {})[en() ? 'en' : 'fr'] || {})[id];
/* exemple de chaque outil : [remplir, réponses de l'utilisateur à protéger (vrai = demander confirmation)] */
const EX = {
  'outil-vulns': [() => tap('[data-demo="0"]')],
  'outil-mdp': [() => put('#pw', en() ? 'sunshine2026!' : 'soleil2026!')],
  'outil-labo': [() => { if (q1('#lb-run') && q1('#lb-run').disabled) tap('#lb-stop'); put('#lb-pw', en() ? 'sunshine2026!' : 'soleil2026!'); tap('#lb-run'); }],
  'outil-entetes': [() => tap('[data-ex="mid"]')],
  'outil-email': [() => { tap('[data-ex="weak"]'); tap('#em-run'); }],
  'outil-radiographie': [() => { tap('[data-ex="spoof"]'); tap('#rx-run'); }],
  'outil-risques': [() => { const n = en() ? 'Stolen laptop holding customer files' : 'Ordinateur portable volé avec des fichiers clients', T = q1('#r-table'); if (T && T.textContent.includes(n)) return; put('#r-nom', n); put('#r-p', '4'); put('#r-i', '5'); tap('#r-save'); }],
  'outil-diagnostic': [() => { const N = [...new Set(qa('.dg-qs input[type=radio]').map(i => i.name))]; N.forEach((n, i) => { const o = qa(`.dg-qs input[name="${n}"]`); tap(o[i % o.length]); }); }, () => qa('.dg-qs input:checked').length],
  'outil-plan': [() => {
    const A = {size: 's1', sector: 'com', remote: 'yes', it: 'int', sensitive: 'yes', downtime: 'h', backup: 'no', mfa: 'no', insur: 'no', contract: 'no'};
    qa('#pl-form input').forEach(i => { if (i.type === 'radio') i.checked = A[i.name] === i.value; else if (i.type === 'checkbox') i.checked = i.value === 'mail'; else i.value = ''; });
    put('#pl-sector', 'com');
    const st = qa('.pl-step').findIndex(x => !x.hidden);
    for (let k = Math.max(0, st); k < 4; k++) tap('#pl-next');
  }, () => { const o = CY.store.get('cyber-plan', null); return o && o.a && Object.keys(o.a).some(k => k !== 'assets' ? o.a[k] : o.a[k].length); }],
  'outil-3d': [() => { if (q1('#d3-tab-did') && q1('#d3-tab-did').getAttribute('aria-selected') !== 'true') tap('#d3-tab-did'); tap('#d3-all'); tap('[data-l="5"]'); }],
  'outil-hygiene': [() => qa('.c-hy-q').forEach(f => tap(f.querySelector('input[value="1"]'))), () => qa('.c-hy-q input:checked').length],
  'outil-recuperation': [() => {
    for (let i = 0; i < 9 && q1('[data-del="1"]'); i++) tap('[data-del="1"]');
    put('[data-i="0"][data-k="n"]', en() ? 'Personal email' : 'Messagerie perso');
    [['rec', 'tel'], ['codes', '?'], ['mfa', '?'], ['alt', '?']].forEach(([k, v]) => put(`select[data-i="0"][data-k="${k}"]`, v));
  }, () => qa('[data-k="n"]').length > 1 || $('#t6-v').dataset.v !== 'vide']
};
/* bloc « À quoi ça sert » : scène, cas fictif, trois repères, bouton de l'exemple */
function usage(id){
  const U = T6(id), X = U && U.x; if (!X) return '';
  const R = t('t6R');
  return `<section class="c-t6-u" id="t6-u" aria-labelledby="t6-h-u"><div class="c-t6-sc"><svg viewBox="0 0 200 120" aria-hidden="true" focusable="false">${U.sc || ''}</svg></div><div class="c-t6-ub"><h2 class="c-t6-uh" id="t6-h-u">${t('t6U')}</h2><p class="c-t6-cas"><b>${t('t6Cas')}</b> ${X[3]}</p><dl class="c-t6-rep">${R.map((r, i) => `<div><dt>${r}</dt><dd>${X[i]}</dd></div>`).join('')}</dl>${EX[id] ? `<p class="c-t6-exb" data-cc><button type="button" class="cc-btn cc-btn--primaire" id="t6-ex" aria-describedby="t6-ex-n">${t('t6Ex')}</button><span class="c-t6-exn" id="t6-ex-n" role="status">${t('t6ExN')}</span></p>` : ''}</div></section>`;
}
/* résultat expliqué : une phrase selon le ton du verdict, 1 à 3 gestes, puis la lecture liée */
function sens(){
  const el = $('#t6-sens'), v = $('#t6-v'), tp = $('#tp'); if (!el || !v || !tp) return;
  const M = (T6(tp.dataset.tool) || {}).m || {}, k = v.dataset.v, w = v.querySelector('.c-t6-vw'), m = M[k];
  if (!m || k === 'vide' || /^(erreur|calcul)$/.test(tp.dataset.st) || (w && w.textContent === t('t6Fix'))){ el.hidden = true; return; }
  const a = LIRE[tp.dataset.tool], x = a && CY.item ? CY.item(a) : null;
  el.querySelector('.c-t6-sp').textContent = m[0];
  el.querySelector('.c-t6-sg').innerHTML = m.slice(1, 4).map(g => `<li>${esc(g)}</li>`).join('') + (x ? `<li><a class="c-t6-lnk" href="${x.href}">${t('t6Read')}${t('sep')}${esc(x.t)} ${ARR}</a></li>` : '');
  el.hidden = false;
}
function exemple(id){
  const E = EX[id], b = $('#t6-ex'), n = $('#t6-ex-n'); if (!E || !b) return;
  if (E[1] && !('fait' in b.dataset) && !('ok' in b.dataset) && E[1]()){ b.dataset.ok = ''; b.textContent = t('t6ExR'); if (n) n.textContent = t('t6ExQ'); return; }
  delete b.dataset.ok; b.textContent = t('t6Ex'); if (n) n.textContent = t('t6ExN');
  E[0](); b.dataset.fait = '';
  setTimeout(() => { const r = $('#t6-res'), h = $('#t6-h-res'); if (r) r.scrollIntoView({block: 'start', behavior: CY.calm && CY.calm() ? 'auto' : 'smooth'}); if (h) h.focus({preventScroll: true}); }, 80);
}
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
  <header class="v3 cc-outil__tete c-t6-hd page-h">${CY.crumbs(tt)}<ul class="cc-meta c-t6-meta" aria-label="${t('t6Meta')}"><li class="c-t6-fmt">${esc(CY.FMT ? CY.FMT(id) : t('typ').tool)}</li>${f ? `<li>${esc(t('TH')[f.th])}</li><li><span class="sr">${t('t6Lvl')}${t('sep')}</span>${CY.lvl ? CY.lvl(f.lv) : esc(CY.LV(f.lv))}</li>` : ''}${d ? `<li>${esc(d)}</li>` : ''}</ul><h1 class="c-t6-h1"><span class="c-t6-title-icon">${CY.svgi ? CY.svgi(TOOL_ICON[id] || 'outils') : ''}</span>${tt}</h1><p class="cc-chapo c-t6-ctx lead" id="t6-ctx">${lead}</p>${toolArt(id)}${usage(id)}${intro ? `<details class="cc-outil__intro-d"><summary data-cc>${t('t6IS')}</summary><dl class="cc-outil__intro" id="t6-intro">${intro}</dl></details>` : ''}</header>
  ${sec('in', `<div class="v3 cc-outil__mode" data-cc><p><b class="cc-label cc-label--univers">${t('t6Simple')}</b> ${adv ? t('t6SimpleL') : ''}</p></div>` + (b[1] || '') + `<p class="v3 cc-outil__aller" data-cc><a class="c-t6-lnk" href="#${id}/t6-res">${t('t6Go')} ${ARR}</a></p>` + (b[0] ? `<details class="c-t6-aide" id="t6-aide"><summary>${S.aide}</summary><div class="c-t6-aide-b">${b[0]}</div></details>` : ''))}
  ${sec('res', `<div class="c-t6-v c-t6-v-vide" id="t6-v" data-v="vide" role="status" aria-live="polite" aria-atomic="true">${vh('vide', ...t('t6Wait'))}</div><div class="cc-outil__vis" id="t6-vis" data-cc hidden></div><div class="v3 c-t6-sens" id="t6-sens" data-cc hidden><h3>${t('t6Sens')}</h3><p class="c-t6-sp"></p><h3>${t('t6Next')}</h3><ul class="c-t6-sg"></ul></div><div class="v3 cc-outil__copie" data-cc><button type="button" class="cc-btn cc-btn--secondaire" id="t6-copy" disabled>${svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>', 'cc-i')}<span>${t('t6Copy')}</span></button><p class="cc-outil__copie-st" id="t6-copy-st" role="status"></p><textarea id="t6-copy-ta" rows="4" readonly hidden aria-label="${t('t6CopyA')}"></textarea></div>${b[3] || ''}${b[2] ? `<details class="cc-outil__details" id="t6-det"${o.det ? ' open' : ''}><summary data-cc>${t('t6Det')}</summary><div class="cc-outil__details-b">${b[2]}</div></details>` : ''}`)}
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
  sens();
}
function ttodo(L){ const el = $('#t6-todo'); if (el && L && L.length) el.innerHTML = L.slice(0, 3).map(li).join(''); }
const tpEmpty = () => `<div class="empty cc-outil__vide"><b>${t('tpE')[0]}</b><span>${t('tpE')[1]}</span></div>`;
const tpAlert = (k, id, x, ti) => `<div class="alert ${k}" id="${id}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${VI[k === 'err' ? 'bad' : 'warn']}</svg><span class="t">${ti || t(k === 'err' ? 'tpErr' : 'tpMiss')}</span><p>${x}</p></div>`;
function tstate(st){
  const tp = $('#tp'); if (!tp) return;
  tp.dataset.st = st;
  const r = $('#t6-res'); if (r) st === 'calcul' ? r.setAttribute('aria-busy', 'true') : r.removeAttribute('aria-busy');
  if (st === 'vide') tverdict('vide'); else if (st === 'erreur') tverdict('warn', t('t6Fix')); else if (st === 'calcul') tverdict('vide', ...t('t6Calc'));
  sens();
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
  const b = $('#t6-ex'); if (b) b.addEventListener('click', () => exemple(tp.dataset.tool));
  sens();
  const c = $('#t6-copy'); if (c) c.addEventListener('click', () => plus().then(() => CY.tcopier && CY.tcopier()));
  /* module d'agrément (visualisation, copie, animations) : à la première interaction ou 1,5 s après l'affichage */
  const go = () => { tp.removeEventListener('pointerdown', go); tp.removeEventListener('focusin', go); plus(); };
  tp.addEventListener('pointerdown', go); tp.addEventListener('focusin', go); setTimeout(() => { if (CY.here() === h) go(); }, 1500);
  avance(); tp.addEventListener('click', () => setTimeout(avance, 0));
});
})();

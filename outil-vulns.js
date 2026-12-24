/* Outil phare « Vulnérabilités » (#outil-vulns), lot F6, niveau pro. Gabarit unique : v2/outil.js ; styles : v2/vulns.css.
   Calculateur d'abord : vecteur CVSS 4.0 (collé ou construit critère par critère, note calculée par cvss4.js selon la
   spécification du FIRST), puis la menace (exploitation, catalogue KEV, EPSS) et le contexte (exposition, importance de l'actif),
   saisis par l'utilisateur. Aucune requête : ni NVD, ni EPSS, ni KEV ; l'outil dit où lire ces valeurs et de noter la date.
   Priorité et délai : UNIQUEMENT la règle unique du site (calc-prio.js, CYPrio.prio, validée par le CISO, tests/prio.test.mjs) ;
   cet outil n'ajoute aucun poids ni aucun seuil. Les questions « Automatisable » et « Impact technique » s'inspirent des points de
   décision de l'arbre SSVC de la CISA ; elles sont expliquées dans la justification mais ne changent pas la priorité du modèle.
   Exemples : vecteurs officiels du FIRST (vecteurs seulement), et scénarios entièrement fictifs (identifiants DEMO-…).
   Rien n'est enregistré. Contrôles : qa/f6-check.mjs, section 3. Relecture : equipe-amelioration/refonte-2026-12-23/ciso-f6.md. */
(() => {
if (!window.CY) return;
const {$, esc, fmt} = CY;
const BASE = ['AV', 'AC', 'AT', 'PR', 'UI', 'VC', 'VI', 'VA', 'SC', 'SI', 'SA'];
const E_OF = {actif: 'A', public: 'P', aucun: 'U'}, EXPL_OF = {A: 'actif', P: 'public', U: 'aucun'};
/* scénarios fictifs : identifiants DEMO, valeurs inventées pour l'exercice et présentées comme telles */
const DEMO = [
  {id: 'DEMO-2026-0101', v: 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:A', kev: 'oui', epss: '94', expo: 'internet', crit: 'critique', auto: 'oui', ti: 'total'},
  {id: 'DEMO-2026-0102', v: 'CVSS:4.0/AV:L/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:A', kev: 'oui', epss: '3', expo: 'interne', crit: 'important', auto: 'non', ti: 'total'},
  {id: 'DEMO-2026-0103', v: 'CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N/E:P', kev: 'non', epss: '23', expo: 'internet', crit: 'important', auto: 'non', ti: 'partiel'},
  {id: 'DEMO-2026-0104', v: 'CVSS:4.0/AV:A/AC:H/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N/E:U', kev: 'non', epss: '0.4', expo: 'interne', crit: 'standard', auto: 'non', ti: 'partiel'}
];
/* file d'exemple (fictive, reprise du lot R8) : rangée par la règle du site, comparée au rang par CVSS seul */
const QUEUE = [
  {id: 'DEMO-2026-0001', cvss: 9.8, epss: 0.4, kev: false, expo: 'interne', crit: 'standard'},
  {id: 'DEMO-2026-0002', cvss: 8.1, epss: 94.2, kev: true, expo: 'internet', crit: 'critique'},
  {id: 'DEMO-2026-0003', cvss: 7.2, epss: 61.5, kev: true, expo: 'internet', crit: 'important'},
  {id: 'DEMO-2026-0004', cvss: 8.8, epss: 12.3, kev: false, expo: 'interne', crit: 'important'},
  {id: 'DEMO-2026-0005', cvss: 6.1, epss: 21, kev: false, expo: 'internet', crit: 'standard'},
  {id: 'DEMO-2026-0006', cvss: 7.8, epss: 2.7, kev: true, expo: 'interne', crit: 'critique'}
];
const TX = {
 /* lot 6 de la V3 : textes dans outil-vulns-fr.js et outil-vulns-en.js (chacun chargé dans sa langue seulement) */
 get fr(){ return (window.CY_TX || {})['vulnsFr'] || {}; },
 get en(){ return (window.CY_TX || {})['vulnsEn'] || this.fr; }
};
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const x = k => TX[L()][k];
const C4 = () => (typeof CVSS4 !== 'undefined' ? CVSS4 : null);
/* état du calcul (rien n'est enregistré) */
let S = null;
const blank = () => ({m: {}, extra: [], E: 'X', manual: false, note: '', expl: '?', kev: '?', epss: '', epssD: '', expo: '?', crit: '?', auto: '?', ti: '?', demo: -1});
function fromMetrics(s, M){
  s.m = {}; BASE.forEach(k => { s.m[k] = M[k]; });
  s.E = M.E || 'X'; if (EXPL_OF[s.E]) s.expl = EXPL_OF[s.E];
  s.extra = (C4() ? C4().ORDER : []).filter(k => !BASE.includes(k) && k !== 'E' && M[k] && M[k] !== 'X').map(k => [k, M[k]]);
}
function load(i){
  const d = DEMO[i], C = C4(), s = blank();
  s.demo = i; Object.assign(s, {kev: d.kev, epss: d.epss, expo: d.expo, crit: d.crit, auto: d.auto, ti: d.ti});
  if (C){ const r = C.parse(d.v); if (r.ok) fromMetrics(s, r.metrics); }
  return s;
}
const complete = () => BASE.every(k => S.m[k]);
const vector = () => complete() ? 'CVSS:4.0/' + [...BASE.map(k => k + ':' + S.m[k]), ...(S.E !== 'X' ? ['E:' + S.E] : []), ...S.extra.map(([k, v]) => k + ':' + v)].join('/') : '';
/* EPSS saisie : null si vide, NaN si invalide, sinon un pourcentage de 0 à 100 */
const epssNum = () => { const t = String(S.epss).trim().replace(',', '.').replace(/\s*%$/, ''); if (!t) return null; const n = +t; return /^\d+(\.\d+)?$/.test(t) && n <= 100 ? n : NaN; };
/* lecture : note, entrée de la règle, résultat (la règle unique décide de tout) */
function calc(){
  const C = C4(), vec = vector();
  let cvss = '', sev = '', nom = '';
  if (S.manual){ const t = String(S.note).trim().replace(',', '.'); cvss = t === '' || isNaN(+t) ? '' : Math.min(10, Math.max(0, +t)); }
  else if (vec && C){ const r = C.parse(vec); if (r.ok){ cvss = C.score(r.metrics); sev = C.TXT[L()].sev[C.severity(cvss)]; nom = r.nomenclature; } }
  const e = epssNum();
  const input = {cvss, expl: S.expl === '?' ? undefined : S.expl, kev: S.kev === 'oui', expo: S.expo === '?' ? undefined : S.expo, crit: S.crit === '?' ? undefined : S.crit};
  if (e !== null && !Number.isNaN(e)) input.epss = e;
  return {r: CYPrio.prio(input), input, cvss, sev, nom, vec, epss: e};
}

/* ---------- vue ---------- */
const radios = (name, key, val) => `<div class="c-vx-opts">${Object.entries(x(key)).map(([k, l]) => `<label class="c-vx-o"><input type="radio" name="${name}" value="${k}"${k === val ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
const q = (name, key, label, help = '') => `<fieldset class="c-vx-q" id="${name}-f"${help ? ` aria-describedby="${name}-h"` : ''}><legend>${label}</legend>${radios(name, key, S[name.slice(2)])}${help ? `<p class="note" id="${name}-h">${help}</p>` : ''}</fieldset>`;
function metricPicker(){
  const C = C4(); if (!C) return '';
  const T = C.TXT[L()].m, short = v => v.split(/ : |: /)[0];
  return BASE.map(k => `<fieldset class="c-vx-m" id="vm-${k}"><legend><span class="c-vx-k mono">${k}</span> ${esc(T[k][0])}</legend><div class="c-vx-opts">${C.METRICS[k].map(v => `<label class="c-vx-o" title="${esc(T[k][1][v] || v)}"><input type="radio" name="vm-${k}" value="${v}"${S.m[k] === v ? ' checked' : ''}><span><b class="mono">${v}</b> ${esc(short(T[k][1][v] || v))}</span></label>`).join('')}</div></fieldset>`).join('');
}
function view(){
  S = S || load(0);
  const C = C4();
  return CY.tpage('outil-vulns', x('T'), x('L'), [
  '',
  `<div class="c-vx" id="vx">
   <p class="c-vx-bar" id="v-bar" aria-hidden="true"></p>
   <label class="c-vx-f" for="v-vec"><span class="c-vx-fl">${x('s1')}</span><input id="v-vec" class="mono" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="400" placeholder="${x('vecPh')}" value="${esc(vector())}" aria-describedby="v-vec-h v-vec-err" data-t6-main></label>
   <p class="note" id="v-vec-h">${x('vecH')}</p>
   <div id="v-vec-err"></div>
   <div class="c-vx-demo" role="group" aria-labelledby="v-demo-l"><p class="c-vx-dl" id="v-demo-l">${x('demoL')}</p><div class="btns">${x('demo').map((n, i) => `<button type="button" class="alt" data-demo="${i}" aria-pressed="${S.demo === i}">${esc(n)}</button>`).join('')}<button type="button" class="ghost" id="v-clear">${x('demoClear')}</button></div><p class="note" id="v-demo-n">${S.demo >= 0 ? x('demoNote')(DEMO[S.demo].id) : x('demoNone')}</p></div>
   ${C ? `<div class="c-vx-demo" role="group" aria-labelledby="v-ex-l"><p class="c-vx-dl" id="v-ex-l">${x('ex')}</p><div class="btns">${C.EXAMPLES.map(e => `<button type="button" class="ghost" data-cv="${e.id}">${esc(e.label)}</button>`).join('')}</div></div>` : `<p class="note">${x('noLib')}</p>`}
   <label class="chk c-vx-man"><input type="checkbox" id="v-manual"${S.manual ? ' checked' : ''}> ${x('manual')}</label>
   <div id="v-man"${S.manual ? '' : ' hidden'}><label class="c-vx-f" for="v-note">${x('note')}<input id="v-note" type="text" inputmode="decimal" maxlength="5" value="${esc(S.note)}" aria-describedby="v-note-h"></label><p class="note" id="v-note-h">${x('noteH')}</p></div>
   <details class="c-vx-build" id="v-build"${S.manual ? ' hidden' : ''}><summary>${x('build')}</summary><div class="c-vx-grid" id="v-pick">${metricPicker()}</div></details>
   <h3>${x('s2')}</h3>
   ${q('v-expl', 'EXPL', x('expl'), x('explH'))}
   ${q('v-kev', 'KEV', x('kev'), x('kevH'))}
   <p class="note c-vx-force" id="v-kev-force" hidden>${x('kevForce')}</p>
   ${CY.tavance(`<div class="c-vx-row"><label class="c-vx-f" for="v-epss">${x('epss')}<input id="v-epss" type="text" inputmode="decimal" maxlength="7" value="${esc(S.epss)}" aria-describedby="v-epss-h"></label><label class="c-vx-f" for="v-epssd">${x('epssD')}<input id="v-epssd" type="date" value="${esc(S.epssD)}"></label></div>
   <p class="note" id="v-epss-h">${x('epssH')}</p><div id="v-epss-err"></div>`, x('advE'))}
   <h3>${x('s3')}</h3><p class="note">${x('ssvcH')}</p>
   ${q('v-expo', 'EXPO', x('expo'), x('expoH'))}
   ${q('v-crit', 'CRIT', x('crit'))}
   ${CY.tavance(q('v-auto', 'AUTO', x('auto')) + q('v-ti', 'TI', x('ti')), x('advS'))}
  </div>`,
  `<h3>${x('why')}</h3><ol class="c-vx-why" id="v-why"></ol><p class="c-t6-eq" id="v-eq"></p>
   <h3>${x('cmpT')}</h3><div class="c-vx-tw"><table class="c-vx-t" id="v-cmp"><thead><tr>${x('cmpC').map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`,
  `<div class="c-vx-copy"><p class="c-vx-sum mono" id="v-sum"></p><div class="btns"><button type="button" class="alt" id="v-copy-v">${x('copyV')}</button><button type="button" class="alt" id="v-copy-s">${x('copyS')}</button></div><p class="note" id="v-copy-st" role="status"></p><textarea id="v-copy-ta" class="mono" rows="3" readonly hidden aria-label="${x('copyA')}"></textarea></div>`,
  `<p class="lim">${x('policy')}</p>
   <h3>${x('limT')}</h3><ul>${x('lim').map(l => `<li>${l}</li>`).join('')}</ul>
   <h3>${x('sigT')}</h3><dl class="c-vx-sig">${x('sig').map(([k, d]) => `<div><dt>${k}</dt><dd>${d}</dd></div>`).join('')}</dl>
   <details class="c-vx-q2"><summary>${x('qT')}</summary><p>${x('qL')}</p><div class="c-vx-tw" id="v-queue"></div><p class="note">${x('qF')}</p></details>`,
  `<h3>${x('srcT')}</h3><ul class="c-vx-src">${x('src').map(([n, u]) => `<li><a href="${u}" rel="noopener">${n}</a></li>`).join('')}</ul>`], {intro: x('intro'), det: true, todo: x('todo')[0], dyn: true});
}

/* ---------- dessin du résultat ---------- */
const kind = p => p <= 1 ? 'bad' : p === 2 ? 'warn' : 'info';
/* facteurs et score de la règle : jusqu'à deux décimales (0,75 ne doit pas s'afficher 0,8) */
const f2 = n => (+n).toLocaleString(L() === 'en' ? 'en-GB' : 'fr-FR', {maximumFractionDigits: 2});
const noE = e => e === null || Number.isNaN(e);
function draw(){
  if (!document.getElementById('vx')) return;
  const {r, input, cvss, sev, nom, vec, epss} = calc(), P = CYPrio, D = x('delays');
  const miss = r.missing, kev = S.kev === 'oui', pn = x('pname')(r.p), dl = D[r.p];
  /* verdict : mot (priorité · délai) + icône, puis la raison en une phrase */
  const reason = r.why === 'score' ? x('vS').score(f2(r.s)) : x('vS')[r.why];
  CY.tverdict(kind(r.p), `${pn} · ${dl}`, reason + (miss.length ? ' ' + x('vMiss') : ''));
  CY.tstate(miss.length ? 'manque' : 'ok');
  /* lot 6 de la V3 : échelle de priorité P4 → P0 sous le verdict (affichage seulement) */
  if (CY.tvue) CY.tvue({type: 'echelle', pas: ['P4', 'P3', 'P2', 'P1', 'P0'], i: 4 - r.p, ton: kind(r.p)});
  /* barre toujours visible et résumé copiable */
  const exL = x('EXPL')[kev ? 'actif' : S.expl], cv = cvss === '' ? '—' : fmt(cvss);
  $('#v-sum').textContent = [vec && !S.manual ? vec : x('noVec'), `CVSS ${cv}${sev ? ' ' + sev : ''}${nom ? ' ' + nom : ''}`, exL, `KEV ${x('KEV')[S.kev]}`,
    `EPSS ${noE(epss) ? x('none') : fmt(epss) + ' %'}${S.epssD && !noE(epss) ? x('read')(S.epssD) : ''}`, x('EXPO')[S.expo], x('CRIT')[S.crit]].join(' · ') + ` → P${r.p} (${pn}), ${dl}`;
  $('#v-bar').textContent = `CVSS ${cv} → P${r.p} · ${dl}`;
  /* justification ligne par ligne (les facteurs sont ceux de calc-prio.js : CYPrio.EXPO, CRIT, EXPL) */
  const ex0 = r.exploited ? 'actif' : (input.expl || 'aucun'), xo = input.expo || 'internet', xc = input.crit || 'important';
  /* étapes du calcul (règle de calc-prio.js) : palier du score, puis EPSS (un cran), puis plancher ou urgence */
  const pal = r.why === 'score' ? r.p : r.s >= 10 ? 1 : r.s >= 7 ? 2 : r.s >= 4 ? 3 : 4, pe = !noE(epss) && epss >= 10 && pal > 1 ? pal - 1 : pal;
  const W = [
    cvss === '' ? x('wCvssM') : S.manual ? x('wNote')(fmt(cvss)) : x('wCvss')(fmt(cvss), sev, nom),
    x('wExpo')(x('EXPO')[xo], f2(P.EXPO[xo]), miss.includes('expo')),
    x('wCrit')(x('CRIT')[xc], f2(P.CRIT[xc]), miss.includes('crit')),
    x('wExpl')(x('EXPL')[ex0], f2(P.EXPL[ex0]), kev, miss.includes('expl')),
    x('wScore')(f2(r.s), 'P' + pal),
    noE(epss) ? x('wEpssNo') : epss < 10 ? x('wEpssLow')(fmt(epss)) : pe !== pal ? x('wEpssUp')(fmt(epss)) : x('wEpssTop')(fmt(epss))
  ];
  if (r.why === 'floor') W.push(x('wFloor')(x('wFrom')[pe === pal ? 0 : 1]('P' + pe)));
  if (r.why === 'urgent') W.push(x('wUrgent')(x('wFrom')[pe === pal ? 0 : 1]('P' + pe)));
  if (S.auto === 'oui') W.push(x('wAuto'));
  if (S.ti === 'total') W.push(x('wTi'));
  if (miss.length) W.push(P.TXT[L()].missing);
  W.push(x('wEnd')(`P${r.p} (${pn})`, dl));
  $('#v-why').innerHTML = W.map(w => `<li>${esc(w)}</li>`).join('');
  const eq = (v, l) => `<span>${f2(v)}<small>${esc(l)}</small></span>`;
  /* la pastille du score montre le palier ; chaque relèvement (EPSS, plancher, urgence) est une étape de plus, avec sa raison */
  const ES = x('eqS'), to = (p, l) => ` <span class="c-t6-to"><b aria-hidden="true">→</b><i class="sr">${x('eqThen')}</i></span> <span>P${p}<small>${esc(l)}</small></span>`;
  $('#v-eq').innerHTML = `${eq(cvss === '' ? 10 : cvss, cvss === '' ? 'CVSS · ' + CY.t('tpMiss') : 'CVSS')} × ${eq(P.EXPO[xo], x('EXPO')[xo])} × ${eq(P.CRIT[xc], x('CRIT')[xc])} + ${eq(P.EXPL[ex0], x('EXPL')[ex0])} = ${eq(r.s, ES.pal('P' + pal))}`
    + (pe !== pal ? to(pe, ES.epss) : '') + (r.p !== pe ? to(r.p, ES[r.why]) : '');
  /* ce que dit chaque signal, sur cette faille */
  const vals = [cvss === '' ? x('none') : `${fmt(cvss)}${sev ? ' · ' + sev : ''}`, noE(epss) ? x('none') : `${fmt(epss)} %${S.epssD ? x('read')(S.epssD) : ''}`, x('KEV')[S.kev], `P${r.p} · ${dl}`];
  $('#v-cmp tbody').innerHTML = x('cmp').map(([n, a, b], i) => `<tr><th scope="row">${n}</th><td>${esc(vals[i])}</td><td>${a}</td><td>${b}</td></tr>`).join('');
  $('#v-kev-force').hidden = !(kev && S.expl !== 'actif');
  /* que faire maintenant : selon la priorité (P3 comme P2), et d'abord les données manquantes */
  const td = x('todo'), list = td[r.p === 3 ? 2 : r.p];
  CY.ttodo(miss.length ? [[td.miss[0]], ...list.slice(0, 2)] : list);
}
function drawQueue(){
  const el = $('#v-queue'); if (!el) return;
  const byCvss = [...QUEUE].sort((a, b) => b.cvss - a.cvss).map(v => v.id);
  const rows = QUEUE.map(v => ({...v, r: CYPrio.prio({cvss: v.cvss, epss: v.epss, kev: v.kev, expl: v.kev ? 'actif' : 'aucun', expo: v.expo, crit: v.crit})})).sort((a, b) => a.r.p - b.r.p || b.r.s - a.r.s);
  el.innerHTML = `<table class="c-vx-t"><thead><tr>${x('qC').map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map((v, i) => `<tr><td>${i + 1}</td><td><span class="mono">${v.id}</span><br>${esc(x('qN')[v.id])}</td><td>CVSS ${fmt(v.cvss)} · EPSS ${fmt(v.epss)} % · KEV ${x('KEV')[v.kev ? 'oui' : 'non']} · ${esc(x('EXPO')[v.expo])} · ${esc(x('CRIT')[v.crit])}</td><td>P${v.r.p} · ${x('delays')[v.r.p]}</td><td>${byCvss.indexOf(v.id) + 1}</td></tr>`).join('')}</tbody></table>`;
}
function syncInputs(){
  const vi = $('#v-vec'); if (vi && document.activeElement !== vi){ vi.value = vector(); CY.tpField(vi, 'v-vec-err', false); $('#v-vec-err').innerHTML = ''; }
  BASE.forEach(k => document.querySelectorAll(`input[name="vm-${k}"]`).forEach(i => { i.checked = i.value === S.m[k]; }));
  ['expl', 'kev', 'expo', 'crit', 'auto', 'ti'].forEach(k => document.querySelectorAll(`input[name="v-${k}"]`).forEach(i => { i.checked = i.value === S[k]; }));
  if (document.activeElement !== $('#v-epss')) $('#v-epss').value = S.epss;
  $('#v-epssd').value = S.epssD; $('#v-note').value = S.note;
  $('#v-manual').checked = S.manual; $('#v-man').hidden = !S.manual; $('#v-build').hidden = S.manual;
  document.querySelectorAll('[data-demo]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.demo === S.demo)));
  $('#v-demo-n').textContent = S.demo >= 0 ? x('demoNote')(DEMO[S.demo].id) : x('demoNone');
}
function copy(txt){
  const st = $('#v-copy-st'), ta = $('#v-copy-ta');
  const fail = () => { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); st.textContent = x('copyNo'); };
  st.textContent = '';
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => { ta.hidden = true; st.textContent = x('copied'); }, fail);
  else fail();
}
function init(){
  const box = $('#vx'); if (!box) return;
  const mine = () => { S.demo = -1; };
  box.addEventListener('change', e => {
    const t = e.target, n = t.name || '';
    if (n.startsWith('vm-')){ S.m[n.slice(3)] = t.value; mine(); syncInputs(); }
    else if (/^v-(expl|kev|expo|crit|auto|ti)$/.test(n)){
      S[n.slice(2)] = t.value; mine();
      if (n === 'v-expl'){ S.E = t.value === '?' ? 'X' : E_OF[t.value]; syncInputs(); }
      if (n === 'v-kev' && t.value === 'oui' && S.expl !== 'actif'){ S.expl = 'actif'; S.E = 'A'; syncInputs(); }
    }
    else if (t.id === 'v-manual'){ S.manual = t.checked; syncInputs(); }
    else if (t.id === 'v-epssd'){ S.epssD = /^\d{4}-\d{2}-\d{2}$/.test(t.value) ? t.value : ''; }
    else return;
    draw();
  });
  box.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'v-vec'){
      const raw = t.value.trim(), C = C4(), err = $('#v-vec-err');
      if (!C) return;
      if (!raw){ err.innerHTML = ''; CY.tpField(t, 'v-vec-err', false); S.m = {}; S.extra = []; mine(); syncInputs(); draw(); return; }
      const r = C.parse(raw);
      if (!r.ok){
        const T = C.TXT[L()], msg = o => { const f = T.err[o.code]; return typeof f === 'function' ? f(o.metric || o.value || '', o.value || '') : f; };
        err.innerHTML = `<div class="c-t6-err" role="alert"><strong>${x('bad')}</strong><ul>${r.errors.slice(0, 6).map(o => `<li>${esc(msg(o))}</li>`).join('')}</ul></div>`;
        CY.tpField(t, 'v-vec-err', true); CY.tstate('erreur'); return;
      }
      err.innerHTML = r.warnings.map(w => `<p class="note">${esc(C.TXT[L()].err[w.code])}</p>`).join(''); CY.tpField(t, 'v-vec-err', false);
      fromMetrics(S, r.metrics); S.manual = false; mine(); syncInputs(); draw();
    }
    else if (t.id === 'v-epss'){
      S.epss = t.value.slice(0, 7); mine();
      const bad = Number.isNaN(epssNum()); $('#v-epss-err').innerHTML = bad ? CY.tpAlert('err', 'v-epss-e', esc(x('epssE'))) : ''; CY.tpField(t, 'v-epss-e', bad);
      if (bad){ CY.tstate('erreur'); return; }
      draw();
    }
    else if (t.id === 'v-note'){ S.note = t.value.slice(0, 5); mine(); draw(); }
  });
  box.addEventListener('click', e => {
    const d = e.target.closest('[data-demo]'), cv = e.target.closest('[data-cv]');
    if (d){ S = load(+d.dataset.demo); syncInputs(); draw(); }
    else if (cv && C4()){ const ex = C4().EXAMPLES.find(v => v.id === cv.dataset.cv); if (ex){ fromMetrics(S, C4().parse(ex.v).metrics); S.manual = false; mine(); syncInputs(); draw(); } }
    else if (e.target.id === 'v-clear'){ S = blank(); syncInputs(); draw(); $('#v-vec').focus(); }
  });
  $('#v-copy-v').addEventListener('click', () => copy(vector() || x('noVec')));
  $('#v-copy-s').addEventListener('click', () => copy($('#v-sum').textContent));
  drawQueue(); draw();
}
CY.route('outil-vulns', view, init);
/* pour les contrôles (qa/f6-check.mjs) : lecture seule du calcul affiché */
CY.VULNS = {calc, DEMO, QUEUE, get S(){ return S; }};
})();

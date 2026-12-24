/* =========================================================
   Auto-diagnostic NIST CSF 2.0 (pédagogique, 100 % local).
   Vingt questions réparties sur les six fonctions du cadre
   (Gouverner, Identifier, Protéger, Détecter, Répondre, Rétablir),
   une échelle de 0 à 4 et « Sans objet ».
   Les réponses restent dans le navigateur (localStorage, clé cyber-diag) ;
   l’export JSON passe par un lien Blob local, l’impression par window.print().
   Aucune requête réseau. Questions, échelle et conseils sont propres au site.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, store} = CY;
const L = () => CY.LANG;
/* typographie française : espace insécable avant « : ; ! ? » et à l’intérieur des guillemets */
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ') : x;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'cyber-diag';

/* Fonctions du CSF 2.0 et questions : catégorie de rattachement (ref) et poids pour départager les priorités (3 = réduit le plus le risque) */
const FN = ['gv', 'id', 'pr', 'de', 'rs', 'rc'];
const Q = [
  {id: 'gv1', fn: 'gv', ref: 'GV.RR', w: 2}, {id: 'gv2', fn: 'gv', ref: 'GV.PO', w: 1}, {id: 'gv3', fn: 'gv', ref: 'GV.RM', w: 2}, {id: 'gv4', fn: 'gv', ref: 'GV.SC', w: 1},
  {id: 'id1', fn: 'id', ref: 'ID.AM', w: 2}, {id: 'id2', fn: 'id', ref: 'ID.RA', w: 1}, {id: 'id3', fn: 'id', ref: 'ID.IM', w: 1},
  {id: 'pr1', fn: 'pr', ref: 'PR.AA', w: 3}, {id: 'pr2', fn: 'pr', ref: 'PR.AT', w: 2}, {id: 'pr3', fn: 'pr', ref: 'PR.PS', w: 3}, {id: 'pr4', fn: 'pr', ref: 'PR.DS', w: 3},
  {id: 'de1', fn: 'de', ref: 'DE.CM', w: 2}, {id: 'de2', fn: 'de', ref: 'DE.CM', w: 1}, {id: 'de3', fn: 'de', ref: 'DE.AE', w: 2},
  {id: 'rs1', fn: 'rs', ref: 'RS.MA', w: 3}, {id: 'rs2', fn: 'rs', ref: 'RS.MI', w: 2}, {id: 'rs3', fn: 'rs', ref: 'RS.CO', w: 2},
  {id: 'rc1', fn: 'rc', ref: 'RC.RP', w: 2}, {id: 'rc2', fn: 'rc', ref: 'RC.RP', w: 2}, {id: 'rc3', fn: 'rc', ref: 'RC.CO', w: 1}
];
const LEVELS = [0, 1, 2, 3, 4];

/* Textes. Pour chaque question : [question, précision, premier pas (niveaux 0 et 1), étape suivante (niveaux 2 et 3)] */
const S = {
 /* lot F6 : textes français dans diagnostic-fr.js et anglais dans diagnostic-en.js (balises data-lang : chacun chargé dans sa langue seulement) */
 get fr(){ return (window.CY_TX || {})['diagFr'] || {}; },
 get en(){ return (window.CY_TX || {})['diag'] || this.fr; }
};
const tr = v => typeof v === 'function' ? (...a) => typo(v(...a)) : Array.isArray(v) ? v.map(tr) : typo(v);
const s = k => tr(S[L()][k]);
const fnName = f => typo(S[L()].fn[f][0]);
const qText = (id, i) => typo(S[L()].q[id][i]);
const lvName = v => v === 'na' ? s('na')[0] : s('lv')[v][0];
const sep = () => L() === 'fr' ? ' : ' : ': ';

/* ---------- état : chargé depuis le navigateur, enregistré à chaque réponse ---------- */
function load(){
  const raw = store.get(KEY, null), st = {answers: {}, org: '', saved: null};
  if (raw && typeof raw === 'object'){
    if (raw.answers && typeof raw.answers === 'object') Q.forEach(q => { const v = raw.answers[q.id]; if (v === 'na' || (Number.isInteger(v) && v >= 0 && v <= 4)) st.answers[q.id] = v; });
    if (typeof raw.org === 'string') st.org = raw.org.slice(0, 80);
    if (typeof raw.saved === 'string') st.saved = raw.saved;
  }
  return st;
}
let ST = load();
function save(){
  ST.saved = new Date().toISOString();
  store.set(KEY, {v: 1, answers: ST.answers, org: ST.org, saved: ST.saved});
  showSaved();
}

/* ---------- calcul ---------- */
function compute(){
  const fns = FN.map(f => {
    const qs = Q.filter(q => q.fn === f), vals = qs.map(q => ST.answers[q.id]).filter(v => v !== undefined && v !== 'na');
    const na = qs.filter(q => ST.answers[q.id] === 'na').length;
    return {id: f, n: qs.length, answered: qs.filter(q => ST.answers[q.id] !== undefined).length, scored: vals.length, na,
      score: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length / 4 * 100) : null};
  });
  const sc = fns.filter(f => f.score !== null), answered = Q.filter(q => ST.answers[q.id] !== undefined).length;
  const overall = sc.length ? Math.round(sc.reduce((a, f) => a + f.score, 0) / sc.length) : null;
  const prio = Q.map((q, i) => ({q, i, v: ST.answers[q.id]})).filter(x => typeof x.v === 'number')
    .sort((a, b) => a.v - b.v || b.q.w - a.q.w || a.i - b.i).slice(0, 3);
  const na = Q.filter(q => ST.answers[q.id] === 'na').length;
  return {fns, overall, answered, na, prio, total: Q.length};
}
const band = v => v < 25 ? 0 : v < 50 ? 1 : v < 75 ? 2 : 3;
const bandCls = v => v === null ? 'c0' : ['c4', 'c3', 'c2', 'c1'][band(v)];
const stepFor = x => x.v >= 4 ? s('keep') : qText(x.q.id, x.v <= 1 ? 2 : 3);

/* ---------- radar en SVG (couleurs du thème) ---------- */
const RX = 180, RY = 150, RR = 92;
const ang = i => (-90 + i * 60) * Math.PI / 180;
const pt = (i, r) => [RX + r * Math.cos(ang(i)), RY + r * Math.sin(ang(i))];
const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
let CUR = null, ANIM = 0;
function radar(){
  const rings = [.25, .5, .75, 1].map(k => `<polygon class="dg-ring${k === 1 ? ' out' : ''}" points="${FN.map((f, i) => P(...pt(i, RR * k))).join(' ')}"/>`).join('');
  const axes = FN.map((f, i) => { const [x, y] = pt(i, RR); return `<line class="dg-axis" x1="${RX}" y1="${RY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  const lbls = FN.map((f, i) => {
    const [x, y] = pt(i, RR + 20), c = Math.cos(ang(i)), anchor = Math.abs(c) < .2 ? 'middle' : c > 0 ? 'start' : 'end';
    const dy = i === 0 ? -14 : i === 3 ? 10 : -3;
    return `<text class="dg-lbl" x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}"><tspan>${esc(fnName(f))}</tspan><tspan class="dg-lbl2" x="${x.toFixed(1)}" dy="15" data-sc="${f}">—</tspan></text>`;
  }).join('');
  return `<svg class="dg-radar" viewBox="0 0 360 300" role="img" aria-labelledby="dg-radar-t"><title id="dg-radar-t"></title><g aria-hidden="true">${rings}${axes}<polygon class="dg-area" points=""/>${FN.map(f => `<circle class="dg-pt" r="4.5" data-pt="${f}"/>`).join('')}${lbls}</g></svg>`;
}
function setRadar(vals){
  const svg = document.querySelector('.dg-radar'); if (!svg) return;
  const ps = vals.map((v, i) => pt(i, RR * Math.max(0, v) / 100));
  svg.querySelector('.dg-area').setAttribute('points', ps.map(p => P(...p)).join(' '));
  FN.forEach((f, i) => { const c = svg.querySelector(`[data-pt="${f}"]`); c.setAttribute('cx', ps[i][0].toFixed(1)); c.setAttribute('cy', ps[i][1].toFixed(1)); });
}
function drawRadar(r, animate){
  const svg = document.querySelector('.dg-radar'); if (!svg) return;
  const target = r.fns.map(f => f.score ?? 0);
  r.fns.forEach(f => { const el = svg.querySelector(`[data-sc="${f.id}"]`); el.textContent = f.score === null ? '—' : String(f.score); });
  FN.forEach((f, i) => svg.querySelector(`[data-pt="${f}"]`).classList.toggle('empty', r.fns[i].score === null));
  svg.querySelector('title').textContent = s('chartAria')(r.fns.map(f => `${fnName(f.id)}${sep()}${f.score === null ? s('noScore') : f.score + ' / 100'}`).join(', '));
  cancelAnimationFrame(ANIM);
  if (!animate || calm() || !CUR){ CUR = target; setRadar(CUR); return; }
  const from = CUR.slice(), t0 = performance.now(), d = 520;
  const step = now => {
    const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3);
    CUR = from.map((v, i) => v + (target[i] - v) * e); setRadar(CUR);
    if (p < 1 && document.body.contains(svg)) ANIM = requestAnimationFrame(step);
  };
  ANIM = requestAnimationFrame(step);
}

/* ---------- page ---------- */
function question(q, k){
  const T = S[L()].q[q.id], v = ST.answers[q.id], name = 'dg-' + q.id;
  const opt = (val, i) => {
    const lbl = val === 'na' ? s('na')[0] : s('lv')[val][0], id = `${name}-${val}`;
    return `<label class="dg-opt${val === 'na' ? ' na' : ''}" for="${id}"><input type="radio" id="${id}" name="${name}" value="${val}" data-q="${q.id}"${v === val ? ' checked' : ''}${k === 1 && val === 0 ? ' data-t6-main' : ''} aria-describedby="dg-lv-${val}"><span class="dg-o"><b aria-hidden="true">${val === 'na' ? '–' : val}</b><span>${esc(lbl)}</span></span></label>`;
  };
  /* lot F6 : le repère « bon niveau » suit les réponses (toujours relié par aria-describedby) : la première réponse reste dans le premier écran mobile */
  return `<fieldset class="dg-q" id="dg-q-${q.id}" aria-describedby="dg-h-${q.id}"><legend><span class="dg-qn mono">${s('qW')} ${k}</span><span class="dg-qt">${esc(typo(T[0]))}</span></legend>
   <div class="dg-opts">${LEVELS.map(opt).join('')}${opt('na')}</div>
   <p class="dg-hint" id="dg-h-${q.id}"><span class="dg-ref mono" title="NIST CSF 2.0">${q.ref}</span> ${esc(typo(T[1]))}</p>
   <p class="dg-cur" data-cur="${q.id}" aria-hidden="true">${curText(q.id)}</p></fieldset>`;
}
function curText(id){
  const v = ST.answers[id]; if (v === undefined) return '';
  const d = v === 'na' ? s('na') : s('lv')[v];
  return `<b>${esc(s('sel'))}${sep()}${v === 'na' ? '' : v + ' · '}${esc(d[0])}</b> — ${esc(d[1])}`;
}
/* lot F6 : gabarit unique (v2/outil.js) : questions, puis verdict (bande du score, mot + icône), radar et priorités ; calcul inchangé.
   « Et après ? » devient « Que faire maintenant » (le lien de contact de cette page est retiré : la page Contact reste dans le pied de page) */
const F6 = {
 fr: {todo: [['Commencez par vos trois priorités : les pratiques au niveau le plus bas qui réduisent le plus le risque.'],
   ['Notez les risques liés à vos fonctions les plus faibles dans le registre des risques, et traitez-les dans l’ordre.', '#outil-risques', 'Ouvrir le registre des risques'],
   ['Refaites ce diagnostic dans quelques mois pour mesurer vos progrès : vos réponses restent dans ce navigateur.']]},
 en: {todo: [['Start with your top three priorities: the practices at the lowest level that cut the risk the most.'],
   ['Note the risks linked to your weakest functions in the risk register, and handle them in order.', '#outil-risques', 'Open the risk register'],
   ['Retake this self-assessment in a few months to measure your progress: your answers stay in this browser.']]}
};
const f6 = k => F6[L() === 'en' ? 'en' : 'fr'][k];
function view(){
  const lv = s('lv'), na = s('na');
  let k = 0;
  const sections = FN.map(f => {
    const F = S[L()].fn[f], qs = Q.filter(q => q.fn === f);
    return `<section class="dg-fn" id="dg-f-${f}" aria-labelledby="dg-fh-${f}"><div class="dg-fh"><span class="dg-code mono" aria-hidden="true">${f.toUpperCase()}</span><div><h3 id="dg-fh-${f}" tabindex="-1">${esc(typo(F[0]))}${F[1] ? ` <small lang="en">${F[1]}</small>` : ''}</h3><p class="muted">${esc(typo(F[2]))}</p></div></div>${qs.map(q => question(q, ++k)).join('')}</section>`;
  }).join('');
  return CY.tpage('outil-diagnostic', esc(s('T')), esc(s('Lead')), [
  `<h3 id="dg-disc-h">${esc(s('disclaimerT'))}</h3><p>${esc(s('disclaimer'))}</p>
   <h3>${esc(s('scaleT'))}</h3><dl class="dg-scale">${lv.map((x, i) => `<div><dt><b class="mono">${i}</b> ${esc(x[0])}</dt><dd id="dg-lv-${i}">${esc(x[1])}</dd></div>`).join('')}<div><dt><b class="mono">–</b> ${esc(na[0])}</dt><dd id="dg-lv-na">${esc(na[1])}</dd></div></dl>
   <details class="dg-how"><summary>${esc(s('howT'))}</summary><div class="dg-how-b"><ul>${s('how').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></details>`,
  `<div class="dg-wrap"><p class="dg-sr" id="dg-live" role="status" aria-live="polite"></p>
   <div class="dg-qs">${sections}</div>
   <div class="panelbox dg-start">
    <p class="dg-local"><span class="dg-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>${esc(s('local'))}</p>
    ${CY.tavance(`<label class="dg-org" for="dg-org">${esc(s('org'))}<input id="dg-org" type="text" maxlength="80" autocomplete="organization" placeholder="${esc(s('orgPh'))}" value="${esc(ST.org)}" aria-describedby="dg-org-h"></label>
    <p class="note" id="dg-org-h">${esc(s('orgHint'))}</p>`)}
    <div class="dg-prog"><span class="dg-bar" aria-hidden="true"><i id="dg-bar"></i></span><span class="dg-prog-t mono" id="dg-prog"></span></div>
    <p class="note" id="dg-saved"></p>
    <div class="btns"><a class="btn alt" href="#dg-res" id="dg-to-res">${esc(s('toResults'))}</a><button type="button" class="alt" id="dg-clear">${esc(s('clear'))}</button></div>
    <div class="dg-confirm" id="dg-confirm" hidden><p id="dg-confirm-q">${esc(s('clearQ'))}</p><div class="btns"><button type="button" class="dg-danger" id="dg-clear-yes" aria-describedby="dg-confirm-q">${esc(s('clearYes'))}</button><button type="button" class="alt" id="dg-clear-no">${esc(s('clearNo'))}</button></div></div>
   </div>
   </div>`,
  '',
  `<div class="dg-wrap"><div class="dg-aside" id="dg-res" tabindex="-1" aria-label="${esc(s('resT'))}">
    <div class="panelbox dg-res">
     <div class="dg-overall"><p class="dg-big"><span class="dg-sr">${esc(s('overallT'))}${sep()}</span><b id="dg-score">—</b> <span class="muted">${esc(s('outOf'))}</span></p><div><span class="pill c0" id="dg-band"></span><p class="note" id="dg-basis"></p></div></div>
     <h3 class="dg-h3">${esc(s('chartT'))}</h3>
     ${radar()}
     <ul class="dg-fns" id="dg-fns">${FN.map(f => `<li><button type="button" class="dg-jump" data-jump="${f}"><span class="dg-fnn">${esc(fnName(f))}</span><span class="dg-mbar" aria-hidden="true"><i data-bar="${f}"></i></span><span class="dg-fns-s mono" data-fs="${f}"></span><span class="dg-sr" data-fsr="${f}"></span></button></li>`).join('')}</ul>
    </div>
   </div>
  <section class="dg-after" aria-labelledby="dg-prio-h">
   <h3 id="dg-prio-h">${esc(s('prioT'))}</h3><p class="muted">${esc(s('prioL'))}</p>
   <ol class="dg-prio" id="dg-prio"></ol>
   <div class="dg-two">
    <div class="panelbox"><h3>${esc(s('sumT'))}</h3><div id="dg-sum"></div></div>
    <div class="panelbox"><h3>${esc(s('keepT'))}</h3><p class="note">${esc(s('keepL'))}</p><div class="btns"><button type="button" class="glowb" id="dg-json">${esc(s('json'))}</button><button type="button" class="alt" id="dg-print">${esc(s('print'))}</button></div><p class="note" id="dg-file" role="status" aria-live="polite"></p></div>
   </div>
  </section>
  <section class="dg-report" id="dg-report" aria-hidden="true"></section></div>`,
  `<div class="box"><span class="kicker">${esc(s('lessons'))}</span><ul>${s('lessonsL').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`], {intro: s('intro'), todo: f6('todo')});
}

/* ---------- mise à jour des résultats ---------- */
function showSaved(){
  const el = $('#dg-saved'); if (!el) return;
  el.textContent = ST.saved && Object.keys(ST.answers).length ? s('saved')(new Date(ST.saved).toLocaleTimeString(L() === 'en' ? 'en-GB' : 'fr-FR', {hour: '2-digit', minute: '2-digit'})) : s('notSaved');
}
function update(animate){
  const r = compute();
  $('#dg-prog').textContent = s('progress')(r.answered, r.total);
  $('#dg-bar').style.width = (r.answered / r.total * 100) + '%';
  showSaved();
  const sc = $('#dg-score'), bd = $('#dg-band');
  sc.textContent = r.overall === null ? '—' : r.overall;
  bd.className = 'pill ' + bandCls(r.overall);
  bd.hidden = r.overall === null;
  bd.textContent = r.overall === null ? '' : s('bands')[band(r.overall)][0];
  $('#dg-basis').textContent = r.overall === null ? s('noAns') : r.answered < r.total ? s('provisional')(r.answered, r.total) : s('complete')(r.total);
  if (r.overall === null) CY.tverdict('vide', esc(s('resT')), esc(s('noAns')));
  else { const k = band(r.overall); CY.tverdict(['bad', 'warn', 'ok', 'ok'][k], esc(s('bands')[k][0]) + ` · ${r.overall} / 100`, esc(s('bands')[k][1]) + ' ' + esc(r.answered < r.total ? s('provisional')(r.answered, r.total) : s('complete')(r.total))); }
  r.fns.forEach(f => {
    const bar = document.querySelector(`[data-bar="${f.id}"]`);
    bar.style.width = (f.score ?? 0) + '%'; bar.className = bandCls(f.score);
    document.querySelector(`[data-fs="${f.id}"]`).textContent = f.score === null ? '—' : f.score;
    document.querySelector(`[data-fsr="${f.id}"]`).textContent = `${sep()}${f.score === null ? s('noScore') : f.score + ' / 100'}, ${s('answered')(f.answered, f.n)}. ${s('jump')(fnName(f.id))}`;
  });
  drawRadar(r, animate);
  /* priorités */
  const pl = $('#dg-prio');
  if (!r.prio.length) pl.innerHTML = `<li class="dg-empty panelbox"><p>${esc(r.answered ? s('prioAllNA') : s('prioNone'))}</p></li>`;
  else pl.innerHTML = r.prio.map((x, i) => `<li class="panelbox dg-p"><div class="dg-p-h"><span class="dg-p-n mono">${esc(s('prioN')(i + 1))}</span><span class="dg-ref mono">${x.q.ref}</span><span class="dg-p-f">${esc(fnName(x.q.fn))}</span></div>
     <p class="dg-p-q">${esc(qText(x.q.id, 0))}</p>
     <p class="dg-p-lv"><span class="pill ${['c4', 'c3', 'c2', 'c1', 'c1'][x.v]}">${esc(s('now'))}${sep()}${x.v} · ${esc(lvName(x.v))}</span>${x.v < 4 ? `<span class="dg-arrow" aria-hidden="true">→</span><span class="pill c0">${esc(s('target'))}${sep()}${x.v + 1} · ${esc(lvName(x.v + 1))}</span>` : ''}</p>
     <p class="dg-p-s"><b>${esc(s('stepW'))}${sep()}</b>${esc(stepFor(x))}</p>
     <a class="link-arrow" href="#dg-q-${x.q.id}" data-goq="${x.q.id}">${esc(s('qW'))} ${Q.indexOf(x.q) + 1} <span class="arrow" aria-hidden="true">→</span></a></li>`).join('');
  /* synthèse */
  const out = [];
  if (r.overall === null) out.push(`<p>${esc(s('noAns'))}</p>`);
  else {
    out.push(`<p><b>${esc(s('bands')[band(r.overall)][0])}</b>${sep()}${esc(s('bands')[band(r.overall)][1])}</p>`);
    const sc2 = r.fns.filter(f => f.score !== null), best = sc2.reduce((a, f) => f.score > a.score ? f : a), worst = sc2.reduce((a, f) => f.score < a.score ? f : a);
    const li = [];
    if (sc2.length > 1 && best.score !== worst.score){ li.push(s('best')(fnName(best.id), best.score)); li.push(s('worst')(fnName(worst.id), worst.score)); }
    const miss = r.fns.filter(f => f.answered === 0).map(f => fnName(f.id));
    if (miss.length) li.push(s('missing')(miss.join(', ')));
    if (r.na) li.push(s('naCount')(r.na));
    if (li.length) out.push(`<ul>${li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
  }
  $('#dg-sum').innerHTML = out.join('');
  return r;
}
let LIVE_T = 0;
function announce(r){
  clearTimeout(LIVE_T);
  LIVE_T = setTimeout(() => { const el = $('#dg-live'); if (el && r.overall !== null) el.textContent = s('ann')(r.overall, r.answered, r.total); }, 700);
}

/* ---------- export JSON (Blob local) et rapport imprimable ---------- */
const today = () => new Date().toISOString().slice(0, 10);
function exportData(){
  const r = compute();
  return {
    tool: s('T'), framework: 'NIST Cybersecurity Framework (CSF) 2.0', generated: new Date().toISOString(), language: L(),
    organisation: ST.org || null, disclaimer: s('disclaimer'),
    scale: LEVELS.map(v => ({value: v, label: s('lv')[v][0], description: s('lv')[v][1]})).concat([{value: 'na', label: s('na')[0], description: s('na')[1]}]),
    overall: {score: r.overall, label: r.overall === null ? null : s('bands')[band(r.overall)][0], answered: r.answered, notApplicable: r.na, questions: r.total},
    functions: r.fns.map(f => ({id: f.id.toUpperCase(), name: fnName(f.id), score: f.score, answered: f.answered, questions: f.n, notApplicable: f.na})),
    priorities: r.prio.map((x, i) => ({rank: i + 1, question: x.q.id, category: x.q.ref, function: fnName(x.q.fn), level: x.v, nextStep: stepFor(x)})),
    answers: Q.map((q, i) => { const v = ST.answers[q.id]; return {n: i + 1, id: q.id, function: q.fn.toUpperCase(), category: q.ref, question: qText(q.id, 0), value: v === undefined ? null : v, label: v === undefined ? null : lvName(v)}; })
  };
}
function download(){
  const name = `autodiagnostic-csf-2.0-${today()}.json`;
  const blob = new Blob([JSON.stringify(exportData(), null, 2) + '\n'], {type: 'application/json'});
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; a.hidden = true;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  const el = $('#dg-file'); if (el){ el.textContent = ''; setTimeout(() => { el.textContent = s('jsonDone')(name); }, 60); }
}
function buildReport(){
  const el = $('#dg-report'); if (!el) return;
  const r = compute(), d = new Date().toLocaleDateString(L() === 'en' ? 'en-GB' : 'fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});
  const svg = document.querySelector('.dg-radar');
  const fc = s('repFnCols'), ac = s('repCols');
  el.innerHTML = `<h1>${esc(s('repT'))}</h1>
   <p class="dg-r-meta">${ST.org ? `<span>${esc(s('repOrg'))}${sep()}<b>${esc(ST.org)}</b></span>` : ''}<span>${esc(s('repDate'))}${sep()}${esc(d)}</span></p>
   <p class="dg-r-disc">${esc(s('disclaimer'))}</p>
   <div class="dg-r-top"><div><p class="dg-r-score">${esc(s('overallT'))}${sep()}<b>${r.overall === null ? '—' : r.overall}</b> / 100</p>
    ${r.overall === null ? '' : `<p><b>${esc(s('bands')[band(r.overall)][0])}</b>${sep()}${esc(s('bands')[band(r.overall)][1])}</p><p>${esc(r.answered < r.total ? s('provisional')(r.answered, r.total) : s('complete')(r.total))}</p>`}
    <table><thead><tr>${fc.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.fns.map(f => `<tr><td>${esc(fnName(f.id))} <small>(${f.id.toUpperCase()})</small></td><td>${f.score === null ? '—' : f.score + ' / 100'}</td><td>${f.answered} / ${f.n}</td></tr>`).join('')}</tbody></table></div>
    ${svg ? `<div class="dg-r-chart">${svg.outerHTML.replace(' role="img" aria-labelledby="dg-radar-t"', ' aria-hidden="true"').replace(/<title[^>]*>.*?<\/title>/, '')}</div>` : ''}</div>
   <h2>${esc(s('prioT'))}</h2>
   ${r.prio.length ? `<ol>${r.prio.map(x => `<li><b>${x.q.ref} · ${esc(fnName(x.q.fn))}</b> (${esc(s('now'))}${sep()}${x.v} · ${esc(lvName(x.v))})<br>${esc(qText(x.q.id, 0))}<br><i>${esc(s('stepW'))}${sep()}</i>${esc(stepFor(x))}</li>`).join('')}</ol>` : `<p>${esc(s('prioNone'))}</p>`}
   <h2>${esc(s('repAns'))}</h2>
   <table class="dg-r-ans"><thead><tr>${ac.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${Q.map((q, i) => { const v = ST.answers[q.id]; return `<tr><td>${i + 1}. ${q.ref}</td><td>${esc(qText(q.id, 0))}</td><td>${v === undefined ? esc(s('unanswered')) : (v === 'na' ? '' : v + ' · ') + esc(lvName(v))}</td></tr>`; }).join('')}</tbody></table>
   <p class="dg-r-foot">${esc(s('repFoot'))}</p>`;
}
const onBeforePrint = () => { if ($('#dg-report')) buildReport(); };
window.addEventListener('beforeprint', onBeforePrint);

/* ---------- interactions ---------- */
function goTo(el, focusEl){
  if (!el) return;
  el.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'});
  (focusEl || el).focus({preventScroll: true});
}
function init(){
  CUR = null;
  update(false);
  const qs = document.querySelector('.dg-qs');
  qs.addEventListener('change', e => {
    const inp = e.target.closest('input[type=radio][data-q]'); if (!inp) return;
    const id = inp.dataset.q, v = inp.value === 'na' ? 'na' : +inp.value;
    ST.answers[id] = v; save();
    const cur = document.querySelector(`[data-cur="${id}"]`); if (cur) cur.innerHTML = curText(id);
    announce(update(true));
  });
  const org = $('#dg-org');
  org.addEventListener('input', () => { ST.org = org.value.slice(0, 80); save(); });
  $('#dg-to-res').addEventListener('click', e => { e.preventDefault(); goTo($('#dg-res')); });
  $('#dg-fns').addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) goTo($('#dg-f-' + b.dataset.jump), $('#dg-fh-' + b.dataset.jump)); });
  $('#dg-prio').addEventListener('click', e => {
    const a = e.target.closest('[data-goq]'); if (!a) return;
    e.preventDefault();
    const fs = $('#dg-q-' + a.dataset.goq), sel = fs.querySelector('input:checked') || fs.querySelector('input');
    goTo(fs, sel);
  });
  const conf = $('#dg-confirm'), clr = $('#dg-clear');
  const closeConf = back => { conf.hidden = true; clr.setAttribute('aria-expanded', 'false'); if (back) clr.focus(); };
  clr.setAttribute('aria-expanded', 'false'); clr.setAttribute('aria-controls', 'dg-confirm');
  clr.addEventListener('click', () => { conf.hidden = false; clr.setAttribute('aria-expanded', 'true'); $('#dg-clear-yes').focus(); });
  $('#dg-clear-no').addEventListener('click', () => closeConf(true));
  conf.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.preventDefault(); closeConf(true); } });
  $('#dg-clear-yes').addEventListener('click', () => {
    ST = {answers: {}, org: '', saved: null};
    try { localStorage.removeItem(KEY); } catch(e){}
    document.querySelectorAll('.dg-qs input[type=radio]').forEach(i => { i.checked = false; });
    document.querySelectorAll('[data-cur]').forEach(p => { p.innerHTML = ''; });
    org.value = ''; $('#dg-file').textContent = '';
    closeConf(true);
    update(true);
    const el = $('#dg-live'); el.textContent = ''; setTimeout(() => { el.textContent = s('cleared'); }, 60);
  });
  $('#dg-json').addEventListener('click', download);
  $('#dg-print').addEventListener('click', () => { buildReport(); window.print(); });
  /* « Prendre contact » : seul le type de besoin est présélectionné dans le formulaire, aucune donnée du diagnostic ne suit */
}
CY.route('outil-diagnostic', view, init);
})();

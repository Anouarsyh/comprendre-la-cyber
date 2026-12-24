/* =========================================================
   Plan de réponse à incident express (pédagogique, 100 % local).
   Treize questions en quatre étapes (organisation, contacts,
   outils essentiels, protections) produisent un plan d’une page :
   la première heure, qui appelle qui, qui prévenir et quand,
   et les points faibles à traiter en priorité.
   Les réponses restent dans le navigateur (localStorage, clé cyber-plan) ;
   l’impression passe par window.print(), la copie par le presse-papiers.
   Aucune requête réseau. Textes propres au site, sans valeur de conseil juridique.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, store} = CY;
const L = () => CY.LANG;
/* typographie française : espace insécable avant « : ; ! ? » et à l’intérieur des guillemets */
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ') : x;
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'cyber-plan';
const NSTEP = 4;

/* Champs : étape (st), type, options. Les rôles sont des fonctions, jamais des noms ; les numéros sont facultatifs. */
const F = [
  {id: 'org', st: 0, ty: 'text'},
  {id: 'size', st: 0, ty: 'radio', req: 1, o: ['s1', 's2', 's3', 's4']},
  {id: 'sector', st: 0, ty: 'select', req: 1, o: ['com', 'svc', 'sante', 'ind', 'btp', 'hcr', 'reg', 'asso', 'trans', 'autre']},
  {id: 'remote', st: 0, ty: 'radio', req: 1, o: ['yes', 'no']},
  {id: 'it', st: 1, ty: 'radio', req: 1, o: ['int', 'ext', 'both', 'none']},
  {id: 'itRole', st: 1, ty: 'role', phone: 'itPhone'},
  {id: 'decider', st: 1, ty: 'role', phone: 'decPhone'},
  {id: 'assets', st: 2, ty: 'check', req: 1, o: ['mail', 'compta', 'clients', 'site', 'prod', 'files', 'apps', 'bank', 'mobile']},
  {id: 'sensitive', st: 2, ty: 'radio', req: 1, o: ['yes', 'no', 'unk']},
  {id: 'downtime', st: 2, ty: 'radio', req: 1, o: ['h', 'd', 'w']},
  {id: 'backup', st: 3, ty: 'radio', req: 1, o: ['yes', 'no', 'unk']},
  {id: 'mfa', st: 3, ty: 'radio', req: 1, o: ['all', 'some', 'no', 'unk']},
  {id: 'insur', st: 3, ty: 'radio', req: 1, o: ['yes', 'no', 'unk']},
  {id: 'contract', st: 3, ty: 'radio', req: 1, o: ['yes', 'no', 'unk', 'na']}
];
const PHONES = ['itPhone', 'decPhone'];
const NQ = F.filter(f => f.id !== 'org').length;
const PHONE_OK = v => !v || (/^[+0-9 ().\/-]{0,25}$/.test(v) && (v.match(/\d/g) || []).length >= 3);

const S = {
 /* lot F6 : textes français dans tool-plan-fr.js et anglais dans tool-plan-en.js (balises data-lang : chacun chargé dans sa langue seulement) */
 get fr(){ return (window.CY_TX || {})['planFr'] || {}; },
 get en(){ return (window.CY_TX || {})['plan'] || this.fr; }
};
const tr = v => typeof v === 'function' ? (...a) => typo(v(...a)) : Array.isArray(v) ? v.map(tr) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tr(x)])) : typo(v);
const s = k => tr(S[L()][k]);
const sep = () => L() === 'fr' ? ' : ' : ': ';

/* ---------- état : chargé depuis le navigateur, enregistré à chaque réponse ---------- */
const blank = () => ({a: {assets: []}, step: 0, done: false, saved: null});
function load(){
  const raw = store.get(KEY, null), st = blank();
  if (!raw || typeof raw !== 'object' || !raw.a || typeof raw.a !== 'object') return st;
  F.forEach(f => {
    const v = raw.a[f.id];
    if (f.ty === 'check'){ if (Array.isArray(v)) st.a.assets = v.filter(x => f.o.includes(x)); }
    else if (f.o){ if (f.o.includes(v)) st.a[f.id] = v; }
    else if (typeof v === 'string') st.a[f.id] = v.slice(0, 80);
  });
  PHONES.forEach(p => { const v = raw.a[p]; if (typeof v === 'string') st.a[p] = v.slice(0, 25); });
  if (Number.isInteger(raw.step) && raw.step >= 0 && raw.step < NSTEP) st.step = raw.step;
  st.done = raw.done === true;
  if (typeof raw.saved === 'string') st.saved = raw.saved;
  return st;
}
let ST = load();
function save(){ ST.saved = new Date().toISOString(); store.set(KEY, ST); }

/* ---------- formulaire ---------- */
const qLabel = id => s('q')[id][0];
const reqMark = () => `<span class="pl-req">(${esc(s('req'))})</span>`;
function hint(id, txt){ return txt ? `<p class="pl-hint" id="pl-h-${id}">${esc(txt)}</p>` : ''; }
function phoneField(p){
  const v = ST.a[p] || '';
  return `<div class="pl-phone"><label for="pl-${p}">${esc(qLabel(p))} <span class="pl-optl">(${esc(s('opt'))})</span></label>
   <input id="pl-${p}" name="${p}" type="tel" inputmode="tel" autocomplete="off" maxlength="25" value="${esc(v)}" aria-describedby="pl-phone-note pl-e-${p}">
   <p class="pl-ferr" id="pl-e-${p}"></p></div>`;
}
function field(f){
  const Q = s('q')[f.id], O = s('o')[f.id], cur = ST.a[f.id];
  const desc = [Q[1] ? `pl-h-${f.id}` : '', `pl-e-${f.id}`].filter(Boolean).join(' ');
  if (f.ty === 'text') return `<div class="pl-q pl-q-text"><label for="pl-${f.id}">${esc(Q[0])} <span class="pl-optl">(${esc(s('opt'))})</span></label>
   <input id="pl-${f.id}" name="${f.id}" type="text" maxlength="80" autocomplete="organization" placeholder="${esc(Q[2])}" value="${esc(cur || '')}" aria-describedby="${desc}">${hint(f.id, Q[1])}<p class="pl-ferr" id="pl-e-${f.id}"></p></div>`;
  if (f.ty === 'role') return `<div class="pl-q pl-q-role"><label for="pl-${f.id}">${esc(Q[0])}</label>
   <input id="pl-${f.id}" name="${f.id}" type="text" maxlength="80" autocomplete="off" placeholder="${esc(Q[1])}" value="${esc(cur || '')}" aria-describedby="pl-roles-note">
   ${phoneField(f.phone)}</div>`;
  if (f.ty === 'select') return `<div class="pl-q pl-q-select"><label for="pl-${f.id}">${esc(Q[0])} ${reqMark()}</label>
   <select id="pl-${f.id}" name="${f.id}" aria-describedby="${desc}" required><option value="">${esc(s('pick'))}</option>${f.o.map(o => `<option value="${o}"${cur === o ? ' selected' : ''}>${esc(O[o])}</option>`).join('')}</select>${hint(f.id, Q[1])}<p class="pl-ferr" id="pl-e-${f.id}"></p></div>`;
  const multi = f.ty === 'check';
  return `<fieldset class="pl-q pl-fs${multi ? ' pl-multi' : ''}" id="pl-q-${f.id}" aria-describedby="${desc}"><legend>${esc(Q[0])} ${reqMark()}</legend>${hint(f.id, Q[1])}
   <div class="pl-opts">${f.o.map(o => { const on = multi ? (ST.a.assets || []).includes(o) : cur === o; return `<label class="pl-opt"><input type="${multi ? 'checkbox' : 'radio'}" name="${f.id}" value="${o}"${on ? ' checked' : ''}><span>${esc(O[o])}</span></label>`; }).join('')}</div>
   <p class="pl-ferr" id="pl-e-${f.id}"></p></fieldset>`;
}
function stepHTML(i){
  const fs = F.filter(f => f.st === i);
  const notes = i === 1 ? `<p class="pl-hint" id="pl-roles-note">${esc(s('stepLead')[1])}</p><p class="pl-phone-note" id="pl-phone-note"><span class="pl-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>${esc(s('phoneHint'))}</p>` : `<p class="pl-hint">${esc(s('stepLead')[i])}</p>`;
  return `<section class="pl-step" id="pl-step-${i}" data-step="${i}" aria-labelledby="pl-sh-${i}"${ST.step === i ? '' : ' hidden'}>
   <h3 id="pl-sh-${i}" tabindex="-1"><span class="pl-sn mono" aria-hidden="true">0${i + 1}</span>${esc(s('steps')[i])}</h3>${notes}
   ${fs.map(field).join('')}</section>`;
}
/* lot F6 : gabarit unique (v2/outil.js) : questions en 4 étapes, puis verdict (plan prêt, et ses points faibles urgents : mot + icône),
   le plan d'une page ; questions, plan et stockage inchangés */
const F6 = {
 fr: {wait: 'Plan pas encore généré', waitS: 'Répondez aux quatre étapes : le plan d’une page s’affichera ici.', ok: 'Plan prêt', warn: n => `Plan prêt · ${n} point${n > 1 ? 's' : ''} faible${n > 1 ? 's' : ''} urgent${n > 1 ? 's' : ''}`,
  s: n => n ? `Votre plan d’une page est prêt. Traitez d’abord ${n > 1 ? 'les points faibles de priorité 1' : 'le point faible de priorité 1'}, en bas du plan.` : 'Votre plan d’une page est prêt. Imprimez-le et gardez-le hors de l’ordinateur.',
  todo: [['Imprimez le plan et gardez-le sur papier, avec les numéros : pendant une attaque, l’ordinateur peut être inutilisable.'], ['Testez-le une fois par an par un exercice de trente minutes, avec les personnes qui y sont nommées.'],
   ['Préparez la première heure d’un compte piraté avec les mêmes réflexes.', '#article-compte-pirate-premiere-heure', 'Lire : compte piraté, la première heure']]},
 en: {wait: 'No plan yet', waitS: 'Answer the four steps: your one-page plan will appear here.', ok: 'Plan ready', warn: n => `Plan ready · ${n} urgent weak point${n === 1 ? '' : 's'}`,
  s: n => n ? `Your one-page plan is ready. Deal first with the priority 1 weak point${n === 1 ? '' : 's'} at the bottom of the plan.` : 'Your one-page plan is ready. Print it and keep it away from the computer.',
  todo: [['Print the plan and keep it on paper, with the phone numbers: during an attack the computer may be unusable.'], ['Test it once a year with a thirty-minute exercise, with the people named in it.'],
   ['Prepare the first hour of a hacked account with the same reflexes.', '#article-compte-pirate-premiere-heure', 'Read: hacked account, the first hour']]}
};
const f6 = k => F6[L() === 'en' ? 'en' : 'fr'][k];
function view(){
  const lock = '<span class="pl-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>';
  return CY.tpage('outil-plan', esc(s('T')), esc(s('Lead')), [
  `<h3 id="pl-disc-h">${esc(s('discT'))}</h3><p class="pl-disc1">${esc(s('disc'))}</p><p>${esc(s('discMore'))}</p>`,
  `<div class="pl-wrap"><p class="pl-sr" id="pl-live" role="status" aria-live="polite"></p>
  <div class="pl-form-wrap panelbox">
   <div class="pl-prog">
    <p class="pl-prog-t" id="pl-prog"></p>
    <span class="pl-bar" aria-hidden="true"><i id="pl-bar"></i></span>
    <ol class="pl-steps" id="pl-steps" aria-label="${esc(s('stepsLbl'))}">${s('steps').map((n, i) => `<li data-si="${i}"><span class="pl-dot mono" aria-hidden="true">${i + 1}</span><span class="pl-sl">${esc(n)}</span><span class="pl-sr" data-sst="${i}"></span></li>`).join('')}</ol>
   </div>
   <form id="pl-form" novalidate>
    <div class="pl-err" id="pl-err" role="alert"></div>
    ${[0, 1, 2, 3].map(stepHTML).join('')}
    <div class="pl-nav btns c-t6-bar"><button type="button" class="alt" id="pl-prev">${esc(s('prev'))}</button><button type="submit" class="glowb" id="pl-next" data-t6-main>${esc(s('next'))}</button></div>
   </form>
  </div>
  <div class="panelbox pl-start">
    <p class="pl-local">${lock}${esc(s('local'))}</p>
    <p class="note" id="pl-saved"></p>
    <div class="btns"><button type="button" class="alt" id="pl-clear" aria-expanded="false" aria-controls="pl-confirm">${esc(s('clear'))}</button></div>
    <div class="pl-confirm" id="pl-confirm" hidden><p id="pl-confirm-q">${esc(s('clearQ'))}</p><div class="btns"><button type="button" class="pl-danger" id="pl-clear-yes" aria-describedby="pl-confirm-q">${esc(s('clearYes'))}</button><button type="button" class="alt" id="pl-clear-no">${esc(s('clearNo'))}</button></div></div>
  </div></div>`,
  '',
  `<div class="pl-wrap"><section class="pl-plan" id="pl-plan" aria-labelledby="pl-plan-h"${ST.done ? '' : ' hidden'}>
   <div class="pl-plan-h"><div><span class="kicker">${esc(s('planK'))}</span><h3 id="pl-plan-h" tabindex="-1">${esc(s('planT'))}</h3><p class="muted">${esc(s('planL'))}</p></div>
    <div class="pl-actions btns"><button type="button" class="glowb" id="pl-print">${esc(s('print'))}</button><button type="button" class="alt" id="pl-copy">${esc(s('copy'))}</button><button type="button" class="alt" id="pl-edit">${esc(s('edit'))}</button></div></div>
   <p class="note pl-copy-st" id="pl-copy-st" role="status" aria-live="polite"></p>
   <div class="pl-doc" id="pl-doc"></div>
  </section></div>`,
  `<div class="box pl-lessons"><span class="kicker">${esc(s('lessons'))}</span><ul>${s('lessonsL').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
   <div class="btns"><a class="btn alt" href="#article-sauvegarde-rancongiciel">${esc(s('readBak'))}</a><a class="btn alt" href="#outil-diagnostic">${esc(s('diag'))}</a></div></div>`], {intro: s('intro'), todo: f6('todo')});
}
function planVerdict(){
  if (!ST.done){ CY.tverdict('vide', f6('wait'), f6('waitS')); return; }
  const n = buildPlan().gaps.filter(g => g.p === 1).length;
  CY.tverdict(n ? 'warn' : 'ok', n ? f6('warn')(n) : f6('ok'), f6('s')(n));
}

/* ---------- plan : données, puis HTML et texte ---------- */
const roleIt = () => (ST.a.itRole || '').trim() || s('defIt')[ST.a.it || 'int'];
const roleDec = () => (ST.a.decider || '').trim() || s('defDecider');
const has = x => (ST.a.assets || []).includes(x);
function buildPlan(){
  const A = ST.a, fr = L() === 'fr', T = s('first'), C = s('chain'), N = s('notify'), G = s('gaps');
  const it = {t: roleIt(), ph: (A.itPhone || '').trim()}, dec = {t: roleDec(), ph: (A.decPhone || '').trim()};
  const noIt = A.it === 'none' && !(A.itRole || '').trim();
  /* 1. première heure */
  const first = [T.log, T.isolate + (A.remote === 'yes' ? ' ' + T.isolateRemote : ''), T.noOff(noIt ? dec.t : it.t)];
  if (has('prod')) first.push(T.prod);
  first.push(T.evidence);
  first.push(noIt ? {txt: T.callNone(dec.t), who: [dec]} : {txt: T.call(it.t, dec.t), who: [it, dec]});
  first.push(has('bank') ? T.pwdBank : T.pwd);
  if (has('bank')) first.push(T.bank);
  first.push(T.ransom);
  first.push(has('clients') ? T.commsClients : T.comms);
  /* 2. qui appelle qui */
  const chain = [{txt: C.witness(noIt ? dec.t : it.t)}];
  if (!noIt) chain.push({txt: C.it(it.t, dec.t)});
  if (A.it === 'both' && A.contract !== 'na') chain.push({txt: C.ext(it.t)});
  if (A.insur !== 'no') chain.push({txt: C.ins(dec.t)});
  if (has('bank')) chain.push({txt: C.bank(dec.t)});
  chain.push({txt: C.team(dec.t)}, {txt: C.auth(dec.t)});
  /* 3. qui prévenir */
  const personal = has('clients') || A.sensitive !== 'no';
  const notify = fr ? [
    {r: N.cnil, tag: personal ? 'likely' : 'check'},
    {r: A.insur === 'no' ? N.police : N.police72, tag: 'likely'},
    {r: N.help, tag: 'likely'},
    {r: N.anssi, tag: 'check'}
  ] : [
    {r: N.gdpr, tag: personal ? 'likely' : 'check'},
    {r: N.police, tag: 'likely'},
    {r: N.help, tag: 'check'}
  ];
  if (fr && A.sector === 'sante') notify.push({r: N.sante, tag: 'check'});
  if (A.insur === 'yes') notify.push({r: N.ins, tag: 'likely'});
  else if (A.insur === 'unk') notify.push({r: N.insUnk, tag: 'check'});
  if (has('bank')) notify.push({r: N.bank, tag: 'likely'});
  /* 4. points faibles */
  const gaps = [];
  const g = (p, t) => gaps.push({p, t});
  if (A.backup === 'no') g(1, G.backupNo); else if (A.backup === 'unk') g(1, G.backupUnk);
  if (A.it === 'none') g(1, G.itNone);
  if (A.mfa === 'no') g(has('mail') || A.remote === 'yes' ? 1 : 2, G.mfaNo);
  else if (A.mfa === 'some' || A.mfa === 'unk') g(2, G.mfaPart);
  if (A.it === 'ext' || A.it === 'both'){ if (A.contract === 'no') g(2, G.contractNo); else if (A.contract === 'unk') g(2, G.contractUnk); }
  if (A.downtime === 'h' && A.backup === 'yes') g(2, G.short);
  if (A.sensitive === 'yes') g(2, G.sens); else if (A.sensitive === 'unk') g(2, G.sensUnk);
  if (A.insur === 'unk') g(2, G.insUnk); else if (A.insur === 'no') g(3, G.insNo);
  if (A.size === 's3' || A.size === 's4') g(3, G.big);
  gaps.sort((x, y) => x.p - y.p);
  const O = s('o');
  const meta = [A.org ? `${s('for')}${sep()}${A.org.trim()}` : '', `${s('on')}${sep()}${new Date().toLocaleDateString(fr ? 'fr-FR' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}`,
    A.size ? O.size[A.size] : '', A.sector ? O.sector[A.sector] : ''].filter(Boolean);
  return {meta, first, chain, notify, gaps};
}
const txtOf = x => typeof x === 'string' ? x : x.txt;
const phoneHTML = who => (who || []).map(w => `<span class="pl-num">${esc(w.t)} · ${w.ph ? `${esc(s('num'))} <b>${esc(w.ph)}</b>` : esc(s('numBlank'))}</span>`).join('');
const phoneTxt = who => (who || []).map(w => `   ${w.t} · ${w.ph ? s('num') + ' ' + w.ph : s('numBlank')}`).join('\n');
function planHTML(P){
  const cols = s('notifyCols'), pc = ['', 'c4', 'c2', 'c0'];
  return `<div class="pl-dh"><p class="pl-dt">${esc(s('docT'))}</p><p class="pl-meta">${P.meta.map(m => `<span>${esc(m)}</span>`).join('')}</p><p class="pl-keep">${esc(s('keepPaper'))}</p></div>
   <section class="pl-b" aria-labelledby="pl-d1"><h4 id="pl-d1">${esc(s('h1'))}</h4><ol class="pl-check">${P.first.map(x => `<li><span class="pl-box" aria-hidden="true"></span><span>${esc(txtOf(x))}${x.who ? `<span class="pl-nums">${phoneHTML(x.who)}</span>` : ''}</span></li>`).join('')}</ol></section>
   <section class="pl-b" aria-labelledby="pl-d2"><h4 id="pl-d2">${esc(s('h2'))}</h4><ol class="pl-chain">${P.chain.map(x => `<li><span>${esc(x.txt)}${x.who ? `<span class="pl-nums">${phoneHTML(x.who)}</span>` : ''}</span></li>`).join('')}</ol></section>
   <section class="pl-b" aria-labelledby="pl-d3"><h4 id="pl-d3">${esc(s('h3'))}</h4><ul class="pl-notify">${P.notify.map(n => `<li><p class="pl-nw"><b>${esc(n.r[0])}</b> <span class="pill ${n.tag === 'likely' ? 'c2' : 'c0'}">${esc(s(n.tag))}</span></p><p class="pl-nt"><span class="pl-nl">${esc(cols[1])}${sep()}</span>${esc(n.r[1])}</p><p class="pl-nc"><span class="pl-nl">${esc(cols[2])}${sep()}</span>${esc(n.r[2])}</p></li>`).join('')}</ul></section>
   <section class="pl-b" aria-labelledby="pl-d4"><h4 id="pl-d4">${esc(s('h4'))}</h4>${P.gaps.length ? `<ol class="pl-gaps">${P.gaps.map(x => `<li class="pl-g${x.p}"><span class="pill ${pc[x.p]}">${esc(s('prio')(x.p))}</span> <span>${esc(x.t)}</span></li>`).join('')}</ol>` : `<p class="pl-none">${esc(s('gaps').none)}</p>`}<p class="pl-tip">${esc(s('tipTest'))}</p></section>
   <p class="pl-dfoot"><b>${esc(s('disc'))}</b> ${esc(s('docFoot'))}</p>`;
}
function planText(P){
  const cols = s('notifyCols'), out = [s('docT').toUpperCase(), P.meta.join(' · '), s('keepPaper'), '', s('h1')];
  P.first.forEach(x => { out.push('[ ] ' + txtOf(x)); if (x.who) out.push(phoneTxt(x.who)); });
  out.push('', s('h2'));
  P.chain.forEach((x, i) => { out.push(`${i + 1}. ${x.txt}`); if (x.who) out.push(phoneTxt(x.who)); });
  out.push('', s('h3'));
  P.notify.forEach(n => out.push(`- ${n.r[0]} (${s(n.tag)})`, `  ${cols[1]}${sep()}${n.r[1]}`, `  ${cols[2]}${sep()}${n.r[2]}`));
  out.push('', s('h4'));
  if (P.gaps.length) P.gaps.forEach(x => out.push(`- ${s('prio')(x.p)}${sep()}${x.t}`)); else out.push(s('gaps').none);
  out.push(s('tipTest'), '', s('disc'), s('docFoot'));
  return out.join('\n').replace(/ /g, ' ') + '\n';
}
function renderPlan(){ const d = $('#pl-doc'); if (d) d.innerHTML = planHTML(buildPlan()); planVerdict(); }

/* ---------- lecture du formulaire, validation, étapes ---------- */
function readForm(){
  const fm = $('#pl-form'); if (!fm) return;
  F.forEach(f => {
    if (f.ty === 'check') ST.a.assets = [...fm.querySelectorAll(`input[name="${f.id}"]:checked`)].map(i => i.value);
    else if (f.ty === 'radio'){ const c = fm.querySelector(`input[name="${f.id}"]:checked`); if (c) ST.a[f.id] = c.value; else delete ST.a[f.id]; }
    else { const el = fm.elements[f.id]; if (el) ST.a[f.id] = el.value.slice(0, 80); }
  });
  PHONES.forEach(p => { const el = fm.elements[p]; if (el) ST.a[p] = el.value.slice(0, 25); });
}
function setErr(id, msg){
  const e = $('#pl-e-' + id); if (e) e.textContent = msg || '';
  const box = $('#pl-q-' + id), inp = $('#pl-' + id);
  if (box) box.classList.toggle('pl-bad', !!msg);
  const targets = box ? box.querySelectorAll('input') : inp ? [inp] : [];
  targets.forEach(x => { if (msg) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid'); });
}
function validate(step){
  const bad = [];
  F.filter(f => f.st === step).forEach(f => {
    let msg = '';
    if (f.req){
      if (f.ty === 'check' && !(ST.a.assets || []).length) msg = s('errAssets');
      else if (f.ty !== 'check' && !ST.a[f.id]) msg = s('errPick');
    }
    setErr(f.id, msg);
    if (msg) bad.push({id: f.id, label: qLabel(f.id)});
    if (f.phone){
      const v = (ST.a[f.phone] || '').trim();
      const pm = v && !/^[+0-9 ().\/-]*$/.test(v) ? s('errPhone') : v && !PHONE_OK(v) ? s('errPhoneShort') : '';
      setErr(f.phone, pm);
      if (pm) bad.push({id: f.phone, label: qLabel(f.phone)});
    }
  });
  return bad;
}
function showErrors(bad){
  const box = $('#pl-err');
  if (!bad.length){ box.textContent = ''; box.classList.remove('on'); return; }
  const names = bad.map(b => b.label).join(L() === 'fr' ? ' ; ' : '; ');
  box.textContent = '';
  box.classList.add('on');
  /* le contenu est inséré après un court délai pour que la région d’alerte soit relue à chaque tentative */
  setTimeout(() => { box.textContent = bad.length === 1 ? s('errOne')(names) : s('errMany')(bad.length, names); }, 40);
  const first = bad[0], target = $('#pl-q-' + first.id) ? $('#pl-q-' + first.id).querySelector('input') : $('#pl-' + first.id);
  if (target) target.focus();
}
function showStep(i, focus){
  ST.step = i;
  document.querySelectorAll('.pl-step').forEach(sec => { sec.hidden = +sec.dataset.step !== i; });
  const names = s('steps');
  $('#pl-prog').textContent = s('progress')(i + 1, NSTEP, names[i]);
  $('#pl-bar').style.width = ((i + 1) / NSTEP * 100) + '%';
  document.querySelectorAll('#pl-steps li').forEach(li => {
    const k = +li.dataset.si;
    li.classList.toggle('on', k === i); li.classList.toggle('ok', k < i);
    if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    li.querySelector('[data-sst]').textContent = k < i ? ` (${s('done')})` : k === i ? ` (${s('current')})` : '';
  });
  $('#pl-prev').hidden = i === 0;
  $('#pl-next').textContent = i === NSTEP - 1 ? s('gen') : s('next');
  showErrors([]);
  if (focus){
    const h = $('#pl-sh-' + i);
    if (h){ h.focus({preventScroll: true}); $('#pl-form').closest('.pl-form-wrap').scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'}); }
  }
}
function showSaved(){
  const el = $('#pl-saved'); if (!el) return;
  const any = Object.keys(ST.a).some(k => k === 'assets' ? ST.a.assets.length : ST.a[k]);
  el.textContent = ST.saved && any ? s('saved')(new Date(ST.saved).toLocaleTimeString(L() === 'en' ? 'en-GB' : 'fr-FR', {hour: '2-digit', minute: '2-digit'})) : s('notSaved');
}
function live(msg){ const el = $('#pl-live'); if (!el) return; el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 60); }
function generate(){
  for (let i = 0; i < NSTEP; i++){
    const bad = validate(i);
    if (bad.length){ if (ST.step !== i) showStep(i, false); showErrors(bad); return false; }
  }
  ST.done = true; save(); showSaved();
  renderPlan();
  const sec = $('#pl-plan'); sec.hidden = false;
  sec.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'});
  $('#pl-plan-h').focus({preventScroll: true});
  live(s('generated'));
  return true;
}
function copyText(){
  const st = $('#pl-copy-st'), txt = planText(buildPlan());
  const ok = () => { st.textContent = ''; setTimeout(() => { st.textContent = s('copied'); }, 40); };
  const fallback = () => {
    let done = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.setAttribute('aria-hidden', 'true'); ta.tabIndex = -1; ta.className = 'pl-sr';
      (st.closest('.pl-wrap') || document.body).appendChild(ta); ta.select();   // dans l’outil : la classe pl-sr n’existe que là
      done = typeof document.execCommand === 'function' && document.execCommand('copy');
      ta.remove();
    } catch(e){ done = false; }
    if (done) ok(); else { st.textContent = ''; setTimeout(() => { st.textContent = s('copyFail'); }, 40); }
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback);
    else fallback();
  } catch(e){ fallback(); }
  return txt;
}

/* ---------- interactions ---------- */
function init(){
  const fm = $('#pl-form');
  showStep(ST.step, false);
  showSaved();
  if (ST.done) renderPlan(); else planVerdict();
  const onEdit = e => {
    readForm(); save(); showSaved();
    const t = e.target, id = t.name;
    if (id && (t.type === 'radio' || t.type === 'checkbox' || t.tagName === 'SELECT')){ const f = F.find(x => x.id === id); if (f && $('#pl-e-' + id) && $('#pl-e-' + id).textContent) setErr(id, ''); }
    if (ST.done) renderPlan();
  };
  fm.addEventListener('change', onEdit);
  fm.addEventListener('input', onEdit);
  fm.addEventListener('submit', e => {
    e.preventDefault(); readForm();
    const bad = validate(ST.step);
    if (bad.length){ showErrors(bad); return; }
    save();
    if (ST.step < NSTEP - 1) showStep(ST.step + 1, true);
    else generate();
  });
  $('#pl-prev').addEventListener('click', () => { readForm(); if (ST.step > 0){ showStep(ST.step - 1, true); save(); } });
  $('#pl-print').addEventListener('click', () => { renderPlan(); if (typeof window.print === 'function') window.print(); });
  $('#pl-copy').addEventListener('click', copyText);
  $('#pl-edit').addEventListener('click', () => { showStep(0, true); save(); });
  const conf = $('#pl-confirm'), clr = $('#pl-clear');
  const closeConf = back => { conf.hidden = true; clr.setAttribute('aria-expanded', 'false'); if (back) clr.focus(); };
  clr.addEventListener('click', () => { conf.hidden = false; clr.setAttribute('aria-expanded', 'true'); $('#pl-clear-yes').focus(); });
  $('#pl-clear-no').addEventListener('click', () => closeConf(true));
  conf.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.preventDefault(); closeConf(true); } });
  $('#pl-clear-yes').addEventListener('click', () => {
    ST = blank();
    try { localStorage.removeItem(KEY); } catch(e){}
    fm.querySelectorAll('input').forEach(i => { if (i.type === 'radio' || i.type === 'checkbox') i.checked = false; else i.value = ''; });
    fm.querySelectorAll('select').forEach(x => { x.value = ''; });
    F.forEach(f => setErr(f.id, '')); PHONES.forEach(p => setErr(p, ''));
    $('#pl-plan').hidden = true; $('#pl-doc').innerHTML = ''; $('#pl-copy-st').textContent = '';
    showStep(0, false); showSaved(); planVerdict();
    closeConf(true);
    live(s('cleared'));
    });
}
CY.route('outil-plan', view, init);
CY.planTool = {key: KEY, text: () => planText(buildPlan()), questions: NQ};
})();

/* outil-risques.js · registre et matrice des risques (#outil-risques). Textes et registre d'exemple : outil-risques-fr.js, -en.js ;
   titre et chapô dans ui-text.js (recherche). Expose CY.riskMigrate (lecture validée des registres enregistrés, tests/risques.test.mjs). */
(() => {
if (!window.CY) return;
const {$, esc, store, t} = CY;
const RK = 'cyber-risques-v1';
const RISK_EX = {
 get fr(){ return (window.CY_TX || {}).risquesFr || []; },
 get en(){ return (window.CY_TX || {}).risquesEn || this.fr; }
};
const lvl = s => { const L = t('levels'); return s >= 17 ? [L[0],'c4'] : s >= 10 ? [L[1],'c3'] : s >= 5 ? [L[2],'c2'] : [L[3],'c1']; };
const treatName = v => t('treat')[v] || v;
let risks = [], editId = null, lastDel = null, rq = '';
/* Vocabulaire ISO/IEC 27005:2022 (§ 3.2.7, options de traitement) : modifier (réduire), conserver (accepter), éviter, partager.
   Les clés enregistrées restent les anciennes (« Réduire », « Éviter », « Accepter ») ; « Transférer » (ancien terme) devient « Partager ».
   Risque résiduel (§ 3.1.17) : le risque qui reste après traitement, noté ici rp × ri. Date de revue : rev (AAAA-MM-JJ). Accepté par : acc. */
const TREATS = ['Réduire', 'Partager', 'Éviter', 'Accepter'];
const isoDay = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
/* Conversion des registres déjà enregistrés (clé cyber-risques-v1, format du lot 1 et d’avant) : on garde les champs connus,
   on corrige les valeurs hors bornes, on ajoute les nouveaux champs seulement s’ils sont valides. Une entrée illisible est écartée. */
function riskMigrate(list){
  if (!Array.isArray(list)) return null;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '';
  const lv = v => { const n = Math.round(+v); return n >= 1 && n <= 5 ? n : null; };
  const out = [], seen = new Set();
  for (const r of list){
    if (!r || typeof r !== 'object') continue;
    const nom = str(r.nom, 200).trim(); if (!nom) continue;
    let id = Math.round(+r.id); if (!(id > 0) || seen.has(id)) id = Math.max(0, ...seen) + 1;
    seen.add(id);
    const t0 = str(r.t, 20), t = t0 === 'Transférer' ? 'Partager' : TREATS.includes(t0) ? t0 : 'Réduire';
    const x = {id, nom, actif: str(r.actif, 200), p: lv(r.p) || 3, i: lv(r.i) || 3, t, own: str(r.own, 200), act: str(r.act, 400)};
    const rp = lv(r.rp), ri = lv(r.ri);
    if (rp && ri){ x.rp = rp; x.ri = ri; }
    if (typeof r.rev === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.rev) && !isNaN(Date.parse(r.rev))) x.rev = r.rev;
    const acc = str(r.acc, 200).trim(); if (acc) x.acc = acc;
    out.push(x);
  }
  return out;
}
const freshRisks = () => riskMigrate(RISK_EX[CY.LANG].map(r => ({...r, rev: r.revIn === undefined ? undefined : isoDay(Date.now() + r.revIn * 864e5)})));
const revDue = r => !!r.rev && r.rev <= isoDay(Date.now());
const fmtDay = d => new Date(d + 'T12:00:00').toLocaleDateString(CY.LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'short', year:'numeric'});
const RKE = 'cyber-risques-modifie';
const edited = v => store.set(RKE, v);

/* lot F6 : gabarit unique (v2/outil.js) : saisie, puis verdict (vue d'ensemble du registre, mot + icône), matrice et registre ;
   calculs et stockage inchangés */
const F6 = {
 fr: {adv: 'actif, responsable, action, risque résiduel', crit: n => `${n} risque${n > 1 ? 's' : ''} critique${n > 1 ? 's' : ''}`, high: n => `${n} risque${n > 1 ? 's' : ''} élevé${n > 1 ? 's' : ''}`, none: 'Aucun risque élevé ou critique',
  s: (n, c, h, d) => `Sur ${n} risque${n > 1 ? 's' : ''} : ${c} critique${c > 1 ? 's' : ''}, ${h} élevé${h > 1 ? 's' : ''} (score avant traitement)${d ? `, ${d} revue${d > 1 ? 's' : ''} à faire` : ''}.`, empty: 'Registre vide',
  todo: [['Traitez d’abord les risques critiques et élevés : une action, un responsable, une date.'], ['Faites accepter chaque risque résiduel par son propriétaire, et fixez une date de revue pour qu’il ne vieillisse pas sans qu’on le voie.'],
   ['Reliez le registre à vos décisions : la gouvernance, la conformité et le risque en cinq minutes.', '#article-grc-en-5-minutes', 'Lire : la GRC en 5 minutes']]},
 en: {adv: 'asset, owner, action, residual risk', crit: n => `${n} critical risk${n === 1 ? '' : 's'}`, high: n => `${n} high risk${n === 1 ? '' : 's'}`, none: 'No high or critical risk',
  s: (n, c, h, d) => `Out of ${n} risk${n === 1 ? '' : 's'}: ${c} critical, ${h} high (score before treatment)${d ? `, ${d} review${d === 1 ? '' : 's'} due` : ''}.`, empty: 'Empty register',
  todo: [['Deal with critical and high risks first: one action, one owner, one date.'], ['Have each residual risk accepted by its owner, and set a review date so it does not age unnoticed.'],
   ['Connect the register to your decisions: governance, compliance and risk in five minutes.', '#article-grc-en-5-minutes', 'Read: GRC in 5 minutes']]}
};
const f6 = k => F6[CY.LANG === 'en' ? 'en' : 'fr'][k];
function riskVerdict(){
  const n = risks.length, c = risks.filter(r => r.p * r.i >= 17).length, h = risks.filter(r => r.p * r.i >= 10 && r.p * r.i < 17).length, d = risks.filter(revDue).length;
  if (!n){ CY.tverdict('info', f6('empty'), ''); return; }
  CY.tverdict(c ? 'bad' : h ? 'warn' : 'ok', c ? f6('crit')(c) : h ? f6('high')(h) : f6('none'), f6('s')(n, c, h, d));
}
function viewRisks(){
  const opt = sel => [1,2,3,4,5].map(v => `<option value="${v}"${v === sel ? ' selected' : ''}>${v}</option>`).join('');
  const optRes = () => `<option value="">${t('rResNone')}</option>` + opt(0);
  return CY.tpage('outil-risques', t('rT'), t('rL'), [
  '',
  `<form class="panelbox form" id="rf"><h3 class="full" id="rf-t">${t('rNew')}</h3>
   <label class="full">${t('rName')}<input id="r-nom" required placeholder="${t('rPh')}" data-t6-main></label>
   <label>${t('rP')}<select id="r-p">${opt(3)}</select></label>
   <label>${t('rI')}<select id="r-i">${opt(3)}</select></label>
   <label>${t('rTreat')}<select id="r-t">${TREATS.map(v => `<option value="${v}">${treatName(v)}</option>`).join('')}</select></label>
   ${CY.tavance(`<label>${t('rAsset')}<input id="r-actif"></label>
   <label>${t('rOwner')}<input id="r-own"></label>
   <label>${t('rAct')}<input id="r-act"></label>
   <fieldset class="r-res"><legend>${t('rRes')}</legend><p class="note">${t('rResH')}</p>
    <label>${t('rP')}<select id="r-rp">${optRes()}</select></label>
    <label>${t('rI')}<select id="r-ri">${optRes()}</select></label>
    <label>${t('rRev')}<input id="r-rev" type="date"></label>
    <label>${t('rAcc')}<input id="r-acc" placeholder="${t('rAccPh')}"></label>
   </fieldset>`, f6('adv'))}
   <div class="full btns c-t6-bar"><button type="submit" id="r-save">${t('rAdd')}</button><button type="button" class="alt" id="r-cancel" hidden>${t('rCancel')}</button></div>
  </form>`,
  '',
  `<div class="panelbox"><h3>${t('rMatrix')}</h3><div class="heat" id="heat"></div><p class="note">${t('rScore')}</p></div>
  <h3>${t('rReg')}</h3>
  <div class="toolbar"><input id="r-q" type="search" placeholder="${t('rSearch')}" aria-label="${t('rSearchA')}"><button type="button" class="alt" id="r-undo" hidden>${t('rUndo')}</button><button type="button" class="alt" id="r-csv">${t('rCsv')}</button><button type="button" class="ghost" id="r-reset">${t('rReset')}</button></div>
  <div id="r-table"></div><textarea id="r-out" rows="6" hidden readonly aria-label="${t('rCsvA')}"></textarea>`,
  `<p>${t('rNote')}</p>`], {intro: t('rIntro'), todo: f6('todo')});
}
const resCell = r => { if (!r.rp) return `<span class="muted">${t('rResNone')}</span>`; const [l, c] = lvl(r.rp * r.ri); return `<span class="pill ${c}">${r.rp * r.ri} · ${l}</span>`; };
function drawRisks(){
  const cells = [];
  for (let im = 5; im >= 1; im--){
    cells.push(`<div class="ax">${im}</div>`);
    for (let p = 1; p <= 5; p++){
      const here = risks.filter(r => r.p === p && r.i === im);
      cells.push(`<div class="cell ${lvl(p * im)[1]}" title="${t('rCellT')(p, im)}">${here.map(r => `<span class="tag">R${r.id}</span>`).join('')}</div>`);
    }
  }
  cells.push('<div class="ax"></div>', ...[1,2,3,4,5].map(p => `<div class="ax">${p}</div>`));
  $('#heat').innerHTML = cells.join('') + `<div class="ax" style="grid-column:2/-1">${t('rProbAxis')}</div>`;
  const q = rq.toLowerCase(), cols = t('rCols');
  const rows = risks.filter(r => !q || (r.nom + r.actif + r.own + r.act).toLowerCase().includes(q)).sort((a, b) => b.p * b.i - a.p * a.i);
  $('#r-table').innerHTML = rows.length ? `<table class="stack"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => { const [l,c] = lvl(r.p * r.i); return `<tr class="click" data-id="${r.id}"><td>R${r.id}</td><td>${esc(r.nom)}</td><td>${esc(r.actif)}</td><td><span class="pill ${c}">${r.p * r.i} · ${l}</span></td><td>${resCell(r)}</td><td>${esc(treatName(r.t))}${r.acc ? `<br><span class="note">${t('rAccBy')(esc(r.acc))}</span>` : ''}</td><td>${esc(r.own)}</td><td>${esc(r.act)}</td><td>${r.rev ? `<span class="${revDue(r) ? 'r-due' : ''}">${fmtDay(r.rev)}${revDue(r) ? ` · ${t('rDue')}` : ''}</span>` : '<span class="muted">—</span>'}</td><td><span class="r-acts"><button type="button" class="alt" data-edit="${r.id}" aria-label="${t('rEdit')} R${r.id}">${t('rEdit')}</button><button type="button" class="ghost" data-del="${r.id}" aria-label="${t('rDel')} R${r.id}">${t('rDel')}</button></span></td></tr>`; }).join('')}</tbody></table>` : `<p class="muted">${t('rNone')}</p>`;
  $('#r-undo').hidden = !lastDel;
  store.set(RK, risks);
  riskVerdict();
}
function resetForm(){
  editId = null; $('#rf').reset(); $('#r-p').value = 3; $('#r-i').value = 3; $('#r-rp').value = ''; $('#r-ri').value = '';
  $('#rf-t').textContent = t('rNew'); $('#r-save').textContent = t('rAdd'); $('#r-cancel').hidden = true;
}
function initRisks(){
  risks = (store.get(RKE, false) && riskMigrate(store.get(RK, null))) || freshRisks();
  $('#rf').addEventListener('submit', e => {
    e.preventDefault();
    const v = {nom:$('#r-nom').value.trim(), actif:$('#r-actif').value.trim(), own:$('#r-own').value.trim(), p:+$('#r-p').value, i:+$('#r-i').value, t:$('#r-t').value, act:$('#r-act').value.trim(),
      rp:+$('#r-rp').value || undefined, ri:+$('#r-ri').value || undefined, rev:$('#r-rev').value || undefined, acc:$('#r-acc').value.trim() || undefined};
    if (!v.nom) return;
    if (!v.rp || !v.ri) v.rp = v.ri = undefined;
    if (editId){ const r = risks.find(x => x.id === editId); ['rp', 'ri', 'rev', 'acc'].forEach(k => delete r[k]); Object.assign(r, riskMigrate([{...v, id: editId}])[0]); }
    else risks.push(riskMigrate([{...v, id: risks.reduce((m, r) => Math.max(m, r.id), 0) + 1}])[0]);
    edited(true); resetForm(); drawRisks();
  });
  $('#r-cancel').addEventListener('click', resetForm);
  $('#r-table').addEventListener('click', e => {
    const d = e.target.closest('[data-del]');
    if (d){ const id = +d.dataset.del; const k = risks.findIndex(r => r.id === id); lastDel = {r: risks[k], k}; risks.splice(k, 1); edited(true); if (editId === id) resetForm(); drawRisks(); return; }
    const ed = e.target.closest('[data-edit]'), tr = ed || e.target.closest('tr[data-id]'); if (!tr) return;
    const r = risks.find(x => x.id === +(ed ? ed.dataset.edit : tr.dataset.id)); if (!r) return; editId = r.id;
    $('#r-nom').value = r.nom; $('#r-actif').value = r.actif; $('#r-own').value = r.own; $('#r-p').value = r.p; $('#r-i').value = r.i; $('#r-t').value = r.t; $('#r-act').value = r.act;
    $('#r-rp').value = r.rp || ''; $('#r-ri').value = r.ri || ''; $('#r-rev').value = r.rev || ''; $('#r-acc').value = r.acc || '';
    $('#rf-t').textContent = t('rEdit') + ' R' + r.id; $('#r-save').textContent = t('rSave'); $('#r-cancel').hidden = false;
    $('#rf').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
    if (ed) $('#r-nom').focus({preventScroll:true});
  });
  $('#r-undo').addEventListener('click', () => { if (lastDel){ risks.splice(lastDel.k, 0, lastDel.r); lastDel = null; edited(true); drawRisks(); } });
  $('#r-q').addEventListener('input', e => { rq = e.target.value; drawRisks(); });
  $('#r-reset').addEventListener('click', () => { risks = freshRisks(); lastDel = null; edited(false); resetForm(); drawRisks(); });
  $('#r-csv').addEventListener('click', () => {
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const csv = [t('rCsvHead'), ...risks.map(r => ['R' + r.id, r.nom, r.actif, r.p, r.i, r.p * r.i, lvl(r.p * r.i)[0], treatName(r.t), r.own, r.act, r.rp ? r.rp * r.ri : '', r.rp ? lvl(r.rp * r.ri)[0] : '', r.acc || '', r.rev || ''].map(q).join(';'))].join('\n');
    const out = $('#r-out'), b = $('#r-csv');
    const show = () => { out.hidden = false; out.value = csv; out.select(); b.textContent = t('rCopyBelow'); };
    if (navigator.clipboard) navigator.clipboard.writeText(csv).then(() => { b.textContent = t('rCopied'); setTimeout(() => b.textContent = t('rCsv'), 1800); }, show); else show();
  });
  drawRisks();
}

CY.riskMigrate = riskMigrate;
CY.route('outil-risques', viewRisks, initRisks);
})();

/* Outil « Registre et matrice des risques » (#outil-risques), sorti d'app.js au lot F3 (code et textes déplacés tels quels) :
   il n'est plus chargé à chaque visite, seulement avec sa page (index.html, balise text/x-lazy). Restent dans ui-text.js :
   rK, rT, rL (titre et chapô, lus aussi par la recherche) et levels (lus aussi par anim-outils.js).
   Expose CY.riskMigrate (lecture validée des registres enregistrés, tests/risques.test.mjs). */
(() => {
if (!window.CY) return;
const {$, esc, store, t} = CY;
/* textes de l'outil (lot F3 : déplacés tels quels d'ui-text.js) */
Object.assign(CY.UI.fr, {
  rNew:'Nouveau risque', rName:'Risque', rPh:'Ex. : rançongiciel sur le serveur de fichiers', rAsset:'Actif concerné', rOwner:'Responsable', rP:'Probabilité (1 à 5)', rI:'Impact (1 à 5)', rTreat:'Traitement', rAct:'Action prévue', rAdd:'Ajouter', rCancel:'Annuler', rSave:'Enregistrer', rEdit:'Modifier',
  rMatrix:'Matrice', rScore:'Score = probabilité × impact. Faible 1 à 4, modéré 5 à 9, élevé 10 à 16, critique 17 à 25.', rReg:'Registre', rSearch:'Rechercher', rSearchA:'Rechercher un risque', rUndo:'Annuler la suppression', rCsv:'Copier en CSV', rReset:'Recharger l’exemple',
  rNote:'Les six risques de départ sont des exemples. Pour modifier un risque, utilisez son bouton « Modifier » (ou cliquez sur sa ligne). Traitements selon ISO/IEC 27005:2022 : réduire (modifier), partager (assurance, contrat : on ne transfère jamais toute la responsabilité), éviter, accepter (conserver). Les seuils de couleur sont un exemple à adapter ; pour aller plus loin, la méthode EBIOS Risk Manager de l’ANSSI.', rCsvA:'Registre au format CSV', rProbAxis:'Probabilité →', rCellT:(p,i)=>`Probabilité ${p}, impact ${i}`,
  rCols:['N°','Risque','Actif','Score','Résiduel','Traitement','Responsable','Action','Revue',''], rDel:'Supprimer', rNone:'Aucun risque ne correspond.', rCopied:'Copié', rCopyBelow:'Copiez le texte ci-dessous',
  rCsvHead:'N°;Risque;Actif;Probabilité;Impact;Score;Niveau;Traitement;Responsable;Action;Score résiduel;Niveau résiduel;Accepté par;Date de revue',
  treat:{'Réduire':'Réduire (modifier)','Partager':'Partager','Éviter':'Éviter','Accepter':'Accepter (conserver)','Transférer':'Partager'},
  rRes:'Après traitement (risque résiduel)', rResH:'Le risque qui reste une fois l’action faite (ISO/IEC 27005:2022, § 3.1.17). Le propriétaire du risque l’accepte, et une date de revue évite qu’il vieillisse sans qu’on le voie.',
  rResNone:'Non évalué', rRev:'Date de revue', rAcc:'Risque résiduel accepté par', rAccPh:'Ex. : Direction', rAccBy:a => `Accepté par ${a}`, rDue:'revue à faire'
});
Object.assign(CY.UI.en, {
  rNew:'New risk', rName:'Risk', rPh:'E.g. ransomware on the file server', rAsset:'Asset', rOwner:'Owner', rP:'Likelihood (1 to 5)', rI:'Impact (1 to 5)', rTreat:'Treatment', rAct:'Planned action', rAdd:'Add', rCancel:'Cancel', rSave:'Save', rEdit:'Edit',
  rMatrix:'Matrix', rScore:'Score = likelihood × impact. Low 1 to 4, moderate 5 to 9, high 10 to 16, critical 17 to 25.', rReg:'Register', rSearch:'Search', rSearchA:'Search risks', rUndo:'Undo delete', rCsv:'Copy as CSV', rReset:'Reload the example',
  rNote:'The six starting risks are examples. To edit a risk, use its Edit button (or click its row). Treatments follow ISO/IEC 27005:2022: reduce (modify), share (insurance, contract: responsibility is never fully transferred), avoid, accept (retain). The colour thresholds are an example to adapt; to go further, see ANSSI’s EBIOS Risk Manager method.', rCsvA:'Register in CSV format', rProbAxis:'Likelihood →', rCellT:(p,i)=>`Likelihood ${p}, impact ${i}`,
  rCols:['No.','Risk','Asset','Score','Residual','Treatment','Owner','Action','Review',''], rDel:'Delete', rNone:'No matching risk.', rCopied:'Copied', rCopyBelow:'Copy the text below',
  rCsvHead:'No.;Risk;Asset;Likelihood;Impact;Score;Level;Treatment;Owner;Action;Residual score;Residual level;Accepted by;Review date',
  treat:{'Réduire':'Reduce (modify)','Partager':'Share','Éviter':'Avoid','Accepter':'Accept (retain)','Transférer':'Share'},
  rRes:'After treatment (residual risk)', rResH:'The risk that remains once the action is done (ISO/IEC 27005:2022, 3.1.17). The risk owner accepts it, and a review date stops it from ageing unnoticed.',
  rResNone:'Not assessed', rRev:'Review date', rAcc:'Residual risk accepted by', rAccPh:'E.g. Management', rAccBy:a => `Accepted by ${a}`, rDue:'review due'
});
/* Saved risks keep their own text; only the sample set is translated. */
const RK = 'cyber-risques-v1';
const RISK_EX = {
 fr: [
  {id:1, nom:'Rançongiciel sur le serveur de fichiers', actif:'Serveur de fichiers', p:3, i:5, t:'Réduire', own:'Responsable IT', act:'Sauvegardes hors ligne testées chaque mois', rp:2, ri:3, revIn:90},
  {id:2, nom:'Fuite de données clients par email', actif:'Messagerie', p:3, i:4, t:'Réduire', own:'Délégué à la protection des données', act:'Chiffrement des envois sensibles', rp:2, ri:4, revIn:180},
  {id:3, nom:'Panne prolongée du fournisseur cloud', actif:'Application de facturation', p:2, i:4, t:'Partager', own:'Direction', act:'Clause de disponibilité et plan de continuité', rp:2, ri:3, revIn:365, acc:'Direction'},
  {id:4, nom:'Mot de passe faible sur le VPN', actif:'Accès VPN', p:4, i:4, t:'Réduire', own:'Responsable IT', act:'Activer la double authentification', rp:2, ri:4, revIn:-10},
  {id:5, nom:'Vol d’un ordinateur portable', actif:'Postes nomades', p:3, i:2, t:'Réduire', own:'Responsable IT', act:'Chiffrement des disques', rp:3, ri:1, revIn:180},
  {id:6, nom:'Défiguration du site vitrine', actif:'Site web', p:2, i:2, t:'Accepter', own:'Communication', act:'Revue annuelle', rp:2, ri:2, revIn:365, acc:'Direction'}
 ],
 en: [
  {id:1, nom:'Ransomware on the file server', actif:'File server', p:3, i:5, t:'Réduire', own:'IT manager', act:'Offline backups tested every month', rp:2, ri:3, revIn:90},
  {id:2, nom:'Customer data leak by email', actif:'Email', p:3, i:4, t:'Réduire', own:'Data protection officer', act:'Encrypt sensitive emails', rp:2, ri:4, revIn:180},
  {id:3, nom:'Prolonged cloud provider outage', actif:'Billing application', p:2, i:4, t:'Partager', own:'Management', act:'Availability clause and continuity plan', rp:2, ri:3, revIn:365, acc:'Management'},
  {id:4, nom:'Weak password on the VPN', actif:'VPN access', p:4, i:4, t:'Réduire', own:'IT manager', act:'Turn on two-factor authentication', rp:2, ri:4, revIn:-10},
  {id:5, nom:'Theft of a laptop', actif:'Mobile workstations', p:3, i:2, t:'Réduire', own:'IT manager', act:'Disk encryption', rp:3, ri:1, revIn:180},
  {id:6, nom:'Defacement of the company website', actif:'Website', p:2, i:2, t:'Accepter', own:'Communications', act:'Annual review', rp:2, ri:2, revIn:365, acc:'Management'}
 ]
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
/* revue à faire : date passée (ou aujourd’hui) */
const revDue = r => !!r.rev && r.rev <= isoDay(Date.now());
const fmtDay = d => new Date(d + 'T12:00:00').toLocaleDateString(CY.LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'short', year:'numeric'});
const RKE = 'cyber-risques-modifie';
const edited = v => store.set(RKE, v);

/* lot F6 : gabarit unique (v2/outil.js) : saisie, puis verdict (vue d'ensemble du registre, mot + icône), matrice et registre ;
   calculs et stockage inchangés */
const F6 = {
 fr: {crit: n => `${n} risque${n > 1 ? 's' : ''} critique${n > 1 ? 's' : ''}`, high: n => `${n} risque${n > 1 ? 's' : ''} élevé${n > 1 ? 's' : ''}`, none: 'Aucun risque élevé ou critique',
  s: (n, c, h, d) => `Sur ${n} risque${n > 1 ? 's' : ''} : ${c} critique${c > 1 ? 's' : ''}, ${h} élevé${h > 1 ? 's' : ''} (score avant traitement)${d ? `, ${d} revue${d > 1 ? 's' : ''} à faire` : ''}.`, empty: 'Registre vide',
  todo: [['Traitez d’abord les risques critiques et élevés : une action, un responsable, une date.'], ['Faites accepter chaque risque résiduel par son propriétaire, et fixez une date de revue pour qu’il ne vieillisse pas sans qu’on le voie.'],
   ['Reliez le registre à vos décisions : la gouvernance, la conformité et le risque en cinq minutes.', '#article-grc-en-5-minutes', 'Lire : la GRC en 5 minutes']]},
 en: {crit: n => `${n} critical risk${n === 1 ? '' : 's'}`, high: n => `${n} high risk${n === 1 ? '' : 's'}`, none: 'No high or critical risk',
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
   <label>${t('rAsset')}<input id="r-actif"></label>
   <label>${t('rOwner')}<input id="r-own"></label>
   <label>${t('rP')}<select id="r-p">${opt(3)}</select></label>
   <label>${t('rI')}<select id="r-i">${opt(3)}</select></label>
   <label>${t('rTreat')}<select id="r-t">${TREATS.map(v => `<option value="${v}">${treatName(v)}</option>`).join('')}</select></label>
   <label class="full">${t('rAct')}<input id="r-act"></label>
   <fieldset class="full r-res"><legend>${t('rRes')}</legend><p class="note">${t('rResH')}</p>
    <label>${t('rP')}<select id="r-rp">${optRes()}</select></label>
    <label>${t('rI')}<select id="r-ri">${optRes()}</select></label>
    <label>${t('rRev')}<input id="r-rev" type="date"></label>
    <label>${t('rAcc')}<input id="r-acc" placeholder="${t('rAccPh')}"></label>
   </fieldset>
   <div class="full btns c-t6-bar"><button type="submit" id="r-save">${t('rAdd')}</button><button type="button" class="alt" id="r-cancel" hidden>${t('rCancel')}</button></div>
  </form>`,
  '',
  `<div class="panelbox"><h3>${t('rMatrix')}</h3><div class="heat" id="heat"></div><p class="note">${t('rScore')}</p></div>
  <h3>${t('rReg')}</h3>
  <div class="toolbar"><input id="r-q" type="search" placeholder="${t('rSearch')}" aria-label="${t('rSearchA')}"><button type="button" class="alt" id="r-undo" hidden>${t('rUndo')}</button><button type="button" class="alt" id="r-csv">${t('rCsv')}</button><button type="button" class="ghost" id="r-reset">${t('rReset')}</button></div>
  <div id="r-table"></div><textarea id="r-out" rows="6" hidden readonly aria-label="${t('rCsvA')}"></textarea>`,
  `<p>${t('rNote')}</p>`], {todo: f6('todo')});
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
    /* « Modifier » (bouton, donc clavier et lecteur d'écran) ou clic sur la ligne (souris) */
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

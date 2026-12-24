/* outil-risques-en.js · textes anglais et registre d'exemple de outil-risques.js (lot 6 de la V3) */
if (window.CY) Object.assign(CY.UI.en, {
  rIntro: ['List your risks, rate them for likelihood and impact, then track their treatment and the risk that remains.', 'A 5 × 5 matrix, a sorted register and a CSV export.', 'The register stays saved in this browser; nothing is sent.'],
  rNew:'New risk', rName:'Risk', rPh:'E.g. ransomware on the file server', rAsset:'Asset', rOwner:'Owner', rP:'Likelihood (1 to 5)', rI:'Impact (1 to 5)', rTreat:'Treatment', rAct:'Planned action', rAdd:'Add', rCancel:'Cancel', rSave:'Save', rEdit:'Edit',
  rMatrix:'Matrix', rScore:'Score = likelihood × impact. Low 1 to 4, moderate 5 to 9, high 10 to 16, critical 17 to 25.', rReg:'Register', rSearch:'Search', rSearchA:'Search risks', rUndo:'Undo delete', rCsv:'Copy as CSV', rReset:'Reload the example',
  rNote:'The six starting risks are examples. To edit a risk, use its Edit button (or click its row). Treatments follow ISO/IEC 27005:2022: reduce (modify), share (insurance, contract: responsibility is never fully transferred), avoid, accept (retain). The colour thresholds are an example to adapt; to go further, see ANSSI’s EBIOS Risk Manager method.', rCsvA:'Register in CSV format', rProbAxis:'Likelihood →', rCellT:(p,i)=>`Likelihood ${p}, impact ${i}`,
  rCols:['No.','Risk','Asset','Score','Residual','Treatment','Owner','Action','Review',''], rDel:'Delete', rNone:'No matching risk.', rCopied:'Copied', rCopyBelow:'Copy the text below',
  rCsvHead:'No.;Risk;Asset;Likelihood;Impact;Score;Level;Treatment;Owner;Action;Residual score;Residual level;Accepted by;Review date',
  treat:{'Réduire':'Reduce (modify)','Partager':'Share','Éviter':'Avoid','Accepter':'Accept (retain)','Transférer':'Share'},
  rRes:'After treatment (residual risk)', rResH:'The risk that remains once the action is done (ISO/IEC 27005:2022, 3.1.17). The risk owner accepts it, and a review date stops it from ageing unnoticed.',
  rResNone:'Not assessed', rRev:'Review date', rAcc:'Residual risk accepted by', rAccPh:'E.g. Management', rAccBy:a => `Accepted by ${a}`, rDue:'review due'
});
(window.CY_TX = window.CY_TX || {}).risquesEn = [
  {id:1, nom:'Ransomware on the file server', actif:'File server', p:3, i:5, t:'Réduire', own:'IT manager', act:'Offline backups tested every month', rp:2, ri:3, revIn:90},
  {id:2, nom:'Customer data leak by email', actif:'Email', p:3, i:4, t:'Réduire', own:'Data protection officer', act:'Encrypt sensitive emails', rp:2, ri:4, revIn:180},
  {id:3, nom:'Prolonged cloud provider outage', actif:'Billing application', p:2, i:4, t:'Partager', own:'Management', act:'Availability clause and continuity plan', rp:2, ri:3, revIn:365, acc:'Management'},
  {id:4, nom:'Weak password on the VPN', actif:'VPN access', p:4, i:4, t:'Réduire', own:'IT manager', act:'Turn on two-factor authentication', rp:2, ri:4, revIn:-10},
  {id:5, nom:'Theft of a laptop', actif:'Mobile workstations', p:3, i:2, t:'Réduire', own:'IT manager', act:'Disk encryption', rp:3, ri:1, revIn:180},
  {id:6, nom:'Defacement of the company website', actif:'Website', p:2, i:2, t:'Accepter', own:'Communications', act:'Annual review', rp:2, ri:2, revIn:365, acc:'Management'}
 ];

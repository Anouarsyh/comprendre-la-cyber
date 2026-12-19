/* =========================================================
   Lot 0-bis : règle unique de priorisation des vulnérabilités (modèle pédagogique du site, pas une norme).
   Utilisée par l'outil « Cycle des vulnérabilités » (outil-vulns.js : prio(), file de traitement, bac à sable).
   Chargée à la demande (balise inerte data-routes="outil-vulns" de index.html). Testée par tests/prio.test.mjs.

   Règle (validée par la revue CISO du lot, voir sources-lot0bis.md) :
     1. Score de contexte = CVSS × exposition × criticité de l'actif + bonus d'exploitation.
        Exposition : Internet 1 ; réseau interne 0,75 ; isolé 0,5. Criticité : critique 1,2 ; important 1 ; standard 0,8.
        Bonus : code d'exploitation public + 1,5 ; exploitation active + 3.
     2. Paliers : ≥ 10 → P1 (7 jours) ; ≥ 7 → P2 (30 jours) ; ≥ 4 → P3 (90 jours) ; sinon P4 (prochaine maintenance).
     3. Plancher : une faille exploitée activement (par exemple inscrite au catalogue KEV de la CISA) ne descend
        jamais sous P1, quelle que soit l'exposition : un attaquant déjà entré par ailleurs s'en sert pour rebondir.
        Exploitée activement ET exposée sur Internet → P0 (urgence : contournement tout de suite, correctif sous 24 à 72 h).
     4. EPSS (facultative, en %) : c'est une probabilité d'exploitation dans les 30 jours, pas un multiplicateur.
        Elle ne modifie jamais le score ; une EPSS de 10 % ou plus avance la priorité d'un cran, sans dépasser P1.
        Une EPSS basse ne fait jamais descendre une faille exploitée : la preuve d'exploitation l'emporte.
     5. Valeur manquante ou inconnue : hypothèse prudente (CVSS 10, exposition Internet, actif important,
        exploitation inconnue = aucune preuve), signalée dans « missing » pour être confirmée.
   ========================================================= */
(function(){
'use strict';
const EXPO = {internet: 1, interne: 0.75, isole: 0.5};
const CRIT = {critique: 1.2, important: 1, standard: 0.8};
const EXPL = {aucun: 0, public: 1.5, actif: 3};
const DUE = [3, 7, 30, 90, 180];
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const num = v => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(+v) ? +v : NaN;

function prio(v){
  v = v && typeof v === 'object' ? v : {};
  const missing = [];
  let cvss = num(v.cvss);
  if (Number.isNaN(cvss)){ cvss = 10; missing.push('cvss'); }
  cvss = Math.min(10, Math.max(0, cvss));
  const expo = has(EXPO, v.expo) ? v.expo : (missing.push('expo'), 'internet');
  const crit = has(CRIT, v.crit) ? v.crit : (missing.push('crit'), 'important');
  const exploited = v.expl === 'actif' || v.kev === true;
  const expl = exploited ? 'actif' : has(EXPL, v.expl) ? v.expl : (missing.push('expl'), 'aucun');
  const raw = cvss * EXPO[expo] * CRIT[crit] + EXPL[expl], s = Math.round(raw * 100) / 100;
  let p = raw >= 10 ? 1 : raw >= 7 ? 2 : raw >= 4 ? 3 : 4, why = 'score';
  let epss = num(v.epss);
  if (!Number.isNaN(epss)){
    epss = Math.min(100, Math.max(0, epss));
    if (epss >= 10 && p > 1){ p -= 1; why = 'epss'; }
  }
  if (exploited){
    if (expo === 'internet'){ p = 0; why = 'urgent'; }
    else if (p > 1){ p = 1; why = 'floor'; }
  }
  return {s, p, why, days: DUE[p], exploited, missing};
}

/* Lecture validée des failles injectées gardées dans le navigateur (clé cyber-vulns-injectees).
   Une donnée d'ancien format ou modifiée ne doit plus casser l'outil : on garde les champs connus,
   on corrige les valeurs hors bornes, on écarte une entrée sans nom. Au plus 20 entrées. */
function migrate(list){
  if (!Array.isArray(list)) return [];
  const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : typeof x === 'number' && Number.isFinite(x) ? String(x).slice(0, n) : '';
  const out = [];
  for (const r of list){
    if (!r || typeof r !== 'object' || Array.isArray(r)) continue;
    const name = (str(r.name, 90) || str(r.nom, 90)).trim(); if (!name) continue;
    const c = num(r.cvss);
    const x = {id: str(r.id, 24).trim() || 'DEMO', nom: name, name, asset: str(r.asset, 60), desc: str(r.desc, 400),
      cvss: Number.isNaN(c) ? 0 : Math.round(Math.min(10, Math.max(0, c)) * 10) / 10,
      expl: has(EXPL, r.expl) ? r.expl : 'aucun', expo: has(EXPO, r.expo) ? r.expo : 'internet', crit: has(CRIT, r.crit) ? r.crit : 'important', inj: true};
    const at = num(r.at); if (!Number.isNaN(at) && at > 0 && at < 8.64e15) x.at = at;
    out.push(x);
  }
  return out.slice(-20);
}

const TXT = {
 fr: {
  floor: 'Faille exploitée activement : jamais moins que P1, même si elle n’est pas exposée sur Internet. Un attaquant déjà entré par une autre porte s’en sert pour rebondir.',
  urgent: 'Faille exploitée activement et exposée sur Internet : urgence.',
  epss: 'EPSS de 10 % ou plus : la priorité avance d’un cran. L’EPSS est une probabilité, elle ne multiplie pas le score.',
  missing: 'Valeur manquante : l’hypothèse la plus prudente a été retenue, à confirmer.'
 },
 en: {
  floor: 'Actively exploited flaw: never lower than P1, even if it is not exposed to the Internet. An attacker who got in through another door uses it to move further.',
  urgent: 'Actively exploited and exposed to the Internet: urgent.',
  epss: 'EPSS of 10% or more: the priority moves up one step. EPSS is a probability; it does not multiply the score.',
  missing: 'Missing value: the most cautious assumption was used, to be confirmed.'
 }
};
globalThis.CYPrio = {prio, migrate, EXPO, CRIT, EXPL, DUE, TXT};
})();

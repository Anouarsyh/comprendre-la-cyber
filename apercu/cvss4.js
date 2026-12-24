/* =========================================================
   Lecteur de vecteur CVSS 4.0 (pédagogique, 100 % local, sans DOM).
   Chargé à la demande par l’outil « Cycle de gestion des vulnérabilités » (app.js, initVulns).
   - CVSS4.parse(texte)  : lit « CVSS:4.0/AV:N/AC:L/… », signale les erreurs (code, critère, valeur) ;
   - CVSS4.score(critères) : note de 0 à 10 selon l’algorithme de la spécification
     (FIRST, « Common Vulnerability Scoring System v4.0: Specification Document », novembre 2023, § 8) :
     classement en « macro-vecteur » (EQ1 à EQ6), note de la table officielle, puis interpolation
     selon la distance au vecteur le plus sévère du même macro-vecteur ;
   - CVSS4.severity(note) : aucune, faible, moyenne, élevée, critique (§ 5) ;
   - CVSS4.TXT.fr / .en : nom et explication de chaque critère, en mots simples.
   Vérification : les tests (tests/cvss4.test.mjs) rejouent les exemples publiés par le FIRST
   (https://www.first.org/cvss/v4.0/examples, consultés le 18 décembre 2026) ; au développement, les
   104 976 vecteurs de base et 100 000 vecteurs complets tirés au hasard de la bibliothèque python-cvss
   (Red Hat, fichiers tests/vectors_base4 et tests/vectors_random4) donnent tous la même note.

   La table des notes des macro-vecteurs (LOOKUP), la table MAX_COMPOSED et la table MAX_SEVERITY
   sont reprises du calculateur officiel (https://github.com/FIRSTdotorg/cvss-v4-calculator,
   fichiers cvss_lookup.js, max_composed.js et max_severity.js), sous licence BSD-2-Clause :
     Copyright (c) 2023 FIRST.ORG, Inc., Red Hat, and contributors.
     Redistribution and use in source and binary forms, with or without modification, are permitted
     provided that the following conditions are met: 1. Redistributions of source code must retain the
     above copyright notice, this list of conditions and the following disclaimer. 2. Redistributions in
     binary form must reproduce the above copyright notice, this list of conditions and the following
     disclaimer in the documentation and/or other materials provided with the distribution.
     THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR
     IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND
     FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR
     CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
     DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
     DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER
     IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF
     THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
   Le code de calcul ci-dessous est réécrit pour ce site (même algorithme, sans variables globales).
   ========================================================= */
(function(root){
'use strict';

/* ---------- critères et valeurs admises, dans l’ordre de la spécification (§ 7) ---------- */
const METRICS = {
  /* base (11, obligatoires) */
  AV:['N','A','L','P'], AC:['L','H'], AT:['N','P'], PR:['N','L','H'], UI:['N','P','A'],
  VC:['H','L','N'], VI:['H','L','N'], VA:['H','L','N'], SC:['H','L','N'], SI:['H','L','N'], SA:['H','L','N'],
  /* menace (1) */
  E:['X','A','P','U'],
  /* environnement (14) */
  CR:['X','H','M','L'], IR:['X','H','M','L'], AR:['X','H','M','L'],
  MAV:['X','N','A','L','P'], MAC:['X','L','H'], MAT:['X','N','P'], MPR:['X','N','L','H'], MUI:['X','N','P','A'],
  MVC:['X','H','L','N'], MVI:['X','H','L','N'], MVA:['X','H','L','N'], MSC:['X','H','L','N'], MSI:['X','S','H','L','N'], MSA:['X','S','H','L','N'],
  /* complémentaires (6) : sans effet sur la note */
  S:['X','N','P'], AU:['X','N','Y'], R:['X','A','U','I'], V:['X','D','C'], RE:['X','L','M','H'], U:['X','Clear','Green','Amber','Red']
};
const ORDER = Object.keys(METRICS);
const BASE = ORDER.slice(0, 11);
const ENV = ['CR','IR','AR','MAV','MAC','MAT','MPR','MUI','MVC','MVI','MVA','MSC','MSI','MSA'];
const SUPP = ['S','AU','R','V','RE','U'];
const GROUP = m => BASE.includes(m) ? 'base' : m === 'E' ? 'threat' : ENV.includes(m) ? 'env' : 'supp';
const PREFIX = 'CVSS:4.0/';
const MAXLEN = 400;

/* ---------- lecture d’un vecteur ---------- */
/* Rend {ok, metrics, errors, warnings, vector (forme normalisée), nomenclature}.
   errors : {code:'empty'|'long'|'prefix'|'syntax'|'unknown'|'value'|'dup'|'missing', metric, value}
   warnings : {code:'order'} quand les critères ne sont pas dans l’ordre de la spécification. */
function parse(text){
  const out = {ok:false, metrics:{}, errors:[], warnings:[], vector:'', nomenclature:''};
  const s = String(text == null ? '' : text).trim();
  if (!s){ out.errors.push({code:'empty'}); return out; }
  if (s.length > MAXLEN){ out.errors.push({code:'long'}); return out; }
  if (!s.startsWith(PREFIX)){ out.errors.push({code:'prefix', value:s.slice(0, 12)}); return out; }
  const parts = s.slice(PREFIX.length).split('/');
  let lastIdx = -1;
  for (const p of parts){
    const m = /^([A-Z]{1,3}):([A-Za-z]{1,5})$/.exec(p);
    if (!m){ out.errors.push({code:'syntax', value:p.slice(0, 20)}); continue; }
    const [, k, v] = m;
    if (!METRICS[k]){ out.errors.push({code:'unknown', metric:k}); continue; }
    if (k in out.metrics){ out.errors.push({code:'dup', metric:k}); continue; }
    if (!METRICS[k].includes(v)){ out.errors.push({code:'value', metric:k, value:v}); continue; }
    const idx = ORDER.indexOf(k);
    if (idx < lastIdx && !out.warnings.some(w => w.code === 'order')) out.warnings.push({code:'order'});
    lastIdx = Math.max(lastIdx, idx);
    out.metrics[k] = v;
  }
  for (const k of BASE) if (!(k in out.metrics)) out.errors.push({code:'missing', metric:k});
  if (out.errors.length) return out;
  out.ok = true;
  out.vector = vectorOf(out.metrics);
  out.nomenclature = nomenclature(out.metrics);
  return out;
}
/* forme normalisée : ordre de la spécification, valeurs « X » (non renseignées) omises */
function vectorOf(M){
  return PREFIX + ORDER.filter(k => M[k] && (BASE.includes(k) || M[k] !== 'X')).map(k => k + ':' + M[k]).join('/');
}
/* Nomenclature (§ 1.3) : CVSS-B (base), CVSS-BT (+ menace), CVSS-BE (+ environnement), CVSS-BTE (les trois) */
function nomenclature(M){
  const t = M.E && M.E !== 'X', e = ENV.some(k => M[k] && M[k] !== 'X');
  return 'CVSS-B' + (t ? 'T' : '') + (e ? 'E' : '');
}

/* ---------- calcul de la note (§ 8.2) ---------- */
const LOOKUP = {
  '000000':10, '000001':9.9, '000010':9.8, '000011':9.5, '000020':9.5, '000021':9.2, '000100':10, '000101':9.6,
  '000110':9.3, '000111':8.7, '000120':9.1, '000121':8.1, '000200':9.3, '000201':9, '000210':8.9, '000211':8,
  '000220':8.1, '000221':6.8, '001000':9.8, '001001':9.5, '001010':9.5, '001011':9.2, '001020':9, '001021':8.4,
  '001100':9.3, '001101':9.2, '001110':8.9, '001111':8.1, '001120':8.1, '001121':6.5, '001200':8.8, '001201':8,
  '001210':7.8, '001211':7, '001220':6.9, '001221':4.8, '002001':9.2, '002011':8.2, '002021':7.2, '002101':7.9,
  '002111':6.9, '002121':5, '002201':6.9, '002211':5.5, '002221':2.7, '010000':9.9, '010001':9.7, '010010':9.5,
  '010011':9.2, '010020':9.2, '010021':8.5, '010100':9.5, '010101':9.1, '010110':9, '010111':8.3, '010120':8.4,
  '010121':7.1, '010200':9.2, '010201':8.1, '010210':8.2, '010211':7.1, '010220':7.2, '010221':5.3, '011000':9.5,
  '011001':9.3, '011010':9.2, '011011':8.5, '011020':8.5, '011021':7.3, '011100':9.2, '011101':8.2, '011110':8,
  '011111':7.2, '011120':7, '011121':5.9, '011200':8.4, '011201':7, '011210':7.1, '011211':5.2, '011220':5,
  '011221':3, '012001':8.6, '012011':7.5, '012021':5.2, '012101':7.1, '012111':5.2, '012121':2.9, '012201':6.3,
  '012211':2.9, '012221':1.7, '100000':9.8, '100001':9.5, '100010':9.4, '100011':8.7, '100020':9.1, '100021':8.1,
  '100100':9.4, '100101':8.9, '100110':8.6, '100111':7.4, '100120':7.7, '100121':6.4, '100200':8.7, '100201':7.5,
  '100210':7.4, '100211':6.3, '100220':6.3, '100221':4.9, '101000':9.4, '101001':8.9, '101010':8.8, '101011':7.7,
  '101020':7.6, '101021':6.7, '101100':8.6, '101101':7.6, '101110':7.4, '101111':5.8, '101120':5.9, '101121':5,
  '101200':7.2, '101201':5.7, '101210':5.7, '101211':5.2, '101220':5.2, '101221':2.5, '102001':8.3, '102011':7,
  '102021':5.4, '102101':6.5, '102111':5.8, '102121':2.6, '102201':5.3, '102211':2.1, '102221':1.3, '110000':9.5,
  '110001':9, '110010':8.8, '110011':7.6, '110020':7.6, '110021':7, '110100':9, '110101':7.7, '110110':7.5,
  '110111':6.2, '110120':6.1, '110121':5.3, '110200':7.7, '110201':6.6, '110210':6.8, '110211':5.9, '110220':5.2,
  '110221':3, '111000':8.9, '111001':7.8, '111010':7.6, '111011':6.7, '111020':6.2, '111021':5.8, '111100':7.4,
  '111101':5.9, '111110':5.7, '111111':5.7, '111120':4.7, '111121':2.3, '111200':6.1, '111201':5.2, '111210':5.7,
  '111211':2.9, '111220':2.4, '111221':1.6, '112001':7.1, '112011':5.9, '112021':3, '112101':5.8, '112111':2.6,
  '112121':1.5, '112201':2.3, '112211':1.3, '112221':0.6, '200000':9.3, '200001':8.7, '200010':8.6, '200011':7.2,
  '200020':7.5, '200021':5.8, '200100':8.6, '200101':7.4, '200110':7.4, '200111':6.1, '200120':5.6, '200121':3.4,
  '200200':7, '200201':5.4, '200210':5.2, '200211':4, '200220':4, '200221':2.2, '201000':8.5, '201001':7.5,
  '201010':7.4, '201011':5.5, '201020':6.2, '201021':5.1, '201100':7.2, '201101':5.7, '201110':5.5, '201111':4.1,
  '201120':4.6, '201121':1.9, '201200':5.3, '201201':3.6, '201210':3.4, '201211':1.9, '201220':1.9, '201221':0.8,
  '202001':6.4, '202011':5.1, '202021':2, '202101':4.7, '202111':2.1, '202121':1.1, '202201':2.4, '202211':0.9,
  '202221':0.4, '210000':8.8, '210001':7.5, '210010':7.3, '210011':5.3, '210020':6, '210021':5, '210100':7.3,
  '210101':5.5, '210110':5.9, '210111':4, '210120':4.1, '210121':2, '210200':5.4, '210201':4.3, '210210':4.5,
  '210211':2.2, '210220':2, '210221':1.1, '211000':7.5, '211001':5.5, '211010':5.8, '211011':4.5, '211020':4,
  '211021':2.1, '211100':6.1, '211101':5.1, '211110':4.8, '211111':1.8, '211120':2, '211121':0.9, '211200':4.6,
  '211201':1.8, '211210':1.7, '211211':0.7, '211220':0.8, '211221':0.2, '212001':5.3, '212011':2.4, '212021':1.4,
  '212101':2.4, '212111':1.2, '212121':0.5, '212201':1, '212211':0.3, '212221':0.1
};
const MAX_COMPOSED = {
  eq1: {0:['AV:N/PR:N/UI:N/'], 1:['AV:A/PR:N/UI:N/','AV:N/PR:L/UI:N/','AV:N/PR:N/UI:P/'], 2:['AV:P/PR:N/UI:N/','AV:A/PR:L/UI:P/']},
  eq2: {0:['AC:L/AT:N/'], 1:['AC:H/AT:N/','AC:L/AT:P/']},
  eq3: {
    0: {0:['VC:H/VI:H/VA:H/CR:H/IR:H/AR:H/'], 1:['VC:H/VI:H/VA:L/CR:M/IR:M/AR:H/','VC:H/VI:H/VA:H/CR:M/IR:M/AR:M/']},
    1: {0:['VC:L/VI:H/VA:H/CR:H/IR:H/AR:H/','VC:H/VI:L/VA:H/CR:H/IR:H/AR:H/'], 1:['VC:L/VI:H/VA:L/CR:H/IR:M/AR:H/','VC:L/VI:H/VA:H/CR:H/IR:M/AR:M/','VC:H/VI:L/VA:H/CR:M/IR:H/AR:M/','VC:H/VI:L/VA:L/CR:M/IR:H/AR:H/','VC:L/VI:L/VA:H/CR:H/IR:H/AR:M/']},
    2: {1:['VC:L/VI:L/VA:L/CR:H/IR:H/AR:H/']}
  },
  eq4: {0:['SC:H/SI:S/SA:S/'], 1:['SC:H/SI:H/SA:H/'], 2:['SC:L/SI:L/SA:L/']},
  eq5: {0:['E:A/'], 1:['E:P/'], 2:['E:U/']}
};
/* profondeur de chaque macro-vecteur (distance de sévérité maximale + 1), en pas de 0,1 */
const MAX_SEVERITY = {
  eq1: {0:1, 1:4, 2:5}, eq2: {0:1, 1:2},
  eq3eq6: {0:{0:7, 1:6}, 1:{0:8, 1:8}, 2:{1:10}},
  eq4: {0:6, 1:5, 2:4}
};
const LEVELS = {
  AV:{N:0, A:0.1, L:0.2, P:0.3}, PR:{N:0, L:0.1, H:0.2}, UI:{N:0, P:0.1, A:0.2},
  AC:{L:0, H:0.1}, AT:{N:0, P:0.1},
  VC:{H:0, L:0.1, N:0.2}, VI:{H:0, L:0.1, N:0.2}, VA:{H:0, L:0.1, N:0.2},
  SC:{H:0.1, L:0.2, N:0.3}, SI:{S:0, H:0.1, L:0.2, N:0.3}, SA:{S:0, H:0.1, L:0.2, N:0.3},
  CR:{H:0, M:0.1, L:0.2}, IR:{H:0, M:0.1, L:0.2}, AR:{H:0, M:0.1, L:0.2}
};
/* valeur effective d’un critère : la valeur modifiée (M…) l’emporte ; E, CR, IR, AR non renseignés valent le pire cas */
function eff(M, k){
  const v = M[k];
  if (k === 'E' && (!v || v === 'X')) return 'A';
  if ((k === 'CR' || k === 'IR' || k === 'AR') && (!v || v === 'X')) return 'H';
  const mod = M['M' + k];
  if (mod && mod !== 'X') return mod;
  return v;
}
function macroVector(M){
  const g = k => eff(M, k);
  const eq1 = g('AV') === 'N' && g('PR') === 'N' && g('UI') === 'N' ? 0
    : (g('AV') === 'N' || g('PR') === 'N' || g('UI') === 'N') && g('AV') !== 'P' ? 1 : 2;
  const eq2 = g('AC') === 'L' && g('AT') === 'N' ? 0 : 1;
  const eq3 = g('VC') === 'H' && g('VI') === 'H' ? 0 : (g('VC') === 'H' || g('VI') === 'H' || g('VA') === 'H') ? 1 : 2;
  const eq4 = g('MSI') === 'S' || g('MSA') === 'S' ? 0 : (g('SC') === 'H' || g('SI') === 'H' || g('SA') === 'H') ? 1 : 2;
  const eq5 = {A:0, P:1, U:2}[g('E')];
  const eq6 = (g('CR') === 'H' && g('VC') === 'H') || (g('IR') === 'H' && g('VI') === 'H') || (g('AR') === 'H' && g('VA') === 'H') ? 0 : 1;
  return '' + eq1 + eq2 + eq3 + eq4 + eq5 + eq6;
}
const valIn = (k, s) => { const m = new RegExp('(?:^|/)' + k + ':([A-Z])').exec(s); return m ? m[1] : undefined; };
function score(M){
  if (['VC','VI','VA','SC','SI','SA'].every(k => eff(M, k) === 'N')) return 0;
  const mv = macroVector(M), value = LOOKUP[mv];
  const [eq1, eq2, eq3, eq4, eq5, eq6] = [...mv].map(Number);
  const at = (a, b, c, d, e, f) => LOOKUP['' + a + b + c + d + e + f];
  /* note du macro-vecteur immédiatement moins sévère, pour chaque équivalence (absente : NaN, ignorée) */
  const lower1 = at(eq1 + 1, eq2, eq3, eq4, eq5, eq6);
  const lower2 = at(eq1, eq2 + 1, eq3, eq4, eq5, eq6);
  let lower36;
  if (eq3 === 0 && eq6 === 0){
    const l = at(eq1, eq2, eq3, eq4, eq5, 1), r = at(eq1, eq2, 1, eq4, eq5, eq6);
    lower36 = l > r ? l : r;
  } else if (eq3 === 1 && eq6 === 0) lower36 = at(eq1, eq2, eq3, eq4, eq5, 1);
  else if (eq6 === 1 && eq3 < 2) lower36 = at(eq1, eq2, eq3 + 1, eq4, eq5, eq6);
  else lower36 = at(eq1, eq2, eq3 + 1, eq4, eq5, eq6 + 1);
  const lower4 = at(eq1, eq2, eq3, eq4 + 1, eq5, eq6);
  const lower5 = at(eq1, eq2, eq3, eq4, eq5 + 1, eq6);
  /* vecteurs les plus sévères du macro-vecteur ; on garde le premier qui « domine » le vecteur à noter */
  const maxes = [];
  for (const a of MAX_COMPOSED.eq1[eq1]) for (const b of MAX_COMPOSED.eq2[eq2]) for (const c of MAX_COMPOSED.eq3[eq3][eq6])
    for (const d of MAX_COMPOSED.eq4[eq4]) for (const e of MAX_COMPOSED.eq5[eq5]) maxes.push(a + b + c + d + e);
  const keys = ['AV','PR','UI','AC','AT','VC','VI','VA','SC','SI','SA','CR','IR','AR'];
  let dist = {};
  for (const mx of maxes){
    dist = {};
    for (const k of keys) dist[k] = LEVELS[k][eff(M, k)] - LEVELS[k][valIn(k, mx)];
    if (!keys.some(k => dist[k] < 0)) break;
  }
  const cur = {
    eq1: dist.AV + dist.PR + dist.UI,
    eq2: dist.AC + dist.AT,
    eq3eq6: dist.VC + dist.VI + dist.VA + dist.CR + dist.IR + dist.AR,
    eq4: dist.SC + dist.SI + dist.SA
  };
  const step = 0.1;
  const depth = {eq1: MAX_SEVERITY.eq1[eq1] * step, eq2: MAX_SEVERITY.eq2[eq2] * step, eq3eq6: MAX_SEVERITY.eq3eq6[eq3][eq6] * step, eq4: MAX_SEVERITY.eq4[eq4] * step};
  let n = 0, sum = 0;
  const add = (lower, curD, dep) => {
    const avail = value - lower;
    if (isNaN(avail)) return;
    n++;
    if (dep !== undefined) sum += avail * (curD / dep);
  };
  add(lower1, cur.eq1, depth.eq1);
  add(lower2, cur.eq2, depth.eq2);
  add(lower36, cur.eq3eq6, depth.eq3eq6);
  add(lower4, cur.eq4, depth.eq4);
  add(lower5);   // EQ5 : la proportion est toujours nulle
  let v = value - (n ? sum / n : 0);
  if (v < 0) v = 0;
  if (v > 10) v = 10;
  /* arrondi à une décimale, moitié vers le haut (le petit epsilon corrige les erreurs d’arrondi binaire, comme python-cvss) */
  return Math.round((v + 1e-6) * 10) / 10;
}
/* Échelle qualitative (§ 5) */
function severity(s){
  return s === 0 ? 'none' : s < 4 ? 'low' : s < 7 ? 'medium' : s < 9 ? 'high' : 'critical';
}

/* ---------- textes (FR / EN) ---------- */
const TXT = {
 fr: {
  groups: {base:'Base : la faille elle-même', threat:'Menace : ce qu’on sait des attaques', env:'Environnement : votre contexte', supp:'Complémentaires : informations, sans effet sur la note'},
  sev: {none:'Aucune', low:'Faible', medium:'Moyenne', high:'Élevée', critical:'Critique'},
  nom: {'CVSS-B':'CVSS-B : note de base seule', 'CVSS-BT':'CVSS-BT : base + menace', 'CVSS-BE':'CVSS-BE : base + environnement', 'CVSS-BTE':'CVSS-BTE : base + menace + environnement'},
  err: {
    empty:'Collez un vecteur qui commence par CVSS:4.0/', long:'Vecteur trop long (400 caractères au plus).',
    prefix:'Le vecteur doit commencer par « CVSS:4.0/ » (un vecteur CVSS 3.1 ne se lit pas avec la version 4.0).',
    syntax:v => `« ${v} » n’a pas la forme CRITÈRE:VALEUR.`, unknown:k => `Critère inconnu en CVSS 4.0 : ${k}.`,
    value:(k, v) => `Valeur « ${v} » impossible pour ${k}.`, dup:k => `${k} apparaît deux fois.`, missing:k => `Critère de base manquant : ${k}.`,
    order:'Les critères ne sont pas dans l’ordre de la spécification : la note est calculée, mais un outil strict pourrait refuser ce vecteur.'
  },
  m: {
   AV:['Vecteur d’attaque', {N:'Réseau : exploitable à distance', A:'Adjacent : depuis le même réseau local ou Bluetooth', L:'Local : il faut déjà un accès à la machine', P:'Physique : il faut toucher l’appareil'}],
   AC:['Complexité de l’attaque', {L:'Faible : rien à contourner', H:'Élevée : il faut contourner une protection (par exemple une randomisation de la mémoire)'}],
   AT:['Conditions d’attaque', {N:'Aucune : ça marche dans la configuration courante', P:'Présentes : il faut une situation particulière (course, configuration rare, position sur le réseau)'}],
   PR:['Privilèges requis', {N:'Aucun : sans compte', L:'Faibles : un compte ordinaire', H:'Élevés : un compte administrateur'}],
   UI:['Interaction d’un utilisateur', {N:'Aucune', P:'Passive : la victime n’a qu’à afficher une page ou un message', A:'Active : la victime doit cliquer, installer ou accepter quelque chose'}],
   VC:['Confidentialité du système vulnérable', {H:'Forte : toutes les données lisibles', L:'Partielle', N:'Aucune'}],
   VI:['Intégrité du système vulnérable', {H:'Forte : tout peut être modifié', L:'Partielle', N:'Aucune'}],
   VA:['Disponibilité du système vulnérable', {H:'Forte : arrêt complet possible', L:'Partielle : ralentissement', N:'Aucune'}],
   SC:['Confidentialité des systèmes suivants', {H:'Forte', L:'Partielle', N:'Aucune'}],
   SI:['Intégrité des systèmes suivants', {H:'Forte', L:'Partielle', N:'Aucune'}],
   SA:['Disponibilité des systèmes suivants', {H:'Forte', L:'Partielle', N:'Aucune'}],
   E:['Maturité de l’exploitation', {X:'Non renseignée (comptée comme « attaquée »)', A:'Attaquée : des attaques sont signalées ou un outil d’attaque circule', P:'Preuve de concept publique, sans attaque connue', U:'Rien de public connu'}],
   CR:['Besoin de confidentialité chez vous', {X:'Non renseigné (compté comme élevé)', H:'Élevé', M:'Moyen', L:'Faible'}],
   IR:['Besoin d’intégrité chez vous', {X:'Non renseigné (compté comme élevé)', H:'Élevé', M:'Moyen', L:'Faible'}],
   AR:['Besoin de disponibilité chez vous', {X:'Non renseigné (compté comme élevé)', H:'Élevé', M:'Moyen', L:'Faible'}],
   MSI:['Intégrité des systèmes suivants, chez vous', {S:'Sécurité des personnes en jeu'}],
   MSA:['Disponibilité des systèmes suivants, chez vous', {S:'Sécurité des personnes en jeu'}],
   S:['Sécurité des personnes', {N:'Négligeable', P:'Présente'}],
   AU:['Automatisable', {N:'Non', Y:'Oui : l’attaque peut se répéter seule, comme un ver'}],
   R:['Rétablissement', {A:'Automatique', U:'Par une personne', I:'Impossible'}],
   V:['Densité de valeur', {D:'Diffuse : peu à gagner par cible', C:'Concentrée : une cible riche'}],
   RE:['Effort de correction', {L:'Faible', M:'Modéré', H:'Élevé'}],
   U:['Urgence donnée par l’éditeur', {Clear:'Clear', Green:'Green', Amber:'Amber', Red:'Red'}]
  },
  mod:'Modifié chez vous : ', xval:'Non renseigné'
 },
 en: {
  groups: {base:'Base: the flaw itself', threat:'Threat: what is known about attacks', env:'Environmental: your context', supp:'Supplemental: information only, no effect on the score'},
  sev: {none:'None', low:'Low', medium:'Medium', high:'High', critical:'Critical'},
  nom: {'CVSS-B':'CVSS-B: base score only', 'CVSS-BT':'CVSS-BT: base + threat', 'CVSS-BE':'CVSS-BE: base + environmental', 'CVSS-BTE':'CVSS-BTE: base + threat + environmental'},
  err: {
    empty:'Paste a vector that starts with CVSS:4.0/', long:'Vector too long (400 characters at most).',
    prefix:'The vector must start with “CVSS:4.0/” (a CVSS 3.1 vector cannot be read as version 4.0).',
    syntax:v => `“${v}” is not in the METRIC:VALUE form.`, unknown:k => `Unknown metric in CVSS 4.0: ${k}.`,
    value:(k, v) => `“${v}” is not a possible value for ${k}.`, dup:k => `${k} appears twice.`, missing:k => `Missing base metric: ${k}.`,
    order:'The metrics are not in the order set by the specification: the score is calculated, but a strict tool might reject this vector.'
  },
  m: {
   AV:['Attack vector', {N:'Network: exploitable remotely', A:'Adjacent: from the same local network or Bluetooth', L:'Local: access to the machine is already needed', P:'Physical: the device must be touched'}],
   AC:['Attack complexity', {L:'Low: nothing to get around', H:'High: a protection must be bypassed (memory randomisation, for example)'}],
   AT:['Attack requirements', {N:'None: works in the usual configuration', P:'Present: a particular situation is needed (race condition, rare setting, network position)'}],
   PR:['Privileges required', {N:'None: no account needed', L:'Low: an ordinary account', H:'High: an administrator account'}],
   UI:['User interaction', {N:'None', P:'Passive: the victim only has to view a page or message', A:'Active: the victim must click, install or accept something'}],
   VC:['Confidentiality of the vulnerable system', {H:'High: all data readable', L:'Low: partial', N:'None'}],
   VI:['Integrity of the vulnerable system', {H:'High: anything can be changed', L:'Low: partial', N:'None'}],
   VA:['Availability of the vulnerable system', {H:'High: full shutdown possible', L:'Low: slowdown', N:'None'}],
   SC:['Confidentiality of subsequent systems', {H:'High', L:'Low', N:'None'}],
   SI:['Integrity of subsequent systems', {H:'High', L:'Low', N:'None'}],
   SA:['Availability of subsequent systems', {H:'High', L:'Low', N:'None'}],
   E:['Exploit maturity', {X:'Not defined (counted as “attacked”)', A:'Attacked: attacks are reported or an attack tool is available', P:'Public proof of concept, no known attack', U:'Nothing public known'}],
   CR:['Your confidentiality requirement', {X:'Not defined (counted as high)', H:'High', M:'Medium', L:'Low'}],
   IR:['Your integrity requirement', {X:'Not defined (counted as high)', H:'High', M:'Medium', L:'Low'}],
   AR:['Your availability requirement', {X:'Not defined (counted as high)', H:'High', M:'Medium', L:'Low'}],
   MSI:['Integrity of subsequent systems, in your context', {S:'Human safety at stake'}],
   MSA:['Availability of subsequent systems, in your context', {S:'Human safety at stake'}],
   S:['Safety', {N:'Negligible', P:'Present'}],
   AU:['Automatable', {N:'No', Y:'Yes: the attack can repeat by itself, like a worm'}],
   R:['Recovery', {A:'Automatic', U:'User', I:'Irrecoverable'}],
   V:['Value density', {D:'Diffuse: little to gain per target', C:'Concentrated: a rich target'}],
   RE:['Response effort', {L:'Low', M:'Moderate', H:'High'}],
   U:['Provider urgency', {Clear:'Clear', Green:'Green', Amber:'Amber', Red:'Red'}]
  },
  mod:'Modified in your context: ', xval:'Not defined'
 }
};
/* Libellé d’un critère et de sa valeur (les critères « M… » reprennent le critère de base) */
function describe(k, v, lang){
  const T = TXT[lang] || TXT.fr, base = k.length === 3 && k[0] === 'M' ? k.slice(1) : null;
  const own = T.m[k], ref = T.m[base || k] || [k, {}];
  const name = base ? T.mod + ref[0].charAt(0).toLowerCase() + ref[0].slice(1) : ref[0];
  const val = v === 'X' ? T.xval : (own && own[1][v]) || ref[1][v] || v;
  return {group: GROUP(k), name, value: val};
}

/* Exemples tirés de la page officielle des exemples du FIRST (vecteurs publics, consultés le 18 décembre 2026) */
const EXAMPLES = [
  {id:'log4shell', label:'CVE-2021-44228 (Log4Shell)', v:'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:A'},
  {id:'heartbleed', label:'CVE-2014-0160 (Heartbleed)', v:'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N/E:A'},
  {id:'local', label:'CVE-2022-41741', v:'CVSS:4.0/AV:L/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N'},
  {id:'unreported', label:'CVE-2020-3549', v:'CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:U'}
];

const api = {parse, score, severity, macroVector, vectorOf, nomenclature, describe, METRICS, ORDER, GROUP, TXT, EXAMPLES};
root.CVSS4 = api;
})(typeof window !== 'undefined' ? window : globalThis);

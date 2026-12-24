/* Tests de la conversion des registres de risques déjà enregistrés (outil-risques.js depuis le lot F3, CY.riskMigrate), sans dépendance.
   Les données gardées dans le navigateur (clé cyber-risques-v1) avant le lot 2 doivent toujours se lire :
   mêmes clés (id, nom, actif, p, i, t, own, act), « Transférer » devient « Partager » (ISO/IEC 27005:2022),
   les nouveaux champs (rp, ri : risque résiduel ; rev : date de revue ; acc : accepté par) ne sont gardés que s’ils sont valides.
   Lancer depuis la racine du site : node tests/risques.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
/* app.js touche au DOM dès son chargement : un objet « bouche-trou » répond à tout (même méthode que tests/i18n.test.mjs) */
const any = new Proxy(function(){}, {
  get: (o, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : any,
  set: () => true, apply: () => any, construct: () => any
});
const ctx = {
  document: any, navigator: {language: 'fr-FR'}, location: {hash: '', origin: '', pathname: '/'},
  localStorage: {getItem: () => null, setItem(){}}, matchMedia: () => ({matches: false, addEventListener(){}}),
  addEventListener(){}, scrollTo(){}, MutationObserver: function(){ return any; }, console
};
ctx.window = ctx;
vm.createContext(ctx);
/* lot 5 de la V3 : extras.js n'existe plus (« L'essentiel » et sources dans articles/<langue>/<slug>.js, sans effet sur ce test). */
/* lot F3 : l'outil est sorti d'app.js dans outil-risques.js, chargé après lui */
/* lot 6 de la V3 : textes et registre d'exemple dans outil-risques-fr.js et outil-risques-en.js */
['data.js', 'ui-text.js', 'app.js', 'outil-risques.js', 'outil-risques-fr.js', 'outil-risques-en.js'].forEach(f => vm.runInContext(read(f), ctx, {filename: f}));
const M = ctx.CY && ctx.CY.riskMigrate;
assert.equal(typeof M, 'function', 'CY.riskMigrate is exposed');
const plain = x => JSON.parse(JSON.stringify(x));

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

/* registre tel qu’enregistré par le lot 1 (format d’origine) */
const OLD = [
  {id:1, nom:'Rançongiciel sur le serveur de fichiers', actif:'Serveur de fichiers', p:3, i:5, t:'Réduire', own:'Responsable IT', act:'Sauvegardes hors ligne testées chaque mois'},
  {id:3, nom:'Panne prolongée du fournisseur cloud', actif:'Application de facturation', p:2, i:4, t:'Transférer', own:'Direction', act:'Clause de disponibilité'},
  {id:7, nom:'Mon risque', actif:'', p:'4', i:'2', t:'Accepter', own:'', act:''}
];
test('old records keep their keys and values', () => {
  const r = plain(M(OLD));
  assert.equal(r.length, 3);
  assert.deepEqual(r[0], OLD[0]);
  assert.deepEqual(Object.keys(r[2]).sort(), ['act', 'actif', 'i', 'id', 'nom', 'own', 'p', 't']);
  assert.equal(r[2].p, 4); assert.equal(r[2].i, 2, 'numbers stored as text are converted');
});
test('« Transférer » becomes « Partager » (ISO/IEC 27005:2022 vocabulary)', () => {
  assert.equal(M(OLD)[1].t, 'Partager');
});
test('new fields are kept when valid', () => {
  const r = plain(M([{...OLD[0], rp:2, ri:3, rev:'2027-03-01', acc:'Direction'}]))[0];
  assert.equal(r.rp, 2); assert.equal(r.ri, 3); assert.equal(r.rev, '2027-03-01'); assert.equal(r.acc, 'Direction');
});
test('invalid new fields are dropped, out-of-range levels fixed', () => {
  const r = plain(M([{...OLD[0], p:9, i:0, rp:7, ri:2, rev:'demain', acc:'   ', t:'Ignorer'}]))[0];
  assert.equal(r.p, 3); assert.equal(r.i, 3); assert.equal(r.t, 'Réduire');
  assert.ok(!('rp' in r) && !('ri' in r) && !('rev' in r) && !('acc' in r));
  const half = plain(M([{...OLD[0], rp:2}]))[0];
  assert.ok(!('rp' in half), 'residual needs both likelihood and impact');
  const bad = plain(M([{...OLD[0], rev:'2027-13-45'}]))[0];
  assert.ok(!('rev' in bad), 'impossible date dropped');
});
test('unreadable entries are skipped, duplicate ids renumbered', () => {
  const r = plain(M([null, 'x', {nom:''}, {id:1, nom:'A'}, {id:1, nom:'B'}, {nom:'C'}]));
  assert.deepEqual(r.map(x => x.nom), ['A', 'B', 'C']);
  assert.equal(new Set(r.map(x => x.id)).size, 3);
});
test('not an array: null (the example register is used instead)', () => {
  assert.equal(M(null), null); assert.equal(M({}), null); assert.equal(M('[]'), null);
});
test('converting twice changes nothing', () => {
  const once = plain(M(OLD)), twice = plain(M(once));
  assert.deepEqual(twice, once);
});
test('long texts are capped', () => {
  const r = M([{nom:'x'.repeat(5000), act:'y'.repeat(5000)}])[0];
  assert.equal(r.nom.length, 200); assert.equal(r.act.length, 400);
});
test('FR and EN labels for the new fields exist', () => {
  for (const k of ['rRes', 'rResH', 'rResNone', 'rRev', 'rAcc', 'rAccPh', 'rAccBy', 'rDue']) for (const l of ['fr', 'en']) assert.ok(ctx.CY.UI[l][k], l + ' ' + k);
  for (const l of ['fr', 'en']) assert.equal(ctx.CY.UI[l].rCols.length, 10);
  assert.equal(ctx.CY.UI.fr.treat['Transférer'], 'Partager');
});

let pass = 0;
for (const [name, fn] of tests){
  try { fn(); pass++; } catch (e){ console.error('✗ ' + name + '\n  ' + e.message); }
}
console.log(`\n${pass}/${tests.length} tests passed`);
if (pass !== tests.length) process.exit(1);

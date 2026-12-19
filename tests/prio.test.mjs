/* Tests de la règle unique de priorisation (calc-prio.js, CYPrio), sans dépendance.
   Principe validé par la revue CISO du lot 0-bis : une faille exploitée activement (KEV) ne descend jamais sous P1,
   quelle que soit l'exposition ; exploitée et exposée sur Internet : P0 ; l'EPSS est une probabilité, jamais un multiplicateur.
   Lancer depuis la racine du site : node tests/prio.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../calc-prio.js', import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);
const P = ctx.CYPrio;
assert.ok(P && typeof P.prio === 'function' && typeof P.migrate === 'function', 'CYPrio.prio et CYPrio.migrate exposés');
const plain = x => JSON.parse(JSON.stringify(x));

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const EXPOS = ['internet', 'interne', 'isole'], CRITS = ['critique', 'important', 'standard'], EXPLS = ['aucun', 'public', 'actif'];

test('exploitée activement, réseau interne : P1 au moins (cas relevé par l’audit : CVSS 5, important)', () => {
  const r = P.prio({cvss: 5, expl: 'actif', expo: 'interne', crit: 'important'});
  assert.equal(r.p, 1); assert.equal(r.why, 'floor'); assert.equal(r.days, 7);
});
test('exploitée activement, exposée sur Internet : P0 (urgence), même avec un CVSS faible', () => {
  for (const cvss of [0, 2.1, 5, 9.8]) assert.equal(P.prio({cvss, expl: 'actif', expo: 'internet', crit: 'standard'}).p, 0);
  assert.equal(P.prio({cvss: 7, kev: true, expo: 'internet', crit: 'important'}).p, 0, 'kev: true vaut exploitation active');
});
test('non exploitée, isolée : peut attendre (P3 ou P4), même avec un CVSS de 10', () => {
  assert.equal(P.prio({cvss: 10, expl: 'aucun', expo: 'isole', crit: 'standard'}).p, 3);
  assert.equal(P.prio({cvss: 3, expl: 'aucun', expo: 'isole', crit: 'standard'}).p, 4);
});
test('plancher : sur toutes les combinaisons (CVSS de 0 à 10 par pas de 0,1), une faille exploitée n’est jamais sous P1', () => {
  let n = 0;
  for (let k = 0; k <= 100; k++) for (const expo of EXPOS) for (const crit of CRITS){
    const r = P.prio({cvss: k / 10, expl: 'actif', expo, crit}); n++;
    assert.ok(r.p <= 1, `CVSS ${k / 10} ${expo} ${crit} → P${r.p}`);
    if (expo === 'internet') assert.equal(r.p, 0);
  }
  assert.equal(n, 909);
});
test('cas limites du CVSS : 0 et 10, valeurs hors bornes ramenées dans 0-10', () => {
  assert.equal(P.prio({cvss: 0, expl: 'aucun', expo: 'internet', crit: 'critique'}).p, 4);
  assert.equal(P.prio({cvss: 10, expl: 'aucun', expo: 'internet', crit: 'critique'}).p, 1);
  assert.equal(P.prio({cvss: 10, expl: 'aucun', expo: 'internet', crit: 'critique'}).s, 12);
  assert.equal(P.prio({cvss: 42, expl: 'aucun', expo: 'interne', crit: 'standard'}).s, P.prio({cvss: 10, expl: 'aucun', expo: 'interne', crit: 'standard'}).s);
  assert.equal(P.prio({cvss: -3, expl: 'aucun', expo: 'internet', crit: 'standard'}).s, 0);
});
test('champs manquants ou inconnus : hypothèse prudente, signalée, et aucune erreur', () => {
  const r = P.prio({});
  assert.deepEqual(plain(r.missing), ['cvss', 'expo', 'crit', 'expl']);
  assert.equal(r.s, 10); assert.equal(r.p, 1);
  assert.doesNotThrow(() => P.prio(null)); assert.doesNotThrow(() => P.prio(undefined)); assert.doesNotThrow(() => P.prio({cvss: 'abc', expo: '__proto__', crit: 'constructor', expl: 'toString'}));
  const w = P.prio({cvss: 'abc', expo: '__proto__', crit: 'constructor', expl: 'toString'});
  assert.deepEqual(plain(w.missing), ['cvss', 'expo', 'crit', 'expl']);
  assert.ok(Number.isFinite(w.s) && w.p >= 0 && w.p <= 4);
  assert.equal(P.prio({cvss: '7.5', expl: 'aucun', expo: 'internet', crit: 'important'}).s, 7.5, 'nombre écrit en texte accepté');
  assert.equal(P.prio({expl: 'actif', expo: 'interne', crit: 'standard'}).p, 1, 'CVSS manquant + exploitée interne : P1');
});
test('CVSS vide (champ laissé vide dans l’outil, lot R8) : donnée manquante, jamais lue comme 0', () => {
  for (const cvss of ['', '   ', null, undefined, NaN]){
    const r = P.prio({cvss, expl: 'aucun', expo: 'internet', crit: 'important'});
    assert.deepEqual(plain(r.missing), ['cvss'], `CVSS ${JSON.stringify(cvss)} signalé manquant`);
    assert.equal(r.s, P.prio({cvss: 10, expl: 'aucun', expo: 'internet', crit: 'important'}).s, 'hypothèse prudente : calcul fait avec 10');
    assert.notEqual(r.s, P.prio({cvss: 0, expl: 'aucun', expo: 'internet', crit: 'important'}).s, 'pas le résultat d’un CVSS de 0');
  }
  assert.equal(P.prio({cvss: '', expl: 'aucun', expo: 'interne', crit: 'standard'}).p, 3, '10 × 0,75 × 0,8 = 6 : P3 (pas P4 comme avec 0)');
  assert.equal(P.prio({cvss: '', expl: 'actif', expo: 'interne', crit: 'standard'}).p, 1, 'exploitée : plancher P1 tenu');
  assert.equal(P.prio({cvss: '', expl: 'actif', expo: 'internet', crit: 'standard'}).p, 0, 'exploitée et exposée : P0');
  assert.deepEqual(plain(P.prio({cvss: 0, expl: 'aucun', expo: 'internet', crit: 'important'}).missing), [], 'un vrai 0 saisi reste un 0, sans alerte');
});
test('EPSS : une probabilité, jamais un multiplicateur du score ; avance d’un cran au plus, sans dépasser P1', () => {
  const base = {cvss: 6, expl: 'aucun', expo: 'internet', crit: 'important'};
  const a = P.prio(base), b = P.prio({...base, epss: 0.5}), c = P.prio({...base, epss: 60});
  assert.equal(a.s, b.s); assert.equal(a.s, c.s, 'le score ne change pas avec l’EPSS');
  assert.equal(a.p, 3); assert.equal(b.p, 3); assert.equal(c.p, 2); assert.equal(c.why, 'epss');
  assert.equal(P.prio({cvss: 10, expl: 'aucun', expo: 'internet', crit: 'critique', epss: 97}).p, 1, 'jamais P0 sans exploitation active');
});
test('KEV à EPSS basse : la preuve d’exploitation l’emporte (pas de descente)', () => {
  assert.equal(P.prio({cvss: 6.5, kev: true, epss: 0.8, expo: 'interne', crit: 'standard'}).p, 1);
  assert.equal(P.prio({cvss: 6.5, kev: true, epss: 0.8, expo: 'internet', crit: 'standard'}).p, 0);
});
test('mêmes paliers qu’avant pour les failles non exploitées (pas de changement caché)', () => {
  const E = {internet: 1, interne: 0.75, isole: 0.5}, C = {critique: 1.2, important: 1, standard: 0.8}, X = {aucun: 0, public: 1.5};
  for (let k = 0; k <= 100; k++) for (const expo of EXPOS) for (const crit of CRITS) for (const expl of ['aucun', 'public']){
    const s = k / 10 * E[expo] * C[crit] + X[expl], old = s >= 10 ? 1 : s >= 7 ? 2 : s >= 4 ? 3 : 4;
    assert.equal(P.prio({cvss: k / 10, expl, expo, crit}).p, old);
  }
});
test('vulnMigrate : une donnée stockée d’ancien format ou modifiée ne casse plus l’outil', () => {
  assert.deepEqual(plain(P.migrate(null)), []); assert.deepEqual(plain(P.migrate('x')), []); assert.deepEqual(plain(P.migrate({a: 1})), []);
  const ok = {id: 'DEMO-2026-1234', nom: 'Faille A', name: 'Faille A', asset: 'Portail', desc: 'd', cvss: 9.8, expl: 'public', expo: 'internet', crit: 'critique', inj: true, at: 1766000000000};
  assert.deepEqual(plain(P.migrate([ok])), [ok], 'une entrée valide est gardée telle quelle');
  const r = P.migrate([null, 3, [], {nom: ''}, {nom: 'Vieille faille', cvss: '12', crit: 'haute', expl: 'oui', expo: 'dmz', at: 'hier'}, {name: '<b>x</b>', id: 42, cvss: NaN}]);
  assert.equal(r.length, 2);
  assert.deepEqual(plain(r[0]), {id: 'DEMO', nom: 'Vieille faille', name: 'Vieille faille', asset: '', desc: '', cvss: 10, expl: 'aucun', expo: 'internet', crit: 'important', inj: true});
  assert.equal(r[1].id, '42'); assert.equal(r[1].cvss, 0); assert.equal(r[1].name, '<b>x</b>', 'le texte est gardé (échappé à l’affichage par esc)');
  for (const v of r) assert.doesNotThrow(() => P.prio(v));
  assert.equal(P.migrate(Array.from({length: 30}, (_, i) => ({nom: 'F' + i}))).length, 20);
});

let pass = 0;
for (const [name, fn] of tests){
  try { fn(); pass++; console.log('✓ ' + name); }
  catch(e){ console.log('✗ ' + name + '\n   ' + e.message); }
}
console.log(`${pass}/${tests.length} tests passed`);
if (pass !== tests.length) process.exit(1);

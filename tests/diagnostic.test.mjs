/* Tests du cœur de l'auto-diagnostic NIST CSF 2.0 (diagnostic.js : FN, Q, compute, band), sans dépendance.
   Lot 6 de la V3 (V3-07, AUDIT-V3 D5) : écrit AVANT la refonte de l'intérieur de l'outil, il fige les résultats de 42898e4.
   Le texte exact des déclarations est extrait du fichier (tests/coeur-extrait.mjs) et évalué seul, avec un état ST fourni.
   Lancer depuis la racine du site : node tests/diagnostic.test.mjs */
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { lire, decl } from './coeur-extrait.mjs';

const src = lire('diagnostic.js');
const ctx = {}; vm.createContext(ctx);
const M = vm.runInContext('let ST = {answers: {}};\n' + ['FN', 'Q', 'compute', 'band'].map(n => decl(src, n)).join('\n') + '\n;({compute, band, Q, FN, set: a => { ST = {answers: a}; }})', ctx);
const plain = x => JSON.parse(JSON.stringify(x));
const run = a => { M.set(a); const r = M.compute(); return plain({overall: r.overall, answered: r.answered, na: r.na, fns: r.fns.map(f => [f.id, f.score, f.answered, f.na]), prio: r.prio.map(x => x.q.id + ':' + x.v), band: r.overall === null ? null : M.band(r.overall)}); };
const CASES = {
  vide: {},
  tout0: Object.fromEntries(M.Q.map(q => [q.id, 0])),
  tout4: Object.fromEntries(M.Q.map(q => [q.id, 4])),
  melange: Object.fromEntries(M.Q.map((q, i) => [q.id, i % 6 === 5 ? 'na' : i % 5])),
  partiel: {gv1: 2, gv2: 3, pr1: 1, pr3: 0, rs1: 'na', rc2: 4, de3: 2},
  na: Object.fromEntries(M.Q.map(q => [q.id, 'na']))
};
/* résultats de 42898e4 (avant le lot 6) */
const GOLD = {"vide":{"overall":null,"answered":0,"na":0,"fns":[["gv",null,0,0],["id",null,0,0],["pr",null,0,0],["de",null,0,0],["rs",null,0,0],["rc",null,0,0]],"prio":[],"band":null},"tout0":{"overall":0,"answered":20,"na":0,"fns":[["gv",0,4,0],["id",0,3,0],["pr",0,4,0],["de",0,3,0],["rs",0,3,0],["rc",0,3,0]],"prio":["pr1:0","pr3:0","pr4:0"],"band":0},"tout4":{"overall":100,"answered":20,"na":0,"fns":[["gv",100,4,0],["id",100,3,0],["pr",100,4,0],["de",100,3,0],["rs",100,3,0],["rc",100,3,0]],"prio":["pr1:4","pr3:4","pr4:4"],"band":3},"melange":{"overall":58,"answered":20,"na":3,"fns":[["gv",38,4,0],["id",63,3,1],["pr",56,4,0],["de",63,3,1],["rs",42,3,0],["rc",88,3,1]],"prio":["pr4:0","gv1:0","rs2:0"],"band":2},"partiel":{"overall":57,"answered":7,"na":1,"fns":[["gv",63,2,0],["id",null,0,0],["pr",13,2,0],["de",50,1,0],["rs",null,1,1],["rc",100,1,0]],"prio":["pr3:0","pr1:1","gv1:2"],"band":2},"na":{"overall":null,"answered":20,"na":20,"fns":[["gv",null,4,4],["id",null,3,3],["pr",null,4,4],["de",null,3,3],["rs",null,3,3],["rc",null,3,3]],"prio":[],"band":null}};

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
test('20 questions over the 6 CSF 2.0 functions (4, 3, 4, 3, 3, 3)', () => {
  assert.equal(M.Q.length, 20);
  assert.deepEqual(plain(M.FN), ['gv', 'id', 'pr', 'de', 'rs', 'rc']);
  assert.deepEqual(plain(M.FN.map(f => M.Q.filter(q => q.fn === f).length)), [4, 3, 4, 3, 3, 3]);
});
test('function score = mean of answered levels / 4, rounded; overall = mean of function scores', () => {
  const r = run(CASES.melange);
  assert.equal(r.fns[0][1], Math.round((0 + 1 + 2 + 3) / 4 / 4 * 100));
  const sc = r.fns.map(f => f[1]).filter(v => v !== null);
  assert.equal(r.overall, Math.round(sc.reduce((a, b) => a + b, 0) / sc.length));
});
test('« Sans objet » is counted as answered but never scored', () => {
  const r = run(CASES.na);
  assert.equal(r.answered, 20); assert.equal(r.na, 20); assert.equal(r.overall, null);
});
test('bands: < 25, < 50, < 75, else', () => {
  assert.deepEqual(plain([0, 24, 25, 49, 50, 74, 75, 100].map(M.band)), [0, 0, 1, 1, 2, 2, 3, 3]);
});
test('priorities: 3 lowest levels, then heaviest weight, then question order', () => {
  assert.deepEqual(run(CASES.tout0).prio, ['pr1:0', 'pr3:0', 'pr4:0']);
});
for (const [k, a] of Object.entries(CASES)) test('same result as 42898e4: ' + k, () => assert.deepEqual(run(a), GOLD[k]));

let ok = 0;
for (const [name, fn] of tests) { try { fn(); ok++; console.log('✓ ' + name); } catch (e) { console.log('✗ ' + name + '\n  ' + e.message); } }
console.log(`${ok}/${tests.length} tests passed`);
process.exit(ok === tests.length ? 0 : 1);

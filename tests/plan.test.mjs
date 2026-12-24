/* Tests du cœur du plan de réponse à incident express (tool-plan.js : buildPlan, validate et leurs aides), sans dépendance.
   Lot 6 de la V3 (V3-07, AUDIT-V3 D5) : écrit AVANT la refonte de l'intérieur de l'outil, il fige les plans de 42898e4
   (FR et EN, quatre profils), la date du jour mise à part. Les textes viennent de tool-plan-fr.js et tool-plan-en.js.
   Lancer depuis la racine du site : node tests/plan.test.mjs */
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { lire, decl } from './coeur-extrait.mjs';

const src = lire('tool-plan.js');
function make(lang) {
  const ctx = { window: {}, Date, Intl }; ctx.window.CY_TX = {}; ctx.CY_TX = ctx.window.CY_TX; vm.createContext(ctx);
  vm.runInContext(lire('tool-plan-fr.js'), ctx); vm.runInContext(lire('tool-plan-en.js'), ctx);
  const names = ['L', 'typo', 'F', 'PHONES', 'NQ', 'PHONE_OK', 'S', 'tr', 's', 'sep', 'qLabel', 'roleIt', 'roleDec', 'has', 'buildPlan', 'validate'];
  const code = `const CY = {LANG: '${lang}'}; let ST = {a: {assets: []}}; const setErr = () => {};\n` + names.map(n => decl(src, n)).join('\n') + '\n;({buildPlan, validate, F, NQ, set: a => { ST = {a}; }})';
  return vm.runInContext(code, ctx);
}
const CASES = {
  minimal: {size: 's1', sector: 'com', remote: 'yes', it: 'int', assets: ['mail'], sensitive: 'yes', downtime: 'h', backup: 'no', mfa: 'no', insur: 'no', contract: 'no'},
  solide: {org: 'Atelier Exemple', size: 's3', sector: 'sante', remote: 'no', it: 'both', itRole: 'Prestataire', itPhone: '01 23 45 67 89', decider: 'Gérante', decPhone: '+33 6 00 00 00 00', assets: ['mail', 'bank', 'clients', 'prod'], sensitive: 'no', downtime: 'w', backup: 'yes', mfa: 'all', insur: 'yes', contract: 'yes'},
  inconnu: {size: 's2', sector: 'asso', remote: 'yes', it: 'none', assets: ['files'], sensitive: 'unk', downtime: 'd', backup: 'unk', mfa: 'unk', insur: 'unk', contract: 'unk'},
  ext: {size: 's4', sector: 'ind', remote: 'no', it: 'ext', assets: ['site', 'apps'], sensitive: 'yes', downtime: 'h', backup: 'yes', mfa: 'some', insur: 'no', contract: 'no'}
};
const plain = x => JSON.parse(JSON.stringify(x));
const strip = P => { const o = plain(P); o.meta = o.meta.filter(m => !/\b20\d\d$/.test(m)); return o; };   /* la date du jour change */
/* plans de 42898e4 (avant le lot 6) */
const GOLD = JSON.parse(fs.readFileSync(new URL('./plan.gold.json', import.meta.url), 'utf8'));

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
test('13 questions in 4 steps, org name optional', () => {
  const M = make('fr');
  assert.equal(M.NQ, 13);
  assert.deepEqual(plain([0, 1, 2, 3].map(i => M.F.filter(f => f.st === i).length)), [4, 3, 3, 4]);
  assert.ok(!M.F.find(f => f.id === 'org').req);
});
test('weak points sorted by priority; no backup and no MFA with mail are priority 1', () => {
  const M = make('fr'); M.set(plain(CASES.minimal)); const P = M.buildPlan();
  assert.deepEqual(plain(P.gaps.map(g => g.p)), [1, 1, 2, 3]);
});
test('validate: every required question of each step, and a phone that is not a number', () => {
  const M = make('fr'); M.set({assets: [], itPhone: 'abc'});
  assert.deepEqual(plain([0, 1, 2, 3].map(i => M.validate(i).map(b => b.id))), GOLD.validate);
  assert.deepEqual(GOLD.validate[1], ['it', 'itPhone']);
});
for (const lang of ['fr', 'en']) for (const k of Object.keys(CASES)) test(`same plan as 42898e4: ${lang} ${k}`, () => { const M = make(lang); M.set(plain(CASES[k])); assert.deepEqual(strip(M.buildPlan()), GOLD[lang + ':' + k]); });

let ok = 0;
for (const [name, fn] of tests) { try { fn(); ok++; console.log('✓ ' + name); } catch (e) { console.log('✗ ' + name + '\n  ' + e.message.slice(0, 400)); } }
console.log(`${ok}/${tests.length} tests passed`);
process.exit(ok === tests.length ? 0 : 1);

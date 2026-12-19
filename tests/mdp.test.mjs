/* Tests de l'estimation des phrases de passe (calc-mdp.js, CYPass), sans dépendance.
   Une citation ou une phrase qui a un sens ne doit plus obtenir un score énorme ; une vraie phrase de passe
   aléatoire garde environ 12,9 bits par mot ; un mot de passe court n'est pas traité comme une phrase.
   L'outil (app.js, pwAnalyse) garde le plus petit des deux calculs : voir aussi /home/claude/qa/lot0bis-check.mjs.
   Lancer depuis la racine du site : node tests/mdp.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../calc-mdp.js', import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);
const P = ctx.CYPass;
assert.ok(P && typeof P.phrase === 'function', 'CYPass.phrase exposé');
const cb = s => { let p = 0; if (/[a-z]/.test(s)) p += 26; if (/[A-Z]/.test(s)) p += 26; if (/[0-9]/.test(s)) p += 10; if (/[^a-zA-Z0-9]/.test(s)) p += 33; return Math.log2(p); };
const run = s => P.phrase(s, cb(s));

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('« je pense donc je suis » : citation connue, quelques bits seulement (avant : 123,5 bits)', () => {
  const r = run('je pense donc je suis');
  assert.equal(r.kind, 'quote'); assert.ok(r.bits <= 15, r.bits);
  assert.ok(run('Je pense, donc je suis !').bits <= 16, 'majuscule et ponctuation ne changent presque rien');
  assert.equal(run('jepensedoncjesuis').kind, 'quote', 'collée sans espace, elle est reconnue aussi');
});
test('« to be or not to be » : citation connue', () => {
  const r = run('to be or not to be');
  assert.equal(r.kind, 'quote'); assert.ok(r.bits <= 15, r.bits);
  const s = run('to be or not to be 1999');
  assert.equal(s.kind, 'quote'); assert.ok(s.bits < 30, 'un nombre ajouté ne la rend pas forte : ' + s.bits);
});
test('phrase qui a un sens (« mon chien adore jouer ») : borne basse, bien sous 4 mots tirés au hasard', () => {
  const r = run('mon chien adore jouer');
  assert.equal(r.kind, 'sense'); assert.ok(r.bits < 30 && r.bits < 4 * P.WORD_RANDOM, r.bits);
  assert.equal(run('the cat sat on the mat').kind, 'sense');
});
test('vraie phrase de passe aléatoire de 5 mots : environ 12,9 bits par mot', () => {
  const r = run('cactus orbite velours marteau gazelle');
  assert.equal(r.kind, 'random'); assert.equal(r.words, 5);
  assert.ok(Math.abs(r.bits - 5 * Math.log2(7776)) < 0.01, r.bits);
  assert.equal(run('cactus-orbite-velours-marteau-gazelle').bits, r.bits, 'tirets ou espaces : même calcul');
});
test('mot de passe court : pas une phrase, le calcul principal s’applique', () => {
  for (const s of ['Az9!kq', 'soleil2026!', 'Tr0ub4dor&3']) assert.equal(run(s).kind, 'none', s);
  assert.equal(run('').kind, 'none');
});
test('les mots sont comptés par mots, jamais caractère par caractère', () => {
  const r = run('éléphant parapluie');
  assert.equal(r.words, 2); assert.ok(r.bits <= 2 * Math.log2(7776) + 0.01);
});
test('groupe de chiffres ou de symboles dans une phrase : compté pour ses caractères', () => {
  const a = run('cactus orbite velours marteau'), b = run('cactus orbite velours marteau 4821');
  assert.ok(Math.abs(b.bits - a.bits - 4 * Math.log2(10)) < 0.01);
});
test('la liste de citations est courte, en français et en anglais, sans doublon', () => {
  assert.ok(P.QUOTES.length >= 30 && P.QUOTES.length <= 80);
  assert.equal(new Set(P.QUOTES).size, P.QUOTES.length);
  assert.ok(P.QUOTES.includes('je pense donc je suis') && P.QUOTES.includes('to be or not to be'));
  for (const l of ['fr', 'en']) for (const k of ['quote', 'sense', 'short']) assert.ok(P.TXT[l][k], l + ' ' + k);
});

let pass = 0;
for (const [name, fn] of tests){
  try { fn(); pass++; console.log('✓ ' + name); }
  catch(e){ console.log('✗ ' + name + '\n   ' + e.message); }
}
console.log(`${pass}/${tests.length} tests passed`);
if (pass !== tests.length) process.exit(1);

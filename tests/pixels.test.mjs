/* Tests du noyau de « Pixels cachés » (game-pixels.js) : indices, solveur, unicité des grilles.
   Le solveur est comparé à une recherche exhaustive sur des grilles 5 × 5 tirées au hasard.
   Lancer depuis la racine du site : node tests/pixels.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../game-pixels.js', import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);   // sans window ni CY : seul le noyau se charge
const X = ctx.PixelsCore;
assert.ok(X && typeof X.solve === 'function', 'PixelsCore.solve est exposé');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const plain = v => JSON.parse(JSON.stringify(v));

/* recherche exhaustive : toutes les lignes compatibles avec l’indice de chaque ligne, puis contrôle des colonnes */
function brute(R, C){
  const n = C.length, lines = [];
  for (let m = 0; m < 1 << n; m++) lines.push([...Array(n)].map((_, k) => (m >> (n - 1 - k)) & 1));
  const byClue = R.map(cl => lines.filter(l => X.clues(l).join() === cl.join()));
  let count = 0;
  const rec = (i, acc) => {
    if (count > 1) return;
    if (i === R.length){ if (C.every((cl, j) => X.clues(acc.map(r => r[j])).join() === cl.join())) count++; return; }
    for (const l of byClue[i]) rec(i + 1, [...acc, l]);
  };
  rec(0, []);
  return Math.min(count, 2);
}
let seed = 12345;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

test('indices d’une ligne', () => {
  assert.deepEqual(plain(X.clues([0, 0, 0])), [0]);
  assert.deepEqual(plain(X.clues([1, 1, 0, 1])), [2, 1]);
  assert.deepEqual(plain(X.clues([1, 1, 1, 1, 1])), [5]);
  assert.deepEqual(plain(X.clues([0, 1, 0, 1, 0, 1])), [1, 1, 1]);
  assert.deepEqual(plain(X.clues([1, 2, 1])), [1, 1], 'une croix (2) compte comme une case blanche');
});
test('placements d’un indice sur une ligne', () => {
  assert.equal(X.fits([3], [0, 0, 0, 0, 0]).length, 3);
  assert.equal(X.fits([1, 1], [0, 0, 0, 0]).length, 3);
  assert.equal(X.fits([0], [0, 0, 0]).length, 1);
  assert.equal(X.fits([0], [0, 1, 0]).length, 0, 'ligne vide mais une case connue pleine : impossible');
  assert.equal(X.fits([2], [0, -1, 0, 0]).length, 1, 'le bloc ne peut pas couvrir une case blanche');
  assert.equal(X.fits([1], [1, 0, 1]).length, 0, 'deux cases pleines pour un seul bloc de 1 : impossible');
  assert.equal(X.fits([4, 1], [0, 0, 0, 0, 0]).length, 0, 'trop long pour la ligne');
});
test('le solveur retrouve la grille d’origine', () => {
  for (const p of X.PUZZLES){
    const G = X.toGrid(p.rows), {rows, cols} = X.cluesOf(G), r = X.solve(rows, cols, 2);
    assert.ok(r.sol, p.id + ' : une solution trouvée');
    assert.ok(X.matches(r.sol, rows, cols), p.id + ' : la solution respecte les indices');
  }
});
test('chaque grille du jeu a une seule solution', () => {
  for (const p of X.PUZZLES){
    const {rows, cols} = X.cluesOf(X.toGrid(p.rows));
    assert.equal(X.solve(rows, cols, 2).n, 1, p.id + ' doit avoir une solution unique');
  }
});
test('grilles bien formées : 4 par taille, carrées, identifiants uniques, au moins un tiers de cases pleines', () => {
  assert.deepEqual(plain(X.SIZES), [5, 8, 10]);
  for (const s of X.SIZES) assert.equal(X.PUZZLES.filter(p => p.size === s).length, 4, 'taille ' + s);
  assert.equal(new Set(X.PUZZLES.map(p => p.id)).size, X.PUZZLES.length);
  for (const p of X.PUZZLES){
    assert.equal(p.rows.length, p.size, p.id);
    assert.ok(p.rows.every(r => r.length === p.size && /^[#.]+$/.test(r)), p.id);
    const full = p.rows.join('').split('#').length - 1;
    assert.ok(full >= p.size * p.size / 3, p.id + ' : assez de cases pleines (' + full + ')');
    assert.ok(/^#(outil|article|fiche)-[a-z0-9-]+$/.test(p.href), p.id + ' : lien interne');
  }
});
test('solveur et recherche exhaustive d’accord sur 300 grilles 5 × 5 au hasard', () => {
  let uniq = 0, multi = 0;
  for (let k = 0; k < 300; k++){
    const dens = 0.3 + rnd() * 0.5;
    const G = [...Array(5)].map(() => [...Array(5)].map(() => rnd() < dens ? 1 : 0));
    const {rows, cols} = X.cluesOf(G);
    const a = X.solve(rows, cols, 2).n, b = brute(rows, cols);
    assert.equal(a, b, 'grille ' + JSON.stringify(G));
    if (a === 1) uniq++; else multi++;
  }
  assert.ok(uniq > 20 && multi > 20, `des grilles uniques (${uniq}) et ambiguës (${multi}) ont été testées`);
});
test('ambiguïté détectée : la diagonale 2 × 2 a deux solutions', () => {
  assert.equal(X.solve([[1], [1]], [[1], [1]], 2).n, 2);
  assert.equal(X.solve([[2], [0]], [[1], [1]], 2).n, 1);
  assert.equal(X.solve([[2], [2]], [[1], [1]], 2).n, 0, 'indices contradictoires : aucune solution');
});
test('matches : les croix ne comptent pas comme des cases pleines', () => {
  const p = X.PUZZLES[0], G = X.toGrid(p.rows), {rows, cols} = X.cluesOf(G);
  const withCross = G.map(r => r.map(v => v ? 1 : 2));
  assert.ok(X.matches(withCross, rows, cols));
  const wrong = G.map(r => r.slice()); wrong[0][0] = wrong[0][0] ? 0 : 1;
  assert.ok(!X.matches(wrong, rows, cols));
});

let failed = 0;
for (const [name, fn] of tests){
  try { fn(); console.log('✓ ' + name); }
  catch (e){ failed++; console.log('✗ ' + name + '\n   ' + e.message); }
}
console.log(failed ? `\n${failed} test(s) en échec sur ${tests.length}` : `\n${tests.length} tests réussis`);
process.exit(failed ? 1 : 0);

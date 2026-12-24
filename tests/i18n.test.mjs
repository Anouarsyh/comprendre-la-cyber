/* Tests FR / EN, sans dépendance : les libellés de l’interface (UI.fr et UI.en dans ui-text.js et app.js)
   ont les mêmes clés, et chaque article de data.js a son équivalent anglais (même slug) dans data-en.js.
   Lancer depuis la racine du site : node tests/i18n.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

/* app.js touche au DOM dès son chargement : un objet « bouche-trou » répond à tout (propriétés, appels, new). */
const any = new Proxy(function(){}, {
  get: (o, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : any,
  set: () => true,
  apply: () => any,
  construct: () => any
});
const ctx = {
  document: any, navigator: {language: 'fr-FR'}, location: {hash: '', origin: '', pathname: '/'},
  localStorage: {getItem: () => null, setItem(){}},
  matchMedia: () => ({matches: false, addEventListener(){}}),
  addEventListener(){}, scrollTo(){}, MutationObserver: function(){ return any; },
  console
};
ctx.window = ctx;
vm.createContext(ctx);
/* lot 5 de la V3 : extras.js n'existe plus (« L'essentiel » et sources dans articles/<langue>/<slug>.js, sans effet sur ces tests). */
/* Les scripts partagent le même contexte, comme les balises <script> de index.html. */
/* lot F6 : les libellés français du gabarit d'outil sont dans v2/outil.js (chargé avec les pages d'outil), les anglais dans data-en.js. */
/* lot F7 : data-en.js après app.js, comme dans le navigateur (chargé à la demande) : il complète aussi la liste anglaise des jeux pédagogiques
   (« Désamorcez la fraude »), qui n'existe qu'une fois ui-text.js chargé ; v2/jeu.js : libellés du gabarit de jeu, dans les deux langues. */
/* lot 6 de la V3 : gabarit des outils dans v3/outil.js, ses libellés dans v3/outil-fr.js et v3/outil-en.js (v2/outil.js supprimé). */
['data.js', 'ui-text.js', 'app.js', 'data-en.js', 'v3/outil.js', 'v3/outil-fr.js', 'v3/outil-en.js', 'v2/jeu.js'].forEach(f => vm.runInContext(read(f), ctx, {filename: f}));
const UI = ctx.CY && ctx.CY.UI;
assert.ok(UI && UI.fr && UI.en, 'app.js exposes CY.UI with fr and en');
/* copies made in this realm, so assert.deepEqual compares plain arrays */
const ARTICLES = [...vm.runInContext('ARTICLES', ctx)], EN = {ARTICLES: [...vm.runInContext('EN', ctx).ARTICLES]};

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('UI.fr and UI.en have the same keys', () => {
  const fr = Object.keys(UI.fr), en = Object.keys(UI.en);
  assert.deepEqual(fr.filter(k => !(k in UI.en)), [], 'keys missing in UI.en');
  assert.deepEqual(en.filter(k => !(k in UI.fr)), [], 'keys missing in UI.fr');
});
test('UI.fr and UI.en values have the same kind (text, list, function)', () => {
  const kind = v => Array.isArray(v) ? 'array' : typeof v;
  const diff = Object.keys(UI.fr).filter(k => k in UI.en && kind(UI.fr[k]) !== kind(UI.en[k]));
  assert.deepEqual(diff, []);
});
test('UI lists have the same length in both languages', () => {
  const diff = Object.keys(UI.fr).filter(k => Array.isArray(UI.fr[k]) && Array.isArray(UI.en[k]) && UI.fr[k].length !== UI.en[k].length);
  assert.deepEqual(diff, []);
});
test('no UI label is empty', () => {
  const empty = L => Object.keys(UI[L]).filter(k => UI[L][k] === '' || UI[L][k] == null);
  assert.deepEqual(empty('fr'), []);
  assert.deepEqual(empty('en'), []);
});
test('every article of data.js has its English version (same slug) in data-en.js', () => {
  assert.ok(Array.isArray(ARTICLES) && ARTICLES.length > 0, 'data.js has articles');
  const en = new Set(EN.ARTICLES.map(a => a.slug));
  assert.deepEqual(ARTICLES.map(a => a.slug).filter(s => !en.has(s)), [], 'articles without an English version');
});
test('data-en.js has no article missing from data.js, and slugs are unique', () => {
  const fr = new Set(ARTICLES.map(a => a.slug));
  assert.deepEqual(EN.ARTICLES.map(a => a.slug).filter(s => !fr.has(s)), [], 'English articles without a French version');
  assert.equal(fr.size, ARTICLES.length, 'duplicate slug in data.js');
  assert.equal(new Set(EN.ARTICLES.map(a => a.slug)).size, EN.ARTICLES.length, 'duplicate slug in data-en.js');
});
test('publication dates (pub), when present, are valid and identical in both languages', () => {
  const ok = p => p === undefined || (/^\d{4}-\d{2}-\d{2}$/.test(p) && !isNaN(new Date(p + 'T00:00:00Z')));
  ARTICLES.forEach(a => assert.ok(ok(a.pub), `data.js ${a.slug}: pub « ${a.pub} »`));
  EN.ARTICLES.forEach(a => assert.ok(ok(a.pub), `data-en.js ${a.slug}: pub « ${a.pub} »`));
  const enPub = Object.fromEntries(EN.ARTICLES.map(a => [a.slug, a.pub]));
  ARTICLES.forEach(a => { if (a.pub && enPub[a.slug]) assert.equal(enPub[a.slug], a.pub, `${a.slug}: pub differs between FR and EN`); });
});

let fail = 0;
for (const [name, fn] of tests){
  try { fn(); console.log('ok   ' + name); }
  catch(e){ fail++; console.log('FAIL ' + name + '\n     ' + e.message.split('\n').join('\n     ')); }
}
console.log(`\n${tests.length - fail}/${tests.length} tests passed`);
process.exit(fail ? 1 : 0);

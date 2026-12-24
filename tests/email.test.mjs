/* Tests du cœur du vérificateur SPF, DKIM et DMARC (tool-email.js, EmailAuthCore), sans dépendance.
   Lot 6 de la V3 (V3-07, AUDIT-V3 D5) : écrit AVANT la refonte de l'intérieur de l'outil, il fige les analyses de 42898e4
   (note, verdict et constats de chaque enregistrement, proposition SPF) sur les deux exemples fictifs du site et des cas limites.
   Le fichier est chargé dans un bac à sable vm avec un CY « bouche-trou » (la vue n'est pas testée ici).
   Lancer depuis la racine du site : node tests/email.test.mjs */
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { lire } from './coeur-extrait.mjs';

const src = lire('tool-email.js');
const any = new Proxy(function(){}, { get: (o, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : any, set: () => true, apply: () => any, construct: () => any });
const ctx = { console, atob, btoa, TextEncoder, TextDecoder, URL, Intl, CY: any }; ctx.window = { CY: any }; vm.createContext(ctx);
vm.runInContext(src, ctx);
const C = ctx.EmailAuthCore;
assert.ok(C && typeof C.analyse === 'function', 'EmailAuthCore.analyse is exposed');
const key = n => new RegExp(`const ${n} = '([^']+)'`).exec(src)[1];
const ex = k => { const m = new RegExp(k + ": \\{domain: 'example.com', spf: '([^']*)', dmarc: '([^']*)', dkim: '([^']*)' \\+ (K1024|K2048)\\}").exec(src); return {domain: 'example.com', spf: m[1], dmarc: m[2], dkim: m[3] + key(m[4])}; };
const CASES = {
  weak: ex('weak'), strong: ex('strong'),
  vide: {domain: '', spf: '', dmarc: '', dkim: ''},
  plusAll: {domain: 'example.org', spf: 'v=spf1 +all', dmarc: '', dkim: ''},
  dmarcSeul: {domain: 'example.org', spf: '', dmarc: 'v=DMARC1; p=quarantine; pct=50; rua=mailto:x@example.org', dkim: ''},
  spfLong: {domain: 'example.org', spf: 'v=spf1 include:a.example include:b.example include:c.example include:d.example include:e.example include:f.example include:g.example include:h.example include:i.example include:j.example include:k.example ~all', dmarc: 'v=DMARC1; p=reject', dkim: ''},
  deuxSpf: {domain: 'example.org', spf: 'v=spf1 mx -all\nv=spf1 a -all', dmarc: 'v=DMARC1; p=none; rua=mailto:r@other.example', dkim: 'v=DKIM1; p='},
  syntaxe: {domain: 'exa mple', spf: 'spf1 mx', dmarc: 'v=DMARC1; p=bogus', dkim: 'v=DKIM1; k=ed25519; p=11qYAYKxCrfVS/7TyWQHOg7hcvPapiMlrwIaaPcHURo='}
};
const view = r => JSON.parse(JSON.stringify({grade: r.grade, domain: r.domain, domainBad: r.domainBad, issues: r.issues,
  rec: ['spf', 'dmarc', 'dkim'].map(k => [k, r[k].verdict, r[k].f.map(x => x.code + ':' + x.sev)]), suggest: r.spf.suggest, lookups: r.spf.lookups}));
const GOLD = JSON.parse(fs.readFileSync(new URL('./email.gold.json', import.meta.url), 'utf8'));
if (process.argv[2] === 'gen') { const o = {}; for (const [k, v] of Object.entries(CASES)) o[k] = view(C.analyse(v)); o.addr = C.addrFields({spf: 'example.com', dmarc: 'mailto:a@example.com', dkim: 'v=DKIM1; p=x'}); fs.writeFileSync(new URL('./email.gold.json', import.meta.url), JSON.stringify(o) + '\n'); process.exit(0); }

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
test('the two fictitious examples: weak setup below the strong one, strong one graded A', () => {
  const w = C.analyse(ex('weak')).grade, s = C.analyse(ex('strong')).grade;
  assert.equal(s, 'A'); assert.ok(w > s);
});
test('nothing pasted: grade F, no record found', () => { assert.equal(C.analyse(CASES.vide).grade, 'F'); assert.equal(C.hasRecord(CASES.vide), false); });
test('a domain or an address pasted instead of a TXT record is detected', () => assert.deepEqual(JSON.parse(JSON.stringify(C.addrFields({spf: 'example.com', dmarc: 'mailto:a@example.com', dkim: 'v=DKIM1; p=x'}))), GOLD.addr));
for (const k of Object.keys(CASES)) test('same analysis as 42898e4: ' + k, () => assert.deepEqual(view(C.analyse(CASES[k])), GOLD[k]));

let ok = 0;
for (const [name, fn] of tests) { try { fn(); ok++; console.log('✓ ' + name); } catch (e) { console.log('✗ ' + name + '\n  ' + e.message.slice(0, 400)); } }
console.log(`${ok}/${tests.length} tests passed`);
process.exit(ok === tests.length ? 0 : 1);

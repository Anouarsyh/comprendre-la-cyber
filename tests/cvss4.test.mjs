/* Tests du lecteur CVSS 4.0 (cvss4.js), sans dépendance.
   Lancer depuis la racine du site : node tests/cvss4.test.mjs
   1) exemples publiés par le FIRST (https://www.first.org/cvss/v4.0/examples, consultés le 18 décembre 2026) ;
   2) un échantillon fixe de vecteurs de référence de la bibliothèque python-cvss (Red Hat, fichiers
      tests/vectors_base4 et tests/vectors_random4) ; au développement, les 205 034 vecteurs de ces fichiers
      ont tous donné la même note ;
   3) lecture et erreurs de saisie, nomenclature, échelle qualitative, textes FR/EN. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../cvss4.js', import.meta.url), 'utf8'), ctx, {filename: 'cvss4.js'});
const C = ctx.CVSS4;
assert.ok(C && typeof C.score === 'function', 'CVSS4 is exposed');
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const sc = v => { const p = C.parse(v); assert.ok(p.ok, v + ' ' + JSON.stringify(p.errors)); return C.score(p.metrics); };

/* Exemples officiels du FIRST : [titre, vecteur, note attendue]
   Écarté : « log4shell, Variation 1 » en base seule (CVSS:4.0/AV:N/AC:H/AT:P/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N),
   affiché 8.2 sur la page mais 9.2 dans le calculateur officiel du FIRST et dans python-cvss (le macro-vecteur 010200
   n’a pas de voisin moins sévère pour EQ2, la note ne descend donc pas) : écart signalé dans le rapport du lot 2. */
const FIRST = [
  ['CVE-2022-41741', 'CVSS:4.0/AV:L/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N', 7.3],
  ['CVE-2020-3549 B', 'CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N', 7.7],
  ['CVE-2020-3549 BT', 'CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:U', 5.2],
  ['CVE-2023-3089 B', 'CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:L/VA:L/SC:N/SI:N/SA:N', 8.3],
  ['CVE-2023-3089 BE', 'CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:L/VA:L/SC:N/SI:N/SA:N/CR:H/IR:L/AR:L/MAV:N/MAC:H/MVC:H/MVI:L/MVA:L', 8.1],
  ['CVE-2021-44714', 'CVSS:4.0/AV:L/AC:L/AT:N/PR:N/UI:A/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N', 4.6],
  ['CVE-2022-21830', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:N/VA:N/SC:L/SI:L/SA:N', 5.1],
  ['CVE-2022-22186', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:N/VI:N/VA:N/SC:L/SI:L/SA:N', 6.9],
  ['CVE-2023-21989', 'CVSS:4.0/AV:L/AC:L/AT:N/PR:H/UI:N/VC:N/VI:N/VA:N/SC:H/SI:N/SA:N', 5.9],
  ['CVE-2020-3947', 'CVSS:4.0/AV:L/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:H/SI:H/SA:H', 9.4],
  ['CVE-2023-48228', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:N/VI:H/VA:N/SC:H/SI:H/SA:H', 9.3],
  ['CVE-2023-30560', 'CVSS:4.0/AV:P/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:H/SA:N/S:P/V:D', 8.3],
  ['CVE-2014-0160 Heartbleed', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N/E:A', 8.7],
  ['CVE-2021-44228 Log4Shell', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:A', 9.3],
  ['Log4Shell variation 1 BTE', 'CVSS:4.0/AV:N/AC:H/AT:P/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:P/MAC:L/MAT:N/MVC:N/MVI:N/MVA:L', 5.5]
];
for (const [name, v, want] of FIRST) test(`FIRST example ${name} = ${want}`, () => assert.equal(sc(v), want));

/* Échantillon fixe (un vecteur sur 2 500) des fichiers de référence de python-cvss */
const REF = [
  ['CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:H/SI:H/SA:H', 10],
  ['CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:H/VA:N/SC:L/SI:N/SA:L', 7.1],
  ['CVSS:4.0/AV:N/AC:L/AT:N/PR:H/UI:N/VC:N/VI:L/VA:N/SC:H/SI:L/SA:N', 6.2],
  ['CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:N/VA:L/SC:N/SI:L/SA:H', 7.1],
  ['CVSS:4.0/AV:N/AC:L/AT:P/PR:L/UI:P/VC:N/VI:H/VA:L/SC:L/SI:H/SA:L', 7.1],
  ['CVSS:4.0/AV:N/AC:L/AT:P/PR:H/UI:A/VC:H/VI:L/VA:H/SC:N/SI:N/SA:N', 5.7],
  ['CVSS:4.0/AV:N/AC:H/AT:N/PR:N/UI:A/VC:L/VI:N/VA:H/SC:L/SI:N/SA:H', 7],
  ['CVSS:4.0/AV:N/AC:H/AT:N/PR:H/UI:N/VC:H/VI:H/VA:H/SC:H/SI:L/SA:L', 8.8],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:N/UI:N/VC:L/VI:H/VA:N/SC:N/SI:H/SA:N', 9],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:L/UI:N/VC:N/VI:L/VA:N/SC:L/SI:H/SA:H', 5.6],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:H/UI:P/VC:H/VI:N/VA:L/SC:N/SI:N/SA:L', 5.8],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:P/VC:N/VI:H/VA:L/SC:L/SI:L/SA:N', 7],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:L/UI:A/VC:H/VI:L/VA:L/SC:H/SI:L/SA:H', 7.1],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:H/UI:A/VC:L/VI:N/VA:H/SC:N/SI:H/SA:L', 6.8],
  ['CVSS:4.0/AV:A/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:H/SC:H/SI:N/SA:N', 8.6],
  ['CVSS:4.0/AV:A/AC:L/AT:P/PR:H/UI:N/VC:L/VI:H/VA:N/SC:N/SI:N/SA:H', 6.9],
  ['CVSS:4.0/AV:A/AC:H/AT:N/PR:N/UI:N/VC:N/VI:L/VA:N/SC:L/SI:L/SA:L', 2.3],
  ['CVSS:4.0/AV:A/AC:H/AT:N/PR:L/UI:P/VC:H/VI:N/VA:N/SC:H/SI:H/SA:N', 5.8],
  ['CVSS:4.0/AV:A/AC:H/AT:N/PR:H/UI:P/VC:N/VI:H/VA:L/SC:N/SI:H/SA:H', 5.8],
  ['CVSS:4.0/AV:A/AC:H/AT:P/PR:N/UI:A/VC:H/VI:L/VA:L/SC:H/SI:N/SA:L', 7],
  ['CVSS:4.0/AV:A/AC:H/AT:P/PR:L/UI:A/VC:L/VI:N/VA:H/SC:N/SI:L/SA:N', 4.3],
  ['CVSS:4.0/AV:L/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:L/SI:L/SA:H', 9.3],
  ['CVSS:4.0/AV:L/AC:L/AT:N/PR:L/UI:N/VC:L/VI:L/VA:H/SC:H/SI:H/SA:L', 8.4],
  ['CVSS:4.0/AV:L/AC:L/AT:N/PR:H/UI:N/VC:N/VI:L/VA:N/SC:L/SI:N/SA:N', 4.6],
  ['CVSS:4.0/AV:L/AC:L/AT:P/PR:N/UI:P/VC:H/VI:N/VA:N/SC:H/SI:N/SA:H', 7],
  ['CVSS:4.0/AV:L/AC:L/AT:P/PR:L/UI:P/VC:N/VI:H/VA:L/SC:N/SI:L/SA:L', 4.3],
  ['CVSS:4.0/AV:L/AC:L/AT:P/PR:H/UI:A/VC:H/VI:L/VA:L/SC:L/SI:H/SA:N', 5.8],
  ['CVSS:4.0/AV:L/AC:H/AT:N/PR:N/UI:A/VC:L/VI:N/VA:L/SC:H/SI:H/SA:H', 5],
  ['CVSS:4.0/AV:L/AC:H/AT:N/PR:H/UI:N/VC:H/VI:H/VA:H/SC:L/SI:N/SA:L', 7.1],
  ['CVSS:4.0/AV:L/AC:H/AT:P/PR:N/UI:N/VC:L/VI:L/VA:H/SC:H/SI:L/SA:N', 7.1],
  ['CVSS:4.0/AV:L/AC:H/AT:P/PR:L/UI:N/VC:N/VI:L/VA:N/SC:N/SI:L/SA:H', 4.5],
  ['CVSS:4.0/AV:L/AC:H/AT:P/PR:H/UI:P/VC:H/VI:N/VA:N/SC:L/SI:H/SA:L', 5.8],
  ['CVSS:4.0/AV:P/AC:L/AT:N/PR:N/UI:P/VC:N/VI:H/VA:L/SC:N/SI:N/SA:N', 5.2],
  ['CVSS:4.0/AV:P/AC:L/AT:N/PR:L/UI:A/VC:H/VI:L/VA:L/SC:L/SI:N/SA:H', 6.9],
  ['CVSS:4.0/AV:P/AC:L/AT:N/PR:H/UI:A/VC:L/VI:N/VA:L/SC:H/SI:L/SA:L', 4.4],
  ['CVSS:4.0/AV:P/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:H/SA:N', 6.8],
  ['CVSS:4.0/AV:P/AC:L/AT:P/PR:H/UI:N/VC:L/VI:L/VA:H/SC:L/SI:H/SA:H', 6],
  ['CVSS:4.0/AV:P/AC:H/AT:N/PR:N/UI:N/VC:N/VI:L/VA:N/SC:N/SI:N/SA:L', 1],
  ['CVSS:4.0/AV:P/AC:H/AT:N/PR:L/UI:P/VC:H/VI:N/VA:N/SC:L/SI:L/SA:N', 4.1],
  ['CVSS:4.0/AV:P/AC:H/AT:N/PR:H/UI:P/VC:N/VI:H/VA:N/SC:H/SI:L/SA:H', 5.9],
  ['CVSS:4.0/AV:P/AC:H/AT:P/PR:N/UI:A/VC:H/VI:L/VA:L/SC:N/SI:H/SA:L', 5.8],
  ['CVSS:4.0/AV:P/AC:H/AT:P/PR:L/UI:A/VC:L/VI:N/VA:L/SC:H/SI:N/SA:N', 1.8],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:H/UI:N/VC:H/VI:N/VA:H/SC:N/SI:H/SA:N/S:P/AU:Y/R:A/V:D/RE:M/U:Green/MAV:L/MAC:H/MAT:P/MPR:L/MUI:A/MVC:N/MVI:H/MVA:N/MSC:H/MSI:N/MSA:N/CR:H/IR:H/AR:L/E:A', 5.5],
  ['CVSS:4.0/AV:P/AC:H/AT:P/PR:H/UI:P/VC:L/VI:H/VA:L/SC:L/SI:N/SA:N/S:P/AU:N/R:I/V:D/RE:L/U:Amber/MAV:A/MAC:L/MAT:P/MPR:L/MUI:A/MVC:H/MVI:L/MVA:L/MSC:L/MSI:H/MSA:S/CR:L/IR:M/AR:M/E:P', 3.9],
  ['CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:L/SC:L/SI:L/SA:L/S:P/AU:Y/R:I/V:C/RE:M/U:Green/MAV:N/MAC:H/MAT:P/MPR:N/MUI:N/MVC:L/MVI:H/MVA:N/MSC:H/MSI:S/MSA:N/CR:L/IR:M/AR:H/E:P', 8.2],
  ['CVSS:4.0/AV:A/AC:H/AT:N/PR:N/UI:N/VC:L/VI:H/VA:N/SC:L/SI:L/SA:H/S:P/AU:Y/R:I/V:D/RE:H/U:Clear/MAV:L/MAC:L/MAT:P/MPR:H/MUI:N/MVC:H/MVI:L/MVA:L/MSC:H/MSI:N/MSA:N/CR:H/IR:M/AR:H/E:P', 5.5],
  ['CVSS:4.0/AV:P/AC:H/AT:N/PR:N/UI:A/VC:H/VI:N/VA:L/SC:H/SI:N/SA:L/S:N/AU:N/R:I/V:D/RE:L/U:Amber/MAV:N/MAC:H/MAT:P/MPR:H/MUI:P/MVC:H/MVI:L/MVA:H/MSC:L/MSI:H/MSA:S/CR:M/IR:H/AR:L/E:U', 4.7],
  ['CVSS:4.0/AV:A/AC:H/AT:N/PR:H/UI:A/VC:N/VI:N/VA:H/SC:N/SI:L/SA:N/S:N/AU:N/R:U/V:C/RE:H/U:Clear/MAV:L/MAC:H/MAT:P/MPR:N/MUI:N/MVC:L/MVI:N/MVA:H/MSC:H/MSI:L/MSA:S/CR:L/IR:H/AR:L/E:P', 6.4],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:L/UI:A/VC:L/VI:L/VA:H/SC:L/SI:N/SA:H/S:P/AU:N/R:I/V:D/RE:M/U:Amber/MAV:A/MAC:H/MAT:P/MPR:L/MUI:N/MVC:L/MVI:N/MVA:H/MSC:N/MSI:N/MSA:S/CR:H/IR:L/AR:L/E:P', 6.3],
  ['CVSS:4.0/AV:N/AC:H/AT:N/PR:L/UI:A/VC:L/VI:N/VA:L/SC:L/SI:L/SA:N/S:N/AU:Y/R:U/V:C/RE:L/U:Amber/MAV:A/MAC:L/MAT:P/MPR:H/MUI:P/MVC:H/MVI:H/MVA:H/MSC:L/MSI:N/MSA:L/CR:H/IR:M/AR:M/E:A', 5.3],
  ['CVSS:4.0/AV:P/AC:L/AT:P/PR:N/UI:P/VC:L/VI:L/VA:N/SC:L/SI:N/SA:H/S:P/AU:Y/R:U/V:C/RE:M/U:Clear/MAV:L/MAC:L/MAT:N/MPR:L/MUI:N/MVC:H/MVI:L/MVA:H/MSC:L/MSI:H/MSA:S/CR:H/IR:H/AR:H/E:A', 9.3],
  ['CVSS:4.0/AV:P/AC:L/AT:P/PR:H/UI:A/VC:H/VI:N/VA:N/SC:L/SI:H/SA:H/S:P/AU:Y/R:A/V:D/RE:L/U:Clear/MAV:N/MAC:H/MAT:N/MPR:L/MUI:N/MVC:L/MVI:N/MVA:L/MSC:H/MSI:L/MSA:N/CR:H/IR:M/AR:L/E:U', 1.2],
  ['CVSS:4.0/AV:P/AC:L/AT:N/PR:N/UI:A/VC:N/VI:N/VA:H/SC:N/SI:H/SA:H/S:P/AU:Y/R:I/V:C/RE:M/U:Amber/MAV:A/MAC:H/MAT:P/MPR:H/MUI:P/MVC:N/MVI:L/MVA:H/MSC:N/MSI:H/MSA:S/CR:L/IR:M/AR:M/E:A', 5.4],
  ['CVSS:4.0/AV:A/AC:H/AT:P/PR:L/UI:A/VC:L/VI:H/VA:L/SC:N/SI:H/SA:L/S:N/AU:Y/R:U/V:D/RE:M/U:Red/MAV:P/MAC:L/MAT:P/MPR:N/MUI:N/MVC:L/MVI:N/MVA:L/MSC:N/MSI:S/MSA:N/CR:L/IR:M/AR:M/E:P', 1.9],
  ['CVSS:4.0/AV:N/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:H/SA:N/S:N/AU:Y/R:U/V:C/RE:L/U:Amber/MAV:A/MAC:H/MAT:N/MPR:H/MUI:N/MVC:N/MVI:L/MVA:L/MSC:N/MSI:N/MSA:N/CR:M/IR:L/AR:L/E:P', 1.1],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:H/UI:P/VC:N/VI:H/VA:H/SC:H/SI:H/SA:L/S:P/AU:Y/R:U/V:D/RE:H/U:Amber/MAV:N/MAC:H/MAT:N/MPR:H/MUI:A/MVC:N/MVI:L/MVA:L/MSC:L/MSI:N/MSA:S/CR:H/IR:H/AR:L/E:A', 6.4],
  ['CVSS:4.0/AV:A/AC:H/AT:N/PR:H/UI:P/VC:L/VI:N/VA:H/SC:H/SI:N/SA:L/S:N/AU:Y/R:U/V:C/RE:M/U:Green/MAV:N/MAC:L/MAT:P/MPR:L/MUI:N/MVC:H/MVI:L/MVA:N/MSC:N/MSI:N/MSA:N/CR:H/IR:M/AR:L/E:A', 5.9],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:P/VC:H/VI:N/VA:N/SC:N/SI:L/SA:H/S:N/AU:Y/R:U/V:D/RE:L/U:Green/MAV:A/MAC:L/MAT:N/MPR:N/MUI:A/MVC:H/MVI:L/MVA:L/MSC:H/MSI:S/MSA:H/CR:M/IR:H/AR:L/E:P', 7.4],
  ['CVSS:4.0/AV:L/AC:L/AT:P/PR:N/UI:P/VC:L/VI:L/VA:L/SC:N/SI:N/SA:N/S:N/AU:N/R:U/V:C/RE:M/U:Clear/MAV:L/MAC:L/MAT:N/MPR:N/MUI:N/MVC:L/MVI:N/MVA:H/MSC:H/MSI:L/MSA:S/CR:M/IR:L/AR:H/E:P', 8.5],
  ['CVSS:4.0/AV:N/AC:H/AT:N/PR:L/UI:N/VC:H/VI:L/VA:H/SC:L/SI:L/SA:H/S:N/AU:Y/R:U/V:C/RE:M/U:Clear/MAV:N/MAC:H/MAT:P/MPR:N/MUI:P/MVC:N/MVI:L/MVA:L/MSC:N/MSI:L/MSA:N/CR:M/IR:L/AR:L/E:U', 0.6],
  ['CVSS:4.0/AV:L/AC:L/AT:N/PR:H/UI:N/VC:L/VI:L/VA:N/SC:N/SI:L/SA:L/S:P/AU:N/R:U/V:D/RE:M/U:Amber/MAV:L/MAC:L/MAT:N/MPR:H/MUI:N/MVC:L/MVI:H/MVA:L/MSC:N/MSI:H/MSA:H/CR:L/IR:L/AR:L/E:U', 3.8],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:N/VC:N/VI:H/VA:L/SC:N/SI:N/SA:N/S:N/AU:N/R:I/V:C/RE:L/U:Clear/MAV:L/MAC:H/MAT:P/MPR:H/MUI:P/MVC:H/MVI:N/MVA:L/MSC:N/MSI:S/MSA:N/CR:M/IR:L/AR:H/E:P', 3.5],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:A/VC:N/VI:N/VA:H/SC:H/SI:H/SA:N/S:N/AU:N/R:U/V:C/RE:H/U:Amber/MAV:L/MAC:H/MAT:P/MPR:H/MUI:N/MVC:N/MVI:N/MVA:L/MSC:N/MSI:L/MSA:N/CR:H/IR:L/AR:H/E:U', 0.2],
  ['CVSS:4.0/AV:N/AC:L/AT:N/PR:H/UI:N/VC:N/VI:L/VA:N/SC:N/SI:H/SA:N/S:N/AU:Y/R:U/V:D/RE:M/U:Amber/MAV:A/MAC:H/MAT:P/MPR:L/MUI:A/MVC:L/MVI:L/MVA:N/MSC:N/MSI:H/MSA:N/CR:M/IR:L/AR:L/E:P', 0.8],
  ['CVSS:4.0/AV:P/AC:L/AT:P/PR:H/UI:N/VC:N/VI:N/VA:H/SC:H/SI:N/SA:N/S:P/AU:N/R:A/V:C/RE:L/U:Red/MAV:N/MAC:H/MAT:N/MPR:L/MUI:N/MVC:N/MVI:L/MVA:L/MSC:H/MSI:S/MSA:L/CR:M/IR:L/AR:M/E:A', 7],
  ['CVSS:4.0/AV:P/AC:L/AT:N/PR:H/UI:P/VC:H/VI:N/VA:H/SC:H/SI:H/SA:L/S:N/AU:N/R:U/V:C/RE:H/U:Amber/MAV:A/MAC:L/MAT:N/MPR:L/MUI:A/MVC:N/MVI:H/MVA:L/MSC:N/MSI:L/MSA:H/CR:L/IR:M/AR:H/E:A', 5.3],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:L/UI:P/VC:N/VI:H/VA:L/SC:H/SI:H/SA:H/S:P/AU:Y/R:A/V:D/RE:L/U:Amber/MAV:A/MAC:L/MAT:P/MPR:N/MUI:N/MVC:N/MVI:H/MVA:L/MSC:L/MSI:S/MSA:S/CR:L/IR:H/AR:H/E:P', 7.4],
  ['CVSS:4.0/AV:L/AC:L/AT:N/PR:N/UI:A/VC:N/VI:N/VA:N/SC:L/SI:N/SA:L/S:N/AU:N/R:I/V:C/RE:H/U:Green/MAV:L/MAC:H/MAT:P/MPR:L/MUI:P/MVC:L/MVI:L/MVA:L/MSC:H/MSI:H/MSA:S/CR:H/IR:H/AR:H/E:U', 1.3],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:N/VC:N/VI:N/VA:L/SC:H/SI:H/SA:N/S:P/AU:Y/R:A/V:D/RE:M/U:Clear/MAV:N/MAC:H/MAT:P/MPR:N/MUI:N/MVC:N/MVI:H/MVA:N/MSC:H/MSI:L/MSA:S/CR:M/IR:H/AR:L/E:A', 9.4],
  ['CVSS:4.0/AV:L/AC:L/AT:P/PR:L/UI:N/VC:L/VI:H/VA:N/SC:L/SI:L/SA:H/S:P/AU:N/R:A/V:D/RE:M/U:Clear/MAV:A/MAC:L/MAT:N/MPR:H/MUI:A/MVC:L/MVI:H/MVA:N/MSC:L/MSI:N/MSA:N/CR:M/IR:M/AR:H/E:A', 3.5],
  ['CVSS:4.0/AV:P/AC:H/AT:P/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:L/SA:N/S:N/AU:Y/R:A/V:C/RE:M/U:Red/MAV:N/MAC:L/MAT:P/MPR:H/MUI:A/MVC:N/MVI:H/MVA:H/MSC:N/MSI:H/MSA:S/CR:M/IR:H/AR:L/E:A', 8.3],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:L/UI:N/VC:N/VI:H/VA:L/SC:L/SI:N/SA:L/S:N/AU:Y/R:I/V:C/RE:H/U:Clear/MAV:P/MAC:L/MAT:N/MPR:L/MUI:A/MVC:H/MVI:L/MVA:H/MSC:L/MSI:H/MSA:H/CR:L/IR:H/AR:L/E:U', 1.8],
  ['CVSS:4.0/AV:A/AC:L/AT:N/PR:H/UI:P/VC:L/VI:L/VA:L/SC:N/SI:H/SA:H/S:P/AU:Y/R:U/V:C/RE:L/U:Green/MAV:A/MAC:H/MAT:P/MPR:L/MUI:P/MVC:H/MVI:L/MVA:L/MSC:H/MSI:L/MSA:S/CR:M/IR:M/AR:M/E:U', 1.8],
  ['CVSS:4.0/AV:N/AC:H/AT:P/PR:L/UI:A/VC:N/VI:N/VA:L/SC:N/SI:L/SA:L/S:N/AU:N/R:A/V:D/RE:H/U:Clear/MAV:P/MAC:L/MAT:P/MPR:H/MUI:P/MVC:H/MVI:L/MVA:L/MSC:H/MSI:S/MSA:S/CR:H/IR:M/AR:M/E:A', 7.3],
  ['CVSS:4.0/AV:L/AC:L/AT:N/PR:H/UI:N/VC:L/VI:H/VA:L/SC:N/SI:H/SA:H/S:P/AU:Y/R:U/V:C/RE:L/U:Red/MAV:P/MAC:H/MAT:N/MPR:H/MUI:A/MVC:H/MVI:L/MVA:H/MSC:N/MSI:H/MSA:L/CR:L/IR:H/AR:H/E:A', 5.7],
  ['CVSS:4.0/AV:P/AC:L/AT:N/PR:N/UI:A/VC:N/VI:L/VA:L/SC:H/SI:N/SA:H/S:N/AU:Y/R:I/V:D/RE:M/U:Green/MAV:N/MAC:H/MAT:P/MPR:N/MUI:N/MVC:N/MVI:L/MVA:H/MSC:N/MSI:H/MSA:L/CR:L/IR:L/AR:L/E:A', 7.8],
  ['CVSS:4.0/AV:A/AC:L/AT:P/PR:L/UI:P/VC:H/VI:N/VA:H/SC:N/SI:N/SA:H/S:P/AU:Y/R:A/V:C/RE:L/U:Amber/MAV:P/MAC:H/MAT:P/MPR:H/MUI:P/MVC:H/MVI:H/MVA:H/MSC:L/MSI:H/MSA:L/CR:L/IR:M/AR:M/E:U', 1.7],
  ['CVSS:4.0/AV:L/AC:H/AT:P/PR:N/UI:P/VC:L/VI:H/VA:L/SC:H/SI:L/SA:L/S:N/AU:N/R:U/V:C/RE:L/U:Green/MAV:L/MAC:H/MAT:P/MPR:N/MUI:A/MVC:N/MVI:L/MVA:H/MSC:H/MSI:S/MSA:L/CR:L/IR:L/AR:H/E:A', 8.3],
  ['CVSS:4.0/AV:A/AC:H/AT:N/PR:N/UI:A/VC:H/VI:H/VA:H/SC:N/SI:L/SA:N/S:N/AU:N/R:A/V:D/RE:L/U:Red/MAV:N/MAC:L/MAT:N/MPR:H/MUI:N/MVC:L/MVI:N/MVA:L/MSC:N/MSI:N/MSA:L/CR:M/IR:H/AR:M/E:P', 2],
  ['CVSS:4.0/AV:N/AC:H/AT:N/PR:N/UI:P/VC:N/VI:N/VA:N/SC:L/SI:N/SA:N/S:N/AU:Y/R:A/V:C/RE:H/U:Clear/MAV:N/MAC:H/MAT:P/MPR:H/MUI:N/MVC:L/MVI:N/MVA:H/MSC:N/MSI:S/MSA:L/CR:M/IR:M/AR:H/E:P', 7.1],
  ['CVSS:4.0/AV:A/AC:L/AT:P/PR:N/UI:A/VC:L/VI:L/VA:N/SC:L/SI:N/SA:N/S:N/AU:Y/R:A/V:C/RE:H/U:Red/MAV:P/MAC:L/MAT:P/MPR:L/MUI:A/MVC:N/MVI:L/MVA:H/MSC:L/MSI:H/MSA:L/CR:L/IR:H/AR:M/E:U', 0.7],
  ['CVSS:4.0/AV:L/AC:H/AT:P/PR:N/UI:A/VC:N/VI:N/VA:H/SC:N/SI:N/SA:L/S:N/AU:Y/R:U/V:C/RE:H/U:Clear/MAV:L/MAC:H/MAT:N/MPR:L/MUI:A/MVC:L/MVI:H/MVA:H/MSC:N/MSI:N/MSA:L/CR:H/IR:L/AR:L/E:A', 1.7]
];
test(`${REF.length} reference vectors (python-cvss sample) give the same score`, () => {
  const bad = REF.filter(([v, s]) => sc(v) !== s);
  assert.equal(bad.length, 0, JSON.stringify(bad.slice(0, 3)));
});

test('the examples shown in the tool match their FIRST scores', () => {
  const want = {log4shell: 9.3, heartbleed: 8.7, local: 7.3, unreported: 5.2};
  for (const e of C.EXAMPLES) assert.equal(sc(e.v), want[e.id], e.id);
});
test('no impact at all gives 0 and severity none', () => {
  const s = sc('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:N/VI:N/VA:N/SC:N/SI:N/SA:N');
  assert.equal(s, 0); assert.equal(C.severity(s), 'none');
});
test('qualitative scale (specification section 5)', () => {
  assert.deepEqual([...[0.1, 3.9, 4, 6.9, 7, 8.9, 9, 10].map(C.severity)], ['low', 'low', 'medium', 'medium', 'high', 'high', 'critical', 'critical']);
});
test('nomenclature B / BT / BE / BTE', () => {
  const b = 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N';
  assert.equal(C.parse(b).nomenclature, 'CVSS-B');
  assert.equal(C.parse(b + '/E:X').nomenclature, 'CVSS-B');
  assert.equal(C.parse(b + '/E:P').nomenclature, 'CVSS-BT');
  assert.equal(C.parse(b + '/CR:L').nomenclature, 'CVSS-BE');
  assert.equal(C.parse(b + '/E:U/MAV:L').nomenclature, 'CVSS-BTE');
  assert.equal(C.parse(b + '/S:P/AU:Y').nomenclature, 'CVSS-B', 'supplemental metrics do not change the nomenclature');
});
test('supplemental metrics do not change the score', () => {
  const b = 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N';
  assert.equal(sc(b + '/S:P/AU:Y/R:I/V:C/RE:H/U:Red'), sc(b));
});
test('input errors are reported with a code', () => {
  const codes = v => [...C.parse(v).errors.map(e => e.code + (e.metric ? ':' + e.metric : ''))];
  assert.deepEqual(codes(''), ['empty']);
  assert.deepEqual(codes('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'), ['prefix']);
  assert.ok(codes('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N').includes('missing:SA'));
  assert.ok(codes('CVSS:4.0/AV:N/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N').includes('dup:AV'));
  assert.ok(codes('CVSS:4.0/AV:Z/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N').includes('value:AV'));
  assert.ok(codes('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/XX:Y').includes('unknown:XX'));
  assert.ok(codes('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/<img>').includes('syntax'));
  assert.ok(codes('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:S/SI:N/SA:N').includes('value:SC'), 'S (safety) is only allowed for MSI and MSA');
  assert.deepEqual(codes('CVSS:4.0/' + 'AV:N/'.repeat(100)), ['long']);
});
test('out-of-order metrics: warning, normalised vector', () => {
  const p = C.parse('CVSS:4.0/AC:L/AV:N/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:X');
  assert.ok(p.ok); assert.deepEqual([...p.warnings.map(w => w.code)], ['order']);
  assert.equal(p.vector, 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N');
});
test('empty CVSS input (lot R8): no score, an explicit error, never 0', () => {
  for (const v of ['', '   ', '\n\t']){
    const p = C.parse(v);
    assert.equal(p.ok, false); assert.deepEqual([...p.errors.map(e => e.code)], ['empty']);
    assert.equal(Object.keys(p.metrics).length, 0, 'no metric, so no score is derived from an empty vector');
  }
  for (const lang of ['fr', 'en']) assert.ok(C.TXT[lang].err.empty, `${lang}: message for an empty vector`);
});
test('parsing stays fast on hostile input', () => {
  const t0 = Date.now();
  C.parse('CVSS:4.0/' + 'A'.repeat(100000)); C.parse('x'.repeat(100000) + '/'.repeat(1000));
  assert.ok(Date.now() - t0 < 200);
});
test('every metric and value has a French and an English label', () => {
  for (const lang of ['fr', 'en']) for (const k of C.ORDER) for (const v of C.METRICS[k]){
    const d = C.describe(k, v, lang);
    assert.ok(d.name && d.value && d.value !== v || ['Clear', 'Green', 'Amber', 'Red'].includes(v), `${lang} ${k}:${v}`);
  }
  const keys = o => Object.keys(o).sort().join();
  assert.equal(keys(C.TXT.fr), keys(C.TXT.en)); assert.equal(keys(C.TXT.fr.m), keys(C.TXT.en.m)); assert.equal(keys(C.TXT.fr.err), keys(C.TXT.en.err));
});

let pass = 0;
for (const [name, fn] of tests){
  try { fn(); pass++; } catch (e){ console.error('✗ ' + name + '\n  ' + e.message); }
}
console.log(`\n${pass}/${tests.length} tests passed`);
if (pass !== tests.length) process.exit(1);

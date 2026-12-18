#!/usr/bin/env node
/* Refait vendor/three-subset.min.js : seulement les classes de three.js listées dans three-subset.js,
   minifiées en un module ES hébergé sur le site (aucun CDN, CSP inchangée).
   Usage (depuis la racine du dépôt, hors ligne ensuite) :
     npm i --no-save three@0.187.0 esbuild
     node tools/3d/build-three.mjs
   La version de three est figée : changer de version = relire le journal des changements et refaire les tests. */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERSION = '0.187.0';
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/three/package.json'), 'utf8'));
if (pkg.version !== VERSION) throw new Error(`three ${pkg.version} installé, ${VERSION} attendu`);
const out = path.join(ROOT, 'vendor/three-subset.min.js');
await build({ entryPoints: [path.join(ROOT, 'tools/3d/three-subset.js')], bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none', outfile: out,
  banner: { js: `/* three.js r${VERSION.split('.')[1]} (sous-ensemble) · https://threejs.org · Licence MIT, copyright 2010-2026 three.js authors : voir vendor/three-LICENSE.txt */` } });
const n = fs.statSync(out).size;
console.log(`vendor/three-subset.min.js : ${(n / 1024).toFixed(0)} Ko`);

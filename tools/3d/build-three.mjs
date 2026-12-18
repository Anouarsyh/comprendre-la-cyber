#!/usr/bin/env node
/* Refait vendor/three-r<version>.min.js : seulement les classes de three.js listées dans three-subset.js,
   minifiées en un module ES hébergé sur le site (aucun CDN, CSP inchangée).
   Le nom du fichier porte la version de three : un nouveau scene3d.js ne peut pas tomber sur un ancien three en cache.
   Usage (depuis la racine du dépôt) :
     npm i --no-save three@0.187.0 esbuild@0.28.2
     node tools/3d/build-three.mjs
   Changer de version de three : relire son journal des changements, changer VERSION ici et l'import en tête de scene3d.js,
   puis refaire les tests. L'empreinte SHA-256 affichée permet de vérifier que le fichier publié sort bien de ce script. */
import { build, version as esbuildVersion } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERSION = '0.187.0', ESBUILD = '0.28.2';
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/three/package.json'), 'utf8'));
if (pkg.version !== VERSION) throw new Error(`three ${pkg.version} installé, ${VERSION} attendu`);
if (esbuildVersion !== ESBUILD) throw new Error(`esbuild ${esbuildVersion} installé, ${ESBUILD} attendu`);
const rev = 'r' + VERSION.split('.')[1];
const out = path.join(ROOT, `vendor/three-${rev}.min.js`);
await build({ entryPoints: [path.join(ROOT, 'tools/3d/three-subset.js')], bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none', outfile: out,
  banner: { js: `/* three.js ${rev} (sous-ensemble) · https://threejs.org · Licence MIT, copyright 2010-2026 three.js authors : voir vendor/three-LICENSE.txt */` } });
const buf = fs.readFileSync(out);
console.log(`vendor/three-${rev}.min.js : ${(buf.length / 1024).toFixed(0)} Ko, sha256 ${crypto.createHash('sha256').update(buf).digest('hex')}`);

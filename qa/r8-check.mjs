/* Contrôle du lot R8 (refonte M6, première partie : page-outil commune outil.js / outil.css et ses cinq premiers outils).
   Usage : node qa/r8-check.mjs <dossier du site>
   Lot F6 : la page-outil commune du lot R8 est remplacée par le gabarit unique v2 (v2/outil.js, v2/outil.css), appliqué aux
   douze outils. Les contrôles détaillés de R8 (blocs CONTEXTE → ACTION, rail d'étapes, états vide / résultat / erreur / donnée
   manquante, action principale unique, contrastes, typographie, pages statiques, poids) visaient outil.js et outil.css, qui
   n'existent plus : ils sont repris pour le nouveau gabarit par qa/f6-check.mjs, qui vérifie aussi que les fonctions de calcul
   des outils non refaits sont identiques à celles du lot précédent. La version complète de ce fichier est dans l'historique git
   (lot R8, puis jusqu'au lot F5).
   Restent ici : l'ancien gabarit est retiré partout (fichiers, index.html, générateur des pages statiques), le nouveau est
   chargé à la demande sur les seules pages d'outil, et les dix outils du lot R8 s'enregistrent toujours sur leur route. */
import { ROOT } from './site.mjs';
import fs from 'fs'; import path from 'path';

let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const note = m => console.log('· ' + m);
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const html = rd('index.html'), build = rd('tools/static/build.mjs');
const OLD = /(^|[^\w/])outil\.(js|css)\b/;

ok(!fs.existsSync(path.join(ROOT, 'outil.js')) && !fs.existsSync(path.join(ROOT, 'outil.css')), 'lot F6 : outil.js et outil.css (gabarit R8) supprimés');
ok(!OLD.test(html) && !OLD.test(build), 'lot F6 : ni index.html ni le générateur des pages statiques ne citent plus outil.js ou outil.css');
const tag = (/<script src="v2\/outil\.js[^>]*>/.exec(html) || [''])[0];
ok(/type="text\/x-lazy"/.test(tag) && /data-routes="outil-\*"/.test(tag) && /data-css="(v2\/tokens\.css v2\/coque\.css )?v2\/outil\.css"/.test(tag) /* lot 4 de la V3 : couches v2 chargées avec le module (V3-22) */, 'lot F6 : v2/outil.js et v2/outil.css à la demande, sur les seules pages d\'outil (outil-*)');
const ROUTES = ['outil-vulns', 'outil-mdp', 'outil-entetes', 'outil-email', 'outil-radiographie', 'outil-risques', 'outil-labo', 'outil-diagnostic', 'outil-plan', 'outil-3d'];
const src = fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).map(rd).join('\n');
const miss = ROUTES.filter(r => !new RegExp(`CY\\.route\\('${r}'`).test(src));
ok(!miss.length, `les dix outils du lot R8 s'enregistrent toujours sur leur route (CY.route) ${miss.join(' ')}`);
note('structure, états, pages statiques, poids et calculs inchangés du gabarit d\'outil : qa/f6-check.mjs');

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);

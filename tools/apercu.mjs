/* =========================================================
   tools/apercu.mjs · aperçu caché de la refonte (/apercu/), 23 déc. 2026.
   Produit un dossier autonome avec le site d'une branche (par défaut HEAD, en pratique refonte-v2), à déposer dans
   le dossier apercu/ du site publié. Il est alors servi sous https://anouarsyh.github.io/comprendre-la-cyber/apercu/
   sans toucher au site actuel.

   Usage :
     node tools/apercu.mjs <dossier de sortie> [--ref <branche ou commit>] [--worktree] [--base <adresse publique>]
       --ref       contenu d'un commit (git archive) ; par défaut HEAD. Reproductible : même commit, même dossier.
       --worktree  contenu des fichiers suivis du dossier de travail (contrôles qa/, avant un commit)
       --base      adresse publique du site principal (par défaut https://anouarsyh.github.io/comprendre-la-cyber/)
   Exemple : node tools/apercu.mjs ../apercu-v2/apercu --ref refonte-v2
   Le dossier de sortie est vidé puis rempli. Il doit s'appeler apercu (garde-fou contre une erreur de chemin).

   Ce que fait l'aperçu, et pourquoi :
   - chemins : le site n'emploie que des chemins relatifs ; les adresses absolues du site principal écrites dans les
     pages (og:url, données structurées) sont réécrites vers …/apercu/ ;
   - indexation : <meta name="robots" content="noindex, nofollow"> sur chaque page ; liens canonical, hreflang, flux
     Atom et manifeste retirés ; ni plan du site, ni flux, ni robots.txt, ni 404.html dans l'aperçu ; aucun lien depuis
     le site principal (ce script n'y touche pas) ;
   - travailleur hors ligne (sw.js) : AUCUN dans l'aperçu (sw.js absent, enregistrement de pwa.js coupé, et apercu.js
     refuse tout enregistrement). Celui du site principal laisse passer /apercu/ sans le garder (règle dans sw.js) ;
   - stockage : apercu.js, chargé en premier dans chaque page, préfixe toutes les clés de localStorage et sessionStorage
     par « apercu: » : thème, langue, carnet et progression de l'aperçu ne se mélangent pas avec ceux du site principal,
     et « Tout effacer » dans l'aperçu n'efface que les clés de l'aperçu ;
   - bandeau discret « Aperçu de la refonte, non publié » en haut de chaque page (HTML, visible sans script).
   La politique de sécurité du contenu (CSP) de chaque page est gardée telle quelle : apercu.js et apercu.css sont des
   fichiers du site ('self'), aucun script ni style en ligne n'est ajouté.
   ========================================================= */
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_BASE = 'https://anouarsyh.github.io/comprendre-la-cyber/';

/* fichiers et dossiers du dépôt qui ne font pas partie du site servi, ou qui ne doivent pas exister dans l'aperçu */
const SKIP_DIRS = ['qa/', 'tests/', 'tools/', 'supabase/', '.github/', 'node_modules/', 'apercu/'];
const SKIP_FILES = new Set(['sw.js', 'manifest.webmanifest', 'sitemap.xml', 'feed.xml', 'feed-en.xml', '404.html', 'robots.txt',
  'package.json', 'package-lock.json', '.gitignore', '.nojekyll', 'CNAME']);
const skip = f => SKIP_DIRS.some(d => f.startsWith(d)) || SKIP_FILES.has(f) || /\.md$/i.test(f) || /(^|\/)\./.test(f);

export const BANNER = {
  fr: 'Aperçu de la refonte, non publié',
  en: 'Redesign preview, not published'
};

/* ---------- fichiers ajoutés ---------- */
export const APERCU_JS = `/* apercu.js · aperçu caché de la refonte (produit par tools/apercu.mjs, ne pas modifier ici).
   Chargé avant tout autre script de la page.
   1. Stockage séparé : toutes les clés de localStorage et sessionStorage de l'aperçu sont préfixées par « apercu: ».
      Le thème, la langue, le carnet et la progression de l'aperçu ne touchent pas ceux du site principal (même origine).
      key(), length et clear() ne voient que les clés de l'aperçu.
   2. Aucun travailleur hors ligne (sw.js) : tout enregistrement est refusé (le site principal garde le sien). */
(function(){
  'use strict';
  var P = 'apercu:';
  try {
    var S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem, key = S.key;
    var len = Object.getOwnPropertyDescriptor(S, 'length').get;
    var own = function(st){ var out = [], n = len.call(st); for (var i = 0; i < n; i++){ var k = key.call(st, i); if (k !== null && k.indexOf(P) === 0) out.push(k); } return out; };
    S.getItem = function(k){ return get.call(this, P + String(k)); };
    S.setItem = function(k, v){ return set.call(this, P + String(k), v); };
    S.removeItem = function(k){ return del.call(this, P + String(k)); };
    S.key = function(i){ var k = own(this)[i]; return k === undefined ? null : k.slice(P.length); };
    S.clear = function(){ var o = own(this); for (var i = 0; i < o.length; i++) del.call(this, o[i]); };
    Object.defineProperty(S, 'length', { configurable: true, enumerable: true, get: function(){ return own(this).length; } });
  } catch (e) { /* stockage indisponible : le site fonctionne sans */ }
  try {
    if (window.ServiceWorkerContainer) ServiceWorkerContainer.prototype.register = function(){ return Promise.reject(new Error('aperçu : aucun travailleur hors ligne')); };
  } catch (e) {}
})();
`;
export const APERCU_CSS = `/* apercu.css · bandeau de l'aperçu caché (produit par tools/apercu.mjs). Discret, au-dessus de l'en-tête, absent à l'impression. */
.apercu-bandeau{position:relative;z-index:1000;margin:0;padding:6px 16px;background:#16131F;color:#FFFFFF;font:500 13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center;letter-spacing:.01em}
@media print{.apercu-bandeau{display:none}}
`;

/* ---------- transformation d'une page ---------- */
export function transformHtml(html, rel, { base = DEFAULT_BASE } = {}) {
  const must = (re, what) => { if (!re.test(html)) throw new Error(`page sans ${what}`); };
  must(/<head>/i, '<head>'); must(/<\/head>/i, '</head>'); must(/<body[^>]*>/i, '<body>');
  const lang = (/<html[^>]*\blang="(\w+)"/i.exec(html) || [])[1] === 'en' ? 'en' : 'fr';
  let h = html;
  /* indexation et signaux vers le site principal */
  h = h.replace(/[ \t]*<meta name="robots"[^>]*>\r?\n?/gi, '');
  h = h.replace(/[ \t]*<link rel="(?:canonical|alternate|manifest)"[^>]*>\r?\n?/gi, '');
  /* adresses absolues du site principal → aperçu */
  const apercuBase = base + 'apercu/';
  h = h.split(base).join(apercuBase).split(apercuBase + 'apercu/').join(apercuBase);
  /* robots en tête, juste après le charset */
  h = h.replace(/<meta charset="[^"]*">/i, m => m + '\n<meta name="robots" content="noindex, nofollow">');
  if (!/<meta name="robots" content="noindex, nofollow">/.test(h)) h = h.replace(/<head>/i, `<head>\n<meta name="robots" content="noindex, nofollow">`);
  /* apercu.js avant le premier script (theme.js lit le stockage avant l'affichage) */
  const headEnd = h.search(/<\/head>/i), firstScript = h.search(/<script\b/i);
  const tag = `<script src="${rel}apercu.js"></script>\n`;
  h = firstScript !== -1 && firstScript < headEnd ? h.slice(0, firstScript) + tag + h.slice(firstScript) : h.replace(/<\/head>/i, tag + '</head>');
  h = h.replace(/<\/head>/i, `<link rel="stylesheet" href="${rel}apercu.css">\n</head>`);
  /* bandeau : premier élément de la page, avec sa langue (l'interface peut basculer en anglais) */
  h = h.replace(/<body[^>]*>/i, m => m + `\n<p class="apercu-bandeau" role="note" lang="${lang}">${BANNER[lang]}</p>`);
  return h;
}

/* pwa.js : enregistrement du travailleur hors ligne (sw.js) coupé (le reste, bouton « Installer », ne s'affiche plus sans manifeste) */
export function transformPwa(js) {
  const re = /if \('serviceWorker' in navigator && location\.protocol === 'https:'\)\{/;
  if (!re.test(js)) throw new Error('pwa.js : condition d’enregistrement de sw.js introuvable (pwa.js a changé : adapter tools/apercu.mjs)');
  return js.replace(re, "if (false){   /* aperçu (tools/apercu.mjs) : aucun travailleur hors ligne */");
}

/* ---------- copie ---------- */
function listFromRef(ref, tmp) {
  execFileSync('bash', ['-c', 'git -C "${1}" archive "${2}" | tar -x -C "${3}"', '_', REPO, ref, tmp]);
  return execFileSync('git', ['-C', REPO, 'ls-tree', '-r', '--name-only', ref], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').filter(Boolean);
}
function listFromWorktree() {
  return execFileSync('git', ['-C', REPO, 'ls-files', '-z'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\0').filter(Boolean)
    .filter(f => fs.existsSync(path.join(REPO, f)));
}

export function build(out, { ref = 'HEAD', worktree = false, base = DEFAULT_BASE } = {}) {
  out = path.resolve(out);
  if (path.basename(out) !== 'apercu') throw new Error(`le dossier de sortie doit s'appeler apercu (reçu : ${out})`);
  let src = REPO, tmp = null, files;
  if (worktree) files = listFromWorktree();
  else { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'apercu-src-')); files = listFromRef(ref, tmp); src = tmp; }
  const commit = worktree ? 'dossier de travail' : execFileSync('git', ['-C', REPO, 'rev-parse', '--short', ref], { encoding: 'utf8' }).trim();
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  let pages = 0, copied = 0;
  for (const f of files) {
    if (skip(f)) continue;
    const from = path.join(src, f), to = path.join(out, f);
    if (!fs.statSync(from).isFile()) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (/\.html$/i.test(f)) {
      const depth = f.split('/').length - 1;
      fs.writeFileSync(to, transformHtml(fs.readFileSync(from, 'utf8'), '../'.repeat(depth), { base }));
      pages++;
    } else if (f === 'pwa.js') fs.writeFileSync(to, transformPwa(fs.readFileSync(from, 'utf8')));
    else fs.copyFileSync(from, to);
    copied++;
  }
  fs.writeFileSync(path.join(out, 'apercu.js'), APERCU_JS);
  fs.writeFileSync(path.join(out, 'apercu.css'), APERCU_CSS);
  fs.writeFileSync(path.join(out, 'source.txt'), `Aperçu caché de la refonte, produit par tools/apercu.mjs.\nSource : ${worktree ? 'dossier de travail' : ref + ' @ ' + commit}\nNe pas lier, ne pas indexer. Supprimé à la bascule.\n`);
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  return { out, pages, files: copied + 3, source: worktree ? 'dossier de travail' : `${ref} @ ${commit}` };
}

/* ---------- ligne de commande ---------- */
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = {}; let out = null;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--ref') opt.ref = a[++i];
    else if (a[i] === '--worktree') opt.worktree = true;
    else if (a[i] === '--base') opt.base = a[++i].replace(/\/?$/, '/');
    else if (!out) out = a[i];
    else { console.error('argument inconnu : ' + a[i]); process.exit(2); }
  }
  if (!out) { console.error('usage : node tools/apercu.mjs <dossier apercu> [--ref <branche>] [--worktree] [--base <adresse>]'); process.exit(2); }
  const r = build(out, opt);
  console.log(`aperçu : ${r.pages} pages, ${r.files} fichiers dans ${r.out} (source : ${r.source})`);
}

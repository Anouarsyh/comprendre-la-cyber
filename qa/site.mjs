/* Aide commune aux contrôles de qa/ : dossier du site et adresse publique.
   - Le dossier du site est le premier argument qui ne commence pas par « -- » ; par défaut, la racine du dépôt.
   - L'adresse publique est lue dans index.html (balise og:url) : rien n'est écrit en dur dans les tests.
   jsdom est installé par `npm ci` à la racine du dépôt (package.json, version exacte). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || REPO);
export function siteUrl(dir = ROOT) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const m = /<meta property="og:url" content="(https:\/\/[^"]+\/)"/.exec(html);
  if (!m) throw new Error('index.html : balise og:url introuvable');
  return m[1];
}
/* Générateur pseudo-aléatoire à graine (mulberry32) : remplace Math.random dans une page jsdom pour que
   les jeux à tirage au hasard donnent toujours la même partie d'un lancement à l'autre. */
export function seeded(seed = 20261219) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

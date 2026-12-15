/* Refait les images générées du site à partir de leurs sources :
   - images/og.png (1200 × 630, image de partage)          ← tools/og/og.html
   - images/apple-touch-icon.png (180 × 180)              ← tools/og/apple-touch-icon.html
   - images/favicon-32.png (32 × 32, secours du favicon)  ← images/favicon.svg
   Prérequis (une seule fois, hors du site, qui reste sans dépendance) : npm install playwright && npx playwright install chromium
   Lancer depuis la racine du dépôt : node tools/og/render.mjs
   Variables facultatives : PLAYWRIGHT (chemin du module playwright), CHROME (chemin d'un Chromium déjà installé).
   L'image de partage doit rester sous 200 Ko : elle est ramenée à 256 couleurs avec ImageMagick (magick ou convert) s'il est installé,
   sinon le script le signale ; il affiche la taille obtenue. */
import { fileURLToPath, pathToFileURL } from 'node:url';
import { statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--font-render-hinting=none'] });
const shots = [
  ['tools/og/og.html', 'images/og.png', 1200, 630, false],
  ['tools/og/apple-touch-icon.html', 'images/apple-touch-icon.png', 180, 180, false],
  ['images/favicon.svg', 'images/favicon-32.png', 32, 32, true]
];
for (const [src, out, w, h, clear] of shots) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.join(root, src)).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(root, out), omitBackground: clear, clip: { x: 0, y: 0, width: w, height: h } });
  if (out === 'images/og.png') {
    const f = path.join(root, out), args = [f, '-dither', 'FloydSteinberg', '-colors', '256', 'PNG8:' + f];
    let done = false;
    for (const cmd of ['magick', 'convert']) { try { execFileSync(cmd, args, { stdio: 'ignore' }); done = true; break; } catch (e) {} }
    if (!done) console.log('ImageMagick introuvable : og.png n’est pas réduit à 256 couleurs.');
  }
  console.log(out, Math.round(statSync(path.join(root, out)).size / 1024) + ' Ko');
  await page.close();
}
await browser.close();

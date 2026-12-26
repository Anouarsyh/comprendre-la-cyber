/* Phase 4 (26 déc. 2026) : référence de production pour les budgets de poids des phases précédentes.
   Les contrôles des lots V3 et des phases 2 et 3 mesurent le poids à l'ouverture contre des bases anciennes (42898e4, c0b4c7d,
   c05b90c, d248be2, 2ee3674). Les illustrations et pictogrammes ajoutés par le propriétaire le 25 déc. 2026 (b444e042, 1043d3ee,
   52cbb53c, 141a0b3f, en production) dépassent à eux seuls certains de ces budgets (#fiches, pages d'outil, accueil).
   prodOpener(opener) mesure 141a0b3f par la même méthode que le contrôle ; prodOk dit si une route reste admise au budget de la
   phase 4 : au plus +2 % par rapport à la production, l'accueil au plus +6 Ko (DECISIONS.md P4-06). Une route passe si elle tient
   son budget d'origine OU celui-ci (contrôles adaptés, commentés « phase 4 »). */
import { ROOT } from './site.mjs';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path';

export const PROD = '141a0b3f';
let dir = null;
export function prodDir() {
  if (dir !== null) return dir || null;
  try {
    dir = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'prod-'));
    execFileSync('bash', ['-c', 'git -C "$1" archive "$3" | tar -x -C "$2"', '_', ROOT, dir, PROD], { stdio: ['ignore', 'ignore', 'ignore'] });
    process.on('exit', () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} });
  } catch { dir = ''; }
  return dir || null;
}
export function prodOpener(opener) { const d = prodDir(); return d ? opener(d) : null; }
export function prodOk(P, r, l, a) {
  if (!P) return false;
  let p; try { p = P(r, l); } catch { return false; }
  return Number.isFinite(p) && p > 0 && a <= (r === 'accueil' ? p + 6144 : p * 1.02);
}

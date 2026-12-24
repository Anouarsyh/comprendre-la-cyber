/* Aide des tests unitaires des cœurs d'outils sans export (lot 6 de la V3, V3-07) : extrait d'un fichier source le texte exact
   de déclarations nommées (const, let, function), pour les évaluer seules dans un bac à sable vm, sans DOM ni CY.
   Ce n'est pas un test (pas de suffixe .test.mjs). */
import fs from 'node:fs';
export const lire = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
/* texte de la déclaration `function nom(` ou `const nom =` / `let nom =` jusqu'à sa fin (accolades, crochets, parenthèses et chaînes équilibrés) */
export function decl(src, nom) {
  const m = new RegExp(`(^|\\n)((?:const|let) ${nom} = |function ${nom}\\()`).exec(src);
  if (!m) throw new Error('déclaration introuvable : ' + nom);
  let i = m.index + m[1].length, k = i, depth = 0, q = null, started = false;
  for (; k < src.length; k++) {
    const c = src[k];
    if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '/' && src[k + 1] === '/' ) { while (k < src.length && src[k] !== '\n') k++; if (depth === 0 && started) break; continue; }
    if (c === '{' || c === '(' || c === '[') { depth++; started = true; }
    else if (c === '}' || c === ')' || c === ']') { depth--; if (started && depth === 0 && /^function /.test(m[2]) && c === '}') { k++; break; } }
    else if ((c === ';' || c === '\n') && depth === 0 && started && !/^function /.test(m[2])) break;
  }
  return src.slice(i, k + 1).trim();
}

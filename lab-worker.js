/* =========================================================
   Labo de cassage : le calcul lourd tourne ici, dans un fil séparé (Web Worker),
   pour que la page reste fluide et que le bouton « Arrêter » réponde tout de suite.
   lab.js prépare les candidats (liste, formes des mots, suffixes, masques) dans le
   même ordre que sa version sur le fil principal : on trouve donc le même mot de
   passe après le même nombre d'essais. Aucune requête réseau, rien n'est conservé.
   Messages envoyés : p = progression, s = étape terminée sans trouver, d = fin.
   ========================================================= */
'use strict';
self.onmessage = e => {
  const {pw, top, bases, suf, combos, csuf, masks, budget} = e.data;
  let total = 0, last = 0, n = 0;
  const now = () => performance.now();
  const begin = stage => { n = 0; last = now(); self.postMessage({t: 'p', stage, n: 0, total}); };
  const tick = (stage, extra) => { const t = now(); if (t - last >= 80){ last = t; self.postMessage({t: 'p', stage, n, total: total + extra}); } };
  const end = stage => self.postMessage({t: 's', stage, n, total});
  const done = (stage, hit) => self.postMessage({t: 'd', stage, n, total, hit});

  /* 1. most common passwords */
  begin(0);
  for (let i = 0; i < top.length; i++){ n++; total++; if (top[i] === pw) return done(0, {k: 'l'}); }
  end(0);

  /* 2. dictionary words in several forms, each with every suffix, then two joined words */
  begin(1);
  for (let b = 0; b < bases.length; b++){
    const w = bases[b];
    for (let x = 0; x < suf.length; x++){ n++; total++; if (w + suf[x] === pw) return done(1, {k: 'd', b, x}); }
    if ((b & 7) === 0) tick(1, 0);
  }
  for (let c = 0; c < combos.length; c++){
    const w = combos[c];
    for (let y = 0; y < csuf.length; y++){ n++; total++; if (w + csuf[y] === pw) return done(1, {k: 'c', c, y}); }
    if ((c & 255) === 0) tick(1, 0);
  }
  end(1);

  /* 3. brute force within the budget, shortest masks first (same order and count as lab.js) */
  begin(2);
  let it = 0;
  for (let mi = 0; mi < masks.length && n < budget; mi++){
    const cs = masks[mi].cs, L1 = cs.length, idx = new Array(masks[mi].n - 1).fill(0);
    for (;;){
      let prefix = ''; for (let k = 0; k < idx.length; k++) prefix += cs[idx[k]];
      for (let c = 0; c < L1; c++){ n++; if (prefix + cs[c] === pw){ total += n; return done(2, {k: 'b', m: mi}); } }
      let k = idx.length - 1; while (k >= 0 && ++idx[k] === L1){ idx[k] = 0; k--; }
      if (k < 0 || n >= budget) break;
      if ((++it & 1023) === 0) tick(2, n);
    }
  }
  total += n;
  done(2, null);
};

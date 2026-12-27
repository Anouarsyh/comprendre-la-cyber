/* v3/jsc/jeu-maison.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème.
   Une maison en isométrie, six pièces qui s'allument l'une après l'autre ; le repère « ! » de chaque pièce devient une coche. */
CY.JSC && CY.JSC.def('jeu-maison', (t, C, K) => {
 const {A, pl, ci, cy, bg, glow, ez} = K;
  bg(C.creux, C.surf); const k = cy(t, 8) * 8, s = .78, P = (u, v, z) => [160 + .866 * (u - v) * s, 52 + .5 * (u + v) * s - (z || 0) * s];
  const q = (a, b, c, d, f) => pl([...a, ...b, ...c, ...d], f, 0, true);
  q(P(-4, -4, -6), P(154, -4, -6), P(154, 104, -6), P(-4, 104, -6), C.line2); q(P(-4, 104, -6), P(154, 104, -6), P(154, 104, 0), P(-4, 104, 0), C.line);
  q(P(0, 0), P(150, 0), P(150, 0, 34), P(0, 0, 34), C.haute); q(P(0, 0), P(0, 100), P(0, 100, 34), P(0, 0, 34), C.surf);
  for (let i = 0; i < 6; i++){
    const u = (i % 3) * 50, v = i < 3 ? 0 : 50, on = k > .8 + i, e = on ? ez(Math.min(1, (k - .8 - i) / .6)) : 0;
    q(P(u + 1, v + 1), P(u + 49, v + 1), P(u + 49, v + 49), P(u + 1, v + 49), C.creux);
    if (on){ A(.25 + .65 * e); q(P(u + 1, v + 1), P(u + 49, v + 1), P(u + 49, v + 49), P(u + 1, v + 49), C.bleuT); A(1); const [gx, gy] = P(u + 25, v + 25); glow(gx, gy, 18 * e + 2, C.bleu); }
    if (v === 0){ A(on ? 1 : .5); q(P(u + 16, 0, 12), P(u + 34, 0, 12), P(u + 34, 0, 26), P(u + 16, 0, 26), on ? C.warn : C.line2); A(1); }
    const [x, y] = P(u + 25, v + 25, 22);
    pl([x, y + 6, x, y + 14], C.text2, 1);
    ci(x, y, 6.5, on ? C.ok : C.warn);
    if (on) pl([x - 3, y, x - 1, y + 2.4, x + 3.2, y - 2.4], C.haute, 1.8); else { pl([x, y - 3.4, x, y + .6], C.haute, 1.8); ci(x, y + 3, 1, C.haute); }
  }
  pl([...P(50, 0, 0), ...P(50, 100, 0)], C.line2, 2); pl([...P(100, 0, 0), ...P(100, 100, 0)], C.line2, 2); pl([...P(0, 50, 0), ...P(150, 50, 0)], C.line2, 2);
  if (k > 6.8){ A(1 - Math.min(1, (k - 6.8) / 1.2)); const [x, y] = P(75, 50, 40); K.sparks(10, x, y, 60, k / 3, C.acc); A(1); }
});

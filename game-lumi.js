/* =========================================================
   Jeu de divertissement « Lumi et la tour des relais » (route jeu-lumi, chargé seulement sur cette route, après game-2d.js).
   Plateforme 2D à défilement horizontal en Canvas. Personnage, décors, niveaux, objets et noms entièrement originaux :
   Lumi est une petite sonde lumineuse qui grimpe une tour de relais radio ; elle ramasse des « clés de session » (losanges)
   et évite des « parasites » (bestioles électriques) qu'on neutralise en sautant dessus ou en activant un terminal pare-feu.
   Trois niveaux courts dessinés à la main : plateformes, passerelles traversables par-dessous, plateformes mobiles, ressorts,
   interrupteurs qui ouvrent des portes, arcs électriques, points de reprise, antenne d'arrivée. Phase 4 (P4-22) : un 4e niveau
   bonus, plus long, « Le brouilleur » : un mini-boss original qui vise une colonne (préavis de 1,1 s) et qu'on neutralise en
   activant trois terminaux relais ; il ouvre alors la porte de la tour. Niveaux 1 à 3, physique et barème inchangés.
   Physique : accélération et inertie, saut variable (relâcher coupe le saut), temps de grâce après un bord (coyote, 0,1 s),
   saut mémorisé juste avant l'atterrissage (0,12 s), pas fixe de 1/120 s ; caméra amortie avec anticipation ; parallaxe sur
   trois plans ; particules (moins sous mouvement réduit, aucune secousse). Sprites dessinés en code aux jetons du site.
   Record : meilleur temps par niveau, en allure normale, clé cyber-lumi (décrite sur Confidentialité). Rien n'est envoyé.
   Cœur sans page (CY.LUMI.core) : make(niveau), step(état, entrées, dt) — testé sans navigateur (qa/p3-jeux-check.mjs).
   ========================================================= */
(function(){
'use strict';
if (!window.CY || !CY.G2D) return;
const G = CY.G2D, {$, store, esc} = CY;
const TS = 24, W = 480, H = 270, SK = 'cyber-lumi';
const PH = {acc: 1500, air: 950, max: 190, fric: 1800, airFric: 420, g: 1500, fall: 1.35, cutG: 1.7, jump: 500, cut: 190, term: 620, coyote: .1, buffer: .12, spring: 700, stomp: 330};
/* niveaux : # bloc, = passerelle (traversable par-dessous), ^ arc électrique, k clé, S ressort, e parasite, F terminal pare-feu,
   C point de reprise, P départ, X antenne d'arrivée, a / b interrupteur qui ouvre les portes A / B ; mp : plateformes mobiles
   [colonne, ligne, largeur, déplacement en colonnes, en lignes, période en s] */
const LV = [
 {w: 82, par: 60, map: [
  '',
  '',
  '',
  '',
  '                                             k                                X',
  '                                          =====                            #######',
  '                                                                        k  #######',
  '               k                      k                                ##  #######',
  '             =====                   ###                ====           ##  #######',
  '                                     ###                            ## ##  #######',
  '   P     k            e        C  ## ###    S  ^^^           F   e  ## ##  #######',
  '###########################   ##########################    ######################',
  '###########################   ##########################    ######################'], mp: []},
 {w: 96, par: 75, map: [
  '',
  '',
  '',
  '',
  '                                                                                         B',
  '                                                          F  e  k                        B',
  '                                         A               ########## ===            k     B',
  '                                         A                                       =====   B',
  '                    k                    A                               ===             B',
  '                                         A                                               B    X',
  '                                         A                                               B  ####',
  '                                         A                                               B  ####',
  '  P     k   e                C   a  e    A    k  e                             C  S  e b B  ####',
  '###############            ##########################                        ###################',
  '###############            ##########################                        ###################'], mp: [[16,10,3,7,0,4.0],[53,12,3,0,-6,4.5]]},
 {w: 74, par: 80, map: [
  '',
  '',
  '',
  '                                                                   A',
  '                                       F  e  k                     A',
  '                                     ##########                    A',
  '                                                  k                A',
  '                                                 ===               A',
  '                                                                   A',
  '                                                                a  A   X',
  '                                                              ############',
  '                            C e',
  '                          ######                           ===',
  '',
  '                     k                                         ===',
  '                   =====',
  '             e',
  '          =======                                           ===',
  '',
  '  P    k   ^^^^^         S          ^^^^^    e      k     e',
  '##########################################################################',
  '##########################################################################'], mp: [[33,11,3,0,-6,5.0],[53,9,3,6,0,4.0]]},
 /* phase 4 : niveau bonus. T terminal relais (3), G porte de la tour (ouverte quand le brouilleur est neutralisé), J brouilleur */
 {w: 140, par: 120, map: [
  '                                                                                                        G',
  '                                                                                                        G',
  '                                                                                                        G',
  '                                                                                      J                 G',
  '                                                                                                        G',
  '                                                     T                                                  G                          X',
  '                                              k   ######                  T                      T      G                     #########',
  '                                                             ====       ######                ######    G                     #########',
  '                k                                                                   k                   G                     #########',
  '                                                          k                                             G              #####  #########',
  '              =====                     ###                         ====          ====    ====          G        ###   #####  #########',
  '                                        ###                                                             G        ###   #####  #########',
  '  P     k   e              C      ^^^   ###                 S     C             e       e               G   k e  ###   #####  #########',
  '######################   ###################################################################################################################',
  '######################   ###################################################################################################################'], mp: [[44,9,3,0,-3,4.5]]}
];
const E = 0, SOL = 1, ONE = 2, HAZ = 3, DA = 4, DB = 5, DG = 6;
function parse(i){
  const L = LV[i], h = L.map.length, w = L.w, g = new Uint8Array(w * h), o = {keys: [], springs: [], sw: [], fw: [], cp: [], en: [], start: null, exit: null, tm: [], jam: null};
  L.map.forEach((row, r) => { for (let c = 0; c < w; c++){
    const ch = row[c] || ' ', at = {c, r, x: c * TS, y: r * TS};
    g[r * w + c] = ch === '#' ? SOL : ch === '=' ? ONE : ch === '^' ? HAZ : ch === 'A' ? DA : ch === 'B' ? DB : ch === 'G' ? DG : E;
    if (ch === 'k') o.keys.push({...at, got: false});
    else if (ch === 'S') o.springs.push({...at, t: 0});
    else if (ch === 'a' || ch === 'b') o.sw.push({...at, id: ch, on: false});
    else if (ch === 'F') o.fw.push({...at, used: false, t: 0});
    else if (ch === 'C') o.cp.push({...at, on: false});
    else if (ch === 'e') o.en.push({x: at.x + 4, y: at.y + TS - 14, w: 16, h: 14, vx: -42, alive: true, t: 0});
    else if (ch === 'P') o.start = {x: at.x + 5, y: at.y + TS - 18};
    else if (ch === 'X') o.exit = at;
    else if (ch === 'T') o.tm.push({...at, on: false, t: 0});
    else if (ch === 'J') o.jam = {x: at.x - 4, y: at.y, y0: at.y, w: 32, h: 24, hp: 3, cd: 2.4, warn: 0, bx: 0, bolt: 0, stun: 0, dead: false, t: 0};
  } });
  return {w, h, g, ...o, mp: L.mp.map(([c, r, n, dc, dr, per]) => ({x0: c * TS, y0: r * TS, x: c * TS, y: r * TS, w: n * TS, dx: dc * TS, dy: dr * TS, per, vx: 0, vy: 0}))};
}
function make(i, carry){
  const M = parse(i), c = carry || {};
  return {i, ...M, open: {}, p: {x: M.start.x, y: M.start.y, w: 14, h: 18, vx: 0, vy: 0, on: false, coy: 0, buf: 0, face: 1, sq: 1, plat: null},
    cp0: {...M.start}, lives: c.lives == null ? 3 : c.lives, score: c.score || 0, got: 0, t: 0, clock: 0, dead: 0, inv: 0, won: false, over: false,
    cam: {x: 0, y: Math.max(0, M.h * TS - H)}, parts: [], fx: [], ev: [], calm: false};
}
const at = (S, c, r) => c < 0 || c >= S.w ? SOL : r < 0 || r >= S.h ? E : S.g[r * S.w + c];
const solid = (S, c, r) => { const t = at(S, c, r); return t === SOL || (t === DA && !S.open.a) || (t === DB && !S.open.b) || (t === DG && !S.open.g); };
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const box = (o, m, top) => ({x: o.x + m, y: o.y + (top || m), w: TS - 2 * m, h: TS - (top || m) - m});
function burst(S, x, y, n, col, sp){
  if (S.calm) n = Math.ceil(n / 3);
  for (let k = 0; k < n && S.parts.length < 140; k++){ const a = Math.random() * 6.283, v = (sp || 90) * (.4 + Math.random() * .8); S.parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: .5 + Math.random() * .3, c: col}); }
}
/* particules : vie, chute ; aussi après la fin d'une partie, le temps qu'elles s'éteignent */
function age(S, dt){ for (const q of S.parts){ q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.life -= dt; } S.parts = S.parts.filter(q => q.life > 0); }
function die(S){ if (S.dead || S.won || S.inv > 0) return; S.dead = .9; S.p.vx = 0; S.p.vy = 0; burst(S, S.p.x + 7, S.p.y + 9, 18, 'ko', 140); S.ev.push(['hit']); }
/* un pas de simulation : entrées {l, r, j} (touches tenues), saut mémorisé dans p.buf ; dt en secondes */
function step(S, inp, dt){
  if (S.won || S.over) return;
  S.clock += dt;
  age(S, dt);
  S.fx = S.fx.filter(f => (f.t += dt) < f.d);
  /* plateformes mobiles : aller-retour adouci */
  for (const m of S.mp){ const k = .5 - .5 * Math.cos(S.clock * 6.2832 / m.per), nx = m.x0 + m.dx * k, ny = m.y0 + m.dy * k; m.vx = nx - m.x; m.vy = ny - m.y; m.x = nx; m.y = ny; }
  for (const s of S.springs) s.t = Math.max(0, s.t - dt);
  /* parasites : patrouille, demi-tour devant un mur ou un vide */
  for (const e of S.en){
    if (!e.alive){ e.t += dt; continue; }
    e.t += dt; e.x += e.vx * dt;
    const front = e.vx < 0 ? e.x : e.x + e.w, c = Math.floor(front / TS), r = Math.floor((e.y + e.h - 2) / TS), below = at(S, c, r + 1);
    if (solid(S, c, r) || !(below === SOL || below === ONE || below === DA || below === DB)){ e.vx = -e.vx; e.x += e.vx * dt * 2; }
  }
  const p = S.p;
  if (S.dead){
    S.dead -= dt;
    if (S.dead <= 0){
      S.dead = 0; S.lives--;
      if (S.lives <= 0){ S.over = true; S.ev.push(['over']); return; }
      p.x = S.cp0.x; p.y = S.cp0.y; p.vx = p.vy = 0; p.plat = null; S.inv = 1.2; S.ev.push(['back', S.lives]);
      if (S.jam){ S.jam.warn = 0; S.jam.bolt = 0; S.jam.cd = 2.4; }
    }
    return;
  }
  S.t += dt; S.inv = Math.max(0, S.inv - dt);
  /* transporté par sa plateforme */
  if (p.plat){ p.x += p.plat.vx; p.y += p.plat.vy; }
  const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
  if (dir){
    p.face = dir;
    const a = p.on ? PH.acc : PH.air, turn = Math.sign(p.vx) === -dir ? (p.on ? PH.fric : PH.airFric) : 0;
    p.vx += dir * (a + turn) * dt; if (Math.abs(p.vx) > PH.max) p.vx = Math.sign(p.vx) * PH.max;
  } else { const f = (p.on ? PH.fric : PH.airFric) * dt; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; }
  p.coy = p.on ? PH.coyote : p.coy - dt; p.buf -= dt;
  if (p.buf > 0 && p.coy > 0){ p.vy = -PH.jump; p.buf = 0; p.coy = 0; p.on = false; p.plat = null; p.sq = S.calm ? 1 : 1.22; burst(S, p.x + 7, p.y + p.h, 4, 'line', 50); S.ev.push(['jump']); }
  if (!inp.j && p.vy < -PH.cut) p.vy = -PH.cut;   /* saut variable */
  p.vy += PH.g * (p.vy > 0 ? PH.fall : inp.j ? 1 : PH.cutG) * dt; if (p.vy > PH.term) p.vy = PH.term;
  /* axe X */
  p.x += p.vx * dt;
  { const r0 = Math.floor(p.y / TS), r1 = Math.floor((p.y + p.h - .01) / TS);
    if (p.vx > 0){ const c = Math.floor((p.x + p.w) / TS); for (let r = r0; r <= r1; r++) if (solid(S, c, r)){ p.x = c * TS - p.w - .01; p.vx = 0; break; } }
    else if (p.vx < 0){ const c = Math.floor(p.x / TS); for (let r = r0; r <= r1; r++) if (solid(S, c, r)){ p.x = (c + 1) * TS + .01; p.vx = 0; break; } } }
  /* axe Y */
  const was = p.on, prevB = p.y + p.h, vy0 = p.vy; p.y += p.vy * dt; p.on = false; p.plat = null;
  { const c0 = Math.floor(p.x / TS), c1 = Math.floor((p.x + p.w - .01) / TS);
    if (p.vy >= 0){
      const r = Math.floor((p.y + p.h) / TS);
      for (let c = c0; c <= c1; c++){ const t = at(S, c, r); if (solid(S, c, r) || (t === ONE && prevB <= r * TS + .5)){ p.y = r * TS - p.h; p.vy = 0; p.on = true; break; } }
      if (!p.on) for (const m of S.mp) if (p.x + p.w > m.x && p.x < m.x + m.w && prevB <= Math.max(m.y, m.y - m.vy) + 1 && p.y + p.h >= m.y){ p.y = m.y - p.h; p.vy = 0; p.on = true; p.plat = m; break; }
    } else { const r = Math.floor(p.y / TS); for (let c = c0; c <= c1; c++) if (solid(S, c, r)){ p.y = (r + 1) * TS; p.vy = 0; break; } }
  }
  if (p.on && !was && vy0 > 280){ if (!S.calm) p.sq = .74; burst(S, p.x + 7, p.y + p.h, 5, 'line', 60); }
  p.sq += (1 - p.sq) * Math.min(1, dt * 12);
  const pb = {x: p.x, y: p.y, w: p.w, h: p.h};
  /* arcs électriques (moitié basse de la case) et chute */
  { const c0 = Math.floor(p.x / TS), c1 = Math.floor((p.x + p.w - .01) / TS), r0 = Math.floor(p.y / TS), r1 = Math.floor((p.y + p.h - .01) / TS);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (at(S, c, r) === HAZ && hit(pb, {x: c * TS + 3, y: r * TS + 11, w: TS - 6, h: TS - 11})) die(S); }
  if (p.y > S.h * TS + 48) die(S);
  for (const k of S.keys) if (!k.got && hit(pb, box(k, 5))){ k.got = true; S.got++; S.score += 100; burst(S, k.x + 12, k.y + 12, 12, 'bleu', 110); S.ev.push(['key', S.got, S.keys.length]); }
  for (const s of S.springs) if (p.vy >= 0 && hit(pb, box(s, 3, 12))){ p.vy = -PH.spring; p.on = false; p.plat = null; p.coy = 0; s.t = .25; p.sq = S.calm ? 1 : 1.3; burst(S, s.x + 12, s.y + 20, 6, 'acc', 70); S.ev.push(['spring']); }
  for (const s of S.sw) if (!s.on && hit(pb, box(s, 4, 10))){ s.on = true; S.open[s.id] = true; S.score += 50; S.ev.push(['open', s.id]); }
  for (const f of S.fw) if (!f.used && hit(pb, box(f, 3, 6))){
    f.used = true; let n = 0;
    for (const e of S.en) if (e.alive && Math.hypot(e.x - f.x, e.y - f.y) <= 9 * TS){ e.alive = false; e.t = 0; n++; S.score += 50; burst(S, e.x + 8, e.y + 7, 8, 'warn', 100); }
    S.fx.push({x: f.x + 12, y: f.y + 12, t: 0, d: .7}); S.ev.push(['fw', n]);
  }
  for (const k of S.cp) if (!k.on && hit(pb, box(k, 4))){ S.cp.forEach(q => { q.on = false; }); k.on = true; S.cp0 = {x: k.x + 5, y: k.y + TS - 18}; S.ev.push(['cp']); }
  for (const e of S.en) if (e.alive && hit(pb, e)){
    if (p.vy > 40 && prevB - e.y < 10){ e.alive = false; e.t = 0; p.vy = -(inp.j ? PH.jump * .9 : PH.stomp); S.score += 50; burst(S, e.x + 8, e.y + 7, 10, 'warn', 110); S.ev.push(['stomp']); }
    else die(S);
  }
  if (S.jam) jammer(S, pb, dt);
  if (S.dead) return;
  if (S.exit && hit(pb, {x: S.exit.x, y: S.exit.y - TS, w: TS, h: 2 * TS})){
    S.won = true; const bonus = 500 + Math.max(0, Math.round((LV[S.i].par - S.t) * 10)) + (S.got === S.keys.length ? 200 : 0);
    S.score += bonus; S.ev.push(['win', bonus]);
  }
}
/* phase 4 : le brouilleur du niveau bonus. Il suit Lumi lentement au-dessus de l'arène, vise une colonne (préavis de 1,1 s),
   puis la frappe 0,35 s ; chaque terminal relais activé l'étourdit et lui retire un point ; à zéro, la porte de la tour s'ouvre. */
function jammer(S, pb, dt){
  const J = S.jam, p = S.p, cx = p.x + p.w / 2;
  for (const m of S.tm) if (!m.on && hit(pb, box(m, 3, 4))){
    m.on = true; m.t = 0; S.score += 100; burst(S, m.x + 12, m.y + 8, 12, 'ok', 110);
    if (!J.dead){ J.hp--; J.stun = 1.6; J.warn = 0; J.bolt = 0; J.cd = 2.6; burst(S, J.x + J.w / 2, J.y + J.h / 2, 10, 'bleu', 120); }
    S.ev.push(['term', S.tm.filter(q => q.on).length, S.tm.length]);
    if (!J.dead && J.hp <= 0){ J.dead = true; J.t = 0; S.open.g = true; S.score += 300; burst(S, J.x + J.w / 2, J.y + J.h / 2, 24, 'warn', 160); S.ev.push(['jam']); }
  }
  for (const m of S.tm) m.t += dt;
  J.t += dt;
  if (J.dead) return;
  const lo = 66 * TS, hi = 102 * TS, near = cx > lo - 2 * TS && cx < hi + TS;
  const tx = Math.max(lo, Math.min(hi - J.w, cx - J.w / 2)), d = tx - J.x, v = 36 * dt;
  if (near) J.x += Math.abs(d) <= v ? d : Math.sign(d) * v;
  J.y = J.y0 + Math.sin(S.clock * 1.6) * 10;
  J.stun = Math.max(0, J.stun - dt);
  if (hit(pb, {x: J.x + 3, y: J.y + 3, w: J.w - 6, h: J.h - 6})){ die(S); return; }
  if (!near || J.stun > 0) return;
  if (J.bolt > 0){ J.bolt -= dt; if (Math.abs(cx - J.bx) < 12 && p.y + p.h > J.y + J.h) die(S); if (J.bolt <= 0){ J.bolt = 0; J.cd = 2.4; } return; }
  if (J.warn > 0){ J.warn -= dt; if (J.warn <= 0){ J.warn = 0; J.bolt = .35; S.ev.push(['bolt']); } return; }
  J.cd -= dt; if (J.cd <= 0){ J.warn = 1.1; J.bx = cx; }
}
/* caméra amortie : anticipation dans le sens de la course, bornée au niveau */
function camera(S, dt){
  const p = S.p, lw = S.w * TS, lh = S.h * TS;
  const tx = Math.max(0, Math.min(lw - W, p.x + 7 - W / 2 + Math.max(-60, Math.min(60, p.vx * .3)))), ty = Math.max(0, Math.min(lh - H, p.y + 9 - H * .55));
  const k = dt == null ? 1 : 1 - Math.exp(-dt * 5);
  S.cam.x += (tx - S.cam.x) * k; S.cam.y += (ty - S.cam.y) * k;
}

/* ---------- interface ---------- */
const TX = {
 fr: {t: 'Lumi et la tour des relais', l: 'Guidez Lumi, une petite sonde lumineuse, jusqu’en haut de la tour des relais : ramassez les clés de session, évitez les parasites ou neutralisez-les d’un saut, activez les interrupteurs et les terminaux pare-feu. Trois niveaux courts et un bonus.',
  lv: 'Niveau', keys: 'Clés', score: 'Score', lives: 'Vies', time: 'Temps', best: 'Record', pick: 'Niveau de départ',
  names: ['Le pied de la tour', 'Les passerelles', 'Le sommet', 'Le brouilleur (bonus)'], stage: 'Tour des relais, vue de côté', pad: 'Commandes tactiles', left: 'Gauche', right: 'Droite', jump: 'Sauter',
  help: 'Flèches, ZQSD ou WASD pour bouger ; Espace, Z, W ou flèche du haut pour sauter (plus longtemps appuyé, plus haut). P ou Échap : pause. Sur écran tactile : boutons sous le jeu. Le record n’est gardé qu’en allure normale.',
  key: (n, m) => `Clé de session ramassée : ${n} sur ${m}.`, stomp: 'Parasite neutralisé.', fw: n => n ? `Pare-feu activé : ${n} parasite${n > 1 ? 's' : ''} neutralisé${n > 1 ? 's' : ''}.` : 'Pare-feu activé.', cp: 'Point de reprise activé.',
  open: 'Interrupteur activé : une porte s’ouvre.', hit: 'Touché !', back: n => `Reprise au dernier point. Il reste ${n} vie${n > 1 ? 's' : ''}.`, spring: 'Ressort !',
  go: (n, nm, k) => `Niveau ${n} : ${nm}. ${k} clés à trouver.`, done: n => `Niveau ${n} terminé`, next: 'Niveau suivant', retry: 'Recommencer ce niveau', over: 'Plus de vies', overL: 'Lumi reprendra du début du niveau, avec trois vies.',
  win: 'La tour est à vous !', winL: (s, t) => `Les trois niveaux sont gravis. Score ${s}, temps total ${t}.`, rec: 'Nouveau record !', sum: (t, g, m, b) => `Temps ${t} · clés ${g} sur ${m} · bonus ${b}`, sec: s => `${s.toFixed(1).replace('.', ',')} s`, none: '—',
  tips: ['Dans la vraie vie, une « clé de session » est un jeton qui garde une connexion ouverte : celui qui la vole peut agir à votre place sans connaître le mot de passe. Sur un ordinateur partagé, déconnectez-vous en partant.',
   'Les portes et leurs interrupteurs rappellent la segmentation d’un réseau : séparer les zones limite le chemin d’un intrus.',
   'Un pare-feu filtre ce qui entre et sort d’un réseau. Il aide beaucoup, mais ne remplace ni les mises à jour ni la prudence face aux messages douteux.',
   'Brouiller des ondes radio est interdit dans la plupart des pays. Si une connexion se comporte bizarrement (coupures, alerte de certificat), changez de réseau et vérifiez avant de saisir un mot de passe.'],
  bonus: 'Niveau bonus : le brouilleur', winB: 'Brouilleur neutralisé !', winBL: (s, t) => `La tour émet de nouveau. Score ${s}, temps du niveau ${t}.`,
  term: (n, m) => `Terminal relais activé : ${n} sur ${m}.`, jam: 'Brouilleur neutralisé : la porte de la tour s’ouvre.', bolt: 'Le brouilleur frappe.',
  pausi: 'Votre progression est gardée.'},
 en: {t: 'Lumi and the relay tower', l: 'Guide Lumi, a small glowing probe, to the top of the relay tower: collect the session keys, dodge the glitches or stomp them, flip the switches and the firewall terminals. Three short levels and a bonus.',
  lv: 'Level', keys: 'Keys', score: 'Score', lives: 'Lives', time: 'Time', best: 'Best', pick: 'Starting level',
  names: ['The foot of the tower', 'The walkways', 'The summit', 'The jammer (bonus)'], stage: 'Relay tower, side view', pad: 'Touch controls', left: 'Left', right: 'Right', jump: 'Jump',
  help: 'Arrow keys or WASD to move; Space, W or Up arrow to jump (hold longer to jump higher). P or Escape: pause. On a touch screen: buttons below the game. Best times are kept at normal pace only.',
  key: (n, m) => `Session key collected: ${n} of ${m}.`, stomp: 'Glitch cleared.', fw: n => n ? `Firewall on: ${n} glitch${n > 1 ? 'es' : ''} cleared.` : 'Firewall on.', cp: 'Checkpoint reached.',
  open: 'Switch flipped: a door opens.', hit: 'Hit!', back: n => `Back at the last checkpoint. ${n} li${n > 1 ? 'ves' : 'fe'} left.`, spring: 'Spring!',
  go: (n, nm, k) => `Level ${n}: ${nm}. ${k} keys to find.`, done: n => `Level ${n} complete`, next: 'Next level', retry: 'Retry this level', over: 'No lives left', overL: 'Lumi will restart the level with three lives.',
  win: 'The tower is yours!', winL: (s, t) => `All three levels climbed. Score ${s}, total time ${t}.`, rec: 'New best!', sum: (t, g, m, b) => `Time ${t} · keys ${g} of ${m} · bonus ${b}`, sec: s => `${s.toFixed(1)} s`, none: '—',
  tips: ['In real life, a “session key” is a token that keeps you signed in: whoever steals it can act as you without knowing the password. On a shared computer, sign out when you leave.',
   'Doors and their switches echo network segmentation: splitting a network into zones narrows an intruder’s path.',
   'A firewall filters what goes in and out of a network. It helps a lot, but it does not replace updates or caution with dubious messages.',
   'Jamming radio signals is illegal in most countries. If a connection behaves oddly (drop-outs, certificate warning), switch networks and check before typing a password.'],
  bonus: 'Bonus level: the jammer', winB: 'Jammer cleared!', winBL: (s, t) => `The tower is broadcasting again. Score ${s}, level time ${t}.`,
  term: (n, m) => `Relay terminal on: ${n} of ${m}.`, jam: 'Jammer cleared: the tower door opens.', bolt: 'The jammer strikes.',
  pausi: 'Your progress is kept.'}
};
const g = k => TX[CY.LANG === 'en' ? 'en' : 'fr'][k];
/* meilleurs temps par niveau : {"1": centièmes, …}, valeurs validées (une valeur piégée est ignorée) */
const bests = () => { const v = store.get(SK, null), o = {}; if (v && typeof v === 'object' && !Array.isArray(v)) for (const k of ['1', '2', '3', '4']) { const n = G.int(v[k]); if (n > 0) o[k] = n; } return o; };
let S = null, total = 0, lastHud = '';
const keysOf = {l: ['ArrowLeft', 'q', 'a', 'tl'], r: ['ArrowRight', 'd', 'tr'], j: [' ', 'ArrowUp', 'z', 'w', 'tj']};
const isK = (k, w) => keysOf[w].includes(k);
const inp = () => { const h = A.held, any = w => keysOf[w].some(k => h.has(k)); return {l: any('l'), r: any('r'), j: any('j')}; };
function hud(){
  if (!S) return;
  const b = bests()[S.i + 1], s = [S.i + 1, `${S.got}/${S.keys.length}`, S.score, S.lives, g('sec')(S.t), b ? g('sec')(b / 100) : g('none')];
  const j = s.join('|'); if (j === lastHud) return; lastHud = j;
  ['lv', 'k', 'sc', 'vi', 'tm', 'bt'].forEach((id, i) => { const el = $('#lm-' + id); if (el) el.textContent = s[i]; });
}
function events(){
  for (const [k, a, b] of S.ev.splice(0)){
    if (k === 'key') A.say(g('key')(a, b)); else if (k === 'stomp') A.say(g('stomp')); else if (k === 'fw') A.say(g('fw')(a)); else if (k === 'cp') A.say(g('cp'));
    else if (k === 'open') A.say(g('open')); else if (k === 'hit') A.say(g('hit')); else if (k === 'back') A.say(g('back')(a));
    else if (k === 'term') A.say(g('term')(a, b)); else if (k === 'jam') A.say(g('jam'));
    else if (k === 'over') over(); else if (k === 'win') win(a);
  }
}
function win(bonus){
  const n = S.i + 1, cs = Math.round(S.t * 100), B = bests(), rec = !A.slow && (!B[n] || cs < B[n]);
  if (rec){ B[n] = cs; store.set(SK, B); }
  total += S.t; hud(); A.end();
  const sum = g('sum')(g('sec')(S.t), S.got, S.keys.length, bonus) + (rec ? ' · ' + g('rec') : '');
  if (S.i < 2){
    A.overlay(`<b>${g('done')(n)}</b><span>${esc(sum)}</span><span class="g2-tip">${esc(g('tips')[S.i])}</span><button type="button" data-act="next">${g('next')}</button>`, true);
    A.say(`${g('done')(n)}. ${sum}`);
  } else if (S.i === 2){
    const msg = g('winL')(S.score, g('sec')(total));
    A.overlay(`<b>${g('win')}</b><span>${esc(sum)}</span><span>${esc(msg)}</span><span class="g2-tip">${esc(g('tips')[S.i])}</span><button type="button" data-act="again">${A.u('again')}</button><button type="button" class="alt" data-act="bonus">${g('bonus')}</button>`, true);
    A.say(`${g('win')} ${msg}`);
    CY.gend({s: S.score, msg: esc(msg), again: () => go(0)});
  } else {
    const msg = g('winBL')(S.score, g('sec')(S.t));
    A.overlay(`<b>${g('winB')}</b><span>${esc(sum)}</span><span>${esc(msg)}</span><span class="g2-tip">${esc(g('tips')[S.i])}</span><button type="button" data-act="bonus">${g('retry')}</button><button type="button" class="alt" data-act="again">${A.u('again')}</button>`, true);
    A.say(`${g('winB')} ${msg}`);
    CY.gend({s: S.score, msg: esc(msg), again: () => go(3)});
  }
  const b = $('#lm-over button'); if (b) b.focus({preventScroll: true});
}
function over(){
  A.end(); hud();
  A.overlay(`<b>${g('over')}</b><span>${esc(g('overL'))}</span><button type="button" data-act="retry">${g('retry')}</button>`, true);
  A.say(`${g('over')}. ${g('overL')}`);
  const b = $('#lm-over button'); if (b) b.focus({preventScroll: true});
}
function go(i, carry){ A.start(i, carry); }
const A = G.runner({p: 'lm', route: 'jeu-lumi', W, H,
  reset(i, carry){
    const sel = $('#lm-lvl'); if (i == null) i = sel ? +sel.value || 0 : 0;
    if (!carry) total = 0;
    S = make(Math.max(0, Math.min(LV.length - 1, i)), carry); S.calm = G.calm(); lastHud = ''; camera(S); hud();
    if (sel) sel.value = String(S.i);
    A.say(g('go')(S.i + 1, g('names')[S.i], S.keys.length));
  },
  step(dt){ if (!S) return; step(S, inp(), dt); camera(S, dt); if (S.ev.length) events(); hud(); },
  draw: (x, t, col) => draw(x, t, col),
  tail: () => { if (!S) return false; age(S, 1 / 60); return S.parts.length > 0; },
  pauseInfo: () => g('pausi'),
  key(k, e, down){
    const game = isK(k, 'l') || isK(k, 'r') || isK(k, 'j') || k === 's' || k === 'ArrowDown';
    if (!game && k !== 'Enter') return false;
    if (down && isK(k, 'j') && !e.repeat){ if (A.state === 'run' && S) S.p.buf = PH.buffer; else if (A.state === 'idle' && e.target === $('#lm-stage')) go(); }
    if (down && k === 'Enter' && A.state === 'idle' && e.target === $('#lm-stage')) go();
    return game;
  },
  pad(k, down){ if (!down) return; if (A.state === 'idle') go(); else if (k === 'tj' && A.state === 'run' && S) S.p.buf = PH.buffer; },
  leave(){ S = null; }
});
function view(){
  return CY.gpage('jeu-lumi', g('t'), g('l'), G.shell({p: 'lm', W, H, stage: g('stage'), padL: g('pad'), help: g('help'),
    hud: [['lv', g('lv'), 1], ['k', g('keys'), '0/5'], ['sc', g('score'), 0], ['vi', g('lives'), 3], ['tm', g('time'), g('sec')(0)], ['bt', g('best'), g('none')]],
    ctl: `<label>${g('pick')} <select id="lm-lvl">${g('names').map((n, i) => `<option value="${i}">${i + 1} · ${esc(n)}</option>`).join('')}</select></label>`,
    pad: `<div>${G.padBtn('', 'tl', g('left'), '◀')}${G.padBtn('', 'tr', g('right'), '▶')}</div><div>${G.padBtn('g2-b--saut', 'tj', g('jump'), '▲')}</div>`}));
}
function init(){
  S = null; total = 0; A.init();
  $('#lm-over').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]'); if (!b || !S) return;
    const a = b.dataset.act;
    if (a === 'next') go(S.i + 1, {lives: S.lives, score: S.score}); else if (a === 'retry') go(S.i); else if (a === 'bonus') go(3, S.i === 2 ? {lives: 3, score: S.score} : null); else go(0);
  });
  $('#lm-lvl').addEventListener('change', () => { const b = bests()[+$('#lm-lvl').value + 1], el = $('#lm-bt'); if (el) el.textContent = b ? g('sec')(b / 100) : g('none'); });
  const b = bests()[1], el = $('#lm-bt'); if (el && b) el.textContent = g('sec')(b / 100);
}

/* ---------- dessin (formes vectorielles, jetons du site) ---------- */
let idle = null;
function draw(x, t, col){
  const s = S || (idle || (idle = make(0)));
  if (!S) camera(s);
  const cx = Math.round(s.cam.x), cy = Math.round(s.cam.y), cm = G.calm(), tt = cm ? 0 : t / 1000;
  /* ciel et parallaxe (3 plans) */
  /* phase 4 (P4-22) : ciel en dégradé du thème, antennes qui émettent, câbles qui ondulent, lueur autour de Lumi, étincelles */
  const sky = x.createLinearGradient ? x.createLinearGradient(0, 0, 0, H) : null;
  if (sky && sky.addColorStop){ sky.addColorStop(0, col.bleuT); sky.addColorStop(.7, col.bg); sky.addColorStop(1, col.usurf); x.fillStyle = sky; } else x.fillStyle = col.bg;
  x.fillRect(0, 0, W, H);
  x.globalAlpha = .55; x.strokeStyle = col.line; x.lineWidth = 1.5;
  x.beginPath();
  for (let k = -1; k < 6; k++){ const bx = k * 140 - (cx * .15) % 140, bh = 120 + (k * 37 % 3) * 25; x.moveTo(bx, H); x.lineTo(bx + 18, H - bh); x.lineTo(bx + 36, H); x.moveTo(bx + 6, H - bh * .4); x.lineTo(bx + 30, H - bh * .4); x.moveTo(bx + 11, H - bh * .7); x.lineTo(bx + 25, H - bh * .7); }
  x.stroke();
  for (let k = -1; k < 6; k++){ const bx = k * 140 - (cx * .15) % 140 + 18, by = H - 120 - (k * 37 % 3) * 25, ph = cm ? .4 : (tt * .7 + k * .3) % 1;
    x.globalAlpha = .8; x.fillStyle = (k + Math.floor(tt * 1.5)) % 2 ? col.ko : col.acc; x.beginPath(); x.arc(bx, by - 2, 2.2, 0, 6.3); x.fill();
    x.strokeStyle = col.acc; x.lineWidth = 1.2; x.globalAlpha = .5 * (1 - ph); x.beginPath(); x.arc(bx, by - 2, 5 + ph * 16, -2.5, -.65); x.stroke(); }
  x.globalAlpha = .6; x.fillStyle = col.teinte; x.beginPath(); x.moveTo(0, H);
  for (let X = 0; X <= W + 20; X += 20){ const wx = X + cx * .4; x.lineTo(X, H - 46 - Math.sin(wx / 90) * 14 - Math.sin(wx / 37) * 6 + (cy * .2 - 20)); }
  x.lineTo(W, H); x.fill();
  x.globalAlpha = .5; x.strokeStyle = col.line2; x.lineWidth = 1;
  x.beginPath();
  for (let k = -1; k < 4; k++){ const px = k * 200 - (cx * .7) % 200, py = 40 - (cy * .7) % 400; x.moveTo(px, py); x.quadraticCurveTo(px + 100, py + 26 + Math.sin(tt * 1.3 + k) * 7, px + 200, py); x.moveTo(px, py - 6); x.lineTo(px, py + 70); }
  x.stroke();
  if (!cm){ x.fillStyle = col.bleu; x.globalAlpha = .7; for (let k = -1; k < 4; k++){ const px = k * 200 - (cx * .7) % 200, py = 40 - (cy * .7) % 400, q = (tt * .35 + k * .37) % 1, w = Math.sin(tt * 1.3 + k) * 7; x.fillRect(px + q * 200 - 2, py + 2 * q * (1 - q) * (26 + w) - 2, 4, 4); } }
  x.globalAlpha = 1;
  x.save(); x.translate(-cx, -cy);
  /* cases visibles */
  const c0 = Math.max(0, Math.floor(cx / TS)), c1 = Math.min(s.w - 1, Math.floor((cx + W) / TS)), r0 = Math.max(0, Math.floor(cy / TS)), r1 = Math.min(s.h - 1, Math.floor((cy + H) / TS));
  x.fillStyle = col.creux;
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (s.g[r * s.w + c] === SOL) x.fillRect(c * TS, r * TS, TS, TS);
  x.strokeStyle = col.line2; x.lineWidth = 1; x.beginPath();
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++){
    const v = s.g[r * s.w + c]; if (v !== SOL) continue;
    const X = c * TS, Y = r * TS;
    if (at(s, c, r - 1) !== SOL){ x.moveTo(X, Y + .5); x.lineTo(X + TS, Y + .5); }
    if ((c + r) % 2){ x.moveTo(X + 3, Y + 3); x.lineTo(X + TS - 3, Y + TS - 3); } else { x.moveTo(X + TS - 3, Y + 3); x.lineTo(X + 3, Y + TS - 3); }
  }
  x.stroke();
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++){
    const v = s.g[r * s.w + c], X = c * TS, Y = r * TS;
    if (v === ONE){ x.fillStyle = col.line2; x.fillRect(X, Y, TS, 5); x.fillStyle = col.surface; x.fillRect(X + 5, Y + 1.5, 2, 2); x.fillRect(X + 17, Y + 1.5, 2, 2); }
    else if (v === HAZ){ x.fillStyle = col.text2; x.fillRect(X + 2, Y + TS - 4, TS - 4, 4); x.strokeStyle = col.warn; x.lineWidth = 2; x.beginPath(); const j = cm ? 0 : Math.floor(t / 90) % 3;
      for (let k = 0; k < 3; k++){ const bx = X + 5 + k * 7; x.moveTo(bx, Y + TS - 4); x.lineTo(bx + 3 - ((k + j) % 2) * 5, Y + TS - 10); x.lineTo(bx + 1, Y + TS - 14 - ((k + j) % 3) * 2); } x.stroke();
      if (!cm){ x.globalAlpha = .12 + .08 * j; x.fillStyle = col.warn; x.beginPath(); x.arc(X + 12, Y + TS - 8, 14, 0, 6.3); x.fill(); x.globalAlpha = 1; for (let k = 0; k < 2; k++){ const q = (tt * 1.7 + c * .31 + k * .5) % 1; x.fillStyle = col.warn; x.fillRect(X + 6 + ((c * 7 + k * 11) % 12) + Math.sin(q * 9) * 3, Y + TS - 10 - q * 18, 2, 2); } } }
    else if (v === DG){ if (s.open.g){ x.strokeStyle = col.line; x.setLineDash([3, 4]); x.strokeRect(X + 4.5, Y + .5, TS - 9, TS - 1); x.setLineDash([]); } else { x.fillStyle = col.bleu; x.fillRect(X + 3, Y, TS - 6, TS); x.fillStyle = col.bleuT; const q = cm ? 0 : Math.floor(t / 120 + r) % 4; for (let k = 0; k < 4; k++) if (k !== q) x.fillRect(X + 6, Y + 3 + k * 5, TS - 12, 2); } }
    else if (v === DA || v === DB){ const o = v === DA ? s.open.a : s.open.b;
      if (o){ x.strokeStyle = col.line; x.setLineDash([3, 4]); x.strokeRect(X + 4.5, Y + .5, TS - 9, TS - 1); x.setLineDash([]); }
      else { x.fillStyle = col.ko; x.fillRect(X + 4, Y, TS - 8, TS); x.fillStyle = col.surface; x.fillRect(X + 8, Y, 2, TS); x.fillRect(X + 14, Y, 2, TS); } }
  }
  const vis = o => o.x + TS > cx - 4 && o.x < cx + W + 4 && o.y + TS > cy - 30 && o.y < cy + H + 4;
  /* plateformes mobiles */
  for (const m of s.mp){ x.fillStyle = col.acc; rr(x, m.x, m.y, m.w, 9, 4); x.fill(); x.fillStyle = col.teinte; for (let k = 8; k < m.w; k += 16) x.fillRect(m.x + k, m.y + 3, 6, 3); }
  /* objets */
  for (const k of s.cp) if (vis(k)){ x.strokeStyle = col.text2; x.lineWidth = 2; x.beginPath(); x.moveTo(k.x + 12, k.y + TS); x.lineTo(k.x + 12, k.y + 4); x.stroke(); x.fillStyle = k.on ? col.ok : col.line2; x.beginPath(); x.moveTo(k.x + 13, k.y + 3); x.lineTo(k.x + 22, k.y + 7); x.lineTo(k.x + 13, k.y + 11); x.fill(); }
  for (const f of s.fw) if (vis(f)){ x.fillStyle = col.surface; x.strokeStyle = col.line2; x.lineWidth = 1; rr(x, f.x + 3, f.y + 6, 18, 18, 3); x.fill(); x.stroke();
    x.strokeStyle = f.used ? col.ok : col.ko; x.lineWidth = 2; x.beginPath(); x.moveTo(f.x + 6, f.y + 12); x.lineTo(f.x + 18, f.y + 12); x.moveTo(f.x + 6, f.y + 18); x.lineTo(f.x + 18, f.y + 18); x.moveTo(f.x + 12, f.y + 12); x.lineTo(f.x + 12, f.y + 18); x.moveTo(f.x + 9, f.y + 18); x.lineTo(f.x + 9, f.y + 22); x.moveTo(f.x + 15, f.y + 18); x.lineTo(f.x + 15, f.y + 22); x.stroke(); }
  for (const w of s.sw) if (vis(w)){ x.fillStyle = col.surface; x.strokeStyle = col.line2; x.lineWidth = 1; rr(x, w.x + 4, w.y + 15, 16, 9, 2); x.fill(); x.stroke(); x.strokeStyle = w.on ? col.ok : col.text2; x.lineWidth = 3; x.beginPath(); x.moveTo(w.x + 12, w.y + 16); x.lineTo(w.x + (w.on ? 18 : 6), w.y + 6); x.stroke(); x.fillStyle = w.on ? col.ok : col.ko; x.beginPath(); x.arc(w.x + (w.on ? 18 : 6), w.y + 6, 2.5, 0, 6.3); x.fill(); }
  for (const sp of s.springs) if (vis(sp)){ const q = sp.t > 0 ? 5 : 0; x.fillStyle = col.text2; x.fillRect(sp.x + 3, sp.y + TS - 3, 18, 3); x.strokeStyle = col.acc; x.lineWidth = 2; x.beginPath(); x.moveTo(sp.x + 6, sp.y + TS - 3);
    for (let k = 0; k < 4; k++){ const yy = sp.y + TS - 3 - (k + 1) * (3 - q / 4); x.lineTo(k % 2 ? sp.x + 6 : sp.x + 18, yy); } x.stroke(); x.fillStyle = col.acc; x.fillRect(sp.x + 3, sp.y + 7 + q, 18, 3); }
  for (const k of s.keys) if (!k.got && vis(k)){ const bob = cm ? 0 : Math.sin(tt * 3 + k.c) * 2.5, X = k.x + 12, Y = k.y + 12 + bob;
    x.fillStyle = col.bleu; x.beginPath(); x.moveTo(X, Y - 8); x.lineTo(X + 6, Y); x.lineTo(X, Y + 8); x.lineTo(X - 6, Y); x.fill(); x.fillStyle = col.haute; x.beginPath(); x.moveTo(X, Y - 3.5); x.lineTo(X + 2.5, Y); x.lineTo(X, Y + 3.5); x.lineTo(X - 2.5, Y); x.fill(); }
  if (s.exit){ const e = s.exit, X = e.x + 12, B = e.y + TS; x.strokeStyle = col.text; x.lineWidth = 2; x.beginPath(); x.moveTo(X - 9, B); x.lineTo(X, B - 40); x.lineTo(X + 9, B); x.moveTo(X - 6, B - 12); x.lineTo(X + 6, B - 12); x.moveTo(X - 4, B - 24); x.lineTo(X + 4, B - 24); x.stroke();
    x.fillStyle = col.acc; x.beginPath(); x.arc(X, B - 42, 3.5, 0, 6.3); x.fill(); x.strokeStyle = col.acc; x.lineWidth = 1.5; const ph = cm ? 1 : (tt * 1.2) % 1;
    for (let k = 0; k < 2; k++){ const rad = 7 + (k + ph) * 6; x.globalAlpha = cm ? .7 : 1 - (k + ph) / 2; x.beginPath(); x.arc(X, B - 42, rad, -2.4, -.7); x.stroke(); } x.globalAlpha = 1; }
  /* parasites */
  for (const e of s.en){
    if (!e.alive){ if (e.t < .35){ x.globalAlpha = 1 - e.t / .35; x.fillStyle = col.warn; x.fillRect(e.x, e.y + e.h - 3, e.w, 3); x.globalAlpha = 1; } continue; }
    if (!vis(e)) continue;
    const X = e.x + 8, Y = e.y + 7, j = cm ? 0 : Math.sin(tt * 18 + e.x) * 1.2;
    x.strokeStyle = col.text; x.lineWidth = 1.5; x.beginPath(); for (let k = -1; k <= 1; k += 2){ x.moveTo(X + k * 3, Y + 4); x.lineTo(X + k * (6 + j), Y + 7); } x.stroke();
    x.fillStyle = col.warn; x.beginPath();
    for (let k = 0; k < 10; k++){ const a = k / 10 * 6.283 + (cm ? 0 : tt * 2), rad = k % 2 ? 5.5 : 8; x.lineTo(X + Math.cos(a) * rad, Y + Math.sin(a) * rad * .8); }
    x.fill(); const d = e.vx < 0 ? -1 : 1; x.fillStyle = col.text; x.fillRect(X + d * 2 - 1, Y - 2, 2, 3); x.fillRect(X + d * 5 - 1, Y - 2, 2, 3);
  }
  /* phase 4 : terminaux relais et brouilleur */
  for (const m of s.tm) if (vis(m)){ const X = m.x + 12, B = m.y + TS; x.fillStyle = col.surface; x.strokeStyle = m.on ? col.ok : col.line2; x.lineWidth = 1.5; rr(x, X - 9, B - 18, 18, 18, 3); x.fill(); x.stroke();
    x.fillStyle = m.on ? col.ok : col.bleu; x.fillRect(X - 5, B - 14, 10, 6); x.strokeStyle = m.on ? col.ok : col.text2; x.beginPath(); x.moveTo(X, B - 18); x.lineTo(X, B - 28); x.stroke(); x.beginPath(); x.arc(X, B - 29, 2.5, 0, 6.3); x.fill();
    if (m.on && !cm && m.t < 1.2){ x.globalAlpha = 1 - m.t / 1.2; x.beginPath(); x.arc(X, B - 29, 4 + m.t * 30, 0, 6.3); x.stroke(); x.globalAlpha = 1; } }
  const J = s.jam;
  if (J && (!J.dead || J.t < .8)){
    const X = J.x + J.w / 2, Y = J.y + J.h / 2, ft = J.dead ? 1 - J.t / .8 : 1;
    if (!J.dead && J.warn > 0){ x.globalAlpha = .18 + .25 * (cm ? 1 : Math.abs(Math.sin(tt * 14))); x.fillStyle = col.warn; x.fillRect(J.bx - 10, Y, 20, s.h * TS - Y); x.globalAlpha = 1; x.strokeStyle = col.warn; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(J.bx - 10, Y); x.lineTo(J.bx - 10, s.h * TS); x.moveTo(J.bx + 10, Y); x.lineTo(J.bx + 10, s.h * TS); x.stroke(); x.setLineDash([]); }
    if (!J.dead && J.bolt > 0){ x.strokeStyle = col.warn; x.lineWidth = 4; x.beginPath(); x.moveTo(J.bx, Y + 10); for (let yy = Y + 10, k = 0; yy < s.h * TS; yy += 14, k++) x.lineTo(J.bx + (k % 2 ? 6 : -6), yy); x.stroke(); x.strokeStyle = col.haute; x.lineWidth = 1.5; x.stroke(); }
    x.globalAlpha = .2 * ft; x.fillStyle = col.ko; x.beginPath(); x.arc(X, Y, 30 + (cm ? 0 : Math.sin(tt * 5) * 3), 0, 6.3); x.fill(); x.globalAlpha = ft;
    x.save(); x.translate(X, Y); if (J.stun > 0 && !cm) x.rotate(Math.sin(tt * 30) * .15);
    x.fillStyle = col.text; x.beginPath(); x.ellipse ? x.ellipse(0, 0, 16, 11, 0, 0, 6.3) : x.arc(0, 0, 13, 0, 6.3); x.fill();
    x.strokeStyle = col.ko; x.lineWidth = 2; for (let k = 0; k < 3; k++){ const a = (cm ? 0 : tt * 2) + k * 2.09; x.beginPath(); x.moveTo(Math.cos(a) * 12, Math.sin(a) * 8); x.lineTo(Math.cos(a) * 21, Math.sin(a) * 14); x.stroke(); }
    x.fillStyle = J.stun > 0 ? col.bleu : col.ko; x.beginPath(); x.arc(0, 0, 4.5, 0, 6.3); x.fill(); x.restore();
    for (let k = 0; k < 3; k++){ x.fillStyle = k < J.hp ? col.ko : col.line2; x.fillRect(X - 13 + k * 9, J.y - 10, 7, 4); }
    x.globalAlpha = 1;
  }
  /* Lumi */
  const p = s.p, blink = s.inv > 0 && Math.floor(s.inv * 10) % 2;
  if (!s.dead && x.createRadialGradient){ const L = x.createRadialGradient(p.x + 7, p.y + 9, 2, p.x + 7, p.y + 9, 64); if (L && L.addColorStop){ L.addColorStop(0, col.bleuT); L.addColorStop(1, 'transparent'); x.globalAlpha = cm ? .35 : .45 + Math.sin(tt * 3) * .1; x.fillStyle = L; x.fillRect(p.x - 57, p.y - 55, 128, 128); x.globalAlpha = 1; } }
  if (!s.dead){
    const X = p.x + 7, Y = p.y + 9, f = p.face;
    x.save(); if (blink) x.globalAlpha = .4; if (p.sq !== 1){ x.translate(X, p.y + p.h); x.scale(1 / p.sq, p.sq); x.translate(-X, -(p.y + p.h)); }
    x.globalAlpha *= .22; x.fillStyle = col.bleu; x.beginPath(); x.arc(X, Y, 14, 0, 6.3); x.fill(); x.globalAlpha = blink ? .4 : 1;
    x.strokeStyle = col.text2; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X - f * 2, Y - 8); x.lineTo(X - f * 6, Y - 14); x.stroke(); x.fillStyle = col.acc; x.beginPath(); x.arc(X - f * 6, Y - 14, 2, 0, 6.3); x.fill();
    x.fillStyle = col.haute; x.strokeStyle = col.bleu; x.lineWidth = 2.5; x.beginPath(); x.arc(X, Y, 8.5, 0, 6.3); x.fill(); x.stroke();
    x.fillStyle = col.text; x.beginPath(); x.arc(X + f * 3, Y - .5, 3, 0, 6.3); x.fill(); x.fillStyle = col.haute; x.fillRect(X + f * 3 + .5, Y - 2.5, 1.5, 1.5);
    x.restore();
  }
  /* effets */
  for (const fx of s.fx){ x.strokeStyle = col.ok; x.lineWidth = 2; x.globalAlpha = 1 - fx.t / fx.d; x.beginPath(); x.arc(fx.x, fx.y, 10 + fx.t / fx.d * 9 * TS, 0, 6.3); x.stroke(); }
  x.globalAlpha = 1;
  for (const q of s.parts){ x.globalAlpha = Math.max(0, Math.min(1, q.life * 2)); x.fillStyle = col[q.c] || col.text; x.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }
  x.globalAlpha = 1; x.restore();
}
function rr(x, X, Y, w, h, r){ x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); }
CY.route('jeu-lumi', view, init);
CY.LUMI = {core: {LV, PH, TS, W, H, make, step, camera, parse}, A, go, get state(){ return S; }, keys: () => keysOf, bests};
})();

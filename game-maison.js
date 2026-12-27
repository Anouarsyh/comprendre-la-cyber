/* =========================================================
   Jeu de réflexion « Ma maison numérique » (route jeu-maison, chargé seulement sur cette route ; textes dans game-maison-fr.js
   ou game-maison-en.js, une seule langue chargée). Une maison vue en isométrie (SVG), six pièces, quinze réglages risqués : on
   touche un appareil, on choisit le bon réglage parmi trois, la pièce s'allume quand tous ses réglages sont corrigés et une phrase
   explique pourquoi. Appareils = boutons (Tab, Entrée, Espace) ; la liste des pièces sous la maison sert de version texte.
   Score : 10 points au premier essai, 5 au deuxième, 2 au troisième (150 au plus) ; temps ; record local cyber-maison
   (meilleur score, puis meilleur temps ; décrit sur Confidentialité). Conseils génériques, aucune marque ; relecture CISO :
   equipe-amelioration/phase6/maison/ciso.md. Cœur sans page (CY.MAISON.core) : make(aléa), choose(état, réglage, choix), lit(état, pièce).
   ========================================================= */
(function(){
'use strict';
if (!window.CY) return;
const {$, store, esc} = CY;
const SK = 'cyber-maison', PTS = [10, 5, 2];
/* réglage : [pièce, appareil] ; ordre de visite = ordre du plan (rangée du fond puis rangée de devant, de gauche à droite), celui de la tabulation */
const SET = {B1: ['bureau', 'ordi'], B2: ['bureau', 'ordi'], B3: ['bureau', 'ordi'], C1: ['chambre', 'tablette'], C2: ['chambre', 'tablette'], L1: ['buanderie', 'imprimante'], L2: ['buanderie', 'disque'],
  E1: ['entree', 'box'], E2: ['entree', 'box'], E3: ['entree', 'box'], S2: ['salon', 'tv'], S1: ['salon', 'enceinte'], K3: ['cuisine', 'prise'], K1: ['cuisine', 'camera'], K2: ['cuisine', 'camera']};
const IDS = Object.keys(SET), MAX = IDS.length * PTS[0];
const ROOMS = ['bureau', 'chambre', 'buanderie', 'entree', 'salon', 'cuisine'];
const OBJS = ['ordi', 'tablette', 'imprimante', 'disque', 'box', 'tv', 'enceinte', 'prise', 'camera'];
const of = (k, i) => IDS.filter(id => SET[id][i] === k);
function make(rnd){
  rnd = rnd || Math.random;
  const ord = {}; for (const id of IDS){ const a = [0, 1, 2]; for (let i = 2; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } ord[id] = a; }
  return {ord, fixed: {}, miss: {}, wrong: {}, score: 0, done: false};
}
const lit = (S, r) => of(r, 0).every(id => S.fixed[id] != null);
/* un choix : 0 est le bon réglage ; renvoie {ok, pts, room (pièce qui s'allume), done} ou null */
function choose(S, id, c){
  if (!S || S.done || !SET[id] || S.fixed[id] != null || ![0, 1, 2].includes(c)) return null;
  S.wrong[id] = S.wrong[id] || [];
  if (c !== 0){ if (!S.wrong[id].includes(c)){ S.wrong[id].push(c); S.miss[id] = (S.miss[id] || 0) + 1; } return {ok: false}; }
  const p = PTS[Math.min(2, S.miss[id] || 0)]; S.fixed[id] = p; S.score += p;
  const r = SET[id][0], on = lit(S, r);
  S.done = IDS.every(k => S.fixed[k] != null);
  return {ok: true, pts: p, room: on ? r : null, done: S.done};
}
const left = (S, o) => of(o, 1).filter(id => S.fixed[id] == null);

/* ---------- la maison en isométrie : u vers le bas à droite, v vers le bas à gauche, z vers le haut ---------- */
const C = {i1: '#1C2333', i2: '#232B3D', i3: '#2C3650', i4: '#3A4663', i5: '#4A5878', iv: '#F7F6F2', iv2: '#E6E2D8', iv3: '#C8C3B6', iv4: '#9A968C', b: '#536BC5', bl: '#93A6EC', bp: '#B9C8E8', bd: '#34406A', bx: '#283149', g: '#7BCF9C', gd: '#2D6548', a: '#E8B85A', ad: '#9A6A12', r: '#F2938A'};
const nb = v => Math.round(v * 10) / 10;
const P = (u, v, z) => [nb(196 + .866 * (u - v)), nb(62 + .5 * (u + v) - (z || 0))];
const D = pts => 'M' + pts.map(p => p.join(' ')).join('L') + 'Z';
const pg = (pts, f, x) => `<path d="${D(pts)}" fill="${f}"${x || ''}/>`;
/* pavé : faces visibles (dessus, face v+d à gauche, face u+w à droite) */
const box = (u, v, w, d, h, c, z0, x) => { z0 = z0 || 0; return pg([P(u, v + d, z0 + h), P(u + w, v + d, z0 + h), P(u + w, v + d, z0), P(u, v + d, z0)], c[1], x) + pg([P(u + w, v, z0 + h), P(u + w, v + d, z0 + h), P(u + w, v + d, z0), P(u + w, v, z0)], c[2], x) + pg([P(u, v, z0 + h), P(u + w, v, z0 + h), P(u + w, v + d, z0 + h), P(u, v + d, z0 + h)], c[0], x); };
const hexa = (u, v, w, d, h, z0, m) => { u -= m; v -= m; w += 2 * m; d += 2 * m; h += m; z0 = Math.max(0, (z0 || 0) - m / 2); return D([P(u, v, z0 + h), P(u + w, v, z0 + h), P(u + w, v, z0), P(u + w, v + d, z0), P(u, v + d, z0), P(u, v + d, z0 + h)]); };
/* voyant et écran : version éteinte, et version allumée (.mn-on) qui apparaît quand la pièce est réglée ; couleurs en attributs, pas dans la feuille */
const led = (xy, r) => `<circle cx="${xy[0]}" cy="${xy[1]}" r="${r || 1.3}" fill="${C.bl}"/><circle class="mn-on" cx="${xy[0]}" cy="${xy[1]}" r="${r || 1.3}" fill="${C.g}"/>`;
const ecran = (pts, f) => pg(pts, f || C.bd) + pg(pts, '#7088DA', ' class="mn-on"');
const LIGHT = [C.iv2, C.iv3, C.iv4], WOOD = [C.i5, C.i4, C.i3], DARK = [C.i4, C.i3, C.i2];
const ln = (a, b, s, w, x) => `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${s}" stroke-width="${w || 1.5}" stroke-linecap="round"${x || ''}/>`;
/* appareils : emprise [u, v, w, d, h, z0] pour la zone de clic et le repère, et dessin */
const OB = {
  box: [6, 128, 18, 22, 6, 16, () => box(4, 122, 22, 34, 16, WOOD) + box(6, 128, 18, 22, 6, LIGHT, 16) + ln(P(8, 131, 22), P(8, 131, 36), C.iv3, 2) + ln(P(8, 146, 22), P(8, 146, 34), C.iv3, 2) + [134, 139, 144].map(v => led(P(24, v, 19), 1.3)).join('')],
  tv: [120, 106, 44, 4, 26, 10, () => box(116, 102, 52, 12, 10, WOOD) + box(120, 106, 44, 4, 26, [C.i1, C.i1, C.i2], 10) + ecran([P(122, 110, 34), P(162, 110, 34), P(162, 110, 12), P(122, 110, 12)], C.bd)],
  enceinte: [178, 106, 12, 12, 20, 0, () => { const [cx, cb] = P(184, 112, 0), ct = nb(cb - 20); return `<path d="M${nb(cx - 7.5)} ${cb}V${ct}A7.5 4.3 0 0 1 ${nb(cx + 7.5)} ${ct}V${cb}A7.5 4.3 0 0 1 ${nb(cx - 7.5)} ${cb}Z" fill="${C.iv4}"/><path d="M${nb(cx - 7.5)} ${cb}V${ct}A7.5 4.3 0 0 0 ${cx} ${nb(ct + 4.3)}V${nb(cb + 4.3)}A7.5 4.3 0 0 1 ${nb(cx - 7.5)} ${cb}Z" fill="${C.iv3}"/><ellipse cx="${cx}" cy="${ct}" rx="7.5" ry="4.3" fill="${C.i4}"/><ellipse cx="${cx}" cy="${ct}" rx="5.2" ry="2.9" fill="none" stroke="${C.bl}" stroke-width="1.6"/><ellipse class="mn-on" cx="${cx}" cy="${ct}" rx="5.2" ry="2.9" fill="none" stroke="${C.g}" stroke-width="1.6"/>`; }],
  ordi: [26, 12, 30, 3, 22, 18, () => box(12, 6, 58, 24, 18, WOOD) + box(26, 12, 30, 3, 22, [C.i1, C.i1, C.i2], 18) + ecran([P(28, 15, 38), P(54, 15, 38), P(54, 15, 21), P(28, 15, 21)], C.bd) + box(30, 20, 22, 7, 1.5, [C.iv3, C.iv4, C.iv4], 18) + box(32, 38, 18, 16, 10, DARK)],
  tablette: [148, 44, 14, 18, 2, 12, () => box(120, 12, 52, 66, 12, [C.i4, C.i3, C.i2]) + box(124, 16, 44, 14, 4, LIGHT, 12) + pg([P(120, 40, 12.2), P(172, 40, 12.2), P(172, 78, 12.2), P(120, 78, 12.2)], C.bd, ' opacity=".8"') + box(148, 44, 14, 18, 2, [C.i1, C.i1, C.i2], 12) + ecran([P(150, 46, 14.1), P(160, 46, 14.1), P(160, 60, 14.1), P(150, 60, 14.1)], C.b)],
  imprimante: [250, 9, 32, 18, 10, 16, () => box(246, 6, 40, 24, 16, WOOD) + box(250, 9, 32, 18, 10, LIGHT, 16) + pg([P(256, 27, 24), P(276, 27, 24), P(276, 27, 21), P(256, 27, 21)], C.i3) + box(258, 12, 16, 6, 4, [C.iv, C.iv2, C.iv3], 26)],
  disque: [236, 62, 14, 10, 5, 14, () => box(230, 58, 26, 20, 14, WOOD) + box(236, 62, 14, 10, 5, [C.i4, C.i3, C.i2], 14) + led(P(250, 66, 16.5), 1.3)],
  camera: [252, 108, 10, 8, 8, 20, () => box(252, 108, 10, 8, 8, LIGHT, 20) + `<ellipse cx="${P(257, 116, 24)[0]}" cy="${P(257, 116, 24)[1]}" rx="2.8" ry="2.4" fill="${C.i1}"/>${led(P(257, 116, 24), 1.2)}`],
  prise: [220, 108, 8, 8, 7, 20, () => box(220, 108, 8, 8, 7, LIGHT, 20) + led(P(224, 116, 25), 1.2)]
};
/* décor fixe des pièces (dessiné avant les appareils de la pièce) */
const DECOR = {
  entree: () => pg([P(0, 166, 0), P(0, 192, 0), P(0, 192, 32), P(0, 166, 32)], C.i1) + `<circle cx="${P(0, 170, 16)[0]}" cy="${P(0, 170, 16)[1]}" r="1.4" fill="${C.iv4}"/>` + pg([P(40, 140, .2), P(76, 140, .2), P(76, 176, .2), P(40, 176, .2)], C.bx),
  salon: () => box(120, 164, 56, 22, 9, DARK) + box(120, 180, 56, 8, 20, [C.i5, C.i4, C.i3]),
  bureau: () => '',
  chambre: () => box(182, 80, 12, 12, 10, WOOD),
  cuisine: () => box(206, 104, 62, 20, 20, [C.iv3, C.iv4, C.i5]) + pg([P(232, 104, 20), P(246, 104, 20), P(246, 116, 20), P(232, 116, 20)], C.i4) + box(272, 104, 24, 24, 46, [C.iv2, C.iv3, C.iv4]) + ln(P(296, 110, 38), P(296, 110, 28), C.iv4, 2) + box(236, 156, 34, 24, 14, WOOD),
  buanderie: () => box(208, 6, 28, 28, 30, LIGHT) + `<ellipse cx="${P(222, 34, 15)[0]}" cy="${P(222, 34, 15)[1]}" rx="8" ry="9" fill="${C.i3}" stroke="${C.iv4}" stroke-width="1.5"/>`
};
const ROOMXY = {bureau: [0, 0], chambre: [100, 0], buanderie: [200, 0], entree: [0, 100], salon: [100, 100], cuisine: [200, 100]};
const ROW = [['bureau', 'chambre', 'buanderie'], ['entree', 'salon', 'cuisine']];
const ROOM_OBJ = {entree: ['box'], salon: ['tv', 'enceinte'], bureau: ['ordi'], chambre: ['tablette'], cuisine: ['prise', 'camera'], buanderie: ['imprimante', 'disque']};
/* cloisons basses, avec un passage dans chacune */
const wallU = (u, v0, v1) => box(u - 1.5, v0, 3, v1 - v0, 12, [C.i5, C.i4, C.i3]);
const wallV = (v, u0, u1) => box(u0, v - 1.5, u1 - u0, 3, 12, [C.i5, C.i4, C.i3]);
const badge = (o, x) => { const [u, v, w, d, h, z0] = OB[o], [cx, cy] = P(u + w / 2, v + d / 2, z0 + h + 15);
  return `<g class="mn-badge" aria-hidden="true"><path d="M${cx} ${cy + 7}l0 6" stroke="${C.iv4}" stroke-width="1"/><g class="mn-b-todo"><circle cx="${cx}" cy="${cy}" r="7" fill="${C.ad}" stroke="${C.a}" stroke-width="1.5"/><path d="M${cx} ${cy - 3.6}v4.2" stroke="${C.iv}" stroke-width="2" stroke-linecap="round"/><circle cx="${cx}" cy="${nb(cy + 3.2)}" r="1.2" fill="${C.iv}"/></g><g class="mn-b-ok"><circle cx="${cx}" cy="${cy}" r="7" fill="${C.gd}" stroke="${C.g}" stroke-width="1.5"/><path d="M${nb(cx - 3.2)} ${cy}l2.3 2.4 4.2-4.6" fill="none" stroke="${C.iv}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; };
function house(x, k){
  const L = x || {O: {}, R: {}, T: {}}; k = k || '';
  const defs = `<defs><linearGradient id="mn-ciel${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#252E42"/><stop offset="1" stop-color="#141924"/></linearGradient><radialGradient id="mn-halo${k}"><stop offset="0" stop-color="${C.b}" stop-opacity=".42"/><stop offset=".6" stop-color="${C.b}" stop-opacity=".1"/><stop offset="1" stop-color="${C.b}" stop-opacity="0"/></radialGradient><radialGradient id="mn-lampe${k}" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${C.iv2}" stop-opacity=".95"/><stop offset=".55" stop-color="${C.bp}" stop-opacity=".55"/><stop offset="1" stop-color="${C.bl}" stop-opacity=".18"/></radialGradient><radialGradient id="mn-ombre${k}"><stop offset="0" stop-color="#05070C" stop-opacity=".6"/><stop offset="1" stop-color="#05070C" stop-opacity="0"/></radialGradient></defs>`;
  let s = `<rect width="480" height="330" rx="14" fill="url(#mn-ciel${k})"/><ellipse cx="240" cy="150" rx="250" ry="140" fill="url(#mn-halo${k})"/><ellipse cx="${P(150, 100)[0]}" cy="${P(300, 200)[1] - 30}" rx="230" ry="34" fill="url(#mn-ombre${k})"/>`;
  /* socle et sols */
  s += box(-4, -4, 308, 208, 6, [C.i3, C.i2, C.i1], -6);
  for (const r of ROOMS){ const [u0, v0] = ROOMXY[r], fl = [P(u0 + 1.5, v0 + 1.5), P(u0 + 98.5, v0 + 1.5), P(u0 + 98.5, v0 + 98.5), P(u0 + 1.5, v0 + 98.5)];
    s += `<g class="mn-sol" data-r="${r}">${pg(fl, C.i2)}${pg(fl, `url(#mn-lampe${k})`, ' class="mn-on"')}</g>`; }
  /* murs du fond, fenêtres qui s'allument avec leur pièce */
  s += pg([P(0, 0, 0), P(300, 0, 0), P(300, 0, 46), P(0, 0, 46)], C.i3) + pg([P(0, 0, 0), P(0, 200, 0), P(0, 200, 46), P(0, 0, 46)], C.i4) + ln(P(0, 200, 46), P(0, 0, 46), C.bl, 1.2, ' stroke-opacity=".5"') + ln(P(0, 0, 46), P(300, 0, 46), C.bl, 1.2, ' stroke-opacity=".5"');
  for (const r of ['bureau', 'chambre', 'buanderie']){ const u0 = ROOMXY[r][0] + (r === 'buanderie' ? 46 : 52), w = [P(u0, 0, 18), P(u0 + 34, 0, 18), P(u0 + 34, 0, 38), P(u0, 0, 38)];
    s += `<g class="mn-fen" data-r="${r}">${pg(w, C.i1)}${pg(w, C.a, ' class="mn-on"')}${ln(P(u0 + 17, 0, 18), P(u0 + 17, 0, 38), C.i3, 1.5)}</g>`; }
  { const w = [P(0, 112, 18), P(0, 146, 18), P(0, 146, 38), P(0, 112, 38)]; s += `<g class="mn-fen" data-r="entree">${pg(w, C.i1)}${pg(w, C.a, ' class="mn-on"')}${ln(P(0, 129, 18), P(0, 129, 38), C.i3, 1.5)}</g>`; }
  /* pièces, rangée du fond puis rangée de devant, de gauche à droite (ordre du peintre) */
  const obj = o => { const [u, v, w, d, h, z0, draw] = OB[o];
    return `<g class="mn-obj" data-o="${o}" role="button" tabindex="0" aria-label="${esc(L.O[o] || o)}"><path class="mn-hit" d="${hexa(u, v, w, d, h, z0, 5)}" fill="${C.bl}" fill-opacity="0" stroke="${C.iv}" stroke-opacity="0" stroke-width="2.2"/>${draw()}${badge(o)}</g>`; };
  ROW.forEach((row, ri) => {
    row.forEach((r, ci) => {
      const [u0, v0] = ROOMXY[r];
      if (ci) s += wallU(u0, v0, v0 + 38) + wallU(u0, v0 + 62, v0 + 100);
      s += `<g class="mn-piece" data-r="${r}">${DECOR[r]()}${ROOM_OBJ[r].map(obj).join('')}</g>`;
    });
    if (!ri) s += wallV(100, 0, 36) + wallV(100, 60, 136) + wallV(100, 160, 240) + wallV(100, 264, 300);
  });
  return `<svg class="mn-maison" viewBox="0 0 480 330" role="group" aria-label="${esc(L.T.plan || '')}">${defs}${s}</svg>`;
}

/* ---------- interface ---------- */
const X = () => (CY.MSX && CY.MSX[CY.LANG === 'en' ? 'en' : 'fr']) || CY.MSX.fr;
const okRec = v => v && typeof v === 'object' && Number.isInteger(v.s) && v.s >= 0 && v.s <= MAX && Number.isInteger(v.t) && v.t >= 1 && v.t <= 86400;
const best = () => { const v = store.get(SK, null); return okRec(v) ? {s: v.s, t: v.t} : null; };
let S = null, phase = 'idle', cur = null, t0 = 0, tick = 0, secs = 0;
const nLit = () => ROOMS.filter(r => lit(S, r)).length, nFix = () => IDS.filter(id => S.fixed[id] != null).length;
const rName = r => X().R[r], oName = o => X().O[o];
function view(){
  const x = X(), T = x.T;
  const list = ROOMS.map(r => `<li class="mn-pl" data-r="${r}"><h3><span>${esc(rName(r))}</span> <small class="mn-pl-n"></small></h3><ul>${of(r, 0).map(id => `<li><button type="button" class="mn-reg" data-s="${id}">${esc(oName(SET[id][1]))} · ${esc(x.S[id][0])}</button> <span class="mn-st" data-s="${id}"></span></li>`).join('')}</ul></li>`).join('');
  return CY.gpage('jeu-maison', T.t, T.l, `<div class="wrap game-wrap"><div class="mn" id="mn">
  <div class="mn-start" id="mn-start"><p class="mn-ent">${esc(T.ent)}</p><p><button type="button" id="mn-go">${esc(T.go)}</button></p><p class="note">${esc(T.note)}</p></div>
  <div class="mn-jeu" id="mn-jeu" hidden>
   <div class="mn-hud" id="mn-hud" role="group" aria-label="${esc(T.hud)}"><p data-hk="niveau"><span>${esc(T.n)}</span> <b id="mn-n">0 / ${IDS.length}</b></p><p data-hk="niveau"><span>${esc(T.p)}</span> <b id="mn-p">0 / ${ROOMS.length}</b></p><p data-hk="score"><span>${esc(T.sc)}</span> <b id="mn-sc">0</b></p><p data-hk="temps"><span>${esc(T.tm)}</span> <b id="mn-tm">0 s</b></p><p data-hk="record"><span>${esc(T.rec)}</span> <b id="mn-rec">${esc(T.none)}</b></p></div>
   <div class="mn-bord"><figure class="mn-scene" id="mn-scene">${house(x)}</figure>
    <section class="mn-q" id="mn-q" aria-labelledby="mn-q-h"><h2 id="mn-q-h" tabindex="-1">${esc(T.pick)}</h2><p id="mn-q-s" class="mn-q-s"></p><div class="mn-ch" id="mn-ch" role="group" aria-labelledby="mn-q-h"></div><div class="mn-fb" id="mn-fb" hidden></div></section></div>
   <section class="mn-liste" aria-labelledby="mn-l-h"><h2 id="mn-l-h">${esc(T.liste)}</h2><ol class="mn-pls">${list}</ol></section>
  </div>
  <section class="mn-bilan" id="mn-bilan" aria-labelledby="mn-bil-h" hidden><h2 id="mn-bil-h" tabindex="-1"></h2><div id="mn-bil-b"></div><p><button type="button" id="mn-again">${esc(T.again)}</button></p></section>
  <p class="vp-sr" id="mn-live" role="status" aria-live="polite"></p></div></div>`);
}
const say = m => { const l = $('#mn-live'); if (l) l.textContent = m; };
const recTxt = () => { const b = best(), T = X().T; return b ? T.recOf(b.s, T.time(b.t)) : T.none; };
function dash(){
  const T = X().T;
  const set = (id, v) => { const e = $('#' + id); if (e && e.textContent !== v) e.textContent = v; };
  set('mn-n', `${nFix()} / ${IDS.length}`); set('mn-p', `${nLit()} / ${ROOMS.length}`); set('mn-sc', String(S.score)); set('mn-tm', T.time(secs)); set('mn-rec', recTxt());
  document.querySelectorAll('#mn .mn-obj').forEach(g => { const o = g.dataset.o, n = left(S, o).length, r = SET[of(o, 1)[0]][0];
    g.classList.toggle('is-ok', !n); g.setAttribute('aria-label', T.objL(oName(o), rName(r), n)); if (o === cur && !S.done) g.setAttribute('aria-current', 'true'); else g.removeAttribute('aria-current'); });
  document.querySelectorAll('#mn .mn-sol, #mn .mn-fen, #mn .mn-piece, #mn .mn-pl').forEach(e => e.classList.toggle('is-on', lit(S, e.dataset.r)));
  document.querySelectorAll('#mn .mn-pl').forEach(li => { const r = li.dataset.r, all = of(r, 0), k = all.filter(id => S.fixed[id] != null).length, n = li.querySelector('.mn-pl-n'); if (n) n.textContent = T.roomSt(k, all.length); });
  document.querySelectorAll('#mn .mn-st').forEach(e => { const f = S.fixed[e.dataset.s] != null; e.textContent = f ? T.done : T.todo; e.dataset.e = f ? 'ok' : 'todo'; });
  document.querySelectorAll('#mn .mn-reg').forEach(b => { const id = b.dataset.s; if (id === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
let curId = null;
function open(id, focus){
  if (phase !== 'jeu' || !SET[id]) return;
  const x = X(), T = x.T, [, o] = SET[id], L = x.S[id];
  curId = id; cur = o;
  $('#mn-q-h').textContent = `${oName(o)} · ${L[0]}`;
  $('#mn-q-s').textContent = L[1];
  const fb = $('#mn-fb'), ch = $('#mn-ch');
  if (S.fixed[id] != null){ ch.innerHTML = ''; ch.hidden = true; fb.hidden = false; fb.dataset.q = 'ok'; fb.innerHTML = `<p class="mn-ok"><b>${esc(T.ok)}</b> · ${esc(L[2][0])}</p><p>${esc(L[3])}</p>${nextBtn()}`; }
  else {
    const w = S.wrong[id] || [];
    ch.hidden = false; fb.hidden = true; fb.innerHTML = '';
    ch.innerHTML = S.ord[id].map((c, n) => `<button type="button" class="mn-c" data-c="${c}"${w.includes(c) ? ' disabled aria-disabled="true" data-ko=""' : ''}><span class="mn-cn" aria-hidden="true">${n + 1}</span><span>${esc(L[2][c])}</span></button>`).join('');
  }
  dash();
  if (focus !== false){ const h = $('#mn-q-h'); if (h) h.focus({preventScroll: false}); }
}
const nextId = () => { const i = IDS.indexOf(curId); for (let k = 1; k <= IDS.length; k++){ const id = IDS[(i + k) % IDS.length]; if (S.fixed[id] == null) return id; } return null; };
const nextBtn = () => S.done ? `<p><button type="button" class="mn-suite" data-act="fin">${esc(X().T.fin)}</button></p>` : `<p><button type="button" class="mn-suite" data-act="next">${esc(X().T.next)}</button></p>`;
function pick(c){
  if (phase !== 'jeu' || !curId) return;
  const x = X(), T = x.T, id = curId, L = x.S[id], r = choose(S, id, c);
  if (!r) return;
  const fb = $('#mn-fb');
  if (!r.ok){
    const b = document.querySelector(`#mn-ch .mn-c[data-c="${c}"]`); if (b){ b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.dataset.ko = ''; b.classList.add('ko'); }
    fb.hidden = false; fb.dataset.q = 'ko'; fb.innerHTML = `<p class="mn-ko">${esc(T.ko)}</p>`;
    say(T.ko);
    const nx = document.querySelector('#mn-ch .mn-c:not([disabled])'); if (nx) nx.focus();
    dash(); return;
  }
  const room = r.room ? `<p class="mn-lit"><b>${esc(T.lit(rName(r.room)))}</b></p>` : '';
  $('#mn-ch').hidden = true; $('#mn-ch').innerHTML = '';
  fb.hidden = false; fb.dataset.q = 'ok';
  fb.innerHTML = `<p class="mn-ok"><b>${esc(T.ok)}</b> · ${esc(T.pts(r.pts))}</p><p class="mn-why">${esc(L[3])}</p>${room}${nextBtn()}`;
  dash();
  if (r.room){ const g = document.querySelector(`#mn .mn-piece[data-r="${r.room}"]`); if (g && g.animate && !CY.calm()) g.animate([{opacity: .55}, {opacity: 1}], {duration: 600, easing: 'ease-out'}); }
  say(`${T.ok}. ${L[3]}${r.room ? ' ' + T.lit(rName(r.room)) : ''}`);
  if (r.done) stopClock();
  const h = $('#mn-fb .mn-suite'); if (h) h.focus({preventScroll: false});
}
function stopClock(){ if (tick) clearInterval(tick); tick = 0; secs = Math.max(1, Math.round((Date.now() - t0) / 1000)); }
function bilan(){
  const x = X(), T = x.T, sc = S.score, b0 = best(), nb_ = !b0 || sc > b0.s || (sc === b0.s && secs < b0.t);
  if (nb_) store.set(SK, {s: sc, t: secs});
  phase = 'fin'; cur = null;
  $('#mn-jeu').hidden = true; $('#mn-bilan').hidden = false;
  const m = sc === MAX ? 0 : sc >= 110 ? 1 : 2;
  $('#mn-bil-h').textContent = T.ment[m];
  $('#mn-bil-b').innerHTML = `<p class="mn-sc">${esc(T.total(sc, MAX, T.time(secs)))}${nb_ ? ` · <b>${esc(T.best)}</b>` : ''}</p><p>${esc(T.mentL[m])}</p>
<figure class="mn-scene mn-scene--fin">${house(x, '-fin')}</figure>
<h3>${esc(T.recap)}</h3><ol class="mn-recap">${ROOMS.map(r => `<li><h4>${esc(rName(r))}</h4><ul>${of(r, 0).map(id => `<li data-q="${S.fixed[id]}"><p><b>${esc(oName(SET[id][1]))} · ${esc(x.S[id][0])}</b> ${esc(x.S[id][2][0])}.</p><p>${esc(x.S[id][3])}</p></li>`).join('')}</ul></li>`).join('')}</ol><p class="note">${esc(T.src)}</p>`;
  /* la maison du bilan : toutes les pièces allumées, appareils décoratifs (ni bouton ni arrêt de tabulation) */
  document.querySelectorAll('#mn-bilan .mn-obj').forEach(g => { g.classList.add('is-ok'); g.removeAttribute('role'); g.removeAttribute('tabindex'); g.removeAttribute('aria-label'); });
  document.querySelectorAll('#mn-bilan .mn-sol, #mn-bilan .mn-fen, #mn-bilan .mn-piece').forEach(e => e.classList.add('is-on'));
  const fs_ = $('#mn-bilan .mn-maison'); if (fs_){ fs_.setAttribute('role', 'img'); fs_.setAttribute('aria-label', T.ment[m]); }
  say(`${T.ment[m]}. ${T.total(sc, MAX, T.time(secs))}`);
  CY.gend({s: sc, n: MAX, msg: esc(T.mentL[m]), again: start});
  const h = $('#mn-bil-h'); if (h) h.focus({preventScroll: false});
}
function start(){
  S = make(); phase = 'jeu'; cur = null; curId = null; secs = 0; t0 = Date.now();
  if (tick) clearInterval(tick);
  tick = setInterval(() => { if (phase !== 'jeu' || !$('#mn-tm')){ clearInterval(tick); tick = 0; return; } secs = Math.round((Date.now() - t0) / 1000); const e = $('#mn-tm'); if (e) e.textContent = X().T.time(secs); }, 1000);
  $('#mn-start').hidden = true; $('#mn-bilan').hidden = true; $('#mn-jeu').hidden = false;
  const e = $('#g7-end'); if (e) e.hidden = true;
  open(IDS[0], false); say(X().T.start);
  const g = document.querySelector('#mn .mn-obj'); if (g) g.focus({preventScroll: false});
}
const objOpen = o => { if (phase !== 'jeu') return; const l = left(S, o); open(l.length ? l[0] : of(o, 1)[0]); };
function init(){
  S = null; phase = 'idle'; cur = null; curId = null;
  $('#mn-go').addEventListener('click', start);
  $('#mn-again').addEventListener('click', start);
  const m = $('#mn');
  m.addEventListener('click', e => {
    const c = e.target.closest('.mn-c'); if (c){ if (!c.disabled) pick(+c.dataset.c); return; }
    const s = e.target.closest('.mn-suite'); if (s){ if (s.dataset.act === 'fin') bilan(); else { const n = nextId(); if (n) open(n); } return; }
    const r = e.target.closest('.mn-reg'); if (r){ open(r.dataset.s); return; }
    const o = e.target.closest('#mn-jeu .mn-obj'); if (o) objOpen(o.dataset.o);
  });
  m.addEventListener('keydown', e => { const o = e.target.closest && e.target.closest('#mn-jeu .mn-obj'); if (o && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); objOpen(o.dataset.o); } });
}
/* raccourcis 1, 2, 3 pendant le choix (en plus de Tab et Entrée) */
document.addEventListener('keydown', e => {
  if (phase !== 'jeu' || !$('#mn-ch') || $('#mn-ch').hidden || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test((e.target || {}).tagName || '')) return;
  const n = '123'.indexOf(e.key); if (n < 0) return;
  const b = document.querySelectorAll('#mn-ch .mn-c')[n]; if (b && !b.disabled){ e.preventDefault(); b.click(); }
});
CY.hooks.push(h => { if (h !== 'jeu-maison'){ S = null; phase = 'idle'; if (tick) clearInterval(tick); tick = 0; } });
CY.route('jeu-maison', view, init);
CY.MAISON = {core: {SET, IDS, ROOMS, OBJS, PTS, MAX, make, choose, lit, left}, house, start, open, pick, bilan, best, get state(){ return S; }, get phase(){ return phase; }, get current(){ return curId; }};
})();

/* =========================================================
   Jeu de divertissement « Faisceau » (route jeu-faisceau, chargé seulement sur cette route, après game-2d.js).
   Serpent modernisé, inventé pour le site : un faisceau de lumière se déplace librement (direction continue, virages doux,
   aucune grille), son corps est un ruban lumineux qui s'allonge à chaque paquet de données collecté. Des pare-feu mobiles
   glissent dans l'arène ; des bonus temporaires apparaissent (bouclier : franchir un pare-feu une fois ; ralenti : 6 s) ;
   tous les 6 paquets, une vague resserre l'arène et ajoute un pare-feu. Combo : enchaîner les paquets en moins de 2,5 s
   multiplie les points (jusqu'à × 5). Fin de partie sur le bord, sur son propre ruban ou sur un pare-feu sans bouclier.
   Commandes : gauche / droite pour tourner (flèches, Q / A, D), deux zones tactiles à tenir (moitié gauche, moitié droite
   de l'arène) ou deux boutons. Record local cyber-faisceau (décrit sur Confidentialité). Rien n'est envoyé.
   Cœur sans page (CY.FAISCEAU.core) : make(aléa), step(état, entrées, dt) — testé sans navigateur (qa/p3-jeux-check.mjs).
   ========================================================= */
(function(){
'use strict';
if (!window.CY || !CY.G2D) return;
const G = CY.G2D, {$, store, esc} = CY;
const W = 480, H = 360, SK = 'cyber-faisceau', R = 5, NECK = 30, TURN = 3.1;
function make(rnd){
  rnd = rnd || Math.random;
  const S = {x: 120, y: H / 2, a: 0, w: 0, v: 95, pts: [{x: 96, y: H / 2}, {x: 120, y: H / 2}], plen: 24, len: 70, score: 0, combo: 0, comboT: 0, n: 0, wave: 1,
    inset: 8, insetT: 8, wc: 0, packets: [], walls: [], bonus: null, shield: false, slowT: 0, inv: 0, over: false, cause: '', clock: 0, parts: [], ev: [], rnd, calm: false};
  for (let k = 0; k < 3; k++) S.packets.push(spot(S, 40));
  addWall(S);
  return S;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* point libre dans l'arène, loin de la tête et des pare-feu */
function spot(S, m){
  let p, k = 0;
  do { p = {x: S.inset + m + S.rnd() * (W - 2 * S.inset - 2 * m), y: S.inset + m + S.rnd() * (H - 2 * S.inset - 2 * m), t: 0}; }
  while (++k < 60 && (Math.hypot(p.x - S.x, p.y - S.y) < 70 || S.walls.some(w => segD(p.x, p.y, w) < 26)));
  return p;
}
function addWall(S){
  const vert = S.rnd() < .5, L = 56 + S.rnd() * 34, c = spot(S, 60);
  S.walls.push({cx: c.x, cy: c.y, x0: c.x, y0: c.y, ang: vert ? Math.PI / 2 : 0, rot: S.wave >= 3 ? (S.rnd() < .5 ? -.5 : .5) : 0, L, amp: 30 + S.rnd() * 40, ax: vert ? 1 : 0, ay: vert ? 0 : 1, per: 3 + S.rnd() * 2.5, ph: S.rnd() * 6.28, x1: 0, y1: 0, x2: 0, y2: 0});
  place(S.walls[S.walls.length - 1], S);
}
/* position d'un pare-feu à l'horloge des pare-feu (wc, ralentie par le bonus) */
function place(w, S){
  const o = Math.sin(S.wc * 6.2832 / w.per + w.ph) * w.amp, m = S.inset + 18;
  w.cx = clamp(w.x0 + w.ax * o, m, W - m); w.cy = clamp(w.y0 + w.ay * o, m, H - m);
  const a = w.ang + S.wc * w.rot, dx = Math.cos(a) * w.L / 2, dy = Math.sin(a) * w.L / 2;
  w.x1 = w.cx - dx; w.y1 = w.cy - dy; w.x2 = w.cx + dx; w.y2 = w.cy + dy;
}
function segD(px, py, w){
  const vx = w.x2 - w.x1, vy = w.y2 - w.y1, l = vx * vx + vy * vy || 1, k = clamp(((px - w.x1) * vx + (py - w.y1) * vy) / l, 0, 1);
  return Math.hypot(px - (w.x1 + k * vx), py - (w.y1 + k * vy));
}
function burst(S, x, y, n, c){ if (S.calm) n = Math.ceil(n / 3); for (let k = 0; k < n && S.parts.length < 90; k++){ const a = S.rnd() * 6.283, v = 40 + S.rnd() * 90; S.parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .45 + S.rnd() * .3, c}); } }
function age(S, dt){ for (const q of S.parts){ q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; } S.parts = S.parts.filter(q => q.life > 0); }
function end(S, cause){ S.over = true; S.cause = cause; burst(S, S.x, S.y, 20, 'ko'); S.ev.push(['end', cause]); }
/* un pas : entrées {l, r} ; dt en secondes */
function step(S, inp, dt){
  S.clock += dt;
  age(S, dt);
  if (S.over) return;
  const slow = S.slowT > 0 ? .6 : 1;
  S.slowT = Math.max(0, S.slowT - dt); S.inv = Math.max(0, S.inv - dt);
  if (S.comboT > 0 && (S.comboT -= dt) <= 0) S.combo = 0;
  /* l'arène se resserre doucement jusqu'à sa nouvelle taille */
  if (S.inset < S.insetT){ S.inset = Math.min(S.insetT, S.inset + 18 * dt); for (const p of S.packets) if (p.x < S.inset + 14 || p.x > W - S.inset - 14 || p.y < S.inset + 14 || p.y > H - S.inset - 14) Object.assign(p, spot(S, 30)); }
  S.wc += dt * slow;
  for (const w of S.walls) place(w, S);
  /* direction continue : la vitesse de rotation rejoint la consigne en douceur */
  const want = ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * TURN;
  S.w += (want - S.w) * Math.min(1, dt * 9);
  S.a += S.w * dt;
  S.v = Math.min(150, 95 + 7 * (S.wave - 1)) * slow;
  S.x += Math.cos(S.a) * S.v * dt; S.y += Math.sin(S.a) * S.v * dt;
  const last = S.pts[S.pts.length - 1], d = Math.hypot(S.x - last.x, S.y - last.y);
  if (d >= 3){ S.pts.push({x: S.x, y: S.y}); S.plen += d; }
  while (S.plen > S.len && S.pts.length > 2){ S.plen -= Math.hypot(S.pts[1].x - S.pts[0].x, S.pts[1].y - S.pts[0].y); S.pts.shift(); }
  /* collisions : bord, ruban (hors du cou), pare-feu */
  if (S.x < S.inset + R || S.y < S.inset + R || S.x > W - S.inset - R || S.y > H - S.inset - R) return end(S, 'edge');
  let acc = Math.hypot(S.x - last.x, S.y - last.y);
  for (let i = S.pts.length - 2; i > 0; i--){
    acc += Math.hypot(S.pts[i + 1].x - S.pts[i].x, S.pts[i + 1].y - S.pts[i].y);
    if (acc > NECK && Math.hypot(S.x - S.pts[i].x, S.y - S.pts[i].y) < R * 1.5) return end(S, 'tail');
  }
  if (!S.inv) for (const w of S.walls) if (segD(S.x, S.y, w) < R + 4){
    if (S.shield){ S.shield = false; S.inv = 1; burst(S, S.x, S.y, 10, 'ok'); S.ev.push(['shieldUsed']); break; }
    return end(S, 'wall');
  }
  for (const p of S.packets){
    p.t += dt;
    if (Math.hypot(S.x - p.x, S.y - p.y) < 12){
      S.combo = S.comboT > 0 ? Math.min(5, S.combo + 1) : 1; S.comboT = 2.5;
      S.score += 10 * S.combo; S.n++; S.len += 22; burst(S, p.x, p.y, 10, 'bleu');
      Object.assign(p, spot(S, 30));
      S.ev.push(['pk', S.combo]);
      if (S.n % 6 === 0){ S.wave++; S.insetT = Math.min(70, S.insetT + 16); if (S.walls.length < 5) addWall(S); S.ev.push(['wave', S.wave]); }
      if (S.n % 4 === 0 && !S.bonus) S.bonus = {...spot(S, 40), kind: S.rnd() < .5 ? 'shield' : 'slow', t: 8};
    }
  }
  if (S.bonus){
    const b = S.bonus;
    if ((b.t -= dt) <= 0) S.bonus = null;
    else if (Math.hypot(S.x - b.x, S.y - b.y) < 13){ if (b.kind === 'shield') S.shield = true; else S.slowT = 6; S.score += 5; burst(S, b.x, b.y, 8, b.kind === 'shield' ? 'ok' : 'info'); S.ev.push(['bonus', b.kind]); S.bonus = null; }
  }
}

/* ---------- interface ---------- */
const TX = {
 fr: {t: 'Faisceau', l: 'Pilotez un faisceau de lumière qui file librement dans l’arène : collectez les paquets de données, enchaînez-les pour les combos, évitez les pare-feu mobiles, les bords et votre propre ruban. Tous les 6 paquets, l’arène se resserre.',
  score: 'Score', combo: 'Combo', wave: 'Vague', best: 'Record', stage: 'Arène du faisceau', pad: 'Tourner', left: 'Tourner à gauche', right: 'Tourner à droite',
  help: 'Flèches gauche et droite, Q ou A et D pour tourner. Écran tactile : tenez le doigt sur la moitié gauche ou droite de l’arène, ou utilisez les boutons. Espace : commencer ou mettre en pause ; P ou Échap : pause ; I : où est le faisceau ? Bonus : bouclier (franchir un pare-feu une fois), ralenti (6 secondes).',
  where: 'Où est le faisceau ?', over: 'Fin de partie', newBest: 'Nouveau record !', packets: 'paquets',
  cause: {edge: 'Le faisceau a touché le bord de l’arène.', tail: 'Le faisceau a croisé son propre ruban.', wall: 'Le faisceau a heurté un pare-feu.'},
  combo2: n => `Combo × ${n}.`, wave2: n => `Vague ${n} : l’arène se resserre, un pare-feu de plus.`, bonus: {shield: 'Bouclier : vous franchirez le prochain pare-feu.', slow: 'Ralenti pendant 6 secondes.'},
  used: 'Bouclier utilisé : pare-feu franchi.', go: 'C’est parti.', end: (c, s, b) => `${c} Score ${s}. Record ${b}.`, sum: (s, n) => `${s} points · ${n} paquets`,
  desc: (x, y, cap, d) => `Tête à ${x} % de la largeur et ${y} % de la hauteur, cap ${cap}. ${d}`, near: (dx, dy) => `Paquet le plus proche : ${dx}, ${dy}.`,
  hor: (n) => n === 0 ? 'même colonne' : `${Math.abs(n)} px ${n > 0 ? 'à droite' : 'à gauche'}`, ver: (n) => n === 0 ? 'même hauteur' : `${Math.abs(n)} px ${n > 0 ? 'plus bas' : 'plus haut'}`,
  caps: ['à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest', 'au nord', 'au nord-est'], pausi: 'La partie reprend où vous l’avez laissée.'},
 en: {t: 'Beam', l: 'Steer a beam of light gliding freely across the arena: collect the data packets, chain them for combos, dodge the moving firewalls, the edges and your own ribbon. Every 6 packets the arena closes in.',
  score: 'Score', combo: 'Combo', wave: 'Wave', best: 'Best', stage: 'Beam arena', pad: 'Turn', left: 'Turn left', right: 'Turn right',
  help: 'Left and right arrows, A and D to turn. Touch screen: hold a finger on the left or right half of the arena, or use the buttons. Space: start or pause; P or Escape: pause; I: where is the beam? Power-ups: shield (cross one firewall), slow-down (6 seconds).',
  where: 'Where is the beam?', over: 'Game over', newBest: 'New best!', packets: 'packets',
  cause: {edge: 'The beam hit the edge of the arena.', tail: 'The beam crossed its own ribbon.', wall: 'The beam hit a firewall.'},
  combo2: n => `Combo × ${n}.`, wave2: n => `Wave ${n}: the arena closes in, one more firewall.`, bonus: {shield: 'Shield: you will cross the next firewall.', slow: 'Slow-down for 6 seconds.'},
  used: 'Shield used: firewall crossed.', go: 'Here we go.', end: (c, s, b) => `${c} Score ${s}. Best ${b}.`, sum: (s, n) => `${s} points · ${n} packets`,
  desc: (x, y, cap, d) => `Head at ${x}% of the width and ${y}% of the height, heading ${cap}. ${d}`, near: (dx, dy) => `Nearest packet: ${dx}, ${dy}.`,
  hor: (n) => n === 0 ? 'same column' : `${Math.abs(n)} px to the ${n > 0 ? 'right' : 'left'}`, ver: (n) => n === 0 ? 'same height' : `${Math.abs(n)} px ${n > 0 ? 'lower' : 'higher'}`,
  caps: ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'], pausi: 'The game resumes where you left it.'}
};
const g = k => TX[CY.LANG === 'en' ? 'en' : 'fr'][k];
const best = () => G.int(store.get(SK, 0));
let S = null, lastHud = '';
const KL = ['ArrowLeft', 'q', 'a', 'tl', 'zl'], KR = ['ArrowRight', 'd', 'tr', 'zr'];
const inp = () => ({l: KL.some(k => A.held.has(k)), r: KR.some(k => A.held.has(k))});
function hud(){
  if (!S) return;
  const v = [S.score, S.combo > 1 ? '× ' + S.combo : '—', S.wave], j = v.join('|'); if (j === lastHud) return; lastHud = j;
  ['sc', 'co', 'va'].forEach((id, i) => { const el = $('#fx-' + id); if (el) el.textContent = v[i]; });
}
function events(){
  for (const [k, a] of S.ev.splice(0)){
    if (k === 'pk' && a > 1) A.say(g('combo2')(a)); else if (k === 'wave') A.say(g('wave2')(a)); else if (k === 'bonus') A.say(g('bonus')[a]); else if (k === 'shieldUsed') A.say(g('used'));
    else if (k === 'end') finish();
  }
}
function finish(){
  const b0 = best(), nb = S.score > b0; if (nb) store.set(SK, S.score);
  const b = Math.max(b0, S.score), el = $('#fx-bt'); if (el) el.textContent = b;
  const cause = g('cause')[S.cause] || '';
  if (!S.calm){ const st = $('#fx-stage'); if (st){ st.classList.remove('g2-choc'); void st.offsetWidth; st.classList.add('g2-choc'); } }
  A.end(); hud();
  A.overlay(`<b>${g('over')}</b><span>${esc(cause)}</span><span>${esc(g('sum')(S.score, S.n))}${nb ? ' · ' + g('newBest') : ''}</span>`, true);
  A.say(g('end')(cause, S.score, b));
  const go = $('#fx-go'); if (go) go.focus({preventScroll: true});
  CY.gend({s: S.score, msg: esc(`${cause} ${g('best')}${CY.t('sep') || ' : '}${b}`), again: () => A.start()});
}
function where(){
  const d = $('#fx-desc'); if (!d) return;
  if (!S){ d.textContent = g('help'); return; }
  const cap = g('caps')[((Math.round(S.a / (Math.PI / 4)) % 8) + 8) % 8];
  const p = S.packets.slice().sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
  d.textContent = g('desc')(Math.round(S.x / W * 100), Math.round(S.y / H * 100), cap, p ? g('near')(g('hor')(Math.round(p.x - S.x)), g('ver')(Math.round(p.y - S.y))) : '');
}
const A = G.runner({p: 'fx', route: 'jeu-faisceau', W, H,
  reset(){ S = make(); S.calm = G.calm(); lastHud = ''; hud(); const st = $('#fx-stage'); if (st) st.classList.remove('g2-choc'); A.say(g('go')); const d = $('#fx-desc'); if (d) d.textContent = ''; },
  step(dt){ if (!S) return; step(S, inp(), dt); if (S.ev.length) events(); hud(); },
  draw: (x, t, col) => draw(x, t, col),
  tail: () => { if (!S) return false; age(S, 1 / 60); return S.parts.length > 0; },
  pauseInfo: () => g('pausi'),
  key(k, e, down, on){
    if (KL.includes(k) || KR.includes(k)) return true;
    if (k === ' ' && down && (on || A.state === 'pause')){ if (A.state === 'run' || A.state === 'pause') A.pause(); else A.start(); e.preventDefault(); return false; }
    if (k === 'i' && down && (on || A.state === 'pause')){ where(); return false; }
    return false;
  },
  pad(k, down){ if (down && A.state !== 'run' && A.state !== 'pause') A.start(); },
  leave(){ S = null; }
});
function view(){
  return CY.gpage('jeu-faisceau', g('t'), g('l'), G.shell({p: 'fx', W, H, ratio: 'carre', stage: g('stage'), padL: g('pad'), help: g('help'),
    hud: [['sc', g('score'), 0], ['co', g('combo'), '—'], ['va', g('wave'), 1], ['bt', g('best'), best()]],
    pad: `<div>${G.padBtn('', 'tl', g('left'), '↺')}</div><div>${G.padBtn('', 'tr', g('right'), '↻')}</div>`,
    after: `<p class="g2-where"><button type="button" class="alt" id="fx-where">${g('where')}</button> <span id="fx-desc" role="status"></span></p>`}));
}
function init(){
  S = null; A.init();
  $('#fx-where').addEventListener('click', where);
  /* deux zones tactiles : tenir la moitié gauche ou droite de l'arène (plusieurs doigts suivis) */
  const st = $('#fx-stage'), side = new Map();
  st.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button) return;
    if (A.state !== 'run' && A.state !== 'pause'){ A.start(); return; }
    const r = st.getBoundingClientRect(), k = e.clientX - r.left < r.width / 2 ? 'zl' : 'zr';
    side.set(e.pointerId, k); if (A.state === 'run') A.held.add(k);
    if (st.setPointerCapture) try { st.setPointerCapture(e.pointerId); } catch (x) {}
  });
  const off = e => { const k = side.get(e.pointerId); side.delete(e.pointerId); if (k && ![...side.values()].includes(k)) A.held.delete(k); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => st.addEventListener(t, off));
}

/* ---------- dessin ---------- */
let demo = null;
/* phase 4 (P4-23) : rendu seulement. Vague annoncée en grand dans l'arène (bandeau, bord qui pulse, chevrons vers l'intérieur),
   pare-feu qui se matérialisent, ruban en trois couches effilé de la queue à la tête, étincelles le long du ruban, lueur de tête ;
   traits épaissis quand l'arène est affichée petite (téléphone). Aucune règle, aucune donnée, aucun score changé. */
let wv = {s: null, n: 1, at: -1e9}; const born = new WeakMap();
function draw(x, t, col){
  const s = S || (demo || (demo = (() => { const d = make(() => .37); for (let i = 0; i < 90; i++) step(d, {r: i > 30 && i < 70}, 1 / 30); d.parts = []; d.ev = []; return d; })()));
  const cm = G.calm(), tt = cm ? 0 : t / 1000, I = s.inset, cw = x.canvas && x.canvas.clientWidth, zk = cw ? Math.max(1, Math.min(1.7, W / cw * .8)) : 1;
  if (wv.s !== s){ wv = {s, n: s.wave, at: -1e9}; } else if (s.wave !== wv.n){ wv.n = s.wave; wv.at = t; }
  const wa = (t - wv.at) / 1600;
  x.fillStyle = col.creux; x.fillRect(0, 0, W, H);
  x.fillStyle = col.surface; x.fillRect(I, I, W - 2 * I, H - 2 * I);
  x.fillStyle = col.line; for (let X = I + 20; X < W - I; X += 24) for (let Y = I + 20; Y < H - I; Y += 24) x.fillRect(X, Y, 1.5, 1.5);
  const shrink = s.inset < s.insetT;
  x.strokeStyle = shrink ? col.warn : col.line2; x.lineWidth = shrink ? 3 : 2;
  if (shrink && !cm){ x.setLineDash([8, 6]); x.lineDashOffset = -t / 40; }
  x.strokeRect(I, I, W - 2 * I, H - 2 * I); x.setLineDash([]);
  if (wa >= 0 && wa < 1){
    const k = cm ? .6 : 1 - wa; x.globalAlpha = .5 * k; x.strokeStyle = col.warn; x.lineWidth = 6 * zk; x.strokeRect(I + 3, I + 3, W - 2 * I - 6, H - 2 * I - 6);
    x.fillStyle = col.warn; for (let k2 = 0; k2 < 4; k2++){ const d = cm ? 10 : 6 + ((wa * 3 + k2 * .25) % 1) * 18, a = k2 * 1.5708, cxx = W / 2 + Math.cos(a) * (W / 2 - I - d), cyy = H / 2 + Math.sin(a) * (H / 2 - I - d);
      x.save(); x.translate(cxx, cyy); x.rotate(a + Math.PI); x.beginPath(); x.moveTo(-6, -7); x.lineTo(2, 0); x.lineTo(-6, 7); x.lineTo(-2, 0); x.fill(); x.restore(); }
    const sc = cm ? 1 : .8 + .2 * Math.min(1, wa * 6); x.globalAlpha = Math.min(1, k * 1.6) * .92; x.save(); x.translate(W / 2, H / 2 - 30); x.scale(sc, sc);
    x.fillStyle = col.haute; rr(x, -78, -20, 156, 40, 20); x.fill(); x.strokeStyle = col.warn; x.lineWidth = 2; x.stroke();
    x.fillStyle = col.text; x.font = '700 20px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${g('wave')} ${s.wave}`, 0, 1); x.restore(); x.textAlign = 'start'; x.textBaseline = 'alphabetic'; x.globalAlpha = 1;
  }
  /* paquets de données */
  for (const p of s.packets){
    if (!cm){ x.globalAlpha = .35 * (1 - (p.t * .8) % 1); x.strokeStyle = col.bleu; x.lineWidth = 1.5; x.beginPath(); x.arc(p.x, p.y, 8 + ((p.t * .8) % 1) * 10, 0, 6.3); x.stroke(); x.globalAlpha = 1; }
    x.fillStyle = col.bleu; rr(x, p.x - 7, p.y - 6, 14, 12, 3); x.fill();
    x.strokeStyle = col.haute; x.lineWidth = 1.5; x.beginPath(); x.moveTo(p.x - 4, p.y - 2); x.lineTo(p.x + 4, p.y - 2); x.moveTo(p.x - 4, p.y + 2); x.lineTo(p.x + 1, p.y + 2); x.stroke();
  }
  /* pare-feu mobiles */
  for (const w of s.walls){
    if (!born.has(w)) born.set(w, S ? t : -1e9); const bk = cm ? 1 : Math.min(1, (t - born.get(w)) / 600);
    if (bk < 1){ x.globalAlpha = .5 * (1 - bk); x.strokeStyle = col.ko; x.lineWidth = 2; x.beginPath(); x.arc((w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2, w.L / 2 * (1.6 - bk * .6), 0, 6.3); x.stroke(); }
    x.globalAlpha = .25 + .75 * bk; x.lineCap = 'round'; x.strokeStyle = col.ko; x.lineWidth = 8 * zk; x.beginPath(); x.moveTo(w.x1, w.y1); x.lineTo(w.x2, w.y2); x.stroke(); x.globalAlpha = 1;
    x.strokeStyle = col.surface; x.lineWidth = 2; x.beginPath();
    for (let k = .2; k < .9; k += .2){ const px = w.x1 + (w.x2 - w.x1) * k, py = w.y1 + (w.y2 - w.y1) * k, nx = -(w.y2 - w.y1) / w.L * 3, ny = (w.x2 - w.x1) / w.L * 3; x.moveTo(px - nx, py - ny); x.lineTo(px + nx, py + ny); }
    x.stroke(); x.lineCap = 'butt';
  }
  /* bonus */
  if (s.bonus){
    const b = s.bonus, c = b.kind === 'shield' ? col.ok : col.info, fade = b.t < 2 && !cm && Math.floor(b.t * 6) % 2;
    x.globalAlpha = fade ? .4 : 1; x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.arc(b.x, b.y, 10, 0, 6.3); x.stroke(); x.fillStyle = c; x.beginPath();
    if (b.kind === 'shield'){ x.moveTo(b.x, b.y - 6); x.lineTo(b.x + 5, b.y - 3); x.lineTo(b.x + 4, b.y + 3); x.lineTo(b.x, b.y + 6); x.lineTo(b.x - 4, b.y + 3); x.lineTo(b.x - 5, b.y - 3); }
    else { x.moveTo(b.x - 4, b.y - 5); x.lineTo(b.x + 4, b.y - 5); x.lineTo(b.x, b.y); x.lineTo(b.x + 4, b.y + 5); x.lineTo(b.x - 4, b.y + 5); x.lineTo(b.x, b.y); }
    x.fill(); x.globalAlpha = 1;
  }
  /* ruban lumineux : halo, dégradé de la queue vers la tête, filet clair */
  const P = s.pts, n = P.length;
  if (n > 1){
    const q0 = P[0], gr = x.createLinearGradient ? x.createLinearGradient(q0.x, q0.y, s.x, s.y) : null;
    if (gr && gr.addColorStop){ gr.addColorStop(0, col.teinte); gr.addColorStop(1, col.acc); }
    x.lineCap = 'round'; x.lineJoin = 'round';
    const path = () => { x.beginPath(); x.moveTo(P[0].x, P[0].y); for (let i = 1; i < n; i++) x.lineTo(P[i].x, P[i].y); x.lineTo(s.x, s.y); };
    x.globalAlpha = .1; x.strokeStyle = col.acc; x.lineWidth = 26 * zk; path(); x.stroke();
    x.globalAlpha = .22; x.lineWidth = 14 * zk; path(); x.stroke();
    x.globalAlpha = 1; x.strokeStyle = gr || col.acc;
    const T = Math.min(n, 12); for (let i = 0; i < n; i++){ const a = P[i], b = i + 1 < n ? P[i + 1] : s; x.lineWidth = 2 * R * zk * (i >= T ? 1 : .35 + .65 * i / T); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
    x.globalAlpha = .75; x.strokeStyle = col.haute; x.lineWidth = 1.5 * zk; path(); x.stroke();
    if (!cm){ x.fillStyle = col.haute; for (let i = 2; i < n; i += 3){ const q = P[i], f = (tt * 2 + i * .13) % 1; x.globalAlpha = .8 * (1 - f); x.fillRect(q.x - 1 + Math.sin(i + tt * 4) * 4 * f, q.y - 1 + Math.cos(i * 1.7 + tt * 3) * 4 * f, 2, 2); } }
    x.globalAlpha = 1;
    if (x.createRadialGradient){ const L = x.createRadialGradient(s.x, s.y, 1, s.x, s.y, 34 * zk); if (L && L.addColorStop){ L.addColorStop(0, col.teinte); L.addColorStop(1, 'transparent'); x.globalAlpha = cm ? .5 : .6 + .15 * Math.sin(tt * 5); x.fillStyle = L; x.fillRect(s.x - 40 * zk, s.y - 40 * zk, 80 * zk, 80 * zk); x.globalAlpha = 1; } }
  }
  const blink = s.inv > 0 && Math.floor(s.inv * 10) % 2;
  x.globalAlpha = blink ? .45 : 1;
  x.fillStyle = s.over ? col.ko : col.text; x.beginPath(); x.arc(s.x, s.y, R + 1.5, 0, 6.3); x.fill();
  x.fillStyle = col.haute; x.beginPath(); x.arc(s.x + Math.cos(s.a) * 2.5, s.y + Math.sin(s.a) * 2.5, 2, 0, 6.3); x.fill();
  if (s.shield){ x.strokeStyle = col.ok; x.lineWidth = 2; x.beginPath(); x.arc(s.x, s.y, R + 7 + (cm ? 0 : Math.sin(tt * 6)), 0, 6.3); x.stroke(); }
  if (s.slowT > 0){ x.strokeStyle = col.info; x.lineWidth = 2; x.beginPath(); x.arc(s.x, s.y, R + 11, -1.57, -1.57 + 6.283 * s.slowT / 6); x.stroke(); }
  x.globalAlpha = 1;
  if (s.combo > 1 && s.comboT > 0 && !s.over){ x.fillStyle = col.acc; x.font = '600 13px system-ui, sans-serif'; x.fillText('× ' + s.combo, s.x + 12, s.y - 10); }
  for (const q of s.parts){ x.globalAlpha = Math.max(0, Math.min(1, q.life * 2)); x.fillStyle = col[q.c] || col.text; x.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }
  x.globalAlpha = 1;
}
function rr(x, X, Y, w, h, r){ x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); }
CY.route('jeu-faisceau', view, init);
CY.FAISCEAU = {core: {W, H, R, make, step, segD}, A, get state(){ return S; }, where};
})();

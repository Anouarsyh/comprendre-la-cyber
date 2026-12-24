/* =========================================================
   Jeu de détente « Serpent de données » (route jeu-serpent, chargé seulement sur cette route).
   Prototype phase 2 (25 déc. 2026, docs/redesign/GAME-AUDIT.md) : sorti de games.js et refait.
   Règles inchangées : grille 20 × 20, départ à 140 ms par pas, 3 ms de moins par paquet (plancher 70 ms),
   un pare-feu tous les 5 paquets, fin de partie sur un bord, sa queue ou un pare-feu ; record local cyber-serpent.
   Ajouts : boucle requestAnimationFrame à pas fixe (arrêtée en pause, onglet caché ou hors de la route), couleurs lues
   dans les jetons V3 (clair ou sombre, relues au changement de thème), niveaux (un par pare-feu), file de commandes,
   glisser du doigt et pavé au pouce, pause (bouton, Espace, P), retour au ramassage et à la collision (cause écrite),
   score et événements annoncés, description de la position (touche I), allure « douce » proposée par défaut quand le
   système demande moins de mouvement (et aucun effet animé dans ce cas). Textes FR et EN dans ce fichier (une balise de
   moins dans index.html, que chaque page télécharge). Rien n'est envoyé.
   ========================================================= */
(function(){
'use strict';
if (!window.CY) return;
const {$, store} = CY;
const N = 20, SK = 'cyber-serpent';

/* ---------- 1. cœur (sans page) : état, virages, un pas, vitesse ---------- */
function make(rnd){
  const S = {body: [{x: 8, y: 10}, {x: 7, y: 10}, {x: 6, y: 10}], dir: {x: 1, y: 0}, queue: [], walls: [], food: null, score: 0, level: 1, over: false, cause: '', rnd: rnd || Math.random};
  S.food = free(S); return S;
}
const same = (a, b) => a && b && a.x === b.x && a.y === b.y;
function free(S){
  let p, k = 0;
  do { p = {x: Math.floor(S.rnd() * N), y: Math.floor(S.rnd() * N)}; } while (++k < 4000 && (S.body.some(c => same(c, p)) || S.walls.some(c => same(c, p)) || same(S.food, p)));
  return p;
}
/* un virage est mis en file (3 au plus) ; demi-tour interdit par rapport au dernier virage demandé */
function turn(S, dx, dy){
  const last = S.queue.length ? S.queue[S.queue.length - 1] : S.dir;
  if ((dx === -last.x && dy === -last.y) || (dx === last.x && dy === last.y) || S.queue.length >= 3) return false;
  S.queue.push({x: dx, y: dy}); return true;
}
function step(S){
  if (S.over) return null;
  if (S.queue.length) S.dir = S.queue.shift();
  const h = {x: S.body[0].x + S.dir.x, y: S.body[0].y + S.dir.y};
  const cause = h.x < 0 || h.y < 0 || h.x >= N || h.y >= N ? 'edge' : S.body.some(c => same(c, h)) ? 'tail' : S.walls.some(c => same(c, h)) ? 'wall' : '';
  if (cause){ S.over = true; S.cause = cause; return {hit: cause}; }
  S.body.unshift(h);
  if (same(h, S.food)){
    S.score++;
    let wall = null;
    if (S.score % 5 === 0){ wall = free(S); S.walls.push(wall); S.level++; }
    S.food = free(S);
    return {eat: h, wall};
  }
  S.body.pop();
  return {};
}
/* vitesse : allure normale = règle d'origine ; allure douce = plus lente, progression plus lente */
const speed = (S, soft) => soft ? Math.max(150, 240 - 2 * S.score) : Math.max(70, 140 - 3 * S.score);

/* ---------- 2. interface ---------- */
const L = () => CY.LANG;
const T = {
 fr: {
  sT: 'Serpent de données', sL: 'Guidez le serpent vers les paquets de données. Tous les 5 paquets, un pare-feu apparaît : ne le touchez pas, ni les bords, ni votre queue.',
  score: 'Score', level: 'Niveau', best: 'Record', start: 'Commencer', again: 'Rejouer', pause: 'Pause', resume: 'Reprendre',
  pace: 'Allure', paces: {normale: 'Normale', douce: 'Douce'},
  stage: 'Terrain du serpent, 20 cases sur 20', pad: 'Directions', dirs: ['Haut', 'Gauche', 'Droite', 'Bas'],
  help: 'Flèches, ZQSD ou WASD au clavier ; glissez le doigt sur le terrain ou utilisez le pavé. Espace ou P : pause. I : où est le serpent ?',
  calm: 'Votre appareil demande moins de mouvement : allure douce et aucun effet animé.',
  where: 'Où est le serpent ?', over: 'Fin de partie', paused: 'Pause', packets: 'paquets', newBest: 'Nouveau record !',
  cause: {edge: 'Vous avez touché le bord du terrain.', tail: 'Vous avez touché votre propre queue.', wall: 'Vous avez touché un pare-feu.'},
  ate: n => `Paquet ramassé. Score ${n}.`, lvl: n => `Niveau ${n} : un pare-feu apparaît.`, go: 'C’est parti.', ps: 'Pause.', rs: 'Reprise.', auto: 'Pause : la page n’est plus visible.',
  end: (c, s, b) => `${c} Score ${s}. Record ${b}.`,
  desc: (hx, hy, d, fx, fy) => `Tête : colonne ${hx}, ligne ${hy}, vers ${d}. Paquet : ${fx}, ${fy}.`,
  dn: {r: 'la droite', l: 'la gauche', u: 'le haut', d: 'le bas'},
  off: (n, a, b) => n === 0 ? `même ${a}` : `${Math.abs(n)} case${Math.abs(n) > 1 ? 's' : ''} ${n > 0 ? b[0] : b[1]}`, axes: [['colonne', ['à droite', 'à gauche']], ['ligne', ['plus bas', 'plus haut']]]
 },
 en: {
  sT: 'Data snake', sL: 'Steer the snake to the data packets. Every 5 packets a firewall appears: don’t hit it, the edges or your own tail.',
  score: 'Score', level: 'Level', best: 'Best', start: 'Start', again: 'Play again', pause: 'Pause', resume: 'Resume',
  pace: 'Pace', paces: {normale: 'Normal', douce: 'Gentle'},
  stage: 'Snake field, 20 by 20 squares', pad: 'Directions', dirs: ['Up', 'Left', 'Right', 'Down'],
  help: 'Arrow keys or WASD on a keyboard; swipe on the field or use the pad. Space or P: pause. I: where is the snake?',
  calm: 'Your device asks for less motion: gentle pace and no animated effects.',
  where: 'Where is the snake?', over: 'Game over', paused: 'Paused', packets: 'packets', newBest: 'New best!',
  cause: {edge: 'You hit the edge of the field.', tail: 'You hit your own tail.', wall: 'You hit a firewall.'},
  ate: n => `Packet collected. Score ${n}.`, lvl: n => `Level ${n}: a firewall appears.`, go: 'Here we go.', ps: 'Paused.', rs: 'Resumed.', auto: 'Paused: the page is no longer visible.',
  end: (c, s, b) => `${c} Score ${s}. Best ${b}.`,
  desc: (hx, hy, d, fx, fy) => `Head: column ${hx}, row ${hy}, heading ${d}. Packet: ${fx}, ${fy}.`,
  dn: {r: 'right', l: 'left', u: 'up', d: 'down'},
  off: (n, a, b) => n === 0 ? `same ${a}` : `${Math.abs(n)} square${Math.abs(n) > 1 ? 's' : ''} ${n > 0 ? b[0] : b[1]}`, axes: [['column', ['to the right', 'to the left']], ['row', ['lower', 'higher']]]
 }
};
const g = k => T[L()][k];
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* record lu dans le navigateur : entier positif validé, sinon 0 (une valeur piégée n'est jamais affichée) */
const rec = v => { const n = typeof v === 'string' && /^\d{1,9}$/.test(v) ? +v : v; return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 1e9 ? n : 0; };
const best = () => rec(store.get(SK, 0));

let S = null, paused = false, raf = 0, last = 0, acc = 0, fx = [], soft = false, col = null, hitAt = 0, mo = null;
const alive = () => { const c = $('#snake'); return !!(c && document.body.contains(c)); };
const say = m => { const l = $('#s-live'); if (l) l.textContent = m; };
const pad = () => [[0, -1, 0], [-1, 0, 1], [1, 0, 2], [0, 1, 3]].map(([x, y, i]) => `<button type="button" class="sn-d sn-d${i}" data-d="${x},${y}" aria-label="${g('dirs')[i]}"><span aria-hidden="true">${'↑←→↓'[i]}</span></button>`).join('');
function view(){
  soft = calm();
  return CY.gpage('jeu-serpent', g('sT'), g('sL'), `<div class="wrap game-wrap"><div class="sn">
  <div class="sn-hud"><span>${g('score')} <b id="s-sc">0</b></span><span>${g('level')} <b id="s-lv">1</b></span><span>${g('best')} <b id="s-best">${best()}</b></span></div>
  <div class="sn-ctl"><button type="button" id="s-go">${g('start')}</button><button type="button" class="alt" id="s-pause" aria-pressed="false" disabled>${g('pause')}</button>
   <label class="sn-pace">${g('pace')} <select id="s-pace">${Object.entries(g('paces')).map(([k, v]) => `<option value="${k}"${(k === 'douce') === soft ? ' selected' : ''}>${v}</option>`).join('')}</select></label></div>
  <div class="sn-play"><div class="sn-stage" id="s-stage" role="group" aria-label="${g('stage')}" aria-describedby="s-help" tabindex="0"><canvas id="snake" width="400" height="400" aria-hidden="true"></canvas><div class="snake-over" id="s-over"></div></div>
  <div class="sn-pad" role="group" aria-label="${g('pad')}">${pad()}<button type="button" class="sn-d sn-mid" data-p="1" aria-label="${g('pause')}"><span aria-hidden="true">Ⅱ</span></button></div></div>
  <p class="note" id="s-help">${g('help')}${soft ? ' ' + g('calm') : ''}</p>
  <p class="sn-where"><button type="button" class="alt" id="s-where">${g('where')}</button> <span id="s-desc" role="status"></span></p>
  <p class="vp-sr" id="s-live" role="status" aria-live="polite"></p></div></div>`);
}
/* couleurs : jetons V3 lus sur la zone de jeu (thème et univers), relus seulement quand le thème change */
function colors(){
  const el = $('#s-stage') || document.documentElement, cs = getComputedStyle(el), v = (k, d) => (cs.getPropertyValue(k) || '').trim() || d;
  col = {bg: v('--surface', '#fff'), line: v('--line', '#ddd'), body: v('--u-accent', '#536BC5'), head: v('--text', '#171D29'), food: v('--succes', '#2E7D4F'), wall: v('--erreur', '#B3261E'), hi: v('--surface-haute', '#fff')};
}
function size(){
  const cv = $('#snake'); if (!cv) return;
  const r = Math.min(3, Math.max(1, Math.round(window.devicePixelRatio || 1)));
  if (cv.width !== 400 * r){ cv.width = 400 * r; cv.height = 400 * r; }
}
function draw(t){
  const cv = $('#snake'); if (!cv) return;
  const x = cv.getContext('2d'); if (!x || !x.fillRect) return;
  if (!col) colors();
  const W = cv.width, s = W / N, rr = (cx, cy, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(cx, cy, w, h, r); else x.rect(cx, cy, w, h); x.fill(); };
  x.fillStyle = col.bg; x.fillRect(0, 0, W, W);
  x.globalAlpha = .7; x.strokeStyle = col.line; x.lineWidth = Math.max(1, s / 40);
  x.beginPath(); for (let i = 1; i < N; i++){ x.moveTo(i * s, 0); x.lineTo(i * s, W); x.moveTo(0, i * s); x.lineTo(W, i * s); } x.stroke(); x.globalAlpha = 1;
  if (!S) return;
  /* pare-feu : brique au trait */
  S.walls.forEach(c => { x.fillStyle = col.wall; rr(c.x * s + s * .08, c.y * s + s * .08, s * .84, s * .84, s * .12); x.strokeStyle = col.bg; x.lineWidth = s / 12; x.beginPath(); x.moveTo(c.x * s + s * .15, c.y * s + s / 2); x.lineTo(c.x * s + s * .85, c.y * s + s / 2); x.moveTo(c.x * s + s / 2, c.y * s + s * .18); x.lineTo(c.x * s + s / 2, c.y * s + s / 2); x.stroke(); });
  /* paquet : petite enveloppe */
  const f = S.food; x.fillStyle = col.food; rr(f.x * s + s * .18, f.y * s + s * .26, s * .64, s * .48, s * .08);
  x.strokeStyle = col.hi; x.lineWidth = s / 14; x.beginPath(); x.moveTo(f.x * s + s * .22, f.y * s + s * .32); x.lineTo(f.x * s + s / 2, f.y * s + s * .52); x.lineTo(f.x * s + s * .78, f.y * s + s * .32); x.stroke();
  /* serpent : trajet de paquets relié, tête marquée */
  x.strokeStyle = col.body; x.lineWidth = s * .6; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); S.body.forEach((c, i) => { const px = c.x * s + s / 2, py = c.y * s + s / 2; if (i) x.lineTo(px, py); else x.moveTo(px, py); }); if (S.body.length === 1) x.lineTo(S.body[0].x * s + s / 2 + .1, S.body[0].y * s + s / 2); x.stroke();
  const h = S.body[0], hit = S.over && t - hitAt < 600;
  x.fillStyle = hit || S.over ? col.wall : col.head; x.beginPath(); x.arc(h.x * s + s / 2, h.y * s + s / 2, s * .4, 0, 7); x.fill();
  x.fillStyle = col.bg; x.beginPath(); x.arc(h.x * s + s / 2 + S.dir.x * s * .16, h.y * s + s / 2 + S.dir.y * s * .16, s * .1, 0, 7); x.fill();
  /* effets (sauf mouvement réduit) : anneau au ramassage */
  fx = fx.filter(e => t - e.t < 420);
  fx.forEach(e => { const k = (t - e.t) / 420; x.globalAlpha = 1 - k; x.strokeStyle = col.food; x.lineWidth = s / 10; x.beginPath(); x.arc(e.x * s + s / 2, e.y * s + s / 2, s * (.4 + k * .9), 0, 7); x.stroke(); });
  x.globalAlpha = 1;
}
function hud(){ const a = $('#s-sc'), b = $('#s-lv'); if (a) a.textContent = S ? S.score : 0; if (b) b.textContent = S ? S.level : 1; }
function overlay(html, on){ const o = $('#s-over'); if (!o) return; o.innerHTML = html; o.className = 'snake-over' + (on ? ' show' : ''); }
function schedule(){ if (!raf && alive()) raf = requestAnimationFrame(loop); }
function loop(t){
  raf = 0;
  if (!alive()){ S = null; return; }
  if (!S || paused){ last = 0; return; }
  if (S.over){ draw(t); if (!calm() && t - hitAt < 600) schedule(); return; }
  if (!last) last = t;
  acc += Math.min(250, t - last); last = t;
  const sp = speed(S, soft);
  while (acc >= sp && !S.over){ acc -= sp; tick(t); }
  draw(t);
  schedule();
}
/* un pas de jeu et ses retours (annonce, effet, fin) */
function tick(t){
  const r = step(S); if (!r) return r;
  if (r.eat){
    hud(); if (!calm()) fx.push({x: r.eat.x, y: r.eat.y, t: t || 0});
    say(r.wall ? `${g('ate')(S.score)} ${g('lvl')(S.level)}` : g('ate')(S.score));
  }
  if (r.hit) end(t);
  return r;
}
function end(t){
  hitAt = t || 0;
  const b0 = best(), nb = S.score > b0;
  if (nb) store.set(SK, S.score);
  const b = Math.max(b0, S.score), bs = $('#s-best'); if (bs) bs.textContent = b;
  const cause = g('cause')[S.cause] || '';
  const st = $('#s-stage'); if (st && !calm()){ st.classList.remove('sn-hit'); void st.offsetWidth; st.classList.add('sn-hit'); }
  overlay(`<b>${g('over')}</b><span>${CY.esc(cause)}</span><span>${S.score} ${g('packets')}${nb ? ` · ${g('newBest')}` : ''}</span>`, true);
  say(g('end')(cause, S.score, b));
  const p = $('#s-pause'); if (p){ p.disabled = true; p.setAttribute('aria-pressed', 'false'); p.textContent = g('pause'); }
  const go = $('#s-go'); if (go){ go.textContent = g('again'); go.focus({preventScroll: true}); }
  CY.gend({s: `${S.score} ${g('packets')}`, msg: CY.esc(`${cause} ${g('best')}${CY.t('sep')}${b}`), again: start});
}
function start(){
  if (!alive()) return;
  S = make(); paused = false; last = 0; acc = 0; fx = [];
  hud(); overlay('', false); say(g('go'));
  const st = $('#s-stage'); if (st){ st.classList.remove('sn-hit'); st.focus({preventScroll: true}); }
  const p = $('#s-pause'); if (p){ p.disabled = false; p.setAttribute('aria-pressed', 'false'); p.textContent = g('pause'); }
  const go = $('#s-go'); if (go) go.textContent = g('again');
  draw(0); schedule();
}
function pause(on, why){
  if (!S || S.over) return;
  paused = on == null ? !paused : !!on;
  const p = $('#s-pause'); if (p){ p.setAttribute('aria-pressed', String(paused)); p.textContent = paused ? g('resume') : g('pause'); }
  overlay(paused ? `<b>${g('paused')}</b>` : '', paused);
  say(paused ? (why || g('ps')) : g('rs'));
  if (!paused){ last = 0; schedule(); }
}
function steer(dx, dy){ if (!S || S.over){ start(); } if (paused) pause(false); turn(S, dx, dy); }
function where(){
  const d = $('#s-desc'); if (!d) return;
  if (!S){ d.textContent = g('help'); return; }
  const h = S.body[0], A = g('axes'), dn = g('dn'), k = S.dir.x > 0 ? 'r' : S.dir.x < 0 ? 'l' : S.dir.y < 0 ? 'u' : 'd';
  d.textContent = g('desc')(h.x + 1, h.y + 1, dn[k], g('off')(S.food.x - h.x, A[0][0], A[0][1]), g('off')(S.food.y - h.y, A[1][0], A[1][1]));
}
const KEYS = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], z: [0, -1], w: [0, -1], s: [0, 1], q: [-1, 0], a: [-1, 0], d: [1, 0]};
function onKey(e){
  if (!alive() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const tg = e.target || {}, tag = (tg.tagName || '').toLowerCase();
  if (/input|textarea|select/.test(tag)) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === ' ' || k === 'p'){
    if (tag === 'button' && k === ' ') return;   // la touche Espace active le bouton qui a le focus
    e.preventDefault(); if (S && !S.over) pause(); else start(); return;
  }
  if (k === 'i'){ e.preventDefault(); where(); return; }
  const v = KEYS[k]; if (!v) return;
  e.preventDefault(); steer(v[0], v[1]);
}
function onVis(){ if (document.hidden && S && !S.over && !paused) pause(true, g('auto')); }
function init(){
  S = null; paused = false; fx = []; col = null; soft = calm(); size(); draw(0);
  $('#s-go').addEventListener('click', start);
  $('#s-pause').addEventListener('click', () => pause());
  $('#s-where').addEventListener('click', where);
  $('#s-pace').addEventListener('change', e => { soft = e.target.value === 'douce'; });
  document.querySelector('.sn-pad').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p){ if (S && !S.over) pause(); else start(); return; }
    steer(...b.dataset.d.split(',').map(Number));
  });
  /* glisser du doigt (ou de la souris) sur le terrain : un virage dès 24 px, plusieurs virages dans le même geste */
  const st = $('#s-stage'); let o = null;
  st.addEventListener('pointerdown', e => { o = {x: e.clientX, y: e.clientY, moved: false}; });
  st.addEventListener('pointermove', e => {
    if (!o) return;
    const dx = e.clientX - o.x, dy = e.clientY - o.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    o.moved = true; Math.abs(dx) > Math.abs(dy) ? steer(Math.sign(dx), 0) : steer(0, Math.sign(dy)); o.x = e.clientX; o.y = e.clientY;
  });
  st.addEventListener('pointerup', () => { if (o && !o.moved && (!S || S.over)) start(); o = null; });
  st.addEventListener('pointercancel', () => { o = null; });
  /* thème changé (clair / sombre / auto) : couleurs relues une fois */
  if (mo) mo.disconnect();
  if (window.MutationObserver){ mo = new MutationObserver(() => { col = null; draw(performance.now()); }); mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']}); }
}
document.addEventListener('keydown', onKey);
document.addEventListener('visibilitychange', onVis);
if (window.matchMedia){ const m = matchMedia('(prefers-color-scheme: dark)'); const f = () => { col = null; if (alive()) draw(performance.now()); }; if (m.addEventListener) m.addEventListener('change', f); }
CY.hooks.push(h => { if (h !== 'jeu-serpent'){ S = null; paused = false; if (mo){ mo.disconnect(); mo = null; } } });
CY.route('jeu-serpent', view, init);
CY.SERPENT = {core: {N, make, step, turn, speed}, start, pause, tick: () => S && tick(0), where, get state(){ return S && {score: S.score, level: S.level, over: S.over, cause: S.cause, body: S.body.map(c => ({...c})), dir: {...S.dir}, queue: S.queue.length, food: {...S.food}, walls: S.walls.length, paused, soft, fx: fx.length, speed: speed(S, soft), raf: !!raf}; }, set rnd(f){ if (S) S.rnd = f; }, put(food){ if (S) S.food = food; }};
})();

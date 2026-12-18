/* =========================================================
   Jeu de détente « Pare-feu express » / "Firewall rush" (route jeu-parefeu).
   Des paquets arrivent sur trois voies vers le pare-feu. Une règle s'affiche
   en haut (« laisser passer les ronds WEB, bloquer le reste ») et change toutes
   les 20 secondes. On laisse passer ou on bloque le paquet le plus proche.
   Un paquet qui atteint le pare-feu sans décision suit la règle par défaut : bloquer.
   - Mode Chrono : trois vies, les paquets accélèrent, trois minutes au plus.
   - Mode Zen : pas de vies ni de chrono, les paquets attendent au pare-feu ; 30 paquets.
     Avec « moins de mouvement », le mode Zen se joue tour par tour, sans défilement.
   Les paquets se distinguent par leur forme et leur étiquette (WEB, MAIL, ADMIN),
   jamais par la couleur seule. Clavier : flèche haut ou A pour laisser passer,
   flèche bas ou B pour bloquer, P pour la pause.
   La boucle d'animation s'arrête hors écran, onglet caché et en pause (comme hero.js).
   Rien n'est envoyé : record local (cyber-parefeu).
   « Le saviez-vous ? » : NIST SP 800-41 rév. 1, Guidelines on Firewalls and Firewall
   Policy (septembre 2009), et le bulletin ITL du NIST d'octobre 2009 (consultés le 18 décembre 2026).
   ========================================================= */
{
const {$, esc, store, head} = CY;
const L = () => CY.LANG;
const BK = 'cyber-parefeu';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHAPES = ['rond', 'carre', 'triangle'], LABELS = ['WEB', 'MAIL', 'ADMIN'];
const SVG = {
  rond: '<circle cx="20" cy="20" r="15"/>',
  carre: '<rect x="6" y="6" width="28" height="28" rx="3"/>',
  triangle: '<path d="M20 4 36 34H4z"/>'
};
const sv = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  pause: '<path d="M9 5v14M15 5v14"/>', play: '<path d="m8 5 11 7-11 7z"/>',
  wall: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'
};

const T = {
 fr: {
  kick: 'Jeu de détente', title: 'Pare-feu express',
  lead: 'Vous êtes le pare-feu. Des paquets arrivent : laissez passer ceux que la règle autorise, bloquez les autres. Attention, la règle change toutes les 20 secondes.',
  modeL: 'Mode de jeu', modes: {chrono: 'Chrono', zen: 'Zen'},
  modeD: {chrono: 'Trois vies, des paquets de plus en plus rapides, trois minutes au plus. Un paquet qui arrive au pare-feu sans décision est bloqué par défaut.', zen: 'Sans vies ni chrono : les paquets attendent votre décision au pare-feu. Une partie compte 30 paquets.'},
  calmNote: 'Votre appareil demande moins de mouvement : le mode Zen se joue tour par tour, un paquet à la fois, sans défilement. Le mode Chrono fait défiler les paquets et demande des réflexes rapides.',
  start: 'Commencer', pass: 'Laisser passer', block: 'Bloquer', pause: 'Pause', resume: 'Reprendre',
  keys: 'Clavier : flèche haut ou A pour laisser passer, flèche bas ou B pour bloquer, P pour la pause. Sur écran tactile : glissez vers le haut ou vers le bas.',
  shapes: {rond: ['rond', 'ronds'], carre: ['carré', 'carrés'], triangle: ['triangle', 'triangles']},
  pk: (s, l) => `${s} ${l}`,
  rule: {
   allowL: (s, l) => `Laisser passer : les paquets ${l}. Bloquer : tout le reste.`,
   allowS: (s) => `Laisser passer : les ${s}. Bloquer : tout le reste.`,
   allowSL: (s, l) => `Laisser passer : les ${s} ${l}. Bloquer : tout le reste.`,
   blockL: (s, l) => `Bloquer : les paquets ${l}. Laisser passer : tout le reste.`,
   blockS: (s) => `Bloquer : les ${s}. Laisser passer : tout le reste.`
  },
  ruleH: 'Règle en cours', ruleNew: 'Nouvelle règle !', deflt: 'Si vous ne décidez pas : règle par défaut, bloquer.',
  now: (p, lane) => `À décider : ${p} (voie ${lane})`, nowNone: 'En attente du prochain paquet…',
  score: 'Score', lives: 'Vies', left: 'Paquets', time: 'Temps', streak: 'Série',
  ok: {pass: p => `Bien : ${p} laissé passer.`, block: p => `Bien : ${p} bloqué.`},
  ko: {pass: p => `Erreur : ${p} aurait dû être bloqué.`, block: p => `Erreur : ${p} aurait dû passer.`},
  dflt: {ok: p => `Règle par défaut : ${p} bloqué, c’était le bon choix.`, ko: p => `Règle par défaut : ${p} bloqué alors qu’il fallait le laisser passer.`},
  paused: 'Partie en pause.',
  overT: 'Partie terminée', overLives: 'Plus de vies.', overTime: 'Trois minutes écoulées.', overDone: 'Les 30 paquets sont passés.',
  res: (s, n) => `${s} bonne${s > 1 ? 's' : ''} décision${s > 1 ? 's' : ''} sur ${n}`, resStreak: n => `meilleure série : ${n}`,
  best: 'Record', none: 'aucun', newBest: 'Nouveau record !',
  factT: 'Le saviez-vous ?',
  facts: [
   'Le guide du NIST sur les pare-feu (SP 800-41 rév. 1, 2009) recommande en général de bloquer tout trafic, entrant comme sortant, que la politique n’autorise pas expressément : c’est le refus par défaut.',
   'Un pare-feu filtre aussi ce qui sort : bloquer les sorties inutiles peut gêner un programme malveillant qui cherche à joindre l’extérieur.',
   'Un pare-feu lit souvent ses règles de haut en bas et applique la première qui correspond : une règle trop large placée en tête peut rendre les suivantes inutiles.',
   'Une règle ouverte « juste pour un test » et jamais refermée est un oubli courant. Le NIST conseille de relire les règles avant leur mise en place, puis régulièrement.',
   'Un pare-feu ne remplace pas les mises à jour : il laisse passer le trafic autorisé, et une faille dans un service autorisé reste exploitable.'
  ],
  factSrc: 'Sources : NIST SP 800-41, « Guidelines on Firewalls and Firewall Policy » (2002) et sa révision 1 (2009).',
  again: 'Rejouer', other: m => m === 'chrono' ? 'Essayer le mode Zen' : 'Essayer le mode Chrono', more: 'Jouer à « Trier les failles »',
  fieldL: 'Terrain de jeu : trois voies mènent au pare-feu, à droite.', gate: 'Pare-feu',
  fict: 'Paquets et règles simplifiés, pour s’amuser. Rien ne quitte votre navigateur.',
  sep: ' : '
 },
 en: {
  kick: 'Just for fun', title: 'Firewall rush',
  lead: 'You are the firewall. Packets come in: let through the ones the rule allows, block the others. Careful, the rule changes every 20 seconds.',
  modeL: 'Game mode', modes: {chrono: 'Timed', zen: 'Zen'},
  modeD: {chrono: 'Three lives, faster and faster packets, three minutes at most. A packet that reaches the firewall without a decision is blocked by default.', zen: 'No lives, no clock: packets wait for your decision at the firewall. A game has 30 packets.'},
  calmNote: 'Your device asks for less motion: Zen mode is played turn by turn, one packet at a time, with no scrolling. Timed mode scrolls the packets and needs quick reflexes.',
  start: 'Start', pass: 'Let through', block: 'Block', pause: 'Pause', resume: 'Resume',
  keys: 'Keyboard: up arrow or A to let through, down arrow or B to block, P to pause. On a touch screen: swipe up or down.',
  shapes: {rond: ['circle', 'circles'], carre: ['square', 'squares'], triangle: ['triangle', 'triangles']},
  pk: (s, l) => `${l} ${s}`,
  rule: {
   allowL: (s, l) => `Let through: ${l} packets. Block: everything else.`,
   allowS: (s) => `Let through: ${s}. Block: everything else.`,
   allowSL: (s, l) => `Let through: ${l} ${s}. Block: everything else.`,
   blockL: (s, l) => `Block: ${l} packets. Let through: everything else.`,
   blockS: (s) => `Block: ${s}. Let through: everything else.`
  },
  ruleH: 'Current rule', ruleNew: 'New rule!', deflt: 'If you do not decide: default rule, block.',
  now: (p, lane) => `To decide: ${p} (lane ${lane})`, nowNone: 'Waiting for the next packet…',
  score: 'Score', lives: 'Lives', left: 'Packets', time: 'Time', streak: 'Streak',
  ok: {pass: p => `Good: ${p} let through.`, block: p => `Good: ${p} blocked.`},
  ko: {pass: p => `Mistake: ${p} should have been blocked.`, block: p => `Mistake: ${p} should have gone through.`},
  dflt: {ok: p => `Default rule: ${p} blocked, the right call.`, ko: p => `Default rule: ${p} blocked when it should have gone through.`},
  paused: 'Game paused.',
  overT: 'Game over', overLives: 'No lives left.', overTime: 'Three minutes are up.', overDone: 'All 30 packets are done.',
  res: (s, n) => `${s} right decision${s > 1 ? 's' : ''} out of ${n}`, resStreak: n => `best streak: ${n}`,
  best: 'Best', none: 'none', newBest: 'New best score!',
  factT: 'Did you know?',
  facts: [
   'NIST’s firewall guide (SP 800-41 Rev. 1, 2009) generally recommends blocking all inbound and outbound traffic that the policy does not expressly allow: this is default deny.',
   'A firewall also filters what goes out: blocking needless outbound traffic can hinder malware trying to reach the outside.',
   'A firewall often reads its rules from top to bottom and applies the first one that matches: an overly broad rule at the top can make the rest useless.',
   'A rule opened “just for a test” and never closed is a common oversight. NIST advises checking the rules before they go live, then regularly.',
   'A firewall does not replace updates: it lets allowed traffic through, and a flaw in an allowed service can still be exploited.'
  ],
  factSrc: 'Sources: NIST SP 800-41, “Guidelines on Firewalls and Firewall Policy” (2002) and its Revision 1 (2009).',
  again: 'Play again', other: m => m === 'chrono' ? 'Try Zen mode' : 'Try Timed mode', more: 'Play “Patch triage”',
  fieldL: 'Playing field: three lanes lead to the firewall, on the right.', gate: 'Firewall',
  fict: 'Simplified packets and rules, just for fun. Nothing leaves your browser.',
  sep: ': '
 }
};
const g = k => T[L()][k];
const rnd = n => Math.floor(Math.random() * n);
const pkName = p => g('pk')(g('shapes')[p.s][0], p.l);

/* ---------- règles ---------- */
const TYPES = ['allowL', 'allowS', 'allowSL', 'blockL', 'blockS'];
function newRule(prev){
  let r;
  do r = {type: TYPES[rnd(TYPES.length)], s: SHAPES[rnd(3)], l: LABELS[rnd(3)]};
  while (prev && r.type === prev.type && r.s === prev.s && r.l === prev.l);
  return r;
}
const allowed = (r, p) => r.type === 'allowL' ? p.l === r.l : r.type === 'allowS' ? p.s === r.s : r.type === 'allowSL' ? p.s === r.s && p.l === r.l : r.type === 'blockL' ? p.l !== r.l : p.s !== r.s;
const ruleText = r => g('rule')[r.type](g('shapes')[r.s][1], r.l);
/* un paquet sur deux environ correspond à la règle : sinon une règle « ronds WEB » ne laisserait presque rien passer */
function makePacket(rule){
  const want = Math.random() < 0.5;
  let p;
  for (let i = 0; i < 30; i++){ p = {s: SHAPES[rnd(3)], l: LABELS[rnd(3)]}; if (allowed(rule, p) === want) break; }
  return p;
}

/* ---------- état ---------- */
const GAME_MAX = 180, ZEN_N = 30, RULE_EVERY = 20, TURN_RULE = 8;
let mode = calm() ? 'zen' : 'chrono', phase = 'menu', turn = false;
let S = null;   // partie en cours
let uid = 0;
function fresh(){
  turn = mode === 'zen' && calm();
  S = {rule: newRule(null), ruleT: 0, ruleFlash: 0, t: 0, spawnT: 0.4, packets: [], score: 0, n: 0, streak: 0, bestStreak: 0, lives: 3, paused: false, end: '', newBest: false, fact: rnd(5), msg: ''};
  if (turn) S.packets.push(spawn());
  S.packets.forEach(p => { p.x = 0.86; });
}
function spawn(){
  const busy = S.packets.filter(p => !p.done && p.x < 0.25).map(p => p.lane);
  const free = [0, 1, 2].filter(l => !busy.includes(l));
  const p = Object.assign(makePacket(S.rule), {id: ++uid, lane: free.length ? free[rnd(free.length)] : rnd(3), x: 0, done: false, el: null});
  return p;
}
const front = () => S.packets.filter(p => !p.done).sort((a, b) => b.x - a.x)[0] || null;
const records = () => { const r = store.get(BK, {}); return r && typeof r === 'object' ? r : {}; };
const best = () => { const b = +records()[mode]; return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };

/* ---------- affichage ---------- */
function view(){
  return head(g('kick'), g('title'), g('lead'), 'jeu-parefeu') + `<div class="wrap game-wrap pf-wrap"><div id="pf" class="pf-game"></div>
  <p class="sr" id="pf-live" aria-live="polite" aria-atomic="true"></p><p class="note">${g('fict')}</p></div>`;
}
function menu(){
  return `<div class="pf-menu"><div class="pf-mode" role="group" aria-label="${g('modeL')}">${['chrono', 'zen'].map(m => `<button type="button" class="alt" data-mode="${m}" aria-pressed="${m === mode}">${g('modes')[m]}</button>`).join('')}</div>
  <p class="pf-mode-d">${g('modeD')[mode]}</p>${calm() ? `<p class="note pf-calm">${g('calmNote')}</p>` : ''}
  <p class="small muted">${g('keys')}</p>
  <div class="btns"><button type="button" id="pf-start">${g('start')}</button></div><p class="small muted">${g('best')}${g('sep')}${best() || g('none')}</p></div>`;
}
function hudHtml(){
  const parts = [`<span>${g('score')}${g('sep')}<b id="pf-sc">${S.score}</b></span>`, `<span>${g('streak')}${g('sep')}<b id="pf-st">${S.streak}</b></span>`];
  if (mode === 'chrono') parts.push(`<span class="pf-lives">${g('lives')}${g('sep')}<b id="pf-lv">${S.lives}</b><span aria-hidden="true">${Array.from({length: 3}, (_, i) => `<span class="pf-heart${i < S.lives ? ' on' : ''}">${sv(IC.heart)}</span>`).join('')}</span></span>`, `<span>${g('time')}${g('sep')}<b id="pf-tm">${Math.max(0, Math.ceil(GAME_MAX - S.t))} s</b></span>`);
  else parts.push(`<span>${g('left')}${g('sep')}<b id="pf-lf">${ZEN_N - S.n}</b></span>`);
  return parts.join('');
}
function play(){
  return `<div class="pf-hud" id="pf-hud">${hudHtml()}</div>
  <div class="pf-rule" id="pf-rule"><span class="kicker">${g('ruleH')}</span><p class="pf-rule-t" id="pf-rule-t">${esc(ruleText(S.rule))}</p><p class="small muted">${g('deflt')}</p></div>
  <div class="pf-field${turn ? ' pf-turnbased' : ''}" id="pf-field" role="group" aria-label="${g('fieldL')}">
   ${[0, 1, 2].map(i => `<div class="pf-lane" data-lane="${i}"><span class="pf-lane-n" aria-hidden="true">${i + 1}</span></div>`).join('')}
   <div class="pf-gate" aria-hidden="true">${sv(IC.wall)}<span>${g('gate')}</span></div>
  </div>
  <p class="pf-now" id="pf-now"></p>
  <div class="pf-ctl"><button type="button" class="pf-b pf-pass" data-act="pass" aria-keyshortcuts="ArrowUp A">${sv(IC.up)}${g('pass')}<kbd aria-hidden="true">↑ A</kbd></button><button type="button" class="pf-b pf-block" data-act="block" aria-keyshortcuts="ArrowDown B">${sv(IC.down)}${g('block')}<kbd aria-hidden="true">↓ B</kbd></button>
  ${turn ? '' : `<button type="button" class="alt pf-pz" id="pf-pause" aria-pressed="${S.paused}">${sv(S.paused ? IC.play : IC.pause)}<span>${S.paused ? g('resume') : g('pause')}</span></button>`}</div>
  <p class="pf-msg" id="pf-msg">${esc(S.msg)}</p>`;
}
function over(){
  const b = best(), F = g('facts');
  return `<div class="result pf-res"><div class="big">${S.score}</div><div><strong>${g('overT')}</strong> · ${esc(S.end)}<br>${esc(g('res')(S.score, S.n))} · ${esc(g('resStreak')(S.bestStreak))}${S.newBest ? `<br><strong class="pf-new">${g('newBest')}</strong>` : ''}<br><span class="muted small">${g('best')}${g('sep')}${b || g('none')}</span></div></div>
  <aside class="box pf-fact" aria-labelledby="pf-fact-h"><h2 class="pf-fact-h" id="pf-fact-h" tabindex="-1">${g('factT')}</h2><p>${esc(F[S.fact % F.length])}</p><p class="note">${g('factSrc')}</p></aside>
  <div class="btns"><button type="button" id="pf-again">${g('again')}</button><button type="button" class="alt" id="pf-other">${g('other')(mode)}</button><a class="btn alt" href="#jeu-triage">${g('more')}</a></div>`;
}
function render(focus){
  const box = $('#pf'); if (!box) return;
  box.innerHTML = phase === 'menu' ? menu() : phase === 'over' ? over() : play();
  if (phase === 'play'){ layout(); S.packets.forEach(p => { p.el = null; }); draw(); now(); }
  if (focus){ const el = box.querySelector(focus); if (el) el.focus(); }
  kick();
}
/* largeur de course (pixels) : mesurée à l'affichage et au redimensionnement */
let travel = 0;
function layout(){ const ln = document.querySelector('.pf-lane'); travel = ln ? Math.max(0, ln.clientWidth - 64) : 0; }
function pkEl(p){
  const el = document.createElement('div');
  el.className = `pf-pk pf-${p.s} pf-l-${p.l.toLowerCase()}`;
  el.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${SVG[p.s]}</svg><span>${p.l}</span>`;
  return el;
}
function draw(){
  const f = front();
  S.packets.forEach(p => {
    if (!p.el){ const lane = document.querySelector(`.pf-lane[data-lane="${p.lane}"]`); if (!lane) return; p.el = pkEl(p); lane.appendChild(p.el); }
    if (!p.done) p.el.style.transform = `translateX(${Math.round(p.x * travel)}px)`;
    p.el.classList.toggle('pf-front', p === f);
  });
}
let lastNow = '';
function now(){
  const el = $('#pf-now'); if (!el) return;
  const f = front(), txt = f ? g('now')(pkName(f), f.lane + 1) : g('nowNone');
  if (txt !== lastNow){ el.textContent = txt; lastNow = txt; if (turn || mode === 'zen') say(txt); }
}
function say(msg){ const el = $('#pf-live'); if (el) el.textContent = msg; }
function hud(){ const h = $('#pf-hud'); if (h) h.innerHTML = hudHtml(); }
function flash(msg){ S.msg = msg; const el = $('#pf-msg'); if (el) el.textContent = msg; }

/* ---------- décisions ---------- */
function leave(p, how){
  p.done = true;
  const el = p.el; if (!el) return;
  if (calm() || turn){ el.remove(); return; }
  el.classList.add(how === 'pass' ? 'pf-out-pass' : 'pf-out-block');
  setTimeout(() => el.remove(), 420);
}
function decide(act, auto){
  if (phase !== 'play' || S.paused) return;
  const p = front(); if (!p) return;
  const good = (act === 'pass') === allowed(S.rule, p), name = pkName(p);
  S.n++;
  if (good){ S.score++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); }
  else { S.streak = 0; if (mode === 'chrono') S.lives--; }
  const msg = auto ? (good ? g('dflt').ok(name) : g('dflt').ko(name)) : good ? g('ok')[act](name) : g('ko')[act](name);
  flash(msg); say(msg);
  const fe = $('#pf-field'); if (fe && !good && !calm()){ fe.classList.remove('pf-err'); void fe.offsetWidth; fe.classList.add('pf-err'); }
  leave(p, act);
  S.packets = S.packets.filter(x => !x.done);
  if (turn){
    if (S.n % TURN_RULE === 0 && S.n < ZEN_N) setRule();
    if (S.n < ZEN_N){ const q = spawn(); q.x = 0.86; S.packets = [q]; }
  }
  hud();
  if (checkEnd()) return;
  if (turn){ draw(); now(); }
}
function setRule(){
  S.rule = newRule(S.rule); S.ruleT = 0;
  const t = $('#pf-rule-t'), box = $('#pf-rule');
  if (t) t.textContent = ruleText(S.rule);
  if (box && !calm()){ box.classList.remove('pf-new-rule'); void box.offsetWidth; box.classList.add('pf-new-rule'); }
  say(`${g('ruleNew')} ${ruleText(S.rule)}`);
}
function checkEnd(){
  let why = '';
  if (mode === 'chrono' && S.lives <= 0) why = g('overLives');
  else if (mode === 'chrono' && S.t >= GAME_MAX) why = g('overTime');
  else if (mode === 'zen' && S.n >= ZEN_N) why = g('overDone');
  if (!why) return false;
  S.end = why; phase = 'over';
  const b = best(); S.newBest = S.score > b;
  if (S.newBest){ const r = records(); r[mode] = S.score; store.set(BK, r); }
  say(`${g('overT')}. ${why} ${g('res')(S.score, S.n)}`);
  render('#pf-fact-h');
  return true;
}

/* ---------- boucle (mode Chrono et mode Zen animé) ---------- */
let raf = 0, last = 0, visible = true, io = null;
const want = () => phase === 'play' && !turn && S && !S.paused && visible && !document.hidden && !!$('#pf-field');
function kick(){
  if (want()){ if (!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }
  else if (raf){ cancelAnimationFrame(raf); raf = 0; }
}
function frame(ts){
  raf = 0;
  if (!want()) return;
  const dt = Math.min(0.1, Math.max(0, (ts - last) / 1000)); last = ts;
  step(dt);
  if (phase === 'play' && want()) raf = requestAnimationFrame(frame);
}
function step(dt){
  S.t += dt; S.ruleT += dt; S.spawnT -= dt;
  if (S.ruleT >= RULE_EVERY) setRule();
  const chrono = mode === 'chrono';
  const dur = chrono ? Math.max(2.6, 5.5 - S.t * 0.018) : 7;
  const every = chrono ? Math.max(0.85, 1.6 - S.t * 0.005) : 2.2, cap = chrono ? 5 : 4;
  const live = S.packets.filter(p => !p.done);
  if (S.spawnT <= 0 && live.length < cap){ S.packets.push(spawn()); S.spawnT = every; }
  /* avancée ; en Zen, la file s'arrête au pare-feu et chaque paquet garde sa distance */
  const order = live.sort((a, b) => b.x - a.x);
  let limit = 1;
  order.forEach(p => {
    p.x = Math.min(p.x + dt / dur, chrono ? 1 : limit);
    if (!chrono) limit = Math.max(0, p.x - 0.16);
  });
  draw(); now();
  if (Math.floor(S.t) !== Math.floor(S.t - dt)) hud();
  /* en Chrono, un paquet arrivé au pare-feu sans décision suit la règle par défaut : bloquer */
  const f = front();
  if (chrono && f && f.x >= 1){ decide('block', true); return; }
  checkEnd();
}
function pause(on){
  if (phase !== 'play' || turn) return;
  S.paused = on == null ? !S.paused : on;
  const b = $('#pf-pause');
  if (b){ b.setAttribute('aria-pressed', String(S.paused)); b.innerHTML = `${sv(S.paused ? IC.play : IC.pause)}<span>${S.paused ? g('resume') : g('pause')}</span>`; }
  $('#pf-field') && $('#pf-field').classList.toggle('pf-paused', S.paused);
  if (S.paused) say(g('paused'));
  kick();
}
function begin(){ fresh(); phase = 'play'; lastNow = ''; render(null); const b = document.querySelector('.pf-pass'); if (b) b.focus({preventScroll: true}); }
document.addEventListener('visibilitychange', () => kick());
window.addEventListener('resize', () => { if (phase === 'play'){ layout(); draw(); } });
/* le routeur redessine la page au changement de langue : la partie en cours est gardée, en pause */
let prevRoute = '';
CY.hooks.push(h => {
  if (h !== 'jeu-parefeu'){ if (raf){ cancelAnimationFrame(raf); raf = 0; } if (io){ io.disconnect(); io = null; } }
  prevRoute = h;
});
function init(){
  if (prevRoute !== 'jeu-parefeu'){ phase = 'menu'; S = null; }
  else if (phase === 'play' && !turn) S.paused = true;
  const box = $('#pf');
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-mode]');
    if (m && phase === 'menu'){ mode = m.dataset.mode === 'zen' ? 'zen' : 'chrono'; render(`[data-mode="${mode}"]`); return; }
    if (e.target.closest('#pf-start') || e.target.closest('#pf-again')) return begin();
    if (e.target.closest('#pf-other')){ mode = mode === 'chrono' ? 'zen' : 'chrono'; phase = 'menu'; render(`[data-mode="${mode}"]`); return; }
    if (e.target.closest('#pf-pause')) return pause();
    const a = e.target.closest('[data-act]'); if (a) decide(a.dataset.act === 'pass' ? 'pass' : 'block');
  });
  /* glisser vers le haut (laisser passer) ou vers le bas (bloquer) sur le terrain */
  let y0 = null;
  box.addEventListener('pointerdown', e => { if (e.target.closest('#pf-field')) y0 = e.clientY; });
  box.addEventListener('pointerup', e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 40) decide(dy < 0 ? 'pass' : 'block'); });
  if ('IntersectionObserver' in window){ io = new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; kick(); }); io.observe(box); }
  render(null);
}
/* touches : flèche haut ou A, flèche bas ou B, P ; jamais pendant une saisie, dans un menu ou une fenêtre */
document.addEventListener('keydown', e => {
  if (!$('#pf') || phase !== 'play' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const tg = e.target;
  if (tg && tg.closest && tg.closest('input, textarea, select, [contenteditable], [role=dialog], [role=menu], .srch')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const act = k === 'ArrowUp' || k === 'a' ? 'pass' : k === 'ArrowDown' || k === 'b' ? 'block' : k === 'p' ? 'pause' : '';
  if (!act) return;
  e.preventDefault();
  if (act === 'pause') pause(); else decide(act);
});
CY.PAREFEU = {allowed, newRule, ruleText, makePacket, get state(){ return {mode, phase, turn, S}; }, step: dt => step(dt), decide};
CY.route('jeu-parefeu', view, init);
}

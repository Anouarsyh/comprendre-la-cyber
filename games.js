/* =========================================================
   Jeux de divertissement : morpion, serpent de données,
   casse-code et mémoire. Jeux originaux, sans dépendance.
   ========================================================= */
{
const {$, esc, store, head, svgi, ICONS} = CY;
const L = () => CY.LANG;
const T = {
 fr: {
  back:'← Tous les jeux', best:'Record', score:'Score', again:'Rejouer', start:'Commencer', you:'Vous', cpu:'Machine', draw:'Nuls',
  pub:'Publier mon score', pseudo:'Pseudo (affiché publiquement)', board:'Meilleurs scores publiés', sent:'Score publié, merci !', fail:'La base de données ne répond pas pour le moment.', refused:'Score refusé : le pseudo accepte lettres, chiffres, espace, _ . \' - et aucun lien.', slow:'Trop d’envois d’un coup : réessayez dans une minute.', noBoard:'Pas encore de score publié.', lbShow:'Afficher le classement', lbNote:'Le classement public est hébergé par un service externe (Supabase) : il ne se charge que si vous le demandez.',
  mK:'Détente', mT:'Morpion contre la machine', mL:'Alignez trois symboles avant la machine. Au niveau « Imbattable », elle calcule tous les coups possibles : le mieux que vous puissiez faire est un match nul.',
  lv:'Niveau', lvs:[['facile','Facile'],['moyen','Moyen'],['dur','Imbattable']], first:'Qui commence ?', firsts:[['moi','Moi'],['cpu','La machine']],
  yourTurn:'À vous de jouer (vous êtes ✕).', cpuTurn:'La machine réfléchit…', win:'Bravo, vous avez gagné !', lose:'La machine gagne cette fois.', tie:'Match nul.',
  sK:'Détente', sT:'Serpent de données', sL:'Guidez le serpent vers les paquets de données. Tous les 5 paquets, un pare-feu apparaît : ne le touchez pas, ni les bords, ni votre queue.',
  keys:'Flèches ou ZQSD au clavier, glisser du doigt sur mobile, Espace pour la pause.', over:'Fin de partie', paused:'Pause', packets:'paquets',
  cK:'Détente', cT:'Casse-code', cL:'La machine a choisi un code de 4 chiffres tous différents. Après chaque essai, elle indique combien de chiffres sont bien placés et combien sont présents mais mal placés.',
  guess:'Votre essai', try:'Essayer', tries:'Essais restants', good:'bien placés', mis:'mal placés', bad4:'Entrez 4 chiffres tous différents.', found:n => `Code trouvé en ${n} essai${n > 1 ? 's' : ''} !`, lost:c => `Perdu, le code était ${c}.`,
  tip:'Astuce : c’est le principe d’une attaque par force brute guidée par des indices. Un vrai système ne doit jamais dire « presque ».',
  oK:'Détente', oT:'Mémoire sécurité', oL:'Retournez deux cartes à la fois pour retrouver les paires de symboles. Moins de coups, meilleur score.',
  moves:'Coups', time:'Temps', done:(m, s) => `Terminé en ${m} coups et ${s} secondes !`,
  dirs:['Haut','Gauche','Droite','Bas'], hidden:n => `Carte ${n}, face cachée`,
  /* libellés accessibles : la case dit sa position et son contenu ; les touches ⌫ et ↵ disent leur action */
  mBoard:'Grille du morpion, 3 cases sur 3', mCell:(i, v) => `Case ${i + 1}, ligne ${Math.floor(i / 3) + 1}, colonne ${i % 3 + 1} : ${v === 'X' ? '✕, à vous' : v === 'O' ? '◯, à la machine' : 'vide'}`,
  kDel:'Effacer le dernier chiffre', kOk:'Valider l’essai',
  names:{'outil-mdp':'Cadenas','jeu-attaque':'Bouclier','email':'Email','inject':'Seringue','norme':'Norme','star':'Étoile','histoire-chiffrement':'Chiffrement','jeu-code':'Code PIN'}
 },
 en: {
  back:'← All games', best:'Best', score:'Score', again:'Play again', start:'Start', you:'You', cpu:'Machine', draw:'Draws',
  pub:'Publish my score', pseudo:'Nickname (shown publicly)', board:'Top published scores', sent:'Score published, thanks!', fail:'The database is not responding right now.', refused:'Score refused: nicknames take letters, digits, space, _ . \' - and no links.', slow:'Too many scores at once: try again in a minute.', noBoard:'No published score yet.', lbShow:'Show the leaderboard', lbNote:'The public leaderboard is hosted by an outside service (Supabase): it only loads if you ask for it.',
  mK:'Just for fun', mT:'Tic-tac-toe against the machine', mL:'Line up three symbols before the machine does. On “Unbeatable”, it calculates every possible move: the best you can do is a draw.',
  lv:'Level', lvs:[['facile','Easy'],['moyen','Medium'],['dur','Unbeatable']], first:'Who starts?', firsts:[['moi','Me'],['cpu','The machine']],
  yourTurn:'Your move (you are ✕).', cpuTurn:'The machine is thinking…', win:'Well done, you won!', lose:'The machine wins this time.', tie:'It’s a draw.',
  sK:'Just for fun', sT:'Data snake', sL:'Steer the snake to the data packets. Every 5 packets a firewall appears: don’t hit it, the edges or your own tail.',
  keys:'Arrow keys or WASD on a keyboard, swipe on mobile, Space to pause.', over:'Game over', paused:'Paused', packets:'packets',
  cK:'Just for fun', cT:'Code breaker', cL:'The machine picked a code of 4 different digits. After each try it tells you how many digits are in the right place and how many are present but misplaced.',
  guess:'Your guess', try:'Try', tries:'Tries left', good:'in place', mis:'misplaced', bad4:'Enter 4 different digits.', found:n => `Code found in ${n} ${n > 1 ? 'tries' : 'try'}!`, lost:c => `You lost, the code was ${c}.`,
  tip:'Tip: this is how a brute-force attack guided by clues works. A real system should never say “almost”.',
  oK:'Just for fun', oT:'Security memory', oL:'Turn over two cards at a time to find the pairs of symbols. Fewer moves, better score.',
  moves:'Moves', time:'Time', done:(m, s) => `Finished in ${m} moves and ${s} seconds!`,
  dirs:['Up','Left','Right','Down'], hidden:n => `Card ${n}, face down`,
  mBoard:'Tic-tac-toe board, 3 by 3 squares', mCell:(i, v) => `Square ${i + 1}, row ${Math.floor(i / 3) + 1}, column ${i % 3 + 1}: ${v === 'X' ? '✕, yours' : v === 'O' ? '◯, the machine’s' : 'empty'}`,
  kDel:'Delete the last digit', kOk:'Submit the guess',
  names:{'outil-mdp':'Padlock','jeu-attaque':'Shield','email':'Email','inject':'Syringe','norme':'Standard','star':'Star','histoire-chiffrement':'Cipher','jeu-code':'PIN code'}
 }
};
const g = k => T[L()][k];
const back = `<a class="crumb-back" href="#jeux">${''}</a>`;
const page = (k, tt, l, ic, body) => head(g(k), g(tt), g(l), ic) + `<div class="wrap game-wrap" style="padding-bottom:56px"><p><a class="back" href="#jeux">${g('back')}</a></p>${body}</div>`;
const alive = el => el && document.body.contains(el);

/* ---------- shared score board (local record + optional public board) ----------
   Lot 0-bis : rien ne part vers la base au chargement d'un jeu. db.js (balise inerte data-need="db")
   n'est chargé, et la base n'est appelée, que si le visiteur clique sur « Afficher le classement »
   ou publie un score. */
const dbCfg = () => { const c = window.CYBER_DB || {}; return /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(String(c.url || '')) && String(c.anonKey || '').length > 20; };
const dbGet = () => window.CY.db ? Promise.resolve(CY.db) : window.CYLazy ? CYLazy.need('db').then(() => CY.db) : Promise.resolve(null);
const lbOpen = new Set();   // jeux dont le visiteur a ouvert le classement pendant cette visite
function board(game, score, unit){
  const box = $('#g-board'); if (!box) return;
  const db = dbCfg();
  box.innerHTML = db ? `<div class="panelbox"><h3>${svgi('star')} ${g('board')}</h3><ol class="lb" id="g-lb">${lbOpen.has(game) ? '<li class="note">…</li>' : ''}</ol>
   ${lbOpen.has(game) ? '' : `<p class="note" id="g-lbn">${g('lbNote')}</p><div class="btns"><button type="button" class="alt" id="g-show">${g('lbShow')}</button></div>`}
   ${score != null ? `<form class="pub" id="g-pub"><input id="g-ps" maxlength="20" placeholder="${g('pseudo')}" aria-label="${g('pseudo')}" required><button type="submit">${g('pub')}</button></form>` : ''}<p class="note" id="g-msg" aria-live="polite"></p></div>` : '';
  if (!db) return;
  const failed = () => { const el = $('#g-lb'); if (el) el.innerHTML = `<li class="note">${g('fail')}</li>`; };
  const fill = () => dbGet().then(D => { if (!D || !D.on) throw new Error('off'); return D.top(game); }).then(r => { const el = $('#g-lb'); if (el) el.innerHTML = r.length ? r.map(x => `<li><span>${esc(x.pseudo)}</span><b>${Number.isFinite(+x.score) ? +x.score : '–'} ${unit}</b></li>`).join('') : `<li class="note">${g('noBoard')}</li>`; }).catch(failed);
  const open = () => { lbOpen.add(game); const b = $('#g-show'); if (b) b.closest('.btns').remove(); const n = $('#g-lbn'); if (n) n.remove(); const el = $('#g-lb'); if (el) el.innerHTML = '<li class="note">…</li>'; fill(); };
  if (lbOpen.has(game)) fill();
  const sb = $('#g-show'); if (sb) sb.addEventListener('click', open);
  const f = $('#g-pub');
  if (f) f.addEventListener('submit', e => { e.preventDefault(); const p = $('#g-ps').value.trim(); if (!p) return;
    f.querySelector('button').disabled = true;
    dbGet().then(D => { if (!D || !D.on) throw new Error('off'); return D.add(game, p, score); }).then(() => { $('#g-msg').textContent = g('sent'); f.remove(); open(); }).catch(err => { const st = String(err && err.message); $('#g-msg').textContent = g(st === '429' ? 'slow' : st === '400' ? 'refused' : 'fail'); f.querySelector('button').disabled = false; }); });
}

/* =================== Morpion =================== */
/* Lot 0-bis : un record lu dans le navigateur est validé avant affichage (nombre entier positif), sinon valeur par défaut */
const rec = (v, d) => { const n = typeof v === 'string' && /^\d{1,9}$/.test(v) ? +v : v; return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 1e9 ? n : d; };
const tally = () => { const s = store.get(MK, null); const o = s && typeof s === 'object' ? s : {}; return {w: rec(o.w, 0), d: rec(o.d, 0), l: rec(o.l, 0)}; };
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const winner = b => { for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return {w: b[a], line: [a, c, d]}; return b.every(Boolean) ? {w: 'tie'} : null; };
function minimax(b, me, turn, depth){
  const r = winner(b);
  if (r) return r.w === 'tie' ? 0 : r.w === me ? 10 - depth : depth - 10;
  const sc = [];
  b.forEach((v, i) => { if (!v){ b[i] = turn; sc.push(minimax(b, me, turn === 'X' ? 'O' : 'X', depth + 1)); b[i] = ''; } });
  return turn === me ? Math.max(...sc) : Math.min(...sc);
}
function cpuMove(b, lvl){
  const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  const rnd = () => free[Math.floor(Math.random() * free.length)];
  if (lvl === 'facile') return Math.random() < 0.25 ? smart(b) : rnd();
  if (lvl === 'moyen'){
    for (const who of ['O', 'X']) for (const i of free){ b[i] = who; const w = winner(b); b[i] = ''; if (w && w.w === who) return i; }
    return Math.random() < 0.5 && !b[4] ? 4 : rnd();
  }
  return smart(b);
}
function smart(b){
  let best = -1e9, mv = -1;
  b.forEach((v, i) => { if (!v){ b[i] = 'O'; const s = minimax(b, 'O', 'X', 0) + Math.random() * 0.1; b[i] = ''; if (s > best){ best = s; mv = i; } } });
  return mv;
}
let M = {b: Array(9).fill(''), lvl: 'moyen', first: 'moi', over: false};
const MK = 'cyber-morpion';
function viewMorpion(){
  const sel = (id, list, v) => `<select id="${id}">${list.map(([k, x]) => `<option value="${k}"${k === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  return page('mK', 'mT', 'mL', 'jeu-morpion', `<div class="tool"><div class="panelbox">
   <div class="ttt" id="ttt" role="group" aria-label="${g('mBoard')}">${M.b.map((_, i) => `<button type="button" data-i="${i}" aria-label="${g('mCell')(i, '')}"></button>`).join('')}</div>
   <p class="g-msg" id="m-msg" aria-live="polite"></p></div>
   <div class="panelbox form"><label>${g('lv')}${sel('m-lv', g('lvs'), M.lvl)}</label><label>${g('first')}${sel('m-first', g('firsts'), M.first)}</label>
   <div class="full tally" id="m-tally"></div><div class="btns full"><button type="button" id="m-new">${g('again')}</button></div></div></div>`);
}
function drawM(){
  const r = winner(M.b), st = tally();
  document.querySelectorAll('#ttt button').forEach((el, i) => { el.textContent = M.b[i] === 'X' ? '✕' : M.b[i] === 'O' ? '◯' : ''; el.setAttribute('aria-label', g('mCell')(i, M.b[i])); el.className = (M.b[i] ? 'p' + M.b[i] : '') + (r && r.line && r.line.includes(i) ? ' win' : ''); el.disabled = !!M.b[i] || M.over; });
  $('#m-msg').textContent = r ? (r.w === 'tie' ? g('tie') : r.w === 'X' ? g('win') : g('lose')) : M.busy ? g('cpuTurn') : g('yourTurn');
  $('#m-tally').innerHTML = `<div><b>${st.w}</b><span>${g('you')}</span></div><div><b>${st.d}</b><span>${g('draw')}</span></div><div><b>${st.l}</b><span>${g('cpu')}</span></div>`;
}
function endM(){
  const r = winner(M.b); if (!r || M.over) return !!r;
  M.over = true; const st = tally();
  st[r.w === 'tie' ? 'd' : r.w === 'X' ? 'w' : 'l']++; store.set(MK, st); return true;
}
function cpuPlay(){
  M.busy = true; drawM();
  setTimeout(() => { if (!alive($('#ttt'))) return; M.b[cpuMove(M.b, M.lvl)] = 'O'; M.busy = false; endM(); drawM(); }, 380);
}
function newM(){ M.b = Array(9).fill(''); M.over = false; M.busy = false; drawM(); if (M.first === 'cpu') cpuPlay(); }
function initMorpion(){
  $('#ttt').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b || M.over || M.busy || M.b[b.dataset.i]) return; M.b[b.dataset.i] = 'X'; if (!endM()) cpuPlay(); drawM(); });
  $('#m-lv').addEventListener('change', e => { M.lvl = e.target.value; newM(); });
  $('#m-first').addEventListener('change', e => { M.first = e.target.value; newM(); });
  $('#m-new').addEventListener('click', newM);
  newM();
}

/* =================== Serpent de données =================== */
const SK = 'cyber-serpent', N = 20;
let SN = null;
function viewSerpent(){
  return page('sK', 'sT', 'sL', 'jeu-serpent', `<div class="snake-box"><div class="snake-top"><span>${g('score')} <b id="s-sc">0</b></span><span>${g('best')} <b id="s-best">${rec(store.get(SK, 0), 0)}</b></span><button type="button" class="alt" id="s-go">${g('start')}</button></div>
  <div class="snake-stage"><canvas id="snake" width="400" height="400" aria-label="${g('sT')}"></canvas><div class="snake-over" id="s-over"></div></div>
  <div class="pad" aria-hidden="false"><button type="button" data-d="0,-1" aria-label="${g('dirs')[0]}"><span aria-hidden="true">↑</span></button><button type="button" data-d="-1,0" aria-label="${g('dirs')[1]}"><span aria-hidden="true">←</span></button><button type="button" data-d="1,0" aria-label="${g('dirs')[2]}"><span aria-hidden="true">→</span></button><button type="button" data-d="0,1" aria-label="${g('dirs')[3]}"><span aria-hidden="true">↓</span></button></div>
  <p class="note">${g('keys')}</p></div><div id="g-board"></div>`);
}
const cssv = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim() || '#888';
function freeCell(){ let p; do { p = {x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N)}; } while (SN.body.some(c => c.x === p.x && c.y === p.y) || SN.walls.some(c => c.x === p.x && c.y === p.y) || (SN.food && SN.food.x === p.x && SN.food.y === p.y)); return p; }
function startS(){
  SN = {body: [{x: 8, y: 10}, {x: 7, y: 10}, {x: 6, y: 10}], dir: {x: 1, y: 0}, next: {x: 1, y: 0}, walls: [], food: null, score: 0, run: true, paused: false, speed: 140};
  SN.food = freeCell(); $('#s-over').className = 'snake-over'; $('#s-sc').textContent = 0; $('#s-go').textContent = g('again'); tickS();
}
function tickS(){
  const cv = $('#snake'); if (!alive(cv) || !SN || !SN.run) return;
  if (!SN.paused){
    SN.dir = SN.next;
    const h = {x: SN.body[0].x + SN.dir.x, y: SN.body[0].y + SN.dir.y};
    const hit = h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || SN.body.some(c => c.x === h.x && c.y === h.y) || SN.walls.some(c => c.x === h.x && c.y === h.y);
    if (hit){ SN.run = false; drawS(); overS(); return; }
    SN.body.unshift(h);
    if (h.x === SN.food.x && h.y === SN.food.y){
      SN.score++; $('#s-sc').textContent = SN.score; SN.speed = Math.max(70, SN.speed - 3);
      if (SN.score % 5 === 0) SN.walls.push(freeCell());
      SN.food = freeCell();
    } else SN.body.pop();
  }
  drawS();
  setTimeout(tickS, SN.speed);
}
function drawS(){
  const cv = $('#snake'); if (!alive(cv)) return;
  const x = cv.getContext('2d'), s = cv.width / N, a1 = cssv('--a1'), a2 = cssv('--a2'), red = cssv('--red'), line = cssv('--line');
  x.clearRect(0, 0, cv.width, cv.height);
  x.strokeStyle = line; x.lineWidth = 1;
  for (let i = 1; i < N; i++){ x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, cv.height); x.moveTo(0, i * s); x.lineTo(cv.width, i * s); x.stroke(); }
  if (!SN) return;
  const rr = (cx, cy, w, r) => { x.beginPath(); x.roundRect ? x.roundRect(cx, cy, w, w, r) : x.rect(cx, cy, w, w); x.fill(); };
  x.fillStyle = red; SN.walls.forEach(c => { rr(c.x * s + 2, c.y * s + 2, s - 4, 3); x.fillStyle = cssv('--bg'); x.fillRect(c.x * s + 5, c.y * s + s / 2 - 1, s - 10, 2); x.fillStyle = red; });
  x.fillStyle = a2; x.shadowColor = a2; x.shadowBlur = 12; rr(SN.food.x * s + 4, SN.food.y * s + 4, s - 8, 3); x.shadowBlur = 0;
  SN.body.forEach((c, i) => { x.globalAlpha = 1 - i / (SN.body.length + 6); x.fillStyle = i ? a1 : a2; rr(c.x * s + 1.5, c.y * s + 1.5, s - 3, 5); });
  x.globalAlpha = 1;
}
function overS(){
  const best = rec(store.get(SK, 0), 0); if (SN.score > best) store.set(SK, SN.score);
  $('#s-best').textContent = Math.max(best, SN.score);
  const o = $('#s-over'); o.innerHTML = `<b>${g('over')}</b><span>${SN.score} ${g('packets')}</span>`; o.className = 'snake-over show';
  board('serpent', SN.score, g('packets'));
}
function steer(dx, dy){ if (!SN || !SN.run) return; if (dx === -SN.dir.x && dy === -SN.dir.y) return; SN.next = {x: dx, y: dy}; }
const KEYS = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0], z:[0,-1], w:[0,-1], s:[0,1], q:[-1,0], a:[-1,0], d:[1,0]};
document.addEventListener('keydown', e => {
  if (!alive($('#snake')) || /input|textarea|select/i.test(e.target.tagName || '')) return;
  if (e.key === ' '){ e.preventDefault(); if (SN && SN.run){ SN.paused = !SN.paused; const o = $('#s-over'); o.innerHTML = `<b>${g('paused')}</b>`; o.className = 'snake-over' + (SN.paused ? ' show' : ''); } else startS(); return; }
  const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!k) return;
  e.preventDefault(); if (!SN || !SN.run) startS(); steer(...k);
});
function initSerpent(){
  SN = null; drawS();
  $('#s-go').addEventListener('click', startS);
  document.querySelector('.pad').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; if (!SN || !SN.run) startS(); steer(...b.dataset.d.split(',').map(Number)); });
  let t0 = null; const cv = $('#snake');
  cv.addEventListener('touchstart', e => { t0 = e.touches[0]; }, {passive: true});
  cv.addEventListener('touchend', e => { if (!t0) return; const t1 = e.changedTouches[0], dx = t1.clientX - t0.clientX, dy = t1.clientY - t0.clientY; t0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20){ if (!SN || !SN.run) startS(); return; }
    if (!SN || !SN.run) startS(); Math.abs(dx) > Math.abs(dy) ? steer(Math.sign(dx), 0) : steer(0, Math.sign(dy)); });
  board('serpent', null, g('packets'));
}

/* =================== Casse-code =================== */
const CK = 'cyber-cassecode';
let C = null;
function newCode(){ const d = [...'0123456789'].sort(() => Math.random() - 0.5); return d.slice(0, 4).join(''); }
function viewCode(){
  return page('cK', 'cT', 'cL', 'jeu-code', `<div class="tool"><div class="panelbox"><form id="c-form" class="code-form"><label>${g('guess')}<input id="c-in" inputmode="numeric" maxlength="4" autocomplete="off" pattern="[0-9]{4}"></label><button type="submit">${g('try')}</button></form>
   <div class="keypad" id="c-pad">${[1,2,3,4,5,6,7,8,9,'⌫',0,'↵'].map(k => `<button type="button" data-k="${k}"${k === '⌫' ? ` aria-label="${g('kDel')}"` : k === '↵' ? ` aria-label="${g('kOk')}"` : ''}>${k}</button>`).join('')}</div>
   <p class="g-msg" id="c-msg" aria-live="polite"></p></div>
   <div class="panelbox"><div class="tally"><div><b id="c-left">8</b><span>${g('tries')}</span></div><div><b id="c-best">${rec(store.get(CK, null), '–')}</b><span>${g('best')}</span></div></div><ol class="hist" id="c-hist"></ol><p class="note">${g('tip')}</p><div class="btns"><button type="button" class="alt" id="c-new">${g('again')}</button></div></div></div><div id="g-board"></div>`);
}
function drawC(){
  $('#c-left').textContent = 8 - C.h.length;
  $('#c-hist').innerHTML = C.h.map(([q, b, m]) => `<li><span class="mono">${q.split('').map(d => `<i>${d}</i>`).join('')}</span><span class="pill c1">${b} ${g('good')}</span><span class="pill c2">${m} ${g('mis')}</span></li>`).join('');
}
function tryC(){
  const q = $('#c-in').value.trim();
  if (C.over) return;
  if (!/^\d{4}$/.test(q) || new Set(q).size !== 4){ $('#c-msg').textContent = g('bad4'); return; }
  let b = 0, m = 0; [...q].forEach((d, i) => { if (C.code[i] === d) b++; else if (C.code.includes(d)) m++; });
  C.h.push([q, b, m]); $('#c-in').value = '';
  if (b === 4){ C.over = true; const best = rec(store.get(CK, null), null); if (!best || C.h.length < best) store.set(CK, C.h.length); $('#c-best').textContent = rec(store.get(CK, null), '–'); $('#c-msg').textContent = g('found')(C.h.length); board('cassecode', C.h.length, g('tries').split(' ')[0].toLowerCase()); }
  else if (C.h.length >= 8){ C.over = true; $('#c-msg').textContent = g('lost')(C.code); }
  else $('#c-msg').textContent = '';
  drawC();
}
function newC(){ C = {code: newCode(), h: [], over: false}; $('#c-msg').textContent = ''; $('#c-in').value = ''; drawC(); }
function initCode(){
  $('#c-form').addEventListener('submit', e => { e.preventDefault(); tryC(); });
  $('#c-pad').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, inp = $('#c-in');
    if (k === '⌫') inp.value = inp.value.slice(0, -1); else if (k === '↵') tryC(); else if (inp.value.length < 4) inp.value += k; });
  $('#c-new').addEventListener('click', newC);
  newC(); board('cassecode', null, '');
}

/* =================== Mémoire =================== */
const OK_ = 'cyber-memoire', SYM = ['outil-mdp','jeu-attaque','email','inject','norme','star','histoire-chiffrement','jeu-code'];
let O = null;
function viewMemo(){
  return page('oK', 'oT', 'oL', 'jeu-memoire', `<div class="memo-top tally"><div><b id="o-mv">0</b><span>${g('moves')}</span></div><div><b id="o-tm">0 s</b><span>${g('time')}</span></div><div><b>${rec(store.get(OK_, null), '–')}</b><span>${g('best')}</span></div><button type="button" class="alt" id="o-new">${g('again')}</button></div>
  <div class="memo" id="memo"></div><p class="g-msg" id="o-msg" aria-live="polite"></p><div id="g-board"></div>`);
}
function newO(){
  O = {cards: [...SYM, ...SYM].sort(() => Math.random() - 0.5), open: [], done: new Set(), moves: 0, t0: 0, lock: false};
  $('#memo').innerHTML = O.cards.map((k, i) => `<button type="button" class="mc" data-i="${i}" aria-label="${g('hidden')(i + 1)}"><span class="mc-in"><span class="f back" aria-hidden="true">?</span><span class="f face">${svgi(k)}<small>${esc(g('names')[k])}</small></span></span></button>`).join('');
  $('#o-mv').textContent = 0; $('#o-tm').textContent = '0 s'; $('#o-msg').textContent = '';
  clockO();
}
function clockO(){ const el = $('#o-tm'); if (!alive(el) || !O) return; if (O.t0 && O.done.size < SYM.length * 2) el.textContent = Math.round((Date.now() - O.t0) / 1000) + ' s'; setTimeout(clockO, 500); }
function initMemo(){
  $('#o-new').addEventListener('click', newO);
  $('#memo').addEventListener('click', e => {
    const b = e.target.closest('.mc'); if (!b || O.lock) return; const i = +b.dataset.i;
    if (O.done.has(i) || O.open.includes(i)) return;
    if (!O.t0) O.t0 = Date.now();
    b.classList.add('up'); b.setAttribute('aria-label', g('names')[O.cards[i]]); O.open.push(i);
    if (O.open.length < 2) return;
    O.moves++; $('#o-mv').textContent = O.moves;
    const [a, c] = O.open;
    if (O.cards[a] === O.cards[c]){ O.done.add(a); O.done.add(c); O.open = []; document.querySelectorAll(`.mc[data-i="${a}"],.mc[data-i="${c}"]`).forEach(x => x.classList.add('ok'));
      if (O.done.size === O.cards.length){ const s = Math.round((Date.now() - O.t0) / 1000); $('#o-msg').textContent = g('done')(O.moves, s); const best = rec(store.get(OK_, null), null); if (!best || O.moves < best) store.set(OK_, O.moves); board('memoire', O.moves, g('moves').toLowerCase()); } }
    else { O.lock = true; setTimeout(() => { document.querySelectorAll(`.mc[data-i="${a}"],.mc[data-i="${c}"]`).forEach(x => { x.classList.remove('up'); x.setAttribute('aria-label', g('hidden')(+x.dataset.i + 1)); }); O.open = []; O.lock = false; }, 800); }
  });
  newO(); board('memoire', null, '');
}

CY.route('jeu-morpion', viewMorpion, initMorpion);
CY.route('jeu-serpent', viewSerpent, initSerpent);
CY.route('jeu-code', viewCode, initCode);
CY.route('jeu-memoire', viewMemo, initMemo);
CY.hooks.push(() => { if (SN) SN.run = false; });
}

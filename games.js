/* =========================================================
   Jeux de divertissement : morpion, casse-code et mémoire. Jeux originaux, sans dépendance.
   Phase 4 (P4-25) : un mode en plus chacun, records à part (Morpion 4 × 4 « alignez 3 », Casse-code à 5 chiffres, Mémoire chrono) ;
   le mode d'origine, ses règles, son tirage et son record sont inchangés.
   (Le serpent de données est dans game-serpent.js depuis le prototype de la phase 2.)
   ========================================================= */
{
const {$, esc, store, svgi, ICONS} = CY;
/* lot F7 : deux symboles de la mémoire, dessinés ici depuis que les icônes des pages ne sont plus dans app.js */
Object.assign(ICONS, {'histoire-chiffrement': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21"/>', 'jeu-code': '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 12h.01M11 12h.01M15 12h.01"/><path d="M18 10v4"/>'});
const L = () => CY.LANG;
const T = {
 fr: {
  best:'Record', again:'Rejouer', you:'Vous', cpu:'Machine', draw:'Nuls',
  mT:'Morpion contre la machine', mL:'Alignez trois symboles avant la machine. Au niveau « Imbattable », elle calcule tous les coups possibles : le mieux que vous puissiez faire est un match nul.',
  lv:'Niveau', lvs:[['facile','Facile'],['moyen','Moyen'],['dur','Imbattable']], first:'Qui commence ?', firsts:[['moi','Moi'],['cpu','La machine']],
  yourTurn:'À vous de jouer (vous êtes ✕).', cpuTurn:'La machine réfléchit…', win:'Bravo, vous avez gagné !', lose:'La machine gagne cette fois.', tie:'Match nul.',
  cT:'Casse-code', cL:'La machine a choisi un code de 4 chiffres tous différents. Après chaque essai, elle indique combien de chiffres sont bien placés et combien sont présents mais mal placés.',
  guess:'Votre essai', try:'Essayer', tries:'Essais restants', good:'bien placés', mis:'mal placés', bad4:'Entrez 4 chiffres tous différents.', found:n => `Code trouvé en ${n} essai${n > 1 ? 's' : ''} !`, lost:c => `Perdu, le code était ${c}.`,
  tip:'Astuce : c’est le principe d’une attaque par force brute guidée par des indices. Un vrai système ne doit jamais dire « presque ».',
  oT:'Mémoire sécurité', oL:'Retournez deux cartes à la fois pour retrouver les paires de symboles. Moins de coups, meilleur score.',
  moves:'Coups', time:'Temps', done:(m, s) => `Terminé en ${m} coups et ${s} secondes !`,
  hidden:n => `Carte ${n}, face cachée`,
  /* libellés accessibles : la case dit sa position et son contenu ; les touches ⌫ et ↵ disent leur action */
  mBoard:'Grille du morpion, 3 cases sur 3', mCell:(i, v) => `Case ${i + 1}, ligne ${Math.floor(i / 3) + 1}, colonne ${i % 3 + 1} : ${v === 'X' ? '✕, à vous' : v === 'O' ? '◯, à la machine' : 'vide'}`,
  kDel:'Effacer le dernier chiffre', kOk:'Valider l’essai',
  names:{'outil-mdp':'Cadenas','jeu-attaque':'Bouclier','email':'Email','inject':'Seringue','norme':'Norme','star':'Étoile','histoire-chiffrement':'Chiffrement','jeu-code':'Code PIN'},
  grid:'Grille', grids:[['3','3 × 3, classique'],['4','4 × 4, alignez 3']], hard4:'Difficile', mBoard4:'Grille du morpion, 4 cases sur 4 : alignez 3 symboles', mCell4:(i, v) => `Case ${i + 1}, ligne ${Math.floor(i / 4) + 1}, colonne ${i % 4 + 1} : ${v === 'X' ? '✕, à vous' : v === 'O' ? '◯, à la machine' : 'vide'}`,
  len:'Code', lens:[['4','4 chiffres, 8 essais'],['5','5 chiffres, 10 essais']], bad5:'Entrez 5 chiffres tous différents.',
  mode:'Mode', modes:[['classique','Classique : le moins de coups'],['chrono','Chrono : 60 secondes']], timeUp:n => `Temps écoulé : ${n} paire${n > 1 ? 's' : ''} sur 8.`, doneC:s => `Toutes les paires en ${s} secondes !`
 },
 /* prototype phase 2 : textes anglais remis ici (ex-games-en.js) ; une balise de moins dans index.html, que chaque page télécharge */
 en: {
  best:'Best', again:'Play again', you:'You', cpu:'Machine', draw:'Draws',
  mT:'Tic-tac-toe against the machine', mL:'Line up three symbols before the machine does. On “Unbeatable”, it calculates every possible move: the best you can do is a draw.',
  lv:'Level', lvs:[['facile','Easy'],['moyen','Medium'],['dur','Unbeatable']], first:'Who starts?', firsts:[['moi','Me'],['cpu','The machine']],
  yourTurn:'Your move (you are ✕).', cpuTurn:'The machine is thinking…', win:'Well done, you won!', lose:'The machine wins this time.', tie:'It’s a draw.',
  cT:'Code breaker', cL:'The machine picked a code of 4 different digits. After each try it tells you how many digits are in the right place and how many are present but misplaced.',
  guess:'Your guess', try:'Try', tries:'Tries left', good:'in place', mis:'misplaced', bad4:'Enter 4 different digits.', found:n => `Code found in ${n} ${n > 1 ? 'tries' : 'try'}!`, lost:c => `You lost, the code was ${c}.`,
  tip:'Tip: this is how a brute-force attack guided by clues works. A real system should never say “almost”.',
  oT:'Security memory', oL:'Turn over two cards at a time to find the pairs of symbols. Fewer moves, better score.',
  moves:'Moves', time:'Time', done:(m, s) => `Finished in ${m} moves and ${s} seconds!`,
  hidden:n => `Card ${n}, face down`,
  mBoard:'Tic-tac-toe board, 3 by 3 squares', mCell:(i, v) => `Square ${i + 1}, row ${Math.floor(i / 3) + 1}, column ${i % 3 + 1}: ${v === 'X' ? '✕, yours' : v === 'O' ? '◯, the machine’s' : 'empty'}`,
  kDel:'Delete the last digit', kOk:'Submit the guess',
  names:{'outil-mdp':'Padlock','jeu-attaque':'Shield','email':'Email','inject':'Syringe','norme':'Standard','star':'Star','histoire-chiffrement':'Cipher','jeu-code':'PIN code'},
  grid:'Board', grids:[['3','3 by 3, classic'],['4','4 by 4, line up 3']], hard4:'Hard', mBoard4:'Tic-tac-toe board, 4 by 4 squares: line up 3 symbols', mCell4:(i, v) => `Square ${i + 1}, row ${Math.floor(i / 4) + 1}, column ${i % 4 + 1}: ${v === 'X' ? '✕, yours' : v === 'O' ? '◯, the machine’s' : 'empty'}`,
  len:'Code', lens:[['4','4 digits, 8 tries'],['5','5 digits, 10 tries']], bad5:'Enter 5 different digits.',
  mode:'Mode', modes:[['classique','Classic: fewest moves'],['chrono','Timed: 60 seconds']], timeUp:n => `Time’s up: ${n} pair${n > 1 ? 's' : ''} of 8.`, doneC:s => `All pairs in ${s} seconds!`
 }
};
const g = k => T[L()][k];
/* lot F7 : gabarit unique des jeux (v2/jeu.js) ; la règle en 1 ou 2 phrases est le texte d'introduction du jeu */
const page = (tt, l, ic, body) => CY.gpage(ic, g(tt), g(l), `<div class="wrap game-wrap">${body}</div>`);
const alive = el => el && document.body.contains(el);
/* Lot R2 (19 déc. 2026) : classement public retiré. Chaque jeu garde seulement son record, dans le navigateur (CY.store). */

/* =================== Morpion =================== */
/* Lot 0-bis : un record lu dans le navigateur est validé avant affichage (nombre entier positif), sinon valeur par défaut */
const rec = (v, d) => { const n = typeof v === 'string' && /^\d{1,9}$/.test(v) ? +v : v; return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 1e9 ? n : d; };
const tally = (k = MK) => { const s = store.get(k, null); const o = s && typeof s === 'object' ? s : {}; return {w: rec(o.w, 0), d: rec(o.d, 0), l: rec(o.l, 0)}; };
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const LINES4 = (() => { const L = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++){ const i = r * 4 + c; if (c < 2) L.push([i, i + 1, i + 2]); if (r < 2) L.push([i, i + 4, i + 8]); if (r < 2 && c < 2) L.push([i, i + 5, i + 10]); if (r < 2 && c > 1) L.push([i, i + 3, i + 6]); } return L; })();
const winner = b => { for (const [a, c, d] of (b.length === 16 ? LINES4 : LINES)) if (b[a] && b[a] === b[c] && b[a] === b[d]) return {w: b[a], line: [a, c, d]}; return b.every(Boolean) ? {w: 'tie'} : null; };
function minimax(b, me, turn, depth){
  const r = winner(b);
  if (r) return r.w === 'tie' ? 0 : r.w === me ? 10 - depth : depth - 10;
  const sc = [];
  b.forEach((v, i) => { if (!v){ b[i] = turn; sc.push(minimax(b, me, turn === 'X' ? 'O' : 'X', depth + 1)); b[i] = ''; } });
  return turn === me ? Math.max(...sc) : Math.min(...sc);
}
function cpuMove(b, lvl){
  if (b.length === 16) return cpu4(b, lvl);
  const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  const rnd = () => free[Math.floor(Math.random() * free.length)];
  if (lvl === 'facile') return Math.random() < 0.25 ? smart(b) : rnd();
  if (lvl === 'moyen'){
    for (const who of ['O', 'X']) for (const i of free){ b[i] = who; const w = winner(b); b[i] = ''; if (w && w.w === who) return i; }
    return Math.random() < 0.5 && !b[4] ? 4 : rnd();
  }
  return smart(b);
}
/* 4 × 4 : gagner, sinon bloquer, sinon la case qui ouvre le plus de lignes (et ferme celles de l'adversaire) */
function cpu4(b, lvl){
  const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0), rnd = () => free[Math.floor(Math.random() * free.length)];
  if (lvl === 'facile' && Math.random() < .7) return rnd();
  for (const who of ['O', 'X']) for (const i of free){ b[i] = who; const w = winner(b); b[i] = ''; if (w && w.w === who) return i; }
  if (lvl === 'moyen' && Math.random() < .4) return rnd();
  let best = -1e9, mv = free[0];
  for (const i of free){ let sc = Math.random() * .3; for (const L of LINES4){ if (!L.includes(i)) continue; const o = L.filter(j => b[j] === 'O').length, x = L.filter(j => b[j] === 'X').length; if (!x) sc += 1 + o * 3; if (!o) sc += x * 2.5; }
    if (lvl === 'dur'){ b[i] = 'O'; let thr = 0; for (const j of free) if (j !== i){ b[j] = 'X'; const w = winner(b); b[j] = ''; if (w && w.w === 'X') thr++; } b[i] = ''; sc -= thr * 6; }
    if (sc > best){ best = sc; mv = i; } }
  return mv;
}
function smart(b){
  let best = -1e9, mv = -1;
  b.forEach((v, i) => { if (!v){ b[i] = 'O'; const s = minimax(b, 'O', 'X', 0) + Math.random() * 0.1; b[i] = ''; if (s > best){ best = s; mv = i; } } });
  return mv;
}
let M = {b: Array(9).fill(''), lvl: 'moyen', first: 'moi', over: false, n: 3};
const MK = 'cyber-morpion', MK4 = 'cyber-morpion-4';
function viewMorpion(){
  const sel = (id, list, v) => `<select id="${id}">${list.map(([k, x]) => `<option value="${k}"${k === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  return page('mT', 'mL', 'jeu-morpion', `<div class="tool"><div class="panelbox">
   <div class="ttt${M.n === 4 ? ' t4' : ''}" id="ttt" role="group" aria-label="${g(M.n === 4 ? 'mBoard4' : 'mBoard')}">${M.b.map((_, i) => `<button type="button" data-i="${i}" aria-label="${g(M.n === 4 ? 'mCell4' : 'mCell')(i, '')}"></button>`).join('')}</div>
   <p class="g-msg" id="m-msg" aria-live="polite"></p></div>
   <div class="panelbox form"><label>${g('grid')}${sel('m-grid', g('grids'), String(M.n))}</label><label>${g('lv')}${sel('m-lv', g('lvs'), M.lvl)}</label><label>${g('first')}${sel('m-first', g('firsts'), M.first)}</label>
   <div class="full tally" id="m-tally"></div><div class="btns full"><button type="button" id="m-new">${g('again')}</button></div></div></div>`);
}
function drawM(){
  const r = winner(M.b), st = tally(M.n === 4 ? MK4 : MK), mc = g(M.n === 4 ? 'mCell4' : 'mCell');
  document.querySelectorAll('#ttt button').forEach((el, i) => { el.textContent = M.b[i] === 'X' ? '✕' : M.b[i] === 'O' ? '◯' : ''; el.setAttribute('aria-label', mc(i, M.b[i])); el.className = (M.b[i] ? 'p' + M.b[i] : '') + (r && r.line && r.line.includes(i) ? ' win' : ''); el.disabled = !!M.b[i] || M.over; });
  $('#m-msg').textContent = r ? (r.w === 'tie' ? g('tie') : r.w === 'X' ? g('win') : g('lose')) : M.busy ? g('cpuTurn') : g('yourTurn');
  $('#m-tally').innerHTML = `<div><b>${st.w}</b><span>${g('you')}</span></div><div><b>${st.d}</b><span>${g('draw')}</span></div><div><b>${st.l}</b><span>${g('cpu')}</span></div>`;
}
function endM(){
  const r = winner(M.b); if (!r || M.over) return !!r;
  M.over = true; const mk = M.n === 4 ? MK4 : MK, st = tally(mk);
  st[r.w === 'tie' ? 'd' : r.w === 'X' ? 'w' : 'l']++; store.set(mk, st);
  CY.gend({s: `${st.w} – ${st.d} – ${st.l}`, msg: `${r.w === 'tie' ? g('tie') : r.w === 'X' ? g('win') : g('lose')} ${g('you')} – ${g('draw')} – ${g('cpu')}.`, again: newM}); return true;
}
function cpuPlay(){
  M.busy = true; drawM();
  setTimeout(() => { if (!alive($('#ttt'))) return; M.b[cpuMove(M.b, M.lvl)] = 'O'; M.busy = false; endM(); drawM(); }, 380);
}
function newM(){ M.b = Array(M.n === 4 ? 16 : 9).fill(''); M.over = false; M.busy = false; gridM(); drawM(); if (M.first === 'cpu') cpuPlay(); }
function gridM(){
  const t = $('#ttt'); if (!t || t.children.length === M.b.length) return;
  t.classList.toggle('t4', M.n === 4); t.setAttribute('aria-label', g(M.n === 4 ? 'mBoard4' : 'mBoard'));
  t.innerHTML = M.b.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('');
  const o = $('#m-lv option[value="dur"]'); if (o) o.textContent = M.n === 4 ? g('hard4') : g('lvs')[2][1];
}
function initMorpion(){
  $('#ttt').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b || M.over || M.busy || M.b[b.dataset.i]) return; M.b[b.dataset.i] = 'X'; if (!endM()) cpuPlay(); drawM(); });
  $('#m-lv').addEventListener('change', e => { M.lvl = e.target.value; newM(); });
  $('#m-first').addEventListener('change', e => { M.first = e.target.value; newM(); });
  $('#m-grid').addEventListener('change', e => { M.n = e.target.value === '4' ? 4 : 3; newM(); });
  if (M.n === 4){ const o = $('#m-lv option[value="dur"]'); if (o) o.textContent = g('hard4'); }
  $('#m-new').addEventListener('click', newM);
  newM();
}

/* Serpent de données : prototype phase 2, dans game-serpent.js (chargé seulement sur sa route). */

/* =================== Casse-code =================== */
const CK = 'cyber-cassecode', CK5 = 'cyber-cassecode-5';
let C = null, CN = 4;
function newCode(n = 4){ const d = [...'0123456789'].sort(() => Math.random() - 0.5); return d.slice(0, n).join(''); }
function viewCode(){
  return page('cT', 'cL', 'jeu-code', `<div class="tool"><div class="panelbox"><p class="c-len"><label>${g('len')} <select id="c-len">${g('lens').map(([k, v]) => `<option value="${k}"${+k === CN ? ' selected' : ''}>${v}</option>`).join('')}</select></label></p><form id="c-form" class="code-form"><label>${g('guess')}<input id="c-in" inputmode="numeric" maxlength="${CN}" autocomplete="off" pattern="[0-9]{${CN}}"></label><button type="submit">${g('try')}</button></form>
   <div class="keypad" id="c-pad">${[1,2,3,4,5,6,7,8,9,'⌫',0,'↵'].map(k => `<button type="button" data-k="${k}"${k === '⌫' ? ` aria-label="${g('kDel')}"` : k === '↵' ? ` aria-label="${g('kOk')}"` : ''}>${k}</button>`).join('')}</div>
   <p class="g-msg" id="c-msg" aria-live="polite"></p></div>
   <div class="panelbox"><div class="tally"><div><b id="c-left">8</b><span>${g('tries')}</span></div><div><b id="c-best">${rec(store.get(CN === 5 ? CK5 : CK, null), '–')}</b><span>${g('best')}</span></div></div><ol class="hist" id="c-hist"></ol><p class="note">${g('tip')}</p><div class="btns"><button type="button" class="alt" id="c-new">${g('again')}</button></div></div></div>`);
}
function drawC(){
  $('#c-left').textContent = C.max - C.h.length;
  $('#c-hist').innerHTML = C.h.map(([q, b, m]) => `<li><span class="mono">${q.split('').map(d => `<i>${d}</i>`).join('')}</span><span class="pill c1">${b} ${g('good')}</span><span class="pill c2">${m} ${g('mis')}</span></li>`).join('');
}
function tryC(){
  const q = $('#c-in').value.trim();
  if (C.over) return;
  const n = C.n, K = n === 5 ? CK5 : CK;
  if (!(n === 5 ? /^\d{5}$/ : /^\d{4}$/).test(q) || new Set(q).size !== n){ $('#c-msg').textContent = g(n === 5 ? 'bad5' : 'bad4'); return; }
  let b = 0, m = 0; [...q].forEach((d, i) => { if (C.code[i] === d) b++; else if (C.code.includes(d)) m++; });
  C.h.push([q, b, m]); $('#c-in').value = '';
  if (b === n){ C.over = true; const best = rec(store.get(K, null), null); if (!best || C.h.length < best) store.set(K, C.h.length); $('#c-best').textContent = rec(store.get(K, null), '–'); $('#c-msg').textContent = g('found')(C.h.length); CY.gend({s: C.h.length, n: C.max, msg: g('found')(C.h.length), again: newC}); }
  else if (C.h.length >= C.max){ C.over = true; $('#c-msg').textContent = g('lost')(C.code); CY.gend({s: '–', msg: g('lost')(C.code), again: newC}); }
  else $('#c-msg').textContent = '';
  drawC();
}
function newC(){ C = {code: newCode(CN), h: [], over: false, n: CN, max: CN === 5 ? 10 : 8}; $('#c-msg').textContent = ''; $('#c-in').value = ''; drawC(); }
function initCode(){
  $('#c-form').addEventListener('submit', e => { e.preventDefault(); tryC(); });
  $('#c-pad').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, inp = $('#c-in');
    if (k === '⌫') inp.value = inp.value.slice(0, -1); else if (k === '↵') tryC(); else if (inp.value.length < C.n) inp.value += k; });
  $('#c-len').addEventListener('change', e => { CN = e.target.value === '5' ? 5 : 4; const inp = $('#c-in'); inp.maxLength = CN; inp.pattern = `[0-9]{${CN}}`; $('#c-best').textContent = rec(store.get(CN === 5 ? CK5 : CK, null), '–'); newC(); });
  $('#c-new').addEventListener('click', newC);
  newC();
}

/* =================== Mémoire =================== */
const OK_ = 'cyber-memoire', OKC = 'cyber-memoire-chrono', LIM = 60, SYM = ['outil-mdp','jeu-attaque','email','inject','norme','star','histoire-chiffrement','jeu-code'];
let O = null, OM = 'classique';
const bestO = () => OM === 'chrono' ? (b => b == null ? '–' : b + ' s')(rec(store.get(OKC, null), null)) : rec(store.get(OK_, null), '–');
function viewMemo(){
  return page('oT', 'oL', 'jeu-memoire', `<div class="memo-top tally"><div><b id="o-mv">0</b><span>${g('moves')}</span></div><div><b id="o-tm">0 s</b><span>${g('time')}</span></div><div><b id="o-best">${bestO()}</b><span>${g('best')}</span></div><button type="button" class="alt" id="o-new">${g('again')}</button></div>
  <p class="o-modes"><label>${g('mode')} <select id="o-mode">${g('modes').map(([k, v]) => `<option value="${k}"${k === OM ? ' selected' : ''}>${v}</option>`).join('')}</select></label></p>
  <div class="memo" id="memo"></div><p class="g-msg" id="o-msg" aria-live="polite"></p>`);
}
function newO(){
  O = {cards: [...SYM, ...SYM].sort(() => Math.random() - 0.5), open: [], done: new Set(), moves: 0, t0: 0, lock: false, mode: OM};
  $('#memo').innerHTML = O.cards.map((k, i) => `<button type="button" class="mc" data-i="${i}" aria-label="${g('hidden')(i + 1)}"><span class="mc-in"><span class="f back" aria-hidden="true">?</span><span class="f face">${svgi(k)}<small>${esc(g('names')[k])}</small></span></span></button>`).join('');
  $('#o-mv').textContent = 0; $('#o-tm').textContent = O.mode === 'chrono' ? LIM + ' s' : '0 s'; $('#o-msg').textContent = '';
  clockO();
}
function clockO(){ const el = $('#o-tm'); if (!alive(el) || !O) return;
  if (O.mode === 'chrono'){ if (O.t0 && !O.over && O.done.size < SYM.length * 2){ const r = Math.max(0, LIM - Math.floor((Date.now() - O.t0) / 1000)); el.textContent = r + ' s'; if (r <= 0) upO(); } }
  else if (O.t0 && O.done.size < SYM.length * 2) el.textContent = Math.round((Date.now() - O.t0) / 1000) + ' s';
  setTimeout(clockO, 500); }
function upO(){ O.over = true; O.lock = true; const n = O.done.size / 2; $('#o-msg').textContent = g('timeUp')(n); CY.gend({s: `${n} / 8`, msg: g('timeUp')(n), again: newO}); }
function initMemo(){
  $('#o-new').addEventListener('click', newO);
  $('#o-mode').addEventListener('change', e => { OM = e.target.value === 'chrono' ? 'chrono' : 'classique'; $('#o-best').textContent = bestO(); newO(); });
  $('#memo').addEventListener('click', e => {
    const b = e.target.closest('.mc'); if (!b || O.lock || O.over) return; const i = +b.dataset.i;
    if (O.done.has(i) || O.open.includes(i)) return;
    if (!O.t0) O.t0 = Date.now();
    b.classList.add('up'); b.setAttribute('aria-label', g('names')[O.cards[i]]); O.open.push(i);
    if (O.open.length < 2) return;
    O.moves++; $('#o-mv').textContent = O.moves;
    const [a, c] = O.open;
    if (O.cards[a] === O.cards[c]){ O.done.add(a); O.done.add(c); O.open = []; document.querySelectorAll(`.mc[data-i="${a}"],.mc[data-i="${c}"]`).forEach(x => x.classList.add('ok'));
      if (O.done.size === O.cards.length && O.mode === 'chrono'){ const s = Math.round((Date.now() - O.t0) / 1000), best = rec(store.get(OKC, null), null); O.over = true; if (best == null || s < best) store.set(OKC, s); $('#o-tm').textContent = Math.max(0, LIM - s) + ' s'; $('#o-msg').textContent = g('doneC')(s); CY.gend({s: `${s} s`, msg: g('doneC')(s), again: newO}); const ob = $('#o-best'); if (ob) ob.textContent = bestO(); }
      else if (O.done.size === O.cards.length){ const s = Math.round((Date.now() - O.t0) / 1000); $('#o-msg').textContent = g('done')(O.moves, s); CY.gend({s: `${O.moves} ${g('moves').toLowerCase()}`, msg: g('done')(O.moves, s), again: newO}); const best = rec(store.get(OK_, null), null); if (!best || O.moves < best) store.set(OK_, O.moves); const ob = $('#o-best'); if (ob) ob.textContent = rec(store.get(OK_, null), '–'); } }
    else { O.lock = true; setTimeout(() => { document.querySelectorAll(`.mc[data-i="${a}"],.mc[data-i="${c}"]`).forEach(x => { x.classList.remove('up'); x.setAttribute('aria-label', g('hidden')(+x.dataset.i + 1)); }); O.open = []; O.lock = false; }, 800); }
  });
  newO();
}

CY.route('jeu-morpion', viewMorpion, initMorpion);
CY.route('jeu-code', viewCode, initCode);
CY.route('jeu-memoire', viewMemo, initMemo);
}

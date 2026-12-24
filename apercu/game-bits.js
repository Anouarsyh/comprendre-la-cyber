/* =========================================================
   Jeu de détente : Bits à bits.
   Un nombre cible s'affiche en décimal : le joueur bascule
   huit interrupteurs (128 64 32 16 8 4 2 1) pour l'écrire
   en binaire. Mode Zen (sans chrono) ou Chrono (60 s), record
   local. Jeu original, sans dépendance, rien n'est envoyé.
   ========================================================= */
{
const {$, store, head} = CY;
const L = () => CY.LANG;
const BK = 'cyber-bits', DUR = 60, W = [128, 64, 32, 16, 8, 4, 2, 1];
const T = {
 fr: {
  back:'← Tous les jeux', kK:'Détente', kT:'Bits à bits',
  kL:'Un nombre cible s’affiche en décimal : basculez les huit interrupteurs pour écrire le même nombre en binaire. Le mode Zen se joue sans chrono, le mode Chrono vous laisse 60 secondes pour battre votre record.',
  mode:'Mode', modes:[['zen','Zen : sans chrono'],['chrono','Chrono : 60 secondes']], again:'Nouvelle partie',
  target:'Cible', value:'Valeur', solved:'Trouvées', time:'Temps', best:'Record chrono', noTime:'Sans limite',
  board:'Les huit bits, du poids fort au poids faible', state:on => on ? 'allumé' : 'éteint', bit:(w, on) => `Bit ${w}, ${on ? 'allumé' : 'éteint'}`,
  keys:'Clavier : Tab pour passer d’un bit à l’autre, Espace ou Entrée pour le basculer. Quand le jeu a le focus, les touches 1 à 8 basculent aussi les bits de gauche à droite.',
  edu:'Le saviez-vous ? Une adresse IPv4 comme 192.168.1.10 est faite de quatre octets comme celui-ci : 8 bits chacun, donc un nombre de 0 à 255. L’hexadécimal (0x…) regroupe les bits par quatre.',
  zen:n => `Mode Zen, sans chrono. Cible : ${n}.`,
  chrono:n => `Mode Chrono : 60 secondes, le chrono démarre au premier bit basculé. Cible : ${n}.`,
  go:'Chrono lancé : 60 secondes.',
  ok:(n, b, nx) => `Trouvé : ${n} s’écrit ${b}. Cible suivante : ${nx}.`,
  left:s => `Plus que ${s} secondes.`,
  over:(n, rec) => `Temps écoulé : ${n} cible${n > 1 ? 's' : ''} trouvée${n > 1 ? 's' : ''}.${rec ? ' Nouveau record !' : ''}`
 },
 en: {
  back:'← All games', kK:'Just for fun', kT:'Bit by bit',
  kL:'A target number appears in decimal: flip the eight switches to write the same number in binary. Zen mode has no clock, while Chrono mode gives you 60 seconds to beat your record.',
  mode:'Mode', modes:[['zen','Zen: no clock'],['chrono','Chrono: 60 seconds']], again:'New game',
  target:'Target', value:'Value', solved:'Solved', time:'Time', best:'Chrono record', noTime:'No limit',
  board:'The eight bits, from most to least significant', state:on => on ? 'on' : 'off', bit:(w, on) => `Bit ${w}, ${on ? 'on' : 'off'}`,
  keys:'Keyboard: Tab moves from one bit to the next, Space or Enter flips it. When the game has focus, keys 1 to 8 also flip the bits from left to right.',
  edu:'Did you know? An IPv4 address such as 192.168.1.10 is made of four bytes like this one: 8 bits each, so a number from 0 to 255. Hexadecimal (0x…) groups the bits by four.',
  zen:n => `Zen mode, no clock. Target: ${n}.`,
  chrono:n => `Chrono mode: 60 seconds, the clock starts at your first flip. Target: ${n}.`,
  go:'Clock started: 60 seconds.',
  ok:(n, b, nx) => `Solved: ${n} is ${b} in binary. Next target: ${nx}.`,
  left:s => `${s} seconds left.`,
  over:(n, rec) => `Time is up: ${n} target${n > 1 ? 's' : ''} solved.${rec ? ' New record!' : ''}`
 }
};
const g = k => T[L()][k];
const page = body => head(g('kK'), g('kT'), g('kL'), 'jeu-bits') + `<div class="wrap game-wrap" style="padding-bottom:56px"><p><a class="back" href="#jeux">${g('back')}</a></p>${body}</div>`;
const bin = n => n.toString(2).padStart(8, '0').replace(/^(\d{4})/, '$1 ');
const hex = n => '0x' + n.toString(16).toUpperCase().padStart(2, '0');

/* game state: kept across a language switch, reset when the player comes back from another page */
let B = null, prevRoute = '';
/* Chrono starts with small numbers and grows every 3 targets: 4 bits, then 5, 6, 7 and all 8 */
const maxFor = () => B.mode === 'chrono' ? [15, 31, 63, 127, 255][Math.min(4, Math.floor(B.solved / 3))] : 255;
function pick(avoid){ const m = maxFor(); let n; do { n = 1 + Math.floor(Math.random() * m); } while (n === avoid && m > 1); return n; }
function stop(){ if (!B) return; clearInterval(B.iv); clearTimeout(B.to); B.iv = B.to = 0; B.run = false; }
function reset(mode){
  stop();
  B = {mode: mode || (B && B.mode) || 'zen', v: 0, solved: 0, run: false, over: false, lock: false, end: 0, left: DUR, said: DUR, iv: 0, to: 0, rec: false};
  B.target = pick(0); B.msg = () => g(B.mode)(B.target);
}

function view(){
  const sel = T[L()].modes.map(([k, x]) => `<option value="${k}"${B && B.mode === k ? ' selected' : ''}>${x}</option>`).join('');
  return page(`<div class="bits-game" id="bits" tabindex="-1">
  <div class="panelbox bits-top"><div class="bits-bar"><label>${g('mode')}<select id="bits-mode">${sel}</select></label><button type="button" class="alt" id="bits-new">${g('again')}</button></div>
   <div class="tally bits-hud"><div><b id="bits-solved">0</b><span>${g('solved')}</span></div><div class="bits-time" id="bits-tbox"><b id="bits-time">–</b><span>${g('time')}</span></div><div><b id="bits-best">0</b><span>${g('best')}</span></div></div></div>
  <div class="panelbox bits-play">
   <div class="bits-eq"><div class="bits-num bits-tg"><span>${g('target')}</span><b id="bits-target">0</b></div><span class="bits-sign" id="bits-sign" aria-hidden="true">≠</span><div class="bits-num bits-cur"><span>${g('value')}</span><b id="bits-val">0</b><small class="mono" id="bits-hex">0x00</small></div></div>
   <div class="bits-board" id="bits-board" role="group" aria-label="${g('board')}" aria-describedby="bits-keys">${W.map((w, i) => `<button type="button" class="bit" data-i="${i}" aria-pressed="false" aria-keyshortcuts="${i + 1}" aria-label="${g('bit')(w, false)}"><span class="bit-w" aria-hidden="true">${w}</span><span class="bit-sw" aria-hidden="true"></span><span class="bit-v" aria-hidden="true">0</span></button>`).join('')}</div>
   <p class="g-msg bits-msg" id="bits-msg" role="status" aria-live="polite"></p>
   <p class="note" id="bits-keys">${g('keys')}</p></div>
  <p class="note bits-edu">${g('edu')}</p></div>`);
}

function draw(){
  if (!$('#bits')) return;
  const on = i => !!(B.v & W[i]);
  document.querySelectorAll('#bits-board .bit').forEach((b, i) => {
    const s = on(i);
    b.setAttribute('aria-pressed', s); b.setAttribute('aria-label', g('bit')(W[i], s));
    b.querySelector('.bit-v').textContent = s ? 1 : 0;
    b.disabled = B.over;
  });
  $('#bits-target').textContent = B.target;
  $('#bits-val').textContent = B.v;
  $('#bits-hex').textContent = hex(B.v);
  $('#bits-sign').textContent = B.v === B.target ? '=' : '≠';
  $('#bits-board').classList.toggle('ok', B.lock);
  $('#bits-solved').textContent = B.solved;
  $('#bits-best').textContent = store.get(BK, 0);
  const tb = $('#bits-time');
  if (B.mode === 'zen'){ tb.textContent = '∞'; tb.title = g('noTime'); }
  else { tb.textContent = B.left + ' s'; tb.removeAttribute('title'); }
  $('#bits-tbox').classList.toggle('low', B.mode === 'chrono' && B.run && B.left <= 10);
}
function say(txt){ const m = $('#bits-msg'); if (m) m.textContent = txt; }

function tick(){
  if (!B || !B.run) return;
  if (!$('#bits')){ stop(); return; }
  B.left = Math.max(0, Math.ceil((B.end - Date.now()) / 1000));
  if (B.left <= 0){ finish(); return; }
  /* one announcement every 10 seconds, never more */
  if (B.left % 10 === 0 && B.left < B.said){ B.said = B.left; say(g('left')(B.left)); }
  const tb = $('#bits-time'); if (tb){ tb.textContent = B.left + ' s'; $('#bits-tbox').classList.toggle('low', B.left <= 10); }
}
function startClock(){
  B.run = true; B.end = Date.now() + DUR * 1000; B.left = DUR; B.said = DUR;
  clearInterval(B.iv); B.iv = setInterval(tick, 250);
  B.msg = () => g('go'); say(B.msg());
}
function finish(){
  const best = store.get(BK, 0);
  stop(); B.over = true; B.left = 0; B.lock = false;
  B.rec = B.solved > best; if (B.rec) store.set(BK, B.solved);
  const had = document.activeElement && document.activeElement.closest && document.activeElement.closest('#bits-board');
  draw();
  B.msg = () => g('over')(B.solved, B.rec); say(B.msg());
  if (had){ const n = $('#bits-new'); if (n) n.focus(); }
}
function flip(i){
  if (!B || B.over || B.lock || !(i >= 0 && i < 8)) return;
  if (B.mode === 'chrono' && !B.run) startClock();
  B.v ^= W[i];
  if (B.v === B.target){
    B.solved++; B.lock = true;
    const done = B.target, nx = pick(done);
    B.msg = () => g('ok')(done, bin(done), nx); say(B.msg());
    draw();
    clearTimeout(B.to);
    B.to = setTimeout(() => { B.to = 0; if (!$('#bits') || B.over) return; B.target = nx; B.v = 0; B.lock = false; draw(); }, 600);
    return;
  }
  draw();
}

function init(){
  if (prevRoute !== 'jeu-bits' || !B) reset();
  const box = $('#bits');
  box.addEventListener('click', e => {
    const b = e.target.closest('.bit'); if (b){ flip(+b.dataset.i); return; }
    if (e.target.closest('#bits-new')){ reset(B.mode); draw(); say(B.msg()); }
  });
  $('#bits-mode').addEventListener('change', e => { reset(e.target.value === 'chrono' ? 'chrono' : 'zen'); draw(); say(B.msg()); });
  /* keys 1 to 8 flip the bits from left to right while focus is inside the game, except in the mode menu */
  box.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (!/^[1-8]$/.test(e.key) || (e.target.closest && e.target.closest('select, input, textarea'))) return;
    e.preventDefault(); flip(+e.key - 1);
  });
  draw(); say(B.msg());
}
/* the router redraws the page after a language switch: the game goes on; any other route stops the clock */
CY.hooks.push(h => { if (h !== 'jeu-bits') stop(); prevRoute = h; });
CY.route('jeu-bits', view, init);
}

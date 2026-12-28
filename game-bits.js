/* =========================================================
   Jeu de détente : Bits à bits.
   Un nombre cible s'affiche en décimal : le joueur bascule
   huit interrupteurs (128 64 32 16 8 4 2 1) pour l'écrire
   en binaire. Mode Zen (sans chrono) ou Chrono (60 s), record
   local. Jeu original, sans dépendance, rien n'est envoyé.
   Phase 6 (renforts) : exercice « Masque de sous-réseau » en plus
   (adresse IPv4 privée fictive, préfixe /8 à /30, masque à régler,
   puis adresse réseau ou nombre de machines), record à part
   (cyber-bits-masque). L'exercice d'origine, ses modes, son tirage
   et son record sont inchangés.
   ========================================================= */
{
const {$, store} = CY;
const L = () => CY.LANG;
const BK = 'cyber-bits', DUR = 60, W = [128, 64, 32, 16, 8, 4, 2, 1];
const NK = 'cyber-bits-masque', NN = 5;   /* phase 6 : subnet mask exercise, its own record */
const T = {
 fr: {
  kT:'Bits à bits',
  kL:'Basculez les huit interrupteurs pour écrire en binaire le nombre affiché. Le mode Zen se joue sans chrono, le mode Chrono en 60 secondes.',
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
  over:(n, rec) => `Temps écoulé : ${n} cible${n > 1 ? 's' : ''} trouvée${n > 1 ? 's' : ''}.${rec ? ' Nouveau record !' : ''}`,
  kind:'Exercice', kinds:[['octet','Un octet en binaire'],['masque','Masque de sous-réseau']],
  nEx:'Exercice', nSc:'Score', nBest:'Record masque',
  nIntro:'Une adresse IPv4 privée et fictive, son préfixe, et la frontière entre la partie réseau et la partie machine. Réglez d’abord le masque, puis répondez à la question. Cinq exercices par série.',
  nAddr:'Adresse', nPre:(p, h) => `Préfixe /${p} : les ${p} premiers bits forment la partie réseau, les ${h} autres la partie machine.`,
  nNet:p => `Partie réseau : ${p} bits`, nHost:h => `Partie machine : ${h} bits`,
  nRowA:'Adresse', nRowM:'Masque',
  nBoard:o => `Les huit bits du ${['premier', 'deuxième', 'troisième', 'quatrième'][o]} octet du masque, du poids fort au poids faible`,
  nBit:(w, on) => `Bit ${w} du masque, ${on ? 'allumé' : 'éteint'}`,
  nSet:(p, o) => `Réglez le masque /${p} : les octets entiers sont déjà réglés (255 pour la partie réseau, 0 pour la partie machine). Allumez dans le ${['premier', 'deuxième', 'troisième', 'quatrième'][o]} octet les bits qui appartiennent encore à la partie réseau.`,
  nMask:(m, ok) => `Masque : ${m}${ok ? ', juste.' : '.'}`,
  nMaskOk:(p, m) => `Masque /${p} réglé : ${m}.`,
  nQNet:'Quelle est l’adresse réseau ?', nQHosts:'Combien d’adresses ce réseau offre-t-il aux machines ?',
  nGood:'Bonne réponse.', nBad:r => `Pas tout à fait : la bonne réponse est ${r}.`,
  nExNet:(a, m, n, p, h, b) => `Adresse réseau : on garde les ${p} bits de la partie réseau et on met les ${h} bits de la partie machine à 0. C’est un ET logique entre l’adresse et le masque : ${a} ET ${m} = ${n}. La dernière adresse de ce réseau, ${b}, est l’adresse de diffusion.`,
  nExHosts:(p, h, t, u, n, b) => `Partie machine : 32 − ${p} = ${h} bits, soit 2 puissance ${h} = ${t} adresses. On en retire deux, l’adresse réseau (${n}) et l’adresse de diffusion (${b}) : il reste ${u} adresses utilisables pour des machines.`,
  nPts:p => `+${p} points.`,
  nNext:'Exercice suivant', nSee:'Voir le résultat',
  nEnd:(s, m, rec) => `Série terminée : ${s} points sur ${m}.${rec ? ' Nouveau record !' : ''}`,
  nScope:'Préfixes de /8 à /30 seulement : /31 (liaison point à point entre deux équipements) et /32 (une seule adresse) suivent d’autres règles et ne sont pas proposés ici.',
  nEdu:'Les adresses de cet exercice sont fictives et privées : elles sont tirées au hasard dans les blocs 10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16, réservés aux réseaux internes (RFC 1918) et non acheminés sur Internet. Savoir lire un préfixe aide à comprendre une règle de pare-feu comme « autoriser 192.168.10.0/24 ».',
  nKeys:'Clavier : Tab pour passer d’un bit à l’autre, Espace ou Entrée pour le basculer ; les touches 1 à 8 basculent aussi les bits de l’octet à régler.'
 },
 get en(){ const x = CY.ENG && CY.ENG.bits; return x && x.T || this.fr; }
};
const g = k => T[L()][k];
/* lot F7 : gabarit unique des jeux (v2/jeu.js) */
const page = body => CY.gpage('jeu-bits', g('kT'), g('kL'), `<div class="wrap game-wrap">${body}</div>`);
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
  <div class="panelbox bits-top"><div class="bits-bar"><label class="bits-kind">${g('kind')}<select id="bits-kind">${g('kinds').map(([k, x]) => `<option value="${k}"${KIND === k ? ' selected' : ''}>${x}</option>`).join('')}</select></label><label>${g('mode')}<select id="bits-mode">${sel}</select></label><button type="button" class="alt" id="bits-new">${g('again')}</button></div>
   <div class="tally bits-hud"><div><b id="bits-solved">0</b><span>${g('solved')}</span></div><div class="bits-time" id="bits-tbox"><b id="bits-time">–</b><span>${g('time')}</span></div><div><b id="bits-best">0</b><span>${g('best')}</span></div></div></div>
  <div class="panelbox bits-play">
   <div class="bits-eq"><div class="bits-num bits-tg"><span>${g('target')}</span><b id="bits-target">0</b></div><span class="bits-sign" id="bits-sign" aria-hidden="true">≠</span><div class="bits-num bits-cur"><span>${g('value')}</span><b id="bits-val">0</b><small class="mono" id="bits-hex">0x00</small></div></div>
   <div class="bits-board" id="bits-board" role="group" aria-label="${g('board')}" aria-describedby="bits-keys">${W.map((w, i) => `<button type="button" class="bit" data-i="${i}" aria-pressed="false" aria-keyshortcuts="${i + 1}" aria-label="${g('bit')(w, false)}"><span class="bit-w" aria-hidden="true">${w}</span><span class="bit-sw" aria-hidden="true"></span><span class="bit-v" aria-hidden="true">0</span></button>`).join('')}</div>
   <p class="g-msg bits-msg" id="bits-msg" role="status" aria-live="polite"></p>
   <p class="note" id="bits-keys">${g('keys')}</p></div>
  <p class="note bits-edu">${g('edu')}</p>
  <div class="bits-net" id="bits-net" hidden></div></div>`);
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
  CY.gend({s: B.solved, msg: g('over')(B.solved, B.rec), again: '#bits-new'});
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

/* ---------- phase 6 : subnet mask exercise ----------
   A fictitious private IPv4 address (RFC 1918 blocks only, the prefix never shorter than its block, so every address shown stays private),
   a prefix /8 to /30, the bar between network and host parts; the player sets the mask octet where the border falls, then answers. */
let KIND = 'octet', N = null;
const BLOCKS = [[0x0A000000, 8], [0xAC100000, 12], [0xC0A80000, 16]];
const maskOf = p => p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0;
const ip = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
const nfmt = n => n.toLocaleString(L() === 'en' ? 'en-GB' : 'fr-FR');
const pop = n => { let c = 0; for (; n; n >>>= 1) c += n & 1; return c; };
const nbest = () => { const b = +store.get(NK, 0); return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function exercise(qn){
  const [base, bp] = BLOCKS[Math.floor(Math.random() * 3)], p = bp + Math.floor(Math.random() * (31 - bp)), hm = ~maskOf(p) >>> 0;
  let a; do { a = (base | (Math.floor(Math.random() * 4294967296) & ~maskOf(bp))) >>> 0; } while ((a & hm) === 0 || (a & hm) === hm);
  const o = p % 8 ? Math.floor(p / 8) : p / 8 - 1, m = maskOf(p), net = (a & m) >>> 0, bc = (net | hm) >>> 0, h = 32 - p;
  const tgt = (m >>> (24 - 8 * o)) & 255;
  let opts;
  if (qn === 'net'){
    const c = [a, bc, (a & 0xFFFFFF00) >>> 0, ...[1, -1, 2, -2, 3, -3, 8, -8].map(d => p + d).filter(q => q >= bp && q <= 30).map(q => (a & maskOf(q)) >>> 0)];
    const d = []; for (const x of c) if (x !== net && !d.includes(x) && d.length < 3) d.push(x);
    opts = shuffle([net, ...d]).map(x => ({v: ip(x), ok: x === net}));
  } else {
    const t = 2 ** h;
    opts = shuffle([t - 2, t, t - 1, 2 * t - 2]).map(x => ({v: nfmt(x), n: x, ok: x === t - 2}));
  }
  return {a, p, bp, o, m, net, bc, h, tgt, oct: 0, flips: 0, q: qn, opts, step: 'mask', pick: -1, pts: 0};
}
function nreset(){
  const first = Math.random() < .5 ? 'net' : 'hosts';
  N = {i: 0, score: 0, over: false, rec: false, ex: null, first};
  N.ex = exercise(first);
}
const qOf = i => (i % 2 === 0) === (N.first === 'net') ? 'net' : 'hosts';
/* whole network bytes before the border byte (none when the border is in the first byte: a shift by 32 would do nothing in JS), then the byte being set */
const curMask = () => { const e = N.ex, hi = e.o ? ((e.m >>> (32 - 8 * e.o)) << (32 - 8 * e.o)) >>> 0 : 0; return (hi | (e.oct << (24 - 8 * e.o))) >>> 0; };
/* a 4 x 8 strip of bits (decorative: the address, the mask and the border are also given in text) */
function strip(n, p, cls){
  return `<span class="nb-row ${cls}">${[0, 1, 2, 3].map(o => `<span class="nb-o">${[...Array(8)].map((_, j) => { const i = 8 * o + j, on = (n >>> (31 - i)) & 1; return `<i class="${i < p ? 'n' : 'h'}${on ? ' on' : ''}${i === p ? ' cut' : ''}">${on}</i>`; }).join('')}</span>`).join('')}</span>`;
}
function nview(){
  const box = $('#bits-net'); if (!box || !N) return;
  if (N.over){ nend(box); return; }
  const e = N.ex, okMask = e.oct === e.tgt;
  box.innerHTML = `<div class="panelbox bits-top"><div class="tally bits-hud nb-hud"><div><b>${N.i + 1}/${NN}</b><span>${g('nEx')}</span></div><div><b id="nb-sc">${N.score}</b><span>${g('nSc')}</span></div><div><b>${nbest() || '–'}</b><span>${g('nBest')}</span></div></div></div>
  <div class="panelbox bits-play nb-play">
   <p class="note nb-intro">${g('nIntro')}</p>
   <div class="bits-num bits-tg nb-ip"><span>${g('nAddr')}</span><b class="mono">${ip(e.a)}<small>/${e.p}</small></b></div>
   <p class="nb-pre">${g('nPre')(e.p, e.h)}</p>
   <div class="nb-map" aria-hidden="true">
    <span class="nb-lb">${g('nRowA')}</span>${strip(e.a, e.p, 'nb-a')}
    <span class="nb-lb">${g('nRowM')}</span>${strip(curMask(), e.p, 'nb-m' + (okMask ? ' ok' : ''))}
    <span></span><span class="nb-leg"><span class="nb-ln" style="flex-grow:${e.p}">${g('nNet')(e.p)}</span><span class="nb-lh" style="flex-grow:${e.h}">${g('nHost')(e.h)}</span></span>
   </div>
   <p class="nb-set" id="nb-set">${g('nSet')(e.p, e.o)}</p>
   <div class="bits-board nb-board${okMask ? ' ok' : ''}" id="nb-board" role="group" aria-label="${g('nBoard')(e.o)}" aria-describedby="nb-set">${W.map((w, i) => { const on = !!(e.oct & w); return `<button type="button" class="bit" data-n="${i}" aria-pressed="${on}" aria-keyshortcuts="${i + 1}" aria-label="${g('nBit')(w, on)}"${e.step !== 'mask' ? ' disabled' : ''}><span class="bit-w" aria-hidden="true">${w}</span><span class="bit-sw" aria-hidden="true"></span><span class="bit-v" aria-hidden="true">${on ? 1 : 0}</span></button>`; }).join('')}</div>
   <p class="mono nb-mask" id="nb-mask" aria-live="polite">${g('nMask')(ip(curMask()), okMask)}</p>
   <div id="nb-q"${e.step === 'mask' ? ' hidden' : ''}>${nq()}</div>
   <p class="g-msg bits-msg" id="nb-msg" role="status" aria-live="polite"></p>
   <p class="note">${g('nKeys')}</p>
   <p class="note nb-scope">${g('nScope')}</p></div>
  <p class="note bits-edu">${g('nEdu')}</p>`;
}
function nq(){
  const e = N.ex, done = e.step === 'done';
  return `<h3 class="nb-qh" id="nb-qh" tabindex="-1">${e.q === 'net' ? g('nQNet') : g('nQHosts')}</h3>
   <div class="nb-opts" role="group" aria-labelledby="nb-qh">${e.opts.map((o, i) => `<button type="button" class="alt nb-opt${done && o.ok ? ' good' : ''}${done && i === e.pick && !o.ok ? ' bad' : ''}" data-o="${i}"${done ? ' disabled' : ''}${done && i === e.pick ? ' aria-current="true"' : ''}><span class="mono">${o.v}</span></button>`).join('')}</div>
   ${done ? `<div class="result nb-res"><p class="fb nb-fb ${e.opts[e.pick].ok ? 'ok' : 'ko'}"><b>${e.opts[e.pick].ok ? g('nGood') : g('nBad')(e.opts.find(o => o.ok).v)}</b> ${g('nPts')(e.pts)}</p><p class="nb-ex">${nexpl()}</p>
   <p><button type="button" class="glowb" id="nb-next">${N.i + 1 >= NN ? g('nSee') : g('nNext')} →</button></p></div>` : ''}`;
}
function nexpl(){
  const e = N.ex;
  return e.q === 'net' ? g('nExNet')(ip(e.a), ip(e.m), ip(e.net), e.p, e.h, ip(e.bc)) : g('nExHosts')(e.p, e.h, nfmt(2 ** e.h), nfmt(2 ** e.h - 2), ip(e.net), ip(e.bc));
}
function nend(box){
  box.innerHTML = `<div class="panelbox bits-top"><div class="tally bits-hud nb-hud"><div><b>${NN}/${NN}</b><span>${g('nEx')}</span></div><div><b id="nb-sc">${N.score}</b><span>${g('nSc')}</span></div><div><b>${nbest() || '–'}</b><span>${g('nBest')}</span></div></div></div>
  <div class="panelbox bits-play nb-play"><p class="g-msg bits-msg" id="nb-msg" role="status" aria-live="polite">${g('nEnd')(N.score, NN * 100, N.rec)}</p><p class="note nb-scope">${g('nScope')}</p></div>
  <p class="note bits-edu">${g('nEdu')}</p>`;
}
function nsay(t){ const m = $('#nb-msg'); if (m) m.textContent = t; }
function nflip(i){
  const e = N && !N.over && N.ex; if (!e || e.step !== 'mask' || !(i >= 0 && i < 8)) return;
  e.oct ^= W[i]; e.flips++;
  const b = document.querySelector(`#nb-board [data-n="${i}"]`), on = !!(e.oct & W[i]);
  if (b){ b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', g('nBit')(W[i], on)); b.querySelector('.bit-v').textContent = on ? 1 : 0; }
  const ok = e.oct === e.tgt, mr = document.querySelector('#bits-net .nb-m');
  if (mr) mr.outerHTML = strip(curMask(), e.p, 'nb-m' + (ok ? ' ok' : ''));
  $('#nb-mask').textContent = g('nMask')(ip(curMask()), ok);
  if (!ok) return;
  e.step = 'q';
  document.querySelectorAll('#nb-board .bit').forEach(x => { x.disabled = true; });
  $('#nb-board').classList.add('ok');
  const q = $('#nb-q'); q.hidden = false; q.innerHTML = nq();
  nsay(g('nMaskOk')(e.p, ip(e.m)) + ' ' + (e.q === 'net' ? g('nQNet') : g('nQHosts')));
  const f = q.querySelector('.nb-opt'); if (f) f.focus({preventScroll: true});
}
function nanswer(i){
  const e = N && !N.over && N.ex; if (!e || e.step !== 'q' || !e.opts[i]) return;
  e.pick = i; e.step = 'done';
  const extra = Math.max(0, e.flips - pop(e.tgt));
  e.pts = Math.max(20, 40 - 5 * extra) + (e.opts[i].ok ? 60 : 0);
  N.score += e.pts;
  const q = $('#nb-q'); q.innerHTML = nq();
  $('#nb-sc').textContent = N.score;
  nsay((e.opts[i].ok ? g('nGood') : g('nBad')(e.opts.find(o => o.ok).v)) + ' ' + g('nPts')(e.pts));
  const nx = $('#nb-next'); if (nx) nx.focus({preventScroll: true});
}
function nnext(){
  if (!N || N.over) return;
  N.i++;
  if (N.i >= NN){
    N.over = true; N.i = NN - 1;
    N.rec = N.score > nbest(); if (N.rec) store.set(NK, N.score);
    nview();
    CY.gend({s: N.score, n: NN * 100, msg: g('nEnd')(N.score, NN * 100, N.rec), again: '#bits-new'});
    const n = $('#bits-new'); if (n) n.focus({preventScroll: true});
    return;
  }
  N.ex = exercise(qOf(N.i));
  nview();
  const b = document.querySelector('#nb-board .bit'); if (b) b.focus({preventScroll: true});
}
/* shows one exercise or the other; the original game keeps its state, its clock stops while the mask exercise is shown */
function showKind(){
  const net = KIND === 'masque', box = $('#bits'); if (!box) return;
  const ml = $('#bits-mode') && $('#bits-mode').closest('label');
  if (ml) ml.hidden = net;
  box.querySelectorAll(':scope > .bits-top .bits-hud, :scope > .bits-play, :scope > .bits-edu').forEach(x => { x.hidden = net; });
  $('#bits-net').hidden = !net;
  if (net){ if (!N) nreset(); nview(); }
}

function init(){
  if (prevRoute !== 'jeu-bits' || !B) reset();
  const box = $('#bits');
  box.addEventListener('click', e => {
    if (e.target.closest('#bits-net')){ const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.n != null) nflip(+b.dataset.n); else if (b.dataset.o != null) nanswer(+b.dataset.o); else if (b.id === 'nb-next') nnext();
      return; }
    const b = e.target.closest('.bit'); if (b){ flip(+b.dataset.i); return; }
    if (e.target.closest('#bits-new')){ if (KIND === 'masque'){ nreset(); nview(); const f = document.querySelector('#nb-board .bit'); if (f) f.focus({preventScroll: true}); return; } reset(B.mode); draw(); say(B.msg()); }
  });
  $('#bits-kind').addEventListener('change', e => {
    KIND = e.target.value === 'masque' ? 'masque' : 'octet';
    if (KIND === 'masque'){ stop(); nreset(); } else { reset(B.mode); draw(); say(B.msg()); }
    showKind();
  });
  $('#bits-mode').addEventListener('change', e => { reset(e.target.value === 'chrono' ? 'chrono' : 'zen'); draw(); say(B.msg()); });
  /* keys 1 to 8 flip the bits from left to right while focus is inside the game, except in the mode menu */
  box.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (!/^[1-8]$/.test(e.key) || (e.target.closest && e.target.closest('select, input, textarea'))) return;
    e.preventDefault(); if (KIND === 'masque') nflip(+e.key - 1); else flip(+e.key - 1);
  });
  draw(); say(B.msg());
  if (KIND === 'masque') showKind();
}
/* the router redraws the page after a language switch: the game goes on; any other route stops the clock */
CY.hooks.push(h => { if (h !== 'jeu-bits'){ stop(); KIND = 'octet'; N = null; } prevRoute = h; });
CY.route('jeu-bits', view, init);
}

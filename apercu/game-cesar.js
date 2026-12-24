/* =========================================================
   Jeu de détente : « Roue de César ».
   Un conseil de sécurité est chiffré avec le code de César.
   Le joueur tourne la roue (deux alphabets concentriques)
   jusqu'à ce que le message devienne lisible. Manches de
   cinq messages, moins de tours = plus de points, record local.
   Jeu original, sans dépendance : tout reste dans le navigateur.
   ========================================================= */
{
const {$, esc, store} = CY;
const L = () => CY.LANG;
const BK = 'cyber-cesar';
const N = 5;                 /* messages per round */
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const STEP = 360 / 26;
const T = {
 fr: {
  t:'Roue de César',
  l:'Tournez la roue de César jusqu’à ce que le conseil de sécurité chiffré devienne lisible. Moins de tours, plus de points.',
  msg:'Message', score:'Score', turns:'Tours', best:'Record',
  cipher:'Message chiffré', plain:'Ce que vous lisez avec la roue',
  outer:'Extérieur : lettres chiffrées', inner:'Intérieur : lettres en clair',
  wheel:'Roue de chiffrement. Flèches gauche et droite pour tourner, Entrée pour lire le texte obtenu.',
  left:'Tourner la roue intérieure d’un cran vers la gauche', right:'Tourner la roue intérieure d’un cran vers la droite',
  shift:n => `Décalage actuel : ${n}`, shiftLive:n => `Décalage ${n}`,
  ok:'C’est lisible !', hint:'Indice (−30 points)', hintUsed:'Indice utilisé',
  hintTxt:(c, p) => `Indice : la lettre chiffrée « ${c} » se lit « ${p} ».`,
  notYet:'Pas encore lisible : continuez à tourner la roue (−15 points).',
  won:(p, k) => `Bravo, décalage ${k} trouvé : +${p} points.`,
  reads:t => `Le message : ${t}`,
  next:'Message suivant', see:'Voir le résultat', again:'Rejouer',
  endT:'Manche terminée', endS:(s, m) => `Votre score : ${s} sur ${m}.`, newBest:'Nouveau record !', bestIs:b => `Votre record : ${b}.`,
  edu:'Le code de César n’a que 25 clés : un ordinateur les essaie toutes en un instant, alors qu’un chiffrement moderne comme AES en compte tellement qu’aucune machine ne pourrait toutes les tester.',
  more:'Lire l’histoire du chiffrement', rules:'Chaque message rapporte jusqu’à 100 points, moins quelques points par tour superflu.'
 },
 get en(){ const x = CY.ENG && CY.ENG.cesar; return x && x.T || this.fr; }
};
/* Fifteen original security tips per language (accents are dropped before encryption; spaces and punctuation stay as they are). */
const MSG = {
 fr: [
  'Un mot de passe long vaut mieux qu’un compliqué',
  'Activez la double authentification partout',
  'Faites vos mises à jour sans tarder',
  'Une sauvegarde hors ligne sauve vos données',
  'Méfiez-vous des liens trop pressants',
  'Un compte, un mot de passe unique',
  'Verrouillez votre écran en partant',
  'Vérifiez l’expéditeur avant de cliquer',
  'Un gestionnaire de mots de passe vous simplifie la vie',
  'Ne partagez jamais un code reçu par SMS',
  'Testez vos sauvegardes avant d’en avoir besoin',
  'Le wifi public n’est pas votre ami',
  'Dans le doute, rappelez la personne directement',
  'Une clé USB trouvée ne se branche pas',
  'Moins de droits, moins de dégâts'
 ],
 get en(){ const x = CY.ENG && CY.ENG.cesar; return x && x.MSG || this.fr; }
};
const g = k => T[L()][k];
const page = body => CY.gpage('jeu-cesar', g('t'), g('l'), `<div class="wrap game-wrap cz-game">${body}</div>`);
const alive = el => el && document.body.contains(el);
const mod = (n, m = 26) => ((n % m) + m) % m;

/* ---------- cipher ---------- */
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const shiftText = (s, k) => norm(s).replace(/[A-Z]/g, c => A[mod(A.indexOf(c) + k)]);
const encrypt = (s, k) => shiftText(s, k);
const decrypt = (s, k) => shiftText(s, -k);

/* ---------- state ---------- */
let G = null;           /* {lang, picks:[{m, k}], i, total, rot, turns, hints, miss, solved, hint, gains:[]} */
let liveT = 0;
const best = () => { const b = +store.get(BK, 0); return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };
function newRound(){
  const pool = MSG[L()].map((m, i) => i).sort(() => Math.random() - 0.5).slice(0, N);
  G = {lang: L(), picks: pool.map(i => ({m: MSG[L()][i], k: 1 + Math.floor(Math.random() * 25)})), i: 0, gains: [], over: false};
  newMsg();
}
function newMsg(){ Object.assign(G, {rot: 0, turns: 0, hints: 0, miss: 0, solved: false, hint: null}); }
const cur = () => G.picks[G.i];
const sh = () => mod(G.rot);
const cipherText = () => encrypt(cur().m, cur().k);
const readText = () => decrypt(cipherText(), sh());
const total = () => G.gains.reduce((s, x) => s + x, 0);
const points = () => { const k = cur().k, excess = Math.max(0, G.turns - Math.min(k, 26 - k)); return Math.max(10, 100 - 6 * excess - 30 * G.hints - 15 * G.miss); };

/* ---------- wheel (SVG, decorative: the text equivalent is #cz-shift) ---------- */
function ringLetters(r, cls){
  return [...A].map((c, i) => { const a = i * STEP, rad = a * Math.PI / 180, x = (r * Math.sin(rad)).toFixed(2), y = (-r * Math.cos(rad)).toFixed(2);
    return `<text class="${cls}" data-c="${c}" x="${x}" y="${y}" transform="rotate(${a.toFixed(2)} ${x} ${y})" text-anchor="middle" dominant-baseline="central">${c}</text>`; }).join('');
}
function wheel(){
  const ticks = [...A].map((c, i) => { const rad = (i + .5) * STEP * Math.PI / 180, s = Math.sin(rad), co = Math.cos(rad);
    return `M${(108 * s).toFixed(2)} ${(-108 * co).toFixed(2)}L${(140 * s).toFixed(2)} ${(-140 * co).toFixed(2)}`; }).join('');
  const iticks = [...A].map((c, i) => { const rad = (i + .5) * STEP * Math.PI / 180, s = Math.sin(rad), co = Math.cos(rad);
    return `M${(72 * s).toFixed(2)} ${(-72 * co).toFixed(2)}L${(104 * s).toFixed(2)} ${(-104 * co).toFixed(2)}`; }).join('');
  return `<svg class="cz-svg" viewBox="-150 -150 300 300" aria-hidden="true" focusable="false">
   <circle class="cz-o" r="141"/><circle class="cz-band" r="124" />
   <path class="cz-win" d="M-11.5 -146 L11.5 -146 L8.6 -68 L-8.6 -68 Z"/>
   <path class="cz-tick" d="${ticks}"/>${ringLetters(124, 'cz-lo')}
   <g class="cz-inner" id="cz-inner"><circle class="cz-i" r="105"/><path class="cz-tick" d="${iticks}"/>${ringLetters(88, 'cz-li')}</g>
   <circle class="cz-hub" r="58"/><text class="cz-k" id="cz-k" x="0" y="-4" text-anchor="middle" dominant-baseline="central">0</text><text class="cz-kl" x="0" y="26" text-anchor="middle">${L() === 'en' ? 'SHIFT' : 'DÉCALAGE'}</text>
   <path class="cz-ptr" d="M-9 -149 L9 -149 L0 -138 Z"/></svg>`;
}

/* ---------- views ---------- */
function view(){
  return page(`<div class="cz-top tally" id="cz-tally"></div><div id="cz"></div>`);
}
function tally(){
  const el = $('#cz-tally'); if (!el) return;
  el.innerHTML = `<div><b>${Math.min(G.i + 1, N)}/${N}</b><span>${g('msg')}</span></div><div><b id="cz-sc">${total()}</b><span>${g('score')}</span></div><div><b id="cz-tu">${G.over ? '–' : G.turns}</b><span>${g('turns')}</span></div><div><b>${best() || '–'}</b><span>${g('best')}</span></div>`;
}
function render(){
  const box = $('#cz'); if (!box) return;
  tally();
  if (G.over){ renderEnd(box); return; }
  const c = cipherText();
  box.innerHTML = `<div class="panelbox cz-board">
   <p class="cz-lbl">${g('cipher')}</p><p class="cz-ct" lang="${G.lang}">${esc(c)}</p>
   <p class="cz-lbl">${g('plain')}</p><p class="cz-pt" id="cz-pt" lang="${G.lang}">${esc(readText())}</p>
  </div>
  <div class="cz-ctl" id="cz-ctl">
   <div class="cz-wheel" id="cz-wheel" role="group" tabindex="0" aria-label="${esc(g('wheel'))}" aria-describedby="cz-shift">${wheel()}</div>
   <div class="cz-row"><button type="button" class="alt cz-turn" id="cz-l" aria-label="${esc(g('left'))}"><span aria-hidden="true">◀</span></button><p class="cz-shift" id="cz-shift"></p><button type="button" class="alt cz-turn" id="cz-r" aria-label="${esc(g('right'))}"><span aria-hidden="true">▶</span></button></div>
   <p class="note cz-legend">${g('outer')} · ${g('inner')}</p>
  </div>
  <div class="cz-act" id="cz-act"><button type="button" class="glowb" id="cz-ok">${g('ok')}</button><button type="button" class="alt" id="cz-hint">${g('hint')}</button></div>
  <p class="g-msg" id="cz-msg"></p><p class="cz-res" id="cz-res" hidden></p>
  <p class="note">${g('rules')}</p>
  <div class="sr" id="cz-live" aria-live="polite" aria-atomic="true"></div>`;
  paint();
  drag($('#cz-wheel'));
}
function renderEnd(box){
  const sc = total(), b = best(), isNew = sc > b;
  if (isNew) store.set(BK, sc);
  tally();
  box.innerHTML = `<div class="panelbox cz-end" role="status"><h2 id="cz-endh" tabindex="-1">${g('endT')}</h2><p class="cz-big">${g('endS')(sc, N * 100)}</p><p>${isNew ? `<b class="cz-new">${g('newBest')}</b>` : esc(g('bestIs')(b))}</p>
   <ol class="cz-list">${G.picks.map((p, i) => `<li><span lang="${G.lang}">${esc(norm(p.m))}</span><b>+${G.gains[i] || 0}</b></li>`).join('')}</ol>
   <p class="cz-edu">${g('edu')}</p>
   <div class="cz-act"><button type="button" class="glowb" id="cz-again">${g('again')}</button><a class="btn alt" href="#article-histoire-chiffrement">${g('more')}</a></div></div>`;
  CY.gend({s: sc, n: N * 100, msg: g('endS')(sc, N * 100), again: '#cz-again'});
  const h = $('#cz-endh'); if (h) h.focus({preventScroll:true});
}
/* updates the moving parts only, so focus stays on the control in use */
function paint(){
  const inner = $('#cz-inner'); if (!inner) return;
  inner.style.transform = `rotate(${G.rot * STEP}deg)`;
  $('#cz-k').textContent = sh();
  $('#cz-shift').textContent = g('shift')(sh());
  $('#cz-pt').textContent = readText();
  const tu = $('#cz-tu'); if (tu) tu.textContent = G.turns;
  const hb = $('#cz-hint'); hb.disabled = G.solved || G.hints > 0; if (G.hints) hb.textContent = g('hintUsed');
  $('#cz-ok').disabled = G.solved; $('#cz-l').disabled = G.solved; $('#cz-r').disabled = G.solved;
  document.querySelectorAll('#cz-wheel .hl').forEach(x => x.classList.remove('hl'));
  if (G.hint){ document.querySelectorAll(`#cz-wheel .cz-lo[data-c="${G.hint[0]}"], #cz-wheel .cz-li[data-c="${G.hint[1]}"]`).forEach(x => x.classList.add('hl')); }
}
/* screen readers hear the shift number once the player pauses, not every intermediate step */
function say(txt, now){
  clearTimeout(liveT);
  const put = () => { const el = $('#cz-live'); if (alive(el)) el.textContent = txt; };
  if (now) put(); else liveT = setTimeout(put, 450);
}

/* ---------- actions ---------- */
function turn(d){
  if (!G || G.over || G.solved) return;
  G.rot += d; G.turns++;
  const m = $('#cz-msg'); if (m && m.dataset.k === 'miss'){ m.textContent = ''; m.dataset.k = ''; }
  paint();
  say(g('shiftLive')(sh()));
}
function validate(){
  if (G.solved) return;
  const m = $('#cz-msg');
  if (sh() !== cur().k){ G.miss++; m.textContent = g('notYet'); m.dataset.k = 'miss'; say(g('notYet'), true); return; }
  G.solved = true;
  const p = points(); G.gains[G.i] = p;
  paint();
  m.textContent = g('won')(p, cur().k); m.dataset.k = '';
  const res = $('#cz-res'); res.hidden = false;
  res.innerHTML = `<button type="button" class="glowb" id="cz-next">${G.i + 1 >= N ? g('see') : g('next')} →</button>`;
  $('#cz-sc').textContent = total();
  document.querySelector('.cz-board').classList.add('ok');
  say(g('won')(p, cur().k) + ' ' + g('reads')(readText()), true);
  $('#cz-next').focus({preventScroll:true});
}
function hint(){
  if (G.solved || G.hints) return;
  const letters = [...new Set(cipherText().replace(/[^A-Z]/g, ''))];
  const c = letters[Math.floor(Math.random() * letters.length)];
  G.hints = 1; G.hint = [c, A[mod(A.indexOf(c) - cur().k)]];
  $('#cz-msg').textContent = g('hintTxt')(G.hint[0], G.hint[1]); $('#cz-msg').dataset.k = 'hint';
  say(g('hintTxt')(G.hint[0], G.hint[1]), true);
  paint();
  $('#cz-ok').focus({preventScroll:true});
}
function next(){
  G.i++;
  if (G.i >= N){ G.over = true; G.i = N - 1; }
  else newMsg();
  render();
  if (!G.over){ const w = $('#cz-wheel'); if (w) w.focus({preventScroll:true}); }
}

/* ---------- drag / swipe the wheel: one notch per 360/26 degrees ---------- */
function drag(el){
  if (!el) return;
  let last = null, acc = 0, id = null;
  const ang = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  el.addEventListener('pointerdown', e => { if (G.solved || e.button > 0) return; id = e.pointerId; last = ang(e); acc = 0; try { el.setPointerCapture(id); } catch(_){} el.classList.add('grab'); });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id || last == null) return;
    const a = ang(e); let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360; last = a; acc += d;
    while (acc >= STEP){ acc -= STEP; turn(1); }
    while (acc <= -STEP){ acc += STEP; turn(-1); }
  });
  const end = e => { if (e.pointerId !== id) return; id = null; last = null; el.classList.remove('grab'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}

/* ---------- init: a new round on each visit and on a language switch ---------- */
function init(){
  newRound();
  const box = $('#cz');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.id === 'cz-l') turn(-1);
    else if (b.id === 'cz-r') turn(1);
    else if (b.id === 'cz-ok') validate();
    else if (b.id === 'cz-hint') hint();
    else if (b.id === 'cz-next') next();
    else if (b.id === 'cz-again'){ newRound(); render(); const w = $('#cz-wheel'); if (w) w.focus({preventScroll:true}); }
  });
  box.addEventListener('keydown', e => {
    if (!e.target.closest || !e.target.closest('#cz-ctl') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown'){ e.preventDefault(); turn(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp'){ e.preventDefault(); turn(1); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'cz-wheel'){ e.preventDefault(); say(g('reads')(readText()), true); }
  });
  render();
}
/* leaving the page (or switching language) stops the pending announcement */
CY.hooks.push(() => { clearTimeout(liveT); });
CY.route('jeu-cesar', view, init);
/* exposed for tests only */
}

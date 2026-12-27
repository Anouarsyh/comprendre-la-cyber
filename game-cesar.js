/* =========================================================
   Jeu de détente : « Roue de César ».
   Un conseil de sécurité est chiffré avec le code de César.
   Le joueur tourne la roue (deux alphabets concentriques)
   jusqu'à ce que le message devienne lisible. Manches de
   cinq messages, moins de tours = plus de points, record local.
   Jeu original, sans dépendance : tout reste dans le navigateur.
   Phase 6 (renforts) : en fin de manche, histogramme animé des lettres
   d'un message chiffré à côté des fréquences de la langue (analyse de
   fréquence) ; règles, tirage, points et record inchangés.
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
  more:'Lire l’histoire du chiffrement', rules:'Chaque message rapporte jusqu’à 100 points, moins quelques points par tour superflu.',
  fqT:'Pourquoi César se casse',
  fqL:'Un attaquant n’a pas besoin de la roue : il compte les lettres. Dans un texte, certaines lettres reviennent bien plus souvent que d’autres, et César les décale toutes du même nombre de crans.',
  fqPick:'Message analysé', fqN:(i, t) => `Message ${i} : ${t}`,
  fqMsg:'Lettres du message', fqRef:'Français courant', fqCi:'chiffré', fqRd:'lu',
  fqAlign:k => `Décaler les barres de ${k} crans`, fqBack:'Revoir le message chiffré',
  fqViewC:'Barres du message chiffré : les pics ne tombent pas sur ceux du français.', fqViewR:k => `Barres décalées de ${k} crans : les pics du message rejoignent ceux du français.`,
  fqE:(x, k) => `Dans ce message chiffré, la lettre la plus fréquente est ${x}. En français, c’est le E : en essayant le décalage qui amène ${x} sur E (${k}), on lit tout le message, sans essayer les 25 clés.`,
  fqTieE:(xs, x, k) => `Ici, ${xs} arrivent à égalité en tête, et ${x} se lit E : un attaquant essaie ces quelques décalages, dont ${k}, et lit le message.`,
  fqNotE:(xs, y) => `Ici, la lettre la plus fréquente, ${xs}, se lit ${y} : sur un message aussi court, le E n’est pas toujours en tête. Plus le texte chiffré est long, plus ses barres ressemblent à celles du français, et plus le décalage saute aux yeux.`,
  fqTieNotE:xs => `Ici, ${xs} arrivent à égalité en tête, et aucune ne se lit E : sur un message aussi court, le E n’est pas toujours en tête. Plus le texte chiffré est long, plus ses barres ressemblent à celles du français, et plus le décalage saute aux yeux.`,
  fqRound:(x, n, m) => x === 'E' ? `Sur les cinq messages de cette manche, lus en clair, le E arrive bien en tête : ${n} lettres sur ${m}.` : `Sur les cinq messages de cette manche, lus en clair, la lettre la plus fréquente est ${x} (${n} lettres sur ${m}).`,
  fqRoundTie:(xs, n, m) => `Sur les cinq messages de cette manche, lus en clair, ${xs} arrivent à égalité en tête (${n} lettres chacune sur ${m}).`,
  and:' et ',
  fqTab:'Voir les chiffres en tableau', fqCap:n => `Fréquence de chaque lettre, en pourcentage : message de ${n} lettres, et français courant.`,
  fqCols:['Lettre', 'Message chiffré', 'Message lu', 'Français courant'], fqLow:'moins de 0,1',
  fqSrc:'Fréquences de référence : français, Stefan Trost, « Alphabet and Character Frequency: French », sttmedia.com (texte de 2 182 037 caractères, genres littéraires variés ; lettres accentuées regroupées avec leur lettre de base, total ramené à 100 %) ; anglais, valeurs attribuées à R. Lewand, Cryptological Mathematics (2000), reprises de la page « Letter frequency » de Wikipédia en anglais. Pages consultées le 27 décembre 2026.'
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
/* Reference letter frequencies, A to Z, in percent (phase 6, sources in the visible line fqSrc and in the CISO review file):
   English: values credited to R. Lewand, Cryptological Mathematics (MAA, 2000), as tabled on Wikipedia "Letter frequency" (consulted 27 Dec 2026);
   French (CISO review, 27 Dec 2026): Stefan Trost, "Alphabet and Character Frequency: French" (sttmedia.com)
   (consulted 27 Dec 2026), accented letters added to their base letter (â à → A, ç → C, é è ê ë → E, î ï → I, ô → O, û ü ù → U ; œ left out;
   ç and ï are published as "< 0.01" and counted as 0), as the game itself drops accents before encrypting. */
/* The published French list adds up to 99.89 % (rounding): once grouped, each language is scaled to 100 %. */
const to100 = a => { const t = a.reduce((s, x) => s + x, 0); return a.map(x => 100 * x / t); };
const REF = {
 fr: to100([8.70, 0.93, 3.15, 3.55, 17.83, 0.96, 0.97, 1.08, 6.97, 0.71, 0.16, 5.68, 3.23, 6.42, 5.34, 3.03, 0.89, 6.43, 7.91, 7.11, 6.14, 1.83, 0.04, 0.42, 0.19, 0.21]),
 en: to100([8.167, 1.492, 2.782, 4.253, 12.702, 2.228, 2.015, 6.094, 6.966, 0.153, 0.772, 4.025, 2.406, 6.749, 7.507, 1.929, 0.095, 5.987, 6.327, 9.056, 2.758, 0.978, 2.360, 0.150, 1.974, 0.074])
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
/* letter counts A to Z of an already normalised text */
const counts = s => { const c = new Array(26).fill(0); for (const ch of s){ const i = A.indexOf(ch); if (i >= 0) c[i]++; } return c; };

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
   <div class="cz-act"><button type="button" class="glowb" id="cz-again">${g('again')}</button><a class="btn alt" href="#article-histoire-chiffrement">${g('more')}</a></div></div>
   <section class="panelbox cz-fq" id="cz-fq" aria-labelledby="cz-fq-h"></section>`;
  FQ = {i: longest(), al: false}; freq();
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

/* ---------- phase 6 : frequency analysis of one message of the finished round ----------
   Bars: transform scaleY only, staggered; under reduced motion they show their final height at once.
   The chart is decorative (aria-hidden); the same figures are in the table below it and in the sentence. */
let FQ = null;          /* {i: message shown, al: bars shifted back by the key} */
const refLang = () => MSG[G.lang] === MSG.fr ? 'fr' : 'en';   /* texts and messages fall back to French together */
const lettersOf = i => encrypt(G.picks[i].m, G.picks[i].k).replace(/[^A-Z]/g, '');
const longest = () => G.picks.reduce((b, p, i) => lettersOf(i).length > lettersOf(b).length ? i : b, 0);
const pct = (n, m) => m ? 100 * n / m : 0;
const num = v => v < 0.05 && v > 0 ? g('fqLow') : v.toLocaleString(G.lang === 'en' ? 'en-GB' : 'fr-FR', {minimumFractionDigits: 1, maximumFractionDigits: 1});
const tops = c => { const mx = Math.max(...c); return mx ? c.map((n, i) => n === mx ? A[i] : '').filter(Boolean) : []; };
const list = xs => xs.length < 2 ? xs[0] || '' : xs.slice(0, -1).join(', ') + g('and') + xs[xs.length - 1];
function fqSentence(i){
  const k = G.picks[i].k, top = tops(counts(lettersOf(i))), plain = x => A[mod(A.indexOf(x) - k)], toE = top.find(x => plain(x) === 'E');
  if (top.length === 1) return toE ? g('fqE')(toE, k) : g('fqNotE')(top[0], plain(top[0]));
  return toE ? g('fqTieE')(list(top), toE, k) : g('fqTieNotE')(list(top));
}
function fqRound(){
  const c = counts(G.picks.map(p => norm(p.m)).join('').replace(/[^A-Z]/g, '')), m = c.reduce((s, x) => s + x, 0), t = tops(c);
  return g(t.length > 1 ? 'fqRoundTie' : 'fqRound')(list(t), Math.max(...c), m);
}
function freq(){
  const box = $('#cz-fq'); if (!box || !G || !G.over || !FQ) return;
  const i = FQ.i, k = G.picks[i].k, ct = lettersOf(i), m = ct.length, cc = counts(ct), pc = counts(decrypt(ct, k)), ref = REF[refLang()];
  const mx = Math.max(...cc.map(n => pct(n, m)), ...ref), top = tops(cc), topR = top.map(x => A[mod(A.indexOf(x) - k)]);
  box.innerHTML = `<h3 id="cz-fq-h">${g('fqT')}</h3><p class="cz-fq-l">${g('fqL')}</p>
   <div class="cz-fq-pick" role="group" aria-label="${esc(g('fqPick'))}">${G.picks.map((p, j) => `<button type="button" class="alt" data-fq="${j}" aria-pressed="${j === i}" aria-label="${esc(g('fqN')(j + 1, norm(p.m)))}">${j + 1}</button>`).join('')}</div>
   <p class="cz-fq-ct mono" id="cz-fq-ct" lang="${G.lang}">${esc(FQ.al ? norm(G.picks[i].m) : encrypt(G.picks[i].m, k))}</p>
   <div class="cz-fq-ch${FQ.al ? ' al' : ''}" id="cz-fq-ch" aria-hidden="true">${A.split('').map((x, j) => `<div class="cz-fq-c${(FQ.al ? topR : top).includes(x) ? ' top' : ''}"><span class="cz-fq-bars"><i class="cz-fq-m" data-j="${j}"></i><i class="cz-fq-r" data-j="${j}"></i></span><b>${x}</b></div>`).join('')}</div>
   <p class="cz-fq-key note" aria-hidden="true"><span class="cz-fq-km"></span><span id="cz-fq-kt">${g('fqMsg')} (${FQ.al ? g('fqRd') : g('fqCi')})</span> · <span class="cz-fq-kr"></span>${g('fqRef')}</p>
   <p class="cz-fq-v" id="cz-fq-v">${FQ.al ? g('fqViewR')(k) : g('fqViewC')}</p>
   <p class="cz-act"><button type="button" class="alt" id="cz-fq-al" aria-pressed="${FQ.al}" aria-describedby="cz-fq-v">${FQ.al ? g('fqBack') : g('fqAlign')(k)}</button></p>
   <p class="cz-fq-s">${fqSentence(i)} ${fqRound()}</p>
   <details class="cz-fq-t"><summary>${g('fqTab')}</summary><table><caption>${g('fqCap')(m)}</caption><thead><tr>${g('fqCols').map((h, j) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${A.split('').map((x, j) => `<tr><th scope="row">${x}</th><td>${num(pct(cc[j], m))}</td><td>${num(pct(pc[j], m))}</td><td>${num(ref[j])}</td></tr>`).join('')}</tbody></table></details>
   <p class="note cz-fq-src">${g('fqSrc')}</p><div class="sr" id="cz-fq-live" aria-live="polite" aria-atomic="true"></div>`;
  bars(FQ.al ? pc : cc, m, ref, mx, true);
}
/* sets the bar heights; the first drawing grows from zero, a toggle morphs the message bars */
function bars(c, m, ref, mx, grow){
  const ch = $('#cz-fq-ch'); if (!ch) return;
  const put = () => ch.querySelectorAll('i').forEach(e => { const j = +e.dataset.j, v = e.classList.contains('cz-fq-m') ? pct(c[j], m) : ref[j]; e.style.transform = `scaleY(${(v / mx).toFixed(4)})`; });
  if (!grow || CY.calm()){ put(); return; }
  ch.classList.add('grow');
  ch.querySelectorAll('i').forEach(e => { e.style.transform = 'scaleY(0)'; });
  void ch.offsetWidth;
  (window.requestAnimationFrame || setTimeout)(() => { if (alive(ch)) put(); });
}
function fqAlign(){
  if (!FQ) return;
  FQ.al = !FQ.al;
  const i = FQ.i, k = G.picks[i].k, ct = lettersOf(i), m = ct.length, cc = counts(ct), pc = counts(decrypt(ct, k)), ref = REF[refLang()];
  const mx = Math.max(...cc.map(n => pct(n, m)), ...ref), top = tops(cc), topR = top.map(x => A[mod(A.indexOf(x) - k)]);
  const ch = $('#cz-fq-ch'), b = $('#cz-fq-al'); if (!ch || !b) return;
  ch.classList.toggle('al', FQ.al); ch.classList.remove('grow');
  ch.querySelectorAll('.cz-fq-c').forEach((e, j) => e.classList.toggle('top', (FQ.al ? topR : top).includes(A[j])));
  bars(FQ.al ? pc : cc, m, ref, mx, false);
  b.setAttribute('aria-pressed', FQ.al); b.textContent = FQ.al ? g('fqBack') : g('fqAlign')(k);
  const v = $('#cz-fq-v'); if (v) v.textContent = FQ.al ? g('fqViewR')(k) : g('fqViewC');
  const kt = $('#cz-fq-kt'), tx = $('#cz-fq-ct'); if (kt) kt.textContent = `${g('fqMsg')} (${FQ.al ? g('fqRd') : g('fqCi')})`;
  if (tx) tx.textContent = FQ.al ? norm(G.picks[i].m) : encrypt(G.picks[i].m, k);
  const lv = $('#cz-fq-live'); if (lv) lv.textContent = FQ.al ? g('fqViewR')(k) : g('fqViewC');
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
    else if (b.id === 'cz-fq-al') fqAlign();
    else if (b.dataset.fq != null && FQ){ FQ = {i: +b.dataset.fq, al: false}; freq(); const nb = document.querySelector(`#cz-fq [data-fq="${b.dataset.fq}"]`); if (nb) nb.focus({preventScroll:true}); }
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

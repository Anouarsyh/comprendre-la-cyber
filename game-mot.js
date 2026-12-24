/* =========================================================
   Jeu de détente « Mot mystère du jour » (lot F7, route jeu-mot, chargé à la demande).
   Un mot de cyber de 5 à 7 lettres à trouver en 6 essais : chaque lettre dit si elle est bien placée, mal placée ou absente.
   Le mot du jour dépend SEULEMENT de la date locale de l'appareil (même mot pour tous ce jour-là) : liste fixe ci-dessous,
   tirée des noms et synonymes du glossaire du site (glossaire-fr.js, glossaire-en.js ; contrôlé par qa/f7-check.mjs).
   À la fin : la définition du glossaire (chargée à ce moment-là) et un résultat à copier, en carrés de couleur, sans le mot.
   Rien n'est envoyé ni enregistré ; pas de série de jours.
   ========================================================= */
(function(){
'use strict';
const {$, esc} = CY;
const L = () => CY.LANG;
/* [mot, identifiant du terme dans le glossaire] */
const W = {
 fr: [['PASSKEY', 'passkey'], ['DMARC', 'dmarc'], ['MALWARE', 'malware'], ['BOTNET', 'botnet'], ['FAILLE', 'vuln'], ['EXPLOIT', 'exploit'], ['HTTPS', 'tls'], ['HACHAGE', 'hachage'], ['COOKIE', 'cookie'], ['RISQUE', 'risque']],
 get en(){ const x = CY.ENG && CY.ENG.mot; return x && x.W || this.fr; }
};
const TRIES = 6;
/* numéro du jour d'après la date LOCALE (année, mois, jour) : même mot pour toute la journée, quel que soit le fuseau du serveur */
const dayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const wordOf = (d, l) => { const list = W[l] || W.fr; return list[((dayNo(d) % list.length) + list.length) % list.length]; };
/* 2 : bien placée, 1 : mal placée, 0 : absente (une lettre en double n'est comptée qu'autant de fois qu'elle est dans le mot) */
function score(guess, word){
  const r = Array(word.length).fill(0), left = {};
  [...word].forEach((c, i) => { if (guess[i] === c) r[i] = 2; else left[c] = (left[c] || 0) + 1; });
  [...guess].forEach((c, i) => { if (r[i] !== 2 && left[c]){ r[i] = 1; left[c]--; } });
  return r;
}
const T = {
 fr: {
  title:'Mot mystère du jour', rule:'Trouvez le mot de cyber du jour en six essais. Après chaque essai, une lettre est bien placée, mal placée ou absente.',
  len:n => `Le mot du jour a ${n} lettres.`, inp:'Votre essai', go:'Valider', bad:n => `Tapez un mot de ${n} lettres, de A à Z.`,
  st:['absente', 'mal placée', 'bien placée'], key:['Absente', 'Mal placée', 'Bien placée'], row:(k, txt) => `Essai ${k} : ${txt}.`, cell:(c, s) => `${c}, ${s}`,
  left:n => `${n} essai${n > 1 ? 's' : ''} restant${n > 1 ? 's' : ''}.`, win:(w, k) => `Trouvé en ${k} essai${k > 1 ? 's' : ''} : ${w}.`, lose:w => `Le mot était ${w}.`,
  defT:'Dans le glossaire', defMore:'Voir le glossaire', share:'Copier mon résultat', copied:'Résultat copié : il ne contient pas le mot.', copyNo:'Copie automatique impossible : sélectionnez le texte ci-dessous.', shareH:'Mot mystère',
  tomorrow:'Un nouveau mot demain. Rien n’est enregistré : pas de série à tenir.', grid:'Grille des essais'
 },
 get en(){ const x = CY.ENG && CY.ENG.mot; return x && x.T || this.fr; }
};
const g = k => T[L()][k];
let G = null;
function reset(){ const [w, id] = wordOf(new Date(), L()); G = {w, id, rows: [], over: false, won: false, lang: L()}; }
const SQ = ['⬜', '🟨', '🟩'];
const shareTxt = () => {
  const d = new Date(), ds = d.toLocaleDateString(L() === 'en' ? 'en-GB' : 'fr-FR');
  return `${g('shareH')} · ${ds} · ${G.won ? G.rows.length : 'X'}/${TRIES}\n` + G.rows.map(r => r.s.map(v => SQ[v]).join('')).join('\n');
};
function view(){
  return CY.gpage('jeu-mot', g('title'), g('rule'), `<div class="wrap game-wrap"><div id="mot" class="mot-game"></div><p class="sr" id="mot-live" aria-live="polite" aria-atomic="true"></p></div>`);
}
function render(focus){
  const box = $('#mot'); if (!box) return;
  const n = G.w.length, st = g('st');
  const rows = Array.from({length: TRIES}, (_, k) => {
    const r = G.rows[k];
    return `<div class="mot-row" role="row"${r ? ` aria-label="${esc(g('row')(k + 1, r.g.split('').map((c, i) => g('cell')(c, st[r.s[i]])).join(', ')))}"` : ''}>${Array.from({length: n}, (_, i) => `<span role="gridcell" class="mot-c${r ? ' s' + r.s[i] : ''}"${r ? '' : ' aria-hidden="true"'}>${r ? r.g[i] : ''}</span>`).join('')}</div>`;
  }).join('');
  const end = G.over ? `<div class="panelbox mot-end"><p class="mot-res"><strong>${esc(G.won ? g('win')(G.w, G.rows.length) : g('lose')(G.w))}</strong></p><div id="mot-def"></div>
   <div class="btns"><button type="button" id="mot-share">${g('share')}</button></div><p class="note" id="mot-copy" role="status"></p><textarea id="mot-txt" class="mot-txt" readonly rows="${G.rows.length + 1}" hidden>${esc(shareTxt())}</textarea><p class="note">${g('tomorrow')}</p></div>` : '';
  box.innerHTML = `<p>${g('len')(n)}</p><div class="mot-grid" role="grid" aria-label="${g('grid')}" style="--n:${n}">${rows}</div>
  <p class="mot-key" aria-hidden="true">${g('key').map((k, i) => `<span><i class="mot-c s${i}"></i>${k}</span>`).join('')}</p>
  ${G.over ? '' : `<form class="mot-form" id="mot-form"><label for="mot-in">${g('inp')}</label><span><input id="mot-in" maxlength="${n}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="mot-err"><button type="submit">${g('go')}</button></span><p class="mot-err" id="mot-err" role="alert"></p></form>`}${end}`;
  if (G.over) defn();
  if (focus){ const f = box.querySelector(focus); if (f) f.focus({preventScroll: true}); }
}
/* définition du glossaire, chargée seulement en fin de partie (balises glossaire-*.js, data-need « mot ») */
function defn(){
  const put = () => { const el = $('#mot-def'), e = CY.GL && CY.GL[L()] && CY.GL[L()][G.id]; if (el && e) el.innerHTML = `<p><strong>${g('defT')}${CY.t('sep')}${esc(e[0])}</strong></p><p>${esc(e[2])}</p><p><a href="#glossaire">${g('defMore')} <span aria-hidden="true">→</span></a></p>`; };
  if (CY.GL && CY.GL[L()]) put(); else if (window.CYLazy) CYLazy.need('mot').then(put, () => {});
}
function guess(v){
  const n = G.w.length, w = String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
  if (!new RegExp(`^[A-Z]{${n}}$`).test(w)){ $('#mot-err').textContent = g('bad')(n); $('#mot-in').setAttribute('aria-invalid', 'true'); return; }
  const s = score(w, G.w); G.rows.push({g: w, s});
  G.won = w === G.w; G.over = G.won || G.rows.length >= TRIES;
  const st = g('st'), live = $('#mot-live');
  render(G.over ? '.mot-res' : '#mot-in');
  if (live) live.textContent = g('row')(G.rows.length, w.split('').map((c, i) => g('cell')(c, st[s[i]])).join(', ')) + ' ' + (G.over ? (G.won ? g('win')(G.w, G.rows.length) : g('lose')(G.w)) : g('left')(TRIES - G.rows.length));
  if (G.over) CY.gend({s: G.won ? G.rows.length : 'X', n: TRIES, msg: esc(G.won ? g('win')(G.w, G.rows.length) : g('lose')(G.w))});
}
let prev = '';
CY.hooks.push(h => { prev = h; });
function init(){
  /* même mot toute la journée ; nouvelle partie si la date ou la langue a changé */
  if (!G || prev !== 'jeu-mot' || G.lang !== L() || G.w !== wordOf(new Date(), L())[0]) reset();
  const box = $('#mot');
  box.addEventListener('submit', e => { e.preventDefault(); if (!G.over) guess($('#mot-in').value); });
  box.addEventListener('click', e => {
    if (!e.target.closest('#mot-share')) return;
    const ta = $('#mot-txt'), msg = $('#mot-copy'), no = () => { ta.hidden = false; ta.focus(); ta.select(); msg.textContent = g('copyNo'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(() => { msg.textContent = g('copied'); }, no); else no();
  });
  render(false);
}
CY.route('jeu-mot', view, init);
/* pour les tests : mot du jour d'une date, notation, listes */
CY.MOT = {W, wordOf, dayNo, score, shareTxt: () => G && G.over ? shareTxt() : ''};
})();

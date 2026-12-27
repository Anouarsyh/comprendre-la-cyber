/* v2/jeu.js · lot F7 : gabarit unique des pages de jeu. Règles et ordre des blocs : ARCHITECTURE.md, « Page de jeu (lot F7) ». */
(() => {
if (!window.CY) return;
const {$, esc, t} = CY;
CY.UI.fr.g7 = {lvl:'Niveau', zone:'Zone de jeu', end:'Fin de partie', rel:'Contenus liés', play:'Jouer', meta:'Description du jeu', all:'Tous les jeux', loc:'Tout se passe dans votre navigateur : rien n’est envoyé, sans compte.', pl:{solo:'Solo', duo:'Solo ou duo', defi:'Solo ou défi'}, sc:'Score', again:'Rejouer', errs:n => `Rejouer mes erreurs (${n})`};
CY.UI.en.g7 = {lvl:'Level', zone:'Game area', end:'End of game', rel:'Related content', play:'Play', meta:'About this game', all:'All games', loc:'Everything happens in your browser: nothing is sent, no account.', pl:{solo:'Solo', duo:'Solo or duo', defi:'Solo or challenge'}, sc:'Score', again:'Play again', errs:n => `Replay my mistakes (${n})`};
const GAME_ICON = {'jeu-lumi':'light','jeu-faisceau':'essayer','jeu-serpent':'reseaux','jeu-parefeu':'bouclier','jeu-morpion':'jeux','jeu-code':'passkey','jeu-cablage':'reseaux','jeu-pixels':'formats','jeu-cesar':'verification','jeu-bits':'priorite','jeu-memoire':'aide','jeu-mots-meles':'articles','jeu-mot':'articles','jeu-phishing':'reperer-phishing','jeu-config':'bouclier','jeu-maison':'home','jeu-verifier':'verification','jeu-ia':'ia','jeu-fraude':'telephone','jeu-triage':'failles','jeu-attaque':'jeu-attaque'};
const rel = id => { const x = CY.item(id), f = CY.FICHE(id), d = CY.durTxt ? CY.durTxt(id) : ''; return x && f ? `<li class="cc-card-outil c-g7-card"><p class="cc-label cc-label--univers">${esc(CY.FMT(id))}</p><h3 class="cc-card-outil__titre"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-card-outil__desc">${esc(x.d || '')}</p><p class="cc-meta"><span>${esc(t('TH')[f.th])}</span>${CY.lvl(f.lv)}${d ? `<span>${esc(d)}</span>` : ''}</p></li>` : ''; };
/* page de jeu : en-tête (fil d'Ariane, description, titre, règle en 1 ou 2 phrases, « Jouer »), zone de jeu, fin de partie, contenus liés */
function gpage(id, tt, rule, body){
  const g = t('g7'), f = CY.FICHE && CY.FICHE(id), d = CY.durTxt ? CY.durTxt(id) : '', R = (CY.REL ? CY.REL(id) : []).map(rel).join(''), pg = CY.pager ? CY.pager(id) : '', ico = CY.svgi ? CY.svgi(GAME_ICON[id] || 'jeux') : '';
  return `<div class="v2 c-g7" data-univers="pratiquer" data-game="${id}" id="g7">
  <header class="c-g7-hd page-h v3">${CY.crumbs(tt)}<ul class="cc-meta c-g7-meta" aria-label="${g.meta}"><li class="c-g7-fmt">${esc(CY.FMT ? CY.FMT(id) : '')}</li>${f ? `<li>${esc(t('TH')[f.th])}</li><li><span class="sr">${g.lvl}${t('sep')}</span>${CY.lvl(f.lv)}</li>` : ''}${d ? `<li>${esc(d)}</li>` : ''}<li class="c-g7-pl">${g.pl[CY.PLAY[id] || 'solo']}</li></ul><h1 class="c-g7-h1">${ico}<span>${tt}</span></h1><p class="cc-chapo c-g7-rule lead" id="g7-rule">${rule}</p><p class="c-g7-go"><button type="button" class="c-cta" data-g7-play>${g.play} <span aria-hidden="true">▶</span></button></p></header>
  <section class="c-g7-zone" id="g7-zone" aria-label="${g.zone}" tabindex="-1">${body}</section>
  <section class="c-g7-s" id="g7-end" aria-labelledby="g7-h-end" hidden><h2 id="g7-h-end" tabindex="-1">${g.end}</h2><div id="g7-end-b"></div></section>
  ${R || pg ? `<section class="c-g7-s c-g7-rel related v3" aria-labelledby="g7-h-rel"><h2 id="g7-h-rel">${g.rel}</h2>${R ? `<ul class="c-g7-rl">${R}</ul>` : ''}<p><a class="cc-btn cc-btn--discret" href="#jeux">${g.all} ${CY.ARR}</a></p>${pg}</section>` : ''}
  <p class="c-g7-loc">${g.loc}</p></div>`;
}
/* fin de partie : {s, n, msg (texte du site), again (fonction, ou sélecteur du bouton « Rejouer » du jeu), errs (nombre), replay (fonction)} ;
   reste affichée jusqu'à la partie suivante */
let H = {};
function gend(o){
  const el = $('#g7-end'), b = $('#g7-end-b'); if (!el || !b || !o) return;
  const g = t('g7'); H = {again: o.again, replay: o.replay};
  b.innerHTML = `<p class="c-g7-sc">${g.sc} <b>${esc(String(o.s))}${o.n ? ' / ' + esc(String(o.n)) : ''}</b></p>${o.msg ? `<p>${o.msg}</p>` : ''}<p class="c-g7-btns">${o.replay && o.errs ? `<button type="button" class="c-cta2" data-g7="replay">${g.errs(o.errs)}</button>` : ''}${o.again ? `<button type="button" class="c-cta2" data-g7="again">${g.again}</button>` : ''}</p>`;
  el.hidden = false;
}
const zoneFocus = () => { const z = $('#g7-zone'); if (!z) return; const f = z.querySelector('button:not([disabled]), [href], input, select, [tabindex="0"]') || z; if (z.scrollIntoView) z.scrollIntoView({block: 'start', behavior: CY.calm() ? 'auto' : 'smooth'}); f.focus({preventScroll: true}); };
document.addEventListener('click', e => {
  const p = e.target.closest && e.target.closest('[data-g7-play], [data-g7]'); if (!p || !$('#g7')) return;
  if (p.hasAttribute('data-g7-play')){ zoneFocus(); return; }
  /* une fonction du jeu, ou le sélecteur de son propre bouton « Rejouer » */
  const fn = H[p.dataset.g7], b = typeof fn === 'string' && $(fn);
  if (typeof fn === 'function') fn(); else if (b) b.click(); else return;
  zoneFocus();
});
CY.hooks.push(h => { if (!/^jeu-/.test(h)) H = {}; });
Object.assign(CY, {gpage, gend});
})();

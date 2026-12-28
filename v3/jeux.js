/* v3/jeux.js · #jeux, #jeux-divertissement, #jeux-reflexion : décisions P3-06 à P3-10 et P3-15 (docs/redesign/DECISIONS.md), commentaires détaillés dans DECISIONS (budget de poids). */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc, t, item, lvl, ARR, PLAY } = CY;
const TX = {
  fr: { k: 'Pratiquer', h: 'Jeux', l: 'Deux façons de jouer : souffler quelques minutes, ou s’entraîner sur des situations cyber réalistes. Sans compte, rien n’est envoyé.',
    d: ['Divertissement', 'Des jeux courts pour souffler entre deux lectures : réflexes, logique et mots, avec un clin d’œil cyber.', [['reflexes', 'Réflexes'], ['logique', 'Logique'], ['memoire', 'Mémoire et mots']]],
    r: ['Jeux de réflexion', 'Des situations cyber réalistes et fictives à démêler : enquêter, décider, simuler. Chaque réponse est expliquée.', [['enquetes', 'Enquêtes'], ['decisions', 'Décisions'], ['simulations', 'Simulations']]],
    n: n => `${n} jeu${n > 1 ? 'x' : ''}`, go: n => `Voir les ${n} jeux`, all: 'Tous', fl: 'Filtrer les jeux', st: (n, m) => `${n} jeu${n > 1 ? 'x' : ''} sur ${m}`,
    idx: 'Tous les jeux', idxL: 'Chaque jeu à portée de clic, rangé par catégorie.', autre: 'Envie d’autre chose ?', play: 'Jouer', mode: { solo: 'Solo', duo: 'Solo ou duo', defi: 'Solo ou défi' },
    altD: 'Illustration animée : un globe joueur entouré de particules colorées ; des signaux rebondissent d’un continent à l’autre.', altR: 'Illustration animée : un globe où des nœuds suspects clignotent ; un faisceau les examine avant que l’anneau de défense ne les isole.', altJ: 'Illustration animée : un globe joueur, entouré de particules, où des signaux filent d’un point à l’autre.' },
  en: { k: 'Practise', h: 'Games', l: 'Two ways to play: take a few minutes off, or train on realistic cyber situations. No account, nothing is sent.',
    d: ['Just for fun', 'Short games to take a break between two reads: reflexes, logic and words, with a cyber wink.', [['reflexes', 'Reflexes'], ['logique', 'Logic'], ['memoire', 'Memory and words']]],
    r: ['Thinking games', 'Realistic, fictional cyber situations to untangle: investigate, decide, simulate. Every answer is explained.', [['enquetes', 'Investigations'], ['decisions', 'Decisions'], ['simulations', 'Simulations']]],
    n: n => `${n} game${n > 1 ? 's' : ''}`, go: n => `See the ${n} games`, all: 'All', fl: 'Filter the games', st: (n, m) => `${n} of ${m} games`,
    idx: 'All the games', idxL: 'Every game one click away, sorted by category.', autre: 'In the mood for something else?', play: 'Play', mode: { solo: 'Solo', duo: 'Solo or duo', defi: 'Solo or challenge' },
    altD: 'Animated illustration: a playful globe surrounded by coloured particles; signals bounce from one continent to another.', altR: 'Animated illustration: a globe where suspicious nodes blink; a beam examines them before the defence ring isolates them.', altJ: 'Animated illustration: a playful globe, surrounded by particles, where signals dart from one point to another.' }
};
const X = () => TX[CY.LANG] || TX.fr;
const FAM = {
  d: { reflexes: ['jeu-lumi', 'jeu-faisceau', 'jeu-serpent', 'jeu-parefeu'], logique: ['jeu-morpion', 'jeu-code', 'jeu-cablage', 'jeu-pixels', 'jeu-cesar', 'jeu-bits'], memoire: ['jeu-memoire', 'jeu-mots-meles', 'jeu-mot'] },
  r: { enquetes: ['jeu-phishing', 'jeu-config', 'jeu-maison'], decisions: ['jeu-crise', 'jeu-verifier', 'jeu-ia', 'jeu-fraude'], simulations: ['jeu-triage', 'jeu-attaque'] }
};
const ids = c => Object.values(FAM[c]).flat();
const famOf = (c, id) => Object.keys(FAM[c]).find(k => FAM[c][k].includes(id));
const R = { d: 'jeux-divertissement', r: 'jeux-reflexion' };
/* phase 5 : vignette = petite scène animée autonome (images/v5/<jeu>.svg : son propre style, animation calme en boucle, image fixe en
   mouvement réduit), chargée à la demande ; décorative (le titre et la phrase de la carte disent tout) */
const VG = id => `<img src="images/v5/${id}.svg" alt="" width="320" height="180" loading="lazy" decoding="async">`;
const one = s => { s = String(s || ''); const m = /^[\s\S]+?[.!?…](?=\s+[A-ZÀ-ÖØ-Þ«“"]|$)/.exec(s); return m ? m[0] : s; };
const meta = id => { const f = CY.FICHE(id) || {}, d = CY.durTxt(id); return `<p class="cc-meta">${lvl(f.lv)}${d ? `<span>${esc(d)}</span>` : ''}</p>`; };
const carte = (c, id) => { const x = item(id); if (!x) return ''; const m = PLAY[id] || 'solo';
  return `<li data-f="${famOf(c, id)}"><article class="cc-card-jeu cc-vg-carte"><div class="cc-card-jeu__decor cc-vg">${VG(id)}</div><p class="cc-mode" data-mode="${m}">${esc(X().mode[m])}</p><h3 class="cc-card-jeu__titre"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-vg-carte__d">${esc(one(x.d))}</p><div class="cc-card-jeu__pied">${meta(id)}<span class="cc-card-jeu__jouer" aria-hidden="true">${esc(X().play)} ${ARR}</span></div></article></li>`; };
const crumb = h => CY.crumbs(h);
function hub() {
  const x = X(), tuile = c => { const [n, l, L] = x[c], k = ids(c).length;
    return `<article class="cc-jx-tuile" data-cat="${c}" data-univers="pratiquer"><div class="cc-jx-tuile__ill">${CY.mondeBox(c === 'd' ? 'jeux-d' : 'jeux-r', c === 'd' ? x.altD : x.altR)}</div><div class="cc-jx-tuile__txt"><p class="cc-label cc-label--univers">${esc(x.n(k))}</p><h2><a href="#${R[c]}">${esc(n)}</a></h2><p class="cc-chapo">${esc(l)}</p><p class="cc-meta">${L.map(f => `<span>${esc(f[1])}</span>`).join('')}</p><span class="cc-jx-tuile__go" aria-hidden="true">${esc(x.go(k))} ${ARR}</span></div></article>`; };
  const col = c => `<div><h3><a href="#${R[c]}">${esc(x[c][0])}</a></h3>${x[c][2].map(([k, nm]) => `<p class="cc-label">${esc(nm)}</p><ul>${FAM[c][k].map(item).filter(Boolean).map(g => `<li><a href="${g.href}">${esc(g.t)}</a></li>`).join('')}</ul>`).join('')}</div>`;
  return `<div class="v3 cc-jx" data-univers="pratiquer"><section class="cc-jx-tete"><div class="cc-container cc-container--large cc-jx-tete__in"><div class="cc-stack cc-stack--3">${crumb(x.h)}<p class="cc-label cc-label--univers">${esc(x.k)}</p><h1>${esc(x.h)}</h1><p class="cc-chapo">${esc(x.l)}</p></div><div class="cc-jx-tete__ill">${CY.mondeBox('jeux', x.altJ)}</div></div></section>
<div class="cc-container cc-container--large"><div class="cc-jx-tuiles">${tuile('d')}${tuile('r')}</div>
<section class="cc-jx-index" aria-labelledby="jx-i"><h2 id="jx-i">${esc(x.idx)}</h2><p class="cc-chapo">${esc(x.idxL)}</p><div class="cc-jx-index__cols">${col('d')}${col('r')}</div></section></div></div>`;
}
function cat(c) {
  const x = X(), [n, l, L] = x[c], all = ids(c), o = c === 'd' ? 'r' : 'd';
  return `<div class="v3 cc-jx" data-univers="pratiquer" data-cat="${c}"><section class="cc-jx-tete cc-jx-tete--cat"><div class="cc-container cc-container--large cc-jx-tete__in"><div class="cc-stack cc-stack--3">${crumb(n)}<p class="cc-label cc-label--univers">${esc(x.n(all.length))}</p><h1>${esc(n)}</h1><p class="cc-chapo">${esc(l)}</p></div><div class="cc-jx-tete__ill">${CY.mondeBox(c === 'd' ? 'jeux-d' : 'jeux-r', c === 'd' ? x.altD : x.altR)}</div></div></section>
<div class="cc-container cc-container--large cc-jx-corps"><div class="cc-filtres" role="group" aria-label="${esc(x.fl)}"><button type="button" class="cc-filtre" data-v="" aria-pressed="true">${esc(x.all)} <span class="cc-filtre__n">${all.length}</span></button>${L.map(([k, nm]) => `<button type="button" class="cc-filtre" id="${k}" data-v="${k}" aria-pressed="false">${esc(nm)} <span class="cc-filtre__n">${FAM[c][k].length}</span></button>`).join('')}</div>
<p class="cc-jx-n" role="status" aria-live="polite"></p><ul class="cc-grid cc-grid--3 cc-jx-grille">${all.map(id => carte(c, id)).join('')}</ul>
<p class="cc-jx-autre">${esc(x.autre)} <a class="cc-btn cc-btn--discret" href="#${R[o]}">${esc(x[o][0])} ${ARR}</a></p></div></div>`;
}
function init(c) {
  const m = document.querySelector('#main .cc-jx[data-cat]'); if (!m) return;
  const B = [...m.querySelectorAll('.cc-filtre')], out = m.querySelector('.cc-jx-n'), all = ids(c);
  const set = (v, push) => {
    if (!FAM[c][v]) v = '';
    B.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    m.querySelectorAll('li[data-f]').forEach(li => { li.hidden = !!v && li.dataset.f !== v; });
    out.textContent = X().st(v ? FAM[c][v].length : all.length, all.length);
    if (push) { try { history.replaceState(history.state, '', '#' + R[c] + (v ? '/' + v : '')); } catch (e) {} if (CY.LATERALE) CY.LATERALE.maj(R[c]); }
  };
  m.addEventListener('click', e => { const b = e.target.closest('.cc-filtre'); if (b) set(b.dataset.v, true); });
  set(CY.anchor(), false);
  sur = () => { if (m.isConnected && CY.here() === R[c]) set(CY.anchor(), false); };
}
let sur = () => {};
addEventListener('hashchange', () => sur());
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('.cc-jx-tuile h2 a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  const c = a.closest('.cc-jx-tuile').dataset.cat, M = window.CYMotion, html = document.documentElement;
  if (CY.calm() || !M || typeof document.startViewTransition !== 'function') return;
  e.preventDefault();
  a.closest('.cc-jx-tuile').setAttribute('data-vt-src', '');
  html.setAttribute('data-vt', 'jeux-' + c);
  const vt = document.startViewTransition(() => { history.pushState(null, '', a.getAttribute('href')); window.CYMotion = null; try { CY.render(); } finally { window.CYMotion = M; M.reveal(document.getElementById('main')); } });
  (vt && vt.finished ? vt.finished : Promise.resolve()).catch(() => {}).then(() => html.removeAttribute('data-vt'));
});
CY.route('jeux', hub);
CY.route(R.d, () => cat('d'), () => init('d'));
CY.route(R.r, () => cat('r'), () => init('r'));
/* phase 5 : la scène de l'écran-titre (P4-20) n'est plus montée au survol : l'illustration de la carte raconte déjà le jeu, en mouvement */
CY.JEUX = { FAM, VG, R, ids };
})();

/* v2/catalogue.js · lots F3, F3b : catalogues #outils, #jeux (ARCHITECTURE.md, « Catalogues ») ; #articles et #fiches : v3/bibliotheque.js depuis le lot 5 de la V3. Styles : v2/catalogue.css */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, t, pwFold} = CY;
const TH = () => t('TH');
const LIST = {
  articles: () => CY.D().ARTICLES.map(a => 'article-' + a.slug),
  fiches: () => CY.FICHES.filter(id => id.startsWith('fiche-')),
  outils: () => CY.TOOLS().map(x => x.id),
  jeux: () => [...CY.GAMES(), ...CY.FUN()].map(x => x.id)
};
const Q = {articles:'', fiches:'', outils:'', jeux:''};
/* lot 3 de la V3 : la barre latérale et son « Sujet » sont supprimés ; le filtre par thème reste ici, mémorisé dans la même clé
   versionnée qu'avant (cyber-nav, {v:1, sj}), lue et validée à chaque fois */
const THM = () => Object.fromEntries((CY.THEMES || []).map(k => [k, 1]));
const sj = () => { const o = CY.store.get('cyber-nav', null); return o && typeof o === 'object' && o.v === 1 && THM()[o.sj] ? o.sj : 'all'; };
const setSj = k => { CY.store.set('cyber-nav', {v: 1, sj: THM()[k] ? k : 'all'}); document.dispatchEvent(new CustomEvent('cy-sujet')); };
const one = s => { s = String(s || ''); const m = /^[\s\S]+?[.!?…](?=\s+[A-ZÀ-ÖØ-Þ«“"]|$)/.exec(s); return m ? m[0] : s; };
function info(id){
  const x = CY.item(id), f = CY.FICHE(id); if (!x || !f) return null;
  let d = x.d;
  if (f.f === 'f'){ const s = CY.MEMO && CY.MEMO.sheet(id); if (s) d = s.intro; }
  return {id, x, f, d: one(d), find: pwFold([x.t, x.d, d, f.kfr, f.ken, TH()[f.th], f.r].join(' '))};
}
const LVL = n => `<span class="c-lv" data-n="${n}" aria-hidden="true"><i></i><i></i><i></i></span>`;
/* hn : niveau du titre de carte (h2 dans une liste simple, h3 sous les sections des jeux) */
function card(I, row, hn = 'h2'){
  const {id, x, f} = I, game = /^[pd]$/.test(f.f), tool = f.f === 'o', dur = CY.durTxt(id), pl = esc(t('cPl')[(CY.PLAY || {})[id] || 'solo']);
  const meta = `<p class="c-cat-m"><span>${esc(TH()[f.th])}</span><span>${LVL(f.lv)}${esc(CY.LV(f.lv))}</span>${dur ? `<span>${esc(dur)}</span>` : ''}</p>`;
  const top = `<p class="c-cat-top"><span class="c-cat-fmt">${esc(CY.FMT(id))}</span>${game ? `<span class="c-cat-solo">${pl}</span>` : ''}</p>`;
  if (row) return `<li class="c-cat-row"><${hn} class="c-cat-t"><a href="${x.href}">${esc(x.t)}</a></${hn}><p class="c-cat-d">${esc(I.d)}</p>${meta.replace('</p>', `<span class="c-cat-solo">${pl}</span></p>`)}</li>`;
  return `<li class="c-cat-card">${tool ? `<p class="c-cat-pv"><img src="images/resultat/${id}.svg" alt="${esc(t('cAlt')[id] || '')}" width="320" height="144" loading="lazy" decoding="async"></p>` : ''}<div class="c-cat-b">${top}<${hn} class="c-cat-t"><a href="${x.href}">${esc(x.t)}</a></${hn}><p class="c-cat-d">${esc(I.d)}</p>${tool && f.r ? `<p class="c-cat-res"><b>${esc(t('cRes'))}</b>${esc(t('sep'))}${esc(f.r)}</p>` : ''}${meta}</div></li>`;
}
const grid = (L, row, hn) => L.length ? `<ul class="${row ? 'c-cat-rows' : 'c-cat-grid'}">${L.map(I => card(I, row, hn)).join('')}</ul>` : '';
/* contenus retenus par le thème et la recherche ; compteurs par thème (avec la recherche) */
function pick(p){
  const q = pwFold(Q[p].trim()), all = LIST[p]().map(info).filter(Boolean), byQ = all.filter(I => !q || q.split(/\s+/).every(w => I.find.includes(w)));
  const th = sj(), n = {all: byQ.length}, has = {};
  CY.THEMES.forEach(k => { n[k] = byQ.filter(I => I.f.th === k).length; has[k] = all.some(I => I.f.th === k); });
  return {all, n, has, L: th === 'all' ? byQ : byQ.filter(I => I.f.th === th), th, q: Q[p].trim()};
}
function results(p){
  const R = pick(p), w = t('cN')[p], TT = TH();
  let h = '', J;
  if (p === 'jeux'){
    /* 0 simulation : message, « Pause détente » ouverte */
    const E = R.L.filter(I => I.f.f === 'p'), F = R.L.filter(I => I.f.f === 'd'), open = F.length > 0 && (!E.length || !!R.q) || CY.here() === 'jeux-detente';
    J = [E.length, F.length];
    h = (E.length || F.length ? `<section class="c-cat-s" id="g-edu" aria-labelledby="cs-edu"><h2 class="c-cat-h2" id="cs-edu">${esc(t('cEdu'))}${E.length ? ` <span class="c-cat-c">${E.length}</span>` : ''}</h2>${E.length ? `<p class="c-cat-sl">${esc(t('gEduL'))}</p>${grid(E, false, 'h3')}` : `<p class="c-cat-none">${esc(t(R.th === 'all' ? 'cNoSimQ' : 'cNoSim'))}</p>`}</section>` : '')
      + (F.length ? `<details class="c-cat-s c-cat-fun" id="g-fun"${open ? ' open' : ''}><summary><h2 class="c-cat-h2">${esc(t('cFun'))} <span class="c-cat-c">${F.length}</span></h2><svg class="c-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><p class="c-cat-sl">${esc(t('gFunL'))}</p>${grid(F, true, 'h3')}</details>` : '');
  } else h = grid(R.L);
  if (!R.L.length){
    if (R.q) h = `<div class="c-cat-empty"><p>${esc(t('cEmptyQ'))}</p><button type="button" class="c-cat-btn" data-x="q">${esc(t('cClear'))}</button></div>`;
    else {
      /* thème absent ici : les autres catalogues qui l'ont (il y reste choisi), sans les « ap » */
      const other = Object.keys(LIST).filter(c => c !== p).map(c => [c, LIST[c]().filter(id => CY.themeOf(id) === R.th && !CY.FICHE(id).ap).length]).filter(c => c[1]);
      h = `<div class="c-cat-empty"><p>${esc(t('cEmptyTh')(TT[R.th]))}</p>${other.length ? `<p>${esc(t('cElse'))}</p><ul>${other.map(([c, k]) => `<li><a href="#${c}">${esc(NAME[c]())}</a> <span>${k}</span></li>`).join('')}</ul>` : ''}<button type="button" class="c-cat-btn" data-x="th">${esc(t('cAllBtn'))}</button></div>`;
    }
  }
  const status = (J && R.L.length ? t('cCountJ')(...J) : t('cCount')(R.L.length, w)) + (R.th !== 'all' ? t('cOn')(TT[R.th]) : '') + (R.q ? t('cFor')(R.q) : '');
  const kept = R.th === 'all' ? '' : `<p class="c-cat-sj"><span>${esc(t('cKept')(TT[R.th]))}</span><button type="button" class="c-cat-btn" data-x="th">${esc(t('cAllBtn'))}</button></p>`;
  return {R, h, status, kept};
}
const NAME = {articles: () => t('artT'), fiches: () => t('navMemo'), outils: () => t('toolsT'), jeux: () => t('gamesT')};
/* un bouton par thème présent dans ce catalogue */
const chips = R => [['all', t('cAll'), R.n.all], ...CY.THEMES.filter(k => R.has[k]).map(k => [k, TH()[k], R.n[k]])].map(([k, n, c]) => `<button type="button" class="c-cat-chip" data-th="${k}" aria-pressed="${k === R.th}">${esc(n)} <span class="c-cat-c">${c}</span></button>`).join('');
const HEAD = {
  articles: () => [t('cLire'), t('artT'), t('artL')],
  fiches: () => [t('cLire'), CY.MEMO.title(), CY.MEMO.lead()],
  outils: () => [t('toolsK'), t('toolsT'), t('toolsL')],
  jeux: () => [t('gamesK'), t('gamesT'), t('gamesL')]
};
function view(p){
  const [k, tt, lead] = HEAD[p](), {R, h, status, kept} = results(p), lire = p === 'articles' || p === 'fiches';
  return `<div class="v2 c-cat" data-univers="${lire ? 'comprendre' : 'pratiquer'}"><header class="c-cat-hd">${CY.crumbs(tt)}<p class="c-cat-k">${esc(k)}</p><h1 class="c-cat-h1">${esc(tt)}</h1><p class="c-cat-l">${esc(lead)}</p>${lire ? CY.lireTabs(p) : ''}</header>
  <div class="c-cat-f"><label class="c-cat-q"><span>${esc(t('cSrch')[p])}</span><input type="search" value="${esc(Q[p])}" placeholder="${esc(t('cPh'))}" autocomplete="off"></label>
  <div class="c-cat-chips" role="group" aria-label="${esc(t('cThL'))}">${chips(R)}</div><div class="c-cat-kw" data-th="${R.th}">${kept}</div><p class="c-cat-n" role="status">${esc(status)}</p></div>
  <div class="c-cat-r">${h}</div>${p === 'outils' || p === 'fiches' ? `<p class="c-cat-fict">${esc(p === 'fiches' ? CY.MEMO.how() : t('cFict'))}</p>` : ''}</div>`;
}
/* un filtre ne redessine que la liste, les compteurs et l'annonce : le focus reste sur la commande */
function upd(p){
  const m = document.querySelector('#main .c-cat'); if (!m) return;
  const {R, h, status, kept} = results(p), kw = m.querySelector('.c-cat-kw');
  m.querySelector('.c-cat-r').innerHTML = h;
  if (kw.dataset.th !== R.th){ kw.dataset.th = R.th; kw.innerHTML = kept; }
  m.querySelector('.c-cat-n').textContent = status;
  m.querySelectorAll('.c-cat-chip').forEach(b => { const k = b.dataset.th; b.setAttribute('aria-pressed', k === R.th); b.querySelector('.c-cat-c').textContent = R.n[k]; });
}
let cur = '';
function init(p){
  cur = p;
  const m = document.querySelector('#main .c-cat'); if (!m) return;
  const inp = m.querySelector('.c-cat-q input');
  inp.addEventListener('input', () => { Q[p] = inp.value; upd(p); });
  m.addEventListener('click', e => {
    const b = e.target.closest('.c-cat-chip');
    /* le réglage change ; l'événement « cy-sujet » redessine la liste */
    if (b){ setSj(b.dataset.th); return; }
    const x = e.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'q'){ inp.value = Q[p] = ''; upd(p); inp.focus(); }
    else { setSj('all'); const a = m.querySelector('.c-cat-chip[data-th="all"]'); if (a) a.focus(); }
  });
}
/* filtre par thème changé : la liste ouverte suit */
document.addEventListener('cy-sujet', () => { const h = CY.here(); const p = h.startsWith('jeux') ? 'jeux' : h; if (LIST[p] && document.querySelector('#main .c-cat')) upd(p); });
/* lot 5 de la V3 : #articles et #fiches sont dans v3/bibliotheque.js (ce module ne sert plus qu'aux outils et aux jeux) */
/* lot 6 de la V3 : #outils est dans v3/outils.js (catalogue V3) ; ce module ne sert plus qu'aux jeux */
CY.route('jeux', () => view('jeux'), () => init('jeux'));
/* #jeux-pedagogiques, #jeux-detente : les jeux, ouverts sur cette section */
const fam = f => [() => (Q.jeux = '', view('jeux')), () => { init('jeux'); const s = document.getElementById('g-' + f); if (s){ if (s.tagName === 'DETAILS') s.open = true; setTimeout(() => { if (s.scrollIntoView) s.scrollIntoView({block: 'start'}); }); } }];
CY.route('jeux-pedagogiques', ...fam('edu'));
CY.route('jeux-detente', ...fam('fun'));
CY.CAT = {view, init, LIST};
})();

/* =========================================================
   Glossaire dans les articles (lot F5 : sorti de glossaire.js, chargé avec les articles seulement).
   - la première apparition de chaque terme devient un bouton discret : un clic affiche la définition dans une petite bulle ;
   - encadré « Définition » du premier terme repéré dans le corps (texte du glossaire, rien de nouveau).
   Termes et textes : glossaire.js (CY.GLOSSARY), glossaire-fr.js ou glossaire-en.js. Styles : v3/lire.css (lot 5 de la V3).
   Rien n'est envoyé ni enregistré : tout se passe dans la page.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY || !CY.GLOSSARY) return;
const {esc} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const G = CY.GLOSSARY, tx = k => G.tx(k), items = () => G.items(), byId = id => G.byId(id);

const SKIP = 'h1, h2, h3, h4, a, button, code, pre, kbd, figure, .meta, .crumbs, .sources, .kicker, .art-share, .gl-term, .c-co-def, .c-co-k, .cc-objectifs, script, style';
const MAX = 12;
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, '[\'’]').replace(/\s+/g, '[\\s\\u00a0\\u202f]+').replace(/-/g, '[-\\u2011]');
function pattern(x){
  return x.alias.concat(x.name.replace(/\s*\(.*\)$/, '')).filter((v, i, a) => v && a.indexOf(v) === i)
    .sort((a, b) => b.length - a.length)
    .map(a => ({re: new RegExp('(?<![\\p{L}\\p{N}_-])' + rx(a) + '(?![\\p{L}\\p{N}_-])', /^[A-Z0-9/ -]+$/.test(a) && /[A-Z]{2}/.test(a) ? 'u' : 'iu')}));
}
function enhance(){
  const art = document.querySelector('#main article.art'); if (!art) return;   /* lot F5 : article.c-ar-body */
  const list = items().filter(x => x.auto).map(x => ({x, ps: pattern(x)}));
  const used = new Set(); let n = 0;
  const walker = document.createTreeWalker(art, NodeFilter.SHOW_TEXT, {acceptNode: t => t.nodeValue.trim().length > 2 && !t.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT});
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes){
    if (n >= MAX) break;
    let best = null;
    for (const {x, ps} of list){
      if (used.has(x.id)) continue;
      for (const {re} of ps){ const m = re.exec(node.nodeValue); if (m && (!best || m.index < best.i)) best = {i: m.index, len: m[0].length, x}; }
    }
    if (!best) continue;
    used.add(best.x.id); n++;
    const after = node.splitText(best.i); const rest = after.splitText(best.len);
    /* un <span role="button"> et non un <button> : un bouton reste un bloc insécable (inline-block) et
       repousse le terme à la ligne suivante, ce qui laissait des lignes très courtes sur mobile.
       Le span se coupe comme le texte ; clavier : Tab, Entrée et Espace (voir plus bas). */
    const b = document.createElement('span');
    b.className = 'gl-term'; b.dataset.gl = best.x.id;
    b.setAttribute('role', 'button'); b.tabIndex = 0;
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'dialog');
    b.textContent = after.nodeValue;
    after.replaceWith(b);
    nodes.splice(nodes.indexOf(node) + 1, 0, rest); /* le reste du texte peut contenir d’autres termes */
  }
}
/* lot F5 : encadré « Définition » du premier terme repéré dans le corps de l'article (texte du glossaire, rien de nouveau),
   placé juste après le paragraphe ou la liste où il apparaît */
function definition(){
  const corps = document.querySelector('#main .c-ar-corps'); if (!corps || corps.querySelector('.c-co-def')) return;
  const b = corps.querySelector('.gl-term[data-gl]'), x = b && byId(b.dataset.gl); if (!x) return;
  let at = b; while (at.parentElement && !at.parentElement.matches('.c-ar-corps, .c-co-warn')) at = at.parentElement;
  const box = document.createElement('aside');
  box.className = 'c-co c-co-def'; box.setAttribute('aria-label', tx('def') + (L() === 'fr' ? '\u00a0: ' : ': ') + x.name);
  box.innerHTML = `<p class="c-co-k">${tx('def')}</p><p><dfn>${esc(x.name)}</dfn>${L() === 'fr' ? '\u00a0: ' : ': '}${esc(x.def)}</p><p><a class="c-ar-lnk" href="#glossaire" data-gl-go="${x.id}">${tx('see')} <span aria-hidden="true">→</span></a></p>`;
  at.after(box);
}
let pop = null, opener = null;
function closePop(back){
  if (!pop) return;
  pop.remove(); pop = null;
  if (opener){ opener.setAttribute('aria-expanded', 'false'); if (back) opener.focus(); opener = null; }
}
function openPop(b){
  const x = byId(b.dataset.gl); if (!x) return;
  closePop(false);
  opener = b; b.setAttribute('aria-expanded', 'true');
  pop = document.createElement('div');
  pop.className = 'v3 c-gl-pop gl-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', tx('def') + ' : ' + x.name);
  pop.innerHTML = `<div class="c-gl-poph"><strong>${esc(x.name)}</strong><button type="button" class="gl-x c-gl-x" aria-label="${esc(tx('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><p>${esc(x.def)}</p><a class="c-ar-lnk" href="#glossaire" data-gl-go="${x.id}">${tx('see')} <span aria-hidden="true">→</span></a>`;
  document.body.appendChild(pop);
  const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 16;
  let left = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), innerWidth - w - m);
  let top = r.bottom + 8; if (top + h > innerHeight - m && r.top - h - 8 > m) top = r.top - h - 8;
  pop.style.left = (left + scrollX) + 'px'; pop.style.top = (top + scrollY) + 'px';
  pop.querySelector('.gl-x').addEventListener('click', () => closePop(true));
  pop.querySelector('[data-gl-go]').addEventListener('click', () => { CY.GLOSSARY.go(x.id); closePop(false); });
  pop.querySelector('.gl-x').focus();
}
document.addEventListener('click', e => {
  const g = e.target.closest && e.target.closest('.c-co-def [data-gl-go]'); if (g) CY.GLOSSARY.go(g.dataset.glGo);
  const b = e.target.closest && e.target.closest('.gl-term[data-gl]');
  if (b){ e.preventDefault(); b === opener ? closePop(true) : openPop(b); return; }
  if (pop && !pop.contains(e.target)) closePop(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && pop){ e.preventDefault(); closePop(true); return; }
  /* Entrée et Espace sur un terme : comme un clic (comportement d’un bouton) */
  const b = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.gl-term[data-gl]');
  if (b){ e.preventDefault(); b.click(); }
});
addEventListener('resize', () => closePop(false));

CY.hooks.push(h => {
  closePop(false);
  if (h.startsWith('article-')){ enhance(); definition(); }
});

CY.GLART = true;
})();

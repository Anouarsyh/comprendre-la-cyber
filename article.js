/* =========================================================
   Pages d'articles : gabarit V3 (lot 5 de la refonte V3 ; styles : v3/lire.css ; règles : docs/redesign/DESIGN-SYSTEM.md § 6.8, DECISIONS V3-24 à V3-27).
   - deux mises en page selon le type (fiche F3, V3-25) : article d'introduction (niveau Débutant : lecture ample) et dossier technique
     (niveaux Intermédiaire et Avancé : plus dense, sommaire numéroté, colonne « Dans ce thème ») ; la fiche mémo est la troisième (memo.js) ;
   - en-tête : fil d'Ariane, type · thème, titre serif, chapô, couverture animée (CY.couv, images/v5/article-<slug>.svg, phase 7), fiche d'identité
     (type, thème, niveau, temps de lecture, publication, mise à jour seulement si le champ maj existe) ;
   - « Vous saurez répondre à » : les trois questions du quiz de l'article (quiz-fr.js / quiz-en.js), rien d'inventé ;
   - sommaire (colonne collante à droite à partir de 1200 px, bloc repliable au-dessus du texte sinon), progression de lecture discrète
     (CSS seul, absente si le navigateur ne sait pas) ; encadrés L'essentiel, Attention (section dont l'intertitre l'annonce), Exemple
     (paragraphe qui commence par « Exemple : »), Définition (glossaire-art.js), Essayez ; sources (lien et « consultée le » seulement
     quand la source les donne) ; quiz (quiz.js) ; fiche mémo liée ; contenus associés F3 (CY.REL) ; Précédent / Suivant dans le thème ;
   - temps de lecture : champ « min » des données (mots du corps ÷ 220, contrôlé par qa/v3-contenus-check.mjs) ;
   - « Copier le lien » et « Partager » (si le navigateur le propose), sans tiers ni requête réseau.
   Le texte des articles (articles/<langue>/<slug>.js : corps, « L'essentiel », sources) n'est pas modifié ici : seulement sa présentation.
   ========================================================= */
{
const {esc} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const TX = {
  fr: {
    toc:'Dans cet article', tocNav:'Sommaire de l’article', minRead:n => `${n} min de lecture`, rt:n => `Temps de lecture estimé : ${n} minute${n > 1 ? 's' : ''}`,
    pub:'Publié le', upd:'Mis à jour le', meta:'À propos de cet article', lvl:'Niveau',
    ess:'L’essentiel', warn:'Attention', tryK:'À essayer', src:'Sources', seen:'consultée le',
    fiche:'Fiche mémo de cet article', ficheL:'L’essentiel de cet article sur une page, à garder ou à imprimer.',
    relK:'Contenus liés', rel:'Pour aller plus loin', relNone:'Pas d’autre contenu sur ce thème pour l’instant.', allArt:'Tous les articles',
    pager:'Article précédent et suivant', prev:'Précédent', next:'Suivant',
    shareT:'Partager cet article', copy:'Copier le lien', share:'Partager',
    copied:'Lien copié dans le presse-papiers.', copyFail:'La copie automatique n’a pas fonctionné : l’adresse est sélectionnée ci-dessous, copiez-la avec Ctrl+C (ou Cmd+C).', urlLbl:'Adresse de l’article',
    fType:'Type', fTh:'Thème', fRead:'Lecture', obj:'Vous saurez répondre à', tocIn:'Dans cet article', quiz:'Testez-vous', arbre:'Dans ce thème', ex:'Exemple', typA:'Article', typD:'Dossier', off:'Le texte de cet article n’a pas pu être chargé, peut-être faute de connexion. Rechargez la page une fois en ligne : il restera ensuite lisible hors ligne.'
  },
  en: {
    toc:'In this article', tocNav:'Article contents', minRead:n => `${n} min read`, rt:n => `Estimated reading time: ${n} minute${n > 1 ? 's' : ''}`,
    pub:'Published', upd:'Updated', meta:'About this article', lvl:'Level',
    ess:'Key points', warn:'Watch out', tryK:'Try it', src:'Sources', seen:'accessed',
    fiche:'Cheat sheet for this article', ficheL:'The essentials of this article on one page, to keep or print.',
    relK:'Related content', rel:'Go further', relNone:'No other content on this theme yet.', allArt:'All articles',
    pager:'Previous and next article', prev:'Previous', next:'Next',
    shareT:'Share this article', copy:'Copy link', share:'Share',
    copied:'Link copied to the clipboard.', copyFail:'Automatic copying did not work: the address is selected below, copy it with Ctrl+C (or Cmd+C).', urlLbl:'Article address',
    fType:'Type', fTh:'Topic', fRead:'Reading time', obj:'You will be able to answer', tocIn:'In this article', quiz:'Test yourself', arbre:'On this topic', ex:'Example', typA:'Article', typD:'In-depth guide', off:'The text of this article could not be loaded, perhaps because you are offline. Reload the page once online: it will then stay readable offline.'
  }
};
const s = k => TX[L()][k];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* sommaire en colonne à droite : seulement quand la colonne de lecture (34 em) et le sommaire tiennent côte à côte */
const wide = matchMedia('(min-width: 1200px)');
const ICO = {
  toc:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  warn:'<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  ess:'<path d="M12 3.5 14.6 9l6 .6-4.5 4 1.3 5.9L12 16.4l-5.4 3.1 1.3-5.9-4.5-4 6-.6z"/>',
  play:'<path d="M8 5.5v13l10.5-6.5z"/>',
  sheet:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5v2h6v-2"/><path d="m8.5 11 1.5 1.5 3-3M8.5 16.5h7"/>'
};
const ic = k => `<svg class="c-i" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const fold = str => String(str).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const slugId = txt => 's-' + (fold(txt).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'section');
/* « L'essentiel » et sources : dans le fichier de l'article (articles/<langue>/<slug>.js, EXTRAS), depuis le lot 5 de la V3 */
const EX = slug => (typeof EXTRAS !== 'undefined' && EXTRAS[L()] && EXTRAS[L()][slug]) || null;
const day = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return ''; const d = new Date(+m[1], +m[2] - 1, +m[3]); return isNaN(d) ? '' : new Intl.DateTimeFormat(L() === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'long', year:'numeric'}).format(d); };
const WARN = /^(Attention|Beware|Watch out|Warning)\b/i, EXEMPLE = /^(Exemple|Example)\s*:/;
let io = null, onWide = null, msgTimer = 0;

function cleanup(){
  if (io){ io.disconnect(); io = null; }
  if (onWide){ wide.removeEventListener('change', onWide); onWide = null; }
  clearTimeout(msgTimer);
}

/* Intertitres de la version française (data.js) : les sections ont le même id en FR et en EN (#article-slug/s-…). */
/* lot 5 de la V3 : en anglais, ancres déjà calculées dans articles/en/<slug>.js (CORPS.ids), le corps français n'étant plus chargé */
function frIds(slug){
  try {
    const fa = typeof ARTICLES !== 'undefined' && ARTICLES.find(a => a.slug === slug);
    if (!fa || !fa.corps) return ((globalThis.CORPS || {}).ids || {})[slug] || null;
    const tpl = document.createElement('template'); tpl.innerHTML = fa.corps;   /* template : rien n’est chargé */
    return [...tpl.content.children].filter(x => x.tagName === 'H2').map(x => slugId(x.textContent));
  } catch(e){ return null; }
}
/* corps : ids des intertitres, sections « Attention » en encadré ; rend [html, intertitres] */
function body(a){
  const tpl = document.createElement('template'); tpl.innerHTML = a.corps;
  const hs = [...tpl.content.children].filter(x => x.tagName === 'H2'), fr = frIds(a.slug), same = fr && fr.length === hs.length, used = new Set();
  hs.forEach((x, i) => { let id = same ? fr[i] : slugId(x.textContent); while (used.has(id)) id += '-2'; used.add(id); x.id = id; x.tabIndex = -1; });
  hs.filter(h => WARN.test(h.textContent.trim())).forEach(h => {
    const box = document.createElement('section'); box.className = 'c-co c-co-warn'; box.setAttribute('aria-labelledby', h.id);
    const k = document.createElement('p'); k.className = 'c-co-k'; k.setAttribute('aria-hidden', 'true'); k.innerHTML = ic('warn') + esc(s('warn'));
    /* tous les nœuds jusqu'au prochain intertitre, espaces compris (le texte reste celui de l'article) */
    const run = [h]; for (let n = h.nextSibling; n && n.nodeName !== 'H2'; n = n.nextSibling) run.push(n);
    h.before(box); box.append(k, ...run);
  });
  /* lot 5 de la V3 : un paragraphe qui commence par « Exemple : » devient un encadré (texte inchangé) */
  [...tpl.content.children].filter(x => x.tagName === 'P' && EXEMPLE.test(x.textContent.trim())).forEach(p => { const box = document.createElement('div'); box.className = 'c-co c-co-ex'; p.before(box); box.append(p); });
  const wrap = document.createElement('div'); wrap.append(tpl.content);
  return [wrap.innerHTML, hs.map(h => [h.id, h.textContent.trim()])];
}
/* une source : texte simple, ou {t, url, vu} quand le lien et la date de consultation sont connus */
function source(x){
  if (!x || typeof x !== 'object') return `<li>${x}</li>`;
  const u = /^https:\/\/[^\s"<>]+$/.test(x.url || '') ? x.url : '';
  return `<li>${u ? `<a href="${esc(u)}" rel="noopener">${esc(x.t)}</a>` : esc(x.t)}${day(x.vu) ? ` <span class="c-ar-seen">(${s('seen')} <time datetime="${esc(x.vu)}">${esc(day(x.vu))}</time>)</span>` : ''}</li>`;
}
/* une carte de contenu lié (même thème, fiche F3) */
function card(id){
  const x = CY.item(id), f = CY.FICHE && CY.FICHE(id); if (!x || !f) return '';
  const d = CY.durTxt(id), TH = CY.t('TH');
  return `<li class="c-ar-card"><p class="cc-label c-ar-cf"><span class="c-ar-fmt">${esc(CY.FMT(id))}</span> · ${esc(TH[f.th])}</p><h3 class="c-ar-ct"><a href="${x.href}">${esc(x.t)}</a></h3><p class="c-ar-cd">${esc(x.d || '')}</p><p class="cc-meta c-ar-cm">${CY.lvl(f.lv)}${d ? `<span>${esc(d)}</span>` : ''}</p></li>`;
}
function view(slug){
  const A = CY.D().ARTICLES, a = A.find(x => x.slug === slug); if (!a) return null;
  const id = 'article-' + slug, f = CY.FICHE ? CY.FICHE(id) : null, x = EX(slug), TH = CY.t('TH') || {}, n = a.min;
  const v = f && f.lv > 1 ? 'dossier' : 'intro', typ = s(v === 'dossier' ? 'typD' : 'typA');
  const [html, hs] = body(a), sep = L() === 'fr' ? '\u00a0:' : ':';
  const li = l => l.map(p => `<li>${p}</li>`).join('');
  const dd = (k, val, cls = '') => val ? `<div${cls ? ` class="${cls}"` : ''}><dt>${k}</dt><dd>${val}</dd></div>` : '';
  const meta = [dd(s('fType'), `<span class="c-ar-fmt">${esc(typ)}</span>`), f && TH[f.th] ? dd(s('fTh'), esc(TH[f.th]), 'c-ar-th') : '', f ? dd(s('lvl'), CY.lvl(f.lv)) : '',
    dd(s('fRead'), `<span class="art-rt" title="${esc(s('rt')(n))}">${esc(s('minRead')(n))}</span>`),
    day(a.pub) ? dd(s('pub'), `<time datetime="${esc(a.pub)}">${esc(day(a.pub))}</time>`) : '', day(a.maj) && a.maj !== a.pub ? dd(s('upd'), `<time class="c-ar-upd" datetime="${esc(a.maj)}">${esc(day(a.maj))}</time>`) : ''].join('');
  const qz = CY.QZ && CY.QZ[L()] && CY.QZ[L()][slug];
  /* objectifs : les questions du quiz qui se comprennent seules (pas celles qui renvoient à leurs réponses : « Lequel de ces… ») */
  const obj = (qz || []).map(q => q[0]).filter(q => !/^(Laquelle|Lequel|Which one)\b|\b(lequel|laquelle|lesquels) de ces\b|\bwhich of these\b/i.test(q));
  const num = (txt, i) => v === 'dossier' && !/^\d/.test(txt) ? `<span class="cc-toc__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>` : '';
  const toc = hs.length >= 3 ? `<details class="c-ar-toc toc cc-ar__toc"${wide.matches ? ' open' : ''}><summary>${ic('toc')}<span>${s('toc')}</span><span class="c-ar-tocn" aria-hidden="true">${hs.length}</span></summary><nav aria-label="${esc(s('tocNav'))}"><ol>${hs.map(([hid, txt], i) => `<li><a href="#${esc(id)}/${hid}" data-to="${hid}">${num(txt, i)}<span>${esc(txt)}</span></a></li>`).join('')}</ol>${qz ? `<p class="cc-toc__quiz"><a href="#${esc(id)}/qz-h">${s('quiz')} <span aria-hidden="true">→</span></a></p>` : ''}</nav></details>` : '';
  const fid = CY.ficheOf ? CY.ficheOf(id) : '', fi = fid && CY.FICHE(fid);
  /* contenus associés (F3, même thème) ; précédent / suivant : les articles du même thème dans l'ordre du catalogue, sinon tous */
  const rel = (CY.REL ? CY.REL(id) : []).map(card).filter(Boolean);
  const all = A.map(y => 'article-' + y.slug), th = f ? f.th : '', same = th ? all.filter(j => CY.themeOf(j) === th) : [], seq = same.length > 1 ? same : all, j = seq.indexOf(id), m = seq.length;
  const pv = CY.item(seq[(j + m - 1) % m]), nx = CY.item(seq[(j + 1) % m]);
  /* dossier : colonne « Dans ce thème » (les articles du même thème, celui-ci marqué) */
  const arbre = v === 'dossier' && same.length > 1 ? `<nav class="cc-ar__arbre" aria-labelledby="ar-arbre"><p class="cc-label" id="ar-arbre">${s('arbre')}${th && TH[th] ? ' · ' + esc(TH[th]) : ''}</p><ol>${same.map(k => { const y = CY.item(k); return y ? `<li><a href="${y.href}"${k === id ? ' aria-current="page"' : ''}>${esc(y.t)}</a></li>` : ''; }).join('')}</ol></nav>` : '';
  return `<div class="v3 c-ar cc-ar cc-ar--${v}" data-univers="comprendre" data-variante="${v}">
  <div class="cc-lecture" aria-hidden="true"></div>
  <header class="c-ar-hd cc-ar__tete"><div class="cc-container cc-container--large">${CY.crumbs(a.titre)}
   <div class="cc-ar__tete-in"><div class="cc-stack cc-stack--3"><p class="cc-label cc-label--univers">${esc(typ)}${f && TH[f.th] ? ` · ${esc(TH[f.th])}` : ''}</p>
   <h1 class="c-ar-h1 cc-ar__titre" id="ar-t">${esc(a.titre)}</h1><p class="c-ar-chapo chapo cc-chapo">${esc(a.chapo)}</p></div>
   <div class="cc-ar__couv" data-couv="${esc(slug)}" aria-hidden="true">${CY.couv ? CY.couv(id) : ''}</div></div>
   <dl class="cc-fiche c-ar-meta" aria-label="${esc(s('meta'))}">${meta}</dl>
  </div></header>
  <div class="cc-container cc-container--large"><div class="c-ar-lay cc-ar__grille${toc ? ' has-toc' : ''}${arbre ? ' has-arbre' : ''}">${arbre}${toc}
  <article class="art c-ar-body cc-ar__texte" aria-labelledby="ar-t">
   ${obj.length ? `<section class="cc-objectifs" aria-labelledby="ar-obj"><h2 id="ar-obj">${s('obj')}${sep}</h2><ul>${obj.map(q => `<li>${esc(q)}</li>`).join('')}</ul></section>` : ''}
   ${x && x.pts ? `<section class="c-co c-co-ess essentials" aria-labelledby="art-ess"><h2 class="c-co-t" id="art-ess">${ic('ess')}${s('ess')}</h2><ol>${li(x.pts)}</ol></section>` : ''}
   <div class="c-ar-corps cc-prose">${a.corps ? html : `<p class="cc-ar__hors-ligne" role="status">${s('off')}</p>`}</div>
   ${a.outil ? `<section class="c-co c-co-try cc-essayez" aria-labelledby="art-try"><div><h2 class="c-co-t cc-essayez__label" id="art-try">${ic('play')}${s('tryK')}</h2></div><p><a class="c-cta cc-btn cc-btn--primaire" href="${esc(a.outil[0])}">${esc(a.outil[1])} <span aria-hidden="true">→</span></a></p></section>` : ''}
   ${x && x.src ? `<section class="c-ar-src sources" aria-labelledby="art-src"><h2 class="c-ar-h2" id="art-src">${s('src')}</h2><ol>${x.src.map(source).join('')}</ol></section>` : ''}
   ${fi && fi.t ? `<aside class="c-ar-mm mm-art" aria-labelledby="ar-mm"><p class="c-ar-mmk" id="ar-mm">${ic('sheet')}${s('fiche')}</p><p>${s('ficheL')}</p><p><a class="c-ar-lnk" href="#${fid}">${esc(fi.t)} <span aria-hidden="true">→</span></a></p></aside>` : ''}
   <section class="c-ar-share art-share" aria-labelledby="sh-k"><h2 class="c-ar-shk" id="sh-k">${ic('share')}${s('shareT')}</h2><div class="sh-btns"><button type="button" class="c-cta2 cc-btn cc-btn--secondaire" id="sh-copy">${ic('link')}<span>${s('copy')}</span></button></div><p class="sh-msg" id="sh-msg" role="status" aria-live="polite"></p><input class="sh-url" id="sh-url" type="text" readonly hidden aria-label="${esc(s('urlLbl'))}"></section>
  </article></div></div>
  <section class="c-ar-rel related cc-container cc-container--large" aria-labelledby="rel-h"><p class="cc-label c-ar-k">${s('relK')}${th && TH[th] ? ' · ' + esc(TH[th]) : ''}</p><h2 class="c-ar-h2" id="rel-h">${s('rel')}</h2>
   ${rel.length ? `<ul class="c-ar-cards" data-reveal>${rel.join('')}</ul>` : `<p>${s('relNone')}</p>`}<p><a class="c-ar-lnk cc-btn cc-btn--discret" href="#articles">${s('allArt')} <span aria-hidden="true">→</span></a></p></section>
  ${pv && nx && m > 1 ? `<nav class="c-ar-pg pager cc-pager cc-container cc-container--large" aria-label="${esc(s('pager'))}"><a class="pv" href="${pv.href}" rel="prev"><small><span aria-hidden="true">← </span>${s('prev')}</small><b>${esc(pv.t)}</b></a><a class="nx" href="${nx.href}" rel="next"><small>${s('next')}<span aria-hidden="true"> →</span></small><b>${esc(nx.t)}</b></a></nav>` : ''}
  </div>`;
}

/* sommaire : section en cours surlignée, défilement sans redessiner, adresse de la section */
function toc(h){
  const box = document.querySelector('#main .c-ar-toc'); if (!box) return;
  const links = [...box.querySelectorAll('a[data-to]')], hs = links.map(a => document.getElementById(a.dataset.to)).filter(Boolean);
  box.addEventListener('click', e => {
    const a = e.target.closest('a[data-to]'); if (!a) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;   /* nouvel onglet : le navigateur suit le lien */
    e.preventDefault();
    const t = document.getElementById(a.dataset.to); if (!t) return;
    t.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block:'start'});
    t.focus({preventScroll:true});
    mark(a.dataset.to);
    if (!wide.matches) box.open = false;
    try { history.replaceState(history.state, '', '#' + h + '/' + a.dataset.to); } catch(err){}
  });
  onWide = () => { box.open = wide.matches; }; wide.addEventListener('change', onWide);
  let cur = null;
  function mark(force){
    let id = force || null;
    if (!id){ const line = innerHeight * 0.34; hs.forEach(x => { if (x.getBoundingClientRect().top <= line) id = x.id; }); }
    if (id === cur) return; cur = id;
    links.forEach(a => { if (a.dataset.to === id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }
  if ('IntersectionObserver' in window){
    /* zone observée : de très haut jusqu'à la ligne ; un intertitre change d'état quand il la franchit, même après un saut */
    io = new IntersectionObserver(() => mark(), {rootMargin:'99999px 0px -66% 0px', threshold:0});
    hs.forEach(x => io.observe(x));
  }
  mark();
}
function share(h){
  const sec = document.querySelector('#main .c-ar-share'); if (!sec) return;
  /* la copie statique de l'article (fr/ ou en/) : elle a son titre, sa description et son image d'aperçu */
  const url = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') + L() + '/' + h + '/';
  const title = (document.querySelector('#main h1') || {}).textContent || document.title, text = (document.querySelector('#main .chapo') || {}).textContent || '';
  const msg = sec.querySelector('#sh-msg'), field = sec.querySelector('#sh-url'), copyBtn = sec.querySelector('#sh-copy');
  field.value = url;
  if (typeof navigator.share === 'function'){
    sec.querySelector('.sh-btns').insertAdjacentHTML('beforeend', `<button type="button" class="c-cta2" id="sh-share">${ic('share')}<span>${s('share')}</span></button>`);
    sec.querySelector('#sh-share').addEventListener('click', () => { navigator.share({title, text, url}).catch(() => {}); });
  }
  const say = (txt, ok) => {
    clearTimeout(msgTimer);
    msg.innerHTML = (ok ? ic('check') : '') + esc(txt);
    msg.classList.toggle('ok', !!ok);
    if (ok) msgTimer = setTimeout(() => { if (msg.isConnected){ msg.textContent = ''; msg.classList.remove('ok'); } }, 5000);
  };
  const fallback = () => { field.hidden = false; field.focus(); field.select(); say(s('copyFail'), false); };
  copyBtn.addEventListener('click', () => {
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => { field.hidden = true; say(s('copied'), true); }, fallback);
    else fallback();
  });
}
function enhance(h){
  const art = document.querySelector('#main .c-ar'); if (!art || art.dataset.rich) return;
  art.dataset.rich = '1';
  toc(h); share(h);
}

CY.hooks.push(h => { cleanup(); if (h.startsWith('article-')) enhance(h); });
/* présent = module exécuté (lazy.js : data-ready) */
CY.ARTICLE = {view, enhance};
}

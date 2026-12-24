/* =========================================================
   Pages d'articles : temps de lecture, sommaire et partage sans traceur.
   - temps de lecture calculé sur le texte affiché (environ 220 mots par minute) ;
   - gabarit de lecture (lot R4, labo.css chargée avec ce module) : l’article est posé dans .art-lay ;
   - sommaire construit à partir des intertitres (h2), section en cours surlignée ;
     colonne collante à gauche du texte à partir de 1024 px, bloc repliable sous l’illustration sur mobile ; masqué sous 3 intertitres ;
   - « Copier le lien » (presse-papiers) et « Partager » (seulement si le navigateur le propose).
   Aucun service tiers, aucune requête réseau.
   ========================================================= */
{
const {esc} = CY;
const L = () => CY.LANG;
const TX = {
  fr: {
    toc:'Sommaire', tocNav:'Sommaire de l’article', minRead:'min de lecture', rt:n => `Temps de lecture estimé : ${n} minute${n > 1 ? 's' : ''}`,
    shareK:'Partager', shareT:'Partager cet article', copy:'Copier le lien', share:'Partager',
    copied:'Lien copié dans le presse-papiers.', copyFail:'La copie automatique n’a pas fonctionné : l’adresse est sélectionnée ci-dessous, copiez-la avec Ctrl+C (ou Cmd+C).', urlLbl:'Adresse de l’article'
  },
  en: {
    toc:'Contents', tocNav:'Article contents', minRead:'min read', rt:n => `Estimated reading time: ${n} minute${n > 1 ? 's' : ''}`,
    shareK:'Share', shareT:'Share this article', copy:'Copy link', share:'Share',
    copied:'Link copied to the clipboard.', copyFail:'Automatic copying did not work: the address is selected below, copy it with Ctrl+C (or Cmd+C).', urlLbl:'Article address'
  }
};
const s = k => TX[L()][k];
const WPM = 220;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 1024px)');
const ICO = {
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  toc:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>'
};
const svg = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const fold = str => String(str).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let io = null, onWide = null, msgTimer = 0;

function cleanup(){
  if (io){ io.disconnect(); io = null; }
  if (onWide){ wide.removeEventListener('change', onWide); onWide = null; }
  clearTimeout(msgTimer);
}

/* Words of the article's own text (same count as the article cards, so both always show the same figure). */
function readingMinutes(slug){
  const a = CY.D().ARTICLES.find(x => x.slug === slug);
  const n = a ? String(a.corps).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length : 0;
  return Math.max(1, Math.round(n / WPM));
}
function readingTime(art, slug){
  const meta = art.querySelector('.meta'); if (!meta) return;
  const n = readingMinutes(slug);
  let sp = meta.querySelector('.art-rt');
  if (!sp){ sp = document.createElement('li'); sp.className = 'pill art-rt'; meta.append(sp); }
  sp.innerHTML = svg('clock') + esc(`${n} ${s('minRead')}`);
  sp.title = s('rt')(n);
}

/* Intertitres de la version française de l’article (data.js) : ils donnent aux sections le même id en FR et en EN,
   pour qu’un lien vers une section (#article-slug/s-…) mène au même endroit dans les deux langues. */
function frHeadings(slug){
  try {
    const fa = typeof ARTICLES !== 'undefined' && ARTICLES.find(a => a.slug === slug);
    if (!fa) return null;
    const tpl = document.createElement('template'); tpl.innerHTML = fa.corps;   /* template : rien n’est chargé */
    return [...tpl.content.children].filter(x => x.tagName === 'H2').map(x => x.textContent);
  } catch(e){ return null; }
}
const slugId = txt => 's-' + (fold(txt).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'section');
function toc(art, h){
  const hs = [...art.querySelectorAll(':scope > h2')];
  const fr = frHeadings(h.slice(8)), same = fr && fr.length === hs.length;
  const used = new Set();
  hs.forEach((x, i) => {
    let id = slugId(same ? fr[i] : x.textContent);
    while (used.has(id) || document.getElementById(id) && document.getElementById(id) !== x) id += '-2';
    used.add(id); x.id = id; x.tabIndex = -1;
  });
  if (hs.length < 3) return;
  const box = document.createElement('details');
  box.className = 'toc';
  /* chaque entrée a sa propre adresse : #article-slug/id-de-section (lien partageable, compris par le routeur) */
  box.innerHTML = `<summary>${svg('toc')}<span>${s('toc')}</span><span class="toc-n" aria-hidden="true">${hs.length}</span></summary><nav aria-label="${esc(s('tocNav'))}"><ol>${hs.map(x => `<li><a href="#${esc(h)}/${x.id}" data-to="${x.id}">${esc(x.textContent.trim())}</a></li>`).join('')}</ol></nav>`;
  const links = [...box.querySelectorAll('a')];
  box.addEventListener('click', e => {
    const a = e.target.closest('a[data-to]'); if (!a) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;   /* nouvel onglet : le navigateur suit le lien */
    e.preventDefault();
    const t = document.getElementById(a.dataset.to); if (!t) return;
    t.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block:'start'});
    t.focus({preventScroll:true});
    mark(a.dataset.to);
    /* l’adresse affichée devient celle de la section, sans redessiner la page */
    try { history.replaceState(history.state, '', '#' + h + '/' + a.dataset.to); } catch(err){}
  });
  /* Wide screens: the contents sit in a sticky column beside the text. Narrow screens: a folded block under the illustration. */
  const lay = art.parentElement;
  const place = () => {
    if (wide.matches){ lay.prepend(box); box.open = true; }
    else { (art.querySelector('.art-cover') || art.querySelector('.ah') || art.querySelector('h1')).after(box); box.open = false; }
  };
  place();
  onWide = place; wide.addEventListener('change', onWide);
  /* Current section: the last heading that has passed the upper third of the screen. */
  let cur = null;
  function mark(force){
    let id = force || null;
    if (!id){ const line = innerHeight * 0.34; hs.forEach(x => { if (x.getBoundingClientRect().top <= line) id = x.id; }); }
    if (id === cur) return; cur = id;
    links.forEach(a => { if (a.dataset.to === id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }
  if ('IntersectionObserver' in window){
    /* The observed zone runs from far above the page down to the line: a heading changes state exactly when it crosses the line, even after a jump. */
    io = new IntersectionObserver(() => mark(), {rootMargin:'99999px 0px -66% 0px', threshold:0});
    hs.forEach(x => io.observe(x));
  }
  mark();
}

function share(art, h){
  /* Share the static copy of the article (fr/ or en/): it has its own title, description and preview image. */
  const url = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') + (document.documentElement.lang === 'en' ? 'en' : 'fr') + '/' + h + '/';
  const title = (art.querySelector('h1') || {}).textContent || document.title;
  const text = (art.querySelector('.chapo') || {}).textContent || '';
  const sec = document.createElement('section');
  sec.className = 'art-share';
  sec.setAttribute('aria-labelledby', 'sh-k');
  sec.innerHTML = `<p class="kicker" id="sh-k">${svg('share')}${s('shareT')}</p>
    <div class="sh-btns"><button type="button" class="alt" id="sh-copy">${svg('link')}<span>${s('copy')}</span></button>${typeof navigator.share === 'function' ? `<button type="button" class="alt" id="sh-share">${svg('share')}<span>${s('share')}</span></button>` : ''}</div>
    <p class="sh-msg" id="sh-msg" role="status" aria-live="polite"></p>
    <input class="sh-url" id="sh-url" type="text" readonly hidden aria-label="${esc(s('urlLbl'))}" value="${esc(url)}">`;
  art.append(sec);
  const msg = sec.querySelector('#sh-msg'), field = sec.querySelector('#sh-url'), copyBtn = sec.querySelector('#sh-copy');
  const say = (txt, ok) => {
    clearTimeout(msgTimer);
    msg.innerHTML = (ok ? svg('check') : '') + esc(txt);
    msg.classList.toggle('ok', !!ok);
    if (ok) msgTimer = setTimeout(() => { if (msg.isConnected){ msg.textContent = ''; msg.classList.remove('ok'); } }, 5000);
  };
  const fallback = () => { field.hidden = false; field.focus(); field.select(); say(s('copyFail'), false); };
  copyBtn.addEventListener('click', () => {
    if (navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(url).then(() => { field.hidden = true; say(s('copied'), true); }, fallback);
    } else fallback();
  });
  const sb = sec.querySelector('#sh-share');
  if (sb) sb.addEventListener('click', () => { navigator.share({title, text, url}).catch(() => {}); });
}

function enhance(h){
  const art = document.querySelector('#main .art');
  if (!art || art.dataset.rich) return;
  art.dataset.rich = '1';
  const lay = document.createElement('div');
  lay.className = 'art-lay';
  art.before(lay); lay.append(art);
  readingTime(art, h.slice(8));
  toc(art, h);
  share(art, h);
}

CY.hooks.push(h => { cleanup(); if (h.startsWith('article-')) enhance(h); });
/* présent = module exécuté (lazy.js : data-ready) */
CY.ARTICLE = {enhance};
}

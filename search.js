/* =========================================================
   Recherche rapide sur tout le site : articles, outils et jeux.
   L'index est construit dans le navigateur à partir des contenus déjà chargés
   (data.js, data-en.js, extras.js et les textes de app.js) : rien n'est envoyé.
   Ouverture : bouton loupe de l'en-tête, touche « / », Ctrl+K ou Cmd+K.
   ========================================================= */
{
const {esc, UI} = CY;
const L = () => CY.LANG;
const TX = {
  fr: {
    btn:'Rechercher sur le site', btnV:'Rechercher', title:'Rechercher sur le site', field:'Rechercher un article, un outil ou un jeu', ph:'Phishing, mot de passe, risque…',
    close:'Fermer la recherche', results:'Résultats', sugg:'Suggestions',
    count:n => n === 1 ? '1 résultat' : `${n} résultats`,
    none:q => `Aucun résultat pour « ${q} ».`, noneHint:'Vérifiez l’orthographe, essayez un mot plus court, ou parcourez les rubriques :',
    hint:'↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer', rubrics:['Articles','Outils','Jeux'],
    groups:{article:'Articles', tool:'Outils', game:'Jeux', page:'Pages'},
    propose:'Proposer ce sujet', proposeNote:'Ouvre un formulaire public sur GitHub (compte requis). Le site n’envoie rien.'
  },
  en: {
    btn:'Search the site', btnV:'Search', title:'Search the site', field:'Search for an article, a tool or a game', ph:'Phishing, password, risk…',
    close:'Close search', results:'Results', sugg:'Suggestions',
    count:n => n === 1 ? '1 result' : `${n} results`,
    none:q => `No results for “${q}”.`, noneHint:'Check the spelling, try a shorter word, or browse the sections:',
    hint:'↑ ↓ to choose · Enter to open · Esc to close', rubrics:['Articles','Tools','Games'],
    groups:{article:'Articles', tool:'Tools', game:'Games', page:'Pages'},
    propose:'Suggest this topic', proposeNote:'Opens a public form on GitHub (account needed). This site sends nothing.'
  }
};
const s = k => TX[L()][k];
const SUGG = ['article-reperer-phishing', 'outil-mdp', 'jeu-phishing', 'article-histoire-chiffrement', 'outil-risques'];
/* Short lead texts of the tool and game pages, so a search also finds words used on those pages. */
const LEADS = {'outil-risques':'rL', 'outil-vulns':'vL', 'outil-mdp':'pL', 'jeu-phishing':'phL', 'jeu-attaque':'chL', 'outil-radiographie':'rxL'};
const ICO = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  go:'<path d="M5 12h13M13 6l6 6-6 6"/>'
};
const svg = (k, c) => `<svg class="${c || 'i'}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- text folding: case and accent insensitive, with a map back to the original characters ---------- */
const foldCh = c => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ß/g, 'ss');
function foldMap(str){
  let n = ''; const map = [];
  for (let i = 0; i < str.length; i++){ const f = foldCh(str[i]); for (let j = 0; j < f.length; j++){ n += f[j]; map.push(i); } }
  return {n, map};
}
const fold = str => foldMap(String(str || '')).n;
const parser = new DOMParser();
const plainText = html => parser.parseFromString(String(html || '').replace(/<\/?(p|h[1-6]|li|ul|ol|dl|dt|dd|blockquote|div|section|figure|figcaption|table|tr|td|th|br|hr)\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, ''), 'text/html').documentElement.textContent.replace(/\s+/g, ' ').trim();

/* ---------- index ---------- */
let IDX = null, idxLang = '';
function build(){
  const U = UI[L()], out = [];
  const ex = typeof EXTRAS !== 'undefined' && EXTRAS[L()] ? EXTRAS[L()] : {};
  CY.D().ARTICLES.forEach(a => {
    const x = ex[a.slug] || {};
    out.push({id:'article-' + a.slug, type:'article', t:a.titre, d:a.chapo, b:plainText(a.corps + ' ' + (x.pts || []).join(' ')), k:a.cat || ''});
  });
  (U.tools || []).forEach(([id, tt, d]) => out.push({id, type:'tool', t:tt, d, b:plainText(U[LEADS[id]] || ''), k:''}));
  [...(U.games || []), ...(U.fun || [])].forEach(([id, tt, d]) => out.push({id, type:'game', t:tt, d, b:plainText(U[LEADS[id]] || ''), k:''}));
  (CY.PAGES ? CY.PAGES() : []).forEach(([id, tt, d, b]) => out.push({id, type:'page', t:tt, d, b:plainText(b), k:''}));
  out.forEach((x, i) => { x.o = i; x.ft = fold(x.t); x.fd = fold(x.d); x.fb = fold(x.b); x.fk = fold(x.k); });
  IDX = out; idxLang = L();
}
const index = () => { if (!IDX || idxLang !== L()) build(); return IDX; };

function words(q){
  let w = fold(q).split(/[\s,;:.!?«»"“”()[\]{}\/\\|+*=<>-]+/).map(x => x.replace(/^'+|'+$/g, '')).filter(Boolean);
  if (w.length > 1) w = w.filter(x => x.length > 1);
  return [...new Set(w)];
}
const atStart = (txt, i) => i === 0 || /[^a-z0-9]/.test(txt[i - 1]);
/* Words match from their start (« passe » finds « passer », « cle » does not find « siècles »). */
function pos(txt, w, from){
  let i = txt.indexOf(w, from || 0);
  while (i >= 0 && !atStart(txt, i)) i = txt.indexOf(w, i + 1);
  return i;
}
const count = (txt, w) => { let n = 0, i = pos(txt, w); while (i >= 0 && n < 10){ n++; i = pos(txt, w, i + w.length); } return n; };
function find(q){
  const W = words(q); if (!W.length) return [];
  const res = [];
  for (const x of index()){
    let sc = 0, inT = 0, ok = true;
    for (const w of W){
      const it = pos(x.ft, w), id = pos(x.fd, w), ik = pos(x.fk, w), ib = pos(x.fb, w);
      if (it < 0 && id < 0 && ik < 0 && ib < 0){ ok = false; break; }
      if (it >= 0){ inT++; sc += 100 + (it === 0 ? 20 : 0); }
      else if (id >= 0 || ik >= 0) sc += 25;
      else sc += 5 + count(x.fb, w);
    }
    if (!ok) continue;
    if (inT === W.length) sc += 150;
    if (x.ft.startsWith(W[0])) sc += 30;
    res.push({x, sc, inT});
  }
  /* Title matches always come first, then the score, then the site's own order. */
  return res.sort((a, b) => b.inT - a.inT || b.sc - a.sc || a.x.o - b.x.o).map(r => r.x);
}

/* ---------- highlighting and snippets ---------- */
function hl(str, W){
  const {n, map} = foldMap(str), R = [];
  W.forEach(w => { let i = pos(n, w); while (i >= 0){ R.push([map[i], map[i + w.length - 1] + 1]); i = pos(n, w, i + w.length); } });
  if (!R.length) return esc(str);
  R.sort((a, b) => a[0] - b[0]);
  const M = [R[0].slice()];
  R.slice(1).forEach(r => { const m = M[M.length - 1]; if (r[0] <= m[1]) m[1] = Math.max(m[1], r[1]); else M.push(r.slice()); });
  let out = '', p = 0;
  M.forEach(([a, b]) => { out += esc(str.slice(p, a)) + '<mark>' + esc(str.slice(a, b)) + '</mark>'; p = b; });
  return out + esc(str.slice(p));
}
function snippet(x, W){
  /* The description when it and the title hold every word; otherwise the passage of the text around the longest word found there. */
  if (!W.length || W.every(w => pos(x.fd, w) >= 0 || pos(x.ft, w) >= 0)) return hl(x.d, W);
  const w = [...W].sort((a, b) => b.length - a.length).find(v => pos(x.fb, v) >= 0);
  if (!w) return hl(x.d, W);
  const {n, map} = foldMap(x.b), o = map[pos(n, w)];
  let a = Math.max(0, o - 60), b = Math.min(x.b.length, o + 120);
  if (a > 0){ const sp = x.b.indexOf(' ', a); a = sp >= 0 && sp < o ? sp + 1 : a; }
  if (b < x.b.length){ const sp = x.b.lastIndexOf(' ', b); b = sp > o ? sp : b; }
  return (a > 0 ? '… ' : '') + hl(x.b.slice(a, b), W) + (b < x.b.length ? ' …' : '');
}

/* ---------- header button ---------- */
const btn = document.createElement('button');
btn.type = 'button'; btn.className = 'srch-btn'; btn.id = 'srch-btn';
btn.setAttribute('aria-haspopup', 'dialog');
btn.setAttribute('aria-keyshortcuts', '/ Control+K Meta+K');
btn.innerHTML = svg('search') + '<span class="srch-v"></span><kbd aria-hidden="true">/</kbd>';
const langBox = document.getElementById('lang');
if (langBox) langBox.before(btn); else document.querySelector('.top-in')?.append(btn);

/* ---------- dialog ---------- */
const dlg = document.createElement('dialog');
dlg.className = 'srch'; dlg.id = 'srch';
dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'srch-t');
document.body.append(dlg);
let active = -1, shown = [], lastFocus = null, stTimer = 0, downOnBack = false;

function labels(){
  btn.setAttribute('aria-label', s('btn'));
  btn.querySelector('.srch-v').textContent = s('btnV');
  btn.title = s('btn') + ' (/)';
}
function frame(){
  dlg.innerHTML = `<div class="srch-box">
    <h2 class="srch-t" id="srch-t">${s('title')}</h2>
    <div class="srch-f">${svg('search', 'i srch-ic')}<input id="srch-q" type="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="srch-list" aria-describedby="srch-hint" aria-label="${esc(s('field'))}" placeholder="${esc(s('ph'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button" class="srch-x" id="srch-x" aria-label="${esc(s('close'))}">${svg('close')}</button></div>
    <div class="srch-body">
      <p class="srch-lh" id="srch-lh"></p>
      <div class="srch-list" id="srch-list" role="listbox" aria-labelledby="srch-lh"></div>
      <div class="srch-none" id="srch-none" hidden></div>
    </div>
    <div class="srch-foot"><p class="srch-st" id="srch-st" role="status"></p><p class="srch-hint" id="srch-hint">${s('hint')}</p></div>
  </div>`;
  const q = dlg.querySelector('#srch-q');
  q.addEventListener('input', update);
  dlg.querySelector('#srch-x').addEventListener('click', () => close(true));
  const list = dlg.querySelector('#srch-list');
  list.addEventListener('mousedown', e => e.preventDefault());
  list.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) go(shown[+o.dataset.i]); });
  list.addEventListener('mousemove', e => { const o = e.target.closest('[role=option]'); if (o && +o.dataset.i !== active) select(+o.dataset.i, false); });
}
const $d = sel => dlg.querySelector(sel);

function update(){
  const q = $d('#srch-q'), v = q.value.trim(), W = words(v);
  const list = $d('#srch-list'), none = $d('#srch-none'), lh = $d('#srch-lh');
  /* suggestions ou résultats, groupés par type (articles, outils, jeux, pages) ; les groupes suivent le rang de leur meilleur résultat */
  const by = new Map();
  (W.length ? find(v) : SUGG.map(id => index().find(x => x.id === id)).filter(Boolean)).forEach(x => { if (!by.has(x.type)) by.set(x.type, []); by.get(x.type).push(x); });
  const G = [...by];
  shown = G.flatMap(g => g[1]);
  lh.textContent = s(W.length ? 'results' : 'sugg');
  let i = 0;
  const opt = x => `<li role="option" id="srch-o${i}" class="srch-o" data-i="${i++}" aria-selected="false"><span class="srch-tx"><b>${hl(x.t, W)}</b><span class="srch-d">${snippet(x, W)}</span></span>${svg('go', 'i srch-go')}</li>`;
  list.innerHTML = G.map(([k, L]) => `<ul class="srch-g" role="group" aria-labelledby="srch-g-${k}"><li class="srch-gh" role="presentation" id="srch-g-${k}">${esc(s('groups')[k] || k)}</li>${L.map(opt).join('')}</ul>`).join('');
  const empty = W.length > 0 && !shown.length;
  list.hidden = lh.hidden = empty;
  none.hidden = !empty;
  if (empty){
    const R = s('rubrics');
    none.innerHTML = `<p class="srch-none-t">${esc(s('none')(v))}</p><p>${s('noneHint')}</p><p class="srch-rub">${['articles','outils','jeux'].map((k, i) => `<a href="#${k}">${R[i]}</a>`).join('')}</p>${topic(v)}`;
  }
  q.setAttribute('aria-expanded', String(!empty && shown.length > 0));
  select(W.length && shown.length ? 0 : -1, true);
  /* The live region speaks once the person pauses typing, not at every key. */
  clearTimeout(stTimer);
  stTimer = setTimeout(() => { const st = $d('#srch-st'); if (!st) return; st.textContent = !W.length ? '' : empty ? s('none')(v) : s('count')(shown.length); st.classList.toggle('vh', empty); }, 350);
}
/* No result: offer to suggest the topic as a pre-filled GitHub issue (a plain link; nothing is sent by the site). */
function topic(v){
  if (typeof CY.issueUrl !== 'function') return '';
  const q = v.slice(0, 120), t = CY.t;
  const body = `${q}\n\n${t('topicBody')}\n\n\n---\n${t('fbLang')}${t('sep')}${L().toUpperCase()}\n${t('fbPrivate')}`;
  return `<p class="srch-prop"><a class="vf-btn" href="${esc(CY.issueUrl('[Sujet] ' + q, body))}" rel="noopener">${esc(s('propose'))}</a><small>${esc(s('proposeNote'))}</small></p>`;
}
function select(i, scroll){
  const q = $d('#srch-q'), opts = [...dlg.querySelectorAll('[role=option]')];
  active = i;
  opts.forEach((o, k) => { const on = k === i; o.setAttribute('aria-selected', String(on)); o.classList.toggle('on', on); });
  if (i >= 0 && opts[i]){ q.setAttribute('aria-activedescendant', opts[i].id); if (scroll !== false) opts[i].scrollIntoView({block:'nearest'}); }
  else q.removeAttribute('aria-activedescendant');
}
function go(x){
  if (!x) return;
  close(false);
  if ((CY.here ? CY.here() : location.hash.slice(1) || 'accueil') === x.id) restore();
  else location.hash = x.id;
}
function restore(){
  const el = lastFocus && lastFocus !== document.body && document.body.contains(lastFocus) ? lastFocus : btn;
  el.focus();
}
/* Glossary, memo sheets, article extras and legal pages are loaded on demand (lazy.js, data-need="search"):
   the dialog opens at once, and the index is rebuilt as soon as they arrive. */
const more = () => (window.CYLazy && CYLazy.need ? CYLazy.need('search') : Promise.resolve(0)).catch(() => 0);
function open(){
  if (dlg.open) return;
  lastFocus = document.activeElement;
  frame();
  update();
  document.documentElement.classList.add('srch-on');
  dlg.showModal();
  $d('#srch-q').focus();
  more().then(n => { if (!n) return; IDX = null; if (dlg.open && $d('#srch-q')) update(); });
}
function close(back){
  if (!dlg.open) return;
  clearTimeout(stTimer);
  dlg.close();
  document.documentElement.classList.remove('srch-on');
  if (back) restore();
}

/* anticipation: pointer over the button, a press or keyboard focus starts the download */
['pointerover', 'pointerdown', 'focus'].forEach(ev => btn.addEventListener(ev, () => { more(); }, {passive:true, once:true}));
btn.addEventListener('click', () => { lastFocus = btn; open(); if (document.activeElement !== $d('#srch-q')) $d('#srch-q').focus(); });
dlg.addEventListener('cancel', e => { e.preventDefault(); close(true); });
/* Clicking the dimmed area around the box closes the dialog (only when the press started there too). */
dlg.addEventListener('pointerdown', e => { downOnBack = e.target === dlg; });
dlg.addEventListener('click', e => { if (e.target === dlg && downOnBack) close(true); downOnBack = false; });
dlg.addEventListener('click', e => { if (e.target.closest('.srch-rub a')) close(false); });
dlg.addEventListener('keydown', e => {
  e.stopPropagation();   /* the page's own shortcuts (games) must not react while the dialog is open */
  const n = shown.length;
  if (e.key === 'Escape'){ e.preventDefault(); close(true); return; }
  if (e.key === 'Tab'){
    const F = [...dlg.querySelectorAll('input, button, a[href]')].filter(el => !el.closest('[hidden]'));
    const i = F.indexOf(document.activeElement);
    e.preventDefault();
    F[(i + (e.shiftKey ? F.length - 1 : 1) + F.length) % F.length].focus();
    return;
  }
  if (e.target.id !== 'srch-q') return;
  if (e.key === 'ArrowDown' && n){ e.preventDefault(); select(active < n - 1 ? active + 1 : 0); }
  else if (e.key === 'ArrowUp' && n){ e.preventDefault(); select(active > 0 ? active - 1 : n - 1); }
  else if (e.key === 'Enter'){ e.preventDefault(); if (active >= 0) go(shown[active]); }
});

/* ---------- keyboard shortcuts: "/" and Ctrl+K / Cmd+K, never while typing in a field ---------- */
const typing = el => !!el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName || ''));
document.addEventListener('keydown', e => {
  if (dlg.open || e.defaultPrevented || typing(e.target)) return;
  const k = (e.key || '').toLowerCase();
  if ((k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) || (k === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey)){
    e.preventDefault(); open();
  }
});

labels();
/* After each page draw: follow the language (labels now, index on next search). */
CY.hooks.push(() => { labels(); if (idxLang && idxLang !== L()) IDX = null; });
}

/* =========================================================
   Palette de recherche (lot F2) : articles, fiches, outils, jeux et pages du site.
   L'index est construit dans le navigateur à partir des contenus déjà chargés (data.js, data-en.js, extras.js,
   les textes de app.js et des modules) : rien n'est envoyé. Ce fichier est chargé à la demande (lazy.js, data-need="palette")
   à la première ouverture : bouton de la barre du haut, touche « / », Ctrl+K ou ⌘K (raccourcis tenus par app.js).
   - résultats groupés Aide / Lire / Outils / Jeux (puis « Le site »), le thème du contenu en pastille ;
   - synonymes FR et EN (instagram → compte piraté, sms → faux message, cvss → outil Vulnérabilités…) ;
   - commandes tapées (« cvss », « phishing », « dmarc »…) : le bon contenu en tête, marqué « Aller à » ;
   - si aucun contenu ne contient tous les mots : « Résultats proches » (au moins un des mots).
   ========================================================= */
{
const {esc, UI} = CY;
const L = () => CY.LANG;
const TX = {
  fr: {
    title:'Rechercher sur le site', field:'Rechercher un article, un outil, un jeu ou une situation', ph:'Compte piraté, SMS, CVSS, mot de passe…',
    close:'Fermer la recherche', results:'Résultats', near:'Résultats proches', nearL:'Aucun contenu ne contient tous les mots : voici ceux qui en contiennent au moins un.', sugg:'Suggestions', cmd:'Aller à',
    count:n => n === 1 ? '1 résultat' : `${n} résultats`,
    none:q => `Aucun résultat pour « ${q} ».`, noneHint:'Vérifiez l’orthographe, essayez un mot plus court, ou parcourez les rubriques :',
    hint:'↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer', rubrics:[['aide','Aide'],['articles','Lire'],['outils','Outils'],['jeux','Jeux']],
    groups:{aide:'Aide', lire:'Lire', outil:'Outils', jeu:'Jeux', site:'Le site'},
    propose:'Proposer ce sujet', proposeNote:'Ouvre un formulaire public sur GitHub (compte requis). Le site n’envoie rien.'
  },
  en: {
    title:'Search the site', field:'Search for an article, a tool, a game or a situation', ph:'Hacked account, text, CVSS, password…',
    close:'Close search', results:'Results', near:'Close matches', nearL:'Nothing contains every word: here is what contains at least one.', sugg:'Suggestions', cmd:'Go to',
    count:n => n === 1 ? '1 result' : `${n} results`,
    none:q => `No results for “${q}”.`, noneHint:'Check the spelling, try a shorter word, or browse the sections:',
    hint:'↑ ↓ to choose · Enter to open · Esc to close', rubrics:[['aide','Help'],['articles','Read'],['outils','Tools'],['jeux','Games']],
    groups:{aide:'Help', lire:'Read', outil:'Tools', jeu:'Games', site:'The site'},
    propose:'Suggest this topic', proposeNote:'Opens a public form on GitHub (account needed). This site sends nothing.'
  }
};
const s = k => TX[L()][k];
const GORD = ['aide', 'lire', 'outil', 'jeu', 'site'];
const SUGG = ['aide/aide-message', 'fiche-compte-pirate', 'debuter', 'outil-vulns', 'outil-entetes'];
/* Short lead texts of the tool and game pages, so a search also finds words used on those pages. */
const LEADS = {'outil-risques':'rL', 'outil-vulns':'vL', 'outil-mdp':'pL', 'jeu-phishing':'phL', 'jeu-attaque':'chL', 'outil-radiographie':'rxL'};
/* mots du métier, indexés avec chaque outil (jamais affichés) */
const TKW = {
  'outil-vulns':'CVSS EPSS KEV CVE CWE faille vulnérabilité vulnerability flaw priorité priority correctif patch',
  'outil-email':'SPF DKIM DMARC DNS usurpation spoofing domaine domain messagerie',
  'outil-entetes':'HTTP HTTPS headers en-têtes HSTS CSP Content-Security-Policy X-Frame-Options Referrer-Policy Permissions-Policy',
  'outil-mdp':'mot de passe password passphrase entropie entropy NIST OWASP PCI DSS',
  'outil-labo':'hash MD5 SHA-256 bcrypt PBKDF2 cassage cracking hashcat dictionnaire dictionary force brute',
  'outil-risques':'risque risk registre register matrice matrix ISO 27005',
  'outil-diagnostic':'NIST CSF gouvernance governance autodiagnostic self-assessment',
  'outil-plan':'incident réponse response crise crisis cyberattaque cyberattack',
  'outil-3d':'défense en profondeur defence in depth segmentation réseau network rançongiciel ransomware',
  'outil-radiographie':'Return-Path Received Authentication-Results Reply-To punycode'
};
/* synonymes (mots du quotidien, marques, sigles) → contenus visés, du plus pertinent au moins pertinent ; FR et EN ensemble */
const SYN = [
  ['instagram whatsapp facebook messenger snapchat tiktok telegram gmail hotmail outlook icloud pirate piratage hacke hacked hacker volé stolen', 'fiche-compte-pirate article-compte-pirate-premiere-heure aide/aide-compte'],
  ['sms texto textos smishing colis livreur livraison amende text parcel delivery', 'fiche-faux-message aide/aide-message article-reperer-phishing jeu-verifier'],
  ['phishing hameçonnage arnaque arnaques scam scams', 'article-reperer-phishing fiche-faux-message jeu-phishing outil-radiographie outil-email'],
  ['conseiller banquier banque bank adviser advisor vishing appel call', 'aide/aide-appel article-faux-conseiller-bancaire jeu-verifier'],
  ['carte card opposition', 'aide/aide-code article-faux-conseiller-bancaire'],
  ['cliqué clic clicked lien link', 'aide/aide-lien fiche-faux-message article-reperer-phishing'],
  ['rançon rançongiciel ransomware ransom chiffrés bloqués locked', 'aide/aide-rancon article-sauvegarde-rancongiciel fiche-sauvegardes'],
  ['cvss epss kev cve cwe correctif patch', 'outil-vulns jeu-triage article-cycle-vulnerabilites'],
  ['spf dkim dmarc usurpation spoofing', 'outil-email outil-radiographie'],
  ['headers hsts csp http https', 'outil-entetes'],
  ['mdp motdepasse password passphrase', 'outil-mdp fiche-mots-de-passe article-mots-de-passe-longs'],
  ['2fa mfa otp passkey passkeys', 'article-passkeys-mfa fiche-double-authentification'],
  ['chatgpt llm copilot gemini prompt', 'article-prompt-injection-ia fiche-assistant-ia jeu-ia'],
  ['deepfake président president', 'article-fraude-president-deepfake'],
  ['vpn wifi', 'article-wifi-public-vpn'],
  ['nist csf', 'outil-diagnostic'], ['iso 27005 ebios', 'outil-risques']
];
/* commandes : la requête entière (une fois pliée) mène d'abord à ce contenu */
const CMD = {cvss:'outil-vulns', epss:'outil-vulns', kev:'outil-vulns', cve:'outil-vulns', phishing:'article-reperer-phishing', 'hameconnage':'article-reperer-phishing',
  spf:'outil-email', dkim:'outil-email', dmarc:'outil-email', hsts:'outil-entetes', csp:'outil-entetes', headers:'outil-entetes', 'en-tetes':'outil-entetes',
  'mot de passe':'outil-mdp', password:'outil-mdp', nist:'outil-diagnostic', 'nist csf':'outil-diagnostic', glossaire:'glossaire', glossary:'glossaire',
  aide:'aide', help:'aide', debuter:'debuter', 'start here':'debuter', fiches:'fiches'};
const ICO = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  go:'<path d="M5 12h13M13 6l6 6-6 6"/>'
};
const svg = (k, c) => `<svg class="${c || 'i'}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- text folding: case and accent insensitive, with a map back to the original characters ---------- */
const foldCh = c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ß/g, 'ss');
function foldMap(str){
  let n = ''; const map = [];
  for (let i = 0; i < str.length; i++){ const f = foldCh(str[i]); for (let j = 0; j < f.length; j++){ n += f[j]; map.push(i); } }
  return {n, map};
}
const fold = str => foldMap(String(str || '')).n;
const parser = new DOMParser();
const plainText = html => parser.parseFromString(String(html || '').replace(/<\/?(p|h[1-6]|li|ul|ol|dl|dt|dd|blockquote|div|section|figure|figcaption|table|tr|td|th|br|hr)\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, ''), 'text/html').documentElement.textContent.replace(/\s+/g, ' ').trim();
const SYNF = SYN.map(([w, ids]) => [w.split(' ').map(fold), ids.split(' ')]);
const CMDF = Object.fromEntries(Object.entries(CMD).map(([k, v]) => [fold(k), v]));

/* ---------- index ---------- */
const kindOf = id => /^(fiche-|aide)/.test(id) ? 'aide' : /^(fiches|glossaire|debuter)$/.test(id) ? 'lire' : 'site';
let IDX = null, idxLang = '';
function build(){
  const U = UI[L()], out = [], th = id => CY.themeOf ? CY.themeOf(id) : '';
  const ex = typeof EXTRAS !== 'undefined' && EXTRAS[L()] ? EXTRAS[L()] : {};
  CY.D().ARTICLES.forEach(a => {
    const x = ex[a.slug] || {};
    out.push({id:'article-' + a.slug, type:'lire', t:a.titre, d:a.chapo, b:plainText(a.corps + ' ' + (x.pts || []).join(' ')), k:a.cat || ''});
  });
  (U.tools || []).forEach(([id, tt, d]) => out.push({id, type:'outil', t:tt, d, b:plainText(U[LEADS[id]] || ''), k:TKW[id] || ''}));
  [...(U.games || []), ...(U.fun || [])].forEach(([id, tt, d]) => out.push({id, type:'jeu', t:tt, d, b:plainText(U[LEADS[id]] || ''), k:''}));
  (CY.PAGES ? CY.PAGES() : []).forEach(([id, tt, d, b]) => out.push({id, type:kindOf(id), t:tt, d, b:plainText(b), k:''}));
  out.forEach((x, i) => { x.o = i; x.th = th(x.id); x.ft = fold(x.t); x.fd = fold(x.d); x.fb = fold(x.b); x.fk = fold(x.k); });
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
/* contenus visés par les synonymes d'un mot (mot exact, ou début d'un synonyme dès 3 lettres) → rang */
function synOf(w){
  const m = new Map();
  SYNF.forEach(([ws, ids]) => { if (ws.some(k => k === w || w.length >= 3 && k.startsWith(w))) ids.forEach((id, r) => { if (!m.has(id) || m.get(id) > r) m.set(id, r); }); });
  return m;
}
/* Résultats : {list, near, cmd}. Tous les mots d'abord ; sinon au moins un (« résultats proches »). */
function find(q){
  const W = words(q); if (!W.length) return {list:[], near:false, cmd:''};
  const S = W.map(synOf), cmd = CMDF[fold(q).trim().replace(/\s+/g, ' ')] || '';
  const score = (x, any) => {
    let sc = 0, inT = 0, hit = 0;
    for (let k = 0; k < W.length; k++){
      const w = W[k], r = S[k].get(x.id);
      if (r !== undefined){ hit++; inT++; sc += 400 - r * 20; continue; }
      const it = pos(x.ft, w), id = pos(x.fd, w), ik = pos(x.fk, w), ib = pos(x.fb, w);
      if (it < 0 && id < 0 && ik < 0 && ib < 0){ if (any) continue; return null; }
      hit++;
      if (it >= 0){ inT++; sc += 100 + (it === 0 ? 20 : 0); }
      else if (id >= 0 || ik >= 0) sc += 25;
      else sc += 5 + count(x.fb, w);
    }
    if (!hit && x.id !== cmd) return null;
    if (inT === W.length) sc += 150;
    if (x.ft.startsWith(W[0])) sc += 30;
    return {x, sc, inT, hit, c: x.id === cmd ? 1 : 0};
  };
  let R = index().map(x => score(x, false)).filter(Boolean), near = false;
  if (!R.length && W.length > 1){ R = index().map(x => score(x, true)).filter(Boolean); near = R.length > 0; }
  /* commande d'abord, puis le nombre de mots trouvés, les titres (et synonymes), le score, l'ordre du site */
  R.sort((a, b) => b.c - a.c || b.hit - a.hit || b.inT - a.inT || b.sc - a.sc || a.x.o - b.x.o);
  return {list: R.map(r => r.x), near, cmd};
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

/* ---------- dialog ---------- */
const btn = document.getElementById('srch-btn');
const dlg = document.createElement('dialog');
dlg.className = 'v2 c-pal'; dlg.id = 'srch';
dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'srch-t');
document.body.append(dlg);
let active = -1, shown = [], lastFocus = null, stTimer = 0, downOnBack = false;

function frame(){
  dlg.innerHTML = `<div class="srch-box">
    <h2 class="srch-t" id="srch-t">${s('title')}</h2>
    <div class="srch-f">${svg('search', 'i srch-ic')}<input id="srch-q" type="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="srch-list" aria-describedby="srch-hint" aria-label="${esc(s('field'))}" placeholder="${esc(s('ph'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button" class="srch-x" id="srch-x" aria-label="${esc(s('close'))}">${svg('close')}</button></div>
    <div class="srch-body">
      <p class="srch-lh" id="srch-lh"></p>
      <p class="srch-near" id="srch-near" hidden>${s('nearL')}</p>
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
  const F = W.length ? find(v) : {list: SUGG.map(id => index().find(x => x.id === id)).filter(Boolean), near:false, cmd:''};
  /* groupes Aide, Lire, Outils, Jeux, Le site : ils suivent le rang de leur meilleur résultat */
  const by = new Map();
  F.list.forEach(x => { if (!by.has(x.type)) by.set(x.type, []); by.get(x.type).push(x); });
  const G = [...by];
  shown = G.flatMap(g => g[1]);
  lh.textContent = s(W.length ? (F.near ? 'near' : 'results') : 'sugg');
  $d('#srch-near').hidden = !F.near;
  const TH = CY.t('TH') || {};
  let i = 0;
  const opt = x => { const c = F.cmd === x.id; return `<li role="option" id="srch-o${i}" class="srch-o" data-i="${i++}" aria-selected="false"><span class="srch-tx"><b>${hl(x.t, W)}</b><span class="srch-d">${snippet(x, W)}</span>${c || x.th ? `<span class="srch-m">${c ? `<span class="c-cmd">${esc(s('cmd'))}</span>` : ''}${x.th && TH[x.th] ? `<span class="c-thp">${esc(TH[x.th])}</span>` : ''}</span>` : ''}</span>${svg('go', 'i srch-go')}</li>`; };
  list.innerHTML = G.map(([k, L]) => `<ul class="srch-g" role="group" aria-labelledby="srch-g-${k}"><li class="srch-gh" role="presentation"><span id="srch-g-${k}">${esc(s('groups')[k] || k)}</span><span aria-hidden="true">${L.length}</span></li>${L.map(opt).join('')}</ul>`).join('');
  const empty = W.length > 0 && !shown.length;
  list.hidden = lh.hidden = empty;
  none.hidden = !empty;
  if (empty) none.innerHTML = `<p class="srch-none-t">${esc(s('none')(v))}</p><p>${s('noneHint')}</p><p class="srch-rub">${s('rubrics').map(([h, n]) => `<a href="#${h}">${n}</a>`).join('')}</p>${topic(v)}`;
  q.setAttribute('aria-expanded', String(!empty && shown.length > 0));
  select(W.length && shown.length ? 0 : -1, true);
  /* The live region speaks once the person pauses typing, not at every key. */
  clearTimeout(stTimer);
  stTimer = setTimeout(() => { const st = $d('#srch-st'); if (!st) return; st.textContent = !W.length ? '' : empty ? s('none')(v) : (F.near ? s('near') + ' : ' : '') + s('count')(shown.length); st.classList.toggle('vh', empty); }, 350);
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
  if (el) el.focus();
}
/* Glossary, memo sheets, help page, article extras and legal pages are loaded on demand (lazy.js, data-need="search"):
   the dialog opens at once, and the index is rebuilt as soon as they arrive. */
const more = () => (window.CYLazy && CYLazy.need ? CYLazy.need('search') : Promise.resolve(0)).catch(() => 0);
function open(){
  if (dlg.open) return;
  lastFocus = document.activeElement;
  frame();
  update();
  document.documentElement.classList.add('c-pal-on');
  dlg.showModal();
  $d('#srch-q').focus();
  more().then(n => { if (!n) return; IDX = null; if (dlg.open && $d('#srch-q')) update(); });
}
function close(back){
  if (!dlg.open) return;
  clearTimeout(stTimer);
  dlg.close();
  document.documentElement.classList.remove('c-pal-on');
  if (back) restore();
}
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

/* After each page draw: follow the language (index on next search). */
CY.hooks.push(() => { if (idxLang && idxLang !== L()) IDX = null; });
CY.PAL = {open, close, isOpen: () => dlg.open, find: q => find(q).list.map(x => x.id), near: q => find(q).near};
}

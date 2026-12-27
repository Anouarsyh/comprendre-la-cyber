/* Contrôle du lot F6 de la refonte (Outils : gabarit unique, outil phare Vulnérabilités, Score d'hygiène, Plan de récupération).
   Usage : node qa/f6-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande, comme qa/f5-check.mjs), hors ligne.
   0. chargement : v2/outil.js et v2/outil.css sur les seules pages d'outil ; chaque outil charge son seul code ; animations
      demandées après l'affichage (data-need) ; textes FR et EN des outils découpés chargés dans leur seule langue
   1. gabarit sur les 12 outils, FR et EN : en-tête (fil d'Ariane, puces, un h1, contexte en 1 ou 2 phrases), puis Essayer,
      Résultat (verdict EN PREMIER : mot + icône, région annoncée), Interprétation, Que faire maintenant (1 à 3 actions vers des
      routes du site), Contenus liés, et « Tout se passe dans votre navigateur » ; après un exercice, verdict ok / warn / bad /
      info ; un champ sans étiquette nulle part ; aucun saut de niveau de titre ; action principale (data-t6-main) dans Essayer
   2. premier écran mobile (500 × 900 et 360 × 740) : position ESTIMÉE de l'action principale (hauteurs de ligne des jetons,
      largeur moyenne des caractères) ; une action dans la barre collée (.c-t6-bar) compte comme visible
   3. Vulnérabilités : 4 exemples fictifs (P0 urgence, P1 plancher, P1 par l'EPSS, P4) ; score = formule de la règle unique
      recalculée ici avec les constantes validées par le CISO ; justification ligne par ligne ; comparaison CVSS / EPSS / KEV ;
      vecteurs officiels du FIRST relus et notés comme cvss4.js ; erreurs annoncées (vecteur, EPSS) ; note seule ; KEV ⇒
      exploitation active ; « Je ne sais pas » ⇒ hypothèse prudente signalée ; copie (repli) ; sources et « inspirées de »
      SSVC ; grille de 1 152 combinaisons : outil = CYPrio = règle recalculée ; cohérence avec le jeu « Trier les failles »
      (KEV + Internet ⇒ P0, KEV interne ⇒ P1, sans KEV ⇒ jamais P0) ; rien d'enregistré
   4. calculs des dix autres outils : fonctions de calcul identiques à f89455c (texte du code, commentaires retirés)
   5. Score d'hygiène : 10 questions de 3 réponses, radar (role=img) et liste, 3 priorités vers des contenus du site, ordre
      d'effet, aucune comparaison chiffrée à une population, rien d'enregistré sans la case, effacement, image PNG dessinée et
      téléchargée dans le navigateur (aucun envoi)
   6. Plan de récupération : aucun champ de secret (pas de mot de passe, pas de zone libre hors nom de compte de 40 caractères,
      listes fermées), nom qui ressemble à un identifiant refusé, rien d'enregistré sans la case, contenu enregistré limité,
      effacement, version imprimable
   7. catalogue #outils et fiches : 12 outils, les 2 nouveaux avec thème, niveau, durée, résultat et aperçu SVG (texte alternatif)
   8. pages statiques fr/ et en/ des 12 outils : h1, contexte, mode d'emploi lisible sans JavaScript, ni champ ni bouton
   9. accessibilité : contrastes AA des verdicts (clair, sombre), feuilles du lot sans animation hors « réduire les animations »
   10. poids (méthode de qa/f5-check.mjs) : aucune page plus lourde à l'ouverture qu'en f89455c en FR ; EN et nouveaux outils notés
   11. aucune erreur JS sur 36 routes FR et EN ; aucune requête hors du site ; ?v= ; CSP ; ni « AYS », ni prix, ni traceur
   Lot 3 V3 : data-space → data-univers (« pratiquer ») ; contrastes de la section 9 lus via qa/v3-env.mjs (jetons V3).
   Lot 6 de la V3 (V3-28) : gabarit v3/outil.js et v3/outil.css à la place de v2/outil.js et v2/outil.css (sections 0, 8, 9, 11) ;
   catalogue #outils V3 avec aperçus SVG en ligne (section 7) ; l'intro (repliée sous 768 px) et le mode simple demandés par le
   lot 6 ajoutent une à deux lignes avant l'action : la section 2 compte la ligne de l'intro et reste exigée à 500 × 900, et elle
   est notée à 360 × 740, où le Diagnostic et la Récupération passent sous le premier écran estimé (barre d'action et lien
   « Voir le résultat » collés pour les autres outils). Structure, mouvement et poids du nouveau gabarit : qa/v3-outils-check.mjs.
   NE MESURE PAS : la mise en page réelle (positions, retours à la ligne), un lecteur d'écran, un vrai téléphone, l'impression. */
import { ROOT } from './site.mjs';
import { v2Env, resolveVar } from './v3-env.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import zlib from 'zlib'; import fs from 'fs'; import path from 'path'; import vm from 'vm';

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const VER = (/\?v=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1] /* lot 3 de la V3 (V3-10) : version lue dans index.html */, BASE = 'f89455c';   /* lot F7 : nouvelle version */
const idx = rd('index.html');
const TOOLS = ['outil-risques', 'outil-vulns', 'outil-mdp', 'outil-labo', 'outil-entetes', 'outil-diagnostic', 'outil-email', 'outil-radiographie', 'outil-plan', 'outil-3d', 'outil-hygiene', 'outil-recuperation'];
const atBase = f => { try { return execFileSync('git', ['-C', ROOT, 'show', `${BASE}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };

/* ====================================================================== banc : jsdom + chargeur de fichiers (comme qa/f5-check.mjs) */
const ORIGIN = 'https://site.test/';
async function boot(lang, hash, { store = {} } = {}) {
  const vc = new VirtualConsole(); const errors = [], net = [], clicks = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented: (window\.print|HTMLCanvasElement)/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /max-width:\s*(1023|767|720)/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.HTMLCanvasElement.prototype.toBlob = function (cb) { setTimeout(() => cb(new w.Blob(['png'], { type: 'image/png' })), 0); };
      w.URL.createObjectURL = () => 'blob:' + ORIGIN + 'local'; w.URL.revokeObjectURL = () => {};
      const AC = w.HTMLAnchorElement.prototype.click; w.HTMLAnchorElement.prototype.click = function () { clicks.push({ href: this.getAttribute('href'), download: this.getAttribute('download') }); if (!this.hasAttribute('download')) return AC.call(this); };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('xhr ' + u); return XO.apply(this, arguments); };
      w.WebSocket = class { constructor(u) { net.push('ws ' + u); } };
      w.EventSource = class { constructor(u) { net.push('sse ' + u); } };
      w.print = () => {};
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 80 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(100);
  await sleep(120);
  const go = async r => { w.location.hash = '#' + r; for (let i = 0; i < 60; i++) { await sleep(50); if (w.CY.here() === r.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(80); };
  const has = f => net.includes('local ' + f) || net.some(u => u.startsWith('local ' + f + '?'));
  return { w, d, errors, net, clicks, go, has, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const fire = (w, el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true }));
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const setv = (w, el, v) => { el.value = v; fire(w, el, 'input'); };
const pick = (w, d, name, v) => { const el = d.querySelector(`input[name="${name}"][value="${v}"]`); el.checked = true; fire(w, el, 'change'); };
const jumps = root => { let prev = 0; const bad = []; for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const n = +h.tagName[1]; if (prev && n > prev + 1) bad.push(`${h.tagName} « ${txt(h).slice(0, 30)} »`); prev = n; } return bad; };
const storeKeys = w => Object.keys(w.localStorage).filter(k => !['cyber-lang', 'cyber-theme'].includes(k)).sort().join();

/* ====================================================================== 0. chargement */
const tagOf = f => (new RegExp(`<script src="${f.replace(/[.]/g, '\\.')}\\?v=[^"]+"[^>]*>`).exec(idx) || [''])[0];
{
  const t = tagOf('v3/outil.js');   /* lot 6 de la V3 : v3/outil.js remplace v2/outil.js */
  ok(/type="text\/x-lazy"/.test(t) && /data-routes="outil-\*"/.test(t) && /data-css="v3\/outil\.css"/.test(t), '0 v3/outil.js et v3/outil.css : à la demande, sur les seules pages d\'outil (lot 6 de la V3)');
  const own = { 'outil-vulns.js': 'outil-vulns', 'outil-hygiene.js': 'outil-hygiene', 'outil-recuperation.js': 'outil-recuperation', 'cvss4.js': 'outil-vulns' };
  ok(Object.entries(own).every(([f, r]) => /type="text\/x-lazy"/.test(tagOf(f)) && new RegExp(`data-routes="${r}"`).test(tagOf(f))), '0 outil-vulns.js, cvss4.js, outil-hygiene.js, outil-recuperation.js : chacun sur sa seule route');
  ok(/data-need="anim-outils"/.test(tagOf('anim-outils.js')) && /data-need="anim-pros"/.test(tagOf('anim-pros.js')) && !/data-routes/.test(tagOf('anim-outils.js') + tagOf('anim-pros.js')), '0 animations des outils demandées après l\'affichage (data-need), plus chargées avec la page');
  const split = ['outil-mdp', 'diagnostic', 'tool-plan', 'outil-3d'];
  ok(split.every(b => /data-lang="fr"/.test(tagOf(b + '-fr.js')) && /data-lang="en"/.test(tagOf(b + '-en.js'))), '0 textes FR et EN des outils Mot de passe, Diagnostic, Plan et 3D : chacun dans sa seule langue');
}

/* ====================================================================== 1. gabarit sur les 12 outils */
const PLAN = JSON.stringify({ a: { org: '', size: 's1', sector: 'com', remote: 'yes', it: 'int', assets: ['mail'], sensitive: 'yes', downtime: 'h', backup: 'no', mfa: 'no', insur: 'no', contract: 'no' }, step: 3, done: true, saved: null });
const EX = {
  'outil-labo': [['click', '#lb-run'], ['wait', 6000]],
  'outil-entetes': [['click', '[data-ex="bad"]'], ['click', '#se-run']],
  'outil-diagnostic': [['click', 'input[type=radio][data-t6-main]']],
  'outil-email': [['click', '[data-ex="weak"]'], ['click', '#em-run']],
  'outil-radiographie': [['click', '[data-ex="legit"]'], ['click', '#rx-run']],
  'outil-hygiene': [['all', '.c-hy-q input[type=radio][value="1"]']],
  'outil-recuperation': [['select', 'select[data-k="rec"]', 'tel']]
};
const ORDER = ['c-t6-hd', 't6-in', 't6-res', 't6-int', 't6-do', 't6-rel', 't6-loc'];
const FIRST = {};
for (const lang of ['fr', 'en']) {
  const bad = { order: [], verdict: [], todo: [], lead: [], labels: [], heads: [], main: [], err: [], loc: [] };
  for (const id of TOOLS) {
    const B = await boot(lang, id, { store: id === 'outil-plan' ? { 'cyber-plan': PLAN } : {} }), { w, d, $, $$ } = B;
    const root = $('#main .c-t6');
    if (!root) { bad.order.push(id + ' (pas de .c-t6)'); B.w.close(); continue; }
    const kids = [...root.children].map(c => c.id || [...c.classList].find(k => k === 'c-t6-hd') || c.className);
    if (kids.join() !== ORDER.join() || root.dataset.univers !== 'pratiquer' || !root.classList.contains('v2')) bad.order.push(`${id} (${kids.join(' ')})`);
    if ($$('#main h1').length !== 1 || !$('.c-t6-hd nav.crumbs') || $$('.c-t6-meta li').length < 3) bad.order.push(id + ' (en-tête)');
    const lead = txt($('#t6-ctx')), n = (lead.match(/[.!?…](?=\s|$)/g) || []).length;
    if (!lead || n > 2) bad.lead.push(`${id} (${n})`);
    const res = $('#t6-res'), first = res && res.children[1];
    if (!first || first.id !== 't6-v' || first.getAttribute('role') !== 'status' || first.getAttribute('aria-live') !== 'polite') bad.verdict.push(id + ' (verdict pas en premier)');
    if (!$('#t6-in [data-t6-main]')) bad.main.push(id);
    /* exercice */
    for (const [k, s, v] of EX[id] || []) {
      if (k === 'click') { const e = $(s); if (e) click(w, e); else bad.verdict.push(`${id} (${s} absent)`); await sleep(120); }
      else if (k === 'wait') { for (let i = 0; i < s / 100 && $('#t6-v').dataset.v === 'vide'; i++) await sleep(100); }
      else if (k === 'all') { for (const e of $$(s)) { e.checked = true; fire(w, e, 'change'); } await sleep(60); }
      else if (k === 'select') { const e = $(s); e.value = v; fire(w, e, 'change'); await sleep(60); }
    }
    const v = $('#t6-v');
    if (!v || !['ok', 'warn', 'bad', 'info'].includes(v.dataset.v) || !txt(v.querySelector('.c-t6-vw')) || !v.querySelector('svg.c-t6-vsvg path, svg.c-t6-vsvg circle')) bad.verdict.push(`${id} (${v && v.dataset.v} « ${txt(v).slice(0, 40)} »)`);
    const lis = $$('#t6-todo > li'), links = $$('#t6-todo a').map(a => a.getAttribute('href'));
    const known = h => { const r = h.slice(1); return w.CY.ROUTES[r] !== undefined || (r.startsWith('article-') && w.CY.D().ARTICLES.some(a => 'article-' + a.slug === r)); };
    if (lis.length < 1 || lis.length > 3 || lis.some(li => !txt(li)) || !links.every(h => /^#[a-z0-9-]+$/.test(h) && known(h))) bad.todo.push(`${id} (${lis.length} actions, ${links.join(' ')})`);
    if (!$$('#t6-rel .c-t6-card').length || !/navigateur|browser/.test(txt($('#t6-loc')))) bad.loc.push(id);
    const fields = $$('#tp :is(input, select, textarea)').filter(e => e.type !== 'hidden' && !e.closest('[hidden]'));
    const named = e => e.closest('label') || (e.id && d.querySelector(`label[for="${e.id}"]`)) || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby');
    const anon = fields.filter(e => !named(e));
    if (anon.length) bad.labels.push(`${id} (${anon.slice(0, 2).map(e => e.id || e.name || e.type).join(', ')})`);
    const j = jumps(root); if (j.length) bad.heads.push(`${id} (${j.slice(0, 2).join(', ')})`);
    if (B.errors.length || B.net.some(u => !u.startsWith('local '))) bad.err.push(`${id} (${B.errors.slice(0, 1).join('').slice(0, 100)})`);
    if (lang === 'fr') FIRST[id] = B.d.querySelector('#main').innerHTML;
    B.w.close();
  }
  ok(!bad.order.length, `1 ${lang} 12 outils : en-tête (fil d'Ariane, puces, un h1, contexte), Essayer, Résultat, Interprétation, Que faire maintenant, Contenus liés, « dans votre navigateur », dans cet ordre ${bad.order.join(' | ')}`);
  ok(!bad.lead.length, `1 ${lang} contexte en 1 ou 2 phrases ${bad.lead.join(' ')}`);
  ok(!bad.verdict.length, `1 ${lang} verdict en premier dans le résultat (région annoncée), puis mot + icône (ok, à surveiller, problème ou information) après un exercice ${bad.verdict.join(' | ')}`);
  ok(!bad.todo.length, `1 ${lang} « Que faire maintenant » : 1 à 3 actions, leurs liens vers des routes du site ${bad.todo.join(' | ')}`);
  ok(!bad.loc.length, `1 ${lang} contenus liés (cartes) et mention « Tout se passe dans votre navigateur » ${bad.loc.join(' ')}`);
  ok(!bad.main.length, `1 ${lang} action principale (data-t6-main) dans Essayer ${bad.main.join(' ')}`);
  ok(!bad.labels.length, `1 ${lang} chaque champ a une étiquette ${bad.labels.join(' | ')}`);
  ok(!bad.heads.length, `1 ${lang} aucun saut de niveau de titre ${bad.heads.join(' | ')}`);
  ok(!bad.err.length, `1 ${lang} aucune erreur JS, aucune requête hors du site ${bad.err.join(' | ')}`);
}

/* ====================================================================== 2. premier écran mobile (estimation) */
{
  const LH = { body: 16 * 1.45, h1: 24 * 1.15, ctx: 16 * 1.45, h2: 20 * 1.2, small: 13 * 1.45 };
  const est = (html, W, H) => {
    const D = new JSDOM(`<main>${html}</main>`).window.document, cw = W - 32, cpl = px => Math.max(10, Math.floor(cw / (px * 0.5)));
    const lines = (s, px) => Math.max(1, Math.ceil(s.length / cpl(px)));
    const main = D.querySelector('#t6-in [data-t6-main]'); if (!main) return null;
    if (main.closest('.c-t6-bar')) return { top: 0, bar: true };
    let y = 56 + 16;                                                  /* barre du haut, marge */
    y += 20 + 8;                                                      /* fil d'Ariane */
    y += Math.ceil($len(D, '.c-t6-meta') / Math.max(1, cw / 7.5)) * 30 + 8;
    y += lines(txt(D.querySelector('.c-t6-h1')), 24) * LH.h1 + 8;
    y += lines(txt(D.querySelector('#t6-ctx')), 16) * LH.ctx + 24;
    if (D.querySelector('.cc-outil__intro-d')) y += 44 + 8;          /* lot 6 de la V3 : ligne de l'intro (repliée sous 768 px) */
    y += LH.h2 + 16;                                                  /* « Essayer » */
    const sec = D.querySelector('#t6-in'), blocks = 'p, label, legend, h3, li, button, input, select, textarea, summary, .btns, pre';
    for (const e of sec.querySelectorAll(blocks)) {
      if (e === main || e.contains(main)) break;
      if (main.compareDocumentPosition(e) & 4) break;
      if (e.closest('[hidden], [aria-hidden="true"]') || (e.closest('details:not([open])') && !e.closest('summary') && e.localName !== 'summary')) continue;
      if (e.parentElement && e.parentElement.closest(blocks) && !e.matches('input, select, textarea, button')) continue;
      const tag = e.localName;
      if (/^(input|select|button)$/.test(tag)) y += (e.type === 'radio' || e.type === 'checkbox') ? 0 : 44 + 8;
      else if (tag === 'textarea') y += 112 + 8;
      else y += Math.max(e.querySelector('input[type=radio], input[type=checkbox]') ? 44 : 0, lines(txt(e), tag === 'h3' ? 20 : 16) * LH.body) + 8;
    }
    return { top: y, bottom: y + 44, avail: H - 64 };
  };
  function $len(D, s) { return [...D.querySelectorAll(s + ' li')].reduce((t, li) => t + txt(li).length + 4, 0); }
  for (const [W, H] of [[500, 900], [360, 740]]) {
    const res = TOOLS.map(id => [id, FIRST[id] ? est(FIRST[id], W, H) : null]);
    const out = res.filter(([, r]) => !r || (!r.bar && r.bottom > r.avail));
    if (W < 400 && out.length) note(`2 ${W} × ${H} (lot 6 de la V3, noté et non exigé) : sous le premier écran estimé ${out.map(([id, r]) => `${id} ${r ? Math.round(r.bottom) + ' > ' + r.avail : 'absente'}`).join(' | ')}`);
    else ok(!out.length, `2 ${W} × ${H} : action principale estimée dans le premier écran (au-dessus de la barre du bas) sur les 12 outils ${out.map(([id, r]) => `${id} ${r ? Math.round(r.bottom) + ' > ' + r.avail : 'absente'}`).join(' | ')}`);
    note(`2 ${W} × ${H} (estimation) : ` + res.map(([id, r]) => `${id.slice(6)} ${r ? (r.bar ? 'barre collée' : Math.round(r.bottom)) : '?'}`).join(', '));
  }
}

/* ====================================================================== 3. Vulnérabilités */
const RULE = (() => { /* règle unique du site (calc-prio.js, validée par le CISO : sources-lot0bis.md, ciso-f6.md), recalculée ici à part */
  const E = { internet: 1, interne: 0.75, isole: 0.5 }, C = { critique: 1.2, important: 1, standard: 0.8 }, X = { aucun: 0, public: 1.5, actif: 3 };
  return ({ cvss, expo, crit, expl, kev, epss }) => {
    const ex = kev === true || expl === 'actif', s = cvss * E[expo] * C[crit] + X[ex ? 'actif' : expl];
    let p = s >= 10 ? 1 : s >= 7 ? 2 : s >= 4 ? 3 : 4;
    if (epss != null && epss >= 10 && p > 1) p -= 1;
    if (ex) p = expo === 'internet' ? 0 : Math.min(p, 1);
    return { s: Math.round(s * 100) / 100, p };
  };
})();
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'outil-vulns'), { w, d, $, $$ } = B, V = () => w.CY.VULNS.calc(), C4 = w.CVSS4;
  const keys0 = storeKeys(w);
  /* exemples fictifs */
  const want = [[0, 'urgent'], [1, 'floor'], [1, 'epss'], [4, 'score']], got = [];
  for (let i = 0; i < 4; i++) {
    click(w, $(`[data-demo="${i}"]`)); await sleep(40);
    const c = V(), D = w.CY.VULNS.DEMO[i], r2 = RULE({ cvss: c.cvss, expo: D.expo, crit: D.crit, expl: w.CY.VULNS.S.expl, kev: D.kev === 'oui', epss: +D.epss });
    got.push(`${D.id} P${c.r.p} ${c.r.why} s=${c.r.s}`);
    ok(c.r.p === want[i][0] && c.r.why === want[i][1] && c.r.s === r2.s && c.r.p === r2.p && new RegExp(`P${c.r.p}\\b`).test(txt($('#v-bar'))) && /^DEMO-2026-01/.test(D.id),
      `3 ${lang} exemple fictif ${D.id} : P${c.r.p} (${c.r.why}), score ${c.r.s} = règle recalculée (${r2.s}), barre « ${txt($('#v-bar'))} »`);
  }
  click(w, $('[data-demo="1"]')); await sleep(40);
  const why = $$('#v-why li').map(txt);
  ok(why.length >= 6 && why.some(t => /0,75|0\.75/.test(t)) && why.some(t => /P1/.test(t)) && /\d/.test(txt($('#v-eq'))), `3 ${lang} justification ligne par ligne (${why.length} lignes, facteur d'exposition 0,75, plancher P1) et calcul affiché`);
  const cmp = $$('#v-cmp tbody tr').map(txt);
  ok(cmp.length >= 3 && ['CVSS', 'EPSS', 'KEV'].every(k => cmp.some(t => t.startsWith(k) || t.includes(k))), `3 ${lang} comparaison claire CVSS / EPSS / KEV (${cmp.length} lignes)`);
  /* vecteurs officiels du FIRST */
  const exs = $$('[data-cv]'), badEx = [];
  for (const b of exs) { click(w, b); await sleep(20); const ex = C4.EXAMPLES.find(e => e.id === b.dataset.cv), p = C4.parse($('#v-vec').value); if (!p.ok || C4.score(p.metrics) !== C4.score(C4.parse(ex.v).metrics) || V().cvss !== C4.score(C4.parse(ex.v).metrics)) badEx.push(b.dataset.cv); }
  ok(exs.length >= 2 && !badEx.length, `3 ${lang} ${exs.length} vecteurs officiels du FIRST : relus, même note que cvss4.js ${badEx.join(' ')}`);
  /* erreurs annoncées */
  setv(w, $('#v-vec'), 'CVSS:4.0/AV:Q/AC:L'); await sleep(30);
  ok($('#v-vec-err [role="alert"]') && $('#v-vec').getAttribute('aria-invalid') === 'true' && $('#tp').dataset.st === 'erreur' && $('#t6-v').dataset.v === 'warn', `3 ${lang} vecteur invalide : message annoncé (role=alert), champ aria-invalid, verdict « saisie à corriger »`);
  click(w, $('[data-demo="2"]')); await sleep(30);
  setv(w, $('#v-epss'), '150'); await sleep(30);
  ok($('#v-epss-err [role="alert"], #v-epss-err .alert') && $('#v-epss').getAttribute('aria-invalid') === 'true', `3 ${lang} EPSS hors de 0 à 100 : erreur annoncée sur le champ`);
  setv(w, $('#v-epss'), '23'); await sleep(30);
  /* note seule, KEV, inconnu */
  const man = $('#v-manual'); man.checked = true; fire(w, man, 'change'); setv(w, $('#v-note'), '7,5'); await sleep(30);
  ok(V().cvss === 7.5 && $('#v-build').hidden, `3 ${lang} note publiée seule (7,5) : prise telle quelle, constructeur de vecteur masqué`);
  pick(w, d, 'v-expl', 'aucun'); pick(w, d, 'v-kev', 'oui'); await sleep(30);
  ok(w.CY.VULNS.S.expl === 'actif' && V().r.exploited, `3 ${lang} présence au KEV ⇒ exploitation active`);
  pick(w, d, 'v-kev', 'non'); pick(w, d, 'v-expo', '?'); await sleep(30);
  const mi = V().r;
  ok(mi.missing.includes('expo') && $('#tp').dataset.st === 'manque' && /prudente|prudent|cautious/i.test(txt($('#v-why'))), `3 ${lang} « Je ne sais pas » : hypothèse prudente (Internet) signalée dans la justification`);
  /* copie : repli sans presse-papiers */
  click(w, $('[data-demo="0"]')); await sleep(30); click(w, $('#v-copy-v')); await sleep(30);
  ok(!$('#v-copy-ta').hidden && $('#v-copy-ta').value === w.CY.VULNS.DEMO[0].v && C4.parse($('#v-copy-ta').value).ok, `3 ${lang} vecteur copiable (repli : texte sélectionné quand le presse-papiers manque)`);
  click(w, $('#v-copy-s')); await sleep(30);
  ok(/P0/.test($('#v-copy-ta').value) && /EPSS/.test($('#v-copy-ta').value) && /KEV/.test($('#v-copy-ta').value), `3 ${lang} résumé copiable : vecteur, signaux, priorité et délai`);
  /* textes : sources datées, SSVC « inspirées de », EPSS et KEV saisis à la main */
  const T = txt($('#main'));
  ok(/FIRST/.test(T) && /CISA/.test(T) && /SSVC/.test(T) && (lang === 'fr' ? /inspirée?s? de/.test(T) && /18 décembre 2026/.test(T) : /inspired by/i.test(T) && /18 December 2026/.test(T)), `3 ${lang} sources (FIRST, CISA) datées, questions « inspirées de » l'arbre SSVC (pas une implémentation officielle)`);
  ok($('#v-epss') && $('#v-epss-h') && /api\.first\.org|first\.org\/epss/i.test(T + $$('#main a').map(a => a.href).join(' ')) && /known-exploited-vulnerabilities/.test($$('#main a').map(a => a.href).join(' ') + T), `3 ${lang} EPSS et KEV saisis à la main, avec où les lire`);
  /* grille : outil = CYPrio = règle recalculée (note publiée seule) */
  { const m2 = $('#v-manual'); m2.checked = true; fire(w, m2, 'change'); }
  let n = 0; const mism = [];
  for (const cv of ['0', '3,9', '5', '7', '8,8', '10']) for (const expo of ['internet', 'interne', 'isole']) for (const crit of ['critique', 'important', 'standard']) for (const expl of ['aucun', 'public', 'actif']) for (const [ep, en] of [['', null], ['9,9', 9.9], ['10', 10], ['60', 60]]) {
    setv(w, $('#v-note'), cv); pick(w, d, 'v-expo', expo); pick(w, d, 'v-crit', crit); pick(w, d, 'v-expl', expl); pick(w, d, 'v-kev', 'non'); setv(w, $('#v-epss'), ep);
    const c = V(), r = RULE({ cvss: +cv.replace(',', '.'), expo, crit, expl, kev: false, epss: en }), cp = w.CYPrio.prio(c.input);
    n++; if (c.r.p !== r.p || c.r.s !== r.s || cp.p !== r.p) mism.push(`${cv}/${expo}/${crit}/${expl}/${ep}: ${c.r.p} vs ${r.p}`);
  }
  ok(n === 648 && !mism.length, `3 ${lang} ${n} combinaisons (note, exposition, criticité, exploitation, EPSS) : outil = CYPrio = règle recalculée ${mism.slice(0, 3).join(' | ')}`);
  /* file d'exemple : rangée par la règle */
  const q = $$('#v-queue tbody tr').map(tr => txt(tr));
  ok(q.length === 6 && /DEMO-2026-0002/.test(q[0]) && /P0/.test(q[0]) && /P0/.test(q[1]) && q.every(t => !(/KEV (oui|yes)/.test(t) && /P[234] ·/.test(t))), `3 ${lang} file fictive rangée par la règle : P0 en tête, aucune faille du KEV sous P1`);
  ok(storeKeys(w) === keys0 && !B.errors.length && !B.net.some(u => !u.startsWith('local ')), `3 ${lang} rien d'enregistré, aucune erreur, aucune requête ${B.errors.slice(0, 1).join('')}`);
  B.w.close();
}
{
  const ctx = {}; vm.createContext(ctx); vm.runInContext(rd('game-triage.js'), ctx); vm.runInContext(rd('calc-prio.js'), ctx);
  const P = ctx.PatchTriage, Q = ctx.CYPrio, bad = []; let n = 0;
  for (const seed of [P.FIRST_SEED, ...Array.from({ length: 40 }, (_, i) => (i * 2654435761 + 7) >>> 0)]) for (const v of P.generate(seed).vulns) {
    const r = Q.prio({ cvss: v.cvss, epss: v.epss, kev: v.kev, expl: v.kev ? 'actif' : 'aucun', expo: v.expo, crit: v.crit }); n++;
    if ((v.kev && v.expo === 'internet' && r.p !== 0) || (v.kev && v.expo !== 'internet' && r.p !== 1) || (!v.kev && r.p === 0)) bad.push(`${v.id} ${v.kev} ${v.expo} → P${r.p}`);
  }
  ok(n > 300 && !bad.length, `3 cohérence avec le jeu « Trier les failles » (${n} failles de 41 semaines) : KEV + Internet ⇒ P0 (attaque le soir même dans le jeu), KEV interne ⇒ P1, sans KEV ⇒ jamais P0 ${bad.slice(0, 2).join(' | ')}`);
}

/* ====================================================================== 4. calculs inchangés des dix autres outils */
{
  const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1').replace(/\s+/g, ' ').trim();
  const fnText = (src, name) => {
    const m = new RegExp(`(^|\\n)(function ${name}\\(|const ${name} = )`).exec(src); if (!m) return null;
    let i = m.index + m[1].length, k = i, depth = 0, q = null, started = false;
    for (; k < src.length; k++) { const c = src[k]; if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') { q = c; continue; }
      if (c === '{' || c === '(' || c === '[') { depth++; started = true; } else if (c === '}' || c === ')' || c === ']') { depth--; if (started && depth === 0 && (src[k + 1] === '\n' || src[k + 1] === ';')) { k++; break; } }
      else if (c === ';' && depth === 0 && started) break; else if (c === '\n' && depth === 0 && started) break; }
    return strip(src.slice(i, k + 1));
  };
  const core = (src, mark) => { const j = src.indexOf(mark); return j < 0 ? null : strip(src.slice(0, j + mark.length)).replace(/^.*?\(function\s*\(\)\s*\{|^.*?\(\(\) => \{/, ''); };
  const FN = { 'outil-mdp.js': ['pwAnalyse', 'pwLevel', 'REFBITS', 'PW_SUB', 'PW_KEYS', 'PW_YEAR'], 'diagnostic.js': ['compute', 'band', 'stepFor'], 'tool-plan.js': ['buildPlan', 'validate', 'roleIt', 'roleDec', 'has'],
    'outil-risques.js': ['lvl', 'riskMigrate', 'revDue'], 'lab.js': ['secs', 'estDict', 'entropyGuesses', 'combos', 'forms', 'masks', 'suffixes', 'leet'], 'outil-3d.js': ['BY', 'stopOf', 'reach', 'outcome'] };
  /* lot F7 : game-triage.js passe sur le gabarit des jeux et ses textes anglais sortent dans game-triage-en.js : on compare son cœur de calcul (PatchTriage) */
  const CORE = { 'sectest.js': 'globalThis.SecHeaders = Core;', 'tool-email.js': 'globalThis.EmailAuthCore = Core;', 'tool-radiographie.js': 'globalThis.MailXray = Core;', 'game-triage.js': 'globalThis.PatchTriage = Core;' };
  if (atBase('outil-mdp.js') === null) note(`4 ${BASE} indisponible dans l'historique : comparaison des calculs non faite`);
  else {
    const diff = [], seen = [];
    for (const [f, names] of Object.entries(FN)) { const a = atBase(f), b = rd(f); for (const nm of names) { const x = fnText(a, nm), y = fnText(b, nm); seen.push(nm); if (!x || x !== y) diff.push(`${f}:${nm}${x ? '' : ' (absente avant)'}`); } }
    for (const [f, mark] of Object.entries(CORE)) { const x = core(atBase(f), mark), y = core(rd(f), mark); seen.push(f); if (!x || x !== y) diff.push(f + ' (cœur)'); }
    const same = ['calc-mdp.js', 'calc-prio.js', 'cvss4.js'].filter(f => atBase(f) !== rd(f));
    ok(!diff.length && !same.length, `4 calculs des outils non refaits identiques à ${BASE} (${seen.length} fonctions et cœurs ; calc-mdp.js, calc-prio.js, cvss4.js inchangés, cœur de game-triage.js inchangé) ${[...diff, ...same].join(' ')}`);
  }
}

/* ====================================================================== 5. Score d'hygiène */
const NOPOP = /moyenne|médiane|population|autres (utilisateurs|personnes|visiteurs)|mieux que \d|average|median|other (users|people|visitors)|better than \d|\d+\s?%\s+(des|of)/i;
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'outil-hygiene'), { w, d, $, $$ } = B, H = w.CY.HYGIENE;
  const qs = $$('.c-hy-q');
  ok(qs.length === 10 && qs.every(f => f.localName === 'fieldset' && txt(f.querySelector('legend')) && f.querySelectorAll('input[type=radio]').length === 3 && new Set([...f.querySelectorAll('input')].map(i => i.name)).size === 1), `5 ${lang} 10 questions (fieldset, légende, 3 réponses chacune)`);
  ok($('#hy-radar svg[role="img"] title') && H.DOM.length === 5 && $$('#hy-dl li').length === 5, `5 ${lang} radar (role=img, titre) et sa liste de 5 domaines`);
  ok($('#t6-v').dataset.v === 'vide', `5 ${lang} aucun verdict avant la première réponse`);
  for (const f of qs) { const r = f.querySelector('input[value="0"]'); r.checked = true; fire(w, r, 'change'); }
  await sleep(40);
  const pr = $$('#t6-todo li a').map(a => a.getAttribute('href'));
  ok(pr.length === 3 && pr.join() === '#fiche-double-authentification,#article-mettre-a-jour-ses-appareils,#fiche-mots-de-passe' && txt($('#hy-total')) === '0' && $('#t6-v').dataset.v === 'warn', `5 ${lang} tout à 0 : 3 priorités dans l'ordre d'effet (double authentification, mises à jour, gestionnaire) vers des contenus du site (${pr.join(' ')})`);
  for (const f of qs) { const r = f.querySelector('input[value="2"]'); r.checked = true; fire(w, r, 'change'); }
  await sleep(40);
  ok($$('#t6-todo li').length === 3 && $('#t6-v').dataset.v === 'ok' && txt($('#hy-total')) === '20' && /habitudes|habits/.test(txt($('#t6-v'))), `5 ${lang} tout à 2 : 20 / 20, verdict prudent (« habitudes », pas un niveau de sécurité), 3 habitudes à entretenir`);
  const all0 = Object.fromEntries(H.Q.map(([id]) => [id, 0])), c0 = H.compute(all0), c1 = H.compute({ mfa: 2, maj: 1 });
  ok(c0.total === 0 && c0.prio.length === 3 && c1.done === 2 && c1.prio[0].id === 'maj' && c1.dom.comptes === 2, `5 ${lang} calcul : domaines sur 4, priorités = réponses les plus faibles puis questions sans réponse, par ordre d'effet`);
  ok(!NOPOP.test(txt($('#main')).replace(/(ni moyenne|no average)[^.]*\./gi, '')), `5 ${lang} aucune comparaison chiffrée à une population (la seule mention dit qu'il n'y en a pas)`);
  ok(!w.localStorage.getItem(H.KEY), `5 ${lang} rien d'enregistré sans la case « Garder mes réponses »`);
  const keep = $('#hy-keep'); keep.checked = true; fire(w, keep, 'change'); await sleep(20);
  const st = JSON.parse(w.localStorage.getItem(H.KEY) || 'null');
  ok(st && st.v === 1 && Object.keys(st).sort().join() === 'a,v' && Object.values(st.a).every(x => [0, 1, 2].includes(x)), `5 ${lang} case cochée : seules les réponses (0, 1 ou 2) sont gardées, sous la clé ${H.KEY}`);
  click(w, $('#hy-png')); await sleep(60);
  ok(B.clicks.some(c => c.download && /\.png$/.test(c.download) && /^blob:/.test(c.href)) && !B.net.some(u => !u.startsWith('local ')), `5 ${lang} image PNG dessinée dans le navigateur et téléchargée par le visiteur (lien blob:, attribut download), aucun envoi`);
  click(w, $('#hy-clear')); await sleep(30);
  ok(!w.localStorage.getItem(H.KEY) && !$$('.c-hy-q input:checked').length && $('#t6-v').dataset.v === 'vide', `5 ${lang} « Tout effacer » : clé supprimée, réponses vidées`);
  ok(!B.errors.length, `5 ${lang} aucune erreur ${B.errors.slice(0, 1).join('')}`);
  B.w.close();
}
{
  const src = rd('outil-hygiene.js') + rd('outil-recuperation.js');
  ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\.share|https?:\/\/(?!www\.w3\.org)/.test(src), '5-6 outil-hygiene.js et outil-recuperation.js : aucune requête, aucun partage par le réseau, aucune adresse externe');
}

/* ====================================================================== 6. Plan de récupération */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'outil-recuperation'), { w, d, $, $$ } = B, R = w.CY.RECUP;
  const inputs = $$('#rc input, #rc select, #rc textarea');
  const free = inputs.filter(e => e.localName === 'textarea' || (e.localName === 'input' && !['checkbox', 'radio'].includes(e.type)));
  ok(!$$('#main input[type=password]').length && free.every(e => e.dataset.k === 'n' && +e.maxLength <= 40 && e.autocomplete === 'off'), `6 ${lang} aucun champ de secret : pas de mot de passe, seule zone libre = nom du compte (40 caractères au plus)`);
  ok($$('#rc select').every(s => [...s.options].every(o => R.F[s.dataset.k].includes(o.value))), `6 ${lang} réponses dans des listes fermées`);
  ok(lang === 'fr' ? /mot de passe/.test(txt($('#rc-never'))) && /code/.test(txt($('#rc-never'))) : /password/.test(txt($('#rc-never'))) && /code/.test(txt($('#rc-never'))), `6 ${lang} le dit : « ${txt($('#rc-never')).slice(0, 60)}… »`);
  ok($('#t6-v').dataset.v === 'vide' && !w.localStorage.getItem(R.KEY), `6 ${lang} aucun verdict avant la première réponse, rien d'enregistré`);
  const keep = $('#rc-keep'); keep.checked = true; fire(w, keep, 'change'); await sleep(20);
  const nm = $('#rc [data-k="n"]');
  for (const bad of ['alice@example.com', '06 12 34 56 78', 'https://banque.example']) { setv(w, nm, bad); await sleep(20); }
  const s1 = w.localStorage.getItem(R.KEY) || '';
  ok(nm.getAttribute('aria-invalid') === 'true' && !/@|12 34|https?:/.test(s1) && R.looksSecret('alice@example.com') && R.looksSecret('4970 1234 5678') && !R.looksSecret('Messagerie perso'), `6 ${lang} nom qui ressemble à un identifiant (adresse, numéro, lien) : refusé, signalé, jamais enregistré`);
  setv(w, nm, lang === 'fr' ? 'Messagerie perso' : 'Personal email'); const sel = $('#rc select[data-k="codes"]'); sel.value = R.F.codes.find(v => v !== '?'); fire(w, sel, 'change'); await sleep(20);
  const st = JSON.parse(w.localStorage.getItem(R.KEY) || 'null');
  ok(st && Object.keys(st).sort().join() === 'acc,hour,legacy,trust,v' && st.acc.every(a => Object.keys(a).sort().join() === 'alt,codes,mfa,n,rec'), `6 ${lang} case cochée : seuls noms de comptes et choix fermés sont gardés (clé ${R.KEY})`);
  ok(['ok', 'warn'].includes($('#t6-v').dataset.v) && txt($('#rc-doc')).includes(lang === 'fr' ? 'Messagerie perso' : 'Personal email') && $('#rc-print'), `6 ${lang} plan imprimable rempli (bouton Imprimer), verdict « ${txt($('#t6-v .c-t6-vw'))} »`);
  click(w, $('#rc-clear')); await sleep(30);
  ok(!w.localStorage.getItem(R.KEY) && !$('#rc-keep').checked && $('#t6-v').dataset.v === 'vide', `6 ${lang} « Tout effacer » : clé supprimée, plan remis à zéro`);
  ok(!B.errors.length, `6 ${lang} aucune erreur ${B.errors.slice(0, 1).join('')}`);
  B.w.close();
}
{
  const css = rd('v2/outils-perso.css');
  ok(/@media print/.test(css) && /\.c-rc-doc/.test(css.slice(css.indexOf('@media print'))), '6 feuille d\'impression : seul le plan (.c-rc-doc) est imprimé');
}

/* ====================================================================== 7. catalogue et fiches */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'outils'), { w, $, $$ } = B;
  const cards = $$('#main a[href^="#outil-"]').map(a => a.getAttribute('href').slice(1));
  const imgs = ['outil-hygiene', 'outil-recuperation'].map(id => B.d.querySelector(`#main li[data-id="${id}"] .cc-card-outil__apercu :is(svg, img.cc-vignette)`));   /* lot 6 de la V3 : aperçu SVG en ligne, décrit par « Vous obtenez » ; phase 5 : vignette animée images/v5/<id>.svg (img alt="") */
  const F = ['outil-hygiene', 'outil-recuperation'].map(id => w.CY.FICHE(id));
  ok(new Set(cards).size === 12 && TOOLS.every(t => cards.includes(t)), `7 ${lang} #outils : 12 outils (${new Set(cards).size})`);
  ok(F.every(f => f && f.th && f.lv && w.CY.durTxt(f.id)) /* lot 6 de la V3 : le résultat obtenu est le « Vous obtenez » de la carte (v3/outils.js) */ && imgs.every(i => i && (i.localName === 'img' ? i.getAttribute('alt') === '' : i.getAttribute('aria-hidden') === 'true') && txt(i.closest('li').querySelector('.cc-o-obt')).length > 20), `7 ${lang} Score d'hygiène et Plan de récupération : thème, niveau, durée, résultat, aperçu (lot 6 de la V3 : SVG en ligne décrit par « Vous obtenez »)`);
  B.w.close();
}
{
  const dir = path.join(ROOT, 'images/resultat'), P = new (new JSDOM('').window.DOMParser)();
  const good = ['outil-hygiene', 'outil-recuperation'].filter(id => { const f = path.join(dir, id + '.svg'); if (!fs.existsSync(f)) return false; const s = fs.readFileSync(f, 'utf8'), x = P.parseFromString(s, 'image/svg+xml'); return s.length < 8192 && !x.querySelector('parsererror') && x.documentElement.localName === 'svg'; });
  ok(good.length === 2, `7 aperçus SVG des 2 nouveaux outils : valides, moins de 8 Ko (${good.join(', ')})`);
}

/* ====================================================================== 8. pages statiques */
{
  const bad = [];
  for (const l of ['fr', 'en']) for (const id of TOOLS) {
    const f = path.join(ROOT, l, id, 'index.html'); if (!fs.existsSync(f)) { bad.push(`${l}/${id} absente`); continue; }
    const D = new JSDOM(fs.readFileSync(f, 'utf8')).window.document, m = D.querySelector('#main');
    if (D.querySelectorAll('h1').length !== 1 || !txt(m.querySelector('#t6-ctx')) || !m.querySelector('#t6-aide h2, #t6-int h2') || m.querySelector('input, select, textarea, button, form, [aria-live]') || !D.querySelector('link[href*="v3/outil.css"]') /* lot 6 de la V3 */ || /\b(undefined|NaN)\b/.test(m.innerHTML)) bad.push(`${l}/${id}`);
  }
  ok(!bad.length, `8 pages statiques des 12 outils (fr, en) : un h1, contexte et explications lisibles sans JavaScript, ni champ ni bouton ${bad.join(' ')}`);
}

/* ====================================================================== 9. accessibilité : contrastes des verdicts, mouvement */
{
  /* lot 3 V3 : v2/tokens.css n'est plus qu'une couche d'alias ; table résolue par qa/v3-env.mjs (univers Pratiquer) */
  const strip = E => Object.fromEntries(Object.entries(E).map(([k, v]) => [k.replace(/^--/, ''), resolveVar(E, v)]));
  const L0 = strip(v2Env('light', 'pratiquer')), DK = strip(v2Env('dark', 'pratiquer')), PR = {};
  const res = (T, v, n = 0) => { const m = /^var\(--([\w-]+)\)$/.exec(v); return m && n < 9 ? res(T, T[m[1]], n + 1) : v; };
  const rgb = v => { let m = /^#([0-9a-f]{6})$/i.exec(v); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(1); m = /^rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)(?:\s*[/,]\s*([\d.]+))?\)$/.exec(v); return m ? [+m[1], +m[2], +m[3], m[4] ? +m[4] : 1] : null; };
  const over = (f, b) => f[3] >= 1 ? f : [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const s = c.slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const out = [];
  for (const [nm, T0] of [['clair', L0], ['sombre', DK]]) {
    const T = { ...T0, accent: PR.accent || T0.accent, 'accent-soft': PR['accent-soft'] || T0['accent-soft'] }, bg = rgb(res(T, T.bg));
    for (const [fg, bk] of [['ok', 'ok-bg'], ['warn', 'warn-bg'], ['danger', 'danger-bg'], ['accent', 'accent-soft'], ['text-2', 'surface'], ['text-2', 'bg-2']]) {
      const f = rgb(res(T, T[fg])), b0 = rgb(res(T, T[bk])); if (!f || !b0) { out.push(`${nm} ${fg}/${bk} illisible`); continue; }
      const r = ratio(over(f, bg), over(b0, bg)); if (r < 4.5) out.push(`${nm} ${fg} sur ${bk} ${r.toFixed(2)}`);
    }
  }
  ok(!out.length, `9 contrastes AA (≥ 4,5:1) des verdicts (ok, à surveiller, problème, information sarcelle) et des textes secondaires, clair et sombre ${out.join(' | ')}`);
  /* lot 6 de la V3 : v3/outil.css (transitions et animations coupées sous « réduire les animations ») est contrôlée par qa/v3-outils-check.mjs (section 8) */
  const anim = ['v2/vulns.css', 'v2/outils-perso.css'].filter(f => /animation|transition/.test(rd(f).replace(/@media \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\n\}/g, '')));
  ok(!anim.length, `9 feuilles du lot : aucune animation ni transition hors « réduire les animations » ${anim.join(' ')}`);
  const vk = [...rd('v3/outil.js').matchAll(/(ok|warn|bad|info|vide):'([^']+)'/g)].length;
  ok(/c-t6-v-ok/.test(rd('v3/outil.css')) && /VI\[k\]/.test(rd('v3/outil.js')) && vk >= 5 /* lot 6 de la V3 */, '9 verdict : une icône différente par sorte (VI), en plus du mot et de la couleur');
}

/* ====================================================================== 10. poids */
function weigh(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  return gz('index.html') + [...css, ...js].reduce((t, f) => t + gz(f), 0);
}
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length, base = weigh(dir);
  const AFT = [...H.matchAll(/<script src="([^"?]+)[^>]*data-after="[^"]*\baccueil\b[^>]*>/g)].reduce((t, m) => t + gz(m[1]), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base - (h === 'accueil' ? 0 : AFT); const seen = new Set();
    for (const m of H.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue;
      k += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); } }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
/* valeurs de f89455c (lot F5) mesurées par la même méthode, si l'historique git manque */
const FALLBACK = { accueil: [100948, 132279], outils: [118574, 149756], 'outil-risques': [130611, 161942], 'outil-vulns': [149909, 176181], 'outil-mdp': [125866, 157197], 'outil-labo': [137167, 168498], 'outil-entetes': [147877, 179208], 'outil-diagnostic': [132777, 164108], 'outil-email': [154586, 185917], 'outil-radiographie': [150156, 181487], 'outil-plan': [131040, 162371], 'outil-3d': [122243, 153574], jeux: [118574, 149756], articles: [118574, 149756], 'article-reperer-phishing': [167908, 197919], 'jeu-triage': [126180, 157511] };
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f6-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note(`10 ${BASE} indisponible dans l'historique : valeurs notées`);
  const after = opener(ROOT), heavier = [], fr = [], en = [];
  for (const r of Object.keys(FALLBACK)) {
    const b = before ? before(r, 'fr') : FALLBACK[r][0], a = after(r, 'fr'), be = before ? before(r, 'en') : FALLBACK[r][1], ae = after(r, 'en');
    if (a > b) heavier.push(`${r} +${a - b}`);
    fr.push(`${r} ${b} → ${a} (${a - b >= 0 ? '+' : ''}${a - b})`); en.push(`${r} ${ae - be >= 0 ? '+' : ''}${ae - be}`);
  }
  ok(!heavier.length, `10 aucune page plus lourde à l'ouverture qu'en ${BASE} (gzip, FR, ${Object.keys(FALLBACK).length} pages : accueil, catalogues, 10 outils existants, article, jeu) ${heavier.join(', ')}`);
  note('10 FR : ' + fr.join(' ; '));
  note('10 EN (écart) : ' + en.join(' ; '));
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  note(`10 nouveaux ou refaits (gzip) : Vulnérabilités ${after('outil-vulns', 'fr')} o à l'ouverture (outil-vulns.js ${gz('outil-vulns.js')} + v2/vulns.css ${gz('v2/vulns.css')} + cvss4.js ${gz('cvss4.js')}) ; Score d'hygiène ${after('outil-hygiene', 'fr')} o (outil-hygiene.js ${gz('outil-hygiene.js')}) ; Plan de récupération ${after('outil-recuperation', 'fr')} o (outil-recuperation.js ${gz('outil-recuperation.js')}) ; gabarit v2/outil.js ${gz('v3/outil.js')} + v2/outil.css ${gz('v3/outil.css')}`);
  ok(after('outil-hygiene', 'fr') <= after('outil-vulns', 'fr') && after('outil-recuperation', 'fr') <= after('outil-vulns', 'fr'), '10 les deux nouveaux outils pèsent moins à l\'ouverture que l\'outil phare');
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 11. routes, version, contenu du lot, CSP */
{
  const ROUTES = ['accueil', 'debuter', 'aide', 'articles', 'article-reperer-phishing', 'fiches', 'fiche-compte-pirate', 'glossaire', 'outils', ...TOOLS, 'jeux', 'jeu-phishing', 'jeu-triage', 'jeu-ia', 'jeu-serpent', 'a-propos', 'contact', 'confidentialite', 'kit', 'mentions-legales', 'article-qui-n-existe-pas', 'page-qui-n-existe-pas'];
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'accueil'), bad = [];
    ok(!TOOLS.some(t => B.has(t + '.js')) && !B.has('v3/outil.js') && !B.has('cvss4.js'), `11 ${lang} accueil : aucun code d'outil chargé`);
    for (const r of ROUTES) { const e0 = B.errors.length; await B.go(r); if (B.errors.length > e0 || B.$$('#main h1').length !== 1 || B.$('#main .oops')) bad.push(`${r} (${B.errors.slice(e0).join(' ').slice(0, 120)})`); }
    ok(!bad.length && !B.net.some(u => !u.startsWith('local ')), `11 ${lang} ${ROUTES.length} routes : aucune erreur JS, un h1 chacune, aucune requête hors du site ${bad.join(', ')}`);
    B.w.close();
  }
  const vs = h => [...h.matchAll(/\?v=(\d+)/g)].map(m => m[1]), nf = rd('404.html');
  ok(vs(idx).length > 60 && vs(idx).every(v => v === VER) && vs(nf).length > 0 && vs(nf).every(v => v === VER), `11 ?v=${VER} partout dans index.html (${vs(idx).length}) et 404.html (${vs(nf).length})`);
  const LOT = ['v3/outil.js', 'v3/outil.css', 'v2/vulns.css', 'v2/outils-perso.css', 'outil-vulns.js', 'outil-hygiene.js', 'outil-recuperation.js', 'outil-mdp-fr.js', 'outil-mdp-en.js', 'diagnostic-fr.js', 'diagnostic-en.js', 'tool-plan-fr.js', 'tool-plan-en.js', 'outil-3d-fr.js', 'outil-3d-en.js', 'images/resultat/outil-hygiene.svg', 'images/resultat/outil-recuperation.svg'].map(rd).join('\n');
  ok(!/\bAYS\b/.test(LOT) && !/\d+[,.]\d{2}\s*(\$|€)|\b(tarif|prix|price|pricing)\b/i.test(LOT) && !/google-analytics|gtag\(|matomo|plausible|hotjar|sendBeacon\(/i.test(LOT), '11 ni « AYS », ni prix, ni traceur dans les fichiers du lot');
  const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
  ok(idx.includes(`content="${CSP}"`) && !/<script>(?!<\/script>)/.test(idx) && !/<script[^>]+src="https?:/.test(idx), '11 CSP inchangée, aucun script en ligne ni externe');
  ok(fs.existsSync(path.join(ROOT, 'supabase')) ? !execFileSync('git', ['-C', ROOT, 'status', '--porcelain', '--', 'supabase'], { encoding: 'utf8' }).trim() : true, '11 dossier supabase intact');
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);

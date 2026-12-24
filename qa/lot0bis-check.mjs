/* Contrôle du Lot 0-bis (corrections urgentes de l'audit), FR et EN.
   Usage : node qa/lot0bis-check.mjs [site]
   Partie A, comme un vrai navigateur (jsdom + chargeur de fichiers, balises « text/x-lazy » inertes jusqu'au besoin,
   fetch intercepté) :
     - aucune requête réseau sur l'accueil, un article, la Confidentialité et les jeux (lot R2 : classement public retiré,
       db.js et config.js supprimés ; les jeux gardent leur record local) ;
     - Confidentialité sans la promesse d'effacement automatique (90 jours, nettoyage chaque nuit, 100 meilleurs) ;
     - testeur de mot de passe : citations et phrases qui ont un sens notées bas, vraie phrase aléatoire ≈ 65 bits ;
     - outil Vulnérabilités : faille exploitée interne ≥ P1 ; donnée stockée d'ancien format sans plantage (lot F6 : outil refait, plus lue) ;
     - verdict annoncé (aria-describedby du bouton « Suivant ») : Phishing ou pas ?, Chaîne d'attaque, Erreur de configuration ;
     - #constructor, #__proto__, #toString : « Page introuvable » ;
     - records piégés dans le navigateur : pas de HTML injecté ;
     - Colossus « mis en service en 1944 » ; aucune erreur JavaScript.
   Partie B : pages statiques (build) et cœurs (Trier les failles : KEV à EPSS basse le jour guidé ; SPF : marqueur IP_ADDRESS). */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const SITE = SITE_ROOT;
const ORIGIN = 'https://x.test';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };

async function boot(lang, hash = 'accueil', store = {}) {
  const errors = [], loads = [], net = [];
  class Loader extends ResourceLoader {
    fetch(url, opts) {
      const u = new URL(url); if (u.origin !== ORIGIN){ net.push('resource ' + url); return null; }
      if (/\.css$/.test(u.pathname)) { const p = Promise.resolve(Buffer.from('')); p.abort = () => {}; return p; }
      loads.push(u.pathname.slice(1));
      const p = Promise.resolve(fs.readFileSync(path.join(SITE, u.pathname))); p.abort = () => {}; return p;
    }
  }
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = (e.detail && e.detail.message) || e.message || String(e); if (!/navigation|getContext|Could not parse CSS/i.test(m)) errors.push(m); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  const dom = new JSDOM(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), {
    url: ORIGIN + '/index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      /* fetch intercepté : chaque appel est noté (aucun n'est attendu) */
      w.fetch = (u, o) => { net.push('fetch ' + String(u)); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) }); };
      w.XMLHttpRequest = class { open(m, u){ net.push('xhr ' + u); } send(){} setRequestHeader(){} };
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      w.requestAnimationFrame = () => 0; w.Worker = class { postMessage() {} terminate() {} };
      if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); }; w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); }; }
      if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
    }
  });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r)); await sleep(100);
  const main = w.document.getElementById('main');
  const settle = async () => { for (let i = 0; i < 150 && main.hasAttribute('aria-busy'); i++) await sleep(10); await sleep(40); };
  await settle();
  const go = async r => { w.location.hash = '#' + r; await sleep(5); await settle(); };
  return { w, d: w.document, go, settle, errors, loads, net, main };
}
const supa = net => net.filter(x => /supabase/i.test(x));
const until = async (f, ms = 2000) => { for (let i = 0; i < ms / 20; i++) { if (f()) return true; await sleep(20); } return false; };

for (const lang of ['fr', 'en']) {
  const FR = lang === 'fr';
  const B = await boot(lang); const { w, d, go, net, loads, main } = B;
  const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];

  /* ---------- 0B-02, puis lot R2 (19 déc. 2026) : plus aucune requête réseau, classement public retiré ---------- */
  ok(!net.length && !loads.includes('db.js') && !loads.includes('config.js'), `${lang} accueil : aucune requête réseau, ni db.js ni config.js ${net.join(' ')}`);
  ok(!loads.includes('calc-prio.js') && !loads.includes('calc-mdp.js'), `${lang} accueil : calc-prio.js et calc-mdp.js non chargés`);
  await go('article-mots-de-passe-longs');
  ok(/mot de passe|password/i.test(main.textContent) && !net.length, `${lang} article : aucune requête réseau`);
  await go('confidentialite'); await until(() => /GitHub/.test(main.textContent), 3000);
  const conf = main.textContent.replace(/\s+/g, ' ');
  ok(!net.length, `${lang} Confidentialité : aucune requête réseau`);

  /* ---------- 0B-01 puis R2 : Confidentialité ---------- */
  const bad = FR ? /nettoyage automatique chaque nuit|plus de 90 jours|effacés automatiquement|100 meilleurs|certaines images|Afficher le classement|publiez un score|Classement facultatif/ : /automatic clean-up every night|older than 90 days|deleted automatically|top 100|some article images|some images|Show the leaderboard|publish a score|Optional leaderboard/;
  ok(!bad.test(conf), `${lang} Confidentialité : ni promesse d’effacement automatique, ni classement proposé ${(conf.match(bad) || [''])[0]}`);
  ok(FR ? /retiré du site le 19 décembre 2026/.test(conf) && /restent stockés dans la base de l’ancien classement/.test(conf) && /demander le retrait d’un score par la page Contact/.test(conf)
        : /removed from the site on 19 December 2026/.test(conf) && /remain stored in the former leaderboard’s database/.test(conf) && /ask for a score to be removed through the Contact page/.test(conf), `${lang} Confidentialité : retrait du classement daté, anciens scores conservés, retrait possible par Contact`);
  ok(FR ? /se connecte seulement à GitHub Pages/.test(conf) && /ne se connecte à aucun autre service/.test(conf) : /connects only to GitHub Pages/.test(conf) && /connects to no other service/.test(conf), `${lang} Confidentialité : seule connexion, GitHub Pages`);
  ok(!$('#main a[href*="supabase"]'), `${lang} Confidentialité : plus de lien vers un service de base de données`);
  ok(FR ? /19 décembre 2026/.test($('.lg-upd') ? $('.lg-upd').textContent : '') : /19 December 2026/.test($('.lg-upd') ? $('.lg-upd').textContent : ''), `${lang} Confidentialité : date de mise à jour`);
  ok(/cyber-triage-record/.test(conf), `${lang} Confidentialité : liste des clés locales toujours là`);
  await go('mentions-legales');
  ok(!/Supabase|classement|leaderboard/i.test(main.textContent) && /GitHub Pages/.test(main.textContent), `${lang} Mentions légales : hébergement GitHub Pages seulement`);

  /* ---------- R2 : jeux sans classement public, record local gardé ---------- */
  w.localStorage.setItem('cyber-serpent', '7'); w.localStorage.setItem('cyber-cassecode', '5'); w.localStorage.setItem('cyber-memoire', 'null');
  const noBoard = () => !$('#g-board') && !$('#g-show') && !$('#g-pub') && !$('#main form.pub') && !/Publier mon score|Publish my score|classement|leaderboard|pseudo|nickname/i.test(main.textContent);
  await go('jeu-serpent');
  ok(noBoard() && $('#s-best') && $('#s-best').textContent.trim() === '7', `${lang} Serpent : record local affiché (${$('#s-best') && $('#s-best').textContent}), aucun classement`);
  await go('jeu-code');
  ok(noBoard() && $('#c-best') && $('#c-best').textContent.trim() === '5', `${lang} Casse-code : record local affiché (${$('#c-best') && $('#c-best').textContent}), aucun classement`);
  await go('jeu-memoire');
  ok(noBoard() && $('#o-best') && $('#o-best').textContent.trim() === '–', `${lang} Mémoire : pas encore de record, aucun classement`);
  const byName = {}; $$('#memo .mc').forEach(b => { const k = b.querySelector('.face small').textContent; (byName[k] ||= []).push(b); });
  for (const [a, b2] of Object.values(byName)) { a.click(); b2.click(); await sleep(5); }
  await sleep(30);
  ok($$('#memo .mc.ok').length === 16 && $('#o-best').textContent.trim() === '8' && w.localStorage.getItem('cyber-memoire') === '8', `${lang} Mémoire : partie gagnée en 8 coups, record local mis à jour (${$('#o-best').textContent})`);
  ok(noBoard() && !net.length && !loads.includes('db.js'), `${lang} fin de partie : aucun formulaire de publication, aucune requête réseau`);
  ok(typeof w.CY.db === 'undefined' && typeof w.CYBER_DB === 'undefined', `${lang} plus d’accès à une base (CY.db, CYBER_DB absents)`);

  /* ---------- 0B-03 : mot de passe ---------- */
  await go('outil-mdp');
  ok(loads.includes('calc-mdp.js') && w.CYPass, `${lang} 0B-03 calc-mdp.js chargé avec la page`);
  const pw = async v => { const i = $('#pw'); i.value = v; i.dispatchEvent(new w.Event('input')); await sleep(10); return { bits: +(($('#pw-res .big') || {}).textContent || '').replace(/\D/g, ''), finds: ($('#pw-finds') || {}).textContent || '' }; };
  let r = await pw('je pense donc je suis');
  ok(r.bits <= 20 && /citation|quote/i.test(r.finds), `${lang} 0B-03 « je pense donc je suis » : ${r.bits} bits, citation signalée (avant : 124)`);
  r = await pw('to be or not to be');
  ok(r.bits <= 20 && /citation|quote/i.test(r.finds), `${lang} 0B-03 « to be or not to be » : ${r.bits} bits`);
  r = await pw('mon chien adore jouer');
  ok(r.bits < 35 && /phrase qui a un sens|phrase that makes sense/i.test(r.finds), `${lang} 0B-03 phrase qui a un sens : ${r.bits} bits, avertissement affiché`);
  r = await pw('cactus orbite velours marteau gazelle');
  ok(r.bits >= 60 && r.bits <= 70, `${lang} 0B-03 phrase aléatoire de 5 mots : ${r.bits} bits`);
  r = await pw('Az9!k');
  ok(r.bits > 0 && r.bits < 40, `${lang} 0B-03 mot de passe court : ${r.bits} bits`);
  r = await pw(FR ? 'soleil2026!' : 'sunshine2026!');
  ok(r.bits > 0 && r.bits < 40, `${lang} exemple par défaut toujours faible : ${r.bits} bits`);

  /* ---------- 0B-05/06 : priorité (lot F6 : outil refait sur le gabarit v2 ; même règle, calc-prio.js) ---------- */
  await go('outil-vulns');
  ok(loads.includes('calc-prio.js') && w.CYPrio, `${lang} 0B-05 calc-prio.js chargé avec la page`);
  const setv = (id, v) => { const el = $(id); el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const pick = (name, v) => { const el = $(`input[name="${name}"][value="${v}"]`); el.checked = true; el.dispatchEvent(new w.Event('change', { bubbles: true })); };
  const man = $('#v-manual'); man.checked = true; man.dispatchEvent(new w.Event('change', { bubbles: true }));
  setv('#v-note', '5'); pick('v-kev', 'non'); pick('v-expl', 'actif'); pick('v-expo', 'interne'); pick('v-crit', 'important'); await sleep(10);
  const vd = () => $('#t6-v').textContent.replace(/\s+/g, ' ');
  ok(/(Priorité|Priority) 1/.test(vd()) && /jamais sous la priorité 1|never below priority 1/.test(vd()), `${lang} 0B-06 exploitée, interne, CVSS 5 : « ${vd().slice(0, 90)} » avec explication`);
  pick('v-expo', 'isole'); setv('#v-note', '0'); await sleep(10);
  ok(/(Priorité|Priority) 1/.test(vd()), `${lang} 0B-06 exploitée, isolée, CVSS 0 : « ${vd().slice(0, 40)} »`);
  pick('v-expo', 'internet'); await sleep(10);
  ok($('#t6-v').dataset.v === 'bad' && /^(Urgence|Urgent)/.test(vd().trim()), `${lang} 0B-06 exploitée et exposée : urgence`);
  ok(FR ? /Modèle pédagogique du site, pas une norme/.test(main.textContent) && /jamais sous la priorité 1/.test(main.textContent) : /teaching model, not a standard/.test(main.textContent) && /never drops below priority 1/.test(main.textContent), `${lang} 0B-06 texte de politique : plancher expliqué, « modèle pédagogique »`);
  const rows = $$('#v-queue tbody tr').map(tr => tr.textContent);
  ok(rows.length >= 4 && rows.every(t => !(/KEV (oui|yes)/.test(t) && /P[34] ·/.test(t))), `${lang} 0B-06 file fictive : aucune faille exploitée en P3 ou P4`);
  w.close();

  /* ---------- 0B-15 : donnée stockée d'ancien format (lot F6 : l'outil refait ne lit ni n'écrit plus cyber-vulns-injectees) ---------- */
  {
    const C = await boot(lang, 'outil-vulns', { 'cyber-vulns-injectees': [{ nom: 'Vieille faille', cvss: 7, expl: 'oui', expo: 'dmz', crit: 'haute' }, null, 'x', { name: '<img src=x onerror=alert(1)>' }] });
    ok(!/pas pu s’afficher|could not be displayed/i.test(C.main.textContent) && C.d.querySelector('#t6-v') && !/Vieille faille/.test(C.main.textContent), `${lang} 0B-15 ancienne donnée stockée : l'outil s'ouvre et ne l'affiche plus`);
    ok(!C.d.querySelector('#main img[src="x"]'), `${lang} 0B-15 aucune balise injectée`);
    ok(!C.errors.length, `${lang} 0B-15 aucune erreur ${C.errors.slice(0, 2).join(' | ')}`);
    C.w.close();
  }

  /* ---------- 0B-14 : records piégés ---------- */
  {
    const T = '<b class="pwn">x</b>';
    const C = await boot(lang, 'jeu-morpion', { 'cyber-morpion': { w: T, d: 1, l: 2 }, 'cyber-cassecode': T, 'cyber-memoire': T, 'cyber-serpent': T, 'cyber-config-record': T });
    const pwn = async r => { await C.go(r); return !!C.d.querySelector('#main .pwn'); };
    const res = [await pwn('jeu-morpion'), await pwn('jeu-code'), await pwn('jeu-memoire'), await pwn('jeu-serpent'), await pwn('jeu-config')];
    ok(res.every(x => !x), `${lang} 0B-14 records piégés : aucun HTML injecté (morpion, casse-code, mémoire, serpent, configuration) ${res}`);
    await C.go('jeu-morpion');
    ok(/0/.test(C.d.querySelector('#m-tally').textContent) && /2/.test(C.d.querySelector('#m-tally').textContent), `${lang} 0B-14 morpion : valeurs valides gardées, invalide remise à 0`);
    ok(!C.errors.length, `${lang} 0B-14 aucune erreur ${C.errors.slice(0, 2).join(' | ')}`);
    C.w.close();
  }

  /* ---------- 0B-17 : verdict annoncé ---------- */
  {
    const C = await boot(lang, 'jeu-phishing'); const q = s => C.d.querySelector(s);
    await until(() => q('#pg [data-a]'));
    /* phase 2 (prototype « enquête ») : réponse débloquée par « Je décide sans enquêter » (contrôle adapté) */
    q('#p-skip').click(); q('#pg [data-a="1"]').click(); await sleep(30);
    const nx = q('#p-next'), ids = (nx && nx.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    const desc = ids.map(i => (C.d.getElementById(i) || {}).textContent || '').join(' ');
    ok(nx && C.d.activeElement === nx && ids.length && ids.every(i => C.d.getElementById(i)) && /Bonne réponse|Mauvaise réponse|Correct|Wrong|Not quite|Right/i.test(desc), `${lang} 0B-17 Phishing ou pas ? : focus sur « Suivant », qui lit « ${desc.slice(0, 60)}… »`);
    nx.click(); await sleep(30);
    q('#p-skip').click(); q('#pg [data-a="0"]').click(); await sleep(30);
    ok(q('#p-next') && q('#p-next').getAttribute('aria-describedby') && C.d.getElementById('p-fb-v'), `${lang} 0B-17 Phishing ou pas ? : idem au message suivant`);
    await C.go('jeu-attaque'); await until(() => q('#cg [data-k]'));
    q('#cg [data-k]').click(); await sleep(30);
    const cn = q('#c-next'), cd = (cn && cn.getAttribute('aria-describedby') || '').split(/\s+/).map(i => (C.d.getElementById(i) || {}).textContent || '').join(' ');
    ok(cn && C.d.activeElement === cn && cd.trim().length > 10, `${lang} 0B-17 Chaîne d’attaque : « Suivant » lit le verdict (« ${cd.slice(0, 40)}… »)`);
    await C.go('jeu-config'); await until(() => q('#cfg .cfg-line'));
    q('#cfg .cfg-line').click(); await sleep(30);
    const gn = q('#cfg-next'), gd = (gn && gn.getAttribute('aria-describedby') || '').split(/\s+/).map(i => (C.d.getElementById(i) || {}).textContent || '').join(' ');
    ok(gn && C.d.activeElement === gn && gd.trim().length > 10, `${lang} 0B-17 Erreur de configuration : « Suivant » lit le verdict (« ${gd.slice(0, 40)}… »)`);
    ok(!C.errors.length, `${lang} 0B-17 aucune erreur ${C.errors.slice(0, 2).join(' | ')}`);
    C.w.close();
  }

  /* ---------- 0B-16 : routes fantaisistes ---------- */
  {
    const C = await boot(lang);
    const res = [];
    for (const r of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) { await C.go(r); res.push([r, (C.d.querySelector('#main h1') || {}).textContent || '']); }
    ok(res.every(([, h]) => /introuvable|not found/i.test(h)), `${lang} 0B-16 ${res.map(([r, h]) => '#' + r + ' → ' + h.trim()).join(' ; ')}`);
    ok(!C.errors.length, `${lang} 0B-16 aucune erreur ${C.errors.slice(0, 2).join(' | ')}`);
    C.w.close();
  }

  /* ---------- 0B-04, 0B-08 à 0B-12 : textes ---------- */
  {
    const C = await boot(lang, 'article-histoire-chiffrement'); const t = () => C.main.textContent.replace(/\s+/g, ' ');
    ok(FR ? /mis en service, en 1944, Colossus/.test(t()) && !/construit en 1944/.test(t()) : /went into service at Bletchley Park in 1944/.test(t()) && !/built for Bletchley Park in 1944/.test(t()), `${lang} 0B-04 Colossus mis en service en 1944`);
    await C.go('article-cycle-vulnerabilites');
    ok(!/40[\s ,.]?000/.test(t()), `${lang} 0B-08 plus de chiffre non sourcé « 40 000 CVE en 2024 »`);
    await C.go('article-passkeys-mfa');
    ok(/AA23-320A/.test(t()) && (FR ? /novembre 2023, le FBI et la CISA/.test(t()) : /November 2023, the FBI and CISA/.test(t())), `${lang} 0B-08 récupération de compte 2023 : phrase reformulée et sourcée (AA23-320A)`);
    await C.go('article-reperer-phishing');
    ok(!/Verizon/.test(t()) && /FTC/.test(t()) && (FR ? /faites opposition/.test(t()) && /sur le vrai site et partout/.test(t()) : /have the card blocked/.test(t()) && /on the real site and everywhere/.test(t())), `${lang} 0B-08/09 phishing : source Verizon remplacée, consignes alignées sur la fiche`);
    await C.go('article-sauvegarde-rancongiciel');
    ok(FR ? /après en avoir eu connaissance, sauf si la violation ne présente pas de risque/.test(t()) : /of becoming aware of the breach, unless it is unlikely to result in a risk/.test(t()), `${lang} 0B-10 RGPD 72 h avec sa condition`);
    await C.go('glossaire');
    ok(FR ? /si possible débranchée/.test(t()) && /certains navigateurs n’affichent plus de cadenas/.test(t()) : /unplugged if possible/.test(t()) && /some browsers no longer show a padlock/.test(t()), `${lang} 0B-09 glossaire : 3-2-1 et HTTPS alignés`);
    await C.go('debuter');
    ok(!/huit emails|eight emails/.test(t()) && (FR ? /messages du niveau Débutant/.test(t()) : /Beginner level/.test(t())), `${lang} 0B-11 parcours : « messages du niveau Débutant »`);
    await C.go('article-wifi-public-vpn'); await until(() => C.d.querySelector('#main .qz, #main [class*="qz"]'), 2000);
    ok(FR ? /prouvé son nom de domaine/.test(t()) && !/Oui, et c’est tout/.test(t()) : /proved its domain name/.test(t()) && !/Yes, and that’s all/.test(t()), `${lang} 0B-12 quiz Wi-Fi : chiffré + nom prouvé, pas « et c’est tout »`);
    ok(!C.errors.length, `${lang} textes : aucune erreur ${C.errors.slice(0, 2).join(' | ')}`);
    C.w.close();
  }
  ok(!B.errors.length, `${lang} aucune erreur JavaScript (parcours principal) ${B.errors.slice(0, 3).join(' | ')}`);
}

/* ---------- Partie B ---------- */
{
  /* 0B-07 : Trier les failles, KEV à EPSS basse le jour guidé */
  const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(SITE, 'game-triage.js'), 'utf8'), ctx);
  const P = ctx.PatchTriage; let low = 0, n = 0;
  for (let s = 1; s <= 60; s++) { const wk = P.generate(s * 7919); if (!wk.ok) continue; n++; const k = wk.vulns.find(v => v.day === 1 && v.kind === 'K'); if (k && k.kev && k.epss < 10) low++; }
  ok(n >= 55 && low === n, `0B-07 Trier les failles : la faille KEV interne du jour guidé a une EPSS basse (${low}/${n} semaines)`);
  /* lot F7 : les textes anglais du jeu sont dans game-triage-en.js (chargé seulement en anglais) */
  const src = ['game-triage.js', 'game-triage-en.js'].filter(f => fs.existsSync(path.join(SITE, f))).map(f => fs.readFileSync(path.join(SITE, f), 'utf8')).join('\n');
  ok(/l’EPSS est une prévision, elle ne remplace pas le KEV/.test(src) && /EPSS is a forecast, it does not replace KEV/.test(src), '0B-07 explication FR et EN dans le jour guidé');

  /* 0B-13 : SPF, marqueur visible */
  const c2 = {}; c2.window = c2; c2.CY = { $: () => null, esc: x => x, head: () => '', route() {}, hooks: [], t: () => [], UI: { fr: { tools: [] }, en: { tools: [] } }, store: { get: () => null, set() {} } };
  vm.createContext(c2); try { vm.runInContext(fs.readFileSync(path.join(SITE, 'tool-email.js'), 'utf8'), c2); } catch (e) {}
  const E = c2.EmailAuthCore;
  ok(E && /IP_ADDRESS/.test(E.spf('v=spf1 ptr ~all').suggest) && E.spf('v=spf1 a mx ptr ?all').suggest === 'v=spf1 a mx ~all' && E.spf('v=spf1 -all').suggest === '', `0B-13 SPF : « v=spf1 ptr ~all » → « ${E && E.spf('v=spf1 ptr ~all').suggest} » ; autres propositions inchangées`);
  /* lot 6 de la V3 : les textes de l'outil Email sont dans tool-email-fr.js et tool-email-en.js (chargés dans leur seule langue) */
  const te = ['tool-email.js', 'tool-email-fr.js', 'tool-email-en.js'].filter(f => fs.existsSync(path.join(SITE, f))).map(f => fs.readFileSync(path.join(SITE, f), 'utf8')).join('\n');
  ok(/sugIp: 'Remplacez IP_ADDRESS/.test(te) && /sugIp: 'Replace IP_ADDRESS/.test(te), '0B-13 note FR et EN sous la proposition');

  /* pages statiques */
  const st = f => fs.readFileSync(path.join(SITE, f), 'utf8');
  ok(/mis en service, en 1944/.test(st('fr/article-histoire-chiffrement/index.html')) && /went into service at Bletchley Park in 1944/.test(st('en/article-histoire-chiffrement/index.html')), 'statique : Colossus corrigé FR et EN');
  ok(!/40[  ]000|40,000/.test(st('fr/article-cycle-vulnerabilites/index.html') + st('en/article-cycle-vulnerabilites/index.html')), 'statique : plus de « 40 000 »');
  ok(/messages du niveau Débutant/.test(st('fr/debuter/index.html')) && /Beginner level/.test(st('en/debuter/index.html')), 'statique : parcours corrigé');
  const all = fs.readdirSync(path.join(SITE, 'fr')).concat(fs.readdirSync(path.join(SITE, 'en'))).length;
  ok(all > 90, `statique : ${all} pages présentes`);
  /* aucun élément interdit dans les nouveaux fichiers */
  const neu = ['calc-prio.js', 'calc-mdp.js'].map(f => st(f)).join('\n');
  ok(!/https?:\/\/|fetch\(|XMLHttpRequest|document\.cookie|€|\$\s?\d|tarif|prix|devis/i.test(neu), 'nouveaux fichiers : aucune adresse externe, aucun appel réseau, aucun prix');
  const idx = st('index.html');
  ok(/calc-prio\.js\?v=[a-z0-9]+" type="text\/x-lazy" data-routes="outil-vulns( jeu-triage)?"/ /* phase 2 : aussi sur #jeu-triage (règle du bilan) */.test(idx) && /calc-mdp\.js\?v=[a-z0-9]+" type="text\/x-lazy" data-routes="outil-mdp"/.test(idx) && !/src="(db|config)\.js/.test(idx), 'index.html : calc-prio et calc-mdp en balises inertes ; ni db.js ni config.js');
  ok(!fs.existsSync(path.join(SITE, 'db.js')) && !fs.existsSync(path.join(SITE, 'config.js')), 'db.js et config.js retirés du site');
}
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);

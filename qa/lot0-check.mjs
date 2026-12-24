/* Contrôle du lot 0 « fiabilité » (23 déc. 2026) : plus aucun résultat faux ou contradictoire sur le site actuel, FR et EN.
   Usage : node qa/lot0-check.mjs [dossier du site]
   Rendu comme dans un vrai navigateur (jsdom, fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne.
    1. Mot de passe : un mot courant repéré (« soleil2026! ») fait perdre la ligne NIST « absent des listes » ; verdict en un mot
       (5 niveaux) au-dessus des bits, cohérent avec les motifs (liste → Très faible, motif grave → Faible au plus) ;
    2. Email SPF/DKIM/DMARC : aucun verdict avant la saisie (ni note, ni « ne passe ni SPF ni DKIM ») ; un domaine ou une adresse
       collés à la place d'un enregistrement : message dédié, commande à lancer, aucune note ;
    3. En-têtes : une adresse web ou un domaine collés : « Cet outil ne visite aucun site » et la commande curl, aucune note ;
       moins de 2 en-têtes reconnus : aucune note ;
    4. Labo et outil Mot de passe : même exemple, même temps MD5 pour cet exemple (moins d'une seconde), plus de temps « force brute
       pure » avant l'attaque, hypothèse écrite à l'écran ; mêmes vitesses (CY.CRACK) et même source citée ;
    5. Trier les failles : même semaine, même numéro et 0 point au départ à chaque visite ; le matin du jour 1 ne donne pas les réponses,
       l'explication vient le soir ;
    6. Catalogue des jeux : chaque nombre annoncé correspond aux données du jeu (Phishing 13 et 9, chaîne 7, configurations 8, IA 8…) ;
    7. Accueil : aucune étiquette vide sur les portes ;
    8. Pages d'outil : plus de « Étape n sur 6 » ; la roue et l'animation du cycle parlent de « phase » sans second compteur ;
    9. Contenu visible dès le chargement : aucune règle de révélation ne masque ou ne grise le contenu (.rv, .fade-up) ;
   10. Libellés : groupe « Contexte » (et non « Niveau ») dans Vérifier avant d'agir ; repère d'alerte (et non coche) sur les signaux
       d'alerte des fiches. */
import { ROOT as SITE_ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import fs from 'fs'; import path from 'path';
const SITE = SITE_ROOT, ORIGIN = 'https://x.test';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';

async function boot(lang, hash = 'accueil', opts = {}) {
  const errors = [], net = [];
  class Loader extends ResourceLoader {
    fetch(url) {
      const u = new URL(url); if (u.origin !== ORIGIN) { net.push(url); return null; }
      if (/\.css$/.test(u.pathname)) { const p = Promise.resolve(Buffer.from('')); p.abort = () => {}; return p; }
      const p = Promise.resolve(fs.readFileSync(path.join(SITE, u.pathname))); p.abort = () => {}; return p;
    }
  }
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = (e.detail && e.detail.message) || e.message || String(e); if (!/navigation|getContext|Could not parse CSS/i.test(m)) errors.push(m); });
  const dom = new JSDOM(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), {
    url: ORIGIN + '/index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      w.requestAnimationFrame = () => 0;
      /* sans Worker, le labo fait son attaque dans la page (repli prévu par lab.js) : on peut lire son résultat */
      if (opts.worker !== false) w.Worker = class { postMessage() {} terminate() {} }; else delete w.Worker;
      if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
    }
  });
  const w = dom.window, d = w.document;
  await new Promise(r => w.addEventListener('load', r)); await sleep(100);
  const main = d.getElementById('main');
  const settle = async () => { for (let i = 0; i < 150 && main.hasAttribute('aria-busy'); i++) await sleep(10); await sleep(60); };
  await settle();
  const go = async r => { w.location.hash = '#' + r; await sleep(5); await settle(); };
  const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const until = async (f, ms = 3000) => { for (let i = 0; i < ms / 20; i++) { if (f()) return true; await sleep(20); } return false; };
  const setv = (s, v) => { const el = $(s); el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  return { w, d, main, go, $, $$, until, setv, errors, net, close: () => w.close() };
}

const WORDS = { fr: { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12, treize: 13, seize: 16 },
  en: { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, thirteen: 13, sixteen: 16 } };

for (const lang of ['fr', 'en']) {
  const FR = lang === 'fr';
  const B = await boot(lang); const { w, $, $$, go, until, setv, main } = B;

  /* ---------- 1. Mot de passe ---------- */
  await go('outil-mdp');
  await until(() => $('#pw-res .big'));
  const def = FR ? 'soleil2026!' : 'sunshine2026!';
  const nist = () => { const row = $$('#pw-std tbody tr')[2]; return row ? txt(row.lastElementChild) : ''; };
  const LV = FR ? ['Très faible', 'Faible', 'Moyen', 'Bon', 'Très bon'] : ['Very weak', 'Weak', 'Fair', 'Good', 'Very good'];
  const KO = FR ? 'non conforme' : 'falls short', OK = FR ? 'conforme' : 'meets it';
  const vd = () => txt($('#pw-res .pw-vd .pill'));
  ok($('#pw').value === def && /(soleil|sunshine)/.test(txt($('#pw-finds'))), `${lang} 1 exemple « ${def} » : le mot courant est repéré (« ${txt($('#pw-finds li')).slice(0, 60)} »)`);
  ok(nist().includes(KO) && !nist().startsWith('✓'), `${lang} 1 exemple : ligne NIST « absent des listes » non conforme (« ${nist()} »)`);
  const vdEl = $('#pw-res .pw-vd'), big = $('#pw-res .big');
  ok(vdEl && big && (vdEl.compareDocumentPosition(big) & w.Node.DOCUMENT_POSITION_FOLLOWING) && vd() === LV[0], `${lang} 1 exemple : verdict « ${vd()} » affiché au-dessus des bits (${txt(big)})`);
  const P = w.CY.pwAnalyse, cases = [
    ['soleil2026!', 0, false], ['P@ssw0rd', 0, false], ['azerty123', 0, false], ['correct horse battery staple', 0, false], ['MonSoleil!2026xyz', 1, false],
    ['cactus orbite velours marteau gazelle', 3, true], ['Xk9#mQ2$vL7!pR4&', 4, true], ['q8Rt2Lw9Zk', 2, true]
  ];
  for (const [p, want, nl] of cases) {
    setv('#pw', p); const r = P(p);
    ok(r.level === want && vd() === LV[want] && nist().includes(nl ? OK : KO) && nist().startsWith(nl ? '✓' : '✗'), `${lang} 1 « ${p} » : ${Math.round(r.bits)} bits, verdict « ${vd()} » (attendu ${LV[want]}), NIST « ${nist()} »`);
  }
  const PW = ['a', 'P@ssw0rd', 'Tr0ub4dor&3', '12/05/1998', 'qwertyuiop', 'aaaaaaaa', 'Le petit chat est mort', 'marrakech2024', 'Motdepasse!2026', 'été-hiver-printemps-automne-x', 'lune vélo orange piano'];
  const bad = PW.filter(p => { const r = P(p); return (r.inList && r.level !== 0) || (r.finds.some(f => f.sev === 'high') && r.level > 1) || r.level > (r.bits < 28 ? 0 : r.bits < 40 ? 1 : r.bits < 60 ? 2 : r.bits < 80 ? 3 : 4); });
  ok(!bad.length, `${lang} 1 verdict cohérent avec les motifs et les bits sur ${PW.length} autres mots de passe ${bad.join(' | ')}`);
  /* lot F6 : l'hypothèse est dans « Mode d'emploi et explications » du gabarit v2 (#t6-aide) */
  ok(/motifs repérés|patterns found/.test(txt(main)) && /labo|lab/.test(txt($('#t6-aide') || $('#tp-0'))), `${lang} 1 l'hypothèse dit que l'estimation tient compte des motifs, comme le labo`);
  setv('#pw', def);
  const toolMd5 = txt($$('#pw-res .pw-times li')[0]);

  /* ---------- 2. Email ---------- */
  await go('outil-email');
  await until(() => $('#ao-mail-why'));
  const legit = FR ? /ne passe ni SPF ni DKIM/ : /passes neither SPF nor DKIM/;
  ok(!$('.em-grade') && !legit.test(txt(main)) && !txt($('#ao-mail-sum')) && /(Collez vos enregistrements|Paste your records)/.test(txt($('#ao-mail-why'))) && $('#ao-mail .ao-bar button').disabled, `${lang} 2 avant toute saisie : aucune note, aucun verdict, schéma neutre (« ${txt($('#ao-mail-why')).slice(0, 50)} »)`);
  const C = w.EmailAuthCore;
  const A = ['example.com', 'www.example.com', '_dmarc.example.com', 'contact@example.com', 'mailto:dmarc@example.com', 'https://www.example.com/', 'EXAMPLE.ORG.'], N = ['v=spf1 -all', 'v=DMARC1; p=reject', 'v=DKIM1; k=rsa; p=MIIB', '"v=spf1 include:_spf.example.net ~all"', 'example.com. 300 IN TXT "v=spf1 -all"', 'bonjour tout le monde'];
  ok(A.every(C.looksAddr) && !N.some(C.looksAddr), `${lang} 2 cœur : ${A.length} domaines ou adresses reconnus, ${N.length} enregistrements ou textes non pris pour une adresse`);
  ok(C.addrDomain('contact@Example.com') === 'example.com' && C.addrDomain('_dmarc.example.com') === 'example.com' && C.addrDomain('https://www.example.com/x') === 'www.example.com', `${lang} 2 cœur : domaine extrait de l'adresse collée`);
  const run = async (spf, dmarc, dkim = '') => { $('#em-spf').value = spf; $('#em-dmarc').value = dmarc; $('#em-dkim').value = dkim; $('#em-form').dispatchEvent(new w.Event('input', { bubbles: true })); $('#em-run').click(); await sleep(80); };
  await run('example.com', '');
  const ee = txt($('#em-err'));
  ok(!$('.em-grade') && /(pas un enregistrement|not a record)/.test(ee) && ee.includes('nslookup -type=TXT example.com') && $('#em-spf').getAttribute('aria-invalid') === 'true' && $('#tp').dataset.st === 'erreur', `${lang} 2 domaine collé dans SPF : message dédié, commande, aucune note (« ${ee.slice(0, 70)} »)`);
  ok(!txt($('#ao-mail-sum')) && !legit.test(txt(main)), `${lang} 2 domaine collé : le schéma reste neutre`);
  await run('', 'contact@example.com');
  ok(!$('.em-grade') && txt($('#em-err')).includes('_dmarc.example.com') && $('#em-dmarc').getAttribute('aria-invalid') === 'true', `${lang} 2 adresse collée dans DMARC : commande pour _dmarc.example.com, aucune note`);
  await run('v=spf1 include:_spf.example.net -all', 'v=DMARC1; p=reject');
  ok($('.em-grade') && !$('#em-err') && txt($('#ao-mail-sum')).length > 20, `${lang} 2 vrais enregistrements : note ${txt($('.em-grade'))}, schéma rempli`);
  $('#em-clear').click(); await sleep(30);
  ok(!$('.em-grade') && !txt($('#ao-mail-sum')), `${lang} 2 Effacer : retour à l'état sans verdict`);

  /* ---------- 3. En-têtes ---------- */
  await go('outil-entetes');
  const H = w.SecHeaders;
  ok(H.analyse('https://www.example.com').grade === null && H.analyse('https://www.example.com').url && H.analyse('example.com').url && H.analyse('x-frame-options: DENY').grade === null && H.analyse('x-frame-options: DENY').few
     && H.analyse('x-frame-options: DENY\nstrict-transport-security: max-age=31536000').grade !== null && H.analyse('hello\nworld').grade === null, `${lang} 3 cœur : adresse, domaine et un seul en-tête sans note ; deux en-têtes reconnus notés`);
  const se = async v => { $('#se-in').value = v; $('#se-run').click(); await sleep(80); return txt($('#se-err')); };
  let m = await se('https://www.example.com');
  ok(!$('.se-grade') && /(Cet outil ne visite aucun site|This tool does not visit any site)/.test(m) && m.includes('curl -I https://www.example.com') && !/\bF\b/.test(txt($('#se-out'))), `${lang} 3 adresse web collée : « ${m.slice(0, 60)}… », commande curl, aucune note F`);
  m = await se('example.com');
  ok(!$('.se-grade') && m.includes('curl -I https://example.com'), `${lang} 3 domaine collé : même message, commande curl -I https://example.com`);
  m = await se('x-frame-options: DENY');
  ok(!$('.se-grade') && /(au moins 2|at least 2)/.test(m), `${lang} 3 un seul en-tête reconnu : aucune note (« ${m.slice(0, 60)} »)`);
  m = await se('x-frame-options: DENY\nstrict-transport-security: max-age=31536000');
  ok($('.se-grade') && !m, `${lang} 3 deux en-têtes reconnus : note ${txt($('.se-grade'))}`);
  B.close();

  /* ---------- 4. Labo et outil Mot de passe ---------- */
  const L = await boot(lang, 'outil-labo', { worker: false });
  await L.until(() => L.$('#lb-pw'));
  ok(L.$('#lb-pw').value === def, `${lang} 4 labo : même exemple que l'outil Mot de passe (« ${L.$('#lb-pw').value} »)`);
  const est0 = txt(L.$('#lb-est'));
  ok(!/\b(ans|years|siècles|centuries|univers|universe)\b/.test(est0) && /(Lancez l’attaque|Start the attack)/.test(est0), `${lang} 4 labo avant l'attaque : aucun temps « force brute pure » (« ${est0.slice(0, 70)}… »)`);
  L.$('#lb-run').click();
  await L.until(() => L.$('#lb-est table'), 20000);
  const md5Row = L.$$('#lb-est tbody tr')[0], lt1 = L.w.CY.t('dur').lt1;
  ok(md5Row && txt(md5Row).includes(lt1) && toolMd5.includes(lt1), `${lang} 4 même exemple, MD5 : labo « ${txt(md5Row && md5Row.lastElementChild)} », outil « ${toolMd5} »`);
  ok(/(trouvé|Found)/i.test(txt(L.$('#lb-res'))) && txt(L.$('#lb-est')).includes(L.w.CY.t('crackSrc')) && /(réellement utilisés|actually used)/.test(txt(L.$('#lb-est'))), `${lang} 4 labo : hypothèse écrite (essais réellement utilisés) et même source des vitesses (hashcat, déc. 2022)`);
  ok(L.w.CY.CRACK.md5 === 1.5e11 && L.w.CY.CRACK.sha256 === 2e10 && L.w.CY.CRACK.bcrypt10 === 5e3, `${lang} 4 vitesses inchangées (CY.CRACK : MD5 150 G/s, SHA-256 20 G/s, bcrypt 5 000/s)`);
  ok((FR ? /hypothèse de force brute pure, sans dictionnaire/ : /a pure brute-force assumption, with no dictionary/).test(fs.readFileSync(path.join(SITE, 'lab.js'), 'utf8')), `${lang} 4 cas « pas trouvé » : l'hypothèse de force brute pure est nommée à l'écran (basisEnt)`);
  L.close();

  /* ---------- 5. Trier les failles ---------- */
  const visit = async () => {
    const T = await boot(lang, 'jeu-triage'); await T.until(() => T.$('#tr .tr-card'));
    const r = { wk: txt(T.$('.tr-wk')), hud: txt(T.$('.tr-hud')), ids: T.$$('.tr-card .tr-id .mono').map(txt).sort().join(','), guide: txt(T.$('.tr-guide')), T };
    return r;
  };
  const v1 = await visit(), v2 = await visit();
  ok(v1.wk === (FR ? 'Semaine 1' : 'Week 1') && v1.wk === v2.wk && v1.ids === v2.ids, `${lang} 5 deux visites : même semaine (« ${v1.wk} », ${v1.ids})`);
  const ptsOf = T => (T.$$('.tr-hud > span').map(txt).find(x => /^\d+ pts$/.test(x)) || '');
  ok(ptsOf(v1.T) === '0 pts' && v1.hud === v2.hud, `${lang} 5 départ : « ${ptsOf(v1.T)} » (« ${v1.hud} »)`);
  ok(v1.guide && !/DEMO-2026-\d{4}/.test(v1.guide), `${lang} 5 matin du jour 1 : des questions, aucun identifiant de faille donné`);
  {
    const { T } = v2, C2 = T.w.CY.TRIAGE.core;
    T.$('#tr-end').click(); await sleep(30);
    const deb = txt(T.$('.tr-deb'));
    ok(/DEMO-2026-\d{4}/.test(deb) && (FR ? /l’EPSS est une prévision, elle ne remplace pas le KEV/ : /EPSS is a forecast, it does not replace KEV/).test(deb), `${lang} 5 soir du jour 1 : l'explication arrive après les choix`);
    const g = C2.start(C2.generate(C2.FIRST_SEED));
    while (!g.over) { const p = C2.expertPlan(g); C2.endDay(g, p.fix, p.mit); }
    const a = C2.scoreSoFar(g), b = C2.score(g);
    ok(a.pts === b.pts && a.blocked === b.blocked && a.seen === b.total && C2.scoreSoFar(C2.start(C2.generate(C2.FIRST_SEED))).pts === 0, `${lang} 5 cœur : points « jusqu’ici » à 0 au départ, égaux au score final en fin de semaine (${b.pts})`);
    T.$('#tr-next').click(); await sleep(20);
    for (let k = 0; k < 4; k++) { T.$('#tr-end').click(); await sleep(10); T.$('#tr-next').click(); await sleep(10); }
    T.$('#tr-new') && T.$('#tr-new').click(); await sleep(20);
    ok(txt(T.$('.tr-wk')) === (FR ? 'Semaine 2' : 'Week 2'), `${lang} 5 « Nouvelle semaine » : numéro suivant (« ${txt(T.$('.tr-wk'))} »)`);
    T.close(); v1.T.close();
  }

  /* ---------- 6, 7, 8, 10 ---------- */
  /* phase 3 : plus de catalogue v2 ; chaque carte des deux catégories (v3/jeux.js) reprend la première phrase de la description */
  const G = await boot(lang, 'jeux-reflexion'); const { $: g$, $$: g$$, go: ggo, until: guntil } = G, CARDS = {};
  const grab = () => g$$('#main .cc-vg-carte').forEach(c => { CARDS[c.querySelector('h3 a').getAttribute('href').slice(1)] = txt(c.querySelector('.cc-vg-carte__d')); });
  grab(); await ggo('jeux-divertissement'); grab();
  /* les nombres sont lus dans la description complète (CY.item, données du site), à condition que la carte en reprenne bien le début (sinon : description vide, donc échec) */
  const desc = id => { const it = G.w.CY.item(id), card = CARDS[id]; if (!card || !it) return ''; const full = String(it.d).replace(/\s+/g, ' ').trim(); return full.startsWith(card) ? full : ''; };
  const num = (s, re) => { const m = re.exec(s); if (!m) return NaN; const x = m[1].toLowerCase(); return /^\d+$/.test(x) ? +x : WORDS[lang][x]; };
  const D = {};
  for (const id of ['jeu-phishing', 'jeu-attaque', 'jeu-config', 'jeu-ia', 'jeu-verifier', 'jeu-morpion', 'jeu-code', 'jeu-cablage', 'jeu-bits', 'jeu-triage']) D[id] = desc(id);
  await ggo('jeu-phishing'); await guntil(() => G.w.CY.phish);
  const deb = G.w.CY.phish.deck('deb').length, pro = G.w.CY.phish.deck('pro').length;
  ok(num(D['jeu-phishing'], FR ? /^(\S+) messages en niveau Débutant/i : /^(\S+) messages at Beginner/i) === deb && num(D['jeu-phishing'], FR ? /, (\S+) en niveau Pro/ : /, (\S+) at Pro/) === pro && !/(Huit emails|Eight emails)/.test(D['jeu-phishing']),
     `${lang} 6 Phishing : « ${D['jeu-phishing'].slice(0, 60)}… » = ${deb} messages en Débutant, ${pro} en Pro`);
  /* lot F7 : data-pratique.js (CHAIN) n'est plus chargé avec Phishing, seulement avec la chaîne d'attaque */
  await ggo('jeu-attaque'); await guntil(() => G.w.CY.D().CHAIN);
  ok(num(D['jeu-attaque'], FR ? /en (\S+) étapes/ : /A (\S+)-step/) === G.w.CY.D().CHAIN.length, `${lang} 6 Chaîne d'attaque : ${G.w.CY.D().CHAIN.length} étapes`);
  await ggo('jeu-config'); await guntil(() => /\d+ (sur|of) \d+/.test(txt(G.main)));
  const nConf = +(/Configuration 1 (?:sur|of) (\d+)/.exec(txt(G.main)) || [])[1];
  ok(num(D['jeu-config'], /^(\S+) (configurations|fictional)/i) === nConf, `${lang} 6 Configuration : ${nConf} configurations`);
  await ggo('jeu-ia'); await guntil(() => g$('.ia-hud-r'));
  const nIa = +(/(\d+)$/.exec(txt(g$('.ia-hud-r'))) || [])[1];
  ok(num(D['jeu-ia'], FR ? /(\S+) scénarios/ : /(\S+) scenarios/) === nIa, `${lang} 6 Assistant IA : ${nIa} scénarios`);
  await ggo('jeu-verifier'); await guntil(() => g$('.vf-mode'));
  const modes = g$$('.vf-mode [data-mode]').length;
  ok(num(D['jeu-verifier'], FR ? /(\S+) contextes/ : /(\S+) settings/) === modes && g$('.vf-mode').getAttribute('aria-label') === (FR ? 'Contexte' : 'Setting') && !/(Deux niveaux|Two levels)/.test(D['jeu-verifier']), `${lang} 10 Vérifier avant d'agir : groupe « ${g$('.vf-mode').getAttribute('aria-label')} » (${modes} : ${g$$('.vf-mode [data-mode]').map(txt).join(', ')})`);
  await ggo('jeu-morpion'); await guntil(() => g$('#m-lv'));
  ok(num(D['jeu-morpion'], /^(\S+) (niveaux|levels)/i) === g$$('#m-lv option').length, `${lang} 6 Morpion : ${g$$('#m-lv option').length} niveaux`);
  await ggo('jeu-code'); await guntil(() => g$('#c-left'));
  ok(num(D['jeu-code'], FR ? /en (\d+) essais/ : /in (\d+) tries/) === +txt(g$('#c-left')) && num(D['jeu-code'], FR ? /à (\d+) chiffres/ : /(\d+)-digit/) === 4, `${lang} 6 Casse-code : ${txt(g$('#c-left'))} essais, 4 chiffres`);
  await ggo('jeu-cablage'); await guntil(() => g$('#cb-n'));
  const sz = g$$('#cb-n option').map(o => +o.value);
  ok(D['jeu-cablage'].includes(`${sz[0]} × ${sz[0]}`) && D['jeu-cablage'].includes(`${sz[sz.length - 1]} × ${sz[sz.length - 1]}`), `${lang} 6 Câblage : grilles de ${sz[0]} × ${sz[0]} à ${sz[sz.length - 1]} × ${sz[sz.length - 1]}`);
  await ggo('jeu-bits'); await guntil(() => g$('#bits-board'));
  ok(num(D['jeu-bits'], FR ? /(\S+) interrupteurs/ : /(\S+) switches/) === g$$('#bits-board .bit').length, `${lang} 6 Bits à bits : ${g$$('#bits-board .bit').length} interrupteurs`);
  await ggo('jeu-triage'); await guntil(() => G.w.PatchTriage);
  const TC = G.w.PatchTriage;
  ok(TC && num(D['jeu-triage'], FR ? /(\S+) correctifs par jour/ : /(\S+) patches a day/) === TC.FIX, `${lang} 6 Trier les failles : ${TC && TC.FIX} correctifs par jour`);

  await ggo('accueil');
  /* lot F4 : portes de l'accueil v2 (.c-door), titre sans étiquette d'orientation ; lot 4 de la V3 : deux univers (.cc-porte, titre h2) */
  const doors = g$$('#main .door, #main .c-door, #main .cc-acc-portes > .cc-porte');
  const empty = g$$('#main :is(.door, .c-door, .cc-porte) .otag').filter(o => !txt(o) || o.getAttribute('aria-hidden') === 'true' || o.querySelector('b.sr'));
  ok(doors.length === 2 && !empty.length && doors.every(dd => !dd.querySelector('.otag') || txt(dd.querySelector('.otag')) !== txt(dd.querySelector('h2, h3'))), `${lang} 7 accueil : 2 univers, aucune étiquette vide ni répétant le titre (${doors.map(dd => txt(dd.querySelector('h2, h3')) + (dd.querySelector('.otag') ? ' [' + txt(dd.querySelector('.otag')) + ']' : '')).join(', ')})`);

  const STEP = /(É|E)tape \d+ sur \d+|\bStep \d+ of \d+/i;
  /* lot F6 : gabarit unique des outils (v2/outil.js) : toujours aucun « Étape n sur 6 » ; les zones sont Essayer, Résultat,
     Interprétation, Que faire maintenant et Contenus liés. La roue du cycle et son animation ont disparu avec l'ancien outil Vulnérabilités. */
  for (const r of ['outil-vulns', 'outil-mdp', 'outil-entetes', 'outil-email', 'outil-radiographie']) {
    await ggo(r); await sleep(60);
    ok(!STEP.test(txt(G.main)) && !g$('#main .tp-n') && g$$('#main .c-t6-s > h2').map(h => h.parentElement.id).join() === 't6-in,t6-res,t6-int,t6-do,t6-rel', `${lang} 8 #${r} : aucun « Étape n sur 6 », zones du gabarit dans l'ordre`);
  }
  ok(!/orbCap/.test(fs.readFileSync(path.join(SITE, 'anim-outils.js'), 'utf8')), `${lang} 8 animation du cycle retirée : plus de second compteur d'étapes`);

  await ggo('fiche-faux-message');
  const firstUl = g$('#main .mm-b ul');
  ok(firstUl && firstUl.classList.contains('mm-warn') && txt(g$('#main .mm-b h2')) === (FR ? 'Les signaux qui doivent alerter' : 'Warning signs') && g$$('#main ul.mm-items:not(.mm-warn)').length >= 1, `${lang} 10 fiche « faux message » : les signaux d'alerte ont un repère d'alerte (classe mm-warn), les conseils gardent la coche`);
  await ggo('fiche-double-authentification');
  const trap = g$$('#main .mm-b').find(s => /(pièges|Traps)/.test(txt(s.querySelector('h2'))));
  ok(trap && trap.querySelector('ul.mm-warn'), `${lang} 10 fiche double authentification : « ${trap ? txt(trap.querySelector('h2')) : '—'} » avec un repère d'alerte`);
  ok(!G.errors.length && !G.net.length, `${lang} aucune erreur JavaScript, aucune requête réseau ${G.errors.slice(0, 2).join(' | ')}`);
  G.close();
}

/* ---------- 9 et 10 : feuilles de style ---------- */
const css = fs.readFileSync(path.join(SITE, 'style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim(), m[2]]);
const hides = rules.filter(([sel, body]) => /\.rv\b|\.fade-up/.test(sel) && /opacity\s*:\s*0(?![.\d])/.test(body));
const kf = /@keyframes fadeUp\{from\{([^}]*)\}/.exec(css);
ok(!hides.length && kf && !/opacity/.test(kf[1]), `9 style.css : aucune règle de révélation qui masque le contenu (.rv, .fade-up), fondu d'en-tête sans transparence ${hides.map(h => h[0]).join(' | ')}`);
ok(!rules.some(([sel]) => /^\.fade-up$/.test(sel)) && rules.some(([sel]) => /\.ph-pic\.fade-up/.test(sel)) && /prefers-reduced-motion:reduce\)\{[^@]*animation:none!important/.test(css), `9 style.css : l'animation ne reste que sur le décor (illustration, icône, trait des en-têtes), jamais sous « réduire les animations »`);
const pro = fs.readFileSync(path.join(SITE, 'pro.css'), 'utf8');
/* lot F5 : la fiche est au modèle v2 ; le repère « ! » est un élément de la liste d'alerte (memo.js, .mm-ic), et la coche n'est plus
   posée sur une liste d'alerte. Lot 5 de la V3 : la fiche passe au feuillet V3, écran et impression dans v3/lire.css (pro.css n'a plus de règle de fiche). */
const fic = fs.readFileSync(path.join(SITE, 'v3/lire.css'), 'utf8'), mjs = fs.readFileSync(path.join(SITE, 'memo.js'), 'utf8');
ok(/flag === 'warn' \? '<span class="mm-ic" aria-hidden="true">!<\/span>'/.test(mjs) && /\.mm-ic\b/.test(fic) && /ul\.mm-items:not\(\.mm-warn\) li::before/.test(fic) && /@media print[\s\S]*\.mm-fiche :is\(\.mm-ic, \.mm-no\)/.test(fic), '10 fiches : repère « ! » pour les listes d’alerte, sans coche (écran et impression : v3/lire.css)');
const idx = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
ok(/content-security-policy/i.test(idx) && !/https?:\/\/(?!anouarsyh\.github\.io|www\.w3\.org)[a-z0-9.-]+\//i.test((idx.match(/<script[^>]*src="[^"]*"/g) || []).join(' ')), 'CSP présente, aucun script externe');

console.log(fail ? `\n✗ ${fail} échec(s)` : '\nTOUT OK');
process.exit(fail ? 1 : 0);

/* v3/cyber-atlas.js · Phase 2 : Cyber Atlas, carte au trait en quatre territoires (SVG en ligne, couleurs des jetons).
   Chargé à l'approche de la section (data-need="accueil-bas", avec v3/detente.js, demandé par v3/visuels.js sur l'accueil) : rien au premier affichage.
   Ordinateur (≥ 900 px) : la « caméra » (transform du SVG entier, en CSS) cadre le territoire du chapitre lu ; l'étape vient d'un
   IntersectionObserver sur les 4 chapitres (aucun écouteur de défilement) ; écritures seulement quand l'étape change ; focus clavier suivi.
   Mobile : vignettes recadrées du même dessin (viewBox), sans script. Mouvement réduit : pas de caméra, états directs (CSS).
   Sans JavaScript (pages statiques) : carte entière, quatre chapitres pleins. Aucune requête, aucun stockage. Styles : v3/cyber-atlas.css */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc } = CY;
const TX = {
  fr: { k: 'Cyber Atlas', h: 'Explorer le monde numérique', l: 'Une carte en quatre territoires, de l’identité à la résilience. Faites défiler : la carte suit votre lecture.',
    e: n => n ? `Étape ${n} sur 4` : 'Vue d’ensemble', c: [
    ['Identités et accès', 'Tout commence par des personnes, des comptes et des droits : comment une identité est créée, vérifiée, puis protégée par un mot de passe, un second facteur ou une clé d’accès.', '#article-passkeys-mfa', 'Lire : clés d’accès et double authentification'],
    ['Données et échanges', 'L’information circule, se stocke et change de mains. Le chiffrement la rend illisible en chemin ; la sauvegarde la met à l’abri d’une perte.', '#article-histoire-chiffrement', 'Lire : une histoire du chiffrement'],
    ['Menaces et vulnérabilités', 'Un message trompeur, un logiciel pas à jour, une faille connue mais non corrigée : chacun peut ouvrir une brèche. Apprendre à reconnaître les signaux.', '#article-reperer-phishing', 'Apprendre à repérer le phishing'],
    ['Défense et résilience', 'La sécurité est un cycle : découvrir, prioriser, corriger, vérifier, et savoir repartir après un incident. Passer de la compréhension à l’action.', '#outil-vulns', 'Essayer : prioriser des vulnérabilités']] },
  en: { k: 'Cyber Atlas', h: 'Explore the digital world', l: 'A map in four territories, from identity to resilience. Scroll on: the map follows your reading.',
    e: n => n ? `Step ${n} of 4` : 'Overview', c: [
    ['Identity and access', 'It all starts with people, accounts and permissions: how an identity is created, checked, then protected by a password, a second factor or a passkey.', '#article-passkeys-mfa', 'Read: passkeys and two-step verification'],
    ['Data and exchanges', 'Information travels, is stored and changes hands. Encryption makes it unreadable on the way; a backup keeps it safe from loss.', '#article-histoire-chiffrement', 'Read: a short history of encryption'],
    ['Threats and vulnerabilities', 'A deceptive message, outdated software, a known but unpatched flaw: each can open a breach. Learn to spot the signals.', '#article-reperer-phishing', 'Learn to spot phishing'],
    ['Defence and resilience', 'Security is a cycle: discover, prioritise, fix, verify, and know how to recover after an incident. Move from understanding to action.', '#outil-vulns', 'Try it: prioritise vulnerabilities']] }
};
const tx = () => TX[CY.LANG] || TX.fr;
/* Territoires (viewBox 1200 × 800) : contour, puis le dessin. Classes : at-z sol, at-a accent, at-p aplat d'accent, at-s surface,
   at-w et at-wf alerte (toujours avec sa forme, le triangle), at-pt pointillé ; sans classe : encre. Ni dégradé, ni filtre, ni texte. */
const T = [
  /* 1. Identités et accès : une porte, un badge, un téléphone (second facteur) et une clé */
  '<path class="at-z" d="M96 128c44-44 204-36 276-24 68 12 120 46 112 110-8 68 16 116-44 146-68 32-204 20-280 8-64-10-94-56-86-118 6-54-14-86 22-122z"/><path d="M150 330V206a45 45 0 0 1 90 0v124M128 330h134"/><circle cx="222" cy="272" r="5"/><rect x="286" y="160" width="152" height="98" rx="10"/><circle class="at-a" cx="326" cy="200" r="18"/><path d="M362 192h56M362 214h40M304 238h114"/><rect x="292" y="278" width="46" height="76" rx="9"/><path class="at-a" d="m304 316 9 9 15-18"/><circle cx="388" cy="316" r="14"/><path d="M402 316h44m-12 0v12m-14-12v9"/>',
  /* 2. Données et échanges : deux feuillets reliés par un fil qui traverse un coffre ouvert, une base de sauvegarde */
  '<path class="at-z" d="M676 92c84-40 254-32 364-18 70 10 104 54 92 122-10 66 8 122-56 150-86 34-246 14-332 6-64-6-104-52-94-116 8-56-30-116 26-144z"/><path d="M700 118h70l22 22v104h-92zM770 118v22h22M716 168h58M716 190h46M716 212h58M860 270v-92h110v92zM860 178l20-34h110l-20 34M915 204v12M1016 140h70l22 22v104h-92zM1086 140v22h22M1032 190h58M1032 212h46"/><circle cx="915" cy="224" r="20"/><path class="at-a at-pt" d="M792 200c36 0 44 24 68 24m110 0c30 0 30-22 46-22"/><ellipse cx="760" cy="290" rx="38" ry="11"/><path d="M722 290v34c0 8 17 14 38 14s38-6 38-14v-34"/>',
  /* 3. Menaces et vulnérabilités : un mur et sa brèche, un message à double fond, le signal d'alerte */
  '<path class="at-z" d="M700 470c80-40 260-30 360-18 64 10 90 58 76 128-12 70 10 136-56 164-90 34-250 20-330 6-60-10-100-60-86-130 12-60-24-120 36-150z"/><path d="M716 604v-84h142l-14 22 16 18-12 22 10 22zM1086 604v-84H918l12 20-14 20 12 22-10 22zM716 548h124M716 576h132M744 520v28M798 520v28M771 548v28M825 548v28M744 576v28M798 576v28M1086 548H936M1086 576H942M1058 520v28M1004 520v28M958 520v28M1031 548v28M977 548v28M1058 576v28M1004 576v28"/><path class="at-w at-pt" d="M872 612c4 18 22 28 44 32"/><rect class="at-pt" x="780" y="632" width="128" height="82" rx="6"/><rect class="at-s" x="764" y="648" width="128" height="82" rx="6"/><path d="m764 654 64 42 64-42"/><path class="at-w at-wf" d="m986 724 46-80 46 80z"/><path class="at-w" d="M1032 672v24M1032 708v1"/>',
  /* 4. Défense et résilience : la boucle (découvrir, prioriser, corriger, vérifier) et la copie hors ligne, débranchée */
  '<path class="at-z" d="M120 486c80-40 260-34 350-20 70 12 102 62 90 128-12 66 10 118-54 146-86 36-246 24-326 12-64-10-104-58-92-126 10-60-26-106 32-140z"/><circle cx="250" cy="606" r="88"/><path class="at-a" d="M308.4 530.5 312 544l-13.5-3.6M325.5 664.4 312 668l3.6-13.5M191.6 681.5 188 668l13.5 3.6M174.5 547.6 188 544l-3.6 13.5"/><circle class="at-s" cx="250" cy="518" r="16"/><circle class="at-s" cx="338" cy="606" r="16"/><circle class="at-s" cx="250" cy="694" r="16"/><circle class="at-s" cx="162" cy="606" r="16"/><circle cx="247" cy="515" r="6"/><path d="m251.5 519.5 6 6M330 600h16M330 606h11M330 612h6M243 694h14M250 687v14"/><path class="at-a" d="m155 606 5 5 9-11"/><rect x="404" y="560" width="112" height="70" rx="8"/><path d="M420 608h44M460 630v28c0 14 14 20 34 20M508 678h12"/><circle class="at-p" cx="496" cy="584" r="5"/><rect x="520" y="670" width="20" height="16" rx="3"/>'
];
/* Glyphes des quatre territoires : famille d'icônes du site, repris à 24 × 24. */
const GLYPHS = ['comptes', 'articles', 'failles', 'atlas-resilience'];
const glyphSvg = key => { const p = CY.ICONS && CY.ICONS[key]; return p ? '<svg class="cc-i cc-i--lg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p + '</svg>' : ''; };
/* Liaisons dans l'ordre du récit : entrée dans la carte, 1 → 2, 2 → 3, 3 → 4 ; retour pointillé 4 → 1 (la résilience boucle le cycle) */
const R = ['M14 236c26 0 42 4 58 12', 'M488 214c70-52 110-54 160-18', 'M1002 356c10 34-8 58-20 92', 'M664 640c-40 0-64-30-102-32', 'M246 460c-16-34 0-58 14-82'];
/* recadrages des vignettes mobiles (même dessin) */
const VB = ['20 70 520 340', '634 46 520 340', '640 428 520 340', '64 438 520 340'];
const svg = (vb, body, k) => `<svg class="at${k ? ' ' + k : ''}" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
const ART = '<path class="at-g" d="M560 120c40 80 70 160 40 280s30 220 50 300M60 410c140-30 300 10 470-20M700 400c120 30 280-10 480 10M520 30c40 30 90 30 130 0M540 770c40-24 90-24 130 0M100 0v14m100-14v14m100-14v14m100-14v14m100-14v14m200-14v14m100-14v14m100-14v14m100-14v14m100-14v14M0 100h14M0 200h14M0 300h14M0 500h14M0 600h14M0 700h14"/>'
  + R.map((d, i) => `<path class="at-r${i > 3 ? ' at-pt' : ''}" data-r="${i + 1}" pathLength="1" d="${d}"/>`).join('')
  + T.map((g, i) => `<g data-t="${i + 1}">${g}</g>`).join('');
function view() {
  const X = tx();
  return `<div class="cc-container cc-container--large"><header class="cc-atlas__intro"><p class="cc-label cc-atlas__k">${esc(X.k)}</p><h2 id="atlas-t">${esc(X.h)}</h2><p class="cc-chapo">${esc(X.l)}</p></header>
<div class="cc-atlas__journey"><figure class="cc-atlas__visual" aria-hidden="true"><div class="cc-atlas__scene">${svg('0 0 1200 800', ART, 'cc-atlas__art')}</div><figcaption class="cc-atlas__caption"><span data-atlas-cap>${esc(X.e(0))}</span><span class="cc-atlas__reperes">${'<i></i>'.repeat(4)}</span></figcaption></figure>
<ol class="cc-atlas__chapters">${X.c.map(([h, d, href, l], i) => `<li data-atlas-step="${i + 1}"><span class="cc-atlas__num" aria-hidden="true">${glyphSvg(GLYPHS[i])}<span class="cc-atlas__num-label">0${i + 1}</span></span><div class="cc-atlas__chapter"><div class="cc-atlas__vignette">${svg(VB[i], T[i])}</div><h3>${esc(h)}</h3><p>${esc(d)}</p><a href="${href}">${esc(l)} <span aria-hidden="true">→</span></a></div></li>`).join('')}</ol></div></div>`;
}
let stop = null;
function control(root) {
  const vis = root.querySelector('.cc-atlas__visual'), cap = root.querySelector('[data-atlas-cap]');
  const steps = [...root.querySelectorAll('[data-atlas-step]')], terr = [...vis.querySelectorAll('[data-t]')], routes = [...vis.querySelectorAll('[data-r]')];
  let stage = -1;
  const set = n => {
    if (n === stage) return;
    stage = n;
    vis.dataset.stage = String(n);
    steps.forEach((s, i) => { if (i + 1 === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
    terr.forEach((g, i) => { if (i + 1 === n) g.dataset.etat = 'actif'; else if (i + 1 < n) g.dataset.etat = 'vu'; else delete g.dataset.etat; });
    routes.forEach((p, i) => p.classList.toggle('on', Math.min(i + 1, 4) <= n));
    cap.textContent = tx().e(n);
  };
  /* le chapitre qui croise la bande médiane de l'écran est l'étape ; au-dessus du premier chapitre : vue d'ensemble */
  const io = new IntersectionObserver(es => es.forEach(e => {
    const n = +e.target.dataset.atlasStep;
    if (e.isIntersecting) set(n);
    else if (n === 1 && stage <= 1 && e.boundingClientRect.top > 0) set(0);
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s));
  const foc = e => { const s = e.target.closest && e.target.closest('[data-atlas-step]'); if (s) set(+s.dataset.atlasStep); };
  root.addEventListener('focusin', foc);
  root.setAttribute('data-atlas-pret', '');
  set(0);
  return () => { io.disconnect(); root.removeEventListener('focusin', foc); root.removeAttribute('data-atlas-pret'); delete vis.dataset.stage; steps.forEach(s => s.removeAttribute('aria-current')); terr.forEach(g => { delete g.dataset.etat; }); routes.forEach(p => p.classList.remove('on')); };
}
const mq = window.matchMedia ? window.matchMedia('(min-width: 900px)') : null;
function sync() {
  if (stop) { stop(); stop = null; }
  const root = document.querySelector('[data-cyber-atlas]');
  if (root && root.firstChild && mq && mq.matches && 'IntersectionObserver' in window) stop = control(root);
}
if (mq && mq.addEventListener) mq.addEventListener('change', sync);
function mount(h) {
  if (stop) { stop(); stop = null; }
  const root = h === 'accueil' && document.querySelector('[data-cyber-atlas]');
  if (!root) return;
  root.className = 'cc-section cc-section--creux cc-atlas';
  root.innerHTML = view();
  root.setAttribute('aria-labelledby', 'atlas-t');
  sync();
}
CY.hooks.push(mount);
CY.ATLAS = { mount, TX, VB };
if (CY.here && CY.here() === 'accueil') mount('accueil');
})();

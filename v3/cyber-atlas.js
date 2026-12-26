/* v3/cyber-atlas.js · Cyber Atlas de l'accueil. Phase 4 (P4-04) : la carte au trait de la phase 2 laisse place au globe animé
   (v3/monde.js, réglages « atlas ») en quatre séquences liées à la lecture. Chargé à l'approche de la section (data-need="accueil-bas",
   avec v3/detente.js, demandé par v3/visuels.js) : rien au premier affichage ; le moteur arrive ensuite, à l'approche de la scène.
   Ordinateur (≥ 900 px) : une scène collante ; l'étape vient d'un IntersectionObserver sur les 4 chapitres (aucun écouteur de
   défilement) et passe au moteur, qui interpole ses réglages (pas de coupure) ; écritures seulement quand l'étape change ; focus suivi.
   Mobile : une petite scène par chapitre, dans son état (moins de nœuds, 30 i/s). Mouvement réduit : 4 images fixes.
   Sans JavaScript (pages statiques) : quatre chapitres pleins. Aucune requête, aucun stockage. Styles : v3/cyber-atlas.css */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc } = CY;
const TX = {
  fr: { k: 'Cyber Atlas', h: 'Explorer le monde numérique', l: 'Un globe en quatre séquences, de l’identité à la résilience. Faites défiler : le globe suit votre lecture.',
    a: ['Illustration animée : le globe du Cyber Atlas, un réseau mondial de machines qui échangent des signaux sous un anneau de défense.', 'Identités et accès : sur le globe, des personnes et des comptes se relient à un relais d’authentification ; chaque accès vérifié s’éclaire.', 'Données et échanges : des flux chiffrés, en pointillés, traversent les continents au-dessus du globe.', 'Menaces et vulnérabilités : des machines vulnérables clignotent ; une attaque se propage de l’une à l’autre.', 'Défense et résilience : l’anneau de défense isole les machines touchées, puis elles sont rétablies.'],
    e: n => n ? `Étape ${n} sur 4` : 'Vue d’ensemble', c: [
    ['Identités et accès', 'Tout commence par des personnes, des comptes et des droits : comment une identité est créée, vérifiée, puis protégée par un mot de passe, un second facteur ou une clé d’accès.', '#article-passkeys-mfa', 'Lire : clés d’accès et double authentification'],
    ['Données et échanges', 'L’information circule, se stocke et change de mains. Le chiffrement la rend illisible en chemin ; la sauvegarde la met à l’abri d’une perte.', '#article-histoire-chiffrement', 'Lire : une histoire du chiffrement'],
    ['Menaces et vulnérabilités', 'Un message trompeur, un logiciel pas à jour, une faille connue mais non corrigée : chacun peut ouvrir une brèche. Apprendre à reconnaître les signaux.', '#article-reperer-phishing', 'Apprendre à repérer le phishing'],
    ['Défense et résilience', 'La sécurité est un cycle : découvrir, prioriser, corriger, vérifier, et savoir repartir après un incident. Passer de la compréhension à l’action.', '#outil-vulns', 'Essayer : prioriser des vulnérabilités']] },
  en: { k: 'Cyber Atlas', h: 'Explore the digital world', l: 'A globe in four sequences, from identity to resilience. Scroll on: the globe follows your reading.',
    a: ['Animated illustration: the Cyber Atlas globe, a worldwide network of machines exchanging signals under a defence ring.', 'Identity and access: on the globe, people and accounts connect to an authentication relay; each verified access lights up.', 'Data and exchanges: encrypted flows, dotted, cross the continents above the globe.', 'Threats and vulnerabilities: vulnerable machines blink; an attack spreads from one to the next.', 'Defence and resilience: the defence ring isolates the affected machines, then they are restored.'],
    e: n => n ? `Step ${n} of 4` : 'Overview', c: [
    ['Identity and access', 'It all starts with people, accounts and permissions: how an identity is created, checked, then protected by a password, a second factor or a passkey.', '#article-passkeys-mfa', 'Read: passkeys and two-step verification'],
    ['Data and exchanges', 'Information travels, is stored and changes hands. Encryption makes it unreadable on the way; a backup keeps it safe from loss.', '#article-histoire-chiffrement', 'Read: a short history of encryption'],
    ['Threats and vulnerabilities', 'A deceptive message, outdated software, a known but unpatched flaw: each can open a breach. Learn to spot the signals.', '#article-reperer-phishing', 'Learn to spot phishing'],
    ['Defence and resilience', 'Security is a cycle: discover, prioritise, fix, verify, and know how to recover after an incident. Move from understanding to action.', '#outil-vulns', 'Try it: prioritise vulnerabilities']] }
};
const tx = () => TX[CY.LANG] || TX.fr;
/* Glyphes des quatre territoires : famille d'icônes du site, repris à 24 × 24. */
const GLYPHS = ['comptes', 'articles', 'failles', 'atlas-resilience'];
const glyphSvg = key => { const p = CY.ICONS && CY.ICONS[key]; return p ? '<svg class="cc-i cc-i--lg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p + '</svg>' : ''; };
const scene = (n, k) => `<div class="cc-monde ${k}" data-monde="atlas" data-monde-etat="${n}"><div class="cc-monde__scene" role="img" aria-label="${esc(tx().a[n])}"></div></div>`;
function view() {
  const X = tx();
  return `<div class="cc-container cc-container--large"><header class="cc-atlas__intro"><p class="cc-label cc-atlas__k">${esc(X.k)}</p><h2 id="atlas-t">${esc(X.h)}</h2><p class="cc-chapo">${esc(X.l)}</p></header>
<div class="cc-atlas__journey"><figure class="cc-atlas__visual">${scene(0, 'cc-atlas__scene')}<figcaption class="cc-atlas__caption"><span data-atlas-cap>${esc(X.e(0))}</span><span class="cc-atlas__reperes" aria-hidden="true">${'<i></i>'.repeat(4)}</span></figcaption></figure>
<ol class="cc-atlas__chapters">${X.c.map(([h, d, href, l], i) => `<li data-atlas-step="${i + 1}"><span class="cc-atlas__num" aria-hidden="true">${glyphSvg(GLYPHS[i])}<span class="cc-atlas__num-label">0${i + 1}</span></span><div class="cc-atlas__chapter"><div class="cc-atlas__vignette">${scene(i + 1, 'cc-atlas__mini')}</div><h3>${esc(h)}</h3><p>${esc(d)}</p><a href="${href}">${esc(l)} <span aria-hidden="true">→</span></a></div></li>`).join('')}</ol></div></div>`;
}
let stop = null;
function control(root) {
  const vis = root.querySelector('.cc-atlas__visual'), cap = root.querySelector('[data-atlas-cap]'), host = vis.querySelector('[data-monde]'), sc = host.querySelector('.cc-monde__scene');
  const steps = [...root.querySelectorAll('[data-atlas-step]')];
  let stage = -1;
  /* l'étape passe au globe (data-monde-etat, puis le moteur s'il est déjà là) : il interpole ses réglages vers ceux du chapitre */
  const set = n => {
    if (n === stage) return;
    stage = n;
    vis.dataset.stage = String(n);
    steps.forEach((s, i) => { if (i + 1 === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
    sc.setAttribute('aria-label', tx().a[n]);
    if (host.__monde) host.__monde.to(n); else host.dataset.mondeEtat = n;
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
  return () => { io.disconnect(); root.removeEventListener('focusin', foc); root.removeAttribute('data-atlas-pret'); delete vis.dataset.stage; steps.forEach(s => s.removeAttribute('aria-current')); };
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
  if (CY.monde) CY.monde(root);
}
CY.hooks.push(mount);
CY.ATLAS = { mount, TX };
if (CY.here && CY.here() === 'accueil') mount('accueil');
})();

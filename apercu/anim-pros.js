/* =========================================================
   Animations « Pour les pros » (lot jeux 3), chargées à la demande sur deux outils :
   1) Radiographie d'un email suspect (outil-radiographie) : le trajet des serveurs
      devient une ligne de temps, un saut par en-tête Received, avec le délai entre
      deux sauts et le serveur où le domaine change mis en évidence (en texte, pas
      seulement en couleur). La liste détaillée de l'outil reste en dessous.
   2) Analyseur d'en-têtes (outil-entetes) : une fenêtre de navigateur entourée de
      boucliers, un par en-tête. Retirer un bouclier dit en une phrase quelle catégorie
      d'attaque passe. Descriptif seulement : aucune démonstration, aucune charge.
      Après une analyse, les boucliers suivent les en-têtes collés.
   Ces ajouts ne changent rien aux outils : ils se branchent après leur rendu (CY.hooks)
   et relisent le texte collé avec les cœurs déjà exposés (CY.mailXray.core, SecHeaders).
   Mouvement réduit : rien d'animé, tout est affiché d'un coup. Animations de moins de 5 s,
   lancées seulement par l'affichage d'un résultat ou par un geste.
   Sources : RFC 5321 § 4.4 (traces Received) ; OWASP HTTP Headers Cheat Sheet et
   Session Management Cheat Sheet (consultés le 18 décembre 2026).
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc} = CY;
const L = () => CY.LANG;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sv = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  srv: '<rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 7.9 7.5 9 4.3-1.1 7.5-4.4 7.5-9V6z"/>',
  shieldOk: '<path d="M12 3 4.5 6v6c0 4.6 3.2 7.9 7.5 9 4.3-1.1 7.5-4.4 7.5-9V6z"/><path d="m8.8 12.2 2.3 2.3 4.3-4.6"/>',
  shieldOff: '<path d="M12 3 4.5 6v6c0 4.6 3.2 7.9 7.5 9 4.3-1.1 7.5-4.4 7.5-9V6z" stroke-dasharray="3 3"/><path d="m9 9 6 6M15 9l-6 6"/>',
  arrow: '<path d="M4 12h14M13 6l6 6-6 6"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>'
};

const T = {
 fr: {
  tlT: 'Le trajet, saut par saut', tlL: 'Un saut par en-tête Received, du premier serveur à votre messagerie. Les premiers sauts peuvent être inventés par l’expéditeur : seuls les derniers, écrits par votre messagerie, sont fiables. Un changement de domaine est souvent normal (un service d’envoi relaie le message) : c’est un repère pour lire le trajet, pas une preuve de fraude.',
  tlStart: 'Point de départ annoncé', tlHop: n => `Saut ${n}`, tlBy: 'reçu par', tlUnknown: 'serveur inconnu', tlNoDelay: 'délai inconnu', tlBack: 'horloge en arrière',
  tlChange: (a, b) => `Le domaine change ici : ${a} → ${b}`, tlChangeSr: 'changement de domaine',
  tlDom: d => `domaine : ${d}`, tlReplay: 'Rejouer le trajet', tlSum: (n, c) => `${n} saut${n > 1 ? 's' : ''}, ${c} changement${c > 1 ? 's' : ''} de domaine.`,
  dur: s => s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${Math.floor(s / 3600)} h ${String(Math.round(s % 3600 / 60)).padStart(2, '0')}` : `${Math.round(s / 86400)} j`,
  shT: 'Les boucliers d’une page web', shL: 'Chaque en-tête de sécurité protège la page contre une catégorie d’attaque. Retirez un bouclier pour voir ce qui pourrait passer, puis remettez-le.',
  shDemo: 'Exemple : une page bien protégée.', shYours: (n, m) => `D’après les en-têtes analysés : ${n} bouclier${n > 1 ? 's' : ''} absent${n > 1 ? 's' : ''}${m ? `, ${m} faible${m > 1 ? 's' : ''}` : ''}.`,
  on: 'en place', off: 'retiré', weak: 'faible', na: 'sans objet',
  reset: 'Remettre tous les boucliers', winAddr: 'https://site.example', winOk: 'Tous les boucliers sont en place : ces catégories d’attaque sont freinées.', winIn: 'Ce qui pourrait passer :',
  gone: (h, x) => `Bouclier ${h} retiré. ${x}`, back: h => `Bouclier ${h} remis en place.`, all: 'Tous les boucliers sont remis en place.',
  note: 'Description seulement : aucune attaque n’est simulée, rien n’est envoyé. Un en-tête réduit un risque, il ne le supprime pas.',
  sh: {
   hsts: ['HSTS', 'Strict-Transport-Security', 'Connexion en clair', 'Sans HSTS, une visite peut commencer en HTTP non chiffré : quelqu’un sur le même réseau (un Wi-Fi public, par exemple) peut forcer la connexion en clair, puis lire ou modifier les échanges.'],
   csp: ['CSP', 'Content-Security-Policy', 'Script injecté', 'Sans CSP, un script glissé dans la page par une faille d’injection (XSS) s’exécute sans limite et peut charger du code depuis n’importe quel site.'],
   frame: ['Cadres', 'X-Frame-Options ou frame-ancestors', 'Page piégée par-dessus', 'Sans protection des cadres, un autre site peut afficher votre page dans un cadre invisible et faire cliquer le visiteur à son insu : c’est le détournement de clic.'],
   xcto: ['nosniff', 'X-Content-Type-Options', 'Fichier pris pour un script', 'Sans nosniff, le navigateur peut deviner lui-même le type d’un fichier et exécuter comme script un fichier qui n’en est pas un.'],
   referrer: ['Referrer', 'Referrer-Policy', 'Adresse qui fuit', 'Sans Referrer-Policy adaptée, l’adresse complète de vos pages, avec ses paramètres, peut partir vers les sites vers lesquels elles mènent.'],
   permissions: ['Permissions', 'Permissions-Policy', 'Caméra, micro, position demandés', 'Sans Permissions-Policy, un contenu intégré ou un script injecté peut demander l’accès à la caméra, au micro ou à la position du visiteur.'],
   cookies: ['Cookies', 'Set-Cookie : Secure, HttpOnly, SameSite', 'Cookie de session exposé', 'Sans ces attributs, un cookie de session peut voyager en clair, être lu par un script injecté ou être envoyé par un autre site à l’insu du visiteur.']
  }
 },
 en: {
  tlT: 'The route, hop by hop', tlL: 'One hop per Received header, from the first server to your email provider. The first hops can be made up by the sender: only the last ones, written by your provider, can be trusted. A domain change is often normal (a sending service relays the message): it helps you read the route, it is not proof of fraud.',
  tlStart: 'Claimed starting point', tlHop: n => `Hop ${n}`, tlBy: 'received by', tlUnknown: 'unknown server', tlNoDelay: 'delay unknown', tlBack: 'clock going backwards',
  tlChange: (a, b) => `The domain changes here: ${a} → ${b}`, tlChangeSr: 'domain change',
  tlDom: d => `domain: ${d}`, tlReplay: 'Replay the route', tlSum: (n, c) => `${n} hop${n > 1 ? 's' : ''}, ${c} domain change${c > 1 ? 's' : ''}.`,
  dur: s => s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${Math.floor(s / 3600)} h ${String(Math.round(s % 3600 / 60)).padStart(2, '0')}` : `${Math.round(s / 86400)} d`,
  shT: 'The shields of a web page', shL: 'Each security header protects the page against one category of attack. Remove a shield to see what could get through, then put it back.',
  shDemo: 'Example: a well-protected page.', shYours: (n, m) => `From the headers analysed: ${n} shield${n > 1 ? 's' : ''} missing${m ? `, ${m} weak` : ''}.`,
  on: 'in place', off: 'removed', weak: 'weak', na: 'not applicable',
  reset: 'Put every shield back', winAddr: 'https://site.example', winOk: 'Every shield is in place: these categories of attack are held back.', winIn: 'What could get through:',
  gone: (h, x) => `${h} shield removed. ${x}`, back: h => `${h} shield back in place.`, all: 'Every shield is back in place.',
  note: 'Description only: no attack is simulated, nothing is sent. A header reduces a risk, it does not remove it.',
  sh: {
   hsts: ['HSTS', 'Strict-Transport-Security', 'Unencrypted connection', 'Without HSTS, a visit can start over unencrypted HTTP: someone on the same network (public Wi-Fi, for example) can force the connection into plain text, then read or change the traffic.'],
   csp: ['CSP', 'Content-Security-Policy', 'Injected script', 'Without a CSP, a script slipped into the page through an injection flaw (XSS) runs without limits and can load code from any site.'],
   frame: ['Frames', 'X-Frame-Options or frame-ancestors', 'Page hidden underneath', 'Without frame protection, another site can show your page in an invisible frame and make the visitor click without knowing: this is clickjacking.'],
   xcto: ['nosniff', 'X-Content-Type-Options', 'File taken for a script', 'Without nosniff, the browser may guess a file’s type on its own and run as a script a file that is not one.'],
   referrer: ['Referrer', 'Referrer-Policy', 'Address leaking out', 'Without a suitable Referrer-Policy, the full address of your pages, with its parameters, can be sent to the sites they link to.'],
   permissions: ['Permissions', 'Permissions-Policy', 'Camera, microphone, location requested', 'Without a Permissions-Policy, embedded content or an injected script can ask for the visitor’s camera, microphone or location.'],
   cookies: ['Cookies', 'Set-Cookie: Secure, HttpOnly, SameSite', 'Session cookie exposed', 'Without these attributes, a session cookie can travel unencrypted, be read by an injected script or be sent by another site without the visitor knowing.']
  }
 }
};
const t = k => T[L()][k];

/* =========================================================
   1. Radiographie : ligne de temps du trajet
   ========================================================= */
const isHost = h => !!h && h.includes('.') && !/^[\d.]+$/.test(h) && !/^\[|:/.test(h);
/* nœuds : le point de départ annoncé (from du premier Received), puis le serveur qui a écrit chaque Received */
function routeNodes(hops, org){
  const nodes = [];
  if (hops.length && hops[0].from) nodes.push({host: hops[0].from, ip: hops[0].ip, start: true});
  hops.forEach((h, k) => nodes.push({host: h.by, hop: k + 1, delta: h.delta, ts: h.ts}));
  let prev = '';
  nodes.forEach(n => {
    n.dom = isHost(n.host) ? org(n.host) : '';
    if (n.dom && prev && n.dom !== prev) n.change = [prev, n.dom];
    if (n.dom) prev = n.dom;
  });
  return nodes;
}
function fmtDelta(d){
  if (d == null) return t('tlNoDelay');
  const a = Math.abs(d);
  return (d < 0 ? '−' : '+') + t('dur')(a) + (d < -300 ? ` (${t('tlBack')})` : '');
}
function timeline(nodes){
  const changes = nodes.filter(n => n.change).length, hops = nodes.filter(n => n.hop).length;
  return `<figure class="ap-tl" aria-labelledby="ap-tl-h"><figcaption><h4 class="rx-h4" id="ap-tl-h">${esc(t('tlT'))}</h4><p class="note">${esc(t('tlL'))}</p><p class="ap-tl-sum">${esc(t('tlSum')(hops, changes))}</p></figcaption>
   <ol class="ap-tl-list">${nodes.map((n, i) => `<li class="ap-node${n.change ? ' ap-change' : ''}${n.start ? ' ap-start' : ''}">
    ${i ? `<div class="ap-hop"><span class="ap-hop-n">${esc(t('tlHop')(n.hop))}</span><span class="ap-delay${n.delta != null && (n.delta < -300 || n.delta > 3600) ? ' ap-odd' : ''}">${esc(fmtDelta(n.delta))}</span></div>` : ''}
    <div class="ap-srv">${sv(n.change ? IC.swap : IC.srv)}<div class="ap-srv-t"><span class="ap-lbl">${n.start ? esc(t('tlStart')) : esc(t('tlBy'))}</span><code class="rx-v">${esc(n.host || t('tlUnknown'))}</code>${n.dom ? `<span class="ap-dom">${esc(t('tlDom')(n.dom))}</span>` : ''}${n.change ? `<span class="ap-chg"><span class="sr">${esc(t('tlChangeSr'))}${L() === 'fr' ? ' : ' : ': '}</span>${esc(t('tlChange')(n.change[0], n.change[1]))}</span>` : ''}</div></div></li>`).join('')}</ol>
   ${calm() ? '' : `<button type="button" class="alt ap-replay" data-ap="replay">${sv(IC.replay)}${esc(t('tlReplay'))}</button>`}</figure>`;
}
let tlTimers = [];
function playTl(fig){
  tlTimers.forEach(clearTimeout); tlTimers = [];
  const items = [...fig.querySelectorAll('.ap-node')];
  if (calm() || !items.length){ items.forEach(li => li.classList.add('on')); fig.classList.remove('ap-play'); return; }
  /* toute la ligne en moins de 4 secondes, quel que soit le nombre de sauts */
  const step = Math.min(650, Math.floor(3600 / items.length));
  fig.classList.add('ap-play');
  items.forEach(li => li.classList.remove('on'));
  items.forEach((li, i) => tlTimers.push(setTimeout(() => { if (li.isConnected) li.classList.add('on'); }, 80 + i * step)));
  tlTimers.push(setTimeout(() => fig.classList.remove('ap-play'), 80 + items.length * step + 400));
}
function enhanceRadio(){
  const sec = document.querySelector('#rx-out .rx-route');
  if (!sec || sec.querySelector('.ap-tl')) return;
  const X = CY.mailXray, inp = document.getElementById('rx-in');
  if (!X || !X.core || !inp) return;
  const r = X.core.analyse(inp.value);
  if (!r || !r.hops || !r.hops.length) return;
  const nodes = routeNodes(r.hops, X.core.orgDomain);
  const list = sec.querySelector('.rx-hops');
  const wrap = document.createElement('div');
  wrap.innerHTML = timeline(nodes);
  const fig = wrap.firstElementChild;
  if (list) sec.insertBefore(fig, list); else sec.appendChild(fig);
  fig.addEventListener('click', e => { if (e.target.closest('[data-ap="replay"]')) playTl(fig); });
  playTl(fig);
}
let rxObs = null;
function hookRadio(){
  const out = document.getElementById('rx-out'); if (!out) return;
  if (rxObs) rxObs.disconnect();
  rxObs = new MutationObserver(() => enhanceRadio());
  rxObs.observe(out, {childList: true});
  enhanceRadio();
}

/* =========================================================
   2. Analyseur d'en-têtes : les boucliers
   ========================================================= */
const IDS = ['hsts', 'csp', 'frame', 'xcto', 'referrer', 'permissions', 'cookies'];
let shState = Object.fromEntries(IDS.map(id => [id, 'on'])), shFrom = 'demo', shLast = '';
const shName = id => t('sh')[id][0];
function shieldsHtml(){
  const btn = id => { const st = shState[id], S = t('sh')[id], txt = st === 'off' ? t('off') : st === 'weak' ? t('weak') : st === 'na' ? t('na') : t('on');
    return `<li><button type="button" class="ap-sh ap-${st}" data-sh="${id}" aria-pressed="${st !== 'off'}"${st === 'na' ? ' disabled' : ''}>${sv(st === 'off' ? IC.shieldOff : st === 'na' ? IC.shield : IC.shieldOk)}<span class="ap-sh-t"><b>${esc(S[0])}</b><small>${esc(S[1])}</small></span><span class="ap-sh-st">${esc(txt)}</span></button></li>`; };
  const off = IDS.filter(id => shState[id] === 'off' || shState[id] === 'weak');
  const half = Math.ceil(IDS.length / 2);
  return `<section class="panelbox ap-shields" aria-labelledby="ap-sh-h"><h3 id="ap-sh-h">${esc(t('shT'))}</h3><p>${esc(t('shL'))}</p>
   <p class="ap-src note" id="ap-src">${esc(shFrom === 'demo' ? t('shDemo') : t('shYours')(IDS.filter(id => shState[id] === 'off').length, IDS.filter(id => shState[id] === 'weak').length))}</p>
   <div class="ap-stage">
    <ul class="ap-col ap-left">${IDS.slice(0, half).map(btn).join('')}</ul>
    <div class="ap-win${off.length ? ' ap-breach' : ''}" aria-hidden="true"><div class="ap-bar"><i></i><i></i><i></i><span class="mono">${esc(t('winAddr'))}</span></div>
     <div class="ap-body">${off.length ? `<p class="ap-in-h">${esc(t('winIn'))}</p><ul class="ap-in">${off.map(id => `<li class="ap-in-${id}${id === shLast ? ' ap-new' : ''}">${sv(IC.arrow)}${esc(t('sh')[id][2])}</li>`).join('')}</ul>` : `<p class="ap-safe">${sv(IC.ok)}${esc(t('winOk'))}</p>`}</div></div>
    <ul class="ap-col ap-right">${IDS.slice(half).map(btn).join('')}</ul>
   </div>
   <p class="ap-why" id="ap-why">${shLast && (shState[shLast] === 'off' || shState[shLast] === 'weak') ? esc(t('sh')[shLast][3]) : ''}</p>
   <div class="btns"><button type="button" class="alt" data-ap="reset">${esc(t('reset'))}</button></div>
   <p class="note">${esc(t('note'))}</p><p class="sr" id="ap-live" aria-live="polite" aria-atomic="true"></p></section>`;
}
function drawShields(focusId, msg){
  const host = document.getElementById('ap-shields'); if (!host) return;
  host.innerHTML = shieldsHtml();
  if (focusId){ const b = host.querySelector(`[data-sh="${focusId}"], [data-ap="${focusId}"]`); if (b) b.focus({preventScroll: true}); }
  if (msg){ const l = host.querySelector('#ap-live'); if (l) setTimeout(() => { l.textContent = msg; }, 30); }
}
/* boucliers d'après l'analyse : en place (bon), faible (à améliorer), retiré (absent), sans objet (pas de cookie) */
function fromAnalysis(){
  const ta = document.getElementById('se-in'), H = globalThis.SecHeaders;
  if (!ta || !H || !document.querySelector('#se-out .se-res')) return false;
  const r = H.analyse(ta.value); if (!r || r.empty) return false;
  IDS.forEach(id => { const c = r.checks.find(x => x.id === id); shState[id] = !c ? 'on' : c.status === 'missing' ? 'off' : c.status === 'warn' ? 'weak' : c.status === 'na' ? 'na' : 'on'; });
  shFrom = 'yours'; shLast = '';
  return true;
}
let seObs = null;
function hookHeaders(){
  const out = document.getElementById('se-out'), live = document.getElementById('se-live');
  if (!out || document.getElementById('ap-shields')) return;
  const host = document.createElement('div'); host.id = 'ap-shields';
  const slot = document.getElementById('ap-slot');   /* lot R8 : bloc Interprétation du gabarit commun */
  if (slot) slot.appendChild(host); else (live || out).parentNode.insertBefore(host, live || out);
  if (!fromAnalysis()){ shFrom = 'demo'; shState = Object.fromEntries(IDS.map(id => [id, 'on'])); }
  drawShields();
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-sh]');
    if (b && !b.disabled){
      const id = b.dataset.sh, was = shState[id];
      shState[id] = was === 'off' ? 'on' : 'off'; shLast = id;
      drawShields(id, shState[id] === 'off' ? t('gone')(shName(id), t('sh')[id][3]) : t('back')(shName(id)));
      return;
    }
    if (e.target.closest('[data-ap="reset"]')){ IDS.forEach(id => { if (shState[id] !== 'na') shState[id] = 'on'; }); shLast = ''; drawShields('reset', t('all')); }
  });
  if (seObs) seObs.disconnect();
  seObs = new MutationObserver(() => { if (fromAnalysis()) drawShields(); else if (!out.children.length && shFrom === 'yours'){ shFrom = 'demo'; shState = Object.fromEntries(IDS.map(id => [id, 'on'])); shLast = ''; drawShields(); } });
  seObs.observe(out, {childList: true});
}

/* branchement après chaque rendu de page */
CY.hooks.push(h => {
  if (h !== 'outil-radiographie' && rxObs){ rxObs.disconnect(); rxObs = null; tlTimers.forEach(clearTimeout); tlTimers = []; }
  if (h !== 'outil-entetes' && seObs){ seObs.disconnect(); seObs = null; }
  if (h === 'outil-radiographie') hookRadio();
  if (h === 'outil-entetes') hookHeaders();
});
/* lot F6 : chargé après l'affichage (v2/outil.js) : appliqué tout de suite à la page ouverte */
{ const h0 = CY.here ? CY.here() : ''; if (h0 === 'outil-radiographie') hookRadio(); if (h0 === 'outil-entetes') hookHeaders(); }
CY.ANIMPROS = {routeNodes, fmtDelta, IDS, get shields(){ return {...shState}; }};
})();

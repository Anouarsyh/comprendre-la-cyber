/* =========================================================
   Jeu pédagogique « Phishing ou pas ? » (chargé à la demande, route jeu-phishing).
   Deux niveaux :
   - Débutant (vie personnelle) : les huit emails de data.js / data-en.js (PHISH), plus des SMS piégés
     (smishing), un QR code piégé (quishing) et une fausse demande de validation de double authentification
     (fatigue MFA), mêlés à des messages légitimes.
   - Pro (travail) : consentement d’application (OAuth), bombardement de notifications MFA avec faux support,
     QR code de « réactivation », changement de coordonnées bancaires d’un fournisseur, rappel téléphonique
     d’une fausse facture, SMS au nom de la DSI, et des messages légitimes.
   - 24 déc. 2026 : impôts, livraison attendue, faux CAPTCHA (commande jamais montrée) ; paie, faux recruteur, accès approuvé.
   Lot F7 : gabarit des jeux (v2/jeu.js) ; textes et cas dans game-phish-fr.js et game-phish-en.js (une langue chargée) ;
   un lien fictif touché, survolé ou activé au clavier montre où il mène (jamais ouvert) ; « Rejouer mes erreurs » ;
   entraînement par thème (types de messages des deux niveaux) ; défi par lien (#jeu-phishing/defi-1-<partie>-<score>-<total> :
   ni nom ni autre donnée, lu par liste blanche, score non vérifié, rien n'est envoyé).
   Tout est fictif : marques inventées, domaines réservés (.example, example.com, example.net : RFC 2606),
   aucun vrai numéro (les numéros sont masqués). Les QR codes dessinés sont décoratifs : ils n’encodent rien.
   Sources vérifiées le 18 décembre 2026 :
   - Cybermalveillance.gouv.fr, « L’hameçonnage par SMS (smishing) » (mis à jour le 23/11/2026) : signaler au 33700 ;
   - Cybermalveillance.gouv.fr, « Le quishing : l’hameçonnage par QR code » (mis à jour le 10/08/2026) : faux QR codes
     collés sur des parcmètres, faux avis de passage, faux QR de confirmation de connexion, vérifier l’adresse avant d’ouvrir ;
   - CISA, « Implementing Number Matching in MFA Applications » (octobre 2022) : « MFA fatigue » ou « push bombing » ;
   - CISA, NSA, FBI, MS-ISAC, « Phishing Guidance: Stopping the Attack Cycle at Phase One » (octobre 2023).
   Rien n’est envoyé ni enregistré : le score reste dans la page.
   Prototype phase 2 (25 déc. 2026, docs/redesign/GAME-AUDIT.md) : enquête visuelle. Avant de trancher, le joueur inspecte le message ;
   les zones à inspecter sont les endroits des indices existants (HL), plus l'expéditeur, l'objet, les liens et la pièce jointe.
   Toucher une zone la marque comme indice ; l'expéditeur, un lien et la pièce jointe montrent aussi leur détail (jamais rien d'ouvert).
   La réponse se débloque après une inspection ou « Je décide sans enquêter ». Le score (bonnes réponses), les cas, les explications,
   le défi par lien et « Rejouer mes erreurs » sont inchangés ; les indices repérés sont un bonus affiché à part, avec un bilan par type.
   ========================================================= */
(function(){
'use strict';
const {$, esc, t, D} = CY;
const L = () => CY.LANG;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Les deux réponses ont le même style : seule une icône de couleur douce les distingue (aucune ne paraît « proposée ») */
const PH_ICO = {
  ok: '<svg class="ph-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>',
  ph: '<svg class="ph-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.4v.1"/></svg>'
};

/* ---------- textes et cas : game-phish-fr.js et game-phish-en.js (lot F7), une seule langue chargée ---------- */
const X = () => (CY.PHX && (CY.PHX[L()] || CY.PHX.fr)) || {TX: {}, NEW: {deb: [], pro: []}, HL: {mail: [], deb: [], pro: []}};
const x = k => X().TX[k];
/* mêmes entrées dans le même ordre en FR et en EN ; NEW[langue].deb / .pro, HL[langue].mail / .deb / .pro (indices des explications) */
const NEW = new Proxy({}, {get: (o, l) => CY.PHX && CY.PHX[l] && CY.PHX[l].NEW});
const HL = new Proxy({}, {get: (o, l) => CY.PHX && CY.PHX[l] && CY.PHX[l].HL});
const SPOT = {'@subj': '#p-subj', '@url': '.fake', '@pj': '.att', '@ctx': '.ph-ctx', '@perms': '.ph-notif ul', '@btns': '.ph-fakebtns', '@body': '.mail-b'};
const flat = v => String(v).replace(/[\u00a0\u202f]/g, ' ');
const bubble = n => `<span class="ph-n" aria-hidden="true">${n}</span>`;
/* Allume l’indice n dans la carte : renvoie true si l’endroit a été trouvé */
function spot(box, what, n, quiet){
  const tag = el => { el.classList.add('ph-hl'); el.dataset.n = n; if (!quiet) el.insertAdjacentHTML('afterbegin', bubble(n)); return el; };
  if (what === '@de'){ const h = box.querySelector('.mail-h > span:not(.ph-kind)'); return h ? tag(h) : false; }
  if (SPOT[what]){ const el = box.querySelector(SPOT[what]); return el ? tag(el) : false; }
  const want = flat(what), walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, {acceptNode: t => t.parentNode.closest('.ph-n') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  let node;
  while ((node = walk.nextNode())){
    const i = flat(node.nodeValue).indexOf(want);
    if (i < 0) continue;
    const mid = node.splitText(i); mid.splitText(want.length);
    const m = document.createElement('mark'); m.className = 'ph-hl'; m.dataset.n = n;
    mid.parentNode.replaceChild(m, mid); m.appendChild(mid); if (!quiet) m.insertAdjacentHTML('afterbegin', bubble(n));
    return m;
  }
  return false;
}
/* Relie chaque puce à son indice : numéro, survol et focus allument les deux */
function lightClues(e){
  const box = $('#p-mail'), fb = $('#p-fb'); if (!box || !fb || !e.hl) return 0;
  box.classList.add('ph-lit', e.piege ? 'ph-trap' : 'ph-safe'); fb.classList.add(e.piege ? 'ph-trap' : 'ph-safe');
  let n = 0;
  fb.querySelectorAll('.fb li').forEach((li, i) => {
    const what = e.hl[i]; if (!what) return;
    /* prototype : l'indice est déjà posé (zone d'enquête) ; sinon on le pose comme avant */
    const el = box.querySelector(`.ph-hl[data-n="${i + 1}"]`) || spot(box, what, i + 1, true); if (!el) return;
    el.insertAdjacentHTML('afterbegin', bubble(i + 1));
    n++;
    const f = isFound(i + 1);
    el.classList.toggle('ph-miss', !f);
    li.classList.add('ph-cl', f ? 'ph-f' : 'ph-m'); li.dataset.n = i + 1; li.tabIndex = 0;
    li.insertAdjacentHTML('afterbegin', bubble(i + 1) + `<span class="vp-sr">${x('clueSr')(i + 1)} </span>`);
    li.insertAdjacentHTML('beforeend', ` <span class="ph-tag">${f ? x('found') : x('missed')}</span>`);
  });
  const hot = (k, on) => document.querySelectorAll(`#pg [data-n="${k}"]`).forEach(el => el.classList.toggle('hot', on));
  ['mouseover', 'focusin'].forEach(ev => fb.addEventListener(ev, v => { const li = v.target.closest('.ph-cl'); if (li) hot(li.dataset.n, true); }));
  ['mouseout', 'focusout'].forEach(ev => fb.addEventListener(ev, v => { const li = v.target.closest('.ph-cl'); if (li) hot(li.dataset.n, false); }));
  box.addEventListener('mouseover', v => { const m = v.target.closest('.ph-hl'); if (m) hot(m.dataset.n, true); });
  box.addEventListener('mouseout', v => { const m = v.target.closest('.ph-hl'); if (m) hot(m.dataset.n, false); });
  return n;
}

/* ---------- enquête (prototype phase 2) : zones à inspecter, marques, détail de l'expéditeur, des liens et de la pièce jointe ---------- */
const TYP = ['de', 'lien', 'pj', 'ctx', 'ton'];
let Z = [], seen = 0, blind = false, inv = null;
const zoneOf = el => Z[+el.dataset.z];
function typeOf(el){
  if (el.matches('.mail-b')) return 'ton';
  if (el.closest('.att')) return 'pj';
  if (el.closest('.fake') || el.querySelector('.fake')) return 'lien';
  if (el.closest('.ph-ctx')) return 'ctx';
  if (el.closest('#p-subj') || !el.closest('.mail-h')) return 'ton';
  return 'de';
}
/* un indice est repéré si sa zone est marquée, ou une zone qui le contient (sauf le corps entier), ou une zone qu'il contient */
function isFound(n){
  const c = Z.find(z => z.n.includes(n)); if (!c) return false;
  return Z.some(z => z.on && (z === c || c.el.contains(z.el) || (z.el.contains(c.el) && !z.el.matches('.mail-b'))));
}
function zones(e){
  const box = $('#p-mail'); Z = []; seen = 0; blind = false; if (!box) return;
  const add = (el, n) => { if (!el) return; let z = Z.find(o => o.el === el); if (!z){ z = {el, n: [], on: false, t: typeOf(el)}; Z.push(z); } if (n) z.n.push(n); };
  (e.hl || []).forEach((what, i) => add(spot(box, what, i + 1, true), i + 1));
  [box.querySelector('.mail-h > span:not(.ph-kind)'), $('#p-subj'), ...box.querySelectorAll('.fake'), box.querySelector('.att')].forEach(el => add(el, 0));
  /* au clavier : chaque zone est un bouton, sauf une zone dans un lien fictif (le lien est le bouton) ou une zone qui en contient
     une autre (pas de bouton dans un bouton) ; la liste #p-zl donne toutes les zones en boutons de 48 px */
  Z.forEach((z, k) => {
    const el = z.el; el.classList.add('ph-z'); el.dataset.z = k;
    z.kb = el.matches('.fake') || (!el.closest('.fake') && !Z.some(o => o !== z && el.contains(o.el)));
    if (z.kb){ el.tabIndex = 0; el.setAttribute('aria-pressed', 'false'); if (!el.hasAttribute('role')){ el.setAttribute('role', 'button'); z.own = true; } }
  });
  const short = el => { const s = flat(el.textContent).replace(/\s+/g, ' ').trim(); return s.length > 70 ? s.slice(0, 68) + '…' : s; };
  const l = $('#p-zl'); if (l) l.innerHTML = `<summary>${x('invList')(Z.length)}</summary><ul>${Z.map((z, k) => `<li><button type="button" class="alt" data-zb="${k}" aria-pressed="false">${x('T')[z.t]}${t('sep')}« ${esc(short(z.el))} »</button></li>`).join('')}</ul>`;
  state();
}
/* compteurs et verrou de la réponse (mise à jour ciblée, sans redessiner la carte) */
function state(){
  const m = Z.filter(z => z.on).length, s = $('#p-ist'); if (s) s.textContent = x('invState')(seen, m);
  const open = seen > 0 || blind;
  document.querySelectorAll('#pg [data-a]').forEach(b => { b.disabled = !open; });
  const k = $('#p-skip'); if (k) k.hidden = open;
  const lk = $('#p-lock'); if (lk) lk.hidden = open;
}
/* détail montré dans #p-dest : lien (comme avant), expéditeur, pièce jointe */
function detail(el){
  const out = $('#p-dest'); if (!out) return;
  const f = el.closest('.fake') || el.querySelector('.fake');
  if (f){ show(f); return; }
  const z = zoneOf(el), raw = flat(el.textContent).replace(/\s+/g, ' ').trim();
  if (z && z.t === 'de' && el.closest('.mail-h > span:not(.ph-kind)')){
    const who = flat(P[pIdx].de), at = /@([^\s>]+)/.exec(who);
    out.innerHTML = `<b>${x('deSee')}</b> ${esc(who)}${at ? `<br>${x('deDom')} <span class="ph-url"><strong>${esc(at[1])}</strong></span>` : ''}<br><small>${x('deH')}</small>`;
  } else if (z && z.t === 'pj'){
    const name = P[pIdx].pj || raw, ext = (/\.[a-z0-9]{1,5}$/i.exec(name) || [''])[0];
    out.innerHTML = `<b>${x('pjSee')}</b> ${esc(name)}${ext ? `<br>${x('pjExt')} <strong>${esc(ext)}</strong>` : ''}<br><small>${x('pjH')}</small>`;
  } else return;
  out.hidden = false;
}
function mark(z){
  if (!z || pDone) return;
  z.on = !z.on; seen++;
  z.el.classList.toggle('ph-on', z.on); if (z.kb) z.el.setAttribute('aria-pressed', String(z.on));
  const lb = document.querySelector(`#p-zl [data-zb="${Z.indexOf(z)}"]`); if (lb) lb.setAttribute('aria-pressed', String(z.on));
  const live = $('#p-ilive'); if (live) live.textContent = `${x('T')[z.t]} : ${z.on ? x('mk') : x('unmk')}`;
  detail(z.el); state();
}
/* bilan de la partie, par type d'indice */
const freshInv = () => Object.fromEntries([...TYP.map(k => [k, [0, 0]]), ['blind', 0]]);
function tally(){
  if (!inv) inv = freshInv();
  const e = P[pIdx]; if (!e || !e.hl) return [0, 0];
  let f = 0;
  e.hl.forEach((w, i) => { const c = Z.find(z => z.n.includes(i + 1)); if (!c) return; const ok = isFound(i + 1); inv[c.t][1]++; if (ok){ inv[c.t][0]++; f++; } });
  if (blind && !seen) inv.blind++;
  return [f, e.hl.filter((w, i) => Z.some(z => z.n.includes(i + 1))).length];
}
function bilan(){
  if (!inv) return '';
  const rows = TYP.filter(k => inv[k][1]).map(k => `<tr><th scope="row">${x('T')[k]}</th><td>${inv[k][0]} / ${inv[k][1]}</td></tr>`).join('');
  return `<section class="ph-bil" aria-labelledby="ph-bil-h"><h3 id="ph-bil-h">${x('bilT')}</h3><table><thead><tr><th scope="col">${x('bilTyp')}</th><th scope="col">${x('bilF')}</th></tr></thead><tbody>${rows}</tbody></table>${inv.blind ? `<p>${x('bilBlind')(inv.blind)}</p>` : ''}<p class="note">${x('bilNote')}</p></section>`;
}

/* Niveau débutant : les emails (PHISH : game-phish-fr.js en français, data-en.js en anglais), avec les nouveaux messages
   intercalés (le premier reste un email) */
function deck(mode){
  const n = NEW[L()] || NEW.fr, H = HL[L()] || HL.fr;
  if (mode === 'pro') return n.pro.map((e, i) => ({...e, hl: H.pro[i]}));
  if (TH[mode]) return [...deck('deb'), ...deck('pro')].filter(e => TH[mode].includes(e.kind || 'mail'));
  const ph = X().PHISH || D().PHISH;
  const mails = ph.map((e, i) => ({kind:'mail', ...e, hl: H.mail[i]})), add = n.deb.map((e, i) => ({...e, hl: H.deb[i]})), out = [];
  const at = [1, 3, 5, 8, 10];   // positions des nouveaux messages dans la partie
  let m = 0, a = 0;
  while (m < mails.length || a < add.length){
    if (a < add.length && out.length === at[a]) out.push(add[a++]);
    else if (m < mails.length) out.push(mails[m++]);
    else out.push(add[a++]);
  }
  return out;
}
/* entraînement par thème (lot F7) : types de messages regroupés, pris dans les deux niveaux */
const TH = {mail: ['mail'], sms: ['sms', 'chat'], qr: ['qr'], mfa: ['mfa', 'oauth'], page: ['page']};

/* QR code décoratif : finders aux trois coins et motif pseudo-aléatoire fixe. Il n’encode rien et ne peut pas être scanné. */
function qrSvg(seed){
  const N = 21; let r = seed || 7, cells = '';
  const rnd = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const finder = (x, y) => x < 8 && y < 8 || x > N - 9 && y < 8 || x < 8 && y > N - 9;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > 0.52) cells += `M${x} ${y}h1v1h-1z`;
  const fp = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return `<svg class="ph-qr" viewBox="-1 -1 ${N + 2} ${N + 2}" aria-hidden="true" focusable="false"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" class="ph-qr-bg"/><path fill-rule="evenodd" d="${fp(0, 0)}${fp(N - 7, 0)}${fp(0, N - 7)}${cells}"/></svg>`;
}

/* Corps de la carte selon le type de message. Les textes des scénarios sont des données de confiance (écrites ici) ;
   seuls les éléments <span class="fake"> y sont utilisés, jamais de lien cliquable. */
function card(e, i){
  const K = x('kind'), kind = e.kind || 'mail';
  const ctx = e.ctx ? `<p class="ph-ctx"><strong>${x('ctx')}</strong> ${esc(e.ctx)}</p>` : '';
  const top = (who, subj) => `<div class="mail-h"><span class="ph-kind">${K[kind]}</span><span><span class="muted">${who}</span> ${esc(e.de)}</span><b id="p-subj">${esc(subj)}</b></div>`;
  let body;
  if (kind === 'sms' || kind === 'chat') body = `${top(kind === 'sms' ? x('smsFrom') : t('from'), e.objet)}<div class="mail-b ph-phone">${ctx}<div class="ph-bubble">${e.corps}</div></div>`;
  else if (kind === 'qr') body = `${top(t('from'), e.objet)}<div class="mail-b">${ctx}${e.corps}<div class="ph-qr-row">${qrSvg(i * 97 + 13)}<p>${x('qrSees')}<br><span class="fake">${esc(e.url)}</span></p></div></div>`;
  else if (kind === 'mfa') body = `${top('', e.objet)}<div class="mail-b ph-phone">${ctx}<div class="ph-notif"><b>${x('mfaTitle')}</b><dl>${e.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p>${x('mfaQ')}</p><div class="ph-fakebtns" aria-hidden="true"><span>${x('mfaNo')}</span><span>${x('mfaOk')}</span></div><p class="note">${x('fakeBtn')}</p></div></div>`;
  else if (kind === 'oauth') body = `${top('', e.objet)}<div class="mail-b">${ctx}<div class="ph-notif"><b>${x('oaTitle')}</b><p><strong>${esc(e.objet)}</strong> · ${x('oaPub')} : ${esc(e.pub)}</p><p>${x('oaWants')}</p><ul>${e.perms.map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="ph-fakebtns" aria-hidden="true"><span>${x('oaDeny')}</span><span>${x('oaAllow')}</span></div><p class="note">${x('fakeBtn')}</p></div></div>`;
  else body = `${top(t('from'), e.objet)}<div class="mail-b">${ctx}${e.corps}${e.pj ? `\n<span class="att">${t('att')} ${esc(e.pj)}</span>` : ''}</div>`;
  return `<div class="mail ph-${kind}" id="p-mail" tabindex="-1" role="group" aria-labelledby="p-of p-subj">${body}</div>`;
}

/* ---------- liens révélés (lot F7) : toucher, survoler ou activer au clavier un lien fictif montre où il mène, sans l'ouvrir ---------- */
function show(el){
  const box = $('#p-mail'), out = $('#p-dest'); if (!box || !out) return;
  const u = el.dataset.u, k = u.indexOf('/'), host = k < 0 ? u : u.slice(0, k), path = k < 0 ? '' : u.slice(k);
  out.innerHTML = `<b>${x('dest')}</b> <span class="ph-url">https://<strong>${esc(host)}</strong>${esc(path)}</span><br><small>${x('destH')}</small>`;
  out.hidden = false;
  box.querySelectorAll('.fake').forEach(f => f.setAttribute('aria-expanded', String(f === el)));
}
function links(){
  const box = $('#p-mail'), out = $('#p-dest'); if (!box || !out) return;
  box.querySelectorAll('.fake').forEach(el => {
    el.dataset.u = flat(el.textContent).trim(); el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-expanded', 'false'); el.setAttribute('aria-controls', 'p-dest');
    el.setAttribute('aria-label', `${flat(el.textContent)} : ${x('link')}`);
    ['mouseenter', 'focus'].forEach(ev => el.addEventListener(ev, () => show(el)));
  });
  /* prototype : toucher, cliquer ou Entrée / Espace sur une zone l'inspecte (marque + détail) ; un lien hors zone montre seulement où il mène */
  const act = ev => {
    const z = ev.target.closest('.ph-z');
    if (z && box.contains(z)){ if (pDone){ const f = z.closest('.fake'); if (f) show(f); return; } mark(zoneOf(z)); return; }
    const f = ev.target.closest('.fake'); if (f) show(f);
  };
  box.addEventListener('click', act);
  box.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('.ph-z, .fake')){ ev.preventDefault(); act(ev); } });
}

/* ---------- défi par lien (lot F7) : #jeu-phishing/defi-1-<partie>-<score>-<total>, lu par liste blanche, rien d'autre ---------- */
const DEFI = /^defi-1-(deb|pro|mail|sms|qr|mfa|page)-(\d{1,2})-(\d{1,2})$/;
function readDefi(){
  let a = (location.hash.split('/')[1] || '').slice(0, 40);
  try { a = decodeURIComponent(a); } catch(e){ return {bad: true}; }
  if (!a.startsWith('defi')) return null;
  const m = DEFI.exec(a); if (!m) return {bad: true};
  const k = m[1], s = +m[2], n = +m[3];
  return s <= n && n === deck(k).length ? {k, s, n} : {bad: true};
}
const defiUrl = () => location.href.split('#')[0] + `#jeu-phishing/defi-1-${key()}-${pScore}-${P.length}`;
const key = () => th !== 'all' ? th : mode;
const nameOf = k => TH[k] ? x('ths')[k] : x('modes')[k];

/* ---------- partie ---------- */
let mode = 'deb', th = 'all', P = [], pIdx = 0, pScore = 0, pDone = false, errs = [], replay = false, defi = null;
function view(){
  const T = x('ths');
  return CY.gpage('jeu-phishing', t('phT'), t('phL'), `<div class="wrap">
  <div class="ph-defi" id="ph-defi" role="status" hidden></div>
  <div class="ph-mode" role="group" aria-label="${x('modeL')}">${['deb', 'pro'].map(m => `<button type="button" class="alt" data-mode="${m}" aria-pressed="${m === mode && th === 'all'}">${x('modes')[m]}</button>`).join('')}</div>
  <p class="ph-th"><label for="ph-th">${x('th')}</label> <select id="ph-th">${Object.keys(T).map(k => `<option value="${k}"${k === th ? ' selected' : ''}>${T[k]}</option>`).join('')}</select></p>
  <p class="note" id="ph-mode-d">${x('modeD')[mode]}</p><p class="note ph-tip">${x('invTip')} ${x('linkTip')}</p><div id="pg"></div></div>`);
}
function draw(){
  const g = $('#pg');
  if (pIdx >= P.length){
    const ratio = pScore / P.length, m = pScore === P.length ? t('phPerfect') : ratio >= 0.75 ? x('good') : t('phLow');
    const cmp = defi && !replay && key() === defi.k ? `<p class="ph-cmp"><strong>${x('defiCmp')(pScore, defi.s, P.length)}</strong></p>` : '';
    g.innerHTML = `<div class="result"><div class="big">${pScore} / ${P.length}</div><div>${m}</div></div>${cmp}<p>${replay ? '' : x('end')(P.length)} ${x('honest')}</p>
    <div class="btns" style="margin-top:16px"><button type="button" id="p-again">${t('again')}</button>${errs.length && !replay ? `<button type="button" class="alt" id="p-errs">${CY.t('g7').errs(errs.length)}</button>` : ''}<button type="button" class="alt" id="p-switch">${mode === 'deb' ? x('toPro') : x('toDeb')}</button><a class="btn alt" href="#article-reperer-phishing">${t('readArticle')}</a><a class="btn alt" href="#outil-radiographie">${x('xray')}</a></div>
    ${bilan()}${replay ? '' : `<div class="ph-share"><button type="button" class="alt" id="p-defi">${x('defi')}</button><p id="p-defi-b" hidden><label for="p-defi-u">${x('defiL')}</label><input id="p-defi-u" readonly value="${esc(defiUrl())}"><button type="button" class="alt" id="p-copy">${x('copy')}</button><span class="note" id="p-copy-m" role="status"></span><br><small>${x('defiSafe')}</small></p></div>`}<p class="note">${x('src')}</p>`;
    const er = errs.slice();
    CY.gend({s: pScore, n: P.length, msg: m, again: () => restart(), errs: replay ? 0 : er.length, replay: () => replayErrs(er)});
    return;
  }
  const e = P[pIdx];
  const fo = inv ? TYP.reduce((a, k) => [a[0] + inv[k][0], a[1] + inv[k][1]], [0, 0]) : [0, 0];
  g.innerHTML = `<p class="small muted" id="p-of">${replay ? x('errs') + ' · ' : ''}${x('of')(pIdx + 1, P.length, pScore)}${fo[1] ? ` · <span class="ph-invof">${x('invOf')(fo[0], fo[1])}</span>` : ''}</p><div class="prog"><div style="width:${pIdx / P.length * 100}%"></div></div>
  ${card(e, pIdx)}<p class="ph-dest" id="p-dest" role="status" hidden></p>
  <div class="ph-inv" id="p-inv"><p class="ph-ist" id="p-ist"></p><p class="vp-sr" id="p-ilive" role="status"></p><details class="ph-zl" id="p-zl"></details></div>
  <div class="ph-ans-w" id="p-ans"><p class="note ph-lock" id="p-lock">${x('lock')}</p><div class="btns ph-ans" role="group" aria-describedby="p-lock"><button type="button" class="alt" data-a="0" disabled>${PH_ICO.ok}${t('legit')}</button><button type="button" class="alt" data-a="1" disabled>${PH_ICO.ph}${t('phish')}</button><button type="button" class="ph-skip" id="p-skip">${x('skip')}</button></div></div><div id="p-fb"></div>`;
  links(); zones(e);
}
/* Lot 0-bis (accessibilité) : le focus va sur « Suivant » ; aria-describedby lui fait lire le verdict et ses raisons */
function feedback(good){
  const e = P[pIdx];
  const [f, n] = tally();
  $('#p-fb').innerHTML = `<div class="fb${good ? '' : ' bad'}"><strong id="p-fb-v">${good ? t('right') : t('wrong')}${t('sep')}${e.piege ? x('wasPh') : t('wasOk')}.</strong>${n ? `<p class="ph-invr" id="p-fb-i">${x('invRes')(f, n, blind && !seen)}</p>` : ''}<ul id="p-fb-w">${e.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>${e.tip ? `<p><strong>${x('tip')}</strong> ${esc(e.tip)}</p>` : ''}<button type="button" id="p-next" aria-describedby="p-fb-v${n ? ' p-fb-i' : ''} p-fb-w">${pIdx + 1 < P.length ? t('nextMail') : t('myScore')}</button></div>`;
  lightClues(e);
}
function sync(){
  document.querySelectorAll('.ph-mode [data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode && th === 'all')));
  const s = $('#ph-th'); if (s) s.value = th;
  const d = $('#ph-mode-d'); if (d) d.textContent = th === 'all' ? x('modeD')[mode] : x('thOf')(P.length);
}
function restart(m, k){
  if (m) mode = m;
  if (k) th = k;
  P = deck(key()); pIdx = 0; pScore = 0; pDone = false; errs = []; replay = false; inv = freshInv();
  sync(); draw();
}
/* rejouer mes erreurs : les messages manqués de la partie, dans le même ordre */
function replayErrs(list){
  const all = deck(key()); if (!list.length) return;
  P = list.map(i => all[i]).filter(Boolean); pIdx = 0; pScore = 0; pDone = false; errs = []; replay = true; inv = freshInv();
  sync(); draw();
}
function init(){
  defi = readDefi();
  const box = $('#ph-defi');
  if (defi && box){
    box.hidden = false;
    box.innerHTML = defi.bad ? `<p>${x('defiBad')}</p>` : `<p><strong>${x('defiIn')(defi.s, defi.n, nameOf(defi.k))}</strong></p><p class="note">${x('defiSafe')} ${x('defiOut')(esc(location.host || ''))}</p>`;
    if (!defi.bad){ if (TH[defi.k]){ th = defi.k; } else { th = 'all'; mode = defi.k; } }
    else defi = null;
  }
  restart();
  document.querySelector('.ph-mode').addEventListener('click', ev => {
    const b = ev.target.closest('[data-mode]'); if (!b || (b.dataset.mode === mode && th === 'all')) return;
    restart(b.dataset.mode, 'all');
  });
  $('#ph-th').addEventListener('change', ev => { const v = ev.target.value; restart(null, TH[v] ? v : 'all'); });
  $('#pg').addEventListener('click', ev => {
    const id = ev.target.id;
    if (id === 'p-again'){ restart(); return; }
    if (id === 'p-errs'){ replayErrs(errs.slice()); const m = $('#p-mail'); if (m) m.focus({preventScroll: true}); return; }
    if (id === 'p-switch'){ restart(mode === 'deb' ? 'pro' : 'deb', 'all'); const m = $('#p-mail'); if (m) m.focus({preventScroll: true}); return; }
    if (id === 'p-defi'){ const b = $('#p-defi-b'); b.hidden = false; const u = $('#p-defi-u'); u.focus(); u.select(); return; }
    if (id === 'p-copy'){
      const u = $('#p-defi-u'), msg = $('#p-copy-m'), no = () => { u.focus(); u.select(); msg.textContent = x('copyNo'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u.value).then(() => { msg.textContent = x('copied'); }, no); else no();
      return;
    }
    if (id === 'p-skip'){ blind = true; state(); const a = $('#pg [data-a="0"]'); if (a) a.focus(); return; }
    const zb = ev.target.closest('[data-zb]'); if (zb){ mark(Z[+zb.dataset.zb]); return; }
    if (id === 'p-next'){
      pIdx++; pDone = false; draw();
      /* nouveau message : on remonte en haut de sa carte (l’expéditeur est le premier indice) et on y place le focus */
      const m = $('#p-mail') || $('#pg .result');
      if (m){ if (m.scrollIntoView) m.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'}); if (!m.hasAttribute('tabindex')) m.tabIndex = -1; m.focus({preventScroll: true}); }
      return;
    }
    const b = ev.target.closest('[data-a]'); if (!b || pDone || b.disabled) return;
    const e = P[pIdx], good = (b.dataset.a === '1') === e.piege;
    if (good) pScore++; else if (!replay) errs.push(pIdx);
    /* prototype : la carte reste en place (marques gardées) ; seule la zone de réponse est remplacée par le retour */
    pDone = true; const w = $('#p-ans'); if (w) w.remove();
    const of = $('#p-of'); if (of) of.firstChild.textContent = `${replay ? x('errs') + ' · ' : ''}${x('of')(pIdx + 1, P.length, pScore)}${of.querySelector('.ph-invof') ? ' · ' : ''}`;
    Z.forEach(z => { z.el.removeAttribute('aria-pressed'); if (z.own){ z.el.removeAttribute('role'); z.el.removeAttribute('tabindex'); } });
    const zl = $('#p-zl'); if (zl) zl.querySelectorAll('button').forEach(x => { x.disabled = true; });
    feedback(good);
    $('#p-next').focus();
  });
}
CY.route('jeu-phishing', view, init);
/* pour les tests : les paquets de la langue en cours (deb, pro, et thèmes), données, défi */
CY.phish = {deck, NEW, HL, TH, DEFI, readDefi, get zones(){ return Z.map(z => ({t: z.t, n: z.n.slice(), on: z.on})); }, get inv(){ return inv; }};
})();

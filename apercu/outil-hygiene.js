/* Outil « Mon score d'hygiène numérique » (#outil-hygiene), lot F6, pour débutants. Gabarit unique : v2/outil.js ;
   styles : v2/outils-perso.css. 10 questions sur des habitudes (2, 1 ou 0 point), 5 domaines de 2 questions, un radar en SVG
   (avec sa version texte), 3 priorités qui mènent vers les contenus du site, une image à partager dessinée dans le navigateur
   (score et domaines seulement, jamais les réponses) et téléchargée par l'utilisateur. Aucune comparaison à une population,
   aucune statistique, aucun envoi. Rien n'est enregistré, sauf si l'utilisateur coche « Garder mes réponses » (clé
   cyber-hygiene, lecture validée ; « Tout effacer » la supprime). Questions et conseils : repris des fiches et articles du site
   (relus par le CISO), relecture du lot dans equipe-amelioration/refonte-2026-12-23/ciso-f6.md. Contrôles : qa/f6-check.mjs. */
(() => {
if (!window.CY) return;
const {$, esc, store} = CY;
const KEY = 'cyber-hygiene';
/* domaines (axes du radar) et questions : [id, domaine, ordre d'effet (1 = le plus utile d'abord), contenu lié] */
const DOM = ['comptes', 'recup', 'appareils', 'donnees', 'reflexes'];
const Q = [
  ['maj', 'appareils', 2, '#article-mettre-a-jour-ses-appareils'],
  ['gest', 'comptes', 3, '#fiche-mots-de-passe'],
  ['mfa', 'comptes', 1, '#fiche-double-authentification'],
  ['codes', 'recup', 6, '#outil-recuperation'],
  ['sauv', 'donnees', 4, '#fiche-sauvegardes'],
  ['msg', 'reflexes', 5, '#fiche-faux-message'],
  ['wifi', 'reflexes', 10, '#article-wifi-public-vpn'],
  ['tel', 'appareils', 8, '#article-passkeys-mfa'],
  ['ia', 'donnees', 9, '#fiche-assistant-ia'],
  ['plan', 'recup', 7, '#fiche-compte-pirate']
];
const TX = {
 fr: {
  T: 'Mon score d’hygiène numérique',
  L: 'Dix questions sur vos habitudes, un radar et vos trois priorités, chacune avec le contenu du site qui explique quoi faire. Vos réponses restent dans cette page.',
  D: {comptes: 'Comptes', recup: 'Récupération', appareils: 'Appareils', donnees: 'Données', reflexes: 'Réflexes'},
  q: {
   maj: ['Vos appareils (ordinateur, téléphone) installent-ils leurs mises à jour automatiquement ?', ['Oui, automatiquement', 'Je les fais quand j’y pense', 'Non, ou je ne sais pas']],
   gest: ['Avez-vous un mot de passe différent pour chaque compte important (par exemple grâce à un gestionnaire) ?', ['Oui, pour tous', 'Pour certains comptes seulement', 'Non, j’en réutilise']],
   mfa: ['La double authentification est-elle activée sur votre messagerie principale ?', ['Oui', 'Sur d’autres comptes, pas sur la messagerie', 'Non, ou je ne sais pas']],
   codes: ['Savez-vous où sont rangés les codes de secours de votre messagerie ?', ['Oui, dans mon gestionnaire ou sur papier rangé', 'Je les ai eus, mais je ne sais plus où', 'Non']],
   sauv: ['Avez-vous une sauvegarde récente de vos fichiers importants, avec une copie débranchée ?', ['Oui, et j’ai déjà essayé de restaurer', 'Oui, mais jamais essayée ou toujours branchée', 'Non']],
   msg: ['Un message vous presse de cliquer, de payer ou de donner un code. Que faites-vous ?', ['Je vérifie par un autre canal (numéro connu, appli officielle)', 'Je regarde l’expéditeur et le lien', 'Je fais ce qu’il demande s’il a l’air officiel']],
   wifi: ['Sur un Wi-Fi public, le navigateur affiche un avertissement de certificat. Que faites-vous ?', ['Je m’arrête et je ne continue pas', 'Ça dépend du site', 'Je clique sur « continuer »']],
   tel: ['Votre téléphone se verrouille-t-il avec un code ou la biométrie dès qu’il se met en veille ?', ['Oui', 'Oui, mais avec un code très simple ou un long délai', 'Non']],
   ia: ['Avant de coller un texte dans un assistant IA, retirez-vous les informations personnelles ou confidentielles ?', ['Toujours', 'Parfois', 'Je n’y pense pas']],
   plan: ['Si votre messagerie était piratée demain, savez-vous quoi faire dans la première heure ?', ['Oui, j’ai les gestes sous la main', 'À peu près', 'Non']]
  },
  p: {
   maj: ['Activez les mises à jour automatiques', 'Lire : mettre à jour ses appareils'],
   gest: ['Un mot de passe différent par compte, avec un gestionnaire', 'Fiche mémo : mots de passe et gestionnaire'],
   mfa: ['Activez la double authentification sur votre messagerie', 'Fiche mémo : double authentification'],
   codes: ['Préparez la récupération de vos comptes', 'Mon plan de récupération de comptes'],
   sauv: ['Faites une sauvegarde avec une copie débranchée, et essayez de restaurer', 'Fiche mémo : sauvegardes'],
   msg: ['Vérifiez toujours par un autre canal avant d’agir', 'Fiche mémo : repérer un faux message'],
   wifi: ['Ne passez jamais outre un avertissement de certificat', 'Lire : Wi-Fi public et VPN'],
   tel: ['Verrouillez le téléphone avec un vrai code : c’est lui qui protège vos passkeys et vos codes', 'Lire : passkeys et double authentification'],
   ia: ['Ne confiez à un assistant IA que ce que vous pourriez publier', 'Fiche mémo : utiliser un assistant IA sans risque'],
   plan: ['Gardez sous la main les gestes de la première heure', 'Fiche mémo : compte piraté, les 8 gestes']
  },
  keepP: 'À entretenir : ', pts: n => `${n} point${n > 1 ? 's' : ''}`,
  prog: (a, n) => `${a} réponse${a > 1 ? 's' : ''} sur ${n}`,
  keep: 'Garder mes réponses dans ce navigateur', keepH: 'Facultatif. Sans cette case, rien n’est enregistré : tout disparaît quand vous quittez la page.', clear: 'Tout effacer', cleared: 'Réponses effacées.',
  vW: ['Des habitudes à construire', 'De bonnes bases à compléter', 'De bonnes habitudes'], vS: (s, n) => `${s} sur ${n} points. Ce score mesure des habitudes, pas votre niveau de sécurité : un bon score ne garantit rien.`,
  vWait: 'Répondez aux 10 questions', vWaitS: (a, n) => `${a} réponse${a > 1 ? 's' : ''} sur ${n} pour l’instant.`,
  radar: 'Radar de vos cinq domaines', radarD: 'Points par domaine, sur 4 :', score: 'Votre score',
  share: 'Image à partager', shareL: 'Une image dessinée dans votre navigateur, avec seulement le score et les cinq domaines, jamais vos réponses. Rien n’est envoyé : c’est vous qui la téléchargez.',
  shareB: 'Télécharger l’image', shareOk: 'Image prête : le téléchargement a commencé.', shareNo: 'Votre navigateur ne sait pas dessiner l’image ici.', shareWait: 'Répondez d’abord aux 10 questions.',
  cardT: 'Mon score d’hygiène numérique', cardF: 'Calculé dans mon navigateur · Comprendre la cyber', cardN: 'Des habitudes, pas un niveau de sécurité.',
  how: 'Comment le score est calculé', howL: ['Chaque réponse vaut 2, 1 ou 0 point ; chacun des cinq domaines regroupe deux questions, soit 4 points au plus.', 'Les trois priorités sont les réponses les plus faibles, de la plus utile à la moins utile à corriger d’abord. Quand tout va bien, elles deviennent des habitudes à entretenir.', 'Aucune comparaison : vos réponses ne sont comparées à personne, il n’y a ni moyenne ni classement.'],
  lim: 'Ce score mesure des habitudes, pas votre niveau de sécurité. Un bon score ne garantit rien : une arnaque bien faite peut tromper tout le monde, et la règle qui protège reste de vérifier par un autre canal.'
 },
 en: {
  T: 'My digital hygiene score',
  L: 'Ten questions about your habits, a radar chart and your top three priorities, each with the site content that explains what to do. Your answers stay in this page.',
  D: {comptes: 'Accounts', recup: 'Recovery', appareils: 'Devices', donnees: 'Data', reflexes: 'Reflexes'},
  q: {
   maj: ['Do your devices (computer, phone) install their updates automatically?', ['Yes, automatically', 'I do them when I think of it', 'No, or I don’t know']],
   gest: ['Do you have a different password for each important account (for example with a password manager)?', ['Yes, for all of them', 'For some accounts only', 'No, I reuse some']],
   mfa: ['Is two-step verification turned on for your main email account?', ['Yes', 'On other accounts, not on my email', 'No, or I don’t know']],
   codes: ['Do you know where your email account’s backup codes are kept?', ['Yes, in my password manager or on paper, put away', 'I had them, but I don’t know where', 'No']],
   sauv: ['Do you have a recent backup of your important files, with one copy unplugged?', ['Yes, and I have tried a restore', 'Yes, but never tried or always plugged in', 'No']],
   msg: ['A message urges you to click, pay or give a code. What do you do?', ['I check through another channel (known number, official app)', 'I look at the sender and the link', 'I do what it asks if it looks official']],
   wifi: ['On public Wi-Fi, your browser shows a certificate warning. What do you do?', ['I stop and don’t go on', 'It depends on the site', 'I click “continue”']],
   tel: ['Does your phone lock with a code or biometrics as soon as it goes to sleep?', ['Yes', 'Yes, but with a very simple code or a long delay', 'No']],
   ia: ['Before pasting text into an AI assistant, do you remove personal or confidential information?', ['Always', 'Sometimes', 'I don’t think about it']],
   plan: ['If your email account were hacked tomorrow, would you know what to do in the first hour?', ['Yes, I have the steps to hand', 'More or less', 'No']]
  },
  p: {
   maj: ['Turn on automatic updates', 'Read: keeping your devices up to date'],
   gest: ['A different password for each account, with a manager', 'Cheat sheet: passwords and managers'],
   mfa: ['Turn on two-step verification for your email', 'Cheat sheet: two-step verification'],
   codes: ['Prepare the recovery of your accounts', 'My account recovery plan'],
   sauv: ['Make a backup with one copy unplugged, and try a restore', 'Cheat sheet: backups'],
   msg: ['Always check through another channel before acting', 'Cheat sheet: spot a fake message'],
   wifi: ['Never click past a certificate warning', 'Read: public Wi-Fi and VPNs'],
   tel: ['Lock your phone with a real code: it is what protects your passkeys and codes', 'Read: passkeys and two-step verification'],
   ia: ['Only give an AI assistant what you could publish', 'Cheat sheet: using an AI assistant safely'],
   plan: ['Keep the first-hour steps to hand', 'Cheat sheet: hacked account, the 8 steps']
  },
  keepP: 'Keep it up: ', pts: n => `${n} point${n === 1 ? '' : 's'}`,
  prog: (a, n) => `${a} of ${n} answered`,
  keep: 'Keep my answers in this browser', keepH: 'Optional. Without this box, nothing is saved: everything disappears when you leave the page.', clear: 'Clear everything', cleared: 'Answers cleared.',
  vW: ['Habits to build', 'Good basics to complete', 'Good habits'], vS: (s, n) => `${s} out of ${n} points. This score measures habits, not your level of security: a good score guarantees nothing.`,
  vWait: 'Answer the 10 questions', vWaitS: (a, n) => `${a} of ${n} answered so far.`,
  radar: 'Radar chart of your five areas', radarD: 'Points per area, out of 4:', score: 'Your score',
  share: 'Image to share', shareL: 'An image drawn in your browser, with only the score and the five areas, never your answers. Nothing is sent: you download it yourself.',
  shareB: 'Download the image', shareOk: 'Image ready: the download has started.', shareNo: 'Your browser cannot draw the image here.', shareWait: 'Answer the 10 questions first.',
  cardT: 'My digital hygiene score', cardF: 'Calculated in my browser · Understanding Cyber', cardN: 'Habits, not a level of security.',
  how: 'How the score is calculated', howL: ['Each answer is worth 2, 1 or 0 points; each of the five areas groups two questions, so 4 points at most.', 'The three priorities are your weakest answers, from the most useful to fix first. When everything is fine, they become habits to keep up.', 'No comparison: your answers are compared with nobody, there is no average and no ranking.'],
  lim: 'This score measures habits, not your level of security. A good score guarantees nothing: a well-made scam can fool anyone, and the rule that protects you is still to check through another channel.'
 }
};
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const x = k => TX[L()][k];
const N = Q.length, MAX = N * 2;
/* lecture validée de la clé (seulement si l'utilisateur a choisi de garder ses réponses) */
function read(){
  const o = store.get(KEY, null); if (!o || typeof o !== 'object' || o.v !== 1 || !o.a || typeof o.a !== 'object') return null;
  const a = {}; Q.forEach(([id]) => { const v = o.a[id]; if (v === 0 || v === 1 || v === 2) a[id] = v; });
  return a;
}
let A = {}, KEEP = false;
const save = () => { if (KEEP) store.set(KEY, {v: 1, a: A}); };
/* calcul : points par domaine (sur 4), total (sur 20), 3 priorités */
function compute(a = A){
  const dom = Object.fromEntries(DOM.map(d => [d, 0])), done = Q.filter(([id]) => a[id] !== undefined).length;
  Q.forEach(([id, d]) => { if (a[id] !== undefined) dom[d] += a[id]; });
  const total = Q.reduce((t, [id]) => t + (a[id] || 0), 0);
  const order = [...Q].sort((p, q) => p[2] - q[2]);
  const weak = order.filter(([id]) => a[id] !== undefined && a[id] < 2).sort((p, q) => a[p[0]] - a[q[0]] || p[2] - q[2]);
  /* compléter avec les questions sans réponse (de la plus utile à la moins utile), puis les bonnes réponses, « à entretenir » */
  const rest = order.filter(([id]) => !weak.some(w => w[0] === id)).sort((p, q) => (a[p[0]] === 2) - (a[q[0]] === 2) || p[2] - q[2]);
  const prio = [...weak, ...rest].slice(0, 3).map(([id, , , href]) => ({id, href, keep: a[id] === 2}));
  return {dom, total, done, prio, band: total < 10 ? 0 : total < 15 ? 1 : 2};
}
/* radar SVG : 5 axes, valeur 0 à 4 ; décoratif pour les lecteurs d'écran, la liste qui suit donne les mêmes chiffres */
function radar(dom){
  const cx = 160, cy = 150, R = 110, pt = (i, r) => { const a = (-90 + i * 72) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(n => Math.round(n * 10) / 10); };
  const ring = k => DOM.map((_, i) => pt(i, R * k / 4).join(',')).join(' ');
  const poly = DOM.map((d, i) => pt(i, R * Math.max(dom[d], 0.15) / 4).join(',')).join(' ');
  return `<svg class="c-hy-radar" viewBox="0 0 320 300" role="img" aria-labelledby="hy-rt"><title id="hy-rt">${x('radar')}</title>
   ${[1, 2, 3, 4].map(k => `<polygon class="c-hy-ring" points="${ring(k)}"/>`).join('')}
   ${DOM.map((_, i) => { const [a, b] = pt(i, R); return `<line class="c-hy-ax" x1="${cx}" y1="${cy}" x2="${a}" y2="${b}"/>`; }).join('')}
   <polygon class="c-hy-val" points="${poly}"/>
   ${DOM.map((d, i) => { const [a, b] = pt(i, R + 22); return `<text class="c-hy-lb" x="${a}" y="${b}" text-anchor="${a < cx - 5 ? 'end' : a > cx + 5 ? 'start' : 'middle'}" dominant-baseline="middle">${esc(x('D')[d])} ${dom[d]}/4</text>`; }).join('')}</svg>`;
}
function view(){
  const s = read(); KEEP = !!s; A = s || A;
  return CY.tpage('outil-hygiene', x('T'), x('L'), [
  `<h3>${x('how')}</h3><ul>${x('howL').map(l => `<li>${l}</li>`).join('')}</ul>`,
  `<div class="c-hy" id="hy">
   <p class="c-hy-prog" id="hy-prog"></p>
   <ol class="c-hy-qs">${Q.map(([id], k) => { const [t, o] = x('q')[id]; return `<li><fieldset class="c-hy-q" id="hy-${id}"><legend><span class="c-hy-n">${k + 1}</span> ${t}</legend><div class="c-hy-opts">${o.map((l, j) => `<label class="c-hy-o"><input type="radio" name="hy-${id}" value="${2 - j}"${A[id] === 2 - j ? ' checked' : ''}${k === 0 && j === 0 ? ' data-t6-main' : ''}><span>${l}</span></label>`).join('')}</div></fieldset></li>`; }).join('')}</ol>
   <div class="c-hy-keep"><label class="chk"><input type="checkbox" id="hy-keep"${KEEP ? ' checked' : ''} aria-describedby="hy-keep-h"> ${x('keep')}</label><p class="note" id="hy-keep-h">${x('keepH')}</p>
   <div class="btns"><button type="button" class="alt" id="hy-clear">${x('clear')}</button></div><p class="note" id="hy-st" role="status"></p></div>
  </div>`,
  '',
  `<div class="c-hy-res"><p class="c-hy-score"><span class="sr">${x('score')} : </span><b id="hy-total">—</b> <span>/ ${MAX}</span></p><div id="hy-radar"></div><p class="note">${x('radarD')}</p><ul class="c-hy-dl" id="hy-dl"></ul></div>
   <div class="c-hy-share"><h3>${x('share')}</h3><p>${x('shareL')}</p><div class="btns"><button type="button" class="alt" id="hy-png">${x('shareB')}</button></div><p class="note" id="hy-png-st" role="status"></p></div>`,
  `<p class="lim">${x('lim')}</p>`], {todo: [], dyn: true});
}
function draw(){
  if (!$('#hy')) return;
  const r = compute();
  $('#hy-prog').textContent = x('prog')(r.done, N);
  $('#hy-total').textContent = r.done ? r.total : '—';
  $('#hy-radar').innerHTML = radar(r.dom);
  $('#hy-dl').innerHTML = DOM.map(d => `<li><b>${esc(x('D')[d])}</b> : ${x('pts')(r.dom[d])} / 4</li>`).join('');
  CY.tstate(r.done === N ? 'ok' : r.done ? 'manque' : 'vide');
  if (r.done < N) CY.tverdict('vide', x('vWait'), x('vWaitS')(r.done, N));
  else CY.tverdict(['warn', 'info', 'ok'][r.band], x('vW')[r.band], x('vS')(r.total, MAX));
  const lo = t => t.charAt(0).toLowerCase() + t.slice(1);
  CY.ttodo(r.prio.map(p => [(p.keep ? x('keepP') + lo(x('p')[p.id][0]) : x('p')[p.id][0]) + '.', p.href, x('p')[p.id][1]]));
}
/* image à partager : dessinée dans un <canvas> du navigateur, puis téléchargée (blob local) ; score et domaines seulement */
function png(){
  const st = $('#hy-png-st'), r = compute();
  if (r.done < N){ st.textContent = x('shareWait'); return; }
  const c = document.createElement('canvas'); c.width = 1200; c.height = 630;
  const g = c.getContext && c.getContext('2d');
  if (!g || !c.toBlob){ st.textContent = x('shareNo'); return; }
  const F = '"Inter", system-ui, sans-serif', ink = '#16131F', teal = '#0F766E', mute = '#5B5670', line = '#DEDBE8';
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1200, 630);
  g.fillStyle = teal; g.fillRect(0, 0, 1200, 12);
  g.fillStyle = ink; g.font = `700 52px ${F}`; g.fillText(x('cardT'), 72, 120);
  g.fillStyle = teal; g.font = `700 120px ${F}`; g.fillText(`${r.total} / ${MAX}`, 72, 280);
  g.fillStyle = mute; g.font = `500 30px ${F}`; g.fillText(x('vW')[r.band], 72, 340); g.fillText(x('cardN'), 72, 390);
  g.fillStyle = ink; g.font = `600 26px ${F}`;
  DOM.forEach((d, i) => g.fillText(`${x('D')[d]} ${r.dom[d]}/4`, 72 + (i % 3) * 210, 460 + Math.floor(i / 3) * 44));
  const cx = 930, cy = 300, R = 200, pt = (i, k) => { const a = (-90 + i * 72) * Math.PI / 180; return [cx + R * k * Math.cos(a), cy + R * k * Math.sin(a)]; };
  g.strokeStyle = line; g.lineWidth = 2;
  [0.25, 0.5, 0.75, 1].forEach(k => { g.beginPath(); DOM.forEach((_, i) => { const [a, b] = pt(i, k); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.stroke(); });
  g.beginPath(); DOM.forEach((d, i) => { const [a, b] = pt(i, Math.max(r.dom[d], 0.15) / 4); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath();
  g.fillStyle = 'rgba(15,118,110,0.25)'; g.fill(); g.strokeStyle = teal; g.lineWidth = 4; g.stroke();
  g.fillStyle = mute; g.font = `500 24px ${F}`; g.fillText(x('cardF'), 72, 590);
  c.toBlob(b => {
    if (!b){ st.textContent = x('shareNo'); return; }
    const u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = (L() === 'en' ? 'hygiene-score' : 'score-hygiene') + '.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    st.textContent = x('shareOk');
  }, 'image/png');
}
function init(){
  const box = $('#hy'); if (!box) return;
  box.addEventListener('change', e => {
    const t = e.target;
    if (t.name && t.name.startsWith('hy-')){ A[t.name.slice(3)] = +t.value; save(); draw(); }
    else if (t.id === 'hy-keep'){ KEEP = t.checked; if (KEEP) save(); else { try { localStorage.removeItem(KEY); } catch(err){} } }
  });
  $('#hy-clear').addEventListener('click', () => {
    A = {}; KEEP = false; try { localStorage.removeItem(KEY); } catch(e){}
    box.querySelectorAll('input').forEach(i => { i.checked = false; });
    draw(); $('#hy-st').textContent = x('cleared');
    const f = box.querySelector('input[type=radio]'); if (f) f.focus();
  });
  $('#hy-png').addEventListener('click', png);
  draw();
}
CY.route('outil-hygiene', view, init);
CY.HYGIENE = {compute, Q, DOM, KEY};
})();

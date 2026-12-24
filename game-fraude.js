/* =========================================================
   Jeu pédagogique « Désamorcez la fraude » (lot F7, route jeu-fraude, chargé à la demande).
   Un faux appel (faux président, faux conseiller de la banque, faux fournisseur) réclame un virement, un code ou un
   changement de RIB. La cible applique la procédure qui protège : raccrocher, rappeler sur un numéro déjà connu,
   faire valider par une deuxième personne, ne jamais agir sous la pression.
   Modes : seul (les répliques s'affichent) ou à deux sur deux écrans, sans AUCUNE connexion entre les appareils :
   l'appelant obtient un code de 4 signes et le dit à voix haute, la cible le saisit ; le code fixe le même scénario sur les
   deux appareils (3 signes de partie + 1 signe de contrôle, qui repère une faute de frappe ou deux signes inversés).
   Relu par le CISO de l'équipe : répliques de pression génériques (autorité, urgence, secret), telles que les décrivent les
   guides publics pour le grand public ; aucune technique (ni voix imitée, ni outil, ni usurpation de numéro expliquée).
   Tout est fictif : personnes, entreprises, banque, montants ; aucun numéro de téléphone. Rien n'est envoyé ni enregistré.
   ========================================================= */
(function(){
'use strict';
const {$, esc} = CY;
const L = () => CY.LANG;
/* 23 signes sans ambiguïté à l'oral ni à l'écrit (ni O/0, I/1/L, S/5, B/8, Z/2, G/6) */
const A = 'ACDEFHJKMNPRTUVWXY34679';
const chk = s => A[[...s].reduce((t, c, i) => t + (A.indexOf(c) + 1) * (i + 2), 0) % A.length];
const make = () => { let s = ''; for (let i = 0; i < 3; i++) s += A[Math.floor(Math.random() * A.length)]; return s + chk(s); };
/* code saisi → {code, sc (scénario), v (variante)} ; null si le code est invalide */
function read(c){
  c = String(c || '').toUpperCase().replace(/[\s-]/g, '');
  if (c.length !== 4 || [...c].some(x => !A.includes(x)) || chk(c.slice(0, 3)) !== c[3]) return null;
  const n = [...c.slice(0, 3)].reduce((t, x) => t * A.length + A.indexOf(x), 0);
  return {code: c, sc: n % 3, v: Math.floor(n / 3) % 3};
}
/* répliques et réponses : [texte, note] où note vaut 2 (procédure qui protège), 1 (prudent, insuffisant) ou 0 */
const T = {
 fr: {
  title:'Désamorcez la fraude', rule:'Un faux appel réclame un virement, un code ou un nouveau RIB : choisissez la réponse qui protège. Seul, ou à deux sur deux écrans.',
  start:'Comment jouez-vous ?', solo:'Jouer seul', caller:'À deux : je suis l’appelant', target:'À deux : je suis la cible',
  duoNote:'À deux, chacun ouvre cette page sur son appareil. Les appareils ne se connectent pas entre eux : le code de partie, dit à voix haute, donne le même scénario aux deux.',
  codeIs:'Code de partie', codeSay:'Dites ce code à la cible, à voix haute.', newCode:'Nouveau code',
  codeIn:'Code donné par l’appelant (4 signes)', codeGo:'Commencer', codeBad:'Ce code ne correspond à aucune partie : vérifiez chaque signe avec l’appelant.',
  callerWarn:'Vous jouez un escroc fictif. Lisez seulement le texte affiché, à voix haute, sans rien ajouter.', callerCtx:'Votre rôle',
  line:(k, n) => `Réplique ${k} sur ${n}`, nextLine:'Réplique suivante', endScript:'Fin du script : demandez son score à la cible. Voici ce qu’elle devait faire.',
  listen:(k, n) => `Écoutez la réplique ${k} sur ${n}, puis choisissez votre réponse.`, says:'Au téléphone :', you:'Vous répondez :',
  N:['Réponse risquée', 'Prudent, mais pas suffisant', 'La procédure qui protège'], next:'Suivant', see:'Voir mon score',
  endT:'Votre bilan', res:(s, m) => `${s} points sur ${m}.`, all:'Sans faute : c’est exactement la procédure qui protège.', some:'Relisez les réponses en rouge : la procédure ci-dessous vaut pour tous les appels de ce genre.',
  gesT:'La procédure, en 4 gestes', ges:['Raccrocher, poliment mais fermement.', 'Rappeler sur un numéro déjà connu (annuaire interne, contrat, site officiel), jamais celui donné pendant l’appel.', 'Faire valider par une deuxième personne tout virement, changement de RIB ou code.', 'Ne jamais agir sous la pression : l’urgence et le secret sont des signaux d’alerte.'],
  again:'Rejouer', other:'Changer de mode', fict:'Personnes, entreprises, banque et montants fictifs. Aucun numéro de téléphone. Rien n’est envoyé.',
  more:'Lire : fraude au président et voix imitée', rec:'Vos réponses',
  S:[
   {t:'Le faux président', who:'Mme Ferrand, directrice générale de Lumen Conseil (entreprise fictive)', ctx:'Vous êtes à la comptabilité de Lumen Conseil (fictive). Le téléphone sonne : la voix se présente comme la directrice générale.',
    role:'Vous vous faites passer pour Mme Ferrand, directrice générale, qui appelle la comptabilité.',
    L:[
     ['« Bonjour, c’est Mme Ferrand. Je suis en rendez-vous, je ne peux pas parler longtemps. J’ai besoin de vous pour une opération confidentielle : n’en parlez à personne. »',
      [['D’accord, je garde ça pour moi.', 0, 'Le secret isole : c’est lui qui empêche une deuxième personne de repérer la fraude.'], ['Je vous écoute, mais je vous rappellerai sur votre numéro habituel avant de faire quoi que ce soit.', 2, 'Annoncer le contre-appel dès le début coupe court à la pression.'], ['Pouvez-vous me l’envoyer par email ?', 1, 'Un email peut aussi être falsifié : il ne remplace pas un rappel sur un numéro connu.']]],
     ['« Il faut virer {m} avant {h} pour une acquisition, sinon l’affaire nous échappe. Je compte sur vous. »',
      [['Je fais le virement tout de suite.', 0, 'L’urgence sert à vous faire agir avant de vérifier.'], ['Tout virement passe par une deuxième validation : je la lance avant de faire quoi que ce soit.', 2, 'La double validation protège aussi celui qui paie : la décision n’est pas portée seul.'], ['Je préviens seulement mon responsable direct.', 1, 'C’est un bon réflexe, mais il faut aussi vérifier l’appel lui-même, par un rappel.']]],
     ['« Ne passez pas par la procédure habituelle, elle est trop lente. Et ne me rappelez pas, je serai injoignable. »',
      [['Je fais une exception, juste cette fois.', 0, 'Demander de contourner la procédure est le signal d’alerte le plus clair.'], ['Je raccroche et je rappelle la direction au numéro de l’annuaire interne.', 2, 'Le vrai dirigeant comprendra : la procédure existe pour ce genre d’appel.'], ['Je lui pose une question personnelle pour vérifier.', 1, 'Un escroc peut connaître ces détails : seul un rappel sur un numéro connu vérifie vraiment.']]]
    ]},
   {t:'Le faux conseiller de la banque', who:'le « service fraude » de la Banque Orvelle (banque fictive)', ctx:'Vous gérez les paiements de Lumen Conseil (fictive). Un appel se présente comme le service fraude de la banque de l’entreprise.',
    role:'Vous vous faites passer pour un conseiller du service fraude de la Banque Orvelle (fictive), qui appelle la comptabilité.',
    L:[
     ['« Bonjour, service fraude de la Banque Orvelle. Nous voyons des virements suspects sur le compte de votre entreprise, il faut agir maintenant. »',
      [['Je vais rappeler la banque au numéro de notre contrat, pas à un numéro donné pendant cet appel.', 2, 'Le numéro affiché et le nom annoncé peuvent être imités : on rappelle soi-même.'], ['Que dois-je faire ?', 0, 'Vous laissez l’appelant mener : c’est ce qu’il cherche.'], ['Je vous écoute, je verrai ensuite.', 1, 'Écouter n’engage à rien, mais ne donnez ni ne validez rien avant d’avoir rappelé.']]],
     ['« Pour bloquer ces virements, validez l’opération de {m} qui va s’afficher sur votre application. »',
      [['Je valide pour bloquer la fraude.', 0, 'Valider une opération, c’est l’autoriser : c’est exactement ce que veut l’escroc.'], ['Une banque ne fait jamais valider une opération pour en annuler une autre : je refuse.', 2, 'C’est la règle à retenir : on ne valide que ce qu’on a soi-même demandé.'], ['Je demande votre nom et votre numéro d’agent.', 1, 'Un escroc peut en inventer : cela ne remplace pas un rappel.']]],
     ['« Faites vite, chaque minute compte, l’argent est en train de partir. Donnez-moi au moins le code reçu par SMS. »',
      [['Je donne le code, puisqu’il faut faire vite.', 0, 'Un code reçu par SMS ne se donne à personne, même à quelqu’un qui dit être de la banque.'], ['Je raccroche, j’appelle la banque au numéro habituel, puis je préviens la direction.', 2, 'S’il y a vraiment une fraude, la banque la traitera par ce canal-là.'], ['Je rappelle le numéro qui s’est affiché sur mon téléphone.', 0, 'Le numéro affiché peut être imité : rappelez celui du contrat ou du site officiel.']]]
    ]},
   {t:'Le faux fournisseur', who:'la comptabilité de l’Imprimerie du Quai (fournisseur fictif)', ctx:'Vous payez les fournisseurs de Lumen Conseil (fictive). Un appel se présente comme la comptabilité de l’Imprimerie du Quai, un fournisseur habituel.',
    role:'Vous vous faites passer pour la comptabilité de l’Imprimerie du Quai (fictive), un fournisseur habituel.',
    L:[
     ['« Bonjour, c’est la comptabilité de l’Imprimerie du Quai. Nous changeons de banque : je vous envoie notre nouveau RIB. »',
      [['Parfait, envoyez-le, je mets à jour votre fiche.', 0, 'Un changement de RIB annoncé par un appel ou un email est la porte d’entrée de cette fraude.'], ['Je vérifierai en appelant votre contact habituel, au numéro de nos dossiers.', 2, 'On vérifie un changement de RIB par un canal déjà connu, jamais par celui de la demande.'], ['Envoyez-le avec un courrier signé.', 1, 'Un courrier peut être imité : le rappel sur un numéro connu reste nécessaire.']]],
     ['« La facture de {m} doit partir sur le nouveau compte avant {h}, sinon nous suspendons les livraisons. »',
      [['D’accord, je change le compte pour ce paiement.', 0, 'La menace sur les livraisons sert à vous presser.'], ['Aucun paiement vers un nouveau compte sans double validation interne.', 2, 'La règle vaut pour tous les fournisseurs, même les plus anciens.'], ['Je demande un peu plus de temps.', 1, 'Gagner du temps aide, mais il faut aussi vérifier la demande.']]],
     ['« Le numéro de vos dossiers n’est plus valable. Appelez plutôt celui que je vous donne. »',
      [['Je note ce nouveau numéro et je rappelle.', 0, 'Rappeler un numéro donné pendant l’appel, c’est rappeler l’escroc.'], ['Je n’utilise que le numéro déjà connu, ou celui du site officiel du fournisseur.', 2, 'C’est tout l’intérêt du contre-appel : un canal que l’appelant ne contrôle pas.'], ['Je demande à un collègue s’il connaît ce numéro.', 1, 'Bon réflexe d’en parler, mais ne rappelez que le numéro déjà connu.']]]
    ]}
  ],
  M:['48 500 euros', '37 200 euros', '59 900 euros'], H:['16 h', '15 h 30', 'midi']
 },
 get en(){ const x = CY.ENG && CY.ENG.fraude; return x && x.T || this.fr; }
};
const g = k => T[L()][k];
/* état : mode (start, solo, caller, target), partie lue dans le code, réplique en cours, réponses */
let G = {mode: 'start', p: null, k: 0, picks: [], done: false};
const scn = () => g('S')[G.p.sc];
const fill = s => s.replace('{m}', g('M')[G.p.v]).replace('{h}', g('H')[G.p.v]);
const max = () => scn().L.length * 2;
const score = () => G.picks.reduce((t, x, k) => t + scn().L[k][1][x][1], 0);
function view(){
  return CY.gpage('jeu-fraude', g('title'), g('rule'), `<div class="wrap game-wrap"><div id="fd" class="fd-game"></div><p class="sr" id="fd-live" aria-live="polite" aria-atomic="true"></p><p class="note">${g('fict')}</p></div>`);
}
const ges = () => `<h3 class="fd-h">${g('gesT')}</h3><ol class="fd-ges">${g('ges').map(x => `<li>${x}</li>`).join('')}</ol>`;
function render(focus){
  const box = $('#fd'); if (!box) return;
  let h = '';
  if (G.mode === 'start') h = `<div class="panelbox fd-start"><h2 class="fd-h" tabindex="-1">${g('start')}</h2><div class="btns"><button type="button" data-m="solo">${g('solo')}</button><button type="button" class="alt" data-m="caller">${g('caller')}</button><button type="button" class="alt" data-m="target">${g('target')}</button></div><p class="note">${g('duoNote')}</p></div>`;
  else if (G.mode === 'target' && !G.p) h = `<form class="panelbox fd-code" id="fd-form"><label for="fd-in">${g('codeIn')}</label><input id="fd-in" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="fd-err"><button type="submit">${g('codeGo')}</button><p class="fd-err" id="fd-err" role="alert"></p></form>${back()}`;
  else if (G.mode === 'caller') h = caller();
  else h = G.done ? end() : step();
  box.innerHTML = h;
  if (focus){ const f = box.querySelector(focus); if (f) f.focus({preventScroll: true}); }
}
const back = () => `<p><button type="button" class="ghost" data-m="start">${g('other')}</button></p>`;
function caller(){
  const S = scn(), n = S.L.length, k = Math.min(G.k, n);
  return `<div class="panelbox fd-caller"><p class="fd-codebox">${g('codeIs')} <b class="mono" id="fd-code">${G.p.code}</b></p><p>${g('codeSay')}</p>
  <p class="fd-warn"><strong>${g('callerWarn')}</strong></p><p><span class="muted">${g('callerCtx')}${CY.t('sep')}</span>${S.role}</p>
  ${k < n ? `<h2 class="fd-h" id="fd-lh" tabindex="-1">${g('line')(k + 1, n)}</h2><blockquote class="fd-line">${fill(S.L[k][0])}</blockquote><div class="btns"><button type="button" id="fd-next-line">${g('nextLine')}</button><button type="button" class="alt" id="fd-new">${g('newCode')}</button></div>`
    : `<h2 class="fd-h" id="fd-lh" tabindex="-1">${g('endScript')}</h2>${ges()}<div class="btns"><button type="button" id="fd-new">${g('newCode')}</button></div>`}</div>${back()}`;
}
function step(){
  const S = scn(), n = S.L.length, [line, ch] = S.L[G.k], p = G.picks[G.k], ans = p != null;
  return `<div class="panelbox fd-step"><p class="fd-ctx">${S.ctx}</p><h2 class="fd-h" id="fd-sh" tabindex="-1">${G.mode === 'solo' ? g('line')(G.k + 1, n) : g('listen')(G.k + 1, n)}</h2>
  ${G.mode === 'solo' ? `<p class="muted">${g('says')} ${S.who}</p><blockquote class="fd-line">${fill(line)}</blockquote>` : ''}
  <div class="fd-ch" role="group" aria-label="${g('you')}">${ch.map(([x, v], i) => `<button type="button" class="alt fd-b${ans ? (i === p ? ' picked' : '') + ' n' + v : ''}" data-i="${i}"${ans ? ' disabled' : ''}>${fill(x)}</button>`).join('')}</div>
  ${ans ? `<div class="fb fd-fb n${ch[p][1]}"><p><strong>${g('N')[ch[p][1]]}</strong></p><p>${ch[p][2]}</p>${ch[p][1] < 2 ? `<p><strong>${g('N')[2]}${CY.t('sep')}</strong>${fill(ch.find(c => c[1] === 2)[0])}</p>` : ''}<button type="button" id="fd-next">${G.k + 1 < n ? g('next') : g('see')}</button></div>` : ''}</div>${back()}`;
}
function end(){
  const S = scn(), s = score(), m = max();
  return `<div class="result"><div class="big">${s} / ${m}</div><div>${g('res')(s, m)} ${s === m ? g('all') : g('some')}</div></div>
  <h2 class="fd-h" id="fd-eh" tabindex="-1">${g('rec')}</h2><ol class="fd-rec">${S.L.map(([, ch], k) => { const c = ch[G.picks[k]]; return `<li class="n${c[1]}"><span>${g('N')[c[1]]}</span>${fill(c[0])}</li>`; }).join('')}</ol>
  ${ges()}<div class="btns"><button type="button" id="fd-again">${g('again')}</button><button type="button" class="alt" data-m="start">${g('other')}</button><a class="btn alt" href="#article-fraude-president-deepfake">${g('more')}</a></div>`;
}
function start(m){
  G = {mode: m, p: m === 'target' ? null : read(make()), k: 0, picks: [], done: false};
  render(m === 'start' ? '.fd-h' : m === 'target' ? '#fd-in' : m === 'caller' ? '#fd-lh' : '#fd-sh');
}
function init(){
  const box = $('#fd');
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-m]'); if (m){ start(m.dataset.m); return; }
    const b = e.target.closest('.fd-b');
    if (b && !b.disabled && G.p && !G.done){
      const i = +b.dataset.i; G.picks[G.k] = i; render('#fd-next');
      const live = $('#fd-live'); if (live) live.textContent = g('N')[scn().L[G.k][1][i][1]];
      return;
    }
    if (e.target.closest('#fd-next')){
      if (G.k + 1 < scn().L.length){ G.k++; render('#fd-sh'); }
      else { G.done = true; render('#fd-eh'); const s = score(); CY.gend({s, n: max(), msg: g('res')(s, max()), again: '#fd-again'}); }
      return;
    }
    if (e.target.closest('#fd-next-line')){ G.k++; render('#fd-lh'); return; }
    if (e.target.closest('#fd-new')){ start('caller'); return; }
    if (e.target.closest('#fd-again')){ const p = G.p, md = G.mode; G = {mode: md, p: md === 'target' ? p : read(make()), k: 0, picks: [], done: false}; render('#fd-sh'); }
  });
  box.addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#fd-in'), p = read(inp.value), err = $('#fd-err');
    if (!p){ err.textContent = g('codeBad'); inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
    G.p = p; render('#fd-sh');
  });
  render(false);
}
CY.route('jeu-fraude', view, init);
/* pour les tests : lecture du code et scénario, création d'un code */
CY.FRAUDE = {read, make, A, scenario: c => { const p = read(c); return p && {sc: p.sc, v: p.v, t: T[L()].S[p.sc].t, first: T[L()].S[p.sc].L[0][0].replace('{m}', T[L()].M[p.v])}; }};
})();

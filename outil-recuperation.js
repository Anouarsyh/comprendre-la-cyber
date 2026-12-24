/* Outil « Mon plan de récupération de comptes » (#outil-recuperation), lot F6, pour débutants. Gabarit unique : v2/outil.js ;
   styles : v2/outils-perso.css. Une liste à remplir et à imprimer, préparée AVANT d'en avoir besoin : quels comptes, quel moyen
   de récupération, où sont rangés les codes de secours, double authentification, second moyen, personne de confiance,
   héritage numérique. L'outil n'enregistre AUCUN secret : ni mot de passe, ni code, ni adresse, ni numéro, ni identifiant ;
   seulement un nom de compte choisi par l'utilisateur (refusé s'il ressemble à une adresse ou à un numéro) et des cases à cocher.
   Rien n'est enregistré, sauf si l'utilisateur coche « Garder ce plan » (clé cyber-recup, lecture validée) ; « Effacer le plan »
   la supprime. Relecture : equipe-amelioration/refonte-2026-12-23/ciso-f6.md. Contrôles : qa/f6-check.mjs. */
(() => {
if (!window.CY) return;
const {$, esc, store} = CY;
const KEY = 'cyber-recup', MAXA = 8;
/* par compte : moyen de récupération, rangement des codes de secours, double authentification, second moyen (valeurs fermées) */
const F = {rec: ['mail', 'tel', 'non', '?'], codes: ['gest', 'papier', 'non', '?'], mfa: ['oui', 'non', '?'], alt: ['oui', 'non', '?']};
const OK = {rec: ['mail', 'tel'], codes: ['gest', 'papier'], mfa: ['oui'], alt: ['oui']};
const TX = {
 fr: {
  T: 'Mon plan de récupération de comptes',
  L: 'Préparez maintenant, à tête reposée, de quoi reprendre la main sur vos comptes importants le jour où l’un d’eux est piraté ou perdu. Une liste à cocher et à imprimer, sans aucun secret.',
  never: 'Ni mot de passe, ni code, ni adresse, ni numéro ici : ce plan ne garde que des noms de comptes et des cases cochées. Vos codes de secours restent dans votre gestionnaire ou sur papier, chez vous.',
  acc: 'Vos comptes importants', accH: 'Commencez par votre messagerie : elle sert à réinitialiser les autres comptes.',
  name: n => `Nom du compte ${n}`, namePh: 'Ex. : messagerie perso, banque, réseau social', nameBad: 'Cela ressemble à une adresse ou à un numéro : un simple nom suffit (ex. « messagerie perso »). Ce nom n’a pas été gardé.',
  first: 'Messagerie principale',
  f: {rec: 'Moyen de récupération', codes: 'Codes de secours', mfa: 'Double authentification', alt: 'Second moyen de connexion (deuxième appareil ou clé de sécurité)'},
  o: {rec: {mail: 'Une autre adresse à moi, à jour', tel: 'Un numéro à moi, à jour', non: 'Aucun', '?': 'Je ne sais pas'}, codes: {gest: 'Rangés dans mon gestionnaire', papier: 'Imprimés, rangés chez moi', non: 'Pas de codes', '?': 'Je ne sais pas'}, mfa: {oui: 'Activée', non: 'Pas encore', '?': 'Je ne sais pas'}, alt: {oui: 'Oui', non: 'Non', '?': 'Je ne sais pas'}},
  add: 'Ajouter un compte', del: n => `Retirer le compte ${n}`, max: 'Huit comptes au plus : gardez les plus importants.',
  gen: 'Pour tous vos comptes', trust: 'J’ai choisi une personne de confiance à prévenir si je perds l’accès à mes comptes', legacy: 'J’ai regardé ce que deviennent mes comptes si je ne peux plus y accéder (certains sites permettent de désigner un contact légataire)', hour: 'Je sais où trouver les gestes de la première heure en cas de piratage',
  keep: 'Garder ce plan dans ce navigateur', keepH: 'Facultatif. Sans cette case, rien n’est enregistré. Seuls les noms de comptes et les cases cochées seraient gardés, jamais un secret.', clear: 'Effacer le plan', cleared: 'Plan effacé.', print: 'Imprimer le plan',
  vNone: 'Aucun compte dans le plan', vNoneS: 'Ajoutez au moins votre messagerie principale.', vOk: 'Plan prêt', vOkS: 'Chaque compte a un moyen de récupération, des codes de secours rangés et la double authentification. Imprimez-le et gardez-le à l’abri.',
  vTodo: n => `${n} point${n > 1 ? 's' : ''} à régler`, vTodoS: (a, n) => `Sur ${a} compte${a > 1 ? 's' : ''} : ${n} point${n > 1 ? 's' : ''} sans réponse rassurante. Ils sont marqués « à régler » dans le plan ci-dessous.`,
  docT: 'Plan de récupération de comptes', docD: d => `Préparé le ${d}. À garder à l’abri, sur papier.`, todoW: 'à régler', okW: 'fait',
  docHour: 'En cas de piratage : suivez la fiche « Compte piraté : les 8 gestes dans l’ordre » du site (rubrique Lire, fiches mémo), ou la page « Ça m’arrive ».', docNever: 'Ce plan ne contient aucun mot de passe ni aucun code.',
  lim: ['Les options de récupération et d’héritage diffèrent d’un site à l’autre : vérifiez-les dans les réglages de sécurité de chaque compte.', 'Un numéro de téléphone de récupération peut être détourné (par exemple en cas de vol du téléphone) : une autre adresse à vous ou des codes de secours rangés à part restent utiles.', 'Ce plan ne vérifie rien sur vos comptes : il vous aide à faire le point, case par case.'],
  todo: [['Commencez par votre messagerie : moyen de récupération à jour, double authentification, codes de secours rangés.', '#fiche-double-authentification', 'Fiche mémo : double authentification'],
   ['Rangez les codes de secours dans votre gestionnaire ou sur papier chez vous, jamais dans ce plan ni dans un e-mail.', '#fiche-mots-de-passe', 'Fiche mémo : mots de passe et gestionnaire'],
   ['Gardez sous la main les gestes de la première heure.', '#fiche-compte-pirate', 'Fiche mémo : compte piraté, les 8 gestes']]
 },
 en: {
  T: 'My account recovery plan',
  L: 'Prepare now, calmly, what you need to take back control of your important accounts on the day one is hacked or lost. A checklist to tick and print, with no secrets in it.',
  never: 'No password, code, address or number here: this plan only keeps account names and ticked boxes. Your backup codes stay in your password manager or on paper, at home.',
  acc: 'Your important accounts', accH: 'Start with your email: it is used to reset your other accounts.',
  name: n => `Name of account ${n}`, namePh: 'E.g. personal email, bank, social network', nameBad: 'This looks like an address or a number: a plain name is enough (e.g. “personal email”). This name was not kept.',
  first: 'Main email account',
  f: {rec: 'Recovery method', codes: 'Backup codes', mfa: 'Two-step verification', alt: 'Second way to sign in (second device or security key)'},
  o: {rec: {mail: 'Another address of mine, up to date', tel: 'A number of mine, up to date', non: 'None', '?': 'I don’t know'}, codes: {gest: 'Kept in my password manager', papier: 'Printed, kept at home', non: 'No codes', '?': 'I don’t know'}, mfa: {oui: 'Turned on', non: 'Not yet', '?': 'I don’t know'}, alt: {oui: 'Yes', non: 'No', '?': 'I don’t know'}},
  add: 'Add an account', del: n => `Remove account ${n}`, max: 'Eight accounts at most: keep the most important ones.',
  gen: 'For all your accounts', trust: 'I have chosen a trusted person to tell if I lose access to my accounts', legacy: 'I have looked at what happens to my accounts if I can no longer access them (some sites let you name a legacy contact)', hour: 'I know where to find the first-hour steps if I am hacked',
  keep: 'Keep this plan in this browser', keepH: 'Optional. Without this box, nothing is saved. Only the account names and ticked boxes would be kept, never a secret.', clear: 'Clear the plan', cleared: 'Plan cleared.', print: 'Print the plan',
  vNone: 'No account in the plan', vNoneS: 'Add at least your main email account.', vOk: 'Plan ready', vOkS: 'Each account has a recovery method, backup codes put away and two-step verification. Print it and keep it safe.',
  vTodo: n => `${n} point${n === 1 ? '' : 's'} to fix`, vTodoS: (a, n) => `Across ${a} account${a === 1 ? '' : 's'}: ${n} point${n === 1 ? '' : 's'} without a reassuring answer. They are marked “to fix” in the plan below.`,
  docT: 'Account recovery plan', docD: d => `Prepared on ${d}. Keep it safe, on paper.`, todoW: 'to fix', okW: 'done',
  docHour: 'If you are hacked: follow the site’s cheat sheet “Hacked account: the 8 steps in order” (Read section, cheat sheets), or the “It’s happening to me” page.', docNever: 'This plan contains no password and no code.',
  lim: ['Recovery and legacy options differ from one site to another: check them in each account’s security settings.', 'A recovery phone number can be hijacked (for example if the phone is stolen): another address of yours, or backup codes kept apart, remain useful.', 'This plan checks nothing on your accounts: it helps you take stock, box by box.'],
  todo: [['Start with your email: an up-to-date recovery method, two-step verification, backup codes put away.', '#fiche-double-authentification', 'Cheat sheet: two-step verification'],
   ['Keep backup codes in your password manager or on paper at home, never in this plan or in an email.', '#fiche-mots-de-passe', 'Cheat sheet: passwords and managers'],
   ['Keep the first-hour steps to hand.', '#fiche-compte-pirate', 'Cheat sheet: hacked account, the 8 steps']]
 }
};
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const x = k => TX[L()][k];
/* un nom de compte ne doit jamais être un identifiant : refusé s'il contient @, une suite de 6 chiffres ou plus, ou une adresse web */
const looksSecret = n => /@|\d[\d\s.\-]{5,}\d|https?:|www\.|\.(com|fr|net|org)\b/i.test(n);
const cleanName = n => typeof n === 'string' ? n.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40) : '';
const row = (n = '') => ({n, rec: '?', codes: '?', mfa: '?', alt: '?'});
/* lecture validée de la clé : valeurs fermées seulement, noms nettoyés et refusés s'ils ressemblent à un identifiant */
function read(){
  const o = store.get(KEY, null); if (!o || typeof o !== 'object' || o.v !== 1 || !Array.isArray(o.acc)) return null;
  const acc = o.acc.slice(0, MAXA).filter(a => a && typeof a === 'object').map(a => {
    const r = row(); const n = cleanName(a.n); r.n = looksSecret(n) ? '' : n;
    Object.keys(F).forEach(k => { if (F[k].includes(a[k])) r[k] = a[k]; }); return r; });
  return {acc: acc.length ? acc : [row()], trust: o.trust === true, legacy: o.legacy === true, hour: o.hour === true};
}
let P = null, KEEP = false;
const fresh = () => ({acc: [row(x('first'))], trust: false, legacy: false, hour: false});
const save = () => { if (KEEP) store.set(KEY, {v: 1, acc: P.acc.map(a => ({n: a.n, rec: a.rec, codes: a.codes, mfa: a.mfa, alt: a.alt})), trust: P.trust, legacy: P.legacy, hour: P.hour}); };
/* points à régler : chaque champ d'un compte nommé sans réponse rassurante (le second moyen est un plus, compté aussi) */
function compute(p = P){
  const named = p.acc.filter(a => a.n);
  const todo = named.reduce((t, a) => t + Object.keys(F).filter(k => !OK[k].includes(a[k])).length, 0) + ['trust', 'hour'].filter(k => !p[k]).length;
  return {accounts: named.length, todo};
}
const sel = (i, k, v) => `<label class="c-rc-f">${x('f')[k]}<select data-i="${i}" data-k="${k}">${F[k].map(o => `<option value="${o}"${o === v ? ' selected' : ''}>${x('o')[k][o]}</option>`).join('')}</select></label>`;
const accHTML = () => P.acc.map((a, i) => `<li class="c-rc-a"><fieldset><legend class="sr">${x('name')(i + 1)}</legend>
  <div class="c-rc-top"><label class="c-rc-f c-rc-nm">${x('name')(i + 1)}<input type="text" data-i="${i}" data-k="n" maxlength="40" autocomplete="off" spellcheck="false" value="${esc(a.n)}" placeholder="${x('namePh')}" aria-describedby="rc-never"${i === 0 ? ' data-t6-main' : ''}></label>${P.acc.length > 1 ? `<button type="button" class="ghost c-rc-del" data-del="${i}" aria-label="${esc(x('del')(i + 1))}">✕</button>` : ''}</div>
  <p class="c-rc-bad" id="rc-bad-${i}" hidden>${x('nameBad')}</p>
  <div class="c-rc-g">${Object.keys(F).map(k => sel(i, k, a[k])).join('')}</div></fieldset></li>`).join('');
function view(){
  const s = read(); KEEP = !!s; P = s || P || fresh();
  return CY.tpage('outil-recuperation', x('T'), x('L'), [
  `<ul>${x('lim').map(l => `<li>${l}</li>`).join('')}</ul>`,
  `<div class="c-rc" id="rc">
   <p class="c-rc-never" id="rc-never"><b>${x('never')}</b></p>
   <h3>${x('acc')}</h3><p class="note">${x('accH')}</p>
   <ol class="c-rc-list" id="rc-list">${accHTML()}</ol>
   <div class="btns"><button type="button" class="alt" id="rc-add">${x('add')}</button></div><p class="note" id="rc-max" hidden>${x('max')}</p>
   <h3>${x('gen')}</h3>
   ${['trust', 'legacy', 'hour'].map(k => `<label class="chk c-rc-chk"><input type="checkbox" data-g="${k}"${P[k] ? ' checked' : ''}> ${x(k)}</label>`).join('')}
   <div class="c-rc-keep"><label class="chk"><input type="checkbox" id="rc-keep"${KEEP ? ' checked' : ''} aria-describedby="rc-keep-h"> ${x('keep')}</label><p class="note" id="rc-keep-h">${x('keepH')}</p>
   <div class="btns"><button type="button" class="alt" id="rc-clear">${x('clear')}</button></div><p class="note" id="rc-st" role="status"></p></div>
  </div>`,
  '',
  `<div class="c-rc-doc" id="rc-doc"></div><div class="btns"><button type="button" class="alt" id="rc-print">${x('print')}</button></div>`,
  ''], {todo: x('todo')});
}
function doc(){
  const d = new Date().toLocaleDateString(L() === 'en' ? 'en-GB' : 'fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});
  const mark = ok => `<span class="c-rc-m ${ok ? 'c-rc-ok' : 'c-rc-to'}">${ok ? '✓ ' + x('okW') : '! ' + x('todoW')}</span>`;
  return `<p class="c-rc-dt">${x('docT')}</p><p class="note">${x('docD')(d)} ${x('docNever')}</p>
   <ol class="c-rc-dl">${P.acc.filter(a => a.n).map(a => `<li><b>${esc(a.n)}</b><ul>${Object.keys(F).map(k => `<li>${x('f')[k]} : ${esc(x('o')[k][a[k]])} ${mark(OK[k].includes(a[k]))}</li>`).join('')}</ul></li>`).join('')}</ol>
   <ul class="c-rc-dg">${['trust', 'legacy', 'hour'].map(k => `<li>${x(k)} ${mark(P[k])}</li>`).join('')}</ul><p>${x('docHour')}</p>`;
}
function draw(){
  if (!$('#rc')) return;
  const r = compute();
  $('#rc-doc').innerHTML = doc();
  /* pas de verdict avant la première réponse (règle du lot 0) */
  const used = P.trust || P.legacy || P.hour || P.acc.some(a => Object.keys(F).some(k => a[k] !== '?'));
  CY.tstate(r.accounts && used ? 'ok' : 'vide');
  if (!r.accounts) CY.tverdict('vide', x('vNone'), x('vNoneS'));
  else if (!used) CY.tverdict('vide');
  else if (!r.todo) CY.tverdict('ok', x('vOk'), x('vOkS'));
  else CY.tverdict('warn', x('vTodo')(r.todo), x('vTodoS')(r.accounts, r.todo));
  $('#rc-add').disabled = P.acc.length >= MAXA; $('#rc-max').hidden = P.acc.length < MAXA;
}
const redraw = () => { $('#rc-list').innerHTML = accHTML(); draw(); };
function init(){
  const box = $('#rc'); if (!box) return;
  box.addEventListener('input', e => {
    const t = e.target; if (t.dataset.k !== 'n') return;
    const i = +t.dataset.i, n = cleanName(t.value), bad = looksSecret(n);
    P.acc[i].n = bad ? '' : n; $('#rc-bad-' + i).hidden = !bad; CY.tpField(t, 'rc-bad-' + i, bad);
    save(); draw();
  });
  box.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.k && t.dataset.k !== 'n'){ const k = t.dataset.k; if (F[k].includes(t.value)) P.acc[+t.dataset.i][k] = t.value; }
    else if (t.dataset.g){ P[t.dataset.g] = t.checked; }
    else if (t.id === 'rc-keep'){ KEEP = t.checked; if (!KEEP){ try { localStorage.removeItem(KEY); } catch(err){} } }
    else return;
    save(); draw();
  });
  box.addEventListener('click', e => {
    const d = e.target.closest('[data-del]');
    if (d){ P.acc.splice(+d.dataset.del, 1); save(); redraw(); const f = box.querySelector('[data-k="n"]'); if (f) f.focus(); }
    else if (e.target.id === 'rc-add' && P.acc.length < MAXA){ P.acc.push(row()); save(); redraw(); const l = box.querySelectorAll('[data-k="n"]'); l[l.length - 1].focus(); }
    else if (e.target.id === 'rc-clear'){
      P = fresh(); KEEP = false; try { localStorage.removeItem(KEY); } catch(err){}
      box.querySelectorAll('[data-g]').forEach(c => { c.checked = false; }); $('#rc-keep').checked = false;
      redraw(); $('#rc-st').textContent = x('cleared');
    }
  });
  $('#rc-print').addEventListener('click', () => { if (typeof window.print === 'function') window.print(); });
  draw();
}
CY.route('outil-recuperation', view, init);
CY.RECUP = {compute, looksSecret, read, KEY, F};
})();

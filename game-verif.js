/* =========================================================
   Jeu pédagogique : vérifier avant d'agir.
   Un SMS « de la banque », un appel « de la direction », une visio un peu
   floue ou un email de fournisseur demandent un virement, un code ou un
   changement de RIB. Le joueur choisit : exécuter, rappeler sur un numéro
   déjà connu, demander une double validation, ou signaler.
   Deux niveaux (Vie perso, Travail), huit scénarios tirés parmi seize.
   Ajouts du 24 décembre 2026 (relus par le CISO de l’équipe) : faux livreur et faux technicien
   (Vie perso), faux conseiller de la banque de l’entreprise et dirigeante sur messagerie (Travail).
   Le score récompense la bonne procédure de vérification, pas le flair :
   vérifier une demande légitime rapporte quand même des points.
   Moteur « carte + choix + explication » repris de game-ia.js (mêmes styles,
   game-ia.css). Tout est fictif : personnes, marques, domaines réservés
   (.example), aucun numéro de téléphone. Rien n'est envoyé : record local.
   ========================================================= */
{
const {$, esc, store} = CY;
const L = () => CY.LANG;
const BK = 'cyber-verifier-record';
const N8 = 8;   /* huit scénarios par partie ; lot F7 : une partie « Rejouer mes erreurs » en compte moins (N) */
let N = N8, again = false;
const sv = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
/* canaux du message, et icônes des quatre décisions (24 × 24, trait seul, comme le reste du site) */
const CI = {
  sms:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  call:'<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
  video:'<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
  email:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  chat:'<path d="M4 4.5h16v11.5h-8.5L6.5 20v-4H4z"/>',
  app:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="m9.5 12 2 2 3.5-4"/>',
  popup:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18M12 11.5v3.5M12 17.5v.01"/>'
};
const DI = {
  run:'<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
  call:'<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/><path d="M14.5 3.5a6 6 0 0 1 6 6"/>',
  dual:'<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9.5" r="2.5"/><path d="M3 19.5a5.5 5.5 0 0 1 11 0M14 19.5a4 4 0 0 1 7.5-1.5"/>',
  report:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
};
const ORDER = ['run', 'call', 'dual', 'report'];

/* Seize scénarios par niveau et par langue, dans le même ordre dans les deux langues :
   une partie en cours survit à un changement de langue.
   ch : canal ; from : expéditeur tel qu'il s'affiche ; m : le message ; a : meilleure décision ;
   ok : décisions prudentes qui rapportent une partie des points ; leg : demande légitime.
   Lot F7 : scénarios et textes dans game-verif-fr.js et game-verif-en.js (une seule langue chargée). */
const VX = l => (CY.VFX && (CY.VFX[l] || CY.VFX.fr)) || {S: {perso: [], travail: []}, T: {}};
const S = new Proxy({}, {get: (o, l) => VX(l).S});
const T = new Proxy({}, {get: (o, l) => VX(l).T});
const g = k => T[L()][k];
const sep = () => L() === 'fr' ? ' : ' : ': ';

/* résultat d'un choix : good (meilleure procédure), mid (prudent, accepté) ou ko */
const grade = (pick, s) => pick === s.a ? 'good' : s.ok.includes(pick) ? 'mid' : 'ko';
const BASE = {good:100, mid:50, ko:0};
const bonusOf = streak => 20 * Math.min(Math.max(streak - 1, 0), 5);

/* état : niveau, ordre des huit scénarios tirés, choix et points de chaque manche */
let mode = 'perso', order = [], picks = [], gains = [], idx = 0, newBest = false;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* tirage équilibré : deux demandes légitimes, au moins un scénario de chaque autre procédure, le reste au hasard */
function draw8(){
  const D = S[L()][mode], ids = D.map((_, i) => i);
  const by = f => shuffle(ids.filter(i => f(D[i])));
  const pick = [...by(s => s.leg).slice(0, 2)];
  ['call', 'report', 'dual'].forEach(k => { const c = by(s => !s.leg && s.a === k && !pick.includes(D.indexOf(s)))[0]; if (c != null && !pick.includes(c)) pick.push(c); });
  shuffle(ids.filter(i => !pick.includes(i))).forEach(i => { if (pick.length < N8) pick.push(i); });
  return shuffle(pick);
}
function reset(m){ if (m) mode = m; N = N8; again = false; order = draw8(); picks = []; gains = []; idx = 0; newBest = false; }
/* lot F7 : rejouer seulement les scénarios où la meilleure procédure n'a pas été choisie (score hors record) */
function replayErrs(list){ if (!list.length) return; order = list; N = list.length; again = true; picks = []; gains = []; idx = 0; newBest = false; render('round'); }
const Sc = i => S[L()][mode][order[i]];
const total = () => gains.reduce((s, x) => s + x, 0);
const streakAt = k => { let s = 0; for (let i = 0; i <= k; i++) s = picks[i] === Sc(i).a ? s + 1 : 0; return s; };
const bestStreak = () => { let s = 0, m = 0; picks.forEach((p, i) => { s = p === Sc(i).a ? s + 1 : 0; m = Math.max(m, s); }); return m; };
/* record par niveau : {perso: n, travail: n} */
const records = () => { const r = store.get(BK, {}); return r && typeof r === 'object' ? r : {}; };
const best = () => { const b = +records()[mode]; return Number.isFinite(b) && b > 0 ? Math.floor(b) : 0; };
const nf = n => g('pts')(n);
const verdict = (p, s) => { const gr = grade(p, s); return gr === 'good' ? g('V').good : gr === 'mid' ? g('V').mid : p === 'run' ? g('V').ko_run : g('V').ko; };
const nature = s => s.leg ? g('legit') : g('fraud');

function view(){
  return CY.gpage('jeu-verifier', g('title'), g('lead'), `<div class="wrap game-wrap">
  <div class="vf-mode" role="group" aria-label="${g('modeL')}">${['perso', 'travail'].map(m => `<button type="button" class="alt" data-mode="${m}" aria-pressed="${m === mode}">${g('modes')[m]}</button>`).join('')}</div>
  <p class="note vf-mode-d" id="vf-mode-d">${g('modeD')[mode]}</p>
  <div id="vf" class="ia-game vf-game"></div><p class="sr" id="vf-live" aria-live="polite" aria-atomic="true"></p><p class="note">${g('fict')}</p></div>`);
}
function hud(){
  const st = picks.length ? streakAt(picks.length - 1) : 0, b = best();
  return `<div class="ia-hud"><span class="ia-hud-r">${g('round')(Math.min(idx + 1, N), N)}</span><span class="ia-hud-s">${g('score')}${sep()}<b>${nf(total())}</b></span><span class="ia-hud-k${st > 1 ? ' hot' : ''}" data-s="${st}">${g('streak')}${sep()}<b>×${st}</b></span><span class="ia-hud-b">${g('best')}${sep()}${b ? nf(b) : g('none')}</span></div>`;
}
function card(s, done){
  return `<article class="ia-card vf-card vf-${s.ch}" aria-labelledby="vf-t">
   <div class="vf-top">${sv(CI[s.ch])}<span class="vf-ch">${g('ch')[s.ch]}</span><span class="vf-from">${esc(s.from)}</span></div>
   <div class="vf-body"><h2 class="ia-t" id="vf-t" tabindex="-1">${esc(s.t)}</h2>
    <div class="vf-msg">${s.m.map(x => `<p>${esc(x)}</p>`).join('')}</div>
    ${done ? `<p class="vf-nat"><span class="ia-chip ${s.leg ? 'r-ok' : 'r-inject'}">${nature(s)}</span></p>` : ''}
   </div></article>`;
}
function decisions(s, done){
  const p = picks[idx];
  return `<div class="ia-dec vf-dec" role="group" aria-labelledby="vf-dec-h"><h3 class="sr" id="vf-dec-h">${g('dec')}</h3>${ORDER.map((k, i) => {
    const A = g('A')[k], tag = !done ? '' : k === s.a ? g('bestA') : k === p ? g('yours') : '';
    const st = !done ? '' : (k === s.a ? ' best' : '') + (k === p ? ' picked' : '');
    return `<button type="button" class="ia-b vf-b vf-${k}${st}" data-a="${k}" aria-keyshortcuts="${i + 1}"${done ? ' disabled' : ''}><kbd aria-hidden="true">${i + 1}</kbd>${sv(DI[k])}<span class="ia-b-t"><b>${A[0]}</b><small>${A[1]}</small></span>${tag ? `<span class="ia-b-tag">${tag}</span>` : ''}</button>`;
  }).join('')}</div>${done ? '' : `<p class="ia-keys small muted">${g('keys')}</p>`}`;
}
function feedback(s){
  const p = picks[idx], gr = grade(p, s), gain = gains[idx], bon = gr === 'good' ? bonusOf(streakAt(idx)) : 0, last = idx + 1 >= N;
  return `<div class="fb ia-fb ${gr}"><p class="ia-fb-h"><strong>${verdict(p, s)}</strong><span class="ia-gain">${g('gain')(gain)}${bon ? ` <small>(${g('bonus')(bon)})</small>` : ''}</span></p>
  <p class="ia-fb-r"><span>${g('bestIs')} <b>${g('A')[s.a][0]}</b></span></p>
  <p>${esc(s.why)}</p><p class="ia-les"><strong>${g('lesson')}</strong> ${esc(s.les)}</p>
  <button type="button" id="vf-next">${last ? g('end') : g('next')} <span class="arrow" aria-hidden="true">→</span></button></div>`;
}
function render(focus){
  const box = $('#vf'); if (!box) return;
  if (idx >= N) return summary(box, focus);
  const s = Sc(idx), done = picks.length > idx;
  box.innerHTML = `${hud()}<div class="prog"><div style="width:${(idx + (done ? 1 : 0)) / N * 100}%"></div></div>
  ${card(s, done)}${decisions(s, done)}<div id="vf-fb">${done ? feedback(s) : ''}</div>`;
  if (focus === 'round') box.querySelector('.vf-card').classList.add('ia-in');
  if (focus === 'next'){ const n = $('#vf-next'); if (n) n.focus(); }
  else if (focus) $('#vf-t').focus();
}
function summary(box, focus){
  const n = N, sc = total(), good = picks.filter((p, i) => p === Sc(i).a).length, b = best();
  const m = good === n ? g('perfect') : good >= 6 ? g('good') : good >= 4 ? g('mid') : g('low');
  const miss = picks.map((p, i) => [p, Sc(i)]).filter(([p, s]) => p !== s.a);
  const lbl = {good:g('okL'), mid:g('midL'), ko:g('koL')}, mark = {good:'✓', mid:'~', ko:'✗'};
  const other = mode === 'perso' ? 'travail' : 'perso';
  box.innerHTML = `<div class="result ia-res"><div class="big">${nf(sc)}</div><div>${g('resGood')(good, n)} · ${g('resStreak')(bestStreak())}<br>${m}${newBest ? `<br><strong class="ia-new">${g('newBest')}</strong>` : ''}<br><span class="muted small">${g('best')}${sep()}${nf(b)}</span></div></div>
  <h2 class="ia-sum-h" id="vf-sum" tabindex="-1">${g('sumT')}</h2>
  ${miss.length ? `<p class="muted">${g('sumL')}</p><ol class="ia-sum">${miss.map(([p, s]) => { const gr = grade(p, s); return `<li class="${gr}"><span class="ia-st">${mark[gr]} ${lbl[gr]}</span><b>${esc(s.t)}</b><span class="ia-sum-d"><span class="ia-chip ${s.leg ? 'r-ok' : 'r-inject'}">${nature(s)}</span> ${g('yours')}${sep()}${g('A')[p][0]} · ${g('bestA')}${sep()}<b>${g('A')[s.a][0]}</b></span><span class="ia-sum-l">${esc(s.les)}</span></li>`; }).join('')}</ol>`
    : `<p class="muted">${g('sumAll')}</p><ul class="ia-ref">${g('reflexes').map(x => `<li>${sv('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>')}${x}</li>`).join('')}</ul>`}
  <h3 class="ia-recap-h">${g('recapT')}</h3><ol class="ia-recap">${picks.map((p, i) => { const s = Sc(i), gr = grade(p, s); return `<li class="${gr}"><span class="ia-st">${mark[gr]} <span class="sr">${lbl[gr]}${sep()}</span></span>${esc(s.t)}<span class="ia-recap-p">${nf(gains[i])}</span></li>`; }).join('')}</ol>
  <div class="btns" style="margin-top:20px"><button type="button" id="vf-again">${g('again')}</button><button type="button" class="alt" id="vf-other" data-mode="${other}">${g('toOther')[mode]}</button><a class="btn alt" href="#article-fraude-president-deepfake">${g('more')}</a><a class="btn alt" href="#article-faux-conseiller-bancaire">${g('more2')}</a></div>
  <p class="note">${g('src')}</p>`;
  const er = order.filter((o, i) => picks[i] !== Sc(i).a);
  CY.gend({s: nf(sc), msg: `${g('resGood')(good, n)}. ${m}`, again: '#vf-again', errs: er.length, replay: () => replayErrs(er)});
  if (focus) $('#vf-sum').focus();
}
function decide(a){
  if (idx >= N || picks.length > idx || !ORDER.includes(a)) return;
  const s = Sc(idx); picks.push(a);
  const gr = grade(a, s), gain = BASE[gr] + (gr === 'good' ? bonusOf(streakAt(idx)) : 0);
  gains.push(gain);
  render('next');
  const live = $('#vf-live');
  if (live) live.textContent = g('live')(verdict(a, s), g('gain')(gain), g('A')[s.a][0], nature(s));
  const k = document.querySelector('.ia-hud-k.hot'); if (k && gr === 'good') k.classList.add('bump');
}
function next(){
  idx++;
  const live = $('#vf-live'); if (live) live.textContent = '';
  if (idx >= N){ const sc = total(), b = best(); newBest = !again && sc > b; if (newBest){ const r = records(); r[mode] = sc; store.set(BK, r); } render(true); return; }
  render('round');
}
function setMode(m){
  if (m !== 'perso' && m !== 'travail') return;
  reset(m);
  document.querySelectorAll('.vf-mode [data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  const d = $('#vf-mode-d'); if (d) d.textContent = g('modeD')[mode];
  const live = $('#vf-live'); if (live) live.textContent = '';
  render('round');
}
/* le routeur redessine la page au changement de langue : la partie en cours est gardée */
let prevRoute = '';
CY.hooks.push(h => { prevRoute = h; });
function init(){
  if (prevRoute !== 'jeu-verifier' || !order.length) reset();
  $('.vf-mode').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== mode) setMode(b.dataset.mode); });
  $('#vf').addEventListener('click', e => {
    if (e.target.closest('#vf-again')){ reset(); render('round'); return; }
    const o = e.target.closest('#vf-other'); if (o){ setMode(o.dataset.mode); return; }
    if (e.target.closest('#vf-next')){ next(); return; }
    const b = e.target.closest('.vf-b'); if (b && !b.disabled) decide(b.dataset.a);
  });
  render(false);
}
/* touches 1 à 4 : une décision, partout sur la page, sauf pendant une saisie ou dans un menu ou une fenêtre */
document.addEventListener('keydown', e => {
  if (!$('#vf') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const i = ['1', '2', '3', '4'].indexOf(e.key); if (i < 0) return;
  const tg = e.target;
  if (tg && tg.closest && tg.closest('input, textarea, select, [contenteditable], [role=dialog], [role=menu], .srch')) return;
  if (idx >= N || picks.length > idx) return;
  e.preventDefault(); decide(ORDER[i]);
});
CY.route('jeu-verifier', view, init);
}

/* =========================================================
   Jeu de réflexion « Cellule de crise » (route jeu-crise, chargé seulement sur cette route ; textes dans game-crise-fr.js
   ou game-crise-en.js, une seule langue chargée). Gestion au tour par tour d'un incident de rançongiciel fictif dans une PME
   fictive (Transports Belvent) : sept heures, une décision par heure parmi trois cartes, conséquences immédiates, propagation
   sur le plan des systèmes, événements selon vos choix, trois jauges (Activité, Confiance, Preuves) et bilan expliqué qui
   reprend les bons réflexes. Situation simplifiée, à visée pédagogique ; relecture CISO :
   equipe-amelioration/refonte-2026-12-23/ciso-nouveaux-jeux.md. Record local cyber-crise (décrit sur Confidentialité).
   Cœur sans page (CY.CRISE.core) : make(aléa), choose(état, carte), score(état) — testé sans navigateur.
   ========================================================= */
(function(){
'use strict';
if (!window.CY) return;
const {$, store, esc} = CY;
const SK = 'cyber-crise', HOURS = 7;
const ORDER = ['postes', 'fichiers', 'erp', 'mail', 'nas', 'portail'], SYS = [...ORDER, 'offline'];
const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
/* effets de chaque carte, par heure : q = 2 bon réflexe, 1 partiel, 0 à éviter ; d = [Activité, Confiance, Preuves] ; f = effet sur l'état */
const EFF = [
 [{q: 2, d: [-5, 0, 5], f: S => { S.iso.add('postes'); S.contain = Math.max(S.contain, 1); }},
  {q: 1, d: [-20, 0, -25], f: S => { S.contain = 2; S.flags.off = 1; }},
  {q: 0, d: [-5, 0, -5], f: S => { S.flags.lax = 1; }}],
 [{q: 2, d: [0, 0, 0], f: S => { S.prot.add('nas'); S.prot.add('offline'); }},
  {q: 0, d: [0, 0, -5], f: S => { S.flags.badBackup = 1; if (S.contain < 2) lose(S, 'nas'); }},
  {q: 0, d: [0, 0, 0], f: S => { S.flags.plugged = 1; if (S.contain < 2) lose(S, 'offline'); else S.prot.add('nas'); }}],
 [{q: 2, d: [0, 0, 10]},
  {q: 0, d: [0, -10, -5], f: S => { S.flags.paid = 1; }},
  {q: 0, d: [0, -5, 0], f: S => { S.flags.talk = 1; }}],
 [{q: 2, d: [0, 5, 5], f: S => { S.flags.reported = 1; }},
  {q: 0, d: [0, -10, 0], f: S => { S.flags.late = 1; }},
  {q: 1, d: [0, 0, 5], f: S => { S.flags.expert = 1; }}],
 [{q: 2, d: [0, 15, 0]},
  {q: 0, d: [0, -15, 0], f: S => { S.flags.lie = 1; }},
  {q: 1, d: [0, -8, 0]}],
 [{q: 2, d: [0, 0, 0], f: S => { const off = !S.lost.has('offline'), nas = !S.lost.has('nas') && !S.flags.badBackup; S.A += off ? 35 : nas ? 25 : 8; S.flags.rest = off ? 'offline' : nas ? 'nas' : 'none'; restore(S); }},
  {q: 0, d: [15, 0, -5], f: S => { S.flags.reinfect = 1; }},
  {q: 1, d: [0, 0, 0], f: S => { const bad = S.lost.has('nas') || S.flags.badBackup; S.A += bad ? 0 : 18; S.flags.blind = bad ? 'bad' : 'ok'; if (!bad) restore(S); }}],
 [{q: 2, d: [0, 10, 0]},
  {q: 0, d: [0, -5, 0]},
  {q: 0, d: [0, -15, 0]}]
];
function lose(S, k){ S.inf.add(k); S.lost.add(k); S.prot.delete(k); S.ev.push(['lost', k]); }
function restore(S){ for (const k of SYS) if (S.inf.has(k) && !S.lost.has(k)){ S.inf.delete(k); S.rest.add(k); } S.iso.clear(); }
function make(rnd){
  rnd = rnd || Math.random;
  const ord = Array.from({length: HOURS}, () => { const a = [0, 1, 2]; for (let i = 2; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
  return {h: 0, A: 70, C: 70, P: 80, inf: new Set(['postes']), iso: new Set(), prot: new Set(), lost: new Set(), rest: new Set(), contain: 0, flags: {}, log: [], ev: [], ord, done: false};
}
/* propagation à la fin d'une heure : un système de plus tant que rien n'est contenu, un toutes les deux heures si c'est en partie */
function spread(S){
  if (S.contain >= 2 || (S.contain === 1 && !(S.h % 2))) return;
  const nx = ORDER.find(k => !S.inf.has(k) && !S.iso.has(k) && !S.prot.has(k));
  if (!nx) return;
  S.inf.add(nx); S.A -= 8; S.ev.push(['spread', nx]);
  if (nx === 'nas'){ S.lost.add('nas'); S.ev.push(['lost', 'nas']); }
}
/* une décision : effets, événements de fin d'heure, heure suivante */
function choose(S, i){
  if (S.done || !EFF[S.h] || !EFF[S.h][i]) return null;
  S.ev = [];
  const e = EFF[S.h][i], a0 = [S.A, S.C, S.P];
  S.A += e.d[0]; S.C += e.d[1]; S.P += e.d[2];
  if (e.f) e.f(S);
  spread(S);
  if (S.h === 0 && S.flags.lax) spread(S);
  if (S.h === 3 && S.flags.paid){ S.C -= 5; S.ev.push(['paid']); }
  if (S.h === 4 && S.flags.late){ S.C -= 10; S.ev.push(['press']); }
  if (S.h === 4){ S.contain = 2; S.ev.push(['experts']); }   /* les spécialistes trouvent le point d'entrée et stoppent la propagation */
  if (S.h === 5 && S.flags.lie){ S.C -= 15; S.ev.push(['leak']); }
  if (S.h === 5 && S.flags.reinfect){ S.A -= 30; for (const k of ['fichiers', 'erp', 'mail']) { S.inf.add(k); S.rest.delete(k); } S.ev.push(['reinfect']); }
  if (S.h === 5 && S.flags.blind === 'bad') S.ev.push(['dirty']);
  S.A = clamp(S.A); S.C = clamp(S.C); S.P = clamp(S.P);
  S.log.push({h: S.h, i, q: e.q, d: [S.A - a0[0], S.C - a0[1], S.P - a0[2]], ev: S.ev.slice()});
  S.h++; if (S.h >= HOURS) S.done = true;
  return S.log[S.log.length - 1];
}
const score = S => S.A + S.C + S.P;
const good = S => S.log.filter(l => l.q === 2).length;
const stateOf = (S, k) => S.lost.has(k) ? 'perdu' : S.inf.has(k) ? (S.iso.has(k) ? 'isole' : 'touche') : S.rest.has(k) ? 'restaure' : S.prot.has(k) ? 'protege' : S.flags.off && !S.rest.size ? 'eteint' : 'sain';

/* ---------- interface ---------- */
const X = () => (CY.CRX && CY.CRX[CY.LANG === 'en' ? 'en' : 'fr']) || CY.CRX.fr;
const best = () => { const v = store.get(SK, 0), n = typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 300 ? v : 0; return n; };
let S = null, phase = 'idle';
const NODE = {postes: [24, 50], fichiers: [148, 30], erp: [148, 72], mail: [148, 114], nas: [252, 30], offline: [24, 150], portail: [252, 160]};
function plan(){
  const x = X(), Z = (zx, zy, w, h, i) => `<rect class="cr-zone" x="${zx}" y="${zy}" width="${w}" height="${h}" rx="8"/><text class="cr-zt" x="${zx + 8}" y="${zy + 15}">${esc(x.T.zones[i])}</text>`;
  return `<svg class="cr-plan" viewBox="0 0 360 202" role="img" aria-labelledby="cr-plan-t"><title id="cr-plan-t">${esc(x.T.planT)}</title>
${Z(8, 8, 118, 100, 0)}${Z(134, 8, 218, 138, 1)}${Z(8, 116, 118, 78, 2)}${Z(134, 152, 218, 42, 3)}
<g class="cr-net"><path d="M108 65H128V45H148M190 60V72M190 102V114M232 45H252M232 129H294V160"/></g>
${SYS.map(k => { const [nx, ny] = NODE[k]; return `<g class="cr-n" data-sys="${k}" transform="translate(${nx} ${ny})"><rect width="84" height="30" rx="6"/><circle class="cr-dot" cx="12" cy="15" r="4.5"/><text x="22" y="19">${esc(x.SHORT[k])}</text></g>`; }).join('')}</svg>`;
}
function view(){
  const x = X();
  return CY.gpage('jeu-crise', x.T.t, x.T.l, `<div class="wrap game-wrap"><div class="cr" id="cr">
  <div class="cr-start" id="cr-start"><p class="cr-ent">${x.T.ent}</p><p><button type="button" id="cr-go">${x.T.go}</button></p><p class="note">${x.T.note}</p></div>
  <div class="cr-jeu" id="cr-jeu" hidden>
   <div class="cr-tete"><p class="cr-heure" id="cr-heure"></p><ol class="cr-frise" id="cr-frise" aria-label="${esc(x.T.frise)}">${Array.from({length: HOURS}, (_, i) => `<li data-h="${i}"><span class="vp-sr">${esc(x.T.hour(i + 1))}</span></li>`).join('')}</ol></div>
   <div class="cr-bord"><figure class="cr-carte">${plan()}<figcaption><ul class="cr-leg" id="cr-leg"></ul></figcaption></figure>
    <div class="cr-jauges" id="cr-jauges">${['A', 'C', 'P'].map((k, i) => `<div class="cr-j" data-k="${k}"><p><span>${esc(x.T.g[i])}</span> <b id="cr-v${k}">0</b></p><div class="cr-bar" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="${esc(x.T.g[i])}"><i></i></div><p class="cr-jd">${esc(x.T.gd[i])}</p></div>`).join('')}</div></div>
   <section class="cr-sit" aria-labelledby="cr-sit-h"><h2 id="cr-sit-h" tabindex="-1"></h2><div id="cr-sit-b"></div></section>
   <div class="cr-cartes" id="cr-cartes" role="group" aria-labelledby="cr-sit-h"></div>
   <section class="cr-ret" id="cr-ret" aria-labelledby="cr-ret-h" hidden><h2 id="cr-ret-h" tabindex="-1"></h2><div id="cr-ret-b"></div><p><button type="button" id="cr-next">${esc(x.T.next)}</button></p></section>
  </div>
  <section class="cr-bilan" id="cr-bilan" aria-labelledby="cr-bil-h" hidden><h2 id="cr-bil-h" tabindex="-1"></h2><div id="cr-bil-b"></div><p><button type="button" id="cr-again">${x.T.again}</button></p></section>
  <p class="vp-sr" id="cr-live" role="status" aria-live="polite"></p></div></div>`);
}
const say = m => { const l = $('#cr-live'); if (l) l.textContent = m; };
const QW = q => X().T.q[2 - q];
function dash(){
  const x = X();
  for (const k of ['A', 'C', 'P']){
    const v = S[k], b = document.querySelector(`.cr-j[data-k="${k}"] .cr-bar`), el = $('#cr-v' + k);
    if (el) el.textContent = v;
    if (b){ b.setAttribute('aria-valuenow', v); b.setAttribute('aria-valuetext', `${v} / 100`); b.style.setProperty('--v', v / 100); b.dataset.niv = v < 35 ? 'bas' : v < 60 ? 'moyen' : 'haut'; }
  }
  document.querySelectorAll('.cr-n').forEach(n => { n.dataset.s = stateOf(S, n.dataset.sys); });
  const leg = $('#cr-leg'); if (leg) leg.innerHTML = SYS.map(k => `<li data-s="${stateOf(S, k)}"><span class="cr-ld" aria-hidden="true"></span>${esc(x.SYS[k])} : <b>${esc(x.ST[stateOf(S, k)])}</b></li>`).join('');
  document.querySelectorAll('#cr-frise li').forEach(li => { const h = +li.dataset.h; li.dataset.e = h < S.h ? 'fait' : h === S.h && !S.done ? 'en-cours' : 'a-venir'; if (h === S.h && !S.done) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
}
function hourView(){
  const x = X(), H = x.H[S.h];
  phase = 'choix';
  $('#cr-heure').textContent = x.T.clock(S.h + 1, HOURS, H.at);
  $('#cr-sit-h').textContent = H.titre;
  $('#cr-sit-b').innerHTML = `<p>${esc(H.s)}</p>`;
  $('#cr-cartes').innerHTML = S.ord[S.h].map((i, n) => `<button type="button" class="cr-c" data-i="${i}"><span class="cr-cn" aria-hidden="true">${n + 1}</span><b>${esc(H.c[i][0])}</b><span>${esc(H.c[i][1])}</span></button>`).join('');
  $('#cr-cartes').hidden = false; $('#cr-ret').hidden = true;
  dash();
}
function pick(i){
  if (phase !== 'choix' || !S) return;
  const x = X(), h = S.h, H = x.H[h], r = choose(S, i);
  if (!r) return;
  phase = 'retour';
  const delta = r.d.map((v, k) => v ? `<li data-sens="${v > 0 ? 'plus' : 'moins'}">${esc(x.T.g[k])} ${v > 0 ? '+' : '−'}${Math.abs(v)}</li>` : '').join('');
  const evs = r.ev.map(([k, a]) => `<li>${esc(typeof x.EV[k] === 'function' ? x.EV[k](x.SYS[a] || '') : x.EV[k])}</li>`).join('');
  const bestI = EFF[h].findIndex(e => e.q === 2);
  $('#cr-ret-h').textContent = `${QW(r.q)} · ${H.c[i][0]}`;
  $('#cr-ret').dataset.q = r.q;
  $('#cr-ret-b').innerHTML = `<p>${esc(H.c[i][2])}</p>${r.q < 2 ? `<p class="cr-mieux"><b>${esc(x.T.mieux)}</b> ${esc(H.c[bestI][0])}.</p>` : ''}${delta ? `<ul class="cr-delta" aria-label="${esc(x.T.effets)}">${delta}</ul>` : ''}${evs ? `<h3>${esc(x.T.ensuite)}</h3><ul class="cr-ev">${evs}</ul>` : ''}`;
  $('#cr-next').textContent = S.done ? x.T.bilanGo : x.T.next;
  $('#cr-cartes').hidden = true; $('#cr-ret').hidden = false;
  dash();
  say(`${QW(r.q)}. ${H.c[i][2]}`);
  const t = $('#cr-ret-h'); if (t) t.focus({preventScroll: false});
}
function bilan(){
  const x = X(), sc = score(S), b0 = best(), nb = sc > b0, n = good(S);
  if (nb) store.set(SK, sc);
  phase = 'bilan';
  $('#cr-jeu').hidden = true; $('#cr-bilan').hidden = false;
  const m = sc >= 210 ? 0 : sc >= 150 ? 1 : 2;
  $('#cr-bil-h').textContent = x.T.ment[m];
  $('#cr-bil-b').innerHTML = `<p class="cr-sc">${esc(x.T.total(sc, n, HOURS))}${nb ? ` · <b>${esc(x.T.rec)}</b>` : ''}</p><p>${esc(x.T.mentL[m])}</p>
<ul class="cr-fin">${['A', 'C', 'P'].map((k, i) => `<li>${esc(x.T.g[i])} <b>${S[k]}</b></li>`).join('')}</ul>
<h3>${esc(x.T.hist)}</h3><ol class="cr-hist">${S.log.map(l => { const H = x.H[l.h], bi = EFF[l.h].findIndex(e => e.q === 2); return `<li data-q="${l.q}"><p><b>${esc(H.at)} · ${esc(QW(l.q))}</b> ${esc(H.c[l.i][0])}</p><p>${esc(H.c[l.i][2])}</p>${l.q < 2 ? `<p class="cr-mieux"><b>${esc(x.T.mieux)}</b> ${esc(H.c[bi][0])}.</p>` : ''}</li>`; }).join('')}</ol>
<h3>${esc(x.T.refT)}</h3><ul class="cr-ref">${x.REF.map(r => `<li>${esc(r)}</li>`).join('')}</ul><p class="note">${esc(x.T.fict)}</p>`;
  say(`${x.T.ment[m]}. ${x.T.total(sc, n, HOURS)}`);
  CY.gend({s: sc, n: 300, msg: esc(x.T.mentL[m]), again: start});
  const t = $('#cr-bil-h'); if (t) t.focus({preventScroll: false});
}
function start(){
  S = make(); phase = 'choix';
  $('#cr-start').hidden = true; $('#cr-bilan').hidden = true; $('#cr-jeu').hidden = false;
  const e = $('#g7-end'); if (e) e.hidden = true;
  hourView(); say(X().T.goSay);
  const t = $('#cr-sit-h'); if (t) t.focus({preventScroll: false});
}
function next(){ if (phase !== 'retour') return; if (S.done) bilan(); else { hourView(); const t = $('#cr-sit-h'); if (t) t.focus({preventScroll: false}); } }
function init(){
  S = null; phase = 'idle';
  $('#cr-go').addEventListener('click', start);
  $('#cr-again').addEventListener('click', start);
  $('#cr-next').addEventListener('click', next);
  $('#cr-cartes').addEventListener('click', e => { const b = e.target.closest('.cr-c'); if (b) pick(+b.dataset.i); });
}
/* raccourcis 1, 2, 3 pendant le choix (en plus de Tab et Entrée) */
document.addEventListener('keydown', e => {
  if (phase !== 'choix' || !$('#cr-cartes') || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test((e.target || {}).tagName || '')) return;
  const n = '123'.indexOf(e.key); if (n < 0) return;
  const b = document.querySelectorAll('#cr-cartes .cr-c')[n]; if (b){ e.preventDefault(); b.click(); }
});
CY.hooks.push(h => { if (h !== 'jeu-crise'){ S = null; phase = 'idle'; } });
CY.route('jeu-crise', view, init);
CY.CRISE = {core: {EFF, HOURS, ORDER, SYS, make, choose, score, good, stateOf}, start, pick, next, get state(){ return S; }, get phase(){ return phase; }};
})();

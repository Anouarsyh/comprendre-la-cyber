/* =========================================================
   Socle commun des jeux 2D en Canvas (phase 3, partie 4 du schéma validé : « Le socle commun de ces nouveaux jeux »).
   Chargé seulement sur les routes des jeux qui s'en servent (jeu-lumi, jeu-faisceau), avant le jeu lui-même.
   Fournit : jetons de couleur lus sur la zone de jeu (clair / sombre, relus au changement de thème), canevas net sur les écrans
   denses (densité plafonnée à 2), boucle requestAnimationFrame à pas fixe (1/120 s) arrêtée en pause, onglet caché, zone hors de
   l'écran ou hors de la route, touches tenues (clavier et boutons tactiles multitouches), pause (bouton, P, Échap), allure lente
   (proposée d'office sous prefers-reduced-motion), annonces aria-live, record local validé (jamais de HTML lu dans le stockage).
   Aucune requête réseau, aucune bibliothèque. Décision P3-14 (docs/redesign/DECISIONS.md).
   ========================================================= */
(function(){
'use strict';
if (!window.CY || CY.G2D) return;
const {$, esc} = CY;
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const DT = 1 / 120;
/* entier positif lu dans le stockage (une valeur piégée vaut 0) */
const int = v => { const n = typeof v === 'string' && /^\d{1,9}$/.test(v) ? +v : v; return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 1e9 ? n : 0; };
const T = {
 fr: {start: 'Commencer', again: 'Rejouer', pause: 'Pause', resume: 'Reprendre', pace: 'Allure', paces: {normale: 'Normale', lente: 'Lente'}, paused: 'Pause',
  ps: 'Pause.', rs: 'Reprise.', auto: 'Pause : la page n’est plus visible.', away: 'Pause : le jeu n’est plus à l’écran.', calm: 'Votre appareil demande moins de mouvement : allure lente proposée, moins de particules, aucune secousse.'},
 en: {start: 'Start', again: 'Play again', pause: 'Pause', resume: 'Resume', pace: 'Pace', paces: {normale: 'Normal', lente: 'Slow'}, paused: 'Paused',
  ps: 'Paused.', rs: 'Resumed.', auto: 'Paused: the page is no longer visible.', away: 'Paused: the game is no longer on screen.', calm: 'Your device asks for less motion: slow pace suggested, fewer particles, no shaking.'}
};
const u = k => T[CY.LANG === 'en' ? 'en' : 'fr'][k];
function colors(el){
  const cs = getComputedStyle(el || document.documentElement), v = (k, d) => (cs.getPropertyValue(k) || '').trim() || d;
  return {bg: v('--bg', '#F7F6F2'), creux: v('--bg-creux', '#EFEDE6'), surface: v('--surface', '#FFFFFF'), haute: v('--surface-haute', '#FFFFFF'),
    text: v('--text', '#171D29'), text2: v('--text-2', '#4A5163'), line: v('--line', '#DDDAD0'), line2: v('--line-strong', '#B9B5A8'),
    acc: v('--u-accent', '#2D6548'), teinte: v('--u-teinte', '#D9E4D9'), usurf: v('--u-surface', '#E6EEE6'), bleu: v('--bleu', '#536BC5'), bleuT: v('--bleu-teinte', '#E8EDF7'),
    ok: v('--succes', '#166A55'), ko: v('--erreur', '#B3261E'), warn: v('--alerte', '#8A5A00'), info: v('--info', '#2F5AA8'), on: v('--on-accent', '#FFFFFF')};
}
/* gabarit commun : tableau de bord, commandes, scène (canevas + calque), boutons tactiles, consignes, annonces */
function shell(o){
  const p = o.p, slow = calm();
  return `<div class="wrap game-wrap"><div class="g2 g2-${p}">
  <div class="g2-hud" id="${p}-hud">${o.hud.map(([k, l, v]) => `<span>${l} <b id="${p}-${k}">${v}</b></span>`).join('')}</div>
  <div class="g2-ctl"><button type="button" id="${p}-go">${u('start')}</button><button type="button" class="alt" id="${p}-pause" aria-pressed="false" disabled>${u('pause')}</button>${o.ctl || ''}
   <label class="g2-pace">${u('pace')} <select id="${p}-pace">${Object.entries(u('paces')).map(([k, v]) => `<option value="${k}"${(k === 'lente') === slow ? ' selected' : ''}>${v}</option>`).join('')}</select></label></div>
  <div class="g2-stage g2-stage--${o.ratio || 'large'}" id="${p}-stage" role="group" aria-label="${esc(o.stage)}" aria-describedby="${p}-help" tabindex="0"><canvas id="${p}-cv" width="${o.W}" height="${o.H}" aria-hidden="true"></canvas><div class="g2-over" id="${p}-over"></div></div>
  <div class="g2-pad g2-pad--${o.padCls || 'lr'}" role="group" aria-label="${esc(o.padL)}">${o.pad}</div>
  <p class="note" id="${p}-help">${o.help}${slow ? ' ' + u('calm') : ''}</p>${o.after || ''}
  <p class="vp-sr" id="${p}-live" role="status" aria-live="polite"></p></div></div>`;
}
/* bouton tactile tenu : plusieurs doigts à la fois (chaque bouton suit ses propres pointeurs) */
const padBtn = (cls, key, label, glyph) => `<button type="button" class="g2-b ${cls}" data-k="${key}" aria-label="${esc(label)}" tabindex="-1"><span aria-hidden="true">${glyph}</span></button>`;

/* ---------- moteur d'un jeu : état, boucle, entrées, pause, couleurs ---------- */
function runner(c){
  const p = c.p, A = {state: 'idle', held: new Set(), slow: calm(), col: null, last: 0, acc: 0, raf: 0, io: null, mo: null};
  const alive = () => { const cv = $('#' + p + '-cv'); return !!(cv && document.body.contains(cv)); };
  A.alive = alive;
  A.say = m => { const l = $('#' + p + '-live'); if (l) l.textContent = m; };
  A.calm = calm;
  A.ctx = () => { const cv = $('#' + p + '-cv'); if (!cv) return null; const x = cv.getContext('2d'); return x && x.fillRect ? x : null; };
  function size(){
    const cv = $('#' + p + '-cv'); if (!cv) return 1;
    const r = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
    if (cv.width !== c.W * r){ cv.width = c.W * r; cv.height = c.H * r; }
    return r;
  }
  A.draw = t => { const x = A.ctx(); if (!x) return; if (!A.col) A.col = colors($('#' + p + '-stage')); const r = size(); x.setTransform(r, 0, 0, r, 0, 0); c.draw(x, t || 0, A.col); };
  A.overlay = (html, on) => { const o = $('#' + p + '-over'); if (!o) return; o.innerHTML = html; o.className = 'g2-over' + (on ? ' show' : ''); };
  const btns = () => {
    const pb = $('#' + p + '-pause'), go = $('#' + p + '-go'), run = A.state === 'run' || A.state === 'pause';
    if (pb){ pb.disabled = !run; pb.setAttribute('aria-pressed', String(A.state === 'pause')); pb.textContent = A.state === 'pause' ? u('resume') : u('pause'); }
    if (go) go.textContent = A.state === 'idle' ? u('start') : u('again');
  };
  A.btns = btns;
  function loop(t){
    A.raf = 0;
    if (!alive()){ A.state = 'idle'; A.held.clear(); return; }
    if (A.state !== 'run'){ A.last = 0; if (A.state === 'over' && c.tail){ const more = c.tail(t); A.draw(t); if (more) sched(); } return; }
    if (!A.last) A.last = t;
    A.acc += Math.min(.25, (t - A.last) / 1000); A.last = t;
    const k = A.slow ? (c.slowK || .65) : 1;
    let n = 0;
    while (A.acc >= DT && A.state === 'run' && n++ < 60){ A.acc -= DT; c.step(DT * k, t); }
    A.draw(t);
    sched();
  }
  const sched = () => { if (!A.raf && alive()) A.raf = requestAnimationFrame(loop); };
  A.sched = sched;
  A.start = (...a) => {
    if (!alive()) return;
    A.held.clear(); A.last = 0; A.acc = 0;
    c.reset(...a);
    A.state = 'run'; A.overlay('', false); btns();
    const st = $('#' + p + '-stage'); if (st) st.focus({preventScroll: true});
    if (c.onStart) c.onStart();
    A.draw(0); sched();
  };
  A.pause = (on, why) => {
    if (A.state !== 'run' && A.state !== 'pause') return;
    const want = on == null ? A.state === 'run' : !!on;
    if (want === (A.state === 'pause')) return;
    A.state = want ? 'pause' : 'run'; A.held.clear();
    A.overlay(want ? `<b>${u('paused')}</b>${c.pauseInfo ? `<span>${c.pauseInfo()}</span>` : ''}` : '', want);
    A.say(want ? (why || u('ps')) : u('rs'));
    btns();
    if (!want){ A.last = 0; sched(); }
  };
  A.end = () => { A.state = 'over'; A.held.clear(); btns(); sched(); };
  /* une boucle de simulation sans affichage (contrôles headless) : n pas de 1/120 s */
  A.tick = n => { for (let i = 0; i < (n || 1) && A.state === 'run'; i++) c.step(DT * (A.slow ? (c.slowK || .65) : 1), 0); };
  A.u = u;
  /* entrées clavier : touches tenues + raccourcis ; jamais dans un champ, jamais avec Ctrl / Cmd / Alt */
  const norm = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  document.addEventListener('keydown', e => {
    if (!alive() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target || {}, tag = (tg.tagName || '').toLowerCase();
    if (/input|textarea|select/.test(tag)) return;
    const k = norm(e);
    if (tag === 'button' && (k === ' ' || k === 'Enter')) return;   /* la touche active le bouton qui a le focus */
    if (k === 'p' || k === 'Escape'){ if (A.state === 'run' || A.state === 'pause'){ e.preventDefault(); A.pause(k === 'Escape' ? true : null); } return; }
    /* hors partie, les flèches et Espace gardent leur rôle (défiler) sauf si la scène a le focus */
    const on = A.state === 'run' || e.target === $('#' + p + '-stage');
    if (c.key && c.key(k, e, true, on) && on){ e.preventDefault(); if (A.state === 'run') A.held.add(k); }
  });
  document.addEventListener('keyup', e => { if (!alive()) return; const k = norm(e); A.held.delete(k); if (c.key) c.key(k, e, false); });
  addEventListener('blur', () => A.held.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden && alive()) A.pause(true, u('auto')); });
  if (window.matchMedia){ const m = matchMedia('(prefers-color-scheme: dark)'); const f = () => { A.col = null; if (alive()) A.draw(performance.now()); }; if (m.addEventListener) m.addEventListener('change', f); }
  CY.hooks.push(h => { if (h !== c.route){ A.state = 'idle'; A.held.clear(); if (A.mo){ A.mo.disconnect(); A.mo = null; } if (A.io){ A.io.disconnect(); A.io = null; } if (c.leave) c.leave(); } });
  /* branchement de la page (à chaque affichage de la route) */
  A.init = () => {
    A.state = 'idle'; A.held.clear(); A.col = null; A.slow = calm(); size();
    $('#' + p + '-go').addEventListener('click', () => A.start());
    $('#' + p + '-pause').addEventListener('click', () => A.pause());
    $('#' + p + '-pace').addEventListener('change', e => { A.slow = e.target.value === 'lente'; });
    document.querySelectorAll(`.g2-${p} .g2-b[data-k]`).forEach(b => {
      const ids = new Set(), k = b.dataset.k;
      const on = e => { e.preventDefault(); ids.add(e.pointerId); if (b.setPointerCapture) try { b.setPointerCapture(e.pointerId); } catch (x) {} if (c.pad) c.pad(k, true); if (A.state === 'run') A.held.add(k); b.classList.add('on'); };
      const off = e => { ids.delete(e.pointerId); if (ids.size) return; A.held.delete(k); if (c.pad) c.pad(k, false); b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, off));
      b.addEventListener('contextmenu', e => e.preventDefault());
      b.addEventListener('click', e => { if (c.padClick) c.padClick(k, e); });
    });
    if (A.mo) A.mo.disconnect();
    if (window.MutationObserver){ A.mo = new MutationObserver(() => { A.col = null; A.draw(performance.now()); }); A.mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']}); }
    if (A.io) A.io.disconnect();
    if (window.IntersectionObserver){ A.io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) A.pause(true, u('away')); })); A.io.observe($('#' + p + '-stage')); }
    btns(); A.draw(0);
  };
  return A;
}
CY.G2D = {calm, int, colors, shell, padBtn, runner, DT};
})();
